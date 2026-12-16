// Copy: one block per card (Aadhaar, PAN...). Open a block, tap Copy, paste into any form.
import { tr, store, linkRow, header, esc, icon, ICONS } from "../app.js";

// The cards a person can save a number for.
const cards = [
  { id: "aadhaar", name: "Aadhaar card", label: "Aadhaar number", icon: ICONS.person },
  { id: "pan", name: "PAN card", label: "PAN number", icon: ICONS.doc },
  { id: "ration", name: "Ration card", label: "Ration card number", icon: ICONS.list },
  { id: "voter", name: "Voter ID", label: "Voter ID number", icon: ICONS.check },
  { id: "licence", name: "Driving licence", label: "Licence number", icon: ICONS.path },
  { id: "passport", name: "Passport", label: "Passport number", icon: ICONS.globe },
];

// Puts text on the clipboard. Falls back to the old way on phones that block the new one.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

// Hides everything except the last four characters.
function mask(value) {
  return value.length > 4 ? "•••• " + value.slice(-4) : "••••";
}

// One block on the Copy home page. It says if the number is saved yet.
function cardBlock(card, saved) {
  return `<a class="block" href="#/copy/${card.id}">
    <span class="item-icon">${icon(card.icon)}</span>
    <span class="block-text"><b>${tr(`copy.${card.id}`, card.name)}</b><span>${saved ? esc(mask(saved)) : tr("copy.tapToAdd", "Tap to add")}</span></span>
  </a>`;
}

// The list of blocks.
function showBlocks(container) {
  const saved = store.getCards();
  container.innerHTML = `<div class="screen">
    ${header({ title: tr("copy.title", "Copy my details"), sub: tr("copy.sub", "Open a block, tap Copy, then paste it into any form") })}
    <div class="body">
      <div class="blocks">
        <a class="block wide green" href="#/copy/personal">
          <span class="item-icon">${icon(ICONS.person)}</span>
          <span class="block-text grow"><b>${tr("copy.personal", "Personal details")}</b><span>${tr("copy.personalWhat", "Name, birthday, phone, place")}</span></span>
          ${icon(ICONS.chevron, 20)}
        </a>
        ${cards.map((card) => cardBlock(card, saved[card.id])).join("")}
      </div>
      <div class="info">${icon(ICONS.info)}<span>${tr("copy.private", "These numbers are saved only on this phone. Don't save them on a phone you share.")}</span></div>
    </div>
  </div>`;
}

// The personal details from sign-up, as label and value.
function personalRows() {
  const p = store.getProfile();
  if (!p) return [];
  const [y, m, d] = (p.dob || "").split("-");
  return [
    [tr("copy.applicant_name", "Name"), p.name],
    [tr("copy.father_name", "Father's or guardian's name"), p.father],
    [tr("copy.dob", "Date of birth"), p.dob && `${d}/${m}/${y}`],
    [tr("copy.dobIso", "Date of birth, year first"), p.dob],
    [tr("copy.mobile", "Mobile number"), p.mobile],
    [tr("copy.district", "District"), p.district],
    [tr("copy.pin", "PIN code"), p.pin],
  ].filter(([, value]) => value);
}

