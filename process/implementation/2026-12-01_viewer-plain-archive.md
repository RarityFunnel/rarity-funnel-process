# Implementation · Source archive viewer v10 · plain archive

Date: 1 December 2026 (Panama), after 19:53. Prepared by the Claude lane «analista, revisión, análisis, fuentes». Base commit: `2ce1c74` (v08 reading room + overview).

David's direction (19:53): the viewer competed with the Rarity Funnel home page; it is a source archive and clarity comes first. It mixed Spanish and English. It should be a cold, clear archive with well-structured sources; the many points and unlabelled numbers (e.g. clicking a station and seeing «7») were not intuitive.

Interface only; canonical JSON, wording, record types, classes and counts unchanged. Supersedes the v08 visual layer (`2026-12-01_viewer-reading-room.md`), which remains as history.

## Changes
- Overview: title «Source archive», one paragraph, a table of the four doors (status, research cards, We know / We infer / We don't know, cited works), one button to browse AlbaView, and the definitions of the three classes.
- Interface language: English throughout. Class labels: We know (`sabemos`), We infer (`inferimos`), We don't know (`no-sabemos`); data ids unchanged. «Glosario» becomes «Glossary». «References» becomes «Cited works».
- Sources: door switch, one plain summary sentence with every count labelled, one thin proportional bar, a section index (select on narrow screens), filters (research cards / cited works, class, search), and results as a table with labelled columns.
- Removed: point field, journey stations, large display numbers, index rows with arrows.
- Detail panel: facts table (class, section, cited works, consulted), then claim, what the cited works support, limits, cited works.
- Card texts, citations and glossary definitions remain in Spanish, stated once per view («English versions are in preparation»). Translating them is a data task, not an interface change.
