# AgDR-0056: Kompakter Kalender, klare Terminaktionen und Stand im Termin-PDF

- **Status:** Umgesetzt; Browser- und PDF-Prüfung, Geräteprüfung offen
- **Datum:** 2026-12-03
- **Entscheidende Instanz:** Nutzeranforderungen, Detailgestaltung durch den Agenten
- **Betroffene Dateien:** [Kalendermodell](../../src/calendar.js), [Kalenderoberfläche](../../src/calendar-ui.js), [Termine](../../src/care-ui.js), [PDF-Kontext](../../src/appointment-context.js), [PDF](../../src/appointment-pdf.js), [Terminmappe](../../src/companion-ui.js), [Messwertansicht](../../src/journal-ui.js), [HTML](../../index.html), [Styles](../../styles.css), [Kontexttests](../../tests/appointment-context.test.js), [Kalendertests](../../tests/calendar.test.js), [Offline-Liste](../../sw.js)
- **Ersetzt teilweise:** [AgDR-0042](0042-termin-pdf-und-kompakter-vorsorgekalender.md) bei Tagesdialog und PDF-Einstiegstext, [AgDR-0053](0053-mobile-neuordnung-und-gemeinsame-erfassung.md) bei Kalenderdetails und Messwertfiltern. [AgDR-0054](0054-wissen-und-zeitbezogene-lesetipps.md) bleibt für Inhalte und Terminbezug gültig.

**Fortschreibung:** [AgDR-0057](0057-terminbezogenes-drucklayout-und-ruhigere-legende.md) ersetzt die generische Überschrift und überarbeitet die Druckhierarchie, Schreibzeilen und Fensterlegende. Die folgenden Angaben dokumentieren die Erstumsetzung.

**Weitere Fortschreibung:** [AgDR-0058](0058-ruhiger-kalender-und-stabile-notizaktionen.md) ersetzt tägliche Rahmen und Trimester-Ränder durch ruhigere Flächen und zusammenhängende Vorsorgebänder; Notizen erhalten ein positionsstabiles Aktionsmenü.

**Terminaktionen korrigiert:** [AgDR-0060](0060-einheitliche-stabile-termin-und-notizaktionen.md) ersetzt auch den verbliebenen aufklappenden Terminaktionsblock durch das gemeinsame, positionsstabile Menü für Termine und Notizen.

## Kontext und Herkunft

Der Nutzer verlangt farbliche Trimestergrenzen und dezent hinterlegte Vorsorgefenster im Kalender. Tagesdetails sollen als kompakte Listen unter dem Raster erscheinen. Termine sollen dort bearbeitet werden können. Beim PDF wünscht er eine schlichte Überschrift und den Schwangerschaftsstand zum Termindatum, eventuell mit Messwerten. Er kritisiert ungleichmäßige Abstände, viele halb gefüllte Aktionszeilen und schwer unterscheidbare Buttons, Links und aufklappbare Bereiche.

Diese Anforderungen sind ausdrücklich beauftragt. Die konkrete Farbpalette, die Gruppierung sekundärer Aktionen, die vorsichtige Messwertauswahl und die voreingeschaltete abwählbare SSW-/ET-Zeile sind Agentenentscheidungen. Die Umsetzung behauptet keine Nutzerabnahme.

## Entscheidung

### Kalender

