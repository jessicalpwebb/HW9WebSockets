
const http = require("http");
const ws = require("ws");

const wss = new ws.Server({ noServer: true });
const clients = new Set();

//Http server
const server = http.createServer((req, res) => {
  res.writeHead(404);
  res.end("WebSocket server only.\n");
});

//WebSocket upgrades
server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, onSocketConnect);
});

//WebSocket connection
function onSocketConnect(socket) {
  clients.add(socket);

  socket.on("message", (messageBuffer) => {
    let message = messageBuffer.toString();

    //limit
    message = message.slice(0, 1000);

    let payload;
    try {
      const parsed = JSON.parse(message);

      const username =
        typeof parsed.username === "string" && parsed.username.trim()
          ? parsed.username.trim()
          : "anon";

      const text =
        typeof parsed.text === "string" && parsed.text.trim()
          ? parsed.text.trim()
          : "";

      payload = {
        username: username.slice(0, 20),
        text: text.slice(0, 300),
      };
    } catch (e) {
      payload = {
        username: "anon",
        text: message.slice(0, 300),
      };
    }

    const outgoing = JSON.stringify(payload);

    // Broadcast to all clients
    for (const client of clients) {
      if (client.readyState === ws.OPEN) {
        client.send(outgoing);
      }
    }
  });

  socket.on("close", () => {
    clients.delete(socket);
  });
}

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});
