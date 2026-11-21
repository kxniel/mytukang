// Aturan Kejujuran, the worker's strikes screen (Akun > Aturan Kejujuran;
// spec direction-c-implementation R13, design §10.7, Final §3.3). Everything
// on it comes from workerStanding() (lib/strikes.js, the one source of truth):
// no rule is computed here. C components only: .surface, .callout, .ctag,
// .sim, .btn, .lines.
import { STRIKES } from "../lib/config.js";
import { workerStanding } from "../lib/strikes.js";
import { get } from "../lib/store.js";
import { getOrders } from "../lib/order.js";
import { isoDay } from "../lib/booking.js";
import { esc, formatDate } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const DAY = 86400000;
const day = (ms) => formatDate(isoDay(ms));

// The inputs: the worker's orders (B-10 cancellations), the §3.29 events of
// this worker's identity, and its clean jobs (completed orders without a
// strike, B-21) for the recovery count.
export const standingOf = (x, now = Date.now()) => {
  const orders = getOrders();
  return workerStanding({ orders, tukangId: x.id, events: get("sanctions", []) || [], now });
};

// One-line summary for the Akun row.
export const strikesSummary = (s) => (s.strikes.length || s.lights.length
  ? tf("strikes.sum", { n: s.strikes.length, light: s.lights.length })
  : t("strikes.sumNone"));

const stateTag = (s) => {
  if (s.state === "closed") return `<span class="ctag bad">${t("strikes.state.closed")}</span>`;
  if (s.state === "suspended") return `<span class="ctag warn">${esc(tf("strikes.state.suspended", { date: day(s.until) }))}</span>`;
  return `<span class="ctag ok">${t("strikes.state.active")}</span>`;
};

const codeText = (s) => (s.kind === "light-pair" ? t("strikes.lightPair") : esc(s.code || "B-10"));
// A reason is an i18n key (demo events) or written text.
const reasonText = (r) => (!r ? t("strikes.reasonNone") : t(r) !== r ? t(r) : esc(r));

export const strikesView = (x, now = Date.now()) => {
  const s = standingOf(x, now);
  const step = s.ladder.step;
  const lapse = (at) => at + STRIKES.windowDays * DAY;
  return `<section class="surface" data-strikes-step="${step}">
<div class="hrow"><h2 class="grow">${t("strikes.stepTitle")}</h2>${stateTag(s)}</div>
<p>${t(step ? "strikes.step." + step : "strikes.step.0")}</p>
${s.appealOpen && s.workDuringAppeal && s.state !== "active" ? `<p class="callout" data-appeal-work>${t("strikes.appealWorking")}</p>` : ""}
</section>
<section class="surface sec" data-strikes-list>
<h2>${t("strikes.listTitle")}</h2>
${s.strikes.length ? `<ul class="lines">${s.strikes.map((k) => `<li data-strike-at="${k.at}"><span><strong>${codeText(k)}</strong><span class="small d-block">${esc(tf("strikes.on", { date: day(k.at) }))}</span></span><span class="meta">${esc(tf("strikes.lapse", { date: day(lapse(k.at)) }))}</span></li>`).join("")}</ul>` : `<p class="meta">${t("strikes.listEmpty")}</p>`}
<ul class="lines"><li data-lights="${s.lights.length}"><span>${t("strikes.lightTitle")}</span><span class="meta">${esc(tf("strikes.lightCount", { n: s.lights.length, per: STRIKES.lightPerStrike }))}</span></li></ul>
</section>
<section class="surface sec" data-recovery>
<h2>${t("strikes.recoveryTitle")}</h2>
<p><strong>${esc(tf("strikes.recovery", { n: s.recovery.progress, need: s.recovery.need }))}</strong></p>
<p class="meta">${esc(tf("strikes.recoveryRule", { need: s.recovery.need }))}${s.recovery.erased ? " " + esc(tf("strikes.erased", { n: s.recovery.erased })) : ""}</p>
</section>
<section class="surface sec" data-appeal>
<div class="hrow"><h2 class="grow">${t("strikes.appealTitle")}</h2><span class="sim">${t("sim")}</span></div>
<p class="callout">${t("strikes.appealRule")}</p>
<p class="meta" data-work-during-appeal="${s.workDuringAppeal ? 1 : 0}">${t(s.workDuringAppeal ? "strikes.appealSideYes" : "strikes.appealSideNo")}</p>
</section>
<section class="surface sec" data-reasons>
<h2>${t("strikes.reasonsTitle")}</h2>
${s.reasons.length ? `<ul class="lines">${s.reasons.map((r) => `<li data-reason="${esc(r.id)}"><span><strong>${esc(r.code)} · ${esc(day(r.at))}</strong>
<span class="small d-block">${reasonText(r.reason)}</span>
<span class="small d-block">${r.rebuttal ? esc(tf("strikes.rebuttal", { text: r.rebuttal })) : t("strikes.rebuttalNone")}</span></span>
${r.appeal ? `<span class="ctag brand">${t("strikes.appealOpen")}</span>` : `<button type="button" class="btn quiet sm" data-appeal="${esc(r.id)}">${t("strikes.appealCta")}</button>`}</li>`).join("")}</ul>` : `<p class="meta">${t("strikes.reasonsEmpty")}</p>`}
</section>`;
};
