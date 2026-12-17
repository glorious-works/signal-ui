// Development-only React fixture and demo for the three Signal pickers. Bundled twice by
// scripts/build-fixtures.mjs, against React 18 and React 19, and served at /demo/react.html.
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { addCivilDays, type CivilDate } from "../../dist/dates.js";
import type { DateShortcut, SignalTheme, TimePreset } from "../../dist/pickers.js";
import { SignalDatePicker, SignalTimePicker, SignalZonePicker, type SignalPickerHandle } from "../../dist/react.js";

// Variant 3 reuses variant 0's labels with different results, to prove callbacks never go stale.
const SHORTCUTS: ((d: CivilDate) => CivilDate)[][] = [[(d) => addCivilDays(d, 1)], [(d) => addCivilDays(d, 2), (d) => addCivilDays(d, 365)], [], [(d) => addCivilDays(d, 3)]];
const SHORTCUT_LABELS = [["Tomorrow"], ["In 2 days", "In a year"], [], ["Tomorrow"]];
const PRESETS: [string, number, number][][] = [[["09:00", 9, 0], ["17:30", 17, 30]], [["08:00", 8, 0], ["10:00", 10, 0], ["16:00", 16, 0]], [], [["09:00", 10, 15], ["17:30", 17, 30]]];
const FEATURED = [["Europe/London", "America/Chicago", "Australia/Sydney"], ["Asia/Tokyo", "Europe/Paris"], [], ["Europe/London", "America/Chicago", "Australia/Sydney"]];
const WINTER = Date.UTC(2027, 0, 15, 12);
const SUMMER = Date.UTC(2027, 6, 15, 12);

interface FixtureState {
  variant: number;
  compact: boolean;
  disabled: boolean;
  theme?: SignalTheme;
  labelMode: "labelId" | "ariaLabel";
  browserZone?: string;
  sampleMs?: number;
  /** Which getSampleMs the zone picker gets: none, winter or summer. */
  sampler: "none" | "winter" | "summer";
  mounted: boolean;
  tick: number;
}

declare global {
  interface Window {
    fixture: {
      set(patch: Partial<FixtureState>): void;
      rerender(): void;
      values(date: string, time: string, zone: string): void;
      handle(name: "date" | "time" | "zone"): SignalPickerHandle | null;
      log: string[];
      changes: string[];
    };
  }
}

const log: string[] = [];
const changes: string[] = [];

function App() {
  const [s, setS] = useState<FixtureState>({ variant: 0, compact: false, disabled: false, labelMode: "labelId", sampler: "none", mounted: true, tick: 0 });
  const [date, setDate] = useState("2026-12-25");
  const [time, setTime] = useState("09:00");
  const [zone, setZone] = useState("Europe/London");
  const [timeError, setTimeError] = useState(false);
  const [, setLogView] = useState(0);
  const refs = { date: useRef<SignalPickerHandle>(null), time: useRef<SignalPickerHandle>(null), zone: useRef<SignalPickerHandle>(null) };

  useEffect(() => {
    window.fixture = {
      set: (patch) => setS((prev) => ({ ...prev, ...patch })),
      rerender: () => setS((prev) => ({ ...prev, tick: prev.tick + 1 })),
      values(d, t, z) {
        setDate(d);
        setTime(t);
        setZone(z);
      },
      handle: (name) => refs[name].current,
      log,
      changes,
    };
  });

  // Fresh arrays and callbacks on every render, equivalent unless the variant changes.
  const shortcuts: DateShortcut[] = SHORTCUTS[s.variant]!.map((compute, i) => ({ label: SHORTCUT_LABELS[s.variant]![i]!, compute }));
  const presets: TimePreset[] = PRESETS[s.variant]!.map(([label, hour, minute]) => ({ label, hour, minute }));
  const featuredZones = [...FEATURED[s.variant]!];
  const getSampleMs = s.sampler === "none" ? undefined : s.sampler === "winter" ? () => WINTER : () => SUMMER;
  const onOpenChange = (name: string) => (open: boolean) => {
    log.push(`${name}:${open ? "open" : "close"}`);
    setLogView((n) => n + 1);
  };
  const label = (id: string, text: string) => (s.labelMode === "labelId" ? { labelId: id } : { ariaLabel: text });

  return (
    <main className="demo-shell">
      <h1 className="demo-title">
        Signal UI React<span className="demo-stop">.</span>
      </h1>
      <p className="demo-lede">All three pickers as React components. Twelve o&rsquo;clock is refused, dates after 2030 become New Year&rsquo;s Eve 2030 and UTC is refused.</p>
      {s.mounted && (
        <div className="demo-bench">
          <div className="demo-row">
            <div className="demo-field">
              <span className="demo-label" id="r-date-label">
                Date
              </span>
              <SignalDatePicker
                ref={refs.date}
                id="r-date"
                {...label("r-date-label", "Event date")}
                value={date}
                shortcuts={shortcuts}
                browserZone={s.browserZone}
                compact={s.compact}
                disabled={s.disabled}
                theme={s.theme}
                onOpenChange={onOpenChange("date")}
                onChange={(iso) => {
                  changes.push(`date:${iso}`);
                  setDate(iso > "2030-12-31" ? "2030-12-31" : iso);
                }}
              />
            </div>
            <div className="demo-field demo-field-time">
              <span className="demo-label" id="r-time-label">
                Time
              </span>
              <SignalTimePicker
                ref={refs.time}
                id="r-time"
                {...label("r-time-label", "Event time")}
                ariaDescribedBy={timeError ? "r-time-help r-time-error" : "r-time-help"}
                invalid={timeError}
                value={time}
                presets={presets}
                compact={s.compact}
                disabled={s.disabled}
                theme={s.theme}
                onOpenChange={onOpenChange("time")}
                onChange={(hhmm) => {
                  changes.push(`time:${hhmm}`);
                  setTimeError(hhmm === "12:00");
                  if (hhmm !== "12:00") setTime(hhmm);
                }}
              />
            </div>
          </div>
          <p className="demo-help" id="r-time-help">
            24-hour time.
          </p>
          {timeError && (
            <p className="demo-error" id="r-time-error" role="alert">
              Twelve o&rsquo;clock is taken. Your time hasn&rsquo;t changed.
            </p>
          )}
          <div className="demo-field">
            <span className="demo-label" id="r-zone-label">
              Time zone
            </span>
            <SignalZonePicker
              ref={refs.zone}
              id="r-zone"
              {...label("r-zone-label", "Event time zone")}
              value={zone}
              featuredZones={featuredZones}
              browserZone={s.browserZone}
              sampleMs={s.sampleMs}
              getSampleMs={getSampleMs}
              compact={s.compact}
              disabled={s.disabled}
              theme={s.theme}
              onOpenChange={onOpenChange("zone")}
              onChange={(z) => {
                changes.push(`zone:${z}`);
                if (z !== "UTC") setZone(z);
              }}
            />
          </div>
        </div>
      )}
      <output className="demo-readout" data-testid="readout">
        {date} {time} {zone}
      </output>
      <output className="demo-log" data-testid="log">
        {log.join(" ")}
      </output>
    </main>
  );
}

const strict = new URLSearchParams(location.search).get("strict") !== "0";
createRoot(document.getElementById("root")!).render(
  strict ? (
    <StrictMode>
      <App />
    </StrictMode>
  ) : (
    <App />
  ),
);
