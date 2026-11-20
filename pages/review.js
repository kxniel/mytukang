// Double-blind review screen (design.md screen 18; spec completion-review F1-F5).
// The homeowner rates the tukang (1-5 stars + text); the tukang fills in
// "Penilaian Pemilik" (automatic facts + 2 yes/no + 140 characters, no stars).
// Each side sees only its own review until both are in or 48 hours pass; then
// both are shown at once. The other party's form carries SIMULASI.
import { byId } from "../data/tukang.js";
import { getOrder, reviewTukangNow, reviewOwnerNow } from "../lib/order.js";
import { canReview, visibleTo, ownerFacts, OWNER_QUESTIONS, ANSWERS } from "../lib/review.js";
import { getPost } from "../lib/posting.js";
import { markReadFor, sinceAction } from "../lib/notify.js";
import { getRole } from "../lib/store.js";
import { ORDER } from "../lib/config.js";
import { backLink } from "./worker.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { ratingIcons } from "../components/halloween.js";
import { esc, stampOf, firstName } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "rv.title";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const me = () => (getRole() === "tukang" ? "tukang" : "owner");
const side = (party) => (party === me() ? "" : ` ${sim()}`);
const err = (key) => (key ? `<p class="error" role="alert">${esc(t(key))}</p>` : "");

let actedAt = 0;
let draft = { id: null, stars: 0, text: "", answers: {}, otext: "", error: "", oerror: "" };
const mine = (id) => (draft.id === id ? draft : (draft = { id, stars: 0, text: "", answers: {}, otext: "", error: "", oerror: "" }));

const starRow = (n) => `<span class="stars" role="img" aria-label="${esc(tf("rv.starsAria", { n }))}">${ratingIcons(n, (k) => Array.from({ length: 5 }, (_, i) => icon("star", { size: 20, filled: true, cls: "star" + (i < k ? "" : " off") })).join(""))}</span>`;

const mealsOf = (o) => o.deal?.meals ?? (o.postId ? getPost(o.postId)?.answers?.meals ?? null : null);

const factList = (f) => `<ul class="checks facts">
<li>${icon(f.paidOnTime ? "circle-check" : "info", { size: 20 })}<span>${t("rv.f.paidOnTime." + (f.paidOnTime ? "yes" : "no"))}</span></li>
<li>${icon(f.scopeRespected ? "circle-check" : "info", { size: 20 })}<span>${t("rv.f.scope." + (f.scopeRespected ? "yes" : "no"))}</span></li>
<li>${icon("info", { size: 20 })}<span>${t("rv.f.suguhan." + f.suguhan)}</span></li>
</ul>`;

const flagNote = (r) => (r.flags?.length ? `<p class="meta">${t("rv.moderated")}</p>` : "");

// ---- The homeowner's review of the tukang ------------------------------------
const tukangReviewCard = (o, x, v, d, open, main) => {
  const r = v.tukang;
  const sent = Boolean(o.reviews.tukang);
  let body;
  if (r) body = `${starRow(r.stars)}${r.text ? `<p class="quote">${esc(r.text)}</p>` : ""}${flagNote(r)}<p class="meta">${esc(stampOf(r.at))}</p>`;
  else if (sent) body = `<p class="meta with-ic">${icon("lock", { size: 16 })}${t("rv.sentHidden")}</p>`;
  else if (!open) body = `<p class="meta">${t("rv.missed")}</p>`;
  else body = `<form data-rv-tukang novalidate>
<fieldset class="group"><legend><h3>${esc(tf("rv.rate", { name: firstName(x.name) }))}</h3></legend>
<div class="star-pick">${[1, 2, 3, 4, 5].map((n) => `<label class="star-opt"><input type="radio" name="stars" value="${n}"${d.stars === n ? " checked" : ""}><span class="sr-only">${esc(tf("rv.starsAria", { n }))}</span>${icon("star", { size: 32, filled: true, cls: "star" + (n <= d.stars ? "" : " off") })}</label>`).join("")}</div>
<p class="meta" data-star-text>${esc(d.stars ? tf("rv.starsAria", { n: d.stars }) : t("rv.tapStars"))}</p>
</fieldset>
<label class="label" for="rv-text">${esc(tf("rv.text", { max: ORDER.text.review }))}</label>
<textarea class="input area" id="rv-text" name="text" maxlength="${ORDER.text.review}" rows="3">${esc(d.text)}</textarea>
${err(d.error)}
<button type="submit" class="btn ${main ? "" : "tonal "}block">${icon("send", { size: 20 })}${t("rv.send")}</button>
</form>`;
  return `<section class="card rv-card" data-rv="tukang" data-rv-sent="${sent}">
<div class="phead">${avatar(x.name)}<div class="body"><h2>${esc(tf("rv.forTukang", { name: x.name }))}${side("owner")}</h2><p class="meta">${t("rv.forTukangLead")}</p></div></div>
${body}
</section>`;
};

