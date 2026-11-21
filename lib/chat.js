// Chat BETA storage (spec booking-chat F1, F4, F5). Demo only: localStorage.
// mytukang:chats = { <orderId>: [message] }, one thread per booking.
// message: { id, from: "owner" | "tukang" | "system", kind: "text" | "photo",
//   text?, key? (i18n key for demo and system lines), photo?, at, readAt }
// Filtering and masking are pure (lib/chat/filter.js) and run when a message
// is shown, so a stored number is never lost and never shown before the deposit.
import { get, set } from "./store.js";

const FROM = ["owner", "tukang", "system"];
const isPhoto = (v) => typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(v);
export const MAX_TEXT = 500;

const all = () => {
  const v = get("chats", {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
};

export const getThread = (id) => {
  const list = all()[id];
  return Array.isArray(list) ? list.filter((m) => m && FROM.includes(m.from) && Number.isFinite(m.at)) : [];
};

const put = (id, list) => set("chats", { ...all(), [id]: list });

const push = (id, msg) => {
  const list = getThread(id);
  const m = { id: `m${list.length + 1}`, readAt: null, ...msg };
  put(id, [...list, m]);
  return m;
};

// -> the stored message, or null (empty text and no photo).
export const send = (id, { from = "owner", text = "", photo = null, now = Date.now() } = {}) => {
  const body = String(text ?? "").trim().slice(0, MAX_TEXT);
  if (!id || !FROM.includes(from) || from === "system") return null;
  if (isPhoto(photo)) return push(id, { from, kind: "photo", photo, ...(body ? { text: body } : {}), at: now });
  if (!body) return null;
  return push(id, { from, kind: "text", text: body, at: now });
};

export const addSystem = (id, key, now = Date.now()) => push(id, { from: "system", kind: "text", key, at: now, readAt: now });

// The reader opens the thread: the other party's messages become read.
export const markRead = (id, reader = "owner", now = Date.now()) => {
  const list = getThread(id);
  if (!list.some((m) => m.from !== reader && m.from !== "system" && !m.readAt)) return false;
  put(id, list.map((m) => (m.from !== reader && m.from !== "system" && !m.readAt ? { ...m, readAt: now } : m)));
  return true;
};

// SIMULASI: the tukang reads my messages and answers with a fixed demo line.
// Who a role is in a thread (spec direction-c-implementation R12): the
// homeowner role is "owner", the tukang role is "tukang".
export const readerOf = (role) => (role === "tukang" ? "tukang" : "owner");
export const counterpartOf = (me) => (me === "tukang" ? "owner" : "tukang");

// The simulated reply comes from the OTHER party of `me` (in Worker Mode the
// homeowner answers).
export const simulateReply = (id, now = Date.now(), me = "owner") => {
  const from = counterpartOf(me);
  markRead(id, from, now);
  return push(id, { from, kind: "text", key: from === "owner" ? "chat.demoReplyOwner" : "chat.demoReply", at: now + 1 });
};

// Unread messages from the other party, over every thread (Chat tab badge).
export const unreadCount = (reader = "owner", ids = null) => Object.keys(all())
  .filter((id) => !ids || ids.includes(id))
  .reduce((s, id) => s + getThread(id).filter((m) => m.from !== reader && m.from !== "system" && !m.readAt).length, 0);
