# AgDR-0059: Dezente Tagesflächen und stärkere Trimesterfarben

- **Status:** Umgesetzt; Browserprüfung abgeschlossen, Nutzerabnahme offen
- **Datum:** 2026-12-03
- **Entscheidende Instanz:** Nutzeranforderung, Detailgestaltung durch den Agenten
- **Betroffene Dateien:** [Styles](../../styles.css)
- **Ersetzt teilweise:** [AgDR-0058](0058-ruhiger-kalender-und-stabile-notizaktionen.md) hinsichtlich vollständig rahmenloser Tage und sehr leichter Trimesterflächen. Vorsorgebänder, Notizgestaltung und Bedienung bleiben gültig.

## Kontext und Herkunft

Der Nutzer wünscht eine dezente Abgrenzung der Kalendertage durch Rahmen oder Hintergrund und etwas kräftigere Trimesterfarben. Die durchgehenden Vorsorgebalken gefallen ausdrücklich und sollen erhalten bleiben.

**Nutzeranforderung:** diese visuelle Nachjustierung. **Agentenentscheidung:** schmale Abstände, ein feiner gleichfarbiger Rand, leicht gerundete Tagesflächen und konkrete Apricot-, Salbei- und Lavendeltöne. „Umgesetzt“ beschreibt keine nachträgliche Nutzerfreigabe.

## Entscheidung

Die Tagesflächen erhalten zwei CSS-Pixel seitlichen Abstand, acht Pixel Rundung und einen ein Pixel feinen, zum Trimester passenden Rand. Die drei Hintergründe werden auf `#f5eadd`, `#e6efe2` und `#ede7f3` verstärkt. Tage außerhalb einer Schwangerschaft behalten eine neutrale Fläche. Die Wochen- und Bandraster bleiben ohne Spaltenabstand, sodass Vorsorgebänder über mehrere Tage zusammenhängen. Heute, Auswahl und Tastaturfokus bleiben eigenständig markiert.

## Erwogene Alternativen

Nur kräftigere Wochenflächen würden benachbarte Tage weiterhin kaum voneinander abgrenzen. Ein Spaltenabstand im gesamten Raster würde die zusammenhängenden Bänder unterbrechen. Starke Konturen würden die zuvor kritisierte Linienfülle zurückbringen.

## Folgen und Grenzen

Es ändern sich ausschließlich CSS-Regeln. Funktionen, Daten, SSW-Berechnung, Untersuchungsfenster, Quellen und Offline-Verfügbarkeit bleiben unverändert. Die Trimester werden weiterhin zusätzlich als Text benannt; Farbe ist nicht die einzige Orientierung.

## Verifikation

- Statischer Build mit `npm run build` erfolgreich.
- `npm test`: alle **254 Tests bestanden**; `git diff --check` ohne Befund.
- Isolierter Chromium-Browser mit synthetischen Daten: Tagesränder und Rundung, alle drei Trimesterfarben, durchgehende Vorsorgebänder, Tagesauswahl und Info-Umschalter geprüft. Ansichten bei 320 / 390 / 430 / 1280 CSS-Pixeln ohne horizontalen Seitenüberlauf; Screenshots von Trimesterwechsel und drittem Trimester visuell geprüft. Keine Laufzeit- oder CSP-Fehler im abgeschlossenen Ablauf.
- Physische Smartphone-Prüfung und Nutzerabnahme bleiben offen. Keine Veröffentlichung vorgenommen.

## Quellen

- [Vorherige Gestaltung und Bedienprüfung](0058-ruhiger-kalender-und-stabile-notizaktionen.md)
- [Unveränderte Bandprojektion](../../src/calendar.js)
