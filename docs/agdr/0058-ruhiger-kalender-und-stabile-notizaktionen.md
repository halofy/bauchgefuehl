# AgDR-0058: Ruhiger Kalender und stabile Notizaktionen

- **Status:** Umgesetzt; Browserprüfung abgeschlossen, Nutzerabnahme offen
- **Datum:** 2026-12-03
- **Entscheidende Instanz:** Nutzeranforderung, konkrete Gestaltung durch den Agenten
- **Betroffene Dateien:** [Kalendermodell](../../src/calendar.js), [Kalenderoberfläche](../../src/calendar-ui.js), [Notizkarten](../../src/care-ui.js), [HTML](../../index.html), [Styles](../../styles.css), [Tests](../../tests/calendar.test.js)
- **Ersetzt teilweise:** [AgDR-0056](0056-kompakter-kalender-terminaktionen-und-pdf-stand.md) und [AgDR-0057](0057-terminbezogenes-drucklayout-und-ruhigere-legende.md) hinsichtlich Tagesrahmen, Trimester-Rändern, Vorsorgeflächen und Notizaktionen. Drucklayout und medizinische Datierung bleiben gültig.

**Fortschreibung:** [AgDR-0059](0059-dezente-tagesflaechen-und-staerkere-trimesterfarben.md) führt auf Nutzerwunsch dezente Tagesränder und kräftigere Trimesterflächen ein. Die zusammenhängenden Vorsorgebänder und stabilen Notizaktionen bleiben erhalten.

**Korrektur des Umfangs:** Die stabile Aktionsanordnung dieses Records betraf nur Notizkarten. Der alte Terminaktionsblock sprang weiterhin beim Öffnen. [AgDR-0060](0060-einheitliche-stabile-termin-und-notizaktionen.md) korrigiert diese Lücke, vereinheitlicht die Archivaktionen und prüft ausdrücklich auch Termin- und eingebettete Notizkarten.

## Kontext und Herkunft

Der Nutzer bemängelt weiterhin zu viele Linien und fragt nach einer besseren Kalendergestaltung. Er beauftragt mit „okay. mach das so“ das vorgeschlagene Konzept: rahmenlose Tage, zurückhaltende Trimester, zusammenhängende Vorsorgebänder, eine kompakte Zeichenerklärung sowie ruhige Notizflächen mit stabilen Aktionen.

**Ausdrücklich beauftragt:** diese visuelle Neuordnung vorhandener Funktionen. **Agentenentscheidungen:** konkrete Farbtöne, wochenweise Bandsegmente, getrennte Spuren bei Überschneidungen und die technische Ausführung des kleinen Aktionsmenüs. „Umgesetzt“ bezeichnet die Implementierung, keine nachträgliche Nutzerabnahme.

## Entscheidung

- Der Monatskalender hat keine Rahmen um einzelne Tage. Datum und kleinere SSW stehen auf einer sehr leichten Trimesterfläche. Heute erhält einen gefüllten Datumskreis, der gewählte Tag einen Ring; der Tastaturfokus bleibt sichtbar.
- Ein Trimesterwechsel wird einmal oberhalb der betreffenden Kalenderwoche mit seinem genauen Datum benannt. Die tägliche farbige Oberkante entfällt. Unter dem Raster stehen nur die im Monat vorkommenden Trimester.
- Endliche Vorsorgefenster erscheinen als schmale zusammenhängende Bänder unter der jeweiligen Kalenderwoche. Überlappungen erhalten getrennte Spuren. An Wochen- und Monatsgrenzen werden die sichtbaren Segmente beschnitten; echte Anfangs-/Endpunkte sind gerundet, Fortsetzungen flach. Offene Untersuchungsmöglichkeiten erhalten nur an ihrem Beginn einen Punkt und keinen erfundenen Zeitraum.
- Die konkreten Zeitfenster bleiben unter dem Raster sichtbar. Weitere mögliche Untersuchungsbeginne bleiben aufklappbar. Das Info-Symbol öffnet die allgemeine Erklärung der Farben und Zeichen direkt im Kalender. Bedingungen und Quellen bleiben in den Tagesinhalten verfügbar. Zugängliche Datumsbeschriftungen nennen die zutreffenden Inhalte weiterhin als Text.
- Fragen und Notizen stehen auf weißen Flächen ohne Rahmen. Es gibt genau einen Status wie „Offen“, „Besprochen“ oder „Archiviert“. Ohne Antwort entfällt der zusätzliche Leerhinweis. Vorhandene Antworten, nächste Schritte, Erfassungsdatum und Terminzuordnung bleiben sichtbar. Eine eingetragene Antwort allein setzt weiterhin nicht automatisch „besprochen“.
- „Bearbeiten“, „Zum Termin“ und das kleine ⋯-Menü haben feste Plätze. Das Menü öffnet über der Aktionszeile, ohne die Karte zu vergrößern oder andere Aktionen zu verschieben. Es schließt bei Escape, einem Klick außerhalb und beim Öffnen eines anderen Notizmenüs. Escape gibt den Fokus an den Auslöser zurück. Archivieren bleibt umkehrbar.

