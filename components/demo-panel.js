// The demo panel (spec direction-c-implementation R18; owner decision 4.3).
// Opened from the DEMO button after login. It holds EVERY demo control, and
// no user screen renders one: the demo tukang picker, the sanction simulators,
// and the controls of the current screen (page.demo(route): the SIMULASI
// tukang approval, mediator actions, payout-failure toggle, ledger with
// idempotency keys and audit log of an order; simulated replies).
import { t } from "../lib/i18n.js";
import { getRole } from "../lib/store.js";
import { getAccount } from "../lib/auth.js";
import { getProfileTukang, setProfileTukangId, clearImpersonation } from "../lib/profile.js";
import { addSanction } from "../lib/sides.js";
import { picker } from "./tukang-profile.js";

const sim = () => `<span class="sim">${t("sim")}</span>`;

// The identity a simulated sanction attaches to (§3.29): the account id (its first phone) for the
// homeowner side; the worker profile (its NIK hash once one exists) for the worker side.
const identityOf = (side) => {
  const a = getAccount();
  if (side === "homeowner") return a?.id || a?.phone || null;
  return a?.sides?.tukang?.nikHash || getProfileTukang()?.id || null;
};

export const simulateSanction = (kind, now = Date.now()) => {
  const side = getRole() === "tukang" ? "tukang" : "homeowner";
  const code = kind === "fraud" ? "S-32" : side === "tukang" ? "B-09" : "S-34";
  const e = { id: `sim-${now}`, code, side, at: now, identity: identityOf(side), reason: `demo.reason.${code}`, rebuttal: null, appeal: null };
  addSanction(e);
  return e;
};

export const demoPanel = (extra = "") => `<div class="sheet-wrap demo-panel" id="demo-sheet">
<div class="sheet-scrim" data-close-demo></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="demo-title">
<h2 id="demo-title" tabindex="-1">${t("demo.title")} ${sim()}</h2>
<p class="meta">${t("demo.lead")}</p>
${extra}
<section class="demo-sec" data-demo-account>
<h3>${t("demo.accountTitle")}</h3>
${getRole() === "tukang" ? `${picker(getProfileTukang())}<button type="button" class="btn quiet block" data-demo="own-profile">${t("demo.ownProfile")}</button>` : ""}
<button type="button" class="btn quiet block" data-demo="sanction-fraud">${t("demo.fraud")}</button>
<button type="button" class="btn quiet block" data-demo="sanction-service">${t("demo.service")}</button>
</section>
<button type="button" class="btn block" data-close-demo>${t("demo.close")}</button>
</div>
</div>`;

export const mountDemoPanel = (root, done, close) => {
  root.querySelectorAll("[data-close-demo]").forEach((b) => b.addEventListener("click", close));
  root.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  const pick = root.querySelector('[data-action="pick-tukang"]');
  if (pick) pick.addEventListener("change", () => { setProfileTukangId(pick.value); done(); });
  const own = root.querySelector('[data-demo="own-profile"]');
  if (own) own.addEventListener("click", () => { clearImpersonation(); done(); });
  const f = root.querySelector('[data-demo="sanction-fraud"]');
  if (f) f.addEventListener("click", () => { simulateSanction("fraud"); done(); });
  const s = root.querySelector('[data-demo="sanction-service"]');
  if (s) s.addEventListener("click", () => { simulateSanction("service"); done(); });
};
