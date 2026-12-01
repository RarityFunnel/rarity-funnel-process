# RF Source Explorer · validation record

Date: 1 December 2026. Release status: **READY_FOR_PUBLICATION**. Desktop browser validation: **PASS**. Public deployment confirmation: **PENDING**.

## Checked source baseline

Repository: `RarityFunnel/rarity-funnel-process`, public, commit `034a33b58e664c6a77ab230f584cbca6bc54bb7f`. The current source cards, references and twelve section JSON files were retrieved and checked against their Git blob identifiers. The release is intended to leave their bytes unchanged.

| Check | Observed result before interface publication |
|---|---|
| Canonical cards | 87 stable source-card IDs |
| Canonical references | 147 distinct reference-record IDs; 143 card-reference records plus four editorial-research records |
| Section relationships | 12 AlbaView sections; 102 section-card links covering 83 distinct cards |
| Unassigned cards | `forma-origen`, `pop3-candidata`, `rareza`, `reloj-vivo`; retain whole-archive access |
| Other doors | Existing corpus-not-archived notices; no invented reference records |
| Count interpretation | Cards, occurrences, references and unique publications remain separate |
| Source text | Original-language wording retained; no new scientific validation |

## Interface validation — observed 1 December 2026

Chrome desktop, local preview of the exact public interface and canonical JSON. These are interface checks, not a scientific revalidation of source claims.

| Check | Observed result |
|---|---|
| Desktop layout and RF icon | PASS: rendered dark panels, icon, tabs, four doors and section navigation |
| All cards and loading | PASS: 87 cards; first 24, load more to 48 |
| Section filtering | PASS: First Matter 30 cards; section03 has an explicit no-assigned-cards state |
| Search and details | PASS: Planck search in section04 returns10 cards; Planck-time detail preserves claim, contribution, limits and four references |
| DOI filter and list | PASS:74 cards with DOI links; list layout switches correctly |
| Reference catalog | PASS:147 reference records; editorial reference “Why We Ask Why” is searchable, with full-book-not-read limitation |
| Unmapped cards | PASS:4 cards discoverable under Not mapped |
| Other doors | PASS:PresentFront shows unpublished coverage, not a claim that the project has no sources |
| Permalinks and dialog | PASS:copy-link reports success; reference permalink reload restores dialog after data load; Escape closes |
| Keyboard tabs | PASS:ArrowRight moves Methodology to Verification and updates selected state |
| Internal URLs | PASS:author-note detail displays no Drive/Docs/Heptabase links; rendering code excludes these URL hosts and origin metadata |
| English controls | PASS:section03 uses an English UI fallback; canonical original text remains unchanged |
| Local search and text safety | PASS code inspection:local catalog search, no query service or analytics, textContent rendering and http(s) URL filter |
| JavaScript syntax | PASS:node --check |
| Runtime errors | No application error observed; browser-extension metadata errors excluded |
| Narrow/mobile viewport | NOT TESTED in browser; responsive CSS present, no claim of completed device testing |
| Canonical JSON unchanged and Pages deployment | PENDING_COMMIT_READBACK / PENDING_PUBLIC_DEPLOYMENT |

## Required after-publication evidence

Record the exact commit and branch head, changed paths, byte/hash comparison, successful Pages workflow result, public page retrieval, browser outcomes and remaining limitations. Keep code publication and verified live availability separate. A failed or pending check must remain visible.

No claim of complete four-door coverage, current scientific correctness, source-owner workflow adoption or automatic synchronization is made by these tests.
