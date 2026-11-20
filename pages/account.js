// Akun tab: role switch at the top (with a confirmation sheet), the active
// role's profile, reputation per role, Settings, and logout (confirm sheet
// naming the account). Primary action: "Beralih".
import { getRole, setRole, ROLES } from "../lib/store.js";
import { getAccount, getSession, formatPhone, logout } from "../lib/auth.js";
import { tukangProfile, mountTukangProfile } from "../components/tukang-profile.js";
import { homeownerProfile } from "../components/homeowner-profile.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { isoDay } from "../lib/booking.js";
import { esc, decimal, formatDate } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "nav.account";

const other = (role) => (role === "tukang" ? "homeowner" : "tukang");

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

export const render = () => {
  const session = getSession();
  const account = getAccount();
  const role = getRole();
  const rep = reputation(account);
  const phone = esc(formatPhone(session?.phone));
  return `<h1>${t("account.hubTitle")}</h1>
${roleCard(role)}
${role === "tukang" ? tukangProfile() : homeownerProfile()}
<section class="card">
<h2>${t("rep.title")} <span class="tag sim">${t("sim")}</span></h2>
<div class="reps">${ROLES.map((id) => repRow(id, rep[id], id === role)).join("")}</div>
<p class="meta">${t("rep.note")}</p>
</section>
<ul class="card menu">
${role === "tukang" ? `<li><a href="#/earnings">${icon("wallet")}<span class="body"><strong>${t("earn.title")}</strong><span class="meta">${t("earn.summary")}</span></span>${icon("chevron-right", { size: 20 })}</a></li>` : ""}
<li><a href="#/leaderboard">${icon("trophy")}<span class="body"><strong>${t("lb.title")}</strong><span class="meta">${t("lb.summary")}</span></span>${icon("chevron-right", { size: 20 })}</a></li>
<li><a href="#/settings">${icon("settings")}<span class="body"><strong>${t("settings.title")}</strong><span class="meta">${t("settings.summary")}</span></span>${icon("chevron-right", { size: 20 })}</a></li>
</ul>
<details class="card about">
<summary>${icon("info")}<strong>${t("profile.aboutTitle")}</strong>${icon("chevron-right", { size: 20, cls: "chev" })}</summary>
<p class="meta">${t("profile.aboutText")}</p>
</details>
<section class="card">
<h2>${t("account.title")}</h2>
<dl class="rows">
<div><dt>${t("account.phone")}</dt><dd><strong class="nowrap">${phone}</strong></dd></div>
<div><dt>${t("account.until")}</dt><dd>${session ? esc(formatDate(isoDay(session.expiresAt))) : "—"}</dd></div>
</dl>
<button type="button" class="btn block danger-outline" data-open-sheet="logout-sheet">${icon("log-out", { size: 20 })}${t("account.logout")}</button>
</section>
${sheet({
  id: "role-sheet", action: "switch-role",
  title: t("roleSwitch.title." + other(role)), text: t("roleSwitch.text." + other(role)),
  confirmLabel: t("roleSwitch.confirm"), cancelLabel: t("common.cancel"),
})}
${sheet({
  id: "logout-sheet", action: "logout", danger: true,
  title: t("logout.title"), text: esc(tf("logout.text", { phone: formatPhone(session?.phone) })),
  confirmLabel: t("logout.confirm"), cancelLabel: t("common.cancel"),
})}`;
};

export const mount = (root, rerender) => {
  if (getRole() === "tukang") mountTukangProfile(root, rerender);
  mountSheets(root, (action) => {
    if (action === "switch-role") {
      setRole(other(getRole()));
      rerender();
      window.scrollTo(0, 0);
    } else if (action === "logout") {
      logout();
      rerender();
    }
  });
};
