// Guided posting (revised): #/post?step=<step>, one topic per screen.
// Screen 0 is the Package. Every tap saves the draft at once. The one filled
// button is sticky at the bottom: Next on every step, Publish on the summary.
import { TRADES, tradeById } from "../data/trades.js";
import {
  PACKAGES, REDIRECTS, FLOORS, MATERIAL_TIERS, PAY_SYSTEMS, TEAM_SIZES, WINDOWS, ACCESS, LOCATIONS, MEALS,
  DESIGNS, EXTRAS, FIELD_LIMITS, SIZE_PRESETS, LEGACY_REDIRECTS, jobById, jobsFor, materialKey,
} from "../data/catalog.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { POSTING, FEES } from "../lib/config.js";
import { estimateJob, quantity } from "../lib/estimate.js";
import {
  RENO_KEYS, getDraft, openDraft, answer, setStep, clearDraft, publish, stepsFor, stepError, firstIncomplete,
  renoOutcome, surveyReasons, surveyMandatory, surveyRequired, photoRequired, boronganAllowed, effectiveType,
  typesOf, conditionsOf, estimateFor, dateChips, dateRange, validDate, searchJobs, ahspFor, ahspTierOf, draftTotal, draftMoney,
  roomsOf, workClassFor,
} from "../lib/posting.js";
import { ahspBreakdown, goodsText, priceNote } from "../components/ahsp-card.js";
import { summaryCard } from "../components/summary-card.js";
import { workClassCard, className, reasonText } from "../components/work-class.js";
import { radioOption, radioButton } from "../components/radio-option.js";
import { miniHouse } from "../components/mini-house.js";
import { line } from "../components/scope-card.js";
import { tradeWord } from "../components/match-card.js";
import { readPhoto } from "../lib/photo.js";
import { getTheme, isHalloween } from "../lib/theme.js";
import { icon } from "../components/icons.js";
import { tradeIcon } from "../components/trade-icon.js";
import { art } from "../components/post-art.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { backLink } from "./worker.js";
import * as redirectPage from "./redirect.js";
import * as powerOut from "./power-out.js";
import { esc, rupiah, formatDate, formatDay, formatNumber } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "gp.title";
// The sticky .bar (Lanjut / Publikasikan); old v1 links render a referral without it.
export const hasBar = (route = {}) => !(route.id && LEGACY_REDIRECTS[route.id]);

const href = (step, extra = "") => `#/post?step=${step}${extra}`;
const sim = () => `<span class="sim">${t("sim")}</span>`;

// The progress bar has 4 named parts (feature map §4.2; mockup posting.html
// "Bagian 1 dari 4 · Pekerjaan"); the steps themselves stay.
const PARTS = {
  work: ["package", "reno", "trade", "job", "type", "photo"],
  size: ["room", "floor", "size", "condition", "material", "design"],
  when: ["pay", "team", "schedule", "time", "access", "location", "meals", "survey"],
  check: ["review"],
};
const PART_KEYS = Object.keys(PARTS);
export const partOf = (step) => PART_KEYS.findIndex((k) => PARTS[k].includes(step));

export { tradeIcon };


// ---- Text helpers ------------------------------------------------------------

const metres = (n) => tf("gp.metres", { n: formatNumber(n) });
const second = (job) => (job.basis === "wall" ? "height" : "width");
export const sizeText = (job, size) => {
  if (!size || size.unknown) return t("gp.size.unknownShort");
  if (job.basis === "points") return tf(`gp.points.${size.points === 1 ? "one" : "other"}`, { n: formatNumber(size.points) });
  return tf("gp.dims", { a: formatNumber(size.length), b: formatNumber(size.width) });
};
export const qtyText = (job, units) => (job.basis === "points"
  ? tf(`gp.points.${units === 1 ? "one" : "other"}`, { n: formatNumber(units) })
  : tf("gp.qty.m2", { n: formatNumber(units) }));
const materialName = (m) => (m.price ? tr("price.item", m.price) : t("gp.mat." + m.item));
export const daysText = (n) => tf(n === 1 ? "gp.days.one" : "gp.days.other", { n });
export const teamText = (n) => t("gp.team.n" + n);
export const whenText = (d) => {
  const day = d.date === "flex" ? t("gp.date.flex") : d.date ? formatDay(d.date) : "—";
  return d.window ? `${day} · ${t("gp.window." + d.window)}` : day;
};

// ---- Controls ------------------------------------------------------------------

// A big choice card that answers and moves on (trade, job).
const pickCard = (key, value, title, text, lead = "", on = false) => `<button type="button" class="pick-card${on ? " on" : ""}" data-set="${key}" data-val="${esc(value)}" data-advance="1" data-key="${key}=${esc(value)}"${on ? ' aria-pressed="true"' : ""}>
${lead}<span class="body"><strong>${title}</strong>${text ? `<span class="meta">${text}</span>` : ""}</span>
${on ? icon("circle-check", { size: 24, cls: "on-ic" }) : icon("chevron-right", { size: 20 })}
</button>`;

