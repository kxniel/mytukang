// Pesanan: the homeowner's published jobs (with their status) and the bookings.
// Empty: the Halloween stage (all six details) + one action.
// Orders (spec booking-chat) show their escrow state, approvals and the Scope
// of Work (expandable). (Tabs Aktif/Selesai/Dibatalkan come in a later session.)
import { byId } from "../data/tukang.js";
import { jobById } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { getBookings } from "../lib/booking.js";
import { getPosts, postTotal } from "../lib/posting.js";
import { getRole } from "../lib/store.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { stage } from "../components/halloween.js";
import { statusTag } from "./posted.js";
import { workClassLine } from "../components/work-class.js";
import { scopeCard } from "../components/scope-card.js";
import { isOrder } from "../lib/order.js";
import { stateTag } from "./booking.js";
import { retentionLine } from "../components/handover.js";
import { unreadFor } from "../lib/notify.js";
import { tradeIcon, sizeText, whenText } from "./post.js";
import { esc, rupiah, formatDay, formatTime } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.orders";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

const orderItem = (o, x) => {
  const n = [o.approvals.tukang, o.approvals.owner].filter(Boolean).length;
  return `<section class="card order" data-order="${esc(o.id)}">
<a class="phead" href="#/booking/${esc(o.id)}">
${avatar(x.name)}
<span class="body">
<strong class="h3">${esc(x.name)}</strong>
<span class="meta">${esc(tr("skill", o.skill))}</span>
<span class="meta with-ic">${icon("calendar", { size: 16 })}${esc(formatDay(o.date))}, ${esc(formatTime(o.start))}</span>
</span>
${icon("chevron-right", { size: 20 })}
</a>
<p class="tags">${stateTag(o.escrow.state)}</p>
<dl class="rows">
<div><dt>${t("order.approvalsRow")}</dt><dd>${esc(tf("order.approvals", { n }))}</dd></div>
<div><dt>${t("escrow.heldNow")} ${sim()}</dt><dd class="nowrap">${rupiah(o.escrow.held)}</dd></div>
</dl>
${retentionLine(o)}
${["IN_PROGRESS", "SUBMITTED", "DISPUTED"].includes(o.escrow.state) ? `<a class="link" href="#/complete/${esc(o.id)}">${icon("clipboard-list", { size: 16 })}${t("orders.toComplete")}</a>` : ""}
${o.reviews ? `<a class="link" href="#/review/${esc(o.id)}">${icon("star", { size: 16 })}${t(o.reviews.state === "hidden" ? "work.toReview" : "work.toReviews")}</a>` : ""}
${scopeCard(o.scope, { nested: true })}
</section>`;
};

const item = (b) => {
  const x = byId(b.tukangId);
  if (!x) return "";
  if (isOrder(b)) return orderItem(b, x);
  return `<a class="card order" href="#/booking/${esc(b.id)}">
<div class="phead">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("skill", b.skill))}</p>
<p class="meta with-ic">${icon("calendar", { size: 16 })}${esc(formatDay(b.date))}, ${esc(formatTime(b.start))}</p>
</div>
<span class="tag ok">${icon("circle-check", { size: 16 })}${t("status." + b.status)}</span>
</div>
<div class="card-foot"><span class="meta with-ic">${icon("lock", { size: 16 })}${esc(tf("escrow.held", { amount: rupiah(b.escrow.held) }))} ${sim()}</span></div>
</a>`;
};

const postItem = (p) => {
  const job = jobById(p.job);
  return `<a class="card order post-order" href="#/posted/${esc(p.id)}">
<div class="phead">
${tradeIcon(tradeById(p.trade).file, 40)}
<div class="body">
<h3>${esc(t("gp.job." + p.job))}</h3>
<p class="meta">${esc(`${t("gp.pkg." + p.package)} · ${t("trade." + p.trade)} · ${sizeText(job, p.answers.size)}`)}</p>
<p class="meta with-ic">${icon("calendar", { size: 16 })}${esc(whenText(p.answers))}</p>
</div>
</div>
<p class="tags">${statusTag(p)}</p>
${workClassLine(p.workClass)}
<div class="card-foot"><span class="meta">${t("gp.estTotal")} ${sim()}</span><strong class="price nowrap">${rupiah(postTotal(p))}</strong></div>
</a>`;
};

// Unread in-app notifications for the current role (spec completion-review B4).
const notices = (role) => {
  const list = unreadFor(role === "tukang" ? "tukang" : "owner");
  if (!list.length) return "";
  return `<section class="card notices" aria-live="polite"><h2>${icon("bell", { size: 24 })}${esc(tf("nt.title", { n: list.length }))}</h2>
<ul class="checks">${list.slice(0, 5).map((n) => `<li>${icon("info", { size: 20 })}<a href="#/${n.key === "nt.revealed" || n.key === "nt.reviewIn" ? "review" : "complete"}/${esc(n.orderId)}">${esc(t(n.key))}</a></li>`).join("")}</ul>
</section>`;
};

export const render = () => {
  const list = getBookings();
  const posts = getRole() === "homeowner" ? getPosts() : [];
  // Empty state per role: the homeowner finds a tukang; a tukang sees jobs near them (tukang home feed).
  const tk = getRole() === "tukang";
  if (!list.length && !posts.length) return `<h1>${t("orders.title")}</h1>
<section class="card empty stage-card" data-empty="${tk ? "tukang" : "owner"}">
${stage()}
<h2>${t(tk ? "orders.tk.emptyTitle" : "orders.emptyTitle")}</h2>
<p class="meta">${t(tk ? "orders.tk.emptyText" : "orders.emptyText")}</p>
<a class="btn" href="${tk ? "#/home" : "#/search"}">${t(tk ? "orders.tk.cta" : "orders.cta")}</a>
</section>`;
  return `<h1>${t("orders.title")}</h1>
${notices(getRole())}
${posts.length ? `<h2>${t("orders.postsTitle")}</h2>
<p class="meta" role="status">${esc(tf("orders.postsCount", { n: posts.length }))}</p>
${posts.map(postItem).join("")}` : ""}
${list.length ? `<h2>${t("orders.bookingsTitle")}</h2>
<p class="meta" role="status">${esc(tf("orders.count", { n: list.length }))}</p>
${list.map(item).join("")}` : ""}
<p class="note">${t("orders.note")}</p>`;
};
