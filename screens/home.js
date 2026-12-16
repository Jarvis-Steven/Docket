// Home: same layout as the Copy page. One green block on top, then icon blocks.
import { tr, pick, store, getRules, getJourney, searchPapers, linkRow, header, esc, icon, ICONS, TOPICS, isInstalled, installApp } from "../app.js";

// The wide green block: the next paper to get, and how far along you are.
function nextBlock(journey) {
  const title = journey.next
    ? `${tr("home.nextIs", "Next")}: ${esc(journey.next.name)}`
    : tr("home.allDone", "You have every paper");
  const progress = `${journey.done} ${tr("home.of", "of")} ${journey.steps.length} ${tr("home.done", "done")}`;
  const sample = journey.sample ? ` · ${tr("common.sample", "Sample")}` : "";
  return `<a class="block wide green" href="#/paper/${journey.id}">
    <span class="item-icon">${icon(ICONS.doc)}</span>
    <span class="block-text grow"><b>${title}</b><span>${progress}${sample}</span>
      <span class="tile-progress"><i style="width:${Math.round((journey.done / (journey.steps.length || 1)) * 100)}%"></i></span></span>
    ${icon(ICONS.chevron, 20)}
  </a>`;
}

// A small line that says whether the phone has internet right now.
function netLine() {
  return navigator.onLine
    ? `<div class="netline on"><i></i>${tr("home.online", "Online")}</div>`
    : `<div class="netline"><i></i>${tr("home.offline", "No internet. Docket still works.")}</div>`;
}

// One tile: icon on top, then a name and a short line.
function block(href, paths, title, what, extra = "", big = "") {
  return `<a class="block ${extra}" href="${href}">
    ${big ? `<span class="tile-count">${big}</span>` : `<span class="item-icon">${icon(paths)}</span>`}
    <span class="block-text"><b>${title}</b><span>${what}</span></span>
  </a>`;
}

// The four things a person can do in Docket.
function actions(journey) {
  return `<div class="section">
    <h2>${tr("home.canDo", "What you can do")}</h2>
    <div class="blocks">
      ${block("#/papers", ICONS.list, tr("home.tick", "My papers"), tr("home.tickWhat", "Tick what you have"), "", `${journey.done}/${journey.steps.length}`)}
      ${block(`#/paper/${journey.id}`, ICONS.path, tr("home.seeSteps", "Steps"), tr("home.seeStepsWhat", "What to get first"))}
      ${block("#/copy", ICONS.copy, tr("home.copy", "Copy details"), tr("home.copyWhat", "Aadhaar, PAN, name"))}
      ${block(`#/map/${journey.id}`, ICONS.info, tr("home.map", "How it works"), tr("home.mapWhat", "How the steps connect"))}
    </div>
  </div>`;
}

// Every topic as a block that says whether Docket has it yet.
function topics() {
  const blocks = TOPICS.map((topic) => block(`#/topic/${topic.id}`, topic.icon,
    tr(`topic.${topic.id}`, topic.name),
    topic.ready ? tr("topic.ready", "Ready") : tr("topic.soon", "Coming soon"), topic.ready ? "" : "soon"));
  return `<div class="section">
    <h2>${tr("home.topics", "Topics")}</h2>
    <div class="blocks small">${blocks.join("")}</div>
  </div>`;
}

// The tile that puts Docket on the phone's home screen. Hidden once it is there.
function installTile() {
  if (isInstalled()) return "";
  return `<button class="block wide install" id="install">
    <img src="icon.svg" alt="" width="52" height="52">
    <span class="block-text grow"><b>${tr("install.title", "Put Docket on your home screen")}</b><span>${tr("install.what", "Opens like an app, even with no internet")}</span></span>
  </button>`;
}

// Fills the results box while the person types in the search field.
function showResults(box, text, rules, journey) {
  const query = text.trim();
  if (!query) { box.innerHTML = ""; return; }
  const rows = searchPapers(rules, query).map((id) => {
    const paper = rules?.papers?.find((p) => p.id === id);
    const name = paper ? pick(paper.name) : journey.name;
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
      sub: tr("home.what", "Which paper to get first, and how to fill the form"),
      extra: search,
    })}
    <div class="body">
      <div id="results"></div>
      ${nextBlock(journey)}
      ${actions(journey)}
      ${topics()}
      ${installTile()}
      ${netLine()}
    </div>
  </div>`;

  container.querySelector("#install")?.addEventListener("click", installApp);
  const box = container.querySelector("#results");
  box.hidden = true;
  container.querySelector("#search").addEventListener("input", (event) => {
    showResults(box, event.target.value, rules, journey);
    box.hidden = !event.target.value.trim();
  });
}
