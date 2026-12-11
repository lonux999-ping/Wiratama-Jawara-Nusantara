/**
 * WIRATAMA: Jawara Nusantara
 * Entry Point & Orchestrator Utama Permainan 3D
 * Dikembangkan oleh Tim SiHitamGames Studio
 */

import { ARENA_CONFIG, COMBAT_CONFIG, GAME_VERSION } from "./config.js";
import { CAMPAIGN_STAGES } from "./data/campaignData.js";
import { CODEX_ENTRIES } from "./data/codexData.js";
import { SaveSystem } from "./systems/SaveSystem.js";
import { AudioEngine } from "./systems/AudioEngine.js";
import { InputManager } from "./input/InputManager.js";
import { Fighter3D } from "./entities/Fighter3D.js";
import { AIController } from "./systems/AIController.js";
import { Arena3D } from "./systems/Arena3D.js";

class WiratamaGame {
  constructor() {
    this.save = new SaveSystem();
    this.audio = new AudioEngine(this.save.settings);
    this.arena = null;
    this.input = new InputManager((dev, padConnected) => this.onInputDeviceUpdated(dev, padConnected));

    this.mode = "menu"; // menu | dialogue | weapon_choice | countdown | combat | paused | round_end | result
    this.player = null;
    this.enemy = null;
    this.ai = null;

    this.hitstopTimer = 0;
    this.countdownTimer = 0;
    this.dialogueQueue = [];
    this.dialogueIndex = 0;
    this.dialogueType = "intro"; // intro | outro
    this._roundEndTimer = null;
    this._loadingTimer = null;
    this._loopStarted = false;

    this._cacheElements();
    this._bindUIEvents();
    this._applySettingsToDOM();
    this._initEngine();
  }

  _cacheElements() {
    this.el = {
      canvas: document.getElementById("game-canvas"),
      loadingScreen: document.getElementById("loading-screen"),
      loadingBar: document.getElementById("loading-bar"),
      loadingStatus: document.getElementById("loading-status"),
      loadingErrorDetail: document.getElementById("loading-error-detail"),
      loadingRetryBox: document.getElementById("loading-retry-box"),
      rotateOverlay: document.getElementById("rotate-overlay"),
      mainMenu: document.getElementById("main-menu"),
      btnContinue: document.getElementById("btn-continue-journey"),
      activeProfileLabel: document.getElementById("active-profile-label"),
      activeDeviceLabel: document.getElementById("active-device-label"),
      rendererModeLabel: document.getElementById("renderer-mode-label"),

      nameModal: document.getElementById("name-modal"),
      nameForm: document.getElementById("name-form"),
      nameInput: document.getElementById("player-name-input"),
      nameError: document.getElementById("name-error-msg"),

      hud: document.getElementById("combat-hud"),
      hudPlayerName: document.getElementById("hud-player-name"),
      hudPlayerWeapon: document.getElementById("hud-player-weapon"),
      hudPlayerHp: document.getElementById("hud-player-hp"),
      hudPlayerHpDelay: document.getElementById("hud-player-hp-delay"),
      hudPlayerHpText: document.getElementById("hud-player-hp-text"),
      hudPlayerStamina: document.getElementById("hud-player-stamina"),

      hudEnemyName: document.getElementById("hud-enemy-name"),
      hudBossBadge: document.getElementById("hud-boss-badge"),
      hudEnemyHp: document.getElementById("hud-enemy-hp"),
      hudEnemyHpDelay: document.getElementById("hud-enemy-hp-delay"),
      hudEnemyHpText: document.getElementById("hud-enemy-hp-text"),
      hudEnemyStamina: document.getElementById("hud-enemy-stamina"),

      hudStageTag: document.getElementById("hud-stage-tag"),
      hudStageTitle: document.getElementById("hud-stage-title"),
      roundBanner: document.getElementById("round-banner"),
      telegraphBanner: document.getElementById("telegraph-banner"),
      comboDisplay: document.getElementById("combo-display"),
      comboCount: document.getElementById("combo-count"),
      touchControls: document.getElementById("touch-controls"),
      btnHudDebug: document.getElementById("btn-hud-debug"),

      dialogueOverlay: document.getElementById("dialogue-overlay"),
      dialogueSpeaker: document.getElementById("dialogue-speaker"),
      dialogueRole: document.getElementById("dialogue-role"),
      dialogueText: document.getElementById("dialogue-text"),
      dialogueProgress: document.getElementById("dialogue-progress"),

      weaponModal: document.getElementById("weapon-modal"),
      pauseModal: document.getElementById("pause-modal"),
      settingsModal: document.getElementById("settings-modal"),
      controlsModal: document.getElementById("controls-modal"),
      codexModal: document.getElementById("codex-modal"),
      codexList: document.getElementById("codex-list"),
      creditsModal: document.getElementById("credits-modal"),

      resultModal: document.getElementById("result-modal"),
      resultEyebrow: document.getElementById("result-eyebrow"),
      resultTitle: document.getElementById("result-title"),
      resultMessage: document.getElementById("result-message"),
      resultCulturalBox: document.getElementById("result-cultural-box"),
      resultCulturalTitle: document.getElementById("result-cultural-title"),
      resultCulturalText: document.getElementById("result-cultural-text"),
      resultStatsBox: document.getElementById("result-stats-box"),
      btnResultPrimary: document.getElementById("btn-result-primary"),
      btnResultSecondary: document.getElementById("btn-result-secondary"),

      gamepadStatusPill: document.getElementById("gamepad-status-pill")
    };
  }

