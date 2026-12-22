# Bengali keyword SEO release

Base: previous 12-article SEO release (`panchagarh-tea-updated.zip`).

## Keyword-to-page mapping

| Keyword | Priority | Primary target |
|---|---|---|
| পঞ্চগড়ের চা | High | /bn/ |
| পঞ্চগড়ের চা পাতার দাম | High | /panchagarh-tea-price.html |
| পঞ্চগড়ের চা পাতা কোথায় কিনবো | High | /buy-panchagarh-tea.html |
| অনলাইনে চা পাতা কিনুন | High | /buy-panchagarh-tea.html |
| ১ কেজি চা পাতার দাম | High | /panchagarh-tea-price.html |
| ভালো চা পাতা কোথায় পাওয়া যায় | High | /bn/blog/tea-buying-guide-bangladesh.html |
| পাইকারি চা পাতার দাম | High | /wholesale-tea.html |
| পঞ্চগড়ের পাইকারি চা পাতা | High | /wholesale-tea.html |
| দুধ চায়ের জন্য ভালো চা পাতা | High | /bn/blog/best-tea-for-milk-tea.html |
| বাংলাদেশের সেরা চা পাতা | Medium | /bn/blog/tea-buying-guide-bangladesh.html |

## Implementation
- Reused existing URLs and maintained article headlines from the earlier requested article release. Added contextual headings, copy, FAQs and internal links. No new landing pages needed.
- Aligned title, description, social metadata and relevant structured-data fields. Removed duplicate metadata on Bengali homepage and all four Bengali product pages.
- Corrected Bengali product JSON-LD `@type` from translated `পণ্য` to Schema.org `Product`, which also matches the existing dynamic Product lookup.
- Kept all CSS, JavaScript, DOM IDs, canonical URLs, API calls, pricing and order/quotation flows unchanged. The homepage footer includes three additional links using the existing layout.
- No fabricated prices or claim of being objectively the best tea. 1 kg is the equivalent of two 500 g packs, not a new product SKU.
- Did not use meta keywords or keyword stuffing. Commercial pages and supporting informational articles remain separate; performance/cannibalization should be monitored in Search Console.

## Validation
- 13 HTML files updated. Static validation passed: single H1, consistent title/description tags, JSON-LD parses, canonical URLs retained and included in sitemap, no new broken local references, inline styles/scripts and DOM IDs preserved.
- Sitemap regenerated: 70 page URLs, 8 product URLs.
- Browser navigation was blocked by the execution environment. Responsive rendering and live API/checkout were not verified during this release. Test on staging before production.
- Search volume, ranking and indexing were not verified; priorities supplied by the user.

## Deployment
Review Git diff against the previous release, stage and deploy the static website, verify live price/checkout/wholesale flows, then submit sitemap.xml in Google Search Console. Inspect the six primary target URLs and monitor query/page performance over time.
