// Login gate (not a nav route). Shown by the router for every hash while
// there is no session. Two steps: phone number, then the 6-digit code.
import { AUTH } from "../lib/config.js";
import { esc } from "../lib/format.js";
import { t } from "../lib/i18n.js";
import { getOtp, requestOtp, resendOtp, cancelOtp, verifyOtp, formatPhone, isLoggedIn, chooseSide } from "../lib/auth.js";
import { get, getRole, hasRole } from "../lib/store.js";
import { house } from "../components/house.js";
import { radioOption } from "../components/radio-option.js";
import { icon } from "../components/icons.js";

export const titleKey = "login.title";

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

const phoneStep = () => `${returning() ? "" : house(null)}
<section class="login-hero">
<h1>${t(returning() ? "login.welcomeBack" : "login.title")}</h1>
<p class="lead">${t(returning() ? "login.sameNumber" : "login.sub")}</p>
${returning() ? `<p class="meta" data-returning>${t("login.enterAs")} <strong>${t("side." + getRole())}</strong></p>` : ""}
</section>
<form class="card" id="phone-form" novalidate>
<label class="field" for="phone">${t("login.phoneLabel")}</label>
<input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national"
 placeholder="${t("login.phonePlaceholder")}" aria-describedby="phone-hint phone-error" required>
<p class="meta hint" id="phone-hint">${t("login.phoneHint")}</p>
<p class="error" id="phone-error" role="alert"></p>
<button class="btn block" type="submit">${t("login.send")}</button>
</form>
<p class="note"><span class="tag sim">${t("sim")}</span> ${t("login.noSms")}<br>${t("login.noPassword")}</p>`;

// The wrong-code and locked messages (undrawn, design §10.4 "OTP error and lock
// states use .note.bad"): one .callout.bad, empty (hidden) otherwise.
const otpStep = (o, now) => {
  const locked = Boolean(o.lockedUntil);
  const off = locked ? " disabled" : "";
  return `<section class="login-hero">
<h1>${t("otp.title")}</h1>
<p class="lead">${t("otp.sub")} <strong class="nowrap">${esc(formatPhone(o.phone))}</strong></p>
</section>
<p class="card sim-line"><strong>${t("sim")} — ${t("otp.demoCode")}: <span class="nowrap">${esc(AUTH.demoOtpCode)}</span></strong>
<span class="meta">${t("login.noSms")}</span></p>
<div class="card warn" role="note">
${icon("shield-check")}
<p><strong>${t("otp.warning")}</strong></p>
</div>
<form class="card" id="otp-form" novalidate>
<label class="field" for="otp">${t("otp.label")}</label>
<input class="input code" id="otp" name="otp" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6"
 autocomplete="one-time-code" aria-describedby="otp-timer otp-error"${off}>
<p class="meta hint" id="otp-timer">${locked ? "" : timerText(o, now)}</p>
<p class="callout bad sec" id="otp-error" role="alert"${locked ? " data-otp-locked" : ""}>${locked ? fill("otp.locked", { time: clock(o.lockedUntil - now) }) : ""}</p>
<button class="btn block" type="submit"${off}>${t("otp.submit")}</button>
<div class="row actions">
<button class="link" type="button" data-otp="change">${t("otp.change")}</button>
<button class="link" type="button" data-otp="resend"${off}>${t("otp.resend")}</button>
</div>
</form>`;
};

const timerText = (o, now) =>
  now > o.expiresAt ? t("otp.expired") : fill("otp.validFor", { time: clock(o.expiresAt - now) });

// First login, after OTP (mockup role.html; owner decision 4.1): one question.
let picked = "homeowner";
const sideStep = () => `<section class="login-hero">
<h1>${t("side.title")}</h1>
<p class="lead">${t("side.lead")}</p>
</section>
<form id="side-form" novalidate>
<fieldset><legend class="sr-only">${t("side.title")}</legend>
${["homeowner", "tukang"].map((x) => radioOption({ group: "side", value: x, checked: picked === x, title: t("side.option." + x), desc: t("side.option." + x + ".desc"), size: "side" })).join("")}
</fieldset>
<button class="btn block" type="submit" data-side-go>${t("side.go." + picked)}</button>
</form>
<p class="note">${t("side.remembered")}</p>`;

export const render = (now = Date.now()) => {
  if (isLoggedIn(now)) return sideStep();
  const o = getOtp(now);
  return o?.phone ? otpStep(o, now) : phoneStep();
};

// One countdown at a time. It stops by itself once the OTP screen is gone.
let tick = null;
const stopTick = () => {
  if (tick) clearInterval(tick);
  tick = null;
};

export const mount = (root, rerender) => {
  stopTick();
  const $ = (sel) => root.querySelector(sel);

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
