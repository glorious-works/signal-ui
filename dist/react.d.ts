import { type DatePickerOptions, type TimePickerOptions, type ZonePickerOptions } from "./pickers";
export interface SignalDatePickerProps extends Omit<DatePickerOptions, "initial" | "onChange"> {
    value: string;
    onChange: (iso: string) => void;
    className?: string;
}
export declare function SignalDatePicker(props: SignalDatePickerProps): import("react").DetailedReactHTMLElement<{
    ref: import("react").RefObject<HTMLDivElement | null>;
    className: string | undefined;
}, HTMLDivElement>;
export interface SignalTimePickerProps extends Omit<TimePickerOptions, "initial" | "onChange"> {
    value: string;
    onChange: (hhmm: string) => void;
    className?: string;
}
export declare function SignalTimePicker(props: SignalTimePickerProps): import("react").DetailedReactHTMLElement<{
    ref: import("react").RefObject<HTMLDivElement | null>;
    className: string | undefined;
}, HTMLDivElement>;
export interface SignalZonePickerProps extends Omit<ZonePickerOptions, "initialZone" | "onChange"> {
    value: string;
    sampleMs?: number;
    onChange: (zone: string) => void;
    className?: string;
}
export declare function SignalZonePicker(props: SignalZonePickerProps): import("react").DetailedReactHTMLElement<{
    ref: import("react").RefObject<HTMLDivElement | null>;
    className: string | undefined;
}, HTMLDivElement>;
