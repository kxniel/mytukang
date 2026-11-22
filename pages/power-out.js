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
// partner directory (Phase 2), linked from the Tier 3 card (pages/partners.js,
// §3.8). The directory and the tukang list are SIMULASI.
import { TUKANG } from "../data/tukang.js";
import { CERTIFIED_JOBS } from "../data/catalog.js";
import { ORDER } from "../lib/config.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { esc, rupiah, fixed, formatDate, initials } from "../lib/format.js";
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

// One certified tukang with the booking action (spec p12-residuals R2), as a
// C row: face, name, rating and distance, the certificate, "Pesan".
const tukangRow = (x) => {
  const km = distanceKm(placeOf(x), PLACES[DEMO_HOMEOWNER.place]);
  const cert = (x.certificates || []).find((c) => c.kind === "electrical_tier2");
  return `<li data-po-tk="${esc(x.id)}"><span class="hrow"><span class="face" aria-hidden="true">${esc(initials(x.name))}</span><span class="grow"><strong class="d-block">${esc(x.name)}</strong>
<span class="meta d-block">${esc([x.rating ? `★ ${fixed(x.rating, 1)}` : t("lb.new"), Number.isFinite(km) ? tf("match.km", { km: fixed(km, 1) }) : ""].filter(Boolean).join(" · "))}</span>
<span class="small d-block">${esc(tf("po.list.cert", { until: formatDate(cert.validUntil) }))}</span></span></span>
<a class="btn tonal sm" href="#/book/${esc(x.id)}?job=power_out" data-po-book="${esc(x.id)}">${t("po.list.book")}</a></li>`;
};

// The triage answer (cause outside / inside / unsure), per visit.
let answer = null;

const choice = (v, on) => `<button type="button" class="cchip" data-po="${v}" aria-pressed="${on}">${t("po.q." + v)}</button>`;

const outsideCard = () => `<section class="surface sec" data-po-path="outside">
<h2>${t("po.out.title")}</h2>
<p>${t("po.out.text")}</p>
<ol class="tasks stack-8">
<li>${t("po.out.call")}</li>
<li>${t("po.out.app")}</li>
<li>${t("po.out.wait")}</li>
</ol>
<p class="meta">${t("po.out.notJob")}</p>
</section>`;

const pointRows = () => JOB.points.map((p) => `<li><span>${t("po.pt." + p.id)}</span><span class="price">${esc(p.range ? tf("gp.range", { low: rupiah(p.range[0]), high: rupiah(p.range[1]) }) : rupiah(p.price))}</span></li>`).join("");

const insideCard = () => {
  const list = certifiedTukang();
  return `<section class="surface sec" data-po-path="inside">
<h2>${t("po.in.title")}</h2>
<p>${t("po.in.text")}</p>
<div class="facts">
<span>${icon("clock", { size: 16 })} ${esc(tf("po.in.respond", { h: JOB.respondHours }))}</span>
<span>${icon("shield-check", { size: 16 })} ${esc(tf("po.in.warranty", { days: ORDER.warrantyByTrade.electrical }))}</span>
<span>${icon("badge-check", { size: 16 })} ${t("po.in.cert")}</span>
</div>
<h3 class="sec">${t("po.in.pricesTitle")}</h3>
<ul class="lines">${pointRows()}</ul>
<p class="meta">${t("po.in.pricesNote")}</p>
<p class="meta">${t("pricenote.warn")}</p>
${list.length < LIMITED_BELOW ? `<p class="callout warn sec" role="status" data-po-limited>${esc(list.length ? tf("po.in.limitedN", { n: list.length }) : t("po.in.limited"))}</p>` : ""}
</section>
${list.length ? `<section class="surface sec" data-po-tukang="${list.length}">
<h2>${t("po.list.title")}</h2>
<ul class="lines">${list.map(tukangRow).join("")}</ul>
</section>` : ""}
<div class="callout warn sec" role="note"><strong>${t("po.in.nidiTitle")}</strong><br>${t("po.in.nidi")}</div>`;
};

// Undrawn (design §10.8): C surfaces; the safety warning is a .callout.bad,
// the NIDI / SLO rule a .callout.warn; the screen carries SIMULASI.
export const render = () => `${backLink("#/post?step=job")}
<section class="surface sec" data-po>
<div class="hrow"><span class="ico" aria-hidden="true">${icon("zap", { size: 24 })}</span><h1 class="grow">${t("po.title")}</h1><span class="sim">${t("sim")}</span></div>
<p class="sec">${t("po.lead")}</p>
<p class="chips-row"><span class="ctag">${t("po.tier2")}</span><span class="ctag warn">${t("po.emergency")}</span></p>
</section>
<div class="callout bad sec" role="note"><strong>${t("redirect.safetyTitle")}</strong><br>${t("redirect.safetyText")}</div>
<section class="surface sec">
<h2>${t("po.q.title")}</h2>
<div class="chips-row" role="group" aria-label="${t("po.q.title")}">${["outside", "inside", "unsure"].map((v) => choice(v, answer === v)).join("")}</div>
</section>
${answer === "outside" ? outsideCard() : answer ? insideCard() : ""}
<section class="surface sec">
<h2>${t("po.t3.title")}</h2>
<p class="meta">${t("po.t3.text")}</p>
<p class="chips-row"><span class="ctag">${t("redirect.phase2")}</span></p>
<a class="btn quiet block" href="#/partners" data-po-partners>${t("po.t3.link")}</a>
</section>
<a class="btn quiet block" href="#/home">${t("redirect.home")}</a>`;

export const mount = (root, rerender) => {
  root.querySelectorAll("[data-po]").forEach((b) => b.addEventListener("click", () => {
    answer = b.dataset.po;
    rerender();
  }));
};

// For tests: set the triage answer.
export const setAnswer = (v) => { answer = ["outside", "inside", "unsure"].includes(v) ? v : null; };
