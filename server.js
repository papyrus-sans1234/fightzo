
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

let controllers = {
  1: null,
  2: null
};

const gameClients = new Set();

const allowedButtons = [
  "left",
  "right",
  "jump",
  "punch",
  "kick",
  "block",
  "special"
];

app.get("/", (req, res) => {
  res.send("FIGHTZO SERVER ONLINE");
});

io.on("connection", (socket) => {
  const role = socket.handshake.query.role;

  console.log("Connected:", role, socket.id);

  if (role === "game") {
    gameClients.add(socket);

    socket.on("disconnect", () => {
      gameClients.delete(socket);
      console.log("Game disconnected");
    });

    return;
  }

  if (role !== "controller") {
    socket.disconnect();
    return;
  }

  let player = null;

  if (!controllers[1]) {
    player = 1;
  } else if (!controllers[2]) {
    player = 2;
  }

  if (!player) {
    socket.emit("controller:error", "Both player slots are occupied");
    socket.disconnect();
    return;
  }

  controllers[player] = socket;

  socket.emit("controller:assigned", { player });

  console.log("Player", player, "connected");

  socket.on("input", (data) => {
    if (!data || !allowedButtons.includes(data.button)) return;
    if (typeof data.pressed !== "boolean") return;

    for (const game of gameClients) {
      game.emit("controller:input", {
        player,
        button: data.button,
        pressed: data.pressed
      });
    }
  });

  socket.on("disconnect", () => {
    // Release every button when a controller disconnects.
    for (const button of allowedButtons) {
      for (const game of gameClients) {
        game.emit("controller:input", {
          player,
          button,
          pressed: false
        });
      }
    }

    controllers[player] = null;
    console.log("Player", player, "disconnected");
  });
});

server.listen(PORT, () => {
  console.log("FIGHTZO running on port", PORT);
});
