// Chat (spec booking-chat F1-F5; no BETA tag since direction-c-implementation R17.4). List: one conversation per booking.
// Thread (#/chat/<order>, mockup c-full chat.html): one decision, the message
// (spec flow-simplification R1.6); the job strip on top with the Scope one tap
// deeper, text + photo messages with read status, the anti-bypass warning
// (Keputusan Final §3.7, fixed text), the chat filter (SIMULASI); the
// SIMULASI reply of the other party is in the demo panel. Phone numbers stay hidden
// (and masked inside messages) until the deposit is recorded. Chat never
// changes the price: "Tawar harga" happens before booking (pages/book.js).
import { byId } from "../data/tukang.js";
import { getBookings, isoDay } from "../lib/booking.js";
import { getOrder, isOrder, depositPaid, bookOrder } from "../lib/order.js";
import { getProfileTukang } from "../lib/profile.js";
import { getThread, send, markRead, simulateReply, unreadCount, MAX_TEXT, readerOf } from "../lib/chat.js";
import { scan } from "../lib/chat/filter.js";
import { readPhoto } from "../lib/photo.js";
import { scopeLayer, shortTask } from "../components/scope-card.js";
import { waitingLines } from "../components/materials.js";
import { messageItem, visibleText, warning, bypassWarning } from "../components/chat-message.js";
import { stateTag, houseOf, whenOf } from "./booking.js";
import { backLink } from "./worker.js";
import { icon } from "../components/icons.js";
import { emptyHouse } from "../components/house.js";
import { esc, rupiah, formatDay, clockOf, initials } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { getRole, get, set } from "../lib/store.js";

export const titleKey = "nav.chat";
const threadOf = (route = {}) => {
  const o = route.id ? getOrder(route.id) : null;
  return o && byId(o.tukangId) ? o : null;
};
// The thread ends with the composer as the sticky .bar (design §10.1).
export const hasBar = (route = {}) => Boolean(threadOf(route));
// Header title of the thread: the other party (mockup chat.html).
export const title = (route = {}) => {
  const o = threadOf(route);
  if (!o) return t(titleKey);
  return getRole() === "tukang" ? o.scope?.header?.owner || t(titleKey) : byId(o.tukangId).name;
};

// Demo contact number of a seed tukang (fake, 0812-0000-xxxx like the seed references).
export const demoPhone = (tukangId) => `0812-0000-${String(tukangId).replace(/\D/g, "").padStart(4, "0").slice(-4)}`;

let draftError = { id: null, key: "" };

// The active role's side of a thread (spec role-clarity A3).
const reader = () => readerOf(getRole());
// Every message the user writes is sent as the CURRENT side (R12.1).
export const sendMessage = (id, { text = "", photo = null, now = Date.now() } = {}) => send(id, { from: reader(), text, photo, now });

const lastLine = (o) => {
  const list = getThread(o.id);
  const m = list[list.length - 1];
  return m ? visibleText(m, depositPaid(o.escrow)) : t("chat.noMessages");
};

// One worker-side thread in the demo, so Worker Mode chat is visible (spec
// direction-c-implementation R12.3): created once, from the tukang's own
// profile, by the demo panel action (never as a side effect of a screen).
export const seedWorkerThread = (now = Date.now()) => {
  if (getRole() !== "tukang" || get("demoWorkerThread") || getBookings().length) return null;
  const me = getProfileTukang();
  if (!me) return null;
  set("demoWorkerThread", true);
  return bookOrder({ tukang: me, days: 2, skill: me.skills[0], now });
};

// Time of the last message: the clock today, else the day.
const lastAt = (o) => getThread(o.id).reduce((a, m) => Math.max(a, m.at || 0), 0);
const timeOf = (ms) => (isoDay(ms) === isoDay(Date.now()) ? clockOf(ms) : formatDay(isoDay(ms)));

const listView = () => {
  const list = getBookings().filter((b) => byId(b.tukangId));
  // Empty state per role, the C pattern of Pesanan (mockup empty.html): one surface, text, one button.
  const tk = () => getRole() === "tukang";
  if (!list.length) return `<h1>${t("chat.title")}</h1>
${tk() ? "" : emptyHouse()}
<section class="surface sec" data-empty="${tk() ? "tukang" : "owner"}">
<h2>${t("chat.emptyTitle")}</h2>
<p class="meta">${t(tk() ? "chat.tk.emptyText" : "chat.emptyText")}</p>
<a class="btn" href="${tk() ? "#/home" : "#/search"}">${t(tk() ? "orders.tk.cta" : "orders.cta")}</a>
</section>`;
  // Undrawn (design §10.8): the Akun index rows (.idx / .rowlink) with the
  // counterpart's .face, the job, the last message, its time and the unread tag.
  return `<h1>${t("chat.title")}</h1>
<ul class="surface idx sec" data-chats>${list.map((b) => {
    const x = byId(b.tukangId);
    const order = isOrder(b);
    const n = order ? unreadCount(reader(), [b.id]) : 0;
    const who = tk() && order ? b.scope?.header?.owner || x.name : x.name;
    const job = order ? shortTask(b.scope.tasks[0]) : `${tr("skill", b.skill)} · ${formatDay(b.date)}`;
    const at = order ? lastAt(b) : 0;
    const body = `<span class="face" aria-hidden="true">${esc(initials(who))}</span>
<span class="grow"><strong>${esc(who)}</strong><span class="meta">${esc(job)}</span>
${order ? `<span class="meta ell">${esc(lastLine(b))}</span>` : `<span class="meta">${icon("lock", { size: 16 })} ${t("chat.hidden")}</span>`}</span>
${at ? `<span class="small">${esc(timeOf(at))}</span>` : ""}${n ? `<span class="ctag brand">${esc(tf("chat.unread", { n }))}</span>` : ""}`;
    return order ? `<li><a class="rowlink" href="#/chat/${esc(b.id)}" data-chat="${esc(b.id)}">${body}</a></li>` : `<li><div class="rowlink">${body}</div></li>`;
  }).join("")}</ul>`;
};

