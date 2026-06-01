const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

let latestData = {
    temperature: 0,
    humidity: 0,
    motion: false,
    light: false,
    fan: false,
    door: "locked",
    security: true,
    lastUpdate: new Date().toLocaleString()
};

let command = {
    light: false,
    fan: false,
    door: "locked",
    security: true
};

let logs = [];

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ESP32 sends sensor data here
app.post("/api/sensor-data", (req, res) => {
    latestData = {
        ...latestData,
        ...req.body,
        lastUpdate: new Date().toLocaleString()
    };

    const log = {
        type: "sensor",
        message: "Sensor data updated",
        data: latestData,
        time: new Date().toLocaleString()
    };

    logs.unshift(log);
    if (logs.length > 50) logs.pop();

    console.log("ESP32 Data:", latestData);
    res.json({ success: true, message: "Sensor data received", latestData });
});

// Dashboard gets latest sensor data
app.get("/api/latest-data", (req, res) => {
    res.json(latestData);
});

// Dashboard sends commands
app.post("/api/device-control", (req, res) => {
    command = {
        ...command,
        ...req.body
    };

    latestData = {
        ...latestData,
        ...req.body,
        lastUpdate: new Date().toLocaleString()
    };

    const log = {
        type: "command",
        message: "Device command updated",
        command,
        time: new Date().toLocaleString()
    };

    logs.unshift(log);
    if (logs.length > 50) logs.pop();

    console.log("Dashboard Command:", command);
    res.json({ success: true, message: "Command saved", command });
});

// ESP32 reads commands from here
app.get("/api/commands", (req, res) => {
    res.json(command);
});

// Dashboard logs
app.get("/api/logs", (req, res) => {
    res.json(logs);
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({ message: "Smart Home API is working!" });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Home Server running at http://localhost:${PORT}`);
    console.log(`For ESP32 on AWS EC2, use: http://16.170.202.196:${PORT}`);
});