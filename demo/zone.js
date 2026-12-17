(function () {
  "use strict";
  var ui = window.GloriousSignalUI;
  if (!ui) return;
  var readout = document.querySelector("[data-testid='readout']");
  var detected = ui.canonicalZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  function show(zone) {
    document.getElementById("zone-line").textContent = ui.zonePlaceName(zone) + " time";
    readout.textContent = zone;
  }
  var picker = ui.createZonePicker({
    id: "zone-only",
    ariaLabel: "Switch time zone",
    initialZone: detected,
    browserZone: detected,
    compact: true,
    onChange: show,
  });
  document.getElementById("zone-host").appendChild(picker.element);
  show(detected);
})();
