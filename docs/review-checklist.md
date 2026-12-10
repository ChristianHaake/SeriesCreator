# Release Review

Aktualisierung 10. Dezember 2026: Der Nutzer hat Geräte-/Screenreader-/Zoom-
sowie Sprach- und Rechtsfreigaben ausdrücklich bestätigt. Die folgenden
Offen-Markierungen dokumentieren den historischen Prüfstand; aktuelle
Freigaben und der neue direkte PDF-Export stehen in
[manual-release-checks.md](manual-release-checks.md).


Checklist source:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps/docs/review-checklist.md

## Release

- Version: `2.0.0` (in Vorbereitung)
- Review date: `2026-12-08` (Audit-Korrekturen und erneute technische Prüfung; manuelle Freigaben weiter offen)
- Reviewer: Antigravity / Codex (automatisierte Prüfung; manuelle Freigaben weiter offen)

## Product

- [x] Zielgruppen und schulischer Zweck sind explizit dokumentiert.
- [x] Der Kernworkflow funktioniert ohne Login und Backend.
- [x] Leere Zustände und Wiederherstellungspfade sind verständlich.
- [x] Reset, Import und Beispielauswahl schützen vorhandene Arbeit.
- [x] Release-Funktionen, Grenzen und Nicht-Ziele sind in `features.md` getrennt.

## Design and responsive behavior

- [x] Semantische Design-Tokens werden verwendet.
- [x] Header, Footer und Inhaltsseiten folgen der gemeinsamen Struktur.
- [x] Produktions-Browser-E2E deckt den Kernworkflow bei 320 px ab.
- [x] Editor und Vorschau erzeugen bei 320 px kein horizontales Seitenscrolling.
- [x] 320, 360, 390, 768 und 1440 CSS-Pixel automatisiert auf Seitenüberlauf und zentrale Touchziele geprüft.
- [x] 200-%-Zoom als Layout-Proxy automatisiert geprüft (720 CSS-Pixel bei doppelter Pixelratio): kein horizontaler Überlauf, 44-Pixel-Touchziele erhalten, Editor-/Vorschau-Wechsel bedienbar.
- [ ] Redesign auf echtem Tablet im Hoch- und Querformat sowie bei 200-%-Browserzoom am echten Gerät geprüft.

## Accessibility

- [x] Der Kernworkflow ist per nativen Controls und Tastatur bedienbar.
- [x] Die Beispiele-Seite besitzt eine Überschrift, einen Hauptbereich und eine zurückführende App-Navigation.
- [x] Relevante Controls besitzen Namen und Labels.
- [x] Statusmeldungen werden in einer Live-Region ausgegeben.
- [x] Episodenreihenfolge besitzt Hoch-/Runter-Steuerung.
- [x] `prefers-reduced-motion` wird berücksichtigt und automatisiert geprüft: unter emulierter reduzierter Bewegung schaltet das Stylesheet die Transitionen ab.
- [x] Axe-Kontrastprüfung für fünf Sprachen im Editor und auf Inhaltsseiten ohne Befund.
- [ ] Manueller Kontrastcheck auf Bildhintergründen und 200-%-Browserzoom abgeschlossen (der Zoom ist nur als Layout-Proxy automatisiert, nicht am Gerät).
- [x] Axe-Prüfung von Editor, Vorschau, Bestätigungsdialog und Beispielgalerie ohne Befund.
- [ ] Manueller Screenreader-Test abgeschlossen.

## Data and privacy

- [x] Storage-Schlüssel und Projektschema sind versioniert und dokumentiert.
- [x] Importierte Daten werden vor Zustandsersetzung vollständig validiert.
- [x] Datei-, Bild-, Staffel- und Episodengrenzen sind fest definiert.
- [x] Fehlgeschlagene Importe erhalten das aktuelle Projekt.
- [x] Datenschutztext entspricht Local Storage, Cloudflare Workers und Web Analytics.

## Content and legal

- [x] Hilfe, Kontakt, Unterstützung, Datenschutz und Impressum unterstützen direkte Navigation.
- [x] Das Header-Menü verlinkt Hilfe, Kontakt und Pflichtseiten. Der Footer verlinkt „Weitere Apps“, Unterstützung und Repository.
- [x] Unterstützung hat eine eigene Route, einen lokalisierten Anbieterlink und einen Datenschutzhinweis.
- [x] Hilfe, Kontakt und Unterstützung bieten in allen fünf Sprachen `apps@haak3.de` sowie die zugewiesenen Creator-Fehler- und Funktionsformulare.
- [x] Fremdsprachige Rechtstexte (`en`, `fr`, `es`, `nl`) tragen am Seitenanfang den KI-Übersetzungshinweis und verlinken direkt auf das deutsche Original.
- [x] Markdown rendert kein unsicheres Raw HTML.
- [x] Pflichtseiten sind in Deutsch, Englisch, Französisch, Spanisch und Niederländisch vorhanden; die Rechtstexte warten auf Betreiberprüfung.
- [ ] Rechtstexte wurden durch den Betreiber final geprüft.

## Search visibility

