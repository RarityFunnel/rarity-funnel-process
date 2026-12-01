# Sources viewer · public cleanup · 1 December 2026

Requested by David on 1 December 2026, 14:28 (Panamá):

- review the viewer in detail;
- remove what is private or irrelevant for the public;
- put the correct icon.

David's earlier decisions (30 November and 1 December) also apply:

- everything inside the viewer is in English;
- the viewer has its own design, with tabs and a dark background;
- the background can be switched between black and white.

Prepared by the Claude lane «analista, revisión, análisis, fuentes». Proposed as a pull request. The change is not live until it is merged into `main` and Pages redeploys.

## What changed

- **Icon.** The official Rarity Funnel symbol replaces the invented «Source Explorer» icon. It comes from the web's `assets/icono/` (approved by David on 26 November 2026):
  - favicon SVG that follows light and dark mode;
  - PNG files at 16, 32, 180, 192 and 512 px.
  The symbol appears small, apart from the name, following the brand rule.
- **Name.** «Rarity Funnel / Sources». The footer reads «An immersive dimension of The Invisible Line». The invented line «A hidden dimension…» is removed.
- **Theme.** Dark by default, with a «Light / Dark» button. Light uses a paper white, as approved for the web's reading pages. The choice is remembered in the browser.
- **Palette.** Black and white, like the web. The light-yellow marks show certainty: full = we know, half = we infer, empty = we don't know. The cyan and blue accents are removed.
- **Removed from the public interface:**
  - the commit hash in the header;
  - the «Verification & provenance» tab;
  - links to internal catalogs, the book–experience crosswalk and the source-check apparatus;
  - internal row IDs and card slugs;
  - the «Internal project citation» labels: project documentation is now not shown at all;
  - QA wording.
  Old deep links (`tab=verification`, `tab=crosswalk`…) open the Sources tab.
- **Added:**
  - a filter by certainty class (`card.clase`, from the ei-github-sync-02 data);
  - the Glossary tab (`catalog/glossary.json`);
  - a plain Updates log.
- **Counts.** References count only records with at least one public citation: 128 of the 147 records. The other 19 are internal project documentation.

## Not changed

- No source data or originals were touched (`catalog/`, `doors/`, `originals/`, `provenance.json`).
- Pages settings and the repository name are unchanged.

## Open, outside the viewer (data owners)

1. Some public citation texts carry internal editorial notes. Examples:
   - «regla dura del proyecto…»;
   - «no afirmar intención de burla»;
   - «Nota editorial del método: una consulta automática…».
   The experience sync should publish them without those notes.
2. The public JSON still contains internal Drive and Sheets links and IDs. The files themselves are private, owner only. It also contains the book source-check lists («Verificaciones … vía Undermind · veredicto»). Should they stay public? That is a publication-scope decision for David.
3. Card texts are not yet in English. The pattern `claim_en`… is pending, per the decision of 30 November.
4. Repository rename to `rarity-funnel-sources`: still pending.
5. The web's «Fuentes y método» says 152 references, while this archive has 147 records, 128 of them public. The counts need to be reconciled.
6. The English interface labels go to the Dramaturgo, for example «We know / We infer / We don't know» and «How to read».

## Addendum · certainty summary · 1 December 2026, 14:49

Requested by David (verbatim): «Aquí sería interesante poner arriba cuántas sabemos, cuántas inferimos y cuántas no sabemos, porque lo que se puede entender es que sabemos 18, inferimos 27 y no sabemos 31. Es decir que, si se suma lo que inferimos más lo que no sabemos, es mucho más alto que lo que sabemos. Entonces, eso ya es un dato importante para entender.»

- Above the filters, the viewer now shows the number of classified cards in each class, followed by a proportional bar and a one-line reading. For the whole of AlbaView the figures are 18 we know, 27 we infer and 31 we don't know; 58 of the 76 classified cards are inferred or still open, and 12 cards are unclassified.
- The filter buttons also show their counts.
- Every figure follows the selected section.
- Everything is computed from `card.clase` in the archived JSON. Nothing is typed by hand.

## Addendum · app icon · 1 December 2026, 14:52

Requested by David (verbatim): «el logotipo de Rarity Funnel tiene que ir en el formato de icono que ya estaba hecho. Búscalo.»

- The header now uses the approved app icon v20 «Núcleo», decided by David on 27 November, 10:21 («20 refinada»; record `1jcdGJ-JsWUVfcTJZw4I1bFn5LoJkPakl`).
  - Dark theme: oscura a sangre 192 (Drive `11DTpLjOQ5PYBuHH4-lu2NfXN6FwgziXc`).
  - Light theme: clara a sangre 192 (Drive `1tVdQjjKsarD1rFmhb8x45BPRsl_D45qp`).
  - Rounded corners are applied in CSS, because the bleed files carry no mask.
- Apple touch icon: oscura a sangre 180 (Drive `1bTwVRssBgeNqCmi-dGF9xGVKLajDtkEZ`).
- Favicon: 32 and 64 px rounded PNGs scaled from oscura a sangre 512 (Drive `1KZhdmOhZqVjIAdlMHlZ5WAOEsv_Zwzws`).
- The bare-symbol files from the earlier commit are removed.

## Addendum · RF purples · 1 December 2026, 14:54

Requested by David (verbatim): «recuerda que Rarity Panel es negro. Tiene toquecitos de un morado casi negro y luego tiene los moraditos claros, que no los veo que los aplicaste. Deberías aplicarlos también porque aplicaste el amarillo.»

- **Dark theme**
  - Background stays black, with a near-black indigo glow at the centre (#0a0914).
  - Panels and lines use near-black purples.
  - Selected states use the Violet #423c7a at low opacity.
- **Light purple accent (#a59de6), always small, never as a field**
  - labels;
  - door and section numbers;
  - the active-tab line;
  - reference links and counts;
  - dates in Updates.
- **Light theme:** the deeper purple #5b4fb3, following the approved rule for accents on paper white.
- **Unchanged:** yellow stays for certainty only, and highlights stay white.

## Addendum · subtler purple · 1 December 2026, 15:04

Requested by David (verbatim): «No, no me gustó cómo pusiste el morado. Tiene que ser muy sutil donde lo pongas, como pusiste un poco el amarillo.»

The light purple now appears in only three places, all thin:
- a 1.5 px line under the active tab;
- a 2 px bar beside the selected door or section;
- the underline of links.

Labels, numbers, reference counts and dates are back to grey. Selected fills are neutral. The near-black purple stays only as the faint glow behind the page and in the panels.
