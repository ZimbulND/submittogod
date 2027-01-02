# Code 19 verification workspace

Purpose: allow anyone to reproduce documented observations in the Quran's mathematical miracle, inspect actual source inputs and calculations, and pursue the complete evidence in the AEV appendices. GOD's declarations are not conditional on the results of software.

## Scope and source

The workspace uses the existing Authorized English Version (AEV) chapter index and 114 published sura pages, the displayed Arabic Basmalah spelling, and the table of letter counts and gematrical values in the Sura 1 footnote. Source references: Appendix 1 (simple facts, Table 25), Appendix 29, and Sura 1 and 96 footnotes. No canonical AEV files, audit seals, or prior reading tools are changed. This is an educational verification tool, not an independent audit of the original Arabic corpus or a claim that its entire mathematical structure has been reproduced.

- Six quick checks; a chapter index versus actual verse sequence and Basmalah full scan; exact BigInt division for documented calculations; locally generated downloadable JSON with the actual inputs, equations and results.
- Full scan counts explicit numbered verse rows; checks the 1-through-index sequence independently for each sura, and case-insensitive occurrences of the translated Basmalah phrase in verse rows. It checks numbered 1:1, unnumbered openings except Suras 1 and 9, and the additional occurrence in 27:30. Footnotes are excluded from verse-row counts.
- Sura 1's letter counts and gematrical values are read from its published footnote table, not independently counted from an Arabic corpus. The Basmalah letter tool counts only the displayed spelling, excluding spaces and combining vowel marks.
- All computation is local in the browser. The scan requests same-origin pages only, at most six concurrent requests, with cancellation and timeout handling. Failed or partial scans do not report complete totals.
- Exact integer division and remainder are used internally only for the fixed documented checks. The former arbitrary-number calculator was removed under the verification-only policy. The record is generated in the browser, does not upload results, and includes the source site and checked time.
- Added entry points from the three discovery pages. The production release remains separately gated under draft PR #1.

## Local engine review

Run from a complete checkout: `python audit/code19-verification/test_verification.py` (Python lxml and Node.js required). The test uses actual repository HTML parsed into minimal DOM test doubles for the production engine. No generated corpus duplicated in the repo.

Results using the 114 source files retrieved at parent commit `ef0695345f69e70054557db496363fadb069eacf`:

- 114 suras inspected; all numbered verse sequences and Basmalah structure matched the chapter index and documented expectations.
- 6,234 numbered verses; 112 unnumbered openings; 6,346 total. The digit sum of 6,346 is 19.
- 114 occurrences of the translated Basmalah phrase, including 1:1 and 27:30.
- Sum of sura numbers 6,555; sum of numbered verse counts 6,234; sum of verse numbers 333,410. Grand total 346,199 = 19 × 19 × 959.
- All six quick calculations match; all four Sura 1 concatenations have remainder zero under exact division. The combined sequence consists of 38 digits.
- Regression tests pass for Netlify extensionless links, missing index row, mismatched link, missing verse, duplicated verse, added unnumbered opening, incomplete scan, and invalid/large arithmetic inputs.

## Preview gate

Before merge: validate the six quick checks, full scan, cancellation behavior, documented calculations and export in deployed browser; review mobile and keyboard accessibility. Record preview evidence in draft PR. Production publication is not implied by successful deploy-preview checks.
