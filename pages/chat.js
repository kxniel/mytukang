// Chat list. A conversation exists per confirmed booking; the chat thread
// screen comes in a later session. Phone numbers stay hidden until the
// deposit is recorded.
import { byId } from "../data/tukang.js";
import { getBookings } from "../lib/booking.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { esc, formatDay } from "../lib/format.js";
import { t, tr } from "../lib/i18n.js";

export const titleKey = "nav.chat";

export const render = () => {
  const list = getBookings().filter((b) => byId(b.tukangId));
  if (!list.length) return `<h1>${t("chat.title")}</h1>
<section class="card empty">
${icon("message-circle", { size: 32 })}
<h2>${t("chat.emptyTitle")}</h2>
<p class="meta">${t("chat.emptyText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a>
</section>`;
  return `<h1>${t("chat.title")}</h1>
<ul class="card list chats">${list.map((b) => {
    const x = byId(b.tukangId);
    return `<li>
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("skill", b.skill))} · ${esc(formatDay(b.date))}</p>
<p class="meta with-ic">${icon("lock", { size: 16 })}${t("chat.hidden")}</p>
</div>
</li>`;
  }).join("")}</ul>
<p class="note">${t("chat.note")}</p>`;
};
