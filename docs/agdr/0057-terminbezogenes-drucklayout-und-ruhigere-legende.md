# AgDR-0057: Termintitel, zwei Druckvarianten und ruhigere Kalenderlegende

- **Status:** Umgesetzt; Browser- und Renderprüfung, Nutzerabnahme offen
- **Datum:** 2026-12-03
- **Entscheidende Instanz:** Nutzeranforderung, konkrete Gestaltung durch den Agenten
- **Betroffene Dateien:** [Druckinhalt und HTML](../../src/appointment-report.js), [PDF-Layout](../../src/appointment-pdf.js), [Termindruck-Dialog](../../src/companion-ui.js), [Berichte](../../src/report.js), [Kalenderlegende](../../src/calendar-ui.js), [Terminaktionen](../../src/care-ui.js), [Styles](../../styles.css), [Build](../../scripts/build.js), [PDF-Tests](../../tests/appointment-pdf.test.js), [Offline-Liste](../../sw.js)
- **Ersetzt teilweise:** [AgDR-0056](0056-kompakter-kalender-terminaktionen-und-pdf-stand.md) hinsichtlich generischer Überschrift, Drucklayout und langer Fensterlegende. Berechnung, Kontextauswahl und medizinische Inhalte bleiben gültig.

**Fortschreibung:** [AgDR-0058](0058-ruhiger-kalender-und-stabile-notizaktionen.md) ersetzt Trimester-Ränder und einzelne Vorsorgeflächen durch einen rahmenlosen Monatskalender mit zusammenhängenden Bändern. Die Druckentscheidungen dieses Records bleiben gültig.

## Kontext und Herkunft

Der Nutzer ist mit der Darstellung noch nicht zufrieden und nennt ausdrücklich den Termintitel als sinnvollere PDF-Überschrift. Die Screenshots zeigen außerdem viele Metadaten über dem eigentlichen Gesprächsinhalt, große leere Flächen in einem Ausdruck ohne Fragen und eine lange farbige Legende unter dem Monatsraster.

**Nutzeranforderung:** Termintitel als Überschrift und weitere Optimierung des PDF. **Agentenentscheidungen:** editierbarer separater Drucktitel, kompakter Statusblock, Messwerttabelle, abwählbare Schreibzeilen, gemessene Inhaltsblöcke für die Seiteneinteilung sowie eine kürzere Kalenderlegende. Der direkte Frage-Einstieg in der Terminkarte ist eine Verfeinerung des bestehenden Ablaufs. „Umgesetzt“ beschreibt den Code und keine Nutzerfreigabe.

## Entscheidung

### Titel und bewusste Auswahl

Die Terminmappe enthält ein Feld **„Überschrift im Ausdruck“**. Es beginnt mit dem Titel des geöffneten Termins. Änderungen betreffen nur den Ausdruck, nicht den gespeicherten Termin. Ein geleertes Feld verwendet „Mein Termin“ und greift nicht heimlich wieder auf den ursprünglichen Titel zurück. Ort, Uhrzeit und Anbieter bleiben über ihre vorhandene Auswahl unabhängig davon wählbar. Der Titel erscheint in PDF, PDF-Dokumenteigenschaften, Vorschau und HTML-Druckdatei. Dateinamen bleiben allgemein und enthalten den Termintitel nicht zusätzlich.

Der automatische Titel ist durch den ausdrücklichen Nutzerwunsch autorisiert. Die allgemeine Aussage aus früheren Records, dass bei abgewählten Termindaten auch jeder Termintitel fehlt, gilt für die neue, sichtbar vorbelegte Drucküberschrift nicht mehr. Die übrigen Termindaten bleiben tatsächlich ausgelassen. Freie Fragen, Beobachtungen und Messwerte werden weiterhin bewusst ausgewählt.

### PDF und Vorschau

- Die Überschrift beginnt ohne zusätzliche Marken-/Einleitungszeile. Herkunft und Seitenzählung stehen klein im Fußbereich.
- Schwangerschaftsstand und ET stehen gemeinsam in einem dezenten kompakten Block. Wenn das Termindatum schon im Kopf steht, wird es dort nicht nochmals als große Überschrift wiederholt.
- Messwerte stehen in einer Tabelle mit Messgröße, Wert und Erfassungsdatum, getrennt nach Körperwerten und Baby-Untersuchungswerten. Quellen sind weiterhin eigene Eingaben. Keine Hochrechnung und keine Änderung der bisherigen SSW-Berechnung.
- Bei Fragen entfallen die langen Erstellungs-/Statusfloskeln. Frage, notierte Antwort und bereits vereinbarte Schritte stehen im Vordergrund. Bei Befunden und sonstigen Notizen bleibt das Notizdatum erhalten.
- **„Schreibzeilen für Antworten und nächste Schritte“** ist standardmäßig eingeschaltet und abwählbar. Die kompakte Variante entfernt nur Schreibzeilen, niemals ausgewählte Fragen oder Antworten. Ohne vorbereitete Fragen und mit Schreibzeilen entsteht ein bewusst nutzbares Blatt für Fragen und Vereinbarungen.
- PDF-Blöcke werden vor dem Zeichnen mit der eingebetteten Schrift vermessen. Passt ein vollständiger Frageblock einschließlich Schreibraum auf eine frische Seite, bleibt er zusammen. Sehr lange Inhalte laufen mit Fortsetzungsangabe weiter. Listen erhalten einen hängenden Einzug.
- Die Vorschau und die HTML-Datei verwenden denselben projizierten Inhalt. HTML und PDF sind jeweils für ihr Ausgabeformat gesetzt; eine pixelgleiche Browser-Seiteneinteilung wird nicht behauptet.

