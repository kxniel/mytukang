// Completion and handover screen (design.md screen 17; spec completion-review
// A-E). By escrow state: HELD = before photos + start; IN_PROGRESS = after
// photos side by side, result checklist, note, submit; SUBMITTED = the
// homeowner checks the same list and the pairs, then confirms (digital
// handover) or raises a dispute; DISPUTED = release frozen; PAID (mockup c-full
// complete.html) = the job done, the wage passed on and the warranty retention,
// the handover record and the review entry in the sticky bar. The other party's
// part carries SIMULASI (both sides run on the demo phone, as in P7).
import { byId } from "../data/tukang.js";
import {
  getOrder, jobPhotoOf, startWorkNow, submitCompletionNow, confirmCompletionNow, raiseDisputeNow, DEMO_GPS,
  startStageNow, submitStageProofNow, confirmStageNow, negotiateNow, agreeNow,
} from "../lib/order.js";
import { hasStages, currentStage, isFunded, isPaused, moneyOf, lastStageNo } from "../lib/escrow/index.js";
import { checklistOf, canDispute, DISPUTE_REASONS, DISPUTE_PHOTOS_MAX, payoutFailed } from "../lib/completion.js";
import { payoutCard } from "../components/payout.js";
import { markReadFor, sinceAction } from "../lib/notify.js";
import { readPhoto } from "../lib/photo.js";
import { getRole } from "../lib/store.js";
import { ORDER } from "../lib/config.js";
import { pairList, checklistField, retentionCard, handoverCard, checklistRows, stampText } from "../components/handover.js";
import { line, shortTask } from "../components/scope-card.js";
import { stateTag, houseOf, whenOf, missing } from "./booking.js";
import { backLink } from "./worker.js";
import { isoDay } from "../lib/booking.js";
import { icon } from "../components/icons.js";
import { esc, rupiah, stampOf, firstName, formatDay, formatDate } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "cp.title";

const sim = () => `<span class="sim">${t("sim")}</span>`;
const me = () => (getRole() === "tukang" ? "tukang" : "owner");
// A surface title; SIMULASI marker on the other party's part.
const h2 = (title, party) => (party === me() ? `<h2>${title}</h2>` : `<div class="hrow"><h2 class="grow">${title}</h2>${sim()}</div>`);

// Unsaved form state of this screen (photos, ticks, note), per order.
const empty = (id) => ({ id, before: [], after: {}, angle: {}, checks: [], note: "", ownerChecks: [], reason: "", dphotos: [], sphotos: [], error: "", derror: "" });
let draft = empty(null);
let actedAt = 0;
const mine = (id) => (draft.id === id ? draft : (draft = empty(id)));

const preview = (src) => ({ src, at: Date.now(), gps: { ...DEMO_GPS } });
const pick = (attrs, label, cls = "btn tonal block") => `<label class="${cls} photo-pick">${icon("camera", { size: 20 })}${label}<input class="photo-input" type="file" accept="image/*" capture="environment" ${attrs}></label>`;
const err = (key) => (key ? `<p class="error" role="alert">${esc(t(key))}</p>` : "");

// ---- HELD: before photos, then start -----------------------------------------
const startCard = (o, d) => {
  const job = jobPhotoOf(o);
  const list = [...(job ? [{ ...preview(job.src), at: job.at, job: true }] : []), ...d.before.map(preview)];
  return `<section class="surface sec">
${h2(t("cp.start.title"), "tukang")}
<p class="meta">${esc(tf("cp.start.lead", { max: ORDER.beforeMax }))}</p>
${list.length ? `<ol class="pairs">${list.map((p, i) => `<li class="pair"><figure class="pair-ph"><img class="photo-preview" src="${esc(p.src)}" alt="${esc(tf("cp.beforeAlt", { n: i + 1 }))}" width="160" height="120">
<figcaption><strong>${esc(p.job ? t("cp.start.fromJob") : tf("cp.beforeAlt", { n: i + 1 }))}</strong><span>${esc(stampText(p))}</span></figcaption></figure></li>`).join("")}</ol>` : `<p class="meta with-ic">${icon("image", { size: 16 })}${t("cp.start.none")}</p>`}
${list.length < ORDER.beforeMax ? pick("data-before", t(list.length ? "cp.start.more" : "cp.start.take")) : ""}
${err(d.error)}
<button type="button" class="btn block" data-action="start">${icon("hammer", { size: 20 })}${t("cp.start.cta")}</button>
</section>`;
};

