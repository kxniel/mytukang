// Guided posting (revised, spec .kiro/specs/guided-posting/): the draft
// (auto-saved on every tap), the rules (steps, Three-Question Test, survey,
// Borongan, photo), publishing to Orders, and matching tukang.
// Rules are pure functions of a draft; storage helpers sit below them.
import { TUKANG } from "../data/tukang.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { PLACES } from "../data/places.js";
import { SAMPLE_JOBS } from "../data/sample-jobs.js";
import { TRADES } from "../data/trades.js";
import {
  PACKAGES, JOBS, REDIRECTS, CONDITIONS, CONDITION_EXTRA, DESIGNS, ROOMS, FLOORS, MATERIAL_TIERS,
  PAY_SYSTEMS, TEAM_SIZES, WINDOWS, ACCESS, LOCATIONS, MEALS, EXTRAS, jobById, materialKey,
} from "../data/catalog.js";
import { PRICES, TIERS } from "../data/prices.js";
import { AHSP } from "../data/ahsp.js";
import { estimateAhsp } from "./pricing/engine.js";
import { previewMoney } from "./escrow/deposit.js";
import { POSTING } from "./config.js";
import { estimateJob, normalizeSize } from "./estimate.js";
import {
  WHOLE_HOUSE, WHOLE_HOUSE_JOBS, classify, workClassInput, sealPost, checkSave, recalcEntry, pendingMismatch, PARTIES, sameRecord,
} from "./work-class/index.js";
import { rankNearby, normalize } from "./search.js";
import { addDays, isoDay } from "./booking.js";
import { isOff } from "./availability.js";
import { get, set, del } from "./store.js";

// One decision per screen (spec role-clarity B1): room / floor, date / arrival
// time, access / location and meals / survey are separate screens.
export const ALL_STEPS = ["package", "reno", "trade", "job", "type", "photo", "room", "floor", "size", "condition",
  "material", "design", "pay", "team", "schedule", "time", "access", "location", "meals", "survey", "review"];
export const RENO_KEYS = ["structure", "addFloor", "large", "oneRoom"];
const YES_NO = ["yes", "no", "unknown"];

const isPhoto = (v) => typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(v);
const pick = (v, list) => (list.includes(v) ? v : null);
const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// ---- Dates (A6.10): tomorrow .. today + scheduleMaxDays ---------------------

export const dateRange = (now = Date.now()) => {
  const today = isoDay(now);
  return { min: addDays(today, 1), max: addDays(today, POSTING.scheduleMaxDays) };
};

export const dateChips = (now = Date.now()) => {
  const { min } = dateRange(now);
  return Array.from({ length: POSTING.dateChips }, (_, i) => addDays(min, i));
};

export const validDate = (v, now = Date.now()) => {
  if (v === "flex") return true;
  const { min, max } = dateRange(now);
  return isIso(v) && v >= min && v <= max;
};

// ---- Rules (pure) ---------------------------------------------------------

export const conditionsOf = (job) => (job ? [...CONDITIONS[job.trade], ...CONDITION_EXTRA] : []);
export const typesOf = (job) => (job ? (job.types.length > 1 ? [...job.types, "unknown"] : job.types) : []);
// A job with one work type needs no question.
export const effectiveType = (d) => {
  const job = jobById(d?.job);
  if (!job) return null;
  return job.types.length === 1 ? job.types[0] : d.type;
};

export const estimateFor = (d) => {
  const job = jobById(d?.job);
  return job ? estimateJob(job, { size: d.size, floor: d.floor, materials: d.materials, team: d.team }) : null;
};

export const effectiveTeam = (d) => estimateFor(d)?.team ?? null;

// AHSP estimate for a mapped job (spec .kiro/specs/ahsp-estimate/), or null:
// the job then keeps the demo estimate. team: override for the team step.
export const ahspFor = (d, { now = Date.now(), team, ahsp = AHSP } = {}) => {
  const job = jobById(d?.job);
  if (!job) return null;
  return estimateAhsp(job, d, {
    ahsp, prices: PRICES, tukang: TUKANG, team: team ?? effectiveTeam(d), today: isoDay(now),
  });
};

// Tier of the AHSP breakdown: the chosen one, else the first material answer, else standard.
export const ahspTierOf = (d) => {
  if (TIERS.includes(d?.ahspTier)) return d.ahspTier;
  return Object.values(d?.materials || {}).find((v) => TIERS.includes(v)) || "standard";
};

