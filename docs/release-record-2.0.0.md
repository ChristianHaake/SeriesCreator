# Release record 2.0.0

Companion to `docs/manual-release-checks.md`. This record collects the
evidence and accepted limitations for the 2.0.0 release. It is intentionally
incomplete until the release candidate has passed its automated and manual
checks.

- **Version:** 2.0.0
- **Status:** in preparation
- **Date:** open
- **Review:** open
- **Commit:** filled in at tag time

## Scope

- Ordered text and image content blocks in episodes, including their outputs.
- Season-preserving presentation and standalone HTML views.
- Expanded German and English example projects that demonstrate content blocks
  in the gallery and importable project files.
- haak3 `1.1.0-draft` application shell and responsive editor/preview workflow;
  the dark streaming preview remains product-specific.
- Complete interface, content pages, start text, examples and output labels in
  German, English, French, Spanish and Dutch. Two importable examples per language.
- Direct `/beispiele` route and in-place navigation that preserves drafts even
  when local storage is unavailable.
- Accessible episode reordering with a verified live status announcement.

## Automated coverage

On 2026-10-19, `npm run verify` passed linting, type checking, example
generation, 63 unit tests and the production build. Browser tests passed in
Chromium (35 tests) and WebKit (33 tests; its two Chromium-only print checks
are intentionally skipped).

Firefox could not start in the local macOS sandbox: the operating system denied
`plugin-container.app`, after which Firefox timed out while mapping its software
compositor. Run the Firefox project in CI or on an unrestricted local machine
before release; this result does not establish browser compatibility.

On 2026-11-09, audit corrections passed lint, typecheck, example generation,
84 unit/component tests and the production build on Node 22.23.3. Chromium
passed 41 browser tests, WebKit passed 39 (two CDP-only PDF tests skipped), and
Mobile Chrome passed four. A fresh isolated npm ci and full dependency audit
passed with zero known vulnerabilities. Firefox still fails before application
startup in the local macOS environment; no Firefox pass is claimed. See
`audit-fixes-2026-11-09.md` for the changes, evidence and remaining limits.

On 2026-11-26, the redesign checkout passed `npm run lint`,
`npm run typecheck`, `npm run build:examples` (ten valid project files),
`npm test` (89 tests), `npm run build`, and `npm audit --audit-level=low`
(zero reported vulnerabilities). Playwright passed 106 tests in Chromium,
WebKit and Mobile Chrome; two WebKit PDF pixel checks are intentionally
skipped because they require Chromium CDP. The five-language editor,
examples and content pages passed axe checks in Chromium and WebKit.
Automated viewport checks covered 320, 360, 390, 768 and 1440 CSS pixels.
Local screenshots at 320, 768 and 1440 pixels were visually reviewed.

The full `npm run test:e2e` was attempted. Firefox timed out before app
startup with the local macOS `plugin-container.app` permission error and a
software-compositor mapping failure, as documented previously; Firefox
application behavior is therefore unverified locally. The later CI run below
verifies Firefox. The build reports a size advisory for the 502.84 kB main
JS chunk (155.89 kB gzip); the build succeeds.

The follow-up implementation for issues #55–#58 adds the feedback route on
help/support in every language, renders existing statuses and editor errors in
the current locale, and preserves accented letters in export filenames. It
also uses the selected language for untitled imported episodes. Local checks
passed lint, typecheck, example generation, 93 unit tests, build, and dependency
audit (zero reported vulnerabilities). Playwright passed 106 tests in Chromium,
WebKit and Mobile Chrome; the two WebKit CDP-only PDF pixel checks remain
skipped. Wrangler accepted the Stage configuration in a dry run. The Stage
deployment and smoke results are recorded below.

## Stage candidate and rollback

- **Stage URL:** `https://stage.seriescreator.haak3.de/`
- **Source commit:** `ce9a3dfe134bc114c4d1a9c7d1b108b427304d1b`
- **Stage Worker version:** `e15920b7-2adb-4b02-8a99-74b2bc6250f7`
- **Stage smoke:** all ten direct routes, root security headers, example image
  and the exact commit marker passed on 2026-11-26.
- **Stage browser regression:** 108 passed in Chromium, WebKit and Mobile
  Chrome; two WebKit PDF pixel tests skipped by design. The suite covered all
  five locales, help, examples, statuses, errors and export artifacts.
