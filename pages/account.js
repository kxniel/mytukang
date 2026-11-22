// Akun, Direction C (mockup c-full account.html; design §10.6): the identity
// head, then ONE surface of rows (icon, title, one-line summary, chevron) in
// the §10.6 order. Row 1 is the side switch, or "Tambah Mode Tukang/Pemilik"
// when the other side is not active (owner decision 4.1): that row goes
// through the guard sheet to the add-side form. The long tail lives one tap
// away on sub-pages (#/account/<section>).
import { getRole, ROLES } from "../lib/store.js";
import { getAccount, getSession, maskedPhone, logout } from "../lib/auth.js";
import { getPhoneChange, requestPhoneChange, verifyPhoneChange, cancelPhoneChange, deleteAccount } from "../lib/account.js";
import { AUTH } from "../lib/config.js";
import { isActive, appealSanction, nikStatus } from "../lib/sides.js";
import { simbox } from "../components/simbox.js";
import { tukangHead, tukangWorkProfile, tukangPortfolio, tukangCounts, mountTukangProfile } from "../components/tukang-profile.js";
import { homeownerHead, homeownerJobs, homeownerRatings, homeownerStats, homeownerRecord } from "../components/homeowner-profile.js";
import { ownerRecord } from "../lib/review.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { guardSheet, mountSwitch, onGuardConfirm, switchSide, addSideHref } from "../components/side-switch.js";
import { addSideForm, mountAddSide, formSide } from "../components/add-side-form.js";
import { strikesView, standingOf, strikesSummary } from "../components/strikes-view.js";
import { icon } from "../components/icons.js";
import { boardHref, myRankLine } from "../components/rank.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { domicileRank, monthTotal, monthAt } from "../lib/standing.js";
import { getAppearance, isContrast } from "../lib/theme.js";
import { esc, decimal, rupiah, stampOf } from "../lib/format.js";
import { t, tf, getLang } from "../lib/i18n.js";
import { backLink } from "./worker.js";

const other = (role) => (role === "tukang" ? "homeowner" : "tukang");

// Sub-pages per role; aliases keep old links; any other id shows the index.
const SECTIONS = {
  homeowner: ["history", "ratings", "protection", "about", "security", "add-side"],
  tukang: ["history", "work", "strikes", "about", "security", "add-side"],
};
// "reputation" is merged into Penilaian Pemilik (owner) and Profil saya (worker).
const ALIASES = { homeowner: { reputation: "ratings" }, tukang: { reputation: "work" } };
const TITLES = {
  history: "acct.history", ratings: "acct.ownerRatings", work: "acct.work", protection: "acct.protect",
  strikes: "strikes.title", about: "acct.about", security: "acct.security",
};
const sectionOf = (route) => {
  const role = getRole();
  const id = ALIASES[role][route?.id] || route?.id;
  return SECTIONS[role].includes(id) ? id : "";
};

export const titleKey = (route) => {
  const s = sectionOf(route);
  if (s === "add-side") return "acct.add." + formSide(route, getRole());
  return TITLES[s] || "nav.account";
};

const sim = () => `<span class="sim">${t("sim")}</span>`;

// Reputation is separate per role. The tukang side is stars, from the tukang
// profile shown in the tukang role. The homeowner side is the fact record
// (Final AD-12): no star score or average for homeowners (owner decision A2).
const reputation = () => {
  const x = getProfileTukang();
  return { tukang: x ? statsFor(x) : null };
};

const repValue = (rep) => (rep?.rating == null ? `<span class="meta">${t("card.noReviews")}</span>`
  : `<span>${icon("star", { size: 16, filled: true, cls: "star" })} <strong>${decimal(rep.rating)}</strong> <span class="meta">${esc(rep.reviewCount)} ${t("rep.reviews")}</span></span>`);

const repCard = (rep, role, cls = "surface") => `<section class="${cls}" data-rep>
<div class="hrow"><h2 class="grow">${t("rep.title")}</h2>${sim()}</div>
<ul class="lines">${ROLES.map((id) => `<li${id === "homeowner" ? ' class="stack"' : ""}${id === role ? ' aria-current="true"' : ""}><span>${t("rep." + id)}${id === role ? ` <span class="ctag brand">${t("role.current")}</span>` : ""}</span>${id === "homeowner" ? homeownerRecord() : repValue(rep[id])}</li>`).join("")}</ul>
<p class="meta">${t("rep.note")}</p>
</section>`;

const protectionCard = () => `<section class="surface" data-protect>
<div class="hrow"><h2 class="grow">${t("home.protectTitle")}</h2>${sim()}</div>
<p class="meta">${t("home.protectText")}</p>
</section>`;

const aboutCard = () => `<section class="surface"><p class="meta">${t("profile.aboutText")}</p></section>`;