// What the homeowner would pay for a draft / a published job (Keputusan Final
// v1.1 A-01, A-05; the booking screen is authoritative). null when the job has
// no AHSP basis: its price is NOT yet verified (DB-01) and it cannot be booked;
// the demo estimate is never shown as a price.
export const draftMoney = (d, x = ahspFor(d)) => (x ? previewMoney(x, d.pay, ahspTierOf(d)) : null);
export const draftTotal = (d, x = ahspFor(d)) => draftMoney(d, x)?.buyerPrice ?? null;
export const postMoney = (p) => (p?.ahsp ? previewMoney(p.ahsp.result, p.answers.pay, p.ahsp.tier) : null);
export const postTotal = (p) => postMoney(p)?.buyerPrice ?? null;

// Room answers for a job: "whole_house" only for whole-house painting jobs,
// never in Renovasi (One Room, One Floor). Spec work-class C2.
export const roomsOf = (job, pkg) => (job && WHOLE_HOUSE_JOBS.includes(job.id) && pkg !== "renovation" ? [...ROOMS, WHOLE_HOUSE] : ROOMS);

// Work class of a draft (spec .kiro/specs/work-class/): computed by
// lib/work-class/ from the answers, the AHSP estimate (mapped jobs) or the
// demo productivity figures, for the team the estimate uses. null = no job yet.
export const workClassFor = (d, { now = Date.now() } = {}) => {
  const job = jobById(d?.job);
  if (!job) return null;
  const e = estimateFor(d);
  return classify(workClassInput(job, d, { x: ahspFor(d, { now, team: e.team }), e }));
};

// Meals and survey are asked for medium and heavy jobs only (the class comes
// only from lib/work-class/).
export const needsMeals = (d) => {
  const wc = workClassFor(d);
  return Boolean(wc) && wc.class !== "light";
};

// Three-Question Test + One Room, One Floor (Renovasi only).
export const renoOutcome = (d) => {
  const r = d?.reno || {};
  // ONE yes (or "no" on One Room, One Floor) refers at once, even before the rest is answered.
  if (["structure", "addFloor", "large"].some((k) => r[k] === "yes") || r.oneRoom === "no") return "refer";
  if (RENO_KEYS.some((k) => !r[k])) return "incomplete";
  return "ok";
};

// Why a survey is mandatory ("owner_asked" is the homeowner's own choice).
export const surveyReasons = (d) => {
  if (!d) return [];
  const out = [];
  if (d.package === "renovation") out.push("renovation");
  if (d.package === "renovation" && RENO_KEYS.some((k) => d.reno?.[k] === "unknown")) out.push("reno_unknown");
  if (effectiveType(d) === "unknown") out.push("unknown_type");
  if (d.size?.unknown) out.push("unknown_size");
  if (d.condition === "unknown") out.push("unknown_condition");
  if (d.surveyOptIn === true) out.push("owner_asked");
  return out;
};
export const surveyMandatory = (d) => surveyReasons({ ...d, surveyOptIn: null }).length > 0;
export const surveyRequired = (d) => surveyReasons(d).length > 0;

// Photo: required for repair, replace, demolish and "don't know"; optional for install new.
export const photoRequired = (d) => Boolean(jobById(d?.job)) && effectiveType(d) !== "install";

// Borongan only when the scope is clear and measured. Never for a repair
// whose condition is unknown (an unknown condition always blocks it).
export const boronganAllowed = (d) => {
  const type = effectiveType(d);
  return Boolean(type) && type !== "unknown" && Boolean(d.size) && !d.size.unknown
    && Boolean(d.condition) && d.condition !== "unknown";
};

export const stepsFor = (d = {}) => {
  const job = jobById(d.job);
  return ALL_STEPS.filter((s) => {
    if (s === "reno") return d.package === "renovation";
    if (s === "type") return !job || job.types.length > 1;
    if (s === "material") return !job || job.materials.length > 0;
    if (s === "design") return Boolean(job?.design);
    if (s === "meals" || s === "survey") return Boolean(job) && needsMeals(d);
    return true;
  });
};

