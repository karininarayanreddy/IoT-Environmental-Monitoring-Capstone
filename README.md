# IoT Environmental Monitoring System

An ESP32-based IoT environmental monitoring system that measures temperature and humidity using a DHT22 sensor, publishes sensor readings through MQTT, and displays real-time data on a browser-based dashboard.

The system uses HiveMQ as its MQTT broker and includes offline data buffering to improve reliability during temporary network interruptions.

## Project Overview

This project demonstrates an end-to-end IoT architecture involving embedded hardware, wireless communication, cloud-based messaging, and web-based data visualisation.

### Key Features

- Real-time temperature and humidity monitoring using DHT22.
- ESP32-based sensor acquisition and processing.
- Wi-Fi connectivity using the Wokwi simulation network.
- MQTT communication through the HiveMQ public broker.
- Browser-based dashboard with live sensor readings.
- Temperature and humidity history charts.
- Automatic Wi-Fi and MQTT reconnection attempts.
- Offline sensor-reading buffer with recovery and retransmission.
- Modular firmware and dashboard structure.

## System Architecture

```mermaid
flowchart TD
    A[DHT22 Sensor] --> B[ESP32]
    B --> C[Wi-Fi Connection]
    C --> D[HiveMQ MQTT Broker]
    D --> E[MQTT over WebSockets]
    E --> F[Web Dashboard]
    F --> G[Live Temperature and Humidity]
    F --> H[Sensor History Charts]
    B --> I[Offline Buffer]
    I --> D
```

## Hardware Components

| Component | Purpose |
|---|---|
| ESP32 DevKit V1 | Main microcontroller |
| DHT22 | Temperature and humidity sensing |
| Jumper wires | Circuit connections |

### Circuit Connections

| DHT22 Pin | ESP32 Connection |
|---|---|
| VCC | 3.3V |
| DATA | GPIO 15 |
| GND | GND |
| NC | Not connected |

## Software and Technologies

- **Embedded firmware:** Arduino framework for ESP32
- **Programming language:** C++
- **Sensor library:** DHTesp
- **MQTT library:** PubSubClient
- **MQTT broker:** HiveMQ
- **Dashboard:** HTML, CSS and JavaScript
- **MQTT browser client:** MQTT.js
- **Charts:** Chart.js
- **Simulation:** Wokwi
- **Development environment:** Visual Studio Code

## Communication Configuration

The ESP32 publishes sensor readings to the following MQTT topic:

```text
task04/esp32/environmental/7c91b2
```

**MQTT configuration:**

| Parameter | Configuration |
|---|---|
| Broker | broker.hivemq.com |
| ESP32 MQTT port | 1883 |
| Dashboard WebSocket port | 8884 |
| Dashboard protocol | WSS |
| Data format | JSON |
| Publishing interval | 2 seconds |

### Example Sensor Payload

```json
{
  "temperature_c": 24.00,
  "humidity_percent": 40.00,
  "uptime_ms": 2005
}
```

## Offline Buffering and Recovery

The firmware includes a circular buffer capable of storing up to 20 sensor readings in RAM when MQTT communication is temporarily unavailable.

The recovery mechanism:

1. Continues collecting sensor readings.
2. Stores readings when MQTT publishing is unavailable or earlier readings are pending.
3. Attempts to reconnect to the MQTT broker.
4. Publishes queued readings after reconnection.
5. Removes readings from the queue only after successful publication.

If the buffer becomes full, the oldest reading is discarded to accommodate a newer reading.

**Limitation:** The buffer uses volatile RAM. Stored readings are not retained if the ESP32 is restarted or loses power.

## Dashboard

The browser dashboard provides:

- MQTT connection status.
- Current temperature reading.
- Current relative humidity.
- Device activity status.
- Last received update time.
- Temperature history chart.
- Humidity history chart.

The dashboard subscribes to the same MQTT topic using a secure WebSocket connection.

### Running the Dashboard

1. Open the project folder in Visual Studio Code.
2. Open the `dashboard` folder.
3. Open `index.html`.
4. Start the dashboard using the VS Code Live Server extension.
5. Keep the ESP32 simulation running.
6. Wait for incoming MQTT messages.

The dashboard should display live sensor readings when the ESP32 publishes successfully.

## Project Structure

```text
Task04-IoT-Capstone/
│
├── firmware/
│   ├── sketch.ino
│   ├── diagram.json
│   └── libraries.txt
│
├── dashboard/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── docs/
│   └── system-architecture.md
│
├── screenshots/
│
├── .gitignore
│
└── README.md
```

## Testing and Validation

The following system behaviours were tested in the Wokwi simulation:

- DHT22 sensor readings.
- ESP32 Wi-Fi connectivity.
- MQTT broker connection.
- Successful sensor-data publication.
- Browser dashboard MQTT subscription.
- JSON message reception and parsing.
- Live temperature and humidity display.
- Offline buffering and buffered-message recovery.

The browser console was also used to verify incoming MQTT messages and successful dashboard updates.

## Power and Reliability Considerations

- The ESP32 is powered through the simulation environment during testing.
- The DHT22 operates from the ESP32 3.3V supply.
- Sensor acquisition and MQTT publishing use timed, non-blocking scheduling.
- Wi-Fi and MQTT reconnection attempts are handled independently.
- Offline readings are temporarily retained in RAM.

For a physical deployment, a regulated power supply, suitable decoupling, authenticated MQTT access, and secure credential provisioning should be implemented.

## Security Considerations

This demonstration uses the public HiveMQ broker without authentication. The topic is therefore publicly accessible and should not be used for sensitive data.

For production deployment:

- Use an authenticated MQTT broker.
- Use TLS-secured communication.
- Store credentials outside publicly shared firmware.
- Apply access controls and unique device credentials.

No private Wi-Fi or MQTT credentials are included in this repository.

## Future Improvements

- Persistent offline storage using non-volatile memory.
- Authenticated MQTT communication.
- Device-specific access control.
- Configurable sensor thresholds and alerts.
- Physical hardware deployment and power measurements.
- Additional environmental sensors.

## Conclusion

This project demonstrates a complete IoT monitoring workflow, from sensor acquisition on an ESP32 to MQTT-based communication and real-time browser visualisation.

It also explores reliability through automatic reconnection and offline buffering, providing a foundation for further development into a physical environmental monitoring system.

---

**Project Category:** Internet of Things (IoT)  
**Platform:** ESP32  
**Simulation Environment:** Wokwi
