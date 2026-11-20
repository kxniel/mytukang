// Chat BETA (spec booking-chat F1-F5). List: one conversation per booking.
// Thread (#/chat/<order>): the Scope pinned on top, text + photo messages with
// read status, "Tawar harga" (formal offer, before both approvals), the chat
// filter (SIMULASI) and a SIMULASI tukang reply. Phone numbers stay hidden
// (and masked inside messages) until the deposit is recorded.
import { byId } from "../data/tukang.js";
import { getBookings } from "../lib/booking.js";
import { getOrder, isOrder, depositPaid, offerBounds, makeOfferNow, answerOfferNow } from "../lib/order.js";
import { getThread, send, markRead, simulateReply, unreadCount, MAX_TEXT } from "../lib/chat.js";
import { scan } from "../lib/chat/filter.js";
import { readPhoto } from "../lib/photo.js";
import { avatar } from "../components/tukang-card.js";
import { scopeCard } from "../components/scope-card.js";
import { messageItem, offerItem, visibleText, warning } from "../components/chat-message.js";
import { stateTag } from "./booking.js";
import { backLink } from "./worker.js";
import { icon } from "../components/icons.js";
import { peekGhost } from "../components/halloween.js";
import { esc, rupiah, formatDay } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { getRole } from "../lib/store.js";

export const titleKey = "nav.chat";
export const hasCta = (route = {}) => Boolean(route.id && getOrder(route.id));

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const beta = () => `<span class="tag beta">${t("chat.beta")}</span>`;

// Demo contact number of a seed tukang (fake, 0812-0000-xxxx like the seed references).
export const demoPhone = (tukangId) => `0812-0000-${String(tukangId).replace(/\D/g, "").padStart(4, "0").slice(-4)}`;

let draftError = { id: null, key: "" };

// The active role's side of a thread (spec role-clarity A3).
const reader = () => (getRole() === "tukang" ? "tukang" : "owner");

const lastLine = (o) => {
  const list = getThread(o.id);
  const m = list[list.length - 1];
  return m ? visibleText(m, depositPaid(o.escrow)) : t("chat.noMessages");
};

const listView = () => {
  const list = getBookings().filter((b) => byId(b.tukangId));
  if (!list.length) return `<h1>${t("chat.title")} ${beta()}</h1>
<section class="card empty">
${icon("message-circle", { size: 32 })}
<h2>${t("chat.emptyTitle")}</h2>
<p class="meta">${t("chat.emptyText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a>
</section>`;
  return `<h1>${t("chat.title")} ${beta()}</h1>
<ul class="card list chats">${list.map((b) => {
    const x = byId(b.tukangId);
    const order = isOrder(b);
    const n = order ? unreadCount(reader(), [b.id]) : 0;
    const body = `${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("skill", b.skill))} · ${esc(formatDay(b.date))}</p>
${order ? `<p class="meta ell">${esc(lastLine(b))}</p>` : `<p class="meta with-ic">${icon("lock", { size: 16 })}${t("chat.hidden")}</p>`}
</div>
${n ? `<span class="tag unread">${esc(tf("chat.unread", { n }))}</span>` : ""}`;
    return order ? `<li><a class="chat-row" href="#/chat/${esc(b.id)}">${body}</a></li>` : `<li>${body}</li>`;
  }).join("")}</ul>
<p class="note">${t("chat.note")}</p>`;
};

const offerForm = (o) => {
  if (o.escrow.state !== "DRAFT" || o.offers.some((x) => x.status === "open")) return "";
  const b = offerBounds(o);
  return `<details class="card offer-new">
<summary><strong>${icon("wallet", { size: 20 })}${t("offer.title")}</strong></summary>
<form data-offer-form novalidate>
<p class="meta">${esc(tf("offer.lead", { min: rupiah(b.min), max: rupiah(b.max) }))}</p>
<label class="label" for="offer-amount">${t("offer.amount")}</label>
<input class="input" id="offer-amount" name="amount" type="number" inputmode="numeric" min="${b.min}" max="${b.max}" step="1000" value="${o.deal.price}" required>
<button type="submit" class="btn tonal block">${t("offer.send")}</button>
</form>
</details>`;
};

