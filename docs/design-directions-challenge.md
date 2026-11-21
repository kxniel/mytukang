# Design directions challenge

Design challenge session, 21 November 2026. Branch `design/directions-challenge`. Nothing in the app was changed: this session added documents and static mockups only.

Contents:

1. [Critique of the current design](#1-critique-of-the-current-design)
2. [Where I disagree with the admin research](#2-where-i-disagree-with-the-admin-research)
3. [Reference app: Gojek](#3-reference-app-gojek)
4. [Three design directions](#4-three-design-directions)
5. [Ranking](#5-ranking)
6. [Limits of this work and open questions](#6-limits-of-this-work-and-open-questions)

How to view the mockups: open `mockup/directions/direction-a.html`, `direction-b.html` or `direction-c.html` in a browser at 390 px wide. Add `#halloween` to the URL to switch on the Halloween layer. Screenshots of every state, plus the current app for comparison, are in `mockup/directions/shots/`.

What stays locked in every direction: Keputusan Final v1.1, bilingual UI, the accessibility floors (body contrast at least 4.5:1, targets at least 48 dp, no text under 12 px or under weight 500, headings, buttons and prices at 700), the demo boundaries (no real money, SIMULASI labels, demo OTP), an owner-toggleable Halloween layer, and one DEMO marker per screen.

---

## 1. Critique of the current design

Everything below was measured on `main` at `de3bc6d` (the app, logged in as the demo homeowner Rina Kusuma, 390 × 844 px, Chromium), unless it says otherwise.

### 1.1 Why the app "feels unchanged"

The design is not stuck because nobody worked on it. It is stuck because the process only allows small, compliant changes.

- **Taste became law.** `.kiro/steering/design.md` fixes exact hex values, pixel sizes (nav pill 64 px, indicator 56 × 32 px, inset 22 px), the placement of every Halloween character ("one home per icon") and eight specific animations. Every session reads that file first and then makes changes that obey it. A session that obeys it cannot propose a different composition, so each session produces a refinement of the same screen.
- **Every check compares against the same pictures.** The steering verification loop compares each screen with the same reference screenshots (references 02 and 04, two Dribbble-style handyman shots). That loop pulls every iteration back towards those references. It measures closeness to a past decision, not whether the screen is good.
- **The skeleton has not moved since mockup v2.** Greeting, search pill, violet hero banner with a photo cut-out, a Stories row, a tile grid, then worker cards. v3 and v4 (`mockup/README.md`) changed photos, icons and labels inside that same order. The app copied that order in `pages/home.js`.
- **The themes only change one colour.** There are 4 themes × 2 modes = 8 combinations. Switching Violet to Navy changes the primary token: the search button, the Stories rings and the avatar. The hero stays violet because its colours are hardcoded (`css/app.css` line 729: `linear-gradient(135deg,#5B21B6 0%,#2E1065 100%)`, line 730 blob `#A78BFA`, line 735 CTA text `#5B21B6`). The logo stays violet and the tiles stay lavender-tinted. See `shots/current-app-home-navy-fold.png`. This is still true on `main`; the fix the brief mentions is on an unmerged branch.
- **Halloween is on by default, so it is not a costume.** `lib/theme.js`: `isHalloween = () => get("halloween") !== false`. A first-time visitor sees a pumpkin next to the DEMO badge, a cobweb on the hero and a bat on the protection card, on the normal light theme. A costume works when there is a contrast between the ordinary day and the dressed-up night. Here there is no ordinary day.

### 1.2 Specific defects on the home screen

| What | Evidence | Effect |
|---|---|---|
| Home is 2,532 px tall at 390 px wide | Full-page measurement; `shots/current-app-home-full.png` | 3 screens of scrolling, 9 blocks: greeting, search, hero, Tersedia Hari Ini, trade grid, protection card, leaderboard card, "Tukang di sekitar Anda" with 5 cards, footnote |
| The same people are listed twice | Tersedia Hari Ini = Budi, Ade, Deden, Agus, Dadang, Engkos, Yayan, Ujang. "Tukang di sekitar Anda" = Budi, Iwan, Ade, Deden, Agus (`rankNearby` + `availableNow`) | 4 of the 5 nearby cards repeat people from the row above. Half the page says the same thing twice |
| Halloween trade icons disappear on light tiles | `assets/icons/halloween/batu.svg` body layer is `#EDE9FE`; the light tile and icon circle are lavender tints. `shots/current-app-trade-tiles.png` | Batu shows only a thin orange roof line; the other trades show only their orange part |
| Trade icons are small inside three containers | `css/app.css` 204–206: 32 px icon in a 48 px tint circle in a tinted tile with a shadow | On a 117 px tile the icon is about 27% of the width. The containers are louder than the content |
| Home and Chat icons share a shape | `assets/icons/dark/chat.svg` uses the same roof polygon as `dark/beranda.svg` (`12,2 15.5,7 22,10 22,13 2,13 2,10 8.5,7`) | The two active icons have the same top silhouette. The brand roof motif has been stamped on a speech bubble |
| Nav label contrast cannot be guaranteed | Inactive labels `#9CA3AF` on a 60% translucent pill; `design.md` itself says the backdrop "varies with the content behind it" | Over light content the inactive labels go faint. The rule "measure, do not assume" cannot be met on a frosted surface |
| Search placeholder wraps to two lines | The 56 px pill at 390 px wraps "Cari tukang las, cat, / bangunan…" | The main input on the page looks broken |
| Header is crowded | Logo + pumpkin + amber DEMO badge + avatar | `design.md` rejects crowded headers, and the pumpkin breaks that rule every day because Halloween defaults on |
| Workers are initials, the hero is a photo | Cards and Stories use initials; the hero uses `tukang-3.jpg` | The one photo on the page is a stock model, and the actual tukang have no faces. `assets/photos/PROVENANCE.md` also records no licence or consent for any photo |
| The approved mockup disagrees with the app | `mockup/README.md`: Budi Rp133.000/day. `data/tukang.js` t13: Budi Rp230.000/day | The "approved" reference is stale, so it cannot be used as a source of truth for content |

### 1.3 Settings, profile and options

Taking the figures in the brief (Account page 2,656 px before the unmerged repair branch, PR #30), the problem is the same as on Home: every option got its own row or card, and nothing was taken away. 8 theme combinations, a Halloween toggle in two places, language, dark mode and role switching all compete. Gojek's own Asphalt system offers light and dark themes, following the OS setting or an in-app switch. Its colour themes belong to product lines (green for the consumer and driver apps, pink for entertainment, purple for merchant apps). It does not offer user-chosen palettes ([Asphalt, Foundations: Colours](https://asphalt.gojek.io/pages/foundations_colors.html)). I recommend the same here: light, dark and the Halloween costume. High contrast becomes an accessibility setting, not a "theme". Navy is dropped.

### 1.4 Keep, change, discard

| Element | Verdict | Reason |
|---|---|---|
| Accessibility floors, one primary action per screen, one DEMO badge | Keep | These are good and they are locked |
| Data, copy, i18n, Keputusan logic | Keep | The product is strong. The problem is presentation |
| Trade icon geometry (Bold Hierarchical) | Keep the shapes, change the treatment | The shapes are clear at 34–44 px. They fail because of colour (lavender on lavender) and containers. All three directions reuse the geometry with a new colour system |
| Nav and other UI icons | Change | Give Chat its own silhouette. Stop stamping the roof motif on every icon |
| Bottom navigation as a frosted pill | Discard | Contrast that cannot be measured, content hidden behind it, and it is the most "templated" element on the screen. All three directions dock the bar |
| Violet tint on every surface | Discard | Agreed with the admin research. Violet survives only in Direction A, as one accent |
| Midnight Violet as the brand | Open question | Directions B and C drop it on purpose, to test whether violet is the brand or a habit |
| Hero banner (gradient + photo cut-out + blob) | Discard | A generic Dribbble pattern. Each direction replaces it with a different hero type |
| "Tersedia Hari Ini" Stories row | Change | Keep the content (Keputusan JK-04 availability), drop the Instagram ring metaphor |
| "Tukang di sekitar Anda" on Home | Discard from Home | It mostly repeats Tersedia Hari Ini. The full list belongs on Cari |
| Protection and leaderboard cards on Home | Move | The protection message belongs where money is asked for (booking, deposit). The leaderboard belongs on Cari. Home is for starting a job |
| 6 Halloween characters | Keep the drawings, change their role | They are well drawn. They are scattered like stickers. Each direction gives them one job |
| Halloween on by default | Change | Default off for everyday use. The owner switches it on for the contest demo |
| 4 palettes × 2 modes | Discard | Replace with light / dark / Halloween, plus a separate high-contrast accessibility setting |
| `design.md` as a pixel spec | Change | Turn it into principles plus tokens, and keep exact values in one token file. Otherwise the next session will lock in whatever is chosen here |

---

## 2. Where I disagree with the admin research

| Admin claim | My view |
|---|---|
| Android settings guidance: frequent settings first; more than 10–15 items per screen overwhelms | **Agree, for Settings.** It is a settings guideline, so it should not be stretched into a rule for every screen. Home's problem is not item count. It is duplication (the same tukang twice) and blocks that belong to other screens |
| The Gojek Driver Account page is an index of labelled rows, Settings first, Log out last | **Agree with the index, disagree with the order.** I could not verify the measurement myself and take it as given. For MyTukang the most important account control is the role switch (Mode Tukang), which changes the whole app and its navigation. Put the role switch first, then Settings, then the rest, with Log out last |
| Asphalt runs themes on semantic tokens, so a hardcoded colour is a system defect | **Agree, and it is still a defect on `main`** (`css/app.css` 729–735). But tokens are necessary, not sufficient. Tokens make recolouring cheap, and recolouring is exactly why "changing the theme barely felt different". Asphalt also scopes its fill tokens to UI fills and excludes graphical elements such as icons, logos and illustrations ([Asphalt, Foundations: Colours](https://asphalt.gojek.io/pages/foundations_colors.html)). So trade icons and illustrations can carry their own colours without breaking the system. Directions A and C use that |
| Mainstream Indonesian apps converge on light clean surfaces, ONE accent colour, whitespace as the separator | **Half agree.** Light surfaces and whitespace instead of tinted cards: yes. "One colour" is too strong. Asphalt names six primary brand colours plus neutrals, not one ([Asphalt](https://asphalt.gojek.io/pages/foundations_colors.html)). A public case study of Gojek's newer UI describes it moving to bolder, brighter colours and a floating bottom menu ([Mangundap, Medium](https://filbertmangundap.medium.com/the-problematic-nature-of-gojeks-new-ui-a-ux-case-study-caa9a277b1b5)). One UI accent: yes. One colour on the whole screen: no. And converging with Gojek, Tokopedia and DANA is a risk for a Costume Contest entry. If MyTukang looks like all of them, nothing about it is memorable |
| The current design tints nearly every surface violet, which reads heavy and themed | **Agree.** The fix is to restrict violet (Direction A) or to replace it (Directions B and C). Tinting less violet is not enough on its own |

Sources were paraphrased for licensing compliance.

---

## 3. Reference app: Gojek

**Choice: Gojek** (consumer app and the GoPartner/driver app together) as the structural skeleton.

Why Gojek fits better than the alternatives:

- **It is two-sided, like MyTukang.** Gojek has a consumer app and a partner app built on the same system. MyTukang has a homeowner side and a tukang side in one account. Keputusan Final §3.5 already locks Worker Mode to a Gojek-driver-style structure: 4 tabs (Beranda job feed / Permintaan / Pesanan / Chat), with earnings in the drawer. Half the skeleton is Gojek already. Choosing another app for the homeowner side would split the product in two.
- **Familiarity transfers to both sides.** A homeowner in Babakan Ciparay and a tukang have probably both used Gojek or a Gojek-like app to order a ride or food. A tukang with little time for learning new apps benefits most from patterns he already knows.
- **The order of tasks matches.** Gojek's home is: where am I, search, pick a service, act, see status. MyTukang's home is: where is the job, search, pick a trade, post a package, see who is available.

What we borrow structurally:

- A location-first header (the job is at an address, not a "profile").
- Search, then the service grid, high on the screen.
- One action card per screen, and an order-status card pinned to Home while an order is active.
- A docked bottom bar with icon + label on every tab.
- Account as an index of labelled rows.
- From the partner app: the offer card with a clear yes or no (MyTukang's "Saya bisa" / "Tidak cocok").

What we must NOT copy:

- **Green.** It is Gojek's identity. Using it would make MyTukang look like a Gojek feature.
- **Super-app density.** Dozens of service icons, promo carousels and voucher banners. MyTukang has 6 trades and one job to do.
- **The GoPay wallet strip.** MyTukang moves no real money in the demo (Keputusan §3.28). A balance on Home would suggest a wallet that does not exist.
- **Auto-dispatch.** Gojek assigns a driver. In MyTukang the homeowner chooses from at most 5 candidates (Keputusan E-10). Any "we found your tukang" pattern would break that rule.
- **Gamified rewards, surge and ads.** These conflict with Keputusan's fairness and anti-farming rules (§3.4, §3.22).

Why not the others:

- **Grab:** structurally the same super app as Gojek, with the same density. It adds nothing that Gojek does not, and Gojek is the stronger local reference.
- **Tokopedia:** a product catalogue with a cart. Hiring a person for several days is not buying a product, and catalogue patterns (cart, quantity, checkout) would mislead.
- **Urban Company:** the closest domain (home services, vetted professionals, a service guarantee). But it is not used in Indonesia, it prices from a fixed menu, and the platform assigns the professional. MyTukang uses day rates and the homeowner chooses. Its service-detail and guarantee pages are worth studying later for the booking screens.
- **TaskRabbit:** the closest flow (post a task, choose a tasker). But it is US-only, priced by the hour, unknown to Indonesian users, and its profiles are dense.

---

## 4. Three design directions

All three render the same real content: greeting "Selamat pagi, Rina", the search placeholder "Cari tukang las, cat, bangunan…", the hero line "Tukang ke rumahmu" with "Posting Paket", the 8 Tersedia Hari Ini tukang from `lib/availability.js` (Budi, Ade, Deden, Agus first), the 6 trades, and the bottom navigation. Each one also covers the Halloween state.

### 4.1 How they differ

| Dimension | A "Rapi" | B "Papan Proyek" | C "Rumah" |
|---|---|---|---|
| Hero type | No banner. A plain action card with a hairline outline: title, one line, one button | Full-bleed site photo with a 44 px headline and hazard-tape edge | Illustrated cutaway of the homeowner's house that is also the trade menu |
| Navigation | Docked white bar, 4 tabs, accent top indicator | Docked black bar, 5 slots, the posting is a raised yellow centre button | Docked bar, **3 tabs** (Rumah / Pesanan / Chat). The active tab is a filled pill with icon + label. Cari merges into Home |
| Icon treatment | Each trade gets its own colour (Gojek-style wayfinding), 34 px in a 64 px rounded square | Ink-and-yellow stencil glyphs at 44 px with no container, inside outlined tiles | 22 px glyphs inside pins placed on the house |
| Button system | Rounded 12 px, solid accent, 52 px | 8 px corners, 2 px ink outline and a 4 px hard offset shadow (signage) | Full pill (28 px radius), 56 px, terracotta |
| Type scale | Compact functional: 22 / 20 / 16 / 13 | Signage: 44 px headline, 22 px tile names, 13 px uppercase tracked labels | Editorial: 28 px greeting, 20 px card title, 16 body |
| Role of characters | None in daily use. In Halloween, one pumpkin on the action card | Night-shift crew: moon, bats, pumpkin on the photo, cat on a label | Residents of the house: a ginger house cat daily; at Halloween the house is haunted |
| Colour system | White + one accent (violet), trade colours on icons only | Concrete grey + safety yellow + ink black | Warm cream + terracotta, colours come from the illustration |
| Home height (390 px) | 1,265 px | 1,444 px | 1,103 px |

The lower heights are partly a proposal. The protection card, the leaderboard card and the duplicate "Tukang di sekitar Anda" list are not on any of the three Homes (see 1.4). That move needs the owner's approval.

### 4.2 Direction A — "Rapi" (tidy)

File: `mockup/directions/direction-a.html`. Screenshots: `shots/direction-a-*.png`.

**Core idea.** This direction takes the admin research at its word: a clean Gojek-grammar utility screen. The surfaces are white, separated by whitespace and hairlines, with one accent colour. Colour shows up only where it helps you find something: each trade has its own hue, the way Gojek colours its services.

**Reference-app influence.** The most direct Gojek borrow. A location-first header ("Lokasi kerja · Kota Bandung / Babakan Ciparay"), search, then a 3 × 2 service grid, an 8 px grey divider band, one action card, and a list of rows with hairlines.

**Halloween.** A palette costume. The surfaces turn near-black, the accent turns pumpkin `#F97316` with dark text (6.72:1), every trade icon takes the orange colourway, and one pumpkin replaces the clipboard on the action card. Nothing else changes.

**Strengths.**

- Fastest to build: it needs tokens, the docked bar and an icon recolour, and the page order barely changes.
- Lowest risk for older homeowners and low-end phones.
- Trade colours make the 6 trades tell apart at a glance.

**Risks.**

- It is the design the research already predicts, so the owner may again feel nothing changed.
- It looks close to Gojek and Tokopedia.
- The Halloween layer is the weakest of the three for a Costume Contest.
- Six trade hues have to be managed against the red and green status colours.

Measured contrast (`lib/contrast.js`):

| Pair | Ratio |
|---|---|
| Text on white | 17.74 |
| Meta `#4B5563` on white | 7.56 |
| Button text on `#5B21B6` | 8.98 |
| Star `#B45309` on white | 5.02 |
| Halloween text | 18.66 |
| Halloween meta | 9.01 |
| Halloween button | 6.72 |

### 4.3 Direction B — "Papan Proyek" (site signboard)

File: `mockup/directions/direction-b.html`. Screenshots: `shots/direction-b-*.png`.

**Core idea.** MyTukang should look like the trade it serves: a construction site, not a fintech app. Safety yellow and ink black on concrete grey, hazard-tape edges, outlined signage tiles with hard shadows, and a headline you can read at arm's length in sunlight. The posting is the centre of the navigation because posting a package is the one thing Home exists for.

**Reference-app influence.** Gojek's order of tasks (search, services, who is available, 4 destinations). The centre create action comes from social and marketplace apps, used here for Posting Paket. Because that button is the screen's one primary action, the hero carries no button.

**Halloween ("Shift Malam", night shift).**

- The site after dark: the photo goes monochrome under an orange work-light glow.
- Yellow becomes pumpkin orange (dark text on it, 6.98:1), and the hazard tape becomes orange and black, the Halloween colours.
- The gold moon rises over the photo, bats cross it, a pumpkin sits on the ground of the photo, and the black cat sits on the "Pilih jenis pekerjaan" label.
- No character touches a button, a price or a warning.

**Strengths.**

- The strongest first impression and the most unlike any Indonesian app.
- Very high contrast: ink on yellow 11.82:1, yellow on the black bar 11.82:1. It suits tukang reading outdoors, and Tukang Mode could keep this identity.
- Trade tiles show honest counts ("5 tukang di Bandung", counted from `data/tukang.js` for Kota and Kab. Bandung).

**Risks.**

- The hero depends on a photo. `PROVENANCE.md` records no licence or consent for any current photo, so B needs commissioned or cleared photos of Indonesian tukang before it can ship.
- The signage style can read as harsh to homeowners.
- Hard outlines and offset shadows use more pixels per tile, and Home is 1,444 px tall.
- The low counts per trade (1 Kayu, 1 Keramik, 1 Plafon) are exposed in big type. That is honest, but it shows how thin the supply is.
- Yellow text on the photo depends on the gradient under it. 13.15:1 is on black; on the real photo it must be checked per image.

### 4.4 Direction C — "Rumah" (the house is the menu)

File: `mockup/directions/direction-c.html`. Screenshots: `shots/direction-c-*.png`.

**Core idea.** Homeowners do not think in trades. They think "the ceiling is stained" or "a floor tile came loose". So the hero is a cutaway of the homeowner's house, and each part of it is one of the 6 trades: the ceiling is Plafon, the painted wall is Cat, the window frame is Kayu, the exposed brick is Batu, the floor is Keramik and the tool shelf is Serabutan. The hero and the category grid become one thing, which removes a whole block and the "too many options" feeling.

**Reference-app influence.** Gojek's order of tasks, compressed: search, pick a service (the house), act (Posting Paket), see who is available (one sheet with a face stack and 3 rows). The navigation goes against Gojek on purpose. The owner side gets 3 tabs, Rumah / Pesanan / Chat, because the house plus the search already is "Cari". Worker Mode keeps its 4 tabs, which are locked in Keputusan §3.5. The owner tabs are not locked in Keputusan, only in `design.md`.

**Halloween ("Rumah Hantu", haunted house).** The same house at night. The characters are residents, each with one place:

- The ginger house cat on the roof becomes the black cat with red eyes and the lavender outline.
- The ghost peeks from the attic above the ceiling.
- A cobweb hangs in the corner of the painted room.
- Bats leave over the chimney, and the gold moon is in the sky.
- A pumpkin sits outside on the ground, and the windows glow orange.

Every pin stays readable (cream on dark, 10.13:1 for meta on the night sky), and no character sits on a pin, the button or a price.

**Strengths.**

- The most distinctive of the three, and it uses the homeowner's own mental model.
- It gives the characters a role instead of a sticker placement, so it is the strongest Costume Contest entry.
- It is the shortest Home (1,103 px), and it cuts the owner nav to 3 tabs.
- The illustration can be reused in posting ("which part of the house?") and in the handover photos.

**Risks.**

- The illustration has to be drawn well and kept up to date. A seventh trade (for example certified electrical, Keputusan §1.16) needs a place in the house.
- Pins on an illustration need a screen-reader order and a plain list fallback. In the mockup the pins are real links in DOM order.
- Pins are 44 px visual with a 48 px hit area made by a pseudo-element. That meets the floor, but it is tighter than a tile.
- The 3-tab owner nav changes the IA and needs testing. Will homeowners find "Cari" without a tab?
- At 200% font scale the pins will collide. The house needs a stacked-list mode for large text.

Measured contrast:

| Pair | Ratio |
|---|---|
| Text on cream | 16.25 |
| Meta on cream | 7.09 |
| Meta on the sky panel | 6.25 |
| White on terracotta `#A3461F` | 6.08 |
| Halloween text | 17.21 |
| Halloween button (dark on `#F97316`) | 6.79 |

### 4.5 New strings the directions need (both languages)

| Indonesian | English | Direction |
|---|---|---|
| Lokasi kerja | Job location | A |
| Ceritakan pekerjaannya. Tukang yang bisa akan menjawab, Anda yang memilih. | Describe the job. Tukang who can do it reply, and you choose. | A |
| Lihat semua 8 | See all 8 | A |
| {n} tukang di Bandung | {n} tukang in Bandung | B |
| TERSEDIA | AVAILABLE | B |
| Rumah di {district}, {city} | Home in {district}, {city} | C |
| Ketuk bagian rumah yang perlu dikerjakan | Tap the part of the house that needs work | C |
| Rumah (tab) | Home (tab) | C |
| {n} tukang di sekitarmu | {n} tukang near you | C |

---

## 5. Ranking

This is advice. The owner decides.

1. **C "Rumah".** It is the only direction that answers all of the owner's complaints at once:
   - It is visibly not the old app.
   - It has fewer options on Home, because the hero and the grid merge, and the owner nav has 3 tabs.
   - The characters get a real role.
   - The Halloween layer is a real costume (the same house, haunted) that switches on and off cleanly.

   It is also the most defensible on product grounds, because it starts from where the problem is in the house, not from trade jargon. Its risks are craft (the illustration) and IA (no Cari tab). A short owner test answers both before any code is written.
2. **B "Papan Proyek".** The strongest identity and the best outdoor legibility. I rank it second only because it depends on photos that are not cleared for use (`PROVENANCE.md`), and because its signage style suits tukang better than homeowners. Strong option: keep B's yellow-and-ink identity for Tukang Mode even if C wins for homeowners.
3. **A "Rapi".** The safest and quickest. It fixes every defect in section 1.2. But it is the direction the research already predicts, so it carries the highest risk of the owner saying "it still feels unchanged". Its system layer is still worth taking whichever direction wins: tokens, a docked labelled bar, hairlines instead of tints, light/dark/Halloween only.

Whichever direction wins, `design.md` should become principles plus a token file, so the next session can challenge it again.

---

## 6. Limits of this work and open questions

- The mockups are rendered and checked at 390 px only, in Chromium, in Indonesian, light and Halloween states. They were not checked at 360 / 412 px, at 200% font scale, in English, or in a non-Halloween dark mode.
- Automated checks on all six states: no horizontal overflow, no visible text under 12 px or under weight 500, one DEMO marker each, no broken images. Every link is at least 48 × 48 px, except the Direction C pins, which are 44 px tall with a 48 px hit area from a pseudo-element.
- The photos reused in A and B have no recorded licence or consent (`assets/photos/PROVENANCE.md`). The mockups use them only to show composition.
- I did not verify the Gojek Driver Account measurement or the Android settings figures myself. Section 2 takes them as given.
- The mockups use a few inline scripts only for the `#halloween` switch. They do not import or change any app code.
- Not decided here (owner): which direction; whether Midnight Violet stays as the brand; whether Halloween defaults off; whether Navy and the palette picker are removed; whether the protection and leaderboard cards leave Home.