// A radio answer: the one radio component (design §10.2) with the posting hooks.
// path: "type" | "reno.structure" | "materials.p05"; num: numeric value.
const opt = (path, value, on, title, hint = "", { num = false, tag = "", lead = "" } = {}) => radioOption({
  group: path, value: esc(value), checked: on, title: title + tag, desc: hint, extra: lead,
  inputAttrs: ` data-answer="${path}"${num ? ' data-num="1"' : ""} data-key="${path}=${esc(value)}"`,
});

const group = (title, body, cls = "") => `<fieldset class="card group${cls ? " " + cls : ""}"><legend><h2>${title}</h2></legend>${body}</fieldset>`;

const stepper = (field, label, valueText) => `<div class="stepper" role="group" aria-label="${esc(label)}">
<button type="button" class="step-btn" data-field="${field}" data-dir="-1" data-key="${field}-" aria-label="${esc(tf("gp.less", { what: label }))}">${icon("minus")}</button>
<output class="step-val" aria-live="polite">${esc(valueText)}</output>
<button type="button" class="step-btn" data-field="${field}" data-dir="1" data-key="${field}+" aria-label="${esc(tf("gp.more", { what: label }))}">${icon("plus")}</button>
</div>`;

const figure = (kind, captionKey) => `<figure class="example">${art(kind)}<figcaption>${t(captionKey)}</figcaption></figure>`;

// ---- Steps -------------------------------------------------------------------

// Mockup posting.html: Perbaikan, Finishing, Renovasi as option cards (a tap
// answers and moves on, as before), then the build-from-scratch row.
const PKG_ORDER = ["repair", "finishing", "renovation"];
const packageStep = (d) => `<div class="sec" role="group" aria-label="${t("gp.sum.package")}">${PKG_ORDER.filter((id) => PACKAGES.some((p) => p.id === id)).map((id) => radioButton({
  size: "card", pressed: d.package === id, title: t("gp.pkg." + id), desc: t("gp.pkg." + id + ".text"),
  attrs: ` data-set="package" data-val="${id}" data-advance="1" data-key="package=${id}"`,
})).join("")}</div>
<a class="rowlink sec" href="#/redirect/new_build"><span class="grow"><strong>${t("gp.pkg.newBuild")}</strong><span class="meta">${t("gp.pkg.newBuildText")}</span></span>${icon("chevron-right", { size: 20, cls: "chev" })}</a>`;

const renoStep = (d) => {
  const q = (k) => {
    const text = k === "large" ? tf("gp.reno.q.large", { amount: rupiah(POSTING.reno.maxRupiah), n: POSTING.reno.maxWorkers }) : t("gp.reno.q." + k);
    return group(text, `<div class="pick-row">${["yes", "no", "unknown"].map((v) => opt("reno." + k, v, d.reno[k] === v, t("gp.yn." + v))).join("")}</div>`, "reno-q");
  };
  const refer = renoOutcome(d) === "refer";
  return `${RENO_KEYS.map(q).join("")}
${refer ? `<section class="card warn-card" role="alert">${icon("info")}<div class="body"><strong>${t("gp.reno.referTitle")}</strong><p class="meta">${t("gp.reno.referText")}</p><a class="link" href="#/redirect/large_reno">${t("gp.reno.referLink")}${icon("chevron-right", { size: 16 })}</a></div></section>` : ""}`;
};

const tradeStep = (d) => `<div class="trade-cards">${TRADES.map((x) => `<button type="button" class="trade-card${d.trade === x.id ? " on" : ""}" data-set="trade" data-val="${x.id}" data-advance="1" data-key="trade=${x.id}"${d.trade === x.id ? ' aria-pressed="true"' : ""}>
${tradeIcon(x.file)}<strong>${t("trade." + x.id)}</strong><span class="meta">${t("gp.trade." + x.id + ".example")}</span>
${d.trade === x.id ? icon("circle-check", { size: 24, cls: "on-ic" }) : ""}</button>`).join("")}</div>`;

const redirectRow = (r) => `<a class="card link-card redirect-row" href="${r.href || "#/redirect/" + r.id}">${icon(r.icon)}<span class="body"><strong>${t("gp.redirect." + r.id)}</strong><span class="meta">${t("gp.redirect.target." + r.target)}</span></span>${icon("chevron-right", { size: 20 })}</a>`;

const jobCard = (d, j) => pickCard(j.trade === d.trade ? "job" : "jobOther", j.id, t("gp.job." + j.id),
  j.trade === d.trade ? t("gp.job." + j.id + ".hint") : `${t("trade." + j.trade)} · ${t("gp.job." + j.id + ".hint")}`, "", d.job === j.id);

