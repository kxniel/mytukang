// Pesanan (mockup c-full orders.html), both roles. A tab root: h1, the filter
// Berjalan / Selesai / Batal (#/orders?f=active|done|cancelled), the unread
// notification as one row (lib/notify.js), then one card per job: the mini
// house, the job, who and when, the state in words and the one next step.
// The homeowner's published jobs are cards here too (Berjalan). Empty: one
// surface with one action (no resident: the house is not drawn here).
import { byId } from "../data/tukang.js";
import { jobById } from "../data/catalog.js";
import { getBookings } from "../lib/booking.js";
import { getPosts, postTotal } from "../lib/posting.js";
import { getRole } from "../lib/store.js";
import { initials } from "../lib/format.js";
import { icon } from "../components/icons.js";
import { emptyHouse } from "../components/house.js";
import { miniHouse } from "../components/mini-house.js";
import { workClassLine } from "../components/work-class.js";
import { line, shortTask } from "../components/scope-card.js";
import { isOrder } from "../lib/order.js";
import { stateTag, houseOf, whenOf, DONE, ENDED } from "./booking.js";
import { retentionLine } from "../components/handover.js";
import { unreadFor } from "../lib/notify.js";
import { sizeText, whenText } from "../components/post-text.js";
import { esc, rupiah, formatDay, formatTime, firstName, clockOf } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.orders";

const sim = () => `<span class="sim">${t("sim")}</span>`;
const tk = () => getRole() === "tukang";

// Which filter a booking or post belongs to.
const FILTERS = ["active", "done", "cancelled"];
const filterOf = (b) => (!isOrder(b) ? "active" : DONE.includes(b.escrow.state) ? "done" : ENDED.includes(b.escrow.state) ? "cancelled" : "active");

// The one next step of an order, in words (owner or tukang side).
const nextKey = (o) => {
  const s = o.escrow.state;
  const mine = tk() ? "tukang" : "owner";
  if (s === "DRAFT") {
    const turn = o.approvals.owner ? "tukang" : "owner";
    return turn === mine ? "approve" : "approveOther";
  }
  if (s === "MENUNGGU_DEPOSIT") return "deposit";
  if (s === "HELD") return "start";
  if (s === "IN_PROGRESS") return "submit";
  if (s === "SUBMITTED" || s === "NEGOSIASI") return "check";
  if (s === "DISPUTED") return "dispute";
  if (DONE.includes(s) && o.reviews?.state === "hidden") return "review";
  return "";
};
const nextLine = (o, x) => {
  const k = nextKey(o);
  if (!k) return "";
  const other = tk() ? o.scope?.header?.owner || "" : x.name;
  return `<p class="meta" data-next="${k}">${esc(tf("orders.next", { step: tf(`orders.${tk() ? "tk." : ""}next.${k}`, { name: firstName(other) }) }))}</p>`;
};

const orderItem = (o, x) => {
  const n = [o.approvals.tukang, o.approvals.owner].filter(Boolean).length;
  const s = o.escrow.state;
  return `<section class="surface" data-order="${esc(o.id)}">
<a class="hrow" href="#/booking/${esc(o.id)}">${houseOf(o, x, false)}<span class="grow"><strong class="d-block">${esc(shortTask(o.scope.tasks[0]))}</strong><span class="meta">${esc(`${x.name} · ${whenOf(o)}`)}</span></span>${icon("chevron-right", { size: 20 })}</a>
<p class="chips-row">${stateTag(s)}</p>
<ul class="lines">
${s === "DRAFT" ? line(t("order.approvalsRow"), esc(tf("order.approvals", { n }))) : ""}
${line(`<span class="meta">${t("escrow.heldNow")}</span> ${sim()}`, `<span class="price">${rupiah(o.escrow.held)}</span>`)}
</ul>
${retentionLine(o)}
${nextLine(o, x)}
${["IN_PROGRESS", "SUBMITTED", "NEGOSIASI", "DISPUTED"].includes(s) ? `<a class="link" href="#/complete/${esc(o.id)}">${icon("clipboard-list", { size: 20 })}${t("orders.toComplete")}</a>` : ""}
${o.reviews ? `<a class="link" href="#/review/${esc(o.id)}">${icon("star", { size: 20 })}${t(o.reviews.state === "hidden" ? "work.toReview" : "work.toReviews")}</a>` : ""}
</section>`;
};

