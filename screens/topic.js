// Topic: what this topic is, and either its papers or what to do while we don't have them.
import { tr, pick, getRules, getJourney, linkRow, header, esc, icon, ICONS, TOPICS } from "../app.js";

// The list of papers in a topic that Docket supports.
async function paperList(topicId) {
  const rules = await getRules();
  let papers = (rules?.papers || []).filter((paper) => paper.topic === topicId && paper.listed !== false);
  if (!papers.length) {
    const sample = await getJourney();
    papers = [{ id: sample.id, name: sample.name, purpose: sample.purpose }];
  }
  return `<div class="section">
    <h2>${tr("topic.papers", "Papers you can get ready for")}</h2>
    <div class="list">${papers.map((paper) => linkRow(`#/paper/${esc(paper.id)}`, ICONS.doc, esc(pick(paper.name)), esc(pick(paper.purpose)))).join("")}</div>
  </div>`;
}

// What we show for a topic that is not built yet: the truth, and where to go instead.
function notYet() {
  return `<div class="info">${icon(ICONS.info)}<span>${tr("topic.notYetLong", "Docket does not have these papers yet. We only cover Education right now.")}</span></div>
    <div class="section">
      <h2>${tr("topic.whatNow", "What you can do now")}</h2>
      <ol class="steps">
        <li class="step"><span class="dot">1</span><span class="step-text"><b>${tr("topic.now1", "Go to your e-Sevai centre")}</b></span></li>
        <li class="step"><span class="dot">2</span><span class="step-text"><b>${tr("topic.now2", "Tell them which paper you need")}</b></span></li>
        <li class="step"><span class="dot">3</span><span class="step-text"><b>${tr("topic.now3", "Ask what to bring, the fee and how long it takes")}</b></span></li>
      </ol>
    </div>
    <div class="spacer"></div>
    <a class="btn-main" href="#/topic/education">${tr("topic.seeEducation", "See Education papers")}</a>`;
}

// Draws the page for params.topicId.
export async function render(container, params) {
  const topic = TOPICS.find((t) => t.id === params.topicId);
  if (!topic) { location.hash = "#/home"; return; }
  const content = topic.ready ? await paperList(topic.id) : notYet();
  container.innerHTML = `<div class="screen">
    ${header({ back: "#/home", title: tr(`topic.${topic.id}`, topic.name), sub: tr(`topic.${topic.id}.what`, topic.what) })}
    <div class="body">${content}</div>
  </div>`;
}
