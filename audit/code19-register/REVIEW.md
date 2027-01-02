# Code 19 source-linked verification register — initial qualification

Praise be to GOD Alone.

## Source and scope

Baseline: draft branch commit `d56f07fd322f00ad05c03f5fe00240b0d7ef5ac4`. The 114 Quran chapter pages and 38 appendix pages are unmodified; SHA-256 reference fingerprints are included in the register and verified by the test. The live browser reads the currently served pages and is not a hash-attested reproduction of that exact revision.

The detailed register contains 44 entries, including all 19 Simple Facts, two principal GOD marker observations, two Q-related observations, Tables 25–29, all 15 long-number constructions, and Sura 1 footnote arithmetic. The catalog additionally contains 255 source-review locations. These are appendix figure captions, full-page pointers and headings in the five priority appendices, and keyword-flagged footnotes across all 114 suras. This is not a complete semantic claim inventory or proof that every referenced table or footnote has been evaluated.

## Reproduced observations

Local qualification on all 114 source pages: 36 implemented entries match their expected values; eight entries remain pending. This includes:

- 114 suras, 6,234 numbered verses, 112 unnumbered openings, 6,346 total and 114 translated Basmalah occurrences.
- 2,698 uppercase whole-word GOD markers in numbered English verses; 118,123 sum of the labels of matching verses (one label per matching verse).
- 29 initialed suras, 14 AEV transliterated sets, sura-label sum 822, 38 uninitialed suras and 19 alternating runs in 2–68.
- Table 25 grand sum 346,199. Tables 27–29 match their digit/remainder or exact-value expectations. All fifteen numerical combinations match the documented remainder zero; combination 2's digit count is derived, not printed in its caption.
- Sura 1's four integers using the published footnote values, each remainder zero; the combined forward integer is 38 digits.

The English uppercase marker is an AEV-specific indicator, not an independent Arabic Allah frequency. Six nonempty continuation rows are included with the preceding numbered verse (12:81, 17:110, 29:17, 42:13, 47:38, 57:10); three include five additional GOD markers. Empty rows and decorative diamonds are ignored. Unnumbered openings are excluded. Initial detection uses explicit transliteration patterns and does not independently count the 14 distinct Arabic letters. The Sura 1 footnote and Appendix 1 number list are documented inputs. Arabic text/orthography normalization and lexical enumeration remain to be specified and verified.

## Reproduce

From a complete checkout, with Python lxml and Node.js:

```
python audit/code19-register/build_catalog.py
python audit/code19-register/test_register.py
python audit/code19-verification/test_verification.py
```

The generator references the original pinned source revision. If source pages change, inspect and approve source differences before updating fingerprints or expectations. The register test compares all source hashes, observes all 114 actual pages, reproduces the precise continuation list, tests independent BigInt remainder calculations for the long integers, and detects mismatch or incomplete scan. Browser interaction and accessibility qualification are separate from local calculation tests. Do not present a draft as a fully verified Arabic edition.

## Next work

Establish a provenance-verified Arabic reference corpus and reproducible normalization/counting conventions consistent with the AEV methodology. Complete the Appendix 1 Arabic frequency claims, examine Table 26 and the other documented tables, then work through Appendices 2, 24, 29, 38, the additional appendices and Quran footnotes. Expand the curated findings only one existing documented AEV claim at a time, as defined in SCOPE.md; do not promote an inventory entry to "matched" until tested. Do not conduct exploratory pattern searches or introduce additional miracle claims.

## Expansion — Appendices 1 and 29

Candidate based on `c440eb7785498736a41d882dac178bd773a8e453`. The catalog now contains 66 detailed entries: 58 matching calculations, one source-text difference, and seven Arabic-corpus-dependent pending entries. The 255 source-review locations and source-revision fingerprints are retained. The six original Appendix 1 images for Tables 12, 13, 16, 17, 18 and 26 were read from the pinned repository blobs (byte-identical to the originals); their SHA-256 fingerprints are included in the register. The existing original AEV pages and images were not edited.

New checks:
- Table 26: 85 uninitialed suras; 5,733 + 3,491 + 146,842 = 156,066. Table 16: the 29 initialed suras; 822 + 2,743 + 186,568 = 190,133. Table 17: cumulative sura-label sums 15,675 and 237,785.
- Tables 12 and 13: 79 initials using the documented NuN convention (two Noons), 30 initial-prefixed verses, 931 and 2,052. This uses the AEV transliterated initials, not an original Arabic corpus count.
- Table 8, 9 and 11 arithmetic from the published table contents; Table 14–15 checked actual AEV structural values against published gematrical inputs. These are documented-input or partial checks rather than independent Arabic frequency computations.
- 5,263 numbered verses from 2:1 through 68:1 inclusive; 2,641 and 57 uppercase GOD occurrences in and outside that interval. Tables 18–19: 2,432 and 8,170, respectively (AEV English marker, not independent Arabic Allah frequency).
- Appendix 29: all twelve numbered observations are represented, with existing overlaps cross-linked rather than duplicated. Items 4, 5 and 7–12 added; 513 marker-containing verses; 1,951 numbered verses and 117,673 sum of labels before 27:30; 177 digit-sum-ten labels; odd-sura digit sums 45 and 69; 30- and 1,988-digit concatenations divisible by 19. Tables 1–4 are compared row by row. Item 3's Arabic word count remains pending.

