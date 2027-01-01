
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;

const lobbies = new Map();

function makeCode() {
  let code;

  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (lobbies.has(code));

  return code;
}

io.on("connection", socket => {
  const role = socket.handshake.query.role;

  if (role === "desktop") {
    const code = makeCode();

    const lobby = {
      desktop: socket.id,
      players: {},
      started: false
    };

    lobbies.set(code, lobby);

    socket.join(code);

    socket.emit("lobby:created", { code });

    console.log("Lobby created:", code);

    socket.on("game:start", () => {
      const current = lobbies.get(code);
      if (!current) return;

      current.started = true;
      io.to(code).emit("game:started");
    });

    socket.on("disconnect", () => {
      io.to(code).emit("lobby:closed");

      for (const player of Object.values(lobby.players)) {
        const client = io.sockets.sockets.get(player);
        if (client) client.disconnect(true);
      }

      lobbies.delete(code);
      console.log("Lobby closed:", code);
    });

    return;
  }

  if (role === "controller") {
    socket.on("controller:join", code => {
      code = String(code || "").trim();

      const lobby = lobbies.get(code);

      if (!lobby) {
        socket.emit("controller:error", "Invalid lobby code.");
        return;
      }

      if (lobby.started) {
        socket.emit("controller:error", "Game already started.");
        return;
      }

      let player;

      if (!lobby.players[1]) player = 1;
      else if (!lobby.players[2]) player = 2;
      else {
        socket.emit("controller:error", "Lobby is full.");
        return;
      }

      lobby.players[player] = socket.id;

      socket.data.code = code;
      socket.data.player = player;

      socket.join(code);

      socket.emit("controller:assigned", { player });

      io.to(lobby.desktop).emit("lobby:player", {
        player,
        connected: true
      });

      console.log("Player", player, "joined", code);
    });

    socket.on("input", data => {
      const code = socket.data.code;
      const player = socket.data.player;

      if (!code || !player || !data) return;

      const lobby = lobbies.get(code);
      if (!lobby || lobby.players[player] !== socket.id) return;

      const allowed = [
        "left", "right", "jump",
        "punch", "kick", "block", "special"
      ];

      if (!allowed.includes(data.button)) return;
      if (typeof data.pressed !== "boolean") return;

      io.to(lobby.desktop).emit("game:input", {
        player,
        button: data.button,
        pressed: data.pressed
      });
    });

    socket.on("disconnect", () => {
      const { code, player } = socket.data;
      const lobby = lobbies.get(code);

      if (!lobby || !player) return;

      delete lobby.players[player];

      io.to(lobby.desktop).emit("lobby:player", {
        player,
        connected: false
      });

      io.to(lobby.desktop).emit("game:release", { player });
    });
  }
});

server.listen(PORT, () => {
  console.log("FIGHTZO SERVER ONLINE:", PORT);
});
