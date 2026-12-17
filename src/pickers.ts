import {
  addCalendarMonths,
  addCivilDays,
  civilDayDiff,
  formatCivilDate,
  formatTriggerDate,
  isValidCivilDate,
  parseCivilDate,
  type CivilDate,
} from "./dates";
import {
  calendarIcon,
  chevronDownIcon,
  chevronLeftIcon,
  chevronRightIcon,
  chevronsLeftIcon,
  chevronsRightIcon,
  clockIcon,
  globeIcon,
  searchIcon,
} from "./icons";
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
  zonePlaceName,
  type ZoneOption,
} from "./zones";

const MONTHS_LONG = [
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
  "December",
];
const WEEKDAYS_MON = ["M", "T", "W", "T", "F", "S", "S"];

const pad2 = (n: number) => String(n).padStart(2, "0");

// Coordinates popovers so at most one picker dialog is open at once, with zero leaked listeners.
let activeCloser: ((restoreFocus?: boolean) => void) | null = null;
let mobileBackdrop: HTMLElement | null = null;

function ensureBackdrop(wrap: HTMLElement, popover: HTMLElement): HTMLElement {
  if (!mobileBackdrop) {
    mobileBackdrop = document.createElement("div");
    mobileBackdrop.className = "gw-popover-backdrop gw-is-hidden";
    mobileBackdrop.addEventListener("pointerdown", () => closeAnyPopover(false));
  }
  if (mobileBackdrop.parentElement !== wrap) {
    wrap.insertBefore(mobileBackdrop, popover);
  }
  return mobileBackdrop;
}