### Source-text difference: T11-PROSE

Table 11 gives a grand total of 44,232. Its printed table note correctly gives 19 × 2,328; exact division yields remainder zero. The preceding prose instead prints 19 × 2,348. Both readings were also checked against extracted text in the supplied `Quran-AEV.pdf`, PDF pages 408–409 (printed pages 385–386). The site therefore agrees with the supplied PDF text. This is a discrepancy in the stated quotient, not a discrepancy in the reproduced Table 11 total. The original source text is preserved unchanged; the public register records and explains the difference.

### Scope and testing

No additional miracle claims or exploratory searches. All calculations come directly from documented passages or tables. The seven remaining Arabic-dependent entries require an appropriate reference text and documented conventions; no substitute corpus was used. Full local register test passed against all 152 pinned source pages and six image hashes, including expected source-text difference, exact arithmetic, mutation of a published Appendix 29 table row, and missing-table rejection. The static scope test confirms only search filters remain as text inputs. Browser qualification follows deployment; editorial, mobile, keyboard/accessibility work remains.

## Expansion — selected Appendix 2 and 24 calculations

Based on `c9858ecac8622772bd11c4e3214025de772078df`. Added 11 fixed Appendix 2 checks and 15 fixed Appendix 24 checks (26 newly registered calculations); all match their stated arithmetic once the original table boundaries are applied. The register contains 92 detailed entries: 84 matching calculations, the previously documented Table 11 prose quotient difference, and seven existing Arabic-dependent pending entries. The inventory of 255 candidate source locations is retained; this is not exhaustive coverage.

- The published Appendix 2 Table 2 image explicitly lists 185 verses of Sura 2 (ends just before 2:186). Table 7 lists two verses of Sura 36 (ends just before 36:3). Table 8 explicitly includes 2:186 through 36:3. These exact table boundaries disambiguate the prose. The three original table images were fetched unchanged from the pinned Git blobs and fingerprinted; the tests assert the actual endpoint rows. 
- Appendix 2 name values 505 and 725 are published inputs; neither Arabic gematrical values nor Arabic root-word occurrences were independently recounted.
- Appendix 24 checks reproduce specific documented structural selections and decimal-digit operations, and the uppercase GOD marker in numbered English verses up through Sura 9. Overlapping observations already implemented elsewhere are cross-linked. Matching the calculations of the AEV edition (which presents Sura 9 with 127 numbered verses) does not constitute independent manuscript or historical authentication, or an original Arabic count. No reconstruction of other editions was undertaken.
- Remaining Appendix 2 and 24 items are still subject to source review, including potentially ambiguous wording, images, Arabic corpus requirements and explicitly documented long-number constructions not yet implemented. No arbitrary inputs or new numerical relationships were introduced.

Local register and scope tests passed against all 152 source page fingerprints and nine original table images; 84 expected matching calculations and the retained quotient difference were observed. Preview browser qualification remains separate. Canonical AEV material was not changed.

## Expansion — Appendix 2 and 24 continuation, Appendix 38 and Quran footnotes

Based on `66704e8ec8b34ec624cf6b2504d1cf4c940d20e3`. The register has 164 entries (144 matching, four differences, 16 pending), compared with 92 in the preceding candidate. There are 63 additional calculable entries, of which 60 match and three require unresolved wording/method/source review, and nine new pending entries. The register is not exhaustive. Six additional table image hashes and the Appendix 2 Item 13 construction-box image hash bring evidence assets to sixteen. The existing 152 source-page hashes and 255 source-review locations are unchanged.

### Source-grounded checks and limitations

