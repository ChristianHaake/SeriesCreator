# Galerie-Rückmeldungen und Sprachabschluss

Stand: 2026-12-08. Umsetzung des anschließenden Betreiberauftrags aus der
[Issue- und Nutzerprüfung](user-test-2026-12-08.md).

## Änderungen

- Die niederländische Vorschau-Einstellung heißt jetzt
  „Meer instellingen voor de voorvertoning“.
- Nach bestätigter Beispielauswahl zeigt eine höfliche Live-Region den Titel
  des gerade geladenen Beispiels. Die Liste ist als beschäftigt markiert.
- Weitere Ladestarts sind währenddessen gesperrt. Die Schaltflächen bleiben
  mit `aria-disabled` fokussierbar, damit der Bestätigungsdialog den Fokus
  zum Auslöser zurückgeben kann. Der Klickhandler verhindert neue Starts.
- Bildladefehler erscheinen als sichtbare Alert-Meldung direkt in der Galerie.
  Die vorhandenen Auswahlschaltflächen erlauben einen erneuten Versuch.
- Lade- und Fehlertexte bleiben beim Scrollen auf der eigenständigen Galerie
  sichtbar. Im Dialog liegen sie außerhalb der scrollenden Kartenliste.
- Navigation aus der Galerie löscht die Rückmeldung und verwirft veraltete
  Ladeergebnisse. Der bestehende Entwurf wird erst bei erfolgreichem Laden
  ersetzt. Laufende Requests werden dabei nicht als abgebrochen dargestellt.
- Neue Ladetexte sind in Deutsch, Englisch, Französisch, Spanisch und
  Niederländisch vorhanden. Sichtbare Meldungen wechseln mit der Sprache.

Dateiformat, Storage-Schlüssel, Import-/Exportpfade und die gewünschte
Fahnen-Sprachwahl bleiben erhalten. Keine neue Abhängigkeit und keine Änderung
der synchronisierten Creator-Dateien.

## Prüfung

Die Implementierung wurde unabhängig auf Navigation, veraltete Antworten,
Fokus, Statusplatzierung und Übersetzungen geprüft. Ein beim Review erkannter
Fokusverlust durch native deaktivierte Rückkehr-Schaltflächen wurde durch
fokussierbare, gegen Doppelauslösung geschützte ARIA-Schaltflächen behoben.

Bestanden: Lint, Typprüfung, zehn Beispieldateien, **104 Unit-Tests**,
Build, SEO-Prüfung sowie **vier gezielte Browserprüfungen** in Chromium und
WebKit. Die Regressionen prüfen Ladebeginn, Duplikatschutz, Fokus, Lokalisierung,
Fehler und Wiederholung ohne Datenverlust sowie Navigation mit späteren
Antworten/Fehlern. Bei 320 CSS-Pixeln müssen Lade- und Fehlermeldung vollständig
im Viewport liegen.

Der vollständige lokale Browserlauf bestand mit **140 Tests** in Chromium,
WebKit und Mobile Chrome; zwei WebKit-CDP-PDF-Tests sind absichtlich übersprungen.
`npm audit --audit-level=low` meldet null bekannte Schwachstellen.


CI [Verification #126](https://github.com/ChristianHaake/SeriesCreator/actions/runs/48161414588)
bestand ebenfalls: 104 Unit-Tests, **207 Browserprüfungen einschließlich
Firefox**, vier vorgesehene PDF-Skips und null bekannte Abhängigkeitsschwachstellen.

## Stage

- URL: https://stage.seriescreator.haak3.de/
- Code: `7cff65e641c3373b8b727808192e666ea48be347` auf `main`.
- Worker-Version: `65ba5801-8df3-49aa-83f9-1ee60c8a893d`.
- `npm run deploy:stage` aus sauberem Worktree und `npm run smoke:stage`
  bestanden. Geprüft: exakter Commit, App-Version, elf deutsche Routen,
  vier Sprachrouten, Sicherheitsheader, `noindex`, Sitemap, HTTP 404 und Bildasset.
- `npm run test:e2e:stage -- tests/e2e/example-gallery.spec.ts --project=chromium --project=webkit`:
  **4/4 bestanden**. Die neue niederländische Beschriftung wird mitgeprüft.
- Vertiefte Sprachprüfung auf Stage: **3/3 bestanden** für Französisch,
  Spanisch und Niederländisch. Je Sprache: eigenes Projekt, Sprachwechsel mit
  erhaltenen Eingaben, ungültiger Import, Projektdatei, Offline-HTML und
  PDF-Beschriftungen, neun Inhaltsseiten, beide Beispiele und Reimport.
  Der ergänzende Playwright-Lauf verwendete außerhalb des Repositorys
  180 Sekunden Testlimit und 20 Sekunden Assertion-Limit für die entfernte
  Stage; Ergebnis 3 bestanden in 31,0 Sekunden.
- Alle fünf Sprachdateien enthalten 200 vollständige Übersetzungsschlüssel.

## Issues

Die erfüllten Sprach-Issues [#56](https://github.com/ChristianHaake/SeriesCreator/issues/56),
[#57](https://github.com/ChristianHaake/SeriesCreator/issues/57) und
[#58](https://github.com/ChristianHaake/SeriesCreator/issues/58) sind mit ihren
Nachweisen geschlossen. Ergebnis und verbleibende Grenzen sind auch in
[#55](https://github.com/ChristianHaake/SeriesCreator/issues/55) dokumentiert. #55 bleibt für die noch
ausstehenden echten Geräte-, Screenreader-, Zoom-, nativen Druck- und
Betreiberabnahmen offen. Der Galerie-Fehler selbst ist mit dieser Änderung
behoben; es wird keine pauschale Produktionsfreigabe behauptet.
