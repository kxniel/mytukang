// Akun (spec design-audit R1-R4): an INDEX. At the top the role switch (with
// its confirmation sheet) and the identity card of the active role; below it
// ONE menu of labelled rows (icon, title, one-line summary, chevron), with
// Pengaturan first and Keluar last. The long tail lives one tap away on
// sub-pages (#/account/<section>); their content is the unchanged profile
// parts. Primary action: "Beralih".
import { getRole, setRole, ROLES } from "../lib/store.js";
import { getAccount, getSession, formatPhone, logout } from "../lib/auth.js";
import { tukangHead, tukangWorkProfile, tukangPortfolio, tukangCounts, mountTukangProfile } from "../components/tukang-profile.js";
import { homeownerHead, homeownerJobs, homeownerRatings, homeownerStats } from "../components/homeowner-profile.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { getAppearance, isContrast } from "../lib/theme.js";
import { recordSwitch } from "../lib/sides.js";
import { isoDay } from "../lib/booking.js";
import { esc, decimal, formatDate, rupiah } from "../lib/format.js";
import { t, tf, getLang } from "../lib/i18n.js";
import { backLink } from "./worker.js";

const other = (role) => (role === "tukang" ? "homeowner" : "tukang");

// Sub-pages per role; any other section id shows the index.
const SECTIONS = {
  homeowner: ["history", "ratings", "reputation", "about", "security"],
  tukang: ["history", "reputation", "work", "about", "security"],
};
const TITLES = {
  history: "acct.history", ratings: "acct.ratings", reputation: "acct.reputation", work: "acct.work",
  about: "profile.aboutTitle", security: "acct.security",
};
const sectionOf = (route) => (SECTIONS[getRole()].includes(route?.id) ? route.id : "");

export const titleKey = (route) => TITLES[sectionOf(route)] || "nav.account";

const repRow = (id, rep, active) => `<div class="rep${active ? " active" : ""}">
<p class="meta">${t("rep." + id)}</p>
<p>${rep?.rating == null ? `<span class="meta">${t("card.noReviews")}</span>`
  : `${icon("star", { size: 16, filled: true, cls: "star" })} <strong>${decimal(rep.rating)}</strong> <span class="meta">${esc(rep.reviewCount)} ${t("rep.reviews")}</span>`}</p>
</div>`;

// Reputation is separate per role: the homeowner side comes from the local
// account, the tukang side from the tukang profile shown in the tukang role.
const reputation = (account) => ({
  homeowner: account?.reputation?.homeowner,
  tukang: statsFor(getProfileTukang()),
});

const roleCard = (role) => `<section class="card role-card">
<p class="meta">${t("role.current")}</p>
<h2>${icon(role === "tukang" ? "hammer" : "house", { size: 20 })} ${t("roleMode." + role)}</h2>
<p class="meta">${t("roleSwitch.text." + other(role))}</p>
<button type="button" class="btn" data-open-sheet="role-sheet">${icon("arrow-left-right", { size: 20 })}${t("roleSwitch.cta")}</button>
</section>`;

// ---- Sub-page content (moved from the old single page, unchanged) ----
const repCard = (rep, role) => `<section class="card">
<h2>${t("rep.title")} <span class="tag sim">${t("sim")}</span></h2>
<div class="reps">${ROLES.map((id) => repRow(id, rep[id], id === role)).join("")}</div>
<p class="meta">${t("rep.note")}</p>
</section>`;

const aboutCard = () => `<section class="card about">
<p class="meta">${t("profile.aboutText")}</p>
</section>`;

const securityCard = (session) => `<section class="card">
<h2>${t("account.title")}</h2>
<dl class="rows">
<div><dt>${t("account.phone")}</dt><dd><strong class="nowrap">${esc(formatPhone(session?.phone))}</strong></dd></div>
<div><dt>${t("account.until")}</dt><dd>${session ? esc(formatDate(isoDay(session.expiresAt))) : "—"}</dd></div>
</dl>
</section>`;

// ---- Index rows: icon + title + one-line summary + chevron ----
const row = (href, ic, title, sum, attrs = "") => `<li><a href="${href}"${attrs}>${icon(ic)}<span class="body"><strong>${esc(title)}</strong><span class="meta">${esc(sum)}</span></span>${icon("chevron-right", { size: 20, cls: "chev" })}</a></li>`;

const settingsSummary = () => {
  return [t("appearance." + getAppearance()), ...(isContrast() ? [t("settings.contrastOn")] : []), t("acct.lang." + getLang())].join(" · ");
};

