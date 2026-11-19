// Pesanan: the homeowner's published jobs (with their status) and the bookings.
// Empty: the Halloween stage (all six details) + one action.
// (Tabs Aktif/Selesai/Dibatalkan and order detail come in a later session.)
import { byId } from "../data/tukang.js";
import { jobById } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { getBookings } from "../lib/booking.js";
import { getPosts, postTotal } from "../lib/posting.js";
import { ahspCodes } from "../components/ahsp-card.js";
import { getRole } from "../lib/store.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { stage } from "../components/halloween.js";
import { statusTag } from "./posted.js";
import { workClassLine } from "../components/work-class.js";
import { tradeIcon, sizeText, whenText } from "./post.js";
import { esc, rupiah, formatDay, formatTime } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.orders";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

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
${p.ahsp ? `<p class="meta">${t("ahsp.title")} · ${ahspCodes(p.ahsp.result)}</p>` : ""}
<div class="card-foot"><span class="meta">${t("gp.estTotal")} ${sim()}</span><strong class="price nowrap">${rupiah(postTotal(p))}</strong></div>
</a>`;
};

export const render = () => {
  const list = getBookings();
  const posts = getRole() === "homeowner" ? getPosts() : [];
  if (!list.length && !posts.length) return `<h1>${t("orders.title")}</h1>
<section class="card empty stage-card">
${stage()}
<h2>${t("orders.emptyTitle")}</h2>
<p class="meta">${t("orders.emptyText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a>
</section>`;
  return `<h1>${t("orders.title")}</h1>
${posts.length ? `<h2>${t("orders.postsTitle")}</h2>
<p class="meta" role="status">${esc(tf("orders.postsCount", { n: posts.length }))}</p>
${posts.map(postItem).join("")}` : ""}
${list.length ? `<h2>${t("orders.bookingsTitle")}</h2>
<p class="meta" role="status">${esc(tf("orders.count", { n: list.length }))}</p>
${list.map(item).join("")}` : ""}
<p class="note">${t("orders.note")}</p>`;
};
