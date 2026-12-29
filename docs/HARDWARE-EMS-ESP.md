# Therme mit EMS-ESP an Home Assistant anbinden

Kurzfassung. Die ausführliche, aktuelle Anleitung steht bei EMS-ESP: https://emsesp.github.io/docs/ und https://github.com/emsesp/EMS-ESP32

1. **Hardware:** Ein ESP32 mit Schnittstellenplatine für den EMS-Bus. Fertige Gateways gibt es bei BBQKees (https://bbqkees-electronics.nl), man kann die Schaltung auch selbst bauen.
2. **Firmware** auf den ESP32 laden, wie in der EMS-ESP-Anleitung beschrieben.
3. **Verkabeln** am EMS-Anschluss der Therme (Anschlussplan deiner Therme beachten, Strom vorher aus).
4. **WLAN** einrichten. Danach erreichst du die Oberfläche meist unter `http://ems-esp` oder `http://ems-esp.local`.
5. **MQTT** einrichten (Mosquitto-App in Home Assistant plus MQTT-Integration) und in EMS-ESP **MQTT Discovery** aktivieren. Dann erscheinen die Entitäten automatisch in Home Assistant.
6. Prüfe, ob Entitäten wie `sensor.boiler_current_flow_temperature` und `climate.thermostat_hc1` da sind. Falls nicht, nutze `docs/ENTITAETEN.md` zum Umbenennen.
