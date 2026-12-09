# Manual release checks

Automated tests reduce regressions, but they do not replace target-device,
assistive-technology, legal or final production review.

## Stage candidate

- [x] Identified commit deployed to `https://stage.seriescreator.haak3.de/`
- [x] Stage smoke passed for that commit; Worker version and URL recorded
- [x] Automated Stage browser flows completed in Chromium, WebKit and Mobile Chrome
- [ ] Direct device and browser walkthrough completed on the Stage domain

## Target browsers and devices

- [ ] Chrome desktop: complete editor → save → HTML → print/PDF flow
- [ ] Firefox desktop: complete editor → save → HTML → print/PDF flow
- [ ] Safari desktop: complete editor → save → HTML → print/PDF flow
- [ ] iPad Safari: editor, image upload, presentation, download and print/PDF
- [ ] 320 px and 390 px phone widths: no horizontal page scroll or clipped actions
- [ ] Tablet portrait and landscape: editor/preview flow remains usable

WebKit automation is a Safari-engine proxy. It is not proof of Safari.app or
iPad behavior.

## Accessibility

- [ ] Keyboard-only: all project fields, reorder controls, examples and presentation
- [ ] VoiceOver or NVDA: labels, live status, dialog focus and dynamic editor changes
- [x] Reduced motion honored: automated check confirms the stylesheet disables transitions under an emulated reduced-motion preference
- [ ] 200-% browser zoom: no loss of content or controls (automated layout proxy only: 720 CSS pixels at twice the device pixel ratio)
- [ ] Reduced motion enabled: no unnecessary movement
- [ ] Contrast checked for editor, streaming preview and focus indicators

## Export artifacts

- [ ] Project round-trip preserves text, images, order and locale
- [ ] Standalone HTML opens offline and navigates by keyboard
- [ ] PDF title, episodes, images and page breaks are readable in each target browser
- [ ] Long text and maximum-size projects do not clip essential content

## Five-language review

- [ ] Deutsch, Englisch, Französisch, Spanisch und Niederländisch: Sprachmenü,
      erhaltene Eingaben, Editor, Hilfe, Beispiele, Status- und Fehlermeldungen
      sowie Projektdatei-, HTML- und Druckbeschriftungen auf Stage geprüft
- [ ] Unbeabsichtigte Rückfälle auf eine andere Sprache je Fassung geprüft;
      Ergebnis und Anzahl vollständig geprüfter Sprachfassungen von fünf
      dokumentiert

## Legal and production

- [ ] Operator reviewed imprint, privacy and terms
- [x] Production smoke passes on the final URL (2026-12-04; see release record)
- [ ] Cloudflare Web Analytics behavior matches the privacy notice
- [ ] Final deployment serves the intended version and current security headers

Record device/browser versions, reviewer, date and accepted limitations in a
release record next to this file, one per version. `release-record-2.0.0.md`
is the current preparation record.
