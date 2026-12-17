// Bundles the development-only React fixture against React 18 and React 19 into e2e/.fixtures/.
// React 18 lives in its own e2e/react18 package, because its react-dom cannot share React 19's root.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";

const root = resolve(import.meta.dirname, "..");
const react18 = resolve(root, "e2e/react18");
if (!existsSync(resolve(react18, "node_modules/react-dom"))) {
  execFileSync("npm", ["ci", "--prefix", react18, "--no-audit", "--no-fund"], { stdio: "inherit" });
}

const fromReact18 = {
  name: "react-18",
  setup(b) {
    b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (args) =>
      args.resolveDir === react18 ? undefined : b.resolve(args.path, { kind: args.kind, resolveDir: react18 }),
    );
  },
};

for (const version of ["18", "19"]) {
  await build({
    entryPoints: [resolve(root, "e2e/fixtures/react-fixture.tsx")],
    outfile: resolve(root, `e2e/.fixtures/react${version}.js`),
    bundle: true,
    format: "iife",
    target: "es2022",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
    plugins: version === "18" ? [fromReact18] : [],
    logLevel: "warning",
    logOverride: { "ignored-bare-import": "silent" },
  });
}
