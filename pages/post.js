// Guided posting, steps 2 to 4 (step 1 is the problem choice on Cari):
//   #/post/<problem>?step=photo | measure | review
// Every tap saves the draft at once, so closing the app loses nothing. The one
// filled button is sticky at the bottom: Next, Next, then Publish.
import { problemById, FIELD_LIMITS, SIZE_PRESETS } from "../data/problems.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { estimate, quantity } from "../lib/estimate.js";
import {
  STEPS, getDraft, openDraft, setStep, setAnswers, setPhoto, setChecked, clearDraft, publish, unchecked,
} from "../lib/posting.js";
import { readPhoto } from "../lib/photo.js";
import { icon } from "../components/icons.js";
import { art } from "../components/post-art.js";
import { bat } from "../components/halloween.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { stepNumber, TOTAL_STEPS } from "../components/problem-grid.js";
import { backLink } from "./worker.js";
import { esc, rupiah, formatDate, formatNumber } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "post.title";
export const hasCta = true;

const FIELD_ICON = { rooms: "bed-double", size: "ruler", floors: "layers", points: "circle-dot" };

const href = (id, step) => `#/post/${id}?step=${step}`;

const notFound = () => `${backLink("#/search", "post.back.photo")}
<div class="card empty">
${icon("search", { size: 32 })}
<h2>${t("post.notFoundTitle")}</h2>
<p class="meta">${t("post.notFoundText")}</p>
<a class="btn" href="#/search">${t("post.notFoundCta")}</a>
</div>`;

// "2 rooms", "1 floor", "3 drains": one/other forms per language.
const countText = (kind, n, problem) => {
  const base = kind === "points" ? `post.points.${problem.id}` : `post.count.${kind}`;
  return tf(`${base}.${Number(n) === 1 ? "one" : "other"}`, { n: formatNumber(n) });
};

const metres = (n) => tf("post.metres", { n: formatNumber(n) });
const dims = (a) => tf("post.dims", { a: formatNumber(a.length), b: formatNumber(a.width) });

// ---- Controls --------------------------------------------------------------

const stepper = (field, label, valueText) => `<div class="stepper" role="group" aria-label="${esc(label)}">
<button type="button" class="step-btn" data-field="${field}" data-dir="-1" data-key="${field}-" aria-label="${esc(tf("post.less", { what: label }))}">${icon("minus")}</button>
<output class="step-val" aria-live="polite">${esc(valueText)}</output>
<button type="button" class="step-btn" data-field="${field}" data-dir="1" data-key="${field}+" aria-label="${esc(tf("post.more", { what: label }))}">${icon("plus")}</button>
</div>`;

const quick = (field, values, current, label) => `<div class="quick" role="group" aria-label="${esc(label)}">${values.map((v) => {
  const on = Number(current) === v;
  return `<button type="button" class="chip${on ? " on" : ""}" data-field="${field}" data-set="${v}" data-key="${field}=${v}" aria-pressed="${on}">${on ? icon("check", { size: 16 }) : ""}${formatNumber(v)}</button>`;
}).join("")}</div>`;

const figure = (kind, captionKey) => `<figure class="example">${art(kind)}<figcaption>${t(captionKey || "post.art." + kind)}</figcaption></figure>`;

const fieldCard = (kind, title, body) => `<section class="card field">
<h2>${icon(FIELD_ICON[kind], { size: 24 })}${esc(title)}</h2>
${body}
</section>`;

const roomsCard = (_problem, a) => fieldCard("rooms", t("post.field.rooms"), `${figure("rooms")}
${stepper("rooms", t("post.field.rooms"), countText("rooms", a.rooms))}
${quick("rooms", FIELD_LIMITS.rooms.quick, a.rooms, t("post.field.rooms"))}`);

