// Copy into the form, one field at a time. Layout from the design canvas.
import { tr, store, speak, esc, icon, ICONS, mascot } from "../app.js";

// The six fields, filled from the saved profile.
function getFields(isoDate) {
  const p = store.getProfile() || {};
  const [y, m, d] = (p.dob || "--").split("-");
  return [
    { label: tr("copy.applicant_name", "Applicant Name"), value: p.name },
    { label: tr("copy.father_name", "Father's Name"), value: p.father },
    { label: tr("copy.dob", "Date of Birth"), value: p.dob && (isoDate ? p.dob : `${d}/${m}/${y}`), isDate: true },
    { label: tr("copy.mobile", "Mobile Number"), value: p.mobile },
    { label: tr("copy.district", "District"), value: p.district },
    { label: tr("copy.pin", "PIN Code"), value: p.pin },
  ];
}

// The two date format choices, shown only on the birthday field.
function formatButtons(isoDate) {
  const style = (on) => `flex:1;min-height:50px;border-radius:14px;border:2px solid ${on ? "#0B6E63" : "#DDE6E4"};border-bottom-width:5px;background:${on ? "#D9F2EE" : "#fff"};font-weight:900;cursor:pointer`;
  return `<div class="muted">${tr("copy.formWants", "The form wants")}</div>
    <div style="display:flex;gap:10px">
      <button id="dmy" style="${style(!isoDate)}">dd/mm/yyyy</button>
      <button id="iso" style="${style(isoDate)}">yyyy-mm-dd</button>
    </div>`;
}

// Skip + Copy before copying, then the green message + Next after.
function buttons(copied) {
  if (copied) return `<div class="info" style="background:var(--primary-tint);color:var(--primary-dark);font-size:19px;font-weight:900">${icon(ICONS.check, 32, 3.6)}${tr("copy.copied", "Copied! Now paste it in the form.")}</div>
    <button class="btn-main" id="next">${tr("copy.next", "Next")}</button>`;
  return `<div style="display:flex;gap:10px">
    <button class="btn-plain" id="next" style="flex:0 0 104px">${tr("copy.skip", "Skip")}</button>
    <button class="btn-main" id="copy" style="flex:1">${tr("copy.copy", "Copy")}</button>
  </div>`;
}

// The teal top: close button, progress and the name of the field on the form.
function top(state, label, total, paperId) {
  return `<div class="top-block tall"><span class="blob" style="top:60px"></span>
    <div class="steps-bar">
      <a class="icon-btn" href="#/paper/${esc(paperId)}" aria-label="${tr("common.close", "Close")}">${icon(ICONS.close, 24, 3)}</a>
      <div class="progress"><div style="width:${((state.index + (state.copied ? 1 : 0)) / total) * 100}%"></div></div>
      <span>${state.index + 1}/${total}</span>
    </div>
    <div class="ask">${mascot(86)}
      <div class="bubble">
        <div class="grow" style="position:relative"><div class="muted">${tr("copy.formSays", "On the form it says")}</div>
        <h1 style="font-size:23px">${esc(label)}</h1></div>
        <button class="listen" aria-label="${tr("common.listen", "Listen")}">${icon(ICONS.sound, 22, 2.6)}</button>
      </div>
    </div>
  </div>`;
}

// Draws one field and attaches the buttons. state = { index, copied, isoDate }
function draw(container, params, state) {
  const fields = getFields(state.isoDate);
  const field = fields[state.index];
  const value = field.value || tr("copy.empty", "Not filled yet");
  container.innerHTML = `<div class="screen teal">${top(state, field.label, fields.length, params.paperId)}
    <div class="sheet" style="gap:16px">
      <div class="muted">${tr("copy.willCopy", "This is what we will copy")}</div>
      <div style="border:3px dashed var(--primary);background:var(--primary-tint);border-radius:20px;padding:24px 12px;text-align:center;font-size:32px;font-weight:900;line-height:1.15;overflow-wrap:anywhere">${esc(value)}</div>
      ${field.isDate ? formatButtons(state.isoDate) : ""}
      <div class="spacer"></div>
      <div class="info" style="justify-content:space-around;text-align:center">
        <span>1. ${tr("copy.step1", "Tap Copy")}</span>${icon(ICONS.arrow, 18, 3)}
        <span>2. ${tr("copy.step2", "Open the form")}</span>${icon(ICONS.arrow, 18, 3)}
        <span>3. ${tr("copy.step3", "Tap the box, paste")}</span>
      </div>
      ${buttons(state.copied)}
    </div>
  </div>`;

  const redraw = (changes) => draw(container, params, { ...state, ...changes });
  const on = (selector, action) => container.querySelector(selector)?.addEventListener("click", action);
  on(".listen", () => speak(field.label));
  on("#dmy", () => redraw({ isoDate: false, copied: false }));
  on("#iso", () => redraw({ isoDate: true, copied: false }));
  on("#next", () => redraw({ index: (state.index + 1) % fields.length, copied: false }));
  on("#copy", async () => {
    if (!field.value) return;
    try { await navigator.clipboard.writeText(field.value); redraw({ copied: true }); }
    catch { alert(tr("copy.failed", "Could not copy. Press and hold the text to copy it.")); }
  });
}

// Entry point for the router. Starts at the first field.
export function render(container, params) {
  draw(container, params, { index: 0, copied: false, isoDate: false });
}
