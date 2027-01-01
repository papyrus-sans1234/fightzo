
export function createCombat({ pizo, fanzo, ui }) {
  const fighters = [null, pizo, fanzo];

  const states = [null, makeState(), makeState()];

  let training = true;
  let running = false;

  function makeState() {
    return {
      health: 100,
      xVelocity: 0,
      yVelocity: 0,
      grounded: true,
      blocking: false,
      cooldown: {},
      keys: {},
      attackAnimation: 0
    };
  }

  function input(player, button, pressed) {
    if (player !== 1 && player !== 2) return;

    const state = states[player];

    state.keys[button] = pressed;

    if (button === "block") {
      state.blocking = pressed;
    }

    if (!pressed || !running) return;

    if (button === "jump" && state.grounded) {
      state.yVelocity = 8;
      state.grounded = false;
    }

    if (
      button === "punch" ||
      button === "kick" ||
      button === "special"
    ) {
      attack(player, button);
    }
  }

  function attack(player, type) {
    const state = states[player];

    const cooldowns = {
      punch: 0.5,
      kick: 0.5,
      special: 2
    };

    if (!training && (state.cooldown[type] || 0) > 0) {
      return;
    }

    state.cooldown[type] = training
      ? 0
      : cooldowns[type];

    state.attackAnimation = 0.18;

    const enemy = player === 1 ? 2 : 1;

    const attacker = fighters[player];
    const target = fighters[enemy];

    const distance = Math.abs(
      attacker.position.x - target.position.x
    );

    if (distance > (type === "special" ? 3.5 : 1.7)) {
      return;
    }

    const targetState = states[enemy];

    if (targetState.blocking && type !== "special") {
      return;
    }

    const damage = {
      punch: 5,
      kick: 8,
      special: 20
    }[type];

    targetState.health = Math.max(
      0,
      targetState.health - damage
    );

    target.userData.health = targetState.health;

    ui.health(enemy, targetState.health);

    if (targetState.health <= 0) {
      running = false;
      ui.winner(player);
    }
  }

  function release(player) {
    if (player !== 1 && player !== 2) return;

    states[player].keys = {};
    states[player].blocking = false;
  }

  function update(delta) {
    for (let player = 1; player <= 2; player++) {
      const state = states[player];
      const fighter = fighters[player];

      for (const key in state.cooldown) {
        state.cooldown[key] = Math.max(
          0,
          state.cooldown[key] - delta
        );
      }

      state.attackAnimation = Math.max(
        0,
        state.attackAnimation - delta
      );

      const direction =
        (state.keys.right ? 1 : 0) -
        (state.keys.left ? 1 : 0);

      if (!state.blocking) {
        fighter.position.x += direction * 4 * delta;
      }

      fighter.position.x = Math.max(
        -7,
        Math.min(7, fighter.position.x)
      );

      state.yVelocity -= 20 * delta;

      fighter.position.y += state.yVelocity * delta;

      if (fighter.position.y <= 0) {
        fighter.position.y = 0;
        state.yVelocity = 0;
        state.grounded = true;
      }
    }

    // Keep fighters facing each other.
    pizo.rotation.y = 0;
    fanzo.rotation.y = Math.PI;
  }

  function start() {
    for (let player = 1; player <= 2; player++) {
      states[player].health = 100;
      fighters[player].userData.health = 100;
      ui.health(player, 100);
    }

    running = true;
  }

  function setTraining(value) {
    training = value;
  }

  return {
    input,
    release,
    update,
    start,
    setTraining
  };
}
