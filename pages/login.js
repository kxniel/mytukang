// Login gate (not a nav route). Shown by the router for every hash while
// there is no session. First the welcome face (palette + welcome brief, 22 Nov
// 2026, the owner-approved mockup): the brand field with the language and help
// pills, the Atap M lockup, the headline and the hero house; then one line,
// "Coba demo" + the fingerprint button (display only), and "Masuk · Daftar".
// Masuk and Daftar open the two existing steps (phone number, then the 6-digit
// code) with their own heading; the entry is in the hash (#/home?entry=signin
// or signup) so the phone's back gesture returns to the face.
import { AUTH } from "../lib/config.js";
import { esc } from "../lib/format.js";
import { t, getLang, setLang, hasLang } from "../lib/i18n.js";
import { getOtp, requestOtp, resendOtp, cancelOtp, verifyOtp, formatPhone, isLoggedIn, chooseSide, startDemo } from "../lib/auth.js";
import { get, getRole, hasRole } from "../lib/store.js";
import { house, heroHouse } from "../components/house.js";
import { radioOption } from "../components/radio-option.js";
import { icon } from "../components/icons.js";
import { mountSheets } from "../components/sheet.js";
import { simbox } from "../components/simbox.js";

export const titleKey = "login.title";

// The entry chosen on the welcome face, read from the hash; null = the face.
const ENTRIES = ["signin", "signup"];
export const entryOf = (hash = globalThis.location?.hash) => {
  const m = /[?&]entry=([a-z]+)(?:&|$)/.exec(String(hash || ""));
  return m && ENTRIES.includes(m[1]) ? m[1] : null;
};
export const entryHref = (entry) => `#/home?entry=${entry}`;

// 299000 ms -> "4:59"
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const fill = (key, values) => Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, v), t(key));

// A device that has logged in before: the returning layout (mockup
// login-returning.html). It names the remembered side and has no other-side
// button: switching happens in Akun (owner decision 4.1).
const returning = () => hasRole() && Object.keys(get("accounts", {}) || {}).length > 0;

// The phone step, headed by its entry: Masuk (sign in; a returning device keeps
// its welcome-back heading and remembered side) or Daftar (sign up, with the one
// honest line that a new number gets an account). Fields and validation are
// unchanged; new numbers then meet the side gate, known numbers their side.
const phoneStep = (entry) => {
  const back = entry === "signin" && returning();
  return `<div class="entry-col"><a class="link back" href="#/home" data-welcome-back>${icon("arrow-left", { size: 20 })}${t("common.back")}</a>
${back ? "" : house(null)}
<h1 class="sec">${t(back ? "login.welcomeBack" : "welcome." + entry)}</h1>
<p class="lead">${t(back ? "login.sameNumber" : "login.sub")}</p>
${entry === "signup" ? `<p class="hint" data-signup-note>${t("login.signup.note")}</p>` : ""}
<form class="sec" id="phone-form" novalidate>
<label class="label" for="phone">${t("login.phoneLabel")}</label>
<input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national"
 placeholder="${t("login.phonePlaceholder")}" aria-describedby="phone-hint phone-error" required>
<p class="small hint" id="phone-hint">${t("login.phoneHint")}</p>
<p class="error" id="phone-error" role="alert"></p>
${back ? `<p class="surface sunk hint" data-returning><span class="meta">${t("login.enterAs")}</span> <strong>${t("side." + getRole())}</strong></p>` : ""}
<button class="btn block" type="submit">${t("login.send")}</button>
</form>
<span class="grow"></span>
${simbox({ cls: "sec", text: `${t("login.noSms")} ${t("login.noPassword")}` })}</div>`;
};

// ---- The welcome face (the logged-out screen) ----
// The language pill shows the current language (its flag disc + code) and
// switches to the other one, the same setting as Settings > Bahasa.
const langPill = () => {
  const l = getLang();
  return `<button type="button" class="wl-pill" data-welcome="lang" aria-label="${t("lang.switch")}" lang="${l === "id" ? "en" : "id"}"><img class="flag" src="assets/flags/${l}.svg" width="28" height="28" alt=""><span aria-hidden="true">${t("lang.short")}</span></button>`;
};
// Bantuan opens the Account help content ("Bantuan dan tentang") in a sheet: the same strings, not a copy.
const helpSheet = () => `<div class="sheet-wrap" id="help-sheet" hidden>
<div class="sheet-scrim" data-close-sheet></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="help-sheet-title">
<h2 id="help-sheet-title">${t("acct.about")}</h2>
<p class="meta">${t("profile.aboutText")}</p>
<button type="button" class="btn quiet block" data-close-sheet>${t("common.close")}</button>
</div>
</div>`;

