import {
  createDatePicker,
  createTimePicker,
  createZonePicker
} from "./chunks/chunk-ZQK36ZI7.js";
import "./chunks/chunk-MKBR6VBT.js";
import "./chunks/chunk-E2APKQTT.js";
import "./chunks/chunk-BWBGWDZD.js";

// src/react.ts
import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef
} from "react";
function useSignalPicker(props, ref, options, create) {
  const hostRef = useRef(null);
  const ctrlRef = useRef(null);
  const [revision, reconcile] = useReducer((n) => n + 1, 0);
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
      }
    });
    ctrlRef.current = ctrl;
    host.replaceChildren(ctrl.element);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [props.id]);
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
      close: () => ctrlRef.current?.close()
    }),
    []
  );
  return createElement("div", { ref: hostRef, className: props.className });
}
var SignalDatePicker = forwardRef(function SignalDatePicker2(props, ref) {
  const options = {
    labelId: props.labelId,
    ariaLabel: props.ariaLabel,
    ariaDescribedBy: props.ariaDescribedBy,
    invalid: props.invalid,
    compact: props.compact,
    disabled: props.disabled,
    theme: props.theme,
    browserZone: props.browserZone,
    shortcuts: props.shortcuts,
    showDirectInput: props.showDirectInput
  };
  return useSignalPicker(
    props,
    ref,
    options,
    (initial, opts, callbacks) => createDatePicker({ ...opts, ...callbacks, id: props.id, initial })
  );
});
var SignalTimePicker = forwardRef(function SignalTimePicker2(props, ref) {
  const options = {
    labelId: props.labelId,
    ariaLabel: props.ariaLabel,
    ariaDescribedBy: props.ariaDescribedBy,
    invalid: props.invalid,
    compact: props.compact,
    disabled: props.disabled,
    theme: props.theme,
    presets: props.presets
  };
  return useSignalPicker(
    props,
    ref,
    options,
    (initial, opts, callbacks) => createTimePicker({ ...opts, ...callbacks, id: props.id, initial })
  );
});
var SignalZonePicker = forwardRef(function SignalZonePicker2(props, ref) {
  const options = {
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
    getSampleMs: props.getSampleMs
  };
  return useSignalPicker(
    props,
    ref,
    options,
    (initialZone, opts, callbacks) => createZonePicker({ ...opts, ...callbacks, id: props.id, initialZone })
  );
});
export {
  SignalDatePicker,
  SignalTimePicker,
  SignalZonePicker
};
