# SubmitToGod.org — candidate release review

Reviewed candidate: `98f7bddf880c90c2485f6141395d72fd595b13b1`; production baseline: `825267bd480c794011bb3ac83513d5907cf6d4d4`. Draft only.

## Source integrity and navigation

- Repository Git blob comparison: all 114 sura HTML pages and 38 appendix HTML pages are byte-identical to production, as are all 70 pre-existing image assets. No production file was removed; only the home, Start Here and Evidence pages had been edited in the baseline candidate.
- Rechecked all 18 displayed Quran quotations on those three editorial pages against numbered rows of the unchanged AEV HTML; the single explicitly labelled excerpt is a matching prefix. All 23 distinct linked AEV verse destinations exist; the existing reading-progress script supplies the fragment IDs.
- All five discovery/verification pages have unique IDs, one H1, one title and one canonical link each. The HTML check resolved 38 distinct internal destination/resource paths and 35 distinct fragment targets, including the AEV verse targets just described.
- Sitemap previously omitted the two new verification routes. Added their canonical URLs, retaining all 163 existing entries. XML parses, all 165 destinations are unique and correspond to present HTML pages; robots.txt remains unchanged.

The review checks the site's published AEV copy against the production repository, not a new independent authentication of the original Arabic corpus. No numerical claim, source text, documented input, method, or register entry is changed. The register's existing "pending" entries and differing observations remain accessible. The two new pages are explicitly selected examples and a technical register, not a new miracle-discovery tool.

Live browser checks are recorded in the draft pull request; production publication requires owner approval.
