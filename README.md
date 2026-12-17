# @glorious-works/signal-ui

Shared, zero-dependency **Date**, **Time**, and **Time Zone** pickers plus the canonical IANA zone and civil-date engine for the [Glorious Works](https://glorious.works/) estate.

Built to work identically across vanilla TypeScript/Vite apps (`until`), React/Next.js apps (`sundial`), and Hugo or static HTML pages (`glorious.works/talk/`), with zero cookies, zero browser storage, and strict `style-src 'self'` CSP compatibility.

## What it provides

- **Date picker (`createDatePicker` / `SignalDatePicker`):** Cobalt-headed calendar popover with year and month steppers, roving arrow-key navigation, muted past dates, tomato today indicator, true calendar-month `+1 month`, quick chips, and direct jump-to-date input.
- **Mechanical time picker (`createTimePicker` / `SignalTimePicker`):** Direct 24-hour `HH:MM` typing, four single-row presets (`09:00`, `12:00`, `18:00`, `20:00`), roving 24-hour matrix, quarter-hour buttons, fine minute stepper, and closed-trigger `ArrowUp`/`ArrowDown` 15-minute nudges.
- **Time zone picker (`createZonePicker` / `SignalZonePicker`):** Browsable trigger listing `Local` plus major hubs immediately, live search across 150+ curated cities and every browser IANA zone, IANA IDs displayed on every row, and clear rejection of ambiguous abbreviations (`IST`, `CST`, `EST`, `BST`).
- **Viewport-aware with zero inline styles:** Auto-flips upward and right-aligns on desktop; shifts to fixed bottom sheets under `640px` with `>=44px` touch targets and full Escape focus restoration.
- **Shared IANA & civil-date maths (`zones`, `dates`):** Single source of truth for curated cities, legacy V8/ICU zone normalization (`Asia/Calcutta` -> `Asia/Kolkata`, `Europe/Kiev` -> `Europe/Kyiv`), DST-safe civil day arithmetic, and wall-clock conversion.

## Installing (Node / Vite / Next.js)

Pin a release tag directly from GitHub (no registry auth or build-on-install step needed):

```json
{
  "dependencies": {
    "@glorious-works/signal-ui": "github:glorious-works/signal-ui#v0.2.2"
  }
}
```

### Vanilla TypeScript / Vite

```ts
import "@glorious-works/signal-ui/styles.css";
import { createDatePicker, createTimePicker, createZonePicker } from "@glorious-works/signal-ui";

const picker = createDatePicker({
  id: "event-date",
  labelId: "event-date-label",
  initial: "2026-12-25",
  onChange: (iso) => console.log(iso),
});
host.appendChild(picker.element);
```

### React / Next.js

```tsx
import "@glorious-works/signal-ui/styles.css";
import { SignalDatePicker, SignalTimePicker, SignalZonePicker } from "@glorious-works/signal-ui/react";
```

### Hugo / static HTML

Download `signal-ui.iife.js` and `signal-ui.css` from a versioned [GitHub Release](https://github.com/glorious-works/signal-ui/releases) and mount via `window.GloriousSignalUI`.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) and [GitHub Releases](https://github.com/glorious-works/signal-ui/releases).

## Licence

MIT (see [LICENSE](LICENSE)).