export function closeAnyPopover(restoreFocus = false): void {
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

/**
 * Position a desktop popover via CSS classes (strict CSP, zero inline styles).
 * Mobile viewports (<640px) present popovers as fixed bottom sheets via CSS media query.
 */
function positionPopover(wrap: HTMLElement, trigger: HTMLElement, popover: HTMLElement): void {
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

function registerPopover(wrap: HTMLElement, trigger: HTMLElement, popover: HTMLElement, onClose: () => void): void {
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

  const onPointerDown = (ev: PointerEvent) => {
    if (!wrap.contains(ev.target as Node)) closeAnyPopover(false);
  };

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      closeAnyPopover(true);
    }
  };

  const onFocusIn = (ev: FocusEvent) => {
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

function applyTriggerLabel(
  trigger: HTMLButtonElement,
  valueId: string,
  valueText: string,
  labelId?: string,
  ariaLabel?: string,
): void {
  if (labelId) {
    trigger.setAttribute("aria-labelledby", `${labelId} ${valueId}`);
    trigger.removeAttribute("aria-label");
  } else if (ariaLabel) {
    trigger.setAttribute("aria-label", `${ariaLabel}: ${valueText}`);
  }
}

/* ============================================================================
   DATE PICKER
   ============================================================================ */

export interface DateShortcut {
  label: string;
  compute: (today: CivilDate) => CivilDate;
}

export interface DatePickerOptions {
  id: string;
  labelId?: string;
  ariaLabel?: string;
  initial: string;
  browserZone?: string;
  shortcuts?: readonly DateShortcut[];
  showDirectInput?: boolean;
  compact?: boolean;
  disabled?: boolean;
  onChange: (iso: string) => void;
}

export interface DatePickerController {
  element: HTMLElement;
  trigger: HTMLButtonElement;
  getValue(): string;
  setValue(iso: string): void;
  setDisabled(disabled: boolean): void;
  open(): void;
  close(): void;
  destroy(): void;
}

const DEFAULT_DATE_SHORTCUTS: readonly DateShortcut[] = [
  { label: "Tomorrow", compute: (today) => addCivilDays(today, 1) },
  { label: "+1 week", compute: (today) => addCivilDays(today, 7) },
  { label: "+1 month", compute: (today) => addCalendarMonths(today, 1) },
];

export function createDatePicker(opts: DatePickerOptions): DatePickerController {
  const browserZone = canonicalZone(opts.browserZone ?? detectBrowserZone());
  const shortcuts = opts.shortcuts ?? DEFAULT_DATE_SHORTCUTS;
  const showDirectInput = opts.showDirectInput !== false;

  let value = opts.initial;
  let open = false;
  const parsedInit = parseCivilDate(value);
  let viewYear = parsedInit?.year ?? 2026;
  let viewMonth = parsedInit?.month ?? 12;
  let focusedIso = value;

  const wrap = document.createElement("div");
  wrap.className = opts.compact ? "gw-picker gw-picker-date gw-is-compact" : "gw-picker gw-picker-date";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = opts.id;
  trigger.className = "gw-picker-trigger";
  trigger.disabled = Boolean(opts.disabled);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.dataset.date = value;

  const iconLead = document.createElement("span");
  iconLead.className = "gw-picker-icon";
  iconLead.appendChild(calendarIcon());

  const valueText = document.createElement("span");
  valueText.id = `${opts.id}-value`;
  valueText.className = "gw-picker-value";
  const initialFormatted = formatTriggerDate(value);
  valueText.textContent = initialFormatted;
  applyTriggerLabel(trigger, valueText.id, initialFormatted, opts.labelId, opts.ariaLabel);

  trigger.append(iconLead, valueText, chevronDownIcon());

  const popover = document.createElement("div");
  popover.className = "gw-popover gw-popover-date gw-is-hidden";
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", "Choose date");

  // Header: year + month navigation
  const head = document.createElement("div");
  head.className = "gw-cal-head";

  const prevYearBtn = document.createElement("button");
  prevYearBtn.type = "button";
  prevYearBtn.className = "gw-cal-nav";
  prevYearBtn.setAttribute("aria-label", "Previous year");
  prevYearBtn.appendChild(chevronsLeftIcon());

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "gw-cal-nav";
  prevBtn.setAttribute("aria-label", "Previous month");
  prevBtn.appendChild(chevronLeftIcon());

  const monthLabel = document.createElement("span");
  monthLabel.className = "gw-cal-month";
  monthLabel.setAttribute("aria-live", "polite");

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "gw-cal-nav";
  nextBtn.setAttribute("aria-label", "Next month");
  nextBtn.appendChild(chevronRightIcon());

  const nextYearBtn = document.createElement("button");
  nextYearBtn.type = "button";
  nextYearBtn.className = "gw-cal-nav";
  nextYearBtn.setAttribute("aria-label", "Next year");
  nextYearBtn.appendChild(chevronsRightIcon());

  head.append(prevYearBtn, prevBtn, monthLabel, nextBtn, nextYearBtn);

  const wkRow = document.createElement("div");
  wkRow.className = "gw-cal-weekdays";
  wkRow.setAttribute("aria-hidden", "true");
  for (const w of WEEKDAYS_MON) {
    const s = document.createElement("span");
    s.textContent = w;
    wkRow.appendChild(s);
  }

  const grid = document.createElement("div");
  grid.className = "gw-cal-grid";
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-label", "Calendar days");

  popover.append(head, wkRow, grid);

  if (shortcuts.length > 0) {
    const quickRow = document.createElement("div");
    quickRow.className = "gw-cal-quick";
    for (const sc of shortcuts) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gw-quick-chip";
      b.textContent = sc.label;
      b.addEventListener("click", () => {
        const w = wallOf(browserZone, Date.now());
        commit(formatCivilDate(sc.compute({ year: w.year, month: w.month, day: w.day })), true);
      });
      quickRow.appendChild(b);
    }
    popover.appendChild(quickRow);
  }

  let directInput: HTMLInputElement | null = null;
  if (showDirectInput) {
    const directWrap = document.createElement("div");
    directWrap.className = "gw-cal-direct";
    const directLabel = document.createElement("label");
    directLabel.htmlFor = `${opts.id}-direct`;
    directLabel.textContent = "Jump to date";
    directInput = document.createElement("input");
    directInput.id = `${opts.id}-direct`;
    directInput.type = "date";
    directInput.min = "1970-01-01";
    directInput.max = "9999-12-31";
    directInput.className = "gw-cal-direct-input";
    directInput.value = value;
    directInput.addEventListener("change", () => {
      if (!directInput) return;
      if (parseCivilDate(directInput.value)) commit(directInput.value, false);
      else directInput.value = value;
    });
    directWrap.append(directLabel, directInput);
    popover.appendChild(directWrap);
  }

  wrap.append(trigger, popover);

  function moveFocusToDate(next: CivilDate): void {
    if (!isValidCivilDate(next.year, next.month, next.day)) return;
    viewYear = next.year;
    viewMonth = next.month;
    focusedIso = formatCivilDate(next);
    renderCalendar(true);
  }

  function renderCalendar(focusActiveDay = false): void {
    prevYearBtn.disabled = viewYear === 1970;
    nextYearBtn.disabled = viewYear === 9999;
    prevBtn.disabled = prevYearBtn.disabled && viewMonth === 1;
    nextBtn.disabled = nextYearBtn.disabled && viewMonth === 12;
    monthLabel.textContent = `${MONTHS_LONG[viewMonth - 1]} ${viewYear}`;
    grid.replaceChildren();

    const firstWeekdaySun = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const leadingBlanks = (firstWeekdaySun + 6) % 7;
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();

    const nowW = wallOf(browserZone, Date.now());
    const todayDate: CivilDate = { year: nowW.year, month: nowW.month, day: nowW.day };
    const todayIso = formatCivilDate(todayDate);

    // Ensure focusedIso belongs to this rendered month for roving tabindex.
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
      const blank = document.createElement("span");
      blank.className = "gw-cal-blank";
      grid.appendChild(blank);
    }

    let focusTarget: HTMLButtonElement | null = null;

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate: CivilDate = { year: viewYear, month: viewMonth, day };
      const iso = formatCivilDate(cellDate);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gw-cal-day";
      btn.textContent = String(day);
      btn.dataset.iso = iso;
      btn.tabIndex = iso === focusedIso ? 0 : -1;
      btn.setAttribute("aria-label", formatTriggerDate(iso));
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
        if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          moveFocusToDate(addCivilDays(cellDate, -1));
        } else if (ev.key === "ArrowRight") {
          ev.preventDefault();
          moveFocusToDate(addCivilDays(cellDate, 1));
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          moveFocusToDate(addCivilDays(cellDate, -7));
        } else if (ev.key === "ArrowDown") {
          ev.preventDefault();
          moveFocusToDate(addCivilDays(cellDate, 7));
        } else if (ev.key === "Home") {
          ev.preventDefault();
          const dowMon = (new Date(Date.UTC(cellDate.year, cellDate.month - 1, cellDate.day)).getUTCDay() + 6) % 7;
          moveFocusToDate(addCivilDays(cellDate, -dowMon));
        } else if (ev.key === "End") {
          ev.preventDefault();
          const dowMon = (new Date(Date.UTC(cellDate.year, cellDate.month - 1, cellDate.day)).getUTCDay() + 6) % 7;
          moveFocusToDate(addCivilDays(cellDate, 6 - dowMon));
        } else if (ev.key === "PageUp") {
          ev.preventDefault();
          moveFocusToDate(addCalendarMonths(cellDate, ev.shiftKey ? -12 : -1));
        } else if (ev.key === "PageDown") {
          ev.preventDefault();
          moveFocusToDate(addCalendarMonths(cellDate, ev.shiftKey ? 12 : 1));
        }
      });

      if (iso === focusedIso) focusTarget = btn;
      grid.appendChild(btn);
    }

    if (focusActiveDay && focusTarget) {
      focusTarget.focus();
    }
  }

  function close(): void {
    if (!open) return;
    open = false;
    popover.classList.add("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "false");
  }

  function openPopover(): void {
    if (trigger.disabled) return;
    const parsed = parseCivilDate(value);
    if (parsed) {
      viewYear = parsed.year;
      viewMonth = parsed.month;
      focusedIso = value;
    }
    if (directInput) directInput.value = value;
    open = true;
    popover.classList.remove("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "true");
    renderCalendar(false);
    registerPopover(wrap, trigger, popover, close);
    const target = grid.querySelector<HTMLButtonElement>(".gw-cal-day[tabindex='0']");
    target?.focus();
  }

  function syncTrigger(iso: string): void {
    const formatted = formatTriggerDate(iso);
    trigger.dataset.date = iso;
    valueText.textContent = formatted;
    applyTriggerLabel(trigger, valueText.id, formatted, opts.labelId, opts.ariaLabel);
    if (directInput) directInput.value = iso;
  }

  function setDate(iso: string): boolean {
    const parsed = parseCivilDate(iso);
    if (!parsed) return false;
    value = focusedIso = formatCivilDate(parsed);
    viewYear = parsed.year;
    viewMonth = parsed.month;
    syncTrigger(value);
    return true;
  }

  function commit(iso: string, shouldClose: boolean): void {
    if (!setDate(iso)) return;
    opts.onChange(value);
    if (shouldClose) closeAnyPopover(true);
    else if (open) renderCalendar(false);
  }

  function stepMonth(delta: number): void {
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

  trigger.addEventListener("click", () => {
    if (open) closeAnyPopover(true);
    else openPopover();
  });

  return {
    element: wrap,
    trigger,
    getValue: () => value,
    setValue(iso: string) {
      if (iso !== value && setDate(iso) && open) {
        renderCalendar(grid.contains(document.activeElement));
      }
    },
    setDisabled(disabled: boolean) {
      trigger.disabled = disabled;
      if (disabled && open) closeAnyPopover(false);
    },
    open: openPopover,
    close: () => {
      if (open) closeAnyPopover(false);
    },
    destroy() {
      if (open) closeAnyPopover(false);
      wrap.remove();
    },
  };
}

/* ============================================================================
   MECHANICAL TIME PICKER
   ============================================================================ */

export interface TimePreset {
  label: string;
  hour: number;
  minute: number;
}

export interface TimePickerOptions {
  id: string;
  labelId?: string;
  ariaLabel?: string;
  initial: string;
  presets?: readonly TimePreset[];
  compact?: boolean;
  disabled?: boolean;
  onChange: (hhmm: string) => void;
}

export interface TimePickerController {
  element: HTMLElement;
  trigger: HTMLButtonElement;
  getValue(): string;
  setValue(hhmm: string): void;
  setDisabled(disabled: boolean): void;
  open(): void;
  close(): void;
  destroy(): void;
}

const DEFAULT_TIME_PRESETS: readonly TimePreset[] = [
  { label: "09:00", hour: 9, minute: 0 },
  { label: "12:00", hour: 12, minute: 0 },
  { label: "18:00", hour: 18, minute: 0 },
  { label: "20:00", hour: 20, minute: 0 },
];

/** Parse 24-hour time inputs such as "19:37", "9:05", "19.37", or "1937". */
export function parseFlexibleTime(raw: string): [number, number] | null {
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

export function createTimePicker(opts: TimePickerOptions): TimePickerController {
  const presets = opts.presets ?? DEFAULT_TIME_PRESETS;
  const parseParts = (s: string): [number, number] => {
    const m = /^(\d{2}):(\d{2})/.exec(s);
    if (!m) return [9, 0];
    return [Math.min(23, Number(m[1])), Math.min(59, Number(m[2]))];
  };

  let [hour, minute] = parseParts(opts.initial);
  let open = false;

  const wrap = document.createElement("div");
  wrap.className = opts.compact ? "gw-picker gw-picker-time gw-is-compact" : "gw-picker gw-picker-time";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = opts.id;
  trigger.className = "gw-picker-trigger";
  trigger.disabled = Boolean(opts.disabled);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");

  const iconLead = document.createElement("span");
  iconLead.className = "gw-picker-icon";
  iconLead.appendChild(clockIcon());

  const valueText = document.createElement("span");
  valueText.id = `${opts.id}-value`;
  valueText.className = "gw-picker-value gw-picker-value-time";

  trigger.append(iconLead, valueText, chevronDownIcon());

  const popover = document.createElement("div");
  popover.className = "gw-popover gw-popover-time gw-is-hidden";
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", "Choose time");

  // 1. Direct HH:MM entry + 4 single-row quick presets
  const topBand = document.createElement("div");
  topBand.className = "gw-time-top-band";

  const directRow = document.createElement("div");
  directRow.className = "gw-time-direct-row";
  const directLbl = document.createElement("label");
  directLbl.className = "gw-time-direct-label";
  directLbl.htmlFor = `${opts.id}-direct`;
  directLbl.textContent = "24-hour time";
  const directInput = document.createElement("input");
  directInput.id = `${opts.id}-direct`;
  directInput.type = "text";
  directInput.inputMode = "numeric";
  directInput.maxLength = 5;
  directInput.placeholder = "HH:MM";
  directInput.className = "gw-time-direct-input";
  directInput.setAttribute("aria-label", "Type 24-hour time as HH:MM");
  directInput.addEventListener("change", () => {
    const parsed = parseFlexibleTime(directInput.value);
    if (parsed) {
      [hour, minute] = parsed;
      emit();
    } else {
      syncUi();
    }
  });
  directInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      const parsed = parseFlexibleTime(directInput.value);
      if (parsed) {
        [hour, minute] = parsed;
        emit();
        closeAnyPopover(true);
      } else {
        syncUi();
      }
    }
  });
  directRow.append(directLbl, directInput);

  const presetStrip = document.createElement("div");
  presetStrip.className = "gw-time-presets";
  const presetBtns: { btn: HTMLButtonElement; h: number; m: number }[] = [];
  for (const p of presets) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gw-quick-chip";
    btn.textContent = p.label;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      hour = p.hour;
      minute = p.minute;
      emit();
      closeAnyPopover(true);
    });
    presetStrip.appendChild(btn);
    presetBtns.push({ btn, h: p.hour, m: p.minute });
  }
  topBand.append(directRow, presetStrip);

  // 2. Hour matrix (00-23 with roving tabindex & responsive arrow-key nav)
  const hourHeading = document.createElement("span");
  hourHeading.className = "gw-popover-subhead";
  hourHeading.textContent = "Hour";

  const hourGrid = document.createElement("div");
  hourGrid.className = "gw-time-hour-grid";
  hourGrid.setAttribute("role", "group");
  hourGrid.setAttribute("aria-label", "Hours");
  const hourBtns: HTMLButtonElement[] = [];

  function focusHour(nextH: number): void {
    const wrapped = (nextH + 24) % 24;
    hourBtns.forEach((b, idx) => {
      b.tabIndex = idx === wrapped ? 0 : -1;
    });
    hourBtns[wrapped]?.focus();
  }

  for (let h = 0; h < 24; h++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gw-time-cell";
    btn.textContent = pad2(h);
    btn.setAttribute("aria-label", `${pad2(h)} hours`);
    btn.tabIndex = h === hour ? 0 : -1;
    btn.addEventListener("click", () => {
      hour = h;
      emit();
    });
    btn.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        focusHour(h + 1);
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        focusHour(h - 1);
      } else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();
        const columns = getComputedStyle(hourGrid).gridTemplateColumns.split(" ").length;
        focusHour(h + (ev.key === "ArrowDown" ? columns : -columns));
      } else if (ev.key === "Home") {
        ev.preventDefault();
        focusHour(0);
      } else if (ev.key === "End") {
        ev.preventDefault();
        focusHour(23);
      }
    });
    hourGrid.appendChild(btn);
    hourBtns.push(btn);
  }

  // 3. Minutes: quarter-hour shortcuts + exact minute stepper with aria-live
  const minHeading = document.createElement("span");
  minHeading.className = "gw-popover-subhead";
  minHeading.textContent = "Minute";

  const minRow = document.createElement("div");
  minRow.className = "gw-time-min-row";

  const quarters = [0, 15, 30, 45];
  const quarterBtns: { btn: HTMLButtonElement; m: number }[] = [];
  for (const qm of quarters) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gw-time-cell";
    btn.textContent = `:${pad2(qm)}`;
    btn.setAttribute("aria-label", `${pad2(qm)} minutes`);
    btn.addEventListener("click", () => {
      minute = qm;
      emit();
    });
    minRow.appendChild(btn);
    quarterBtns.push({ btn, m: qm });
  }

  const stepper = document.createElement("div");
  stepper.className = "gw-minute-stepper";

  const minusBtn = document.createElement("button");
  minusBtn.type = "button";
  minusBtn.className = "gw-step-btn";
  minusBtn.textContent = "−";
  minusBtn.setAttribute("aria-label", "Decrease minute");
  minusBtn.addEventListener("click", () => {
    minute = (minute + 59) % 60;
    emit();
  });

  const minReadout = document.createElement("span");
  minReadout.className = "gw-step-readout";
  minReadout.setAttribute("aria-live", "polite");
  minReadout.dataset.testid = "minute-readout";

  const plusBtn = document.createElement("button");
  plusBtn.type = "button";
  plusBtn.className = "gw-step-btn";
  plusBtn.textContent = "+";
  plusBtn.setAttribute("aria-label", "Increase minute");
  plusBtn.addEventListener("click", () => {
    minute = (minute + 1) % 60;
    emit();
  });

  stepper.append(minusBtn, minReadout, plusBtn);
  minRow.appendChild(stepper);

  const footerRow = document.createElement("div");
  footerRow.className = "gw-popover-done-row";
  const doneBtn = document.createElement("button");
  doneBtn.type = "button";
  doneBtn.className = "gw-popover-done";
  doneBtn.textContent = "Done";
  doneBtn.addEventListener("click", () => closeAnyPopover(true));
  footerRow.appendChild(doneBtn);

  popover.append(topBand, hourHeading, hourGrid, minHeading, minRow, footerRow);
  wrap.append(trigger, popover);

  function syncUi(): void {
    const formatted = `${pad2(hour)}:${pad2(minute)}`;
    trigger.dataset.time = formatted;
    valueText.textContent = formatted;
    applyTriggerLabel(trigger, valueText.id, formatted, opts.labelId, opts.ariaLabel);
    directInput.value = formatted;
    minReadout.textContent = `:${pad2(minute)}`;

    hourBtns.forEach((btn, idx) => {
      const sel = idx === hour;
      btn.classList.toggle("gw-is-selected", sel);
      btn.setAttribute("aria-pressed", String(sel));
      btn.tabIndex = sel ? 0 : -1;
    });
    quarterBtns.forEach(({ btn, m }) => {
      const sel = m === minute;
      btn.classList.toggle("gw-is-selected", sel);
      btn.setAttribute("aria-pressed", String(sel));
    });
    presetBtns.forEach(({ btn, h, m }) => {
      const sel = h === hour && m === minute;
      btn.classList.toggle("gw-is-selected", sel);
      btn.setAttribute("aria-pressed", String(sel));
    });
  }

  function emit(): void {
    syncUi();
    opts.onChange(`${pad2(hour)}:${pad2(minute)}`);
  }

  function close(): void {
    if (!open) return;
    open = false;
    popover.classList.add("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "false");
  }

  function openPopover(): void {
    if (trigger.disabled) return;
    syncUi();
    open = true;
    popover.classList.remove("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "true");
    registerPopover(wrap, trigger, popover, close);
    directInput.focus();
    directInput.select();
  }

  trigger.addEventListener("click", () => {
    if (open) closeAnyPopover(true);
    else openPopover();
  });

  trigger.addEventListener("keydown", (ev) => {
    if (open || trigger.disabled) return;
    if (ev.key === "ArrowUp") {
      ev.preventDefault();
      const total = (hour * 60 + minute + 15) % 1440;
      hour = Math.floor(total / 60);
      minute = total % 60;
      emit();
    } else if (ev.key === "ArrowDown") {
      ev.preventDefault();
      const total = (hour * 60 + minute + 1440 - 15) % 1440;
      hour = Math.floor(total / 60);
      minute = total % 60;
      emit();
    }
  });

  syncUi();

  return {
    element: wrap,
    trigger,
    getValue: () => `${pad2(hour)}:${pad2(minute)}`,
    setValue(hhmm: string) {
      [hour, minute] = parseParts(hhmm);
      syncUi();
    },
    setDisabled(disabled: boolean) {
      trigger.disabled = disabled;
      if (disabled && open) closeAnyPopover(false);
    },
    open: openPopover,
    close: () => {
      if (open) closeAnyPopover(false);
    },
    destroy() {
      if (open) closeAnyPopover(false);
      wrap.remove();
    },
  };
}

/* ============================================================================
   TIME ZONE PICKER
   ============================================================================ */

export interface ZonePickerOptions {
  id: string;
  labelId?: string;
  ariaLabel?: string;
  initialZone: string;
  browserZone?: string;
  featuredZones?: readonly string[];
  getSampleMs?: () => number;
  compact?: boolean;
  disabled?: boolean;
  onChange: (zone: string) => void;
}

export interface ZonePickerController {
  element: HTMLElement;
  trigger: HTMLButtonElement;
  getValue(): string;
  setValue(zone: string, sampleMs?: number): void;
  setDisabled(disabled: boolean): void;
  open(): void;
  close(): void;
  destroy(): void;
}

export function createZonePicker(opts: ZonePickerOptions): ZonePickerController {
  let zone = canonicalZone(opts.initialZone);
  const localZone = canonicalZone(opts.browserZone ?? detectBrowserZone());
  const featured = opts.featuredZones ?? FEATURED_ZONES;
  const getSampleMs = opts.getSampleMs ?? (() => Date.now());
  let open = false;
  let visibleOptions: ZoneOption[] = [];
  let activeIdx = 0;

  const wrap = document.createElement("div");
  wrap.className = opts.compact ? "gw-picker gw-picker-zone gw-is-compact" : "gw-picker gw-picker-zone";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = opts.id;
  trigger.className = "gw-picker-trigger";
  trigger.disabled = Boolean(opts.disabled);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");

  const iconLead = document.createElement("span");
  iconLead.className = "gw-picker-icon";
  iconLead.appendChild(globeIcon());

  const valueText = document.createElement("span");
  valueText.id = `${opts.id}-value`;
  valueText.className = "gw-picker-value";

  trigger.append(iconLead, valueText, chevronDownIcon());

  const popover = document.createElement("div");
  popover.className = "gw-popover gw-popover-zone gw-is-hidden";
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", "Choose time zone");

  const searchBar = document.createElement("div");
  searchBar.className = "gw-zone-search-bar";
  const searchLead = document.createElement("span");
  searchLead.className = "gw-zone-search-icon";
  searchLead.appendChild(searchIcon());

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.className = "gw-zone-search-input";
  searchInput.placeholder = "Search city, country, or zone";
  searchInput.autocomplete = "off";
  searchInput.spellcheck = false;
  searchInput.setAttribute("aria-label", "Search time zone");
  searchInput.setAttribute("role", "combobox");
  searchInput.setAttribute("aria-autocomplete", "list");
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.setAttribute("aria-controls", `${opts.id}-listbox`);
  searchBar.append(searchLead, searchInput);

  const statusNote = document.createElement("p");
  statusNote.className = "gw-zone-empty gw-is-hidden";
  statusNote.setAttribute("role", "status");
  statusNote.setAttribute("aria-live", "polite");

  const list = document.createElement("ul");
  list.id = `${opts.id}-listbox`;
  list.className = "gw-zone-picker-list";
  list.setAttribute("role", "listbox");

  popover.append(searchBar, statusNote, list);
  wrap.append(trigger, popover);

  function formatTriggerZone(z: string, sampleMs: number): string {
    const city = cityForZone(z);
    const place = zonePlaceName(z);
    const abbr = zoneAbbr(z, sampleMs, city?.cc);
    return place === abbr ? place : `${place} · ${abbr}`;
  }

  function syncTrigger(z: string, sampleMs: number): void {
    const label = formatTriggerZone(z, sampleMs);
    trigger.dataset.zone = z;
    valueText.textContent = label;
    applyTriggerLabel(trigger, valueText.id, label, opts.labelId, opts.ariaLabel);
  }

  function defaultZoneList(): ZoneOption[] {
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

  function showStatus(message: string): void {
    visibleOptions = [];
    list.replaceChildren();
    list.classList.add("gw-is-hidden");
    statusNote.textContent = message;
    statusNote.classList.remove("gw-is-hidden");
    searchInput.removeAttribute("aria-activedescendant");
  }

  function renderList(query: string): void {
    const trimmed = query.trim();
    const sampleMs = getSampleMs();

    if (trimmed && isAbbreviation(trimmed)) {
      showStatus(`Search by city or time zone name; abbreviations like ${trimmed.toUpperCase()} are ambiguous.`);
      return;
    }

    visibleOptions = trimmed ? searchZones(trimmed, 12) : defaultZoneList();
    activeIdx = trimmed
      ? 0
      : Math.max(
          0,
          visibleOptions.findIndex((o) => o.zone === zone),
        );

    if (visibleOptions.length === 0) {
      showStatus("No matching city or IANA time zone. Try a nearby city.");
      return;
    }

    statusNote.textContent = "";
    statusNote.classList.add("gw-is-hidden");
    list.classList.remove("gw-is-hidden");
    list.replaceChildren();

    visibleOptions.forEach((opt, idx) => {
      const li = document.createElement("li");
      li.id = `${opts.id}-opt-${idx}`;
      li.className = "gw-zone-option";
      if (opt.zone === zone) li.classList.add("gw-is-current");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(idx === activeIdx));

      const left = document.createElement("span");
      left.className = "gw-zone-option-text";

      const mainLine = document.createElement("span");
      mainLine.className = "gw-zone-option-main";
      mainLine.appendChild(document.createTextNode(opt.label));
      if (!trimmed && opt.zone === localZone) {
        const badge = document.createElement("span");
        badge.className = "gw-zone-local-badge";
        badge.textContent = "Local";
        mainLine.appendChild(badge);
      }

      const ianaLine = document.createElement("span");
      ianaLine.className = "gw-zone-option-iana";
      ianaLine.textContent = opt.detail;

      left.append(mainLine, ianaLine);

      const right = document.createElement("span");
      right.className = "gw-zone-option-detail";
      right.textContent = formatUtcOffset(offsetMin(opt.zone, sampleMs));

      li.append(left, right);
      li.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
      });
      li.addEventListener("click", () => {
        select(opt.zone);
      });
      list.appendChild(li);
    });

    searchInput.setAttribute("aria-activedescendant", `${opts.id}-opt-${activeIdx}`);
  }

  function highlight(nextIdx: number): void {
    if (visibleOptions.length === 0) return;
    activeIdx = (nextIdx + visibleOptions.length) % visibleOptions.length;
    Array.from(list.children).forEach((el, idx) => {
      el.setAttribute("aria-selected", String(idx === activeIdx));
    });
    const activeEl = document.getElementById(`${opts.id}-opt-${activeIdx}`);
    if (activeEl) {
      searchInput.setAttribute("aria-activedescendant", activeEl.id);
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }

  function select(nextZone: string): void {
    zone = canonicalZone(nextZone);
    syncTrigger(zone, getSampleMs());
    opts.onChange(zone);
    closeAnyPopover(true);
  }

  function close(): void {
    if (!open) return;
    open = false;
    popover.classList.add("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "false");
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    searchInput.value = "";
  }

  function openPopover(): void {
    if (trigger.disabled) return;
    open = true;
    searchInput.value = "";
    renderList("");
    popover.classList.remove("gw-is-hidden");
    trigger.setAttribute("aria-expanded", "true");
    searchInput.setAttribute("aria-expanded", "true");
    registerPopover(wrap, trigger, popover, close);
    searchInput.focus();
    highlight(activeIdx);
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
      if (chosen) {
        select(chosen.zone);
      }
    }
  });

  trigger.addEventListener("click", () => {
    if (open) closeAnyPopover(true);
    else openPopover();
  });

  syncTrigger(zone, getSampleMs());

  return {
    element: wrap,
    trigger,
    getValue: () => zone,
    setValue(nextZone: string, sampleMs?: number) {
      zone = canonicalZone(nextZone);
      syncTrigger(zone, sampleMs ?? getSampleMs());
    },
    setDisabled(disabled: boolean) {
      trigger.disabled = disabled;
      if (disabled && open) closeAnyPopover(false);
    },
    open: openPopover,
    close: () => {
      if (open) closeAnyPopover(false);
    },
    destroy() {
      if (open) closeAnyPopover(false);
      wrap.remove();
    },
  };
}
