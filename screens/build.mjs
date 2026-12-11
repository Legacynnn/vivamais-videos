import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import puppeteer from "puppeteer-core";
import { findChrome } from "../tools/chrome.mjs";
import { git, readLock, requireCheckout, root } from "../tools/monorepo.mjs";
import * as mobileResolver from "./resolver.mjs";
import * as webResolver from "./resolver-web.mjs";
import { patchInterop } from "./resolver.mjs";
import { buildWebCss } from "./web-css.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const mono = requireCheckout();
const cache = join(here, ".cache");
const dist = join(here, "dist");
const out = join(dist, "assets/screens");
const lockFile = join(here, "screens.lock.json");
const args = process.argv.slice(2);
const stamp = args.includes("--stamp");
const showKeys = args.includes("--keys");
const only = args.filter((arg) => !arg.startsWith("--"));
const WEB_NOW = new Date("2026-11-26T13:00:00Z").getTime();

const blobs = new Map(
  git("ls-tree", "-r", "HEAD", "apps/mobile", "apps/web", "packages")
    .split("\n")
    .map((line) => line.split(/\s+/))
    .map(([, , hash, ...path]) => [path.join(" "), hash])
);

const targets = {
  mobile: { dir: "mobile", cache, scope: "vms", css: "screens.css", device: "mobile", width: 402, height: 874, scale: 3, settle: 150, ...mobileResolver, plugin: mobileResolver.resolver },
  web: { dir: "web", cache: join(cache, "web"), scope: "vmw", css: "web.css", device: "desktop", width: 1440, height: 900, scale: 2, settle: 600, ...webResolver, plugin: webResolver.resolver },
};

async function bundle(file, target) {
  const { define, extensions, media, plugin } = target;
  const cache = target.cache;
  const id = basename(file).replace(/\.screen\.tsx$/, "");
  const entry = `
import * as screen from ${JSON.stringify(file)};
import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
const states = screen.states ?? { default: {} };
window.__vms = {
  meta: screen.meta ?? {},
  states: Object.keys(states),
  mount(state, el) {
    globalThis.__vmsFixture = states[state];
    globalThis.__vmsQueryLog = new Map();
    flushSync(() => createRoot(el).render(createElement(screen.default, states[state].props ?? {})));
  },
  queries: () => [...globalThis.__vmsQueryLog],
  press: (state) => states[state].press ?? [],
  scroll: (state) => states[state].scroll ?? null,
  fill: (state) => states[state].fill ?? [],
  rects: () => (screen.rects ? screen.rects() : null),
};`;
  const result = await build({
    stdin: { contents: entry, resolveDir: here, loader: "js" },
    outfile: join(cache, `${id}.js`),
    bundle: true,
    format: "iife",
    platform: "browser",
    jsx: "automatic",
    metafile: true,
    tsconfigRaw: {},
    logLevel: "error",
    resolveExtensions: extensions,
    loader: media,
    assetNames: "img/[name]-[hash]",
    publicPath: "assets/screens",
    define,
    plugins: [plugin],
  });
  const bundlePath = join(cache, `${id}.js`);
  const code = readFileSync(bundlePath, "utf8");
  writeFileSync(bundlePath, patchInterop(code));
  const sources = Object.keys(result.metafile.inputs)
    .map((input) => relative(mono, join(root, input)))
    .filter((path) => !path.startsWith(".."))
    .sort();
  const digest = createHash("sha1");
  for (const path of sources) digest.update(`${path}:${blobs.get(path)}\n`);
  return { id, bundlePath, sources, hash: digest.digest("hex") };
}

const listed = (target) =>
  readdirSync(join(here, target.dir))
    .filter((name) => name.endsWith(".screen.tsx"))
    .filter((name) => !only.length || only.includes(name.replace(/\.screen\.tsx$/, "")))
    .map((name) => ({ file: join(here, target.dir, name), target }));
const files = [...listed(targets.mobile), ...listed(targets.web)];
const webSelected = files.some((entry) => entry.target === targets.web);
const seen = new Map();
for (const { file } of files) {
  const id = basename(file).replace(/\.screen\.tsx$/, "");
  if (seen.has(id)) throw new Error(`screen id "${id}" exists in both ${seen.get(id)} and ${relative(here, file)}`);
  seen.set(id, relative(here, file));
}

mkdirSync(join(out, "html"), { recursive: true });
mkdirSync(join(dist, "shots"), { recursive: true });
execFileSync("npx", ["tailwindcss", "-c", join(here, "tailwind.config.cjs"), "-i", join(here, "base.css"), "-o", join(out, "screens.css"), "--minify"], { cwd: root, stdio: ["ignore", "ignore", "pipe"] });
cpSync(join(root, "brand/fonts"), join(out, "fonts"), { recursive: true });
if (webSelected) {
  await buildWebCss(join(out, "web.css"));
  cpSync(join(mono, "apps/web/public"), join(out, "img/web-public"), { recursive: true, filter: (path) => !/\.(mp4|js|xls|vtt)$/.test(path) });
}

