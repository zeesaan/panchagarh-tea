# SEO blog update

Nine new articles and three expanded existing articles. Existing routes are retained to avoid duplicate pages. High-priority articles appear first in each existing blog card grid, followed by medium-priority articles. The original featured articles remain in place. Two pre-existing English cards that linked to unrelated or duplicate article URLs were removed; their destination articles are still available through the correct cards.

| # | Priority | Status | URL |
|---|---|---|---|
| 1 | High | Updated existing | `/bn/blog/best-tea-for-milk-tea.html` |
| 2 | High | New | `/bn/blog/how-to-identify-authentic-panchagarh-tea.html` |
| 3 | High | New | `/bn/blog/tea-buying-guide-bangladesh.html` |
| 4 | High | Updated existing | `/bn/blog/panchagarh-vs-sylhet-tea.html` |
| 5 | High | Updated existing | `/bn/blog/tea-for-tea-stall.html` |
| 6 | High | New | `/blog/how-to-choose-quality-black-tea-bangladesh.html` |
| 7 | High | New | `/blog/best-black-tea-for-bangladeshi-milk-tea.html` |
| 8 | High | New | `/blog/how-many-cups-from-500g-tea.html` |
| 9 | Medium | New | `/blog/ctc-vs-orthodox-tea.html` |
| 10 | Medium | New | `/blog/how-to-store-tea-leaves.html` |
| 11 | Medium | New | `/blog/how-panchagarh-tea-is-collected-and-processed.html` |
| 12 | High | New | `/blog/tea-buying-guide-restaurants-offices.html` |

Five English articles link to corresponding Bengali pages using reciprocal hreflang and language links. Other topics are not marked as translations because their scope differs. Existing local hero and card image is reused. Example prices are illustrative, not live quotes. Processing descriptions are general, not verified supplier-specific procedures.

Regenerate sitemap after future content changes: `python3 generate-sitemap.py`. Deploy using the existing GitHub Pages or Nginx workflow; submit sitemap in Search Console after deployment.

## Validation

Static checks passed for changed HTML: local link destinations (no newly broken references), JSON-LD parsing, canonical URLs, reciprocal hreflang, unique blog cards and sitemap coverage. Sitemap: 70 URLs, including all 12 requested topics. Existing missing `favicon.ico` references on two older English pages were not changed. Browser navigation to a local HTTP server was blocked by the execution environment; live deployment, external fonts and scripts were not verified.
