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



// 1. Hämta canvas-elementet som diagrammet ska ritas i
const canvas = document.getElementById("tempChart");

// 2. Data som ska visas
// labels hamnar på x-axeln och data på y-axeln, de hör ihop parvis
const tider = ["08:00", "08:05", "08:10", "08:15", "08:20"];
const temperatur = [19.5, 20.1, 20.8, 21.2, 21.0];
const luftfuktighet = [22.5, 23.1, 23.8, 24.2, 24.0]

// 3. Skapa diagrammet
const tempChart = new Chart(canvas, {
  type: "line", // Testa att byta till "bar" för ett stapeldiagram
  data: {
    labels: tider,
    datasets: [
      {
        label: "Temperatur (°C)",
        data: temperatur,
        borderColor: "rgb(228, 87, 46)",
        tension: 0.3, // Gör linjen lite rundad (0 = raka streck)
      },
    ],
  },
  options: {
    scales: {
      x: {
        title: { display: true, text: "Tid" },
      },
      y: {
        title: { display: true, text: "°C" },
      },
    },
  },
});

const humChart = new Chart(canvas, {
  type: "line", // Testa att byta till "bar" för ett stapeldiagram
  data: {
    labels: tider,
    datasets: [
      {
        label: "Humidity (%)",
        data: luftfuktighet,
        borderColor: "rgb(46, 155, 228)",
        tension: 0.3, // Gör linjen lite rundad (0 = raka streck)
      },
    ],
  },
  options: {
    scales: {
      x: {
        title: { display: true, text: "Tid" },
      },
      y: {
        title: { display: true, text: "%" },
      },
    },
  },
});

// 4. Lägga till ett nytt värde i diagrammet
function laggTillVarde(tid, temperatur) {
  tempChart.data.labels.push(tid);
  tempChart.data.datasets[0].data.push(temperatur);

  // Visa bara de 10 senaste värdena, ta bort det äldsta
  if (tempChart.data.labels.length > 10) {
    tempChart.data.labels.shift();
    tempChart.data.datasets[0].data.shift();
  }

  // Diagrammet ritas inte om av sig självt, det måste man be om
  tempChart.update();
}

 //Låtsas-sensor: hittar på en temperatur och använder klockslaget just nu
function laggTillSlumpVarde() {
  const tid = new Date().toLocaleTimeString();
  const temperatur = Math.round((18 + Math.random() * 6) * 10) / 10; // 18.0 - 24.0
  laggTillVarde(tid, temperatur); 
}