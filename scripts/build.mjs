import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// 1. ESM subpath bundles (splitting keeps cities.json in one shared chunk; react stays external).
await build({
  entryPoints: {
    index: resolve(root, "src/index.ts"),
    zones: resolve(root, "src/zones.ts"),
    dates: resolve(root, "src/dates.ts"),
    icons: resolve(root, "src/icons.ts"),
    pickers: resolve(root, "src/pickers.ts"),
    react: resolve(root, "src/react.ts"),
  },
  outdir: dist,
  bundle: true,
  splitting: true,
  format: "esm",
  target: "es2022",
  external: ["react"],
  chunkNames: "chunks/[name]-[hash]",
  sourcemap: false,
  legalComments: "none",
});

// 2. Standalone IIFE bundles for Hugo and static HTML sites (window.GloriousSignalUI):
// the complete library, and the zone picker alone. Both share one stylesheet.
for (const [entry, file] of [
  ["src/iife.ts", "signal-ui.iife.js"],
  ["src/iife-zone.ts", "signal-ui.zone.iife.js"],
]) {
  await build({
    entryPoints: [resolve(root, entry)],
    outfile: resolve(dist, file),
    bundle: true,
    format: "iife",
    globalName: "GloriousSignalUI",
    target: "es2022",
    minify: true,
    legalComments: "none",
  });
}

// 3. Standalone CSP-safe Signal stylesheet.
copyFileSync(resolve(root, "src/styles/signal-ui.css"), resolve(dist, "signal-ui.css"));

// 4. TypeScript declaration files (.d.ts).
execFileSync(resolve(root, "node_modules/.bin/tsc"), ["-p", resolve(root, "tsconfig.build.json")], {
  stdio: "inherit",
});
