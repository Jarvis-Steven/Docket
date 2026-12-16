// Step map: which step needs which, drawn top to bottom, ending at the goal.
import { tr, getJourney, statusChip, header, esc, icon, ICONS } from "../app.js";

// One node of the map. It says what has to be finished before it.
function node(step, index, steps) {
  const needs = index === 0
    ? tr("map.startHere", "You can start here")
    : `${tr("map.needs", "Needs first")}: ${esc(steps[index - 1].name)}`;
  return `<li class="step ${step.state}">
    <span class="dot">${step.state === "done" ? icon(ICONS.check, 18, 2.5) : index + 1}</span>
    <span class="card grow" style="gap:6px;padding:12px">
      <b class="strong">${esc(step.name)}</b>
      <span class="muted">${needs}</span>
      ${statusChip(step.state)}
    </span>
  </li>`;
}

// Draws the map from the same steps the paper page uses.
export async function render(container, params) {
  const journey = await getJourney(params.paperId);
  container.innerHTML = `<div class="screen">
    ${header({ back: `#/paper/${esc(params.paperId)}`, title: tr("map.title", "How the steps connect"), sub: tr("map.sub", "Each step needs the one above it") })}
    <div class="body">
      ${journey.sample ? `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>` : ""}
      <ol class="steps">${journey.steps.map(node).join("")}</ol>
      <div class="card" style="gap:4px">
        <span class="muted">${tr("map.goal", "Your goal")}</span>
        <b class="strong">${esc(journey.purpose)}</b>
      </div>
      <div class="info">${icon(ICONS.info)}<span>${tr("map.note", "This helps you get ready. Only the government office can approve your application.")}</span></div>
    </div>
  </div>`;
}