  _initEngine() {
    clearTimeout(this._loadingTimer);
    this.el.loadingErrorDetail.classList.add("hidden");
    this.el.loadingRetryBox.classList.add("hidden");
    this.el.loadingStatus.textContent = "Menyiapkan arena 3D & pusaka Nusantara...";

    try {
      this.el.loadingBar.style.width = "55%";
      this.el.canvas = document.getElementById("game-canvas");
      this.arena = new Arena3D(this.el.canvas);
      this.el.canvas = this.arena.canvas;

      this.input.bindTouchButtons(this.el.touchControls);
      this.input.setModePreference(this.save.settings.inputMode);

      if (this.el.rendererModeLabel) {
        this.el.rendererModeLabel.textContent = `v${GAME_VERSION} • ${this.arena.backendLabel}`;
      }

      this.el.loadingBar.style.width = "100%";
      this.el.loadingStatus.textContent = "Siap bertarung!";

      this._loadingTimer = setTimeout(() => {
        this.el.loadingScreen.classList.add("hidden");
        this.showMainMenu();
        this._checkOrientation();
      }, 260);

      if (!this._loopStarted) {
        this._loopStarted = true;
        this.lastTime = performance.now();
        requestAnimationFrame((now) => this._loop(now));
      }
    } catch (err) {
      this.el.loadingBar.style.width = "100%";
      this.el.loadingStatus.textContent =
        "Gagal menginisialisasi WebGL 3D. Pastikan Akselerasi Perangkat Keras (Hardware Acceleration) & WebGL aktif di pengaturan browser.";
      this.el.loadingErrorDetail.textContent = `Detail teknis: ${err && err.message ? err.message : String(err)}`;
      this.el.loadingErrorDetail.classList.remove("hidden");
      this.el.loadingRetryBox.classList.remove("hidden");
      console.error("WebGL Init Error:", err);
    }
  }

  _checkOrientation() {
    const isSmallPortrait = window.innerWidth < 680 && window.innerHeight > window.innerWidth;
    if (isSmallPortrait && !this._rotateDismissed) {
      this.el.rotateOverlay.classList.remove("hidden");
    } else {
      this.el.rotateOverlay.classList.add("hidden");
    }
  }

