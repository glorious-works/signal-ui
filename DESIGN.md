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
