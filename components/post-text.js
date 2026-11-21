// Short posting texts shared by the posting flow, the worker feed (Beranda),
// Pesanan and the Scope card. Kept apart from pages/post.js so the worker home
// does not load the whole posting wizard.
import { formatDay, formatNumber } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const sizeText = (job, size) => {
  if (!size || size.unknown) return t("gp.size.unknownShort");
  if (job.basis === "points") return tf(`gp.points.${size.points === 1 ? "one" : "other"}`, { n: formatNumber(size.points) });
  return tf("gp.dims", { a: formatNumber(size.length), b: formatNumber(size.width) });
};
export const qtyText = (job, units) => (job.basis === "points"
  ? tf(`gp.points.${units === 1 ? "one" : "other"}`, { n: formatNumber(units) })
  : tf("gp.qty.m2", { n: formatNumber(units) }));
export const daysText = (n) => tf(n === 1 ? "gp.days.one" : "gp.days.other", { n });
export const teamText = (n) => t("gp.team.n" + n);
export const whenText = (d) => {
  const day = d.date === "flex" ? t("gp.date.flex") : d.date ? formatDay(d.date) : "—";
  return d.window ? `${day} · ${t("gp.window." + d.window)}` : day;
};
