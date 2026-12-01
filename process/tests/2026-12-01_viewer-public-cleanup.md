# Sources viewer · public cleanup · local test · 1 December 2026

Local server, Chrome headless, branch `claude/viewer-public-cleanup` on top of `main` at `bd2629e`.

| Check | Result |
|---|---|
| Loads 88 cards, 12 sections, glossary | PASS: 0 page or console errors |
| Desktop 1440 × 900, dark and light | PASS |
| Phone 390 × 844: no horizontal overflow, detail dialog readable | PASS |
| Deep link `#door=albaview&tab=sources&section=04&record=source:AV-F02` | PASS: opens the Planck card |
| Old alias `tab=verification` | Opens Sources |
| References tab: no internal project documentation, no Drive or Docs links | PASS: 128 public records |
| Theme choice remembered after reload | PASS |

Not tested: the live Pages deployment (pending merge), Safari, and a real phone.
