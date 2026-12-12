#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <WebSocketsServer.h>
#include <LittleFS.h>

const char* AP_SSID = "Joy-Game";
const char* AP_PASSWORD = "joygame123";
const uint8_t JOY_SWITCH_PIN = D5;
const int DEAD_LOW = 420;
const int DEAD_HIGH = 604;

ESP8266WebServer server(80);
WebSocketsServer webSocket(81);
unsigned long lastSend = 0;
bool previousJump = false;

String contentType(const String& path) {
  if (path.endsWith(".html")) return "text/html";
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".js")) return "application/javascript";
  return "text/plain";
}

void serveFile(String path) {
  if (path == "/") path = "/index.html";
  if (!LittleFS.exists(path)) {
    server.send(404, "text/plain", "File not found. Upload web files to LittleFS.");
    return;
  }
  File file = LittleFS.open(path, "r");
  server.streamFile(file, contentType(path));
  file.close();
}

void onWebSocketEvent(uint8_t, WStype_t type, uint8_t*, size_t) {
  if (type == WStype_CONNECTED) Serial.println("Game browser connected");
  if (type == WStype_DISCONNECTED) Serial.println("Game browser disconnected");
}

void setup() {
  Serial.begin(115200);
  pinMode(JOY_SWITCH_PIN, INPUT_PULLUP);
  if (!LittleFS.begin()) Serial.println("LittleFS mount failed; upload web files.");

  WiFi.mode(WIFI_AP);
  WiFi.softAP(AP_SSID, AP_PASSWORD);
  Serial.print("Open game at http://");
  Serial.println(WiFi.softAPIP());

  server.onNotFound([]() { serveFile(server.uri()); });
  server.on("/", HTTP_GET, []() { serveFile("/index.html"); });
  server.begin();

  webSocket.begin();
  webSocket.onEvent(onWebSocketEvent);
}

void loop() {
  server.handleClient();
  webSocket.loop();

  const unsigned long now = millis();
  if (now - lastSend >= 20) { // 50 updates per second
    lastSend = now;
    const int raw = analogRead(A0);
    float x = 0.5f;
    if (raw < DEAD_LOW) x = 0.0f;
    else if (raw > DEAD_HIGH) x = 1.0f;
    const bool jump = digitalRead(JOY_SWITCH_PIN) == LOW;
    char payload[64];
    snprintf(payload, sizeof(payload), "{\"x\":%.2f,\"jump\":%s}", x, jump ? "true" : "false");
    webSocket.broadcastTXT(payload);
  }
}