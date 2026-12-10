# Funktionsspezifikation

Stand: 2026-10-19

Dieses Dokument ist die verbindliche Definition des aktuellen
SeriesCreator-Funktionsumfangs. Roadmap-Ideen sind keine Release-Funktionen.

## Zielgruppe und Ergebnis

Lernende der Sekundarstufen I und II erstellen ein schulisches Serienkonzept
mit Episoden, Quellen und Reflexion. Lehrkräfte können die App als kreatives
Prüfungs-, Präsentations- oder Strukturierungsformat einsetzen.

Das Ergebnis besteht aus:

- einem weiter bearbeitbaren `.seriescreator`-Projekt;
- einer Live- und Vollbild-Präsentation;
- einer eigenständigen HTML-Präsentation;
- einer direkt herunterladbaren A4-PDF-Planung mit auswählbarem Text und Bildern.

## Release-Funktionen und Akzeptanzkriterien

### F-01 Projektinformationen

Nutzer:innen können Anbieter, Kategorie, Titel, Urheber:in, Beschreibung,
Alters-/Klassenstufe, Genre und Mitwirkende bearbeiten.

Akzeptiert, wenn:

- jede Eingabe sofort in der Vorschau erscheint, sofern sie dort dargestellt
  wird;
- freie Genres möglich sind;
- der Projektstatus aus zehn Inhaltskriterien berechnet oder bewusst mit
  0–100 überschrieben werden kann;
- der automatische Wert als Checkliste mit erklärten Kriterien dargestellt
  wird; er behauptet nicht, dass alle Episoden fertig sind, und eigene Werte
  bleiben ausdrücklich als solche erkennbar;
- Textgrenzen im Editor und Import identisch sind.

### F-02 Lokale Bilder

Cover und Episodenbilder werden ausschließlich im Browser verarbeitet.

Akzeptiert, wenn:

- PNG, JPEG und WebP angenommen werden;
- Dateien über 25 MB und Eingaben über 60 Megapixel vor dem Bild-Decode abgewiesen werden;
- erzeugte Bild-Data-URLs die Importgrenze von 1.500.000 Zeichen einhalten;
- Cover in 1920 × 1920 px, Episodenbilder in 800 × 800 px eingepasst und
  bei Bedarf weiter verkleinert werden, jeweils mit erhaltenem Seitenverhältnis;
- Episodenbilder einen bearbeitbaren Alternativtext besitzen;
- fehlerhafte Bilder das Projekt nicht ersetzen oder beschädigen.

### F-03 Staffeln und Episoden

Ein Projekt enthält 1–20 Staffeln und höchstens 100 Episoden pro Staffel.
Episoden enthalten Titel, Kurzbeschreibung, optionale fachliche Vertiefung,
optionales Bild und Alternativtext sowie bis zu 20 sortierbare Text- oder
Bildinhaltsblöcke.

Akzeptiert, wenn:

- Staffeln angelegt, ausgewählt, umbenannt und nur leer gelöscht werden können;
- die UI und der Import dieselben Höchstgrenzen durchsetzen;
- Episoden angelegt, bearbeitet und gelöscht werden können;
- Hoch-/Runter-Schaltflächen die Reihenfolge ohne Drag-and-drop ändern.
- die fachliche Vertiefung fachliche Kernaussagen, Leitfragen, Begriffe,
  Beispiele oder Belege aufnehmen kann, ohne den Projektstatus zu verändern.
- Text- und Bildinhaltsblöcke in ihrer festgelegten Reihenfolge in Vorschau,
  Präsentation, HTML-Ausgabe, Druck und Projektdatei erhalten bleiben.

### F-04 Konzept, Reflexion und Quellen

Nutzer:innen dokumentieren Projektverlauf/Reflexion, Quellen sowie optional
eine frei benennbare Konzeptsektion.

Akzeptiert, wenn die Inhalte in Vorschau, Präsentation, HTML und Projektdatei
erhalten bleiben.

### F-05 Live-Vorschau und responsive Bedienung

Die Vorschau zeigt Serien-Hero, Metadaten, Staffeln, Episoden, Konzept und
Quellen. Fachliche Vertiefungen und Inhaltsblöcke sind je Episode einklappbar.

Akzeptiert, wenn:

- Änderungen ohne manuellen Speicherschritt sichtbar werden;
- auf schmalen Viewports zwischen Editor und Vorschau umgeschaltet werden
  kann;
- die Kernoberfläche ab 320 CSS-Pixeln ohne horizontales Seitenscrolling
  nutzbar bleibt.

### F-06 Präsentation

Die In-App-Präsentation zeigt Titel, eine Übersicht vor jeder Staffel, alle
Episoden einschließlich optionaler fachlicher Vertiefungen, Reflexion, Quellen
und Credits.

Akzeptiert, wenn:

- Pfeile und Leertaste navigieren;
- jede Staffel vor ihren Episoden als Übersicht mit deren Reihenfolge erscheint;
- Escape beendet;
- Ablehnung oder Fehlen der Fullscreen-API die Präsentation nicht blockiert;
- Bilder ihre Alternativtexte verwenden;
- Bildinhaltsblöcke ohne Beschreibung vor Präsentation, HTML und Druck zur
  Ergänzung auffordern, während bearbeitbare Projektbackups weiter möglich sind.

### F-07 Autosave, Import und Projektdatei

