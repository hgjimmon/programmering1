#include "DHT.h"
#include "FirebaseESP8266.h"
#include <ESP8266WiFi.h>
#include <NTPClient.h>
#include <WiFiUdp.h>

#define FIREBASE_HOST "temperaturprojekt-1ca94-default-rtdb.europe-west1.firebasedatabase.app"
#define FIREBASE_AUTH "AIzaSyDzSbo4Z6pCu0K2hTqn8mQ4kqgbFKtSLPY"

#define WIFI_SSID "Hitachigymnasiet"
#define WIFI_PASSWORD "mittwifiarsabra"

FirebaseData firebaseData;

const byte sensorPin = D5;
DHT dht(sensorPin, DHT11);

// NTP: 3600 s = UTC+1 (svensk vintertid). Sommartid = 7200.
const long utcOffsetInSeconds = 3600;
const char *veckodagar[7] = {"Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"};

WiFiUDP ntpUDP;
NTPClient timeClient(ntpUDP, "pool.ntp.org", utcOffsetInSeconds);

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());

  dht.begin();
  timeClient.begin();

  Firebase.begin(FIREBASE_HOST, FIREBASE_AUTH);
  Firebase.reconnectWiFi(true);
}

void loop() {
  timeClient.update();

  float temperatur = dht.readTemperature();
  float luftfuktighet = dht.readHumidity();

  if (isnan(temperatur) || isnan(luftfuktighet)) {
    Serial.println("Kunde inte läsa från sensorn – kontrollera kopplingen!");
  } else {
    String dag = veckodagar[timeClient.getDay()];
    String tid = timeClient.getFormattedTime();  // HH:MM:SS med nollor

    Serial.print(dag); 
    Serial.print(" ");
    Serial.print(tid);
    Serial.print("  Temperatur: ");
    Serial.print(temperatur);
    Serial.print(" °C\tLuftfuktighet: ");
    Serial.print(luftfuktighet);
    Serial.println(" %");

    Firebase.setFloat(firebaseData, "/temp", temperatur);
    Firebase.setFloat(firebaseData, "/hum", luftfuktighet);
    Firebase.setString(firebaseData, "/tid", tid);
    Firebase.setString(firebaseData, "/dag", dag);
  }

  delay(60000);  // 1 mätning per minut
}