const sizeCard = (problem, a) => {
  const second = problem.second || "width";
  const presets = SIZE_PRESETS.map(([l, w]) => {
    const on = a.length === l && a.width === w;
    return `<button type="button" class="chip${on ? " on" : ""}" data-size="${l},${w}" data-key="size=${l}x${w}" aria-pressed="${on}">${on ? icon("check", { size: 16 }) : ""}${esc(dims({ length: l, width: w }))}</button>`;
  }).join("");
  return fieldCard("size", t("post.sizeLabel." + problem.id), `${figure("size", second === "height" ? "post.art.sizeHeight" : "post.art.size")}
<p class="label">${t("post.field.length")}</p>
${stepper("length", t("post.field.length"), metres(a.length))}
<p class="label">${t("post.field." + second)}</p>
${stepper("width", t("post.field." + second), metres(a.width))}
<p class="label">${t("post.sizePresets")}</p>
<div class="quick" role="group" aria-label="${t("post.sizePresets")}">${presets}</div>`);
};

const floorsCard = (_problem, a) => fieldCard("floors", t("post.field.floors"), `${figure("floors")}
<div class="pick-row" role="radiogroup" aria-label="${t("post.field.floors")}">${[1, 2, 3].map((n) => {
  const on = a.floors === n;
  return `<label class="pick${on ? " on" : ""}"><input type="radio" name="floors" value="${n}" data-field="floors" data-key="floors=${n}"${on ? " checked" : ""}>${on ? icon("check", { size: 20 }) : ""}<span>${esc(countText("floors", n))}</span></label>`;
}).join("")}</div>`);

const pointsCard = (problem, a) => fieldCard("points", t("post.pointsLabel." + problem.id), `${figure("points", "post.art.points." + problem.id)}
${stepper("points", t("post.pointsLabel." + problem.id), countText("points", a.points, problem))}
${quick("points", FIELD_LIMITS.points.quick, a.points, t("post.pointsLabel." + problem.id))}`);

// ---- Steps -----------------------------------------------------------------

const photoStep = (problem, draft) => `<section class="card">
${figure("photo")}
</section>
<section class="card photo-card">
${draft.photo
  ? `<img class="photo-preview" src="${esc(draft.photo)}" alt="${t("post.photoAlt")}" width="320" height="240">`
  : `<div class="photo-empty"><span class="trade-ic">${icon("camera", { size: 28 })}</span><p>${t("post.photoEmpty")}</p></div>`}
<label class="btn tonal block photo-pick">${icon("camera", { size: 20 })}${draft.photo ? t("post.photoChange") : t("post.photoTake")}<input class="photo-input" type="file" accept="image/*" data-photo></label>
<p class="error" role="alert" data-photo-error></p>
${draft.photo ? `<button type="button" class="link" data-action="remove-photo">${icon("x", { size: 16 })}${t("post.photoRemove")}</button>` : ""}
</section>
<p class="meta with-ic">${icon("info", { size: 16 })}${t("post.photoOptional")}</p>`;

const measureStep = (problem, draft) => {
  const a = draft.answers;
  const cards = problem.fields.map((f) => ({ rooms: roomsCard, size: sizeCard, floors: floorsCard, points: pointsCard })[f](problem, a));
  return `${cards.join("\n")}
<p class="qty with-ic" role="status">${icon("ruler", { size: 20 })}${esc(tf("post.qty." + problem.id, { n: formatNumber(quantity(problem, a)) }))}</p>`;
};

// One summary line: a tick box (native checkbox) and an optional Change link.
const sumRow = (draft, { id, label, value, meta = "", extra = "", change = "" }) => `<li class="sumrow">
<label class="check">
<input type="checkbox" data-check="${id}"${draft.checked[id] ? " checked" : ""}>
<span class="box">${icon("check", { size: 20 })}</span>
<span class="body"><span class="k">${esc(label)}</span><strong class="v">${value}</strong>${meta ? `<span class="meta">${meta}</span>` : ""}${extra}</span>
</label>
${change ? `<a class="link" href="${change}">${icon("pencil", { size: 16 })}${t("post.change")}</a>` : ""}
</li>`;

const sizeText = (problem, a) => problem.fields.map((f) => {
  if (f === "size") return dims(a);
  return countText(f, a[f], problem);
}).join(" · ");

