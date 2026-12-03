# Implementation · repository rename for the short address

Date: 2 December 2026 (Panama). Prepared by the Claude lane «analista, revisión, análisis, fuentes».

## Decision
David wanted the archive at a short `.github.io` address (1 Dec 2026, 19:43). GitHub serves the bare address `https://rarityfunnel.github.io/` only from a repository named exactly `rarityfunnel.github.io`. Two options were put to David on 2 Dec 2026: (a) he creates a new repository for the viewer and this one becomes `rarity-funnel-sources`; (b) Claude renames this repository to `rarityfunnel.github.io` at once. David chose (b): «Renombro el actual ya».

Consequence recorded: the repository is not named «sources» (David's wish of 30 Nov 2026 remains open; it would need a second repository).

## Status · 2 Dec 2026, 21:12 (Panama)
DONE. David renamed the repository in GitHub (screenshot shared in the chat, 21:12). Repository id 1457863516 unchanged. Earlier the same day: PREPARED, RENAME PENDING. The rename request from this session was refused by the GitHub connection («Repository settings writes are not permitted through this proxy», HTTP 403). The rename must be done by David in GitHub: Settings → General → Repository name → `rarityfunnel.github.io`. Live links were returned to the current name; GitHub forwards the old repository URLs after a rename, so they keep working either way.

## Changes
- Repository `RarityFunnel/rarity-funnel-process` (id 1457863516) renamed `RarityFunnel/rarityfunnel.github.io` by David. GitHub forwards the old repository URLs.
- GitHub Pages: same source (`main`, root); the archive is served at `https://rarityfunnel.github.io/`.
- `rarity-funnel-process/index.html`: forwarding page so `https://rarityfunnel.github.io/rarity-funnel-process/` (and its `#…` links) opens the archive at the new address.
- Live links updated to the new name in `index.html`, `assets/rf-sources.js` and `README.md`. Historical process records keep the old address as written at the time.
- Not changed here: the link in the immersive website footer (separate repository, lane «RF Navegación y Home»), which should point to `https://rarityfunnel.github.io/`.
