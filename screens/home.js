// Home: the next paper to get, blocks for what you can do, and the topics.
import { tr, store, getRules, getJourney, searchPapers, linkRow, header, esc, icon, ICONS, TOPICS } from "../app.js";

// The big green block: the next paper to get. It holds the one saffron button.
function nextBlock(journey) {
  const total = journey.steps.length;
  const percent = total ? Math.round((journey.done / total) * 100) : 0;
  const title = journey.next ? esc(journey.next.name) : tr("home.allDone", "You have every paper");
  return `<div class="card green">
    <div>
      <span>${journey.next ? tr("home.nextPaper", "Your next paper") : esc(journey.name)}</span>
      <div class="display">${title}</div>
    </div>
    <div>${tr("home.for", "For")}: ${esc(journey.purpose)}</div>
    <div class="row">
      <div class="progress" style="background:#fff"><div style="width:${percent}%"></div></div>
      <span>${journey.done} ${tr("home.of", "of")} ${total} ${tr("home.done", "done")}</span>
    </div>
    ${journey.sample ? `<span class="chip-unknown" style="background:#fff">${tr("common.sample", "Sample")}</span>` : ""}
    <a class="btn-main" href="#/paper/${journey.id}">${tr("home.continue", "Continue")}</a>
  </div>`;
}

// One block with a big number on top and what it opens underneath.
function numberBlock(href, number, title, what) {
  return `<a class="block" href="${href}">
    <span class="display">${number}</span>
    <span class="block-text"><b>${title}</b><span>${what}</span></span>
  </a>`;
}

// The three things a person can do in Docket, as blocks.
function actions(journey) {
  return `<div class="section">
    <h2>${tr("home.canDo", "What you can do")}</h2>
    <div class="blocks">
      ${numberBlock("#/papers", `${journey.done}/${journey.steps.length}`, tr("home.tick", "My papers"), tr("home.tickWhat", "Tick what you have"))}
      ${numberBlock(`#/paper/${journey.id}`, journey.steps.length, tr("home.seeSteps", "Steps"), tr("home.seeStepsWhat", "What to get first"))}
      <a class="block wide green" href="#/copy">
        <span class="item-icon">${icon(ICONS.copy)}</span>
        <span class="block-text grow"><b>${tr("home.copy", "Copy my details")}</b><span>${tr("home.copyWhat", "Aadhaar, PAN, name and more")}</span></span>
        ${icon(ICONS.chevron, 20)}
      </a>
    </div>
  </div>`;
}

// Every topic as a block that says whether Docket has it yet.
function topics() {
  const blocks = TOPICS.map((topic) => `<a class="block" href="#/topic/${topic.id}">
    <span class="item-icon">${icon(topic.icon)}</span>
    <span class="block-text"><b>${tr(`topic.${topic.id}`, topic.name)}</b><span>${topic.ready ? tr("topic.ready", "Ready") : tr("topic.soon", "Coming soon")}</span></span>
  </a>`);
  return `<div class="section">
    <h2>${tr("home.topics", "Topics")}</h2>
    <div class="blocks">${blocks.join("")}</div>
  </div>`;
}

// Fills the results box while the person types in the search field.
function showResults(box, text, rules, journey) {
  const query = text.trim();
  if (!query) { box.innerHTML = ""; return; }
  const rows = searchPapers(rules, query).map((id) => {
    const paper = rules?.papers?.find((p) => p.id === id);
    const name = paper ? paper.name.en : journey.name;
    return linkRow(`#/paper/${esc(id)}`, ICONS.doc, esc(name), tr("home.openSteps", "Open the steps"));
  });
  box.innerHTML = rows.length
    ? `<div class="list">${rows.join("")}</div>`
    : `<div class="info">${icon(ICONS.info)}<span>${tr("home.notFound", "Docket does not have that paper yet. Ask at your e-Sevai centre.")}</span></div>`;
}

// Draws the home screen and connects the search box.
export async function render(container) {
  const [rules, journey] = await Promise.all([getRules(), getJourney()]);
  const first = (store.getProfile()?.name || "").split(" ")[0];
  const search = `<label class="search">${icon(ICONS.search)}
    <input id="search" type="search" placeholder="${tr("home.search", "Search a paper")}" aria-label="${tr("home.search", "Search a paper")}">
  </label>`;
  container.innerHTML = `<div class="screen">
    ${header({
      title: `${tr("home.hello", "Hello")}${first ? `, ${esc(first)}` : ""}`,
      sub: tr("home.what", "Docket tells you which papers to get first, and helps you fill the form"),
      extra: search,
    })}
    <div class="body">
      <div id="results"></div>
      ${nextBlock(journey)}
      ${actions(journey)}
      ${topics()}
    </div>
  </div>`;

  const box = container.querySelector("#results");
  box.hidden = true;
  container.querySelector("#search").addEventListener("input", (event) => {
    showResults(box, event.target.value, rules, journey);
    box.hidden = !event.target.value.trim();
  });
}
