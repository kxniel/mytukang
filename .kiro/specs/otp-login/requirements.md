# OTP Login: Requirements (Feature Spec, Requirements-First)

Goal: a simulated phone-number + OTP login for the MyTukang demo, with one
account that has two roles and a session that survives closing the app.

Note on language: the repo is English only. The quoted strings
'SIMULASI — kode OTP demo: 123456', 'Cari Tukang' and 'Jadi Tukang' are
the required Indonesian UI copy, kept verbatim as the product owner wrote
them. In the app they live only in `lib/i18n/id.js` (English UI:
'SIMULATION — demo OTP code: 123456', 'Find a tukang', 'Work as tukang').

## User story
As a homeowner or tukang, I want to log in with my Indonesian phone number
and a one-time code, so that I can use one account for both roles without
an email or password, and stay logged in on my phone.

## Requirements (EARS, verbatim)
1. WHEN a user enters an Indonesian phone number THEN THE SYSTEM SHALL show a 6-digit OTP screen AND SHALL display 'SIMULASI — kode OTP demo: 123456' (no real SMS is sent).
2. WHEN the correct demo code is entered within 5 minutes THEN THE SYSTEM SHALL log the user in AND SHALL persist the session for 12 months.
3. WHEN the app is closed and reopened THEN THE SYSTEM SHALL keep the user logged in without asking for OTP again.
4. WHEN the user taps Logout THEN THE SYSTEM SHALL clear the session AND show login again.
5. WHEN a wrong code is entered 5 times THEN THE SYSTEM SHALL lock OTP entry for 5 minutes.

## Additional requirements
6. One account, two roles: a visible mode switch (Cari Tukang / Jadi Tukang)
   with separate reputation per role.
7. The session is stored in localStorage (`mytukang:session`).
8. The OTP screen warns: never share the code with anyone, including staff.
9. The light/dark theme toggle and the Indonesian/English language toggle
   from P0 keep working on every screen, including the login screens.
10. Every simulation is labelled on screen with the `sim` key. All demo
    data uses fake names and fake phone numbers.
11. Code, comments, names, specs, commits and README are English. UI text
    is bilingual through `t()` with identical keys in `id.js` and `en.js`.

## Must not
- Send any real SMS or WhatsApp message, or make any network call for login.
- Ask for an email address or a password.
- Change `.kiro/steering/design.md`.
- Change the repository visibility (it stays Private).

## Acceptance (done when)
- The app opens in a phone browser with no console errors.
- Login, close, reopen: the user stays logged in and sees the seeded demo data.
- `node --check` passes on every changed JS file; `node tests/smoke.mjs` passes.
- STATUS.md is updated; changes are committed and a pull request is opened
  (Kiro opens pull requests, never merges).
