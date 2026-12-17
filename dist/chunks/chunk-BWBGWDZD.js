// src/icons.ts
var SVG_NS = "http://www.w3.org/2000/svg";
function makeSignalIcon(viewBox, paths, className = "gw-icon") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  }
  return svg;
}
var calendarIcon = () => makeSignalIcon("0 0 20 20", [
  "M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 14.5v-9Z",
  "M4 8.2h12",
  "M7.2 2.6v2.6",
  "M12.8 2.6v2.6"
]);
var clockIcon = () => makeSignalIcon("0 0 20 20", [
  "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z",
  "M10 6.2V10l2.7 1.6"
]);
var globeIcon = () => makeSignalIcon("0 0 20 20", [
  "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z",
  "M3.3 10h13.4",
  "M10 3a10.5 10.5 0 0 1 0 14",
  "M10 3a10.5 10.5 0 0 0 0 14"
]);
var chevronDownIcon = () => makeSignalIcon("0 0 16 16", ["M4.2 6.2 8 10l3.8-3.8"], "gw-icon gw-icon-chevron");
var chevronLeftIcon = () => makeSignalIcon("0 0 16 16", ["M9.8 4.2 6 8l3.8 3.8"]);
var chevronRightIcon = () => makeSignalIcon("0 0 16 16", ["M6.2 4.2 10 8l-3.8 3.8"]);
var chevronsLeftIcon = () => makeSignalIcon("0 0 16 16", ["M8.8 4.2 5 8l3.8 3.8", "M12.2 4.2 8.4 8l3.8 3.8"]);
var chevronsRightIcon = () => makeSignalIcon("0 0 16 16", ["M3.8 4.2 7.6 8l-3.8 3.8", "M7.2 4.2 11 8l-3.8 3.8"]);
var searchIcon = () => makeSignalIcon("0 0 18 18", [
  "M8.2 13.8a5.6 5.6 0 1 0 0-11.2 5.6 5.6 0 0 0 0 11.2Z",
  "m15.2 15.2-3-3"
]);

export {
  makeSignalIcon,
  calendarIcon,
  clockIcon,
  globeIcon,
  chevronDownIcon,
  chevronLeftIcon,
  chevronRightIcon,
  chevronsLeftIcon,
  chevronsRightIcon,
  searchIcon
};
