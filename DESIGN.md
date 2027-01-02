---
name: Signal UI
description: Shared Glorious Works Signal Bench date, time, and time zone pickers.
colors:
  signal-yellow: "#FEC94E"
  ink: "#1E1E1E"
  chassis: "#181A22"
  chassis-seam: "#0B0D13"
  cobalt: "#142A7A"
  tomato: "#C83C25"
  cream: "#FFF8E7"
  paper: "#F4E8C8"
  umber: "#655D4B"
  dark-surface: "#161A26"
  dark-surface-raised: "#1F2433"
  dark-text-muted: "#A8A28F"
  dark-border: "#8A8472"
  dark-today: "#F08A72"
  dark-disabled: "#1B1F2B"
typography:
  time-readout:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 500
    letterSpacing: "0.08em"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  status:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  meta:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  small:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
  micro:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  sm: "4px"
  field: "6px"
  popover: "8px"
  sheet: "12px"
  pill: "999px"
---

# Design System: Signal UI

Shared Signal Bench picker primitives for the Glorious Works estate. All selectors are namespaced `.gw-*` and driven by `--gw-*` CSS custom properties with Glorious Works Signal defaults (`#FEC94E`, `#142A7A`, `#C83C25`, `#FFF8E7`, `#F4E8C8`, `#1E1E1E`, `#655D4B`). Every popover positions strictly via CSS classes (`.gw-is-above`, `.gw-is-align-right`, `<640px` fixed bottom sheet) so host pages with strict `style-src 'self'` CSP need zero inline styles.

## Themes and semantic tokens

Components read semantic roles, not palette names: `--gw-surface`, `--gw-surface-raised`, `--gw-text`, `--gw-text-muted`, `--gw-border`, `--gw-selected`, `--gw-on-selected`, `--gw-focus`, `--gw-today`, `--gw-disabled`, plus `--gw-hover`, `--gw-on-hover`, `--gw-accent`, `--gw-header`, `--gw-on-header`, `--gw-action`, `--gw-on-action`, `--gw-invalid` and `--gw-color-scheme`. The stylesheet never declares them on `:root`; each falls back to the light Signal palette, so an unthemed page looks exactly as in v0.2 apart from the changes noted below.

- **Light (default):** cream surface, paper raised surface, ink text and borders, umber secondary text, cobalt selection with cream text, ink focus ring, tomato today ring, yellow hover.
- **Dark:** `#161A26` surface, `#1F2433` raised surface, cream text, `#A8A28F` secondary text, `#8A8472` borders, yellow selection with dark text, yellow focus ring, `#F08A72` today ring, `#4E4430` hover, cobalt calendar header, deeper shadow and backdrop.
- **Selection:** `data-gw-theme="light" | "dark" | "auto"` on a picker or any ancestor; the closest wins. `auto` follows `prefers-color-scheme` through CSS alone.
- **Contrast:** text at least 4.5:1 and boundaries and focus rings at least 3:1 against their neighbours in both themes (dark text on surface 16.4:1, secondary text 6.8:1, borders 4.6:1, today ring 7.1:1).
- **Overlapping states:** a selected day that is also today keeps the today ring inside the selection; a selected day in the past has a softer fill (72% selection over surface) and regular weight; hovering a selected day adds an inner ring in the hover colour; the keyboard-active zone option carries a focus outline as well as the yellow fill; `aria-invalid` triggers get a tomato border and ring (a double outline in forced colours).
- Forced colours use system colours throughout; reduced motion removes transitions.