// ---- IN_PROGRESS: after photos, checklist, note --------------------------------
const submitCard = (o, d) => {
  const before = o.work?.before || [];
  const after = Object.entries(d.after).map(([beforeId, src]) => ({ beforeId, ...preview(src) }));
  const angle = (b, a) => (a ? `<label class="opt${d.angle[b.id] ? " on" : ""}"><input type="checkbox" data-angle="${esc(b.id)}"${d.angle[b.id] ? " checked" : ""}><span class="radio box">${icon("check", { size: 18 })}</span><span class="body"><strong>${t("cp.sameAngle")}</strong></span></label>
${pick(`data-after="${esc(b.id)}"`, t("cp.retake"), "link photo-pick")}` : "");
  return `<section class="surface sec">
${h2(t("cp.submit.title"), "tukang")}
<p class="meta">${t("cp.submit.lead")}</p>
${pairList(before, after, { extra: angle, slot: (b) => `<div class="pair-empty">${pick(`data-after="${esc(b.id)}"`, t("cp.takeAfter"))}<span>${t("cp.sameSpot")}</span></div>` })}
<form data-submit novalidate>
${checklistField(o, d.checks)}
<label class="label" for="cp-note">${esc(tf("cp.note", { max: ORDER.text.note }))}</label>
<textarea class="input area" id="cp-note" name="note" maxlength="${ORDER.text.note}" rows="3">${esc(d.note)}</textarea>
${err(d.error)}
<button type="submit" class="btn block">${icon("send", { size: 20 })}${t("cp.submit.cta")}</button>
</form>
</section>`;
};

// ---- IN_PROGRESS, a stage before the handover (spec leaderboard-escrow B2-B5) ----
const stageHead = (o, c) => `<p class="chips-row"><span class="ctag" data-current-stage="${c.no}">${icon("layers", { size: 16 })}${esc(tf("st.name", { n: c.no, of: o.stages.length }))} · ${rupiah(c.amount)}</span></p>`;

