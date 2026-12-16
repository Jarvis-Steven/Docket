// Screen 1: what Docket is + pick a language.
import { setLang, header, icon, ICONS, mascot } from "../app.js";

const languages = [
  { code: "ta", letter: "அ", name: "தமிழ்" },
  { code: "hi", letter: "अ", name: "हिन्दी" },
  { code: "en", letter: "A", name: "English" },
];

// One language row.
function languageRow(lang) {
  return `<button class="item" data-code="${lang.code}">
    <span class="item-icon" style="font-size:20px">${lang.letter}</span>
    <span class="item-text"><b>${lang.name}</b></span>
    <span class="item-end">${icon(ICONS.chevron, 20)}</span>
  </button>`;
}

// Draws the screen and makes each row save the language and go to sign-up.
export function render(container) {
  container.innerHTML = `<div class="screen">
    ${header({ title: '<span class="brand"><img src="icon.svg" alt="" width="56" height="56">Docket</span>', sub: "Which paper to get first, in what order, and where" })}
    <div class="body">
      <div class="ask">${mascot(64)}
        <div class="bubble">
          <h1>வணக்கம்! नमस्ते! Hi!</h1>
          <span class="muted">எந்த ஆவணம் முதலில்? நான் சொல்கிறேன்.<br>Which paper first? I'll tell you.</span>
        </div>
      </div>
      <div class="section">
        <h2>Choose your language · மொழி · भाषा</h2>
        <div class="list">${languages.map(languageRow).join("")}</div>
      </div>
      <div class="spacer"></div>
      <p class="muted center">No password. Your details stay on this phone.</p>
    </div>
  </div>`;

  container.querySelectorAll("[data-code]").forEach((button) => {
    button.addEventListener("click", () => {
      setLang(button.dataset.code);
      location.hash = "#/signup/name";
    });
  });
}
