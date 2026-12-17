import {
  createDatePicker,
  createTimePicker,
  createZonePicker
} from "./chunks/chunk-VF6NJAFK.js";
import "./chunks/chunk-MKBR6VBT.js";
import "./chunks/chunk-E2APKQTT.js";
import "./chunks/chunk-BWBGWDZD.js";

// src/react.ts
import { createElement, useEffect, useRef } from "react";
function SignalDatePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: (iso) => onChangeRef.current(iso)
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
function SignalTimePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: (hhmm) => onChangeRef.current(hhmm)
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
function SignalZonePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: (zone) => onChangeRef.current(zone)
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
export {
  SignalDatePicker,
  SignalTimePicker,
  SignalZonePicker
};
