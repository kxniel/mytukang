// AHSP estimate engine (spec .kiro/specs/ahsp-estimate/, C1-C10). Pure: no
// storage, no DOM, no clock (today is an input). Coefficients come only from
// the AHSP data passed in (data/ahsp-se47-2026.json), prices only from
// data/prices.js, wages only from the seed tukang (lib/pricing/wages.js).
import { PRICING } from "../config.js";
import { TIERS, tierRange, tierMid } from "../../data/prices.js";
import { AHSP_SOURCE, MATERIAL_PRICES, ahspPlan } from "./map.js";
import { BANDS, wageBands } from "./wages.js";
import { transportRule } from "./transport.js";

export const ROLES = ["kenek", "tukang", "head", "foreman"];
const ROLE_OF = { "Pekerja": "kenek", "Tukang": "tukang", "Tukang Cat/Pelitur": "tukang", "Tukang Kayu": "tukang", "Kepala Tukang": "head", "Mandor": "foreman" };
export const roleOf = (name) => ROLE_OF[name] || null;

// Remove binary float noise (0.12 * 25 = 3.0000000000000004) before any ceil.
const r6 = (n) => Math.round(n * 1e6) / 1e6;
const DAY = 86400000;
const per = (fn) => Object.fromEntries(BANDS.map((b) => [b, fn(b)]));
const perTier = (fn) => Object.fromEntries(TIERS.map((t) => [t, fn(t)]));

// Days from a price's label date to today (ISO dates); Infinity when unknown.
export const ageDays = (updatedAt, today) => {
  const a = Date.parse(updatedAt);
  const b = Date.parse(today);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY) : Infinity;
};
export const isStale = (updatedAt, today, days = PRICING.staleDays) => ageDays(updatedAt, today) > days;

// How much to buy and what it costs per tier. price: a data/prices.js row.
// range: [min, max] per tier (what is shown, DB-06); cost: the range midpoint
// per tier, the arithmetic basis of the estimate total only.
export const purchase = (qty, price) => {
  const make = (n, unit, of) => ({
    n, unit,
    range: perTier((t) => (tierRange(price, t) || [0, 0]).map(of)),
    cost: perTier((t) => of(tierMid(price, t))),
  });
  if (price.pack) {
    const n = Math.ceil(r6(qty / price.pack.size));
    return make(n, price.unit, (v) => n * v);
  }
  if (price.per) {
    const n = Math.ceil(r6(qty));
    return make(n, "pcs", (v) => Math.round((n * v) / price.per));
  }
  return make(r6(qty), price.unit, (v) => Math.round(qty * v));
};

// Materials (or equipment) of every part, merged by name + unit (bought together).
const goods = (parts, key, prices, today) => {
  const map = new Map();
  for (const { item, volume } of parts) {
    for (const m of item[key] || []) {
      const k = `${m.name}|${m.unit}`;
      const row = map.get(k) || { name: m.name, unit: m.unit, qty: 0, uses: [] };
      row.qty = r6(row.qty + m.coef * volume);
      row.uses.push({ code: item.code, coef: m.coef, volume, qty: r6(m.coef * volume) });
      map.set(k, row);
    }
  }
  return [...map.entries()].map(([k, row]) => {
    const price = prices.find((p) => p.id === MATERIAL_PRICES[k]);
    if (!price) return { ...row, price: null, status: "unlisted" };
    const buy = purchase(row.qty, price);
    const age = ageDays(price.sampledAt, today);
    return { ...row, price: price.id, buy, sampledAt: price.sampledAt, city: price.city, source: price.source, age, status: age > PRICING.staleDays ? "stale" : "ok" };
  });
};