## Erwogene Alternativen

- Dünnere Rahmen würden die wiederholten Linien um Tage und Karten beibehalten.
- Flächige Vorsorgefarben pro Tag erschweren das Unterscheiden mehrerer Fenster und konkurrieren mit der Trimesterorientierung.
- Alle Erklärungen dauerhaft zu zeigen verlängert den Kalender. Alle konkreten Fenster einzuklappen erschwert dagegen die Orientierung; deshalb bleibt nur die allgemeine Zeichenerklärung zunächst verborgen.
- Ein Aktionsblock im normalen Kartenfluss würde weiterhin Breiten und Positionen der häufigen Aktionen verändern.

## Folgen und Grenzen

Funktionen, Datenformate, Speicherung, Weitergabe, klinische Zeitfenster und SSW-Formel ändern sich nicht. Die Bandberechnung ist reine Darstellung. Zusätzliche Datenabfragen, externe Dienste oder Ressourcen entstehen nicht. Die statische App und alle neuen Darstellungen bleiben offline nutzbar. Die Farben ersetzen keine individuelle Untersuchungsempfehlung. Das aufklappende Menü überdeckt kurz einen Teil der Karte, statt den Inhalt zu verschieben.

## Verifikation

- `npm test`: **254 Tests bestanden**. Zwei neue Tests prüfen Bandsegmente über Wochen-/Jahresgrenzen, Überschneidungen, Spurenwiederverwendung, Beschnitt, offene Beginn-Punkte und unveränderte Datumsreihen bei ausgeschalteten Bändern.
- `npm run build`: statischer Build erfolgreich erstellt.
- Isolierter Chromium-Browser mit ausschließlich synthetischen Angaben: rahmenlose Tage, Bandbreite über mehrere Tage, Info-Umschalter, aus-/eingeschaltete Bänder und Tastatureinstieg in die Tagesliste geprüft. Direkte Terminbearbeitung, Speichern und Frageerfassung im Kalender bleiben funktionsfähig.
- Geometrie von Notizkarte, Bearbeiten und Terminlink vor/nach Menüöffnung verglichen: keine Verschiebung oder Größenänderung. Escape, Klick außerhalb, Archivieren und Wiederherstellen geprüft; doppelte Leer-/Statusangaben entfallen.
- Ansichten bei 320 / 390 / 430 / 1280 CSS-Pixeln ohne horizontalen Seitenüberlauf im geprüften Ablauf; Screenshots von Kalender, Tagesliste und Notizmenü visuell kontrolliert. Keine JavaScript- oder CSP-Fehler im abgeschlossenen Ablauf.
- Echter Offline-Neustart aus dem Service-Worker-Cache mit anschließendem lokalem PDF-Download einschließlich ausgewählter Fragen, Terminstand und Messwerte erfolgreich. PDF-Inhalt und Drucklayout werden in diesem Record nicht geändert.

Physische iOS-/Android-Touchprüfung, Safari-/Firefox-Prüfung und Nutzerabnahme bleiben offen. Keine Veröffentlichung vorgenommen.

## Quellen

- [Unveränderte medizinische Inhalte und Belege](../../src/content.js)
- [Darstellungsmodell und Bandprojektion](../../src/calendar.js)
- [Bestehende Notizdaten und Statusregeln](../../src/care.js)
- [Kalendertests](../../tests/calendar.test.js)
