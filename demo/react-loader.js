// Loads the React 18 or React 19 build of the fixture (?react=18), built by scripts/build-fixtures.mjs.
(function () {
  "use strict";
  var version = new URLSearchParams(location.search).get("react") === "18" ? "18" : "19";
  var script = document.createElement("script");
  script.src = "/e2e/.fixtures/react" + version + ".js";
  document.body.appendChild(script);
})();
