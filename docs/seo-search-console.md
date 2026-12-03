# Search Console: SeriesCreator

## Baseline (3 December 2026)

The verified URL property `https://seriescreator.haak3.de/` already exists in
Google Search Console. The web-search report for the last three months showed
0 clicks, 1 impression, 0% CTR and average position 29. The page indexing
report showed 2 indexed pages and 0 excluded pages (last update 30 November
2026). Core Web Vitals had no mobile or desktop field data. No sitemap had
been submitted.

These are pre-release values. They do not measure the SEO build.

## Production and Search Console check (4 December 2026)

The production domain served the SEO HTML and sitemap. `npm run
smoke:production` passed: original and representative language routes returned
HTTP 200, `/sitemap.xml` listed 50 canonical URLs, and an unknown route
returned HTTP 404. Production had no `X-Robots-Tag: noindex`; Stage retained it.
The production deployment mechanism and exact deployment time were not
verified in the initial response check. A later read-only Wrangler deployment
query identified production Worker version
`898bcca8-0699-434d-98c5-00a5424d044d` at 100%, deployed via Wrangler at
2026-12-03 23:33:07 UTC. The actor or trigger was not independently verified.
An independent live-response sweep checked all 50 sitemap URLs: every page
returned HTTP 200 with readable main content, one H1, a title and description,
a matching canonical and five language alternates in the HTML response.

`sitemap.xml` was submitted to the existing Search Console URL property. Its
status was **Success**, last read on 4 December 2026, with **50 discovered
pages**. Google may take time to crawl and index them.

Live URL inspection reported **URL is available to Google**, successful page
fetch, indexing allowed, and the expected self-declared canonical for each of:

- `https://seriescreator.haak3.de/`
- `https://seriescreator.haak3.de/lehrkraefte`
- `https://seriescreator.haak3.de/beispiele`
- `https://seriescreator.haak3.de/en`
- `https://seriescreator.haak3.de/fr/lehrkraefte`

The Google index view still showed the home URL indexed from a 30 November
crawl, before the SEO release. `/lehrkraefte`, `/beispiele` and `/en` were
discovered but not yet indexed; `/fr/lehrkraefte` was still unknown to the
index view. Google's selected canonical for those new URLs will only be known
after indexing. The Page indexing report was last updated 30 November and
showed 2 indexed pages. The Performance report still showed 0 clicks and 1
impression in the selected three-month period. Core Web Vitals, last updated
2 December, had insufficient real-user data on both mobile and desktop. The
absence of field data is not a passed performance metric.

Recheck Page indexing, Google-selected canonicals, search performance and Core
Web Vitals after recrawling. These delayed Google results cannot be verified
at release time.

The Stage host must retain `X-Robots-Tag: noindex`; never submit its URL to
Search Console.
