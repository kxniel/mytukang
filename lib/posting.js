// Guided posting state: drafts (auto-saved on every change), publishing and
// matching tukang. Everything lives in localStorage (demo, no backend).
// A draft is kept per problem, so starting a second problem never deletes the first.
import { TUKANG } from "../data/tukang.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { problemById } from "../data/problems.js";
import { estimate, normalizeAnswers, answerKeys } from "./estimate.js";
import { rankNearby } from "./search.js";
import { get, set } from "./store.js";

export const STEPS = ["photo", "measure", "review"];
// The lines of the checkable summary, in screen order.
export const SUMMARY_ITEMS = ["jobType", "size", "scale", "duration", "materials", "wage", "total"];
// Lines that stay valid when a measurement changes.
const STABLE_ITEMS = ["jobType"];

const isPhoto = (v) => typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(v);

// ---- Drafts ----------------------------------------------------------------

const allDrafts = () => {
  const v = get("postDrafts", {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
};

// Repair whatever was stored: a corrupt draft must never break a screen.
const sanitize = (raw, problemId) => {
  const problem = problemById(problemId);
  if (!problem || !raw || typeof raw !== "object") return null;
  const checked = {};
  for (const k of SUMMARY_ITEMS) if (raw.checked && raw.checked[k] === true) checked[k] = true;
  return {
    problem: problem.id,
    step: STEPS.includes(raw.step) ? raw.step : STEPS[0],
    photo: isPhoto(raw.photo) ? raw.photo : null,
    answers: normalizeAnswers(problem, raw.answers),
    checked,
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0,
  };
};

export const getDraft = (problemId) => sanitize(allDrafts()[problemId], problemId);

export const saveDraft = (draft, now = Date.now()) => {
  const clean = sanitize({ ...draft, updatedAt: now }, draft?.problem);
  if (!clean) return null;
  set("postDrafts", { ...allDrafts(), [clean.problem]: clean });
  return clean;
};

// Existing draft for the problem, or a new one (saved at once, so choosing a
// problem and closing the app already leaves a draft to continue).
export const openDraft = (problemId, now = Date.now()) => {
  const problem = problemById(problemId);
  if (!problem) return null;
  return getDraft(problemId) || saveDraft({ problem: problem.id, answers: problem.defaults }, now);
};

const patch = (problemId, change, now) => {
  const d = openDraft(problemId, now);
  return d ? saveDraft({ ...d, ...change }, now) : null;
};

export const setStep = (problemId, step, now) => (STEPS.includes(step) ? patch(problemId, { step }, now) : null);

export const setPhoto = (problemId, photo, now) => patch(problemId, { photo: isPhoto(photo) ? photo : null }, now);

// Change answers. A tick on a line that depends on the answers is removed.
export const setAnswers = (problemId, values, now) => {
  const d = openDraft(problemId, now);
  if (!d) return null;
  const problem = problemById(problemId);
  const answers = normalizeAnswers(problem, { ...d.answers, ...values });
  const changed = answerKeys(problem).some((k) => answers[k] !== d.answers[k]);
  const checked = changed ? Object.fromEntries(STABLE_ITEMS.filter((k) => d.checked[k]).map((k) => [k, true])) : d.checked;
  return saveDraft({ ...d, answers, checked }, now);
};

export const setChecked = (problemId, item, on, now) => {
  if (!SUMMARY_ITEMS.includes(item)) return null;
  const d = openDraft(problemId, now);
  if (!d) return null;
  const checked = { ...d.checked };
  if (on) checked[item] = true; else delete checked[item];
  return saveDraft({ ...d, checked }, now);
};

export const clearDraft = (problemId) => {
  const rest = { ...allDrafts() };
  delete rest[problemId];
  set("postDrafts", rest);
};

export const draftProblems = () => Object.keys(allDrafts()).filter((id) => getDraft(id));

// Most recently changed draft, or null.
export const latestDraft = () =>
  draftProblems().map(getDraft).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;

export const unchecked = (draft) => SUMMARY_ITEMS.filter((k) => !draft?.checked?.[k]);

// ---- Published posts -----------------------------------------------------

export const getPosts = () => {
  const v = get("posts", []);
  return Array.isArray(v) ? v : [];
};

export const getPost = (id) => getPosts().find((p) => p.id === id) || null;

// Publish the draft once every summary line is ticked. Returns the post, or
// null (nothing is saved and the draft stays). The estimate is a snapshot.
export const publish = (problemId, now = Date.now()) => {
  const draft = getDraft(problemId);
  const problem = problemById(problemId);
  if (!draft || !problem || unchecked(draft).length) return null;
  const post = {
    id: "j" + Math.floor(now).toString(36),
    problem: problem.id,
    answers: draft.answers,
    photo: draft.photo,
    estimate: estimate(problem, draft.answers),
    status: "open",
    createdAt: now,
  };
  set("posts", [post, ...getPosts().filter((p) => p.id !== post.id)]);
  clearDraft(problemId);
  return post;
};

// ---- Matching ------------------------------------------------------------

// Tukang with at least one skill the problem needs, nearest and best first.
export const matchTukang = (problem, list = TUKANG, city = DEMO_HOMEOWNER.city) =>
  rankNearby(list.filter((x) => x.skills.some((s) => problem.skills.includes(s))), city);
