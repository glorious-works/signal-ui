(function () {
  "use strict";
  var ui = window.GloriousSignalUI;
  if (!ui) return;
  var noop = function () {};

  function mount(kind, id, extra) {
    var host = document.getElementById(id + "-host");
    var opts = Object.assign({ id: id, labelId: id + "-label", onChange: noop }, extra || {});
    var picker =
      kind === "date"
        ? ui.createDatePicker(Object.assign({ initial: "2026-12-25", browserZone: "Europe/London" }, opts))
        : kind === "time"
          ? ui.createTimePicker(Object.assign({ initial: "09:00" }, opts))
          : ui.createZonePicker(Object.assign({ initialZone: "Europe/London", browserZone: "Europe/London" }, opts));
    host.appendChild(picker.element);
    return picker;
  }

  mount("date", "t-date");
  mount("time", "t-time");
  mount("zone", "t-zone");
  mount("time", "side-light");
  mount("time", "side-dark");
  mount("time", "side-auto");
  mount("time", "nest-dark");
  mount("time", "nest-light");
  mount("time", "own-light", { theme: "light" });

  var root = document.getElementById("theme-root");
  document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var theme = btn.getAttribute("data-set-theme");
      if (theme) root.setAttribute("data-gw-theme", theme);
      else root.removeAttribute("data-gw-theme");
    });
  });
})();
