import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');

export function decodePng(buf) {
  let p = 8;
  let w = 0;
  let h = 0;
  let type = 0;
  let depth = 0;
  let palette = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const kind = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (kind === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      depth = data[8];
      type = data[9];
      if (data[12] !== 0) throw new Error('interlaced png');
    } else if (kind === 'PLTE') palette = data;
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8) throw new Error(`png depth ${depth}`);
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const px = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = px.subarray(y * stride, (y + 1) * stride);
    const up = y > 0 ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? out[i - ch] : 0;
      const b = up ? up[i] : 0;
      const c = up && i >= ch ? up[i - ch] : 0;
      let v = src[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const q = a + b - c;
        const pa = Math.abs(q - a);
        const pb = Math.abs(q - b);
        const pc = Math.abs(q - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[i] = v & 255;
    }
  }
  const rgb = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    if (type === 2 || type === 6) {
      rgb[i * 3] = px[i * ch];
      rgb[i * 3 + 1] = px[i * ch + 1];
      rgb[i * 3 + 2] = px[i * ch + 2];
    } else if (type === 3) {
      const k = px[i] * 3;
      rgb[i * 3] = palette[k];
      rgb[i * 3 + 1] = palette[k + 1];
      rgb[i * 3 + 2] = palette[k + 2];
    } else {
      rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = px[i * ch];
    }
  }
  return { w, h, rgb };
}

export function loadShot(id) {
  const desk = join(ROOT, 'public/kit/desk', `${id}.png`);
  const mobile = join(ROOT, 'public/shots', `${id}.png`);
  const file = existsSync(desk) ? desk : mobile;
  if (!existsSync(file)) throw new Error(`no still ${id}`);
  const img = decodePng(readFileSync(file));
  const design = img.w >= 2000 ? 1440 : 402;
  return { ...img, id, scale: img.w / design };
}

const at = (img, x, y) => (y * img.w + x) * 3;

export function compareBands(a, b, ax, ay, bx, by, w, h) {
  let sum = 0;
  let bad = 0;
  let n = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = at(a, ax + x, ay + y);
      const j = at(b, bx + x, by + y);
      const d = Math.max(Math.abs(a.rgb[i] - b.rgb[j]), Math.abs(a.rgb[i + 1] - b.rgb[j + 1]), Math.abs(a.rgb[i + 2] - b.rgb[j + 2]));
      sum += d;
      if (d > 24) bad++;
      n++;
    }
  }
  return { mean: n ? sum / n : 0, bad: n ? bad / n : 0, n };
}

export function overlapDiff(a, b, clip, dy) {
  const s = a.scale;
  const cx = Math.round(clip.x * s);
  const cw = Math.round(clip.w * s);
  const cy = Math.round(clip.y * s);
  const ch = Math.round(clip.h * s);
  const d = Math.round(Math.abs(dy) * s);
  if (d >= ch) return null;
  const [top, bottom] = dy >= 0 ? [a, b] : [b, a];
  return compareBands(top, bottom, cx, cy + d, cx, cy, cw, ch - d);
}

export function chromeDiff(a, b, clip) {
  const s = a.scale;
  const c = { x: Math.round(clip.x * s), y: Math.round(clip.y * s), w: Math.round(clip.w * s), h: Math.round(clip.h * s) };
  let sum = 0;
  let bad = 0;
  let n = 0;
  for (let y = 0; y < a.h; y += 2) {
    for (let x = 0; x < a.w; x += 2) {
      if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) continue;
      const i = at(a, x, y);
      const d = Math.max(Math.abs(a.rgb[i] - b.rgb[i]), Math.abs(a.rgb[i + 1] - b.rgb[i + 1]), Math.abs(a.rgb[i + 2] - b.rgb[i + 2]));
      sum += d;
      if (d > 24) bad++;
      n++;
    }
  }
  return { mean: n ? sum / n : 0, bad: n ? bad / n : 0 };
}

export function bestOffset(a, b, clip, dy, range) {
  let best = null;
  const step = 1 / a.scale;
  for (let d = dy - range; d <= dy + range + 1e-6; d += step) {
    const r = overlapDiff(a, b, clip, d);
    if (r && (!best || r.mean < best.mean)) best = { dy: Math.round(d * 100) / 100, ...r };
  }
  return best;
}

export function gate(stops, clip, { search = 0 } = {}) {
  const shots = stops.map((s) => loadShot(s.id));
  return stops.slice(1).map((s, i) => {
    const a = shots[i];
    const b = shots[i + 1];
    const dy = s.y - stops[i].y;
    const overlap = overlapDiff(a, b, clip, dy);
    const chrome = chromeDiff(a, b, clip);
    const best = search > 0 ? bestOffset(a, b, clip, dy, search) : null;
    const ok = !!overlap && overlap.bad < 0.002 && overlap.mean < 1.5;
    return { from: stops[i].id, to: s.id, dy, overlap, chrome, best, ok, chromeOk: chrome.bad < 0.002 };
  });
}

const pct = (v) => `${(v * 100).toFixed(2)}%`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const clipArg = args.indexOf('--clip');
  const searchArg = args.indexOf('--search');
  if (clipArg < 0 || args.filter((a) => a.includes('@')).length < 2) {
    console.log('uso: node src/kit/screens-motion/scroll-gate.mjs <id>@<y> <id>@<y> [...] --clip x,y,w,h [--search 40]');
    process.exit(2);
  }
  const [x, y, w, h] = args[clipArg + 1].split(',').map(Number);
  const stops = args.filter((a) => a.includes('@')).map((a) => {
    const [id, yy] = a.split('@');
    return { id, y: Number(yy) };
  });
  const search = searchArg >= 0 ? Number(args[searchArg + 1]) : 0;
  let fail = false;
  for (const r of gate(stops, { x, y, w, h }, { search })) {
    const head = `${r.from} -> ${r.to} (dy ${r.dy})`;
    if (!r.overlap) {
      console.log(`FALHA ${head}: salto maior que a altura do clip (${h}); falta uma parada intermediária`);
      fail = true;
    } else {
      console.log(`${r.ok ? 'OK   ' : 'FALHA'} ${head}: sobreposição média ${r.overlap.mean.toFixed(2)}, pixels diferentes ${pct(r.overlap.bad)}`);
      if (!r.ok) fail = true;
    }
    console.log(`      fora do clip: média ${r.chrome.mean.toFixed(2)}, pixels diferentes ${pct(r.chrome.bad)}${r.chromeOk ? '' : ' (chrome muda entre os stills: ScrollSwap funde o chrome durante a rolagem)'}`);
    if (r.best) console.log(`      melhor deslocamento: dy ${r.best.dy} (média ${r.best.mean.toFixed(2)}, ${pct(r.best.bad)})`);
  }
  process.exit(fail ? 1 : 0);
}
