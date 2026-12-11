/**
 * WIRATAMA: Jawara Nusantara
 * Konfigurasi Global, Balancing Combat, & Konstanta Arena 3D
 * Dikembangkan oleh Tim SiHitamGames Studio
 */

export const GAME_VERSION = "3.2.0";

export const ARENA_CONFIG = {
  minX: -6.2,
  maxX: 6.2,
  groundY: 0,
  gravity: -28.0,
  minSeparation: 0.95
};

export const COMBAT_CONFIG = {
  inputBufferMs: 160,
  parryWindowMs: 170,
  comboResetMs: 1450,
  comboDamageScaling: [1.0, 0.92, 0.82, 0.72, 0.62, 0.55],
  chipDamageRatio: 0.18,
  guardStaminaDrainRatio: 0.65,
  staminaRegenPerSec: 22,
  guardBreakStunMs: 950,
  evadeDurationMs: 280,
  evadeIframeMs: 210,
  evadeCooldownMs: 520,
  evadeSpeed: 9.8,
  walkSpeed: 4.4,
  jumpVelocity: 10.6
};

export const WEAPON_STATS = {
  unarmed: {
    id: "unarmed",
    name: "Tangan Kosong",
    damageMultiplier: 1.0,
    speedMultiplier: 1.0,
    rangeBonus: 0.0,
    staggerBonus: 1.0,
    trailColor: 0xe0b354
  },
  keris: {
    id: "keris",
    name: "Keris Pusaka",
    damageMultiplier: 1.32,
    speedMultiplier: 0.88,
    rangeBonus: 0.42,
    staggerBonus: 1.35,
    trailColor: 0xf7d683
  },
  karambit: {
    id: "karambit",
    name: "Karambit Kembar",
    damageMultiplier: 0.94,
    speedMultiplier: 1.24,
    rangeBonus: -0.1,
    staggerBonus: 0.95,
    trailColor: 0x60a5fa
  }
};

export const MOVES = {
  light: {
    id: "light",
    startupMs: 110,
    activeMs: 95,
    recoveryMs: 210,
    baseDamage: 9,
    staminaCost: 8,
    hitstunMs: 210,
    knockback: 2.4,
    range: 1.55,
    hitstopMs: 38,
    shakeIntensity: 0.08,
    causesKnockdown: false
  },
  heavy: {
    id: "heavy",
    startupMs: 260,
    activeMs: 120,
    recoveryMs: 360,
    baseDamage: 18,
    staminaCost: 18,
    hitstunMs: 360,
    knockback: 5.2,
    range: 1.85,
    hitstopMs: 75,
    shakeIntensity: 0.22,
    causesKnockdown: true
  }
};

export const DEFAULT_SETTINGS = {
  saveVersion: 1,
  masterVolume: 0.8,
  musicVolume: 0.6,
  sfxVolume: 0.85,
  screenShake: "normal",
  reducedMotion: false,
  showNumbers: false,
  debugHitbox: false,
  inputMode: "auto"
};

export const DEFAULT_PROFILE = {
  saveVersion: 1,
  playerName: "Kelana",
  completedRuns: 0
};

export function createInitialRunState() {
  return {
    saveVersion: 1,
    active: true,
    stageIndex: 0,
    weapon: "unarmed",
    unlockedCodex: ["padepokan_etika"],
    stats: {
      wins: 0,
      hitsLanded: 0,
      parriesLanded: 0,
      maxCombo: 0
    }
  };
}
