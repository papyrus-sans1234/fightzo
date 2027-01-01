
export function createLobby({ socket, combat, ui }) {
  const overlay = document.getElementById("overlay");
  const lobbyCode = document.getElementById("lobbyCode");
  const status = document.getElementById("status");
  const startButton = document.getElementById("startButton");

  const panel = document.querySelector(".panel");

  const trainingButton = document.createElement("button");
  trainingButton.textContent = "TRAINING MODE";
  trainingButton.disabled = true;

  const matchButton = document.createElement("button");
  matchButton.textContent = "START MATCH";
  matchButton.disabled = true;

  panel.appendChild(trainingButton);
  panel.appendChild(matchButton);

  let players = {
    1: false,
    2: false
  };

  socket.on("connect", () => {
    status.textContent = "Connected. Creating lobby...";
  });

  socket.on("lobby:created", data => {
    lobbyCode.textContent = data.code;
    status.textContent = "Waiting for controllers...";
  });

  socket.on("lobby:player", data => {
    players[data.player] = data.connected;

    status.textContent =
      `P1: ${players[1] ? "CONNECTED" : "WAITING"} | ` +
      `P2: ${players[2] ? "CONNECTED" : "WAITING"}`;

    const ready = players[1] && players[2];

    trainingButton.disabled = !ready;
    matchButton.disabled = !ready;
  });

  socket.on("lobby:closed", () => {
    status.textContent = "Desktop disconnected.";
  });

  function enterTraining() {
    combat.setTraining(true);
    combat.start();

    ui.message("TRAINING MODE");

    overlay.style.display = "none";
  }

  function startMatch() {
    if (!players[1] || !players[2]) return;

    combat.setTraining(false);
    combat.start();

    socket.emit("game:start");

    overlay.style.display = "none";
    ui.message("FIGHT!");
  }

  trainingButton.addEventListener("click", enterTraining);
  matchButton.addEventListener("click", startMatch);

  return {
    players,
    enterTraining,
    startMatch
  };
}
