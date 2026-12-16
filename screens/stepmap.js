// Step map: the same steps drawn as a map or as a list.
// Layout from the design canvas, with Sample content. Member B: replace `rows` with engine data.
import { tr, esc, icon, ICONS } from "../app.js";

const rows = [
  { title: "Nativity certificate", state: "Done", chip: "chip-done" },
  { title: "No graduate in family", state: "Met", chip: "chip-done" },
  { title: "One child per family", state: "Not checked", chip: "chip-unknown" },
  { title: "No Graduate certificate", state: "Do this next", chip: "chip-next" },
  { title: "Register for counselling", state: "Missing", chip: "chip-warn" },
  { title: "Submit at TNEA counselling", state: "Not started", chip: "chip-unknown" },
];

// One box on the map.
function node(row) {
  return `<div class="card" style="flex:1;min-width:0;flex-direction:column;gap:6px;padding:10px 6px;border-radius:16px;text-align:center">
    <span style="font-weight:900;line-height:1.2;overflow-wrap:anywhere">${esc(row.title)}</span>
    <span class="${row.chip}" style="align-self:center">${esc(row.state)}</span>
  </div>`;
}

// A short grey line joining two levels of the map.
function link() {
  return `<div style="align-self:center;width:2px;height:18px;background:#9CA3AF"></div>`;
}

// The map view: the goal at the top, then what it depends on.
function mapView() {
  return `<div style="display:flex;flex-direction:column">
    <div class="card" style="background:var(--ink);border-color:var(--ink);color:#fff;border-radius:16px">
      <div><div style="color:#D1D5DB;text-transform:uppercase;font-weight:900">${tr("map.goal", "Your goal")}</div>
      <div style="font-size:17px;font-weight:900">Tuition fee concession</div></div>
    </div>
    ${link()}<div style="display:flex">${node(rows[5])}</div>
    ${link()}<div style="display:flex;gap:10px">${node(rows[3])}${node(rows[4])}</div>
    ${link()}<div style="display:flex;gap:8px">${node(rows[0])}${node(rows[1])}${node(rows[2])}</div>
  </div>`;
}

// The list view: the same boxes, top to bottom.
function listView() {
  return `<div style="display:flex;flex-direction:column;gap:8px">
    <div class="muted">${tr("map.listHint", "Same map, as a list. Do them top to bottom.")}</div>
    ${rows.map((row, i) => `<div class="card" style="padding:10px;border-radius:14px">
      <span style="font-weight:900">${i + 1}</span>
      <span class="grow" style="font-weight:900;line-height:1.2">${esc(row.title)}</span>
      <span class="${row.chip}" style="align-self:center">${esc(row.state)}</span>
    </div>`).join("")}
  </div>`;
}

// Draws the screen. showMap decides which of the two views is visible.
function draw(container, params, showMap) {
  const tab = (on) => `min-height:44px;padding:0 16px;border:none;border-radius:10px;font-weight:900;cursor:pointer;background:${on ? "#fff" : "transparent"};color:${on ? "var(--primary)" : "#fff"}`;
  container.innerHTML = `<div class="screen">
    <div class="top-block round" style="gap:12px"><span class="blob"></span>
      <div class="row" style="justify-content:space-between">
        <a class="icon-btn" href="#/paper/${esc(params.paperId)}" aria-label="${tr("common.back", "Back")}">${icon(ICONS.back, 24, 3)}</a>
        <div style="display:flex;padding:4px;gap:4px;border-radius:14px;background:var(--primary-2)">
          <button id="show-map" style="${tab(showMap)}">${tr("map.map", "Map")}</button>
          <button id="show-list" style="${tab(!showMap)}">${tr("map.list", "List")}</button>
        </div>
      </div>
      <div><h1 style="font-size:26px">${tr("map.title", "Your step map")}</h1>
      <div style="color:var(--primary-tint)">What you need for the tuition fee concession</div></div>
    </div>
    <div class="body">
      <span class="chip-unknown">${tr("common.sample", "Sample")}</span>
      ${showMap ? mapView() : listView()}
      <div class="spacer"></div>
      <div class="info yellow" style="align-items:flex-start">${icon(ICONS.info, 20)}<span class="grow">${tr("map.note", "This map helps you get ready. Only the government office can approve your application.")}</span></div>
    </div>
  </div>`;
  container.querySelector("#show-map").addEventListener("click", () => draw(container, params, true));
  container.querySelector("#show-list").addEventListener("click", () => draw(container, params, false));
}

// Entry point for the router. Opens on the map, like the design.
export function render(container, params) {
  draw(container, params, true);
}
