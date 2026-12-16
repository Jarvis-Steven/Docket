// One paper: header, the path of steps, where / fee / time, source line.
// Layout from the design canvas. Member B: connect not-eligible reasons here.
import { tr, pick, getRules, getSteps, speak, esc, icon, ICONS } from "../app.js";

const sampleSteps = [
  { name: "Nativity certificate", where: "Ask at your e-Sevai centre", state: "done" },
  { name: "No Graduate certificate", where: "Ask at your e-Sevai centre", state: "next" },
  { name: "Submit at counselling", where: "Ask at your e-Sevai centre", state: "locked" },
];

const looks = {
  done: { fill: "#FFB020", edge: "#D98E00", ink: "#3D2800", icon: ICONS.check, word: "Done", chip: "chip-done" },
  next: { fill: "#0B6E63", edge: "#084F47", ink: "#fff", icon: ICONS.doc, word: "Start here", chip: "chip-next" },
  locked: { fill: "#DDE6E4", edge: "#C3CFCC", ink: "#5B6472", icon: ICONS.lock, word: "Later", chip: "chip-unknown" },
};

// Text can arrive as a plain string or as { en, ta, hi }.
function words(value) {
  return typeof value === "string" ? value : pick(value);
}

// One round step button with its name and place. Every second one is pushed right.
function stepRow(step, index) {
  const look = looks[step.state];
  return `<div class="row" style="gap:14px;margin-left:${index % 2 ? 64 : 0}px">
    <span style="flex:none;width:74px;height:70px;border-radius:50%;border-bottom:7px solid ${look.edge};background:${look.fill};color:${look.ink};display:flex;align-items:center;justify-content:center;${step.state === "next" ? "box-shadow:0 0 0 7px #D9F2EE" : ""}">${icon(look.icon, 32, 2.8)}</span>
    <div class="grow" style="display:flex;flex-direction:column;gap:3px">
      <span class="${look.chip}">${tr(`status.${step.state}`, look.word)}</span>
      <span style="font-size:17px;font-weight:900;line-height:1.2">${esc(words(step.name))}</span>
      <span class="muted">${esc(words(step.where))}</span>
    </div>
  </div>`;
}

// One of the three small fact boxes under the path.
function fact(label, value) {
  const known = Boolean(value);
  return `<div style="flex:1;min-width:0;border-radius:14px;padding:8px 10px;${known ? "background:#fff;border:2px solid var(--line)" : "background:var(--accent-tint);border:2px solid #F5D9A0;color:#5A3A00"}">
    <div style="font-weight:900;text-transform:uppercase">${label}</div>
    <div style="line-height:1.2">${esc(known ? words(value) : tr("paper.askEsevai", "Ask at e-Sevai"))}</div>
  </div>`;
}

// The teal header with the Listen button and the paper's name.
function header(name, purpose) {
  return `<div class="top-block round" style="gap:14px"><span class="blob" style="top:auto;bottom:-70px"></span>
    <div class="row" style="justify-content:space-between">
      <a class="icon-btn" href="#/home" aria-label="${tr("common.back", "Back")}">${icon(ICONS.back, 24, 3)}</a>
      <button class="listen">${icon(ICONS.sound, 20, 2.6)}${tr("common.listen", "Listen")}</button>
    </div>
    <div class="row" style="gap:14px">
      <span style="flex:none;width:64px;height:76px;border-radius:12px;background:#fff;border-bottom:5px solid var(--primary-dark);color:var(--primary);display:flex;align-items:center;justify-content:center">${icon(ICONS.doc, 38, 2)}</span>
      <div class="grow"><h1 style="font-size:25px">${esc(name)}</h1>
      <div style="color:var(--primary-tint);margin-top:4px">${esc(purpose)}</div></div>
    </div>
  </div>`;
}

// Draws the paper page from rules.json, or from sample steps until that exists.
export async function render(container, params) {
  const rules = await getRules();
  const paper = rules?.papers?.find((p) => p.id === params.paperId);
  const steps = getSteps(rules, params.paperId) || sampleSteps;
  const name = paper ? pick(paper.name) : "No Graduate certificate";
  const purpose = paper ? pick(paper.purpose) : "Tuition fee concession";
  const done = steps.filter((s) => s.state === "done").length;
  const source = paper?.source
    ? `${tr("paper.checked", "Checked on")} ${esc(paper.source.url)} · ${esc(paper.source.checked)}`
    : tr("paper.notChecked", "Sample. Not checked yet. Ask at your e-Sevai centre.");

  container.innerHTML = `<div class="screen">${header(name, purpose)}
    <div class="body">
      <div class="row" style="justify-content:space-between">
        <h2>${tr("paper.path", "Your path")} <span style="font-size:16px;color:var(--primary)">· ${done}/${steps.length}</span></h2>
        <a class="row" href="#/map/${esc(params.paperId)}" style="min-height:44px;padding:0 12px;border-radius:12px;background:var(--primary-tint);color:var(--primary-dark);font-weight:900;gap:6px">${tr("paper.seeMap", "See map")}</a>
      </div>
      ${steps.map(stepRow).join("")}
      <div style="display:flex;gap:8px">
        ${fact(tr("paper.where", "Where"), paper?.where)}${fact(tr("paper.fee", "Fee"), paper?.fee)}${fact(tr("paper.time", "Time"), paper?.time)}
      </div>
      <div class="row" style="gap:8px;color:var(--primary);font-weight:800">${icon(ICONS.info, 20)}<span class="grow" style="overflow-wrap:anywhere">${source}</span></div>
      <div class="spacer"></div>
      <a class="btn-main" href="#/copy/${esc(params.paperId)}">${tr("paper.copy", "Copy my details")}</a>
    </div>
  </div>`;
  container.querySelector(".listen").addEventListener("click", () => speak(`${name}. ${purpose}`));
}
