import { type CivilDate } from "./dates";
export declare function closeAnyPopover(restoreFocus?: boolean): void;
export type SignalTheme = "light" | "dark" | "auto";
/** Options every picker accepts. All but `id` can change later through `update()`. */
export interface PickerCommonOptions {
    id: string;
    /** Id of a visible label. Wins over `ariaLabel`. */
    labelId?: string;
    ariaLabel?: string;
    /** Space-separated ids of help or validation text for the trigger. */
    ariaDescribedBy?: string;
    /** Marks the trigger `aria-invalid`. Describe the problem with `ariaDescribedBy`. */
    invalid?: boolean;
    compact?: boolean;
    disabled?: boolean;
    /** Sets `data-gw-theme` on the picker. Omit to inherit the host's theme. */
    theme?: SignalTheme;
    /** Called once for each real open and close, whatever caused it. */
    onOpenChange?: (open: boolean) => void;
}
/** Methods every picker controller has. */
export interface PickerControllerBase {
    element: HTMLElement;
    trigger: HTMLButtonElement;
    getValue(): string;
    setDisabled(disabled: boolean): void;
    isOpen(): boolean;
    open(): void;
    /** Closes the popover, returning focus to the trigger if focus was inside it. */
    close(): void;
    focus(): void;
    destroy(): void;
}
export interface DateShortcut {
    label: string;
    compute: (today: CivilDate) => CivilDate;
}
export interface DatePickerOptions extends PickerCommonOptions {
    initial: string;
    browserZone?: string;
    shortcuts?: readonly DateShortcut[];
    showDirectInput?: boolean;
    onChange: (iso: string) => void;
}
export type DatePickerUpdate = Partial<Omit<DatePickerOptions, "id" | "initial">>;
export interface DatePickerController extends PickerControllerBase {
    setValue(iso: string): void;
    /** Change any option except `id` and `initial` in place, keeping the dialog, focus and draft. */
    update(options: DatePickerUpdate): void;
}
export declare function createDatePicker(opts: DatePickerOptions): DatePickerController;
export interface TimePreset {
    label: string;
    hour: number;
    minute: number;
}
export interface TimePickerOptions extends PickerCommonOptions {
    initial: string;
    presets?: readonly TimePreset[];
    onChange: (hhmm: string) => void;
}
export type TimePickerUpdate = Partial<Omit<TimePickerOptions, "id" | "initial">>;
export interface TimePickerController extends PickerControllerBase {
    setValue(hhmm: string): void;
    /** Change any option except `id` and `initial` in place, keeping the dialog, focus and draft. */
    update(options: TimePickerUpdate): void;
}
/** Parse 24-hour time inputs such as "19:37", "9:05", "19.37", or "1937". */
export declare function parseFlexibleTime(raw: string): [number, number] | null;
export declare function createTimePicker(opts: TimePickerOptions): TimePickerController;
export interface ZonePickerOptions extends PickerCommonOptions {
    initialZone: string;
    browserZone?: string;
    featuredZones?: readonly string[];
    /**
     * The instant used for offsets and abbreviations. An explicit `sampleMs` wins,
     * then the latest `getSampleMs`, then the current clock.
     */
    sampleMs?: number;
    getSampleMs?: () => number;
    onChange: (zone: string) => void;
}
export type ZonePickerUpdate = Partial<Omit<ZonePickerOptions, "id" | "initialZone">>;
export interface ZonePickerController extends PickerControllerBase {
    setValue(zone: string, sampleMs?: number): void;
    /** Change any option except `id` and `initialZone` in place, keeping the dialog, query and active option. */
    update(options: ZonePickerUpdate): void;
}
export declare function createZonePicker(opts: ZonePickerOptions): ZonePickerController;
