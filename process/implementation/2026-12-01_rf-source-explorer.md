# RF Source Explorer · interface refresh

Date: 1 December 2026. Status: **PUBLIC / LIVE_VERIFIED**.

## Scope

Replace the archive's reader interface with English controls, dark panels, a distinct icon, search, door/section navigation and readable reference details. The public entry point remains https://rarityfunnel.github.io/rarity-funnel-process/ . The repository name and canonical source records are unchanged by this release.

This is a presentation-only update derived from the public archive at commit `034a33b58e664c6a77ab230f584cbca6bc54bb7f`. It uses `catalog/source-cards.json`, `catalog/references.json`, `catalog/coverage.json` and the twelve `doors/albaview/sections/NN/sources.json` files. It does not maintain a second manual source catalog.

## Coverage and source preservation

- 87 source cards; 147 reference records, comprising 143 card-reference records and four editorial-research records. These are not a verified count of distinct publications.
- Twelve AlbaView sections. Four cards have no exact section association and remain available through the whole-archive view; no new association is invented.
- LineageMoment, PresentFront and Sanity Portrait retain their existing coverage notices. No missing corpus is represented as a zero-source claim about the project.
- Original titles, citations, claims, contributions and limitations are preserved in the canonical data. The English interface identifies original-language text rather than claiming that all sources have been translated.
- External reference links point to the published source or institutional resource. Internal project links and origin identifiers are omitted from the public reading interface; the historical archive records remain unchanged.

## Publication boundary

The release uses material already present in this public archive. It does not import unpublished manuscripts, private correspondence, account details, visitor records, platform billing information or licensed media. No access permissions or source-approval states change. Publication of source references does not copy the referenced papers or establish their licensing terms.

The existing GitHub Pages configuration can publish the viewer from `main` and repository root. A commit alone is not evidence that the refreshed page is live. Record the actual commit, successful deployment and retrieved public page after the checks in the validation record pass. Automatic source synchronization remains inactive.

[Validation record](../tests/2026-12-01_rf-source-explorer.md) · [Update policy](../UPDATE_POLICY.md) · [Publication scope](../PUBLICATION_SCOPE.md).

## Verified publication

Release commit `c435dd7f15d716fc7ed616593f5494460ec097a3` changed exactly nine interface/metadata paths. All nine were retrieved and matched byte-for-byte. Source-card, reference and section blobs match the previous public baseline. [GitHub Pages deployment](https://github.com/RarityFunnel/rarity-funnel-process/actions/runs/46724907926) completed successfully. The public HTML returned HTTP200 and matched the tested index exactly; a browser loaded87 cards without sign-in and opened section04 and the Planck-time detail. Mobile browser testing remains pending.
