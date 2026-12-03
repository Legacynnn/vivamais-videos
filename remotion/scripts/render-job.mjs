import { existsSync, mkdirSync } from "node:fs";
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

const composition = await selectComposition({ serveUrl, id: spec.id, inputProps: {} });
mkdirSync(dirname(spec.output), { recursive: true });
const chromiumOptions = { gl: "angle" };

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
  const [from, to] = spec.range ?? [0, composition.durationInFrames - 1];
  const total = to - from + 1;
  const { cancel: cancelFn, cancelSignal } = makeCancelSignal();
  cancel = cancelFn;
  await renderMedia({
    composition,
    serveUrl,
    codec: spec.codec ?? "h264",
    outputLocation: spec.output,
    inputProps: {},
    scale: spec.scale ?? 1,
    frameRange: spec.range ? [from, to] : null,
    imageFormat: spec.codec === "prores" ? "png" : "jpeg",
    jpegQuality: spec.jpegQuality ?? 90,
    ...(spec.codec === "prores" ? { proResProfile: spec.proResProfile ?? "hq" } : { crf: spec.crf }),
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

console.log(`@@done ${JSON.stringify({ stage: "Pronto", progress: 1 })}`);
process.exit(0);
