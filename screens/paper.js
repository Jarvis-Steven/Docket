// One paper: what it is for, the steps in order, where / fee / time, source.
// Member B: connect not-eligible reasons here.
import { tr, pick, getJourney, statusChip, header, speak, esc, icon, ICONS } from "../app.js";

// One numbered step with its place and status word.
function stepRow(step, index) {
  return `<li class="step ${step.state}">
    <span class="dot">${step.state === "done" ? icon(ICONS.check, 18, 2.5) : index + 1}</span>
    <span class="step-text">
      <b>${esc(step.name)}</b>
      <span class="muted">${esc(step.where)}</span>
      ${statusChip(step.state)}
    </span>
  </li>`;
}

// One row in the "Good to know" list.
function fact(label, value) {
  return `<div class="item">
    <span class="item-text"><span>${label}</span><b>${esc(pick(value) || tr("common.askEsevai", "Ask at your e-Sevai centre"))}</b></span>
  </div>`;
}

// Where this information comes from, or an honest "not checked yet".
function sourceNote(paper) {
  if (paper?.source) return `<p class="muted" style="overflow-wrap:anywhere">${tr("paper.checked", "Checked on")} ${esc(paper.source.checked)}: ${esc(paper.source.url)}</p>`;
  return `<div class="info">${icon(ICONS.info)}<span>${tr("paper.notChecked", "These are sample steps and are not checked yet. Ask at your e-Sevai centre.")}</span></div>`;
}

// Draws the paper page.
export async function render(container, params) {
  const journey = await getJourney(params.paperId);
  const listen = `<button class="head-btn" id="listen">${icon(ICONS.sound, 20)}${tr("common.listen", "Listen")}</button>`;
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/home", right: listen, title: esc(journey.name), sub: esc(journey.purpose) })}
    <div class="body">
      <div class="section">
        <h2>${tr("paper.path", "Do these in order")}</h2>
        <div class="card"><ol class="steps">${journey.steps.map(stepRow).join("")}</ol></div>
      </div>
      <div class="section">
        <h2>${tr("paper.goodToKnow", "Good to know")}</h2>
        <div class="list">
          ${fact(tr("paper.where", "Where to apply"), journey.paper?.where)}
          ${fact(tr("paper.fee", "Fee"), journey.paper?.fee)}
          ${fact(tr("paper.time", "How long it takes"), journey.paper?.time)}
        </div>
      </div>
      ${sourceNote(journey.paper)}
      <div class="stack">
        <a class="btn-main" href="#/copy/${esc(journey.id)}">${tr("paper.copy", "Fill the form")}</a>
        <a class="btn-plain" href="#/papers">${tr("paper.tick", "Tick off your papers")}</a>
        <a class="btn-text" href="#/map/${esc(journey.id)}">${tr("paper.seeMap", "See how the steps connect")}</a>
      </div>
    </div>
  </div>`;
  const spoken = [journey.name, journey.purpose, ...journey.steps.map((s) => s.name)].join(". ");
  container.querySelector("#listen").addEventListener("click", () => speak(spoken));
}
