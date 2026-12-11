import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../../../tools/chrome.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '../../../../screens/dist');
const out = join(here, '../../../public/kit/mockups/screens');
mkdirSync(out, { recursive: true });

const SCREENS = [
  {
    id: 'video-call--in-call',
    w: 402,
    h: 874,
    scale: 3,
    web: false,
    remote: '[aria-label="Vídeo do médico"]',
    self: '[aria-label="Sua câmera"]',
    hide: '[aria-label="Vídeo do médico"] img,[aria-label="Sua câmera"] img',
    clear: '#root .rn-view:has([aria-label="Vídeo do médico"]),[aria-label="Sua câmera"]',
  },
  {
    id: 'doctor-web-room--prontuario',
    w: 1440,
    h: 900,
    scale: 2,
    web: true,
    remote: '[data-ai-anchor="room.video"]',
    self: 'button[aria-label="Destacar meu vídeo"]',
    hide: '[data-ai-anchor="room.video"] img',
    clear: '[data-ai-anchor="room.video"],[data-ai-anchor="room.video"] [data-frame],[data-ai-anchor="room.video"] .bg-brand-ink-900,button[aria-label="Destacar meu vídeo"]',
  },
];

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
const slots = {};
for (const s of SCREENS) {
  const page = await browser.newPage();
  await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: s.scale });
  const css = s.web ? ['web.css'] : ['screens.css', 'web.css'];
  const host = join(tmpdir(), `mock-host-${s.id}.html`);
  writeFileSync(
    host,
    `<!doctype html><html><head><meta charset="utf-8"><base href="${pathToFileURL(join(dist, '/')).href}">${css.map((c) => `<link rel="stylesheet" href="assets/screens/${c}">`).join('')}<style>html,body{margin:0;width:${s.w}px;height:${s.h}px;overflow:hidden}</style></head><body><div id="root" class="${s.web ? '' : 'vms'}" style="position:relative;width:${s.w}px;height:${s.h}px;overflow:hidden"></div></body></html>`,
  );
  await page.goto(pathToFileURL(host).href, { waitUntil: 'load' });
  const html = readFileSync(join(dist, 'assets/screens/html', `${s.id}.html`), 'utf8');
  await page.evaluate((markup) => (document.getElementById('root').innerHTML = markup), html);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
  await page.addStyleTag({ content: `${s.hide}{visibility:hidden}` });
  await page.screenshot({ path: join(out, `${s.id}.png`) });
  const rect = (sel) =>
    page.evaluate((q) => {
      const el = document.querySelector(q);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 };
    }, sel);
  const remote = await rect(s.remote);
  const self = await rect(s.self);
  if (!remote || !self) throw new Error(`${s.id}: slot not found`);
  await page.addStyleTag({ content: `html,body,#root{background:transparent!important}${s.clear}{background-color:transparent!important}` });
  await page.evaluate((q) => {
    for (let el = document.querySelector(q); el && el.id !== 'root'; el = el.parentElement) {
      el.style.setProperty('background', 'transparent', 'important');
      el.style.setProperty('backdrop-filter', 'none', 'important');
    }
  }, s.remote);
  const clip = { x: Math.floor(remote.x), y: Math.floor(remote.y), w: Math.ceil(remote.x + remote.w) - Math.floor(remote.x), h: Math.ceil(remote.y + remote.h) - Math.floor(remote.y) };
  await page.screenshot({ path: join(out, `${s.id}--overlay.png`), omitBackground: true, clip: { x: clip.x, y: clip.y, width: clip.w, height: clip.h } });
  slots[s.id] = { w: s.w, h: s.h, remote, self, overlay: clip };
  await page.close();
}
await browser.close();
writeFileSync(join(out, 'slots.json'), `${JSON.stringify(slots, null, 2)}\n`);
console.log(JSON.stringify(slots, null, 2));