// The personal block, opened: every detail is one tap to copy.
function showPersonal(container) {
  const rows = personalRows();
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/copy", title: tr("copy.personal", "Personal details"), sub: tr("copy.tapAny", "Tap anything to copy it") })}
    <div class="body">
      <div class="list">${rows.map(([label, value], i) => `<button class="item" data-row="${i}">
        <span class="item-text"><span>${label}</span><b style="font-size:20px;color:var(--primary-dark);overflow-wrap:anywhere">${esc(value)}</b></span>
        <span class="chip-next" style="align-self:center" aria-live="polite">${tr("copy.copy", "Copy")}</span>
      </button>`).join("")}</div>
      <a class="btn-text" href="#/signup/name">${rows.length ? tr("copy.change", "Change my details") : tr("copy.add", "Add my details")}</a>
    </div>
  </div>`;

  container.querySelectorAll("[data-row]").forEach((button) => {
    let timer;
    button.addEventListener("click", async () => {
      const chip = button.querySelector("[aria-live]");
      const ok = await copyText(rows[button.dataset.row][1]);
      chip.textContent = ok ? tr("copy.copied", "Copied") : tr("copy.failedShort", "Could not copy");
      chip.className = ok ? "chip-done" : "chip-no";
      clearTimeout(timer);
      timer = setTimeout(() => {
        chip.textContent = tr("copy.copy", "Copy");
        chip.className = "chip-next";
      }, 1800);
    });
  });
}

// A card with no number yet, or being changed: one box and Save.
function showForm(container, card, value) {
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/copy", title: tr(`copy.${card.id}`, card.name), sub: tr("copy.typeOnce", "Type it once. After that you only tap Copy.") })}
    <form class="body" novalidate>
      <label class="field">${tr(`copy.${card.id}.label`, card.label)}
        <input id="value" value="${esc(value)}" autocomplete="off" autocapitalize="characters" spellcheck="false">
      </label>
      <div class="error" role="alert"></div>
      <div class="info">${icon(ICONS.info)}<span>${tr("copy.privateOne", "This is saved only on this phone.")}</span></div>
      <div class="spacer"></div>
      <button class="btn-main">${tr("copy.save", "Save")}</button>
    </form>
  </div>`;
  container.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = container.querySelector("#value").value.trim();
    if (!typed) {
      container.querySelector(".error").textContent = tr("copy.writeFirst", "Please write the number first.");
      return;
    }
    store.saveCard(card.id, typed);
    showSaved(container, card);
  });
}

// A card with a saved number: big display, Show, Copy.
function showSaved(container, card) {
  const value = store.getCards()[card.id];
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/copy", title: tr(`copy.${card.id}`, card.name) })}
    <div class="body">
      <div class="card green center" style="padding:32px 16px">
        <span>${tr(`copy.${card.id}.label`, card.label)}</span>
        <div class="display" id="number">${esc(mask(value))}</div>
      </div>
      <div class="stack">
        <button class="btn-main" id="copy">${icon(ICONS.copy, 20)}<span aria-live="polite">${tr("copy.copy", "Copy")}</span></button>
        <button class="btn-plain" id="show">${tr("copy.show", "Show the number")}</button>
      </div>
      <div class="spacer"></div>
      <div class="stack">
        <button class="btn-text" id="change">${tr("copy.changeNumber", "Change the number")}</button>
        <button class="btn-text danger" id="remove">${tr("copy.remove", "Remove from this phone")}</button>
      </div>
    </div>
  </div>`;

  const on = (id, action) => container.querySelector(id).addEventListener("click", action);
  let shown = false;
  on("#show", () => {
    shown = !shown;
    container.querySelector("#number").textContent = shown ? value : mask(value);
    container.querySelector("#show").textContent = shown ? tr("copy.hide", "Hide the number") : tr("copy.show", "Show the number");
  });
  on("#copy", async () => {
    const ok = await copyText(value);
    container.querySelector("#copy span").textContent = ok
      ? tr("copy.copiedPaste", "Copied. Now paste it in the form") : tr("copy.failed", "Could not copy. Tap Show and type it.");
  });
  on("#change", () => showForm(container, card, value));
  on("#remove", () => {
    if (!confirm(tr("copy.removeConfirm", "Remove this number from your phone?"))) return;
    store.saveCard(card.id, "");
    location.hash = "#/copy";
  });
}

// Entry point for the router. No block id = the list of blocks.
export function render(container, params) {
  if (!params.blockId) return showBlocks(container);
  if (params.blockId === "personal") return showPersonal(container);
  const card = cards.find((c) => c.id === params.blockId);
  if (!card) return location.replace("#/copy");
  return store.getCards()[card.id] ? showSaved(container, card) : showForm(container, card, "");
}