- Trimester erhalten einen farbigen oberen Rand und eine ausgeschriebene Legende. Grenzen bleiben unverändert **14+0 / 28+0**, entsprechend der bestehenden App-Konvention. Vor 0+0, ab der bestehenden Anzeigegrenze und nach eingetragener Geburt gibt es keine Trimesterfärbung.
- Vorsorgefenster erhalten halbtransparente Flächen in den Tageszellen. Ultraschall, freiwillige Diagnostik, Blut-/Zuckertests, bedingte Maßnahmen und Begleitung/Vorbereitung haben unterscheidbare Farben. Mehrere gleichzeitig zutreffende Fenster bleiben als Streifen sichtbar. Die Legende benennt die konkreten Untersuchungen samt bestehender SSW-Beschriftung. Die Tagesdetails behalten Bedingungen, Quellen und redaktionellen Prüfstand.
- Hinweise mit offenem Ende wie „ab 10+0“ erhalten nur am Beginn eine Hintergrundmarkierung. Ein dauerhaft möglicher Test wird dadurch nicht zum durchgehenden Pflichttermin. Seine Verfügbarkeit bleibt in den Tageslisten erhalten.
- Ein Tap wählt den Tag. Darunter erscheinen eigene Termine, Vorsorge-/Meilensteinhinweise und Journaleinträge direkt. Lange Berührung und Umschalt+Eingabe führen ebenfalls zu dieser Liste. Der bisherige Tagesdialog entfällt. Suche und Bearbeitungsformulare dürfen weiterhin Dialoge sein.
- „Bearbeiten“, „Frage / Notiz“ und Terminmappe sind am Kalendereintrag erreichbar. Die Bearbeitung öffnet dasselbe geschützte Formular, ohne zum Vorsorgebereich zu wechseln. Die bestehende Datierung, Auswahl und Speicherung werden weiterverwendet.

### Bedienung und Abstände

- Wichtigste Terminaktionen sind gefüllte beziehungsweise umrandete Buttons. Archivieren liegt als farblich getrennte Aktion unter „Weitere Aktionen“. Navigation verwendet unterstrichenen Text. Aufklappbare Zeilen erhalten einen Pfeil und eine Trennlinie.
- Aktive persönliche Ansichten sind als ausgewählter Reiter erkennbar. Messgröße, Zeitraum, aktueller Wert und Diagramm stehen vorne. Ausgangswert, Check-in-Skalen und Notizmarkierungen bleiben unter „Darstellung anpassen“ erreichbar. Die Messgröße bleibt auf schmalen Geräten lesbar; die Filter werden dort untereinander angeordnet.
- Ergänzendes Wissen an eigenen Terminen liegt unter „Wissen zu diesem Termin“. Inhalte und Zeitpunktbezug bleiben erhalten. Nicht alle Hauptinformationen werden eingeklappt. Feste Kopf- und Navigationsleiste erhalten einen deckenden Hintergrund, damit Text dahinter die Bedienung nicht überlagert.
- Touch-Ziele bleiben grundsätzlich mindestens 44 CSS-Pixel groß. Kompaktheit entsteht durch weniger Doppelzeilen und Innenabstände, nicht durch winzige Aktionen.

### Termin-PDF und Datenschutz

- PDF und HTML-Druckdatei verwenden eine schlichte Überschrift. Der bisherige Werbe-/Einleitungstext entfällt. Antwortzeilen, formatierte Fragen, Schriftunterstützung und Seitenumbrüche bleiben erhalten.
- Bei einer eigenen Terminmappe ist „SSW, ET und Stand am Termindatum“ zunächst ausgewählt und abwählbar. Die Angabe wird aus der bestehenden Berechnung für **das Termindatum**, nicht für heute, abgeleitet. Geburtsdatum und die bestehende 42+0-Anzeigegrenze werden berücksichtigt. Periodendatum und Zykluslänge werden dafür nicht exportiert.
- „Letzte Körper- und Untersuchungswerte bis zum Termin“ ist zunächst **ausgeschaltet**. Nach Auswahl wird je bekannter Messart der zuletzt erfasste, nicht archivierte Wert mit seinem Messdatum aufgenommen. Stichtag ist das frühere Datum aus Termin und heute. Es gibt keine Hochrechnung auf einen künftigen Termin und keine medizinische Bewertung.
- Die automatische Zusammenfassung umfasst nur bekannte Körpermessarten und Untersuchungswerte des Babys. Eigene Freitext-Messgrößen, Befindensskalen, Notizen, Tags, Symptome und Freitext an Untersuchungswerten werden dabei nicht heimlich ergänzt. Journalbeobachtungen können weiterhin bewusst einzeln ausgewählt werden.
- Der Generator erhält ausschließlich den projizierten Bericht. Abgewählte Kontextangaben fehlen auch in der HTML-Datei und im PDF. Die neue Projektionsdatei wird wie Schrift und PDF-Engine offline bereitgestellt.

