# Design reference — MyTukang

> **Images archived outside the repository.** The 13 third-party app screenshots this document describes are reference material only; they are archived outside the repository and are not shipped with it (repair session R2). The descriptions below stay as the design record.

This document describes the 13 reference images in `mockup/references/` and what MyTukang should take from each one. Every section is written from the image itself, opened and viewed, not from its filename. The last section, "OUR OWN VERSION", combines the patterns into one direction in MyTukang's Midnight Violet tokens (`.kiro/steering/design.md`, `lib/tokens.js`).

The reference apps' colours (green, teal, yellow, Gojek green, Grab green, Airbnb coral, Thumbtack blue, FOMO periwinkle) are listed for context only. None of them is to be copied.

---

## 01 — Home services, dark green (`01-home-services-dark-green.png`)

**What it is:** A Dribbble-style concept with three phones for a cleaning service: onboarding, home, and service detail. All the photos show the same smiling woman in a green cap and apron holding cleaning bottles.

**Layout:**
- Phone 1 (onboarding) has a full dark-green ground with tilted floating white cards ("Book Top-Rated Home Services in Minutes.", "Find Trusted Professionals" with a photo and an arrow button). At the bottom are a white pill button "Let's Get Started" and a "Sign In" link in yellow.
- Phone 2 (home) has a dark-green header block with the user avatar, a location label "New York, USA" and a bell. A white search pill with a yellow filter button overlaps the bottom edge of the header. Below it come an "Exclusive Offers" banner ("Get Special Offers, Up to 20%", dark "Claim" pill) with pager dots, horizontal "Service Categories" chips (Cleaning is active and dark green, then Repairing and Plumbing), and "Popular Services" photo cards with a "10% OFF" badge and a heart. A floating dark-green pill nav holds 5 icons, and the active Home icon sits in a yellow circle.
- Phone 3 (detail) has a large hero photo with a play button, back, heart and share buttons, and a thumbnail strip ("+10"). Below it: "20% OFF" badge, "4.9 (1.2K)" rating, "Deep Home Cleaning", address, tabs (About / Gallery / Review), a "Trusted Professional" row (Olivia Bennett, chat and call icons), and description text. A sticky bottom bar shows "Price $360.00" on the left and a dark-green "Book Now" button on the right.

