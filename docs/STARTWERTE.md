# Startwerte der Helfer

Welche Werte du eintragen musst, steht **unter der Tabelle**. Du findest die Helfer unter Einstellungen -> Geräte & Dienste -> Helfer. Viele werden danach von den Automationen selbst gelernt. Ohne `initial` bleiben gelernte Werte nach einem Neustart erhalten.

| Helfer | Name | Einheit | Bereich |
|---|---|---|---|
| `input_number.abschluss_basis_tag_gas` | Abschluss Basis Tag Gas | EUR | 0 bis 100000 |
| `input_number.abschluss_basis_tag_wp_mit_pv` | Abschluss Basis Tag WP mit PV | EUR | 0 bis 100000 |
| `input_number.abschluss_basis_tag_wp_ohne_pv` | Abschluss Basis Tag WP ohne PV | EUR | 0 bis 100000 |
| `input_number.gas_brennwert` | Gas Brennwert | kWh/m³ | 5 bis 35 |
| `input_number.gas_zustandszahl` | Gas Zustandszahl |  | 0.8 bis 1.1 |
| `input_number.gaspreis` | Gaspreis | ct/kWh | 5 bis 30 |
| `input_number.gastank_ablesung_prozent` | Gastank Ablesung Prozent | % | 0 bis 100 |
| `input_number.gastank_ablesung_zahlerstand` | Gastank Ablesung Zählerstand | m³ | 0 bis 1000000 |
| `input_number.gastank_fullgrenze` | Gastank Füllgrenze | % | 70 bis 95 |
| `input_number.gastank_m3_je_liter` | Gastank m3 je Liter | m³/L | 0.2 bis 0.3 |
| `input_number.heizkurve_auslegung` | Heizkurve Auslegung | °C | 35 bis 55 |
| `input_number.heizkurve_fusspunkt` | Heizkurve Fußpunkt | °C | 25 bis 42 |
| `input_number.heizlast_je_kelvin` | Heizlast je Kelvin | kWh/K | 1 bis 8 |
| `input_number.heizlast_summe_x` | Heizlast Summe X |  | -1000000000 bis 1000000000 |
| `input_number.heizlast_summe_xx` | Heizlast Summe XX |  | -1000000000 bis 1000000000 |
| `input_number.heizlast_summe_xy` | Heizlast Summe XY |  | -1000000000 bis 1000000000 |
| `input_number.heizlast_summe_y` | Heizlast Summe Y |  | -1000000000 bis 1000000000 |
| `input_number.heizlast_summe_yy` | Heizlast Summe YY |  | -1000000000 bis 1000000000 |
| `input_number.heizlast_tage` | Heizlast Tage |  | 0 bis 100000 |
| `input_number.heizung_absenktemperatur` | Heizung Absenktemperatur | °C | 15 bis 20 |
| `input_number.heizung_solltemperatur` | Heizung Solltemperatur | °C | 16 bis 24 |
| `input_number.heizzyklen_zahlerstand_therme` | Heizzyklen Zählerstand Therme |  | 0 bis 10000000 |
| `input_number.strompreis` | Strompreis | ct/kWh | 5 bis 60 |
| `input_number.taktschutz_antipendelzeit` | Taktschutz Antipendelzeit | min | 15 bis 60 |
| `input_number.taktschutz_ausschaltdifferenz` | Taktschutz Ausschaltdifferenz | K | 4 bis 10 |
| `input_number.taktschutz_laufzeit_basis` | Taktschutz Laufzeit Basis | min | 0 bis 100000000 |
| `input_number.taktschutz_laufzeit_je_start` | Taktschutz Laufzeit je Start | min | 0 bis 10000 |
| `input_number.taktschutz_pumpe_max` | Taktschutz Pumpe max | % | 50 bis 100 |
| `input_number.taktschutz_starts_basis` | Taktschutz Starts Basis |  | 0 bis 10000000 |
| `input_number.therme_heizleistung_max` | Therme Heizleistung max | kW | 8 bis 24 |
| `input_number.warmwasser_warme_tagesmittel` | Warmwasser Wärme Tagesmittel | kWh | 0 bis 100 |
| `input_number.wetterprognose_bewolkung_6h` | Wetterprognose Bewölkung 6h | % | 0 bis 100 |
| `input_number.wetterprognose_niederschlag_6h` | Wetterprognose Niederschlag 6h | mm | 0 bis 500 |
| `input_number.wetterprognose_temperatur_6h` | Wetterprognose Temperatur 6h | °C | -40 bis 50 |
| `input_number.wetterprognose_wind_6h` | Wetterprognose Wind 6h | km/h | 0 bis 250 |
| `input_number.wp_sim_gaszahler_gebucht` | WP-Sim Gaszähler gebucht | m³ | 0 bis 1000000 |
| `input_number.wp_sim_heizung_gas_ct` | WP Sim Heizung Gas ct | ct | 0 bis 10000000 |
| `input_number.wp_sim_heizung_gas_kwh` | WP Sim Heizung Gas kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_heizung_strom_ct_mit_pv` | WP Sim Heizung Strom ct mit PV | ct | 0 bis 10000000 |
| `input_number.wp_sim_heizung_strom_ct_ohne_pv` | WP Sim Heizung Strom ct ohne PV | ct | 0 bis 10000000 |
| `input_number.wp_sim_heizung_strom_kwh` | WP Sim Heizung Strom kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_heizung_warme_kwh` | WP Sim Heizung Wärme kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_gas_ct` | WP Sim Warmwasser Gas ct | ct | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_gas_kwh` | WP Sim Warmwasser Gas kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_strom_ct_mit_pv` | WP Sim Warmwasser Strom ct mit PV | ct | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_strom_ct_ohne_pv` | WP Sim Warmwasser Strom ct ohne PV | ct | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_strom_kwh` | WP Sim Warmwasser Strom kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_warmwasser_warme_kwh` | WP Sim Warmwasser Wärme kWh | kWh | 0 bis 10000000 |
| `input_number.wp_sim_zahler_einspeisung` | WP Sim Zähler Einspeisung | kWh | 0 bis 10000000 |
| `input_number.wp_sim_zahler_heizung` | WP Sim Zähler Heizung | kWh | 0 bis 10000000 |
| `input_number.wp_sim_zahler_warmwasser` | WP Sim Zähler Warmwasser | kWh | 0 bis 10000000 |
| `input_number.gastank_volumen` | Gastank Volumen | L | 500 bis 10000 |
| `input_number.therme_nennleistung` | Therme Nennleistung | kW | 5 bis 60 |
| `input_number.heizlast_normaussentemperatur_c` | Heizlast Normaußentemperatur | °C | -30 bis 0 |
| `input_number.brennerstarts_ww_basis` | Brennerstarts Warmwasser Basis |  | 0 bis 100000000 |

