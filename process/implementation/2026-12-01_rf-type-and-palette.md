# RF type and palette correction · v07

Date: 1 December 2026 (Panama). Authorized scope: David requested verification and correction of the existing viewer's type and colours after reviewing v06.

## Verified reference and correction

RF uses Rarity Funnel Display for names/titles, ABC Diatype for reading/interface and ABC Diatype Mono for data/labels. Diatype replaced Inter on 20 November 2026. The public viewer had an Inter-first generic stack without any font files and the v06 change increased title/label weights beyond the RF hierarchy. Family roles are now explicitly configured; excessive title/label emphasis is removed (Display role 400, reading headings 300, interface 400/500, data labels 400). No font binaries or private source documents are published.

Exact palette tokens are yellow `#EBEBA0` and secondary lilac `#A59DE6`. The v06 yellow (`#DEDEC0` on dark, `#5E5E35` on light) and missing lilac were incorrect. Both themes now use the exact RF tokens. The light background is white. Lilac is a small selection/navigation accent, never a large background. Yellow is retained in the existing compact class graph, per David's request for this viewer. Class labels and full/half/empty marks still identify the categories; colour alone carries no information.

The white theme retains the pale fills and adds neutral outlines, rather than darkening the brand colours into olive/mustard. Text stays dark on light backgrounds. The three class values, source texts, counters and research/notes boundary are unchanged.

## Font deployment gap

The public viewer has no hosted RF fonts. CSS family names do not ship fonts: browsers without installed licensed families use the explicit system fallback. This release is not a completed Diatype/Display deployment.

Font assets are not distributed by this public repository. Complete exact typography with an authorised WOFF2 delivery endpoint, separate from the public source-code repository. Do not put fonts in Git, base64 CSS, screenshots-as-text, or publicly downloadable source packages. Do not invent a live font URL.

Required deployment inputs: confirmed RF domain/subdomain, authorised private WOFF2 asset delivery, correct customised static weights and separate Display files. The source code can remain on GitHub; font delivery is separate. Pending a verified asset endpoint, the fallback remains explicit in this technical record. Private licences, invoices and Drive identifiers are deliberately excluded from the public viewer.

## Preservation

Baseline `0af618149c1725b72f8584cfe529521b8fd3a842`. Existing structure and icon retained. No new catalog or changes to canonical content. No immersive-web change, domain change or purchase. Validation record linked in provenance.
