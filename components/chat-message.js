// One chat line (spec booking-chat F1-F3). Phone numbers are masked until the
// deposit is recorded (revealed = false); every text is escaped. A flagged
// message carries the off-app warning (filter shown as SIMULASI).
import { scan, maskPhones } from "../lib/chat/filter.js";
import { icon } from "./icons.js";
import { plainLine } from "./summary-card.js";
import { esc, clockOf } from "../lib/format.js";
import { t } from "../lib/i18n.js";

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
  ? `<p class="chat-warn" role="note">${icon("info", { size: 16 })}<span>${t(f.phone ? "chat.flag.phone" : "chat.flag.keyword")} ${t("bypass.warning")} ${sim()}</span></p>`
  : "");

// The fixed anti-bypass warning of the booking and chat screens (Keputusan
// Final v1.1 §3.7; the Indonesian sentence is the Final's own UI string). The
// Final fixes the wording, so the term "escrow" stays in the default view and
// is explained right under it in plain words (data-fixed marks fixed text).
// plain: the text only, for a C .callout that already carries the warning colour.
export const bypassWarning = ({ plain = false } = {}) => `<div class="bypass" data-fixed="final-3.7"><p${plain ? "" : ' class="warn-line"'} role="note" data-bypass>${plain ? "" : icon("triangle-alert", { size: 20 })}<strong>${t("bypass.warning")}</strong></p>${plainLine("escrow")}</div>`;

// `me` is the reader's side in the thread ("owner" | "tukang"); every caller
// passes it (spec direction-c-implementation R12.1).
export const messageItem = (m, { revealed = false, me } = {}) => {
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
