import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  type ForwardedRef,
} from "react";
import {
  createDatePicker,
  createTimePicker,
  createZonePicker,
  type DatePickerOptions,
  type DatePickerUpdate,
  type PickerControllerBase,
  type TimePickerOptions,
  type TimePickerUpdate,
  type ZonePickerOptions,
  type ZonePickerUpdate,
} from "./pickers";

/** Imperative methods for form workflows, through a ref on any Signal picker. */
export interface SignalPickerHandle {
  focus(): void;
  open(): void;
  close(): void;
}

interface Controlled {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

interface Controller<U> extends PickerControllerBase {
  setValue(value: string): void;
  update(options: U): void;
}

type Callbacks = Pick<Controlled, "onChange" | "onOpenChange">;

/**
 * Mounts one DOM picker per `id` and keeps it in step with props. Every other prop
 * updates the live picker in place, so fresh arrays and callbacks never rebuild it,
 * and the dialog, query, focus and draft survive a re-render.
 */
function useSignalPicker<U extends object>(
  props: Controlled,
  ref: ForwardedRef<SignalPickerHandle>,
  options: U,
  create: (value: string, options: U, callbacks: Required<Callbacks>) => Controller<U>,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<Controller<U> | null>(null);
  // DOM pickers update optimistically. Reconcile after every proposal, even when
  // the parent rejects it and React would otherwise skip the render entirely.
  const [revision, reconcile] = useReducer((n: number) => n + 1, 0);
  const latest = useRef({ props, options });

  useLayoutEffect(() => {
    latest.current = { props, options };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ctrl = create(latest.current.props.value, latest.current.options, {
      onChange(value) {
        latest.current.props.onChange(value);
        reconcile();
      },
      onOpenChange(open) {
        latest.current.props.onOpenChange?.(open);
      },
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
    // The id names the trigger, dialog and list ids, so only a new id remounts.
  }, [props.id]);

  // Options first, so a zone's new sample instant is in place before its value syncs.
  useLayoutEffect(() => {
    ctrlRef.current?.update(options);
  }, Object.values(options));

  useLayoutEffect(() => {
    ctrlRef.current?.setValue(props.value);
  }, [props.value, revision]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => ctrlRef.current?.focus(),
      open: () => ctrlRef.current?.open(),
      close: () => ctrlRef.current?.close(),
    }),
    [],
  );

  return createElement("div", { ref: hostRef, className: props.className });
}

export interface SignalDatePickerProps extends Omit<DatePickerOptions, "initial" | "onChange"> {
  value: string;
  onChange: (iso: string) => void;
  className?: string;
}

export const SignalDatePicker = forwardRef<SignalPickerHandle, SignalDatePickerProps>(function SignalDatePicker(props, ref) {
  const options: DatePickerUpdate = {
    labelId: props.labelId,
    ariaLabel: props.ariaLabel,
    ariaDescribedBy: props.ariaDescribedBy,
    invalid: props.invalid,
    compact: props.compact,
    disabled: props.disabled,
    theme: props.theme,
    browserZone: props.browserZone,
    shortcuts: props.shortcuts,
    showDirectInput: props.showDirectInput,
  };
  return useSignalPicker(props, ref, options, (initial, opts, callbacks) =>
    createDatePicker({ ...opts, ...callbacks, id: props.id, initial }),
  );
});

export interface SignalTimePickerProps extends Omit<TimePickerOptions, "initial" | "onChange"> {
  value: string;
  onChange: (hhmm: string) => void;
  className?: string;
}

export const SignalTimePicker = forwardRef<SignalPickerHandle, SignalTimePickerProps>(function SignalTimePicker(props, ref) {
  const options: TimePickerUpdate = {
    labelId: props.labelId,
    ariaLabel: props.ariaLabel,
    ariaDescribedBy: props.ariaDescribedBy,
    invalid: props.invalid,
    compact: props.compact,
    disabled: props.disabled,
    theme: props.theme,
    presets: props.presets,
  };
  return useSignalPicker(props, ref, options, (initial, opts, callbacks) =>
    createTimePicker({ ...opts, ...callbacks, id: props.id, initial }),
  );
});

export interface SignalZonePickerProps extends Omit<ZonePickerOptions, "initialZone" | "onChange"> {
  value: string;
  /** The instant for offsets and abbreviations. Wins over `getSampleMs`; both fall back to now. */
  sampleMs?: number;
  onChange: (zone: string) => void;
  className?: string;
}

export const SignalZonePicker = forwardRef<SignalPickerHandle, SignalZonePickerProps>(function SignalZonePicker(props, ref) {
  const options: ZonePickerUpdate = {
    labelId: props.labelId,
    ariaLabel: props.ariaLabel,
    ariaDescribedBy: props.ariaDescribedBy,
    invalid: props.invalid,
    compact: props.compact,
    disabled: props.disabled,
    theme: props.theme,
    browserZone: props.browserZone,
    featuredZones: props.featuredZones,
    sampleMs: props.sampleMs,
    getSampleMs: props.getSampleMs,
  };
  return useSignalPicker(props, ref, options, (initialZone, opts, callbacks) =>
    createZonePicker({ ...opts, ...callbacks, id: props.id, initialZone }),
  );
});