**Colours:** Deep forest green (about #0F4D2E) as the brand, white surfaces, mustard yellow (about #F5B700) as the only accent, light gray page.

**Key UI patterns:** Coloured header block with the search bar overlapping its lower edge; floating pill nav with a filled circle on the active tab; sticky price + book bar; photo gallery strip under the hero.

**What to copy for MyTukang:**
- The search pill overlapping the header block. It looks layered and premium.
- The detail-screen sticky bar ("Price" left, one primary button right). This already matches our Airbnb "Reserve" recipe.
- The "Trusted Professional" row with avatar, name, role, and round chat/call buttons on the tukang profile.
- Do NOT copy the green or the yellow.

---

## 02 — Handyman, green (`02-handyman-green.png`)

**What it is:** Three phones for a "Handyman" booking app: a category picker, a home screen, and a location map.

**Layout:**
- Left phone ("Book A Handyman"): a green gradient header with a curved bottom edge, the question "What do you need done?" and a lorem-ipsum subline. Below it is a 2-column grid of white tiles with green line icons (Cleaning, Plumbing, Painting, Pack & Shift, Electrical, Laundry, Wood Carving, Home Repair). "Electrical" is selected: green outline, light-green fill, and a check badge in the corner.
- Centre phone (home): a green header titled "Handyman" with a hamburger, bell, and more menu. Below are a white search bar "Search Handyman", a hero banner "Handyman Service At Your Home" with a cut-out photo of a bearded man in a blue cap and work shirt pointing at the text over a green blob, and pager dots. A "Category" row of square tiles (Cleaning, Plumbing, Painting) has "View All". "Recommended Services" is a list of horizontal cards with a photo on the left (a woman holding cleaning supplies; a man in blue fixing a sink pipe), then the title ("Home Cleaning", "Plumbing Service"), "By Julie Andrews" / "By Andrian Baker" in green, star rating (4.8, 4.0), and price "$24/hour".
- Right phone ("Select Location"): green header asking "Where are you looking to get your Handyman?", a search field, and a gray map with green cluster circles (6, 12, 2, 10).

**Colours:** Bright green gradient (about #3DBE5A to #22A04A), white cards, light gray page, orange stars.

**Key UI patterns:** Photo-led hero banner with a real worker; category tiles with icon + label; selected tile marked by a ring + check badge; list rows with a photo, name, rating and hourly price.

**What to copy for MyTukang:**
- The hero banner with a real tukang photo cut out over a soft shape, on Beranda.
- The selected-tile treatment (ring + small check badge). It fits our "2px primary ring" rule.
- Recommended rows: photo left, title, "By [name]", stars, price per unit. Map to "/hari".
- Do NOT copy the hamburger or the crowded header (our steering rejects both), and do NOT copy the green.

---

## 03 — Cleaning, teal glass (`03-cleaning-teal.png`)

**What it is:** Three phones for a cleaning app in a frosted-glass style, with a background that fades from warm yellow to sage/teal.

**Layout:**
- Left phone (home): avatar "James Carter / Welcome back" with a bag icon, a large bold title "Welcome Home, Enjoy Services", and a location + search pill ("Indira Nagar", "Search Ser..."). A "Category" row has round glass icon buttons (Cleaning, Appliances, Plumbers, AC Service). A large photo card shows a woman in an apron cleaning a sofa, with a "40% Off" badge, "Home Cleaning" and a subline. A floating 4-icon glass nav has the active Home icon in a yellow circle.
- Centre phone ("Cleaning"): a hero photo card of a smiling man in a green apron and yellow gloves ("Full Deep Clean", "40% Off") with pager dots. Below are glass list rows with a photo, title ("Quick Bathroom Clean", "Quick Kitchen Cleaning", "Sofa & Carpet Cleaning"), price ($250, $220) and a "Book Now" pill.
- Right phone (detail): a full-bleed photo of a man in an orange shirt and blue overalls with a pressure-washer spray, a "$275" yellow price pill, "Home Deep Clean" with 4.0 stars, "Premium / Classic" segmented options with a "20% off" tag, a description, and a bottom bar with a chat icon, "Book Now" and a yellow bag button.

**Colours:** Sage/teal-gray glass panels, warm yellow glow in the top corners, yellow accent (about #F6C445), white text on photos.

**Key UI patterns:** Big two-line greeting title; glassmorphism cards over a gradient; full-bleed photo detail with content sliding up over it; segmented tier choice.

**What to copy for MyTukang:**
- The large, bold greeting title on home. It gives the screen a clear hierarchy.
- The tier segmented control ("Premium / Classic"). It maps to our 3 estimate tiers.
- Full-bleed photo at the top of the tukang profile, with the content card sliding over it.
- Do NOT copy the glass blur or the low-contrast text on glass. It breaks our 7:1 rule and our "solid, no transparency" rule.

---

## 04 — Best Handyman, yellow (`04-best-handyman-yellow.png`)

**What it is:** Two phones: an onboarding screen and a "Choose Your Magic" home.

**Layout:**
- Left phone (onboarding): the top half is a saturated yellow-orange photo panel of a grinning man in a yellow hard hat, red plaid shirt and gray apron holding a paint roller (the roller breaks out of the frame). Below it are a white rounded sheet with pager dots, the bold title "Best Handyman for Your Home", the subline "We guarantee your satisfaction with certified workers", a "Skip" link and a green square arrow button.
- Right phone (home): "Hi, Linda" with an avatar and a bell with a red "1" badge. "Choose Your Magic ✨ / Total 7 Services", then a row of 4 tiles (Roof, Painting, Pipe as gray line icons, and a solid green "4+ More" tile). "Recomended for You / 6 Workers Available / View All", then two large worker cards. Each card has a full cut-out photo of the worker standing on a pastel tinted panel (Noah in a blue cap and blue work shirt with arms crossed, on mint; Richard, an older man with a red beanie and white beard, on lavender), with a white info block under it: name, green check + "Roof Specialist" / "Painting Expert", "★ 5.0 (2k)" and "$40/Hr" / "$30/Hr". A dark navy nav bar has 4 icons (home active, document, search, bookmark) and a notch bump at the top centre.

**Colours:** Warm yellow/orange photo ground, white surfaces, dark navy (about #1E2A4A) nav, green accent for the CTA and "More" tile, pastel mint and lavender behind workers.

**Key UI patterns:** Photo-led onboarding with the subject breaking the frame; worker cards led by a big portrait on a pastel tint; "+N More" as the last category tile; worker count line under the section title.

**What to copy for MyTukang:**
- Worker cards led by the photo: large portrait on a tinted panel, then name, verified skill line, rating + count, price. Our violet tint (#EDE9FE / #2E1065) replaces the mint/lavender.
- "6 Workers Available" style meta under a section title.
- Photo-led onboarding/login hero with a real tukang.
- Do NOT copy the yellow ground or the green button.

---

## 05 — Gojek home (`05-gojek-home.png`)

**What it is:** The real Gojek super-app home screen (Indonesian UI) inside an iPhone frame.

**Layout:**
- Top: a green header with the Gojek logo, a wallet pill "Rp 120.500" with a "3" badge, and a white search bar "Mau cari layanan?" with "Lokasi Kamu: Cikoko" on the right.
- Middle: a promo banner "Promo Jajan Hemat Gajian, Hemat hingga 90%" with an illustrated Gojek driver and a red "Pesan Sekarang" button. Below it is a 5-column grid of round coloured service icons (GoRide, GoCar, GoFood, GoSend, GoShop, GoPay, Gopulsa, Lainnya ×2). Then two side-by-side promo cards (red "Promo Hari Ini / Diskon Gila-Gila!" with food, teal "GoClub +60 XP / Cek Saldo & Check-in") and two more cards ("GoRide Cepat & Aman ke Mana pun" with a scooter illustration; "Status Pesanan — GoFood — Driver sedang menuju lokasi kamu" with "Lihat Detail").
- Bottom: a white tab bar with icon + label (Beranda active in green, Promo, Chat, Eksplor).

**Colours:** Gojek green (about #00AA13), a red promo accent, multi-colour round service icons, white ground.

**Key UI patterns:** Dense service grid of round icons with short labels; balance pill in the header; an "order status" card on the home screen; Indonesian microcopy.

**What to copy for MyTukang:**
- The "Status Pesanan" card idea: show the active order's live status right on Beranda.
- Short Indonesian labels under each service icon ("Lainnya" for more).
- Do NOT copy the density (too many promos for our audience), the green, or the multi-colour icon set.

---

## 06 — Grab home (`06-grab-home.png`)

**What it is:** The Grab app home screen (Vietnam market, ₫ prices) in an iPhone frame.

**Layout:**
- Top: a mint-to-teal gradient header with a scan button, a white "Search places" pill, a yellow "G" points coin, and a profile avatar.
- Middle: a 4-column grid of rounded-square mint tiles with 3D-style illustrated icons (Car, Bike, Food, Express, Mart, Dine Out, Ride later, and "All" as a 2×2 green square). A small "View" payment card with a Mastercard logo. A large illustrated banner (sea, karst rocks, an orange-sailed junk boat) with "Buy Travel Pass now ➜" and "Save up to 2.448.000₫ for just 25.000₫". A horizontal row of light-blue promo cards ("10% off All ride types", "25% off Airport rides", "25% off Pre-booked rides") with car/plane art.
- Bottom: a white tab bar with icon + label (Home active in green, Payment, Activity, Messages).

**Colours:** Grab green (about #00B14F), mint tile backgrounds (about #EAF7F1), light-blue promo cards, white ground.

**Key UI patterns:** Rounded-square tinted icon tiles with the label below; "All" tile as the last item; calm whitespace between sections; horizontally scrolling offer cards.

**What to copy for MyTukang:**
- The category grid recipe: rounded-square tinted tile, one clear icon, short bold label under it, and an "All" tile last. This matches our 56px / 18px-radius category tile.
- The calm spacing. Grab is much less crowded than Gojek.
- Do NOT copy the 3D illustrated icons (we use Lucide) or the mint/green.

---

## 07 — Airbnb (`07-airbnb.png`)

**What it is:** Three Airbnb screens from an older app version, labelled frame1–frame3: login, Explore, and "Unique stays".

**Layout:**
- frame1 (login): a close "×", the coral Airbnb logo, "Log in to Airbnb", a "Country/Region: United States (+1)" dropdown, a "Phone number" field, a gray disabled "Continue" button, "or", outlined buttons "Continue with email / Facebook / Google", and "New to Airbnb? Sign up".
- frame2 (Explore): a link "Get the latest on our COVID-19 response", a floating search pill "Where are you going?", and a large dark-green hero card "Go Near — Settle in somewhere new…" with a white "Explore nearby" button over a night photo of a lit modern cabin under the aurora. Photo tiles start below.
- frame3 (Unique stays): a full-bleed night photo of a glowing glamping tent with string lights, a white pill "< Add a location / Add dates", the title "Unique stays" and a subline. Below: "Explore all types of unique stays" with white tiles (Treehouses, Floating homes, Huts) using thin line icons.
- Bottom on frames 2 and 3: a white tab bar with icon + label (Explore active in coral, Saved, Trips, Inbox and Profile with red dots).

**Colours:** White ground, near-black text, Airbnb coral/red (about #FF385C) used only for the logo, active tab and dots; colour comes from the photos.

**Key UI patterns:** Phone-number-first login; disabled CTA until input is valid; floating search pill; full-bleed photo hero with a single white button; restraint (one accent colour, used sparingly).

**What to copy for MyTukang:**
- Login: phone number with a country prefix, a primary button disabled until valid, then alternatives. This matches our Login → OTP flow.
- Accent restraint: the brand colour appears only on the logo, the active tab and badges. Do the same with violet.
- The full-bleed photo hero with one button.
- Do NOT copy the coral.

---

## 08 — Thumbtack (`08-thumbtack.png`)

**What it is:** Two tilted white iPhones showing Thumbtack's search home and a results list.

**Layout:**
- Right phone (home): the blue round "T" logo and a hamburger. A bold headline "Find local professionals for pretty much anything.", a search field "Who do you need to hire?" with a blue search button, and "See how it works". A category grid with small coloured line icons (Home, Weddings, Events, Wellness, Lessons, More). "Popular services in San Francisco." with photo cards (House Cleaning — "76 pros near you"; Piano Lessons — "55 pros near you", a girl at a piano).
- Left phone (results): the headline "House cleaners in Atlanta, GA", a purple pill "54 near you", filter dropdowns ("Square footage", "Filter"), and a list of pro cards. Each card has a round avatar, a business name (Cate's Home Spritz, JM House Cleaning, City Maid Heroes), a gold star rating with count (4.9 (71), 4.0 (49), 4.6 (37)), "10 Years in business", "106 Hires on Thumbtack", a price "$155 / starting cost" or "$125", and a blue "View Profile" button.

**Colours:** White, Thumbtack blue (about #009FD9) for buttons, a purple count pill, gold stars, small multi-colour category icons.

**Key UI patterns:** Trust signals on every pro card (years in business, number of hires, rating count); "N near you" count pill; "starting cost" price label; one clear button per card.

**What to copy for MyTukang:**
- Trust lines on the tukang row: "X tahun pengalaman", "Y pekerjaan selesai", rating with review count.
- The "54 near you" count pill above the list ("5 tukang di dekatmu").
- One action per card (our tonal "Pilih").
- Combine with 04: the photo leads the card, the Thumbtack trust lines sit under it.
- Do NOT copy the hamburger or the blue.

---

## 09 — P&L calendar, light (`09-pnl-calendar-terang.png`)

**What it is:** A desktop-style monthly trading P&L calendar for March 2025, light theme.

**Layout:**
- Top: a "Today" outlined button, ‹ "March 2025" › arrows, and on the right "Monthly stats: $65.47" in a mint pill, "Trading days: 20" in a gray pill, and a settings gear.
- Middle: a 7-column Monday-first grid (MON…SUN) with thin gray cell lines. Trading days have a tinted block inside the cell: mint with a teal amount for profit ("$66.20", "Trades: 12") and pink with a red amount for loss ("-$102.62", "Trades: 10"). Weekends (SAT/SUN) are empty. Days from the previous and next months (24–28 Feb, 1–6 Apr) are shown without data.
- Bottom: the last row ends with 31 ("$40.40 / Trades: 4").

**Colours:** White, light gray grid lines, mint (about #E6F7F5) + teal text for gains, pink (about #FDECEC) + red text for losses.

**Key UI patterns:** Month header with prev/next arrows and a "Today" jump; summary pills for the month; each day cell shows an amount plus a count; a signed amount ("-$") so the meaning does not depend on colour alone.

**What to copy for MyTukang (Penghasilan screen):**
- A month grid where each worked day shows the amount earned and the job count ("Rp 350.000 / 2 pekerjaan").
- Summary pills at the top: monthly total and days worked.
- Prev/next month arrows plus a "Hari ini" button.
- Do NOT copy the hard grid lines (we use no borders) or the teal/pink. Use our status tints, and always keep the text label or sign so colour is never the only signal.

---

## 10 — P&L calendar, dark (`10-pnl-calendar-gelap.png`)

**What it is:** A mobile "Daily PNL" calendar for 2025-05 on a dark ground, from a crypto exchange.

**Layout:**
- Top: the title "Daily PNL", a segmented toggle on the right (bar-chart icon / calendar icon, calendar active), and ◂ "2025-05" ▸ centred below.
- Middle: a Sunday-first header (S M T W T F S), then a grid of rounded-square tiles with a gap between them, no lines. Each tile shows the day number in white and the signed value below it: dark-teal tile + green text for gains ("+0.15", "+45.65" on day 8), dark-maroon tile + red text for losses (days 2, 3, 4: "-0.03", "-0.04", "-0.09"). Empty leading days have no tile.
- Bottom: "Cumulative PNL", the date "2025-05-31", and a large green total "+141.88 USD".

**Colours:** Charcoal ground (about #1E222B), slightly lighter teal-gray tiles (about #22302F), maroon tiles (about #3A2429), green (about #2EBD85) and red (about #F6465D) text.

**Key UI patterns:** Separated rounded tiles instead of grid lines; a chart/calendar view toggle; a large cumulative total under the grid; signed numbers.

**What to copy for MyTukang (Penghasilan screen):**
- This is the better base for our calendar: rounded tiles with gaps, no borders, day number on top and the amount below. It fits our card rules.
- The large monthly total under the grid ("Total bulan ini: Rp 4.200.000").
- The chart/calendar segmented toggle.
- Tukang earnings are never negative, so we only need "earned" vs "no job" tiles (tinted violet vs plain surface), with today ringed in primary.

---

## 11 — FOMO app (`11-fomo-app.png`)

**What it is:** A marketing render of the FOMO crypto trading app: a black phone fading into a black background.

**Layout:**
- Top: the white FOMO logo (two interlocking rounded shapes) and a bell. The balance "$163,293.86" with "▲ 6.88% 24h" in green, and a bright periwinkle-blue "Deposit" button with a soft glow on the right.
- Middle: a horizontal row of dark trader cards (threadguy +$134.12K, andy8052 +$84.12K, saylo…), each with an avatar, a coin icon and a green gain. Then underline tabs (☆, Verified active with a periwinkle underline, Trending, Graduated). Then a token list: round coin avatars with a small blue verified badge (PENGU, DOGE, PEPE, SHIB, MOG, 67), "MC $529.5M" with a small "MC" tag and stacked holder avatars, and the price on the right with a green ▲ or orange-red ▼ percentage.
- Bottom: the floating nav, almost hidden by the fade-out.

**Colours:** Near-black (about #07070C), dark-gray cards (about #15151C), one accent: periwinkle blue (about #5B6CF0). Green and red only for gains and losses.

**Key UI patterns:** Dark ground with exactly one accent colour; one big number at the top with one primary button beside it; round avatar + verified badge rows; underline tabs.

**What to copy for MyTukang (dark mode):**
- One accent only on a near-black ground. For us that is violet #A78BFA on #060510.
- The header layout: one large figure (for a tukang: this month's earnings) next to one primary button.
- The verified badge on the round avatar's corner for KTP-verified tukang.
- Do NOT copy the periwinkle, and do NOT copy the fade-to-black or the dim gray text (our muted text stays at #9CA3AF or brighter).

---

## 12 — FOMO bottom nav (`12-fomo-bottom-nav.png`)

**What it is:** A close-up crop of the bottom of the FOMO app, focused on the bottom navigation, on a periwinkle background.

**Layout:**
- Top of the crop: the end of a list row ("MON $0.0236").
- Middle: a floating dark pill-shaped nav bar, inset from the screen edges, slightly translucent so the list shows faintly behind it. It holds 5 icons and no labels: Home (active), Search, the FOMO logo, a people/friends icon, and a green round profile/logo avatar. The active Home icon is solid white inside its own lighter glass capsule with a faint violet glow. The inactive icons are gray outlines.
- Bottom: the list continues under the pill ("$11M MC", "▲ 23.08%"), then the iPhone home indicator.

**Colours:** Black/charcoal pill, white active icon, a light glass capsule with a subtle violet tint, gray inactive icons.

**Key UI patterns:** Floating pill nav detached from the edges; icons only; the active tab marked by a filled capsule behind the icon, not by colour alone.

**What to copy for MyTukang:**
- The floating pill nav, inset 16px from the sides, with a raised shadow.
- The active tab as a filled tinted capsule behind the icon (violet tint #2E1065 dark / #EDE9FE light) with the icon in primary.
- Do NOT copy the translucency. Our steering requires solid surfaces.
- See the label conflict noted in "OUR OWN VERSION".

---

## 13 — FOMO home (`13-fomo-home.png`)

**What it is:** The full FOMO home screen in a gold/bronze-framed iPhone on a periwinkle-to-lavender gradient background.

**Layout:**
- Top: the FOMO logo, the balance "$122.19" (the cents ".19" in dim gray), "-$4.68 24h" in red, and a muted periwinkle "Deposit" button.
- Middle: two horizontally scrolling promo cards with a dark violet-to-purple gradient ("Monad — Trade Monad tokens now" with a violet rounded-diamond icon; "Base — Trade FAI, AERO, SKI…"). "Weekly Top Trades" with trader cards (freakofnature +$33,109.61, 4pfcoyote +$30,070.88). Pill filter chips (★, Verified, Trending active with a lighter fill, Most held, Gr…). A token list (arc, VFY, SPSC, KABUTO, MON) with prices and red/green percentages.
- Bottom: the same floating pill nav as image 12, with Home active in a glass capsule.

**Colours:** Near-black ground, dark charcoal cards, a violet/indigo accent for the promo cards and the button, green/red only for change values.

**Key UI patterns:** Gradient promo cards in the accent hue; pill filter chips with a filled active state; consistent dark surfaces; the floating nav in context.

**What to copy for MyTukang:**
- The promo/hero card in a dark gradient of our own violet (#1A1033 → #2E1065) for the main Beranda card in dark mode.
- Pill filter chips with a filled active chip for the tukang list (trade, distance, rating).
- The whole-screen rhythm: big figure, one card row, chips, list, floating nav.

---

## OUR OWN VERSION

One direction for MyTukang that combines the strongest patterns above. It uses only Midnight Violet tokens from `.kiro/steering/design.md` and `lib/tokens.js`. No reference app's colours are used.

### Ground and accent (from 11 / 13, plus 07's restraint)
- Dark mode is the showcase: background #060510, card surface #1A1033, raised surface #221544, text #F9FAFB, secondary #D1D5DB, muted #9CA3AF.
- One accent: violet. Primary #A78BFA dark / #5B21B6 light, used only for the one primary button, the active nav tab, the active chip, selected rings and small badges. It is never used for body text.
- Amber #D97706 only for rating stars and the DEMO badge, with dark text. Green and red only for success and problems, always with a text label.
- Light mode keeps the same structure: white #FFFFFF ground, tinted cards #F5F0FF, soft violet shadow, no borders.

### Beranda (owner home): photo-led (from 02 / 04, layered like 01)
1. Header: logo left with the DEMO badge, one 40px avatar right. No hamburger, no extra icons.
2. Big two-line greeting (from 03), 22px/700.
3. Search pill (56px, raised, trailing round primary button) that overlaps the bottom edge of the hero (from 01).
4. Hero card (20px radius, 24px padding): a real, self-hosted tukang photo on a violet gradient (#1A1033 → #2E1065 dark; #F5F0FF → #EDE9FE light), the subject allowed to break the top edge (from 04), a 2–3 word title, and one button "Pasang Pekerjaan".
5. Active order card (from Gojek's "Status Pesanan", 05) when an order exists.

### Service category grid (from 02 / 05 / 06)
- 3 columns, 56px rounded-square tiles (18px radius, card surface + soft shadow), one Lucide icon each, a 15px/700 label under the tile, no card around it.
- The 6 trades: Batu, Kayu, Cat, Keramik, Plafon, Serabutan. If a "Semua"/"Lainnya" tile is needed it goes last (06).
- Selected tile = solid primary with a 2px ring and a small check badge (02).

### Tukang cards led by photos (from 04 / 08)
- Card: a large portrait on a violet tint panel (#EDE9FE light / #2E1065 dark) at the top (04), then name 17px/700 with the verified badge on the avatar corner (11), the trade line, Thumbtack-style trust lines (08): "★ 4.8 (52)", "7 thn pengalaman", "38 pekerjaan selesai". Price 17px/700 with "/hari", the rate-band pill, and ONE tonal "Pilih" button.
- Above the list: a count pill "5 tukang di dekatmu" (08) and pill filter chips with a filled active chip (13). The list shows at most 5 tukang.
- Until a real photo exists: a gradient avatar with initials on the same tint panel.

### Bottom nav: floating pill (from 12 / 13)
- A pill bar inset 16px from the sides and 12px above the safe area, solid raised surface (#221544 dark / #FFFFFF light) with a raised shadow, 999px radius. No translucency.
- The active tab is a filled capsule (56×32) in violet tint behind a primary-colour icon (12). Inactive icons are muted gray.
- **Conflict to resolve before building:** this brief asks for icons only, like FOMO. The current steering (`.kiro/steering/design.md`, "Navigation") requires an icon + text label on every tab plus a 3px indicator. Recommendation: keep the floating pill and the capsule, and keep a 12px/700 label on the active tab at minimum, because the MyTukang audience includes users for whom icon-only navigation is harder to read. The owner should decide, then update the steering file to match.
- Tabs stay the same 4: Beranda / Cari Tukang / Pesanan / Chat (Tukang Mode: Beranda / Permintaan / Pesanan / Chat).

### Tukang profile and booking (from 01 / 03 / 07)
- A full-bleed photo at the top with the content card sliding over it (03), a gallery strip of past jobs (01), a trusted-professional row with round chat/call buttons (01), and the 3 estimate tiers as a segmented control (03).
- A sticky action bar: amount on the left, one primary button on the right (01, Airbnb "Reserve" pattern).

### Login (from 07, photo from 04)
- Phone number with a +62 prefix, a primary button disabled until the number is valid, and the ID/EN toggle. Above the form, a photo-led hero of a real tukang (04). The two doors (new user / Beta mode) stay as the steering describes.

### Penghasilan: income calendar grid (from 09 / 10)
- Header: ‹ month › arrows plus a "Hari ini" chip (09), and a chart/calendar segmented toggle (10).
- Summary pills: monthly total and days worked (09).
- Grid: 7 columns, Monday-first (Indonesian convention, as in 09), rounded 8px tiles with 4px gaps and no lines (10). A worked day = violet tint tile with the day number 15px/700 and the amount below in short form ("350rb") plus the job count. A day off = plain surface. Today = 2px primary ring. Earnings are never negative, so no red tiles. Do not rely on colour alone: worked days always show the amount.
- Under the grid: "Total bulan ini" and a large 22px/700 figure (10).

### What we deliberately do not take
- Any reference app's brand colour (green, teal, yellow, Gojek/Grab green, Airbnb coral, Thumbtack blue, FOMO periwinkle).
- Glassmorphism and translucency (03, 12), faded or dim text (11, 13), hard grid lines (09), hamburgers and crowded headers (02, 08), dense promo stacks (05), 3D or multi-colour icon sets (05, 06). We use Lucide only.