const jobStep = (d, _job, route) => {
  const all = route.query?.all === "1";
  const q = all ? String(route.query?.q || "").slice(0, 40) : "";
  const list = jobsFor(d.trade, d.package);
  const shown = all ? list : list.filter((j) => j.common);
  const found = q ? searchJobs(q, { pkg: d.package, jobText: (id) => `${t("gp.job." + id)} ${t("gp.job." + id + ".hint")}`, redirectText: (id) => `${t("gp.redirect." + id)} ${t("gp.redirect." + id + ".words")}` }) : null;
  const search = all ? `<form class="search" role="search" data-job-search>
<label class="sr-only" for="jq">${t("gp.job.searchLabel")}</label>
${icon("search", { size: 20 })}
<span class="search-field"><input id="jq" name="q" type="search" enterkeyhint="search" autocomplete="off" maxlength="40" value="${esc(q)}" placeholder=" " aria-describedby="jq-ph"><span class="ph" id="jq-ph">${t("gp.job.searchPh")}</span></span>
</form>` : "";
  const results = found ? `<h2>${esc(tf("gp.job.results", { q }))}</h2>
${found.redirects.map(redirectRow).join("")}
${found.jobs.length ? `<div class="picks">${found.jobs.map((j) => jobCard(d, j)).join("")}</div>` : ""}
${!found.jobs.length && !found.redirects.length ? `<p class="meta">${t("gp.job.none")}</p>` : ""}` : "";
  return `${search}${results}
${found ? `<h2>${t("gp.job.allTitle")}</h2>` : ""}
<div class="picks">${shown.map((j) => jobCard(d, j)).join("")}</div>
${all ? "" : `<a class="link" href="${href("job", "&all=1")}">${icon("search", { size: 16 })}${tf("gp.job.seeAll", { n: list.length })}</a>`}
<h2>${t("gp.job.notHere")}</h2>
<p class="meta">${t("gp.job.notHereText")}</p>
${REDIRECTS.filter((r) => r.show).map(redirectRow).join("")}`;
};

const typeStep = (d, job) => typesOf(job).map((v) => opt("type", v, d.type === v, t("gp.type." + v), t("gp.type." + v + ".hint"))).join("");

const photoStep = (d) => {
  const req = photoRequired(d);
  return `<p class="tags"><span class="tag${req ? " req" : ""}">${t(req ? "gp.photo.required" : "gp.photo.optional")}</span></p>
<section class="card">${figure("photo", "gp.photo.example")}</section>
<section class="card photo-card">
${d.photo
  ? `<img class="photo-preview" src="${esc(d.photo)}" alt="${t("gp.photo.alt")}" width="320" height="240">`
  : `<div class="photo-empty"><span class="trade-ic">${icon("camera", { size: 28 })}</span><p>${t("gp.photo.empty")}</p></div>`}
<label class="btn tonal block photo-pick">${icon("camera", { size: 20 })}${d.photo ? t("gp.photo.change") : t("gp.photo.take")}<input class="photo-input" type="file" accept="image/*" capture="environment" data-photo></label>
<p class="error" role="alert" data-photo-error></p>
${d.photo ? `<button type="button" class="link" data-action="remove-photo">${icon("x", { size: 16 })}${t("gp.photo.remove")}</button>` : ""}
</section>`;
};

const roomStep = (d, job) => `<div class="opt-grid">${roomsOf(job, d.package).map((r) => opt("room", r, d.room === r, t("gp.room." + r))).join("")}</div>`;

const floorStep = (d) => `<section class="card">${figure("floors", "gp.room.floorArt")}</section>
<div class="pick-row">${FLOORS.map((n) => opt("floor", n, d.floor === n, tf("gp.floor.n", { n }), "", { num: true })).join("")}</div>`;

const sizeStep = (d, job) => {
  const s = d.size;
  const unknownCard = radioButton({ pressed: s.unknown, title: t("gp.size.unknown"), desc: t("gp.size.unknownHint"), attrs: ' data-action="size-unknown" data-key="size-unknown"' });
  if (s.unknown) return `${unknownCard}
<section class="card">${icon("ruler", { size: 24 })}<p><strong>${t("gp.size.measured")}</strong></p><p class="meta">${t("gp.size.measuredText")}</p></section>`;
  let body;
  if (job.basis === "points") {
    body = `${figure("points", "gp.size.pointsArt")}
<p class="label">${t("gp.size.points." + job.id)}</p>
${stepper("points", t("gp.size.points." + job.id), sizeText(job, s))}
<div class="quick" role="group" aria-label="${t("gp.size.quick")}">${FIELD_LIMITS.points.quick.map((v) => `<button type="button" class="chip${s.points === v ? " on" : ""}" data-field="points" data-setnum="${v}" data-key="points=${v}" aria-pressed="${s.points === v}">${s.points === v ? icon("check", { size: 16 }) : ""}${formatNumber(v)}</button>`).join("")}</div>`;
  } else {
    const sec = second(job);
    body = `${figure(sec === "height" ? "wall" : "size", sec === "height" ? "gp.size.artWall" : job.basis === "roomWalls" ? "gp.size.artRoom" : "gp.size.artArea")}
<p class="label">${t("gp.size.length")}</p>
${stepper("length", t("gp.size.length"), metres(s.length))}
<p class="label">${t("gp.size." + sec)}</p>
${stepper("width", t("gp.size." + sec), metres(s.width))}
<p class="label">${t("gp.size.presets")}</p>
<div class="quick" role="group" aria-label="${t("gp.size.presets")}">${SIZE_PRESETS[job.basis].map(([l, w]) => {
      const on = s.length === l && s.width === w;
      return `<button type="button" class="chip${on ? " on" : ""}" data-preset="${l},${w}" data-key="preset=${l}x${w}" aria-pressed="${on}">${on ? icon("check", { size: 16 }) : ""}${esc(tf("gp.dims", { a: formatNumber(l), b: formatNumber(w) }))}</button>`;
    }).join("")}</div>`;
  }
  return `<section class="card field">${body}</section>
<p class="qty with-ic" role="status">${icon("ruler", { size: 20 })}${esc(tf("gp.size.qty", { q: qtyText(job, quantity(job, s)) }))}</p>
${unknownCard}`;
};

