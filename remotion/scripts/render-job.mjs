import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { makeCancelSignal, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const spec = JSON.parse(process.argv[2] ?? "{}");
const report = (o) => console.log(`@@progress ${JSON.stringify(o)}`);

let cancel = () => {};
process.on("SIGINT", () => {
  cancel();
  setTimeout(() => process.exit(130), 1500);
});

if (!existsSync(join(pkg, "src/gen/app.cjs"))) {
  report({ stage: "Gerando componentes do app", progress: 0 });
  execFileSync(process.execPath, [join(pkg, "scripts/build-app.mjs")], { cwd: pkg, stdio: "inherit" });
}

report({ stage: "Empacotando", progress: 0 });
const serveUrl = await bundle({
  entryPoint: join(pkg, "src/index.ts"),
  webpackOverride: (config) => ({
    ...config,
    resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), "@": join(pkg, "src") } },
  }),
  onProgress: (p) => report({ stage: "Empacotando", progress: p / 100 }),
});
process.once("exit", () => rmSync(serveUrl, { recursive: true, force: true }));

const FORMAT_SIZE = { "9:16": [1080, 1920], "16:9": [1920, 1080], "4:5": [1080, 1350] };
const inputProps = { ...(spec.props ?? {}), ...(spec.alpha ? { transparent: true } : {}) };
const selected = await selectComposition({ serveUrl, id: spec.id, inputProps });
const size = FORMAT_SIZE[spec.format];
const composition = size ? { ...selected, width: size[0], height: size[1] } : selected;
mkdirSync(dirname(spec.output), { recursive: true });
const chromiumOptions = { gl: "angle" };

function previewScale(width, height) {
  const base = Math.min(1, 960 / Math.max(width, height));
  for (let k = 0; k < 300; k++) {
    const s = base - k * 0.002;
    const w = width * s;
    const h = height * s;
    if (Math.abs(w - Math.round(w)) < 1e-6 && Math.abs(h - Math.round(h)) < 1e-6 && Math.round(w) % 2 === 0 && Math.round(h) % 2 === 0) return s;
  }
  return base;
}

const renderScale = spec.preview ? previewScale(composition.width, composition.height) : (spec.scale ?? 1);

if (spec.kind === "still") {
  report({ stage: "Renderizando frame", progress: 0.5 });
  await renderStill({
    composition,
    serveUrl,
    output: spec.output,
    frame: Math.min(Math.max(0, spec.frame ?? 0), composition.durationInFrames - 1),
    imageFormat: "png",
    scale: spec.scale ?? 1,
    chromiumOptions,
  });
} else {
  const last = composition.durationInFrames - 1;
  const [from, to] = spec.range ? [Math.min(Math.max(0, spec.range[0]), last), Math.min(Math.max(0, spec.range[1]), last)] : [0, last];
  const total = to - from + 1;
  const { cancel: cancelFn, cancelSignal } = makeCancelSignal();
  cancel = cancelFn;
  await renderMedia({
    composition,
    serveUrl,
    codec: spec.codec ?? "h264",
    outputLocation: spec.output,
    inputProps,
    scale: renderScale,
    frameRange: spec.range ? [from, to] : null,
    ...(spec.clip || spec.preview ? { muted: true } : {}),
    imageFormat: spec.codec === "prores" || spec.alpha ? "png" : "jpeg",
    jpegQuality: spec.jpegQuality ?? 90,
    ...(spec.codec === "prores" ? { proResProfile: spec.alpha ? "4444" : (spec.proResProfile ?? "hq") } : { crf: spec.crf }),
    ...(spec.codec === "prores" && spec.alpha ? { pixelFormat: "yuva444p10le" } : {}),
    ...(spec.codec === "h264" && spec.x264Preset ? { x264Preset: spec.x264Preset } : {}),
    ...(spec.codec === "h264" ? { pixelFormat: "yuv420p" } : {}),
    concurrency: spec.concurrency ?? 4,
    chromiumOptions,
    cancelSignal,
    onProgress: ({ progress, renderedFrames, encodedFrames, stitchStage }) =>
      report({
        stage: stitchStage === "muxing" ? "Juntando áudio" : renderedFrames < total ? `Renderizando ${renderedFrames}/${total}` : `Codificando ${encodedFrames}/${total}`,
        progress,
      }),
  });
}

if (spec.clip) {
  report({ stage: "Codificando clipe", progress: 1 });
  const root = join(pkg, "..");
  const mp4 = join(root, "assets/clips", `${spec.clip.id}.mp4`);
  const poster = join(root, "assets/clips", `${spec.clip.id}.jpg`);
  mkdirSync(dirname(mp4), { recursive: true });
  const scale = "scale='if(gt(iw,ih),min(1920,trunc(iw/2)*2),-2)':'if(gt(iw,ih),-2,min(1920,trunc(ih/2)*2))'";
  const tmp = `${mp4}.tmp.mp4`;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", spec.output, "-an", "-vf", scale, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-movflags", "+faststart", tmp], { stdio: "inherit" });
  renameSync(tmp, mp4);
  const middle = (((spec.range?.[1] ?? 0) - (spec.range?.[0] ?? 0) + 1) / 2 / composition.fps).toFixed(3);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", middle, "-i", mp4, "-frames:v", "1", "-q:v", "3", poster], { stdio: "inherit" });
  rmSync(spec.output, { force: true });
  const docFile = join(root, "remotion/clips", `${spec.clip.id}.json`);
  if (existsSync(docFile)) {
    const doc = JSON.parse(readFileSync(docFile, "utf8"));
    writeFileSync(docFile, `${JSON.stringify({ ...doc, rendered: { at: new Date().toISOString(), key: spec.clip.key } }, null, 2)}\n`);
  }
}

if (spec.preview) {
  report({ stage: "Codificando preview", progress: 1 });
  const dir = join(pkg, "previews");
  const mp4 = join(dir, `${spec.preview.id}.mp4`);
  const poster = join(dir, `${spec.preview.id}.jpg`);
  mkdirSync(dir, { recursive: true });
  const tmp = `${mp4}.tmp.mp4`;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", spec.output, "-an", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-preset", "slow", "-movflags", "+faststart", tmp], { stdio: "inherit" });
  renameSync(tmp, mp4);
  const middle = (composition.durationInFrames / 2 / composition.fps).toFixed(3);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", middle, "-i", mp4, "-frames:v", "1", "-q:v", "4", poster], { stdio: "inherit" });
  rmSync(spec.output, { force: true });
}

console.log(`@@done ${JSON.stringify({ stage: "Pronto", progress: 1 })}`);
process.exit(0);
