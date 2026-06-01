#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <DHT.h>
#include <ESP32Servo.h>

#define DHTPIN 4
#define DHTTYPE DHT11

#define PIR_PIN 14
#define RELAY_LIGHT 26
#define RELAY_FAN 32
#define SERVO_PIN 13

#define RED_LED 27
#define GREEN_LED 25
#define YELLOW_LED 33

DHT dht(DHTPIN, DHTTYPE);
Servo doorServo;

// Change these
const char* ssid = "infinix";
const char* password = "12345678";

// Change this to your laptop IP

String serverURL = "http://192.168.1.4:5000";

bool lastLight = false;
bool lastFan = false;
String lastDoor = "locked";
bool securityMode = true;

unsigned long lastSendTime = 0;
unsigned long lastCommandTime = 0;

void connectWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected!");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

void sendSensorData() {
  if (WiFi.status() != WL_CONNECTED) return;

  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  int motionValue = digitalRead(PIR_PIN);
  bool motion = motionValue == HIGH;

  if (isnan(temp)) temp = 0;
  if (isnan(hum)) hum = 0;

  HTTPClient http;
  http.begin(serverURL + "/api/sensor-data");
  http.addHeader("Content-Type", "application/json");

  String json = "{";
  json += "\"temperature\":" + String(temp) + ",";
  json += "\"humidity\":" + String(hum) + ",";
  json += "\"motion\":" + String(motion ? "true" : "false") + ",";
  json += "\"light\":" + String(lastLight ? "true" : "false") + ",";
  json += "\"fan\":" + String(lastFan ? "true" : "false") + ",";
  json += "\"door\":\"" + lastDoor + "\",";
  json += "\"security\":" + String(securityMode ? "true" : "false");
  json += "}";

  int httpCode = http.POST(json);

  Serial.print("Sensor POST Code: ");
  Serial.println(httpCode);

  http.end();

  if (securityMode && motion) {
    digitalWrite(RED_LED, HIGH);
    digitalWrite(GREEN_LED, LOW);
  } else {
    digitalWrite(RED_LED, LOW);
    digitalWrite(GREEN_LED, HIGH);
  }
}

void readCommands() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(serverURL + "/api/commands");

  int httpCode = http.GET();

  if (httpCode == 200) {
    String payload = http.getString();
    Serial.println("Command Payload: " + payload);

    StaticJsonDocument<256> doc;
    DeserializationError error = deserializeJson(doc, payload);

    if (!error) {
      bool light = doc["light"];
      bool fan = doc["fan"];
      const char* door = doc["door"];
      bool security = doc["security"];

      lastLight = light;
      lastFan = fan;
      lastDoor = String(door);
      securityMode = security;

      digitalWrite(RELAY_LIGHT, light ? HIGH : LOW);
      digitalWrite(RELAY_FAN, fan ? HIGH : LOW);
      digitalWrite(YELLOW_LED, light || fan ? HIGH : LOW);

      if (lastDoor == "unlocked") {
        doorServo.write(90);
      } else {
        doorServo.write(0);
      }
    }
  }

  Serial.print("Command GET Code: ");
  Serial.println(httpCode);

  http.end();
}

void setup() {
  Serial.begin(115200);

  pinMode(PIR_PIN, INPUT);
  pinMode(RELAY_LIGHT, OUTPUT);
  pinMode(RELAY_FAN, OUTPUT);

  pinMode(RED_LED, OUTPUT);
  pinMode(GREEN_LED, OUTPUT);
  pinMode(YELLOW_LED, OUTPUT);

  digitalWrite(RELAY_LIGHT, LOW);
  digitalWrite(RELAY_FAN, LOW);
  digitalWrite(RED_LED, LOW);
  digitalWrite(GREEN_LED, HIGH);
  digitalWrite(YELLOW_LED, LOW);

  dht.begin();

  doorServo.attach(SERVO_PIN);
  doorServo.write(0);

  connectWiFi();
}

void loop() {
  if (millis() - lastSendTime > 3000) {
    sendSensorData();
    lastSendTime = millis();
  }

  if (millis() - lastCommandTime > 1500) {
    readCommands();
    lastCommandTime = millis();
  }
}