// parts: [{ code, volume, basis }]; ahsp: { items }; wages: wageBands(); team: 1..n.
// Returns the full breakdown, or null when a part is unknown or a volume is not above 0.
// transportRate: rupiah per person per working day when the distance is known
// (lib/pricing/transport.js); without a chosen tukang it is null and only the
// D-07 rule is carried (the booking adds the amount from the distance).
export const priceAhsp = ({ parts, ahsp, prices, wages, team = 1, transportRate = null, today }) => {
  if (!ahsp || !Array.isArray(parts) || !parts.length) return null;
  const resolved = [];
  for (const p of parts) {
    const item = ahsp.items.find((i) => i.code === p.code);
    if (!item || !Number.isFinite(p.volume) || p.volume <= 0) return null;
    resolved.push({ ...p, item });
  }
  const size = Number.isInteger(team) && team > 0 ? team : 1;

  // Labour per item and role, then per role.
  const lines = [];
  for (const { item, volume } of resolved) {
    for (const l of item.labour) {
      const role = roleOf(l.name);
      if (role) lines.push({ code: item.code, role, name: l.name, coef: l.coef, unit: item.unit, volume, oh: r6(l.coef * volume) });
    }
  }
  const oh = Object.fromEntries(ROLES.map((r) => [r, r6(lines.filter((l) => l.role === r).reduce((s, l) => s + l.oh, 0))]));
  const wage = (role, b) => wages[role]?.[b] ?? 0;
  const roles = ROLES.filter((r) => oh[r] > 0).map((r) => ({ role: r, oh: oh[r], wage: per((b) => wage(r, b)), cost: per((b) => Math.round(oh[r] * wage(r, b))) }));

  // Harian: whole working days for the team on site (tukang + kenek).
  const onSite = r6(oh.tukang + oh.kenek);
  const keneks = size <= 1 || onSite === 0 ? 0 : Math.min(size - 1, Math.round(r6((size * oh.kenek) / onSite)));
  const days = Math.max(1, Math.ceil(r6(onSite / size)));
  const supervision = (b) => Math.round(oh.head * wage("head", b)) + Math.round(oh.foreman * wage("foreman", b));
  const labour = {
    borongan: per((b) => roles.reduce((s, r) => s + r.cost[b], 0)),
    daily: per((b) => days * ((size - keneks) * wage("tukang", b) + keneks * wage("kenek", b)) + supervision(b)),
  };

  const transport = {
    rate: Number.isFinite(transportRate) ? transportRate : null, persons: size, days,
    amount: Number.isFinite(transportRate) ? size * days * transportRate : null,
    rule: transportRule(),
  };

  const materials = goods(resolved, "materials", prices, today);
  const equipment = goods(resolved, "equipment", prices, today);
  const all = [...materials, ...equipment];
  const sumOf = (status) => perTier((t) => all.filter((m) => m.status === status).reduce((s, m) => s + m.buy.cost[t], 0));
  const goodsTotal = sumOf("ok");
  const excluded = sumOf("stale");
  // The range of the counted materials per tier (DB-06: shown instead of one price).
  const goodsRange = perTier((t) => [0, 1].map((k) => all.filter((m) => m.status === "ok").reduce((s, m) => s + m.buy.range[t][k], 0)));
  const sampled = all.filter((m) => m.status === "ok").map((m) => m.sampledAt).sort();

  const totals = Object.fromEntries(["daily", "borongan"].map((pay) => [pay,
    perTier((t) => per((b) => labour[pay][b] + goodsTotal[t] + (transport.amount || 0)))]));

  return {
    source: AHSP_SOURCE,
    codes: resolved.map((p) => p.code),
    parts: resolved.map(({ code, volume, basis, item }) => ({ code, volume, basis, unit: item.unit })),
    lines, roles, wages,
    team: { size, tukang: size - keneks, kenek: keneks, days },
    labour, transport, materials, equipment,
    goodsTotal, goodsRange, excluded, sampledFrom: sampled[0] || null, sampledTo: sampled.at(-1) || null,
    priceCity: all.find((m) => m.city)?.city || null, priceSource: all.find((m) => m.source)?.source || null,
    unlisted: all.filter((m) => m.status === "unlisted").length,
    totals,
  };
};

// Compose the plan, the wages and the engine for one job. null = demo estimate.
// answers: { size, condition, room, design, cornice, surface }.
export const estimateAhsp = (job, answers, { ahsp, prices, tukang, team, today, transportRate } = {}) => {
  if (!ahsp) return null;
  const plan = ahspPlan(job, answers);
  if (!plan) return null;
  const out = priceAhsp({ parts: plan.parts, ahsp, prices, wages: wageBands(job, tukang), team, today, transportRate });
  return out && { ...out, assumption: plan.assumption, asOf: today };
};

// One total: pay system ("daily" | "borongan" from the posting flow, or "daily"), tier, band.
export const totalOf = (x, pay, tier = "standard", b = "mid") => {
  const p = pay === "borongan" ? "borongan" : "daily";
  return x?.totals[p]?.[TIERS.includes(tier) ? tier : "standard"]?.[b] ?? null;
};
