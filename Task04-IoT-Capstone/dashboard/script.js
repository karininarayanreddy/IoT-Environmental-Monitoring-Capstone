
"use strict";

// ============================================
// TASK 04 - IOT ENVIRONMENTAL MONITORING
// ESP32 + DHT22 + HIVEMQ
// ============================================

// MQTT configuration
const MQTT_BROKER = "wss://broker.hivemq.com:8884/mqtt";

const MQTT_TOPIC =
    "task04/esp32/environmental/7c91b2";

const CLIENT_ID =
    "Task04_Dashboard_" +
    Math.random().toString(16).substring(2, 10);

// Dashboard elements
const temperatureElement =
    document.getElementById("temperature");

const humidityElement =
    document.getElementById("humidity");

const statusElement =
    document.getElementById("connection-status");

const statusIndicator =
    document.getElementById("status-indicator");

const deviceStatusElement =
    document.getElementById("device-status");

const lastUpdateElement =
    document.getElementById("last-update");

// Validate required HTML elements
const requiredElements = [
    temperatureElement,
    humidityElement,
    statusElement,
    statusIndicator,
    deviceStatusElement,
    lastUpdateElement,
    document.getElementById("temperatureChart"),
    document.getElementById("humidityChart")
];

if (requiredElements.some(element => !element)) {
    throw new Error(
        "Dashboard HTML is missing one or more required elements."
    );
}

// Chart history
const MAX_POINTS = 20;

const timeLabels = [];
const temperatureValues = [];
const humidityValues = [];

let lastMessageTime = 0;

// ============================================
// CONNECTION STATUS
// ============================================

function updateConnectionStatus(state, message) {
    statusElement.textContent = message;

    statusIndicator.classList.remove(
        "connected",
        "connecting"
    );

    if (state === "connected") {
        statusIndicator.classList.add("connected");
    }

    if (state === "connecting") {
        statusIndicator.classList.add("connecting");
    }
}

// ============================================
// CHART CONFIGURATION
// ============================================

if (typeof Chart === "undefined") {
    throw new Error("Chart.js failed to load.");
}

const commonChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: {
        intersect: false,
        mode: "index"
    },
    plugins: {
        legend: {
            labels: {
                color: "#e5e7eb"
            }
        }
    },
    scales: {
        x: {
            ticks: {
                color: "#94a3b8",
                maxTicksLimit: 6
            },
            grid: {
                color: "#263449"
            }
        }
    }
};

const temperatureChart = new Chart(
    document.getElementById("temperatureChart"),
    {
        type: "line",
        data: {
            labels: timeLabels,
            datasets: [{
                label: "Temperature (°C)",
                data: temperatureValues,
                borderColor: "#38bdf8",
                backgroundColor: "rgba(56,189,248,0.12)",
                fill: true,
                tension: 0.3,
                pointRadius: 2
            }]
        },
        options: {
            ...commonChartOptions,
            scales: {
                ...commonChartOptions.scales,
                y: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "#263449" }
                }
            }
        }
    }
);

const humidityChart = new Chart(
    document.getElementById("humidityChart"),
    {
        type: "line",
        data: {
            labels: timeLabels,
            datasets: [{
                label: "Humidity (%)",
                data: humidityValues,
                borderColor: "#a78bfa",
                backgroundColor: "rgba(167,139,250,0.12)",
                fill: true,
                tension: 0.3,
                pointRadius: 2
            }]
        },
        options: {
            ...commonChartOptions,
            scales: {
                ...commonChartOptions.scales,
                y: {
                    min: 0,
                    max: 100,
                    ticks: { color: "#94a3b8" },
                    grid: { color: "#263449" }
                }
            }
        }
    }
);

// ============================================
// UPDATE DASHBOARD WITH SENSOR DATA
// ============================================

function updateDashboard(reading) {
    const temperature = Number(reading.temperature_c);
    const humidity = Number(reading.humidity_percent);

    if (
        !Number.isFinite(temperature) ||
        !Number.isFinite(humidity) ||
        humidity < 0 ||
        humidity > 100
    ) {
        console.error("Invalid sensor reading:", reading);
        return;
    }

    // Update live values
    temperatureElement.textContent =
        temperature.toFixed(1);

    humidityElement.textContent =
        humidity.toFixed(1);

    // Update device information
    deviceStatusElement.textContent = "Online";

    const now = new Date();

    lastUpdateElement.textContent =
        now.toLocaleTimeString();

    lastMessageTime = Date.now();

    // Add readings to graph
    const timeLabel = now.toLocaleTimeString();

    timeLabels.push(timeLabel);
    temperatureValues.push(temperature);
    humidityValues.push(humidity);

    // Limit graph history
    while (timeLabels.length > MAX_POINTS) {
        timeLabels.shift();
        temperatureValues.shift();
        humidityValues.shift();
    }

    // Refresh graphs
    temperatureChart.update("none");
    humidityChart.update("none");

    console.log("Dashboard updated:", reading);
}

// ============================================
// CHECK MQTT LIBRARY
// ============================================

if (
    typeof mqtt === "undefined" ||
    typeof mqtt.connect !== "function"
) {
    throw new Error(
        "MQTT.js failed to load. Check your internet connection and script tag."
    );
}

// ============================================
// CONNECT TO HIVEMQ
// ============================================

console.log("Starting IoT Dashboard...");
console.log("MQTT Broker:", MQTT_BROKER);
console.log("MQTT Topic:", MQTT_TOPIC);

updateConnectionStatus("connecting", "Connecting to MQTT...");

const client = mqtt.connect(MQTT_BROKER, {
    clientId: CLIENT_ID,
    clean: true,
    connectTimeout: 10000,
    reconnectPeriod: 3000,
    keepalive: 30
});

// ============================================
// CONNECTION EVENTS
// ============================================

client.on("connect", function () {
    console.log("Connected to HiveMQ!");

    updateConnectionStatus("connected", "MQTT Connected");

    // Subscribe to the ESP32 topic
    client.subscribe(
        MQTT_TOPIC,
        { qos: 0 },
        function (error, granted) {
            if (error) {
                console.error("Subscription failed:", error);
                return;
            }

            console.log(
                "Successfully subscribed:",
                MQTT_TOPIC,
                granted
            );
        }
    );
});

client.on("reconnect", function () {
    console.log("Reconnecting to HiveMQ...");

    updateConnectionStatus("connecting", "Reconnecting...");
});

client.on("offline", function () {
    console.warn("MQTT client is offline.");

    updateConnectionStatus("connecting", "MQTT Offline");
});

client.on("close", function () {
    console.warn("MQTT connection closed.");

    updateConnectionStatus("connecting", "Connection closed");
});

client.on("error", function (error) {
    console.error("MQTT connection error:", error);
});

// ============================================
// RECEIVE ESP32 SENSOR MESSAGES
// ============================================

client.on("message", function (topic, message) {
    console.log("MQTT message received on:", topic);

    // Ignore unrelated topics
    if (topic !== MQTT_TOPIC) {
        console.warn("Unexpected MQTT topic:", topic);
        return;
    }

    try {
        const payload = message.toString();

        console.log("Raw sensor payload:", payload);

        const reading = JSON.parse(payload);

        updateDashboard(reading);

    } catch (error) {
        console.error(
            "Unable to process sensor message:",
            error
        );
    }
});

// ============================================
// DEVICE STATUS MONITOR
// ============================================

setInterval(function () {
    if (
        lastMessageTime > 0 &&
        Date.now() - lastMessageTime > 8000
    ) {
        deviceStatusElement.textContent = "No recent data";
    }
}, 2000);

console.log("IoT Dashboard initialized successfully.");
