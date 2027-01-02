import {
  FEATURED_ZONES,
  canonicalZone,
  cityForZone,
  detectBrowserZone,
  formatUtcOffset,
  isAbbreviation,
  offsetMin,
  searchZones,
  wallOf,
  zoneAbbr,
  zonePlaceName
} from "./chunk-MKBR6VBT.js";
import {
  addCalendarMonths,
  addCivilDays,
  civilDayDiff,
  formatCivilDate,
  formatTriggerDate,
  isValidCivilDate,
  parseCivilDate
} from "./chunk-E2APKQTT.js";
import {
  calendarIcon,
  chevronDownIcon,
  chevronLeftIcon,
  chevronRightIcon,
  chevronsLeftIcon,
  chevronsRightIcon,
  clockIcon,
  globeIcon,
  searchIcon
} from "./chunk-BWBGWDZD.js";

// src/pickers.ts
var MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var WEEKDAYS_MON = ["M", "T", "W", "T", "F", "S", "S"];
var pad2 = (n) => String(n).padStart(2, "0");
function el(tag, className = "") {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}
function button(className, label) {
  const b = el("button", className);
  b.type = "button";
  if (label) b.setAttribute("aria-label", label);
  return b;
}
function setAttr(node, name, value) {
  if (value === void 0) node.removeAttribute(name);
  else if (node.getAttribute(name) !== value) node.setAttribute(name, value);
}
var activeCloser = null;
var mobileBackdrop = null;
function ensureBackdrop(wrap, popover) {
  if (!mobileBackdrop) {
    mobileBackdrop = el("div", "gw-popover-backdrop gw-is-hidden");
    mobileBackdrop.addEventListener("pointerdown", () => closeAnyPopover(false));
  }
  if (mobileBackdrop.parentElement !== wrap) {
    wrap.insertBefore(mobileBackdrop, popover);
  }
  return mobileBackdrop;
}
function closeAnyPopover(restoreFocus = false) {
  if (activeCloser) {
    const fn = activeCloser;
    activeCloser = null;
    fn(restoreFocus);
  }
  if (mobileBackdrop) {
    mobileBackdrop.classList.add("gw-is-hidden");
    mobileBackdrop.remove();
  }
}
function positionPopover(wrap, trigger, popover) {
  popover.classList.remove("gw-is-above", "gw-is-align-right");
  if (window.innerWidth < 640) {
    ensureBackdrop(wrap, popover).classList.remove("gw-is-hidden");
    return;
  }
  if (mobileBackdrop) {
    mobileBackdrop.classList.add("gw-is-hidden");
    mobileBackdrop.remove();
  }
  const tRect = trigger.getBoundingClientRect();
  const pRect = popover.getBoundingClientRect();
  const spaceBelow = window.innerHeight - tRect.bottom - 12;
  const spaceAbove = tRect.top - 12;
  if (spaceBelow < pRect.height && spaceAbove > spaceBelow) {
    popover.classList.add("gw-is-above");
  }
  if (tRect.left + pRect.width > window.innerWidth - 16 && tRect.right - pRect.width >= 16) {
    popover.classList.add("gw-is-align-right");
  }
}
function registerPopover(wrap, trigger, popover, onClose) {
  closeAnyPopover(false);
  positionPopover(wrap, trigger, popover);
  const ac = new AbortController();
  const { signal } = ac;
  let closed = false;
  const finish = (restoreFocus = false) => {
    if (closed) return;
    closed = true;
    ac.abort();
    popover.classList.remove("gw-is-above", "gw-is-align-right");
    onClose();
    if (restoreFocus) trigger.focus();
  };
  activeCloser = finish;
  const onPointerDown = (ev) => {
    if (!wrap.contains(ev.target)) closeAnyPopover(false);
  };
  const onKeyDown = (ev) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      closeAnyPopover(true);
    }
  };
  const onFocusIn = (ev) => {
    if (ev.target instanceof Node && !wrap.contains(ev.target)) {
      closeAnyPopover(false);
    }
  };
  const onResize = () => {
    if (!closed) positionPopover(wrap, trigger, popover);
  };
  document.addEventListener("pointerdown", onPointerDown, { signal });
  document.addEventListener("keydown", onKeyDown, { signal });
  document.addEventListener("focusin", onFocusIn, { signal });
  window.addEventListener("resize", onResize, { signal });
}
function createShell(cfg, kind, icon, dialogLabel, hooks) {
  const wrap = el("div", `gw-picker gw-picker-${kind}`);
  const trigger = button("gw-picker-trigger");
  trigger.id = cfg.id;
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  const iconLead = el("span", "gw-picker-icon");
  iconLead.appendChild(icon);
  const valueText = el("span", "gw-picker-value");
  valueText.id = `${cfg.id}-value`;
  trigger.append(iconLead, valueText, chevronDownIcon());
  const popover = el("div", `gw-popover gw-popover-${kind} gw-is-hidden`);
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", dialogLabel);
  wrap.append(trigger, popover);
  let open = false;
  function hide() {
    if (!open) return;
    open = false;
    popover.classList.add("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "false");
    hooks.afterClose();
    cfg.onOpenChange?.(false);
  }
  function show() {
    if (open || trigger.disabled) return;
    hooks.beforeOpen();
    open = true;
    popover.classList.remove("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "true");
    registerPopover(wrap, trigger, popover, hide);
    hooks.afterOpen();
    cfg.onOpenChange?.(true);
  }
  function close(restoreFocus = popover.contains(document.activeElement)) {
    if (open) closeAnyPopover(restoreFocus);
  }
  function label() {
    const text = hooks.label();
    if (valueText.textContent !== text) valueText.textContent = text;
    setAttr(trigger, "aria-labelledby", cfg.labelId ? `${cfg.labelId} ${valueText.id}` : void 0);
    setAttr(trigger, "aria-label", !cfg.labelId && cfg.ariaLabel ? `${cfg.ariaLabel}: ${text}` : void 0);
  }
  function apply() {
    wrap.classList.toggle("gw-is-compact", Boolean(cfg.compact));
    setAttr(wrap, "data-gw-theme", cfg.theme);
    setAttr(trigger, "aria-describedby", cfg.ariaDescribedBy || void 0);
    setAttr(trigger, "aria-invalid", cfg.invalid ? "true" : void 0);
    trigger.disabled = Boolean(cfg.disabled);
    if (cfg.disabled) close(false);
    label();
  }
  trigger.addEventListener("click", () => {
    if (open) closeAnyPopover(true);
    else show();
  });
  const base = {
    element: wrap,
    trigger,
    isOpen: () => open,
    open: show,
    close: () => close(),
    focus: () => trigger.focus(),
    setDisabled(disabled) {
      cfg.disabled = disabled;
      apply();
    },
    destroy() {
      close(false);
      wrap.remove();
    }
  };
  return { wrap, trigger, valueText, popover, isOpen: () => open, close, label, apply, base };
}
function syncButtons(row, items, text, make) {
  const had = row.contains(document.activeElement);
  const kids = row.children;
  while (kids.length > items.length) kids[kids.length - 1].remove();
  items.forEach((item, i) => {
    const b = kids[i] ?? row.appendChild(make(i));
    if (b.textContent !== text(item)) b.textContent = text(item);
  });
  return had && !row.contains(document.activeElement);
}
var DEFAULT_DATE_SHORTCUTS = [
  { label: "Tomorrow", compute: (today) => addCivilDays(today, 1) },
  { label: "+1 week", compute: (today) => addCivilDays(today, 7) },
  { label: "+1 month", compute: (today) => addCalendarMonths(today, 1) }
];
function createDatePicker(opts) {
  const cfg = { ...opts };
  let browserZone = canonicalZone(cfg.browserZone ?? detectBrowserZone());
  const shortcuts = () => cfg.shortcuts ?? DEFAULT_DATE_SHORTCUTS;
  let value = cfg.initial;
  const parsedInit = parseCivilDate(value);
  let viewYear = parsedInit?.year ?? 2026;
  let viewMonth = parsedInit?.month ?? 12;
  let focusedIso = value;
  const shell = createShell(cfg, "date", calendarIcon(), "Choose date", {
    label: () => formatTriggerDate(value),
    beforeOpen() {
      const parsed = parseCivilDate(value);
      if (parsed) {
        viewYear = parsed.year;
        viewMonth = parsed.month;
        focusedIso = value;
      }
      directInput.value = value;
      renderCalendar(false);
    },
    afterOpen: () => focusActiveDay(),
    afterClose() {
    }
  });
  const { trigger, popover } = shell;
  trigger.dataset.date = value;
  const head = el("div", "gw-cal-head");
  const prevYearBtn = button("gw-cal-nav", "Previous year");
  prevYearBtn.appendChild(chevronsLeftIcon());
  const prevBtn = button("gw-cal-nav", "Previous month");
  prevBtn.appendChild(chevronLeftIcon());
  const monthLabel = el("span", "gw-cal-month");
  monthLabel.setAttribute("aria-live", "polite");
  const nextBtn = button("gw-cal-nav", "Next month");
  nextBtn.appendChild(chevronRightIcon());
  const nextYearBtn = button("gw-cal-nav", "Next year");
  nextYearBtn.appendChild(chevronsRightIcon());
  head.append(prevYearBtn, prevBtn, monthLabel, nextBtn, nextYearBtn);
  const wkRow = el("div", "gw-cal-weekdays");
  wkRow.setAttribute("aria-hidden", "true");
  for (const w of WEEKDAYS_MON) {
    const s = el("span");
    s.textContent = w;
    wkRow.appendChild(s);
  }
  const grid = el("div", "gw-cal-grid");
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-label", "Calendar days");
  const quickRow = el("div", "gw-cal-quick");
  const directWrap = el("div", "gw-cal-direct");
  const directLabel = el("label");
  directLabel.htmlFor = `${cfg.id}-direct`;
  directLabel.textContent = "Jump to date";
  const directInput = el("input", "gw-cal-direct-input");
  directInput.id = `${cfg.id}-direct`;
  directInput.type = "date";
  directInput.min = "1970-01-01";
  directInput.max = "9999-12-31";
  directInput.value = value;
  directInput.addEventListener("change", () => {
    if (parseCivilDate(directInput.value)) commit(directInput.value, false);
    else directInput.value = value;
  });
  directWrap.append(directLabel, directInput);
  popover.append(head, wkRow, grid, quickRow);
  function today() {
    const w = wallOf(browserZone, Date.now());
    return { year: w.year, month: w.month, day: w.day };
  }
  function renderShortcuts() {
    const lost = syncButtons(quickRow, shortcuts(), (sc) => sc.label, (i) => {
      const b = button("gw-quick-chip");
      b.addEventListener("click", () => {
        const sc = shortcuts()[i];
        if (sc) commit(formatCivilDate(sc.compute(today())), true);
      });
      return b;
    });
    quickRow.classList.toggle("gw-is-hidden", shortcuts().length === 0);
    if (lost) focusActiveDay();
  }
  function placeDirectInput() {
    if (cfg.showDirectInput === false) {
      if (directWrap.contains(document.activeElement)) focusActiveDay();
      directWrap.remove();
    } else if (!directWrap.parentElement) {
      popover.appendChild(directWrap);
    }
  }
  function focusActiveDay() {
    grid.querySelector(".gw-cal-day[tabindex='0']")?.focus();
  }
  function moveFocusToDate(next) {
    if (!isValidCivilDate(next.year, next.month, next.day)) return;
    viewYear = next.year;
    viewMonth = next.month;
    focusedIso = formatCivilDate(next);
    renderCalendar(true);
  }
  function renderCalendar(focusActive = false) {
    prevYearBtn.disabled = viewYear === 1970;
    nextYearBtn.disabled = viewYear === 9999;
    prevBtn.disabled = prevYearBtn.disabled && viewMonth === 1;
    nextBtn.disabled = nextYearBtn.disabled && viewMonth === 12;
    monthLabel.textContent = `${MONTHS_LONG[viewMonth - 1]} ${viewYear}`;
    grid.replaceChildren();
    const firstWeekdaySun = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const leadingBlanks = (firstWeekdaySun + 6) % 7;
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    const todayDate = today();
    const todayIso = formatCivilDate(todayDate);
    const focusedParsed = parseCivilDate(focusedIso);
    if (!focusedParsed || focusedParsed.year !== viewYear || focusedParsed.month !== viewMonth) {
      const valParsed = parseCivilDate(value);
      if (valParsed && valParsed.year === viewYear && valParsed.month === viewMonth) {
        focusedIso = value;
      } else {
        focusedIso = formatCivilDate({ year: viewYear, month: viewMonth, day: 1 });
      }
    }
    for (let i = 0; i < leadingBlanks; i++) {
      grid.appendChild(el("span", "gw-cal-blank"));
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = { year: viewYear, month: viewMonth, day };
      const iso = formatCivilDate(cellDate);
      const btn = button("gw-cal-day", formatTriggerDate(iso));
      btn.textContent = String(day);
      btn.dataset.iso = iso;
      btn.tabIndex = iso === focusedIso ? 0 : -1;
      btn.setAttribute("aria-pressed", String(iso === value));
      if (iso === value) btn.classList.add("gw-is-selected");
      if (iso === todayIso) {
        btn.classList.add("gw-is-today");
        btn.setAttribute("aria-current", "date");
      } else if (civilDayDiff(todayDate, cellDate) < 0) {
        btn.classList.add("gw-is-past");
      }
      btn.addEventListener("click", () => commit(iso, true));
      btn.addEventListener("keydown", (ev) => {
        const dowMon = (new Date(Date.UTC(cellDate.year, cellDate.month - 1, cellDate.day)).getUTCDay() + 6) % 7;
        const moves = {
          ArrowLeft: () => addCivilDays(cellDate, -1),
          ArrowRight: () => addCivilDays(cellDate, 1),
          ArrowUp: () => addCivilDays(cellDate, -7),
          ArrowDown: () => addCivilDays(cellDate, 7),
          Home: () => addCivilDays(cellDate, -dowMon),
          End: () => addCivilDays(cellDate, 6 - dowMon),
          PageUp: () => addCalendarMonths(cellDate, ev.shiftKey ? -12 : -1),
          PageDown: () => addCalendarMonths(cellDate, ev.shiftKey ? 12 : 1)
        };
        const move = moves[ev.key];
        if (move) {
          ev.preventDefault();
          moveFocusToDate(move());
        }
      });
      grid.appendChild(btn);
    }
    if (focusActive) focusActiveDay();
  }
  function setDate(iso) {
    const parsed = parseCivilDate(iso);
    if (!parsed) return false;
    value = focusedIso = formatCivilDate(parsed);
    viewYear = parsed.year;
    viewMonth = parsed.month;
    trigger.dataset.date = value;
    directInput.value = value;
    shell.label();
    return true;
  }
  function commit(iso, shouldClose) {
    if (!setDate(iso)) return;
    cfg.onChange(value);
    if (shouldClose) closeAnyPopover(true);
    else if (shell.isOpen()) renderCalendar(false);
  }
  function stepMonth(delta) {
    const next = addCalendarMonths({ year: viewYear, month: viewMonth, day: 1 }, delta);
    if (!isValidCivilDate(next.year, next.month, next.day)) return;
    viewYear = next.year;
    viewMonth = next.month;
    renderCalendar(false);
  }
  prevYearBtn.addEventListener("click", () => stepMonth(-12));
  nextYearBtn.addEventListener("click", () => stepMonth(12));
  prevBtn.addEventListener("click", () => stepMonth(-1));
  nextBtn.addEventListener("click", () => stepMonth(1));
  renderShortcuts();
  placeDirectInput();
  shell.apply();
  return {
    ...shell.base,
    getValue: () => value,
    setValue(iso) {
      if (iso !== value && setDate(iso) && shell.isOpen()) {
        renderCalendar(grid.contains(document.activeElement));
      }
    },
    update(options) {
      Object.assign(cfg, options);
      const zone = canonicalZone(cfg.browserZone ?? detectBrowserZone());
      const zoneChanged = zone !== browserZone;
      browserZone = zone;
      renderShortcuts();
      placeDirectInput();
      shell.apply();
      if (zoneChanged && shell.isOpen()) renderCalendar(grid.contains(document.activeElement));
    }
  };
}
var DEFAULT_TIME_PRESETS = [
  { label: "09:00", hour: 9, minute: 0 },
  { label: "12:00", hour: 12, minute: 0 },
  { label: "18:00", hour: 18, minute: 0 },
  { label: "20:00", hour: 20, minute: 0 }
];
function parseFlexibleTime(raw) {
  const clean = raw.trim().replace(/[.\s]/g, ":");
  const colon = /^(\d{1,2}):(\d{2})$/.exec(clean);
  if (colon) {
    const h = Number(colon[1]);
    const m = Number(colon[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return [h, m];
    return null;
  }
  const compact = /^(\d{2})(\d{2})$/.exec(clean);
  if (compact) {
    const h = Number(compact[1]);
    const m = Number(compact[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return [h, m];
  }
  return null;
}
function createTimePicker(opts) {
  const cfg = { ...opts };
  const presets = () => cfg.presets ?? DEFAULT_TIME_PRESETS;
  const parseParts = (s) => {
    const m = /^(\d{2}):(\d{2})/.exec(s);
    if (!m) return [9, 0];
    return [Math.min(23, Number(m[1])), Math.min(59, Number(m[2]))];
  };
  let [hour, minute] = parseParts(cfg.initial);
  const formatted = () => `${pad2(hour)}:${pad2(minute)}`;
  const shell = createShell(cfg, "time", clockIcon(), "Choose time", {
    label: formatted,
    beforeOpen: () => syncUi(),
    afterOpen() {
      directInput.focus();
      directInput.select();
    },
    afterClose() {
    }
  });
  const { trigger, popover, valueText } = shell;
  valueText.classList.add("gw-picker-value-time");
  trigger.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");
  const topBand = el("div", "gw-time-top-band");
  const directRow = el("div", "gw-time-direct-row");
  const directLbl = el("label", "gw-time-direct-label");
  directLbl.htmlFor = `${cfg.id}-direct`;
  directLbl.textContent = "24-hour time";
  const directInput = el("input", "gw-time-direct-input");
  directInput.id = `${cfg.id}-direct`;
  directInput.type = "text";
  directInput.inputMode = "numeric";
  directInput.maxLength = 5;
  directInput.placeholder = "HH:MM";
  directInput.setAttribute("aria-label", "Type 24-hour time as HH:MM");
  const applyDirect = (close) => {
    const parsed = parseFlexibleTime(directInput.value);
    if (parsed) {
      [hour, minute] = parsed;
      emit();
      if (close) closeAnyPopover(true);
    } else {
      syncUi();
    }
  };
  directInput.addEventListener("change", () => applyDirect(false));
  directInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      applyDirect(true);
    }
  });
  directRow.append(directLbl, directInput);
  const presetStrip = el("div", "gw-time-presets");
  topBand.append(directRow, presetStrip);
  function renderPresets() {
    const lost = syncButtons(presetStrip, presets(), (p) => p.label, (i) => {
      const b = button("gw-quick-chip");
      b.addEventListener("click", () => {
        const p = presets()[i];
        if (!p) return;
        hour = p.hour;
        minute = p.minute;
        emit();
        closeAnyPopover(true);
      });
      return b;
    });
    presetStrip.classList.toggle("gw-is-hidden", presets().length === 0);
    syncPresets();
    if (lost) directInput.focus();
  }
  const hourHeading = el("span", "gw-popover-subhead");
  hourHeading.textContent = "Hour";
  const hourGrid = el("div", "gw-time-hour-grid");
  hourGrid.setAttribute("role", "group");
  hourGrid.setAttribute("aria-label", "Hours");
  const hourBtns = [];
  function focusHour(nextH) {
    const wrapped = (nextH + 24) % 24;
    hourBtns.forEach((b, idx) => {
      b.tabIndex = idx === wrapped ? 0 : -1;
    });
    hourBtns[wrapped]?.focus();
  }
  for (let h = 0; h < 24; h++) {
    const btn = button("gw-time-cell", `${pad2(h)} hours`);
    btn.textContent = pad2(h);
    btn.addEventListener("click", () => {
      hour = h;
      emit();
    });
    btn.addEventListener("keydown", (ev) => {
      const columns = () => getComputedStyle(hourGrid).gridTemplateColumns.split(" ").length;
      const moves = {
        ArrowRight: () => h + 1,
        ArrowLeft: () => h - 1,
        ArrowDown: () => h + columns(),
        ArrowUp: () => h - columns(),
        Home: () => 0,
        End: () => 23
      };
      const move = moves[ev.key];
      if (move) {
        ev.preventDefault();
        focusHour(move());
      }
    });
    hourGrid.appendChild(btn);
    hourBtns.push(btn);
  }
  const minHeading = el("span", "gw-popover-subhead");
  minHeading.textContent = "Minute";
  const minRow = el("div", "gw-time-min-row");
  const quarterBtns = [];
  for (const qm of [0, 15, 30, 45]) {
    const btn = button("gw-time-cell", `${pad2(qm)} minutes`);
    btn.textContent = `:${pad2(qm)}`;
    btn.addEventListener("click", () => {
      minute = qm;
      emit();
    });
    minRow.appendChild(btn);
    quarterBtns.push({ btn, m: qm });
  }
  const stepper = el("div", "gw-minute-stepper");
  const minusBtn = button("gw-step-btn", "Decrease minute");
  minusBtn.textContent = "\u2212";
  minusBtn.addEventListener("click", () => {
    minute = (minute + 59) % 60;
    emit();
  });
  const minReadout = el("span", "gw-step-readout");
  minReadout.setAttribute("aria-live", "polite");
  minReadout.dataset.testid = "minute-readout";
  const plusBtn = button("gw-step-btn", "Increase minute");
  plusBtn.textContent = "+";
  plusBtn.addEventListener("click", () => {
    minute = (minute + 1) % 60;
    emit();
  });
  stepper.append(minusBtn, minReadout, plusBtn);
  minRow.appendChild(stepper);
  const footerRow = el("div", "gw-popover-done-row");
  const doneBtn = button("gw-popover-done");
  doneBtn.textContent = "Done";
  doneBtn.addEventListener("click", () => closeAnyPopover(true));
  footerRow.appendChild(doneBtn);
  popover.append(topBand, hourHeading, hourGrid, minHeading, minRow, footerRow);
  const press = (btn, sel) => {
    btn.classList.toggle("gw-is-selected", sel);
    btn.setAttribute("aria-pressed", String(sel));
  };
  function syncPresets() {
    const list = presets();
    Array.from(presetStrip.children).forEach((btn, i) => {
      const p = list[i];
      press(btn, Boolean(p && p.hour === hour && p.minute === minute));
    });
  }
  function syncSelection() {
    hourBtns.forEach((btn, idx) => {
      press(btn, idx === hour);
      btn.tabIndex = idx === hour ? 0 : -1;
    });
    quarterBtns.forEach(({ btn, m }) => press(btn, m === minute));
    syncPresets();
  }
  function syncUi() {
    trigger.dataset.time = formatted();
    shell.label();
    directInput.value = formatted();
    minReadout.textContent = `:${pad2(minute)}`;
    syncSelection();
  }
  function emit() {
    syncUi();
    cfg.onChange(formatted());
  }
  trigger.addEventListener("keydown", (ev) => {
    if (shell.isOpen() || trigger.disabled) return;
    if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      ev.preventDefault();
      const total = (hour * 60 + minute + (ev.key === "ArrowUp" ? 15 : 1440 - 15)) % 1440;
      hour = Math.floor(total / 60);
      minute = total % 60;
      emit();
    }
  });
  renderPresets();
  syncUi();
  shell.apply();
  return {
    ...shell.base,
    getValue: formatted,
    setValue(hhmm) {
      const [h, m] = parseParts(hhmm);
      if (h === hour && m === minute && document.activeElement === directInput) return;
      [hour, minute] = [h, m];
      syncUi();
    },
    update(options) {
      Object.assign(cfg, options);
      renderPresets();
      shell.apply();
    }
  };
}
function createZonePicker(opts) {
  const cfg = { ...opts };
  let zone = canonicalZone(cfg.initialZone);
  let localZone = "";
  let featuredKey = "";
  const sample = () => cfg.sampleMs ?? (cfg.getSampleMs ? cfg.getSampleMs() : Date.now());
  let visibleOptions = [];
  let activeIdx = 0;
  const optId = (idx) => `${cfg.id}-opt-${idx}`;
  function triggerLabel(ms = sample()) {
    const city = cityForZone(zone);
    const place = zonePlaceName(zone);
    const abbr = zoneAbbr(zone, ms, city?.cc);
    return place === abbr ? place : `${place} \xB7 ${abbr}`;
  }
  let labelMs;
  const shell = createShell(cfg, "zone", globeIcon(), "Choose time zone", {
    label: () => triggerLabel(labelMs),
    beforeOpen() {
      searchInput.value = "";
      renderList("");
    },
    afterOpen() {
      searchInput.setAttribute("aria-expanded", "true");
      searchInput.focus();
      highlight(activeIdx);
    },
    afterClose() {
      searchInput.setAttribute("aria-expanded", "false");
      searchInput.removeAttribute("aria-activedescendant");
      searchInput.value = "";
    }
  });
  const { trigger, popover } = shell;
  const searchBar = el("div", "gw-zone-search-bar");
  const searchLead = el("span", "gw-zone-search-icon");
  searchLead.appendChild(searchIcon());
  const searchInput = el("input", "gw-zone-search-input");
  searchInput.type = "text";
  searchInput.placeholder = "Search city, country, or zone";
  searchInput.autocomplete = "off";
  searchInput.spellcheck = false;
  searchInput.setAttribute("aria-label", "Search time zone");
  searchInput.setAttribute("role", "combobox");
  searchInput.setAttribute("aria-autocomplete", "list");
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.setAttribute("aria-controls", `${cfg.id}-listbox`);
  searchBar.append(searchLead, searchInput);
  const statusNote = el("p", "gw-zone-empty gw-is-hidden");
  statusNote.setAttribute("role", "status");
  statusNote.setAttribute("aria-live", "polite");
  const list = el("ul", "gw-zone-picker-list");
  list.id = `${cfg.id}-listbox`;
  list.setAttribute("role", "listbox");
  popover.append(searchBar, statusNote, list);
  trigger.dataset.zone = zone;
  function syncTrigger(ms) {
    trigger.dataset.zone = zone;
    labelMs = ms;
    shell.label();
    labelMs = void 0;
  }
  function defaultZoneList() {
    const featured = cfg.featuredZones ?? FEATURED_ZONES;
    const ordered = [localZone, ...featured.filter((z) => z !== localZone)];
    return ordered.map((z) => {
      const city = cityForZone(z);
      if (z === "UTC") {
        return { zone: "UTC", label: "UTC", detail: "Coordinated Universal Time" };
      }
      const label = city ? `${city.name}, ${city.country}` : zonePlaceName(z);
      return { zone: z, label, detail: z, country: city?.cc };
    });
  }
  function showStatus(message) {
    visibleOptions = [];
    list.replaceChildren();
    list.classList.add("gw-is-hidden");
    statusNote.textContent = message;
    statusNote.classList.remove("gw-is-hidden");
    searchInput.removeAttribute("aria-activedescendant");
  }
  function renderList(query, keepZone) {
    const trimmed = query.trim();
    const ms = sample();
    if (trimmed && isAbbreviation(trimmed)) {
      showStatus(`Search by city or time zone name; abbreviations like ${trimmed.toUpperCase()} are ambiguous.`);
      return;
    }
    visibleOptions = trimmed ? searchZones(trimmed, 12) : defaultZoneList();
    const find = (z) => visibleOptions.findIndex((o) => o.zone === z);
    activeIdx = find(keepZone);
    if (activeIdx < 0) activeIdx = trimmed ? 0 : Math.max(0, find(zone));
    if (visibleOptions.length === 0) {
      showStatus("No matching city or IANA time zone. Try a nearby city.");
      return;
    }
    statusNote.textContent = "";
    statusNote.classList.add("gw-is-hidden");
    list.classList.remove("gw-is-hidden");
    list.replaceChildren();
    visibleOptions.forEach((opt, idx) => {
      const li = el("li", "gw-zone-option");
      li.id = optId(idx);
      if (opt.zone === zone) li.classList.add("gw-is-current");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(idx === activeIdx));
      const left = el("span", "gw-zone-option-text");
      const mainLine = el("span", "gw-zone-option-main");
      mainLine.appendChild(document.createTextNode(opt.label));
      if (!trimmed && opt.zone === localZone) {
        const badge = el("span", "gw-zone-local-badge");
        badge.textContent = "Local";
        mainLine.appendChild(badge);
      }
      const ianaLine = el("span", "gw-zone-option-iana");
      ianaLine.textContent = opt.detail;
      left.append(mainLine, ianaLine);
      const right = el("span", "gw-zone-option-detail");
      right.textContent = formatUtcOffset(offsetMin(opt.zone, ms));
      li.append(left, right);
      li.addEventListener("mousedown", (ev) => ev.preventDefault());
      li.addEventListener("click", () => select(opt.zone));
      list.appendChild(li);
    });
    searchInput.setAttribute("aria-activedescendant", optId(activeIdx));
  }
  function highlight(nextIdx, scroll = true) {
    if (visibleOptions.length === 0) return;
    activeIdx = (nextIdx + visibleOptions.length) % visibleOptions.length;
    Array.from(list.children).forEach((node, idx) => {
      node.setAttribute("aria-selected", String(idx === activeIdx));
    });
    const activeEl = list.children[activeIdx];
    if (activeEl) {
      searchInput.setAttribute("aria-activedescendant", activeEl.id);
      if (scroll) activeEl.scrollIntoView({ block: "nearest" });
    }
  }
  function select(nextZone) {
    zone = canonicalZone(nextZone);
    syncTrigger();
    cfg.onChange(zone);
    closeAnyPopover(true);
  }
  searchInput.addEventListener("input", () => renderList(searchInput.value));
  searchInput.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      highlight(activeIdx + 1);
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      highlight(activeIdx - 1);
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      const chosen = visibleOptions[activeIdx];
      if (chosen) select(chosen.zone);
    }
  });
  function refresh() {
    const nextLocal = canonicalZone(cfg.browserZone ?? detectBrowserZone());
    const nextFeatured = (cfg.featuredZones ?? FEATURED_ZONES).join(" ");
    const listChanged = nextLocal !== localZone || nextFeatured !== featuredKey;
    localZone = nextLocal;
    featuredKey = nextFeatured;
    shell.apply();
    if (!shell.isOpen()) return;
    if (listChanged && !searchInput.value.trim()) {
      renderList("", visibleOptions[activeIdx]?.zone);
      highlight(activeIdx, false);
    } else {
      const ms = sample();
      visibleOptions.forEach((opt, idx) => {
        const detail = list.children[idx]?.querySelector(".gw-zone-option-detail");
        const text = formatUtcOffset(offsetMin(opt.zone, ms));
        if (detail && detail.textContent !== text) detail.textContent = text;
      });
    }
  }
  refresh();
  return {
    ...shell.base,
    getValue: () => zone,
    setValue(nextZone, sampleMs) {
      zone = canonicalZone(nextZone);
      syncTrigger(sampleMs);
      visibleOptions.forEach((opt, idx) => list.children[idx]?.classList.toggle("gw-is-current", opt.zone === zone));
    },
    update(options) {
      Object.assign(cfg, options);
      refresh();
    }
  };
}

export {
  closeAnyPopover,
  createDatePicker,
  parseFlexibleTime,
  createTimePicker,
  createZonePicker
};
