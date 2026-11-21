// Tukang cards for a ranked list (spec .kiro/specs/find-tukang/ D1-D4), drawn
// after the approved mockup "2 · Cari Tukang": position 1 = full-width photo
// card with the "Disarankan" (Recommended) label; the next ones = 2-up photo cards; position 3
// carries the exploration label. Location is kecamatan level, never an address.
import { PLACES } from "../data/places.js";
import { MATCHING } from "../lib/config.js";
import { mainTrade } from "../lib/search.js";
import { isVerified } from "../lib/profile.js";
import { placeOf } from "../lib/matching/index.js";
import { icon } from "./icons.js";
import { initials } from "./tukang-card.js";
import { esc, rupiah, decimal, formatNumber } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

// "Plat D · Kota Bandung" (English UI "Plate D · Bandung City").
export const plateLabel = (tukang) => {
  const p = placeOf(tukang, PLACES);
  return p ? tf("match.plate", { plate: p.plate, city: tr("city", p.city) }) : "";
};

// Kecamatan (or city) and the distance from the job.
export const areaLine = (tukang, km) => {
  const p = placeOf(tukang, PLACES);
  const where = p?.district || (p ? tr("city", p.city) : tr("city", tukang.city));
  const dist = !Number.isFinite(km) ? "" : km < 1 ? t("match.kmNear") : tf("match.km", { km: formatNumber(km) });
  return dist ? `${where} · ${dist}` : where;
};

// "Rp230.000–260.000" (one amount when the range is a single rate).
export const rangeText = (r) => (r.high > r.low ? `${rupiah(r.low)}–${rupiah(r.high).replace(/^Rp/, "")}` : rupiah(r.low));

const BAND_CLS = { green: "g", yellow: "y", premium: "p", red: "r", over: "r" };

// P4 traffic light as a pill with text (never colour alone).
export const lightPill = (inputs) => (inputs.light
  ? `<span class="band ${BAND_CLS[inputs.light.band]}">${esc(tf("match.band." + inputs.light.band, { pct: inputs.pct }))}</span>`
  : `<span class="band p">${t("match.band.none")}</span>`);

const photo = (tukang, trade) => (trade?.photo
  ? `<img class="tk-photo" src="${esc(trade.photo)}" alt="${esc(tf("match.photoAlt", { name: tukang.name, trade: t("trade." + trade.id) }))}" loading="lazy" decoding="async" style="object-position:${esc(trade.focus || "50% 30%")}">`
  : `<span class="wk-av" aria-hidden="true">${esc(initials(tukang.name))}</span>`);

// Sample work: the trade's photos, else a tinted tile with the trade icon and the photo count.
const samples = (tukang, trade) => {
  const n = (tukang.portfolio || []).reduce((s, p) => s + (p.photos || 0), 0);
  const pics = (trade?.samples || []).map((src) => `<img class="tk-sample" src="${esc(src)}" alt="" loading="lazy" decoding="async">`).join("");
  return `<div class="wk-work" aria-label="${esc(tf("match.workAria", { n }))}">${pics || `<span class="wk-tile" aria-hidden="true">${icon(trade?.icon || "image", { size: 20 })}</span>`}<span class="meta">${esc(tf("match.work", { n }))}</span></div>`;
};

const jobsLine = (inputs) => (inputs.completed < MATCHING.exploreMaxJobs
  ? tf("match.newJobs", { n: inputs.completed })
  : tf("match.jobs", { n: inputs.completed }));

const ratingText = (tukang, inputs) =>
  `<span class="wk-rate">${icon("star", { size: 16, filled: true, cls: "star" })}<b>${esc(decimal(inputs.stars))}</b> <span class="meta">(${esc(tukang.reviewCount || 0)})</span></span>`;

// One card. x: an entry of rankFor().list. href: the "Pilih" link.
export const matchCard = (x, href) => {
  const { tukang, inputs } = x;
  const trade = mainTrade(tukang);
  const big = x.position === 1;
  const flag = x.best
    ? `<span class="wk-flag">${icon("sparkles", { size: 16 })}${t("match.best")}</span>`
    : x.explore ? `<span class="wk-flag">${icon("users", { size: 16 })}${t("match.explore")}</span>` : "";
  const skills = tukang.skills.slice(0, 3).map((k) => tr("skill", k)).join(" · ");
  const price = `<p class="price">${esc(rangeText(inputs.range))}<span class="per">${t("card.perDay")}</span></p>`;
  return `<article class="wk${big ? " big" : ""}" data-tukang="${esc(tukang.id)}" data-position="${x.position}"${x.explore ? " data-explore" : ""}>
<div class="wk-ph">${photo(tukang, trade)}${flag}</div>
<div class="wk-info">
<h3 class="wk-nm"><span class="ell">${esc(tukang.name)}</span>${isVerified(tukang) ? `<span class="vf" role="img" aria-label="${t("tp.verified")}">${icon("badge-check", { size: 18 })}</span>` : ""}</h3>
<p class="meta ell">${esc(areaLine(tukang, inputs.km))}</p>
<p class="meta ell wk-plate">${icon("map-pin", { size: 16 })}<span class="ell">${esc(plateLabel(tukang))}</span></p>
<p class="wk-skills ell">${esc(skills)}</p>
<p class="wk-trust">${ratingText(tukang, inputs)}<span class="meta">${icon("circle-check", { size: 16 })}${esc(jobsLine(inputs))}</span></p>
${samples(tukang, trade)}
${price}
<div class="wk-foot">${lightPill(inputs)}<a class="wk-pick" href="${esc(href)}">${t("match.pick")}</a></div>
</div>
</article>`;
};

// The whole list: the first card full width, then 2 per row.
export const matchList = (list, hrefOf) => {
  if (!list.length) return "";
  const [first, ...rest] = list;
  return `<div class="wk-list">
${matchCard(first, hrefOf(first.tukang))}
${rest.length ? `<div class="wk-grid">${rest.map((x) => matchCard(x, hrefOf(x.tukang))).join("\n")}</div>` : ""}
</div>`;
};
