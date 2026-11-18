import { getRole, setRole } from "../lib/store.js";
import { t } from "../lib/i18n.js";

export const titleKey = "nav.profile";

export const render = () => {
  const role = getRole();
  const btn = (id, key) =>
    `<button type="button" data-role="${id}" aria-pressed="${role === id}">${t(key)}</button>`;
  return `<h1>${t("profile.title")}</h1>
<div class="card">
<h2>${t("profile.roleTitle")} <span class="tag">${t("sim")}</span></h2>
<p class="muted">${t("profile.roleText")}</p>
<div class="seg">${btn("homeowner", "profile.roleHomeowner")}${btn("tukang", "profile.roleTukang")}</div>
</div>
<div class="card">
<h2>${t("profile.aboutTitle")}</h2>
<p class="muted">${t("profile.aboutText")}</p>
</div>`;
};

export const mount = (root, rerender) => {
  root.querySelectorAll("[data-role]").forEach((b) =>
    b.addEventListener("click", () => {
      setRole(b.dataset.role);
      rerender();
    })
  );
};
