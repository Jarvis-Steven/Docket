// Me: your details, language, text size, delete my data.
import { tr, getLang, setLang, store, linkRow, header, esc, icon, ICONS } from "../app.js";

const languages = [["ta", "தமிழ்"], ["hi", "हिन्दी"], ["en", "English"]];
// The three text sizes, with their names in the current language.
function getSizes() {
  return [["1", tr("me.size.normal", "Normal")], ["1.15", tr("me.size.large", "Large")], ["1.3", tr("me.size.largest", "Largest")]];
}

// A row of choice buttons where the current value is selected.
function choices(kind, options, current) {
  return `<div class="choices">${options.map(([value, label]) =>
    `<button class="choice${value === current ? " on" : ""}" data-${kind}="${value}">${label}</button>`).join("")}</div>`;
}

// Removes everything Docket saved, after asking once.
function deleteData() {
  if (!confirm(tr("me.deleteConfirm", "Delete all your data from this phone? This cannot be undone."))) return;
  store.deleteAll();
  location.hash = "#/lang";
}

// Draws the screen and attaches language, text size and delete.
export function render(container) {
  const profile = store.getProfile();
  const size = localStorage.getItem("docket.textSize") || "1";
  container.style.zoom = size;
  container.innerHTML = `<div class="screen">
    ${header({ title: esc(profile?.name || tr("nav.me", "Me")), sub: esc(profile?.district || "") })}
    <div class="body">
      <div class="section">
        <h2>${tr("me.yours", "What you told us")}</h2>
        <div class="list">
          ${linkRow("#/signup/name", ICONS.person, tr("me.details", "My details"), tr("me.detailsWhat", "Name, birthday, place and phone"))}
          ${linkRow("#/signup/ask/0", ICONS.list, tr("me.answers", "My answers"), tr("me.answersWhat", "The three yes or no questions"))}
        </div>
      </div>
      <div class="section">
        <h2>${tr("me.language", "Language")}</h2>
        ${choices("lang", languages, getLang())}
      </div>
      <div class="section">
        <h2>${tr("me.textSize", "Text size")}</h2>
        ${choices("size", getSizes(), size)}
      </div>
      <div class="section">
        <h2>${tr("me.about", "About Docket")}</h2>
        <div class="card muted">${tr("me.aboutText", "Docket helps you get your papers ready. It is not a government app and it cannot approve anything. Your details are saved on this phone.")}</div>
      </div>
      <div class="spacer"></div>
      <button class="btn-text danger" id="delete">${tr("me.delete", "Delete all my data")}</button>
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