// The thread (mockup c-full chat.html): the head strip (mini house, the job,
// when, the held money, the state; the Scope one tap deeper), the contact line,
// the §3.7 warning, the messages, the filter note (SIMULASI) and the composer
// as the sticky bottom bar (the last element of the page).
const threadView = (o) => {
  const x = byId(o.tukangId);
  const revealed = depositPaid(o.escrow);
  const items = getThread(o.id).map((m) => ({ at: m.at, html: messageItem(m, { revealed, me: reader() }) })).sort((a, b) => a.at - b.at);
  const held = o.escrow.held > 0 ? ` · ${tf("chat.headHeld", { amount: rupiah(o.escrow.held) })}` : "";
  return `${backLink("#/chat", "chat.back")}
<section class="surface" data-scope="${esc(o.scope.header.orderId)}" data-chat-head>
<a class="hrow" href="#/booking/${esc(o.id)}">${houseOf(o, x, false)}<span class="grow"><strong class="d-block">${esc(tf("chat.head", { task: shortTask(o.scope.tasks[0]) }))}</strong><span class="small">${esc(whenOf(o) + held)}</span></span>${stateTag(o.escrow.state)}</a>
<p class="small">${revealed ? esc(tf("chat.phone", { phone: demoPhone(x.id) })) : t("chat.hidden")}</p>
${scopeLayer(o.scope)}
</section>
${waitingLines(o, getRole() === "tukang" ? "tukang" : "owner")}
<div class="callout warn sec">${bypassWarning({ plain: true })}</div>
${draftError.id === o.id && draftError.key ? `<p class="error" role="alert">${t(draftError.key)}</p>` : ""}
<ol class="thread" aria-label="${t("chat.title")}">${items.map((i) => i.html).join("")}</ol>
<p class="small" data-filter-note><span class="sim">${t("sim")}</span> ${t("chat.filterNote")}</p>
<form class="bar composer" data-composer novalidate>
<label class="icon-btn photo-pick" aria-label="${t("chat.addPhoto")}">${icon("camera", { size: 24 })}<input class="photo-input" type="file" accept="image/*" data-chat-photo></label>
<label class="sr-only" for="chat-text">${t("chat.placeholder")}</label>
<input class="input" id="chat-text" name="text" type="text" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="${t("chat.placeholder")}">
<button type="submit" class="btn" aria-label="${t("chat.send")}">${icon("send", { size: 20 })}</button>
<div class="composer-warn" data-live-warn aria-live="polite"></div>
</form>`;
};

export const render = (route = {}) => {
  const o = threadOf(route);
  return o ? threadView(o) : listView();
};

export const mount = (root, rerender, route = {}) => {
  const id = route.id;
  if (!id || !getOrder(id)) return;
  // Opening the thread reads the tukang's messages (badge count goes down).
  if (markRead(id, reader())) {
    rerender();
    return;
  }
  const form = root.querySelector("[data-composer]");
  if (!form) return;
  const input = form.querySelector("#chat-text");
  const live = form.querySelector("[data-live-warn]");
  input.addEventListener("input", () => {
    const s = scan(input.value);
    const revealed = depositPaid(getOrder(id).escrow);
    live.innerHTML = warning({ phone: !revealed && s.phones.length > 0, keywords: s.keywords });
  });
  form.querySelector("[data-chat-photo]").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    readPhoto(file).then((photo) => {
      sendMessage(id, { photo, text: input.value });
      rerender(true);
    }).catch(() => {
      draftError = { id, key: "gp.photo.error" };
      rerender(true);
    });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (sendMessage(id, { text: input.value })) {
      draftError = { id: null, key: "" };
      rerender(true);
      const next = document.getElementById("chat-text");
      if (next) next.focus();
    }
  });
};

// Demo panel (R18): the simulated reply of the other party in this thread, and
// one worker-side thread for the demo (R12.3).
export const demo = (route) => {
  const id = route.id && getOrder(route.id) ? route.id : null;
  const worker = getRole() === "tukang" && !get("demoWorkerThread");
  if (!id && !worker) return null;
  return {
    html: `<section class="demo-sec"><h3>${t("demo.chatTitle")}</h3>
${id ? `<button type="button" class="btn tonal block" data-action="sim-reply">${t("chat.simReply")}</button>` : ""}
${worker ? `<button type="button" class="btn tonal block" data-demo="worker-thread">${t("demo.workerThread")}</button>` : ""}</section>`,
    mount: (root, done) => {
      const reply = root.querySelector('[data-action="sim-reply"]');
      if (reply) reply.addEventListener("click", () => { simulateReply(id, Date.now(), reader()); done(); });
      const w = root.querySelector('[data-demo="worker-thread"]');
      if (w) w.addEventListener("click", () => { seedWorkerThread(); done(); });
    },
  };
};
