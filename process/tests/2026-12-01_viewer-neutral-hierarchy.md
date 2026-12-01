# Validation · Neutral viewer hierarchy · v06

Date: 1 December 2026 (Panama).

Implementation prepared from `bce156ac378446512d09c14ac5e120a910c56986`. Local automated and browser checks passed. Production deployment not yet attested.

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