const stageCard = (o, c, d) => {
  if (c.state === "NEGOSIASI") return negotiationCard(o, c);
  if (!c.startedAt) {
    const funded = isFunded(o, c.no);
    return `<section class="surface sec" data-stage-start="${c.no}">
${h2(esc(tf("st.startTitle", { n: c.no })), "tukang")}
${stageHead(o, c)}
<p class="meta">${t(funded ? "st.startLead" : "st.needFund")}</p>
${err(d.error)}
${funded ? `<button type="button" class="btn block" data-action="stage-start" data-n="${c.no}">${icon("hammer", { size: 20 })}${esc(tf("st.start", { n: c.no }))}</button>`
    : `<a class="btn block" href="#/escrow/${esc(o.id)}">${icon("wallet", { size: 20 })}${esc(tf("st.toFund", { n: c.no }))}</a>`}
</section>`;
  }
  if (!c.proof) return `<section class="surface sec" data-stage-proof="${c.no}">
${h2(esc(tf("st.proofTitle", { n: c.no })), "tukang")}
${stageHead(o, c)}
<p class="meta">${t("st.proofLead")}</p>
${d.sphotos.length ? `<div class="thumbs">${d.sphotos.map((src, i) => `<img class="thumb" src="${esc(src)}" alt="${esc(tf("st.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>` : ""}
${d.sphotos.length < ORDER.beforeMax ? pick("data-stage-photo", t(d.sphotos.length ? "cp.start.more" : "st.takePhoto")) : ""}
${err(d.error)}
<button type="button" class="btn block" data-action="stage-proof" data-n="${c.no}">${icon("send", { size: 20 })}${esc(tf("st.sendProof", { n: c.no }))}</button>
</section>`;
  return `<section class="surface sec" data-stage-confirm="${c.no}">
${h2(esc(tf("st.confirmTitle", { n: c.no })), "owner")}
${stageHead(o, c)}
<p class="meta">${esc(tf("st.proofSent", { when: stampOf(c.proof.at) }))}</p>
<div class="thumbs">${c.proof.photos.map((p, i) => `<img class="thumb" src="${esc(p.src)}" alt="${esc(tf("st.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>
<p class="meta">${esc(stampText(c.proof.photos[0]))}</p>
<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("cp.autoAt", { when: stampOf(c.autoReleaseAt) }))}</p>
${err(d.error)}
<button type="button" class="btn block" data-action="stage-confirm" data-n="${c.no}">${icon("circle-check", { size: 20 })}${esc(tf("st.confirm", { n: c.no, amount: rupiah(c.amount) }))}</button>
<p class="meta">${esc(tf("st.confirmNoteRet", { pct: ORDER.retentionPct }))}</p>
<button type="button" class="btn quiet block" data-action="negotiate" data-n="${c.no}">${icon("message-circle", { size: 20 })}${t("cp.neg.open")}</button>
</section>`;
};

// Direct settlement (§3.13): the inspection timer pauses for up to 7 days.
const negotiationCard = (o, c) => `<section class="surface sec" data-negotiation="${c.no}">
<h2>${esc(tf("cp.neg.title", { n: c.no }))}</h2>
<p class="meta">${esc(tf("cp.neg.lead", { until: stampOf(c.negotiation.until) }))}</p>
<button type="button" class="btn block" data-action="agree" data-n="${c.no}">${icon("circle-check", { size: 20 })}${t("cp.neg.agree")}</button>
</section>`;

const pausedLine = (o) => (isPaused(o, Date.now()) ? `<p class="meta with-ic" role="status" data-paused>${icon("triangle-alert", { size: 16 })}${esc(tf("co.paused", { when: stampOf(o.pause.until) }))}</p>` : "");

const workCardOf = (o, d) => {
  const parked = hasStages(o) ? o.stages.filter((s) => s.no < o.stages.length && s.state === "NEGOSIASI").map((s) => negotiationCard(o, s)).join("") : "";
  const c = hasStages(o) ? currentStage(o) : null;
  if (c && (!c.startedAt || c.no < o.stages.length)) return `${pausedLine(o)}${parked}${stageCard(o, c, d)}`;
  return `${pausedLine(o)}${parked}${c && o.stages.length > 1 ? `<p class="chips-row"><span class="ctag">${icon("layers", { size: 16 })}${esc(tf("st.last", { n: c.no, of: o.stages.length }))}</span></p>` : ""}${submitCard(o, d)}`;
};

// ---- SUBMITTED: the homeowner checks and signs --------------------------------
const checkCard = (o, d) => {
  const c = o.completion;
  return `<section class="surface sec">
${h2(t("cp.check.title"), "owner")}
<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("cp.autoAt", { when: stampOf(c.autoReleaseAt) }))}</p>
${pairList(o.work?.before || [], c.after)}
<h3>${t("cp.check.note")}</h3>
<p class="callout">${esc(c.note)}</p>
<form data-confirm-form novalidate>
${checklistField(o, d.ownerChecks, { name: "ocheck" })}
${err(d.error)}
<button type="submit" class="btn block">${icon("circle-check", { size: 20 })}${t("cp.check.cta")}</button>
</form>
<p class="meta">${esc(tf("cp.check.after", { pct: ORDER.retentionPct }))}</p>
</section>`;
};

const disputeForm = (o, d) => `<details class="surface sec dispute-new"${d.derror || d.dphotos.length || d.reason ? " open" : ""}>
<summary><strong>${t("cp.dp.open")}</strong></summary>
<form data-dispute novalidate>
<p class="meta">${t("cp.dp.lead")}</p>
<fieldset class="group"><legend><h3>${t("cp.dp.reason")}</h3></legend>
${DISPUTE_REASONS.map((r) => `<label class="opt${d.reason === r ? " on" : ""}"><input type="radio" name="reason" value="${r}"${d.reason === r ? " checked" : ""}><span class="body"><strong>${t("cp.dp.r." + r)}</strong></span></label>`).join("")}
</fieldset>
${d.dphotos.length ? `<div class="thumbs">${d.dphotos.map((src, i) => `<img class="thumb" src="${esc(src)}" alt="${esc(tf("cp.dp.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>` : ""}
${d.dphotos.length < DISPUTE_PHOTOS_MAX ? pick("data-dphoto", t("cp.dp.photo")) : ""}
${err(d.derror)}
<button type="submit" class="btn quiet block">${icon("info", { size: 20 })}${esc(tf("cp.dp.cta", { by: t("es.by." + me()) }))}</button>
</form>
</details>`;

// ---- DISPUTED / PAID ---------------------------------------------------------------
const disputedCard = (o) => {
  const x = o.dispute;
  return `<section class="callout bad sec" role="status" data-dispute-state="${esc(o.escrow.state)}"><div class="body">
<strong>${t("cp.dp.frozenTitle")}</strong>
<p>${esc(tf("cp.dp.frozen", { by: t("es.by." + x.by), when: stampOf(x.at), reason: t("cp.dp.r." + x.reason) }))}</p>
<p>${t("cp.dp.next")}</p>
<a class="link" href="#/escrow/${esc(o.id)}" data-to-mediation>${t("md.toMoney")}</a>
${x.photos.length ? `<div class="thumbs">${x.photos.map((p, i) => `<img class="thumb" src="${esc(p.src)}" alt="${esc(tf("cp.dp.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>` : ""}
</div></section>`;
};

// ---- PAID (mockup c-full complete.html) -------------------------------------------
const DONE_STATES = ["PAID", "RELEASED", "RETENSI_DITAHAN"];
const orderOf = (route = {}) => {
  const o = getOrder(route.id);
  return o && byId(o.tukangId) ? o : null;
};
// The PAID screen ends with the review entry as the sticky .bar (design §10.1).
export const hasBar = (route = {}) => DONE_STATES.includes(orderOf(route)?.escrow.state);

// "Upah diteruskan": paid to the team now, the warranty retention and until when.
const paidSurface = (o, x) => {
  const name = firstName(x.name);
  const paid = Object.entries(moneyOf(o).people).filter(([k]) => k !== "store").reduce((a, [, v]) => a + v, 0);
  const k = o.retention;
  return retentionCard(o, {
    title: t("cp.paid.title"),
    rows: line(esc(tf("cp.paid.now", { name })), `<span class="price" data-paid-now="${paid}">${rupiah(paid)}</span>`),
    after: k?.status === "held" ? `<p class="meta">${esc(tf("cp.paid.fix", { date: formatDate(isoDay(k.until)), name }))}</p>` : "",
  });
};

// The review entry (pages/review.js does the review): who, and the double-blind rule.
const reviewEntry = (o, x) => {
  const owner = me() === "owner";
  const name = firstName(owner ? x.name : o.scope?.header?.owner || "");
  const open = o.reviews?.state === "hidden";
  return `<section class="surface sec" data-review-entry>
<h2>${owner ? esc(tf("cp.rv.title", { name })) : t("rv.forOwner")}</h2>
<p class="meta">${open ? esc(tf("cp.rv.blind", { name, h: ORDER.reviewHours })) : t(o.reviews ? "rv.revealedTitle" : "rv.blindLead")}</p>
</section>`;
};

const doneView = (o, x) => {
  const s = o.escrow.state;
  const open = o.reviews?.state === "hidden";
  const day = o.completion?.doneAt ? formatDay(isoDay(o.completion.doneAt)) : whenOf(o);
  return `${backLink("#/booking/" + esc(o.id), "cp.back")}
<div class="hrow">${houseOf(o, x)}<div class="grow"><h1>${t("cp.done.title")}</h1><p class="meta">${esc(`${shortTask(o.scope.tasks[0])} · ${day}`)}</p></div></div>
<p class="chips-row">${stateTag(s)}</p>
<p class="callout sec" role="status">${esc(tf(o.completion?.by === "system" ? "cp.done.auto" : "cp.done.text", { name: firstName(x.name) }))}</p>
${paidSurface(o, x)}
${handoverCard(o, { body: `<h3>${t("cp.pairs")}</h3>${pairList(o.work?.before || [], o.completion?.after || [])}${checklistRows(o)}` })}
${reviewEntry(o, x)}
<div class="bar">
<span class="sum"><span class="meta">${open && o.reviews.closesAt ? esc(tf("cp.rv.closes", { when: stampOf(o.reviews.closesAt) })) : ""}</span></span>
<a class="btn block" href="#/review/${esc(o.id)}">${icon("star", { size: 20 })}${t(open ? "work.toReview" : "work.toReviews")}</a>
</div>`;
};

export const render = (route = {}) => {
  const o = orderOf(route);
  if (!o) return missing();
  const x = byId(o.tukangId);
  const d = mine(o.id);
  const s = o.escrow.state;
  if (DONE_STATES.includes(s)) return doneView(o, x);
  const head = `${backLink("#/booking/" + esc(o.id), "cp.back")}
<div class="hrow">${houseOf(o, x)}<div class="grow"><h1>${esc(shortTask(o.scope.tasks[0]))}</h1>
<p class="meta">${esc(`${x.name} · ${tr("skill", o.skill)} · ${tf("cp.items", { n: checklistOf(o).length })}`)}</p></div></div>
<p class="chips-row">${stateTag(s)}${sim()}</p>
<p class="meta">${t("cp.rule")}</p>`;
  const toChat = (main) => `<a class="btn ${main ? "" : "tonal "}block" href="#/chat/${esc(o.id)}">${icon("message-circle", { size: 20 })}${t("order.toChat")}</a>`;
  if (s === "HELD" && payoutFailed(o)) return `${head}${payoutCard(o, x, { surface: true })}<a class="btn block" href="#/escrow/${esc(o.id)}">${icon("wallet", { size: 20 })}${t("order.toEscrow")}</a>${toChat(false)}`;
  if (s === "HELD") return `${head}${startCard(o, d)}${toChat(false)}`;
  if (s === "IN_PROGRESS") return `${head}${workCardOf(o, d)}${canDispute(o, Date.now()) ? disputeForm(o, d) : ""}${toChat(false)}`;
  if (s === "NEGOSIASI") return `${head}${negotiationCard(o, o.stages[lastStageNo(o) - 1])}${canDispute(o, Date.now()) ? disputeForm(o, d) : ""}${toChat(false)}`;
  if (s === "SUBMITTED") return `${head}${checkCard(o, d)}<button type="button" class="btn quiet block" data-action="negotiate" data-n="${lastStageNo(o)}">${icon("message-circle", { size: 20 })}${t("cp.neg.open")}</button>${handoverCard(o)}${canDispute(o, Date.now()) ? disputeForm(o, d) : ""}${toChat(false)}`;
  if (s === "DISPUTED") return `${head}${disputedCard(o)}${o.completion ? pairList(o.work?.before || [], o.completion.after) : ""}${toChat(true)}`;
  if (s.startsWith("RESOLVED_")) {
    const st = o.stages[lastStageNo(o) - 1];
    const res = st?.resolution;
    return `${head}<section class="surface sec" role="status" data-resolved="${esc(res?.outcome || "")}"><h2>${t("md.title")}</h2>
<p>${res ? esc(tf("st.resolved." + res.outcome, { tukang: rupiah(res.toTukang), refund: rupiah(res.refund), when: stampOf(res.at) })) : ""}</p>
<a class="link" href="#/escrow/${esc(o.id)}">${t("order.toEscrow")}</a></section>
${o.retention ? retentionCard(o) : ""}
${o.reviews ? `<a class="btn block" href="#/review/${esc(o.id)}">${icon("star", { size: 20 })}${t(o.reviews.state === "hidden" ? "work.toReview" : "work.toReviews")}</a>` : ""}
${toChat(!o.reviews)}`;
  }
  return `${head}<section class="surface sec"><p>${t("cp.notYet")}</p></section>
<a class="btn block" href="#/booking/${esc(o.id)}">${t("cp.back")}</a>`;
};

const readInto = async (input, fn, rerender) => {
  const files = [...(input.files || [])];
  if (!files.length) return;
  try {
    for (const f of files) fn(await readPhoto(f));
    draft.error = "";
    draft.derror = "";
  } catch {
    draft.error = "cp.err.photoRead";
  }
  rerender();
};

const ticks = (form, name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
const fail = (r) => "cp.err." + (r.error || "state");

export const mount = (root, rerender, route = {}) => {
  const id = route.id;
  const o = getOrder(id);
  if (!o) return;
  const d = mine(id);
  markReadFor(id, me(), sinceAction(actedAt));
  // Checkbox and radio labels follow their input without a re-render.
  root.querySelectorAll("label.opt input").forEach((inp) => inp.addEventListener("change", () => {
    if (inp.type === "radio") root.querySelectorAll(`input[name="${inp.name}"]`).forEach((r) => r.closest("label").classList.toggle("on", r.checked));
    else inp.closest("label").classList.toggle("on", inp.checked);
    if (inp.dataset.angle) d.angle[inp.dataset.angle] = inp.checked;
    if (inp.name === "check") d.checks = ticks(root, "check");
    if (inp.name === "ocheck") d.ownerChecks = ticks(root, "ocheck");
    if (inp.name === "reason") d.reason = inp.value;
  }));
  const note = root.querySelector("#cp-note");
  if (note) note.addEventListener("input", () => { d.note = note.value; });
  root.querySelectorAll("input[data-before]").forEach((inp) => inp.addEventListener("change", () => readInto(inp, (src) => d.before.push(src), rerender)));
  root.querySelectorAll("input[data-after]").forEach((inp) => inp.addEventListener("change", () => readInto(inp, (src) => {
    d.after[inp.dataset.after] = src;
    d.angle[inp.dataset.after] = false;
  }, rerender)));
  root.querySelectorAll("input[data-dphoto]").forEach((inp) => inp.addEventListener("change", () => readInto(inp, (src) => {
    if (d.dphotos.length < DISPUTE_PHOTOS_MAX) d.dphotos.push(src);
  }, rerender)));
  root.querySelectorAll("input[data-stage-photo]").forEach((inp) => inp.addEventListener("change", () => readInto(inp, (src) => {
    if (d.sphotos.length < ORDER.beforeMax) d.sphotos.push(src);
  }, rerender)));
  const stageAct = (sel, fn) => {
    root.querySelectorAll(`[data-action="${sel}"]`).forEach((b) => b.addEventListener("click", () => {
      actedAt = Date.now();
      const r = fn(Number(b.dataset.n));
      draft = r.ok ? empty(id) : { ...d, error: "st.err." + (r.error || "state") };
      rerender();
    }));
  };
  stageAct("stage-start", (n) => startStageNow(id, n));
  stageAct("stage-proof", (n) => submitStageProofNow(id, n, d.sphotos));
  stageAct("stage-confirm", (n) => confirmStageNow(id, n));
  stageAct("negotiate", (n) => negotiateNow(id, n, me()));
  stageAct("agree", (n) => agreeNow(id, n, me()));
  const start = root.querySelector('[data-action="start"]');
  if (start) start.addEventListener("click", () => {
    actedAt = Date.now();
    const r = startWorkNow(id, d.before);
    draft = r.ok ? empty(id) : { ...d, error: fail(r) };
    rerender();
  });
  const sub = root.querySelector("[data-submit]");
  if (sub) sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const after = Object.entries(d.after).map(([beforeId, src]) => ({ beforeId, src, sameAngle: d.angle[beforeId] === true }));
    actedAt = Date.now();
    const r = submitCompletionNow(id, { after, checks: ticks(sub, "check"), note: sub.querySelector("#cp-note").value });
    draft = r.ok ? empty(id) : { ...d, checks: ticks(sub, "check"), note: sub.querySelector("#cp-note").value, error: fail(r) };
    rerender();
  });
  const conf = root.querySelector("[data-confirm-form]");
  if (conf) conf.addEventListener("submit", (e) => {
    e.preventDefault();
    actedAt = Date.now();
    const r = confirmCompletionNow(id, ticks(conf, "ocheck"));
    draft = r.ok ? empty(id) : { ...d, ownerChecks: ticks(conf, "ocheck"), error: fail(r) };
    rerender();
  });
  const dis = root.querySelector("[data-dispute]");
  if (dis) dis.addEventListener("submit", (e) => {
    e.preventDefault();
    const reason = dis.querySelector('input[name="reason"]:checked')?.value || "";
    actedAt = Date.now();
    const r = raiseDisputeNow(id, { by: me(), reason, photos: d.dphotos });
    draft = r.ok ? empty(id) : { ...d, reason, derror: fail(r) };
    rerender();
  });
};
