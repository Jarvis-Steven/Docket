// Sign-up: name, birthday, place, phone, 3 yes/no questions, all set.
import { tr, pick, getLang, store, getRules, getSteps, speak, esc, icon, ICONS, mascot } from "../app.js";

// Answers typed so far. Kept until the last screen saves the real profile.
function getDraft() {
  return { dob: "2007-07-14", ...store.getProfile(), ...JSON.parse(sessionStorage.getItem("docket.draft") || "{}") };
}

// Adds some fields to the draft.
function saveDraft(fields) {
  sessionStorage.setItem("docket.draft", JSON.stringify({ ...getDraft(), ...fields }));
}

// The yellow Continue button.
function continueButton() {
  return `<div class="spacer"></div>
    <div class="error"></div>
    <button class="btn-main" id="next">${tr("signup.continue", "Continue")} ${icon(ICONS.arrow, 22, 3)}</button>`;
}

// The layout shared by the four detail screens: progress, mascot question, white sheet.
function formScreen(container, number, back, question, body) {
  container.innerHTML = `<div class="screen teal">
    <div class="top-block tall"><span class="blob" style="top:60px"></span>
      <div class="steps-bar">
        <a class="icon-btn" href="${back}" aria-label="${tr("common.back", "Back")}">${icon(ICONS.back, 24, 3)}</a>
        <div class="progress"><div style="width:${number * 25}%"></div></div>
        <span>${number}/4</span>
      </div>
      <div class="ask">${mascot(92)}
        <div class="bubble"><h1>${question}</h1>
          <button class="listen" aria-label="${tr("common.listen", "Listen")}">${icon(ICONS.sound, 22, 2.6)}</button>
        </div>
      </div>
    </div>
    <div class="sheet">${body}${continueButton()}</div>
  </div>`;
  container.querySelector(".listen").addEventListener("click", () => speak(question));
}

// Runs check() on Continue: it returns an error message, or saves and returns "".
function onContinue(container, nextHash, check) {
  container.querySelector("#next").addEventListener("click", () => {
    const error = check();
    const message = container.querySelector(".error");
    message.textContent = error;
    message.classList.remove("shake");
    void message.offsetWidth; // lets the shake play again on a second wrong tap
    if (error) message.classList.add("shake");
    else location.hash = nextHash;
  });
}

// One labelled text box.
function field(id, label, value, extra = "") {
  return `<label class="field">${label}<input id="${id}" value="${esc(value)}" ${extra}></label>`;
}

// Step 1: the person's name and father's or guardian's name.
function nameStep(container) {
  const draft = getDraft();
  formScreen(container, 1, "#/lang", tr("signup.nameQ", "What is your name?"), `
    ${field("name", tr("signup.name", "Your name"), draft.name)}
    ${field("father", tr("signup.father", "Father's or guardian's name"), draft.father)}
    <div class="info yellow">${icon(ICONS.doc, 22)}${tr("signup.nameHint", "Write it exactly as on your school certificate.")}</div>
    <div class="info"><span class="square">${icon(ICONS.lock, 22)}</span>
      <div><div style="font-weight:900">${tr("signup.stays", "Stays on your phone")}</div>
      <div class="muted">${tr("signup.staysWhy", "We use it to help you fill forms.")}</div></div>
    </div>`);
  onContinue(container, "#/signup/dob", () => {
    const name = container.querySelector("#name").value.trim();
    const father = container.querySelector("#father").value.trim();
    if (!name || !father) return tr("signup.nameError", "Please write both names.");
    saveDraft({ name, father });
    return "";
  });
}

