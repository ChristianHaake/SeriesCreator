# UI-Konzept

## Grundstruktur

SeriesCreator verwendet eine ruhige Editor-Oberfläche neben einer dunklen,
Streaming-inspirierten Live-Vorschau. Die Gestaltung simuliert keine reale
Plattform und stellt die schulische Projektarbeit in den Vordergrund.

## Anwendungsschale

- Header: App-Logo, kurzer Hinweis auf lokale Verarbeitung, Sprachwahl als Flagge mit vollständigen Sprachnamen für Screenreader,
  direkt erreichbarer Projektdatei-Export und ein Menü für Projektaktionen,
  Hilfe, Beispiele und rechtliche Seiten. Sprachwahl und Menü stehen als
  reine Symbole nebeneinander am rechten Rand; die Beschriftungen bleiben
  für Screenreader erhalten.
- Hauptbereich: Editor und Live-Vorschau
- Footer: haak3 und Hinweis auf lokale Daten links; Unterstützung, weitere Apps
  und GitHub rechts
- Inhaltsseiten: eigene, direkt erreichbare Routen mit Rückweg zur App

## Editor

Der Editor ist nach Aufgabe statt nach Datenstruktur gegliedert:

1. **Serie:** Titel, Beschreibung, Urheber:in, Cover, Zielgruppe, Genre und Mitwirkende.
   Anbieter, Kategorie und Projektstatus liegen in einer aufklappbaren Vorschau-Einstellung.
2. **Episoden:** Staffeln auswählen, anlegen, umbenennen oder leer löschen;
   Episoden anlegen, bearbeiten, löschen und per Hoch-/Runter-Schaltfläche
   sortieren.
3. **Abschluss:** Projektverlauf/Reflexion, frei benennbare Konzeptsektion und
   Quellen. Die Schritte sind auch am Ende jedes Abschnitts erreichbar.

Seltene oder riskante Aktionen liegen nicht im primären Eingabefluss.
Ersetzende Aktionen wie Reset, Import und Beispielauswahl verlangen eine
Bestätigung.

Die Beispielgalerie zeigt nach der Bestätigung, welches Beispiel geladen wird.
Die Meldung bleibt beim Scrollen sichtbar. Weitere Ladestarts sind währenddessen
gesperrt; Navigation und Tastaturfokus bleiben nutzbar. Bildladefehler erscheinen
direkt in der Galerie. Der vorhandene Entwurf bleibt erhalten und die
Beispielauswahl kann erneut gestartet werden.

## Vorschau

Die Vorschau zeigt Cover, Titel, Projektstatus, Metadaten, Episoden sowie
Konzept und Quellen. Änderungen erscheinen ohne separaten Speicherschritt.
Die Staffelwahl bestimmt, welche Episoden im Raster sichtbar sind.

## Responsive Verhalten

- Desktop: Editor und Vorschau nebeneinander
- Smartphone und schmales Tablet: oben haftender Schalter zwischen Editor und
  Vorschau; kompakter Header
- Mindestbreite: 320 CSS-Pixel ohne horizontales Seitenscrolling
- Aktionsleisten dürfen umbrechen; bedeutungsvolle Beschriftungen werden nicht
  abgeschnitten
- zentrale Touch-Ziele sind mindestens 44 × 44 CSS-Pixel groß

## Präsentation und Ausgabe

Der Präsentationsmodus führt durch Titelfolie, Staffelübersichten, die
zugehörigen Episoden und deren Inhaltsblöcke, Reflexion, Quellen und Credits.
Pfeiltasten und Leertaste navigieren; Escape beendet.
Wenn Fullscreen nicht verfügbar oder abgelehnt ist, bleibt die Präsentation im
Browserfenster nutzbar.

Die HTML-Ausgabe startet mit einer Netflix-artigen Staffelübersicht. Von dort
öffnen Episodenkarten ihre Detailansicht; dort folgen die Inhaltsblöcke der
Episode. Die Rückkehr führt zur selben Staffel zurück und fokussiert die zuvor
geöffnete Karte. Die lineare Ausgabe bleibt über die Pfeilnavigation erreichbar.
Der PDF-Pfad verwendet eine gesonderte Druckansicht und den nativen Druckdialog.

## Barrierefreiheit

- sichtbare, programmatisch verbundene Labels
- zugängliche Namen für Symbol- und Dateisteuerungen
- sichtbarer Tastaturfokus
- Hoch-/Runter-Schaltflächen als Alternative zu Drag-and-drop
- Live-Region für Statusmeldungen
- Alternativtexte für Episodenbilder
- Fokusfalle, Escape und Fokuswiederherstellung im Beispieldialog
- reduzierte Bewegung in App und HTML-Präsentation

## Checklistenanzeige

Der automatisch berechnete Prozentwert zeigt zehn erfüllte Checklistenpunkte,
nicht den Fertigstellungsgrad aller Episoden. Die Vorschau bezeichnet ihn als
„Checkliste“; die Vorschau-Einstellungen erklären die Kriterien und vorbelegte
Angaben. Ein gesetzter eigener Wert bleibt erhalten und wird als solcher
gekennzeichnet. Berechnung, Projektformat und Storage-Schlüssel bleiben gleich.
