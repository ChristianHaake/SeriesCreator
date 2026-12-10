# SeriesCreator

SeriesCreator ist eine lokale, browserbasierte Arbeitsumgebung für schulische
Serienprojekte. Lernende strukturieren ein Thema als fiktive Streaming-Serie,
planen Staffeln und Episoden, dokumentieren Quellen und Reflexion und
präsentieren das Ergebnis.

[Live-App öffnen](https://seriescreator.haak3.de)

## Methode

Die didaktische Grundlage ist die Streaming-Serien-Methode: Lernende gliedern
ein Thema in Staffeln und Episoden und treffen dabei inhaltliche Entscheidungen
über Auswahl, Reihenfolge und Perspektive. Ablauf, Lernziele, Fachbeispiele und
Bewertungshinweise beschreibt
[Unterricht als Serie denken: Die Streaming-Serien-Methode](https://haak3.de/unterricht-als-serie-denken-die-streaming-serien-methode/).

## Version 2.1.0 – Redesign und fünf Sprachen

Die neue Oberfläche führt auf kleinen Bildschirmen gezielt zwischen Editor und
Vorschau. Die Navigation, Dialoge und Statusmeldungen sind für Tastatur und
Touch ausgelegt. Beispiele zeigen den Ladefortschritt und Fehler direkt in der
Galerie; nach einem Fehler bleibt der eigene Entwurf erhalten und das Beispiel
kann erneut geladen werden. Die Sprachwahl bietet Deutsch, Englisch,
Französisch, Spanisch und Niederländisch; Eingaben bleiben beim Wechsel erhalten.

## Release-Funktionen

| Bereich | Funktionsumfang |
| --- | --- |
| Projektplanung | Titel, Urheber:in, Beschreibung, Anbieter, Kategorie, Alters-/Klassenstufe, Genre, Mitwirkende und automatisch berechneter Projektstatus |
| Medien | Lokaler Upload von PNG, JPEG oder WebP; Cover und Episodenbilder werden im Browser geprüft und verkleinert; Alternativtexte für Episodenbilder |
| Struktur | 1–20 Staffeln, bis zu 100 Episoden je Staffel, Umbenennen, Löschen leerer Staffeln und barrierearme Hoch-/Runter-Steuerung für Episoden |
| Inhalt | Episodentitel, Kurzbeschreibungen, fachliche Vertiefungen sowie geordnete Text- und Bildinhaltsblöcke je Episode, Projektverlauf/Reflexion, Quellen und eine frei benennbare Konzeptsektion |
| Vorschau | Sofort aktualisierte Streaming-Ansicht; mobil expliziter Wechsel zwischen Editor und Vorschau |
| Präsentation | In-App-Präsentation mit Vollbild-Fallback, Tastatursteuerung, Staffelübersichten, Episoden- und Inhaltsblockfolien, Reflexion, Quellen und Credits |
| Dateien | Versionierte `.seriescreator`-Projektdatei, eigenständige Offline-HTML-Präsentation mit Staffelansichten und direktem A4-PDF-Download |
| Beispiele | Sichtbare Lade- und Fehleranzeigen mit erneutem Versuch ohne Verlust des eigenen Entwurfs; zwei vollständige Schulprojekte zu Klima und Weimar in Deutsch, Englisch, Französisch, Spanisch und Niederländisch, mit eingebetteten Bildern sowie Text- und Bildinhaltsblöcken |
| Sprache | Fünfsprachige Oberfläche, Startinhalte, Hilfe, Beispiele, Status- und Fehlermeldungen sowie Inhaltsseiten; Sprachwechsel erhält Projektdaten |
| Speicherung | Automatische lokale Sicherung in `localStorage`; kein Konto und keine serverseitige Speicherung von Projektinhalten |

Die automatisierten Prüfungen umfassen 121 Unit-Tests sowie Browserprüfungen in
CI und Stage-Tests der Galerie und drei Sprachabläufe. Der Nutzer hat am 10. Dezember 2026 die Geräte-, Screenreader-, Zoom-, Sprach- und Rechtsfreigaben bestätigt;
[Prüfstand und Grenzen](docs/manual-release-checks.md) dokumentieren dies.

Die verbindliche Definition mit Akzeptanzkriterien, Grenzen und Nicht-Zielen
steht in [docs/features.md](docs/features.md).

## Datenschutz und Speicherung

Projektinhalte und hochgeladene Bilder werden im Browser verarbeitet. Der
aktuelle Entwurf wird unter `series_creator_data`, die Sprache unter
`series-creator-locale` in `localStorage` gespeichert. Eine
`.seriescreator`-Datei ist das dauerhafte, nutzerkontrollierte Backup.
Ausstehende Änderungen werden beim Verlassen oder Ausblenden der Seite gesichert,
sofern der Browser Speicherzugriff erlaubt. Bei Änderungen in einem anderen Tab
pausiert Autosave mit einer Warnung; sichere deinen Stand als Datei und lade neu.
Die App bietet keine gemeinsame Bearbeitung und keine atomare Mehrtab-Speicherung.

SeriesCreator hat keine Accounts, keine Inhaltsdatenbank und keinen
Upload-Endpunkt. Cloudflare verarbeitet technische Verbindungsdaten und
anonyme, cookielose Reichweitenstatistik. Details stehen in der
[Datenschutzerklärung](https://seriescreator.haak3.de/datenschutz).

## Projektdateien und Exporte

- `.seriescreator`: versioniertes JSON-Schema 3, maximal 25 MB
- Bilder: PNG/JPEG/WebP, maximal 25 MB und 60 Megapixel Eingangsgröße;
  automatische Verkleinerung auf höchstens 1.500.000 Zeichen je Bild-Data-URL
- HTML: eigenständige Präsentationsdatei für lokale/offline Wiedergabe
- PDF: direkter Download einer hellen A4-Planung mit lokal eingebetteten Schriften, auswählbarem Text, Bildern und automatischen Seitenumbrüchen; kein Druckdialog. Nicht getaggt; nicht unterstützte Zeichen oder defekte Bilder werden gemeldet.

Das vollständige Format ist in
[docs/project-file-format.md](docs/project-file-format.md) beschrieben.

## Entwicklung

Voraussetzungen:

- Node.js `>=22.13.0 <23`
- npm 10

```bash
npm ci
npx playwright install chromium firefox webkit
npm run dev
```

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver starten |
| `npm run lint` | ESLint ausführen |
| `npm run typecheck` | TypeScript prüfen |
| `npm run build:examples` | Importierbare Beispieldateien erzeugen und validieren |
| `npm test` | Vitest-Tests ausführen |
| `npm run build` | Produktions-Build nach `dist/` erstellen |
| `npm run check:seo` | Alle vorgerenderten Sprachseiten, Metadaten, Sitemap und 404 prüfen |
| `npm run deploy:stage` | Den aktuellen Commit auf `stage.seriescreator.haak3.de` bereitstellen |
| `npm run smoke:stage` | Stage-Routen, Header und bereitgestellten Commit prüfen |
| `npm run test:e2e:chromium` | Schnelle Browserprüfung in Chromium |
| `npm run test:e2e` | Release-Flows in Chromium, Firefox, WebKit und Mobile Chrome prüfen |
| `npm run test:e2e:stage` | Dieselben Flows gegen die bereitgestellte Stage-Version prüfen |
| `npm run verify` | Lint, Typprüfung, Beispiele, Unit-Tests, Build und Browser-E2E |
| `npm audit --audit-level=low` | Abhängigkeiten gegen bekannte Schwachstellen prüfen |
| `npm run smoke:production` | Live-Routen und zentrale Security-Header prüfen |

Für eine andere Ziel-URL:

```bash
npm run smoke:production -- https://example.workers.dev
```

## Deployment

- Ziel: Cloudflare Workers Assets
- Build: `npm run build`
- Ausgabe: `dist`
- Öffentliche HTML-Seiten: Deutsch unter den bisherigen URLs, Englisch/Französisch/Spanisch/Niederländisch unter `/en`, `/fr`, `/es`, `/nl` mit denselben Pfaden
- Unbekannte Routen: HTTP 404 über `404.html`
- Runtime-Header: `public/_headers`

Der Build erzeugt 55 indexierbare HTML-Seiten mit Canonical und gegenseitigen
`hreflang`-Verweisen sowie `sitemap.xml`. `robots.txt` verweist auf die Sitemap.
Der Stage-Host und Workers-Vorschauversionen erhalten `X-Robots-Tag: noindex`.
Die sprachgebundene URL bestimmt die Sprache auch bei abweichendem gespeicherten
Sprachwert. Der Editor bleibt auf der jeweiligen Startseite nutzbar.

Stage wird vom geprüften, sauberen Commit mit `npm run deploy:stage` über die
Cloudflare-Anmeldung lokal bereitgestellt. `npm run smoke:stage` prüft danach
die direkte Navigation und die im HTML eingetragene Commit-ID. Die
Stage-Konfiguration verwendet `seriescreator-stage` und die Domain
`stage.seriescreator.haak3.de`; die Produktionsroute wird dabei nicht geändert.
`npm run test:e2e:stage` prüft anschließend die Browser-Flows. Commit,
Worker-Version und Testergebnis gehören in das Release-Protokoll.
Wenn danach nur die Dokumentation committet wird, lässt sich der bereits
bereitgestellte Build mit `npm run smoke:production --
https://stage.seriescreator.haak3.de/ <bereitgestellte-commit-id>` erneut
gegen seine ursprüngliche Commit-ID prüfen.

Das automatisierte Release-Gate läuft in GitHub Actions. Manuelle
Zielbrowser-, Screenreader-, Rechts- und Endgeräteprüfungen bleiben getrennt in
[docs/manual-release-checks.md](docs/manual-release-checks.md) dokumentiert.

## Dokumentation

- [Streaming-Serien-Methode](https://haak3.de/unterricht-als-serie-denken-die-streaming-serien-methode/)
  (didaktischer Hintergrund)
- [Funktionsspezifikation](docs/features.md)
- [Architektur](docs/architecture.md)
- [UI-Konzept](docs/ui-concept.md)
- [Redesign-Befunde und Umsetzung](docs/redesign-2026-11-26.md)
- [Projektdateiformat](docs/project-file-format.md)
- [Release-Review](docs/review-checklist.md)
- [Standard-Konformität](docs/standard-conformance.md)
- [Gemeinsame Creator-Abnahme](docs/creator/abnahme.md)
- [Changelog](CHANGELOG.md)

## Lizenz

SeriesCreator steht unter [GPL-3.0-only](LICENSE).
