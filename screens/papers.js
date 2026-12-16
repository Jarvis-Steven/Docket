// My papers: a checklist of the same steps the paper page shows.
// Member D: ticks go through store.setTick(), so the sync queue fills once store.js exists.
import { tr, pick, store, getRules, getJourney, statusChip, header, esc, icon, ICONS } from "../app.js";

// One row with a tick box. The whole row is tappable.
function row(step) {
  const done = step.state === "done";
  return `<button class="item" data-id="${esc(step.id)}" aria-pressed="${done}">
    <span class="check${done ? " on" : ""}">${done ? icon(ICONS.check, 20, 2.8) : ""}</span>
    <span class="item-text" style="gap:4px;align-items:flex-start"><b>${esc(step.name)}</b>${step.state === "open" ? "" : statusChip(step.state)}</span>
  </button>`;
}

// Yellow notes for "no internet" and "changes waiting to sync".
function notices() {
  const waiting = store.waitingToSync();
  const lines = [];
  if (!navigator.onLine) lines.push(tr("papers.offline", "No internet. Your ticks are still saved."));
  if (waiting) lines.push(`${waiting} ${tr("papers.waiting", "changes waiting to be sent")}`);
  else if (Object.keys(store.getTicks()).length) lines.push(tr("papers.allSent", "Everything is saved and sent"));
  return lines.map((text) => `<div class="info">${icon(ICONS.info)}<span>${text}</span></div>`).join("");
}

// The certificates that are not part of the steps above, so people can tick those too.
function others(rules, journey) {
  const listed = new Set(journey.steps.map((step) => step.id));
  const ticks = store.getTicks();
  const rows = (rules?.papers || []).filter((p) => !p.sample && p.listed !== false && !listed.has(p.id))
    .map((p) => row({ id: p.id, name: pick(p.name), state: ticks[p.id] ? "done" : "open" }));
  if (!rows.length) return "";
  return `<div class="section">
    <h2>${tr("papers.other", "Other papers")}</h2>
    <div class="list">${rows.join("")}</div>
  </div>`;
}

// Draws the checklist and redraws it after every tap.
export async function render(container) {
  const [rules, journey] = await Promise.all([getRules(), getJourney()]);
  const total = journey.steps.length;
  const percent = total ? Math.round((journey.done / total) * 100) : 0;
  container.innerHTML = `<div class="screen">
    ${header({
      title: tr("papers.title", "My papers"),
      sub: tr("papers.sub", "Tap a paper when you have it. This works without internet."),
      extra: `<div class="row"><div class="progress"><div style="width:${percent}%"></div></div>
        <span>${journey.done} ${tr("home.of", "of")} ${total} ${tr("home.done", "done")}</span></div>`,
    })}
    <div class="body">
      ${notices()}
      <div class="section">
        <h2>${tr("papers.for", "For your")} ${esc(journey.name)}</h2>
        <div class="list">${journey.steps.map(row).join("")}</div>
        ${journey.sample ? `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>` : ""}
      </div>
      ${others(rules, journey)}
      <div class="spacer"></div>
      <p class="muted center">${tr("papers.note", "Ticking everything means you are ready to apply. Only the government office can approve it.")}</p>
    </div>
  </div>`;

  container.querySelectorAll("[data-id]").forEach((button) => {
    button.addEventListener("click", () => {
      store.setTick(button.dataset.id, button.getAttribute("aria-pressed") !== "true");
      render(container);
    });
  });
}
