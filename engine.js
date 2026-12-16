// Docket rules engine. Pure functions: no HTML here, only logic. Judges: start reading here.

let cached = null;

// Downloads data/rules.json once and remembers it.
export async function loadRules() {
  if (!cached) {
    const response = await fetch("data/rules.json");
    if (!response.ok) throw new Error("Could not load rules");
    cached = await response.json();
  }
  return cached;
}

// Finds one paper by its id.
function findPaper(rules, id) {
  return rules.papers.find((paper) => paper.id === id);
}

// Decides the status of one paper from the person's answers and ticks.
function evaluatePaper(paper, answers, ticks) {
  const failed = [];
  const unknown = [];
  for (const rule of paper.conditions || []) {
    const answer = answers[rule.questionId];
    const reason = { questionId: rule.questionId, verified: rule.verified };
    if (answer === undefined) unknown.push(reason);
    else if (answer !== rule.mustBe) failed.push(reason);
  }
  if (failed.length) return { paperId: paper.id, status: "not_eligible", reasons: failed };
  if (unknown.length) return { paperId: paper.id, status: "unknown", reasons: unknown };
  const waiting = (paper.needs || []).some((id) => !ticks[id]);
  return { paperId: paper.id, status: waiting ? "needs" : "ready", reasons: [] };
}

// One result per paper: ready, needs, not_eligible or unknown, with the reasons.
export function evaluate(rules, answers, ticks = {}) {
  return rules.papers.map((paper) => evaluatePaper(paper, answers, ticks));
}

// Adds a paper to the list, but only after everything it needs (recursion).
function addWithNeeds(rules, id, list, seen) {
  if (seen.has(id)) return; // already added, or a loop in the data
  seen.add(id);
  const paper = findPaper(rules, id);
  if (!paper) return;
  for (const need of paper.needs || []) addWithNeeds(rules, need, list, seen);
  list.push({ id: paper.id, name: paper.name, where: paper.where });
}

// The ordered to-do list for a paper. The first step not ticked is "next".
export function getSteps(rules, paperId, ticks = {}) {
  const list = [];
  addWithNeeds(rules, paperId, list, new Set());
  const paper = findPaper(rules, paperId);
  for (const step of paper?.then || []) list.push({ id: step.id, name: step.name, where: step.where });
  let foundNext = false;
  return list.map((step) => {
    if (ticks[step.id]) return { ...step, state: "done" };
    if (foundNext) return { ...step, state: "locked" };
    foundNext = true;
    return { ...step, state: "next" };
  });
}

// Ids of papers whose name (in any language) or aliases contain the text.
export function search(rules, text) {
  const query = text.trim().toLowerCase();
  if (!query) return [];
  return rules.papers
    .filter((paper) => !paper.sample && paper.listed !== false)
    .filter((paper) => [...Object.values(paper.name), ...(paper.aliases || [])]
      .some((word) => word.toLowerCase().includes(query)))
    .map((paper) => paper.id);
}
