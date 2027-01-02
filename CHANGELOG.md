# Changelog

All notable changes to `@glorious-works/signal-ui` are documented here. Release tags (`vX.Y.Z`) publish their matching section from this file as the GitHub Release notes alongside the browser bundles and stylesheet.

## [0.3.1] - 2027-01-02

### Changed
- A selected day now looks different when it is hovered (an inner ring) or in the past (a softer fill and regular weight).

### Fixed
- In forced colours, the highlighted zone's second line and UTC offset use the system highlight text colour. They were close to unreadable against a dark highlight.
- Changing the zone in code while the list is open moves the current-zone mark to the new zone. The active option and search stay put.
- New `presets` no longer move the hour grid's Tab stop back to the selected hour.

## [0.3.0] - 2026-12-17

### Added
- Light, dark and automatic themes. Set `data-gw-theme="light" | "dark" | "auto"` on a picker (or the new `theme` option) or any surrounding element; the closest setting wins. Pages with no setting stay light, even on a dark device. `auto` uses a CSS media query only.
- Semantic colour tokens (`--gw-surface`, `--gw-surface-raised`, `--gw-text`, `--gw-text-muted`, `--gw-border`, `--gw-selected`, `--gw-on-selected`, `--gw-focus`, `--gw-today`, `--gw-disabled` and related roles) that hosts can set to match their own design. The palette variables still work.
- `update(options)` on every controller, plus `open()`, `close()`, `focus()` and `isOpen()`.
- New options on every picker and React component: `theme`, `onOpenChange(open)`, `ariaDescribedBy` and `invalid`. React components accept a ref with `focus()`, `open()` and `close()`.
- `sampleMs` on the zone picker. Offsets use `sampleMs`, then `getSampleMs()`, then the current clock.
- `signal-ui.zone.iife.js`: a browser bundle with only `createZonePicker`, `canonicalZone` and `zonePlaceName` for pages that need just the zone picker. Releases now publish it with `signal-ui.iife.js` and `signal-ui.css`.

### Changed
- React components apply changes to `shortcuts`, `presets`, `featuredZones`, `getSampleMs`, `browserZone`, `compact`, `ariaLabel` and `labelId` to the live picker instead of using stale values or rebuilding it, so an open popover, focus, search and typed input survive. Only a new `id` remounts.
- A selected day that is also today keeps its today ring. The keyboard-active zone option has a focus outline. Chips, hour and minute cells, stepper buttons and typed inputs share one focus ring.
- CI checks the built file list, public exports, React-free entry points and size budgets, and runs the browser tests in Chromium and WebKit, with React 18 and React 19 fixtures.

### Fixed
- In Safari, clicking a picker trigger while the host re-rendered could be ignored.

## [0.2.2] - 2026-12-17

### Fixed
- React pickers restore the controlled value when the parent rejects a change.
- Keyboard navigation in the hour grid follows the visible column count.
- Calendar navigation and selection stay within 1970–9999. Calendar days have 44px touch targets on coarse pointers and phones down to 320px wide.
- Reopening the zone picker brings the active option into view.
- CI and release checks verify the package, lockfile and latest changelog versions. Releases also verify the tag.

## [0.2.1] - 2026-12-17

### Fixed
- Mount the `<640px` mobile bottom-sheet backdrop (`.gw-popover-backdrop`) inside `.gw-picker` right before `.gw-popover`, rather than on `document.body`, and remove it cleanly on close or resize. Prevents host pages with their own stacking contexts (such as `.page-body { z-index: 2 }` on `glorious.works/talk/`) from painting the bottom sheet behind the backdrop.

## [0.2.0] - 2026-12-17

### Added
- Canonical `lat` and `lon` coordinates on all 153 cities in `src/data/cities.json` so Sundial, Until, and `/talk/` share a single city dataset.
- `cityById` and `searchCities` exports in `@glorious-works/signal-ui/zones`, plus `{ includeUtc?: boolean }` on `isAbbreviation` so city-only search can reject `UTC` while zone search accepts it.
- `compact?: boolean` (`.gw-is-compact`, intrinsic inline trigger width at 36px desktop / 44px touch) and `disabled?: boolean` + `setDisabled()` across `createDatePicker`, `createTimePicker`, `createZonePicker`, and their React adapters (`SignalDatePicker`, `SignalTimePicker`, `SignalZonePicker`).

## [0.1.0] - 2026-12-17

### Added
- Initial extraction of the Glorious Works Signal Bench pickers and IANA zone engine into a standalone, zero-dependency, MIT-licensed package (`@glorious-works/signal-ui`).
- Three CSP-safe (`style-src 'self'`, zero inline styles) pickers in `@glorious-works/signal-ui/pickers`:
  - `createDatePicker`: Cobalt-headed calendar with year and month steppers, roving arrow-key navigation, muted past dates, tomato today ring, true calendar-month `+1 month`, quick chips, and direct jump-to-date input.
  - `createTimePicker`: Direct 24-hour `HH:MM` entry, four single-row presets (`09:00`, `12:00`, `18:00`, `20:00`), roving 24-hour grid, quarter-hour buttons, fine minute stepper, and closed-trigger `ArrowUp`/`ArrowDown` 15-minute nudges.
  - `createZonePicker`: Browsable trigger listing `Local` plus major hubs immediately, live search across curated cities and browser IANA zones, IANA IDs per row, and ambiguous abbreviation rejection (`IST`, `CST`, `EST`, `BST`).
- Viewport-aware popover positioning via `.gw-*` CSS classes (desktop upward auto-flip and right-alignment, `<640px` mobile bottom sheets, Escape focus restoration, and synchronous document listener attachment on open).
- Optional thin React 18/19 wrappers (`@glorious-works/signal-ui/react`), shared Signal SVG icon helpers (`@glorious-works/signal-ui/icons`), DST-safe civil-date helpers (`@glorious-works/signal-ui/dates`), and canonical IANA zone utilities (`@glorious-works/signal-ui/zones`).
- Standalone `dist/signal-ui.iife.js` (`window.GloriousSignalUI`) and `dist/signal-ui.css` assets published on versioned GitHub Releases for Hugo and static HTML consumers.
- Vitest unit tests, cross-zone Playwright tests (`Europe/London`, `America/Chicago`, `Australia/Sydney`) under strict CSP, and `DESIGN.md` / `PRODUCT.md` specifications.