const conditionStep = (d, job) => conditionsOf(job).map((c) => opt("condition", c, d.condition === c, t("gp.cond." + c),
  c === "unknown" ? t("gp.cond.unknownHint") : c === "new_area" ? t("gp.cond.newAreaHint") : "")).join("");

// Mockup v4 tier cards (screen 5): a round tint disc with the tier initial,
// no drawn picture; the screen opens with the job photo when there is one.
const tierAv = (tier) => `<span class="tier-art"><span class="tier-av" aria-hidden="true">${tier === "unknown" ? icon("users", { size: 20 }) : esc(t("gp.tier." + tier).charAt(0))}</span></span>`;
const materialStep = (d, job) => (d.photo ? `<img class="mat-photo" src="${esc(d.photo)}" alt="${t("gp.photo.alt")}" width="320" height="192">` : "")
  + job.materials.map((m) => {
    const k = materialKey(m);
    return group(materialName(m), MATERIAL_TIERS.map((tier) => opt("materials." + k, tier, d.materials[k] === tier, t("gp.tier." + tier),
      tier === "unknown" ? t("gp.tier.unknownHint") : esc(tf("gp.tier.brands", { brands: t(`gp.brand.${k}.${tier}`) })),
      { lead: tierAv(tier) })).join(""));
  }).join("") + `<p class="meta with-ic">${icon("info", { size: 16 })}${t("gp.tier.note")}</p>`;

const designStep = (d, job) => DESIGNS[job.design].map((v) => opt("design", v, d.design === v, t(`gp.design.${job.design}.${v}`),
  v === "unknown" ? t("gp.design.unknownHint") : "")).join("")
  + (job.extras || []).map((k) => group(t(`gp.extra.${k}`), EXTRAS[k].map((v) => opt(k, v, d[k] === v, t(`gp.extra.${k}.${v}`),
    t(`gp.extra.${k}.${v}.hint`))).join(""))).join("");

const payStep = (d) => {
  const ok = boronganAllowed(d);
  return PAY_SYSTEMS.map((p) => {
    if (p === "borongan" && !ok) return `<div class="ro ro-row locked" role="note">
<span class="body"><strong>${t("gp.pay.borongan")}</strong><span class="meta">${t("gp.pay.borongan.hint")}</span><span class="meta with-ic">${icon("lock", { size: 16 })}${t("gp.pay.lockedReason")}</span></span></div>`;
    return opt("pay", p, d.pay === p, t("gp.pay." + p), t("gp.pay." + p + ".hint"));
  }).join("");
};

const teamStep = (d, job) => {
  const e = estimateFor(d);
  return TEAM_SIZES.map((n) => {
    // Mapped jobs: whole working days from the AHSP labour; others: demo productivity.
    const days = ahspFor(d, { team: n })?.team.days ?? estimateJob(job, { size: d.size, floor: d.floor, materials: d.materials, team: n }).days;
    return opt("team", n, e.team === n, teamText(n), esc(tf("gp.team.takes", { days: daysText(days) })),
      { num: true, tag: n === e.suggestedTeam ? ` <span class="ctag">${t("gp.team.suggested")}</span>` : "" });
  }).join("");
};

const scheduleStep = (d) => {
  const chips = dateChips();
  const { min, max } = dateRange();
  const other = d.date && d.date !== "flex" && !chips.includes(d.date);
  const chip = (v, label) => `<button type="button" class="chip${d.date === v ? " on" : ""}" data-set="date" data-val="${v}" data-key="date=${v}" aria-pressed="${d.date === v}">${d.date === v ? icon("check", { size: 16 }) : ""}${esc(label)}</button>`;
  return `<div class="quick dates">${chips.map((v, i) => chip(v, i === 0 ? t("gp.date.tomorrow") : formatDay(v))).join("")}${chip("flex", t("gp.date.flex"))}</div>
<section class="card field">
<label class="label" for="pick-date">${t("gp.date.other")}</label>
<input class="input" id="pick-date" type="date" min="${min}" max="${max}" value="${other ? d.date : ""}" data-date>
<p class="meta">${esc(tf("gp.date.range", { min: formatDate(min), max: formatDate(max) }))}</p>
</section>`;
};

const timeStep = (d) => `<div class="opt-grid">${WINDOWS.map((w) => opt("window", w, d.window === w, t("gp.window." + w))).join("")}</div>`;

const accessStep = (d) => ACCESS.map((a) => opt("access", a, d.access === a, t("gp.access." + a))).join("");

const locationStep = (d) => LOCATIONS.map((l) => opt("location", l, d.location === l, t("gp.location." + l),
  l === "home" ? esc(`${DEMO_HOMEOWNER.village}, ${DEMO_HOMEOWNER.district} · ${tr("city", DEMO_HOMEOWNER.city)}`) : t("gp.location.otherHint"))).join("");

