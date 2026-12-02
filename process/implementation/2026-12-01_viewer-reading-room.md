# Implementation · Source Explorer v08 · reading room

Date: 1 December 2026 (Panama). Prepared by the Claude lane «analista, revisión, análisis, fuentes» at David's request («El diseño del GitHub lo sigo viendo muy regular. ¿Podrías mejorarlo?»). Base commit: `a08ec2608068fd14b5c09a81f7032821997a339f` (v07, GitHub Source Guardian).

Scope: viewer interface only (`index.html`, `assets/rf-sources.css`, `assets/rf-sources.js`). Canonical JSON, card wording, record types, classes, counts and `assets/catalog-model.mjs` are unchanged. No second catalog.

## Changes
- Certainty field: each of the 76 research cards is one point (full, half or empty yellow mark), grouped by class with its count. Selecting a class filters the index; selecting it again shows all. A sentence states how many cards are inferred or open against those measured. With a section selected, counts are for that section and points outside it are dimmed.
- Journey: the long sidebar is replaced by twelve stations on one line (plus «Across the journey»), each with a small stack of its cards by class. Doors become a compact switch above the stations. The same strip filters Notes.
- Index: the three-column card grid is replaced by an editorial list ordered along the journey (section number, class mark, title, two-line claim, reference count).
- Detail: the modal becomes a side panel with a reading width, «Limits» marked with a lilac hairline, previous/next through the current list (also ← → keys) and a deep link.
- Palette: yellow is used only for certainty marks; the half mark is now half yellow (was half lilac). Lilac appears only as hairlines (selected tab, door, station, open row, limits). Highlights are white. Background has a near-black indigo glow.
- Typography roles unchanged (Display / Diatype / Diatype Mono with fallbacks). The licensed-font delivery gap recorded in v07 remains open.
- Asset query version `ui-v08-20261201`.

## Addendum · overview (arrival) screen · 1 December 2026, 19:47

At David's request («uno debería entrar a una pantalla inicial donde Rarity Funnel, qué es y las puertas»), using fermiexplorer.github.io as a structural reference (icon, title and one-line purpose; a notice band; a source line; then tabs). Approved by David at 19:47 («si perfecto»).

- New first tab «Overview», shown when the URL has no route: app icon, title, tagline, a short paragraph, a band explaining the three certainty marks, a source line, the four doors (AlbaView with its 76 points and 18 / 27 / 31; the other three «In preparation»), and links to How to read, Glosario and Updates.
- Existing links with a door, tab or record keep opening directly where they point.
- The «what it is» paragraph and the one-line door descriptions summarise David's definition of 12 November 2026; they are not the approved English text, which was not located. Pending: replace with the approved wording, or review by the Dramaturgo.
- Domain: a short address (rarityfunnel.github.io) requires a repository named exactly `rarityfunnel.github.io`. Recommended to David; not executed (repository rename and creation are his).