// Akun dan keamanan (K-01 + K-17, trimmed): the masked number with "Ganti
// nomor" (demo OTP), sessions and devices with Keluar, the worker side's NIK
// status, ONE "coming soon" notice (no buttons that pretend to work), and
// "Hapus akun" with its consequences. No password or 2FA management and no
// session-expiry date on screen.
let change = { open: false, error: "", value: "" };
const changeError = (r) => (r.error === "wrong" ? tf("otp.wrong", { n: r.attemptsLeft }) : r.error === "locked" ? t("sec.err.locked") : t("sec.err." + r.error));

const changeForm = (now) => {
  const c = getPhoneChange(now);
  const err = change.error ? `<p class="callout bad sec" role="alert">${esc(change.error)}</p>` : "";
  if (c?.phone) return `<form class="sec" data-change-otp novalidate>
<p class="meta">${esc(tf("sec.otpFor", { phone: maskedPhone(c.phone) }))}</p>
${simbox({ warn: true, cls: "sec", text: `<strong><span class="nowrap">${esc(AUTH.demoOtpCode)}</span></strong> — ${t("otp.demoCode")}. ${t("login.noSms")}` })}
<label class="label" for="chg-otp">${t("otp.label")}</label>
<input class="input code" id="chg-otp" name="otp" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code"${c.lockedUntil ? " disabled" : ""}>
${err}
<button type="submit" class="btn block"${c.lockedUntil ? " disabled" : ""}>${t("sec.verify")}</button>
<button type="button" class="btn quiet block" data-change="cancel">${t("common.cancel")}</button>
<p class="meta">${t("otp.warning")}</p>
</form>`;
  const done = change.done ? `<p class="callout sec" role="status" data-changed>${t("sec.changed")}</p>` : "";
  change.done = false;
  if (!change.open) return `${done}${err}<button type="button" class="btn quiet block" data-change="open">${t("otp.change")}</button>`;
  return `<form class="sec" data-change-phone novalidate>
<label class="label" for="chg-phone">${t("sec.newPhone")}</label>
<input class="input" id="chg-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="${t("login.phonePlaceholder")}" value="${esc(change.value)}" aria-describedby="chg-hint">
<p class="small hint" id="chg-hint">${t("login.phoneHint")}</p>
${err}
<button type="submit" class="btn block">${t("sec.sendCode")}</button>
<button type="button" class="btn quiet block" data-change="cancel">${t("common.cancel")}</button>
</form>`;
};

const securityCard = (session, role, now = Date.now()) => {
  const a = getAccount(now);
  const nik = nikStatus(a, role === "tukang" || isActive(a, "tukang") ? getProfileTukang() : null);
  return `<section class="surface" data-sec-phone>
<h2>${t("account.phone")}</h2>
<ul class="lines"><li><span>${t("sec.thisNumber")}</span><strong class="nowrap" data-masked>${esc(maskedPhone(session?.phone))}</strong></li></ul>
<p class="meta">${t("sec.phoneNote")}</p>
${changeForm(now)}
</section>
<section class="surface sec" data-sec-sessions>
<div class="hrow"><h2 class="grow">${t("sec.sessions")}</h2>${sim()}</div>
<ul class="lines"><li><span><strong>${t("sec.thisPhone")}</strong><span class="small d-block">${esc(tf("sec.since", { when: session ? stampOf(session.createdAt) : "—" }))}</span></span><span class="ctag ok">${t("sec.active")}</span></li></ul>
<p class="meta">${t("sec.sessionsNote")}</p>
<button type="button" class="btn quiet block" data-open-sheet="logout-sheet">${icon("log-out", { size: 20 })}${t("account.logout")}</button>
</section>
${nik === "none" ? "" : `<section class="surface sec" data-sec-nik="${nik}">
<div class="hrow"><h2 class="grow">${t("sec.nik")}</h2>${sim()}</div>
<ul class="lines"><li><span>${t("sec.nikStatus")}</span><span class="ctag${nik === "verified" ? " ok" : " warn"}">${t("sec.nik." + nik)}</span></li></ul>
<p class="meta">${t("sec.nikNote." + nik)} ${t("wcard.noCrime")}</p>
${nik === "pending" ? `<a class="btn tonal block" href="${addSideHref("tukang")}">${t("feed.draftCta")}</a>` : ""}
</section>`}
<section class="surface sunk sec" data-sec-soon>
<h2>${t("sec.soonTitle")}</h2>
<p class="meta">${t("sec.soonText")}</p>
</section>
<section class="surface sec" data-sec-delete>
<h2>${t("sec.delete")}</h2>
<ul class="facts">${["data", "chats", "nik", "strikes", "undo"].map((k) => `<li>${t("sec.deleteWhat." + k)}</li>`).join("")}</ul>
<p class="small">${sim()} ${t("sec.deleteDemo")}</p>
<button type="button" class="btn quiet block" data-open-sheet="delete-sheet">${t("sec.delete")}</button>
</section>
${sheet({ id: "delete-sheet", action: "delete-account", danger: true, title: t("sec.deleteTitle"), text: t("sec.deleteText"), confirmLabel: t("sec.deleteConfirm"), cancelLabel: t("common.cancel") })}`;
};

