/**
 * WIRATAMA: Jawara Nusantara
 * AI Lawan Berbasis Finite State Machine, Reaction Delay, Telegraph, & Multi-Phase Boss
 */

export class AIController {
  constructor(fighter, aiConfig, bossType = null) {
    this.fighter = fighter;
    this.config = aiConfig;
    this.bossType = bossType;
    this.decisionTimer = 350;
    this.currentIntent = "approach";
    this.moveDir = 0;
    this.wantsGuard = false;
  }

  reset(fighter, aiConfig, bossType = null) {
    this.fighter = fighter;
    this.config = aiConfig;
    this.bossType = bossType;
    this.decisionTimer = 350;
    this.currentIntent = "approach";
    this.moveDir = 0;
    this.wantsGuard = false;
  }

  update(dt, player, onBossPhaseChange, onTelegraph) {
    const dtMs = dt * 1000;
    const f = this.fighter;

    if (f.state === "defeat" || player.state === "defeat") {
      this.moveDir = 0;
      this.wantsGuard = false;
      return;
    }

    // Evaluasi Transisi Fase Boss berdasarkan HP
    const hpRatio = f.hp / f.maxHp;
    if (this.bossType === "miniboss" && f.bossPhase === 1 && hpRatio <= 0.52) {
      f.bossPhase = 2;
      if (onBossPhaseChange) onBossPhaseChange(2, "Jagabaya memasuki Fase 2: Gempuran Benteng!");
    } else if (this.bossType === "finalboss") {
      if (f.bossPhase === 1 && hpRatio <= 0.66) {
        f.bossPhase = 2;
        if (onBossPhaseChange) onBossPhaseChange(2, "Kala Wisesa Fase 2: Gelombang Kabut!");
      } else if (f.bossPhase === 2 && hpRatio <= 0.33) {
        f.bossPhase = 3;
        if (onBossPhaseChange) onBossPhaseChange(3, "Kala Wisesa Fase 3: Amukan Bayang Terakhir!");
      }
    }

    this.decisionTimer -= dtMs;
    const dist = Math.abs(player.x - f.x);
    const phaseBoost = (f.bossPhase - 1) * 0.08;

    if (this.decisionTimer <= 0) {
      this.decisionTimer = Math.max(160, this.config.reactionMs - (f.bossPhase - 1) * 35);
      this._chooseIntent(dist, player, phaseBoost, onTelegraph);
    }

    this._executeIntent(dt, dist);
  }

  _chooseIntent(dist, player, phaseBoost, onTelegraph) {
    const f = this.fighter;
    if (!f.canAct()) return;

    // Jika lawan sedang kebal bangkit (wake-up), jaga jarak taktis daripada membuang stamina
    if (player.isInvulnerable() && dist < 2.0) {
      this.currentIntent = Math.random() < 0.6 ? "guard" : "retreat";
      return;
    }

    const roll = Math.random();
    const playerAttacking = player.state === "attack_light" || player.state === "attack_heavy";

    // Reaksi bertahan atau menghindar jika pemain menyerang dalam jangkauan
    if (playerAttacking && dist < 2.3) {
      if (roll < this.config.guardChance + phaseBoost) {
        this.currentIntent = "guard";
        return;
      }
      if (roll < this.config.guardChance + this.config.evadeChance) {
        f.startEvade(-f.facing);
        this.currentIntent = "reposition";
        return;
      }
    }

    // Jika terlalu jauh, dekati pemain
    if (dist > 2.15) {
      this.currentIntent = "approach";
      return;
    }

    // Dalam jarak serang
    if (roll < this.config.aggression + phaseBoost) {
      const heavyRoll = Math.random();
      if (heavyRoll < this.config.heavyChance + phaseBoost && f.stamina >= 22) {
        this.currentIntent = "attack_heavy";
        if (onTelegraph && (this.bossType || Math.random() < 0.65)) {
          onTelegraph(`${f.name}: Serangan Berat!`);
        }
      } else {
        this.currentIntent = "attack_light";
      }
    } else if (roll < 0.82) {
      this.currentIntent = "guard";
    } else {
      this.currentIntent = "retreat";
    }
  }

  _executeIntent(dt, dist) {
    const f = this.fighter;
    this.moveDir = 0;
    this.wantsGuard = false;

    if (!f.canAct()) return;

    switch (this.currentIntent) {
      case "approach":
        if (dist > 1.55) {
          this.moveDir = f.facing;
          f.state = "walk";
          f.x += this.moveDir * 3.8 * dt;
        } else {
          f.state = "idle";
        }
        break;
      case "retreat":
        this.moveDir = -f.facing;
        f.state = "walk";
        f.x += this.moveDir * 3.1 * dt;
        break;
      case "guard":
        this.wantsGuard = true;
        if (f.state !== "guard") {
          f.state = "guard";
          f.guardStartedAt = performance.now();
        }
        break;
      case "attack_light":
        f.startAttack("light");
        this.currentIntent = "reposition";
        break;
      case "attack_heavy":
        f.startAttack("heavy");
        this.currentIntent = "reposition";
        break;
      default:
        if (f.state === "walk" || f.state === "guard") {
          f.state = "idle";
        }
        break;
    }
  }
}
