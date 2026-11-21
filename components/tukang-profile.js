// Tukang role profile. Returns HTML strings; all text through t()/tf()/tr().
import { TUKANG, ROLE_LADDER, byId } from "../data/tukang.js";
import { esc, rupiah, formatDate, formatTime, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import {
  getProfileTukang, setProfileTukangId, statsFor, isVerified, teamOf, maskPhone,
} from "../lib/profile.js";
import { initials } from "../lib/format.js";
import { icon } from "./icons.js";
import { domicileRank } from "../lib/standing.js";
import { rankTag } from "./rank.js";
import { mainTrade } from "../lib/search.js";
import { stateOf } from "../lib/availability.js";
import { matchCtx } from "../lib/interest.js";
import { inputsFor, searchJob, addDays } from "../lib/matching/index.js";
import { rangeText, lightTag, placeText, kmText, ratingFact, rateSource, tradeWord, tradeTitle, medianOfTrade, plateText } from "./match-card.js";

const sim = () => `<span class="sim">${t("sim")}</span>`;

// The demo tukang picker: rendered only inside the demo panel (spec R18.3).
export const picker = (cur) => `<div class="surface sunk sec">
<label class="label" for="tp-pick">${t("tp.pickerLabel")} ${sim()}</label>
<select id="tp-pick" class="input select" data-action="pick-tukang">${TUKANG.map(
  (x) => `<option value="${esc(x.id)}"${x.id === cur.id ? " selected" : ""}>${esc(x.name)} · ${esc(tr("role", x.role))}</option>`
).join("")}</select>
<p class="meta hint">${t("tp.pickerNote")}</p>
</div>`;

// Identity head on the Akun index (mockup account.html: face, name, side · place, phone).
const head = (x, phone = "") => `<div class="hrow" data-identity>
<span class="face lg" role="img" aria-label="${esc(t("profile.photo"))}">${esc(initials(x.name))}</span>
<div class="grow"><h1>${esc(x.name)}</h1>
<p class="meta">${t("roleMode.tukang")} · ${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
${phone ? `<p class="small nowrap">${esc(phone)}</p>` : ""}</div>
</div>`;

const ladder = (x) => `<section class="surface sec">
<h2>${t("tp.ladderTitle")}</h2>
<ol class="ladder">${ROLE_LADDER.map((r) =>
  r === x.role
    ? `<li class="on" aria-current="step"><strong>${esc(tr("role", r))}</strong> <span class="tag">${t("tp.you")}</span></li>`
    : `<li>${esc(tr("role", r))}</li>`
).join("")}</ol>
<p class="meta">${t("tp.ladderNote")}</p>
</section>`;

const team = (x) => {
  const members = teamOf(x);
  const lead = x.teamWith ? byId(x.teamWith) : null;
  let body;
  if (members.length) {
    body = `<ul class="list">${members.map((m) => `<li>
<div class="avatar sm" aria-hidden="true">${esc(initials(m.name))}</div>
<div class="body"><h3>${esc(m.name)}</h3>
<p class="meta ${m.registered ? "ok-text" : ""}">${t(m.registered ? "tp.registered" : "tp.notRegistered")}</p></div>
${m.registered ? `<button type="button" class="link" data-open-tukang="${esc(m.tukangId)}">${t("tp.viewProfile")}</button>` : ""}
</li>`).join("")}</ul>`;
  } else if (lead) {
    body = `<ul class="list"><li>
<div class="avatar sm" aria-hidden="true">${esc(initials(lead.name))}</div>
<div class="body"><p>${esc(tf("tp.teamWith", { name: lead.name }))}</p>
<p class="meta ok-text">${t("tp.registered")}</p></div>
<button type="button" class="link" data-open-tukang="${esc(lead.id)}">${t("tp.viewProfile")}</button>
</li></ul>`;
  } else {
    body = `<p class="meta">${t("tp.teamEmpty")}</p>`;
  }
  return `<section class="surface sec">
<h2>${t("tp.teamTitle")}</h2>
${body}
</section>`;
};

// Own profile only: the BPJS status the tukang filled in.
const bpjs = (x) => `<section class="surface sec">
<ul class="lines"><li><span>${t("tp.bpjsLabel")}</span><strong>${t("bpjs." + x.bpjsBpu)}</strong></li></ul>
<p class="meta">${t("tp.bpjsNote")}</p>
</section>`;

// ---- The Direction C profile (mockup c-full worker-profile.html) ----
// ONE component for both views (brief §5b): the homeowner's #/worker/<id> and the
// tukang's own #/account/work. self: the own view (h2 under the page h1, no
// distance from a home, no booking bar). standing: the B-27/§3.29 line.
// date: the day the rate light and the availability are read for.
export const profileView = (x, { self = false, standing = "", date = "", now = Date.now() } = {}) => {
  const s = statsFor(x);
  const trade = mainTrade(x);
  const ctx = matchCtx(now);
  const inputs = inputsFor(x, searchJob(trade?.id || "", date || addDays(ctx.today, 1)), ctx);
  const median = medianOfTrade(trade);
  const km = self ? "" : kmText(inputs.km);
  const h = self ? "h2" : "h1";
  const where = (x.areas || [x.city]).map((c) => tr("city", c)).join(", ");
  const hours = tf("wcard.hours", { from: formatTime(x.hours.start), to: formatTime(x.hours.end) });
  const reach = Number.isFinite(x.radiusKm) ? tf("wcard.radius", { km: x.radiusKm }) : tf("wcard.area", { areas: where });
  const works = x.portfolio || [];
  const refs = (x.references || []).filter((r) => r.confirmed);
  const tags = [
    stateOf(x).state === "available" ? `<span class="ctag ok">${t("wcard.availToday")}</span>` : "",
    isVerified(x) ? `<span class="ctag">${t("verify." + x.verification.path)}</span>` : "",
    rankTag(domicileRank(x)),
  ].join("");
  const src = `${Number.isFinite(x.overtimeRate) ? esc(tf("wcard.overtime", { amount: rupiah(x.overtimeRate) + t("card.perHour") })) + " " : ""}${rateSource(x)}${median ? `<span class="d-block" data-median>${esc(tf("wcard.median", { n: median.n, trade: tradeWord(trade.id), median: rupiah(median.mid) }))}</span>` : ""}`;
  return `<div class="hrow" data-profile="${esc(x.id)}">
<span class="face lg" aria-hidden="true">${esc(initials(x.name))}</span>
<div class="grow"><${h}>${esc(x.name)}</${h}><p class="meta">${esc([tradeTitle(trade?.id) || tr("role", x.role), plateText(x)].filter(Boolean).join(" · "))}</p></div>
</div>
${tags ? `<div class="chips-row">${tags}</div>` : ""}
${standing}
<section class="surface sec">
<div class="facts">
<span>${ratingFact(s.rating ?? 0, s.reviewCount, inputs.completed, true)}</span>
<span>${esc(placeText(x))}${km ? ` · <b>${esc(km)}</b> ${t("wcard.fromHome")}` : ""}</span>
<span>${esc(reach)} · ${esc(hours)}</span>
</div>
<div class="rate"><span class="price">${esc(rangeText(inputs.range))}</span><span class="meta">${t("card.perDay")}</span><span class="grow"></span>${lightTag(inputs)}</div>
<span class="src">${src}</span>
</section>
<section class="sec">
<h2>${t("wcard.skillsTitle")}</h2>
<div class="chips-row">${x.skills.map((k) => `<span class="ctag">${esc(tr("skill", k))}</span>`).join("")}</div>
</section>
<section class="sec">
<div class="hrow"><h2 class="grow">${t("wcard.worksTitle")}</h2><span class="sim">${t("sim")}</span></div>
${works.length ? `<ul class="lines">${works.map((p) => `<li><span>${esc(tr("portfolio.title", p.id))}<span class="small d-block">${esc(tr("portfolio.note", p.id))}</span></span><span class="meta">${esc(formatDate(p.date))} · ${esc(tf("tp.photos", { n: p.photos || 0 }))}</span></li>`).join("")}</ul>` : `<p class="meta">${t("tp.portfolioEmpty")}</p>`}
<p class="meta">${refs.length ? esc(tf("wcard.refs", { names: refs.map((r) => r.name).join(", ") })) : t("tp.refsEmpty")}</p>
</section>
<section class="surface sunk sec">
<h3>${t("wcard.checkedTitle")}</h3>
<p class="meta">${isVerified(x) ? `<strong>${t("verify." + x.verification.path)}</strong>. ${t("verify." + x.verification.path + "Text")} ` : ""}${t("wcard.noCrime")}</p>
</section>
${self ? "" : `<p class="foot">${esc(tf("wcard.foot", { name: firstName(x.name) }))}</p>`}`;
};

// Portfolio and references (#/account/history in Worker Mode), Direction C.
const portfolio = (x) => {
  const items = x.portfolio || [];
  const refs = x.references || [];
  const title = (id) => tr("portfolio.title", id);
  return `<section class="surface">
<h2>${t("tp.portfolioTitle")}</h2>
<p class="meta with-ic">${icon("download", { size: 16 })}${t("tp.offline")}</p>
${items.length ? `<ul class="lines">${items.map((p) => `<li>
<span><strong>${esc(title(p.id))}</strong><span class="small d-block">${esc(formatDate(p.date))} · ${esc(tr("portfolio.note", p.id))}</span></span>
<span class="meta nowrap">${icon("image", { size: 16 })} ${esc(tf("tp.photos", { n: p.photos || 0 }))}</span>
</li>`).join("")}</ul>` : `<p class="meta">${t("tp.portfolioEmpty")}</p>`}
</section>
<section class="surface sec">
<div class="hrow"><h2 class="grow">${t("tp.refsTitle")}</h2><span class="sim">${t("sim")}</span></div>
${refs.length ? `<ul class="lines">${refs.map((r) => `<li>
<span><strong>${esc(r.name)}</strong><span class="small d-block nowrap">${esc(maskPhone(r.phone))}</span>${r.portfolioId ? `<span class="small d-block">${esc(tf("tp.refFor", { job: title(r.portfolioId) }))}</span>` : ""}</span>
${r.confirmed ? `<span class="ctag ok">${icon("circle-check", { size: 16 })}${t("tp.confirmed")}</span>` : `<span class="ctag">${t("tp.refPending")}</span>`}
</li>`).join("")}</ul>` : `<p class="meta">${t("tp.refsEmpty")}</p>`}
</section>`;
};

// Own work profile (#/account/work): the same C profile as the homeowner sees,
// without the booking bar, then the own-only parts (ladder, team, BPJS).
const workProfile = (x) => [profileView(x, { self: true }), ladder(x), team(x), bpjs(x)].join("\n");

export const tukangProfile = (phone = "") => {
  const x = getProfileTukang();
  return [head(x, phone), workProfile(x), portfolio(x)].join("\n");
};

// Parts for Akun (spec design-audit R3): the head card on the index, the rest
// on sub-pages. Same HTML as in tukangProfile().
export const tukangHead = (phone = "") => head(getProfileTukang(), phone);
export const tukangWorkProfile = () => workProfile(getProfileTukang());
export const tukangPortfolio = () => portfolio(getProfileTukang());
export const tukangCounts = (x = getProfileTukang()) => ({
  works: (x.portfolio || []).length, refs: (x.references || []).length, skills: x.skills.length, rate: x.dailyRate,
});

export const mountTukangProfile = (root, rerender) => {
  const x = getProfileTukang();
  const pick = root.querySelector('[data-action="pick-tukang"]');
  if (pick) pick.addEventListener("change", () => {
    setProfileTukangId(pick.value);
    rerender();
  });
  root.querySelectorAll("[data-open-tukang]").forEach((b) =>
    b.addEventListener("click", () => {
      setProfileTukangId(b.dataset.openTukang);
      rerender();
      window.scrollTo(0, 0);
    })
  );
};
