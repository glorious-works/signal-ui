import {
  createDatePicker,
  createTimePicker,
  createZonePicker
} from "./chunks/chunk-IHECX6RN.js";
import "./chunks/chunk-MKBR6VBT.js";
import "./chunks/chunk-E2APKQTT.js";
import "./chunks/chunk-BWBGWDZD.js";

// src/react.ts
import { createElement, useEffect, useLayoutEffect, useReducer, useRef } from "react";
function useControlledChange(onChange) {
  const [revision, reconcile] = useReducer((n) => n + 1, 0);
  const callback = useRef(onChange);
  useLayoutEffect(() => {
    callback.current = onChange;
  }, [onChange]);
  return {
    revision,
    propose(value) {
      callback.current(value);
      reconcile();
    }
  };
}
function SignalDatePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: propose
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
function SignalTimePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: propose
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
function SignalZonePicker(props) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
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
      onChange: propose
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
export {
  SignalDatePicker,
  SignalTimePicker,
  SignalZonePicker
};