const threadView = (o) => {
  const x = byId(o.tukangId);
  const revealed = depositPaid(o.escrow);
  const items = [
    ...getThread(o.id).map((m) => ({ at: m.at, html: messageItem(m, { revealed }) })),
    ...o.offers.map((f) => ({ at: f.at, html: offerItem(f, { actions: f.status === "open" && f.by === "owner" && o.escrow.state === "DRAFT" }) })),
  ].sort((a, b) => a.at - b.at);
  return `${backLink("#/chat", "chat.back")}
<section class="card chat-head">
<div class="phead">${avatar(x.name)}<div class="body"><h3>${esc(x.name)} ${beta()}</h3>
<p class="meta">${esc(tr("skill", o.skill))} · ${esc(formatDay(o.date))}</p>
<p class="meta with-ic">${icon(revealed ? "user" : "lock", { size: 16 })}${revealed ? esc(tf("chat.phone", { phone: demoPhone(x.id) })) : t("chat.hidden")}</p>
</div></div>
<p class="tags">${stateTag(o.escrow.state)}</p>
</section>
${scopeCard(o.scope, { pinned: true })}
<p class="sim-note">${t("chat.filterNote")}</p>
${offerForm(o)}
${draftError.id === o.id && draftError.key ? `<p class="error" role="alert">${t(draftError.key)}</p>` : ""}
<ol class="thread" aria-label="${t("chat.title")}">${items.map((i) => i.html).join("")}</ol>
<button type="button" class="btn tonal block" data-action="sim-reply">${icon("message-circle", { size: 20 })}${t("chat.simReply")} ${sim()}</button>
<form class="sticky-cta composer" data-composer novalidate>
${peekGhost(32)}
<label class="icon-btn photo-pick" aria-label="${t("chat.addPhoto")}">${icon("camera", { size: 24 })}<input class="photo-input" type="file" accept="image/*" data-chat-photo></label>
<label class="sr-only" for="chat-text">${t("chat.placeholder")}</label>
<input class="input" id="chat-text" name="text" type="text" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="${t("chat.placeholder")}">
<button type="submit" class="btn" aria-label="${t("chat.send")}">${icon("send", { size: 20 })}</button>
<div class="composer-warn" data-live-warn aria-live="polite"></div>
</form>`;
};

export const render = (route = {}) => {
  if (!route.id) return listView();
  const o = getOrder(route.id);
  if (!o || !byId(o.tukangId)) return listView();
  return threadView(o);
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
      send(id, { from: "owner", photo, text: input.value });
      rerender(true);
    }).catch(() => {
      draftError = { id, key: "gp.photo.error" };
      rerender(true);
    });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (send(id, { from: "owner", text: input.value })) {
      draftError = { id: null, key: "" };
      rerender(true);
      const next = document.getElementById("chat-text");
      if (next) next.focus();
    }
  });
  const reply = root.querySelector('[data-action="sim-reply"]');
  if (reply) reply.addEventListener("click", () => {
    simulateReply(id);
    rerender(true);
  });
  const offer = root.querySelector("[data-offer-form]");
  if (offer) offer.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = makeOfferNow(id, "owner", Math.round(Number(offer.querySelector("#offer-amount").value)));
    draftError = r.ok ? { id: null, key: "" } : { id, key: "offer.err." + r.error };
    rerender(true);
  });
  root.querySelectorAll("[data-offer-answer]").forEach((b) => b.addEventListener("click", () => {
    answerOfferNow(id, b.dataset.id, "tukang", b.dataset.offerAnswer === "accept");
    rerender(true);
  }));
};
