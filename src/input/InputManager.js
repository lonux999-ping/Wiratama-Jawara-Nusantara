/**
 * WIRATAMA: Jawara Nusantara
 * Input Abstraction Layer: Keyboard, Multi-Touch Pointer Events, & Gamepad API
 */

import { COMBAT_CONFIG } from "../config.js";

export class InputManager {
  constructor(onDeviceChange) {
    this.onDeviceChange = onDeviceChange;
    this.modePreference = "auto";
    this.activeDevice = "keyboard";
    this.gamepadConnected = false;
    this.gamepadIndex = null;
    this.deadzone = 0.28;

    this.held = {
      left: false,
      right: false,
      up: false,
      down: false,
      guard: false
    };

    this.touchHeld = {
      left: false,
      right: false,
      up: false,
      down: false,
      guard: false
    };

    this.padHeld = {
      left: false,
      right: false,
      up: false,
      down: false,
      guard: false
    };

    this.prevPadButtons = {};
    this.buffer = [];
    this.pausePressed = false;
    this.lockedUntil = 0;

    this._bindEvents();
  }

  setModePreference(pref) {
    this.modePreference = pref;
    if (pref !== "auto") {
      this._setActiveDevice(pref);
    } else if (this.gamepadConnected) {
      this._setActiveDevice("gamepad");
    } else if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      this._setActiveDevice("touch");
    } else {
      this._setActiveDevice("keyboard");
    }
  }

  _setActiveDevice(device) {
    if (this.activeDevice !== device) {
      this.activeDevice = device;
      if (this.onDeviceChange) {
        this.onDeviceChange(this.activeDevice, this.gamepadConnected);
      }
    }
  }

  lockInputFor(ms) {
    this.lockedUntil = performance.now() + ms;
    this.clearAll();
  }

  clearAll() {
    for (const k of Object.keys(this.held)) {
      this.held[k] = false;
      this.touchHeld[k] = false;
      this.padHeld[k] = false;
    }
    this.buffer = [];
    this.pausePressed = false;
  }

  _pushBuffer(action) {
    if (performance.now() < this.lockedUntil) return;
    this.buffer.push({
      action,
      expiresAt: performance.now() + COMBAT_CONFIG.inputBufferMs
    });
  }

  consumeBufferedAction(validActions) {
    const now = performance.now();
    this.buffer = this.buffer.filter((item) => item.expiresAt > now);
    const idx = this.buffer.findIndex((item) => validActions.includes(item.action));
    if (idx !== -1) {
      const [found] = this.buffer.splice(idx, 1);
      return found.action;
    }
    return null;
  }

  consumePause() {
    if (this.pausePressed) {
      this.pausePressed = false;
      return true;
    }
    return false;
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) {
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (this.modePreference === "auto") {
        this._setActiveDevice("keyboard");
      }

      if (e.repeat) return;

      switch (e.code) {
        case "KeyA":
        case "ArrowLeft":
          this.held.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          this.held.right = true;
          break;
        case "KeyW":
        case "ArrowUp":
        case "Space":
          this.held.up = true;
          this._pushBuffer("jump");
          break;
        case "KeyS":
        case "ArrowDown":
          this.held.down = true;
          break;
        case "KeyL":
          this.held.guard = true;
          this._pushBuffer("guard_start");
          break;
        case "KeyJ":
          this._pushBuffer("light");
          break;
        case "KeyK":
          this._pushBuffer("heavy");
          break;
        case "ShiftLeft":
        case "ShiftRight":
          this._pushBuffer("evade");
          break;
        case "Escape":
          this.pausePressed = true;
          break;
        default:
          break;
      }
    });

    window.addEventListener("keyup", (e) => {
      switch (e.code) {
        case "KeyA":
        case "ArrowLeft":
          this.held.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          this.held.right = false;
          break;
        case "KeyW":
        case "ArrowUp":
        case "Space":
          this.held.up = false;
          break;
        case "KeyS":
        case "ArrowDown":
          this.held.down = false;
          break;
        case "KeyL":
          this.held.guard = false;
          break;
        default:
          break;
      }
    });

    window.addEventListener("blur", () => {
      this.clearAll();
    });

    // Gamepad connect / disconnect
    window.addEventListener("gamepadconnected", (e) => {
      this.gamepadConnected = true;
      this.gamepadIndex = e.gamepad.index;
      if (this.modePreference === "auto") {
        this._setActiveDevice("gamepad");
      } else if (this.onDeviceChange) {
        this.onDeviceChange(this.activeDevice, true);
      }
    });

    window.addEventListener("gamepaddisconnected", (e) => {
      if (this.gamepadIndex === e.gamepad.index) {
        this.gamepadConnected = false;
        this.gamepadIndex = null;
        for (const k of Object.keys(this.padHeld)) {
          this.padHeld[k] = false;
        }
        if (this.modePreference === "auto") {
          this._setActiveDevice("keyboard");
        } else if (this.onDeviceChange) {
          this.onDeviceChange(this.activeDevice, false);
        }
      }
    });
  }

  bindTouchButtons(container) {
    if (!container) return;
    const buttons = container.querySelectorAll("[data-action]");
    const activePointers = new Map();

    const releasePointer = (pointerId) => {
      const action = activePointers.get(pointerId);
      if (!action) return;
      activePointers.delete(pointerId);

      const stillHeld = Array.from(activePointers.values()).includes(action);
      if (!stillHeld && action in this.touchHeld) {
        this.touchHeld[action] = false;
      }
      buttons.forEach((btn) => {
        if (btn.dataset.action === action && !stillHeld) {
          btn.classList.remove("pressed");
        }
      });
    };

    buttons.forEach((btn) => {
      const action = btn.dataset.action;

      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
        if (this.modePreference === "auto") {
          this._setActiveDevice("touch");
        }
        activePointers.set(e.pointerId, action);
        btn.classList.add("pressed");

        if (action in this.touchHeld) {
          this.touchHeld[action] = true;
          if (action === "up") this._pushBuffer("jump");
          if (action === "guard") this._pushBuffer("guard_start");
        } else {
          this._pushBuffer(action);
        }
      });

      btn.addEventListener("pointerup", (e) => releasePointer(e.pointerId));
      btn.addEventListener("pointercancel", (e) => releasePointer(e.pointerId));
    });
  }

  pollGamepad() {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = this.gamepadIndex !== null ? pads[this.gamepadIndex] : pads[0];
    if (!pad) return;

    const axisX = pad.axes[0] || 0;
    const axisY = pad.axes[1] || 0;
    const btn = (idx) => Boolean(pad.buttons[idx] && pad.buttons[idx].pressed);

    const left = axisX < -this.deadzone || btn(14);
    const right = axisX > this.deadzone || btn(15);
    const up = axisY < -0.65 || btn(12) || btn(0);
    const down = axisY > 0.55 || btn(13);
    const guard = btn(4) || btn(6) || btn(7);

    const light = btn(2);
    const heavy = btn(3);
    const evade = btn(1) || btn(5);
    const start = btn(9);

    if ((left || right || up || down || guard || light || heavy || evade) && this.modePreference === "auto") {
      this._setActiveDevice("gamepad");
    }

    this.padHeld.left = left;
    this.padHeld.right = right;
    this.padHeld.up = up;
    this.padHeld.down = down;
    this.padHeld.guard = guard;

    if (up && !this.prevPadButtons.up) this._pushBuffer("jump");
    if (guard && !this.prevPadButtons.guard) this._pushBuffer("guard_start");
    if (light && !this.prevPadButtons.light) this._pushBuffer("light");
    if (heavy && !this.prevPadButtons.heavy) this._pushBuffer("heavy");
    if (evade && !this.prevPadButtons.evade) this._pushBuffer("evade");
    if (start && !this.prevPadButtons.start) this.pausePressed = true;

    this.prevPadButtons = { up, guard, light, heavy, evade, start };
  }

  getState() {
    this.pollGamepad();
    if (performance.now() < this.lockedUntil) {
      return {
        moveX: 0,
        up: false,
        down: false,
        guard: false
      };
    }

    const left = this.held.left || this.touchHeld.left || this.padHeld.left;
    const right = this.held.right || this.touchHeld.right || this.padHeld.right;
    const up = this.held.up || this.touchHeld.up || this.padHeld.up;
    const down = this.held.down || this.touchHeld.down || this.padHeld.down;
    const guard = this.held.guard || this.touchHeld.guard || this.padHeld.guard;

    return {
      moveX: (right ? 1 : 0) - (left ? 1 : 0),
      up,
      down,
      guard
    };
  }
}