// A booking stored by an older build: read-only.
const legacyItem = (b, x) => `<a class="surface" href="#/booking/${esc(b.id)}">
<span class="hrow"><span class="face" aria-hidden="true">${esc(initials(x.name))}</span><span class="grow"><strong class="d-block">${esc(x.name)}</strong><span class="meta">${esc(`${tr("skill", b.skill)} · ${formatDay(b.date)}, ${formatTime(b.start)}`)}</span></span></span>
<span class="meta d-block">${t("booked.legacyShort")}</span>
</a>`;

const item = (b) => {
  const x = byId(b.tukangId);
  if (!x) return "";
  return isOrder(b) ? orderItem(b, x) : legacyItem(b, x);
};

// A published job (pages/posted.js) waiting for "Saya bisa" answers.
const postItem = (p) => {
  const job = jobById(p.job);
  const total = postTotal(p);
  return `<a class="surface" href="#/posted/${esc(p.id)}" data-post-order="${esc(p.id)}">
<span class="hrow">${miniHouse(p.trade)}<span class="grow"><strong class="d-block">${esc(t("gp.job." + p.job))}</strong><span class="meta">${esc(`${t("gp.pkg." + p.package)} · ${t("trade." + p.trade)} · ${sizeText(job, p.answers.size)} · ${whenText(p.answers)}`)}</span></span></span>
<span class="chips-row"><span class="ctag${p.status === "open" ? " ok" : ""}">${t("jobStatus." + p.status)}</span></span>
${workClassLine(p.workClass)}
<ul class="lines">${line(`<span class="meta">${t("gp.estTotal")}</span>`, total == null ? t("money.unverified") : `<span class="price">${rupiah(total)}</span>`)}</ul>
${p.status === "open" ? `<span class="meta d-block">${esc(tf("orders.next", { step: t("orders.next.pick") }))}</span>` : ""}
</a>`;
};

// The unread notifications of this role (spec completion-review B4) as one row:
// the latest one (and how many), opening its order.
const notices = () => {
  const list = unreadFor(tk() ? "tukang" : "owner");
  if (!list.length) return "";
  const n = list[0];
  const href = `#/${n.key === "nt.revealed" || n.key === "nt.reviewIn" ? "review" : "complete"}/${esc(n.orderId)}`;
  return `<a class="hrow sec nrow" href="${href}" data-notices="${list.length}" aria-live="polite">${icon("bell", { size: 24 })}<span class="grow">${esc(t(n.key))}${list.length > 1 ? `<span class="small d-block">${esc(tf("nt.title", { n: list.length }))}</span>` : ""}</span><span class="small">${esc(clockOf(n.at))}</span></a>`;
};

const seg = (f, counts) => `<nav class="seg sec" aria-label="${t("orders.filter")}">${FILTERS.map((k) => `<a href="#/orders?f=${k}"${k === f ? ' aria-current="true"' : ""}>${t("orders.f." + k)}${counts[k] ? ` · ${counts[k]}` : ""}</a>`).join("")}</nav>`;

export const render = (route = {}) => {
  const list = getBookings().filter((b) => byId(b.tukangId));
  const posts = tk() ? [] : getPosts();
  // Empty state per role: the homeowner finds a tukang; a tukang sees jobs near them (tukang home feed).
  if (!list.length && !posts.length) return `<h1>${t("orders.title")}</h1>
${tk() ? "" : emptyHouse()}
<section class="surface sec" data-empty="${tk() ? "tukang" : "owner"}">
<h2>${t(tk() ? "orders.tk.emptyTitle" : "orders.emptyTitle")}</h2>
<p class="meta">${t(tk() ? "orders.tk.emptyText" : "orders.emptyText")}</p>
<a class="btn" href="${tk() ? "#/home" : "#/search"}">${t(tk() ? "orders.tk.cta" : "orders.cta")}</a>
</section>`;
  const f = FILTERS.includes(route.query?.f) ? route.query.f : "active";
  const counts = { active: posts.length, done: 0, cancelled: 0 };
  for (const b of list) counts[filterOf(b)] += 1;
  const shown = list.filter((b) => filterOf(b) === f);
  const cards = [...(f === "active" ? posts.map(postItem) : []), ...shown.map(item)].join("\n");
  return `<h1>${t("orders.title")} ${sim()}</h1>
${seg(f, counts)}
${notices()}
${cards ? `<div class="stack-12 sec">${cards}</div>` : `<p class="meta sec" role="status" data-filter-empty>${t("orders.filterEmpty")}</p>`}
<p class="foot">${t("orders.foot")} ${t("orders.note")}</p>`;
};