const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {};
const commit = readLock().sha;
const manifest = existsSync(join(dist, "manifest.json")) ? JSON.parse(readFileSync(join(dist, "manifest.json"), "utf8")) : {};
const previous = structuredClone(manifest);
const dropFiles = (id, state) => {
  rmSync(join(out, "html", `${id}--${state}.html`), { force: true });
  rmSync(join(dist, "shots", `${id}--${state}.png`), { force: true });
};
const failed = [];
const localeChrome = () => {
  const base = join(homedir(), ".cache/vm-chrome/chrome");
  if (!existsSync(base)) return null;
  for (const version of readdirSync(base).sort().reverse()) {
    const bin = join(base, version, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
    if (existsSync(bin)) return bin;
  }
  return null;
};
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
let nativeBrowser = null;
const launchNative = () => {
  const bin = process.env.CHROME_LOCALE ?? localeChrome();
  if (!bin) throw new Error("locale: 'pt-BR' needs a full Chrome: npx @puppeteer/browsers install chrome@stable --path ~/.cache/vm-chrome (or set CHROME_LOCALE)");
  return puppeteer.launch({ executablePath: bin, headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit", "--lang=pt-BR", ...(process.platform === "darwin" ? ["-AppleLanguages", "(pt-BR)"] : [])] });
};
const errors = [];
const pages = new Map();

async function pageFor(target, native = false) {
  const key = `${target.scope}:${native}`;
  if (pages.has(key)) return pages.get(key);
  const host = join(dist, `_host-${target.scope}${native ? "-pt" : ""}.html`);
  const { scope, width, height } = target;
  writeFileSync(host, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="assets/screens/${target.css}"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden}</style></head><body><div id="root" class="${scope}"></div></body></html>`);
  if (native) nativeBrowser ??= await launchNative();
  const page = await (native ? nativeBrowser : browser).newPage();
  await page.setViewport({ width, height, deviceScaleFactor: target.scale });
  if (target === targets.web) {
    await page.emulateTimezone("America/Sao_Paulo");
    await page.evaluateOnNewDocument(`(() => {
      const Real = Date;
      const offset = ${WEB_NOW} - Real.now();
      class Fixed extends Real {
        constructor(...args) { args.length ? super(...args) : super(Real.now() + offset); }
        static now() { return Real.now() + offset; }
      }
      window.Date = Fixed;
    })()`);
  }
  page.on("pageerror", (error) => errors.push(error.message));
  const entry = { page, host };
  pages.set(key, entry);
  return entry;
}

for (const { file, target } of files) {
  const name = basename(file);
  try {
    const { page, host } = await pageFor(target, /locale:\s*['"]pt-BR['"]/.test(readFileSync(file, "utf8")));
    const screen = await bundle(file, target);
    if (existsSync(join(target.cache, "img"))) cpSync(join(target.cache, "img"), join(out, "img"), { recursive: true });
    await page.goto(pathToFileURL(host).href, { waitUntil: "load" });
    errors.length = 0;
    await page.addScriptTag({ path: screen.bundlePath });
    if (errors.length) throw new Error(errors[0]);
    const { meta, states } = await page.evaluate(() => ({ meta: window.__vms.meta, states: window.__vms.states }));
    const view = { width: target.width, height: target.height, scale: target.scale, ...(meta.viewport ?? {}) };
    for (const state of states) {
      errors.length = 0;
      await page.setViewport({ width: view.width, height: view.height, deviceScaleFactor: view.scale });
      await page.goto(pathToFileURL(host).href, { waitUntil: "load" });
      await page.evaluate((w, h) => {
        document.documentElement.style.width = document.body.style.width = `${w}px`;
        document.documentElement.style.height = document.body.style.height = `${h}px`;
      }, view.width, view.height);
      await page.addScriptTag({ path: screen.bundlePath });
      if (target === targets.web) await page.evaluate(() => Promise.all(["400", "500", "700"].flatMap((w) => [`${w} 14px "DM Sans"`, `${w} 14px "Space Grotesk"`]).map((font) => document.fonts.load(font))));
      await page.evaluate((name) => window.__vms.mount(name, document.getElementById("root")), state);
      if (errors.length) throw new Error(`${state}: ${errors[0]}`);
      for (const label of await page.evaluate((name) => window.__vms.press(name), state)) {
        const found = await page.evaluate((label) => {
          const root = document.getElementById("root");
          const target =
            root.querySelector(`[aria-label="${CSS.escape(label)}"]`) ??
            [...root.querySelectorAll("*")].reverse().find((el) => el.textContent.trim() === label);
          target?.click();
          return Boolean(target);
        }, label);
        if (!found) throw new Error(`${state}: nothing to press for "${label}"`);
        await new Promise((done) => setTimeout(done, 60));
      }
      for (const { placeholder, value } of await page.evaluate((name) => window.__vms.fill(name), state)) {
        const found = await page.evaluate(({ placeholder, value }) => {
          const field = [...document.querySelectorAll("textarea, input")].find((el) => el.placeholder === placeholder);
          if (!field) return false;
          const proto = field.tagName === "TEXTAREA" ? HTMLTextAreaElement : HTMLInputElement;
          Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(field, value);
          field.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, { placeholder, value });
        if (!found) throw new Error(`${state}: no field with placeholder "${placeholder}"`);
        await new Promise((done) => setTimeout(done, 60));
      }
      const scroll = await page.evaluate((name) => window.__vms.scroll(name), state);
      if (scroll) {
        await page.evaluate((s) => {
          const el = [...document.querySelectorAll(s.selector)][0];
          if (el) el.scrollTop = s.to === "end" ? el.scrollHeight : s.to;
        }, scroll);
      }
      await page.evaluate(async (settle) => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
        await new Promise((done) => setTimeout(done, settle));
      }, target.settle);
      if (errors.length) throw new Error(`${state}: ${errors[0]}`);
      if (view.fit) {
        const full = await page.evaluate(() => document.getElementById("root").scrollHeight);
        if (full > view.height) {
          await page.setViewport({ width: view.width, height: full, deviceScaleFactor: view.scale });
          await page.evaluate((h) => {
            document.documentElement.style.height = document.body.style.height = `${h}px`;
          }, full);
          await new Promise((done) => setTimeout(done, 200));
        }
      }
      const html = await page.evaluate(() => document.getElementById("root").innerHTML);
      writeFileSync(join(out, "html", `${screen.id}--${state}.html`), `<div class="${target.scope}" data-screen="${screen.id}" data-state="${state}" data-layout-ignore>${html}</div>\n`);
      await page.screenshot({ path: join(dist, "shots", `${screen.id}--${state}.png`) });
      const rects = await page.evaluate(() => window.__vms.rects());
      if (rects) {
        mkdirSync(join(dist, "rects"), { recursive: true });
        writeFileSync(join(dist, "rects", `${screen.id}--${state}.json`), `${JSON.stringify(rects, null, 1)}\n`);
      }
      if (showKeys) for (const [key, hit] of await page.evaluate(() => window.__vms.queries())) console.log(`  ${screen.id}/${state} ${hit ? "fed " : "idle"} ${key}`);
    }
    const known = lock[screen.id];
    const changed = Boolean(known) && known.hash !== screen.hash && known.commit !== commit;
    if (stamp || !changed) lock[screen.id] = { hash: screen.hash, commit };
    manifest[screen.id] = { ...meta, device: target.device, width: view.width, height: view.height, states, sources: screen.sources.length, changed: changed && !stamp };
    for (const stale of (previous[screen.id]?.states ?? []).filter((s) => !states.includes(s))) dropFiles(screen.id, stale);
    console.log(`${screen.id}: ${states.join(", ")} (${screen.sources.length} app files)${changed && !stamp ? ` — app source changed since ${known.commit.slice(0, 9)}; review the shots, then \`pnpm run screens --stamp ${screen.id}\`` : ""}`);
  } catch (error) {
    const id = name.replace(/\.screen\.tsx$/, "");
    if (manifest[id]) manifest[id] = { ...manifest[id], stale: true };
    failed.push(name);
    console.error(`${name}: ${String(error.message ?? error).split("\n").slice(0, 8).join("\n")}`);
  }
}

await browser.close();
await nativeBrowser?.close();
for (const { host } of pages.values()) rmSync(host, { force: true });
if (!only.length) {
  for (const id of Object.keys(manifest).filter((id) => !seen.has(id))) {
    for (const state of manifest[id].states) dropFiles(id, state);
    delete manifest[id];
  }
}
writeFileSync(lockFile, `${JSON.stringify(lock, null, 2)}\n`);
writeFileSync(join(dist, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const cards = Object.entries(manifest)
  .flatMap(([id, entry]) =>
    entry.states.map((state) => {
      const desktop = entry.device === "desktop" && entry.width >= 1000;
      return `<figure><div class="${desktop ? "desktop" : "phone"}">${readFileSync(join(out, "html", `${id}--${state}.html`), "utf8")}</div><figcaption><b>${id}</b> ${state}${entry.changed ? " · changed upstream" : ""}<br>${entry.title ?? ""}</figcaption></figure>`;
    })
  )
  .join("\n");
writeFileSync(
  join(dist, "index.html"),
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Viva Mais screens</title><link rel="stylesheet" href="assets/screens/screens.css"><link rel="stylesheet" href="assets/screens/web.css"><style>body{margin:0;padding:40px;background:#F3F4FA;font:14px/20px system-ui;color:#17151E;display:flex;flex-wrap:wrap;gap:40px}figure{margin:0}.phone{position:relative;width:402px;height:874px;border-radius:54px;overflow:hidden;background:#fff;box-shadow:0 20px 50px rgba(53,14,111,.18)}.desktop{position:relative;width:720px;height:450px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 20px 50px rgba(53,14,111,.18)}.desktop>.vmw{inset:auto;top:0;left:0;width:1440px;height:900px;transform:scale(.5);transform-origin:0 0}figcaption{margin-top:14px;color:#726F80}figcaption b{color:#17151E}</style></head><body>${cards}</body></html>\n`
);
console.log(`screens/dist: ${Object.keys(manifest).length} screens${failed.length ? `, ${failed.length} failed` : ""}`);
if (failed.length) process.exit(1);
