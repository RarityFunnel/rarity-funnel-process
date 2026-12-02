# Implementation · repository rename for the short address

Date: 2 December 2026 (Panama). Prepared by the Claude lane «analista, revisión, análisis, fuentes».

## Decision
David wanted the archive at a short `.github.io` address (1 Dec 2026, 19:43). GitHub serves the bare address `https://rarityfunnel.github.io/` only from a repository named exactly `rarityfunnel.github.io`. Two options were put to David on 2 Dec 2026: (a) he creates a new repository for the viewer and this one becomes `rarity-funnel-sources`; (b) Claude renames this repository to `rarityfunnel.github.io` at once. David chose (b): «Renombro el actual ya».

Consequence recorded: the repository is not named «sources» (David's wish of 30 Nov 2026 remains open; it would need a second repository).

## Status · 2 Dec 2026
PREPARED, RENAME PENDING. The rename request from this session was refused by the GitHub connection («Repository settings writes are not permitted through this proxy», HTTP 403). The rename must be done by David in GitHub: Settings → General → Repository name → `rarityfunnel.github.io`. Live links were returned to the current name; GitHub forwards the old repository URLs after a rename, so they keep working either way.

## Changes prepared (take effect when the repository is renamed)
- Repository `RarityFunnel/rarity-funnel-process` (id 1457863516) to be renamed `RarityFunnel/rarityfunnel.github.io` (pending, David).
- GitHub Pages: same source (`main`, root); the archive is served at `https://rarityfunnel.github.io/`.
- `rarity-funnel-process/index.html`: forwarding page so `https://rarityfunnel.github.io/rarity-funnel-process/` (and its `#…` links) opens the archive at the new address.
- Live links: unchanged for now (GitHub forwards repository URLs after a rename). README address to be updated after the rename is confirmed. Historical process records keep the old address as written at the time.
- Not changed here: the link in the immersive website footer (separate repository, lane «RF Navegación y Home»), which should point to `https://rarityfunnel.github.io/`.
