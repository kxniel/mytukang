// In-app notifications (structure.md Notification; spec completion-review B4).
// Demo only: a local list, no push service. One list for both parties of the
// demo phone; `to` says who it is for.
// mytukang:notifications = [{ id, to: "owner" | "tukang", key, orderId, at, read }]
import { get, set } from "./store.js";

const TO = ["owner", "tukang"];
const MAX = 50;

export const getNotifications = (to) => {
  const v = get("notifications", []);
  const list = Array.isArray(v) ? v.filter((n) => n && TO.includes(n.to) && typeof n.key === "string" && Number.isFinite(n.at)) : [];
  return to ? list.filter((n) => n.to === to) : list;
};

export const notify = (to, key, orderId, now = Date.now()) => {
  if (!TO.includes(to) || !key) return null;
  const all = getNotifications();
  const n = { id: `n${now.toString(36)}${all.length}`, to, key, orderId, at: now, read: false };
  set("notifications", [n, ...all].slice(0, MAX));
  return n;
};

export const unreadFor = (to) => getNotifications(to).filter((n) => !n.read);

// Opening the order's completion or review screen reads its notifications
// (only those older than `before`: a line created by the action just taken on
// this demo phone for the other party stays unread).
export const markReadFor = (orderId, to, before = Infinity) => {
  const all = getNotifications();
  const hit = (n) => n.orderId === orderId && n.to === to && !n.read && n.at < before;
  if (!all.some(hit)) return false;
  set("notifications", all.map((n) => (hit(n) ? { ...n, read: true } : n)));
  return true;
};

// For the screens: the time of the last action, if it was just now.
export const sinceAction = (actedAt, now = Date.now()) => (actedAt && now - actedAt < 5000 ? actedAt : Infinity);
