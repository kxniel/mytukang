// Pesanan. Empty: the Halloween stage (all six details) + one action.
// (Tabs Aktif/Selesai/Dibatalkan and order detail come in a later session.)
import { byId } from "../data/tukang.js";
import { getBookings } from "../lib/booking.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { stage } from "../components/halloween.js";
import { esc, rupiah, formatDay, formatTime } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.orders";

const item = (b) => {
  const x = byId(b.tukangId);
  if (!x) return "";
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
<div class="card-foot"><span class="meta with-ic">${icon("lock", { size: 16 })}${esc(tf("escrow.held", { amount: rupiah(b.escrow.held) }))} <span class="tag sim">${t("sim")}</span></span></div>
</a>`;
};

export const render = () => {
  const list = getBookings();
  if (!list.length) return `<h1>${t("orders.title")}</h1>
<section class="card empty stage-card">
${stage()}
<h2>${t("orders.emptyTitle")}</h2>
<p class="meta">${t("orders.emptyText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a>
</section>`;
  return `<h1>${t("orders.title")}</h1>
<p class="meta" role="status">${esc(tf("orders.count", { n: list.length }))}</p>
${list.map(item).join("")}
<p class="note">${t("orders.note")}</p>`;
};