- **CI:** [Verification run 90](https://github.com/ChristianHaake/SeriesCreator/actions/runs/45901885827)
  passed on Node 22.23.3: 93 unit tests, 159 browser tests including Firefox,
  four intentional skips, build and dependency audit.
- **Rollback artifact:** the pre-redesign production Worker version
  `0c8c949a-e7ac-4071-966a-88f4fa961dd0` was observed at 100% on
  2026-11-26. The prior source baseline is `1a269d506387567055505be3a199f8bffe368cea`.
  Both source baselines use project schema 3 and `series_creator_data`; the
  locale key remains `series-creator-locale`. Reconfirm the production Worker
  version immediately before a future production deployment.

The newly created Stage domain resolved through public DNS, but the local
macOS resolver returned `ENOTFOUND` during this run. The smoke assertions ran
with a process-only DNS override; the browser suite used a temporary local
HTTPS proxy forwarding unmodified Stage responses. The Stage artifact and
security headers were checked directly through Cloudflare. A direct browser
walkthrough on the public Stage URL remains open.

## SEO Stage candidate (2026-12-04)

- **Source commit:** `9573197` (`Pre-render multilingual SEO pages and sitemap`).
- **Stage Worker version:** `87c7b175-0a5c-4690-bc11-049670bd03bd`.
- **Stage smoke:** all ten original German routes, four representative language
  routes, the sitemap, example asset, security headers, exact commit marker,
  Stage `X-Robots-Tag: noindex`, and HTTP 404 passed against the public domain.
- **Stage browser check:** 10 Chromium checks passed on the direct Stage URL,
  including content accessibility in all five languages, direct language URLs,
  draft preservation, examples, and 404.
- **Local verification:** lint, typecheck, example generation, 93 unit tests,
  build and `check:seo` passed. Chromium and WebKit suites passed; four mobile
  Chrome checks passed. The local Firefox process stalled before app startup;
  its behavior awaits CI verification. Two WebKit PDF pixel checks are skipped
  by design.
- **Search Console baseline:** the existing verified URL property reported
  2 indexed pages, 0 excluded pages, 0 clicks and 1 impression over three
  months. There is no Core Web Vitals field data or submitted sitemap yet;
  see `docs/seo-search-console.md`.

This Stage candidate supersedes the earlier Stage version listed above. The
production release gate and manual checks remain open.

## Audit update and final Stage candidate (2026-12-04)

CI run 104 completed the release gate with 162 browser tests passed and four
intentional skips, but the dependency audit failed on new advisories affecting
`cross-spawn`, `minimatch` and Wrangler's `ws` dependency. Commit `7e89188`
updates the development dependencies and lockfile. Local `npm audit
--audit-level=low` now reports zero vulnerabilities; lint, typecheck, 93 unit
tests, build, SEO checks and 14 focused Chromium/WebKit SEO tests passed.

- **Source commit on Stage:** `7e89188`.
- **Stage Worker version:** `2812dcc0-a4c1-4916-b230-b9a530ff40e0`.
- **Final Stage smoke:** all routes, sitemap, HTTP 404, security headers,
  Stage `noindex` and the exact source commit passed.
- **Final Stage browser check:** language routing, example loading and HTTP 404
  passed in Chromium on the public Stage domain.

The merge gate is a fresh CI run for the dependency update. Production
deployment and Search Console sitemap submission remain deferred for the
manual redesign review.

## Production and search visibility observation (2026-12-04)

CI run 106 passed the complete release gate and dependency audit; PR #60 was
merged to `main`. Subsequent read-only checks found the SEO build already live
at `https://seriescreator.haak3.de/`. The deployment path and exact time were
not verified in the initial response check. A later read-only Wrangler query
showed production Worker version `898bcca8-0699-434d-98c5-00a5424d044d`
at 100%, with deployment time 2026-12-03 23:33:07 UTC and source `wrangler`;
the trigger was not independently verified. `npm run smoke:production` passed
all checked routes, canonical HTML, security headers, sitemap, HTTP 404 and
example asset. Stage still sent
`X-Robots-Tag: noindex`; production did not.

The existing Search Console property accepted `/sitemap.xml` with status
**Success** and 50 discovered URLs. Five representative URLs passed live URL
inspection for fetch, indexability and self-declared canonical. The indexing
report still reflected the pre-release crawl; Core Web Vitals had insufficient
real-user data. Exact results and the delayed follow-up are in
`docs/seo-search-console.md`.

## Creator reference, contact, legal notices and print parity (2026-12-05 / 2026-12-06)

On top of `main` (`a5f5f03`), the checkout integrates the pinned shared Creator
reference from `Agent-Memory` (`d6d65ec5191edf233e68509419dbc42289eadfc2`,
verified idempotent via `scripts/sync-creator.mjs`) while preserving localized
SEO paths across all five languages:

- Adopted `CreatorHeader`, `CreatorLanguageMenu`, `CreatorFooter` (`Weitere Apps`
  in all five languages, #61), `CreatorDialog` (focus containment and return),
  `CreatorStatus`, and the shared footer/dialog Playwright contracts.
- Added the localized `/kontakt` route in all five languages (55 prerendered
  public HTML pages and `sitemap.xml` entries), exposing `apps@haak3.de`, the
  assigned Creator error and feature Jira forms, and 44×44 px external profile
  links with decorative local icons; aligned `/unterstuetzung` and `/hilfe`
  with the same feedback forms (#54) and unified all remaining privacy/legal
  contact addresses to `apps@haak3.de`.
- Added the required AI-translation disclaimer and direct link to the
  authoritative German original on all 12 non-German legal pages (#62).
- Verified single-instance Cloudflare Web Analytics beacon injection across all
  55 prerendered routes in `check:seo` and E2E (#64).
- Preserved season headings and per-season episode numbering in `PrintLayout`,
  aligned `.node-version` (`22.13.0`) with `package.json`, pinned `.app-footer`
  and `.confirm-dialog` light shell tokens against OS dark-mode contrast
  collisions, and removed unused `src/App.css`.

Verification on Node 22.23.3 (`npm 10.9.9`): `npm run lint`, `npm run typecheck`,
`npm run build:examples` (10 validated `.seriescreator` files), `npm test`
(94 unit/component tests across 13 suites), `npm run build` (55 prerendered
routes), `npm run check:seo`, and `npm audit --audit-level=low` (0
vulnerabilities) passed. Playwright passed 118 browser tests across Chromium,
WebKit and Mobile Chrome (2 WebKit CDP print checks skipped by design). Local
Firefox remains subject to the previously documented macOS `plugin-container.app`
startup restriction and requires CI verification.

Stage and CI verification for PR #66:

- **Source commit on Stage:** `78a09a3233d117068ac563725e638cbdce99c4f1` (`seriescreator-stage`, Worker version `f423482d-fc89-451f-8d9b-cc3aded8d48c` at `https://stage.seriescreator.haak3.de/`).
- **Stage smoke (`smoke:stage`):** passed for all 11 German routes (including `/kontakt`), representative language routes (`/en`, `/fr/lehrkraefte`, `/es/beispiele`, `/nl/hilfe`), `sitemap.xml`, HTTP 404, example asset, security headers, `X-Robots-Tag: noindex`, and commit marker.
- **Stage browser E2E:** 117 passed, 2 skipped (WebKit CDP print checks) in the full Chromium/WebKit/Mobile Chrome run against `https://stage.seriescreator.haak3.de/`, plus 1/1 passed on immediate re-run of `tests/e2e/accessibility.spec.ts:101` (WebKit) after a transient 30s `page.goto('/en')` network timeout.
- **GitHub Actions CI (`47681974054`):** passed in 7m 44s (`174 passed, 4 skipped` across Chromium, Firefox, WebKit, and Mobile Chrome, plus `npm audit --audit-level=low` with 0 vulnerabilities).

## Stage redesign audit candidate (2026-12-08)

- **Source commit:** `bae1b436b9dd879115541719d41e2ba72d378dee`
  (`fix(ui): resolve redesign audit findings`), pushed to `origin/main`.
- **Stage:** https://stage.seriescreator.haak3.de/
- **Worker:** `seriescreator-stage`.
- **Worker version:** `23ff4d2f-1500-414a-ace7-93b4fd10ddda`.
- **Deployment:** `npm run deploy:stage` on Node 22, from a clean Git worktree.
  The build includes the exact source commit marker. This deployment targets Stage.
- **Local verification:** 101 unit tests; 136 Chromium/WebKit/Mobile Chrome
  browser tests passed, with two intentional WebKit CDP-only PDF skips;
  lint, typecheck, ten example files, build and SEO checks passed.
  Dependency audit: zero known vulnerabilities. The WebKit print test passed
  15 additional repetitions after fixing the editor-step focus race.
- **Stage smoke:** `npm run smoke:stage` passed. Verified the exact source
  commit and app version, all 11 German routes, four representative language
  routes, canonical HTML, security headers, Stage `noindex`, sitemap, HTTP 404,
  and the example cover asset.
- **Stage UI regression smoke:**
  `npm run test:e2e:stage -- tests/e2e/audit-fixes.spec.ts --project=chromium`
  passed **7/7** tests. This covers nested deletion confirmation and focus,
  narrow image dialogs and touch sizes, reorder announcements, long keyboard-
  scrollable presentations, standalone HTML width/navigation, control/focus
  contrast in both OS themes, checklist/custom values and the GitHub tooltip.

Audit fixes and screenshots are recorded in `audit-fixes-2026-12-08.md`.
Firefox remains blocked by the documented local macOS browser startup error;
no Firefox Stage pass or new CI result is claimed here. The manual checks below
remain open for operator testing.

The follow-up documentation commit records this deployed source commit without
changing application code. To recheck the deployed build after that commit:

```bash
npm run smoke:production -- https://stage.seriescreator.haak3.de/ bae1b436b9dd879115541719d41e2ba72d378dee
```

## Operator-requested flag selector on Stage (2026-12-08)

This candidate replaces the previous Stage version above. The operator
explicitly requested flags in the language menu after reviewing the redesign.
The exception to the shared full-name rule is recorded in
`standard-conformance.md`. Full native language names remain available to
screenreaders; the native select retains its label, keyboard behavior and
44-pixel minimum target size.

- **Source commit:** `b7eed20c62eb328b56ee75489a43c9fef3673856`
  (`fix(ui): restore requested flag language selector`), pushed to `origin/main`.
- **Stage:** https://stage.seriescreator.haak3.de/
- **Worker version:** `80f450e0-65e4-4d00-9b85-dae9ec7b6acf`
  (`seriescreator-stage`), deployed from a clean worktree using `npm run deploy:stage`.
- **Local verification:** lint, typecheck, 101 unit tests, build and SEO checks
  passed. Seven targeted Chromium/WebKit/Mobile Chrome tests passed for flag
  options and accessible names, language switching with preserved draft,
  responsive shell and touch sizes.
- **Stage smoke:** passed with the exact source commit, routes, security
  headers, noindex, sitemap, HTTP 404 and example asset.
- **Stage UI check:** the updated flag-selector/footer-order test passed in
  Chromium (1/1). Local Firefox startup and manual checks remain open.

Current Stage recheck after the documentation-only follow-up commit:

```bash
npm run smoke:production -- https://stage.seriescreator.haak3.de/ b7eed20c62eb328b56ee75489a43c9fef3673856
```

## Complete user test and issue review (2026-12-08)

The requested main-branch integration was already complete: the default branch
is `main`, `origin/stage` is an ancestor, and no open PR or `master` branch
exists. Stage still serves application commit
`b7eed20c62eb328b56ee75489a43c9fef3673856`; the tested main head `d737aa9`
differs only in documentation.

- [CI Verification #124](https://github.com/ChristianHaake/SeriesCreator/actions/runs/48153782987)
  passed: 101 unit tests, 201 browser tests including Firefox, four expected
  non-Chromium PDF skips, and zero known dependency vulnerabilities.
- The complete Stage Chromium/WebKit/Mobile Chrome run passed 136 tests with
  two expected WebKit PDF skips. Remote-network assertions used 20 seconds
  and tests 120 seconds through a temporary config outside the repository.
  The ordinary five-second assertions had timed out during serial example
  image fetching; the original failure is not hidden or claimed as a pass.
- An independent learner workflow created a two-season project with three
  episodes, cover, thumbnail, ordered image/text blocks, reflection, concept
  and sources. Export/reset/reimport preserved the complete canonical JSON
  including media exactly. Offline HTML, three-page Chromium PDF, all eleven
  presentation slides, missing-image-alt output guards, language switching,
  long final fields and mobile switching were exercised.
- A new usability defect was reproduced: aborted example-image requests
  leave the gallery without a visible failure status; the error appears only
  after returning to the editor. Loading also lacks visible feedback.
- Four issues remain open: #55 (redesign acceptance), #56 (French), #57
  (Spanish), #58 (Dutch). The language implementations now exist and pass
  automated checks; formal/manual acceptance is not implied. No issues were
  created, changed or closed during this read-only issue review.

Detailed evidence, screenshots and limits: `user-test-2026-12-08.md`.
No application code was changed by this test and no production deployment
was performed. The manual checks below remain separate.


## Gallery feedback and language completion on Stage (2026-12-08)

This candidate supersedes the flag-selector Stage candidate above. The
operator-requested flag menu remains unchanged; the Dutch preview label is
corrected and gallery loading/error feedback now supports recovery without
replacing the current draft on failure or stale responses.

- **Source commit:** `7cff65e641c3373b8b727808192e666ea48be347`, pushed to `main`.
- **Stage:** https://stage.seriescreator.haak3.de/
- **Worker version:** `65ba5801-8df3-49aa-83f9-1ee60c8a893d`.
- **Deployment:** `npm run deploy:stage` from a clean worktree, followed by a
  passing `npm run smoke:stage` for the exact commit, app version, all 11
  German routes, four language routes, headers, noindex, sitemap, 404 and asset.
- **Local gates:** lint, typecheck, ten example files, 104 unit tests, build,
  SEO checks and dependency audit passed (zero known vulnerabilities).
- **Full local browser regression:** 140 passed in Chromium, WebKit and Mobile
  Chrome; two WebKit CDP-only PDF checks skipped by design. Local Firefox
  retains its documented startup restriction; CI verifies it separately.
- **CI:** [Verification #126](https://github.com/ChristianHaake/SeriesCreator/actions/runs/48161414588)
  passed: 104 unit tests, 207 browser checks including Firefox, four expected
  PDF skips, and zero known dependency vulnerabilities.
- **Stage gallery checks:** four passed in Chromium/WebKit, covering the Dutch
  label, loading/error visibility at 320 pixels, focus, five-language status
  changes, duplicate prevention, retry and stale-response protection.
- **Stage language acceptance:** three complete flows passed for fr/es/nl,
  including authored projects, draft-preserving switches, invalid imports,
  project/HTML/PDF outputs, nine content pages each, both examples and reimport.
- **Issues:** #56, #57 and #58 closed with evidence; #55 updated and left open
  for the unperformed manual device, assistive-technology, zoom, native-print
  and legal operator approvals.

Details: [Gallery feedback and language completion](gallery-feedback-2026-12-08.md).
This record is a documentation-only follow-up to the deployed code. Recheck
Stage against its deployed source commit after committing this record:

```bash
npm run smoke:production -- https://stage.seriescreator.haak3.de/ 7cff65e641c3373b8b727808192e666ea48be347
```

## Header icon controls on Stage (2026-12-09)

This candidate supersedes the gallery-feedback Stage candidate above. The
header now shows the language selector and the overflow menu as icons only,
with the flag directly next to the burger menu, like the neighbouring haak3
apps. Both controls keep their accessible names.

- **Source commit:** merged into `main` as
  `2d0efed3587bd5eddf47a619d39802060cd9a285` (merge commit of pull request
  [#67](https://github.com/ChristianHaake/SeriesCreator/pull/67)); the code
  change itself is `9d995bf5f609ae106865216e7fd15aae7e9141aa`.
  `origin/stage` was fast-forwarded to the same commit.
- **Stage:** https://stage.seriescreator.haak3.de/
- **Worker version:** `d7352c79-e5da-4323-88d4-c29ae13e0102`.
- **Deployment:** `npm run deploy:stage` from a clean worktree, followed by a
  passing `npm run smoke:stage` for the exact commit, app version, all 11
  German routes, four language routes, sitemap, 404 and asset.
- **Local gates:** lint, typecheck, ten example files, 104 unit tests, build
  and SEO checks passed.
- **Full local browser regression:** 138 passed in Chromium and WebKit
  together, two WebKit CDP-only PDF checks skipped by design; Mobile Chrome
  touch suite 4 passed. Local Firefox retains its documented startup
  restriction: the process ran at 99 % CPU for about six minutes without
  starting a single test and was stopped.
- **CI:** [Verification](https://github.com/ChristianHaake/SeriesCreator/actions/runs/48194652022)
  passed on pull request #67: 210 passed, 4 skipped, across all four browser
  projects (70 Chromium, 70 WebKit, 70 Firefox, 4 Mobile Chrome) with zero
  known dependency vulnerabilities. Firefox coverage is therefore confirmed in
  CI; only the local Firefox run stays restricted.
- **Stage verification:** the deployed page serves commit
  `2d0efed3587bd5eddf47a619d39802060cd9a285`. Measured live at 1440 and 320
  pixels in English, German and Dutch: flag-to-menu gap 6 to 8 pixels, burger
  touch target 44 x 44 pixels, no visible menu text, hidden language label,
  correct localised accessible names, no horizontal page overflow.
- **Axe:** editor, content pages, presentation, confirmation dialog and
  example gallery without findings in all five languages.

Details: [Header icon controls](header-icons-2026-12-09.md).
This record is a documentation-only follow-up to the deployed code. Recheck
Stage against its deployed source commit after committing this record:

```bash
npm run smoke:production -- https://stage.seriescreator.haak3.de/ 2d0efed3587bd5eddf47a619d39802060cd9a285
```

## Acceptance checks for reduced motion and zoom on Stage (2026-12-09)

This candidate supersedes the header icon Stage candidate above. It adds the two
remaining machine-verifiable acceptance checks of issue #55 without changing the
application code: reduced motion and browser zoom.

- **Source commit:** merged into `stage` as
  `12dd8caa48c480ac914b1ad358f5f9268835525f` (merge commit of pull request
  [#68](https://github.com/ChristianHaake/SeriesCreator/pull/68)); the test and
  documentation change itself is `eff39f4`.
- **Stage:** https://stage.seriescreator.haak3.de/
- **Worker version:** `d6697107-9ff9-49c8-b5fc-ebbafd1483a9`.
- **Deployment:** `npm run deploy:stage` from a clean worktree, followed by a passing
  `npm run smoke:stage` for the exact commit, app version, all 11 German routes, four
  language routes, sitemap, 404 and asset.
- **Local gates:** lint, typecheck, ten example files, 104 unit tests, build and SEO
  checks passed with the repository own Playwright 1.61.0.
- **Browser regression:** Chromium and WebKit 142 passed, two WebKit CDP-only PDF
  checks skipped by design; Mobile Chrome touch suite 4 passed. The same suite against
  the live Stage URL: 142 passed, 2 skipped.
- **New checks:** reduced motion switches the transitions off under an emulated
  reduced-motion preference (measured on Stage: 0.15 s by default, 0 s with the
  preference). Browser zoom is verified as a layout proxy in the DevTools model of a
  zoomed page (720 CSS pixels at twice the device pixel ratio): no horizontal page
  overflow, 44 pixel touch targets intact, editor and preview switch operable.
- **Live measurement on Stage:** commit marker `12dd8ca`, horizontal overflow 0, burger
  45 x 44 pixels, language selector 60 x 44 pixels, footer links 44 pixels high
  (`docs/stage-zoom-720.png`).
- **Scope limit:** the zoom check is a layout proxy, not a device-level zoom run. The
  device zoom, screen reader, tablet, native print and legal operator gates stay open,
  issue #55 stays open, and no production deployment happened.
- **CI:** pull request #68 passed
  ([Verification](https://github.com/ChristianHaake/SeriesCreator/actions/runs/48279202678)).

```bash
npm run smoke:production -- https://stage.seriescreator.haak3.de/ 12dd8caa48c480ac914b1ad358f5f9268835525f
```

## Manual checks

Use `docs/manual-release-checks.md` to record target devices, assistive
technology, exports, legal review and final production smoke results here.

The redesign candidate still needs actual smartphone and tablet checks,
manual Safari/Firefox print checks, screenreader and zoom checks, a direct
Stage browser walkthrough, native-language review of all five translations,
and operator review of all legal translations. Zero of five language versions
have completed the manual release review. The observed production deployment
does not constitute approval of these open checks.

## Accepted limitations

Add only limitations explicitly accepted for the 2.0.0 release.