- Appendix 2: use published Table 1 grouped occurrence labels (repeat Sura 2 counted once where indicated), Table 3 sura list, Table 4's 2:187–38:26 count, Table 5 documented individual letter values, and Table 11 listed gematrical values. The 11,087-digit construction is computed from actual AEV verse labels, with the Item 11 explicit endpoints. The supplied PDF confirms Table 1 and the example on printed pages 407 and 409 (PDF pp. 430 and 432). These checks do not independently establish Arabic root-word occurrences or gematrical orthography. Four such items were added as pending, rather than infer Arabic counts.
- Appendix 24: continue only its stated structural selections and digit operations, including the 3,371- and 6,635-digit constructions and source-defined GOD marker counts. Actual structural calculations reference this AEV edition, not independent manuscript authentication. Original Table 11 image is fingerprinted. In Item 24 the digit-count wording needs method confirmation; left pending.
- Table 41 specifies the count of 119 verses of Sura 3 (after 3:81) but the verse-label sum of 16,860 includes 3:81. Both explicitly observed table values are reproduced with their distinct boundaries (988 and 85,690); excluding 3:81 from the sum gives 85,609. Table 42 gives 132 markers for the remainder of Sura 3 after 3:78, and 912 markers overall; including 3:78 yields 915 (three markers in that verse). Both table readings were confirmed in the supplied PDF, printed p. 463 (PDF p. 486). The alternative literal results are disclosed, not hidden.
- Appendix 38: only the arithmetic on stated values is implemented. Four scientific-premise/source reviews remain pending. A matching division does not establish a physical, anatomical, astronomical or clinical premise. The original Appendix 38 text and the related 22:5 footnote remain unchanged.
- Selected Quran footnotes 5:38, 9:24, 9:33, 17:46, 27:82, 72:1–28 and 81:19; existing overlaps cross-linked. Where published Arabic values or occurrence references are used, they are explicitly marked as documented input. Source filtering includes cross-linked findings.

### Differences retained for review

- T11-PROSE: prior 44,232 quotient inconsistency retained exactly as previously documented.
- A02-13: the source describes the grouped Table 1 occurrences up to 38:26. The original box is abbreviated. Following its explicit grouping and Table 1 gives the 45-digit integer 505725218625646714611788797181017246621513826, remainder 4 rather than 0. Independently reproduced by exact integer division and confirmed source labels from the supplied PDF (printed pp. 407, 409). No rule or source changed to obtain a match; unresolved.
- A24-30: the broad criterion "all" suras with prime verse counts yields digit sums 259 and 240 (499); the explicitly listed 18 suras yield the stated 137 and 129 (266). Separate entries distinguish wording from published-list arithmetic. Supplied PDF, printed p. 452 (PDF p. 475), confirms both wording and list.
- F009-33B: inclusive range 9:33–61:9 counts 3,903 versus the stated 3,902. The footnote's wording and inputs agree with the supplied PDF, printed p. 113 (PDF p. 136). The exact excluded endpoint is not stated, so the inclusive difference remains visible. F009-33C expressly checks only the four printed inputs, which add to 13,110.

Local tests verify 144 matches, four differences, 16 pending, exact BigInt division of all new long numbers, specific source-boundary rows, manual documented-input arithmetic, separate pending scientific-source checks, and source hashes. The scope test confirms that no arbitrary calculator or new-pattern search was added. Preview-only, no changes to the AEV or production branch.

## Visitor-first presentation — nine selected examples

Based on `768b4c6edf18f54cde2fb7ef42f2d98822eea44c`. No new numerical claim or source revision. The visitor-facing Verify page now leads with the existing six examples plus three already documented findings: 114 translated Basmalah occurrences, 29 initialed suras, and the first 12,692-digit numerical combination. Each new button reads the live published AEV pages and performs the explicitly documented operation. Run all nine reuses the same complete source scan; long-number arithmetic uses BigInt exact remainder, with the full integer accessible in the observed inputs and download. Initial-prefix recognition shares the existing detailed-register convention. Source limits remain explicit.

The separate register retains every existing entry, filter, observed result, source explanation and export; it no longer foregrounds an individual difference in its introductory paragraph, since that explanation is already in the corresponding detailed record. The Evidence page directs new visitors to the introductory examples first and links the complete register in its verification section. The main Verify page links the complete register with explicit wording that all matching, differing and pending entries are available. No AEV pages, images, canonical text, existing catalog entries or expected values changed.

Local tests rechecked all 164 registry entries (144 match, 4 differ, 16 pending) and all nine selected visitor examples. The 12,692-digit number is identical to detailed-register NC-01, verified by independent exact remainder; initialed-sura results agree, and incomplete-source and invalid-phrase tests pass. Static checks enforce the visible complete register link, full-register result filters and export, absence of arbitrary-input controls, and fixed list of nine introductory examples. Production remains unchanged pending final review.

## Visitor layout refinement

Presentation-only refinement: top-align verification cards and remove automatic button spacing so shorter cards do not stretch to match longer ones. For the matching Sura 1 introductory example, show both long calculations' actual remainders and digit lengths, with their complete original division strings immediately available in a native expandable detail. Nonmatching and unexpected-format output remains fully expanded. The original observed inputs and export are unchanged. Local display tests cover the exact divisions, visible remainders, and fallback. A byte comparison confirms all JavaScript outside the quick-result rendering function is unchanged; no AEV pages, numerical calculations, register entries, or expected values changed.
