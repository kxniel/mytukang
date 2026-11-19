// Booking confirmed (success screen): pumpkin face lights up + small ghost.
import { byId } from "../data/tukang.js";
import { getBooking, startWork, handover } from "../lib/booking.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost } from "../components/halloween.js";
import { esc, rupiah, formatDay, formatTime, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "booked.title";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

export const render = (route = {}) => {
  const b = getBooking(route.id);
  const x = b && byId(b.tukangId);
  if (!b || !x) return `<div class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("booked.missingTitle")}</h2><p class="meta">${t("booked.missingText")}</p>
<a class="btn" href="#/orders">${t("booked.cta")}</a></div>`;
  const when = `${formatDay(b.date)}, ${formatTime(b.start)}`;
  return `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("booked.title")}</h1>
<p class="lead">${esc(tf("booked.text", { name: firstName(x.name), when }))}</p>
</section>

<section class="card">
<div class="phead">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("skill", b.skill))} · ${esc(when)}</p>
</div>
<span class="tag ok">${icon("circle-check", { size: 16 })}${t("status." + b.status)}</span>
</div>
<dl class="rows">
<div><dt>${t("book.total")}</dt><dd><strong class="price nowrap">${rupiah(b.total)}</strong></dd></div>
</dl>
</section>

<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("escrow.held", { amount: rupiah(b.escrow.held) }))}</strong></p>
<p class="meta">${t("booked.next")}</p>
<p class="sim-note">${t("escrow.notReal")}</p>
</section>

<section class="card work-state">
<h2>${t("work.title")} ${sim()}</h2>
<p><strong>${t("work.state." + b.status)}</strong></p>
<p class="meta">${t("work.note")}</p>
${b.status === "active" ? `<button type="button" class="btn tonal block" data-action="start-work">${icon("hammer", { size: 20 })}${t("work.start")}</button>` : ""}
${b.status === "in_progress" ? `<button type="button" class="btn tonal block" data-action="handover">${icon("circle-check", { size: 20 })}${t("work.handover")}</button>` : ""}
</section>

<a class="btn block" href="#/orders">${t("booked.cta")}</a>
<a class="btn block outline" href="#/home">${t("booked.home")}</a>`;
};

export const mount = (root, rerender, route = {}) => {
  root.querySelectorAll("[data-action]").forEach((btn) => btn.addEventListener("click", () => {
    if (btn.dataset.action === "start-work") startWork(route.id);
    if (btn.dataset.action === "handover") handover(route.id);
    rerender();
  }));
};
