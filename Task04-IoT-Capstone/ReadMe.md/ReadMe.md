# IoT Environmental Monitoring Capstone

An ESP32-based IoT environmental monitoring system that measures temperature and humidity using a DHT22 sensor, publishes readings through MQTT, and displays live data on a web dashboard.

## Project Overview

This project demonstrates an end-to-end IoT monitoring system integrating embedded firmware, wireless communication, cloud-based messaging, and a browser-based dashboard.

The ESP32 collects environmental readings and transmits them to a HiveMQ MQTT broker over Wi-Fi. A web dashboard subscribes to the MQTT topic and visualizes incoming data in real time.

## Key Features

- Real-time temperature and humidity monitoring.
- ESP32-based wireless connectivity.
- MQTT communication using HiveMQ.
- Browser dashboard with live readings and charts.
- Automatic Wi-Fi and MQTT reconnection attempts.
- Temporary offline buffering of up to 20 readings in RAM.
- Buffered readings published after connectivity is restored.

## System Architecture

```text
DHT22 Sensor
     |
     v
ESP32 DevKit V1
     |
   Wi-Fi
     |
     v
HiveMQ MQTT Broker
     |
 MQTT over WebSockets
     |
     v
Web Dashboard
     |
     +---- Temperature Display
     +---- Humidity Display
     +---- Live Charts
```

See `docs/system-architecture.md` for the detailed architecture.

## Hardware Components

| Component | Purpose |
|---|---|
| ESP32 DevKit V1 | Main microcontroller |
| DHT22 | Temperature and humidity sensor |

### Circuit Connections

| ESP32 Pin | DHT22 Pin |
|---|---|
| 3V3 | VCC |
| GPIO 15 | DATA |
| GND | GND |

The circuit was developed and tested using Wokwi simulation.

## Software and Technologies

- Embedded C++ / Arduino framework
- ESP32
- DHTesp library
- PubSubClient library
- Wi-Fi
- MQTT
- HiveMQ
- HTML, CSS and JavaScript
- MQTT.js
- Chart.js
- Visual Studio Code
- Wokwi Simulator

## MQTT Configuration

**Broker:** `broker.hivemq.com`

**MQTT Port:** `1883`

**Dashboard WebSocket URL:** `wss://broker.hivemq.com:8884/mqtt`

**Topic:**
`task04/esp32/environmental/7c91b2`

### Sample JSON Payload

```json
{
  "temperature_c": 24.00,
  "humidity_percent": 40.00,
  "uptime_ms": 24322
}
```

## Offline Buffering and Recovery

The firmware temporarily stores sensor readings in a circular buffer when MQTT communication is unavailable.

- Buffer capacity: 20 readings.
- Oldest readings are overwritten when the buffer is full.
- Buffered readings are published after MQTT reconnection.
- A reading is removed from the buffer only after successful publication.

**Note:** The buffer uses volatile RAM. Stored readings are lost if the device restarts or loses power.

## Dashboard

The web dashboard provides:

- Live temperature readings.
- Live humidity readings.
- MQTT connection status.
- Device data status.
- Last received update.
- Temperature and humidity charts.

### Running the Dashboard

1. Open the project in Visual Studio Code.
2. Open the `dashboard` folder.
3. Install the Live Server extension if it is not already installed.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

The dashboard connects to the MQTT broker using MQTT over WebSockets.

## Project Structure

```text
IoT-Environmental-Monitoring-Capstone/
│
├── dashboard/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── firmware/
│   ├── sketch.ino
│   ├── diagram.json
│   └── libraries.txt
│
├── docs/
│   └── system-architecture.md
│
├── screenshots/
│
└── README.md
```

## Testing and Validation

The system was tested using Wokwi simulation and a browser-based dashboard.

Validation included:

1. DHT22 sensor readings through the ESP32.
2. Successful Wi-Fi connection.
3. Successful MQTT broker connection.
4. Periodic JSON sensor-data publication.
5. Browser MQTT subscription and message reception.
6. Live dashboard updates and chart visualization.
7. Offline buffering and recovery logic.

## Power and Reliability Considerations

The system uses the ESP32's Wi-Fi connectivity and periodic sensor sampling. For a physical deployment, stable regulated power, suitable sensor wiring, and reliable network connectivity are important.

The current demonstration uses simulated hardware and does not include physical power-consumption measurements.

## Security and Limitations

This demonstration uses a public, unauthenticated MQTT broker for testing and learning purposes.

For production deployment, the system should use:

- An authenticated MQTT broker.
- TLS-encrypted communication.
- Secure credential provisioning.
- Persistent storage if offline readings must survive power loss.

## Future Improvements

- Integration with a secured MQTT service.
- Persistent offline data storage.
- Mobile-friendly monitoring interface.
- Additional environmental sensors.
- Alert notifications for abnormal readings.
- Physical hardware deployment and power testing.

## Conclusion

This project demonstrates an end-to-end IoT environmental monitoring solution combining embedded systems, wireless communication, MQTT messaging, temporary offline buffering, and real-time web visualization.
