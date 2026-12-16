// Fill the form: copy each detail into the government form, one box at a time.
import { tr, store, header, speak, esc, icon, ICONS } from "../app.js";

// The six boxes, filled from the saved profile.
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

// The two date formats, shown only on the birthday box.
function formatChoices(isoDate) {
  return `<div class="section">
    <h2>${tr("copy.formWants", "How does the form want the date?")}</h2>
    <div class="choices">
      <button class="choice${isoDate ? "" : " on"}" id="dmy">dd/mm/yyyy</button>
      <button class="choice${isoDate ? " on" : ""}" id="iso">yyyy-mm-dd</button>
    </div>
  </div>`;
}

// Copy + Skip before copying, Next after.
function buttons(state) {
  if (state.copied) return `<p class="center strong" style="color:var(--done)">${tr("copy.copied", "Copied. Paste it in the form, then come back.")}</p>
    <button class="btn-main" id="next">${tr("copy.next", "Next box")}</button>`;
  return `<button class="btn-main" id="copy">${icon(ICONS.copy, 20)}${tr("copy.copy", "Copy")}</button>
    <button class="btn-text" id="next">${tr("copy.skip", "Skip this box")}</button>`;
}

// The screen after the last box.
function finished(container, params, restart) {
  container.innerHTML = `<div class="screen">
    ${header({ back: `#/paper/${esc(params.paperId)}`, title: tr("copy.doneTitle", "That was the last box"), sub: tr("copy.doneSub", "Read the form once more before you send it") })}
    <div class="body">
      <div class="spacer"></div>
      <div class="stack">
        <a class="btn-main" href="#/papers">${tr("copy.tick", "Tick off your papers")}</a>
        <button class="btn-text" id="again">${tr("copy.again", "Start again from the first box")}</button>
      </div>
    </div>
  </div>`;
  container.querySelector("#again").addEventListener("click", restart);
}

// Draws one box and attaches the buttons. state = { index, copied, isoDate, error }
function draw(container, params, state) {
  const fields = getFields(state.isoDate);
  const redraw = (changes) => draw(container, params, { ...state, error: "", ...changes });
  if (state.index >= fields.length) return finished(container, params, () => redraw({ index: 0, copied: false }));
  const field = fields[state.index];
  const listen = `<button class="head-btn" id="listen">${icon(ICONS.sound, 20)}${tr("common.listen", "Listen")}</button>`;
  container.innerHTML = `<div class="screen">
    ${header({
      back: `#/paper/${esc(params.paperId)}`, right: listen, title: tr("copy.title", "Fill the form"),
      extra: `<div class="row"><div class="progress"><div style="width:${((state.index + 1) / fields.length) * 100}%"></div></div>
        <span>${state.index + 1} ${tr("common.of", "of")} ${fields.length}</span></div>`,
    })}
    <div class="body">
      <div class="card center" style="padding:24px 16px">
        <span class="muted">${tr("copy.formSays", "Find this box on the form")}</span>
        <b class="strong">${esc(field.label)}</b>
        <div style="font-size:28px;font-weight:600;line-height:1.2;overflow-wrap:anywhere;background:var(--primary-tint);color:var(--primary-dark);border-radius:12px;padding:16px 8px">${esc(field.value || tr("copy.empty", "Not filled yet"))}</div>
      </div>
      ${field.isDate ? formatChoices(state.isoDate) : ""}
      <div class="section">
        <h2>${tr("copy.how", "How it works")}</h2>
        <ol class="steps">
          <li class="step"><span class="dot">1</span><span class="step-text">${tr("copy.step1", "Tap Copy")}</span></li>
          <li class="step"><span class="dot">2</span><span class="step-text">${tr("copy.step2", "Open the government form")}</span></li>
          <li class="step"><span class="dot">3</span><span class="step-text">${tr("copy.step3", "Press and hold the box, then tap Paste")}</span></li>
        </ol>
      </div>
      <div class="spacer"></div>
      <div class="stack"><div class="error center" role="alert">${esc(state.error || "")}</div>${buttons(state)}</div>
    </div>
  </div>`;

  const on = (selector, action) => container.querySelector(selector)?.addEventListener("click", action);
  on("#listen", () => speak(field.label));
  on("#dmy", () => redraw({ isoDate: false, copied: false }));
  on("#iso", () => redraw({ isoDate: true, copied: false }));
  on("#next", () => redraw({ index: state.index + 1, copied: false }));
  on("#copy", async () => {
    if (!field.value) return redraw({ error: tr("copy.nothing", "There is nothing saved for this box. Add it in Me, then My details.") });
    try {
      await navigator.clipboard.writeText(field.value);
      redraw({ copied: true });
    } catch {
      redraw({ error: tr("copy.failed", "Could not copy. Press and hold the text to copy it.") });
    }
  });
}

// Entry point for the router. Starts at the first box.
export function render(container, params) {
  draw(container, params, { index: 0, copied: false, isoDate: false });
}
