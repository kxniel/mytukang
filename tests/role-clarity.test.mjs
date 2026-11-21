// Role clarity (spec .kiro/specs/role-clarity/): role isolation of every
// per-user state collection, badges per role, no loss across role switches,
// the one-time move of legacy data, and the shared keys.
// Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100). SEED=<n> explores other seeds.
import { store, els, at, rng } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const ST = await import(at("lib/store.js"));
const PO = await import(at("lib/posting.js"));
const BK = await import(at("lib/booking.js"));
const CH = await import(at("lib/chat.js"));
const IN = await import(at("lib/interest.js"));
const AV = await import(at("lib/availability.js"));
const NT = await import(at("lib/notify.js"));
const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const TH = await import(at("lib/theme.js"));
const PR = await import(at("lib/profile.js"));
const RQ = await import(at("pages/requests.js"));
const { SAMPLE_JOBS } = await import(at("data/sample-jobs.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));
const { NOT_A_FIT_REASONS } = await import(at("lib/matching/index.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261121);
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const DAY = 86400000;
const T0 = Date.UTC(2026, 10, 20, 2); // 20 Nov 2026, 09:00 WIB
const ROLES = ST.ROLES;
const other = (role) => (role === "tukang" ? "homeowner" : "tukang");

// Clears both role scopes (and any legacy key) between iterations.
const reset = () => {
  for (const k of Object.keys(store)) if (/^mytukang:(homeowner:|tukang:)/.test(k) || ST.SCOPED_KEYS.some((s) => k === "mytukang:" + s)) delete store[k];
  ST.setRole("homeowner");
};

// A complete draft from a sample answer set, so publish() runs the real pipeline.
const fullDraft = (now) => {
  const s = pick(SAMPLE_JOBS);
  return PO.saveDraft({ ...s.answers, date: BK.addDays(BK.isoDay(now), s.inDays), step: "review" }, now);
};

// Every list query of the active role, as sets of item markers.
const snapshot = () => ({
  jobPosts: PO.getPosts().map((p) => p.id),
  postDraft: PO.getDraft() ? [`draft:${PO.getDraft().updatedAt}`] : [],
  bookings: BK.getBookings().map((b) => b.id),
  chats: Object.keys(ST.get("chats", {})).flatMap((id) => CH.getThread(id).map((m) => `${id}:${m.text}`)),
  interest: IN.getInterest().map((e) => `${e.postId}|${e.tukangId}`),
  notAFit: IN.getNotAFit().map((e) => `${e.postId}|${e.tukangId}`),
  availability: AV.offIds(),
  notifications: NT.getNotifications().map((n) => n.id),
});
const COLLECTIONS = Object.keys(snapshot());

// One random write in the active role. Returns [collection, marker] of the item(s) now owned by it.
let seq = 0;
const OPS = {
  jobPosts: (now) => {
    fullDraft(now);
    const p = PO.publish(now);
    return p ? [["jobPosts", p.id]] : [];
  },
  postDraft: (now) => {
    const d = PO.answer({ package: pick(["repair", "finishing"]) }, now);
    return [["postDraft", `draft:${d.updatedAt}`]];
  },
  bookings: (now) => [["bookings", BK.saveBooking(BK.makeBooking(pick(TUKANG), { now })).id]],
  chats: () => {
    const id = `c${++seq}`;
    const text = `m${seq}`;
    CH.send(id, { from: pick(["owner", "tukang"]), text, now: T0 + seq });
    return [["chats", `${id}:${text}`]];
  },
  interest: (now) => {
    const e = { postId: `p${++seq}`, tukangId: pick(TUKANG).id };
    return IN.sayYes(e.postId, e.tukangId, now).ok ? [["interest", `${e.postId}|${e.tukangId}`]] : [];
  },
  notAFit: () => {
    const e = { postId: `p${++seq}`, tukangId: pick(TUKANG).id };
    return IN.notAFit(e.postId, e.tukangId, pick(NOT_A_FIT_REASONS)) ? [["notAFit", `${e.postId}|${e.tukangId}`]] : [];
  },
  availability: () => {
    const id = pick(TUKANG).id;
    AV.setOff(id, true);
    return [["availability", id]];
  },
  notifications: (now) => [["notifications", NT.notify(pick(["owner", "tukang"]), "nt.submitted", `o${++seq}`, now).id]],
};

const run = (steps, model) => {
  let now = T0;
  for (let i = 0; i < steps; i++) {
    const role = pick(ROLES);
    ST.setRole(role);
    now += int(1, 3) * 1000 + (r() < 0.1 ? DAY : 0);
    for (const [c, m] of OPS[pick(COLLECTIONS)](now)) model[role][c].add(m);
  }
};
const emptyModel = () => Object.fromEntries(ROLES.map((role) => [role, Object.fromEntries(COLLECTIONS.map((c) => [c, new Set()]))]));

// Feature: role-clarity, Property 1: an item created under role A is never returned by role B's list queries, for every state collection
test("Property 1: an item created under role A is never returned by role B's list queries (every collection)", () => {
  for (let i = 0; i < N; i++) {
    reset();
    const model = emptyModel();
    run(int(1, 24), model);
    for (const role of ROLES) {
      ST.setRole(role);
      const seen = snapshot();
      for (const c of COLLECTIONS) {
        const foreign = seen[c].filter((m) => model[other(role)][c].has(m) && !model[role][c].has(m));
        assert.deepEqual(foreign, [], `${role} sees ${other(role)}'s ${c} (iteration ${i})`);
      }
    }
  }
});

// Feature: role-clarity, Property 2: badge counts in each role equal only that role's unread items
test("Property 2: nav badges of each role count only that role's open orders, jobs and unread messages", () => {
  for (let i = 0; i < N; i++) {
    reset();
    const want = { homeowner: { orders: 0, chat: 0 }, tukang: { orders: 0, chat: 0 } };
    let now = T0;
    for (let k = int(0, 14); k > 0; k--) {
      const role = pick(ROLES);
      ST.setRole(role);
      now += 1000;
      const kind = pick(["booking", "booking", "chat", "chat", "read", "post"]);
      if (kind === "booking") {
        const status = pick(["active", "in_progress", "done"]);
        BK.saveBooking({ ...BK.makeBooking(pick(TUKANG), { now }), status });
        if (status !== "done") want[role].orders++;
      } else if (kind === "chat") {
        // A message from the other party is unread for this role; my own is not.
        const mine = r() < 0.3;
        const me = R.readerOf(role);
        CH.send(`c${i}-${role}`, { from: mine ? me : me === "owner" ? "tukang" : "owner", text: "x", now });
        if (!mine) want[role].chat++;
      } else if (kind === "read") {
        if (CH.markRead(`c${i}-${role}`, R.readerOf(role), now)) want[role].chat = 0;
      } else if (role === "homeowner" && r() < 0.5) {
        fullDraft(now);
        if (PO.publish(now)) want.homeowner.orders++;
      }
    }
    for (const role of ROLES) {
      ST.setRole(role);
      assert.deepEqual(R.navBadges(role), want[role], `${role} badges (iteration ${i})`);
    }
  }
});

// Feature: role-clarity, Property 3: switching roles back and forth never loses either role's items
test("Property 3: switching roles back and forth never loses or changes either role's items", () => {
  for (let i = 0; i < N; i++) {
    reset();
    const model = emptyModel();
    run(int(1, 20), model);
    const before = Object.fromEntries(ROLES.map((role) => (ST.setRole(role), [role, JSON.stringify(snapshot())])));
    for (let k = int(1, 12); k > 0; k--) {
      ST.setRole(pick(ROLES));
      if (r() < 0.5) snapshot(); // read while switching: reads never write another scope
    }
    for (const role of ROLES) {
      ST.setRole(role);
      const now = snapshot();
      assert.equal(JSON.stringify(now), before[role], `${role} changed after switching (iteration ${i})`);
      for (const c of COLLECTIONS) for (const m of model[role][c]) {
        // The draft is one record: only the latest write per role stays.
        if (c === "postDraft") continue;
        assert.ok(now[c].includes(m), `${role} lost ${c} ${m} (iteration ${i})`);
      }
    }
  }
});

test("Migration: legacy items go to the role that created them, nothing is lost", () => {
  reset();
  const legacy = {
    jobPosts: [{ id: "jOld", v: 2 }],
    postDraft: { package: "repair", updatedAt: 1 },
    bookings: [{ id: "bOld", tukangId: "t03", status: "active" }],
    chats: { bOld: [{ id: "m1", from: "tukang", kind: "text", text: "halo", at: 1, readAt: null }] },
    notifications: [{ id: "n1", to: "tukang", key: "nt.submitted", orderId: "bOld", at: 1, read: false }],
    notAFit: [{ postId: "jOld", tukangId: "t03", reason: "price", at: 5 }],
    availability: { off: ["t03"] },
    // t03 alone at its time = a "Saya bisa" tap in tukang mode; t13 + t16 at one time = the SIMULASI batch.
    interest: [
      { postId: "jOld", tukangId: "t03", at: 10, day: "2026-11-20" },
      { postId: "jOld", tukangId: "t13", at: 20, day: "2026-11-20" },
      { postId: "jOld", tukangId: "t16", at: 20, day: "2026-11-20" },
      { postId: "jOld", tukangId: "t03", at: 20, day: "2026-11-20" },
    ],
  };
  for (const [k, v] of Object.entries(legacy)) store["mytukang:" + k] = JSON.stringify(v);
  store["mytukang:profileTukang"] = JSON.stringify("t03");
  // Something already in a scope wins and is kept.
  store["mytukang:homeowner:bookings"] = JSON.stringify([{ id: "bNew", tukangId: "t13", status: "active" }]);
  assert.ok(ST.migrateScopes());
  for (const k of Object.keys(legacy)) assert.ok(!(("mytukang:" + k) in store), `legacy ${k} removed`);
  const H = (k) => ST.getAs("homeowner", k);
  const T = (k) => ST.getAs("tukang", k);
  assert.deepEqual(H("bookings").map((b) => b.id), ["bNew", "bOld"]);
  assert.deepEqual(H("jobPosts"), legacy.jobPosts);
  assert.deepEqual(H("postDraft"), legacy.postDraft);
  assert.deepEqual(H("chats"), legacy.chats);
  assert.deepEqual(H("notifications"), legacy.notifications);
  assert.deepEqual(T("notAFit"), legacy.notAFit);
  assert.deepEqual(T("availability"), legacy.availability);
  assert.deepEqual(T("interest").map((e) => e.tukangId), ["t03"]);
  assert.deepEqual(H("interest").map((e) => e.tukangId), ["t13", "t16", "t03"]);
  assert.equal(T("bookings"), null, "the tukang scope got no homeowner order");
  assert.equal(H("availability"), null, "the homeowner scope got no Libur status");
  assert.equal(ST.migrateScopes(), false, "runs once: nothing left to move");
  // An old cached app version writing a legacy key again: moved on the next read, merged.
  store["mytukang:bookings"] = JSON.stringify([{ id: "bLate", tukangId: "t14", status: "active" }]);
  ST.setRole("homeowner");
  assert.deepEqual(BK.getBookings().map((b) => b.id), ["bNew", "bOld", "bLate"]);
  ST.setRole("tukang");
  assert.deepEqual(BK.getBookings(), []);
  reset();
});

test("Shared by design: account identity, language, theme and Halloween stay one value for both roles", () => {
  reset();
  A.requestOtp("0812 0000 0000", T0);
  A.verifyOtp("123456", T0);
  I.setLang("en");
  TH.setTheme("dark");
  TH.setPalette("navy");
  TH.setHalloween(false);
  PR.setProfileTukangId("t13");
  const seen = () => [A.getSession(T0)?.phone, A.getAccount(T0)?.phone ?? null, I.getLang(), TH.getTheme(), TH.getPalette(), TH.isHalloween(), PR.getProfileTukangId()].join("|");
  ST.setRole("homeowner");
  const h = seen();
  ST.setRole("tukang");
  assert.equal(seen(), h);
  for (const k of ST.SHARED_KEYS) assert.ok(!ST.SCOPED_KEYS.includes(k), k);
  for (const k of ["lang", "theme", "palette", "halloween", "session", "accounts", "profileTukang"]) {
    assert.ok(("mytukang:" + k) in store, `${k} has one shared key`);
    assert.ok(!(`mytukang:tukang:${k}` in store) && !(`mytukang:homeowner:${k}` in store), `${k} is never scoped`);
  }
  I.setLang("id");
  TH.setTheme("light");
  TH.setPalette("violet");
  TH.setHalloween(true);
  PR.setProfileTukangId("t03");
  A.logout();
  reset();
});

test("Tukang feed: sample jobs only, never the account's own homeowner posts; answers stay in the tukang scope", () => {
  reset();
  const now = Date.now();
  fullDraft(now);
  const mine = PO.publish(now);
  assert.ok(mine && PO.getPosts().length === 1);
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  const feed = RQ.feedFor(byId("t13"), now);
  assert.ok(feed.length > 0 && feed.every(({ p }) => p.sample && SAMPLE_JOBS.some((s) => s.id === p.id)));
  assert.ok(!feed.some(({ p }) => p.id === mine.id));
  assert.deepEqual(PO.getPosts(), [], "the tukang role has no posts of its own");
  assert.ok(IN.sayYes(feed[0].p.id, "t13", now).ok);
  ST.setRole("homeowner");
  assert.ok(!IN.getInterest().some((e) => e.postId === feed[0].p.id));
  PR.setProfileTukangId("t03");
  reset();
});

test("Router: the nav shows the active role's badge, and the other role's count never leaks", () => {
  reset();
  A.requestOtp("0812 0000 0000");
  A.verifyOtp("123456");
  BK.saveBooking(BK.makeBooking(byId("t13"), { now: T0 }));
  CH.send("bX", { from: "tukang", text: "halo", now: T0 });
  location.hash = "#/orders";
  R.render();
  assert.match(els.nav.innerHTML, /aria-label="Pesanan, 1 baru"/);
  assert.match(els.nav.innerHTML, /aria-label="Chat, 1 baru"/);
  ST.setRole("tukang");
  R.render();
  assert.ok(!/class="dotn"/.test(els.nav.innerHTML), "tukang nav: no homeowner badge");
  ST.setRole("homeowner");
  R.render();
  assert.match(els.nav.innerHTML, /aria-label="Pesanan, 1 baru"/);
  A.logout();
  reset();
});