// One column of the birthday picker: up arrow, value, down arrow, label.
function dateColumn(part, label) {
  return `<div class="card" style="flex:1;min-width:0;flex-direction:column;gap:6px;padding:10px 6px">
    <button class="date-btn" data-part="${part}" data-by="1" aria-label="${label} +">${icon(ICONS.up, 26, 3.2)}</button>
    <div data-value="${part}" style="height:62px;display:flex;align-items:center;font-size:28px;font-weight:900;white-space:nowrap"></div>
    <button class="date-btn" data-part="${part}" data-by="-1" aria-label="${label} -">${icon(ICONS.down, 26, 3.2)}</button>
    <div class="muted" style="font-weight:800">${label}</div>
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
  formScreen(container, 2, "#/signup/name", tr("signup.dobQ", "When were you born?"), `
    <style>.date-btn{width:100%;height:48px;border-radius:14px;border:2px solid var(--primary);border-bottom-width:4px;background:var(--primary-tint);color:var(--primary);display:flex;align-items:center;justify-content:center;cursor:pointer}</style>
    <div style="display:flex;gap:10px">
      ${dateColumn("d", tr("signup.day", "Day"))}${dateColumn("m", tr("signup.month", "Month"))}${dateColumn("y", tr("signup.year", "Year"))}
    </div>
    <div class="info yellow" id="pretty" style="align-self:center;font-size:20px;font-weight:900"></div>
    <div class="muted" style="text-align:center">${tr("signup.dobHint", "Tap the arrows. No typing needed.")}</div>`);

  const show = () => {
    const month = new Date(2000, date.m, 1).toLocaleDateString(getLang(), { month: "short" });
    container.querySelector('[data-value="d"]').textContent = date.d;
    container.querySelector('[data-value="m"]').textContent = month;
    container.querySelector('[data-value="y"]').textContent = date.y;
    container.querySelector("#pretty").textContent = `${date.d} ${month} ${date.y}`;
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
  formScreen(container, 3, "#/signup/dob", tr("signup.placeQ", "Where do you live?"), `
    ${field("district", tr("signup.district", "District"), draft.district)}
    ${field("pin", tr("signup.pin", "PIN code"), draft.pin, 'inputmode="numeric" maxlength="6"')}
    <div class="info yellow">${icon(ICONS.info, 22)}${tr("signup.pinHint", "A PIN code has 6 numbers.")}</div>`);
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
  formScreen(container, 4, "#/signup/place", tr("signup.phoneQ", "What is your phone number?"), `
    ${field("mobile", tr("signup.mobile", "Mobile number"), getDraft().mobile, 'type="tel" inputmode="numeric" maxlength="10"')}
    <div class="info yellow">${icon(ICONS.info, 22)}${tr("signup.mobileHint", "10 numbers, no spaces.")}</div>`);
  onContinue(container, "#/signup/ask/0", () => {
    const mobile = container.querySelector("#mobile").value.trim();
    if (!/^\d{10}$/.test(mobile)) return tr("signup.mobileError", "Please write all 10 numbers.");
    saveDraft({ mobile });
    return "";
  });
}

const questions = [
  { id: "family_graduate", text: "Is anyone in your family a graduate?" },
  { id: "lives_tn", text: "Do you live in Tamil Nadu?" },
  { id: "sibling_used", text: "Has your brother or sister already used this concession?" },
];

// One big Yes or No button.
function answerButton(value, label, paths, tint, colour) {
  return `<button class="card answer" data-value="${value}" style="flex:1;min-height:150px;flex-direction:column;justify-content:center;gap:12px;border-radius:24px;border-bottom-width:6px;cursor:pointer">
    <span style="width:66px;height:66px;border-radius:50%;background:${tint};color:${colour};display:flex;align-items:center;justify-content:center">${icon(paths, 38, 3.4)}</span>
    <span style="font-size:26px;font-weight:900">${label}</span>
  </button>`;
}

// The picture, mascot and question at the top of a yes/no screen.
function questionTop(index, text) {
  const back = index === 0 ? "#/signup/phone" : `#/signup/ask/${index - 1}`;
  const bars = [0, 1, 2].map((i) => `<span class="${i <= index ? "on" : ""}"></span>`).join("");
  return `<div class="top-block tall" style="gap:20px">
    <div class="steps-bar">
      <a class="icon-btn" href="${back}" aria-label="${tr("common.back", "Back")}">${icon(ICONS.back, 24, 3)}</a>
      <div class="segments">${bars}</div><span>${index + 1}/3</span>
    </div>
    <div style="align-self:center;width:196px;height:196px;border-radius:50%;background:var(--primary-2);display:flex;align-items:center;justify-content:center">
      <span style="width:138px;height:138px;border-radius:50%;background:#fff;color:var(--primary);border-bottom:6px solid #C9D6D3;display:flex;align-items:center;justify-content:center">${icon([ICONS.cap, ICONS.home, ICONS.doc][index], 76, 1.8)}</span>
    </div>
    <div class="ask" style="gap:10px">${mascot(64)}
      <div class="bubble" style="margin-bottom:18px"><h1 style="font-size:20px">${esc(text)}</h1>
        <button class="listen" aria-label="${tr("common.listen", "Listen")}">${icon(ICONS.sound, 22, 2.6)}</button>
      </div>
    </div>
  </div>`;
}

