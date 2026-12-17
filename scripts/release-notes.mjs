import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const rawArg = process.argv[2];
if (!rawArg) {
  console.error("Usage: node scripts/release-notes.mjs <vX.Y.Z|X.Y.Z>");
  process.exit(1);
}

const version = rawArg.replace(/^v/, "");
const changelog = readFileSync(resolve(import.meta.dirname, "..", "CHANGELOG.md"), "utf8");
const headingRe = new RegExp(`^## \\[${version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\][^\\n]*\\n`, "m");
const match = headingRe.exec(changelog);
if (!match) {
  console.error(`No CHANGELOG.md entry found for version ${version}`);
  process.exit(1);
}

const rest = changelog.slice(match.index + match[0].length);
const nextIdx = rest.search(/^## \[/m);
const body = (nextIdx === -1 ? rest : rest.slice(0, nextIdx)).trim();
if (!body) {
  console.error(`CHANGELOG.md entry for version ${version} is empty`);
  process.exit(1);
}

process.stdout.write(`${body}\n`);