const reviewStep = (problem, draft) => {
  const a = draft.answers;
  const e = estimate(problem, a);
  const name = t("post.problem." + problem.id);
  const range = (lo, hi) => tf("post.range", { low: rupiah(lo), high: rupiah(hi) });
  const mats = `<ul class="mats">${e.items.map((i) => `<li><span>${esc(tr("price.item", i.price))} · ${esc(i.qty)} ${esc(tr("price.unit", i.unit))}</span><span class="nowrap">${rupiah(i.standard)}</span></li>`).join("")}</ul>${e.partial ? `<span class="meta">${t("post.partialNote")}</span>` : ""}`;
  const rows = [
    { id: "jobType", label: t("post.sum.jobType"), value: esc(name), meta: esc(tf("post.needs", { skills: problem.skills.slice(0, 2).map((k) => tr("skill", k)).join(", ") })), change: "#/search" },
    { id: "size", label: t("post.sum.size"), value: esc(sizeText(problem, a)), meta: esc(tf("post.qty." + problem.id, { n: formatNumber(e.units) })), change: href(problem.id, "measure") },
    { id: "scale", label: t("post.sum.scale"), value: esc(t("post.scale." + e.scale)), meta: esc(tf("post.crewText", { n: e.crew })) },
    { id: "duration", label: t("post.sum.duration"), value: esc(tf(e.days === 1 ? "post.days.one" : "post.days.other", { n: e.days })), meta: esc(tf("post.durationNote", { n: formatNumber(e.personDays) })) },
    { id: "materials", label: t("post.sum.materials"), value: `<span class="nowrap">${rupiah(e.materialsMid)}</span>`, meta: esc(t("post.materialsNote")), extra: mats },
    { id: "wage", label: t("post.sum.wage"), value: `<span>${esc(range(e.wageLow, e.wageHigh))}</span>`, meta: esc(tf("post.wageNote", { days: e.days, crew: e.crew })) },
    { id: "total", label: t("post.sum.total"), value: `<span class="price nowrap">${rupiah(e.totalMid)}</span>`, meta: esc(tf("post.totalRange", { low: rupiah(e.totalLow), high: rupiah(e.totalHigh) })) },
  ];
  return `<section class="card summary">
${bat(40, { hanging: true, cls: "peek-bat" })}
<div class="phead">
<span class="trade-ic">${icon(problem.icon)}</span>
<div class="body">
<h2>${t("post.summaryTitle")} <span class="tag sim">${t("sim")}</span></h2>
<p class="meta">${esc(name)}</p>
</div>
${draft.photo ? `<img class="thumb" src="${esc(draft.photo)}" alt="${t("post.photoAlt")}" width="56" height="56">` : ""}
</div>
<ul class="sumlist">
${rows.map((r) => sumRow(draft, r)).join("\n")}
</ul>
</section>
<p class="sim-note">${esc(tf("post.simNote", { date: formatDate(e.pricesUpdatedAt), city: tr("city", DEMO_HOMEOWNER.city) }))}</p>
<p class="error" role="alert" data-publish-error></p>`;
};

const ctaFor = (problem, step, draft) => {
  if (step === "photo") return `<a class="btn" href="${href(problem.id, "measure")}">${t("post.next.measure")}</a>`;
  if (step === "measure") return `<a class="btn" href="${href(problem.id, "review")}">${t("post.next.review")}</a>`;
  const e = estimate(problem, draft.answers);
  return `<div class="cta-sum"><span class="meta">${t("post.estTotal")}</span><strong>${rupiah(e.totalMid)}</strong></div>
<button type="button" class="btn" data-action="publish">${t("post.publish")}</button>`;
};

