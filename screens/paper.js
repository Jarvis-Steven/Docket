// One paper: what it is for, the steps in order, where / fee / time, source.
// Member B: connect not-eligible reasons here.
import { tr, pick, getJourney, getEligibility, statusChip, linkRow, header, speak, esc, icon, ICONS } from "../app.js";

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

// The big answer at the top: can I apply for this? Always a word, never only a colour.
function answerTile(result) {
  if (!result || (result.status === "ready" && !result.hasRules)) return "";
  const look = {
    ready: ["ok", ICONS.check, tr("paper.canApply", "You can apply for this")],
    needs: ["wait", ICONS.path, tr("paper.needsFirst", "Get the earlier paper first")],
    not_eligible: ["no", ICONS.close, tr("paper.mayNot", "This may not be for you")],
    unknown: ["ask", ICONS.info, tr("paper.tellUs", "Answer the questions to see if this is for you")],
  }[result.status];
  const reasons = result.reasons.map((r) => `<span>${esc(r.text)}${r.verified ? "" : " · " + tr("paper.ruleNotChecked", "Not checked yet")}</span>`).join("");
  const ask = reasons ? `<a class="btn-plain" href="#/signup/ask/0">${tr("paper.answer", "Answer the questions")}</a>` : "";
  return `<div class="stack">
    <div class="answer-tile ${look[0]}">${icon(look[1], 32, 2)}<div><b>${look[2]}</b>${reasons}</div></div>
    ${ask}
  </div>`;
}

// Warns when the order of the papers has not been confirmed officially.
function orderNote(paper) {
  if (paper?.needsVerified !== false) return "";
  return `<div class="info">${icon(ICONS.info)}<span>${tr("paper.orderNotChecked", "We have not confirmed this order on an official page yet. Ask at your e-Sevai centre.")}</span></div>`;
}

// The documents to take along, copied from the official e-Sevai list.
function carrySection(paper) {
  if (!paper?.carry) return "";
  const rows = paper.carry.map((doc) => `<div class="item doc"><i></i><span class="item-text"><b>${esc(pick(doc))}</b></span></div>`);
  return `<div class="section">
    <h2>${tr("paper.carry", "What to carry")}</h2>
    <div class="list">${rows.join("")}</div>
    <div class="info">${icon(ICONS.info)}<span>${tr("paper.carryNote", "This is the list on the official e-Sevai website. Some items are only for some people. Ask at your e-Sevai centre before you go.")}
      <a class="src" href="${esc(paper.carrySource)}" target="_blank" rel="noopener">tnesevai.tn.gov.in</a></span></div>
  </div>`;
}

// Where this information comes from, or an honest "not checked yet".
function sourceNote(paper) {
  if (paper?.source) return `<p class="muted" style="overflow-wrap:anywhere">${tr("paper.checked", "Checked on")} ${esc(paper.source.checked)}: <a href="${esc(paper.source.url)}" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:underline">${esc(paper.source.url)}</a></p>`;
  return `<div class="info">${icon(ICONS.info)}<span>${tr("paper.notChecked", "These are sample steps and are not checked yet. Ask at your e-Sevai centre.")}</span></div>`;
}

// Two things people really do next: send the steps to family, and find the centre.
function helpRows(journey) {
  const steps = journey.steps.map((s, i) => `${i + 1}. ${s.name} (${s.where})`).join("\n");
  const message = encodeURIComponent(`${journey.name}\n${steps}`);
  return `<div class="list">
    ${linkRow(`https://wa.me/?text=${message}" target="_blank" rel="noopener`, ICONS.copy, tr("paper.share", "Send these steps on WhatsApp"), tr("paper.shareWhat", "To your family or a friend"))}
    ${linkRow('https://www.google.com/maps/search/e-Sevai+centre+near+me" target="_blank" rel="noopener', ICONS.search, tr("paper.nearby", "Find an e-Sevai centre near me"), tr("paper.nearbyWhat", "Opens Google Maps"))}
  </div>`;
}

// Draws the paper page.
export async function render(container, params) {
  const journey = await getJourney(params.paperId);
  const result = await getEligibility(params.paperId);
  const listen = `<button class="head-btn" id="listen">${icon(ICONS.sound, 20)}${tr("common.listen", "Listen")}</button>`;
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/home", right: listen, title: esc(journey.name), sub: esc(journey.purpose) })}
    <div class="body">
      ${answerTile(result)}
      <div class="section">
        <h2>${tr("paper.path", "Do these in order")}</h2>
        <div class="card"><ol class="steps">${journey.steps.map(stepRow).join("")}</ol></div>
        ${orderNote(journey.paper)}
      </div>
      ${carrySection(journey.paper)}
      <div class="section">
        <h2>${tr("paper.goodToKnow", "Good to know")}</h2>
        <div class="list">
          ${fact(tr("paper.where", "Where to apply"), journey.paper?.where)}
          ${fact(tr("paper.fee", "Fee"), journey.paper?.fee)}
          ${fact(tr("paper.time", "How long it takes"), journey.paper?.time)}
        </div>
      </div>
      ${helpRows(journey)}
      ${sourceNote(journey.paper)}
      <div class="stack">
        <a class="btn-main" href="#/copy">${tr("paper.copy", "Fill the form")}</a>
        <a class="btn-plain" href="#/papers">${tr("paper.tick", "Tick off your papers")}</a>
        <a class="btn-text" href="#/map/${esc(journey.id)}">${tr("paper.seeMap", "See how the steps connect")}</a>
      </div>
    </div>
  </div>`;
  const spoken = [journey.name, journey.purpose, ...journey.steps.map((s) => s.name),
    ...(journey.paper?.carry ? [tr("paper.carry", "What to carry"), ...journey.paper.carry.map(pick)] : [])].join(". ");
  container.querySelector("#listen").addEventListener("click", () => speak(spoken));
}
