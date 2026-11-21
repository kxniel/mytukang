// Adding a side to the account (Keputusan §3.29; spec direction-c-
// implementation R7.3, R8.2; design §10.6). One form for both cases: a first-
// login draft worker profile is completed in place; an account without a
// worker side gets a NEW own profile keyed "a-" + the first 8 hex of its NIK
// hash. The raw NIK only passes through claimNik(); it is never stored,
// logged or returned. Every field is SIMULASI (Final §3.28).
import { SIDE_FORM, PRICING } from "./config.js";
import { getAccount, draftProfile, normalizePhone } from "./auth.js";
import { claimNik } from "./identity.js";
import { ownProfile, saveOwnProfile, saveAccount, switchTo } from "./sides.js";
import { TRADES } from "../data/trades.js";

export const rateBounds = (R = SIDE_FORM, P = PRICING.traffic) => ({
  min: (R.seedMedian * P.yellowFrom) / 100,
  max: (R.seedMedian * P.premiumTo) / 100,
});

const day = (now) => new Date(now).toISOString().slice(0, 10);
const digits = (s) => String(s ?? "").replace(/\D/g, "");

// The draft own profile of this account, if the worker side is a draft.
export const draftOf = (a) => (a?.sides?.tukang?.active && a.sides.tukang.status === "draft" ? ownProfile(a.sides.tukang.profileId) : null);

// -> null | "name" | "trade" | "rate" | "nik" | "bank" | "account" | "ref"
export const checkWorker = (f) => {
  const { min, max } = rateBounds();
  const rate = Number(f.rate);
  if (!String(f.name ?? "").trim()) return "name";
  if (!TRADES.some((x) => x.id === f.trade)) return "trade";
  if (!Number.isInteger(rate) || rate < min || rate > max) return "rate";
  if (!/^\d{16}$/.test(String(f.nik ?? ""))) return "nik";
  if (!String(f.bank ?? "").trim()) return "bank";
  if (!/^\d{6,20}$/.test(digits(f.account))) return "account";
  if (!String(f.refName ?? "").trim() || !normalizePhone(f.refPhone)) return "ref";
  return null;
};

// f: { name, trade, rate, nik, bank, account, refName, refPhone }
// -> { ok: true, profileId } | { ok: false, error } (error: a checkWorker key, "taken", "blocked", "session")
export const addWorkerSide = async (f, now = Date.now()) => {
  const a = getAccount(now);
  if (!a) return { ok: false, error: "session" };
  const bad = checkWorker(f);
  if (bad) return { ok: false, error: bad };
  const claim = await claimNik(a.phone, String(f.nik));
  if (!claim.ok) return { ok: false, error: claim.error === "format" ? "nik" : claim.error };
  const draft = draftOf(a);
  const id = draft ? draft.id : "a-" + claim.hash.slice(0, 8);
  const trade = TRADES.find((x) => x.id === f.trade);
  const base = draft || ownProfile(id) || draftProfile(id, a.phone, now);
  saveOwnProfile({
    ...base, id, name: String(f.name).trim(), status: "complete",
    skills: [trade.skills[0]], dailyRate: Number(f.rate), rateUpdatedAt: day(now),
    payout: { bank: String(f.bank).trim(), last4: digits(f.account).slice(-4) },
    references: [{ name: String(f.refName).trim(), phone: digits(f.refPhone), portfolioId: null, confirmed: false }],
  });
  const since = draft ? a.sides.tukang.since : now;
  const next = { ...a, sides: { ...a.sides, tukang: { active: true, since, profileId: id, status: "complete" } } };
  saveAccount(next);
  switchTo(next, "tukang");
  return { ok: true, profileId: id };
};

// The homeowner side is anchored to the phone (and bank), §3.29: confirm only.
export const addHomeownerSide = (now = Date.now()) => {
  const a = getAccount(now);
  if (!a) return { ok: false, error: "session" };
  const next = { ...a, sides: { ...a.sides, homeowner: { active: true, since: a.sides?.homeowner?.since ?? now } } };
  saveAccount(next);
  switchTo(next, "homeowner");
  return { ok: true };
};
