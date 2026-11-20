// AHSP coefficients (SE 47/SE/Dk/2026 Lampiran VI), loaded from the official
// extract data/ahsp-se47-2026.json. That JSON is the ONLY coefficient source:
// it is never copied or edited here. Browser: fetched (cached by sw.js).
// Node tests (file: URL): read from disk. Any failure gives null, and every
// job then keeps the demo estimate.
const url = new URL("./ahsp-se47-2026.json", import.meta.url);

const load = async () => {
  try {
    if (url.protocol === "file:") {
      const { readFileSync } = await import("node:fs");
      return JSON.parse(readFileSync(url, "utf8"));
    }
    const res = await fetch(url);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
};

const raw = await load();
export const AHSP = raw && Array.isArray(raw.items) ? raw : null;
