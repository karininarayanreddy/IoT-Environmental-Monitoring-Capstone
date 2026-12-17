# System Architecture

## 1. Overview

The IoT Environmental Monitoring System uses an ESP32 microcontroller and a DHT22 sensor to monitor temperature and humidity. Sensor readings are transmitted over Wi-Fi using MQTT and displayed on a real-time web dashboard.

## 2. System Architecture

```mermaid
flowchart TD
    A[DHT22 Sensor] -->|Temperature and Humidity| B[ESP32 DevKit V1]
    B -->|Wi-Fi| C[HiveMQ MQTT Broker]
    C -->|MQTT over WebSockets| D[Web Dashboard]
    D --> E[Temperature Display]
    D --> F[Humidity Display]
    D --> G[Live Charts]
    B --> H[20-Reading RAM Buffer]
    H -->|Reconnect and Publish| C
```

## 3. Hardware

- ESP32 DevKit V1
- DHT22 temperature and humidity sensor

### Pin Connections

| ESP32 | DHT22 |
|---|---|
| 3V3 | VCC |
| GPIO 15 | DATA |
| GND | GND |

## 4. Communication

- Wi-Fi connectivity using the ESP32.
- MQTT communication using HiveMQ.
- MQTT over WebSockets for browser dashboard connectivity.
- JSON-formatted sensor readings.

## 5. Data Handling

The firmware samples the sensor every two seconds. If MQTT connectivity is unavailable, readings are temporarily stored in a circular buffer in RAM. Once connectivity returns, buffered readings are published.

The buffer holds up to 20 readings. It is volatile and does not survive power loss or device restart.

## 6. Dashboard

The browser dashboard displays:
- Live temperature.
- Live humidity.
- Device connection status.
- Last update time.
- Temperature and humidity charts.

## 7. Reliability and Security

The firmware includes Wi-Fi and MQTT reconnection attempts and temporary offline buffering.

The demonstration uses a public MQTT broker without authentication. A production deployment should use an authenticated broker, TLS encryption, and secure credential provisioning.
