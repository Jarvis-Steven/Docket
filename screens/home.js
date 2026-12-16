// Home: greeting, search, next-step card, topic tiles.
import { tr, pick, getLang, store, getRules, getSteps, speak, esc, icon, ICONS, mascot } from "../app.js";
import * as engine from "../engine.js";

const topics = [
  { id: "education", name: "Education", icon: ICONS.cap },
  { id: "income", name: "Income", icon: '<path d="M7 5h10M7 9h10M7 5c5 0 7 2 7 4s-2 4-7 4l6 6"/>' },
  { id: "community", name: "Community", icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.5 3-5 6-5s6 1.5 6 5"/><path d="M15 14c3 0 6 1 6 4"/>' },
  { id: "residence", name: "Residence", icon: ICONS.home },
  { id: "farming", name: "Farming", icon: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>' },
  { id: "jobs", name: "Jobs", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 13h18"/>' },
  { id: "family", name: "Family", icon: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>' },
  { id: "health", name: "Health", icon: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>' },
  { id: "more", name: "More", icon: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>' },
];

// One topic tile. Only Education is real for now.
function tile(topic) {
  const featured = topic.id === "education";
  return `<button class="tile${featured ? " featured" : ""}" data-topic="${topic.id}">
    <span class="square">${icon(topic.icon, featured ? 32 : 26, topic.id === "more" ? 4 : 2.2)}</span>
    ${tr(`topic.${topic.id}`, topic.name)}
    ${featured ? `<span class="tile-go">${icon(ICONS.arrow, 26, 3)}</span>` : ""}
  </button>`;
}

// What the "Your next step" card should say. Uses Sample text until the engine is ready.
async function nextStep() {
  const rules = await getRules();
  const steps = getSteps(rules, "no_graduate_cert");
  if (!steps) return { done: 1, total: 3, name: "Nativity certificate", sample: true };
  const next = steps.find((s) => s.state === "next");
  return {
    done: steps.filter((s) => s.state === "done").length,
    total: steps.length,
    name: next ? (typeof next.name === "string" ? next.name : pick(next.name)) : tr("home.allDone", "All steps done"),
  };
}

// The white card that shows progress and links to the paper.
function nextCard(step) {
  return `<a class="card" href="#/paper/no_graduate_cert" style="border-radius:22px;border-bottom-width:6px">
    <span style="flex:none;width:64px;height:64px;border-radius:50%;background:var(--primary-tint);color:var(--primary);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;font-weight:900">
      <span style="font-size:22px">${step.done}/${step.total}</span>
      <span style="font-size:12px;margin-top:3px;text-transform:uppercase">${tr("status.done", "Done")}</span>
    </span>
    <span class="grow" style="display:flex;flex-direction:column;gap:3px">
      <span style="color:var(--primary);font-weight:900;text-transform:uppercase;letter-spacing:0.6px">${tr("home.nextStep", "Your next step")}</span>
      <span style="font-size:20px;font-weight:900;line-height:1.2">${esc(step.name)}</span>
      ${step.sample ? `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>` : ""}
    </span>
    <span class="listen" style="pointer-events:none;padding:0">${icon(ICONS.arrow, 24, 3)}</span>
  </a>`;
}

// The teal header: greeting, mascot question and search box.
function header(profile) {
  const name = profile?.name || "";
  const first = esc(name.split(" ")[0]);
  const langName = { ta: "தமிழ்", hi: "हिन्दी", en: "English" }[getLang()];
  return `<div class="top-block round" style="gap:14px"><span class="blob"></span>
    <div class="row">
      <a href="#/me" class="icon-btn" aria-label="${tr("nav.me", "Me")}" style="background:var(--accent);color:var(--accent-ink);font-size:20px;font-weight:900">${esc(([...name][0] || "?").toUpperCase())}</a>
      <div class="grow">
        <div style="color:var(--primary-tint)">${tr("home.hello", "Hello,")}</div>
        <div style="font-size:22px;font-weight:900;line-height:1.15">${first}</div>
      </div>
      <a href="#/me" class="row" style="gap:6px;min-height:44px;padding:0 12px;border-radius:22px;background:var(--primary-2);font-weight:800">${icon(ICONS.globe, 18)}${langName}</a>
    </div>
    <div class="ask" style="gap:10px">${mascot(58)}
      <div class="bubble" style="margin-bottom:14px;border-radius:18px;padding:10px 10px 10px 14px">
        <h1 style="font-size:19px">${tr("home.question", "Which paper do you need?")}</h1>
        <button class="listen" aria-label="${tr("common.listen", "Listen")}">${icon(ICONS.sound, 21, 2.6)}</button>
      </div>
    </div>
    <label class="row" style="min-height:var(--tap);border-radius:16px;background:#fff;color:var(--muted);gap:10px;padding:0 14px">
      ${icon(ICONS.search, 24, 2.6)}
      <input id="search" type="search" placeholder="${tr("home.search", "Search a paper")}" aria-label="${tr("home.search", "Search a paper")}" style="flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:18px;font-weight:800;color:var(--ink)">
    </label>
  </div>`;
}

// Opens the first paper that matches what was typed.
async function runSearch(text, message) {
  if (!text.trim()) return;
  const rules = await getRules();
  let found = [];
  if (rules && engine.search) found = engine.search(rules, text);
  else if ("no graduate certificate first graduate".includes(text.trim().toLowerCase())) found = ["no_graduate_cert"];
  if (found.length) location.hash = `#/paper/${found[0]}`;
  else message.textContent = tr("home.notFound", "We don't have that paper yet. Ask at your e-Sevai centre.");
}

// Draws the home screen and attaches search, listen and tile taps.
export async function render(container) {
  const step = await nextStep();
  container.innerHTML = `<div class="screen">${header(store.getProfile())}
    <div class="body">
      <div id="message" class="error" role="status"></div>
      ${nextCard(step)}
      <h2>${tr("home.topics", "Topics")}</h2>
      <div class="tiles">${topics.map(tile).join("")}</div>
    </div>
  </div>`;

  const message = container.querySelector("#message");
  container.querySelector(".listen").addEventListener("click", () => speak(tr("home.question", "Which paper do you need?")));
  container.querySelector("#search").addEventListener("keydown", (event) => {
    if (event.key === "Enter") runSearch(event.target.value, message);
  });
  container.querySelectorAll(".tile").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.topic === "education") location.hash = "#/topic/education";
      else message.textContent = tr("home.comingSoon", "Coming soon. Ask at your e-Sevai centre.");
    });
  });
}
