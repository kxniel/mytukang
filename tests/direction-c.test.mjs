// Direction C implementation (spec .kiro/specs/direction-c-implementation/).
// One section per phase; each test names the requirement it covers.
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

// ---- P1: documents ----

test("R9.5: 'daftar sebagai' is banned in every UI string, with the Final §4.8 words", () => {
  for (const [k, v] of [...Object.entries(id), ...Object.entries(en)]) {
    assert.ok(!/daftar sebagai/i.test(v), `${k}: ${v}`);
    assert.ok(!/terbaik|dijamin 100%|nomor satu/i.test(v), `${k}: ${v}`);
  }
});

test("R4: Final §3.29 exists, interprets §1, and its table is pending owner ratification", () => {
  const f = read("docs/keputusan-final-mytukang-v1.1-en.md");
  const s = f.slice(f.indexOf("### 3.29"), f.indexOf("## 4. Final Platform Limitations"));
  assert.match(s, /Account sides and cross-side sanctions \(ratified 21 Nov 2026\)/);
  assert.match(s, /On any conflict, §1 governs/);
  assert.match(s, /proposed by the implementation session, pending owner ratification/);
  assert.match(f.split("\n").find((l) => l.startsWith("**Status:**")), /Amendment of 21 Nov 2026/);
});
