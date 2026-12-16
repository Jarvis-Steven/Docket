// Topic: the list of papers inside one topic (for now, Education).
import { tr, pick, getRules, esc, icon, ICONS } from "../app.js";

const samplePapers = [
  { id: "no_graduate_cert", topic: "education", name: { en: "No Graduate certificate" }, purpose: { en: "Tuition fee concession" }, sample: true },
];

// One paper in the list. Tapping it opens the paper page.
function paperCard(paper) {
  return `<a class="card" href="#/paper/${esc(paper.id)}">
    <span class="square">${icon(ICONS.doc)}</span>
    <span class="grow" style="display:flex;flex-direction:column;gap:4px">
      <span style="font-size:19px;font-weight:900;line-height:1.2">${esc(pick(paper.name))}</span>
      <span class="muted">${esc(pick(paper.purpose))}</span>
      ${paper.sample ? `<span class="chip-unknown">${tr("common.sample", "Sample")}</span>` : ""}
    </span>
    <span style="color:var(--primary);display:flex">${icon(ICONS.arrow, 24, 3)}</span>
  </a>`;
}

// Draws the header and the papers that belong to params.topicId.
export async function render(container, params) {
  const rules = await getRules();
  const all = rules?.papers || samplePapers;
  const papers = all.filter((paper) => paper.topic === params.topicId);
  const topic = rules?.topics?.find((t) => t.id === params.topicId);
  const title = topic ? pick(topic.name) : tr(`topic.${params.topicId}`, params.topicId === "education" ? "Education" : params.topicId);

  container.innerHTML = `<div class="screen">
    <div class="top-block round"><span class="blob"></span>
      <a class="icon-btn" href="#/home" aria-label="${tr("common.back", "Back")}">${icon(ICONS.back, 24, 3)}</a>
      <div class="row" style="gap:14px">
        <span class="square" style="width:64px;height:64px;border-radius:20px;background:#fff">${icon(ICONS.cap, 36, 2)}</span>
        <div><h1 style="font-size:26px">${esc(title)}</h1>
        <div style="color:var(--primary-tint)">${tr("topic.pick", "Pick the paper you need")}</div></div>
      </div>
    </div>
    <div class="body">
      ${papers.map(paperCard).join("") || `<div class="info white">${tr("topic.empty", "No papers here yet. Ask at your e-Sevai centre.")}</div>`}
    </div>
  </div>`;
}
