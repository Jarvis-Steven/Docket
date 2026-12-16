// Sign-up: name, birthday, place, phone, 3 yes/no questions, all set.
import { tr, pick, getLang, store, getRules, speak, header, esc, icon, ICONS, mascot } from "../app.js";

// Answers typed so far. Kept until the last screen saves the real profile.
function getDraft() {
  return { dob: "2007-07-14", ...store.getProfile(), ...JSON.parse(sessionStorage.getItem("docket.draft") || "{}") };
}

// Adds some fields to the draft.
function saveDraft(fields) {
  sessionStorage.setItem("docket.draft", JSON.stringify({ ...getDraft(), ...fields }));
}

// The paper character asking a question, with a Listen button.
function askBubble(question, why) {
  return `<div class="ask">${mascot(56)}
    <div class="bubble">
      <h1>${esc(question)}</h1>
      <span class="muted">${why}</span>
      <button class="listen">${icon(ICONS.sound, 20)}${tr("common.listen", "Listen")}</button>
    </div>
  </div>`;
}

// The header with "Step 2 of 4" and a progress line.
function stepHeader(back, label, number, total) {
  return header({
    back, title: label,
    extra: `<div class="row"><div class="progress"><div style="width:${(number / total) * 100}%"></div></div>
      <span>${number} ${tr("common.of", "of")} ${total}</span></div>`,
  });
}

// The layout shared by the four detail screens.
function formScreen(container, number, back, question, why, fields) {
  container.innerHTML = `<div class="screen">
    ${stepHeader(back, tr("signup.aboutYou", "About you"), number, 4)}
    <div class="body">
      ${askBubble(question, why)}
      ${fields}
      <div class="error" role="alert"></div>
      <div class="spacer"></div>
      <button class="btn-main" id="next">${tr("signup.continue", "Continue")}</button>
    </div>
  </div>`;
  container.querySelector(".listen").addEventListener("click", () => speak(question));
}

// Runs check() on Continue: it returns an error message, or saves and returns "".
function onContinue(container, nextHash, check) {
  container.querySelector("#next").addEventListener("click", () => {
    const error = check();
    container.querySelector(".error").textContent = error;
    if (!error) location.hash = nextHash;
  });
}

// One labelled text box.
function field(id, label, value, extra = "") {
  return `<label class="field">${label}<input id="${id}" value="${esc(value)}" ${extra}></label>`;
}

// Step 1: the person's name and father's or guardian's name.
function nameStep(container) {
  const draft = getDraft();
  formScreen(container, 1, "#/lang", tr("signup.nameQ", "What is your name?"),
    tr("signup.nameWhy", "Write it exactly as on your school certificate. We use it to fill the form."), `
    ${field("name", tr("signup.name", "Your name"), draft.name)}
    ${field("father", tr("signup.father", "Father's or guardian's name"), draft.father)}`);
  onContinue(container, "#/signup/dob", () => {
    const name = container.querySelector("#name").value.trim();
    const father = container.querySelector("#father").value.trim();
    if (!name || !father) return tr("signup.nameError", "Please write both names.");
    saveDraft({ name, father });
    return "";
  });
}

// One column of the birthday picker: up, value, down.
function dateColumn(part, label) {
  return `<div class="stack grow center">
    <span class="muted">${label}</span>
    <button class="choice date-btn" style="flex:none" data-part="${part}" data-by="1" aria-label="${label} +">${icon(ICONS.up)}</button>
    <div data-value="${part}" style="font-size:24px;font-weight:600;padding:8px 0;white-space:nowrap"></div>
    <button class="choice date-btn" style="flex:none" data-part="${part}" data-by="-1" aria-label="${label} -">${icon(ICONS.down)}</button>
  </div>`;
}

// Returns the date after moving the day, month or year by one.
function moveDate(date, part, by) {
  let { y, m, d } = date;
  if (part === "y") y = Math.max(1940, Math.min(new Date().getFullYear(), y + by));
  if (part === "m") m = (m + by + 12) % 12;
  const days = new Date(y, m + 1, 0).getDate();
  if (part === "d") d = ((d - 1 + by + days) % days) + 1;
  return { y, m, d: Math.min(d, days) };
}

// Step 2: birthday, picked with arrows so nobody has to type.
function dobStep(container) {
  const [y, m, d] = getDraft().dob.split("-").map(Number);
  let date = { y, m: m - 1, d };
  formScreen(container, 2, "#/signup/name", tr("signup.dobQ", "When were you born?"),
    tr("signup.dobWhy", "Tap the arrows. Application forms ask for your birthday."), `
    <div class="card"><div style="display:flex;gap:8px">
      ${dateColumn("d", tr("signup.day", "Day"))}${dateColumn("m", tr("signup.month", "Month"))}${dateColumn("y", tr("signup.year", "Year"))}
    </div></div>`);

  const show = () => {
    const month = new Date(2000, date.m, 1).toLocaleDateString(getLang(), { month: "short" });
    container.querySelector('[data-value="d"]').textContent = date.d;
    container.querySelector('[data-value="m"]').textContent = month;
    container.querySelector('[data-value="y"]').textContent = date.y;
  };
  container.querySelectorAll(".date-btn").forEach((button) => {
    button.addEventListener("click", () => {
      date = moveDate(date, button.dataset.part, Number(button.dataset.by));
      show();
    });
  });
  show();
  onContinue(container, "#/signup/place", () => {
    const two = (n) => String(n).padStart(2, "0");
    saveDraft({ dob: `${date.y}-${two(date.m + 1)}-${two(date.d)}` });
    return "";
  });
}