// i18n key of what is missing on a step, or "" when the step is complete.
export const stepError = (d, step) => {
  const job = jobById(d?.job);
  switch (step) {
    case "package": return d.package ? "" : "gp.err.package";
    case "reno": {
      const o = renoOutcome(d);
      return o === "incomplete" ? "gp.err.reno" : o === "refer" ? "gp.err.renoRefer" : "";
    }
    case "trade": return d.trade ? "" : "gp.err.trade";
    case "job": return job ? "" : "gp.err.job";
    case "type": return effectiveType(d) ? "" : "gp.err.type";
    case "photo": return photoRequired(d) && !d.photo ? "gp.err.photo" : "";
    case "room": return d.room ? "" : "gp.err.room";
    case "floor": return d.floor ? "" : "gp.err.floor";
    case "condition": return d.condition ? "" : "gp.err.condition";
    case "material": return job && job.materials.some((m) => !d.materials[materialKey(m)]) ? "gp.err.material" : "";
    case "design":
      if (job?.design && !d.design) return "gp.err.design";
      return (job?.extras || []).some((k) => !d[k]) ? "gp.err.extra" : "";
    case "pay":
      if (!d.pay) return "gp.err.pay";
      return d.pay === "borongan" && !boronganAllowed(d) ? "gp.err.borongan" : "";
    case "schedule": return d.date ? "" : "gp.err.schedule";
    case "time": return d.window ? "" : "gp.err.time";
    case "access": return d.access ? "" : "gp.err.access";
    case "location": return d.location ? "" : "gp.err.location";
    case "meals": return d.meals ? "" : "gp.err.meals";
    case "survey": return surveyMandatory(d) || d.surveyOptIn !== null ? "" : "gp.err.survey";
    default: return "";
  }
};

export const firstIncomplete = (d) => stepsFor(d).find((s) => s !== "review" && stepError(d, s)) || null;

// ---- Draft (mytukang:postDraft, one draft) ----------------------------------

// Repair whatever was stored: a corrupt draft must never break a screen.
export const sanitizeDraft = (raw, now = Date.now()) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const pkg = pick(raw.package, PACKAGES.map((p) => p.id));
  const trade = pick(raw.trade, TRADES.map((x) => x.id));
  let job = jobById(raw.job);
  if (job && (job.trade !== trade || (pkg && !job.packages.includes(pkg)))) job = null;
  const reno = Object.fromEntries(RENO_KEYS.map((k) => [k, pick(raw.reno?.[k], YES_NO)]));
  const materials = {};
  if (job) for (const m of job.materials) {
    const k = materialKey(m);
    const v = pick(raw.materials?.[k], MATERIAL_TIERS);
    if (v) materials[k] = v;
  }
  const d = {
    v: 2,
    step: "package",
    package: pkg,
    reno,
    trade,
    job: job ? job.id : null,
    type: job && job.types.length > 1 ? pick(raw.type, typesOf(job)) : null,
    photo: isPhoto(raw.photo) ? raw.photo : null,
    room: pick(raw.room, roomsOf(job, pkg)),
    floor: pick(raw.floor, FLOORS),
    size: job ? normalizeSize(job, raw.size) : null,
    condition: job ? pick(raw.condition, conditionsOf(job)) : null,
    materials,
    design: job?.design ? pick(raw.design, DESIGNS[job.design]) : null,
    cornice: job?.extras?.includes("cornice") ? pick(raw.cornice, EXTRAS.cornice) : null,
    surface: job?.extras?.includes("surface") ? pick(raw.surface, EXTRAS.surface) : null,
    ahspTier: pick(raw.ahspTier, TIERS),
    pay: pick(raw.pay, PAY_SYSTEMS),
    team: pick(raw.team, TEAM_SIZES),
    date: validDate(raw.date, now) ? raw.date : null,
    window: pick(raw.window, WINDOWS),
    access: pick(raw.access, ACCESS),
    location: pick(raw.location, LOCATIONS),
    meals: pick(raw.meals, MEALS),
    surveyOptIn: typeof raw.surveyOptIn === "boolean" ? raw.surveyOptIn : null,
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0,
  };
  // Borongan is cleared (to be answered again) once the scope is no longer clear.
  if (d.pay === "borongan" && !boronganAllowed(d)) d.pay = null;
  d.step = pick(raw.step, stepsFor(d)) || "package";
  return d;
};

export const getDraft = (now = Date.now()) => sanitizeDraft(get("postDraft"), now);

export const saveDraft = (draft, now = Date.now()) => {
  const clean = sanitizeDraft({ ...draft, updatedAt: now }, now);
  if (!clean) return null;
  set("postDraft", clean);
  return clean;
};

// The draft, or a new one saved at once (closing the app keeps it).
export const openDraft = (now = Date.now()) => getDraft(now) || saveDraft({ step: "package" }, now);

// Apply answers. A new trade clears the job; a new job resets the job answers.
export const answer = (changes = {}, now = Date.now()) => {
  const d = openDraft(now);
  const next = { ...d, ...changes };
  for (const k of ["size", "materials", "reno"]) if (changes[k]) next[k] = { ...(d[k] || {}), ...changes[k] };
  if ("trade" in changes && changes.trade !== d.trade && !("job" in changes)) next.job = null;
  if (next.job !== d.job) Object.assign(next, { type: null, condition: null, materials: {}, design: null, cornice: null, surface: null, size: null, team: null, pay: null });
  return saveDraft(next, now);
};

