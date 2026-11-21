// The side switch with its guard (spec direction-c-implementation R8.3,
// design §10.5-§10.6). Akun and the arrival line on Rumah/Beranda call the
// same switchSide(); switching to a side that is not active opens the guard
// sheet ("Mode Tukang belum aktif, aktifkan?"), whose confirm opens the
// add-side form.
import { t } from "../lib/i18n.js";
import { getAccount } from "../lib/auth.js";
import { switchTo, isActive } from "../lib/sides.js";
import { sheet } from "./sheet.js";

export const GUARD_ID = "side-guard";
export const addSideHref = (side) => `#/account/add-side?side=${side}`;
export const sideActive = (side) => isActive(getAccount(), side);

// true: switched; false: the side is not active (show the guard).
export const switchSide = (side) => switchTo(getAccount(), side);

export const guardSheet = (side) => sheet({
  id: GUARD_ID, action: "add-side:" + side,
  title: t("guard.title." + side), text: t("guard.text." + side),
  confirmLabel: t("guard.confirm"), cancelLabel: t("common.cancel"),
});

// Wires [data-switch-side] buttons: switch, or open the guard sheet.
export const mountSwitch = (root, rerender) => {
  root.querySelectorAll("[data-switch-side]").forEach((b) => b.addEventListener("click", () => {
    if (switchSide(b.dataset.switchSide)) { rerender(); window.scrollTo(0, 0); return; }
    const wrap = root.querySelector("#" + GUARD_ID);
    if (!wrap) { location.hash = addSideHref(b.dataset.switchSide); return; }
    wrap.hidden = false;
    wrap.querySelector("[data-confirm]")?.focus();
  }));
};

// The guard's confirm action ("add-side:<side>") -> the add-side form.
export const onGuardConfirm = (action) => {
  if (!String(action).startsWith("add-side:")) return false;
  location.hash = addSideHref(action.slice(9));
  return true;
};