### Kalender und Terminkarten

Die farbigen Vorsorgeflächen liegen als schmale transparente Bänder unten in den Zellen, damit Datum und SSW ruhiger lesbar bleiben. Die vorhandenen Trimester-Ränder bleiben erhalten. Feste Vorsorgefenster stehen direkt in einer kurzen Legende. Offene Untersuchungsmöglichkeiten mit Beginn im Monat liegen unter „Weitere Möglichkeiten ab diesem Monat“. Bedingungen und Quellen bleiben in den Tageshinweisen erhalten. Es werden keine medizinischen Empfehlungen oder Zeitfenster verändert.

„Frage / Notiz“ ist direkt in der eigenen Terminkarte erreichbar. Archivieren bleibt unter weiteren Aktionen. Damit erfordert das häufige Ergänzen einer Frage kein vorheriges Aufklappen des Aktionsmenüs.

### Architektur und Offline-Betrieb

`appointment-report.js` enthält die Inhaltsdarstellung und die CSS-Quelle der Druckdatei. Der Build ergänzt die statische App-CSS aus derselben Quelle für die Vorschau. Die strenge App-CSP bleibt unverändert; es werden keine dynamischen Inline-Stylesheets oder externen Schrift-/PDF-Dienste benötigt. Die neue Datei wird offline mitgesichert. Datenformat und Speicherung eigener Gesundheitsdaten ändern sich nicht.

## Erwogene Alternativen

- Den Titel weiterhin an die vollständigen Terminmetadaten zu koppeln würde den beobachteten Fehler erhalten.
- Alle Terminmetadaten automatisch freizugeben würde die Datenauswahl unnötig erweitern.
- Kleinere Schrift und weniger Zeilenabstand allein würden die Informationshierarchie und ungünstige Seitenumbrüche nicht beheben.
- Alle Inhalte zwanghaft auf eine Seite zu pressen würde den handschriftlichen Platz entwerten. Stattdessen gibt es eine kompakte Variante und eine Variante mit Schreibraum.

## Folgen und Grenzen

Die automatisch vorbelegte Überschrift ist eine sichtbare personenbezogene Angabe im Ausdruck und kann entfernt werden. Ein langer Termin oder große Fragen-/Messwertmengen benötigen weiterhin mehrere Seiten. Schriftzeichen außerhalb der eingebetteten Schrift führen wie bisher zu einer klaren Meldung mit HTML-Alternative, statt unbemerkt zu verschwinden. Vor der Weitergabe bleibt die Vorschau maßgeblich für die gewählte Auswahl.

## Verifikation

- Modell-/Dateitests für einen unabhängig ausgewählten Titel, HTML-Escaping, PDF-Dokumenttitel, ausdrückliche Titelentfernung ohne Rückgriff auf das Original sowie kompakte Ausgabe ohne Verlust ausgewählter Antworten.
- Vorhandene Tests für Datenprojektion, Terminstand, lange Inhalte, eingebettete Schrift, Unicode-Fehlermeldung und Offline-Dateien bleiben erhalten.
- Lokale synthetische Ausdrucke mit Status, gemischten Messwerten, Fragen, Antworten und freien Schreibflächen erzeugt. Kompakte, leere und mehrseitige Varianten gerendert und als Bilder geprüft.

- `npm test`: **252 Tests bestanden**. `npm run build`: statischer Build erfolgreich erstellt.
- Isolierter mobiler Chromium-Browser mit synthetischen Daten: Termintitel bei abgewählten Metadaten vorbelegt, eigene Überschrift in Vorschau und Export, ausdrückliche Titelentfernung, abwählbare Schreibzeilen, direkte Kalenderbearbeitung und Frageerfassung geprüft. Ansichten mit 320 / 390 / 430 / 1280 CSS-Pixeln ohne horizontalen Seitenüberlauf im geprüften Ablauf.
- Echter Offline-Neustart aus dem Service-Worker-Cache mit anschließendem PDF-Download einschließlich Termintitel, Kontext und bewusst ausgewählten Messwerten erfolgreich. Keine JavaScript- oder CSP-Fehler im abgeschlossenen Browserablauf.
- Neueste PDF-Dateien gerendert und als Bilder geprüft: kompakter Testbericht eine Seite, gleiche Auswahl mit Schreibraum zwei Seiten, leeres Fragenblatt eine Seite, lange synthetische Fragen drei Seiten. Alle Seiten auf abgeschnittenen Text, Einzüge, Tabellen, Antwortzeilen und Fortsetzungen kontrolliert. Core Graphics / PDFKit dienten wie in AgDR-0056 als lokale Render- und Textprüfung.

Die physischen iOS-/Android-Datei- und Druckwege sowie die Nutzerabnahme bleiben offen. Keine Veröffentlichung vorgenommen.

## Quellen

- [Vorherige Entscheidung und unveränderte Berechnungsgrundlage](0056-kompakter-kalender-terminaktionen-und-pdf-stand.md)
- [Ausgewählter Kontext](../../src/appointment-context.js)
- [Gemeinsamer Druckinhalt](../../src/appointment-report.js)
- [Messung und Seiteneinteilung](../../src/appointment-pdf.js)
- [Tests der geschützten Ausgabe](../../tests/appointment-pdf.test.js)
