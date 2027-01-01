
if (location.search.includes("controller=1")) {
  document.body.innerHTML = `
    <style>
      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 12px;
        background: #101015;
        color: white;
        font-family: Arial;
        text-align: center;
        user-select: none;
        touch-action: none;
      }

      input, button {
        border: 0;
        border-radius: 10px;
        padding: 14px;
        font-size: 17px;
      }

      input {
        width: 70%;
        text-align: center;
        background: #282832;
        color: white;
      }

      button {
        background: #792aff;
        color: white;
        font-weight: bold;
      }

      #controls {
        display: none;
      }

      .row {
        display: flex;
        justify-content: space-around;
        gap: 8px;
        margin: 15px 0;
      }

      .control {
        flex: 1;
        min-height: 75px;
        background: #292938;
        font-size: 18px;
        border: 2px solid #555;
      }

      .control:active {
        background: #792aff;
      }

      #identity {
        color: #bc8aff;
        font-weight: bold;
      }
    </style>

    <h1>FIGHTZO</h1>
    <p id="status">CONNECTING...</p>

    <div id="join">
      <input id="code" maxlength="6"
        inputmode="numeric" placeholder="LOBBY CODE">
      <button id="connect">JOIN</button>
    </div>

    <div id="controls">
      <h2 id="identity">PLAYER</h2>

      <div class="row">
        <button class="control" data-button="left">◀ LEFT</button>
        <button class="control" data-button="right">RIGHT ▶</button>
        <button class="control" data-button="jump">JUMP</button>
      </div>

      <div class="row">
        <button class="control" data-button="punch">PUNCH</button>
        <button class="control" data-button="kick">KICK</button>
      </div>

      <div class="row">
        <button class="control" data-button="block">BLOCK</button>
        <button class="control" data-button="special">SPECIAL</button>
      </div>
    </div>
  `;

  const status = document.getElementById("status");
  const socket = io({
    query: { role: "controller" }
  });

  let assigned = false;

  socket.on("connect", () => {
    status.textContent = "SERVER CONNECTED";
  });

  socket.on("connect_error", () => {
    status.textContent = "CONNECTION FAILED";
  });

  document.getElementById("connect").onclick = () => {
    const code = document.getElementById("code").value.trim();

    if (!/^\d{6}$/.test(code)) {
      status.textContent = "ENTER A SIX-DIGIT CODE";
      return;
    }

    socket.emit("controller:join", code);
    status.textContent = "JOINING...";
  };

  socket.on("controller:assigned", data => {
    assigned = true;

    document.getElementById("join").style.display = "none";
    document.getElementById("controls").style.display = "block";

    document.getElementById("identity").textContent =
      data.player === 1 ? "PIZO CONTROLLER" : "FANZO CONTROLLER";

    document.getElementById("identity").style.color =
      data.player === 1 ? "#b65aff" : "#ff962e";

    status.textContent = "CONNECTED";
  });

  socket.on("controller:error", message => {
    status.textContent = message;
  });

  function send(button, pressed) {
    if (!assigned || !socket.connected) return;

    socket.emit("input", {
      button,
      pressed
    });
  }

  document.querySelectorAll("[data-button]").forEach(button => {
    const action = button.dataset.button;

    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      send(action, true);
    });

    function release(event) {
      event.preventDefault();
      send(action, false);
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", () => {
      send(action, false);
    });
  });

  window.addEventListener("blur", () => {
    // A disconnected or backgrounded controller will
    // eventually release its inputs on the server.
    if (!socket.connected) assigned = false;
  });
}
