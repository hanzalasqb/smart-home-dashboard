const API = window.location.origin;

let currentData = {
  security: true
};

async function apiGet(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error("API error");
  return await res.json();
}

async function apiPost(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) throw new Error("API error");
  return await res.json();
}

async function getLatestData() {
  try {
    const data = await apiGet("/api/latest-data");
    currentData = data;

    document.getElementById("serverDot").classList.add("online");
    document.getElementById("serverStatus").innerText = "Server Online";

    document.getElementById("temp").innerText = data.temperature ?? 0;
    document.getElementById("hum").innerText = data.humidity ?? 0;

    document.getElementById("motion").innerText = data.motion ? "Detected" : "No Motion";
    document.getElementById("motion").style.color = data.motion ? "#f87171" : "#86efac";

    document.getElementById("door").innerText = data.door === "unlocked" ? "Unlocked" : "Locked";
    document.getElementById("doorText").innerText = `Status: ${data.door}`;

    document.getElementById("lightText").innerText = `Status: ${data.light ? "ON" : "OFF"}`;
    document.getElementById("fanText").innerText = `Status: ${data.fan ? "ON" : "OFF"}`;

    document.getElementById("securityText").innerText = `Security: ${data.security ? "ON" : "OFF"}`;
    document.getElementById("lastUpdate").innerText = `Last update: ${data.lastUpdate || "--"}`;
  } catch (error) {
    document.getElementById("serverDot").classList.remove("online");
    document.getElementById("serverStatus").innerText = "Server Offline";
  }
}

async function getLogs() {
  try {
    const logs = await apiGet("/api/logs");
    const logsList = document.getElementById("logsList");

    if (!logs.length) {
      logsList.innerHTML = "<p>No logs yet.</p>";
      return;
    }

    logsList.innerHTML = logs.slice(0, 10).map(log => `
      <div class="log-item">
        <strong>${log.type === "command" ? "Dashboard Command" : "ESP32 Sensor Data"}</strong>
        <small>${log.time}</small>
        <p>${log.message}</p>
      </div>
    `).join("");
  } catch (error) {
    console.log("Logs error", error);
  }
}

async function controlDevice(payload) {
  try {
    await apiPost("/api/device-control", payload);
    await refreshAll();
  } catch (error) {
    alert("Command failed. Check Node.js server.");
  }
}

async function toggleSecurity() {
  const newStatus = !currentData.security;
  await controlDevice({ security: newStatus });
}

async function refreshAll() {
  await getLatestData();
  await getLogs();
}

setInterval(refreshAll, 2000);
refreshAll();