const surveyCard = (d, reasons = surveyReasons(d)) => `<section class="surface sec survey-card" data-survey-card>
<div class="hrow"><h2 class="grow">${t("gp.survey.cardTitle")}</h2>${sim()}</div>
<p>${esc(tf("gp.survey.fee", { fee: rupiah(POSTING.surveyFeeRupiah) }))}</p>
<ul class="checks">${reasons.map((r) => `<li>${icon("info", { size: 20 })}<span>${t("gp.survey.reason." + r)}</span></li>`).join("")}</ul>
<p class="meta">${t("gp.survey.rules")}</p>
<p class="meta">${t("gp.survey.loadBearing")}</p>
</section>`;

const mealsStep = (d) => MEALS.map((m) => opt("meals", m, d.meals === m, t("gp.meals." + m))).join("");

const surveyStep = (d) => (surveyMandatory(d) ? surveyCard({ ...d, surveyOptIn: null })
  : group(t("gp.survey.ask"), ["yes", "no"].map((v) => opt("surveyOptIn", v, d.surveyOptIn === (v === "yes"), t("gp.survey.opt." + v),
    v === "yes" ? esc(tf("gp.survey.optHint", { fee: rupiah(POSTING.surveyFeeRupiah) })) : "")).join("")));

// ---- Summary (12 expandable lines) ----------------------------------------------

const sumRow = (label, value, detail, change) => `<details class="sum">
<summary><span class="body"><span class="k">${label}</span><strong class="v">${value}</strong></span>${icon("chevron-right", { size: 20, cls: "chev" })}</summary>
<div class="more">${detail}${change ? `<a class="link" href="${href(change)}">${icon("pencil", { size: 16 })}${t("gp.change")}</a>` : ""}</div>
</details>`;

// x: AHSP estimate (mapped job) or null; its figures then replace the demo ones.
// wc: the work class record (lib/work-class/).
export const summaryRows = (d, job, e, x = null, wc = workClassFor(d)) => {
  const range = (lo, hi) => tf("gp.range", { low: rupiah(lo), high: rupiah(hi) });
  const type = effectiveType(d);
  const steps = stepsFor(d);
  const tier = ahspTierOf(d);
  const pay = d.pay === "borongan" ? "borongan" : "daily";
  const mats = `<ul class="mats">${e.items.map((i) => `<li><span>${esc(tr("price.item", i.price))} · ${esc(i.qty)} ${esc(tr("price.unit", i.unit))} · ${t("gp.tier." + i.tier)}</span><span class="nowrap">${esc(range(i.low, i.high))}</span></li>`).join("")}${e.unpriced.map((u) => `<li><span>${esc(t("gp.mat." + u.item))} · ${t("gp.tier." + u.tier)}</span><span>${t("gp.sum.notListed")}</span></li>`).join("")}</ul>`;
  const design = d.design ? `<p class="meta">${t("gp.sum.design")}: ${t(`gp.design.${job.design}.${d.design}`)}</p>` : "";
  return [
    [t("gp.sum.package"), esc(t("gp.pkg." + d.package)), `<p class="meta">${t("gp.pkg." + d.package + ".text")}</p>`, "package"],
    [t("gp.sum.trade"), esc(t("trade." + d.trade)), `<p class="meta">${t("gp.trade." + d.trade + ".example")}</p>`, "trade"],
    [t("gp.sum.job"), esc(t("gp.job." + job.id)), `<p class="meta">${esc(`${t("gp.room." + d.room)} · ${tf("gp.floor.n", { n: d.floor })}`)}</p>`, "job"],
    [t("gp.sum.type"), esc(t("gp.type." + type)), `<p class="meta">${t(d.photo ? "gp.sum.photoYes" : "gp.sum.photoNo")}</p>`, steps.includes("type") ? "type" : "photo"],
    [t("gp.sum.size"), esc(sizeText(job, d.size)), `<p class="meta">${esc(tf(e.sizeAssumed ? "gp.sum.qtyAssumed" : "gp.size.qty", { q: qtyText(job, e.units) }))}</p>`, "size"],
    [t("gp.sum.class"), esc(className(wc.class)), `<p class="meta">${esc(reasonText(wc.reasons[0]))}</p><p class="meta">${t("gp.cond." + d.condition)}</p><p class="meta">${t("gp.sum.classNote")}</p>`, "condition"],
    x ? [t("gp.sum.duration"), esc(daysText(x.team.days)), `<p class="meta">${esc(tf("ahsp.teamNote", { tukang: x.team.tukang, kenek: x.team.kenek, days: x.team.days }))}</p>`, ""]
      : [t("gp.sum.duration"), esc(daysText(e.days)), `<p class="meta">${esc(tf("gp.sum.durationNote", { n: formatNumber(e.personDays), team: teamText(e.team) }))}</p>`, ""],
    x ? [t("gp.sum.materials"), `<span class="nowrap">${goodsText(x, tier)}</span>`, `<p class="meta">${esc(tf("ahsp.goodsTotal", { tier: t("tier." + tier) }))}</p>${x.materials.length ? priceNote({ city: x.priceCity, from: x.sampledFrom, to: x.sampledTo, source: x.priceSource }) : ""}${design}`, steps.includes("material") ? "material" : steps.includes("design") ? "design" : ""]
      : [t("gp.sum.materials"), job.materials.length ? `<span class="nowrap">${esc(range(e.materialsLow, e.materialsHigh))}</span>` : esc(t("gp.sum.noMaterials")), `${job.materials.length ? `${mats}${priceNote({ city: e.items[0]?.city, from: e.pricesSampledAt, to: e.items.map((i) => i.sampledAt).sort().at(-1), source: e.items[0]?.source })}` : ""}${design}`, steps.includes("material") ? "material" : steps.includes("design") ? "design" : ""],
    [t("gp.sum.team"), esc(teamText(e.team)), `<p class="meta">${esc(tf("gp.sum.teamNote", { n: teamText(e.suggestedTeam) }))}</p>`, "team"],
    x ? [t("gp.sum.wage"), esc(range(x.labour[pay].low, x.labour[pay].high)), `<p class="meta">${t("gp.pay." + d.pay)}</p><p class="meta">${t("ahsp.wageNote")}</p>`, "pay"]
      : [t("gp.sum.wage"), esc(t("money.unverifiedShort")), `<p class="meta">${t("gp.pay." + d.pay)}</p><p class="meta">${t("posted.unverifiedNote")}</p>`, "pay"],
    x ? [t("gp.sum.total"), `<span class="price nowrap">${rupiah(x.totals[pay][tier].mid)}</span>`, `<p class="meta">${esc(tf("gp.sum.totalRange", { range: range(x.totals[pay][tier].low, x.totals[pay][tier].high) }))}</p><p class="meta">${esc(t("ahsp.title"))} · ${esc(x.codes.join(", "))}</p>`, ""]
      : [t("gp.sum.total"), esc(t("money.unverified")), `<p class="meta">${t("posted.unverifiedNote")}</p>`, ""],
    [t("gp.sum.schedule"), esc(whenText(d)), `<p class="meta">${esc(`${t("gp.access." + d.access)} · ${t("gp.location." + d.location)}`)}</p>${d.meals ? `<p class="meta">${t("gp.meals." + d.meals)}</p>` : ""}`, "schedule"],
  ];
};