// Top to bottom as the approved mockup: field (pills left and right, nothing in
// the top centre, the lockup in flow, the headline, the hero house over the
// wave), the line, the button row, the two links, the DEMO / SIMULASI small print.
const welcome = () => `<div class="welcome" data-welcome-face>
<div class="wl-field">
<div class="wl-top">${langPill()}<button type="button" class="wl-pill" data-open-sheet="help-sheet" aria-haspopup="dialog">${icon("headset", { size: 20 })}<span>${t("welcome.help")}</span></button></div>
<div class="wl-brand"><img class="wl-mark" src="assets/mytukang-mark.svg" width="64" height="64" alt=""><span class="wl-word">${t("app.name")}</span></div>
<h1 class="wl-head">${t("welcome.headline")}</h1>
<div class="wl-hero">${heroHouse()}</div>
<svg class="wl-wave" viewBox="0 0 390 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 46C70 14 150 10 220 34S330 70 390 30V100H0Z"/></svg>
</div>
<div class="wl-body">
<p class="wl-lead">${t("welcome.lead")}</p>
<div class="wl-actions">
<button type="button" class="btn" data-welcome="demo">${t("welcome.demo")}</button>
<button type="button" class="btn quiet wl-fp" data-welcome="fingerprint" aria-label="${t("welcome.fingerprint")}" aria-describedby="fp-note">${icon("fingerprint", { size: 28 })}</button>
</div>
<p class="callout sec" id="fp-note" role="status"></p>
<p class="wl-links"><a class="link" href="${entryHref("signin")}" data-entry="signin">${t("welcome.signin")}</a><span aria-hidden="true">·</span><a class="link" href="${entryHref("signup")}" data-entry="signup">${t("welcome.signup")}</a></p>
${simbox({ demo: true, cls: "wl-foot", text: `${t("login.noSms")} ${t("login.noPassword")}` })}
</div>
${helpSheet()}
</div>`;

// The wrong-code and locked messages (undrawn, design §10.4 "OTP error and lock
// states use .note.bad"): one .callout.bad, empty (hidden) otherwise.
const otpStep = (o, now) => {
  const locked = Boolean(o.lockedUntil);
  const off = locked ? " disabled" : "";
  return `<h1>${t("otp.title")}</h1>
<p class="lead">${t("otp.sub")} <strong class="nowrap">${esc(formatPhone(o.phone))}</strong></p>
${simbox({ warn: true, cls: "sec", text: `<strong><span class="nowrap">${esc(AUTH.demoOtpCode)}</span></strong> — ${t("otp.demoCode")}. ${t("login.noSms")}` })}
<form class="sec" id="otp-form" novalidate>
<label class="label" for="otp">${t("otp.label")}</label>
<input class="input code" id="otp" name="otp" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6"
 autocomplete="one-time-code" aria-describedby="otp-timer otp-error"${off}>
<p class="small hint" id="otp-timer">${locked ? "" : timerText(o, now)}</p>
<p class="callout bad sec" id="otp-error" role="alert"${locked ? " data-otp-locked" : ""}>${locked ? fill("otp.locked", { time: clock(o.lockedUntil - now) }) : ""}</p>
<div class="hrow sec">
<button class="link" type="button" data-otp="change">${t("otp.change")}</button>
<span class="grow"></span>
<button class="link" type="button" data-otp="resend"${off}>${t("otp.resend")}</button>
</div>
<button class="btn block" type="submit"${off}>${t("otp.submit")}</button>
</form>
<div class="callout sec hrow" role="note">${icon("lock", { size: 20 })}<span><strong>${t("otp.warning")}</strong></span></div>`;
};

const timerText = (o, now) =>
  now > o.expiresAt ? t("otp.expired") : fill("otp.validFor", { time: clock(o.expiresAt - now) });

// First login, after OTP (mockup role.html; owner decision 4.1): one question.
let picked = "homeowner";
const sideStep = () => `<h1>${t("side.title")}</h1>
<p class="lead">${t("side.lead")}</p>
<form id="side-form" novalidate>
<fieldset><legend class="sr-only">${t("side.title")}</legend>
${["homeowner", "tukang"].map((x) => radioOption({ group: "side", value: x, checked: picked === x, title: t("side.option." + x), desc: t("side.option." + x + ".desc"), size: "side" })).join("")}
</fieldset>
<button class="btn block" type="submit" data-side-go>${t("side.go." + picked)}</button>
</form>
<p class="meta hint">${t("side.remembered")}</p>`;

