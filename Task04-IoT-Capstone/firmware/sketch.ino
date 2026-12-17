
#include <WiFi.h>
#include <DHTesp.h>
#include <PubSubClient.h>

// ==========================================
// TASK 04 - IOT ENVIRONMENTAL MONITORING
// OFFLINE BUFFERING AND RECOVERY
// ==========================================

// Sensor configuration
#define DHT_PIN 15

// Wi-Fi configuration
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";

// MQTT configuration
const char* MQTT_SERVER = "broker.hivemq.com";
const int MQTT_PORT = 1883;

const char* MQTT_TOPIC =
  "task04/esp32/environmental/7c91b2";

const char* CLIENT_ID =
  "Task04_ESP32_7c91b2";

// Timing intervals
const unsigned long SENSOR_INTERVAL = 2000;
const unsigned long WIFI_RETRY_INTERVAL = 10000;
const unsigned long MQTT_RETRY_INTERVAL = 5000;

// Buffer configuration
const int BUFFER_SIZE = 20;

// Sensor reading structure
struct SensorReading {
  float temperature;
  float humidity;
  unsigned long uptime;
};

// Circular buffer
SensorReading readings[BUFFER_SIZE];

int bufferHead = 0;
int bufferTail = 0;
int bufferCount = 0;

// Objects
DHTesp dht;
WiFiClient espClient;
PubSubClient mqtt(espClient);

// Timing variables
unsigned long lastSensorRead = 0;
unsigned long lastWiFiAttempt = 0;
unsigned long lastMQTTAttempt = 0;

// ==========================================
// BUFFER FUNCTIONS
// ==========================================

bool bufferIsEmpty() {
  return bufferCount == 0;
}

bool bufferIsFull() {
  return bufferCount == BUFFER_SIZE;
}

void addToBuffer(SensorReading reading) {

  if (bufferIsFull()) {
    Serial.println("Buffer full! Oldest reading discarded.");

    bufferHead = (bufferHead + 1) % BUFFER_SIZE;
    bufferCount--;
  }

  readings[bufferTail] = reading;

  bufferTail = (bufferTail + 1) % BUFFER_SIZE;
  bufferCount++;

  Serial.print("Reading stored. Buffer size: ");
  Serial.println(bufferCount);
}

SensorReading getFromBuffer() {

  SensorReading reading = readings[bufferHead];

  bufferHead = (bufferHead + 1) % BUFFER_SIZE;
  bufferCount--;

  return reading;
}

// ==========================================
// WIFI CONNECTION
// ==========================================

void connectWiFi() {

  Serial.println("Connecting to Wokwi Wi-Fi...");

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD, 6);

  lastWiFiAttempt = millis();
}

void maintainWiFi() {

  if (WiFi.status() == WL_CONNECTED) {
    return;
  }

  if (millis() - lastWiFiAttempt >= WIFI_RETRY_INTERVAL) {

    Serial.println("Retrying Wi-Fi...");

    WiFi.disconnect();
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD, 6);

    lastWiFiAttempt = millis();
  }
}

// ==========================================
// MQTT CONNECTION
// ==========================================

void maintainMQTT() {

  if (WiFi.status() != WL_CONNECTED || mqtt.connected()) {
    return;
  }

  if (millis() - lastMQTTAttempt >= MQTT_RETRY_INTERVAL) {

    Serial.println("Connecting to HiveMQ...");

    if (mqtt.connect(CLIENT_ID)) {

      Serial.println("MQTT connected!");

    } else {

      Serial.print("MQTT connection failed. State: ");
      Serial.println(mqtt.state());
    }

    lastMQTTAttempt = millis();
  }
}

// ==========================================
// PUBLISH SENSOR READING
// ==========================================

bool publishReading(SensorReading reading) {

  if (!mqtt.connected()) {
    return false;
  }

  char payload[128];

  snprintf(
    payload,
    sizeof(payload),
    "{\"temperature_c\":%.2f,\"humidity_percent\":%.2f,\"uptime_ms\":%lu}",
    reading.temperature,
    reading.humidity,
    reading.uptime
  );

  bool success = mqtt.publish(MQTT_TOPIC, payload);

  if (success) {

    Serial.print("MQTT published: ");
    Serial.println(payload);

  } else {

    Serial.println("MQTT publish failed!");
  }

  return success;
}

// ==========================================
// READ SENSOR AND HANDLE BUFFERING
// ==========================================

void readSensor() {

  TempAndHumidity data = dht.getTempAndHumidity();

  if (isnan(data.temperature) || isnan(data.humidity)) {

    Serial.println("Sensor reading failed!");
    return;
  }

  SensorReading reading;

  reading.temperature = data.temperature;
  reading.humidity = data.humidity;
  reading.uptime = millis();

  Serial.print("Temperature: ");
  Serial.print(reading.temperature);
  Serial.println(" C");

  Serial.print("Humidity: ");
  Serial.print(reading.humidity);
  Serial.println(" %");

  if (mqtt.connected() && bufferIsEmpty()) {

    if (!publishReading(reading)) {
      addToBuffer(reading);
    }

  } else {

    addToBuffer(reading);
  }

  Serial.println("--------------------------");
}

// ==========================================
// SEND STORED READINGS AFTER RECONNECTION
// ==========================================

void processBuffer() {

  if (!mqtt.connected() || bufferIsEmpty()) {
    return;
  }

  static unsigned long lastBufferPublish = 0;

  if (millis() - lastBufferPublish < 250) {
    return;
  }

  SensorReading reading = readings[bufferHead];

  if (publishReading(reading)) {

    // Remove only after successful publish
    getFromBuffer();

    Serial.print("Buffered reading delivered. Remaining: ");
    Serial.println(bufferCount);

    lastBufferPublish = millis();

  } else {

    Serial.println("Buffer delivery failed. Retaining reading.");
  }
}

// ==========================================
// SETUP
// ==========================================

void setup() {

  Serial.begin(115200);

  dht.setup(DHT_PIN, DHTesp::DHT22);

  mqtt.setServer(MQTT_SERVER, MQTT_PORT);
  mqtt.setKeepAlive(30);

  Serial.println();
  Serial.println("TASK 04 - IOT CAPSTONE");
  Serial.println("Environmental Monitoring");
  Serial.println("Offline Buffering Enabled");
  Serial.println("--------------------------");

  connectWiFi();
}

// ==========================================
// MAIN LOOP
// ==========================================

void loop() {

  maintainWiFi();
  maintainMQTT();

  if (mqtt.connected()) {
    mqtt.loop();
  }

  unsigned long currentTime = millis();

  // Read sensor periodically
  if (currentTime - lastSensorRead >= SENSOR_INTERVAL) {

    lastSensorRead = currentTime;

    readSensor();
  }

  // Deliver buffered readings
  processBuffer();
}
