// The add-side form (#/account/add-side?side=tukang|homeowner; undrawn,
// design §10.6, §10.8; spec R7.3, R8.2). Worker side: name, one trade of the
// six, daily rate inside the D-band, NIK (hashed on submit, never rendered
// back), payout account and one reference; every field SIMULASI. A first-login
// draft profile is completed through this same form. Homeowner side: confirm
// only (anchored to the phone, §3.29).
import { TRADES } from "../data/trades.js";
import { getAccount } from "../lib/auth.js";
import { isActive } from "../lib/sides.js";
import { rateBounds, draftOf, addWorkerSide, addHomeownerSide } from "../lib/add-side.js";
import { esc, rupiah } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";
import { radioOption } from "./radio-option.js";

const BANKS = ["BRI", "BCA", "Mandiri", "BNI", "BSI", "BPD"];
const sim = () => `<span class="sim">${t("sim")}</span>`;
const label = (forId, key) => `<label class="label" for="${forId}">${t(key)} ${sim()}</label>`;

// Kept in memory only between a refused submit and its re-render; the NIK is
// never part of it.
let kept = { phone: null, side: null, values: {}, error: "" };
const keptFor = (side) => (kept.side === side && kept.phone === getAccount()?.phone ? kept : null);

// Which side the form adds: the query, else the draft worker side, else the other side.
export const formSide = (route, role) => {
  const q = route?.query?.side;
  if (q === "tukang" || q === "homeowner") return q;
  if (role === "tukang" && draftOf(getAccount())) return "tukang";
  return role === "tukang" ? "homeowner" : "tukang";
};

const field = (id, key, input) => `<div class="sec">${label(id, key)}${input}</div>`;
const text = (id, v, extra = "") => `<input class="input" id="${id}" name="${id}" type="text" value="${esc(v ?? "")}"${extra}>`;

const workerForm = (draft) => {
  const k = keptFor("tukang");
  const v = k ? k.values : {};
  const name = v.name ?? draft?.name ?? "";
  const { min, max } = rateBounds();
  return `<form data-add-side="tukang" novalidate>
<p class="meta">${t(draft ? "addSide.leadDraft" : "addSide.lead")}</p>
${k?.error ? `<p class="callout bad sec" role="alert" tabindex="-1" data-add-error="${esc(k.error)}">${esc(tf("addSide.err." + k.error, { min: rupiah(rateBounds().min), max: rupiah(rateBounds().max) }))}</p>` : ""}
${field("as-name", "addSide.name", text("as-name", name, ' autocomplete="name"'))}
<fieldset class="group sec"><legend class="label">${t("addSide.trade")} ${sim()}</legend>
${TRADES.map((x) => radioOption({ group: "as-trade", value: x.id, checked: v.trade === x.id, title: t("trade." + x.id) })).join("")}
</fieldset>
${field("as-rate", "addSide.rate", `<input class="input" id="as-rate" name="as-rate" type="number" inputmode="numeric" min="${min}" max="${max}" step="1000" value="${esc(v.rate ?? "")}" aria-describedby="as-rate-hint"><p class="small hint" id="as-rate-hint">${esc(tf("addSide.rateHint", { min: rupiah(min), max: rupiah(max) }))}</p>`)}
${field("as-nik", "addSide.nik", `<input class="input" id="as-nik" name="as-nik" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="16" autocomplete="off" value="" aria-describedby="as-nik-hint"><p class="small hint" id="as-nik-hint">${t("addSide.nikHint")}</p>`)}
${field("as-bank", "addSide.bank", `<select class="input select" id="as-bank" name="as-bank"><option value="">${t("addSide.bankPick")}</option>${BANKS.map((b) => `<option value="${b}"${v.bank === b ? " selected" : ""}>${b}</option>`).join("")}</select>`)}
${field("as-account", "addSide.account", text("as-account", v.account, ' inputmode="numeric" autocomplete="off"'))}
${field("as-ref-name", "addSide.refName", text("as-ref-name", v.refName))}
${field("as-ref-phone", "addSide.refPhone", text("as-ref-phone", v.refPhone, ' inputmode="tel"'))}
<p class="small sec">${t("addSide.note")}</p>
<button type="submit" class="btn block sec">${t(draft ? "addSide.submitDraft" : "addSide.submit.tukang")}</button>
</form>`;
};

const ownerForm = () => `<form data-add-side="homeowner">
<section class="surface">
<div class="hrow"><h2 class="grow">${t("roleMode.homeowner")}</h2>${sim()}</div>
<p class="meta">${t("addSide.ownerText")}</p>
</section>
<button type="submit" class="btn block sec">${t("addSide.submit.homeowner")}</button>
</form>`;

export const addSideForm = (side) => {
  const a = getAccount();
  const draft = side === "tukang" ? draftOf(a) : null;
  if (isActive(a, side) && !draft) return `<p class="callout" data-add-done>${t("addSide.already." + side)}</p>`;
  return side === "tukang" ? workerForm(draft) : ownerForm();
};

export const mountAddSide = (root, rerender) => {
  const form = root.querySelector("[data-add-side]");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.dataset.addSide === "homeowner") {
      if (addHomeownerSide().ok) location.hash = "#/home";
      return;
    }
    const val = (n) => form.querySelector(`[name="${n}"]`)?.value ?? "";
    const values = {
      name: val("as-name"), trade: form.querySelector('[name="as-trade"]:checked')?.value || "", rate: val("as-rate"),
      bank: val("as-bank"), account: val("as-account"), refName: val("as-ref-name"), refPhone: val("as-ref-phone"),
    };
    const nikInput = form.querySelector('[name="as-nik"]');
    const nik = nikInput?.value.trim() ?? "";
    if (nikInput) nikInput.value = "";
    const r = await addWorkerSide({ ...values, nik });
    if (r.ok) { kept = { phone: null, side: null, values: {}, error: "" }; location.hash = "#/home"; return; }
    kept = { phone: getAccount()?.phone || null, side: "tukang", values, error: r.error };
    rerender();
    root.querySelector("[data-add-error]")?.focus?.();
  });
};