// Step 3: district and PIN code.
function placeStep(container) {
  const draft = getDraft();
  formScreen(container, 3, "#/signup/dob", tr("signup.placeQ", "Where do you live?"),
    tr("signup.placeWhy", "Forms ask for your district and your 6 number PIN code."), `
    ${field("district", tr("signup.district", "District"), draft.district)}
    ${field("pin", tr("signup.pin", "PIN code"), draft.pin, 'inputmode="numeric" maxlength="6"')}`);
  onContinue(container, "#/signup/phone", () => {
    const district = container.querySelector("#district").value.trim();
    const pin = container.querySelector("#pin").value.trim();
    if (!district || !/^\d{6}$/.test(pin)) return tr("signup.placeError", "Please write your district and a 6 number PIN code.");
    saveDraft({ district, pin });
    return "";
  });
}

// Step 4: mobile number.
function phoneStep(container) {
  formScreen(container, 4, "#/signup/place", tr("signup.phoneQ", "What is your phone number?"),
    tr("signup.phoneWhy", "Forms ask for a 10 number mobile number. Docket will not call you."),
    field("mobile", tr("signup.mobile", "Mobile number"), getDraft().mobile, 'type="tel" inputmode="numeric" maxlength="10"'));
  onContinue(container, "#/signup/ask/0", () => {
    const mobile = container.querySelector("#mobile").value.trim();
    if (!/^\d{10}$/.test(mobile)) return tr("signup.mobileError", "Please write all 10 numbers.");
    saveDraft({ mobile });
    return "";
  });
}

const questions = [
  { id: "family_graduate", text: "Is anyone in your family a graduate?", why: "This helps us check if the No Graduate certificate is for you. Your e-Sevai centre can confirm." },
  { id: "lives_tn", text: "Do you live in Tamil Nadu?", why: "Docket only covers Tamil Nadu papers right now." },
  { id: "sibling_used", text: "Has your brother or sister already used this concession?", why: "This helps us check if the concession is for you. Your e-Sevai centre can confirm." },
];

// One Yes or No button. It shows as selected if this was answered before.
function answerButton(value, label, paths, saved) {
  return `<button class="choice answer${saved === value ? " on" : ""}" data-value="${value}" style="min-height:72px;font-size:18px">
    ${icon(paths)}${label}
  </button>`;
}

// Steps 5 to 7: one yes/no question.
async function askStep(container, index) {
  const rules = await getRules();
  const question = questions[index];
  const fromRules = rules?.questions?.find((q) => q.id === question.id);
  const text = fromRules ? pick(fromRules.text) : tr(`question.${question.id}`, question.text);
  const saved = store.getAnswers()[question.id];
  const back = index === 0 ? "#/signup/phone" : `#/signup/ask/${index - 1}`;
  container.innerHTML = `<div class="screen">
    ${stepHeader(back, tr("signup.questions", "Three short questions"), index + 1, 3)}
    <div class="body">
      ${askBubble(text, tr(`question.${question.id}.why`, question.why))}
      <div class="choices">
        ${answerButton(true, tr("common.yes", "Yes"), ICONS.check, saved)}
        ${answerButton(false, tr("common.no", "No"), ICONS.close, saved)}
      </div>
      <div class="spacer"></div>
      <p class="muted center">${tr("signup.changeLater", "You can change these answers later")}</p>
    </div>
  </div>`;
  container.querySelector(".listen").addEventListener("click", () => speak(text));
  let moving = false;
  container.querySelectorAll(".answer").forEach((button) => {
    button.addEventListener("click", () => {
      if (moving) return; // ignore a double tap
      moving = true;
      store.saveAnswer(question.id, button.dataset.value === "true");
      container.querySelectorAll(".answer").forEach((b) => b.classList.toggle("on", b === button));
      const next = index < 2 ? `#/signup/ask/${index + 1}` : "#/signup/ready";
      setTimeout(() => { location.hash = next; }, 250); // time to see the choice
    });
  });
}

// One numbered line in "What happens next".
function nextLine(number, title, what) {
  return `<li class="step"><span class="dot">${number}</span>
    <span class="step-text"><b>${title}</b><span class="muted">${what}</span></span></li>`;
}

// Last step: saves the profile and explains what comes next.
function readyStep(container) {
  const draft = getDraft();
  if (!draft.name || !draft.mobile) { location.hash = "#/signup/name"; return; }
  const { name, father, dob, district, pin, mobile } = draft;
  store.saveProfile({ name, father, dob, district, pin, mobile });
  container.innerHTML = `<div class="screen">
    ${header({ title: tr("signup.allSet", "You are all set, {name}", { name: esc(name.split(" ")[0]) }), sub: tr("signup.savedHere", "Your details are saved on this phone") })}
    <div class="body">
      <div class="section">
        <h2>${tr("signup.whatNext", "What happens next")}</h2>
        <div class="card"><ol class="steps">
          ${nextLine(1, tr("signup.next1", "See your steps"), tr("signup.next1What", "Which paper to get first, and where"))}
          ${nextLine(2, tr("signup.next2", "Tick off your papers"), tr("signup.next2What", "Mark each one as you get it, even without internet"))}
          ${nextLine(3, tr("signup.next3", "Fill the form"), tr("signup.next3What", "Copy your details into the government form"))}
        </ol></div>
      </div>
      <div class="spacer"></div>
      <a class="btn-main" href="#/home">${tr("signup.open", "Open Docket")}</a>
    </div>
  </div>`;
  sessionStorage.removeItem("docket.draft");
}

// Picks which sign-up screen to draw from the URL.
export async function render(container, params) {
  const screens = { name: nameStep, dob: dobStep, place: placeStep, phone: phoneStep, ready: readyStep };
  if (params.step === "ask") return askStep(container, Number(params.index));
  return screens[params.step](container);
}
