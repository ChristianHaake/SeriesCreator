# haak3 Standard Conformance

Standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

Standard version: `1.1.0-draft`

Last reviewed: `2026-12-08`

## Exceptions

- By explicit operator request on 2026-12-08, the language selector shows
  flags instead of visible language names. Each option retains its full native
  language name as its accessible name. The native select remains labeled,
  keyboard operable and at least 44 × 44 CSS pixels. This is a deliberate
  exception to the shared full-name/no-flags rule.
- By explicit operator request on 2026-12-09, the header shows the language
  selector and the overflow menu as icons only, with the flag directly next to
  the burger menu, like the neighboring apps. Both controls keep their
  accessible names through a hidden label and an `aria-label`, and the
  icon-only burger keeps a 44 × 44 CSS pixel touch target.
- Legal and informational links are in the labeled header menu, so the footer
  can stay compact beside the editing workspace. The links remain available
  on all routes and at all viewport widths. This follows the neighboring
  Feedbackbogen app's navigation pattern.

The orange application shell retains the product-specific dark streaming preview.
The project schema, storage keys, and export formats remain unchanged.
Release evidence and the exact rollback target must be recorded in
`docs/release-record-2.0.0.md` before production deployment.

### Resolved

```text
Rule: Production CSP should avoid inline styles.
Resolution: style-src no longer includes 'unsafe-inline'. React applies its
inline style props through the CSSOM (element.style.*), which CSP style-src
does not govern, so the exception was unnecessary. Verified with a tightened
style-src 'self' policy across editor, preview, presentation, and content
routes: zero CSP violations. No raw-HTML rendering path exists (react-markdown
runs without rehype-raw, no dangerouslySetInnerHTML), so markdown cannot inject
style attributes.
Resolved: 2026-07-16
```

## App-specific decisions

- Project backups use a versioned `.seriescreator` JSON file instead of raw
  unversioned `.json` exports.
- Planning PDFs use a dedicated local pdf-lib renderer with embedded fonts, selectable text and A4 pagination. The PDF action downloads directly; no print dialog. Tagged PDF/UA is outside this renderer’s scope.
- Cloudflare Web Analytics is the hosting-provider analytics allowed by the
  standard. It is cookieless, documented in the privacy pages and restricted by
  the production CSP; project content is not sent to it.
- Browser E2E runs against the built production preview in Chromium, Firefox,
  WebKit and Mobile Chrome. WebKit is treated as an automated Safari-engine
  proxy, not as manual Safari.app or iPad proof.

- Development tooling temporarily overrides minimatch to `^11.0.1` because the
  ESLint/TypeScript-ESLint dependency ranges still select vulnerable 10.x.
  Lint, typecheck and tests validate the used API. Remove the override when
  those upstream ranges select a patched release themselves.
- Localized support information is served at `/unterstuetzung`; translation
  keys, nonempty values and placeholders are checked by the regular test gate.
  Help, contact (`/kontakt`) and support expose `apps@haak3.de` and the
  assigned Creator error and feature forms in all five languages.
- Shared Creator shell, language menu, footer (`Weitere Apps`), confirmation
  dialog, live status and contract tests originate from `Agent-Memory` commit
  `d6d65ec5191edf233e68509419dbc42289eadfc2` (`creator-source.lock.json`).
  The app header renders its native flag selector locally with full accessible
  language names under the operator-approved exception above. The shared
  Creator shell remains synchronized without local changes.
- Non-German legal pages (`en`, `fr`, `es`, `nl` terms, privacy and imprint)
  carry the required AI-translation disclaimer at the top and link directly to
  the authoritative German route.


## Shell alignment — 2026-12-10

Header, footer, information-menu order, contact and support layouts now follow
SocialMediaCreator's rendered support-page reference. The header measures 92px
on desktop and 65px on mobile. Reading cards are 800px wide on desktop with
16px outer gutters at 320px. Contact headings use 32px/20px; the support page
preserves the operator-selected 32px title, large invitation, warm hero,
coffee action and separate non-financial feedback section. This visible title
size intentionally follows the requested live reference over the draft's
small-title example. App logos, existing routes and product-specific text remain.

Information routes are ordered Help, Examples where available, About,
Educator guidance where applicable, Contact, Support, followed by separated
legal routes and secondary tools. The compact footer groups haak3/local
processing, Support, More apps, then the existing public-repository link.

These are local implementation and browser-verification changes, not a
production deployment or a claim of full accessibility conformance.

Prerendered pages now use the same header/footer adapters as the interactive app; no-JavaScript language links remain available.
