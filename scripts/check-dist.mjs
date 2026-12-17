// Checks the built dist/: its file list, public exports, React-free entry points,
// the zone-only bundle's contents, and byte budgets. Run after `npm run build`.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { gzipSync } from "node:zlib";

const dist = resolve(import.meta.dirname, "..", "dist");
const read = (file) => readFileSync(resolve(dist, file));
const failures = [];
const check = (ok, message) => ok || failures.push(message);

// 1. File list: exactly these files, plus the shared ESM chunks.
const ENTRIES = ["dates", "icons", "index", "pickers", "react", "zones"];
const expected = [
  ...ENTRIES.flatMap((e) => [`${e}.d.ts`, `${e}.js`]),
  "iife-zone.d.ts",
  "iife.d.ts",
  "signal-ui.css",
  "signal-ui.iife.js",
  "signal-ui.zone.iife.js",
].sort();
const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => resolve(d.parentPath, d.name).slice(dist.length + 1));
const chunks = files.filter((f) => f.startsWith("chunks/"));
check(chunks.length > 0 && chunks.every((f) => /^chunks\/chunk-[A-Z0-9]{8}\.js$/.test(f)), `Unexpected chunks: ${chunks}`);
assert.deepEqual(files.filter((f) => !f.startsWith("chunks/")).sort(), expected, "dist/ file list changed");

// 2. Public exports. The full global and the ESM entries keep every v0.2.2 export.
const ZONES = ["DAY", "FEATURED_ZONES", "HOUR", "MIN", "SEC", "canonicalZone", "cityById", "cityForZone", "detectBrowserZone", "formatUtcOffset", "getCities", "isAbbreviation", "isValidZone", "localToInstant", "offsetMin", "searchCities", "searchZones", "wallOf", "zoneAbbr", "zonePlaceName"];
const DATES = ["addCalendarMonths", "addCivilDays", "civilDayDiff", "formatCivilDate", "formatTriggerDate", "isValidCivilDate", "parseCivilDate"];
const ICONS = ["calendarIcon", "chevronDownIcon", "chevronLeftIcon", "chevronRightIcon", "chevronsLeftIcon", "chevronsRightIcon", "clockIcon", "globeIcon", "makeSignalIcon", "searchIcon"];
const PICKERS = ["closeAnyPopover", "createDatePicker", "createTimePicker", "createZonePicker", "parseFlexibleTime"];
const EXPORTS = {
  index: [...ZONES, ...DATES, ...ICONS, ...PICKERS],
  zones: ZONES,
  dates: DATES,
  icons: ICONS,
  pickers: PICKERS,
  react: ["SignalDatePicker", "SignalTimePicker", "SignalZonePicker"],
};
for (const [entry, names] of Object.entries(EXPORTS)) {
  const mod = await import(pathToFileURL(resolve(dist, `${entry}.js`)).href);
  assert.deepEqual(Object.keys(mod).sort(), [...names].sort(), `${entry}.js exports changed`);
}

function globalKeys(file) {
  const sandbox = {};
  vm.runInNewContext(read(file).toString(), sandbox);
  return Object.keys(sandbox.GloriousSignalUI ?? {}).sort();
}
assert.deepEqual(globalKeys("signal-ui.iife.js"), [...EXPORTS.index].sort(), "Full global exports changed");
assert.deepEqual(globalKeys("signal-ui.zone.iife.js"), ["canonicalZone", "createZonePicker", "zonePlaceName"], "Zone global exports changed");

// 3. Only the React adapter may reference React.
const reactRef = /\bfrom\s*["']react|require\(["']react|import\(["']react/;
for (const file of files.filter((f) => f.endsWith(".js") && f !== "react.js")) {
  check(!reactRef.test(read(file).toString()), `${file} references React`);
}

// 4. The zone bundle leaves out the date and time pickers, and keeps the zone engine.
const zone = read("signal-ui.zone.iife.js").toString();
for (const marker of [/Choose date/, /Choose time(?! zone)/, /Jump to date/, /24-hour time/, /Decrease minute/, /gw-cal-/, /gw-time-/, /Previous month/]) {
  check(!marker.test(zone), `Zone bundle contains date or time picker code: ${marker}`);
}
for (const marker of ["Choose time zone", "Asia/Calcutta", "london-gb", "are ambiguous"]) {
  check(zone.includes(marker), `Zone bundle is missing ${marker}`);
}

// 5. Byte budgets (decimal bytes, gzip at Node's default level).
const size = (file) => ({ raw: read(file).length, gzip: gzipSync(read(file)).length });
const full = size("signal-ui.iife.js");
const zoneOnly = size("signal-ui.zone.iife.js");
const css = size("signal-ui.css");
const V022 = { full: { raw: 44358, gzip: 14763 }, css: { raw: 15049, gzip: 3157 } };
const saving = 1 - zoneOnly.gzip / full.gzip;
check(zoneOnly.raw <= 31000, `Zone JS ${zoneOnly.raw} B minified exceeds 31,000 B`);
check(zoneOnly.gzip <= 11000, `Zone JS ${zoneOnly.gzip} B gzip exceeds 11,000 B`);
check(full.gzip <= 17000, `Full JS ${full.gzip} B gzip exceeds 17,000 B`);
check(css.gzip <= 5000, `CSS ${css.gzip} B gzip exceeds 5,000 B`);
check(saving >= 0.25, `Zone JS saves ${(saving * 100).toFixed(1)}% gzip, under 25%`);

const diff = (now, then) => `${now - then >= 0 ? "+" : ""}${now - then}`;
console.table({
  "signal-ui.iife.js": { ...full, "vs v0.2.2 raw": diff(full.raw, V022.full.raw), "vs v0.2.2 gzip": diff(full.gzip, V022.full.gzip) },
  "signal-ui.zone.iife.js": { ...zoneOnly, "vs v0.2.2 raw": diff(zoneOnly.raw, V022.full.raw), "vs v0.2.2 gzip": diff(zoneOnly.gzip, V022.full.gzip) },
  "signal-ui.css": { ...css, "vs v0.2.2 raw": diff(css.raw, V022.css.raw), "vs v0.2.2 gzip": diff(css.gzip, V022.css.gzip) },
});
console.log(`Zone-only saving against the full bundle: ${(saving * 100).toFixed(1)}% gzip, ${((1 - zoneOnly.raw / full.raw) * 100).toFixed(1)}% minified.`);

if (failures.length) {
  console.error(failures.map((f) => `FAIL ${f}`).join("\n"));
  process.exit(1);
}
