# AEV search and discovery
Search is generated from the site's published AEV pages, footnotes, front matter, indexes, appendices and selected website study pages. The downloadable index is a navigation aid, not a new edition or independent count of Arabic letters or words. Text is whitespace-normalized for search. Image-only tables and large numeric blocks are not transcribed. Appendix 23 is indexed by title.
 
Run from the repository root:
 
    python audit/search/build_index.py
    node audit/search/test_search.cjs
 
The source and shard hashes in the manifest allow comparison to the files used to generate the index. The browser searches locally; queries are not sent to a search provider. For source text, follow the result links to the published pages. No changes to the original AEV chapter or appendix text or mathematical verification procedures are required.
