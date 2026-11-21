// Materials approval UI (Keputusan Final K-6, BH-20; spec p12-residuals R4).
// The homeowner's decision card, the countdown line both sides see, and the
// tukang's submission form (SIMULASI: both sides run on the demo phone).
import { MATERIALS } from "../lib/config.js";
import { materialsOf, waitingOf, leftOf, OPEN_STATES } from "../lib/materials.js";
import { icon } from "./icons.js";
import { esc, rupiah, stampOf } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

// "11 j 58 m" / "11 h 58 m" (whole minutes, rounded up).
export const leftText = (ms) => {
  const m = Math.max(0, Math.ceil(ms / 60000));
  return tf("mat.left", { h: Math.floor(m / 60), m: m % 60 });
};

// The countdown of every waiting request, for the given side
// ("owner" | "tukang"); shown on the order screen, its tukang view and the chat.
export const waitingLines = (o, side, now = Date.now()) => waitingOf(o).map((m) => `<p class="meta with-ic" role="status" data-mat-countdown="${esc(m.id)}" data-side="${side}">${icon("clock", { size: 16 })}${esc(tf("mat.wait." + side, { what: t("mat.kind." + m.kind), amount: rupiah(m.amount), left: leftText(leftOf(m, now)), when: stampOf(m.dueAt) }))}</p>`).join("");

const itemOf = (m, now) => `<li class="mat" data-mat-id="${esc(m.id)}" data-mat-status="${m.status}">
<div class="ln"><strong>${t("mat.kind." + m.kind)}</strong><span class="nowrap price">${rupiah(m.amount)}</span></div>
<p class="meta">${esc(m.items.join(" · "))}</p>
<p><span class="tag">${t("mat.status." + m.status)}</span></p>
${m.status === "waiting" ? "" : `<p class="meta">${esc(stampOf(m.decidedAt))}</p>`}
${m.status === "waiting" ? `<p class="meta">${esc(tf("mat.autoAt", { left: leftText(leftOf(m, now)), when: stampOf(m.dueAt) }))}</p>` : ""}
</li>`;

// The homeowner's decision (one waiting request at a time, oldest first).
export const materialsDecision = (o, flash = "", now = Date.now()) => {
  const m = waitingOf(o)[0];
  if (!m) return "";
  return `<section class="card mat-card" data-decision-mat="${esc(m.id)}">
<h2>${icon("clipboard-list", { size: 24 })}${t("mat.waitTitle." + m.kind)}</h2>
<ul class="mat-list">${itemOf(m, now)}</ul>
${waitingLines({ materialRequests: [m] }, "owner", now)}
<p class="meta">${t("mat.noCash")}</p>
<button type="button" class="btn block" data-mat="approve" data-id="${esc(m.id)}">${icon("circle-check", { size: 20 })}${t("mat.approve")}</button>
<button type="button" class="btn outline block" data-mat="reject" data-id="${esc(m.id)}">${t("mat.reject")}</button>
${flash ? `<p class="error" role="alert">${t(flash)}</p>` : ""}
</section>`;
};

// "Pilihan lain": every request, the tukang-side countdown and the SIMULASI form.
export const materialsCard = (o, flash = "", now = Date.now()) => {
  const open = OPEN_STATES.includes(o.escrow.state);
  const all = materialsOf(o);
  if (!open && !all.length) return "";
  return `<section class="card mat-card" data-mat-card>
<h2>${icon("clipboard-list", { size: 24 })}${t("mat.title")}</h2>
<p class="meta">${esc(tf("mat.rule", { h: MATERIALS.autoApproveHours }))}</p>
${all.length ? `<ul class="mat-list">${all.map((m) => itemOf(m, now)).join("")}</ul>` : `<p class="meta">${t("mat.none")}</p>`}
${waitingLines(o, "tukang", now)}
${open ? `<details class="mat-new">
<summary><strong>${t("mat.newTitle")}</strong> ${sim()}</summary>
<form data-mat-form novalidate>
<fieldset class="group"><legend><h3>${t("mat.kind")}</h3></legend>
<label class="opt on"><input type="radio" name="kind" value="list" checked><span class="body"><strong>${t("mat.kind.list")}</strong><span class="meta">${t("mat.kind.listText")}</span></span></label>
<label class="opt"><input type="radio" name="kind" value="receipt"><span class="body"><strong>${t("mat.kind.receipt")}</strong><span class="meta">${t("mat.kind.receiptText")}</span></span></label>
</fieldset>
<label class="label" for="mat-items">${esc(tf("mat.items", { n: MATERIALS.maxItems }))}</label>
<textarea class="input area" id="mat-items" name="items" rows="3" maxlength="${MATERIALS.maxItems * (MATERIALS.itemChars + 1)}" required></textarea>
<label class="label" for="mat-amount">${t("mat.amount")}</label>
<input class="input" id="mat-amount" name="amount" type="number" inputmode="numeric" min="1000" step="1000" required>
<button type="submit" class="btn tonal block">${t("mat.submit")}</button>
</form>
</details>` : ""}
${flash ? `<p class="error" role="alert">${t(flash)}</p>` : ""}
</section>`;
};
