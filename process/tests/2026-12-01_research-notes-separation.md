# Research / notes boundary validation · v01

Date: 1 December 2026 (Panama). Baseline: `73019a747f2bb45546ae1f42b203ae9b880db4e5`.

## Reproducible checks

- `node --input-type=module --check < assets/rf-sources.js`
- `node --test tests/catalog-model.test.mjs`: complete reviewed classification; disjoint partitions; certainty independent of type; unknown types excluded from research; no duplicated back-links for shared references; regression cases for twelve known notes.
- `python tests/validate_archive.py`: all manifest hashes and section/card relationships.
- `python tests/validate_public_extract.py`: original publication boundary, glossary and classes.

## Browser checks

Local browser PASS: 76 research cards; 12 separate notes, filtered 4 author / 7 design / 1 device; 128 reference records; 45 glossary terms; no note in the scientific certainty filter; legacy links open the correct Notes tab; unpublished doors show no AlbaView notes.

Mobile validation uses a narrow browser viewport, not a physical telephone. Local browser also confirmed zero research results for “Nota de autor”, the expansion-clock card with its class, automatic Notes routing for the old autor-frases deep-link, four author-only results and no horizontal body overflow at 390 × 844 (375 CSS-pixel content width with scrollbar). Unpublished-door notes are empty. Production verification and immutable commit readback are pending this commit.

## Production cache correction

Implementation commit `244fe7cea29b3788a99f5b75132b72025649cc69` passed 11/11 immutable changed-file readbacks and all validators (75 SHA-256 entries). Pages run 46745635019 succeeded. Production then exposed mixed cached assets: new Notes tab with old 88-card JavaScript and an empty Notes panel. Release-tagged script/module/data requests correct that failure; this is an observed deployment issue, not a passed production check. Recheck the corrected commit before claiming LIVE_VERIFIED.

## AFTER · production verified

Corrected runtime commit: `6ebe5d3a3e523d47666dd3ed5f7dad7371d7e20f`. [Pages run 46746105603](https://github.com/RarityFunnel/rarity-funnel-process/actions/runs/46746105603) completed successfully. Four changed files were read back exactly at the immutable commit. Release-tagged public HTML, script, module and canonical catalog returned HTTP 200 with byte equality.

Live desktop browser: 76 research cards; certainty counts 18/27/31 with no non-research “Sin clase” filter; 128 external reference records; 45 glossary terms. Notes shows 12 records and Author filter shows exactly four named author notes. Live responsive iframe: 390 × 844, body content width and scroll width both 375 CSS pixels; four author notes, separate totals, no horizontal body overflow. Screenshots recorded for desktop research, desktop author notes and live responsive notes. Physical phone and Safari were not tested.

Received parallel Dramaturgo guidance confirming the same 76 + 12 split. This viewer counts research cards, not all individual assertions inside them; reference records remain another unit. The English translation handoff refers to a legacy assets/archive.js UI; the active entry point uses assets/rf-sources.js. Original content translation and the external website's 44-versus-45 glossary alignment remain separate tasks.