export const render = (route = {}) => {
  const problem = problemById(route.id);
  if (!problem) return notFound();
  // Resume: an existing draft opens at the step it was left on; a new draft starts at the photo.
  const existing = getDraft(problem.id);
  const draft = existing || openDraft(problem.id);
  const wanted = existing && STEPS.includes(route.query?.step) ? route.query.step : draft.step;
  const current = wanted === draft.step ? draft : setStep(problem.id, wanted);
  const step = current.step;
  const body = { photo: photoStep, measure: measureStep, review: reviewStep }[step](problem, current);
  const n = stepNumber(step);
  const name = t("post.problem." + problem.id);
  const back = step === "photo" ? "#/search" : href(problem.id, step === "measure" ? "photo" : "measure");
  return `<div data-post="${problem.id}">
${backLink(back, "post.back." + step)}
<p class="meta">${tf("post.stepOf", { n, total: TOTAL_STEPS })} · ${esc(name)}</p>
<div class="progress" aria-hidden="true">${Array.from({ length: TOTAL_STEPS }, (_, i) => `<span${i < n ? ' class="on"' : ""}></span>`).join("")}</div>
<h1>${t("post.step." + step + ".title")}</h1>
<p class="lead">${t("post.step." + step + ".lead")}</p>
${body}
<p class="meta with-ic">${icon("circle-check", { size: 16 })}${t("post.saved")}</p>
<button type="button" class="link danger" data-open-sheet="discard-sheet">${icon("x", { size: 16 })}${t("post.discard")}</button>
${sheet({ id: "discard-sheet", title: t("post.discardTitle"), text: esc(tf("post.discardText", { job: name })), confirmLabel: t("post.discardConfirm"), cancelLabel: t("common.cancel"), action: "discard", danger: true })}
<div class="sticky-cta">
${ctaFor(problem, step, current)}
</div>
</div>`;
};

// ---- Behaviour -------------------------------------------------------------

// Re-rendering replaces the buttons, so the one that was tapped is focused again.
let pendingFocus = "";

export const mount = (root, rerender) => {
  const host = root.querySelector("[data-post]");
  if (!host) return;
  const id = host.dataset.post;
  const apply = (values, key) => {
    setAnswers(id, values);
    pendingFocus = key || "";
    rerender();
  };

  if (pendingFocus) {
    const el = host.querySelector(`[data-key="${pendingFocus}"]`);
    if (el) el.focus();
    pendingFocus = "";
  }

  host.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const d = getDraft(id);
    if (btn.dataset.size) {
      const [l, w] = btn.dataset.size.split(",").map(Number);
      apply({ length: l, width: w }, btn.dataset.key);
    } else if (btn.dataset.field && btn.dataset.dir) {
      const lim = FIELD_LIMITS[btn.dataset.field];
      apply({ [btn.dataset.field]: d.answers[btn.dataset.field] + Number(btn.dataset.dir) * lim.step }, btn.dataset.key);
    } else if (btn.dataset.field && btn.dataset.set) {
      apply({ [btn.dataset.field]: Number(btn.dataset.set) }, btn.dataset.key);
    } else if (btn.dataset.action === "remove-photo") {
      setPhoto(id, null);
      rerender();
    } else if (btn.dataset.action === "publish") {
      const left = unchecked(d);
      const err = host.querySelector("[data-publish-error]");
      if (left.length) {
        err.textContent = tf("post.publishError", { n: left.length });
        const first = host.querySelector(`[data-check="${left[0]}"]`);
        if (first) {
          first.focus();
          if (first.scrollIntoView) first.scrollIntoView({ block: "center" });
        }
        return;
      }
      const post = publish(id);
      // replace: Back from the success screen must not return to a finished draft.
      if (post) location.replace("#/posted/" + post.id);
    }
  });

  host.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches("input[type=radio][data-field]")) {
      apply({ [el.dataset.field]: Number(el.value) }, el.dataset.key);
    } else if (el.matches("input[type=checkbox][data-check]")) {
      const d = setChecked(id, el.dataset.check, el.checked);
      const err = host.querySelector("[data-publish-error]");
      if (err && d && !unchecked(d).length) err.textContent = "";
    } else if (el.matches("input[data-photo]")) {
      const file = el.files && el.files[0];
      const err = host.querySelector("[data-photo-error]");
      if (!file) return;
      err.textContent = "";
      readPhoto(file)
        .then((url) => {
          setPhoto(id, url);
          rerender();
        })
        .catch(() => {
          err.textContent = t("post.photoError");
        });
    }
  });

  mountSheets(host, (action) => {
    if (action === "discard") {
      clearDraft(id);
      location.hash = "#/search";
    }
  });
};