  _bindUIEvents() {
    const unlockAudioOnce = () => {
      this.audio.unlock();
      window.removeEventListener("pointerdown", unlockAudioOnce);
      window.removeEventListener("keydown", unlockAudioOnce);
    };
    window.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
    window.addEventListener("keydown", unlockAudioOnce, { passive: true });

    window.addEventListener("resize", () => this._checkOrientation());

    document.getElementById("btn-retry-webgl").addEventListener("click", () => {
      this._initEngine();
    });

    document.getElementById("btn-dismiss-rotate").addEventListener("click", () => {
      this._rotateDismissed = true;
      this.el.rotateOverlay.classList.add("hidden");
    });

    // Main Menu
    document.getElementById("btn-new-journey").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.nameInput.value = this.save.profile.playerName || "Kelana";
      this.el.nameError.classList.add("hidden");
      this.el.nameModal.classList.remove("hidden");
      this.el.nameInput.focus();
    });

    this.el.btnContinue.addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      if (this.save.hasValidRun()) {
        this.loadStage(this.save.run.stageIndex);
      }
    });

    document.getElementById("btn-cancel-name").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.nameModal.classList.add("hidden");
    });

    this.el.nameForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const trimmed = this.el.nameInput.value.trim();
      if (trimmed.length < 3 || trimmed.length > 16) {
        this.el.nameError.classList.remove("hidden");
        return;
      }
      this.audio.playCue("menuSelect");
      this.save.saveProfile({ playerName: trimmed });
      this.save.startNewRun();
      this.el.nameModal.classList.add("hidden");
      this.loadStage(0);
    });

    // Modals
    document.getElementById("btn-open-codex").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this._renderCodex();
      this.el.codexModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-codex").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.codexModal.classList.add("hidden");
    });

    document.getElementById("btn-open-controls").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.controlsModal.classList.remove("hidden");
    });
    document.getElementById("btn-pause-controls").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.controlsModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-controls").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.controlsModal.classList.add("hidden");
    });

    document.getElementById("btn-open-settings").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.settingsModal.classList.remove("hidden");
    });
    document.getElementById("btn-pause-settings").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.settingsModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.settingsModal.classList.add("hidden");
    });

    document.getElementById("btn-open-credits").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.creditsModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-credits").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.creditsModal.classList.add("hidden");
    });

    // Settings Inputs
    const bindSlider = (id, valId, key) => {
      const input = document.getElementById(id);
      const label = document.getElementById(valId);
      input.addEventListener("input", () => {
        const pct = Number(input.value);
        label.textContent = `${pct}%`;
        this.save.saveSettings({ [key]: pct / 100 });
        this.audio.updateSettings(this.save.settings);
      });
    };
    bindSlider("opt-master-vol", "val-master-vol", "masterVolume");
    bindSlider("opt-music-vol", "val-music-vol", "musicVolume");
    bindSlider("opt-sfx-vol", "val-sfx-vol", "sfxVolume");

    document.getElementById("opt-shake").addEventListener("change", (e) => {
      this.save.saveSettings({ screenShake: e.target.value });
    });

    document.getElementById("opt-reduced-motion").addEventListener("change", (e) => {
      this.save.saveSettings({ reducedMotion: e.target.checked });
      this._applySettingsToDOM();
    });

    document.getElementById("opt-show-numbers").addEventListener("change", (e) => {
      this.save.saveSettings({ showNumbers: e.target.checked });
      this._applySettingsToDOM();
    });

    document.getElementById("opt-debug-hitbox").addEventListener("change", (e) => {
      this.save.saveSettings({ debugHitbox: e.target.checked });
      this._applySettingsToDOM();
    });

    document.getElementById("opt-input-mode").addEventListener("change", (e) => {
      this.save.saveSettings({ inputMode: e.target.value });
      this.input.setModePreference(e.target.value);
      this._updateTouchVisibility();
    });

    // HUD Quick Controls
    document.getElementById("btn-hud-pause").addEventListener("click", () => {
      if (this.mode === "combat" || this.mode === "countdown") {
        this.pauseGame();
      }
    });

    this.el.btnHudDebug.addEventListener("click", () => {
      const next = !this.save.settings.debugHitbox;
      this.save.saveSettings({ debugHitbox: next });
      document.getElementById("opt-debug-hitbox").checked = next;
      this._applySettingsToDOM();
    });

    // Pause Menu
    document.getElementById("btn-resume-game").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.resumeGame();
    });

    document.getElementById("btn-quit-to-menu").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this.el.pauseModal.classList.add("hidden");
      this.showMainMenu();
    });

    // Dialogue Buttons
    document.getElementById("btn-next-dialogue").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this._advanceDialogue();
    });

    document.getElementById("btn-skip-dialogue").addEventListener("click", () => {
      this.audio.playCue("menuSelect");
      this._finishDialogue();
    });

    // Weapon Selection (Stage 4)
    document.getElementById("btn-choose-keris").addEventListener("click", () => {
      this._selectWeaponAndStart("keris");
    });
    document.getElementById("btn-choose-karambit").addEventListener("click", () => {
      this._selectWeaponAndStart("karambit");
    });
  }

  _applySettingsToDOM() {
    const s = this.save.settings;
    document.getElementById("opt-master-vol").value = Math.round(s.masterVolume * 100);
    document.getElementById("val-master-vol").textContent = `${Math.round(s.masterVolume * 100)}%`;
    document.getElementById("opt-music-vol").value = Math.round(s.musicVolume * 100);
    document.getElementById("val-music-vol").textContent = `${Math.round(s.musicVolume * 100)}%`;
    document.getElementById("opt-sfx-vol").value = Math.round(s.sfxVolume * 100);
    document.getElementById("val-sfx-vol").textContent = `${Math.round(s.sfxVolume * 100)}%`;
    document.getElementById("opt-shake").value = s.screenShake;
    document.getElementById("opt-reduced-motion").checked = s.reducedMotion;
    document.getElementById("opt-show-numbers").checked = s.showNumbers;
    document.getElementById("opt-debug-hitbox").checked = s.debugHitbox;
    document.getElementById("opt-input-mode").value = s.inputMode;

    document.body.classList.toggle("reduced-motion", Boolean(s.reducedMotion));
    this.el.hudPlayerHpText.classList.toggle("hidden", !s.showNumbers);
    this.el.hudEnemyHpText.classList.toggle("hidden", !s.showNumbers);
    this.el.btnHudDebug.classList.toggle("active", Boolean(s.debugHitbox));
  }

  onInputDeviceUpdated(device, padConnected) {
    const labelMap = {
      keyboard: "Keyboard",
      touch: "Layar Sentuh",
      gamepad: "Gamepad"
    };
    this.el.activeDeviceLabel.textContent = `Perangkat: ${labelMap[device] || device}`;
    this.el.gamepadStatusPill.textContent = padConnected
      ? "Gamepad: Terhubung"
      : "Gamepad: Tidak Terdeteksi";
    this.el.gamepadStatusPill.classList.toggle("connected", padConnected);
    this._updateTouchVisibility();
  }

  _updateTouchVisibility() {
    const mode = this.save.settings.inputMode;
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const showTouch = mode === "touch" || (mode === "auto" && (this.input.activeDevice === "touch" || isTouchDevice));
    this.el.touchControls.classList.toggle("hidden", !showTouch);
  }

  showMainMenu() {
    clearTimeout(this._roundEndTimer);
    this._roundEndTimer = null;
    this.mode = "menu";
    this.input.clearAll();
    this._clearFighters();

    this.el.hud.classList.add("hidden");
    this.el.dialogueOverlay.classList.add("hidden");
    this.el.weaponModal.classList.add("hidden");
    this.el.pauseModal.classList.add("hidden");
    this.el.resultModal.classList.add("hidden");
    this.el.mainMenu.classList.remove("hidden");

    this.el.activeProfileLabel.textContent = `Pendekar: ${this.save.profile.playerName}`;
    this.el.btnContinue.classList.toggle("hidden", !this.save.hasValidRun());

    if (this.arena) {
      this.arena.applyTheme("village");
      this.arena.setCameraMode("menu");
    }
    this.audio.startMusic("menu");
  }

  _clearFighters() {
    if (this.player) {
      if (this.arena) this.arena.removeFighter(this.player);
      this.player.dispose();
      this.player = null;
    }
    if (this.enemy) {
      if (this.arena) this.arena.removeFighter(this.enemy);
      this.enemy.dispose();
      this.enemy = null;
    }
  }

  loadStage(stageIdx) {
    clearTimeout(this._roundEndTimer);
    this._roundEndTimer = null;

    const safeIdx = Math.max(0, Math.min(stageIdx, CAMPAIGN_STAGES.length - 1));
    const stage = CAMPAIGN_STAGES[safeIdx];
    this.save.saveRun({ stageIndex: safeIdx });
    this._clearFighters();

    this.el.mainMenu.classList.add("hidden");
    this.el.resultModal.classList.add("hidden");
    this.el.pauseModal.classList.add("hidden");

    this.arena.applyTheme(stage.theme);

    const playerWeapon = this.save.run ? this.save.run.weapon : "unarmed";
    this.player = new Fighter3D({
      isPlayer: true,
      name: this.save.profile.playerName,
      maxHp: 110,
      maxStamina: 100,
      weapon: playerWeapon,
      startX: -2.4,
      tintPrimary: 0x1e293b,
      tintAccent: 0xe0b354
    });

    this.enemy = new Fighter3D({
      isPlayer: false,
      name: stage.opponent.name,
      maxHp: stage.opponent.maxHp,
      maxStamina: stage.opponent.maxStamina,
      weapon: stage.opponent.weapon,
      bossType: stage.bossType,
      startX: 2.4,
      tintPrimary: stage.opponent.tintPrimary,
      tintAccent: stage.opponent.tintAccent
    });

    this.arena.addFighter(this.player);
    this.arena.addFighter(this.enemy);

    if (!this.ai) {
      this.ai = new AIController(this.enemy, stage.opponent.ai, stage.bossType);
    } else {
      this.ai.reset(this.enemy, stage.opponent.ai, stage.bossType);
    }

    this._setupHUD(stage);
    this._startDialogue(stage.introDialogue, "intro");
  }

  _setupHUD(stage) {
    this.el.hudPlayerName.textContent = this.player.name.toUpperCase();
    this.el.hudPlayerWeapon.textContent = this.player.getWeaponStats().name;
    this.el.hudEnemyName.textContent = this.enemy.name.toUpperCase();
    this.el.hudStageTag.textContent = stage.tag;
    this.el.hudStageTitle.textContent = stage.title;

    if (stage.bossType) {
      this.el.hudBossBadge.classList.remove("hidden");
      this.el.hudBossBadge.textContent =
        stage.bossType === "finalboss" ? "FINAL BOSS • FASE 1" : "MINI-BOSS • FASE 1";
    } else {
      this.el.hudBossBadge.classList.add("hidden");
    }

    this.el.hudPlayerHpDelay.style.width = "100%";
    this.el.hudEnemyHpDelay.style.width = "100%";
    this._updateTouchVisibility();
    this._updateHUD();
  }

  _startDialogue(lines, type) {
    this.mode = "dialogue";
    this.input.clearAll();
    this.dialogueQueue = lines || [];
    this.dialogueIndex = 0;
    this.dialogueType = type;

    if (this.dialogueQueue.length === 0) {
      this._finishDialogue();
      return;
    }

    this.el.hud.classList.add("hidden");
    this.el.dialogueOverlay.classList.remove("hidden");
    this._renderCurrentDialogueLine();
  }

  _renderCurrentDialogueLine() {
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) return;
    const pName = this.save.profile.playerName;
    const speaker = line.speaker.replaceAll("{PLAYER}", pName);
    const text = line.text.replaceAll("{PLAYER}", pName);

    this.el.dialogueSpeaker.textContent = speaker;
    this.el.dialogueRole.textContent = line.role;
    this.el.dialogueText.textContent = text;
    this.el.dialogueProgress.textContent = `${this.dialogueIndex + 1} / ${this.dialogueQueue.length}`;

    const focusX =
      line.side === "player"
        ? (this.player ? this.player.x : -2)
        : (this.enemy ? this.enemy.x : 2);
    this.arena.setCameraMode("dialogue", focusX);
  }

  _advanceDialogue() {
    this.dialogueIndex++;
    if (this.dialogueIndex >= this.dialogueQueue.length) {
      this._finishDialogue();
    } else {
      this._renderCurrentDialogueLine();
    }
  }

  _finishDialogue() {
    this.el.dialogueOverlay.classList.add("hidden");
    this.input.lockInputFor(250);
    const stageIdx = this.save.run ? this.save.run.stageIndex : 0;
    const stage = CAMPAIGN_STAGES[stageIdx] || CAMPAIGN_STAGES[0];

    if (this.dialogueType === "intro") {
      if (stage.isWeaponChoice && this.save.run && this.save.run.weapon === "unarmed") {
        this.mode = "weapon_choice";
        this.el.weaponModal.classList.remove("hidden");
      } else {
        this._beginCombatCountdown(stage);
      }
    } else {
      this._showStageVictoryResult(stage);
    }
  }

  _selectWeaponAndStart(weaponId) {
    this.audio.playCue("parry");
    this.save.saveRun({ weapon: weaponId });
    this.player.equipWeapon(weaponId);
    this.el.hudPlayerWeapon.textContent = this.player.getWeaponStats().name;
    this.el.weaponModal.classList.add("hidden");
    this.input.lockInputFor(250);

    const stage = CAMPAIGN_STAGES[this.save.run.stageIndex];
    this._beginCombatCountdown(stage);
  }

  _beginCombatCountdown(stage) {
    this.mode = "countdown";
    this.countdownTimer = 1100;
    this.el.hud.classList.remove("hidden");
    this.el.roundBanner.textContent = "BERSIAP";
    this.el.roundBanner.classList.remove("hidden");
    this.arena.setCameraMode("combat");
    this.audio.startMusic(stage.bossType ? "boss" : "combat");
  }

  pauseGame() {
    this._prevModeBeforePause = this.mode;
    this.mode = "paused";
    this.input.clearAll();
    this.el.pauseModal.classList.remove("hidden");
  }

  resumeGame() {
    this.el.pauseModal.classList.add("hidden");
    this.input.lockInputFor(180);
    this.mode = this._prevModeBeforePause || "combat";
  }

  _handleGlobalEscape() {
    if (!this.input.consumePause()) return false;

    // Tutup modal sekunder terlebih dahulu jika terbuka
    const subModals = [
      this.el.settingsModal,
      this.el.controlsModal,
      this.el.codexModal,
      this.el.creditsModal,
      this.el.nameModal
    ];
    for (const modal of subModals) {
      if (!modal.classList.contains("hidden")) {
        modal.classList.add("hidden");
        return true;
      }
    }

    if (this.mode === "paused") {
      this.resumeGame();
      return true;
    }

    if (this.mode === "combat" || this.mode === "countdown") {
      this.pauseGame();
      return true;
    }

    return false;
  }

  _updateHUD() {
    if (!this.player || !this.enemy) return;

    const pPct = Math.max(0, (this.player.hp / this.player.maxHp) * 100);
    const ePct = Math.max(0, (this.enemy.hp / this.enemy.maxHp) * 100);
    this.el.hudPlayerHp.style.width = `${pPct}%`;
    this.el.hudPlayerHpDelay.style.width = `${pPct}%`;
    this.el.hudEnemyHp.style.width = `${ePct}%`;
    this.el.hudEnemyHpDelay.style.width = `${ePct}%`;

    this.el.hudPlayerHpText.textContent = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;
    this.el.hudEnemyHpText.textContent = `${Math.ceil(this.enemy.hp)} / ${this.enemy.maxHp}`;

    this.el.hudPlayerStamina.style.width = `${(this.player.stamina / this.player.maxStamina) * 100}%`;
    this.el.hudEnemyStamina.style.width = `${(this.enemy.stamina / this.enemy.maxStamina) * 100}%`;

    if (this.player.comboCount >= 2) {
      this.el.comboDisplay.classList.remove("hidden");
      this.el.comboCount.textContent = String(this.player.comboCount);
    } else {
      this.el.comboDisplay.classList.add("hidden");
    }
  }

  _showBanner(text, durationMs = 1100, isTelegraph = false) {
    const target = isTelegraph ? this.el.telegraphBanner : this.el.roundBanner;
    target.textContent = text;
    target.classList.remove("hidden");
    clearTimeout(target._hideTimer);
    target._hideTimer = setTimeout(() => {
      target.classList.add("hidden");
    }, durationMs);
  }

  _handlePlayerInput(dt) {
    const state = this.input.getState();
    const p = this.player;

    if (p.canAct()) {
      const buffered = this.input.consumeBufferedAction(["evade", "heavy", "light", "jump", "guard_start"]);
      if (buffered === "evade" && p.startEvade(state.moveX)) {
        this.audio.playCue("evade");
        return;
      }
      if (buffered === "heavy" && p.startAttack("heavy")) {
        this.audio.playCue("swing");
        return;
      }
      if (buffered === "light" && p.startAttack("light")) {
        this.audio.playCue("swing");
        return;
      }
      if (buffered === "jump" && p.jump()) {
        this.audio.playCue("footstep");
        return;
      }

      if (state.guard && p.stamina > 6) {
        if (p.state !== "guard") {
          p.state = "guard";
          // Hanya beri window parry jika tombol guard baru ditekan, bukan ditahan sejak stun
          p.guardStartedAt = buffered === "guard_start" ? performance.now() : 0;
        }
        return;
      }

      if (state.down) {
        p.state = "crouch";
        return;
      }

      if (state.moveX !== 0) {
        p.state = "walk";
        p.x += state.moveX * COMBAT_CONFIG.walkSpeed * dt;
      } else {
        p.state = "idle";
      }
    }
  }

  _resolveCombatCollisions() {
    const dx = this.enemy.x - this.player.x;
    const minSep = ARENA_CONFIG.minSeparation;
    if (Math.abs(dx) < minSep && Math.abs(this.player.y - this.enemy.y) < 1.1) {
      const push = (minSep - Math.abs(dx)) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      this.player.x -= sign * push;
      this.enemy.x += sign * push;
    }

    this._checkAttackHit(this.player, this.enemy);
    this._checkAttackHit(this.enemy, this.player);
  }

  _checkAttackHit(attacker, defender) {
    if (!attacker.isAttackActive() || attacker.hasDealtHitThisAttack || !attacker.currentMove) {
      return;
    }

    const move = attacker.currentMove;
    const wStats = attacker.getWeaponStats();
    const reach = move.range + wStats.rangeBonus;

    const dirToDef = defender.x - attacker.x;
    if (Math.sign(dirToDef) !== attacker.facing && Math.abs(dirToDef) > 0.25) {
      return;
    }

    if (Math.abs(dirToDef) > reach || Math.abs(defender.y - attacker.y) > 1.25) {
      return;
    }

    if (defender.isInvulnerable()) {
      return;
    }

    attacker.hasDealtHitThisAttack = true;
    const impactX = (attacker.x + defender.x) * 0.5;
    const impactY = defender.y + 1.15;

    // Cek Parry (Tangkisan Tepat Waktu)
    if (defender.isParrying() && attacker.state === "attack_light") {
      this.audio.playCue("parry");
      this.arena.spawnImpactVFX(impactX, impactY, 0x34d399, 1.45);
      this.arena.triggerShake(0.14, this.save.settings.screenShake);
      attacker.state = "hitstun";
      attacker.stateTimer = 420;
      attacker.currentMove = null;
      this._showBanner("TANGKISAN SEMPURNA!", 800);

      if (defender.isPlayer && this.save.run) {
        this.save.run.stats.parriesLanded += 1;
      }
      return;
    }

    // Hitung Damage & Combo Scaling
    const scaleIdx = Math.min(attacker.comboCount, COMBAT_CONFIG.comboDamageScaling.length - 1);
    const comboMult = COMBAT_CONFIG.comboDamageScaling[scaleIdx];
    const rawDamage = move.baseDamage * wStats.damageMultiplier * comboMult;

    // Cek Guard / Block
    if (defender.state === "guard" && defender.stamina > 0) {
      const chip = Math.max(1, Math.round(rawDamage * COMBAT_CONFIG.chipDamageRatio));
      defender.stamina = Math.max(0, defender.stamina - rawDamage * COMBAT_CONFIG.guardStaminaDrainRatio);
      defender.hp = Math.max(0, defender.hp - chip);
      defender.vx = attacker.facing * (move.knockback * 0.45);

      this.audio.playCue("block");
      this.arena.spawnImpactVFX(impactX, impactY, 0x60a5fa, 0.9);
      this.arena.triggerShake(0.06, this.save.settings.screenShake);

      if (defender.stamina <= 0) {
        defender.state = "hitstun";
        defender.stateTimer = COMBAT_CONFIG.guardBreakStunMs;
        this._showBanner("PERTAHANAN JEBOL!", 900);
      }
      return;
    }

    // Hit Masuk Penuh
    const finalDamage = Math.max(1, Math.round(rawDamage));
    defender.takeDamage(
      finalDamage,
      move.hitstunMs * wStats.staggerBonus,
      move.knockback,
      attacker.facing,
      move.causesKnockdown
    );

    attacker.comboCount += 1;
    attacker.comboTimer = COMBAT_CONFIG.comboResetMs;
    defender.comboCount = 0;

    if (attacker.isPlayer && this.save.run) {
      this.save.run.stats.hitsLanded += 1;
      this.save.run.stats.maxCombo = Math.max(this.save.run.stats.maxCombo, attacker.comboCount);
    }

    this.hitstopTimer = this.save.settings.reducedMotion ? 0 : move.hitstopMs;
    this.arena.triggerShake(move.shakeIntensity, this.save.settings.screenShake);
    this.arena.spawnImpactVFX(impactX, impactY, wStats.trailColor, move.causesKnockdown ? 1.5 : 1.0);
    this.audio.playCue(move.causesKnockdown ? "heavyHit" : "lightHit");
  }

  _checkRoundOutcome() {
    if (this.enemy.hp <= 0) {
      this.mode = "round_end";
      this.player.state = "victory";
      this.enemy.state = "defeat";
      this.audio.playCue("victory");
      this._showBanner("KEMENANGAN!", 1300);

      const stage = CAMPAIGN_STAGES[this.save.run.stageIndex];
      const unlocked = new Set(this.save.run.unlockedCodex || []);
      unlocked.add(stage.codexId);
      this.save.saveRun({
        unlockedCodex: Array.from(unlocked),
        stats: {
          ...this.save.run.stats,
          wins: (this.save.run.stats.wins || 0) + 1
        }
      });

      clearTimeout(this._roundEndTimer);
      this._roundEndTimer = setTimeout(() => {
        if (this.mode !== "round_end") return;
        this._startDialogue(stage.outroDialogue, "outro");
      }, 1350);
    } else if (this.player.hp <= 0) {
      this.mode = "round_end";
      this.player.state = "defeat";
      this.enemy.state = "victory";
      this.input.clearAll();
      this.audio.playCue("defeat");
      this._showBanner("GUGUR DI GELANGGANG", 1300);

      const statsSnapshot = { ...(this.save.run ? this.save.run.stats : {}) };
      this.save.hardResetOnDefeat();

      clearTimeout(this._roundEndTimer);
      this._roundEndTimer = setTimeout(() => {
        if (this.mode !== "round_end") return;
        this._showDefeatResult(statsSnapshot);
      }, 1350);
    }
  }

  _showStageVictoryResult(stage) {
    this.mode = "result";
    this.el.hud.classList.add("hidden");
    this.el.resultModal.classList.remove("hidden");

    const codexEntry = CODEX_ENTRIES.find((c) => c.id === stage.codexId);
    const isFinalStage = this.save.run.stageIndex >= CAMPAIGN_STAGES.length - 1;
    const stats = this.save.run.stats;

    if (codexEntry) {
      this.el.resultCulturalBox.classList.remove("hidden");
      this.el.resultCulturalTitle.textContent = `Codex Budaya Terbuka: ${codexEntry.title}`;
      this.el.resultCulturalText.textContent = codexEntry.summary;
    } else {
      this.el.resultCulturalBox.classList.add("hidden");
    }

    this.el.resultStatsBox.innerHTML = `
      <span>Pendekar: <strong>${this.save.profile.playerName}</strong></span>
      <span>Pusaka: <strong>${this.player.getWeaponStats().name}</strong></span>
      <span>Serangan Masuk: <strong>${stats.hitsLanded}</strong></span>
      <span>Kombo Tertinggi: <strong>${stats.maxCombo}</strong></span>
    `;

    if (isFinalStage) {
      const pName = this.save.profile.playerName;
      this.el.resultEyebrow.textContent = "EPILOG — JURUS YANG DITERUSKAN";
      this.el.resultTitle.textContent = `${pName.toUpperCase()}, JAWARA NUSANTARA`;
      this.el.resultMessage.textContent =
        `Kabut Kelam telah sirna dari kepulauan Nusantara. Berkat keteguhan ${pName}, setiap perguruan kembali berdialog, saling menghormati warisan tradisi masing-masing, dan menjaga persatuan tanpa menghapus jati diri.`;
      this.save.completeCampaignVictory();

      this.el.btnResultPrimary.textContent = "Kembali ke Menu Utama";
      this.el.btnResultSecondary.classList.add("hidden");
      this.el.btnResultPrimary.onclick = () => {
        this.audio.playCue("menuSelect");
        this.showMainMenu();
      };
    } else {
      const nextIdx = this.save.run.stageIndex + 1;
      const nextStage = CAMPAIGN_STAGES[nextIdx];
      this.save.saveRun({ stageIndex: nextIdx });

      this.el.resultEyebrow.textContent = `${stage.tag} SELESAI`;
      this.el.resultTitle.textContent = stage.title;
      this.el.resultMessage.textContent = `Babak berikutnya: ${nextStage.tag} — ${nextStage.title} (${nextStage.location}).`;

      this.el.btnResultPrimary.textContent = "Lanjut ke Babak Berikutnya";
      this.el.btnResultSecondary.classList.remove("hidden");
      this.el.btnResultPrimary.onclick = () => {
        this.audio.playCue("menuSelect");
        this.loadStage(nextIdx);
      };
      this.el.btnResultSecondary.onclick = () => {
        this.audio.playCue("menuSelect");
        this.showMainMenu();
      };
    }
  }

  _showDefeatResult(statsSnapshot) {
    this.mode = "result";
    this.el.hud.classList.add("hidden");
    this.el.resultModal.classList.remove("hidden");

    this.el.resultEyebrow.textContent = "KEKALAHAN — HARD RESET AKTIF";
    this.el.resultTitle.textContent = "PERJALANAN BERAKHIR";
    this.el.resultMessage.textContent =
      "Perjalanan berakhir. Semua progres perjalanan ini telah direset. Pengaturan dan nama pendekarmu tetap tersimpan.";
    this.el.resultCulturalBox.classList.add("hidden");

    this.el.resultStatsBox.innerHTML = `
      <span>Pendekar: <strong>${this.save.profile.playerName}</strong></span>
      <span>Babak Dimenangkan: <strong>${statsSnapshot.wins || 0}</strong></span>
      <span>Serangan Masuk: <strong>${statsSnapshot.hitsLanded || 0}</strong></span>
    `;

    this.el.btnResultPrimary.textContent = "Mulai Perjalanan Baru";
    this.el.btnResultSecondary.classList.remove("hidden");
    this.el.btnResultPrimary.onclick = () => {
      this.audio.playCue("menuSelect");
      this.save.startNewRun();
      this.loadStage(0);
    };
    this.el.btnResultSecondary.onclick = () => {
      this.audio.playCue("menuSelect");
      this.showMainMenu();
    };
  }

  _renderCodex() {
    const unlockedSet = new Set(
      this.save.run && this.save.run.unlockedCodex
        ? this.save.run.unlockedCodex
        : ["padepokan_etika"]
    );

    this.el.codexList.innerHTML = CODEX_ENTRIES.map((entry) => {
      const isUnlocked = unlockedSet.has(entry.id) || this.save.profile.completedRuns > 0;
      return `
        <article class="codex-card ${isUnlocked ? "unlocked" : ""}">
          <span class="eyebrow">${entry.category}</span>
          <h4>${isUnlocked ? entry.title : "🔒 Catatan Terkunci"}</h4>
          <p>${
            isUnlocked
              ? entry.summary
              : "Selesaikan babak terkait dalam perjalanan untuk membuka catatan budaya ini."
          }</p>
        </article>
      `;
    }).join("");
  }

  _loop(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    this._handleGlobalEscape();

    if (this.mode === "paused") {
      requestAnimationFrame((t) => this._loop(t));
      return;
    }

    const debugMode = Boolean(this.save.settings.debugHitbox);
    const reducedMotion = Boolean(this.save.settings.reducedMotion);

    if (this.mode === "countdown") {
      this.countdownTimer -= dt * 1000;
      this.player.update(dt, this.enemy.x, debugMode, reducedMotion);
      this.enemy.update(dt, this.player.x, debugMode, reducedMotion);
      if (this.countdownTimer <= 0) {
        this.mode = "combat";
        this._showBanner("MULAI!", 650);
      }
    } else if (this.mode === "combat") {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt * 1000;
      } else {
        this._handlePlayerInput(dt);
        this.ai.update(
          dt,
          this.player,
          (phase, msg) => {
            this.audio.playCue("bossCue");
            this.el.hudBossBadge.textContent = `${
              this.enemy.bossType === "finalboss" ? "FINAL BOSS" : "MINI-BOSS"
            } • FASE ${phase}`;
            this._showBanner(msg, 1200);
          },
          (telegraphText) => {
            this._showBanner(telegraphText, 650, true);
          }
        );

        this.player.update(dt, this.enemy.x, debugMode, reducedMotion);
        this.enemy.update(dt, this.player.x, debugMode, reducedMotion);
        this._resolveCombatCollisions();
        this._updateHUD();
        this._checkRoundOutcome();
      }
    } else if (this.player && this.enemy) {
      this.player.update(dt, this.enemy.x, debugMode, reducedMotion);
      this.enemy.update(dt, this.player.x, debugMode, reducedMotion);
    }

    if (this.arena) {
      const px = this.player ? this.player.x : -2;
      const ex = this.enemy ? this.enemy.x : 2;
      this.arena.update(dt, px, ex);
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.__WIRATAMA__ = new WiratamaGame();
});