## Unbedingt selbst setzen, bevor du die Heizautomatik einschaltest

Ein Zahlen-Helfer ohne Eintrag steht in Home Assistant auf seinem **Minimum**, nicht auf einem sinnvollen Wert. Ohne deine Eingabe gingen 16 °C Solltemperatur an die Heizung.

**1. Diese Werte gehen an die Therme.** Nimm im Zweifel den Wert, der heute an deinem Regler steht.

| Helfer | Steht ohne Eintrag auf | Beispiel (meine Anlage) |
|---|---|---|
| `input_number.heizung_solltemperatur` | 16 °C | 20 °C |
| `input_number.heizung_absenktemperatur` | 15 °C | 18 °C |
| `input_number.heizkurve_fusspunkt` | 25 °C | 38 °C |
| `input_number.heizkurve_auslegung` | 35 °C | 42,5 °C |
| `input_number.therme_heizleistung_max` | 8 kW | 8 kW |
| `input_number.taktschutz_antipendelzeit` | 15 min | 30 min |
| `input_number.taktschutz_ausschaltdifferenz` | 4 K | 10 K |
| `input_number.taktschutz_pumpe_max` | 50 % | 80 % zum Anfang |

Sicherung: Stehen Solltemperatur oder Heizkurve (Fußpunkt und Auslegung) noch auf dem Minimum, startet die Heizautomatik nicht. Sie zeigt eine Meldung und schickt nichts an die Therme. Die übrigen Werte prüft sie nicht.

Die Umrechnung der Heizleistung in Prozent (8 kW = 36 %, 24 kW = 100 %) passt zur Logamax plus GB172 mit 24 kW. Hat deine Therme eine andere Leistung, passe die Formel in `heizung_3_automationen.yaml` an (zweimal, Suche nach `therme_heizleistung_max`).

**2. Diese Werte brauchen die Berechnungen**

| Helfer | Woher |
|---|---|
| `gaspreis`, `gas_brennwert`, `gas_zustandszahl` | Gasrechnung |
| `strompreis` | Stromrechnung |
| `therme_nennleistung` | kW laut Typenschild |
| `heizlast_normaussentemperatur_c` | Normaußentemperatur deines Ortes |
| `gastank_volumen`, `gastank_fullgrenze`, `gastank_m3_je_liter` | nur bei Flüssiggas: Liter, meist 85 %, 0,2535 m³/L |
| `gastank_ablesung_prozent`, `gastank_ablesung_zahlerstand` | nur bei Flüssiggas: Anzeige am Tank und Gaszähler, gleichzeitig abgelesen |
| `brennerstarts_ww_basis` | 0 lassen, wenn du bei null anfängst |

**3. Nachtabsenkung:** `input_datetime.heizung_nachtabsenkung_beginn` und `_ende` eintragen und erst danach `input_boolean.heizung_nachtabsenkung_automatik` einschalten.

## Nicht anfassen

`abschluss_basis_...`, `heizlast_...` (Summen und Tage), `taktschutz_..._basis`, `taktschutz_laufzeit_je_start`, `wetterprognose_...`, `wp_sim_...` und `heizzyklen_...` füllen die Automationen selbst. Lass sie beim ersten Einrichten auf 0: Die erste Buchung übernimmt den Stand deiner Zähler als Startpunkt.
