import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const { version } = JSON.parse(read("package.json"));
const lock = JSON.parse(read("package-lock.json"));
const heading = read("CHANGELOG.md").match(/^## \[([^\]]+)\]/m);
assert.equal(lock.version, version, "Lockfile version differs from package.json");
assert.equal(lock.packages[""].version, version, "Lockfile root differs from package.json");
assert.equal(heading?.[1], version, "Latest changelog entry differs from package.json");
if (process.argv[2]) {
  assert.equal(process.argv[2], "v" + version, "Release tag differs from package.json");
}
