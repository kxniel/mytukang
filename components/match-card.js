// Tukang cards for a ranked list (spec .kiro/specs/find-tukang/ D1-D4), drawn
// after the approved mockup "2 · Cari Tukang": position 1 = full-width photo
// card with the "Disarankan" (Recommended) label; the next ones = 2-up photo cards; position 3
// carries the exploration label. Location is kecamatan level, never an address.
import { PLACES } from "../data/places.js";
import { TUKANG } from "../data/tukang.js";
import { wageBands } from "../lib/pricing/wages.js";
import { MATCHING } from "../lib/config.js";
import { mainTrade } from "../lib/search.js";
import { isVerified, rateStale } from "../lib/profile.js";
import { placeOf } from "../lib/matching/index.js";
import { icon } from "./icons.js";
import { initials } from "./tukang-card.js";
import { esc, rupiah, decimal, formatNumber, formatDate } from "../lib/format.js";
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

// ---- Direction C (mockup c-full search.html .wk, worker-profile.html) ----
// Shared by the Cari card (workerCard) and the worker profile (components/tukang-profile.js).
const LIGHT_CLS = { green: "ok", yellow: "warn", premium: "warn", red: "bad", over: "bad" };

// "{trade} tukang" in the reading language ("Tukang cat" / "Painting tukang").
export const tradeWord = (id) => (id ? t("trade." + id).toLowerCase() : "");
export const tradeTitle = (id) => {
  const s = tf("wcard.trade", { trade: tradeWord(id) });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// P4 traffic light as a C tag with text (never colour alone).
export const lightTag = (inputs) => (inputs.light
  ? `<span class="ctag ${LIGHT_CLS[inputs.light.band]}">${esc(tf("match.band." + inputs.light.band, { pct: inputs.pct }))}</span>`
  : `<span class="ctag">${t("match.band.none")}</span>`);

// "Babakan Ciparay, Kota Bandung" (kecamatan + city), never an address.
export const placeText = (tukang) => {
  const p = placeOf(tukang, PLACES);
  if (!p) return tr("city", tukang.city);
  return p.district ? `${p.district}, ${tr("city", p.city)}` : tr("city", p.city);
};
// "Plat D (Kota Bandung)" (profile head).
export const plateText = (tukang) => {
  const p = placeOf(tukang, PLACES);
  return p ? tf("wcard.plate", { plate: p.plate, city: tr("city", p.city) }) : tr("city", tukang.city);
};
export const kmText = (km) => (!Number.isFinite(km) ? "" : km < 1 ? t("match.kmNear") : tf("match.km", { km: formatNumber(km) }));

// "★ 4,9 (68 ulasan) · 74 pekerjaan selesai"; long: "4,9 dari 68 ulasan".
export const ratingFact = (stars, n, completed, long = false) => {
  const rating = n
    ? `<span class="sr-only">${t("tp.rating")}</span>${icon("star", { size: 16, filled: true, cls: "star" })} <b>${esc(decimal(stars))}</b> ${esc(tf(long ? "wcard.ofReviews" : "wcard.reviews", { n }))}`
    : esc(t("card.noReviews"));
  return `${rating} · <b>${esc(completed)}</b> ${t("wcard.done")}`;
};

// The rate source line (Final R14.5) and the 30-day unverified marker (R14.6).
export const rateSource = (tukang) => `<span data-rate-source>${esc(tf("rate.source", { date: formatDate(tukang.rateUpdatedAt) }))}</span>${rateStale(tukang) ? ` <span class="ctag warn" data-rate-stale>${t("money.unverifiedShort")}</span>` : ""}`;

// The rate-light basis: the median day wage the matcher uses for a trade
// (lib/matching/job.js medianOf = lib/pricing/wages.js wageBands), only when it
// comes from tukang of that trade. -> { mid, n } or null.
export const medianOfTrade = (trade) => {
  const b = trade ? wageBands({ skills: trade.skills }, TUKANG).tukang : null;
  return b && b.basis === "match" ? b : null;
};

// The C worker card: ONE link to the profile, for the chosen date.
export const workerCard = (x, href) => {
  const { tukang, inputs } = x;
  const trade = mainTrade(tukang);
  const tag = x.best ? `<span class="ctag brand">${t("match.best")}</span>`
    : x.explore ? `<span class="ctag">${t(inputs.completed < MATCHING.exploreMaxJobs ? "lb.new" : "match.explore")}</span>` : "";
  const km = kmText(inputs.km);
  return `<a class="wcard" href="${esc(href)}" aria-label="${esc(tf("wcard.aria", { name: tukang.name }))}" data-tukang="${esc(tukang.id)}" data-position="${x.position}"${x.explore ? " data-explore" : ""}>
<span class="hrow"><span class="face" aria-hidden="true">${esc(initials(tukang.name))}</span><span class="who grow"><span class="name">${esc(tukang.name)}</span><span class="meta">${esc(tradeTitle(trade?.id))}</span></span>${tag}</span>
<span class="facts"><span>${ratingFact(inputs.stars, tukang.reviewCount || 0, inputs.completed)}</span><span>${esc(placeText(tukang))}${km ? ` · <b>${esc(km)}</b>` : ""}</span></span>
<span class="rate"><span class="price">${esc(rangeText(inputs.range))}</span><span class="meta">${t("card.perDay")}</span><span class="grow"></span>${lightTag(inputs)}</span>
<span class="src">${rateSource(tukang)}</span>
</a>`;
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
