# Änderungen

## Version 1.1 (30.12.2026)

Danke an René für die gründliche Durchsicht!

**Sicherheit**
- Die Heizautomatik startet nicht mehr, solange Solltemperatur oder Heizkurve auf dem Minimum stehen. Vorher gingen ohne Startwerte 16 °C an die Heizung.
- Beim Ausschalten der Heizautomatik erscheint eine Meldung, dass auch der Heizbetrieb der Therme aus ist und welche Werte stehen geblieben sind. Der Hinweis steht jetzt auch groß in der README.
- `docs/STARTWERTE.md` nennt alle Werte, die an die Therme gehen, samt Minimum und Beispiel.

**Fehler behoben**
- Wärmepumpen-Simulation: War ein Zähler von Therme oder Einspeisung beim Buchen nicht verfügbar, wurde 0 gespeichert und die nächste Buchung falsch aufgeteilt. Jetzt bleibt der alte Stand stehen und die Differenz wird nachgeholt.
- Wärmepumpen-Simulation: Bei Gaszählern über 500 m³ fing das Verbuchen nach der Neueinrichtung nie an, darunter wurde der ganze Zählerstand auf einmal gebucht. Jetzt wird der erste Stand als Startpunkt übernommen.
- "Kosten heute" und "Gespart heute": Die Automation, die um Mitternacht die Tagesbasis setzt, fehlte im Paket.
- Heizlast: Tage mit Klimaanlage (`sensor.klimaanlage_energie_heute`) oder anderer Zusatzheizung (`input_boolean.zusatzheizung_heute`) zählen nicht mehr mit.
- "Heizzyklen zählen" ließ sich in älteren Home-Assistant-Versionen nicht laden.

**Umstieg von der ersten Version**
1. Die drei Dateien in `packages/` ersetzen. Hast du Entitäten umbenannt, wiederhole das Suchen und Ersetzen aus `docs/ENTITAETEN.md`.
2. Konfiguration prüfen und Home Assistant neu starten. Deine eingetragenen und gelernten Werte bleiben erhalten.

## Version 1.0 (29.12.2026)

Erste Version.