// The face is drawn edge to edge with its own top row: the router shows no
// header for it (the DEMO marker moves into its small print).
const onFace = (now = Date.now()) => !isLoggedIn(now) && !getOtp(now)?.phone && !entryOf();
export const bare = () => onFace();

export const render = (now = Date.now()) => {
  if (isLoggedIn(now)) return sideStep();
  const o = getOtp(now);
  if (o?.phone) return otpStep(o, now);
  const entry = entryOf();
  return entry ? phoneStep(entry) : welcome();
};

// One countdown at a time. It stops by itself once the OTP screen is gone.
let tick = null;
const stopTick = () => {
  if (tick) clearInterval(tick);
  tick = null;
};

const mountWelcome = (face, rerender) => {
  mountSheets(face, () => {});
  face.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-welcome]");
    if (!btn) return;
    const what = btn.dataset.welcome;
    if (what === "lang") {
      // Synchronous when the dictionary is loaded (as the header's language button).
      const next = setLang(getLang() === "id" ? "en" : "id");
      const again = () => { rerender(); document.querySelector('[data-welcome="lang"]')?.focus(); };
      if (hasLang()) again();
      else next.then(again);
    } else if (what === "demo") {
      startDemo();
      if (location.hash !== "#/home") location.hash = "#/home";
      else rerender();
    } else if (what === "fingerprint") {
      // Display only: no authentication is attempted.
      face.querySelector("#fp-note").textContent = t("welcome.fingerprintSoon");
    }
  });
};

export const mount = (root, rerender) => {
  stopTick();
  const $ = (sel) => root.querySelector(sel);

  const face = $("[data-welcome-face]");
  if (face) return mountWelcome(face, rerender);

  const sideForm = $("#side-form");
  if (sideForm) {
    root.querySelectorAll('input[name="side"]').forEach((r) => r.addEventListener("change", () => { picked = r.value; rerender(); root.querySelector(`input[value="${picked}"]`)?.focus(); }));
    sideForm.addEventListener("submit", (e) => {
      e.preventDefault();
      chooseSide(picked);
      if (location.hash !== "#/home") location.hash = "#/home";
      else rerender();
    });
    return;
  }

  const phoneForm = $("#phone-form");
  if (phoneForm) {
    const input = $("#phone");
    const error = $("#phone-error");
    phoneForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (requestOtp(input.value).ok) return rerender();
      error.textContent = t("login.phoneError");
      input.setAttribute("aria-invalid", "true");
      input.focus();
    });
    input.addEventListener("input", () => {
      error.textContent = "";
      input.removeAttribute("aria-invalid");
    });
    return;
  }

  const otpForm = $("#otp-form");
  if (!otpForm) return;
  const input = $("#otp");
  const error = $("#otp-error");
  const timer = $("#otp-timer");
  const wasLocked = Boolean(getOtp()?.lockedUntil);

  const submit = () => {
    const res = verifyOtp(input.value);
    if (res.ok) {
      stopTick();
      if (location.hash !== "#/home") location.hash = "#/home";
      else rerender();
      return;
    }
    if (res.error === "locked" || res.error === "none") return rerender();
    // An expired code is already explained by the timer line, so no second message.
    if (res.error === "expired") timer.textContent = t("otp.expired");
    error.textContent =
      res.error === "wrong" ? fill("otp.wrong", { n: res.attemptsLeft })
      : res.error === "expired" ? ""
      : t("otp.format");
    input.value = "";
    input.setAttribute("aria-invalid", "true");
    input.focus();
  };

  otpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submit();
  });
  input.addEventListener("input", () => {
    const digits = input.value.replace(/\D/g, "").slice(0, 6);
    if (digits !== input.value) input.value = digits;
    if (digits.length) {
      error.textContent = "";
      input.removeAttribute("aria-invalid");
    }
    if (digits.length === 6) submit();
  });
  otpForm.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-otp]");
    if (!btn) return;
    if (btn.dataset.otp === "change") cancelOtp();
    else resendOtp();
    rerender();
  });

  if (!wasLocked) input.focus();

  tick = setInterval(() => {
    if (!document.getElementById("otp-timer")) return stopTick();
    const now = Date.now();
    const o = getOtp(now);
    if (!o?.phone || Boolean(o.lockedUntil) !== wasLocked) {
      stopTick();
      return rerender();
    }
    if (o.lockedUntil) error.textContent = fill("otp.locked", { time: clock(o.lockedUntil - now) });
    else timer.textContent = timerText(o, now);
  }, 1000);
};
