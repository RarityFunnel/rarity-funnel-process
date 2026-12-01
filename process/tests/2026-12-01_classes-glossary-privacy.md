# Source Explorer verification · v01

Date: 2026-12-01. Baseline `6bf82c7378dbe327a827fe691b1c707689f595ea`.

## BEFORE observed in production

The browser displayed 88 cards and found **El reloj de la expansión** with class `inferimos`. EI's sync is present. Claude's new viewer, official RF icon, class filters and glossary are already deployed; their work is preserved.

## Automated checks

- `node --check assets/rf-sources.js`
- `python tests/validate_archive.py`: canonical card/section consistency, book relationships and file hashes.
- `python tests/validate_public_extract.py`: restrictive historical field allowlist, private-link exclusion, class coverage, UEC title/class and glossary relationships.

## Browser and deployment

Local Chromium checks passed: all 88 cards rendered through Show more; class filters returned 18, 27, 31 and 12; class selection survived reload; UEC card and detail showed the exact explanation; glossary displayed 45 terms and searching “reloj” returned its expansion-clock definition and working card link; light theme worked. Responsive iframe viewport 390 × 844 CSS pixels (375 px document width after desktop scrollbar) showed no horizontal page overflow; filters, search, card detail and glossary were exercised. This is a responsive-layout test, not device emulation. Browser DevTools is disabled by the environment; no physical device, touch input or mobile Safari was tested. Concurrent icon/count changes were subsequently integrated and rechecked. Immutable commit readbacks, Pages deployment and final production screenshots are recorded in the Guardian's AFTER delivery; preparation is not deployment.

## Scope limits

The phone check uses a responsive iframe viewport in Chromium, not a physical phone or Safari. Twelve cards remain without a class in the authoritative JSON. The entire historical Git repository is not purged or reclassified.
