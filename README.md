# Heizungssteuerung für Home Assistant (Buderus/Bosch mit EMS-ESP)

Von **Marios Technikstube**. Eine lernende Heizungssteuerung samt Visualisierung und Wärmepumpen-Vergleich für Gasthermen am EMS-Bus (Buderus Logamax plus GB172 mit Regler RC310, getestet nur damit).

> ## ⚠️ Wichtig vor dem Einschalten
> Einige Automationen **schreiben aktiv in deine Heizung** (maximale Leistung, Taktschutz, Heizkurve, Betriebsart, Heizbetrieb an/aus).
> Die Nutzung geschieht auf **eigene Gefahr**, es gibt keine Gewähr (siehe `LICENSE`).
> Gehe so vor: erst alles einbinden, **Hauptschalter `input_boolean.heizautomatik` AUS lassen**, prüfen, ob alle Sensoren Werte liefern, und erst dann den Schalter testweise einschalten. Solange er aus ist, steuert nichts die Therme.
> Notiere dir vorher deine Werte am Regler, damit du alles zurückstellen kannst.

> ## ❄️ Hauptschalter AUS heißt: Die Heizung ist AUS
> Schaltest du `input_boolean.heizautomatik` wieder **aus**, wird auch der **Heizbetrieb der Therme ausgeschaltet** (`switch.boiler_heating_activated`). Das Haus wird dann nicht mehr geheizt, nur der Frostschutz der Therme bleibt aktiv.
> Willst du ohne die Automatik weiterheizen, schalte `switch.boiler_heating_activated` danach selbst wieder ein.
> **Diese Werte bleiben so, wie die Automatik sie zuletzt gesetzt hat:** maximale Heizleistung, Antipendelzeit (Sperrzeit), Ausschaltdifferenz, Pumpenleistung, Heizkurve und Solltemperatur. Stelle sie bei Bedarf von Hand auf deine notierten Werte zurück. Beim Ausschalten erinnert dich eine Meldung in Home Assistant daran.

## Was ist drin?

| Ordner/Datei | Inhalt |
|---|---|
| `packages/heizung_1_helfer.yaml` | Eingabe-Helfer, Zähler, Tagesverbrauch |
| `packages/heizung_2_sensoren.yaml` | Template-Sensoren (Gastank, Heizlast, Takt, Kosten, Wärmepumpen-Vergleich) |
| `packages/heizung_3_automationen.yaml` | 11 Automationen (lernen, steuern, verbuchen, Tagesabschluss) |
| `dashboard/heizzentrale-card.js` | Karte `custom:heizzentrale-card` |
| `dashboard/heizzentrale-karte-beispiel.yaml` | Beispiel-Konfiguration der Karte |
| `dashboard/heizungsverwaltung-card.js` | Große Übersichtsseite `custom:heizungsverwaltung-grid-card` (Gastank, Daten, RC310-Bedienung, Warmwasserspeicher, Heizkreis, Kosten) |
| `dashboard/heizungsverwaltung-karte-beispiel.yaml` | Beispiel-Konfiguration dazu |
| `dashboard/images/` | Die 7 Bilder der Übersichtsseite plus `flame.gif` (ohne Marken und Logos) |
| `docs/ENTITAETEN.md` | Welche Entitäten von deiner Hardware kommen und ersetzt werden müssen |
| `docs/STARTWERTE.md` | Werte, die du einmal eintragen musst |
| `docs/HARDWARE-EMS-ESP.md` | Wie die Therme in Home Assistant kommt |
| `CHANGELOG.md` | Was sich in welcher Version geändert hat |

## Einbauen in 7 Schritten

1. **Therme anbinden** (EMS-ESP, siehe `docs/HARDWARE-EMS-ESP.md`). Ohne diese Entitäten funktioniert nichts.
2. In `configuration.yaml` aktivieren, falls noch nicht vorhanden:
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
3. Den Ordner `packages` in dein `/config` kopieren.
4. **Entitäten zuordnen:** `docs/ENTITAETEN.md` durchgehen und abweichende Namen per Suchen/Ersetzen in den drei Paketdateien anpassen.
5. Konfiguration prüfen und neu starten (Entwicklerwerkzeuge -> YAML -> Konfiguration prüfen).
6. **Startwerte** setzen (`docs/STARTWERTE.md`), **bevor** du den Hauptschalter einschaltest. Ohne Eintrag stehen alle Zahlen auf ihrem Minimum, die Solltemperatur zum Beispiel auf 16 °C.
7. **Karte:** `dashboard/heizzentrale-card.js` nach `/config/www/heizzentrale/` kopieren, unter Einstellungen -> Dashboards -> Ressourcen die URL `/local/heizzentrale/heizzentrale-card.js` als **JavaScript-Modul** eintragen. Dann eine Karte vom Typ `custom:heizzentrale-card` anlegen (Beispiel: `dashboard/heizzentrale-karte-beispiel.yaml`).

