# Code-, Redesign- und Usability-Audit

Stand: 2026-12-08. Geprüfter Commit: `4293bfa`. Anwendungscode unverändert.

Dieser Bericht beschreibt den Ausgangszustand. Korrekturen und erneute
Validierung stehen in [Audit-Korrekturen und Nachprüfung](audit-fixes-2026-12-08.md).

## Zweck und Prüfrahmen

SeriesCreator plant schulische Serienprojekte lokal im Browser und erzeugt bearbeitbare Projektdateien, HTML-Präsentationen und Druckausgaben. Bewertet wurde die vorgesehene Nutzung durch einzelne Lernende beziehungsweise Lehrkräfte pro Browser. Gemeinsame Bearbeitung und ein Serverbetrieb mit Inhaltsdatenbank gehören nicht zum Produkt.

Geprüft wurden Shell und Editor, Episodendialog, Vorschau, Präsentation, Druck, Import/Export, Store und Wiederherstellung, Bilder, Beispiele, Sprach- und Inhaltsrouten, SEO, Abhängigkeiten sowie Build-/Deployment-Konfiguration. Grundlage waren README, Architektur, Funktionsspezifikation, UI-Konzept, Redesign-Dokumentation und der lokal vorliegende haak3-Standard `1.1.0-draft`. Eine getrennte Cavecrew-Prüfung deckte Datenpfade und Standard-Konformität ab. Nachbaranwendungen wurden für Shell-/Sprachwahlmuster herangezogen; deren Abweichungen ersetzen keine verbindliche Standardregel.

Interaktive Chromium-Prüfung am lokalen Entwicklungsserver: 320, 360, 390, 768, 900, 901 und 1440 CSS-Pixel; Episodenanlage, Dialogbearbeitung, Bildblock, Löschen, Präsentation und gerenderter HTML-Export. Dies ist eine fachliche Usability-Prüfung durch den Auditor, keine beobachtete Studie mit Lernenden.

## Urteil

**Das Redesign ist teilweise konform, aber noch nicht abnahmefähig.** Die Aufgabenstruktur, sichtbare Dateisicherung und mobile Trennung von Editor und Vorschau tragen. Drei konkrete Probleme gefährden Inhalte oder deren vollständige Nutzung: sofortiges Löschen von Inhaltsblöcken, abgeschnittene Präsentationstexte und überbreite Bildblöcke im mobilen Dialog. Zusätzlich bestehen sechs mittlere und zwei niedrige Befunde.

In den geprüften Datenpfaden wurde keine kritische Sicherheitslücke bestätigt. Runtime-Validierung, Importworker, Bildgrenzen, HTML-Escaping, CSP, lokale Wiederherstellung und Mehrtab-Konflikterkennung sind vorhanden. Diese Aussage ist keine Garantie für Fehlerfreiheit.

## Muss behoben werden

### 1. Hoch: Ein Klick löscht ausgearbeitete Inhaltsblöcke dauerhaft

- **Ort:** `src/components/EpisodeDialog.tsx:62`, `:186`.
- **Verhalten:** Der Papierkorb entfernt einen Text- oder Bildblock unmittelbar aus dem Projekt. Autosave übernimmt die Löschung; es gibt weder Bestätigung noch Undo.
- **Nachweis:** Textblock mit „Wichtiger Unterrichtsinhalt“ gefüllt und gelöscht. Danach null Inhaltsblöcke und null Bestätigungsdialoge. Ein versehentlicher Klick genügt zum Verlust.
- **Kleinste Korrektur:** Vor dem Löschen gefüllter Blöcke den vorhandenen Bestätigungsdialog verwenden. Leere Blöcke dürfen unmittelbar entfallen.
- **Folge ohne Korrektur:** Lernende können längere Texte, Bilder und Beschreibungen versehentlich verlieren. Verletzt den Schutz nichttrivial reversibler destruktiver Aktionen in `design-system.md`, Abschnitt Controls.

### 2. Hoch: Lange Vertiefungen werden in Desktop-Präsentationen abgeschnitten