const draftNote = () => `<p class="callout warn" data-work-draft>${t("feed.draftText")}</p>
<a class="btn block sec" href="${addSideHref("tukang")}" data-complete-profile>${t("feed.draftCta")}</a>`;

// ---- Index rows: icon + title + one-line summary + chevron (>= 64px) ----
const rowBody = (ic, title, sum) => `<span class="ico" aria-hidden="true">${icon(ic, { size: 22 })}</span><span class="grow"><strong>${esc(title)}</strong><span class="meta">${esc(sum)}</span></span>${icon("chevron-right", { size: 20, cls: "chev" })}`;
const row = (id, href, ic, title, sum, attrs = "") => `<li><a class="rowlink" href="${esc(href)}" data-row="${id}"${attrs}>${rowBody(ic, title, sum)}</a></li>`;
const buttonRow = (id, cls, attrs, ic, title, sum) => `<li class="${cls}"><button type="button" class="rowlink" data-row="${id}"${attrs}>${rowBody(ic, title, sum)}</button></li>`;

const settingsSummary = () => [t("appearance." + getAppearance()), ...(isContrast() ? [t("settings.contrastOn")] : []), t("acct.lang." + getLang())].join(" · ");

// Summaries come from the same data as the sub-pages (design-audit R3.2).
export const summaries = (role = getRole(), now = Date.now()) => {
  const account = getAccount();
  const session = getSession();
  const out = {
    settings: settingsSummary(),
    about: t("acct.about.sum"),
    security: tf("acct.security.sum", { phone: maskedPhone(session?.phone) }),
    logout: t("acct.logout.sum"),
  };
  const to = other(role);
  out.switch = t((isActive(account, to) ? "acct.switch.sum." : "acct.add.sum.") + to);
  if (role === "tukang") {
    const x = getProfileTukang();
    if (!x) return out;
    const c = tukangCounts(x);
    const { month, year } = monthAt(now, 0);
    out.earnTotal = monthTotal(x, now);
    out.earnings = `${t("cal.m" + month)} ${year} · ${rupiah(out.earnTotal)}`;
    out.work = x.status === "draft" ? t("acct.work.draft") : tf("acct.work.sum", { n: c.skills, rate: rupiah(c.rate) + t("card.perDay") });
    out.strikes = strikesSummary(standingOf(x, now));
    out.history = tf("acct.history.sumTukang", { n: c.works, r: c.refs });
    out.rank = domicileRank(x);
    out.leaderboard = myRankLine(out.rank);
  } else {
    out.history = tf("acct.history.sumOwner", { n: homeownerStats().jobs.length });
    // Penilaian Pemilik counts the assessments behind the fact record (Final AD-12).
    const n = ownerRecord(DEMO_HOMEOWNER, now).jobs;
    out.ratings = n ? tf("acct.ownerRatings.sum", { n }) : t("rec.new");
  }
  return out;
};

const switchRow = (role, s) => {
  const to = other(role);
  return isActive(getAccount(), to)
    ? buttonRow("switch", "on", ' data-open-sheet="role-sheet"', "arrow-left-right", t("acct.switch." + to), s.switch)
    : buttonRow("add", "on", ` data-switch-side="${to}"`, "plus", t("acct.add." + to), s.switch);
};

// Design §10.6: owner rows 1-9, worker rows 1-10, in this order.
const menu = (role) => {
  const s = summaries(role);
  const x = role === "tukang" ? getProfileTukang() : null;
  const rows = [switchRow(role, s), row("settings", "#/settings", "settings", t("settings.title"), s.settings)];
  if (role === "tukang" && x) {
    rows.push(row("earnings", "#/earnings", "wallet", t("earn.title"), s.earnings, ` data-earn-entry="${s.earnTotal}"`));
    rows.push(row("work", x.status === "draft" ? addSideHref("tukang") : "#/account/work", "hammer", t("acct.work"), s.work));
    rows.push(row("strikes", "#/account/strikes", "shield-check", t("strikes.title"), s.strikes));
    rows.push(row("history", "#/account/history", "clipboard-list", t("acct.history"), s.history));
    rows.push(row("leaderboard", s.rank ? boardHref(s.rank.city, s.rank.skill) : "#/leaderboard", "trophy", t("home.lbTukangTitle"), s.leaderboard,
      ` data-lb-entry="tukang" data-ranked="${s.rank?.ranked ? "1" : "0"}"`));
  } else if (role !== "tukang") {
    rows.push(row("history", "#/account/history", "clipboard-list", t("acct.history.owner"), s.history));
    rows.push(row("ratings", "#/account/ratings", "star", t("acct.ownerRatings"), s.ratings));
    rows.push(row("leaderboard", "#/leaderboard", "trophy", t("lb.title"), t("lb.summary")));
    rows.push(row("protection", "#/account/protection", "shield-check", t("acct.protect"), t("acct.protect.sum")));
  }
  rows.push(row("security", "#/account/security", "lock", t("acct.security"), s.security));
  rows.push(row("about", "#/account/about", "info", t("acct.about"), s.about));
  rows.push(buttonRow("logout", "exit", ' data-open-sheet="logout-sheet"', "log-out", t("account.logout"), s.logout));
  return `<ul class="surface idx sec" data-index>${rows.join("\n")}</ul>`;
};

