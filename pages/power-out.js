// "Listrik mati" (power outage): a Tier 2 emergency job INSIDE the app
// (Keputusan Final v1.1 EL-01, EL-07, EL-08, §3.8, §3.15). Not a redirect.
// One question decides the path:
//   the cause is outside the house (neighbours / street lights off too):
//     PLN 123 guidance only (the grid is PLN's, not a tukang job);
//   the cause is inside the house (or not sure): diagnosis + repair by a
//     "Listrik Bersertifikat" tukang (certificate verified via the official
//     registry, EL-02/EL-03), response within 2 hours (EL-07), Bandung
//     per-point labour prices as ranges (EL-08), 30-day warranty (EL-04).
// New installations / new panels / power upgrades stay Tier 3: the certified
// partner directory (Phase 2). The directory and the tukang list are SIMULASI.
import { TUKANG } from "../data/tukang.js";
import { CERTIFIED_JOBS } from "../data/catalog.js";
import { ORDER } from "../lib/config.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { esc, rupiah, fixed, formatDate } from "../lib/format.js";
import { avatar } from "../components/tukang-card.js";
import { distanceKm, placeOf } from "../lib/matching/geo.js";
import { PLACES } from "../data/places.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "po.title";

const JOB = CERTIFIED_JOBS.find((j) => j.id === "power_out");

// Tukang with a verified Tier 2 electrical certificate (EL-02, EL-03).
export const certifiedTukang = (list = TUKANG) => list.filter((x) => (x.certificates || []).some((c) => c.kind === "electrical_tier2" && c.status === "verified"));

// §3.8: fewer than 5 verified Tier 2 tukang in the city = "ketersediaan terbatas".
export const LIMITED_BELOW = 5;

// One certified tukang with the booking action (spec p12-residuals R2).
const tukangRow = (x) => {
  const km = distanceKm(placeOf(x), PLACES[DEMO_HOMEOWNER.place]);
  const cert = (x.certificates || []).find((c) => c.kind === "electrical_tier2");
  return `<li class="po-row" data-po-tk="${esc(x.id)}">${avatar(x.name)}<div class="body"><strong>${esc(x.name)}</strong>
<p class="meta">${esc([x.rating ? `★ ${fixed(x.rating, 1)}` : t("lb.new"), Number.isFinite(km) ? tf("match.km", { km: fixed(km, 1) }) : ""].filter(Boolean).join(" · "))}</p>
<p class="meta">${esc(tf("po.list.cert", { until: formatDate(cert.validUntil) }))}</p></div>
<a class="btn tonal" href="#/book/${esc(x.id)}?job=power_out" data-po-book="${esc(x.id)}">${t("po.list.book")}</a></li>`;
};

// The triage answer (cause outside / inside / unsure), per visit.
let answer = null;

const choice = (v, on) => `<button type="button" class="chip${on ? " on" : ""}" data-po="${v}" aria-pressed="${on}">${t("po.q." + v)}</button>`;

const outsideCard = () => `<section class="card" data-po-path="outside">
<h2>${icon("info", { size: 24 })}${t("po.out.title")}</h2>
<p>${t("po.out.text")}</p>
<ul class="checks">
<li>${icon("check", { size: 20 })}<span>${t("po.out.call")}</span></li>
<li>${icon("check", { size: 20 })}<span>${t("po.out.app")}</span></li>
<li>${icon("check", { size: 20 })}<span>${t("po.out.wait")}</span></li>
</ul>
<p class="meta">${t("po.out.notJob")}</p>
</section>`;

const pointRows = () => JOB.points.map((p) => `<div><dt>${t("po.pt." + p.id)}</dt><dd class="nowrap">${esc(p.range ? tf("gp.range", { low: rupiah(p.range[0]), high: rupiah(p.range[1]) }) : rupiah(p.price))}</dd></div>`).join("");

const insideCard = () => {
  const list = certifiedTukang();
  return `<section class="card" data-po-path="inside">
<h2>${icon("zap", { size: 24 })}${t("po.in.title")}</h2>
<p>${t("po.in.text")}</p>
<ul class="checks">
<li>${icon("clock", { size: 20 })}<span>${esc(tf("po.in.respond", { h: JOB.respondHours }))}</span></li>
<li>${icon("shield-check", { size: 20 })}<span>${esc(tf("po.in.warranty", { days: ORDER.warrantyByTrade.electrical }))}</span></li>
<li>${icon("badge-check", { size: 20 })}<span>${t("po.in.cert")}</span></li>
</ul>
<h3>${t("po.in.pricesTitle")}</h3>
<dl class="rows">${pointRows()}</dl>
<p class="meta">${t("po.in.pricesNote")}</p>
<p class="meta">${t("pricenote.warn")}</p>
${list.length < LIMITED_BELOW ? `<p class="meta with-ic" role="status" data-po-limited>${icon("info", { size: 16 })}${esc(list.length ? tf("po.in.limitedN", { n: list.length }) : t("po.in.limited"))}</p>` : ""}
</section>
${list.length ? `<section class="card" data-po-tukang="${list.length}">
<h2>${icon("badge-check", { size: 24 })}${t("po.list.title")}</h2>
<ul class="po-list">${list.map(tukangRow).join("")}</ul>
</section>` : ""}
<section class="card warn-card" role="note">${icon("triangle-alert")}<div class="body"><strong>${t("po.in.nidiTitle")}</strong><p class="meta">${t("po.in.nidi")}</p></div></section>`;
};

export const render = () => `${backLink("#/post?step=job")}
<section class="card redirect-card">
<span class="trade-ic">${icon("zap")}</span>
<h1>${t("po.title")} <span class="tag sim">${t("sim")}</span></h1>
<p class="lead">${t("po.lead")}</p>
<p class="tags"><span class="tag">${t("po.tier2")}</span><span class="tag">${t("po.emergency")}</span></p>
</section>
<section class="card warn-card" role="note">${icon("zap")}<div class="body"><strong>${t("redirect.safetyTitle")}</strong><p class="meta">${t("redirect.safetyText")}</p></div></section>
<section class="card">
<h2>${t("po.q.title")}</h2>
<div class="quick" role="group" aria-label="${t("po.q.title")}">${["outside", "inside", "unsure"].map((v) => choice(v, answer === v)).join("")}</div>
</section>
${answer === "outside" ? outsideCard() : answer ? insideCard() : ""}
<section class="card">
<h2>${t("po.t3.title")}</h2>
<p class="meta">${t("po.t3.text")}</p>
<p class="tags"><span class="tag">${t("redirect.phase2")}</span></p>
</section>
<a class="btn block outline" href="#/home">${t("redirect.home")}</a>`;

export const mount = (root, rerender) => {
  root.querySelectorAll("[data-po]").forEach((b) => b.addEventListener("click", () => {
    answer = b.dataset.po;
    rerender();
  }));
};

// For tests: set the triage answer.
export const setAnswer = (v) => { answer = ["outside", "inside", "unsure"].includes(v) ? v : null; };