- **Ort:** `src/index.css:1546`, `:1581`, `:1596`; `src/components/PresentationMode.tsx:168`.
- **Verhalten:** Das Grid begrenzt seine Gesamthöhe, seine automatische Zeile wächst jedoch mit dem Text. Die Textspalte wird selbst nicht wirksam begrenzt; der äußere Präsentationsbereich versteckt den Überlauf.
- **Nachweis:** Bei 1440 × 900 und einer zulässigen Vertiefung aus `"Langer Inhalt. ".repeat(350)` wurden rund 4496 Pixel Texthöhe bei etwa 740 Pixel Episodenbereich gemessen. Die Textspalte hatte identische `clientHeight` und `scrollHeight`; `PageDown` machte den verdeckten Inhalt nicht erreichbar.
- **Kleinste Korrektur:** Grid-Zeile und Textspalte auf die verfügbare Höhe begrenzen, automatische Mindesthöhe aufheben und den scrollenden Bereich per Tastatur erreichbar machen. Lange Inhalte zusätzlich am unteren Ende prüfen.
- **Folge ohne Korrektur:** Die Präsentation unterschlägt fachliche Inhalte trotz gültiger Eingaben. Verletzt F-06 und die Vorgabe vollständig lesbarer Ausgaben.

### 3. Hoch: Bildblöcke sprengen den mobilen Episodendialog

- **Ort:** `src/components/EpisodeDialog.tsx:199`; vorhandene Begrenzung in `src/index.css:2500` unter `.episode-content-blocks__image`.
- **Verhalten:** Das Bild wird ohne die bereits vorhandene CSS-Klasse gerendert. Seine natürliche Breite vergrößert den Formularinhalt.
- **Nachweis:** Bei 320 Pixel Viewport ein vorhandenes Beispiel-JPEG als Bildblock eingefügt: Bildbreite 800 Pixel, Dialoginhalt mit `scrollWidth` 849 Pixel. Formularbeschriftungen und Aktionsgruppe ragen nach rechts heraus. [Screenshot](audit-2026-12-08/series-audit-image-overflow.png).
- **Kleinste Korrektur:** Dem Bild die bestehende Klasse `episode-content-blocks__image` geben; anschließend das vollständige Formular mit Bild bei 320 Pixel prüfen.
- **Folge ohne Korrektur:** Auf dem Smartphone sind Beschriftungen und Aktionen nur mit seitlichem Scrollen beziehungsweise teilweise verdeckt nutzbar. Verletzt F-05 und das UI-Konzept.

### 4. Mittel: Eingabefelder sind auf ihrer Fläche zu schwach abgegrenzt

- **Ort:** `src/components/EditorSidebar.tsx:166`, weitere Eingaben; `src/index.css:34`, `:52`, Episodendialog-Feldregeln.
- **Verhalten:** Weiße Felder auf weißem Hintergrund verwenden `#dfdad4` als einzige permanente Abgrenzung.
- **Nachweis:** Im Browser wurden weißer Feld- und Elternhintergrund sowie `rgb(223, 218, 212)` als Rand bestätigt. Daraus ergibt sich rund **1,39:1**, unter dem erforderlichen 3:1-Kontrast für die zur Erkennung nötige Control-Grenze. [Desktopansicht](audit-2026-12-08/series-audit-desktop.png).
- **Kleinste Korrektur:** Den bereits definierten Token `--control-border: #887b6b` für Formulare verwenden. Helle und dunkle Darstellung getrennt prüfen.
- **Folge ohne Korrektur:** Eingabeflächen sind besonders bei schwachem Sehvermögen schwer erkennbar. Die vorhandenen grünen axe-Textkontrasttests belegen diese Control-Grenzen nicht.

### 5. Mittel: Der Tastaturfokus vieler Aktionen hat zu wenig Kontrast

- **Ort:** `src/index.css:35`, `:201`, `:2326`.
- **Verhalten:** Die sichtbare Outline wird entfernt; übrig bleibt ein transparenter brauner Ring.
- **Nachweis:** `--color-ring: rgba(148,57,0,.3)` ergibt auf Weiß ungefähr `#dfc4b3`, also **1,66:1**. Die Fokusregel trifft unter anderem Schrittwahl, Aktionsbuttons und Episodenöffnung. Die berechnete Browserdarstellung bestätigt Box-Shadow und fehlende Outline.
- **Kleinste Korrektur:** Einen deckenden Ring beziehungsweise eine Outline mit dem vorhandenen `--focus` einsetzen und auf angrenzenden Flächen prüfen.
- **Folge ohne Korrektur:** Tastaturnutzende verlieren leichter ihre Position. Widerspricht den Kontrast- und Fokusvorgaben des Standards.

