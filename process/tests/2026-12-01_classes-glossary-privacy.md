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

## AFTER production verification

Implementation commit: `0b6a1347c393f072325eacd44ff7efc0c40c4dc1`. GitHub Pages run [46732315472](https://github.com/RarityFunnel/rarity-funnel-process/actions/runs/46732315472) completed successfully. Nine changed files were retrieved individually by immutable commit and matched exactly. A fresh download of all 72 committed files passed both validators (71 manifest hashes). Sixteen canonical catalog/section files matched the baseline byte for byte.

Public HTTP readback returned 200 and matched the committed bytes for index.html, both viewer assets, the glossary and the historical extract. Production browser checks found 88 cards, UEC with the exact Inferimos explanation, and 45 glossary terms. The live public page was also tested inside a 390 × 844 CSS-pixel iframe: no horizontal document overflow; UEC search, class filter, detail dialog and glossary worked. This does not attest physical-phone, touch or Safari compatibility.

Production screenshots were preserved with the Guardian AFTER delivery: desktop 1223 × 936; mobile glossary and mobile UEC detail each 390 × 844. Their SHA-256 hashes are respectively `b357dccb732056b89b2d6d335a74e1247df4bd2828164fabe7f62f665e706a5e`, `8397bf4fb8093a8ca3550fc629b37ecbc750c7d017055720c231e4912213b1b9`, and `40384d426db346c80a0cec037d8b8cc7702dce52f1e72302d45c7a62b023d98f`. This readback addendum changes only records, not the tested interface or source data.