// The 5 plain lines of the summary card (spec role-clarity B4): what work,
// estimated total, deposit due, dates, who. Exported for the smoke walk.
export const summaryLines = (d, job, e = estimateFor(d), x = ahspFor(d)) => {
  const m = draftMoney(d, x);
  const days = x ? x.team.days : e.days;
  return [
    [t("sum.what"), esc(`${t("gp.job." + job.id)} · ${sizeText(job, d.size)}`)],
    [t("sum.total"), m ? `<strong class="price nowrap">${rupiah(m.buyerPrice)}</strong>` : `<strong>${t("money.unverified")}</strong>`],
    [t("sum.deposit"), m ? `<span class="nowrap">${rupiah(m.deposit)}</span>` : t("money.unverifiedShort")],
    [t("sum.dates"), esc(`${whenText(d)} · ${daysText(days)}`)],
    [t("sum.who"), esc(teamText(e.team))],
  ];
};

// Mockup posting-estimate.html: the job surface (mini house, job, package ·
// trade · class, the 5 plain lines, the 12-line detail one tap deeper), the
// estimate surface (wage, fee, materials, each price with its date and source),
// the materials note (Channel A), the footnote; Publish sits in the bar.
const estimateBlock = (d, job, e, x, m) => {
  const range = (lo, hi) => tf("gp.range", { low: rupiah(lo), high: rupiah(hi) });
  const price = (v) => `<span class="price">${v}</span>`;
  const tier = ahspTierOf(d);
  const rows = m ? [
    line(esc(tf("book.subtotal", { days: daysText(x.team.days) })), price(rupiah(m.teamWage))),
    line(`${t("tr.line")} <span class="ctag">${t("tr.provisional")}</span>`, x.transport?.amount == null ? esc(t("tr.atBooking")) : price(rupiah(m.transport))),
    m.escrowMaterials ? line(`${t("gp.sum.materials")}<span class="meta d-block">${t("sc.mat.escrow")}</span>`, price(rupiah(m.escrowMaterials))) : "",
    line(`${t("book.fee")}<span class="meta d-block">${esc(tf("book.feeLine", { pct: FEES.platformPct, cap: rupiah(FEES.capRupiah) }))}</span>`, price(rupiah(m.fee))),
    m.channel === "A" && x.materials.length ? line(t("sc.matOutside"), price(goodsText(x, tier))) : "",
  ] : [
    line(t("gp.sum.wage"), esc(t("money.unverifiedShort"))),
    job.materials.length ? line(t("gp.sum.materials"), price(esc(range(e.materialsLow, e.materialsHigh)))) : "",
  ];
  const note = m
    ? (x.materials.length ? priceNote({ city: x.priceCity, from: x.sampledFrom, to: x.sampledTo, source: x.priceSource }) : "")
    : (job.materials.length ? priceNote({ city: e.items[0]?.city, from: e.pricesSampledAt, to: e.items.map((i) => i.sampledAt).sort().at(-1), source: e.items[0]?.source }) : "");
  return `<section class="surface sec" data-estimate>
<div class="hrow"><h2 class="grow">${t("gp.review.estTitle")}</h2>${sim()}</div>
<ul class="lines">${rows.join("")}</ul>
${note}
</section>`;
};