## Erwogene Alternativen

- Nur das Tages-Popup kleiner zu gestalten würde den ausdrücklich gewünschten direkten Kalenderablauf nicht erfüllen.
- Alle möglichen Untersuchungen dauerhaft einzufärben würde Kalenderzellen über weite Strecken überlagern und könnte aus freiwilligen Optionen eine Terminpflicht suggerieren.
- Messwerte automatisch mit jeder PDF zu exportieren widerspräche der bisherigen bewussten Datenauswahl. Eine Größen-/Gewichtsprognose aus alten Messungen wäre zusätzlich fachlich nicht gerechtfertigt und ist nicht beauftragt.
- Bearbeiten und Archivieren als gleichwertige Textlinks beizubehalten würde das gemeldete Orientierungsproblem erhalten.

## Folgen und Grenzen

Die fünf Hauptbereiche und alle bisherigen Funktionen bleiben erhalten. Medizinische Inhalte, Untersuchungsfenster, Quellen und SSW-Formel ändern sich nicht. Die Farben sind zusätzliche Orientierung, keine neue klinische Einstufung; ausgeschriebene Legenden und zugängliche Datumsbeschriftungen bleiben nötig. Die Zusammenfassung kennt nur tatsächlich erfasste Werte und ersetzt keinen Untersuchungsbefund.

## Verifikation

- Automatisierte Modelltests für Trimestergrenzen, Phasen außerhalb der Schwangerschaft, überlappende Fenster und offene Beginn-Hinweise.
- Tests für den Stand am Termindatum bei zyklusangepasster Berechnung, bestehende Anzeigegrenze, Phase nach Geburt, vollständige Abwahl des Kontexts und gezielte Messwertprojektion. Ältere / archivierte / zukünftige Werte sowie private Freitexte und eigene Skalen werden gezielt geprüft.
- Mobile Chromium-Prüfung mit isoliertem Speicher und ausschließlich synthetischen Angaben: Datum wählen ohne Popup, direkte Terminbearbeitung mit Speichern, Frage ergänzen im Kalender, SSW zum künftigen Termin, bewusst ergänzte Messwerte, PDF-Download, sichtbares Bearbeiten gegenüber verborgenem Archivieren und kompakte Messwertansicht. Breiten 320 / 390 / 430 / 1280 CSS-Pixel ohne horizontalen Seitenüberlauf; keine JavaScript-Laufzeitfehler in diesem Ablauf.
- PDF aus dem Browser lokal erzeugt, über Core Graphics gerendert und als Bild geprüft. Zusätzlich Text über PDFKit extrahiert und mit der sichtbaren Auswahl verglichen. Poppler ist in der Umgebung nicht verfügbar, die lokale Prüfung verwendet deshalb die vorhandenen macOS-PDF-Funktionen.

- `npm test`: **248 Tests bestanden**. `npm run build`: statische PWA erfolgreich erzeugt.
- Echter Offline-Neustart aus dem Service-Worker-Cache und PDF-Download mit ausgewählten Fragen, Terminstatistik und Messwerten im isolierten Chromium erfolgreich.
- Einseitigen Browserausdruck und alle drei Seiten eines langen synthetischen Testausdrucks gerendert und visuell geprüft. Keine abgeschnittenen Inhalte oder Überschneidungen; Fortsetzungen und Antwortzeilen bleiben lesbar.

Physische iOS-/Android-Druck- und Touchprüfung sowie Safari-/Firefox-Matrix sind offen. Keine Veröffentlichung vorgenommen.

## Quellen

- [Bestehende medizinische Fenster und Quellen](../../src/content.js)
- [Bestehende SSW-Berechnung und Darstellungsgrenze](../../src/pregnancy.js)
- [Kalenderfarben und Bedingungen](../../src/calendar.js)
- [Datensparsame Kontextprojektion](../../src/appointment-context.js)
- [PDF- und Textformatprüfung](../../tests/appointment-pdf.test.js), [neue Kontexttests](../../tests/appointment-context.test.js)