export const setStep = (step, now = Date.now()) => {
  const d = openDraft(now);
  return stepsFor(d).includes(step) ? saveDraft({ ...d, step }, now) : d;
};

export const clearDraft = () => del("postDraft");

// The draft worth continuing (a package was chosen), or null.
export const latestDraft = (now = Date.now()) => {
  const d = getDraft(now);
  return d && d.package ? d : null;
};

// ---- Published jobs (mytukang:jobPosts) -------------------------------------

export const POST_STATUSES = ["survey_needed", "survey_scheduled", "open"];

const storedPosts = () => {
  const v = get("jobPosts", []);
  return Array.isArray(v) ? v.filter((p) => p && p.v === 2 && jobById(p.job) && POST_STATUSES.includes(p.status)) : [];
};

// Work class of a stored job, from its stored answers and estimate snapshot.
// size: a corrected size (field mismatch); the stored team is kept.
const classOfPost = (p, size = p.answers.size, now = Date.now()) => {
  const job = jobById(p.job);
  const a = { ...p.answers, size };
  const team = p.answers.team ?? p.estimate?.team;
  const e = estimateJob(job, { size, floor: a.floor, materials: a.materials, team });
  const x = size === p.answers.size && p.ahsp ? p.ahsp.result : ahspFor({ ...a, job: p.job }, { now, team: e.team });
  return classify(workClassInput(job, a, { x, e }));
};

// Older jobs (published before P5) get their class once, recorded as "legacy" (E5).
const migrate = (list, now = Date.now()) => {
  let changed = false;
  const out = list.map((p) => {
    if (p.workClass) return p;
    changed = true;
    const record = classOfPost(p, p.answers.size, now);
    const next = { ...p, workClass: record, classHistory: [{ kind: "legacy", at: now, record }] };
    checkSave(p, next);
    return next;
  });
  if (changed) set("jobPosts", out);
  return out;
};

// Published jobs. The class and its history are sealed (read-only, frozen).
export const getPosts = () => migrate(storedPosts()).map(sealPost);

export const getPost = (id) => getPosts().find((p) => p.id === id) || null;

// Every write goes through the lock: a changed class without a system
// recalculation throws WorkClassLockedError and nothing is saved.
const savePost = (post) => {
  const list = migrate(storedPosts());
  checkSave(list.find((p) => p.id === post.id) || null, post);
  set("jobPosts", [post, ...list.filter((p) => p.id !== post.id)]);
  return sealPost(JSON.parse(JSON.stringify(post)));
};

// Publish once every step is complete and the job is not referred. Returns
// the post, or null (nothing saved, the draft stays). The estimate is a snapshot.
// The job record built from a complete draft (pure; publish stores it).
// The class is computed here, by the system only, and locked on the job.
export const buildPost = (d, { now = Date.now(), id = "j" + Math.floor(now).toString(36) } = {}) => {
  const reasons = surveyReasons(d);
  const required = reasons.length > 0;
  const estimate = estimateFor(d);
  const x = ahspFor(d, { now });
  const workClass = workClassFor(d, { now });
  return {
    id,
    v: 2,
    package: d.package,
    trade: d.trade,
    job: d.job,
    answers: {
      type: effectiveType(d), room: d.room, floor: d.floor, size: d.size, condition: d.condition,
      materials: d.materials, design: d.design, cornice: d.cornice, surface: d.surface, pay: d.pay, team: estimate.team,
      date: d.date, window: d.window, access: d.access, location: d.location, meals: d.meals,
    },
    photo: d.photo,
    estimate,
    // AHSP snapshot (mapped jobs only): the breakdown on the day of publishing.
    ahsp: x ? { result: x, tier: ahspTierOf(d) } : null,
    survey: { required, reasons, fee: required ? POSTING.surveyFeeRupiah : 0, status: required ? "pending" : "none" },
    status: required ? "survey_needed" : "open",
    workClass,
    classHistory: [{ kind: "publish", at: now, record: workClass }],
    createdAt: now,
  };
};

export const publish = (now = Date.now()) => {
  const d = getDraft(now);
  if (!d || firstIncomplete(d)) return null;
  if (d.package === "renovation" && renoOutcome(d) !== "ok") return null;
  const post = savePost(buildPost(d, { now }));
  clearDraft();
  return post;
};

