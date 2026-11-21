// Tukang cards for a ranked list (spec .kiro/specs/find-tukang/ D1-D4), Direction C
// (mockup c-full search.html .wk): one worker card per ranked entry, "Disarankan"
// (Recommended) on position 1, the exploration label on position 3. Location is
// kecamatan level, never an address. Used by Cari and the job page (pages/posted.js).
import { PLACES } from "../data/places.js";
import { TUKANG } from "../data/tukang.js";
import { wageBands } from "../lib/pricing/wages.js";
import { MATCHING } from "../lib/config.js";
import { mainTrade } from "../lib/search.js";
import { rateStale } from "../lib/profile.js";
import { placeOf } from "../lib/matching/index.js";
import { icon } from "./icons.js";
import { initials } from "../lib/format.js";
import { esc, rupiah, decimal, formatNumber, formatDate } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

// "Rp230.000–260.000" (one amount when the range is a single rate).
export const rangeText = (r) => (r.high > r.low ? `${rupiah(r.low)}–${rupiah(r.high).replace(/^Rp/, "")}` : rupiah(r.low));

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
