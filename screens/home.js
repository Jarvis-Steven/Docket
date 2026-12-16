// Home: what Docket is, the application you are working on, what you can do, and topics.
import { tr, store, getRules, getJourney, searchPapers, linkRow, header, esc, icon, ICONS, TOPICS } from "../app.js";

// The card for the application in progress. It holds the one saffron button.
function applicationCard(journey) {
  const total = journey.steps.length;
  const percent = total ? Math.round((journey.done / total) * 100) : 0;
  const next = journey.next
    ? `${tr("home.nextIs", "Next")}: <span class="strong">${esc(journey.next.name)}</span>`
    : tr("home.allDone", "You have every paper on the list");
  return `<div class="section">
    <h2>${tr("home.yourApplication", "Your application")}</h2>
    <div class="card">
      <div>
        <div class="strong">${esc(journey.name)}</div>
        <div class="muted">${esc(journey.purpose)}</div>
      </div>
      <div class="row">
        <div class="progress"><div style="width:${percent}%"></div></div>
        <span class="muted">${journey.done} ${tr("home.of", "of")} ${total} ${tr("home.done", "done")}</span>
      </div>
      <div>${next}</div>
      ${journey.sample ? `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>` : ""}
      <a class="btn-main" href="#/paper/${journey.id}">${tr("home.continue", "Continue")}</a>
    </div>
  </div>`;
}

// The three things a person can do in Docket, each with a line that explains it.
function actions(journey) {
  return `<div class="section">
    <h2>${tr("home.canDo", "What you can do")}</h2>
    <div class="list">
      ${linkRow(`#/paper/${journey.id}`, ICONS.path, tr("home.seeSteps", "See the steps"), tr("home.seeStepsWhat", "Which paper to get first, and where"))}
      ${linkRow("#/papers", ICONS.list, tr("home.tick", "Tick off your papers"), tr("home.tickWhat", "Mark what you already have"))}
      ${linkRow(`#/copy/${journey.id}`, ICONS.copy, tr("home.fill", "Fill the form"), tr("home.fillWhat", "Copy your details in, one box at a time"))}
    </div>
  </div>`;
}

// Every topic opens a page that says what it is and whether Docket has it yet.
function topics() {
  const rows = TOPICS.map((topic) => linkRow(`#/topic/${topic.id}`, topic.icon,
    tr(`topic.${topic.id}`, topic.name),
    topic.ready ? tr(`topic.${topic.id}.what`, topic.what) : tr("topic.notYet", "Not in Docket yet")));
  return `<div class="section">
    <h2>${tr("home.topics", "Topics")}</h2>
    <div class="list">${rows.join("")}</div>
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
      ${applicationCard(journey)}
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
