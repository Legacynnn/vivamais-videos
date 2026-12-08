import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { requireCheckout, root } from "../tools/monorepo.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const mono = requireCheckout();
const appRoot = join(mono, "apps/web");
const webUi = join(mono, "packages/web-ui/src");

const shim = (name) => join(here, "web-shims", name);
const packages = {
  "next/navigation": shim("pkg-next-navigation.cjs"),
  "next/link": shim("pkg-next-link.cjs"),
  "next/image": shim("pkg-next-image.cjs"),
  "next/dynamic": shim("pkg-next-dynamic.cjs"),
  "next/script": shim("pkg-next-script.cjs"),
  "@tanstack/react-query": join(here, "shims/pkg-query.cjs"),
  "@vivamais/theme/tokens.json": join(mono, "packages/theme/tokens.json"),
  "@vivamais/theme/palette": join(mono, "packages/theme/palette.cjs"),
  "@vivamais/tours": join(mono, "packages/tours/src/index.ts"),
  "@vivamais/ai-client": join(mono, "packages/ai-client/src/index.ts"),
  "@vivamais/medical-record": join(mono, "packages/medical-record/src/index.ts"),
};
const stubbed = /^(next\/(font|headers|server|cache|og|script)(\/|$)|server-only$|react-cookie$|axios$|@vivamais\/(guided|attribution)(\/|$)|@stream-io\/|@react-pdf\/|pdfjs-dist|jsrsasign|@ai-sdk\/|ai$|@paper-design\/)/;
const lookup = [join(here, "..", "studio"), root, join(root, "remotion")];

export const extensions = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs", ".json"];
export const media = Object.fromEntries([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".mp4", ".mp3", ".ttf", ".woff2"].map((ext) => [ext, "file"]));

function mockFor(path) {
  for (const ext of [".tsx", ".ts"]) {
    const file = join(here, "web/mocks", `${path}${ext}`);
    if (existsSync(file)) return file;
  }
  return null;
}

function webUiPath(path) {
  if (path === "theme") return "theme/ThemeProvider";
  if (path === "icons") return "icons/index";
  return path;
}

export const resolver = {
  name: "screens-web",
  setup(api) {
    api.onResolve({ filter: /^@\// }, (args) => {
      const path = args.path.slice(2);
      const mock = mockFor(path);
      if (path === "api/api" && mock && !args.importer.startsWith(join(here, "web/mocks"))) return { path: "api/api", namespace: "vm-api" };
      if (mock && !args.importer.startsWith(join(here, "web/mocks"))) return { path: mock };
      if (path.startsWith("api/")) return { path: join(here, "web-shims/pkg-generic.cjs") };
      return api.resolve(`./${path}`, { resolveDir: appRoot, kind: args.kind });
    });
    api.onLoad({ filter: /.*/, namespace: "vm-api" }, () => {
      const mock = mockFor("api/api");
      const own = new Set([...readFileSync(mock, "utf8").matchAll(/export (?:async )?(?:function|const|let) (\w+)/g)].map((m) => m[1]));
      const real = readFileSync(join(appRoot, "api/api.ts"), "utf8");
      const names = [...new Set([...real.matchAll(/export (?:async )?(?:function\*? ?|const |let |class )(\w+)/g)].map((m) => m[1]))].filter((n) => !own.has(n));
      const lines = [`import { stub as __stub } from ${JSON.stringify(mock)};`, `export * from ${JSON.stringify(mock)};`, ...names.map((n) => `export const ${n} = __stub(${JSON.stringify(n)});`)];
      return { contents: lines.join("\n"), loader: "ts", resolveDir: here };
    });
    api.onResolve({ filter: /^@screens\// }, (args) => api.resolve(`./${args.path.slice(9)}`, { resolveDir: here, kind: args.kind }));
    api.onResolve({ filter: /^@vivamais\/web-ui\// }, (args) => {
      const path = args.path.slice("@vivamais/web-ui/".length);
      if (path.endsWith(".css")) return { path: join(here, "web-shims/empty.cjs") };
      return api.resolve(`./${webUiPath(path)}`, { resolveDir: webUi, kind: args.kind });
    });
    api.onResolve({ filter: /^@vivamais\/brand\// }, (args) => api.resolve(`./${args.path.slice("@vivamais/brand/".length)}`, { resolveDir: join(mono, "packages/brand/src"), kind: args.kind }));
    api.onResolve({ filter: /^@vivamais\/sdk\// }, (args) => {
      const [scope, ...rest] = args.path.slice("@vivamais/sdk/".length).split("/");
      const generated = join(mono, "packages/sdk/src/generated", scope);
      if (scope === "mutator") return { path: join(here, "web-shims/pkg-generic.cjs") };
      if (rest[0] === "model") return { path: join(generated, "model/index.ts") };
      if (rest[0] === "zod") return { path: join(generated, "zod", rest[1], `${rest[1]}.zod.ts`) };
      return { path: join(generated, "endpoints", rest[0], `${rest[0]}.ts`) };
    });
    api.onResolve({ filter: /^[^./]/ }, async (args) => {
      if (args.kind === "entry-point") return null;
      if (args.path in packages) return { path: packages[args.path] };
      if (/^next\/(link|image|navigation|dynamic|script)$/.test(args.path)) return null;
      if (args.path === "next" || args.path === "next/types") return { path: join(here, "web-shims/pkg-generic.cjs") };
      if (stubbed.test(args.path)) return { path: join(here, "web-shims/pkg-generic.cjs") };
      if (args.pluginData === "lookup") return null;
      const motion = { "framer-motion": shim("framer-motion.mjs"), "motion/react": shim("motion-react.mjs") }[args.path];
      if (motion && args.importer !== motion) return { path: motion };
      const single = /^(react|react-dom)(\/|$)/.test(args.path);
      const dirs = args.importer.includes("/node_modules/") && !single ? [args.resolveDir, ...lookup] : lookup;
      for (const dir of dirs) {
        const result = await api.resolve(args.path, { resolveDir: dir, kind: args.kind, pluginData: "lookup" });
        if (!result.errors.length) return { path: result.path };
      }
      return { path: join(here, "web-shims/pkg-generic.cjs") };
    });
  },
};

export const define = { __DEV__: "false", "process.env.NODE_ENV": '"production"', "process.env": "{}", global: "globalThis" };
