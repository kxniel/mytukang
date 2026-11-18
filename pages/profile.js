import { getRole, ROLES } from "../lib/store.js";
import { getAccount, getSession, formatPhone, logout } from "../lib/auth.js";
import { modeSwitch, mountModeSwitch } from "../components/mode-switch.js";
import { tukangProfile, mountTukangProfile } from "../components/tukang-profile.js";
import { homeownerProfile } from "../components/homeowner-profile.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { esc, decimal, formatDate } from "../lib/format.js";
import { t } from "../lib/i18n.js";

export const titleKey = "nav.profile";

const isoDay = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const repRow = (id, rep, active) => `<div class="rep${active ? " active" : ""}">
<p class="small muted">${t("rep." + id)}</p>
<p><strong>${rep?.rating == null ? t("card.noReviews") : "★ " + decimal(rep.rating)}</strong>
${rep?.rating == null ? "" : `<span class="muted small">${esc(rep.reviewCount)} ${t("rep.reviews")}</span>`}</p>
</div>`;

// Reputation is separate per role: the homeowner side comes from the local
// account, the tukang side from the tukang profile shown in the tukang role.
const reputation = (account) => ({
  homeowner: account?.reputation?.homeowner,
  tukang: statsFor(getProfileTukang()),
});

export const render = () => {
  const session = getSession();
  const account = getAccount();
  const role = getRole();
  const rep = reputation(account);
  return `<h1>${t("profile.title")}</h1>
<div class="card">
<h2>${t("profile.roleTitle")}</h2>
<p class="muted small">${t("profile.roleText")}</p>
${modeSwitch()}
</div>
${role === "tukang" ? tukangProfile() : homeownerProfile()}
<div class="card">
<h2>${t("rep.title")} <span class="tag">${t("sim")}</span></h2>
<div class="reps">${ROLES.map((id) => repRow(id, rep[id], id === role)).join("")}</div>
<p class="muted small">${t("rep.note")}</p>
</div>
<div class="card">
<h2>${t("account.title")}</h2>
<p class="small muted">${t("account.phone")}</p>
<p><strong class="nowrap">${esc(formatPhone(session?.phone))}</strong></p>
<p class="small muted">${t("account.until")} ${session ? esc(formatDate(isoDay(session.expiresAt))) : "—"}</p>
<button type="button" class="btn ghost block" data-action="logout">${t("account.logout")}</button>
</div>
<div class="card">
<h2>${t("profile.aboutTitle")}</h2>
<p class="muted">${t("profile.aboutText")}</p>
</div>`;
};

export const mount = (root, rerender) => {
  mountModeSwitch(root, rerender);
  if (getRole() === "tukang") mountTukangProfile(root, rerender);
  const out = root.querySelector('[data-action="logout"]');
  if (out) out.addEventListener("click", () => {
    logout();
    rerender();
  });
};
