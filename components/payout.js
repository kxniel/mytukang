// Payout failure and the one automatic retry (Keputusan Final F-18, §3.14;
// spec p12-residuals R5). The card both the order screen and the money screen
// show; the tukang's account update is SIMULASI on the demo phone.
import { PAYOUT } from "../lib/config.js";
import { payoutFailedStages } from "../lib/escrow/index.js";
import { addWorkingDaysMs } from "../lib/booking.js";
import { icon } from "./icons.js";
import { esc, rupiah, stampOf, firstName } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const simTag = () => `<span class="tag sim">${t("sim")}</span>`;

export const retryDeadline = (s) => addWorkingDaysMs(s.payout.failedAt, PAYOUT.retryWithinWorkingDays);

const sum = (x = {}) => Object.values(x).reduce((a, v) => a + (Number(v) || 0), 0);

// surface: the Direction C order detail (a .surface with the .sim pill).
export const payoutCard = (o, x, { primary = false, flash = "", now = Date.now(), surface = false } = {}) => payoutFailedStages(o).map((s) => {
  const due = retryDeadline(s);
  const again = Boolean(s.payout.retriedAt);
  const late = !again && now > due;
  const sim = () => (surface ? `<span class="sim">${t("sim")}</span>` : simTag());
  return `<section class="${surface ? "surface sec" : "card warn-card"} payout-card" role="status" data-payout-failed="${s.no}">${surface ? "" : icon("triangle-alert")}<div class="body">
<strong>${t("pf.title")}</strong>
<p class="meta">${esc(tf("pf.text", { n: s.no, of: o.stages.length, amount: rupiah(sum(s.wages) - sum(s.retention) + sum(s.transport) + s.materials + s.fee), when: stampOf(s.payout.failedAt) }))}</p>
<p class="meta">${esc(tf("pf.ask", { name: firstName(x.name) }))}</p>
${again ? `<p class="meta" data-payout-again>${t("pf.again")} ${sim()}</p>`
    : late ? `<p class="meta" data-payout-late>${esc(tf("pf.late", { days: PAYOUT.retryWithinWorkingDays }))} ${sim()}</p>`
      : `<p class="meta">${esc(tf("pf.retry", { when: stampOf(due), days: PAYOUT.retryWithinWorkingDays }))}</p>
<button type="button" class="btn ${primary ? "" : "tonal "}block" data-action="payout-update" data-n="${s.no}">${icon("wallet", { size: 20 })}${t("pf.update")} ${sim()}</button>`}
${flash ? `<p class="error" role="alert">${t(flash)}</p>` : ""}
</div></section>`;
}).join("");

// SIMULASI: make the next transfer fail, so the F-18 path can be shown.
export const failToggle = (o) => {
  const on = Boolean(o.sim?.failNextPayout);
  return `<section class="card" data-fail-toggle="${on}">
<p class="meta">${t(on ? "pf.sim.on" : "pf.sim.lead")} ${simTag()}</p>
<button type="button" class="btn outline block" data-action="sim-fail" data-on="${on ? "0" : "1"}">${t(on ? "pf.sim.off" : "pf.sim.fail")}</button>
</section>`;
};
