/**
 * WIRATAMA: Jawara Nusantara
 * Manajemen Penyimpanan Lokal (Settings, Profile, Run) & Atomic Hard Reset saat Kalah
 */

import {
  DEFAULT_SETTINGS,
  DEFAULT_PROFILE,
  createInitialRunState
} from "../config.js";

const KEYS = {
  SETTINGS: "wiratama_settings_v1",
  PROFILE: "wiratama_profile_v1",
  RUN: "wiratama_run_v1"
};

export class SaveSystem {
  constructor() {
    this.settings = this.loadSettings();
    this.profile = this.loadProfile();
    this.run = this.loadRun();
  }

  _safeRead(key, fallbackFactory) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallbackFactory();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || parsed.saveVersion !== 1) {
        return fallbackFactory();
      }
      return { ...fallbackFactory(), ...parsed };
    } catch {
      return fallbackFactory();
    }
  }

  _safeWrite(key, data) {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  loadSettings() {
    return this._safeRead(KEYS.SETTINGS, () => ({ ...DEFAULT_SETTINGS }));
  }

  saveSettings(partial) {
    this.settings = { ...this.settings, ...partial, saveVersion: 1 };
    this._safeWrite(KEYS.SETTINGS, this.settings);
    return this.settings;
  }

  loadProfile() {
    return this._safeRead(KEYS.PROFILE, () => ({ ...DEFAULT_PROFILE }));
  }

  saveProfile(partial) {
    this.profile = { ...this.profile, ...partial, saveVersion: 1 };
    this._safeWrite(KEYS.PROFILE, this.profile);
    return this.profile;
  }

  loadRun() {
    try {
      const raw = window.localStorage.getItem(KEYS.RUN);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.saveVersion !== 1 || !parsed.active) {
        return null;
      }
      const base = createInitialRunState();
      return {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) }
      };
    } catch {
      return null;
    }
  }

  hasValidRun() {
    return Boolean(this.run && this.run.active && typeof this.run.stageIndex === "number");
  }

  startNewRun() {
    this.run = createInitialRunState();
    this._safeWrite(KEYS.RUN, this.run);
    return this.run;
  }

  saveRun(partial) {
    if (!this.run) {
      this.run = createInitialRunState();
    }
    this.run = {
      ...this.run,
      ...partial,
      saveVersion: 1
    };
    this._safeWrite(KEYS.RUN, this.run);
    return this.run;
  }

  /**
   * HARD RESET ATOMIK SAAT KALAH:
   * Menghapus seluruh progres run aktif dan menulis ulang state awal,
   * namun mempertahankan settings & nama pendekar (profile).
   */
  hardResetOnDefeat() {
    this.run = null;
    try {
      window.localStorage.removeItem(KEYS.RUN);
    } catch {
      // Fallback overwrite if removeItem blocked
      this._safeWrite(KEYS.RUN, { saveVersion: 1, active: false });
    }
  }

  completeCampaignVictory() {
    this.saveProfile({
      completedRuns: (this.profile.completedRuns || 0) + 1
    });
    this.hardResetOnDefeat();
  }
}