// Sample open jobs of sample homeowners for tukang mode (spec role-clarity A7).
// Built on the fly from data/sample-jobs.js, never stored, never the account's
// own posts. Each carries its place (job location) and the sample owner.
export const samplePosts = (now = Date.now(), list = SAMPLE_JOBS) => list.map((s) => {
  const d = sanitizeDraft({ ...s.answers, date: addDays(isoDay(now), s.inDays) }, now);
  return sealPost({ ...buildPost(d, { now, id: s.id }), place: s.place, owner: s.owner, sample: true });
});

// Survey simulation: pay in advance -> scheduled; done -> the job is open for booking.
export const paySurvey = (id, now = Date.now()) => {
  const p = getPost(id);
  if (!p || p.survey.status !== "pending") return null;
  return savePost({ ...p, status: "survey_scheduled", survey: { ...p.survey, status: "scheduled", paidAt: now } });
};

export const finishSurvey = (id, now = Date.now()) => {
  const p = getPost(id);
  if (!p || p.survey.status !== "scheduled") return null;
  return savePost({ ...p, status: "open", survey: { ...p.survey, status: "done", doneAt: now } });
};

// Booking from a job is blocked until its mandatory survey is done.
// A job can be booked only with an AHSP price basis (DB-01: no demo
// fallback) and after a mandatory survey.
export const isPriced = (post) => Boolean(post?.ahsp);
export const canBook = (post) => !post || (isPriced(post) && (!post.survey?.required || post.survey.status === "done"));

// ---- Field mismatch (spec work-class F1-F4, SIMULASI) -------------------------

// The size the class was last computed from: the latest corrected size, else the posted one.
export const currentSize = (post) => {
  const r = [...(post?.classHistory || [])].reverse().find((h) => h.kind === "recalc");
  return r ? r.changes.find((c) => c.field === "size").to : post?.answers.size;
};

export { pendingMismatch };

// Work continues (booking allowed) only when the survey rule allows it and
// both parties have seen the latest recalculation.
export const canContinue = (post) => canBook(post) && !pendingMismatch(post);

// The tukang reports that the site differs: a photo and the corrected size.
// The system recalculates and appends the change to the history (never a
// silent overwrite). Returns the saved post, or null when the report is invalid.
export const reportMismatch = (id, { photo, size } = {}, now = Date.now()) => {
  const p = getPost(id);
  if (!p || !isPhoto(photo) || pendingMismatch(p)) return null;
  const job = jobById(p.job);
  const before = currentSize(p);
  const after = normalizeSize(job, { ...size, unknown: false });
  if (sameRecord(normalizeSize(job, before), after) && !before?.unknown) return null;
  const to = classOfPost(p, after, now);
  // In-app camera photo with a time + GPS stamp (anti-fraud.md); the GPS is the
  // demo address of the job (labelled "demo" on screen).
  const place = PLACES[DEMO_HOMEOWNER.place] || { lat: 0, lng: 0 };
  const entry = { ...recalcEntry(p.workClass, to, { at: now, photo, sizeFrom: before, sizeTo: after }), gps: { lat: place.lat, lng: place.lng } };
  return savePost({ ...p, workClass: to, classHistory: [...p.classHistory, entry] });
};

// One party confirms they have seen the old class, the new class and what changed.
export const seeMismatch = (id, party, now = Date.now()) => {
  const p = getPost(id);
  const m = p && pendingMismatch(p);
  if (!m || !PARTIES.includes(party) || m.seen[party]) return null;
  return savePost({ ...p, classHistory: [...p.classHistory, { kind: "seen", at: now, ref: m.ref, party }] });
};

// ---- Matching and search ----------------------------------------------------

// Tukang with a skill the job needs, nearest and best first, never one who is Libur.
export const matchTukang = (job, list = TUKANG, city = DEMO_HOMEOWNER.city, off = isOff) =>
  rankNearby(list.filter((x) => x.skills.some((s) => job.skills.includes(s)) && !off(x)), city);

// Open jobs a tukang could do (tukang mode, Permintaan).
export const postsForTukang = (tukang, posts = samplePosts()) =>
  posts.filter((p) => jobById(p.job).skills.some((s) => tukang.skills.includes(s)));

// Job search on the job screen: every word must match. textOf(id) gives the
// translated text, so this stays independent of the language. Redirects are
// always searched, so "atap bocor" never ends in a Phase 1 job.
export const searchJobs = (query, { pkg = null, jobText, redirectText }) => {
  const words = normalize(query).split(" ").filter(Boolean);
  const hit = (text) => words.length > 0 && words.every((w) => normalize(text).includes(w));
  return {
    jobs: JOBS.filter((j) => (!pkg || j.packages.includes(pkg)) && hit(jobText(j.id))),
    redirects: REDIRECTS.filter((r) => r.show && hit(redirectText(r.id))),
  };
};