// Steps 5 to 7: one yes/no question with big buttons.
async function askStep(container, index) {
  const rules = await getRules();
  const question = questions[index];
  const fromRules = rules?.questions?.find((q) => q.id === question.id);
  const text = fromRules ? pick(fromRules.text) : tr(`question.${question.id}`, question.text);
  const why = index !== 0 ? "" : `<div class="info" style="align-items:flex-start">
    <span class="square">${icon(ICONS.info)}</span>
    <div><div style="font-weight:900">${tr("signup.whyTitle", "Why we ask")}</div>
    <div class="muted">${tr("signup.whyGraduate", "If nobody in your family has a degree, you may get a fee concession for college.")}</div></div>
  </div>`;
  container.innerHTML = `<div class="screen teal">${questionTop(index, text)}
    <div class="sheet" style="gap:14px">
      <div style="display:flex;gap:12px">
        ${answerButton("yes", tr("common.yes", "Yes"), ICONS.check, "#D9F2EE", "#0B6E63")}
        ${answerButton("no", tr("common.no", "No"), ICONS.close, "#FDE8E8", "#C2342F")}
      </div>
      ${why}<div class="spacer"></div>
      <div class="row muted" style="justify-content:center;gap:8px">${icon(ICONS.info, 18)}${tr("signup.changeLater", "You can change these answers later.")}</div>
    </div>
  </div>`;
  container.querySelector(".listen").addEventListener("click", () => speak(text));
  container.querySelectorAll(".answer").forEach((button) => {
    button.addEventListener("click", () => {
      if (container.querySelector(".answer.picked")) return; // ignore a double tap
      store.saveAnswer(question.id, button.dataset.value === "yes");
      button.classList.add("picked");
      const next = index < 2 ? `#/signup/ask/${index + 1}` : "#/signup/ready";
      setTimeout(() => { location.hash = next; }, 380); // time to see the choice light up
    });
  });
}

// One of the two number cards on the last screen.
function countCard(number, label, style) {
  return `<div style="flex:1;border-radius:20px;padding:14px;${style}">
    <div style="font-size:40px;font-weight:900;line-height:1">${number}</div>
    <div style="font-weight:800">${label}</div>
  </div>`;
}

// Last step: saves the profile and celebrates.
async function readyStep(container) {
  const draft = getDraft();
  if (!draft.name || !draft.mobile) { location.hash = "#/signup/name"; return; }
  const { name, father, dob, district, pin, mobile } = draft;
  store.saveProfile({ name, father, dob, district, pin, mobile });
  const rules = await getRules();
  const steps = getSteps(rules, "no_graduate_cert");
  const langName = { ta: "தமிழ்", hi: "हिन्दी", en: "English" }[getLang()];
  container.innerHTML = `<div class="screen teal" style="color:#fff;padding:40px 20px 20px;gap:18px">
    <div style="display:flex;justify-content:center;padding:20px 0">${mascot(180)}</div>
    <h1 style="text-align:center;font-size:34px">${tr("signup.allSet", "You're all set!")}</h1>
    <div class="card" style="border:none;border-bottom:5px solid var(--primary-dark)">
      <span class="square" style="border-radius:50%;width:54px;height:54px;background:var(--primary);color:#fff;font-size:24px;font-weight:900">${esc([...name][0].toUpperCase())}</span>
      <span class="grow"><span style="display:block;font-size:21px;font-weight:900">${esc(name)}</span>
      <span class="muted">${esc(district)} · ${langName}</span></span>
    </div>
    ${steps ? `<div style="display:flex;gap:12px">
      ${countCard(rules.papers.length, tr("signup.papersCount", "papers to look at"), "background:var(--accent);border-bottom:5px solid var(--accent-dark);color:var(--accent-ink)")}
      ${countCard(steps.length, tr("signup.stepsCount", "steps, in order"), "background:#fff;border-bottom:5px solid var(--primary-dark);color:var(--primary)")}
    </div>` : ""}
    <div class="spacer"></div>
    <a class="btn-main" href="#/home">${tr("signup.open", "Open my Docket")} ${icon(ICONS.arrow, 22, 3)}</a>
  </div>`;
  sessionStorage.removeItem("docket.draft");
}

// Picks which sign-up screen to draw from the URL.
export async function render(container, params) {
  const screens = { name: nameStep, dob: dobStep, place: placeStep, phone: phoneStep, ready: readyStep };
  if (params.step === "ask") return askStep(container, Number(params.index));
  return screens[params.step](container);
}
