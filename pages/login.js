// Login gate (not a nav route). Shown by the router for every hash while
// there is no session. Two steps: phone number, then the 6-digit code.
import { AUTH } from "../lib/config.js";
import { esc } from "../lib/format.js";
import { t } from "../lib/i18n.js";
import { getOtp, requestOtp, resendOtp, cancelOtp, verifyOtp, formatPhone } from "../lib/auth.js";

export const titleKey = "login.title";

const SHIELD = "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM12 8v5M12 16v.5";

// 299000 ms -> "4:59"
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const fill = (key, values) => Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, v), t(key));

const phoneStep = () => `<section class="intro">
<h1>${t("login.title")}</h1>
<p class="muted">${t("login.sub")}</p>
</section>
<form class="card" id="phone-form" novalidate>
<label class="field" for="phone">${t("login.phoneLabel")}</label>
<input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national"
 placeholder="${t("login.phonePlaceholder")}" aria-describedby="phone-hint phone-error" required>
<p class="muted small hint" id="phone-hint">${t("login.phoneHint")}</p>
<p class="error" id="phone-error" role="alert"></p>
<button class="btn block" type="submit">${t("login.send")}</button>
</form>
<p class="note"><span class="tag">${t("sim")}</span> ${t("login.noSms")}<br>${t("login.noPassword")}</p>`;

const otpStep = (o, now) => {
  const locked = Boolean(o.lockedUntil);
  const off = locked ? " disabled" : "";
  return `<section class="intro">
<h1>${t("otp.title")}</h1>
<p class="muted">${t("otp.sub")} <strong class="nowrap">${esc(formatPhone(o.phone))}</strong></p>
</section>
<p class="card sim-line"><strong>${t("sim")} — ${t("otp.demoCode")}: <span class="nowrap">${esc(AUTH.demoOtpCode)}</span></strong>
<span class="muted small">${t("login.noSms")}</span></p>
<div class="card warn" role="note">
<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SHIELD}"/></svg>
<p><strong>${t("otp.warning")}</strong></p>
</div>
<form class="card" id="otp-form" novalidate>
<label class="field" for="otp">${t("otp.label")}</label>
<input class="input code" id="otp" name="otp" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6"
 autocomplete="one-time-code" aria-describedby="otp-timer otp-error"${off}>
<p class="muted small hint" id="otp-timer">${locked ? "" : timerText(o, now)}</p>
<p class="error" id="otp-error" role="alert">${locked ? fill("otp.locked", { time: clock(o.lockedUntil - now) }) : ""}</p>
<button class="btn block" type="submit"${off}>${t("otp.submit")}</button>
<div class="row actions">
<button class="link" type="button" data-otp="change">${t("otp.change")}</button>
<button class="link" type="button" data-otp="resend"${off}>${t("otp.resend")}</button>
</div>
</form>`;
};

const timerText = (o, now) =>
  now > o.expiresAt ? t("otp.expired") : fill("otp.validFor", { time: clock(o.expiresAt - now) });

export const render = (now = Date.now()) => {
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