## Heizungsverwaltung (Übersichtsseite)

1. `dashboard/heizungsverwaltung-card.js` nach `/config/www/heizungsverwaltung/` kopieren und unter Ressourcen die URL `/local/heizungsverwaltung/heizungsverwaltung-card.js` als **JavaScript-Modul** eintragen.
2. Die 7 Bilder (`tank.webp`, `clean.webp`, `atlas.webp`, `mask.webp`, `wv.webp`, `meter.webp`, `boiler.webp`) in denselben Ordner legen. Sie liegen bereits im Ordner `dashboard/images/` (zusammen mit der optionalen `flame.gif`). Kopiere den ganzen Ordner nach `/config/www/heizungsverwaltung/`.
3. Neue Ansicht vom Typ **Panel (1 Karte)** anlegen, darin `type: custom:heizungsverwaltung-grid-card` (Beispiel: `dashboard/heizungsverwaltung-karte-beispiel.yaml`).
4. Die Bedieneinheit (RC310) in der Karte **kann in die Heizung schreiben**. Zum Ausprobieren `rc310: {read_only: true}` setzen.
5. Deine Heizkörper (genau 7 Einträge) trägst du in der Liste `ROOMS` in der Datei ein oder setzt `window.HZ_ROOMS` vor dem Laden. Die Entitäten der Karten stehen am Ende von `docs/ENTITAETEN.md`.
6. Das Feld "20 %-Marke" bleibt leer ("–"), weil die Gastank-Prognose nicht im Paket ist.

## Nur lesen oder auch steuern?

Nur lesend (schreiben nur in Helfer): Wetterprognose, Heizzyklen, Heizlast, Wärmepumpen-Simulation, Tagesabschluss, Sensoren und Karte.
Steuernd: Start/Stopp, Werte übertragen, Nachtabsenkung, RC310 übernimmt Solltemperatur, Taktschutz, Heizkurve lernt. Diese wirken erst bei eingeschaltetem Hauptschalter.

## Heizlast: Tage mit Klimaanlage oder Kaminofen

Die Heizlast wird aus der Wärme berechnet, die die **Therme** pro Tag liefert. Heizt an einem Tag noch etwas anderes mit, fällt sie zu niedrig aus, und die empfohlene Wärmepumpe wird zu klein. Solche Tage werden deshalb ausgelassen:

- **Klimaanlage:** Hast du einen Zähler dafür, nenne den Tagesverbrauch `sensor.klimaanlage_energie_heute` (kWh, zum Beispiel ein Verbrauchszähler-Helfer mit täglichem Zyklus) oder ersetze den Namen in `heizung_3_automationen.yaml`. Ab 0,5 kWh zählt der Tag nicht. Liegt der Standby-Verbrauch deiner Anlage höher, erhöhe die Grenze.
- **Kaminofen, Heizlüfter oder kein Zähler:** Schalte an dem Tag `input_boolean.zusatzheizung_heute` ein. Er geht um 23:58 Uhr von selbst wieder aus.

Tage, die schon falsch eingerechnet sind, lassen sich nicht einzeln entfernen. Setze dafür `heizlast_tage` und alle fünf `heizlast_summe_...` auf 0, dann beginnt die Auswertung neu.

## Wie genau ist die Wärmepumpen-Simulation?

Sie rechnet mit einem einfachen Modell (Gütegrad 0,45, Abtauverlust 10 %) und ist eher vorsichtig. Zum Vergleich: Das Fraunhofer ISE hat im Projekt [WP-QS im Bestand](https://www.ise.fraunhofer.de/de/forschungsprojekte/wp-qs-im-bestand.html) bei Luft/Wasser-Wärmepumpen in Bestandsgebäuden im Mittel eine Jahresarbeitszahl von 3,4 gemessen. Aussagekräftig ist der Wert der Simulation erst nach einem vollen Jahr. Anschaffung, Förderung, Tankmiete und Schornsteinfeger sind im Kostenvergleich pro kWh nicht enthalten.

## Eigene Fotos

In der Karte sind Platzhalter statt Produktfotos. Eigene Fotos kannst du in `heizzentrale-card.js` und `heizungsverwaltung-card.js` bei den `<image href=...>`/`IMG`-Einträgen einsetzen. Bei der Heizzentrale sind es vier `<image href=...>`-Einträge.

## Nicht enthalten

Die Gastank-Prognose (enthält persönliche Anpassungen), Wochen-, Monats- und Jahresabschluss im Kalender, alle anderen Projekte.

## Lizenz

MIT, siehe `LICENSE`. Fragen gern als Kommentar unter dem Video.
