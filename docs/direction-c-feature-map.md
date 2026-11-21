# Direction C "Rumah": the whole app, the feature map and the audit

Design session, 21 November 2026. Branch `design/direction-c-full`, based on `design/directions-challenge` (PR #31). No application code was changed. This session added static mockups, one shared stylesheet and illustration script for those mockups, a self-check script, screenshots and this document.

The owner chose Direction C **for refinement, not for adoption**. This document is written so the owner can judge it, and it follows the owner's standing rule: problems first, benefits second, no defence of any existing feature, including ones proposed earlier in this project.

Contents:

1. [Independent research](#1-independent-research) (read first)
2. [Answers to the owner's four questions](#2-answers-to-the-owners-four-questions)
3. [The mockup set](#3-the-mockup-set)
4. [Feature placement map](#4-feature-placement-map)
5. [Deep feature audit](#5-deep-feature-audit)
6. [Login side choice: evaluation of the owner's proposal](#6-login-side-choice-evaluation-of-the-owners-proposal)
7. [The account model: evaluation](#7-the-account-model-evaluation)
8. [Design system: what was refined, tokens, contrast, type](#8-design-system-what-was-refined-tokens-contrast-type)
9. [Anti-slop: distinctiveness, ban list, reasons, consistency](#9-anti-slop-distinctiveness-ban-list-reasons-consistency)
10. [Harsh review, and what it changed](#10-harsh-review-and-what-it-changed)
11. [Writing check per screen](#11-writing-check-per-screen)
12. [Self-check results](#12-self-check-results)
13. [What C still does not solve](#13-what-c-still-does-not-solve)

---

## 1. Independent research

**Environment.** This session had live web access (search and fetch) on 21 November 2026. Every source below was consulted on that date. Where a decision rests on reasoning alone, it says so. Sources were paraphrased for licensing compliance.

### 1.1 Sources consulted and what each one changed

| # | Source | What it says (paraphrased) | What it changed in the mockups |
|---|---|---|---|
| R1 | [Material Design 3, Navigation bar guidelines](https://m3.material.io/components/navigation-bar/guidelines) and [MDC Android BottomNavigation](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md) | A navigation bar holds 3 to 5 destinations, each with an icon and a label. The active item can show icon and label side by side inside the indicator. | Confirms the 3-tab owner bar is inside the standard range, so it is an IA choice, not a rule break. The active tab keeps icon and label inside the terracotta indicator, and inactive tabs keep their labels. |
| R2 | [Android Accessibility Help, touch targets](https://support.google.com/accessibility/android/answer/7101858), [M3 icon button accessibility](https://m3.material.io/components/icon-buttons/accessibility), [BBC mobile accessibility](http://www.bbc.co.uk/guidelines/futuremedia/accessibility/mobile/design/touch-target-size) | Interactive elements should be at least 48 × 48 dp, with about 8 dp between targets. | The house pins were 44 px tall in PR #31 and relied on a pseudo-element for the rest. They are now **48 px real boxes**. The pins were re-laid out with at least 8 px between them, and the self-check measures every link at 48 × 48 or more. |
| R3 | [Gojek Asphalt, Typography](https://asphalt.gojek.io/pages/foundations_typography.html) | Gojek chose Maison Neue for brand recall: one personality typeface across the product. | One headline face carries the brand and the body face stays quiet. This supports keeping one display face (Plus Jakarta Sans) and not adding a second voice. |
| R4 | [Gojek Asphalt, Colours](https://asphalt.gojek.io/pages/foundations_colors.html) (PR #31 had already cited it; re-read) | Fill tokens are for UI. Illustrations, logos and icons may carry their own colours. | The house has its own illustration tokens (`--roof`, `--brick`, `--paint` …), separate from the UI tokens. That is why the house can be colourful while the UI stays to one accent. |
| R5 | [Tokotype, Plus Jakarta Sans](https://tokotype.com/custom-fonts/plusjakarta) and [GitHub tokotype/PlusJakartaSans](https://github.com/tokotype/PlusJakartaSans) | Designed by Gumpita Rahayu (Tokotype, an Indonesian foundry), first commissioned in 2020 for the Jakarta provincial government's +Jakarta identity. | This is the main evidence for **keeping** Plus Jakarta Sans (§8.4). It is an Indonesian typeface made for Indonesian public use. |
| R6 | [googlefonts/fraunces](https://github.com/googlefonts/fraunces) and [Google Design on Fraunces](https://design.google/library/wonky-goofy-fraunces-typeface/) | Fraunces is a soft "Old Style" display serif modelled on early-20th-century faces such as Windsor, Souvenir and Cooper. | It was chosen as the one alternative pairing for `home-alt-font.html`, because it is the warmest credible alternative. Its Cooper-style retro character is also the reason for rejecting it (§8.4). |
| R7 | [Airtasker Support, Airtasker Pay](https://support.airtasker.com/hc/en-au/articles/205832680) and [When will I get paid?](https://support.airtasker.com/hc/en-us/articles/205276334-When-will-I-get-paid) | Money is committed when the task is assigned and held until both sides agree the task is done. The worker requests payment, the customer releases it, and cash is not supported. | Order detail shows the money as a **plain 5-step path** (agreed, paid, working, you check, paid out), with who acts at each step. It is not a ledger. The ledger and audit log moved behind "Rincian uang". |
| R8 | [TaskRabbit, How it works](https://www.taskrabbit.com/how-it-works) and [How do I contact my Tasker](https://support.taskrabbit.com/hc/en-us/articles/46260491617691-How-Do-I-Contact-My-Tasker) | Chat lives on the task. You open chat from the task to confirm details, share photos and call. | The chat thread **pins the Lingkup Pekerjaan summary** at the top and links back to it, so the thread is anchored to the agreed work. Chat opens from the order (the "Buka chat" button). |
| R9 | [Wahl et al., outdoor legibility study, via Unpaywall (IEEE CVCS 2018)](https://unpaywall.org/10.1109%2FCVCS.2018.8496507) | Under high illumination, 7:1 was not enough for legibility in their data, and they suggest about 18:1. | Meta text was deepened from 7.11:1 to **7.92:1**, and the floor for any meta text was raised to about 7:1 on every surface (§8.2). Body ink stays near 15:1. I did not adopt 18:1 for meta text: it would make meta as dark as body text and remove the hierarchy. That trade-off is reasoning, not research. |
| R10 | [e3displays, sunlight-readable display guide](https://www.e3displays.com/reads/how-to-specify-sunlight-readable-display/) | Direct sun is 80,000 to 200,000 lux, and a 250 to 450 nit phone washes out, so reflection, not brightness, decides readability. | Low-contrast separations vanish first. The white-sheet-on-cream separation was 1.08:1 and is now 1.15:1, hairlines went from 1.42:1 to 1.74:1, and control outlines got their own 3.9:1 `--edge` token (§8.2). |
| R11 | [Brand Color Code, Shopee](https://www.brandcolorcode.com/shopee) | Shopee orange is #EE4D2D. | This is context only (the owner's correction). Terracotta #A3461F is darker and browner (white text on it is 6.08:1; on Shopee orange it is 3.66:1). The Halloween pumpkin #F97316 is closer in hue to Shopee. It is kept because it fits the costume, and the similarity is noted here. |
| R12 | Warm-palette design notes on GitHub ([example](https://github.com/danieloleary/design-md-for-codex/blob/main/examples/minimal-repo/DESIGN.md), [example](https://github.com/rohitg00/awesome-claude-design/blob/main/design-md/warm/claude.md)) | Cream surfaces, a single terracotta accent and warm neutrals are now a common, shared recipe in AI-generated design specs. | This is a **warning, not support**. Cream and terracotta alone read as a template. Distinctiveness has to come from the house (§9.1), and the palette cannot carry it. |

Searches that returned nothing usable: a search for Urban Company booking-flow case studies returned only unrelated bootcamp case studies and Play Store listings. No Urban Company pattern was used, and nothing here claims Urban Company evidence.

### 1.2 Where this research contradicts the admin's research summary

| Admin claim (as relayed in PR #31) | What I found |
|---|---|
| Mainstream Indonesian apps converge on light surfaces with ONE accent colour | **Partly contradicted.** One UI accent holds, and R4 explicitly lets illustrations carry their own colours. "One colour on the screen" is not what the design systems say. The new risk is in R12: cream plus one terracotta accent is itself a converging recipe, so following the admin's advice literally would produce a template. |
| The Gojek Driver Account page is an index with Settings first | I did not verify the driver app measurement. I kept the index and put the **role switch first**. That ordering is reasoning (it changes the whole app), not research. |
| WCAG 4.5:1 body contrast is the floor | **Contradicted for the target context.** R9 and R10 show glare compresses contrast outdoors. The mockups meet 4.5:1 everywhere (the self-check minimum is 6.08:1), and meta text is about 7:1 or more, because 4.5:1 is too low for a tukang reading on a site in Bandung at noon. |
| (implicit) A floating frosted nav is modern | **Contradicted.** M3 (R1) describes a bar pinned to the bottom, and PR #31 measured the frosted pill's contrast as unprovable. All screens use a docked bar. |

### 1.3 Decisions that rest on reasoning alone

- The 3-tab owner navigation (Rumah / Pesanan / Chat) with search inside Rumah. R1 allows it. Whether homeowners find search without a "Cari" tab is **untested**.
- The house as the trade menu. No source was found on illustrated menus for older users. The plain list under the house exists because this is unproven.
- Grouping the 19 posting steps into 4 named parts.
- Putting the role switch first in Akun, and the login side choice (§6).
- The account-model recommendation (§7).
- The Indonesian cultural reading of the palette (genteng roof tiles, sogan-brown batik, timber, turmeric wall paint). It is my reading of the local visual world, not a survey of users.

---

## 2. Answers to the owner's four questions

**(1) Can C be refined further?** Yes, and it was refined here. These were the weaknesses in PR #31:

- The pins covered the house and were 44 px tall.
- There was no text alternative to the picture.
- The search copy offered "las" (welding), which is not a trade.
- The availability list duplicated a list elsewhere.
- Photos were used without a licence on record.
- Meta contrast was marginal for sunlight.

All of these are fixed (§8.1). What refinement cannot fix is listed in §10.3 and §13.

**(2) What does the whole app look like in C?** 24 files covering 19 distinct screens, from first login to the deepest inner screens: login, OTP, side choice, returning login, Home, search results, worker profile, posting (first and last step), Lingkup Pekerjaan, orders, empty orders, order detail with held money, chat, completion with review, account, settings, leaderboard, and Worker Mode home. Halloween variants exist for Home, login, leaderboard and the empty state, plus one typography comparison. See §3.

**(3) Where does each feature live?** §4 maps every route, block and cross-cutting feature in the current app to a tab, screen and row in C. Nothing is silently dropped. Features that do not fit C are flagged in §4.6, and features recommended for removal are listed in §5.

**(4) Can the design be settled now, so implementation runs once?** Partly. The visual system can be settled now: tokens, type scale, radius and spacing logic, the house and mini-house language, and the screen skeletons. Three things **cannot** be settled by mockups and would cause mid-flight redesign if skipped:

- (a) A 5-person owner test of the house menu and the 3-tab nav.
- (b) The owner's decisions in §5 and §7 (remove or demote, the account model).
- (c) The ~19 posting steps, which still need screen-by-screen mockups. Only the first and last are drawn.

Settle (a) and (b) before code, and draw (c).

---

## 3. The mockup set

All files are in `mockup/directions/c-full/`. They are static HTML at 390 px and share `c.css` (all tokens and components) and `c.js` (the one source of the house, the mini house, the trade glyphs and the UI glyphs). Screenshots are in `mockup/directions/shots-c/`: `<name>-fold.png` (390 × 844) for every file and `<name>-full.png` for every file taller than 844 px. To view a file, open it in a browser at 390 px wide. The house is drawn by a plain script (`c.js`, no modules), so the files also work when opened straight from disk.

| File | Screen | Height at 390 |
|---|---|---|
| `login.html` | Phone entry, first login | 868 |
| `otp.html` | OTP, demo code shown as SIMULASI | 844 |
| `role.html` | Side choice after OTP on the first login (owner's proposal, §6) | 844 |
| `login-returning.html` | Returning login: remembered side plus "Masuk sebagai tukang" | 853 |
| `home.html` | Rumah (owner Home): the house menu, plain trade list, Posting paket, availability row | **1,186** |
| `search.html` | Worker results for Cat | 1,829 |
| `worker-profile.html` | Budi Santoso | 1,203 |
| `posting.html` | Posting, part 1 of 4: package choice | 844 |
| `posting-estimate.html` | Posting, part 4 of 4: summary and estimate | 1,286 |
| `scope.html` | Lingkup Pekerjaan with money lines, SIMULASI, approval gate | 1,334 |
| `orders.html` | Pesanan tab | 844 |
| `order-detail.html` | One order, money held, 5-step path | 1,235 |
| `chat.html` | Thread with the pinned Lingkup summary | 950 |
| `complete.html` | Completion, payout and double-blind review entry | 1,145 |
| `account.html` | Akun index: role switch first, Settings, rest, Keluar last | 889 |
| `settings.html` | Tampilan (Terang / Gelap / Kostum Halloween), Kontras tinggi, Bahasa | 844 |
| `leaderboard.html` | Peringkat tukang, Kota Bandung · Cat | 1,021 |
| `worker-home.html` | Mode Tukang Beranda: job feed, 4 tabs, arrival from the side choice | 1,285 |
| `empty.html` | Empty Pesanan: the house with its resident at the door | 844 |
| `home-halloween.html`, `login-halloween.html`, `leaderboard-halloween.html`, `empty-halloween.html` | Halloween variants | as above |
| `home-alt-font.html` | Home with Fraunces headings, for typography comparison | 1,186 |

Each screen is a moment in **one** order's life. Rina posts on Saturday 21 November 2026, agrees the Lingkup with Budi, the work runs Monday 23 and Tuesday 24, and she confirms and rates on Tuesday 24.

All data is computed from the repo, not invented:

- Rates, ratings and review counts come from `data/tukang.js`.
- Completed-job counts come from `track` (Budi: 27 + 38 + 9 = 74).
- Distances come from `lib/matching/geo.js` between kecamatan centres.
- The leaderboard comes from `lib/leaderboard.js` over `data/sample-history.js` (Budi 78, Ujang 73).
- The paint price range is `data/prices.js` p05, sampled 18 November 2026, source "demo".
- Money follows A-01, A-02, A-05, C-05, C-06 and D-07.

Remaining invented content:

- The order's free-text work items.
- The chat messages.
- The two worker-feed jobs.
- The Penilaian Pemilik "4,7 dari 3" on a feed card.

Each one is labelled as an example in context.

---

## 4. Feature placement map

Legend: **Tab** is Rumah / Pesanan / Chat (owner) or Beranda / Permintaan / Pesanan / Chat (worker). **Akun** is reached from the header avatar on every tab root. "Drawn" means a mockup file exists. "Mapped" means the location is decided, but the screen is not drawn.

### 4.1 Shell

| Current feature (file) | Where it lives in C | Status |
|---|---|---|
| Header: logo, one DEMO tag, avatar (`components/header.js`) | Tab roots: logo or tab title + DEMO + avatar. Pushed screens: back button + title + DEMO, no avatar | Drawn on every file |
| Pumpkin in the header with Halloween on | **Removed.** No character in the header, because the header is chrome | Drawn (Halloween files) |
| Language button before login | Login header, "ID" chip | Drawn `login.html` |
| Owner nav, 4 tabs Beranda / Cari / Pesanan / Chat (`bottom-nav.js`) | **3 tabs: Rumah / Pesanan / Chat.** Cari merges into Rumah (search bar, house, list). Docked, not floating | Drawn |
| Worker nav, 4 tabs Beranda / Permintaan / Pesanan / Chat | Unchanged, 4 tabs (Keputusan §3.5). Docked | Drawn `worker-home.html` |
| Nav badges (Pesanan count, Chat unread) | Same, red #B91C1C pill, white number (6.47:1) | Drawn |
| Rule: nav visibility | **New rule:** the bar shows on tab roots only (Rumah, Pesanan, Chat list, worker tabs). Every pushed screen has a back button and, if it has a decision, a sticky action bar | Drawn |

### 4.2 Owner screens

| Current route / block | C location | Status |
|---|---|---|
| Login gate, phone step (`pages/login.js`) | `login.html` | Drawn |
| OTP step: SIMULASI code 123456, countdown, attempts, lock, change number, resend, warning | `otp.html` | Drawn. The error and lock states are mapped, not drawn |
| Login "two doors" (design.md, never built) | Replaced by the **side choice** `role.html` and the returning login `login-returning.html` | Drawn |
| Home greeting + lead | Rumah: greeting + "Rumah di {district}, {city}" | Drawn |
| Home search bar | Rumah, under the greeting, one line, copy "Cari: plafon bocor, cat dinding…" | Drawn |
| Home hero (painter photo, "Tukang ke rumahmu", Posting Paket) | **The house is the hero.** "Tukang ke rumahmu" moved to the login title. The button sits under the trade list: "Posting paket pekerjaan" | Drawn |
| Draft card (only with a draft) | Rumah, directly above the house, replacing nothing (it is conditional) | Mapped |
| Tersedia Hari Ini (Stories row, 8 tukang) | Rumah: **one row** "8 tukang tersedia, hari ini, dekat rumah" that opens search. The faces and rings are removed | Drawn |
| Trade grid "Pilih jenis pekerjaan" | **The house** (6 labelled pins) + **the plain list** under it, same 6 trades, same targets | Drawn |
| Protection card "Dana ditahan sampai selesai" | **Moved off Home** to: `scope.html` money block (where money is asked), `order-detail.html` "Uang ditahan", and the Akun row "Cara uang Anda dilindungi" | Drawn |
| Owner leaderboard card | **Moved off Home** to Akun > "Peringkat tukang" → `leaderboard.html`, and the rank tag on `worker-profile.html` | Drawn |
| "Tukang di sekitar Anda" (5 cards, 4 repeat Tersedia) | **Removed from Home.** The full list is `search.html` | Drawn |
| Footnote "bukan kontraktor" | Rumah footnote (kept, it has a legal job) | Drawn |
| Cari page (`pages/search.js`): lead, draft, entry card, form, trade chips, 7 date chips, holiday notice, count line, match list (pos. 1 "Disarankan", pos. 3 exploration), empty state | `search.html`: mini house + trade title replaces the trade chips (you arrive from a part of the house), date chips, count line with "max 5, Anda yang memilih", 5 cards, "Belum cocok?" → posting. The holiday notice appears above the count when a date is a holiday | Drawn (holiday and empty mapped) |
| Match card: plate label, kecamatan + km, rate range, rate light, "Pilih" | Worker card: name, trade, rating **with** completed jobs, kecamatan + city **with** km, day rate **with** a source line and the rate-light tag. The whole card opens the profile. The separate "Pilih" is dropped from the list, because booking happens on the profile | Drawn |
| Worker profile (`pages/worker.js`): hero, tags, barred line, rating, price card (rate, hours, overtime, holiday), skills, area, portfolio, references, verification, protection card, sticky CTA | `worker-profile.html`, same blocks in that order. The protection card is removed (it lives on scope). The barred line and holiday rate are mapped | Drawn |
| Posting wizard (`pages/post.js`), 19 steps + discard sheet + sticky "Lanjut" | **4 named parts** in the progress bar: Pekerjaan (package, reno test, trade, job, type, photo) / Ukuran (room, floor, size, condition, material, design) / Waktu & tempat (pay, team, schedule, time, access, location, meals, survey) / Periksa (review). `posting.html` = package, `posting-estimate.html` = review | 2 of ~19 drawn. **The rest must be drawn before implementation** |
| Posting "Mulai dari nol" → redirect | Link on `posting.html` | Drawn (link) |
| Posting job step "Listrik mati" → power-out | **Flagged §4.6.** Proposed: an emergency row on Rumah under the trade list, "Listrik mati?" | Mapped |
| Redirect page (`pages/redirect.js`) | Unchanged pushed screen from posting | Mapped |
| Power-out page (`pages/power-out.js`) | Pushed screen, see §4.6 | Mapped |
| Posted job (`pages/posted.js`): success, summary, mismatch box, survey box, "Saya bisa" list, simulate replies | Pesanan card "Plafon bocor di kamar · 2 tukang bilang Saya bisa" → posted screen | Mapped (card drawn in `orders.html`) |
| Book (`pages/book.js`): question line, scope card with price rows, offer "Tawar harga", bypass warning, sticky "Ya, pesan" | Merged into `scope.html`: the money lines + bypass warning + approval gate. "Tawar harga" is a row on the profile CTA sheet | Drawn (offer mapped) |
| Order screen (`pages/booking.js`): decision card (quiz gate, tukang gate, deposit, change-order decision, materials decision, payout failed, work card, ended card), chat, "Pilihan lain" | `order-detail.html`: state, one decision or "Tidak ada yang perlu diputuskan", money path, "Pilihan lain" rows (Lingkup, perubahan, laporkan, batalkan). The quiz gate is on `scope.html` ("Jawab 3 pertanyaan") | Drawn (in-progress state). Other decision states mapped |
| Escrow (`pages/escrow.js`): stepper, money rows, stages, ledger, audit log, mediator card, cash warning, payout-failure toggle | **Merged into order detail.** The stepper becomes 5 plain steps. Ledger and audit go behind "Rincian uang". The mediator card and payout-failure toggle are **removed from the user app** (§5.3) | Drawn |
| Complete (`pages/complete.js`): before photos, start, stage proof, after photos, same-angle, checklist, submit, dispute, frozen, resolved, paid, handover, retention, review button | `complete.html` draws the PAID state: payout, retention, handover record (photo pair, checklist), review entry. The other states are mapped onto the same screen | Drawn (one state) |
| Review (`pages/review.js`): blind status, stars, text, Penilaian Pemilik (tukang → owner) | Owner side: inside `complete.html`. Tukang side: the same component in Worker Mode | Drawn (owner side) |
| Pesanan (`pages/orders.js`): empty state, notifications card, posted job cards, order cards | `orders.html` with filters Berjalan / Selesai / Batal, a notification row, and cards with a mini house + next step. Empty: `empty.html` | Drawn |
| Chat list + thread (`pages/chat.js`): BETA tag, head card, pinned scope, materials countdown, bypass warning, filter note, masked messages, simulated reply, composer | `chat.html` thread: pinned Lingkup, masked message + filter warning with SIMULASI, composer (photo, text, send). The **BETA tag is removed** (§5.3). The chat list is mapped as the Chat tab root | Thread drawn, list mapped |
| Akun (`pages/account.js`): role card + switch sheet, profile (owner identity, history, ratings given / tukang picker, identity, ladder, team, verification, BPJS, portfolio, references), reputation card, menu (Penghasilan, Peringkat, Pengaturan), Tentang, phone, session, Keluar + sheet | `account.html` index: **role switch first**, Pengaturan, Riwayat pekerjaan, Penilaian Pemilik, Peringkat tukang, Cara uang Anda dilindungi, Akun dan keamanan, Bantuan dan tentang, Keluar last. Long sections are sub-pages (as PR #30) | Drawn |
| Settings (`pages/settings.js`): Tema (Violet / Navy / Kontras Tinggi), Tampilan (Terang / Gelap), Bahasa, Halloween switch with a peeking cat | `settings.html`: Tampilan (Terang / Gelap / Kostum Halloween), Aksesibilitas (Kontras tinggi switch), Bahasa (Indonesia / English). **Violet and Navy removed. No cat on the control** | Drawn |
| Leaderboard (`pages/leaderboard.js`): city and skill chips, rows with score, expand to 5 components, meaning card | `leaderboard.html`, same content, with trade glyphs on the skill chips | Drawn |

### 4.3 Worker Mode

| Current feature | C location | Status |
|---|---|---|
| Worker Home today: greeting, own card, availability card + Libur switch, earnings card, rank card, "Lihat profil saya" | **Changed to the Keputusan §3.5 job feed.** `worker-home.html`: one status row (Tersedia automatic, Libur switch), "Pekerjaan di dekatmu" feed with 15-element cards and "Saya bisa" / "Tidak cocok". Earnings → Akun row "Penghasilan". Rank → Akun row "Peringkatmu". Own profile → Akun | Drawn |
| Permintaan (`pages/requests.js`): off state, count, "Saya bisa n/10", job rows, "Saya bisa", "Tidak cocok" + reasons | **Split by the Final.** The open job feed moves to Beranda (§3.5). Permintaan holds **direct bookings** (a homeowner booked this tukang from his profile). The n/10 counter moves to the feed header | Mapped |
| Earnings (`pages/earnings.js`): month hero, arrows, calendar, day sheet, paid jobs, deductions, total | Akun (worker) > "Penghasilan" | Mapped |
| Tukang profile in Akun (`components/tukang-profile.js`), demo tukang picker | Akun (worker) > "Profil saya". The demo picker moves to the demo panel (§5.3) | Mapped |
| Strikes / standing | **No screen exists today.** Proposed: Akun (worker) > "Catatan peringatan" (strike = recorded warning), with appeal | Flagged §5.2 |

### 4.4 Cross-cutting

| Feature | C location |
|---|---|
| OTP simulation (`lib/auth.js`, code 123456) | `otp.html`, one SIMULASI line with the code |
| Role switch (`lib/store.js setRole`) | Akun first row, **plus** the login side choice (§6) |
| i18n ID/EN | Login chip + Settings > Bahasa. All mockup strings are Indonesian. English strings are listed as needed in §11 |
| Theme system (`lib/theme.js`, 4 palettes × 2 modes) | Terang / Gelap / Kostum Halloween + Kontras tinggi as an accessibility switch |
| Halloween layer (default ON today) | **Default OFF**, switched on in Settings. Residents live only where the house is drawn (§8.6) |
| DEMO marker | One per screen, in the header (self-checked) |
| SIMULASI labels | OTP, money blocks (scope, order detail, complete, orders card), chat filter, portfolio, leaderboard |
| Escrow states (`lib/escrow/*`) | Order detail 5-step path; full state list behind "Rincian uang" |
| Notifications (`lib/notify.js`) | One row at the top of Pesanan + nav badges |
| Photos (`lib/photo.js`) | Posting photo step, complete, chat |
| Interest "Saya bisa" (max 10/day) | Worker feed |
| Availability (JK-04) | Worker status row; owner sees "Tersedia" on the profile and the count on Rumah |
| Holidays | Search notice, worker profile holiday rate |
| Plain-language glossary (`explainLayers`) | Built into the copy: "uang ditahan", "uang muka", "uang jaminan", "Lingkup Pekerjaan" (§11) |
| Service worker / offline | No visual change |

### 4.5 What moved off Home, and its new home

| Removed from Home | New home |
|---|---|
| Protection card | `scope.html` money block; `order-detail.html` "Uang ditahan"; Akun > "Cara uang Anda dilindungi" |
| Owner leaderboard card | Akun > "Peringkat tukang" → `leaderboard.html`; rank tag on the worker profile |
| "Tukang di sekitar Anda" list | `search.html` |
| Stories rings with faces | One availability row → `search.html` |
| Hero photo `tukang-3.jpg` | Removed (no licence on record, `assets/photos/PROVENANCE.md`) |
| Header pumpkin | Removed |

### 4.6 Features that do not fit C (flagged, not dropped)

1. **A seventh trade.** Certified electrical work (Keputusan §1.16, power-out Tier 2) has no part in the house, and the house has 6 parts drawn for 6 trades. **Warning:** each new trade requires redrawing the house. Proposal: electricity is not a "part" but an emergency, so it gets the "Listrik mati?" row under the list. If a seventh regular trade comes (plumbing is the obvious one), the house must gain a bathroom, and that is real illustration work.
2. **Power-out today is 3 levels deep** (posting > job step > "Listrik mati"). An emergency cannot live there. C does not solve this by itself; the Rumah row is a proposal.
3. **Renovasi** changes rooms, not one part of the house. The house menu is a poor entry for it. Renovasi is reached from "Posting paket" (package choice), not from the house.
4. **Large text (200%).** The pins are absolutely positioned and will collide. At large text sizes the house must hide its pins and leave only the plain list. That mode is specified here but not drawn.
5. **Worker Mode has no house.** The tukang side uses the mini house on job cards, but its home is a feed. The house is the owner's metaphor, and C does not give the tukang an equivalent.

---

## 5. Deep feature audit

This section reports problems first. A "warning" means the feature can hurt users, trust or the demo. Each feature gets a recommendation: keep, demote or remove. The owner decides.

### 5.1 Reconciliation with the admin's count

The admin counts **10 page modules and 9 routes**. `main` at `de3bc6d` has **20 page modules** (`pages/*.js`) and **19 routes** plus the login gate (`lib/router.js`, `PAGES`).

| Difference | Fact on main |
|---|---|
| "Guided posting 'book'" | Wrong module. Posting is `pages/post.js` (`#/post`). `pages/book.js` (`#/book/:id`) is the booking confirmation with the price rows and the "Tawar harga" offer |
| "Booking/money" as one | Three pages: `book.js` (confirm), `booking.js` (order screen and decisions) and `escrow.js` (money) |
| Leaderboard as a sub-view | Its own route `#/leaderboard` (`pages/leaderboard.js`) |
| Worker earnings as a sub-view | Its own route `#/earnings` (`pages/earnings.js`) |
| Power-out as a sub-view | Its own route `#/power-out` (`pages/power-out.js`) |
| Completion + review as a sub-view | Two routes: `#/complete/:id` and `#/review/:id` |
| Escrow states as a sub-view | Route `#/escrow/:id`; the states are in `lib/escrow/` |
| Missing from the admin list | `posted.js` (`#/posted/:id`), `redirect.js` (`#/redirect/:id`), `requests.js` (worker Permintaan), `#/settings` is a separate page (admin lists it, OK) |
| Account sub-pages | Only on the unmerged PR #30 branch (`feat/design-audit`, `#/account/<section>`). Not on main |
| Cross-cutting list | Matches, with additions not in the admin list: notifications, chat filter, plain-language glossary layer, holiday calendar, service worker |

### 5.2 Criticism of the feature set

**Duplicated features.** Every case found:

1. **The same workers twice on Home:** Tersedia Hari Ini and "Tukang di sekitar Anda" (4 of 5 overlap). *Fixed in C.*
2. **The protection promise in 4 places:** Home card, worker profile card, the book question line ("Dana ditahan sampai pekerjaan selesai") and the escrow page. **Warning:** repetition makes a promise read as marketing. *C keeps it in 2 places where money is asked, plus one Akun explainer.*
3. **The leaderboard in 4 places:** Home owner card, Akun menu, worker Home rank card and the worker profile tag. *C: Akun row + profile tag.*
4. **Four entries to search:** Home search bar, Cari tab, Home "Lihat semua" and the trade grid. *C: the search bar, the house/list and the availability row. Three remain, and that is a deliberate choice for a primary task.*
5. **Three trade pickers:** Home grid, Cari chips and posting trade step. *C keeps the house/list (start) and the posting step (detail), and replaces the search chips with the arrival trade.*
6. **The draft card on both Home and Cari.** *Recommend: Home only.*
7. **Order state and money rows on three screens** (`booking.js`, `escrow.js`, `complete.js`), plus a nested scope card inside each Pesanan card. **Warning:** three versions of "how much is held" can drift apart. *C: one order-detail screen, one money path.*
8. **The posting summary twice:** the review step and `posted.js`, each with the AHSP breakdown. *Recommend: the posted screen links to the summary instead of repeating it.*
9. **Halloween toggle in two places** (design.md: Settings and the Akun drawer). *C: Settings only.*
10. **The Tukang profile twice:** owner view `worker.js` and own view in Akun. *Acceptable, because the two have different jobs, but the blocks must come from one component.*
11. **Reputation card + Penilaian Pemilik + ratings given**, three owner-reputation views in Akun. *Recommend: one row "Penilaian Pemilik".*

**Orphans: features no normal flow reaches, or that reach the wrong person.**

- **The mediator card** (Release / Split / Refund) on the user escrow screen. This is a back-office decision shown to the parties. **Warning: trust.** A homeowner seeing "Release / Split / Refund" may think they can decide a dispute. **Remove** from the user app and put it in a demo control panel.
- **The payout-failure toggle, "Simulasikan balasan tukang" and the demo tukang picker.** Demo controls are mixed into user screens. **Warning: demo clarity.** A judge cannot tell product from rig. **Demote** all of them to one "Panel demo" reached from the DEMO badge.
- **The ledger with idempotency keys and the audit log** on the escrow "Rincian" layer. These are engineering artefacts. **Demote** to the demo panel. Users get the 5-step path and the money rows.
- **`strikes.demotionOf` has no UI, and there is no screen where a tukang sees his own strikes.** A tukang can be barred (worker profile barred line) without seeing why. **Warning: fairness and trust**, and it conflicts with the appeal path in Keputusan §3.7. **Add**: Akun (worker) > "Catatan peringatan".
- **Chat always sends as "owner", even in Worker Mode** (inventory finding). **Bug.** It must be fixed before any demo of Worker Mode chat.
- **Power-out is 3 levels deep** (§4.6). **Warning:** an emergency feature nobody finds.
- **Notifications only on a Pesanan card.** There is no badge-to-notification path. *C: a top row on Pesanan; acceptable for the demo.*

**Features that should not exist, or have no decided rule.**

- **4 palettes × 2 modes (Violet, Navy, High Contrast as a theme).** There is no Keputusan rule for palettes. **Remove** Violet and Navy, and turn high contrast into an accessibility switch.
- **Halloween ON by default** (`lib/theme.js`). **Warning:** a first-time user meets a costume before the product. **Default OFF**, and the owner switches it on for the contest.
- **The BETA tag on Chat.** Keputusan has no BETA rule (0 occurrences). Chat is core to the escrow trust flow, and "BETA" tells users not to trust it. **Remove**, and keep SIMULASI on the filter behaviour only.
- **8 animations** in design.md. There is no product rule behind them. **Demote:** keep at most the ghost peek (new message) and the bat (tab switch), and test the rest for distraction.
- **Survey fee (Rp50.000).** Keputusan F-09 is provisional, so it is decided. **Keep**, but **warning:** in the demo it is a money step before any tukang is seen. It must be clearly SIMULASI.
- **The owner comprehension quiz (3 questions) before the deposit** is decided (Keputusan §2.3 step 1, §3.1). **Keep.** Problem: it adds friction at the most sensitive moment. *C makes it the explicit decision on `scope.html` ("Jawab 3 pertanyaan") with "Minta dijelaskan manusia" beside it. The earlier draft of this mockup missed it (§10).*

**Features in the wrong place.**

- **The worker job feed on Permintaan** instead of Beranda. This **contradicts Keputusan §3.5**, which says Beranda is the job feed and Permintaan is incoming direct bookings. *C follows the Final. Implementation must move it.*
- **Earnings card and rank card on worker Home.** §3.5 moves earnings to the drawer. *C: Akun rows.*
- **The protection message on Home**, far from money. *Moved.*
- **The leaderboard on owner Home.** Choosing a tukang already shows the rank tag. *Moved.*

**Missing features a home-services app should have.** Checked against the Final.

| Missing | In the Final? | Note |
|---|---|---|
| "Pesan lagi" (re-book the same tukang) | Yes (§3.7, S-33) | Not built. Without it, the off-app bypass the Final fears becomes the easiest path |
| Waitlist + reopening date | Yes (§3.5, E-04) | Not built |
| "Tukang kembali tanggal X" when the only worker is on leave | Yes (§3.5) | Not built; search shows nothing instead |
| Auto-match for urgent jobs | Yes (§3.5) | Not built |
| GPS check-in / check-out per team member | Yes (§3.6) | Not built; helper payouts depend on it |
| Kenek receipt + "Upah saya dipotong" | Yes (§3.6) | Not built |
| Report "Tukang meminta DP di luar aplikasi" | Yes (§3.7) | Not built; C maps it to order detail > "Laporkan masalah" |
| Dana Darurat | Yes (10 mentions) | Not built |
| Account recovery for a lost phone | Yes (§3.15) | Not built; mapped to Akun > "Akun dan keamanan" |
| "MyTukang tidak pernah meminta OTP" on login | Yes (§3.14) | **Drawn** in `otp.html` |
| Voice note on the Scope, regional glossary | Yes (§3.27 Field Conditions) | Not built |
| Favourites | No decided rule | Not recommended: "Pesan lagi" covers the need |

### 5.3 Every feature: user, flow, what breaks if removed, recommendation

Problems are listed first. **W** marks a warning.

| Feature | Who, in which flow | Problems first | What breaks if removed | Recommendation |
|---|---|---|---|---|
| OTP login + demo code | Everyone, entry | The code shown on screen teaches that codes are shown, which is a phishing habit. Mitigated by the warning line | No entry | **Keep** |
| Side choice at login | Everyone, first login | One more screen on first run (§6) | Nothing; Akun still switches | **Keep** (owner's proposal, §6) |
| Owner Home house menu | Owner, start a job | **W** Unproven for older users; pins cover parts of the drawing; 200% text breaks it | The C identity | **Keep with the plain list**, test before code |
| Search results (max 5) | Owner, choose | Cards are tall (5 cards = 1,829 px), because every fact is mandatory | Choosing | **Keep** |
| Rate light | Owner and worker, price | **W** The demo daily rates (Rp170.000–Rp340.000) are judged against a seed-tukang median, while the Final's seed median is Rp140.000 (AD-06). Against Rp140.000, Ade's Rp340.000 is 243%, which is above the 200% the Final allows. Data and rule disagree | Price fairness | **Keep**, and **fix the data or the median source before the demo** |
| Source line on the daily rate | Owner | **W** `data/tukang.js` has **no rate date**. The mockups say "dibaca 21 Nov 2026" (read date), not a sample date | Honesty of prices | **Keep**, and add `rateUpdatedAt` to the data |
| Worker profile | Owner | Portfolio photos have no licence (PROVENANCE) | Trust | **Keep**, with placeholders until photos are cleared |
| Posting wizard, 19 steps | Owner | **W** 19 steps is long for one job. Part grouping helps the feel, not the count | Estimates, scope | **Keep, audit each step** against "does a rule need it?" |
| Survey before booking | Owner, Renovasi or "Tidak tahu" | **W** Money before seeing a tukang | F-09 | **Keep**, SIMULASI |
| Redirect page | Owner, out-of-scope | Dead end by design | Honest refusal | **Keep** |
| Power-out page | Owner, emergency | **W** Unreachable in practice | §1.16 Tier 2 | **Keep, move the entry to Rumah** |
| Lingkup + quiz gate | Both, before money | Friction | §3.1 gate | **Keep** |
| "Tawar harga" offer | Owner | Invites haggling down to the 70% floor; the rate light already shows fair bands | D-01..D-06 negotiation | **Demote** to a row, not a step |
| Order detail + escrow merge | Both | — | — | **Keep (merged)** |
| Mediator card in the user app | Nobody legitimately | **W** Trust confusion | Nothing for users | **Remove** to the demo panel |
| Ledger + idempotency keys + audit log | Nobody (users) | Noise | Nothing for users | **Demote** to the demo panel |
| Payout-failure toggle, simulate replies, demo tukang picker | Demo operator | **W** A judge cannot tell rig from product | Demo scripting | **Demote** to one demo panel behind the DEMO badge |
| Change order | Both, during work | Complex form (AHSP item or days, minutes, photos) | §3.x change rules | **Keep** |
| Materials decision + Channel A/B/C | Both | Three channels is a lot to explain | §3.19 | **Keep** |
| Complete + handover | Both | Many states on one route | Payout | **Keep** |
| Double-blind review + Penilaian Pemilik | Both | — | §3.4 | **Keep** |
| Chat + filter | Both | **W** BETA tag; sender bug in Worker Mode | Coordination, anti-bypass | **Keep, remove BETA, fix the sender** |
| Leaderboard | Both | **W** With 2 ranked tukang per board in the demo it looks empty; "Tukang Baru" start score 50 is opaque | E-22 fairness | **Demote** to Akun (done) |
| Earnings calendar | Worker | — | Worker trust in pay | **Keep** in Akun |
| Worker availability (Libur) | Worker | — | JK-04 | **Keep** |
| Palettes Violet / Navy | Nobody needs them | No rule | Nothing | **Remove** |
| Halloween layer | Everyone, seasonal | **W** Default ON today | The Costume Contest entry | **Keep, default OFF** |
| BETA tag | Everyone | **W** Undermines trust | Nothing | **Remove** |
| Notifications card | Both | Only on Pesanan | Order awareness | **Keep** as a row |
| 8 animations | Everyone | Distraction risk, no rule | Nothing | **Demote** to 2 |

---

## 6. Login side choice: evaluation of the owner's proposal

**What is drawn.** `otp.html` → `role.html` on the **first** login. The question "Anda masuk sebagai siapa?" has two 96 px options, each with a one-line description: "Saya mencari tukang" and "Saya tukang". The lead line says plainly: "Satu akun bisa dua-duanya". Later logins use `login-returning.html`, which remembers the side and has a visible "Masuk sebagai tukang" button and no repeated question. `worker-home.html` opens with the line "Anda masuk sebagai tukang. Pindah ke pencari tukang". The Akun switch stays as the first row of `account.html`.

**Problems first.**

- **First-run friction:** one more screen before anything useful. For a homeowner who only hires, it is a question about something they never need.
- **Wrong mental model risk:** "masuk sebagai" can read as "register as", which suggests two accounts. The lead line and the Akun wording ("Akun yang sama") counter this, but that is copy against habit and needs a test.
- **Shared phones:** a family phone used by a tukang father and a hiring mother enters the last-used side. The next person may act on the wrong side without noticing. The arrival line on worker-home mitigates this, and an equivalent line on owner Rumah is needed (not drawn).
- **Two entry points** (login and Akun) mean two places to keep consistent. That is acceptable, because both call one function (`setRole`).
- **Risk for tukang with two numbers:** none from the choice itself. The risk is in the account model (§7).

**Benefits second.**

- First-run clarity: the two-sided nature of MyTukang is explained in one screen.
- Demo: a judge sees in under 10 seconds that both sides exist, and can enter the worker side without finding Akun.
- Returning users are not asked again.

**Recommendation:** **adopt**, with three conditions:

1. Remember the side per device, not per account.
2. Show the arrival line on both sides for the first 3 sessions after a switch.
3. Never use the words "daftar sebagai" (register as).

---

## 7. The account model: evaluation

**Current model.** One phone number = one account, holding both roles. Reputation is separated per role, and data is isolated per role. Sources: `.kiro/steering/structure.md` entity 1; Keputusan §3.16 (PDP Law and data): "One phone number = one homeowner account. One NIK = one worker account"; S-07: "1 phone number + 1 bank/e-wallet account = 1 account". Per-role isolation is implemented (`lib/store.js` storage per role) and tested end to end (`tests/browser-check.mjs`, role switch in both directions, id + en).

**Problems with the current model first.**

- **A worker with two numbers can hold two worker identities**, unless NIK is enforced at worker verification. The Final already says one NIK = one worker account, so the **NIK, not the phone, is the real anchor for workers**. The phone anchor is weaker than the docs suggest.
- **A family sharing one phone** gets one homeowner account for the household. The reputation of one person attaches to another.
- **A banned homeowner who is also a tukang:** with a shared account, a homeowner strike and a worker strike sit on one identity. The Final keeps reputation separate per role, but does a homeowner ban suspend Worker Mode? The Final does not say. **Gap: needs an owner decision.**

**Strongest case for the current model.** One identity anchors the anti-fraud rules:

- S-07 ban evasion: a restricted user cannot re-register with the same number or bank account.
- Farming: the pair cap of 3 jobs per homeowner–tukang pair per 90 days can detect a person hiring themselves, because both roles are one account.
- Escrow trust: the payout whitelist and step-up OTP protect one account.

It also matches real behaviour: tukang hire other tukang (a mason hires an electrician at home).

**Alternatives.**

| Model | Anti-fraud (ban evasion, farming, escrow) | Real behaviour (worker who hires, family phone, two numbers) | Mental model (elderly owner / worker) | Demo (judge, < 3 min) | Build cost |
|---|---|---|---|---|---|
| **Current: one account, two roles** | Strongest. Self-hiring is visible inside one account. Ban evasion is blocked by the phone, bank and NIK keys | Good for a worker who hires. Weak for family phones | Owner: simple if they never switch. Worker: "same account" is clear | Good, with the side choice | 0 (built and tested) |
| **(a) Separate accounts per role** (register twice) | Weaker. Self-hiring becomes two accounts that must be linked by NIK or bank to be caught. Ban evasion by registering the other side | Worker who hires: two logins on one phone. Two numbers become easier | Clear separation, but two passwords or OTPs for one person | Judge must log in twice | High: amends §3.16 and S-07, invalidates the per-role isolation work and its tests |
| **(b) One account, side chosen at registration, extendable later** | Same as current (one identity) | Same as current; extension is a deliberate step ("Tambah Mode Tukang"), with KTP/NIK at that step | Clearest for elderly owners: they never see the worker side until they ask | Judge needs the demo account with both sides enabled | Low: a flag per account plus an "add side" flow; no Final number changes, but it amends the wording that every account "holds both roles" |
| **(c) Two separate apps** (Gojek consumer / partner) | Strong if both apps share one identity backend; otherwise as (a) | Worker who hires installs both | Clearest per app | **Bad for a demo:** two installs, two logins | Very high: two builds, two stores |

**For a real launch versus the demo.** (c) is reasonable at scale (Gojek does it) but wrong for a demo and a first city. (a) weakens the Final's anti-fraud anchor. (b) keeps the anchor and removes the worker side from elderly homeowners who will never use it.

**Recommendation: (b), one account with the side chosen at first login and the other side added deliberately.** It keeps every anti-fraud property of the current model, and it fits the drawn side choice (§6): the first choice enables one side, and "Saya tukang" later triggers worker verification (KTP/NIK, payout account).

**Cost of changing:**

- It amends the wording of `structure.md` entity 1 ("two roles" → "one or two sides").
- It needs an owner decision on whether §3.16 implies both roles by default.
- It adds one decision the Final lacks: does a ban on one side suspend the other? I recommend yes for fraud strikes and no for service strikes. The owner decides.
- It invalidates nothing shipped. Per-role isolation stays as it is. The role switch gains a guard ("Mode Tukang belum aktif, aktifkan?").

The owner authored the Final and is the only one who can amend it.

---

## 8. Design system: what was refined, tokens, contrast, type

### 8.1 What was refined from PR #31, and why

| Refinement | Why |
|---|---|
| Title and hint moved **above** the house; "Apa yang perlu dikerjakan?" + "Ketuk bagian rumah, atau pilih dari daftar." | The PR #31 title sat on the illustration and competed with it. Learnability: the instruction comes before the picture |
| Pins are text-only labels, **48 px** real boxes, 8 px or more apart | R2. The icon circles made pins wide enough to hide the parts they named |
| A **plain 2 × 3 list** of the same 6 trades under the house, each with a plain part name (Plafon · langit-langit, Cat · dinding …) | Nobody is forced to decode the picture; screen readers and 200% text get a real list |
| House re-laid out: toolbox shelf moved, brick wall shortened, attic window added (the ghost's home), roof lines clipped to the roof | Each pin sits on its part; the ghost needed a home that is not a pin |
| Painted wall **mint #C9E2DC → turmeric ochre #E8C98F** | Mint read as an imported Scandinavian pastel. Turmeric/ochre wall paint is common in Indonesian houses and keeps the wall distinct from the cream page |
| Availability: face stack of initials → one row with a person glyph | Initial circles posing as faces were placeholder-looking (harsh review) |
| No photos anywhere; drawn placeholders labelled with what they hold | `PROVENANCE.md` records no licence or consent |
| Search copy without "las" (welding) | Not one of the 6 trades: a promise the app cannot keep |
| One **mini house** glyph that marks which part of the house a job is in, on every job surface | Carries C's language into inner screens (§9.1) |
| Docked bars, 3 owner tabs / 4 worker tabs, nav only on tab roots | R1; one visibility rule instead of per-screen choices |
| Meta, hairline, control-edge and page colours deepened | R9, R10 (§8.2) |
| House panel radius 28 → **24** | One radius logic: every surface is 24 |

### 8.2 Tokens and measured contrast

All ratios were measured with `lib/contrast.js`, WCAG 2.x, rounded down.

**Daily (Terang)**

| Token | Before (PR #31) | After | Pair | Ratio before | Ratio after |
|---|---|---|---|---|---|
| `--bg` cream | #FBF6EE | **#F6EEE1** | white sheet on bg (separation) | 1.08 | 1.15 |
| `--text` warm ink | #1C1917 | **#1F1A17** | text on bg | 16.25 | 14.97 |
| `--meta` | #57534E | **#4E4741** | meta on bg / on white / on sunk | 7.09 | 7.92 / 9.12 / 7.13 |
| `--brand` terracotta | #A3461F | #A3461F (kept) | white on brand (buttons) | 6.08 | 6.08 |
| `--brand-text` | (n/a) | **#8A3A18** | on bg / on white / on brand-soft | n/a | 6.76 / 7.78 / 6.25 |
| `--line` hairline | #E6DCCD | **#D3C2A9** | on white (decorative) | ~1.4 | 1.74 |
| `--edge` control outline | (n/a) | **#927E62** | on white / on bg (WCAG 1.4.11 needs 3:1) | n/a | 3.90 / 3.39 |
| `--sunk` | (n/a) | #EDE2D1 | meta on sunk | n/a | 7.13 |
| status warn / ok / bad | — | #78350F on #FEF3C7 / #14532D on #DCFCE7 / #7F1D1D on #FEE2E2 | | | 8.15 / 8.30 / 8.20 |
| badge | — | white on #B91C1C | | | 6.47 |

The text change is from #1C1917 to #1F1A17 together with the bg change; it is warmer, and 14.97:1 is still well above any floor.

**Halloween (Rumah Hantu)**

| Pair | Ratio |
|---|---|
| text #F8F1E7 on bg #130E0C | 17.09 |
| meta #CFC3B4 on bg / on sheet #1E1714 / on night sky #1B1530 | 11.06 / 10.20 / 10.13 |
| button text #1A0D03 on pumpkin #F97316 | 6.79 |
| brand-text #FB923C on bg / on sheet | 8.47 / 7.81 |
| control edge #7A6858 on sheet / on bg | 3.32 / 3.60 |
| warn #FCD34D on #3A2A06 | 9.62 |

The self-check minimum on any visible text across all 24 files is **6.08:1** (white on terracotta button).

### 8.3 Colour for Indonesia

- **Sunlight on cheap screens.** Under glare, the first things lost are the low-ratio separations, not body text. Changes (before → after): meta 7.11 → 7.92; card-on-page separation 1.08 → 1.15; hairlines 1.42 → 1.74; a new 3.9:1 edge for controls (fields, chips, outline buttons, switch track). Terracotta was kept: white on it is 6.08:1, and it does not wash out the way a pale orange would. *Not changed:* white sheets on cream remain a soft separation (1.15:1). Each sheet still holds its own high-contrast content, so nothing depends on the sheet edge. This is a known weakness in direct sun.
- **Culture.** The house is the asset. Terracotta is the colour of **genteng** roof tiles on Javanese and Sundanese houses. The brick is the exposed bata merah of houses under construction. The wood is jati/timber. The ochre wall is turmeric-tone wall paint. Warm browns sit near **sogan**, the brown of classic batik. The one imported pastel (mint wall) was removed. The light-blue glass stays, because glass is that colour.
- **Colour in the competitive field (context, not a constraint).** Green belongs mostly to Gojek, Grab and Tokopedia, blue to the banks and DANA, and orange to Shopee (#EE4D2D). C's terracotta is darker and browner than Shopee orange (luminance contrast with white 6.08 vs 3.66), and on a cream page it reads as earth, not as a sale banner. The **Halloween pumpkin #F97316 is close to Shopee's orange**. It is kept by fit: it is the colour of a pumpkin, it gives 6.79:1 with dark text, and the costume is seasonal. The similarity is noted here and was not avoided.
- **Verdict.** Cream and terracotta are right for the target, judged by fit: sunlight legibility after the deepening, local material resonance and clear meaning (terracotta = act, ink = selected, green = available/OK, red = problem). The values changed are listed above.

### 8.4 Typography

**Decision: keep Plus Jakarta Sans 700 (headings, buttons, prices, names) + Inter 500 (body).** Compare `home.html` with `home-alt-font.html`.

Problems with the current pairing:

- Plus Jakarta Sans is geometric and slightly cool, so it does not add warmth by itself.
- Two sans faces are close in feel; the hierarchy depends on size and weight.

Why it stays:

- It is an **Indonesian** typeface, made by an Indonesian foundry for Jakarta's public identity (R5). That is the strongest local claim any typeface here can make.
- Its round, open forms suit the pill shapes.
- The figures are clear for prices (Rp230.000).
- It is already self-hosted, so there is zero new weight.

The warmth in C comes from the house and the palette, not from the letters.

The one alternative, **Fraunces 700** (R6), was rendered in `home-alt-font.html`. It is warmer, but it pushes C into retro-Cooper "cosy café" territory. Combined with cream and terracotta, that is exactly the template recipe flagged in R12. Its wonky shapes also make prices and the nav labels read like a menu board. **Rejected**, and the file is kept for the owner's eye test.

Floors met in all files: headings, buttons and prices at 700; body and meta at 500; minimum 12 px; greeting and screen titles 28 px; card titles 20 px; body 16 px; sentence case everywhere.

### 8.5 The type, radius and spacing scales

- **Type:** 28 (screen title) / 20 (card title, big money) / 17 (button, name, price) / 16 (body) / 15 (control labels: pins, chips, links) / 14 (meta, nav labels) / 12 (small: badges, timestamps, source lines). Nothing else is used (checked, §9.5).
- **Radius:** 999 px for anything tappable that is a pill; 24 px for surfaces; 12 px for things inside a surface; circles (50%) only for people and round icon buttons.
- **Spacing:** 4 / 8 / 12 / 16 / 24 px only (checked).

### 8.6 Halloween rules in C

- Default OFF.
- The house is haunted, and each resident has **one home**: moon (sky, top left), bats (over the chimney), ghost (attic window), black cat (roof, where the ginger house cat lives by day), cobweb (the eave corner), pumpkin (the ground, right).
- In the empty state, the residents **gather at the door** (the brief's empty state).
- Where the house is not drawn (leaderboard, inner screens), there are **no residents**. Only the night palette changes. This keeps characters from becoming stickers.
- The self-check measures every character's box against every link, button, price and warning, and none overlap.

---

## 9. Anti-slop: distinctiveness, ban list, reasons, consistency

### 9.1 Distinctiveness test: three elements only MyTukang has

1. **The cutaway house as the trade menu**, with labelled parts (Plafon on the ceiling, Cat on the ochre wall, Kayu on the door, Batu on the brick, Keramik on the floor, Serabutan on the tool shelf). No Indonesian service app starts from the user's own house.
2. **The mini house mark.** One small house glyph with the job's part filled in terracotta. It tags every job on search, posting, Lingkup, orders, order detail, chat, completion and the worker feed. A screenshot of any inner screen still says "this job is the wall of a house".
3. **The house's residents.** By day, a ginger house cat on the roof. At Halloween, the same house is haunted, and each character keeps one home. In the empty state they gather at the door. The costume is the house at night, not stickers on a screen.

If these three were removed, C would be a generic warm card UI (§10.1, critique 1). That dependency is a known weakness.

### 9.2 Slop ban list: checked on all 24 files

| Banned | Result |
|---|---|
| Default purple gradients | None. No gradients at all |
| Floating glass pills | None. Docked, solid bars |
| Sticker decoration with no job | Daily: one cat (the resident, and the night cat's day self). Halloween: characters only where the house is drawn, each with one home. Moon and bats have a home, but no function beyond the costume; flagged in §10.3 |
| Generic card grids from templates | The 2 × 3 trade list is a grid, justified as the text alternative for the house. No other grids |
| Stock imagery without a product reason | No photos. Placeholders are labelled with their content |
| Placeholder-sounding copy | Copy is specific (Budi, Babakan Ciparay, Rp230.000, 24 m²). Labels like "Foto 1 dari 4 · Okt 2026" are honest placeholders and say what will be there |
| Stale or invented data | Rates, ratings, counts, distances, leaderboard and price ranges are computed from the repo (§3). Budi is Rp230.000, as in `data/tukang.js`. Invented example content is listed in §3 |

### 9.3 Every visual element traces to a reason

| Element | Reason |
|---|---|
| The house | Homeowners name the broken part, not the trade (product logic, PR #31) |
| Plain trade list | Learnability, screen readers, 200% text |
| Mini house mark | Carries the menu's logic into every job surface; distinctiveness |
| Ginger cat (day) | The house's resident; it becomes the black cat at night |
| Halloween residents | The Costume Contest; one home each |
| Terracotta | Genteng; 6.08:1 with white; the single action colour |
| Cream page, white sheets | Warm neutral; sheets carry content |
| Ink fill for selected chips | Selection is shown by fill, not by colour alone |
| Green / amber / red tags | Status only, always with words |
| Trade glyphs (Bold Hierarchical) | Kept geometry from the existing icon set, recoloured |
| Pill buttons, 56 px | Touch, R2 |
| 5-step money path | Airtasker-style commitment → release (R7) |
| Pinned Lingkup in chat | TaskRabbit-style chat on the task (R8) |
| Progress in 4 parts | Posting feels shorter without dropping steps |
| Swatches in Settings | Show the result of a choice before choosing it |

Removed because they had no job: the hero photo, the face stack, the header pumpkin, the pin icon circles and the cat on the Halloween settings switch.

### 9.4 Consistency sweep

The sweep checked the CSS and HTML of all files with grep.

- **Radius:** 999 px (pills), 24 px (surfaces), 12 px (inner), 50% (people and round icon buttons). One stray 10 px (the badge) was found and fixed.
- **Spacing:** off-scale values 2, 6, 10, 14, 18 and 20 px were found and changed to 4/8/12/16/24. After the sweep, only 4, 8, 12, 16 and 24 are used.
- **Type:** off-scale sizes 13, 18, 22, 24 and 26 px were found and changed. After the sweep, only 12/14/15/16/17/20/28 are used.
- **Illustration:** every house on every screen comes from one function in `c.js`; the mini house and trade glyphs come from the same file. No screen draws its own version.
- **Header rule:** tab roots get logo or title + DEMO + avatar; pushed screens get back + title + DEMO. All 24 files follow it.
- **Nav rule:** tab roots only. All files follow it.
- **Remaining inconsistency:** `posting.html`, `role.html` and `settings.html` each define their own radio-option style in the page. They look the same but are three copies. In implementation they must be one component.

---

## 10. Harsh review, and what it changed

### 10.1 The review, written as a sceptical critic and Costume Contest judge

> Take the house away and this is the 2026 AI-design default: cream page, white rounded cards, one terracotta accent, a soft geometric sans. I have seen this palette on a hundred generated landing pages. The house itself is charming but flat clip-art, and the pins sit on top of the very parts they claim to label: the brick wall is mostly a "Batu" button. The inner screens are where the concept dies. Search, scope, order detail and account are stacks of white cards with rows, competent and forgettable; the "mini house" is a 36 px icon that reads as "home" not "wall". Every photo is a beige rectangle that says "Foto 1 dari 4", so the product looks unfinished. The search page is almost two metres of scrolling for five painters. The Halloween costume is a palette swap plus the same six stock characters PR #31 already used; the moon and bats have "homes" but no reason to exist, and the leaderboard at Halloween is just dark mode. The worker side has none of the house at all. And one serious slip: the scope screen let the homeowner "Setujui Lingkup" with one tap, when the Final requires three comprehension questions; and the order said "48 jam untuk memeriksa" for light work that has a 24-hour timer.

### 10.2 What the review changed before finalising

| Critique | Change made |
|---|---|
| Approving the scope in one tap breaks Keputusan §3.1 | `scope.html`: the decision is now "Jawab 3 pertanyaan", with a "Minta dijelaskan manusia" link and the reason given |
| 48 h inspection for light work | `order-detail.html`: "Pekerjaan ringan: 24 jam untuk memeriksa" (C-01) |
| Pins hide the parts | Pins became text-only labels; the toolbox, bricks and door were moved so each part shows around its label |
| Face stack of initials looks like a placeholder | Replaced with one glyph + a count |
| Mint wall reads imported | Ochre wall |
| Hairlines and outlines vanish in sun | `--line` deepened; new `--edge` at 3.9:1 for controls |
| Worker feed card showed a damp brick wall under a Cat filter with the brick mark | Replaced with a ceiling-painting job, showing that the mark is the part of the house and the trade is separate |
| "Jawab sebelum" was not one of §3.5's 15 elements | The worker card now shows "Batas mulai" (start deadline) and "Status" |
| Off-scale spacing and type | Swept (§9.4) |

### 10.3 What could not be fixed (known weaknesses)

- Without the house, C is generic. Distinctiveness rests on one illustration and its two derivatives.
- The house is flat and simple. A professional illustrator should redraw it within these rules (one house, six labelled parts, resident homes, day and night tokens).
- Pins still cover part of the brick wall and the door.
- The mini house at 36 px is small; the filled part is a few pixels. It should be tested at real size on a cheap phone.
- Photo placeholders make the product look unfinished until cleared photos exist.
- Search is 1,829 px for 5 cards, because each card must show rating + jobs, place + distance, and rate + source.
- The Halloween characters are reused from PR #31. The moon and bats are costume, not function.
- The leaderboard at Halloween is only a palette.
- The worker side has no house metaphor.
- Three copies of the radio-option style (§9.4).

---

## 11. Writing check per screen

The rules: plain-language glossary terms, one decision per screen, and buttons start with a verb.

| Screen | One decision | Button verb | Glossary terms | Flag |
|---|---|---|---|---|
| login | Kirim kode | ✓ Kirim | — | — |
| otp | Masuk | ✓ | — | — |
| role | Masuk sebagai … | ✓ | — | — |
| login-returning | Kirim kode | ✓ | — | The secondary "Masuk sebagai tukang" is a second action, accepted as the memory affordance (§6) |
| home | Posting paket pekerjaan | **Flag:** "Posting" is an English loanword. "Pasang pekerjaan" would be plainer Indonesian, but "Posting Paket" is the app's established term. Owner decision | — | — |
| search | none (browse) | "Posting paket pekerjaan" (tonal) | "lampu tarif" explained in the line under it | — |
| worker-profile | Pesan Budi | ✓ | "uang ditahan" | — |
| posting | Lanjut | ✓ | — | — |
| posting-estimate | Publikasikan | ✓ | "AHSP" expanded as "tabel resmi pemerintah (AHSP)" | — |
| scope | Jawab 3 pertanyaan | ✓ | "Lingkup Pekerjaan", "uang muka", "uang jaminan" (= retensi) | — |
| orders | none (list) | — | "uang ditahan" | — |
| order-detail | none; "Buka chat" | ✓ | "Bukan escrow bank sungguhan" | **Flag:** "escrow" appears once, inside the required SIMULASI disclaimer (design.md mandates that wording) |
| chat | send | icon button | — | — |
| complete | Kirim penilaian | ✓ | "uang jaminan garansi" | — |
| account | none (index) | — | "Penilaian Pemilik" | — |
| settings | none (each row applies) | — | "Kostum Halloween" | — |
| leaderboard | none | "Lihat profil Budi" ✓ | — | — |
| worker-home | "Saya bisa" / "Tidak cocok" per card | **Flag:** "Saya bisa" is a statement, not a verb-first button. It is a Keputusan UI string, so it is kept | "Jalur A" is unexplained on the card | — |
| empty | Posting paket pekerjaan | see home | — | — |

**English strings** the mockups need (bilingual rule):

| Indonesian | English |
|---|---|
| Apa yang perlu dikerjakan? | What needs work? |
| Ketuk bagian rumah, atau pilih dari daftar. | Tap a part of the house, or pick from the list. |
| langit-langit / pintu, jendela / perbaikan kecil / dinding / tembok, bata / lantai | ceiling / doors, windows / small repairs / walls / brick walls / floors |
| 8 tukang tersedia · hari ini, dekat rumah | 8 tukang available · today, near your home |
| Anda masuk sebagai siapa? | Who are you signing in as? |
| Saya mencari tukang / Saya tukang | I'm looking for a tukang / I'm a tukang |
| Satu akun bisa dua-duanya… | One account can be both… |
| Masuk sebagai tukang / pencari tukang | Enter as a tukang / as someone hiring |
| Anda masuk sebagai tukang. Pindah ke pencari tukang | You're in as a tukang. Switch to hiring |
| Sumber tarif: profil tukang, data contoh · dibaca {date} | Rate source: tukang profile, sample data · read {date} |
| Tarif wajar / Tarif murah | Fair rate / Low rate |
| Bagian {n} dari 4 · Pekerjaan / Ukuran / Waktu & tempat / Periksa | Part {n} of 4 · Job / Size / Time & place / Check |
| Jawab 3 pertanyaan | Answer 3 questions |
| Uang ditahan | Money held |
| Tidak ada yang perlu diputuskan sekarang | Nothing to decide right now |
| Berjalan / Selesai / Batal | Active / Done / Cancelled |
| Kostum Halloween / Kontras tinggi | Halloween costume / High contrast |
| Cara uang Anda dilindungi | How your money is protected |
| Batas mulai | Start by |

---

## 12. Self-check results

Run with `node mockup/directions/c-full/check.mjs` (Playwright + Chromium, 390 × 844). It checks:

- horizontal overflow
- visible text under 12 px or under weight 500
- exactly one visible "DEMO" marker
- every link and button at least 48 × 48
- the contrast of every visible text node against its nearest opaque background (at least 4.5:1)
- Halloween characters overlapping links, buttons, prices or warnings
- console or network errors

It also writes the screenshots.

**Result: all 24 files pass.**

| File | Height | Lowest text contrast |
|---|---|---|
| account | 889 | 6.25 |
| chat | 950 | 6.25 |
| complete | 1,145 | 6.08 |
| empty / empty-halloween | 844 / 844 | 6.08 / 6.43 |
| home / home-halloween / home-alt-font | 1,186 each | 6.08 / 6.43 / 6.08 |
| leaderboard / -halloween | 1,021 | 6.25 / 6.43 |
| login / -halloween / -returning | 868 / 868 / 853 | 6.08 / 6.79 / 6.08 |
| order-detail | 1,235 | 6.08 |
| orders | 844 | 6.08 |
| otp | 844 | 6.08 |
| posting / posting-estimate | 844 / 1,286 | 6.08 |
| role | 844 | 6.08 |
| scope | 1,334 | 6.08 |
| search | 1,829 | 6.25 |
| settings | 844 | 7.13 |
| worker-home | 1,285 | 6.08 |
| worker-profile | 1,203 | 6.08 |

Home is **1,186 px**, under the ~1,200 px target.

**Not checked:**

- 360 / 412 px widths
- 200% text
- English
- non-Halloween dark mode (Gelap is specified by swatch only, not drawn)
- real devices in sunlight

The contrast check skips text over images (none carry text). The 48 px check measures real boxes, so no pseudo-element hit areas are counted.

---

## 13. What C still does not solve

- **Whether homeowners understand the house.** Untested. Run a 5-person owner test before any code: find "the tukang for a stained ceiling", find search without a Cari tab, and say what "Serabutan" means.
- **The posting length.** About 19 steps remain; C only names 4 parts. Most steps are undrawn.
- **The seventh trade and emergencies.** There is no part of the house for electricity or plumbing.
- **Large text.** The pinned house collapses at 200%. The list fallback is specified, not drawn.
- **The worker side's identity.** Worker Mode borrows the mini house but has no metaphor of its own. B's signage style (PR #31) remains a candidate for it.
- **Photos.** Every portfolio, avatar and handover photo is a placeholder until photos with consent and licence exist.
- **Data honesty.** The demo day rates conflict with the Final's seed median (Rp140.000) and the 200% cap. The tukang rates have no sample date.
- **Owner decisions this design depends on:**
  - the account model (§7)
  - the cross-side ban rule
  - remove or demote for the items in §5.3
  - Halloween default off
  - "Posting" versus "Pasang"
- **Implementation gaps the design exposes:**
  - the worker job feed belongs on Beranda (Final §3.5), not Permintaan
  - the chat sender bug
  - no strikes screen for tukang
  - demo controls inside user screens
