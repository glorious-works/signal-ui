import { type DatePickerOptions, type TimePickerOptions, type ZonePickerOptions } from "./pickers";
/** Imperative methods for form workflows, through a ref on any Signal picker. */
export interface SignalPickerHandle {
    focus(): void;
    open(): void;
    close(): void;
}
export interface SignalDatePickerProps extends Omit<DatePickerOptions, "initial" | "onChange"> {
    value: string;
    onChange: (iso: string) => void;
    className?: string;
}
export declare const SignalDatePicker: import("react").ForwardRefExoticComponent<SignalDatePickerProps & import("react").RefAttributes<SignalPickerHandle>>;
export interface SignalTimePickerProps extends Omit<TimePickerOptions, "initial" | "onChange"> {
    value: string;
    onChange: (hhmm: string) => void;
    className?: string;
}
export declare const SignalTimePicker: import("react").ForwardRefExoticComponent<SignalTimePickerProps & import("react").RefAttributes<SignalPickerHandle>>;
export interface SignalZonePickerProps extends Omit<ZonePickerOptions, "initialZone" | "onChange"> {
    value: string;
    /** The instant for offsets and abbreviations. Wins over `getSampleMs`; both fall back to now. */
    sampleMs?: number;
    onChange: (zone: string) => void;
    className?: string;
}
export declare const SignalZonePicker: import("react").ForwardRefExoticComponent<SignalZonePickerProps & import("react").RefAttributes<SignalPickerHandle>>;
