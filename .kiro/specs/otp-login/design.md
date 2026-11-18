# OTP Login: Design

Follows `.kiro/steering/` (stack locked, design rules unchanged).

## Constants (`lib/config.js`)
`AUTH = { demoOtpCode: "123456", otpTtlMinutes: 5, maxWrongAttempts: 5,
lockMinutes: 5, sessionMonths: 12 }`. No number is written in UI text; the
pages read these constants.

## Storage (localStorage, prefix `mytukang:`)
- `session`: `{ phone, createdAt, expiresAt }` (ms timestamps). Valid while
  `expiresAt > now`; an expired session is deleted on read.
- `otp`: `{ phone, issuedAt, expiresAt, attempts, lockedUntil }`. Stored in
  localStorage (not memory) so a reload cannot bypass the lock. The wrong
  attempt count survives "resend" and "change number"; it resets when the
  lock ends or after a successful login.
- `accounts`: `{ [phone]: { phone, createdAt, reputation } }`. A new phone
  gets a copy of `DEMO_REPUTATION` from `data/account.js`. Logging out
  keeps the account, so logging in again shows the same data.
- `role`: existing key, now the account mode (`homeowner` | `tukang`).

## Logic (`lib/auth.js`, no markup, no network)
- `normalizePhone(input)`: accepts `08…`, `628…`, `+628…` with spaces,
  dots or dashes; returns `+628…` (9-12 digits after `+62`) or `null`.
- `formatPhone(phone)`: `+62 812 3456 7890`.
- `requestOtp(phone, now)`, `resendOtp(now)`, `cancelOtp(now)`, `getOtp(now)`.
- `verifyOtp(code, now)` returns `{ ok: true }` or `{ ok: false, error }`
  with `error` one of `none | locked | format | expired | wrong`. Order:
  locked, format, expired, compare. Only a wrong 6-digit code counts as
  an attempt; the 5th wrong one sets `lockedUntil = now + 5 min`.
- `getSession(now)`, `isLoggedIn(now)`, `getAccount()`, `logout()`
  (deletes `session` and `otp`).
- Every function takes an optional `now` so the smoke test can move time.

## Routing (`lib/router.js`)
When `isLoggedIn()` is false, every hash renders `pages/login.js` and the
bottom nav is hidden. The header (brand, language, theme) stays, so both
toggles work before login. After login the app goes to `#/home`.

## Screens
- Login, phone step: title, one-line value statement, phone field
  (`type="tel"`, placeholder `08xx xxxx xxxx`), inline error, one primary
  button "Send code", note with the `sim` tag: no SMS, no email or password.
- Login, OTP step: code sent to the formatted number; a card with the exact
  line `${t("sim")} — ${t("otp.demoCode")}: ${AUTH.demoOtpCode}`; a warning
  card (shield icon) never to share the code, including with staff; one
  numeric input (`autocomplete="one-time-code"`, 6 digits, auto-submits at
  6 digits); countdown of code validity; inline errors (wrong with attempts
  left, expired, format); locked state disables input and buttons and shows
  the remaining lock time; secondary actions "Change number" and "Resend code".
  The countdown is a text update once per second, not an animation.
- Home: the mode switch (Cari Tukang / Jadi Tukang) at the top.
- Profile: Account card (phone, "stay logged in until" date, Logout),
  mode card with the same switch, Reputation card with a separate rating
  per role (labelled `sim`), About card.

## Shared component
`components/mode-switch.js`: `modeSwitch()` and `mountModeSwitch(root, rerender)`.

## Styles (`css/app.css`)
Form field, input, code input, block button, secondary text button, error
text, warning card. One new status token `--danger` defined for both themes
(allowed by design.md: "Status colours only when needed, define them for
both themes").

## Offline
Add the new files to `sw.js` and bump `CACHE_VERSION` to `v6`.
