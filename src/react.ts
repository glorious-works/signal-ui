import { createElement, useEffect, useLayoutEffect, useReducer, useRef } from "react";
import {
  createDatePicker,
  createTimePicker,
  createZonePicker,
  type DatePickerController,
  type DatePickerOptions,
  type TimePickerController,
  type TimePickerOptions,
  type ZonePickerController,
  type ZonePickerOptions,
} from "./pickers";

// DOM pickers update optimistically. Reconcile after every proposal, even when
// the parent rejects it and React would otherwise skip the render entirely.
function useControlledChange(onChange: (value: string) => void) {
  const [revision, reconcile] = useReducer((n: number) => n + 1, 0);
  const callback = useRef(onChange);
  useLayoutEffect(() => {
    callback.current = onChange;
  }, [onChange]);
  return {
    revision,
    propose(value: string) {
      callback.current(value);
      reconcile();
    },
  };
}

export interface SignalDatePickerProps extends Omit<DatePickerOptions, "initial" | "onChange"> {
  value: string;
  onChange: (iso: string) => void;
  className?: string;
}

export function SignalDatePicker(props: SignalDatePickerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<DatePickerController | null>(null);
  const { revision, propose } = useControlledChange(props.onChange);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ctrl = createDatePicker({
      id: props.id,
      labelId: props.labelId,
      ariaLabel: props.ariaLabel,
      initial: props.value,
      browserZone: props.browserZone,
      shortcuts: props.shortcuts,
      showDirectInput: props.showDirectInput,
      compact: props.compact,
      disabled: props.disabled,
      onChange: propose,
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.browserZone, props.showDirectInput, props.compact]);

  useLayoutEffect(() => {
    ctrlRef.current?.setValue(props.value);
  }, [props.value, revision]);

  useEffect(() => {
    ctrlRef.current?.setDisabled(Boolean(props.disabled));
  }, [props.disabled]);

  return createElement("div", { ref: hostRef, className: props.className });
}

export interface SignalTimePickerProps extends Omit<TimePickerOptions, "initial" | "onChange"> {
  value: string;
  onChange: (hhmm: string) => void;
  className?: string;
}

export function SignalTimePicker(props: SignalTimePickerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<TimePickerController | null>(null);
  const { revision, propose } = useControlledChange(props.onChange);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ctrl = createTimePicker({
      id: props.id,
      labelId: props.labelId,
      ariaLabel: props.ariaLabel,
      initial: props.value,
      presets: props.presets,
      compact: props.compact,
      disabled: props.disabled,
      onChange: propose,
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.compact]);

  useLayoutEffect(() => {
    ctrlRef.current?.setValue(props.value);
  }, [props.value, revision]);

  useEffect(() => {
    ctrlRef.current?.setDisabled(Boolean(props.disabled));
  }, [props.disabled]);

  return createElement("div", { ref: hostRef, className: props.className });
}

export interface SignalZonePickerProps extends Omit<ZonePickerOptions, "initialZone" | "onChange"> {
  value: string;
  sampleMs?: number;
  onChange: (zone: string) => void;
  className?: string;
}

export function SignalZonePicker(props: SignalZonePickerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<ZonePickerController | null>(null);
  const { revision, propose } = useControlledChange(props.onChange);
  const sampleMsRef = useRef(props.sampleMs);
  sampleMsRef.current = props.sampleMs;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ctrl = createZonePicker({
      id: props.id,
      labelId: props.labelId,
      ariaLabel: props.ariaLabel,
      initialZone: props.value,
      browserZone: props.browserZone,
      featuredZones: props.featuredZones,
      getSampleMs: props.getSampleMs ?? (() => sampleMsRef.current ?? Date.now()),
      compact: props.compact,
      disabled: props.disabled,
      onChange: propose,
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.browserZone, props.compact]);

  useLayoutEffect(() => {
    ctrlRef.current?.setValue(props.value, props.sampleMs);
  }, [props.value, props.sampleMs, revision]);

  useEffect(() => {
    ctrlRef.current?.setDisabled(Boolean(props.disabled));
  }, [props.disabled]);

  return createElement("div", { ref: hostRef, className: props.className });
}
