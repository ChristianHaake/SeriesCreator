# Search Console: SeriesCreator

## Baseline (3 December 2026)

The verified URL property `https://seriescreator.haak3.de/` already exists in
Google Search Console. The web-search report for the last three months showed
0 clicks, 1 impression, 0% CTR and average position 29. The page indexing
report showed 2 indexed pages and 0 excluded pages (last update 30 November
2026). Core Web Vitals had no mobile or desktop field data. No sitemap had
been submitted.

These are pre-release values. They do not measure the SEO build in this branch.

## Release checks

After the SEO build is deployed to production:

1. Run `npm run smoke:production` and confirm that `/sitemap.xml` contains the
   50 canonical language URLs and unknown paths return HTTP 404.
2. Submit `sitemap.xml` in the existing Search Console URL property. Confirm
   the sitemap is read successfully and reports the expected discovered pages.
3. Use URL inspection for `/`, `/lehrkraefte`, `/beispiele`, `/en`, and
   `/fr/lehrkraefte`. Record Google-selected canonicals and indexability.
4. Record the Performance, Page indexing and Core Web Vitals reports after
   recrawling. Core Web Vitals requires enough real-user field data and may
   remain unavailable; do not treat absent data as a passed metric.

The Stage host must retain `X-Robots-Tag: noindex`; never submit its URL to
Search Console.
