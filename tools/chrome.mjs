import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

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
