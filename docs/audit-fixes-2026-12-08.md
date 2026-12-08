# Audit-Korrekturen und Nachprüfung

Datum: 2026-12-08. Grundlage: [elf Audit-Befunde](codebase-audit-2026-12-08.md)
zum Ausgangscommit `4293bfa`. Die geprüften Korrekturen und die anschließend
gewünschte Fahnen-Sprachwahl wurden auf Stage bereitgestellt. Versionen,
Deploy und Smoke-Ergebnisse stehen im
[Release-Protokoll](release-record-2.0.0.md#stage-redesign-audit-candidate-2026-12-08).

## Umsetzung

| Nr. | Befund | Korrektur | Nachweis |
| --- | --- | --- | --- |
| 1 | Unmittelbare Löschung gefüllter Blöcke | Vorhandener Bestätigungsdialog; Abbrechen erhält Inhalt; nach Löschen sinnvoller Fokus im Episodendialog | Unit-Tests für gefüllten Text, nur Überschrift, Bild, leeren Block und verschachtelten Dialog; Browser-Cancel/Confirm/Fokus |
| 2 | Abgeschnittene Vertiefungen | Ein äußerer Scrollbereich um die gesamte Episode; per Tab erreichbar; Fokusfalle berücksichtigt Inhaltsbereiche; Folienwechsel setzt Scrollposition zurück | Lange Texte bei 1440 und 320 Pixeln mit PageDown/End bis zum Ende geprüft; nächste Episode beginnt oben |
| 3 | Überbreite Bildblöcke | Bestehende Bildbegrenzung angewandt; Blockaktionen dürfen umbrechen | Reales 800-Pixel-Bild bei 320, 390 und 768 Pixeln; Formular bleibt innerhalb des Dialogs |
| 4 | Schwache Feldgrenzen | Vorhandener `--control-border` für Text-, Zahl-, Auswahlfelder und Textareas einschließlich Inputs ohne explizites `type` | Berechneter Randkontrast mindestens 3:1 in heller und dunkler OS-Einstellung |
| 5 | Schwacher Fokus | Deckende Outline mit Abstand und passenden Tokens für helle Shell und dunkle Vorschau; Bestätigungsdialog explizit abgesichert | Tastaturfokus im Browser in beiden OS-Einstellungen geprüft |
| 6 | 32-Pixel-Episodenaktionen | Hoch/Runter/Löschen auf 44 × 44 Pixel; Aktionsgruppe darf umbrechen; Episodenöffnung ebenfalls mindestens 44 Pixel hoch | Messungen bei 320, 360, 390, 768 und 1440 Pixeln, ohne horizontalen Seitenüberlauf |
| 7 | Halbe HTML-Ausgabebreite | Einspaltige volle Episodenfläche mit äußerem, benanntem und fokussierbarem Scrollbereich | Tatsächlich heruntergeladene HTML-Datei bei 1440 und 320 Pixeln; letzter Inhaltsblock und Rückkehrfokus geprüft |
| 8 | Fahnen statt Sprachnamen | Nach ausdrücklichem Betreiberwunsch vom 2026-12-08: Fahnen mit vollständigen zugänglichen Sprachnamen; dokumentierte Ausnahme zur gemeinsamen Regel | Native Auswahl, zugängliche Namen, Mindestgröße und Sprachwechsel bleiben geprüft |
| 9 | Fehlende Block-Sortieransage | Aktionsnamen mit Typ/Position/Titel, lokalisierte Ansage der neuen Position | Unit- und Browserprüfung der Reihenfolge und Live-Region |
| 10 | Irreführende Fortschrittsanzeige | Automatischer Wert heißt Checkliste; alle zehn Kriterien und vorbelegte Angaben erklärt; eigener Wert gesondert bezeichnet | Umschalten zwischen Checkliste und eigenem Wert im Browser; bestehende Berechnungs- und Dateitests |
| 11 | Fehlender GitHub-Tooltip | Sichtbar bei Hover und Tastaturfokus; mit Escape auch bei Fokus außerhalb des Links schließbar | Browserprüfung für Hover, Tastatur, Escape und erhaltenen Linkfokus |

Die Checklistenberechnung bleibt bewusst erhalten: Die Funktionsspezifikation
verlangt zehn Inhaltskriterien. Ein neuer Algorithmus würde vorhandene
Projektwerte anders interpretieren. Die Erklärung macht ausdrücklich deutlich,
dass 100 % nicht die Fertigstellung aller Episoden bedeutet.

## Erhalt bestehender Funktionen

Projektschema 3, Storage-Schlüssel, Importvalidierung, ältere Dateischemata,
Autosave, Mehrtab-Konflikterkennung, Mediengrenzen und individuelle
Prozentwerte bleiben unverändert. Episoden behalten Titel, Zusammenfassung,
Vertiefung, Vorschaubild und geordnete Text-/Bildblöcke. HTML behält Übersicht,
Rückkehr zur ursprünglichen Karte, Offline-Nutzung und lineare Navigation.
Browser-Druck/PDF und die native Vollbildpräsentation bleiben erhalten;
der neue Scrolltest prüft zusätzlich den unterstützten Fenster-Fallback.

Keine neue Abhängigkeit und keine Änderung der synchronisierten Creator-Dateien.
Eine getrennte Codeprüfung kontrollierte die Ausgabe sowie anschließend den
gesamten Diff auf Regressionen. Dabei wurde die Escape-Behandlung des
Hover-Tooltips zusätzlich auf einen bereinigten globalen Listener erweitert.

Die erneute WebKit-Prüfung deckte außerdem einen bestehenden Fokus-Wettlauf
beim Schrittwechsel auf: Ein verzögerter Fokus auf den Schrittbutton konnte
der unmittelbar danach bearbeiteten Textarea den Fokus entziehen. Da die
Schrittbuttons ständig im DOM stehen, wird der Fokus nun synchron gesetzt.
Der Drucktest prüft zusätzlich den eingegebenen Quellenwert vor dem Drucken.
Der Wettlauf wurde zuvor in einem instrumentierten WebKit-Lauf reproduziert
(Fokus auf Quellenfeld bei 536 ms, ungewollter Rücksprung zum Schrittbutton
bei 537 ms, kein Input-Event). Nach der Korrektur bestand der WebKit-Drucktest
15 von 15 zusätzlichen Wiederholungen.

## Sichtprüfung

- [Desktop nach Korrektur](audit-2026-12-08/fixed-desktop.png)
- [Bildblock im 320-Pixel-Dialog nach Korrektur](audit-2026-12-08/fixed-image-dialog-320.png)

Der schmale Bilddialog hat in der ergänzenden Browsermessung sowohl
`clientWidth` als auch `scrollWidth` von 320 Pixeln. Das Bild und die
Alternativtext-/Bildunterschriftfelder sind vollständig innerhalb der Fläche.

## Prüfstand

Der abschließende Build wurde mit Node 22 geprüft. Alle elf Korrekturen sind
umgesetzt; die ausführbaren automatisierten Prüfungen sind erfolgreich.

| Prüfung | Abschließendes Ergebnis |
| --- | --- |
| `npm run lint` | Erfolgreich |
| `npm run typecheck` | Erfolgreich |
| `npm run build:examples` | Zehn Projektdateien erzeugt und validiert, kein Inhaltsdiff |
| `npm test` | 13 Dateien, 101 Tests erfolgreich |
| `npm run build` | Erfolgreich |
| `npm run check:seo` | 55 Sprachseiten, Metadaten, Sitemap, 404 und Stage-noindex erfolgreich |
| `npx playwright test --project=chromium --project=webkit --project=mobile-chrome` | 136 erfolgreich, zwei erwartete WebKit-PDF-Skips; keine fehlgeschlagene Assertion |
| WebKit-Drucktest zusätzlich wiederholt | 15/15 erfolgreich |
| `npm audit --audit-level=low` | Null bekannte Schwachstellen |
| `git diff --check` | Erfolgreich |

Die sieben neuen Browser-Regressionsfälle bestehen jeweils in Chromium und
WebKit. Bestehende Tests prüfen weiterhin unter anderem Projektdatei-Rundläufe,
Bildgrenzen, ausstehende Uploads, lokale Wiederherstellung, Mehrtab-Konflikte,
fünf Sprachen, Inhaltsrouten, Präsentationsnavigation und HTML-Ausgabe.
Die beiden echten PDF-Prüfungen bestehen in Chromium; WebKit überspringt sie
wie zuvor, weil `Page.printToPDF` nur über Chromiums CDP unterstützt wird.

Das komplette `npm run verify` ist lokal **nicht vollständig grün ausführbar**:
Firefox startet auf diesem Host nicht bis zur Steuerbarkeit. Ein isolierter
Start mit zehn Sekunden Timeout bestätigt den Fehler bereits ohne geladene App:
`sandbox_extension_issue_file_to_process failed ... (Operation not permitted)`
und `RenderCompositorSWGL failed mapping default framebuffer`. Ein einmaliger
Versuch mit einer Content-Sandbox-Umgebungsoption im isolierten Testprofil
änderte dies nicht. Es wurde keine Systemeinstellung oder dauerhafte
Testkonfiguration abgeschwächt. Die 67 Firefox-Fälle blieben in diesem lokalen
Lauf ausdrücklich unvalidiert; der hängende Gesamtlauf wurde beendet und die übrigen Projekte
gegen den finalen Build vollständig neu ausgeführt.

Nachtrag: Die anschließende [vollständige Nutzerprüfung](user-test-2026-12-08.md)
belegt einen erfolgreichen GitHub-Actions-Lauf mit 201 Browsertests einschließlich
Firefox sowie 101 Unit-Tests. Die lokale Startblockade bleibt davon getrennt.

Der lokale Cloudflare-Testserver protokolliert TLS-Warnungen
(`CertificateUnknown`). Die genannten Browser-Assertions bestehen trotzdem;
daraus wird keine neue Aussage über Produktions-Analytics abgeleitet.

## Weiterhin manuell offen

Echte iPad-/Tablet-Prüfung, VoiceOver/NVDA, 200-%-Browserzoom, nativer
Safari-/Firefox-Druck sowie Betreiberprüfung der Rechtstexte sind durch die
Automatisierung nicht ersetzt. Es wurde keine Produktionsfreigabe behauptet
und kein offener manueller Abnahmepunkt abgehakt.