const reviewStep = (d, job) => {
  const missing = firstIncomplete(d);
  if (missing) return `<div class="callout warn sec" role="alert"><p><strong>${t("gp.review.incomplete")}</strong></p><p>${t(stepError(d, missing))}</p>
<a class="link" href="${href(missing)}">${t("gp.review.goFix")}${icon("chevron-right", { size: 16 })}</a></div>`;
  const e = estimateFor(d);
  const x = ahspFor(d);
  const wc = workClassFor(d);
  const m = draftMoney(d, x);
  const more = `<p class="meta">${t("gp.review.detailLead")}</p>
<div class="sumlist">${summaryRows(d, job, e, x, wc).map((r) => sumRow(...r)).join("\n")}</div>
${workClassCard(wc)}
${x ? ahspBreakdown(x, { tier: ahspTierOf(d), pay: d.pay }) : ""}
${surveyRequired(d) ? surveyCard(d) : ""}
${x ? "" : `<p class="callout sec">${esc(tf("gp.review.simNote", { date: e.pricesSampledAt ? formatDate(e.pricesSampledAt) : "—", city: tr("city", DEMO_HOMEOWNER.city) }))}</p>`}`;
  const sub = [t("gp.pkg." + d.package), t("trade." + d.trade), className(wc.class)].join(" · ");
  return `${summaryCard({ lead: miniHouse(d.trade, true), title: esc(t("gp.job." + job.id)), sub: esc(sub), lines: summaryLines(d, job, e, x), more, moreLabel: t("gp.review.more"), attrs: " data-summary-card" })}
${estimateBlock(d, job, e, x, m)}
${m && m.channel === "A" && x.materials.length ? `<p class="callout sec">${t("gp.review.matNote")}</p>` : ""}
<p class="foot">${esc(tf("gp.review.foot", { who: tf("wcard.trade", { trade: tradeWord(d.trade) }).toLowerCase() }))}</p>`;
};

const BODY = {
  package: packageStep, reno: renoStep, trade: tradeStep, job: jobStep, type: typeStep, photo: photoStep, room: roomStep,
  floor: floorStep, size: sizeStep, condition: conditionStep, material: materialStep, design: designStep, pay: payStep, team: teamStep,
  schedule: scheduleStep, time: timeStep, access: accessStep, location: locationStep, meals: mealsStep, survey: surveyStep, review: reviewStep,
};
// Steps that need the earlier choices; an earlier gap sends the user back to it.
const GATES = ["package", "reno", "trade", "job"];

export const render = (route = {}) => {
  // v1 links (#/post/<problem>): out-of-scope problems open their redirect.
  if (route.id && LEGACY_REDIRECTS[route.id]) return LEGACY_REDIRECTS[route.id] === "power_out" ? powerOut.render() : redirectPage.render({ id: LEGACY_REDIRECTS[route.id] });
  let d = openDraft();
  const wanted = route.query?.step;
  if (wanted && wanted !== d.step && stepsFor(d).includes(wanted)) d = setStep(wanted);
  let steps = stepsFor(d);
  const gap = GATES.find((s) => steps.includes(s) && stepError(d, s) && s !== "reno");
  if (gap && steps.indexOf(d.step) > steps.indexOf(gap)) d = setStep(gap);
  if (d.package === "renovation" && renoOutcome(d) !== "ok" && steps.indexOf(d.step) > steps.indexOf("reno")) d = setStep("reno");
  steps = stepsFor(d);
  const step = d.step;
  const job = jobById(d.job);
  const i = steps.indexOf(step);
  const back = i <= 0 ? "#/search" : href(steps[i - 1]);
  const what = job ? t("gp.job." + job.id) : d.package ? t("gp.pkg." + d.package) : "";
  const p = partOf(step);
  const total = step === "review" && !firstIncomplete(d) ? draftTotal(d) : null;
  const bar = step === "review"
    ? (firstIncomplete(d) ? `<a class="btn" href="${href(firstIncomplete(d))}">${t("gp.review.goFix")}</a>`
      : `<span class="sum"><span class="meta">${t("gp.estTotal")} ${sim()}</span><span class="price">${total == null ? t("money.unverifiedShort") : rupiah(total)}</span></span>
<button type="button" class="btn" data-action="publish">${t("gp.publish")}</button>`)
    : `<span class="sum"><span class="meta">${t("gp.nextLabel")}</span><strong>${t("gp." + (steps[i + 1] || "review") + ".title")}</strong></span>
<button type="button" class="btn" data-action="next">${t(step === steps[steps.length - 2] ? "gp.next.review" : "gp.next")}</button>`;
  return `${backLink(back, i <= 0 ? "common.back" : "gp.back")}
<div data-post data-step="${step}">
<div class="progress" aria-hidden="true">${PART_KEYS.map((_, k) => `<span${k <= p ? ' class="on"' : ""}></span>`).join("")}</div>
<p class="small">${esc(tf("gp.partOf", { n: p + 1, total: PART_KEYS.length, part: t("gp.part." + PART_KEYS[p]) }))}</p>
<h1>${t("gp." + step + ".title")}</h1>
${step === "review" ? "" : `<p class="lead">${t("gp." + step + ".lead")}</p>`}
${BODY[step](d, job, route)}
<p class="error" role="alert" data-step-error></p>
${i === 0 ? `<p class="meta with-ic">${icon("circle-check", { size: 16 })}${t("gp.saved")}</p>` : ""}
${d.package ? `<button type="button" class="link danger" data-open-sheet="discard-sheet">${icon("x", { size: 16 })}${t("gp.discard")}</button>
${sheet({ id: "discard-sheet", title: t("gp.discardTitle"), text: esc(tf("gp.discardText", { job: what })), confirmLabel: t("gp.discardConfirm"), cancelLabel: t("common.cancel"), action: "discard", danger: true })}` : ""}
</div>
<div class="bar" data-post-bar>
${bar}
</div>`;
};

