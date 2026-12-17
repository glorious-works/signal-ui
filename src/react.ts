import { createElement, useEffect, useRef } from "react";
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

export interface SignalDatePickerProps extends Omit<DatePickerOptions, "initial" | "onChange"> {
  value: string;
  onChange: (iso: string) => void;
  className?: string;
}

export function SignalDatePicker(props: SignalDatePickerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<DatePickerController | null>(null);
  const onChangeRef = useRef(props.onChange);
  onChangeRef.current = props.onChange;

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
      onChange: (iso) => onChangeRef.current(iso),
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.browserZone, props.showDirectInput, props.compact]);

  useEffect(() => {
    ctrlRef.current?.setValue(props.value);
  }, [props.value]);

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
  const onChangeRef = useRef(props.onChange);
  onChangeRef.current = props.onChange;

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
      onChange: (hhmm) => onChangeRef.current(hhmm),
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.compact]);

  useEffect(() => {
    ctrlRef.current?.setValue(props.value);
  }, [props.value]);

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
  const onChangeRef = useRef(props.onChange);
  const sampleMsRef = useRef(props.sampleMs);
  onChangeRef.current = props.onChange;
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
      onChange: (zone) => onChangeRef.current(zone),
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id, props.labelId, props.ariaLabel, props.browserZone, props.compact]);

  useEffect(() => {
    ctrlRef.current?.setValue(props.value, props.sampleMs ?? Date.now());
  }, [props.value, props.sampleMs]);

  useEffect(() => {
    ctrlRef.current?.setDisabled(Boolean(props.disabled));
  }, [props.disabled]);

  return createElement("div", { ref: hostRef, className: props.className });
}
