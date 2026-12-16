// My papers: progress and a checklist. Layout from the design canvas.
// Member D: ticks go through store.setTick() once store.js exists (that fills the sync queue).
import { tr, pick, store, getRules, getSteps, esc, icon, ICONS } from "../app.js";
import * as storeFile from "../store.js";

const sampleSteps = [
  { id: "nativity_cert", name: "Nativity certificate" },
  { id: "no_graduate_cert", name: "No Graduate certificate" },
  { id: "submit_tnea", name: "Submit at counselling" },
];

// Saves one tick.
function setTick(stepId, done) {
  if (storeFile.setTick) return storeFile.setTick(stepId, done);
  localStorage.setItem("docket.ticks", JSON.stringify({ ...store.getTicks(), [stepId]: done }));
}

// One checklist row with a big tick box and a status word.
function item(step, done) {
  const name = typeof step.name === "string" ? step.name : pick(step.name);
  return `<button class="card tick" data-id="${esc(step.id)}" aria-pressed="${done}" style="min-height:78px;cursor:pointer">
    <span style="flex:none;width:42px;height:42px;border-radius:13px;border:3px solid ${done ? "#0B6E63" : "#C3CFCC"};background:${done ? "#0B6E63" : "#fff"};color:#fff;display:flex;align-items:center;justify-content:center">${done ? icon(ICONS.check, 26, 3.6) : ""}</span>
    <span class="grow" style="display:flex;flex-direction:column;gap:4px">
      <span style="font-size:18px;font-weight:900;line-height:1.2">${esc(name)}</span>
      <span class="${done ? "chip-done" : "chip-warn"}">${done ? tr("status.done", "Done") : tr("status.missing", "Missing")}</span>
    </span>
  </button>`;
}

// The teal header with "x% ready to apply" and the progress bar.
function header(done, total) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return `<div class="top-block round" style="gap:14px"><span class="blob"></span>
    <h1 style="font-size:30px">${tr("papers.title", "My papers")}</h1>
    <div class="card" style="flex-direction:column;align-items:stretch;gap:10px;border:none;border-bottom:5px solid var(--primary-dark)">
      <span style="font-size:22px;font-weight:900">${percent}% ${tr("papers.ready", "ready to apply")}</span>
      <span class="muted">${done}/${total} ${tr("papers.stepsDone", "steps done")}</span>
      <div class="progress" style="flex:none;height:18px;background:var(--line)"><div style="width:${percent}%"></div></div>
    </div>
  </div>`;
}

// Yellow notes for "no internet" and "changes waiting to sync".
function notices() {
  const waiting = storeFile.getQueue ? storeFile.getQueue().length : 0;
  let html = "";
  if (!navigator.onLine) html += `<div class="info yellow">${icon(ICONS.info)}${tr("papers.offline", "No internet. Everything still works.")}</div>`;
  if (waiting) html += `<div class="info yellow">${icon(ICONS.info)}${waiting} ${tr("papers.waiting", "changes waiting. They sync when you are online.")}</div>`;
  return html;
}

// Draws the checklist and redraws it after every tap.
export async function render(container) {
  const rules = await getRules();
  const steps = getSteps(rules, "no_graduate_cert") || sampleSteps;
  const ticks = store.getTicks();
  const done = steps.filter((s) => ticks[s.id]).length;

  container.innerHTML = `<div class="screen">${header(done, steps.length)}
    <div class="body">
      ${notices()}
      ${rules ? "" : `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>`}
      ${steps.map((step) => item(step, Boolean(ticks[step.id]))).join("")}
      <div class="spacer"></div>
      <div class="info white" style="align-items:flex-start">${icon(ICONS.info, 20)}<span class="grow">${tr("papers.note", "Ready to apply means your papers are in order. Only the government office can approve it.")}</span></div>
    </div>
  </div>`;

  container.querySelectorAll(".tick").forEach((button) => {
    button.addEventListener("click", () => {
      setTick(button.dataset.id, !ticks[button.dataset.id]);
      render(container);
    });
  });
}
