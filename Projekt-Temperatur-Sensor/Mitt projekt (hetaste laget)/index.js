// Your web app's Firebase configuration
// https://www.survivingwithandroid.com/esp8266-firebase-realtime-database-iot-controlled-rgb-leds/

const firebaseConfig = {
  apiKey: "AIzaSyDzSbo4Z6pCu0K2hTqn8mQ4kqgbFKtSLPY",
  authDomain: "temperaturprojekt-1ca94.firebaseapp.com",
  databaseURL: "https://temperaturprojekt-1ca94-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "temperaturprojekt-1ca94",
  storageBucket: "temperaturprojekt-1ca94.firebasestorage.app",
  messagingSenderId: "520011368927",
  appId: "1:520011368927:web:a9fc0a4d1a6c61cbfa1c6a"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const db = firebase.database();

const temperatureRef = db.ref("temp");
const humidityRef = db.ref("hum");
const datumRef = db.ref("datum")
const tidRef = db.ref("tid")

function formatValue(value) {
  if (value === null || value === undefined) {
    return "--";
  }
  return Number(value).toFixed(1);
}

temperatureRef.on("value", (snapshot) => {
  document.getElementById("temp").textContent = formatValue(snapshot.val()) + " " + "°C";
}, (error) => {
  document.getElementById("status").textContent =
    "Kunde inte läsa temperatur: " + error.message;
});

humidityRef.on("value", (snapshot) => {
  document.getElementById("hum").textContent = formatValue(snapshot.val()) + " " + "%";
}, (error) => {
  document.getElementById("status").textContent =
    "Kunde inte läsa luftfuktighet: " + error.message;
});

tidRef.on("value", (snapshot) => {
  document.getElementById("tid").textContent = snapshot.val() ?? "--:--:--";
}, (error) => {
  document.getElementById("status").textContent =
    "Kunde inte läsa tid: " + error.message;
});

datumRef.on("value", (snapshot) => {
  document.getElementById("datum").textContent = snapshot.val() ?? "-";
}, (error) => {
  document.getElementById("status").textContent =
    "Kunde inte läsa datum: " + error.message;
});