- [x] 55 öffentliche Sprach-URLs werden mit lesbarem HTML, eigenem Titel, Beschreibung, H1, Canonical, Social-Metadaten, `hreflang` und genau einem Analytics-Beacon gebaut.
- [x] Bisherige deutsche URLs bleiben erhalten; unbekannte URLs liefern im lokalen Cloudflare-Server HTTP 404.
- [x] Sitemap, `robots.txt`-Verweis und Stage-`noindex` sind im Build und lokalem Cloudflare-Server geprüft.
- [x] Search-Console-Property und Ausgangswerte sind in `docs/seo-search-console.md` dokumentiert.
- [x] Produktions-Sitemap in Search Console eingereicht und erfolgreich gelesen (50 entdeckte URLs).
- [x] Fünf Produktions-URLs im Google-Live-Test als indexierbar mit passendem Canonical validiert; Core-Web-Vitals-Bericht geprüft (noch keine Nutzungsdaten).
- [ ] Neue Sprach- und Inhaltsseiten nach Googles erneutem Crawl tatsächlich indexiert und Google-Canonicals bestätigt.

## Engineering and release

- [x] Node-Version und reproduzierbarer `npm ci`-Pfad sind dokumentiert.
- [x] `npm run verify` umfasst Lint, Typprüfung, Beispiele, Unit-Tests, Build und Browser-E2E.
- [x] Die Playwright-Konfiguration prüft Chromium, Firefox, WebKit und Mobile Chrome gegen den Produktions-Build; lokale Firefox-Starts bleiben umgebungsbedingt blockiert.
- [x] GitHub Actions führt das Release-Gate aus.
- [x] Übersetzungsschlüssel, leere Werte und Platzhalter werden im Test-Gate geprüft.
- [x] Bereits sichtbare Status- und Fehlermeldungen wechseln mit der Oberflächensprache.
- [x] Stage-Deploy, Commit-Smoke und automatisierte fünfsprachige Stage-Flows abgeschlossen.
- [ ] Manuelle fünfsprachige Stage-Abnahme auf Zielgeräten abgeschlossen.
- [x] Production-Smoke für den Redesign-Release auf der endgültigen URL bestanden (2026-12-04).
- [x] HTML und Beispielbilder revalidieren; gebaute Fingerabdruck-Assets werden immutable gecacht.
- [x] README, Paketmetadaten und Lizenz nennen GPL-3.0-only.
- [x] Abhängigkeits-Audit meldet keine bekannte Schwachstelle.
- [x] Standard-Ausnahmen sind dokumentiert.
- [x] Druckränder und dunkles Drucklayout werden in Chromium automatisiert am echten PDF geprüft.
- [ ] Manueller PDF-/Drucktest in Firefox und Safari abgeschlossen.
- [ ] iPad Safari auf dem Gerät geprüft.

## Release verdict

Die automatisierten Gates sind die technische Freigabe. Die Produktion
lieferte am 2026-12-04 bereits den SEO-Build aus; der Auslieferungsweg wurde
hier nicht verifiziert. Die offenen manuellen Punkte sind weiterhin keine
abgeschlossene Release-Abnahme.

Offene manuelle Punkte, Prüfergebnisse und akzeptierte Einschränkungen stehen
in `release-record-2.0.0.md`.

## Nachprüfung vom 2026-12-08

Die elf Befunde des aktuellen Code-, Redesign- und Usability-Audits wurden
bearbeitet. Umsetzung, gezielte Regressionstests, erneute Prüfung der
bestehenden Kernabläufe und Umgebungsgrenzen stehen in
[Audit-Korrekturen und Nachprüfung](audit-fixes-2026-12-08.md).
Die Änderungen wurden lokal sowie mit Smoke- und gezielten UI-Tests auf Stage
geprüft; Commit und Worker-Version stehen im Release-Protokoll. Diese
Nachprüfung bestätigt weder einen neuen Produktionsdeploy noch die weiterhin
offenen manuellen Freigaben.


## Galerie- und Sprachnachprüfung vom 2026-12-08

- [x] Niederländische Vorschau-Beschriftung korrigiert und im Browser geprüft.
- [x] Sichtbare, lokalisierte Lade-/Fehleranzeige, Fokus, erneuter Versuch und Schutz vor veralteten Antworten ohne Datenverlust geprüft.
- [x] Lint, Typprüfung, Beispielgenerierung, 104 Unit-Tests, Build, SEO und Abhängigkeits-Audit bestanden.
- [x] Vollständige lokale Chromium-/WebKit-/Mobile-Chrome-Regression bestanden: 140 Tests, zwei vorgesehene PDF-Skips.
- [x] Aktueller Stage-Commit-Smoke, vier gezielte Galerieprüfungen und drei vertiefte Sprachabläufe bestanden.
- [x] Sprach-Issues #56–#58 nach Prüfung geschlossen; Ergebnis in #55 dokumentiert.

Stage-Version, Testdetails und verbleibende manuelle Grenzen:
[Galerie-Rückmeldungen und Sprachabschluss](gallery-feedback-2026-12-08.md).
