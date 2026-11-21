# Baseline before Direction C (spec direction-c-implementation, Phase 0)

Measured 21 Nov 2026 on `main` at 2d0112c, in the Kiro sandbox (Node v22.23.4).

## Tests

| Check | Result |
|---|---|
| `node --test` | 162 tests, 161 pass, 1 fail (Gate 2) |
| `node --test` after the Phase 0 Gate 2 scope fix (`CODE` → `APP_CODE`) | 162 tests, 162 pass, 0 fail |
| `node tests/smoke.mjs` | 296 `OK` checks, 0 `FAIL`, exit 0 |
| `node tests/browser-check.mjs` | 3,801 `OK` checks, `ALL OK`, exit 0, zero console errors or warnings (Playwright Chromium headless shell 151.0.7922.10, installed in this session) |

The Gate 2 failure: the `class="btn…" style=` loop scanned `CODE`, which includes
`mockup/`, and 11 c-full mockup files matched. The loop now scans `APP_CODE`. No
mockup file was edited.

## Sizes (raw bytes on disk)

`css/app.css`: 58,766 B.

Per-route JS, measured with `tests/route-sizes.mjs`. This is the P11 method: headless
Chromium, a fresh context per route, the service worker blocked, and the sum of the
on-disk sizes of every `.js` file the page requested. Viewport 390 × 844.

| Route | JS files | JS bytes |
|---|---|---|
| login (logged out) | 20 | 195,624 |
| `#/home` (homeowner) | 73 | 479,982 |
| `#/search` | 85 | 510,489 |
| `#/post` | 90 | 560,499 |
| `#/orders` | 103 | 662,347 |
| `#/chat` | 98 | 633,200 |
| `#/account` | 86 | 516,841 |
| `#/worker/t13` | 82 | 496,535 |
| `#/home` (tukang) | 73 | 479,982 |
| `#/requests` (tukang) | 97 | 600,944 |
| `#/earnings` (tukang) | 71 | 474,536 |

The no-growth rule (brief §8) is measured against these numbers in Phase 6.