### 6. Mittel: Episodenaktionen sind kleiner als vorgeschrieben

- **Ort:** `src/index.css:2378`.
- **Verhalten:** Die späte, spezifischere Regel reduziert Hoch, Runter und Löschen auf 32 × 32 Pixel und überschreibt die frühere Touch-Regel.
- **Nachweis:** Alle drei Aktionen bei 320, 360, 390, 768, 900, 901 und 1440 Pixeln mit jeweils 32 × 32 Pixeln gemessen.
- **Kleinste Korrektur:** Mindestens 40 × 40 Pixel, für die zentralen Touchaktionen nach App-Konzept 44 × 44 Pixel. Auf schmalen Breiten die Gruppe umbrechen, statt die Ziele zu verkleinern.
- **Folge ohne Korrektur:** Höheres Fehlklickrisiko direkt neben Löschen. Verletzt den haak3-Mindestwert und das app-eigene UI-Konzept. 32 Pixel allein sind hier ausdrücklich kein pauschal behaupteter Verstoß gegen die WCAG-24-Pixel-Regel.

### 7. Mittel: Exportierte Episoden nutzen nur die halbe Desktop-Fläche

- **Ort:** `src/domain/exportHtml.ts:45`, `:191`.
- **Verhalten:** Das Layout definiert zwei Spalten. Bild und gesamter Text werden jedoch zusammen in nur einem direkten Kind gerendert.
- **Nachweis:** Den tatsächlich generierten HTML-Inhalt im Browser gerendert und eine Episode geöffnet. Bei 1440 Pixeln: Container 1000 Pixel, genau ein Kind mit 468 Pixeln Breite; die zweite Spalte bleibt leer. [Screenshot](audit-2026-12-08/series-audit-export.png). Dies prüft die Exportdarstellung, nicht den OS-Downloadpfad.
- **Kleinste Korrektur:** Eine Spalte verwenden, wenn Bild und Text untereinander bleiben sollen. Alternativ die beiden vorhandenen Bereiche wieder zu direkten Grid-Kindern machen.
- **Folge ohne Korrektur:** Unnötig schmale Texte und längeres Scrollen auf einer großen Projektionsfläche. Ein Geometrietest des Exports fehlt.

### 8. Mittel: Die sichtbare Sprachwahl widerspricht dem Standard

- **Ort:** `src/components/AppHeader.tsx:103`; `tests/e2e/release.spec.ts:520`.
- **Verhalten:** Sichtbar sind nur Fahnen. Ausgeschriebene Namen existieren lediglich als zugängliche Namen der Optionen.
- **Nachweis:** `ui-patterns.md`, Abschnitt Language selection, verlangt vollständige sichtbare Eigennamen ohne Fahnen. Der bestehende E2E-Test verlangt ausdrücklich Fahnen und weniger als 70 Pixel Breite; er konserviert damit die Abweichung. `docs/ui-concept.md` beschreibt Fahnen, während die frühere Redesign-Entscheidung vollständige Namen nennt.
- **Kleinste Korrektur:** `creatorCopy[code].name` sichtbar rendern, Breite anpassen und den Test auf die verbindliche Anforderung ausrichten. Dokumentation vereinheitlichen. Eine gewollte Ausnahme müsste ausdrücklich als solche dokumentiert werden; aktuell fehlt sie in der Ausnahmenliste.
- **Folge ohne Korrektur:** Die Sprachauswahl bleibt für Menschen ohne Zuordnung von Fahne zu Sprache unnötig schwer verständlich. Ähnliche Nachbarimplementierungen heben die Regel nicht auf.

### 9. Mittel: Inhaltsblöcke melden ihre neue Reihenfolge nicht

