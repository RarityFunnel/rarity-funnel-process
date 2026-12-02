# Implementation · repository rename for the short address

Date: 2 December 2026 (Panama). Prepared by the Claude lane «analista, revisión, análisis, fuentes».

## Decision
David wanted the archive at a short `.github.io` address (1 Dec 2026, 19:43). GitHub serves the bare address `https://rarityfunnel.github.io/` only from a repository named exactly `rarityfunnel.github.io`. Two options were put to David on 2 Dec 2026: (a) he creates a new repository for the viewer and this one becomes `rarity-funnel-sources`; (b) Claude renames this repository to `rarityfunnel.github.io` at once. David chose (b): «Renombro el actual ya».

Consequence recorded: the repository is not named «sources» (David's wish of 30 Nov 2026 remains open; it would need a second repository).

## Changes
- Repository `RarityFunnel/rarity-funnel-process` (id 1457863516) renamed to `RarityFunnel/rarityfunnel.github.io`. GitHub forwards the old repository URLs.
- GitHub Pages: same source (`main`, root); the archive is served at `https://rarityfunnel.github.io/`.
- `rarity-funnel-process/index.html`: forwarding page so `https://rarityfunnel.github.io/rarity-funnel-process/` (and its `#…` links) opens the archive at the new address.
- Live links updated in `index.html`, `assets/rf-sources.js` and `README.md`. Historical process records keep the old address as written at the time.
- Not changed here: the link in the immersive website footer (separate repository, lane «RF Navegación y Home»), which should point to `https://rarityfunnel.github.io/`.