Der aktive Entwurf wird nach Änderungen lokal gespeichert. Export und Import
verwenden das versionierte `.seriescreator`-Format.

Akzeptiert, wenn:

- blockierter oder beschädigter Local Storage auf ein frisches Projekt
  zurückfällt;
- Speicherfehler sichtbar gemeldet werden;
- ausstehende Änderungen beim Verlassen oder Ausblenden der Seite gesichert werden;
- erkannte Änderungen in einem anderen Tab Autosave pausieren und zu Backup
  und Neuladen auffordern; eine atomare Mehrtab-Bearbeitung wird nicht angeboten;
- Reset auch die lokale Wiederherstellungskopie entfernt;
- ungültige, zu große oder neuere Projektdateien den aktuellen Entwurf nicht
  ersetzen;
- Reset, Import und Beispielauswahl vor Datenverlust warnen.

### F-08 Ausgaben

SeriesCreator bietet Projektdatei, HTML-Präsentation und einen eigenen direkten PDF-Download.

Akzeptiert, wenn:

- Dateinamen aus dem Projekttitel erzeugt und sicher bereinigt werden;
- die HTML-Datei ohne externe Assets funktioniert, mit einer Staffelübersicht
  startet und Tastaturnavigation, responsive Layouts sowie reduzierte Bewegung
  unterstützt;
- die Druckansicht Titel, Episoden, vorhandene fachliche Vertiefungen und
  Inhaltsblöcke enthält;
- PDF ohne Druckdialog heruntergeladen wird und Text auswählbar bleibt;
- Cover, Projektangaben, alle Staffeln/Episoden/Inhaltsblöcke, Reflexion, eigene
  Rubrik und Quellen enthalten sind;
- lange Texte, harte Umbrüche und lange URLs ohne Abschneiden auf A4-Seiten
  fließen und Bilder ihr Seitenverhältnis behalten;
- alle fünf Sprachen unterstützt werden und Schrift-/Bildfehler oder nicht
  unterstützte Zeichen sichtbar gemeldet werden.

### F-09 Beispiele

Die App enthält Klima- und Weimar-Projekte in Deutsch, Englisch, Französisch,
Spanisch und Niederländisch.

Akzeptiert, wenn:

- jedes Beispiel zwei Staffeln, sechs Episoden, Reflexion und Quellen enthält;
- jedes Beispiel die fachliche Vertiefung je Episode demonstriert;
- jedes Beispiel mindestens einen Text- und einen Bildinhaltsblock
  demonstriert;
- Cover und Episodenbilder eingebettet werden;
- Galerie und `.seriescreator`-Datei denselben normalen Projektpfad verwenden;
- das Laden nur nach Bestätigung vorhandene Arbeit ersetzt.
- während des Ladens ein sichtbarer, zugänglicher und lokalisierter Status
  erscheint; weitere Ladestarts sind bis zum Abschluss gesperrt.
- fehlgeschlagene Ladevorgänge in der Galerie eine Fehlermeldung mit
  Wiederholungsmöglichkeit zeigen und den vorhandenen Entwurf erhalten.

### F-10 Sprache und Inhaltsseiten

Oberfläche, Startinhalte und Pflichtseiten stehen auf Deutsch, Englisch,
Französisch, Spanisch und Niederländisch zur Verfügung.

Akzeptiert, wenn:

- Sprachwahl lokal gespeichert wird und `document.lang` aktualisiert;
- ein Sprachwechsel vorhandene Projekteingaben erhält und keine unvollständige
  Sprachfassung anbietet;
- Hilfe, Über, Lehrkräfte, verantwortungsvoller Einsatz,
  Nutzungsbedingungen, Unterstützung, Datenschutz und Impressum direkt aufrufbar sind;
- die Beispielgalerie unter `/beispiele` direkt erreichbar ist;
- Markdown kein Raw HTML ausführt.

## Technische Grenzen

| Ressource | Grenze |
| --- | --- |
| Projektdatei | 25.000.000 Byte |
| Bild-Eingabe | 25.000.000 Byte, 60.000.000 Pixel |
| Eingebettete Bild-Data-URL | 1.500.000 Zeichen |
| Staffeln | 1–20 |
| Episoden | 0–100 je Staffel |
| Serientitel | 100 Zeichen |
| Urheber:in | 120 Zeichen |
| Beschreibung | 2.000 Zeichen |
| Episodentitel | 100 Zeichen |
| Episodenbeschreibung | 1.000 Zeichen |
| Fachliche Vertiefung je Episode | 5.000 Zeichen |
| Inhaltsblöcke je Episode | 0–20 |
| Titel eines Inhaltsblocks | 100 Zeichen |
| Text eines Inhaltsblocks | 5.000 Zeichen |
| Bildunterschrift eines Inhaltsblocks | 250 Zeichen |
| Alternativtext | 125 Zeichen |
| Reflexion / Quellen | jeweils 5.000 Zeichen |

## Nicht-Ziele des aktuellen Releases

- Accounts, Mehrbenutzerbetrieb oder Cloud-Speicherung
- Veröffentlichung auf echten Streaming- oder Social-Media-Plattformen
- integrierte Bild- oder Textgenerierung durch KI
- PWA-Installation oder garantiertes Offline-Laden der App-Shell
- Drag-and-drop als einziger Sortierweg
- vollständig getaggte PDF/UA-Ausgabe oder universelle Schrift-/Emoji-Abdeckung
- direkte Integration in andere haak3-Apps
