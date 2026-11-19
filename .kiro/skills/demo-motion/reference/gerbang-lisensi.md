# License gates / Gerbang lisensi

Run every gate BEFORE the first render (step 3 start, and again before step 6).
Jalankan semua gerbang SEBELUM render pertama.

If any gate fails: STOP and report to the user. Do not render first.
Jika ada gerbang yang gagal: BERHENTI dan laporkan. Jangan render dulu.

## Gate 1: Remotion team size

- Ask or find out how many people work on the project and whether a company is involved.
- Pass: individual or team of up to 3 people.
- Fail: more people, or a company use that needs a company license, without one confirmed by the user.
- Source: https://www.remotion.dev/docs/license (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## Gate 2: Openverse license per track

- For every track or SFX, record title, creator, license, license URL and source URL.
- Pass: the license allows the intended use (commercial or not) and the attribution text is ready.
- Fail: non-commercial item in a commercial demo, unknown license, or missing attribution info.
- Source: https://api.openverse.org/ (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## Gate 3: GSAP exception

- Only if GSAP is used. Confirm the project is not embedding GSAP into a competing no-code animation builder for Webflow.
- Pass: not such a product, or Motion is used instead.
- Source: https://gsap.com/standard-license (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## Report format

State which gate failed, the evidence, and what the user must decide. Do not proceed until the user answers.
