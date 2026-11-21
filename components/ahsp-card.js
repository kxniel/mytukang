// AHSP estimate on screen (spec .kiro/specs/ahsp-estimate/, E1-E4): the full
// breakdown on the summary step, a short summary on the job page and a codes
// line for Pesanan. Rendering only: every figure comes from lib/pricing/.
import { TIERS } from "../data/prices.js";
import { AHSP_GEOMETRY } from "../lib/config.js";
import { totalOf } from "../lib/pricing/engine.js";
import { transportRule } from "../lib/pricing/transport.js";
import { trafficLight, bandRanges } from "../lib/pricing/traffic.js";
import { icon } from "./icons.js";
import { layer } from "./summary-card.js";
import { esc, rupiah, formatDate, fixed } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

const sim = () => `<span class="sim">${t("sim")}</span>`;
const slug = (s) => String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
export const matName = (n) => tr("ahsp.mat", slug(n));
export const unitName = (u) => tr("ahsp.unit", slug(u));
export const itemName = (code) => t("ahsp.item." + code.replace(/\./g, "_"));
// Coefficients keep every published digit: at least 3 decimals, 4 when needed.
const coef = (n) => fixed(n, (String(n).split(".")[1] || "").length > 3 ? 4 : 3);
const oh = (n) => fixed(n, 4);
// Volumes and quantities: up to 3 decimals, no trailing zeros (42 m², not 42.000).
const qty = (n) => fixed(n, 3).replace(/[.,]?0+$/, "");
const payKey = (pay) => (pay === "borongan" ? "borongan" : "daily");
const range = (o) => (o.low === o.high ? rupiah(o.mid) : tf("gp.range", { low: rupiah(o.low), high: rupiah(o.high) }));
// Transport (D-07): the rule, counted from the chosen tukang's distance at booking.
export const ruleText = (r = transportRule()) => esc(tf("tr.rule", { perKm: rupiah(r.perKm), free: r.freeKm, max: rupiah(r.max) }));
const row = (k, v, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${k}</dt><dd>${v}</dd></div>`;

// "Item 3.8.11.1, 3.8.2 · SE 47/SE/Dk/2026 Lampiran VI"
export const ahspCodes = (x) => esc(tf("ahsp.codes", { codes: x.codes.join(", "), source: t("ahsp.source") }));

const wageReason = (x, r) => {
  const w = x.wages[r.role];
  if (!w) return "";
  if (r.role === "kenek") {
    const adj = w.adjust.mid;
    return esc(tf(adj ? "ahsp.why.kenek." + adj : "ahsp.why.kenek", { seed: rupiah(w.seed), tukang: rupiah(x.wages.tukang.mid) }));
  }
  return esc(tf(`ahsp.why.${r.role}.${w.basis}`, { n: w.n, range: range(w) }));
};

const tierChips = (tier, interactive) => `<div class="quick tiers" role="group" aria-label="${t("ahsp.tier")}">${TIERS.map((v) => {
  const on = v === tier;
  return interactive
    ? `<button type="button" class="cchip" data-ahsp-tier="${v}" data-key="ahsp-tier=${v}" aria-pressed="${on}">${on ? icon("check", { size: 16 }) : ""}${t("tier." + v)}</button>`
    : (on ? `<span class="ctag">${t("tier." + v)}</span>` : "");
}).join("")}</div>`;

// Material prices are ALWAYS a range + city + sample date + source + the
// "prices may change" warning (Keputusan Final v1.1 DB-06); never one price.
const rangeText = ([lo, hi]) => (lo === hi ? rupiah(lo) : tf("gp.range", { low: rupiah(lo), high: rupiah(hi) }));
export const goodsText = (x, tier) => esc(x.goodsRange?.[tier] ? rangeText(x.goodsRange[tier]) : rupiah(x.goodsTotal[tier]));
export const priceNote = ({ city, from, to, source }) => {
  const date = from && to && from !== to ? `${formatDate(from)} – ${formatDate(to)}` : from ? formatDate(from) : "—";
  return `<p class="meta price-note" data-price-note>${esc(tf("pricenote.notice", { city: city ? tr("city", city) : "—", date, source: t("price.source." + (source || "demo")) }))}</p>
<p class="meta with-ic" role="note">${icon("triangle-alert", { size: 16 })}${esc(t("pricenote.warn"))}</p>`;
};
const noteOf = (x) => priceNote({ city: x.priceCity, from: x.sampledFrom, to: x.sampledTo, source: x.priceSource });

const materialRow = (m, tier, x) => {
  const per = (code) => x.parts.find((q) => q.code === code)?.unit || "m2";
  const uses = m.uses.map((u) => esc(tf("ahsp.use", {
    coef: coef(u.coef), unit: unitName(m.unit), per: unitName(per(u.code)), vol: qty(u.volume), qty: qty(u.qty), code: u.code,
  }))).join("<br>");
  let buy = "";
  let state = "";
  if (m.status === "unlisted") state = `<span class="ctag">${t("gp.sum.notListed")}</span>`;
  else {
    const pack = m.buy.unit !== "pcs" && m.buy.unit !== "m3";
    buy = esc(tf(pack ? "ahsp.buyPack" : "ahsp.buyQty", { n: m.buy.unit === "m3" ? qty(m.buy.n) : m.buy.n, unit: m.buy.unit === "pcs" ? unitName("buah") : tr("price.unit", m.buy.unit) }));
    const brands = t(`gp.brand.${m.price}.${tier}`);
    if (!brands.startsWith("gp.")) buy += ` · ${esc(tf("gp.tier.brands", { brands }))}`;
    if (m.status === "stale") state = `<span class="ctag warn">${t("ahsp.unverified")}</span> <span class="meta">${esc(tf("ahsp.staleNote", { date: formatDate(m.sampledAt), days: m.age }))}</span>`;
  }
  const r = m.buy?.range?.[tier];
  const cost = m.status === "unlisted" ? "—" : !r ? rupiah(m.buy.cost[tier]) : m.status === "stale" ? `<s>${esc(rangeText(r))}</s>` : esc(rangeText(r));
  return `<li><div class="ln"><strong>${esc(matName(m.name))}</strong><span class="nowrap">${cost}</span></div>
<p class="meta">${uses}</p>${buy ? `<p class="meta">${buy}</p>` : ""}${state ? `<p>${state}</p>` : ""}</li>`;
};

const bandsBlock = (median, label) => {
  const b = bandRanges(median);
  if (!b) return "";
  const light = trafficLight(median, median);
  return `<h3>${t("ahsp.band.title")}</h3>
<p class="meta">${esc(tf("ahsp.band.median", { median: rupiah(median), what: label }))}</p>
<ul class="bands">
<li class="tl tl-green"><span>${t("ahsp.band.green")}</span><span class="nowrap">${esc(tf("gp.range", { low: rupiah(b.greenFrom), high: rupiah(b.greenTo) }))}</span></li>
<li class="tl tl-yellow"><span>${t("ahsp.band.yellow")}</span><span class="nowrap">${esc(tf("gp.range", { low: rupiah(b.yellowFrom), high: rupiah(b.greenFrom - 1) }))}</span></li>
<li class="tl tl-red"><span>${t("ahsp.band.red")}</span><span class="nowrap">${esc(tf("ahsp.band.below", { v: rupiah(b.yellowFrom) }))}</span></li>
<li class="tl tl-premium"><span>${t("ahsp.band.premium")}</span><span class="nowrap">${esc(tf("ahsp.band.upTo", { v: rupiah(b.premiumTo) }))}</span></li>
</ul>
<p class="with-ic">${icon("circle-check", { size: 16 })}${esc(tf("ahsp.band.this", { band: t("ahsp.band." + light.band) }))}</p>`;
};

const geometry = (x) => {
  if (!x.assumption) return "";
  const g = AHSP_GEOMETRY;
  return `<p class="meta with-ic">${icon("info", { size: 16 })}${esc(tf("ahsp.assume." + x.assumption, {
    w: fixed(g.doorWidth, 2), h: fixed(g.doorHeight, 2), leaf: fixed(g.doorWidth * g.doorHeight, 2),
    frame: fixed(2 * g.doorHeight + g.doorWidth, 2), sides: g.woodItemSides,
  }))}</p>`;
};

// Full breakdown (summary step). interactive: tier chips can be tapped.
export const ahspBreakdown = (x, { tier, pay, interactive = true }) => {
  const p = payKey(pay);
  const labourLines = x.lines.map((l) => `<li>${esc(tf("ahsp.labourLine", {
    code: l.code, role: t("ahsp.role." + l.role), coef: oh(l.coef), per: unitName(l.unit), vol: qty(l.volume), oh: oh(l.oh),
  }))}</li>`).join("");
  const roleRows = x.roles.map((r) => `<div><dt>${esc(tf("ahsp.roleRow", { role: t("ahsp.role." + r.role), oh: oh(r.oh), wage: rupiah(r.wage.mid) }))}
<span class="meta">${wageReason(x, r)}</span></dt><dd class="nowrap">${rupiah(r.cost.mid)}</dd></div>`).join("");
  const tr_ = x.transport;
  const goods = [...x.materials, ...x.equipment];
  const excluded = x.excluded[tier];
  // Totals by default; every per-line figure one tap deeper (spec role-clarity B5).
  const detail = `<p class="meta">${ahspCodes(x)}</p>
<ul class="items">${x.parts.map((q) => `<li><strong>${esc(q.code)}</strong> ${esc(itemName(q.code))}<span class="meta"> · ${esc(tf("ahsp.volume", { vol: qty(q.volume), unit: unitName(q.unit) }))}</span></li>`).join("")}</ul>
${geometry(x)}
<h3>${t("ahsp.labour")}</h3>
<ul class="lines meta">${labourLines}</ul>
<dl class="rows">${roleRows}
<div><dt>${esc(tf("ahsp.transportRow", { n: tr_.persons, days: tr_.days }))} <span class="ctag">${t("tr.provisional")}</span><span class="meta d-block">${tr_.rate == null ? ruleText() : t("ahsp.transportNote")}</span></dt><dd${tr_.amount == null ? "" : ' class="nowrap"'}>${tr_.amount == null ? t("tr.atBooking") : rupiah(tr_.amount)}</dd></div>
</dl>
<p class="meta">${esc(tf("ahsp.teamNote", { tukang: x.team.tukang, kenek: x.team.kenek, days: x.team.days }))}</p>
<h3>${t(goods.length ? "ahsp.materials" : "gp.sum.noMaterials")}</h3>
${goods.length ? `<ul class="goods">${goods.map((m) => materialRow(m, tier, x)).join("")}</ul>` : ""}
<dl class="rows">
${row(esc(tf("ahsp.goodsTotal", { tier: t("tier." + tier) })), `<span class="nowrap">${goodsText(x, tier)}</span>`)}
${excluded ? row(esc(t("ahsp.excluded")), `<span class="nowrap">${rupiah(excluded)}</span>`) : ""}
${x.unlisted ? row(esc(t("ahsp.unlistedRow")), esc(tf("ahsp.unlistedCount", { n: x.unlisted }))) : ""}
${["borongan", "daily"].map((k) => row(`${t("ahsp.labourTotal." + k)}`, `<span class="nowrap">${esc(range(x.labour[k]))}</span>`)).join("")}
${["borongan", "daily"].filter((k) => k !== p).map((k) => row(t("ahsp.total." + k), `<strong class="price nowrap">${rupiah(x.totals[k][tier].mid)}</strong>`)).join("")}
</dl>
${goods.length ? noteOf(x) : ""}
${excluded ? `<p class="meta with-ic">${icon("info", { size: 16 })}${esc(tf("ahsp.excludedNote", { v: rupiah(excluded) }))}</p>` : ""}
${bandsBlock(x.totals[p][tier].mid, `${t("gp.pay." + (p === "borongan" ? "borongan" : "daily"))} · ${t("tier." + tier)}`)}
<p class="callout">${esc(tf("ahsp.simNote", { date: formatDate(x.asOf) }))}</p>`;
  return `<section class="surface sunk ahsp">
<div class="hrow"><h2 class="grow">${t("ahsp.title")}</h2>${sim()}</div>
<h3>${t("ahsp.tier")}</h3>
${tierChips(tier, interactive)}
<dl class="rows">
${row(`${t("ahsp.total." + p)} <span class="ctag brand">${t("ahsp.yourChoice")}</span>`, `<strong class="price nowrap">${rupiah(x.totals[p][tier].mid)}</strong>`, "total")}
</dl>
<p class="meta">${esc(tf("ahsp.totalRange", { range: range(x.totals[p][tier]) }))}</p>
${layer(t("layer.calc"), detail, { key: "calc" })}
</section>`;
};

// Short summary (job page), from the stored snapshot.
export const ahspSummary = (x, { tier, pay }) => {
  const p = payKey(pay);
  const b = bandRanges(totalOf(x, pay, tier));
  return `<section class="surface sunk ahsp">
<div class="hrow"><h2 class="grow">${t("ahsp.title")}</h2>${sim()}</div>
<p class="meta">${ahspCodes(x)}</p>
<dl class="rows">
${row(t("ahsp.labourTotal." + p), `<span class="nowrap">${esc(range(x.labour[p]))}</span>`)}
${row(esc(tf("ahsp.goodsTotal", { tier: t("tier." + tier) })), `<span class="nowrap">${goodsText(x, tier)}</span>`)}
${x.excluded[tier] ? row(esc(t("ahsp.excluded")), `<span class="nowrap">${rupiah(x.excluded[tier])}</span>`) : ""}
${row(`${t("ahsp.transport")} <span class="ctag">${t("tr.provisional")}</span><span class="meta d-block">${ruleText()}</span>`, x.transport.amount == null ? t("tr.atBooking") : rupiah(x.transport.amount))}
${row(t("ahsp.total." + p), `<strong class="price nowrap">${rupiah(x.totals[p][tier].mid)}</strong>`, "total")}
</dl>
${x.materials?.length ? noteOf(x) : ""}
${b ? `<p class="meta">${esc(tf("ahsp.band.short", { low: rupiah(b.greenFrom), high: rupiah(b.greenTo), red: rupiah(b.yellowFrom) }))}</p>` : ""}
<p class="callout">${esc(tf("ahsp.simNote", { date: formatDate(x.asOf) }))}</p>
</section>`;
};
