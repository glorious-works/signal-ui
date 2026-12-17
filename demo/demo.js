(function () {
  "use strict";
  var ui = window.GloriousSignalUI;
  if (!ui) return;

  var browserZone = ui.detectBrowserZone();
  var state = {
    date: "2026-12-25",
    time: "09:00",
    zone: browserZone,
    bottomTime: "18:00",
  };

  var readout = document.getElementById("readout");
  function syncReadout() {
    if (readout) {
      readout.textContent = state.date + " " + state.time + " " + state.zone;
    }
  }

  var datePicker = ui.createDatePicker({
    id: "demo-date",
    labelId: "date-label",
    initial: state.date,
    browserZone: browserZone,
    onChange: function (iso) {
      state.date = iso;
      syncReadout();
    },
  });
  document.getElementById("date-host").appendChild(datePicker.element);

  var timePicker = ui.createTimePicker({
    id: "demo-time",
    labelId: "time-label",
    initial: state.time,
    onChange: function (hhmm) {
      state.time = hhmm;
      syncReadout();
    },
  });
  document.getElementById("time-host").appendChild(timePicker.element);

  var zonePicker = ui.createZonePicker({
    id: "demo-zone",
    labelId: "zone-label",
    initialZone: state.zone,
    browserZone: browserZone,
    onChange: function (z) {
      state.zone = z;
      syncReadout();
    },
  });
  document.getElementById("zone-host").appendChild(zonePicker.element);

  var bottomTimePicker = ui.createTimePicker({
    id: "demo-bottom-time",
    labelId: "bottom-time-label",
    initial: state.bottomTime,
    onChange: function (hhmm) {
      state.bottomTime = hhmm;
    },
  });
  document.getElementById("bottom-time-host").appendChild(bottomTimePicker.element);

  syncReadout();
})();
