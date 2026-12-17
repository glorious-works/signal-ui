# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Glorious Works web apps and sites (`until`, `sundial`, `glorious.works/talk/`, and future Signal-language tools) that need tactile, accessible date, time, and time zone pickers without duplicating calendar, keyboard, viewport, or IANA zone logic.

## Product Purpose

A single, centrally improved, framework-agnostic UI library for the Glorious Works Signal design language so every picker across the estate feels built for the same physical bench and receives accessibility, contrast, and time-zone improvements from one source.

## Positioning

1. **Framework-agnostic by construction.** Zero runtime dependencies; ships ESM modules, an optional thin React wrapper, and a standalone IIFE bundle for Hugo and static HTML sites.
2. **Strict CSP safe.** Zero inline styles, zero `<style>` injection, zero `eval`. Positioning and responsive bottom sheets run through `.gw-*` CSS classes alone.
3. **Zero storage.** Never touches `document.cookie`, `localStorage`, or `sessionStorage`.
4. **Honest time and zones.** Single curated city list, canonical IANA mapping for legacy browser names, DST-safe civil calendar maths, and explicit rejection of ambiguous zone abbreviations.

## Accessibility & Inclusion

WCAG 2.2 AA/AAA contrast across Cream, Paper, Cobalt, Ink, Tomato, and Umber surfaces; roving-tabindex keyboard navigation across calendar days, 24-hour cells, and zone listboxes; Escape focus restoration; `>=44px` mobile/coarse touch targets; `prefers-reduced-motion` and `forced-colors` support.
