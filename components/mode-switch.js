import { getRole, setRole, ROLES } from "../lib/store.js";
import { t } from "../lib/i18n.js";

// One account, two roles: "Find a tukang" (homeowner) and "Work as tukang".
export const modeSwitch = () => {
  const role = getRole();
  return `<div class="seg" role="group" aria-label="${t("mode.label")}">${ROLES.map(
    (id) => `<button type="button" data-role="${id}" aria-pressed="${role === id}">${t("mode." + id)}</button>`
  ).join("")}</div>`;
};

export const mountModeSwitch = (root, rerender) =>
  root.querySelectorAll("[data-role]").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.role === getRole()) return;
      setRole(b.dataset.role);
      rerender();
    })
  );