// ---- Behaviour ---------------------------------------------------------------

// Re-rendering replaces the controls, so the one that was tapped is focused again.
let pendingFocus = "";

const go = (step) => {
  location.hash = href(step);
};

// Validate the step, then move to the next one (or to a referral).
export const next = (d = getDraft()) => {
  const steps = stepsFor(d);
  const err = stepError(d, d.step);
  if (d.step === "reno" && renoOutcome(d) === "refer") return { redirect: "large_reno" };
  if (err) return { error: err };
  return { step: steps[steps.indexOf(d.step) + 1] || "review" };
};

export const mount = (root, rerender, route = {}) => {
  if (route.id && LEGACY_REDIRECTS[route.id] === "power_out") return powerOut.mount(root, rerender);
  const host = root.querySelector("[data-post]");
  if (!host) return;
  const save = (changes, key) => {
    answer(changes);
    pendingFocus = key || "";
    rerender();
  };
  if (pendingFocus) {
    const el = host.querySelector(`[data-key="${CSS.escape ? CSS.escape(pendingFocus) : pendingFocus}"]`);
    if (el) el.focus();
    pendingFocus = "";
  }
  const showError = (key) => {
    const el = host.querySelector("[data-step-error]");
    if (el) el.textContent = t(key);
  };

  // The bar sits after the steps (last in main, so the router's plain-term lines land above it).
  const onClick = (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.closest(".sheet-wrap")) return;
    const d = getDraft();
    if (btn.dataset.set) {
      const key = btn.dataset.set === "jobOther" ? "job" : btn.dataset.set;
      const changes = { [key]: btn.dataset.val };
      if (btn.dataset.set === "jobOther") changes.trade = jobById(btn.dataset.val).trade;
      const saved = answer(changes);
      if (btn.dataset.advance) {
        const r = next(saved);
        if (r.step) go(r.step);
        return;
      }
      pendingFocus = btn.dataset.key || "";
      rerender();
    } else if (btn.dataset.ahspTier) {
      save({ ahspTier: btn.dataset.ahspTier }, btn.dataset.key);
    } else if (btn.dataset.preset) {
      const [l, w] = btn.dataset.preset.split(",").map(Number);
      save({ size: { length: l, width: w } }, btn.dataset.key);
    } else if (btn.dataset.field && btn.dataset.dir) {
      const f = btn.dataset.field;
      save({ size: { [f]: d.size[f] + Number(btn.dataset.dir) * FIELD_LIMITS[f].step } }, btn.dataset.key);
    } else if (btn.dataset.field && btn.dataset.setnum) {
      save({ size: { [btn.dataset.field]: Number(btn.dataset.setnum) } }, btn.dataset.key);
    } else if (btn.dataset.action === "size-unknown") {
      save({ size: { unknown: !d.size.unknown } }, btn.dataset.key);
    } else if (btn.dataset.action === "remove-photo") {
      save({ photo: null });
    } else if (btn.dataset.action === "next") {
      const r = next(d);
      if (r.redirect) location.hash = "#/redirect/" + r.redirect;
      else if (r.error) showError(r.error);
      else go(r.step);
    } else if (btn.dataset.action === "publish") {
      const missing = firstIncomplete(d);
      if (missing) return go(missing);
      const post = publish();
      // replace: Back from the success screen must not return to a finished draft.
      if (post) location.replace("#/posted/" + post.id + "?new=1");
    }
  };
  [host, root.querySelector("[data-post-bar]")].forEach((el) => el && el.addEventListener("click", onClick));

  host.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches("input[type=radio][data-answer]")) {
      const [k, sub] = el.dataset.answer.split(".");
      let v = el.dataset.num ? Number(el.value) : el.value;
      if (k === "surveyOptIn") v = el.value === "yes";
      save(sub ? { [k]: { [sub]: v } } : { [k]: v }, el.dataset.key);
    } else if (el.matches("input[data-date]")) {
      if (validDate(el.value)) save({ date: el.value }, "");
      else showError("gp.err.date");
    } else if (el.matches("input[data-photo]")) {
      const file = el.files && el.files[0];
      const err = host.querySelector("[data-photo-error]");
      if (!file) return;
      err.textContent = "";
      readPhoto(file).then((url) => save({ photo: url })).catch(() => {
        err.textContent = t("gp.photo.error");
      });
    }
  });

  const form = host.querySelector("[data-job-search]");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = form.querySelector("input").value.trim();
    location.hash = href("job", "&all=1" + (q ? "&q=" + encodeURIComponent(q) : ""));
  });

  mountSheets(host, (action) => {
    if (action === "discard") {
      clearDraft();
      location.hash = "#/search";
    }
  });
};