// ---- Penilaian Pemilik (the tukang about the homeowner) -------------------------
const ownerReviewCard = (o, v, d, open, main) => {
  const r = v.owner;
  const sent = Boolean(o.reviews.owner);
  let body;
  if (r) body = `${factList(r.facts)}
<dl class="rows">${OWNER_QUESTIONS.map((q) => `<div><dt>${t("rv.q." + q)}</dt><dd><strong>${t("rv.a." + r.answers[q])}</strong></dd></div>`).join("")}</dl>
${r.text ? `<p class="quote">${esc(r.text)}</p>` : ""}${flagNote(r)}<p class="meta">${esc(stampOf(r.at))}</p>`;
  else if (sent) body = `<p class="meta with-ic">${icon("lock", { size: 16 })}${t("rv.sentHidden")}</p>`;
  else if (!open) body = `<p class="meta">${t("rv.missed")}</p>`;
  else body = `<form data-rv-owner novalidate>
<h3>${t("rv.factsTitle")}</h3>
${factList(ownerFacts(o, mealsOf(o)))}
${OWNER_QUESTIONS.map((q) => `<fieldset class="group"><legend><h3>${t("rv.q." + q)}</h3></legend>
${ANSWERS.map((a) => `<label class="opt${d.answers[q] === a ? " on" : ""}"><input type="radio" name="${q}" value="${a}"${d.answers[q] === a ? " checked" : ""}><span class="body"><strong>${t("rv.a." + a)}</strong></span></label>`).join("")}
</fieldset>`).join("")}
<label class="label" for="rv-otext">${esc(tf("rv.otext", { max: ORDER.text.owner }))}</label>
<textarea class="input area" id="rv-otext" name="otext" maxlength="${ORDER.text.owner}" rows="2">${esc(d.otext)}</textarea>
<p class="meta" data-count>${esc(tf("rv.count", { n: d.otext.length, max: ORDER.text.owner }))}</p>
<p class="meta">${t("rv.moderation")}</p>
${err(d.oerror)}
<button type="submit" class="btn ${main ? "" : "tonal "}block">${icon("send", { size: 20 })}${t("rv.osend")}</button>
</form>`;
  return `<section class="card rv-card" data-rv="owner" data-rv-sent="${sent}">
<h2>${icon("users", { size: 24 })}${t("rv.forOwner")}${side("tukang")}</h2>
<p class="meta">${t("rv.forOwnerLead")}</p>
${body}
</section>`;
};

