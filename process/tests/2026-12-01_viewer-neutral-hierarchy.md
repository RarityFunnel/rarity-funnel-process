# Validation · Neutral viewer hierarchy · v06

Date: 1 December 2026 (Panama).

Implementation prepared from `bce156ac378446512d09c14ac5e120a910c56986`. Local automated and browser checks passed. Production deployment and browser verification completed; see AFTER below.

Required checks: archived hashes and relationships; record-type boundaries; unchanged source JSON; desktop dark and light rendering; distribution filter, toggle and keyboard focus; reference-to-card switch; separate Notes totals; glossary and expansion-clock card; narrow 390 × 844 viewport without horizontal overflow. A responsive browser viewport is not a physical phone test.

## Local AFTER

- Both Python validators pass; all 77 manifest file hashes verified. Five record-type tests pass.
- Desktop dark and light themes inspected in Chromium; neutral surfaces, larger text and active markers visible in the existing layout.
- Bar clicks produce 18 / 27 / 31 research cards; toggling the active class restores 76. Enter and Space activate the segments; focus stays on the segment after rendering.
- Selecting Inferimos from References switches to research cards and returns 27. Section 02 keeps the selected class, shows 3 matching cards and a 3 / 3 / 0 distribution of six cards.
- Search finds “El reloj de la expansión”; its detail dialog opens. Notes shows 12 with 4 / 7 / 1 split; Author filter returns four. Glossary shows 45 terms.
- A local iframe with 390 × 844 CSS-pixel viewport has body width = scroll width = 375 (scrollbar consumes 15 px). The three chart targets are at least 44 px tall. Class filtering returns 27 and Notes retains 12. No horizontal body overflow observed.
- One test locator initially expected a space after the section number; the DOM has adjacent number/title text. Corrected the locator to its actual title; no application failure or code change was involved.

Physical phone and Safari not tested. This validation concerns presentation and existing record relationships, not scientific review of the sources.

## Production AFTER

Runtime commit: `53f6df79d35d24c0b3f191386c3a9f4d615cc87a`. [Pages run 46764609209](https://github.com/RarityFunnel/rarity-funnel-process/actions/runs/46764609209) completed successfully. Eight changed files read back exactly at the immutable commit. The downloaded commit archive passed both validators, including all 77 SHA-256 entries. All 37 unchanged catalog, door and original files were byte-identical to the baseline; coverage metadata is the only changed catalog file.

Public HTML, CSS, JavaScript, catalog-model module, source-card catalog and glossary returned HTTP 200 and matched local bytes. Live desktop browser: 76 research cards, class filters 18/27/31, keyboard activation, reset to 76, dark/light themes, 12 separate notes and 45 glossary terms. Live public page inside 390 × 844 iframe: class filter returns 27; search finds “El reloj de la expansión”; reset returns 76; Notes shows 12 (4/7/1). Body width and scroll width both 375 CSS pixels; no horizontal body overflow. Screenshots retained for desktop overview, card reading, light mode and live responsive viewport.

The iframe runs the actual public page; this is not a physical-phone or Safari test. Screenshot evidence is stored with the Guardian's AFTER record, not mixed into the source catalog. The checks do not claim full accessibility certification or scientific validation.
