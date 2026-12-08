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

Bereits bestanden: Lint, Typprüfung, zehn Beispieldateien, **104 Unit-Tests**,
Build, SEO-Prüfung sowie **vier gezielte Browserprüfungen** in Chromium und
WebKit. Die Regressionen prüfen Ladebeginn, Duplikatschutz, Fokus, Lokalisierung,
Fehler und Wiederholung ohne Datenverlust sowie Navigation mit späteren
Antworten/Fehlern. Bei 320 CSS-Pixeln müssen Lade- und Fehlermeldung vollständig
im Viewport liegen. Die endgültigen Gesamt- und Stage-Ergebnisse werden ergänzt.

## Issues

Nach abschließender Stage-Abnahme werden die erfüllten Sprach-Issues #56,
#57 und #58 mit ihren Nachweisen abgeschlossen. #55 bleibt für die noch
ausstehenden echten Geräte-, Screenreader-, Zoom-, nativen Druck- und
Betreiberabnahmen offen. Der Galerie-Fehler selbst ist mit dieser Änderung
behoben; es wird keine pauschale Produktionsfreigabe behauptet.
