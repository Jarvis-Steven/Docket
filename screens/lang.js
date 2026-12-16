// Screen 1: welcome + pick a language.
import { setLang, icon, ICONS, mascot } from "../app.js";

const languages = [
  { code: "ta", letter: "அ", name: "தமிழ்" },
  { code: "hi", letter: "अ", name: "हिन्दी" },
  { code: "en", letter: "A", name: "English" },
];

// Builds the HTML for one big language button.
function languageButton(lang) {
  return `<button class="card lang-btn" data-code="${lang.code}" style="min-height:68px;padding:10px 16px 10px 12px;cursor:pointer">
    <span class="square" style="font-size:26px">${lang.letter}</span>
    <span class="grow" style="font-size:23px;font-weight:900">${lang.name}</span>
    <span style="color:var(--primary);display:flex">${icon(ICONS.sound)}</span>
  </button>`;
}

// Draws the screen and makes each button save the language and go to sign-up.
export function render(container) {
  container.innerHTML = `<div class="screen">
    <div class="top-block" style="border-radius:0 0 40px 40px;padding:28px 24px 40px;gap:48px">
      <span style="position:absolute;right:-80px;top:110px;width:270px;height:270px;border-radius:50%;background:var(--primary-2)"></span>
      <span style="position:absolute;left:-46px;bottom:-70px;width:170px;height:170px;border-radius:50%;background:var(--accent)"></span>
      <div class="row" style="gap:10px">
        <span class="square" style="width:40px;height:40px;border-radius:12px;background:var(--accent);color:var(--accent-ink)">
          ${icon('<path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14.5 2.5V7H19"/><path d="M9 14l2.3 2.3L16 11.5"/>')}
        </span>
        <span style="font-size:26px;font-weight:900">Docket</span>
      </div>
      <div class="ask">
        ${mascot(116)}
        <div class="bubble" style="display:block;margin-bottom:44px">
          <div style="position:relative;font-size:22px;font-weight:900;line-height:1.2">வணக்கம்! नमस्ते! Hi!</div>
          <div class="muted" style="position:relative;margin-top:6px;line-height:1.35">எந்த ஆவணம் முதலில்? நான் சொல்கிறேன்.<br>Which paper first? I'll tell you.</div>
        </div>
      </div>
    </div>
    <div class="body" style="padding-top:24px;gap:12px">
      <div>
        <div class="muted">மொழியைத் தேர்ந்தெடுக்கவும் · भाषा चुनें</div>
        <h1 style="margin-top:2px;font-size:26px">Choose your language</h1>
      </div>
      ${languages.map(languageButton).join("")}
      <div class="spacer"></div>
      <div class="row muted" style="justify-content:center;gap:8px">
        ${icon(ICONS.lock, 18)} No password · Works without internet
      </div>
    </div>
  </div>`;

  container.querySelectorAll(".lang-btn").forEach((button) => {
    button.addEventListener("click", () => {
      setLang(button.dataset.code);
      location.hash = "#/signup/name";
    });
  });
}