const sheets = (role, session) => {
  const to = other(role);
  return `${isActive(getAccount(), to) ? sheet({
    id: "role-sheet", action: "switch-role",
    title: t("roleSwitch.title." + to), text: t("roleSwitch.text." + to),
    confirmLabel: t("roleSwitch.confirm"), cancelLabel: t("common.cancel"),
  }) : guardSheet(to)}
${sheet({
    id: "logout-sheet", action: "logout", danger: true,
    title: t("logout.title"), text: esc(tf("logout.text", { phone: maskedPhone(session?.phone) })),
    confirmLabel: t("logout.confirm"), cancelLabel: t("common.cancel"),
  })}`;
};

const subPage = (section, role, session, route) => {
  const x = role === "tukang" ? getProfileTukang() : null;
  const body = {
    history: () => (role === "tukang" ? (x ? tukangPortfolio() : "") : homeownerJobs()),
    ratings: () => `${repCard(reputation(), role)}\n${homeownerRatings()}`,
    protection: () => protectionCard(),
    work: () => (!x ? "" : x.status === "draft" ? draftNote() : `${tukangWorkProfile()}\n${repCard(reputation(), role, "surface sec")}`),
    strikes: () => (x ? strikesView(x) : ""),
    about: () => aboutCard(),
    security: () => securityCard(session, role),
    "add-side": () => addSideForm(formSide(route, role)),
  }[section]();
  return `${backLink("#/account", "settings.back")}
${body}${section === "security" ? sheets(role, session) : ""}`;
};

export const render = (route) => {
  const session = getSession();
  const role = getRole();
  const section = sectionOf(route);
  if (section) return subPage(section, role, session, route);
  const phone = maskedPhone(session?.phone);
  return `${backLink("#/home", "common.back")}
${role === "tukang" && getProfileTukang() ? tukangHead(phone) : homeownerHead(DEMO_HOMEOWNER, phone)}
${menu(role)}
<p class="foot">${t("acct.foot")}</p>
${sheets(role, session)}`;
};

export const mount = (root, rerender) => {
  if (getRole() === "tukang") mountTukangProfile(root, rerender);
  mountSwitch(root, rerender);
  mountAddSide(root, rerender);
  root.querySelectorAll("[data-appeal]").forEach((b) => b.addEventListener("click", () => { appealSanction(b.dataset.appeal); rerender(); }));
  mountSheets(root, (action) => {
    if (onGuardConfirm(action)) return;
    if (action === "switch-role") {
      const to = other(getRole());
      if (!switchSide(to)) { location.hash = addSideHref(to); return; }
      rerender();
      window.scrollTo(0, 0);
    } else if (action === "logout") {
      logout();
      rerender();
    } else if (action === "delete-account") {
      deleteAccount();
      change = { open: false, error: "", value: "" };
      location.hash = "#/home";
      rerender();
    }
  });
  mountChange(root, rerender);
};

const mountChange = (root, rerender) => {
  root.querySelectorAll("[data-change]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.change === "open") change = { open: true, error: "", value: "" };
    else { cancelPhoneChange(); change = { open: false, error: "", value: "" }; }
    rerender();
    root.querySelector("#chg-phone, [data-change=\"open\"]")?.focus?.();
  }));
  const pf = root.querySelector("[data-change-phone]");
  if (pf) pf.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = pf.querySelector("#chg-phone").value;
    const r = requestPhoneChange(value);
    change = { open: true, error: r.ok ? "" : changeError(r), value: r.ok ? "" : value };
    rerender();
    root.querySelector("#chg-otp, #chg-phone")?.focus?.();
  });
  const of = root.querySelector("[data-change-otp]");
  if (of) of.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = verifyPhoneChange(of.querySelector("#chg-otp").value);
    change = { open: false, error: r.ok ? "" : changeError(r), value: "" };
    if (r.ok) change.done = true;
    rerender();
  });
};
