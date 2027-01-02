# @glorious-works/signal-ui

Shared, zero-dependency **Date**, **Time**, and **Time Zone** pickers plus the canonical IANA zone and civil-date engine for the [Glorious Works](https://glorious.works/) estate.

Built to work identically across vanilla TypeScript/Vite apps (`until`), React/Next.js apps (`sundial`), and Hugo or static HTML pages, with zero cookies, zero browser storage, and strict `style-src 'self'` CSP compatibility.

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
    "@glorious-works/signal-ui": "github:glorious-works/signal-ui#v0.3.1"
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

Every option except `id` and the initial value can change later without rebuilding the picker:

```ts
picker.update({ shortcuts: nextShortcuts, compact: true, theme: "dark" });
picker.update({ invalid: true, ariaDescribedBy: "event-date-error" });
```

Controllers also have `open()`, `close()`, `focus()` and `isOpen()`. `onOpenChange(open)` is called once for each real open and close, however it happens (pointer, keyboard, outside click, another picker opening, disabling, `destroy()` or the methods above).

### React / Next.js

```tsx
import "@glorious-works/signal-ui/styles.css";
import { useRef, useState } from "react";
import { SignalTimePicker, type SignalPickerHandle } from "@glorious-works/signal-ui/react";

function StartTime() {
  const [time, setTime] = useState("09:00");
  const [error, setError] = useState("");
  const picker = useRef<SignalPickerHandle>(null);
  return (
    <>
      <span id="start-label">Start</span>
      <SignalTimePicker
        ref={picker}
        id="start"
        labelId="start-label"
        value={time}
        onChange={(next) => (next === "12:00" ? setError("Choose another time.") : (setError(""), setTime(next)))}
        invalid={Boolean(error)}
        ariaDescribedBy={error ? "start-error" : undefined}
        onOpenChange={(open) => console.log(open)}
      />
      {error && <p id="start-error" role="alert">{error}</p>}
    </>
  );
}
```

- **Controlled values are authoritative.** The picker shows `value`. If `onChange` rejects or transforms a proposal, the trigger shows the parent's value before the next paint. Setting `value` from code never calls `onChange`.
- **Props update in place.** `shortcuts`, `presets`, `featuredZones`, `getSampleMs`, `browserZone`, `compact`, `theme`, `disabled`, `invalid`, `ariaLabel`, `labelId` and `ariaDescribedBy` apply to the live picker. An open popover, focus, an active search and a half-typed time survive the change. Fresh arrays and inline callbacks with the same content are fine. Only a new `id` mounts a new picker.
- **Ref:** `focus()`, `open()` and `close()`.
- **Sample instant:** the zone picker shows offsets and abbreviations for `sampleMs` if given, otherwise the latest `getSampleMs()`, otherwise the current clock. The trigger and the list always use the same instant, so they agree across a DST change.
- Works with React 18 and 19, including Strict Mode. The other entry points never import React.

### Hugo / static HTML

Download the files from a versioned [GitHub Release](https://github.com/glorious-works/signal-ui/releases), serve them from your own origin and use `window.GloriousSignalUI`:

| File | Contents | v0.3.1 size |
|---|---|---|
| `signal-ui.iife.js` | Every export: date, time and zone pickers, zones, dates, icons | 41,299 B (14,909 B gzip) |
| `signal-ui.zone.iife.js` | `createZonePicker`, `canonicalZone`, `zonePlaceName` only | 29,476 B (10,767 B gzip) |
| `signal-ui.css` | Styles for every picker | 21,891 B (4,476 B gzip) |

A page that needs only the zone picker loads the zone bundle, which is about 28% smaller compressed than the full bundle. Both bundles set the same global, so load one of them per page:

```html
<link rel="stylesheet" href="/assets/signal-ui.css">
<script src="/assets/signal-ui.zone.iife.js" defer></script>
<script src="/assets/app.js" defer></script>
```

To roll back, put back the previous release's IIFE, CSS and the template lines that load them together.

## Themes

Pickers are light unless you choose otherwise, even on a device set to dark mode. Set `data-gw-theme` on a picker (the `theme` option) or on any surrounding element. The closest setting wins, so different parts of a page can use different themes:

```html
<main data-gw-theme="auto">          <!-- follows prefers-color-scheme -->
  <section data-gw-theme="dark">...</section>
  <aside data-gw-theme="light">...</aside>
</main>
```

The library never reads storage, adds media-query listeners or writes inline styles: `auto` is a CSS media query, and switching a theme restyles an open picker without moving focus or losing a draft.

Colours come in three layers:

1. **Palette** (`--gw-signal`, `--gw-cobalt`, `--gw-tomato`, `--gw-cream`, `--gw-paper`, `--gw-ink`, `--gw-umber`) on `:root`, as in v0.2.
2. **Semantic tokens**, which the library reads but never declares on `:root`. Each falls back to the light palette when unset. A dark theme sets them.

   | Token | Light | Dark |
   |---|---|---|
   | `--gw-surface` | cream `#FFF8E7` | `#161A26` |
   | `--gw-surface-raised` | paper `#F4E8C8` | `#1F2433` |
   | `--gw-text` | ink `#1E1E1E` | `#FFF8E7` |
   | `--gw-text-muted` | umber `#655D4B` | `#A8A28F` |
   | `--gw-border` | ink | `#8A8472` |
   | `--gw-selected` / `--gw-on-selected` | cobalt / cream | `#FEC94E` / `#161A26` |
   | `--gw-focus` | ink | `#FEC94E` |
   | `--gw-today` | tomato `#C83C25` | `#F08A72` |
   | `--gw-disabled` | paper | `#1B1F2B` |

   Further tokens with the same pattern: `--gw-hover`, `--gw-on-hover`, `--gw-accent`, `--gw-header`, `--gw-on-header`, `--gw-action`, `--gw-on-action`, `--gw-invalid` and `--gw-color-scheme` (`light` or `dark`, for native inputs).
3. **Private resolved values** (`--_gw-*`) on `.gw-picker`. Don't set these.

To fit a host design, set semantic tokens on the element that carries the theme, or on any ancestor. A host that already has its own theme switch can map its variables once:

```css
:root { --gw-surface: var(--field); --gw-text: var(--ink); --gw-border: var(--rule-strong); }
:root[data-theme="dark"] { --gw-selected: #FEC94E; --gw-on-selected: #10131D; --gw-color-scheme: dark; }
```

An explicit `data-gw-theme` on or around a picker resets the tokens to that theme, so it wins over host values set further out.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) and [GitHub Releases](https://github.com/glorious-works/signal-ui/releases).

## Licence

Made with AI: [colophon](https://glorious.works/colophon/). Licensed under the [MIT licence](LICENSE).
