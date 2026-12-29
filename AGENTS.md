# signal-ui

`@glorious-works/signal-ui`: shared, zero-dependency Signal Bench date, time, and time zone pickers plus canonical IANA zone and civil-date utilities for the Glorious Works web estate (`until`, `sundial`, static HTML pages, and future web tools).

**Stack:** TypeScript + esbuild (zero runtime dependencies), Vitest, Playwright. Commits clean built artifacts in `dist/` (ESM subpath bundles, `.d.ts` declarations, standalone `dist/signal-ui.iife.js` and zone-only `dist/signal-ui.zone.iife.js`, and `dist/signal-ui.css`) so consumers can pin `"@glorious-works/signal-ui": "github:glorious-works/signal-ui#vX.Y.Z"` with zero build-on-install overhead, while Hugo and static HTML sites pull the browser bundles and `signal-ui.css` from versioned GitHub Releases.

## Key files
- `src/dates.ts`: strict Gregorian civil-date parsing, validation, calendar-month arithmetic, and DST-safe day diffs.
- `src/zones.ts`, `src/data/cities.json`: canonical curated city list, legacy V8/ICU IANA normalization (`Asia/Calcutta` -> `Asia/Kolkata`, etc.), city/zone search, abbreviation rejection (`IST`, `CST`, `EST`, `BST`), and wall-clock/offset helpers.
- `src/pickers.ts`, `src/icons.ts`: CSP-safe (`style-src 'self'`, zero inline styles) `createDatePicker`, `createTimePicker`, and `createZonePicker` with `.gw-*` namespaced markup, roving-tabindex keyboard nav, Escape focus restoration, desktop upward auto-flip, and `<640px` mobile bottom sheets.
- `src/styles/signal-ui.css`: self-contained stylesheet. Palette variables on `:root`; semantic tokens (`--gw-surface`, `--gw-text`, ...) read with light fallbacks and set by `[data-gw-theme]`; private `--_gw-*` values resolved on `.gw-picker`. Never declare semantic tokens on `:root` in the library, or explicit light themes stop winning.
- `src/react.ts`: optional thin React 18/19 wrappers (`SignalDatePicker`, `SignalTimePicker`, `SignalZonePicker`) over the same DOM pickers. Options go through the controller's `update()`; only `id` remounts.
- `src/iife.ts`, `src/iife-zone.ts`: standalone global bundles (`window.GloriousSignalUI`), full and zone-only, for Hugo and static HTML sites.
- `scripts/check-dist.mjs`: dist file list, public exports, React-free entries, zone-bundle contents and byte budgets (zone ≤31,000 B minified and ≤11,000 B gzip, full ≤17,000 B gzip, CSS ≤5,000 B gzip, zone at least 25% smaller gzip than full).
- `PRODUCT.md`, `DESIGN.md`: product contract and design-system tokens checked by Impeccable.
- `scripts/build.mjs`: builds ESM bundles, IIFE bundle, CSS copy, and `.d.ts` declarations into `dist/`.
- `demo/`, `e2e/`: strict-CSP picker demo workbench (`index.html`, `themes.html`, `zone.html`, `react.html`) and Playwright tests in three zones (`Europe/London`, `America/Chicago`, `Australia/Sydney`) plus WebKit for tests tagged `@webkit`.
- `e2e/fixtures/react-fixture.tsx`, `e2e/react18/`, `scripts/build-fixtures.mjs`: dev-only React fixture, bundled for React 19 (root devDependencies) and React 18 (its own small package, because the two `react-dom` versions conflict) into the ignored `e2e/.fixtures/` by Playwright's global setup (`e2e/global-setup.mjs`), so the fixtures are fresh even when a running demo server is reused.

## Conventions and gotchas
- Public MIT repo: no personal names, employer references, or private dates in code, fixtures, or commit history.
- Zero storage invariant: never write to `document.cookie`, `localStorage`, or `sessionStorage`.
- Strict CSP invariant: never set `element.style.*` inline in JS or inject `<style>` tags; use `.gw-*` CSS classes only.
- Committed `dist/` invariant: always run `npm run build` after any `src/` change and commit updated `dist/`. CI checks `git diff --exit-code dist/`.
- Commits are authored as `Glorious Works <hello@glorious.works>`, set in this repo's git config. Merge PRs locally with `git merge --ff-only` on `main`, never GitHub's merge button.
- Push using `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push`.

## Releasing a new version
1. Add a `## [X.Y.Z] - YYYY-MM-DD` section to `CHANGELOG.md`, update the manifest and lockfile with `npm version X.Y.Z --no-git-tag-version`, run `npm run build`, verify all checks pass (including `node scripts/release-notes.mjs vX.Y.Z`), and merge to `main`.
2. Tag `vX.Y.Z` on `main` and push the tag (`git push origin vX.Y.Z`). The Release workflow publishes `signal-ui.iife.js`, `signal-ui.zone.iife.js` and `signal-ui.css` on the GitHub Release using the matching section of `CHANGELOG.md`.
3. Update consumer repos (`until`, `sundial`, and any static HTML hosts) to `#vX.Y.Z`.

## Verify
```sh
npm ci
node scripts/check-version.mjs
npm run typecheck
npm test
npm run build
git diff --exit-code dist/ && test -z "$(git status --porcelain dist/)"
node scripts/check-dist.mjs
npx playwright install chromium webkit
npm run test:e2e
```
