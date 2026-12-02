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
