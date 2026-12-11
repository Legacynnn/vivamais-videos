import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export function findLocaleChrome() {
  if (process.env.CHROME_LOCALE) return process.env.CHROME_LOCALE;
  const base = join(homedir(), ".cache/vm-chrome/chrome");
  if (existsSync(base)) {
    for (const version of readdirSync(base).sort().reverse()) {
      const bin = join(base, version, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      if (existsSync(bin)) return bin;
    }
  }
  throw new Error("locale: 'pt-BR' needs a full Chrome: npx @puppeteer/browsers install chrome@stable --path ~/.cache/vm-chrome (or set CHROME_LOCALE)");
}

export const localeArgs = (locale) => [`--lang=${locale}`, ...(process.platform === "darwin" ? ["-AppleLanguages", `(${locale})`] : [])];

export function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const system = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (existsSync(system)) return system;
  const cache = join(homedir(), ".cache/puppeteer/chrome");
  if (existsSync(cache)) {
    for (const version of readdirSync(cache).sort().reverse()) {
      const bin = join(cache, version, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      if (existsSync(bin)) return bin;
    }
  }
  const playwright = join(homedir(), "Library/Caches/ms-playwright");
  if (existsSync(playwright)) {
    for (const dir of readdirSync(playwright).filter((d) => d.startsWith("chromium")).sort().reverse()) {
      for (const bin of [
        join(playwright, dir, "chrome-headless-shell-mac-arm64/chrome-headless-shell"),
        join(playwright, dir, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
        join(playwright, dir, "chrome-mac/Chromium.app/Contents/MacOS/Chromium"),
      ])
        if (existsSync(bin)) return bin;
    }
  }
  const remotion = join(fileURLToPath(new URL("..", import.meta.url)), "node_modules/.remotion/chrome-headless-shell");
  for (const bin of [join(remotion, "mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"), join(remotion, "mac-x64/chrome-headless-shell-mac-x64/chrome-headless-shell")]) if (existsSync(bin)) return bin;
  throw new Error("Chrome not found. Set CHROME=/path/to/chrome");
}
