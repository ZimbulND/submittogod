# Discovery and evidence — phase 1 review

**Purpose:** Invite humanity to recognize GOD, examine the Quran's evidence, and willingly submit to GOD alone, while retaining the previously verified Authorized English Version (AEV).

**Base:** `825267bd480c794011bb3ac83513d5907cf6d4d4` on main. Canonical AEV pages, source/audit baselines, existing Quran reading-progress feature, sitemap, and other published pages are outside this change.

## Candidate scope

- `index.html`: welcoming home page, three distinct discovery paths, unchanged link access to the Quran and its contents.
- `start-here.html`: guided reading path through creation, GOD's uniqueness, revelation, evidence, accountability and Submission.
- `evidence.html`: Quranic challenge, Code 19, four documented introductory examples, corrected appendix labels and direct source links.
- `discovery.css`: shared responsive design isolated to these three pages.
- `discovery-evidence.js`: progressive browser checks of existing site sources and the displayed Arabic Basmalah; no external service or data collection.

Editorial copy distinguishes direct AEV quotations from commentary. Quote excerpts are explicitly marked. AEV footnote markers remain in quotations and verse links lead to the existing reader. Corrected the prior 2:163 misquotation ("except He" to "but He"). Corrected Appendix 19 and Appendix 26 labels against the existing AEV contents.

Code 19 demonstrations are intentionally introductory. They verify specific observations, not the complete body of documented mathematical evidence, the underlying entire Arabic corpus, or any independent audit of divine authorship. The existing appendices remain available for investigation.

## Pre-review checks

| Check | Result |
| --- | --- |
| 18 displayed Quran quotations compared against current repository AEV numbered verse text, including marked excerpt | PASS |
| 53 distinct internal linked destinations and 33 fragment targets checked against repository copies (dynamic verse anchors backed by numbered verse plus existing reading-progress script) | PASS — static |
| JavaScript syntax via Node | PASS |
| Four browser-check handlers executed in Node VM with DOM/fetch test doubles, fixture data extracted from the exact repository HTML | PASS — chapter count, displayed Basmalah, Sura 96, missing Basmalah |
| Missing source handled visibly, retry succeeds; malformed chapter index rejected | PASS — Node VM |
| Browser rendering, real browser DOM/fetch behavior, keyboard interaction, responsive layout and production deployment | NOT VERIFIED — installed Chromium launcher lacks its executable in this environment. Must validate separately before merge. |

The candidate changes no verified Sura or Appendix HTML. The quote check uses the existing canonical HTML as its comparison source, not a new verification against the original AEV PDF. No claim of a fresh comprehensive canonical fidelity audit is made.

## Release gate

Review the draft content, then run a real browser against the candidate using a local static server or an authorized preview deployment. Confirm all four checks, absence of horizontal overflow at narrow widths, keyboard navigation, verse anchor behavior and no console errors. Confirm repository diff remains confined to the three editorial pages, their dedicated CSS and JavaScript, and this review note. Do not merge or publish until this review is complete.

## Preview-specific correction

The initial Netlify deploy preview confirmed desktop rendering of all three pages and the 52:35 direct verse link. The chapter-count check correctly failed rather than returning a false result: Netlify rewrites chapter links from `sura-NNN.html` to `/sura-NNN`. The checker now recognizes both formats and still rejects missing or mismatched numeric rows. Both formats are tested in the fixture harness. Retest the four checks in the updated preview.
