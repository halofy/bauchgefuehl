# AgDR-0060: Einheitliche stabile Termin- und Notizaktionen

- **Status:** Umgesetzt; Browserprüfung abgeschlossen, Nutzerabnahme offen
- **Datum:** 2026-12-03
- **Entscheidende Instanz:** Nutzeranforderung, konkrete Umsetzung durch den Agenten
- **Betroffene Dateien:** [Vorsorgeoberfläche](../../src/care-ui.js), [Styles](../../styles.css)
- **Ersetzt teilweise:** [AgDR-0056](0056-kompakter-kalender-terminaktionen-und-pdf-stand.md) und [AgDR-0058](0058-ruhiger-kalender-und-stabile-notizaktionen.md) hinsichtlich Terminaktionen und gemeinsamer Archivdarstellung.

## Kontext und Herkunft

Der Nutzer zeigt, dass „Weitere Aktionen“ bei Terminen weiterhin springt und Archivieren in Termin- und Notizkarten unterschiedlich gestaltet ist. Die bisherige Korrektur aus AgDR-0058 galt nur für Notizkarten; die damalige geometrische Prüfung deckte den Terminaktionsblock nicht ab. Der verbliebene Terminblock setzte beim Öffnen seine Flex-Breite auf die ganze Zeile. Dadurch verbreiterten und verschoben sich die anderen Buttons sowie nachfolgende Inhalte.

**Nutzeranforderung:** das Springen beseitigen und gleichartige Aktionen einheitlich gestalten. **Agentenentscheidung:** dieselbe Menüfunktion für Termine und alle Notizdarstellungen, feste Spalten für die Terminaktionen und gemeinsame Archivbefehle. „Umgesetzt“ beschreibt keine nachträgliche Nutzerabnahme.

## Entscheidung

- Termine und Notizen verwenden dieselbe `actionMenu`-Funktion mit ⋯-Auslöser, darüberliegender Menüfläche und mindestens 44 CSS-Pixel hohen Einträgen. Auch in einem Termin aufgeklappte Notizen nutzen diese Darstellung.
- Die Terminaktionszeile hat feste Spalten für „Terminmappe“, „Bearbeiten“ und ⋯. Das Menü liegt außerhalb des normalen Inhaltsflusses. Die alten Regeln für den aufklappenden Terminaktionsblock werden entfernt.
- Archivieren und Wiederherstellen werden für beide Datentypen von einer gemeinsamen Funktion erzeugt. Beschriftung, Abstände und Darstellung stimmen überein: „Archivieren“ ist zurückhaltend rot, „Wiederherstellen“ eine normale Aktion. Bearbeiten verwendet in Termin- und Notizkarten denselben sekundären Buttonstil. Der Terminmenüeintrag „Im Kalender öffnen“ bleibt verfügbar.
- Vor Ausführung einer Menüaktion schließt das Menü. Die bestehenden Regeln für Escape mit Fokusrückgabe, Klick außerhalb und ein gleichzeitig geöffnetes Menü bleiben erhalten.

## Erwogene Alternativen

Nur den Flex-Umbruch zu verhindern würde die uneinheitlichen Archivelemente und doppelte Menüimplementierung erhalten. Ein fest reservierter großer Aktionsblock würde dauerhaft Platz beanspruchen. Das vorhandene Notizmenü lässt sich stattdessen gemeinsam verwenden.

## Folgen und Grenzen

Nur Darstellung und Aktionsanordnung ändern sich. Archivierung bleibt umkehrbar; das Archivieren eines Termins entfernt seine Notizen nicht. Datenformat, Schreibsperren, Speicherung, Teilen, medizinische Inhalte und Offline-Betrieb bleiben unverändert. „Wissen“ und „Notizen & Antworten“ bleiben normale Inhaltsaufklapper, die beim Öffnen bewusst Platz für ihren Inhalt benötigen; Aktionsmenüs verändern dagegen keine Kartenhöhe.

## Verifikation

- `npm test`: **254 Tests bestanden**. `npm run build`: statischer Build erfolgreich.
- Isolierter Chromium-Browser mit synthetischen Angaben: Terminmenü bei 320 / 390 / 430 / 1058 / 1280 CSS-Pixeln geprüft. Vor/nach Öffnen und Escape wurden Kartenposition und -größe, alle drei Aktionspositionen, nachfolgende Sammlung und Scrollposition verglichen: unverändert.
- Dieselbe Geometrieprüfung für eingebettete Notizen und die Fragensammlung bestanden. Berechnete Stile der Archivieren-/Wiederherstellen-Einträge für Termin und Notiz stimmen überein. Screenshots von Termin- und eingebettetem Notizmenü visuell kontrolliert.
- Escape mit Fokusrückgabe, Klick außerhalb, Kalenderverknüpfung, Bearbeitungsdialog und Terminmappe geprüft. Termin und Notiz archiviert und wiederhergestellt; die Notizen bleiben nach Terminarchivierung erhalten. Kein horizontaler Seitenüberlauf und keine JavaScript-/CSP-Fehler im abgeschlossenen Ablauf.
- Die lokale Vorschau brach in zwei Versuchen Modulverbindungen ab; der vollständige Prüflauf wurde deshalb über einen temporären lokalen Testserver mit größerer Verbindungswarteschlange abgeschlossen. Dafür wurden keine Serverdateien der App geändert.

Physische iOS-/Android-Prüfung, Safari-/Firefox-Prüfung und Nutzerabnahme bleiben offen. Keine Veröffentlichung vorgenommen.

## Quellen

- [Vorherige Notizkorrektur und damaliger Prüfumfang](0058-ruhiger-kalender-und-stabile-notizaktionen.md)
- [Unveränderte Archiv- und Datenregeln](../../src/care.js)
