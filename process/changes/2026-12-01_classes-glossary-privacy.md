# Source classes, glossary and historical public extract · v01

Date: 2026-12-01. Scope: David's direct request to the GitHub Source Guardian.

## Baseline and preserved work

Baseline: `6bf82c7378dbe327a827fe691b1c707689f595ea`, including EI's `bd2629e903bfb45bd0eca44a68b2a07b435787d5` and Claude's merged viewer cleanup. Neither patch is reapplied. Concurrent commits `248b498b65983319a155f3f8806871807e61307a` (class summary/counts) and `8e504923946c6950f35742f65e9a4ad98b3a0154` (approved app icon v20 Núcleo) were reviewed and integrated before publication. The subsequent RF purple accents from `8b39f051f182e4f66a84a9755630732a86b0d2f7` are also preserved. Final parent: `8b39f051f182e4f66a84a9755630732a86b0d2f7`. Their class summary, counters, approved app icon, themes and design are retained.

The current canonical source cards, references, glossary, section JSON and book crosswalk are unchanged. The viewer reads these JSON files directly; it has no second catalog.

## Viewer

- Every source card and its detail display the recorded class and the author's exact explanation: **Sabemos · Está medido.**, **Inferimos · Se deduce de un modelo o de un cálculo.**, **No sabemos · Es una pregunta abierta.**
- Class filters preserve their state in the URL and wrap on narrow screens.
- Twelve cards have no recorded class. They display **Sin clase**, can be filtered separately, and are not assigned an epistemic category by the viewer. Counts: 18 / 27 / 31 / 12, total 88.
- **Glosario** reads `catalog/glossary.json`: 45 terms, searchable definitions and links to related cards; the displayed count is derived from JSON.
- The public reference view retains Claude's exclusion of internal reference variants: 128 visible records out of the existing 147-record catalog. These are records, not a verified count of unique publications.

## Authorized historical withdrawal

`originals/experience/r16-v06-e14/albaview-sources.json` is now explicitly a **PUBLIC_HISTORICAL_LINK_EXTRACT**: 87 historical identifiers, original titles and 256 external URL occurrences after per-card deduplication. It is not the complete original and not the current 88-card catalog.

All free-text citation notes, narrative fields, internal references, private links, origin locators and technical metadata are excluded from this historical extract. This narrow allowlist avoids retaining internal editorial notes embedded in otherwise public-looking citation text. Current canonical cards are unaffected.

The exact complete original was first preserved in the authorized **private** source repository at commit `6659f1a84695bf96999a3cc51ea043853e1d1e96`. Readback matched all four uploaded files; original Git blob `86ef678bb840760a7d417072cf88d20fd9b743e5` matched the public baseline exactly.

- Original: 240,506 bytes; SHA-256 `2ab265bd096bf4eade74fb6a777903a63fc5604270c3781cd33edd53696795a2`.
- Public extract: 26,979 bytes; SHA-256 `b872dbeeb0a07529f6316af0c924c07fcc82051dfe4ee41125eeebee1a0c80f0`.
- The corresponding provenance input is relabelled as an extract; the withdrawal is recorded in `provenance.json`.
- **No Git history is rewritten.** Earlier public commits still contain their original contents, as explicitly requested. This is a current-file withdrawal, not removal from history or a claim that the entire repository has been audited for private data.

## Verification and limits

See [test record](../tests/2026-12-01_classes-glossary-privacy.md). No canon, manuscript, CURRENT, source classification or immersive experience build is changed. Missing classes are returned to EI for review; some cards may intentionally describe artistic choices rather than empirical claims.
