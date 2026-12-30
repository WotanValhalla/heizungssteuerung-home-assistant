# Entitäten zuordnen

Diese Entitäten kommen **nicht** aus dem Paket, sondern von deiner Hardware oder deinen Integrationen.
Heißen sie bei dir anders, ersetze sie in den Dateien unter `packages/` mit "Suchen und Ersetzen"
(zum Beispiel im Editor deiner Wahl, über alle drei Dateien). Alles, was nicht in dieser Liste steht,
legt das Paket selbst an.

Tipp: Bei einer Therme mit EMS-ESP heißen die Entitäten meist genauso (`boiler_...`, `thermostat_hc1_...`).
Du siehst deine Namen unter Einstellungen -> Geräte & Dienste -> Entitäten.

## EMS-ESP Therme (boiler)

| Entität im Paket | Dein Name |
|---|---|
| `binary_sensor.boiler_dhw_3_way_valve_active` | |
| `binary_sensor.boiler_dhw_charging` | |
| `binary_sensor.boiler_gas` | |
| `binary_sensor.boiler_heating_active` | |
| `binary_sensor.boiler_heating_pump` | |
| `binary_sensor.boiler_tapwater_active` | |
| `number.boiler_boiler_pump_max_power` | |
| `number.boiler_burner_max_power` | |
| `number.boiler_burner_min_period` | |
| `number.boiler_hysteresis_off_temperature` | |
| `sensor.boiler_burner_current_power` | |
| `sensor.boiler_burner_starts_heating` | |
| `sensor.boiler_current_flow_temperature` | |
| `sensor.boiler_dhw_current_intern_temperature` | |
| `sensor.boiler_dhw_current_tap_water_flow` | |
| `sensor.boiler_dhw_energy` | |
| `sensor.boiler_dhw_starts` | |
| `sensor.boiler_energy_heating` | |
| `sensor.boiler_heating_pump_modulation` | |
| `sensor.boiler_outside_temperature` | |
| `sensor.boiler_total_heat_operating_time` | |
| `switch.boiler_dhw_circulation_active` | |
| `switch.boiler_heating_activated` | |

## EMS-ESP Regler RC310 (thermostat)

| Entität im Paket | Dein Name |
|---|---|
| `climate.thermostat_hc1` | |
| `number.thermostat_dhw_set_temperature` | |
| `number.thermostat_hc1_base_flow_temperature` | |
| `number.thermostat_hc1_comfort_temperature` | |
| `number.thermostat_hc1_design_temperature` | |
| `number.thermostat_hc1_manual_temperature` | |
| `number.thermostat_hc1_max_flow_temperature` | |
| `number.thermostat_hc1_offset_temperature` | |
| `number.thermostat_minimal_external_temperature` | |
| `select.thermostat_hc1_control_mode` | |
| `select.thermostat_hc1_operating_mode` | |
| `sensor.thermostat_damped_outdoor_temperature` | |
| `sensor.thermostat_hc1_current_room_temperature` | |
| `switch.thermostat_dhw_charge` | |

## Heizkörper-Thermostate (Zigbee)

| Entität im Paket | Dein Name |
|---|---|
| `climate.thermostat_arbeitszimmer_typ_33` | |
| `climate.thermostat_badezimmer_typ_22` | |
| `climate.thermostat_keller_typ_22` | |
| `climate.thermostat_kuche_typ_22` | |
| `climate.thermostat_schlafzimmer_typ_22` | |
| `climate.thermostat_schlafzimmer_typ_33` | |
| `climate.thermostat_wohnzimmer_typ_33` | |

## Raumsensoren

| Entität im Paket | Dein Name |
|---|---|
| `sensor.humidity_arbeitszimmer_temperature` | |
| `sensor.humidity_badezimmer_temperature` | |
| `sensor.humidity_keller_temperature` | |
| `sensor.humidity_kuche_temperature` | |
| `sensor.humidity_schlafzimmer_temperature` | |

## Gaszähler (eigener Leser)

| Entität im Paket | Dein Name |
|---|---|
| `sensor.gasleser_realtime_gas_flow` | |
| `sensor.gasleser_total_gas_consumption` | |

## Sonstiges

| Entität im Paket | Dein Name |
|---|---|
| `sun.sun` | |
| `weather.forecast_home` | |

## Hinweise

- `sensor.gasleser_*`: Das ist ein selbstgebauter Gaszähler-Leser. Hast du einen anderen Gaszähler, ersetze die Namen durch deinen Zähler (Gesamtstand in m³, Tagesverbrauch, Durchfluss).
- `weather.forecast_home` ist die Wetter-Integration "Met.no" (Home Assistant Standard). Eine andere Wetter-Entität geht, sie muss Prognosen liefern.
- `sensor.klimaanlage_energie_heute` (optional): Tagesverbrauch einer Klimaanlage in kWh. Ab 0,5 kWh zählt der Tag nicht für die Heizlast. Ohne Klimaanlage musst du nichts tun.
- Die Wärmepumpen-Simulation rechnet optional mit einem Einspeisezähler (`sensor.stromkasten_shelly_pro_3em_v2_energieeinspeisung`). Ohne Photovoltaik diese Zeile durch einen Sensor ersetzen, der immer 0 liefert, oder die Automation "Wärmepumpen-Simulation" auslassen.
- Die Heizkörper-Liste (`rooms`) der Karte pflegst du in der Karten-Konfiguration, siehe `dashboard/heizzentrale-karte-beispiel.yaml`.

## Zusätzlich für die Heizungsverwaltungs-Karte

Diese Entitäten braucht nur die Karte `heizungsverwaltung-grid-card` (vor allem die RC310-Bedieneinheit). Mit EMS-ESP heißen sie meist genauso.

| Entität in der Karte | Dein Name |
|---|---|
| `binary_sensor.thermostat_hc1_vacation_mode` | |
| `number.boiler_dhw_disinfection_temperature` | |
| `number.boiler_heating_temperature` | |
| `number.thermostat_dhw_charge_duration` | |
| `number.thermostat_dhw_disinfection_time` | |
| `number.thermostat_dhw_set_low_temperature` | |
| `number.thermostat_hc1_eco_temperature` | |
| `number.thermostat_hc1_reduction_threshold` | |
| `number.thermostat_hc1_room_influence` | |
| `number.thermostat_hc1_selected_room_temperature` | |
| `number.thermostat_hc1_summer_temperature` | |
| `number.thermostat_hc1_temporary_set_temperature_automode` | |
| `number.thermostat_internal_temperature_offset` | |
| `select.boiler_dhw_circulation_pump_mode` | |
| `select.boiler_dhw_comfort` | |
| `select.thermostat_dhw_circulation_pump_mode` | |
| `select.thermostat_dhw_disinfection_day` | |
| `select.thermostat_dhw_operating_mode` | |
| `select.thermostat_hc1_program` | |
| `select.thermostat_hc1_set_summer_mode` | |
| `sensor.boiler_burner_starts` | |
| `sensor.boiler_service_code` | |
| `sensor.boiler_service_code_number` | |
| `sensor.boiler_total_burner_operating_time` | |
| `sensor.heizung_rucklauf_temperatur_heizungs_rucklauf` | |
| `sensor.thermostat_error_code` | |
| `sensor.thermostat_hc1_mode_type` | |
| `sensor.thermostat_hc1_summer_mode` | |
| `sensor.thermostat_hc1_target_flow_temperature` | |
| `switch.boiler_dhw_activated` | |
