import { type CivilDate } from "./dates";
export declare function closeAnyPopover(restoreFocus?: boolean): void;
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
export declare function createDatePicker(opts: DatePickerOptions): DatePickerController;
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
/** Parse 24-hour time inputs such as "19:37", "9:05", "19.37", or "1937". */
export declare function parseFlexibleTime(raw: string): [number, number] | null;
export declare function createTimePicker(opts: TimePickerOptions): TimePickerController;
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
export declare function createZonePicker(opts: ZonePickerOptions): ZonePickerController;
