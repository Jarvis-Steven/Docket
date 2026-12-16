// Me: profile, language, text size, delete my data. Layout from the design canvas.
import { tr, getLang, setLang, store, esc, icon, ICONS } from "../app.js";
import * as storeFile from "../store.js";

const languages = [["ta", "தமிழ்"], ["hi", "हिन्दी"], ["en", "English"]];
const sizes = [["1", 16, "Normal text"], ["1.15", 21, "Large text"], ["1.3", 26, "Largest text"]];

// Style for a choice button: teal when it is the selected one.
function choice(on) {
  return `min-height:52px;border-radius:16px;border:2px solid ${on ? "#0B6E63" : "#DDE6E4"};border-bottom-width:5px;background:${on ? "#D9F2EE" : "#fff"};color:${on ? "#084F47" : "#1F2A37"};font-weight:900;cursor:pointer`;
}

// One row in the white settings list.
function row(paths, label, href) {
  return `<a class="row" href="${href}" style="min-height:var(--tap);padding:10px 14px;border-bottom:2px solid #EDF2F1">
    <span class="square" style="width:42px;height:42px">${icon(paths, 22)}</span>
    <span class="grow" style="font-size:18px;font-weight:900">${label}</span>
    ${icon(ICONS.arrow, 20, 3)}
  </a>`;
}

// The teal header with the person's initial, name and district.
function header(profile) {
  const name = profile?.name || "";
  return `<div class="top-block round" style="flex-direction:row;align-items:center;padding:32px 20px 26px"><span class="blob"></span>
    <span style="flex:none;width:80px;height:80px;border-radius:50%;background:var(--accent);border-bottom:6px solid var(--accent-dark);color:var(--accent-ink);font-size:36px;font-weight:900;display:flex;align-items:center;justify-content:center">${esc(([...name][0] || "?").toUpperCase())}</span>
    <div class="grow"><h1 style="font-size:26px">${esc(name)}</h1>
      <div style="color:var(--primary-tint);margin:5px 0">${esc(profile?.district || "")}</div>
      <span class="row" style="display:inline-flex;gap:6px;padding:4px 10px;border-radius:10px;background:var(--primary-2)">${icon(ICONS.lock, 16, 2.8)}${tr("me.saved", "Saved on this phone")}</span>
    </div>
  </div>`;
}

// Removes everything Docket saved, after asking once.
function deleteData() {
  if (!confirm(tr("me.deleteConfirm", "Delete all your data from this phone? This cannot be undone."))) return;
  if (storeFile.deleteAll) storeFile.deleteAll();
  else Object.keys(localStorage).filter((k) => k.startsWith("docket.")).forEach((k) => localStorage.removeItem(k));
  location.hash = "#/lang";
}

// Draws the screen and attaches language, text size and delete.
export function render(container) {
  const size = localStorage.getItem("docket.textSize") || "1";
  document.getElementById("app").style.zoom = size;
  container.innerHTML = `<div class="screen">${header(store.getProfile())}
    <div class="body">
      <h2>${tr("me.language", "Language")}</h2>
      <div style="display:flex;gap:8px">
        ${languages.map(([code, name]) => `<button data-lang="${code}" style="flex:1;font-size:19px;${choice(code === getLang())}">${name}</button>`).join("")}
      </div>
      <div class="row">
        <h2 class="grow">${tr("me.textSize", "Text size")}</h2>
        ${sizes.map(([value, px, label]) => `<button data-size="${value}" aria-label="${label}" style="width:52px;font-size:${px}px;${choice(value === size)}">A</button>`).join("")}
      </div>
      <div class="card" style="flex-direction:column;align-items:stretch;gap:0;padding:0">
        ${row('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', tr("me.details", "My details"), "#/signup/name")}
        ${row('<path d="M9 6h11M9 12h11M9 18h11"/>', tr("me.answers", "My answers"), "#/signup/ask/0")}
        ${row(ICONS.info, tr("me.sources", "Where our rules come from"), "#/paper/no_graduate_cert")}
      </div>
      <div class="spacer"></div>
      <button class="btn-plain" id="delete" style="color:var(--no);font-size:16px">${tr("me.delete", "Delete all my data")}</button>
    </div>
  </div>`;

  container.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      setLang(button.dataset.lang);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  });
  container.querySelectorAll("[data-size]").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.setItem("docket.textSize", button.dataset.size);
      render(container);
    });
  });
  container.querySelector("#delete").addEventListener("click", deleteData);
}
