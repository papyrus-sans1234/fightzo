
export function createUI() {
  const pizoHealth = document.getElementById("pizoHealth");
  const fanzoHealth = document.getElementById("fanzoHealth");
  const status = document.getElementById("status");

  return {
    health(player, value) {
      const element = player === 1
        ? pizoHealth
        : fanzoHealth;

      element.style.width =
        Math.max(0, value) + "%";
    },

    message(text) {
      status.textContent = text;
    },

    winner(player) {
      status.textContent =
        player === 1 ? "PIZO WINS!" : "FANZO WINS!";
    }
  };
}
