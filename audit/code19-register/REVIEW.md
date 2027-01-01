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
