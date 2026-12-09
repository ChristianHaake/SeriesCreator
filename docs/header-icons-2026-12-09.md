# Header-Umstellung: Icons statt Text, Flagge direkt neben dem Menü

Datum: 2026-12-09. Betreiberwunsch: Das Menü soll wie in den anderen
haak3-Webapps nur als Symbol erscheinen, und die Flaggen-Sprachwahl soll
unmittelbar neben dem Burgermenü stehen.

## Ausgangslage

Der Header zeigte rechts in dieser Reihenfolge: die Sprachauswahl mit sichtbarem
Text „Sprache auswählen“, die Auswahl mit Länderflagge, die Schaltfläche
„Projektdatei speichern“ und das Burgermenü mit dem Text „Menü“ neben dem
Symbol. Die Sprachauswahl stand damit weit links, getrennt vom Burgermenü
durch die Speichern-Schaltfläche.

Zum Vergleich: SocialMediaCreator zeigt Sprachwahl und Burgermenü als reine
Symbole, InterviewCreator versteckt die Menübeschriftung unter 600 Pixeln,
Feedbackbogen-Generator und StoryboardDesigner nutzen eine nur für den
Screenreader sichtbare Beschriftung.

## Umsetzung

| Punkt | Vorher | Nachher |
| --- | --- | --- |
| Sprachauswahl | „Sprache auswählen“ sichtbar, Select daneben | nur die Flagge; die Beschriftung liegt per `visually-hidden` im Accessibility-Baum, der Select behält seinen zugänglichen Namen |
| Burgermenü | Symbol plus Text „Menü“ | nur das Symbol; Name über `aria-label` und `title` |
| Reihenfolge | Flagge links, Speichern und Menü rechts | Speichern, dann Flagge, dann Burgermenü unmittelbar daneben |
| Touch-Ziel | Textbreite | 44 × 44 CSS-Pixel für das icon-only Menü |

Der `role="toolbar"`-Container umfasst jetzt Speichern, Sprachauswahl und
Menü. Sein zugänglicher Name lautete daher nicht mehr „Projektaktionen“, weil
die Sprachauswahl keine Projektaktion ist. Der Schlüssel
`headerActionsLabel` wurde in allen fünf Sprachwörterbüchern zu
`headerControlsLabel` umbenannt (de „Kopfzeilen-Steuerung“, en „Header
controls“, fr „Commandes de l‘en-tête“, es „Controles de la cabecera“,
nl „Headerbediening“).

Die Regel `.header-meta { justify-content: space-between; }` unter 560 Pixeln
galt der alten Zweikinder-Layout mit Textfeld links und Steuergruppe rechts.
Da die Sprachauswahl nun in der Steuergruppe liegt, wird die Gruppe
rechtsbündig ausgerichtet; sonst stünden die Symbole links.

## Nachweis

- `npm run lint`, `npm run typecheck`: ohne Befund
- `npm test`: 104 Tests bestanden
- `npm run build`, `npm run check:seo`: 55 prerenderte Seiten, Sitemap und 404 geprüft
- Browser-Tests: 138 Tests in Chromium und WebKit zusammen bestanden, 2
  planmäßig übersprungen; Mobile-Chrome (Touch) 4 Tests bestanden
- Firefox lokal: der Lauf wurde nach rund sechs Minuten ohne einen einzigen
  gestarteten Test abgebrochen; der Firefox-Prozess stand dabei bei 99 %
  CPU. Das entspricht dem bereits am 2026-12-08 protokollierten
  Firefox-Startproblem auf diesem Rechner.
- Firefox in CI: grün. Die CI installiert Firefox und führt
  `npm run verify` mit allen vier Playwright-Projekten aus. Dort liefen
  214 Tests (70 Chromium, 70 WebKit, 70 Firefox, 4 Mobile Chrome), davon
  210 bestanden und 4 planmäßig übersprungen. Die Firefox-Abdeckung dieser
  Änderung ist damit durch CI nachgewiesen; nur der lokale Lauf bleibt
  eingeschränkt.
- Neuer Regressionstest `places the flag icon directly next to the icon-only
  burger menu` prüft Symbolhaftigkeit, zugängliche Namen, Nachbarschaft und
  das 44-Pixel-Touch-Ziel
- Geometrie gemessen bei 320, 560, 768 und 1440 Pixeln: Abstand Flagge/Menü
  6 bis 8 Pixel, kein horizontaler Seitenüberlauf, Symbole rechtsbündig
- Axe-Prüfung des Editors, der Inhaltsseiten, der Präsentation, des
  Bestätigungsdialogs und der Beispielgalerie in fünf Sprachen ohne Befund
- Sichtprüfung bei 320 und 1440 Pixeln sowie in Deutsch, Niederländisch und
  Französisch: [1440 Pixel](header-1440.png), [320 Pixel](header-320.png)

## Dokumentation

`docs/ui-concept.md`, `CHANGELOG.md` und `docs/standard-conformance.md`
beschreiben die neue Kopfzeile. Die Ausnahme vom 2026-12-09 hält fest, dass
Sprachauswahl und Menü als Symbole erscheinen, ihre zugänglichen Namen aber
erhalten bleiben.

Projektschema, Storage-Schlüssel, Importvalidierung, Exportformate und die
synchronisierten Creator-Dateien sind unverändert. Es gibt keine neue
Abhängigkeit.
