# Design — steering-rebuild (R1)

- Each steering file opens with a "Source of truth" line pointing to the Final and the rule "the Final wins; legacy-only rules have no force".
- product.md is rewritten section by section from the Final, citing rule codes (A-01, B-07, …) so every number can be traced.
- structure.md keeps the stack and plate sections, replaces the material-advance entity with `MaterialPurchase` (Three Materials Channels), adds `Strike`, `PenilaianPemilik` (Homeowner Assessment, AD-12) and `AuditLog` (31 entities), and copies the §2.9 diagram and transition table.
- tech.md keeps stack, AHSP, work class and git rules; fixes anti-fraud, timers, SIMULASI screens and the language rule.
- design.md receives targeted edits only (themes, contrast numbers, Scope part count, sizing section, demo account wording, verification widths).
- New files use Kiro front matter: `inclusion: fileMatch` + `fileMatchPattern` array (pricing-rules.md, testing.md); `inclusion: auto` + `name` + `description` (anti-fraud.md).
- NOTICE.md defers to SYSTEM.md. Evidence: no `d=` path string in `mockup/assets/halloween/*.svg` matches any path in `openmoji-reference/*.svg` (checked this session).
- App-code drift found during the audit is recorded in STATUS.md "Known bugs" for a later session; it is not fixed here.
