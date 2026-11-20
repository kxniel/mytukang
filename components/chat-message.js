// One chat line (spec booking-chat F1-F3). Phone numbers are masked until the
// deposit is recorded (revealed = false); every text is escaped. A flagged
// message carries the off-app warning (filter shown as SIMULASI).
import { scan, maskPhones } from "../lib/chat/filter.js";
import { icon } from "./icons.js";
import { esc, rupiah, clockOf } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

// Text of a message as it may be shown: demo/system lines are translated keys.
export const visibleText = (m, revealed) => {
  const raw = m.key ? t(m.key) : String(m.text ?? "");
  return revealed || m.key ? raw : maskPhones(raw, t("chat.masked"));
};

// Flags of a user message: phones count only before the deposit.
export const flagsOf = (m, revealed) => {
  if (m.key || m.from === "system") return { phone: false, keywords: [] };
  const s = scan(m.text);
  return { phone: !revealed && s.phones.length > 0, keywords: s.keywords };
};

export const warning = (f) => (f.phone || f.keywords.length
  ? `<p class="chat-warn" role="note">${icon("info", { size: 16 })}<span>${t(f.phone ? "chat.flag.phone" : "chat.flag.keyword")} ${t("chat.flag.warn")} ${sim()}</span></p>`
  : "");

export const messageItem = (m, { revealed = false, me = "owner" } = {}) => {
  if (m.from === "system") return `<li class="chat-sys" data-msg="${esc(m.id)}"><span class="meta">${esc(visibleText(m, revealed))}</span></li>`;
  const mine = m.from === me;
  const text = visibleText(m, revealed);
  const status = mine ? `<span class="meta">${t(m.readAt ? "chat.read" : "chat.sent")}</span>` : "";
  return `<li class="bubble${mine ? " mine" : ""}" data-msg="${esc(m.id)}">
${m.kind === "photo" ? `<img class="photo-preview" src="${esc(m.photo)}" alt="${t("chat.photoAlt")}" width="320" height="240">` : ""}
${text ? `<p>${esc(text)}</p>` : ""}
${warning(flagsOf(m, revealed))}
<p class="chat-meta"><span class="meta">${esc(clockOf(m.at))}</span>${status}</p>
</li>`;
};

// A "Tawar harga" offer in the thread. actions: SIMULASI tukang answer buttons.
export const offerItem = (o, { actions = false } = {}) => `<li class="bubble offer${o.by === "owner" ? " mine" : ""}" data-offer="${esc(o.id)}">
<p><strong>${esc(tf("offer.line", { who: t("offer.by." + o.by), amount: rupiah(o.amount) }))}</strong></p>
<p><span class="tag">${t("offer.status." + o.status)}</span></p>
${actions ? `<div class="actions"><button type="button" class="btn tonal" data-offer-answer="accept" data-id="${esc(o.id)}">${t("offer.simAccept")}</button>
<button type="button" class="btn outline" data-offer-answer="decline" data-id="${esc(o.id)}">${t("offer.simDecline")}</button> ${sim()}</div>` : ""}
<p class="chat-meta"><span class="meta">${esc(clockOf(o.at))}</span></p>
</li>`;