export const render = (route = {}) => {
  const o = getOrder(route.id);
  const x = o && byId(o.tukangId);
  if (!o || !x) return `<div class="card empty">${icon("star", { size: 32 })}
<h2>${t("booked.missingTitle")}</h2><p class="meta">${t("booked.missingText")}</p>
<a class="btn" href="#/orders">${t("booked.cta")}</a></div>`;
  const back = backLink("#/booking/" + esc(o.id), "cp.back");
  if (!canReview(o) || !o.reviews) return `${back}<h1>${t("rv.title")}</h1>
<section class="card"><p>${t("rv.notYet")}</p></section>
<a class="btn block" href="#/booking/${esc(o.id)}">${t("cp.back")}</a>`;
  const d = mine(o.id);
  const rv = o.reviews;
  const v = visibleTo(o, me());
  const open = rv.state === "hidden" && Date.now() < rv.closesAt;
  const sentTag = (k) => `<span class="tag${rv[k] ? " ok" : ""}">${icon(rv[k] ? "circle-check" : "clock", { size: 16 })}${t("rv.st." + k + (rv[k] ? ".sent" : ".wait"))}</span>`;
  const status = v.revealed
    ? `<p class="with-ic ok-text">${icon("circle-check", { size: 20 })}<strong>${esc(tf("rv.revealedAt", { when: stampOf(rv.revealedAt) }))}</strong></p>`
    : `<p class="with-ic">${icon("lock", { size: 20 })}<strong>${esc(tf("rv.hiddenUntil", { when: stampOf(rv.closesAt) }))}</strong></p>`;
  // One filled button: my own open form first, else the other party's, else Back.
  const mineKey = me() === "owner" ? "tukang" : "owner";
  const otherKey = mineKey === "tukang" ? "owner" : "tukang";
  const main = open && !rv[mineKey] ? mineKey : open && !rv[otherKey] ? otherKey : null;
  return `${back}
<h1>${t("rv.title")}</h1>
<section class="card rv-status" data-rv-state="${esc(rv.state)}">
<h2>${t(v.revealed ? "rv.revealedTitle" : "rv.hiddenTitle")}</h2>
${status}
<p class="meta">${t("rv.blindLead")}</p>
<p class="tags">${sentTag("tukang")}${sentTag("owner")}</p>
</section>
${tukangReviewCard(o, x, v, d, open, main === "tukang")}
${ownerReviewCard(o, v, d, open, main === "owner")}
<p class="note">${t("rv.note")}</p>
<a class="btn ${main ? "outline " : ""}block" href="#/booking/${esc(o.id)}">${t("cp.back")}</a>`;
};

export const mount = (root, rerender, route = {}) => {
  const id = route.id;
  if (!getOrder(id)) return;
  const d = mine(id);
  markReadFor(id, me(), sinceAction(actedAt));
  root.querySelectorAll("label.opt input").forEach((inp) => inp.addEventListener("change", () => {
    root.querySelectorAll(`input[name="${inp.name}"]`).forEach((r) => r.closest("label").classList.toggle("on", r.checked));
    d.answers[inp.name] = inp.value;
  }));
  root.querySelectorAll('input[name="stars"]').forEach((inp) => inp.addEventListener("change", () => {
    d.stars = Number(inp.value);
    root.querySelectorAll(".star-opt .star").forEach((s, i) => s.classList.toggle("off", i >= d.stars));
    const line = root.querySelector("[data-star-text]");
    if (line) line.textContent = tf("rv.starsAria", { n: d.stars });
  }));
  const text = root.querySelector("#rv-text");
  if (text) text.addEventListener("input", () => { d.text = text.value; });
  const otext = root.querySelector("#rv-otext");
  if (otext) otext.addEventListener("input", () => {
    d.otext = otext.value;
    const c = root.querySelector("[data-count]");
    if (c) c.textContent = tf("rv.count", { n: otext.value.length, max: ORDER.text.owner });
  });
  const ft = root.querySelector("[data-rv-tukang]");
  if (ft) ft.addEventListener("submit", (e) => {
    e.preventDefault();
    actedAt = Date.now();
    const r = reviewTukangNow(id, { stars: d.stars, text: d.text });
    d.error = r.ok ? "" : "rv.err." + r.error;
    rerender();
  });
  const fo = root.querySelector("[data-rv-owner]");
  if (fo) fo.addEventListener("submit", (e) => {
    e.preventDefault();
    const answers = Object.fromEntries(OWNER_QUESTIONS.map((q) => [q, fo.querySelector(`input[name="${q}"]:checked`)?.value]));
    actedAt = Date.now();
    const r = reviewOwnerNow(id, { answers, text: d.otext });
    d.oerror = r.ok ? "" : "rv.err." + r.error;
    rerender();
  });
};