const repSummary = (r) => (r?.rating == null ? t("card.noReviews") : tf("acct.rep.sum", { rating: decimal(r.rating), n: r.reviewCount }));

// Summaries come from the same data as the sub-pages (R3.2).
export const summaries = (role = getRole()) => {
  const account = getAccount();
  const session = getSession();
  const rep = reputation(account);
  const out = {
    settings: settingsSummary(),
    reputation: repSummary(rep[role]),
    about: t("acct.about.sum"),
    security: tf("acct.security.sum", { phone: formatPhone(session?.phone) }),
    logout: t("acct.logout.sum"),
  };
  if (role === "tukang") {
    const c = tukangCounts();
    out.history = tf("acct.history.sumTukang", { n: c.works, r: c.refs });
    out.work = tf("acct.work.sum", { n: c.skills, rate: rupiah(c.rate) + t("card.perDay") });
  } else {
    const s = homeownerStats();
    out.history = tf("acct.history.sumOwner", { n: s.jobs.length });
    out.ratings = s.avg == null ? t("hp.ratingsEmpty") : tf("acct.ratings.sum", { avg: decimal(s.avg), n: s.rated.length });
  }
  return out;
};

const menu = (role) => {
  const s = summaries(role);
  const rows = [row("#/settings", "settings", t("settings.title"), s.settings, " data-row=\"settings\"")];
  if (role === "tukang") rows.push(row("#/earnings", "wallet", t("earn.title"), t("earn.summary"), ' data-row="earnings"'));
  rows.push(row("#/leaderboard", "trophy", t("lb.title"), t("lb.summary"), ' data-row="leaderboard"'));
  rows.push(row("#/account/history", "clipboard-list", t("acct.history"), s.history, ' data-row="history"'));
  if (role !== "tukang") rows.push(row("#/account/ratings", "star", t("acct.ratings"), s.ratings, ' data-row="ratings"'));
  rows.push(row("#/account/reputation", "badge-check", t("acct.reputation"), s.reputation, ' data-row="reputation"'));
  if (role === "tukang") rows.push(row("#/account/work", "hammer", t("acct.work"), s.work, ' data-row="work"'));
  rows.push(row("#/account/about", "info", t("profile.aboutTitle"), s.about, ' data-row="about"'));
  rows.push(row("#/account/security", "shield-check", t("acct.security"), s.security, ' data-row="security"'));
  rows.push(`<li><button type="button" class="menu-exit" data-row="logout" data-open-sheet="logout-sheet">${icon("log-out")}<span class="body"><strong>${t("account.logout")}</strong><span class="meta">${esc(s.logout)}</span></span>${icon("chevron-right", { size: 20, cls: "chev" })}</button></li>`);
  return `<ul class="card menu index" data-index>${rows.join("\n")}</ul>`;
};

const sheets = (role, session) => `${sheet({
  id: "role-sheet", action: "switch-role",
  title: t("roleSwitch.title." + other(role)), text: t("roleSwitch.text." + other(role)),
  confirmLabel: t("roleSwitch.confirm"), cancelLabel: t("common.cancel"),
})}
${sheet({
  id: "logout-sheet", action: "logout", danger: true,
  title: t("logout.title"), text: esc(tf("logout.text", { phone: formatPhone(session?.phone) })),
  confirmLabel: t("logout.confirm"), cancelLabel: t("common.cancel"),
})}`;

const subPage = (section, role, session) => {
  const body = {
    history: () => (role === "tukang" ? tukangPortfolio() : homeownerJobs()),
    ratings: () => homeownerRatings(),
    reputation: () => repCard(reputation(getAccount()), role),
    work: () => tukangWorkProfile(),
    about: () => aboutCard(),
    security: () => securityCard(session),
  }[section]();
  return `${backLink("#/account", "settings.back")}
<h1>${t(TITLES[section])}</h1>
${body}`;
};

export const render = (route) => {
  const session = getSession();
  const role = getRole();
  const section = sectionOf(route);
  if (section) return subPage(section, role, session);
  return `<h1>${t("account.hubTitle")}</h1>
${roleCard(role)}
${role === "tukang" ? tukangHead() : homeownerHead()}
${menu(role)}
${sheets(role, session)}`;
};

export const mount = (root, rerender) => {
  if (getRole() === "tukang") mountTukangProfile(root, rerender);
  mountSheets(root, (action) => {
    if (action === "switch-role") {
      (setRole(other(getRole())), recordSwitch(getRole()));
      rerender();
      window.scrollTo(0, 0);
    } else if (action === "logout") {
      logout();
      rerender();
    }
  });
};