- **Ort:** `src/components/EpisodeDialog.tsx:65`, `:180`.
- **Verhalten:** Hoch-/Runter-Aktionen ändern nur das Array. Alle gleichartigen Schaltflächen tragen denselben Namen; es fehlt eine Statusansage des Ergebnisses.
- **Nachweis:** Anders als bei Episoden existiert für Inhaltsblöcke weder die Ansage der neuen Position noch ein Bezug des Aktionsnamens auf den jeweiligen Block.
- **Kleinste Korrektur:** Blocktitel oder Position in den zugänglichen Namen aufnehmen und nach dem Verschieben eine Live-Meldung ausgeben. Das vorhandene Episodenmuster wiederverwenden.
- **Folge ohne Korrektur:** Screenreader-Nutzende können Verschiebung und Position nicht zuverlässig nachvollziehen. Verletzt `accessibility.md`, Abschnitt Reordering and drag-and-drop.

## Sollte verbessert werden

### 10. Niedrig: „Projektstatus 100 %“ ist als Fortschrittsanzeige irreführend

- **Ort:** `src/domain/completion.ts:15`.
- **Verhalten:** Eine einzige Episode mit Titel und Beschreibung erfüllt das Episodenkriterium für das gesamte Projekt.
- **Beispiel:** Sind die übrigen Kriterien erfüllt, erreichen eine fertige und 99 leere Episoden gemeinsam 100 %. Ein frisches Projekt beginnt durch vorbelegte Texte bereits bei 60 %.
- **Kleinste Korrektur:** Die Anzeige als erfüllte Checklistenpunkte kennzeichnen und die Kriterien erklären. Eine echte Fortschrittsberechnung müsste alle Episoden anteilig einbeziehen.
- **Folge ohne Korrektur:** Lernende können den Bearbeitungsstand überschätzen. Dies ist eine Produktverbesserung, kein Verstoß gegen F-01: Die aktuelle Spezifikation verlangt ausdrücklich zehn Inhaltskriterien.

### 11. Niedrig: GitHub-Symbol ohne sichtbare Tastaturerklärung

- **Ort:** `src/components/AppFooter.tsx:38`.
- **Verhalten:** Der Link hat einen zugänglichen Namen und ein `title`, aber keinen bei Tastaturfokus sichtbaren Tooltip.
- **Kleinste Korrektur:** Lokalisierte Beschriftung über ein Tooltip-Element bei Hover und Fokus sichtbar machen.
- **Folge ohne Korrektur:** Sehende Tastaturnutzende erhalten die Symbolerklärung nicht zuverlässig. `ui-patterns.md`, Abschnitt Repository link, verlangt ausdrücklich einen Fokus-/Hover-Tooltip; `title` allein genügt dort nicht.

## Redesign-Konformität

| Prüfbereich | Ergebnis |
| --- | --- |
| Produktidentität, warme Shell, dunkle Streaming-Vorschau | Grundsätzlich umgesetzt |
| Drei Arbeitsschritte und sichtbare Dateisicherung | Umgesetzt |
| Expliziter Editor-/Vorschauwechsel bis 900 Pixel | Umgesetzt |
| Grundoberfläche ohne Seitenüberlauf 320–1440 Pixel | In der geprüften Episodenansicht bestätigt; Bilddialog verletzt dies |
| Touchziele | Nicht konform, Befund 6 |
| Control- und Fokuskontrast | Nicht konform, Befunde 4–5 |
| Sprachmenü | Nicht konform zur gemeinsamen Regel, Befund 8 |
| Schutz ersetzender Projektaktionen | Vorhanden; Inhaltsblocklöschung ungeschützt |
| Statusansagen und Sortierung | Episoden vorhanden; Inhaltsblöcke unvollständig |
| Lokalisierte Inhalts-/Rechtsseiten und interne Unterstützung | Vorhanden; Betreiberprüfung weiter offen |
| Pflichtlinks im Header statt Footer | Dokumentierte Ausnahme; kein neuer Befund |
| Gemeinsame Creator-Dateien | Acht Dateien stimmen mit Lock-Hashes überein |
| Bestehende Daten-/Dateiverträge | Schema 3 und Storage-Schlüssel erhalten |
| Vollständig nutzbare Präsentation und Export | Nicht erfüllt, Befunde 2 und 7 |
| Manuelle Release-Abnahme | Nicht abgeschlossen |

Die bestehenden abgehakten Release-Checklisten dürfen nicht als Beleg dienen, dass die jetzt nachgewiesenen Zustände geprüft wurden. Insbesondere fehlen realistische Bildblöcke im schmalen Dialog, lange Vertiefungen auf Desktop-Folien, Feldgrenzen, Fokuskontrast und Exportgeometrie in den relevanten Assertions. Diese Fälle gehören als gezielte Regressionstests zu den Korrekturen; pauschal mehr Coverage hilft weniger.

