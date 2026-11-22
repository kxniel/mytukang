// Partner directory, Tier 3 electricity (Keputusan Final §3.8; owner decision
// of 22 Nov 2026). The Tier 3 card of "Listrik mati" links here. SIMULASI:
// 5 example partners in Kota Bandung, labelled exactly "SIMULASI — contoh
// tampilan, bukan mitra sungguhan" (Indonesian UI string). A region without a
// partner shows "Belum ada mitra di wilayah ini" (Indonesian UI string) and
// its opening date. Undrawn screen (design §10.8): C surfaces, a callout, the
// city chips of the leaderboard, no filled button.
import { DIRECTORY_CITIES, DIRECTORY_OPENS, partnersIn } from "../data/partners.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { esc, formatDate, initials } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "partners.title";

const cityOf = (query = {}) => (DIRECTORY_CITIES.includes(query.city) ? query.city
  : DIRECTORY_CITIES.includes(DEMO_HOMEOWNER.city) ? DEMO_HOMEOWNER.city : DIRECTORY_CITIES[0]);

const partnerRow = (p) => `<li class="stack" data-partner="${esc(p.id)}"><span class="hrow"><span class="face" aria-hidden="true">${esc(initials(t("partner.name." + p.id)))}</span><span class="grow"><strong class="d-block">${esc(t("partner.name." + p.id))}</strong>
<span class="meta d-block">${esc(t("partner.trade." + p.trade))} · ${esc(t("city." + p.city))}</span>
<span class="small d-block">${esc(tf("partners.phone", { phone: p.phone }))}</span></span></span></li>`;

export const render = (route = {}) => {
  const city = cityOf(route.query);
  const list = partnersIn(city);
  const opens = DIRECTORY_OPENS[city];
  return `${backLink("#/power-out")}
<section class="surface sec" data-partners>
<div class="hrow"><span class="ico" aria-hidden="true">${icon("zap", { size: 24 })}</span><h1 class="grow">${t("partners.title")}</h1><span class="sim">${t("sim")}</span></div>
<p class="sec">${t("partners.lead")}</p>
</section>
<p class="callout warn sec" role="note" data-partners-sim><strong>${t("partners.sim")}</strong></p>
<div class="chips-row" role="group" aria-label="${esc(t("lb.city"))}">${DIRECTORY_CITIES.map((c) => `<a class="cchip" href="#/partners?city=${c}"${c === city ? ' aria-current="page"' : ""}>${esc(t("city." + c))}</a>`).join("")}</div>
${list.length ? `<section class="surface sec" data-partners-list="${list.length}">
<h2>${esc(tf("partners.in", { city: t("city." + city) }))}</h2>
<ul class="lines">${list.map(partnerRow).join("")}</ul>
<p class="meta">${t("partners.verified")}</p>
</section>` : `<section class="surface sec" data-partners-empty>
<h2>${t("partners.empty")}</h2>
${opens ? `<p class="meta">${esc(tf("partners.opens", { date: formatDate(opens) }))}</p>` : ""}
</section>`}
<a class="btn quiet block" href="#/home">${t("redirect.home")}</a>`;
};
