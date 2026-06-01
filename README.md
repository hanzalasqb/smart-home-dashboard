# Smart Home Dashboard using Node.js + ESP32

## Features
- Temperature and humidity monitoring
- Motion detection status
- Light/relay control
- Fan relay control
- Servo based door lock/unlock
- Security mode ON/OFF
- Recent activity logs
- ESP32 REST API connection

## Folder Structure
```text
smart-home-dashboard/
├── backend/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── esp32-code/
    └── esp32_smart_home.ino
```

## Run Node.js Dashboard

```bash
cd backend
npm install
npm start
```

Open browser:

```text
http://localhost:5000
```

## Connect ESP32

1. Connect laptop and ESP32 to same WiFi.
2. Find laptop IP address:
   - Windows: open CMD and type `ipconfig`
   - Use IPv4 address, example: `192.168.1.10`
3. In ESP32 code, update:

```cpp
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
String serverURL = "http://192.168.1.10:5000";
```

4. Upload code to ESP32.

## ESP32 Pins

```text
DHT11 DATA      → GPIO 4
PIR OUT         → GPIO 14
Relay Light IN  → GPIO 26
Relay Fan IN    → GPIO 32
Servo Signal    → GPIO 13
Red LED         → GPIO 27
Green LED       → GPIO 25
Yellow LED      → GPIO 33
```

## Important Power Note
Use external 5V supply for servo motor.
Connect ESP32 GND and external supply GND together.