## Usability aus Nutzersicht

Der Ablauf Serie → Episoden → Abschluss passt zur Aufgabe. Die stets sichtbare Dateisicherung hilft beim lokalen Arbeitsmodell; riskante Projektwechsel sind geschützt. Der größere Episodendialog gibt Texten Raum und zeigt eine echte Vorschau. Die grundlegende Oberfläche erzeugte in den geprüften Breiten keinen horizontalen Seitenüberlauf.

Der stärkste Verbesserungsbedarf liegt in der Verlässlichkeit: Inhalte dürfen durch einen Fehlklick nicht verschwinden und in der Präsentation nicht abgeschnitten werden. Danach folgen gut erkennbare Felder, klarer Fokus und größere Touchaktionen. Ein weiterer grundlegender Umbau des Editors ist durch die Befunde nicht begründet. Für die Statusanzeige reicht zunächst eine ehrliche Erklärung ihrer Checklistenlogik.

## Ausgeführte Checks

| Check | Ergebnis |
| --- | --- |
| `npm run lint` | Erfolgreich |
| `npm run typecheck` | Erfolgreich, auch unter Node 22 |
| `npm test` | 13 Dateien, 95 Tests erfolgreich, auch unter Node 22 |
| `npm run build:examples` | Zehn Dateien erzeugt und validiert; kein versionierter Inhaltsdiff |
| `npm run build` | Erfolgreich, auch unter Node 22 |
| `npm run check:seo` | 55 Sprachseiten, Metadaten, Sitemap, 404 und Stage-noindex erfolgreich |
| `npm audit --audit-level=low` | Null bekannte Schwachstellen |
| Reguläres `npm run test:e2e` | Nicht abgenommen: benötigte Browserbinaries fehlen; erster Lauf scheitert vor den Testaktionen |
| `npx playwright install chromium firefox webkit` | Gescheitert: Download-Timeout, danach `ENOTFOUND cdn.playwright.dev` |
| Ergänzende Chromium-Interaktion | Oben genannte Abläufe und Messungen ausgeführt |
| Ergänzender axe-Lauf im geöffneten Desktop-Editor | Keine automatischen Verstöße; `color-contrast` teilweise `incomplete`, keine vollständige Kontrastabnahme |

Die Shell verwendete zunächst Node 26 außerhalb des unterstützten Bereichs. Typprüfung, Unit-Tests, Build und SEO wurden deshalb zusätzlich mit der vorhandenen Node-22-Installation wiederholt. Der Build meldet einen 531,41-kB-Hauptchunk, gzip 163,60 kB. Ohne gemessene Startzeit auf Zielgeräten ist dies ein Hinweis, kein nachgewiesener Performancefehler.

Beim lokalen Entwicklungsserver traten CORS-Fehler des Analytics-Endpunkts auf. Das ist kein nachgewiesener Produktionsfehler. Zwei interaktive Downloadversuche über den verbundenen Browser lieferten kein Download-Ereignis; daraus wird ohne Abgrenzung des Browserwerkzeugs kein Anwendungsdefekt abgeleitet. Die HTML-Geometrie wurde separat mit dem vom Exportcode erzeugten Dokument geprüft.

## Reihenfolge der Korrekturen und Grenzen

Zuerst 1–3 beheben. Danach 4–9 zusammen mit gezielten Tastatur-, Touch- und Ausgabeprüfungen. 10–11 sind kleine anschließende Verbesserungen. Für keine Korrektur ist eine zusätzliche Abhängigkeit oder neue Architekturschicht nötig. Ein belastbarer pauschaler Zeilen-/Dependency-Abbau wurde nicht festgestellt.

Nicht abgeschlossen: reguläre E2E-Suite mit den vorgesehenen Browser-Versionen, reale iPad-/Tablet- und Safari-/Firefox-Druckprüfung, Screenreader, echter 200-%-Browserzoom, Untersuchung mit Lernenden sowie Betreiberfreigabe der Rechtstexte. Kein Produktionsdeploy, kein aktueller Produktions-/Stage-Smoke und kein Penetrationstest externer Infrastruktur. Die vorhandenen offenen manuellen Freigaben bleiben offen.
