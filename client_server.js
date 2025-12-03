// -----------------------------
// WebSocket Chat Client
// -----------------------------

const REMOTE_WS_URL = "wss://javascript.info/article/websocket/chat/ws";
const LOCAL_WS_URL = "ws://localhost:8080";

// Switch this to true when you're using your local Node server
const USE_LOCAL_SERVER = false; // or false to test remote demo server

let socket = null;

const statusElem = document.getElementById("status");
const messagesElem = document.getElementById("messages");
const usernameInput = document.getElementById("username");
const connectBtn = document.getElementById("connectBtn");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendBtn = messageForm.querySelector("button[type='submit']");

function getCurrentUsername() {
  return (usernameInput.value || "anon").trim() || "anon";
}

// Helper to format a tiny HH:MM time
function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Add a message safely with bubble styling
function addMessage({ username, text, system = false, isSelf = false }) {
  const msgEl = document.createElement("div");

  if (system) {
    msgEl.classList.add("message", "system");
    msgEl.textContent = text;
    messagesElem.prepend(msgEl);
    return;
  }

  msgEl.classList.add("message");
  msgEl.classList.add(isSelf ? "self" : "other");

  const header = document.createElement("div");
  header.classList.add("message-header");

  const userSpan = document.createElement("span");
  userSpan.classList.add("message-username");
  if (isSelf) userSpan.classList.add("self");
  userSpan.textContent = username;

  const metaSpan = document.createElement("span");
  metaSpan.classList.add("message-meta");
  metaSpan.textContent = formatTime();

  header.appendChild(userSpan);
  header.appendChild(metaSpan);

  const body = document.createElement("div");
  body.classList.add("message-body");
  body.textContent = text;

  msgEl.appendChild(header);
  msgEl.appendChild(body);

  messagesElem.prepend(msgEl);
}

// Update status UI + controls
function setStatus(connected, msg) {
  statusElem.textContent = msg;
  statusElem.classList.toggle("status-connected", connected);
  statusElem.classList.toggle("status-disconnected", !connected);

  connectBtn.disabled = false;
  messageInput.disabled = !connected;
  sendBtn.disabled = !connected;
}

// Open WebSocket connection
function connect() {
  if (socket && socket.readyState === WebSocket.OPEN) {
    return;
  }

  const username = getCurrentUsername();
  usernameInput.value = username;

  connectBtn.disabled = true;
  setStatus(false, "Connecting…");

  const url = USE_LOCAL_SERVER ? LOCAL_WS_URL : REMOTE_WS_URL;
  socket = new WebSocket(url);

  socket.addEventListener("open", () => {
    setStatus(true, `Connected (${USE_LOCAL_SERVER ? "local" : "remote"})`);
    addMessage({
      system: true,
      text: `You are connected as "${username}".`,
    });
  });

  socket.addEventListener("message", (event) => {
    let data;

    try {
      data = JSON.parse(event.data);
    } catch (e) {
      data = {
        username: "server",
        text: event.data,
      };
    }

    const user = (data.username || "anon").toString();
    const text = (data.text || "").toString();
    const isSelf = user === getCurrentUsername();

    addMessage({ username: user, text, isSelf });
  });

  socket.addEventListener("close", () => {
    setStatus(false, "Disconnected");
    addMessage({
      system: true,
      text: "Connection closed.",
    });
  });

  socket.addEventListener("error", () => {
    setStatus(false, "Error / Disconnected");
    addMessage({
      system: true,
      text: "WebSocket error occurred.",
    });
  });
}

connectBtn.addEventListener("click", () => {
  connect();
});

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!socket || socket.readyState !== WebSocket.OPEN) {
    addMessage({
      system: true,
      text: "Not connected yet.",
    });
    return;
  }

  const text = messageInput.value.trim();
  if (!text) return;

  const username = getCurrentUsername();

  const payload = {
    username,
    text,
  };

  socket.send(JSON.stringify(payload));
  messageInput.value = "";
});
