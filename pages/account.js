// Akun, Direction C (mockup c-full account.html; design §10.6): the identity
// head, then ONE surface of rows (icon, title, one-line summary, chevron) in
// the §10.6 order. Row 1 is the side switch, or "Tambah Mode Tukang/Pemilik"
// when the other side is not active (owner decision 4.1): that row goes
// through the guard sheet to the add-side form. The long tail lives one tap
// away on sub-pages (#/account/<section>).
import { getRole, ROLES } from "../lib/store.js";
import { getAccount, getSession, formatPhone, logout } from "../lib/auth.js";
import { isActive, appealSanction } from "../lib/sides.js";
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
import { isoDay } from "../lib/booking.js";
import { esc, decimal, formatDate, rupiah } from "../lib/format.js";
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

const securityCard = (session) => `<section class="surface">
<ul class="lines">
<li><span>${t("account.phone")}</span><strong class="nowrap">${esc(formatPhone(session?.phone))}</strong></li>
<li><span>${t("account.until")}</span><span>${session ? esc(formatDate(isoDay(session.expiresAt))) : "—"}</span></li>
</ul>
</section>`;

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
    security: tf("acct.security.sum", { phone: formatPhone(session?.phone) }),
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
    title: t("logout.title"), text: esc(tf("logout.text", { phone: formatPhone(session?.phone) })),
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
    security: () => securityCard(session),
    "add-side": () => addSideForm(formSide(route, role)),
  }[section]();
  return `${backLink("#/account", "settings.back")}
${body}`;
};

export const render = (route) => {
  const session = getSession();
  const role = getRole();
  const section = sectionOf(route);
  if (section) return subPage(section, role, session, route);
  const phone = formatPhone(session?.phone);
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
    }
  });
};
