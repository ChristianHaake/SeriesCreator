# Manual release checks

## Nutzerfreigabe vom 10. Dezember 2026

Der Betreiber hat die folgenden bisherigen Freigaben ausdrücklich bestätigt:

- [x] Geräte und Browser: Desktop, Smartphones und iPad, Hoch-/Querformat,
      Editor, Bilder, Präsentation, Projektdatei und HTML
- [x] Assistive Technik und Bedienbarkeit: Tastatur, Screenreader, echter
      Browserzoom, Kontrast und reduzierte Bewegung
- [x] Deutsch, Englisch, Französisch, Spanisch und Niederländisch: Oberfläche,
      Hilfe, Beispiele, Status-/Fehlermeldungen und erhaltene Eingaben
- [x] Sprachliche und rechtliche Betreiberfreigaben einschließlich Impressum,
      Datenschutz und Nutzungsbedingungen

Diese Nutzerbestätigung ersetzt die zuvor offenen Geräte-, Sprach-, Rechts-
und Barrierefreiheitsfreigaben. Sie ist keine neue automatische Messung; genaue
Geräte-/OS-Versionen wurden dabei nicht nachprotokolliert. Eine tatsächliche
Google-Indexierung wird nicht behauptet. Die bestehenden Release- und
Stage-Nachweise stehen in `release-record-2.0.0.md` und der Review-Checkliste.

## Direkter PDF-Export

Die bisherige Browser-Druckausgabe wurde vom Nutzer als unbrauchbar bewertet.
Der neue direkte Download wird daher separat technisch und visuell abgenommen:

- `src/domain/exportPdf.test.ts` liest die erzeugten PDFs zurück: fünf Sprachen,
  auswählbarer Text, alle Inhalte, Bilder, lange Texte und A4-Textgrenzen.
- `tests/e2e/pdf-export.spec.ts` prüft tatsächliche Downloads mit echten
  Beispieldateien und langen Texten, unveränderte Projektdaten, fehlende
  Druckdialoge, Produktions-CSP und Wiederholung nach einem Schriftladefehler.
- PDF ist eine helle A4-Planung mit lokal eingebetteten Noto-Sans-Schriften.
  Bilder behalten ihr Seitenverhältnis. Nicht unterstützte Schriftzeichen
  oder defekte Bilder brechen den Export mit einer verständlichen Meldung ab.
- Das PDF enthält auswählbaren Text, ist jedoch kein getaggtes PDF/UA-Dokument.
  Die bearbeitbare Projektdatei und die HTML-Präsentation bleiben erhalten.

Ein neuer Produktionsstand dieses PDF-Moduls wird erst nach PR/CI bereitgestellt.
Die bestätigten manuellen Freigaben sind keine erneute Produktionsbereitstellung.
