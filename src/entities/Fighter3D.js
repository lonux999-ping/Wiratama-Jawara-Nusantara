/**
 * WIRATAMA: Jawara Nusantara
 * Model Karakter 3D Hierarkis Berartikulasi, Senjata 3D Nyata (Keris, Karambit, Gada),
 * Tekstur Kain Nusantara Prosedural, State Machine, & Hitbox/Hurtbox 3D
 */

import * as THREE from "three";
import { ARENA_CONFIG, COMBAT_CONFIG, MOVES, WEAPON_STATS } from "../config.js";

function createNusantaraFabricTexture(primaryHex, accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(accentHex);

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.fillStyle = `#${c1.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);

  // Motif Geometris Kawung & Garis Tenun Nusantara
  ctx.strokeStyle = `#${c2.getHexString()}`;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.45;

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y + 16);
      ctx.lineTo(x + 32, y + 16);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export class Fighter3D {
  constructor(options) {
    this.isPlayer = Boolean(options.isPlayer);
    this.name = options.name || "Pendekar";
    this.maxHp = options.maxHp || 100;
    this.hp = this.maxHp;
    this.maxStamina = options.maxStamina || 100;
    this.stamina = this.maxStamina;
    this.weaponId = options.weapon || "unarmed";
    this.bossType = options.bossType || null;
    this.bossPhase = 1;

    this.x = options.startX || (this.isPlayer ? -2.4 : 2.4);
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.isPlayer ? 1 : -1;

    // Combat State Machine
    this.state = "idle";
    this.stateTimer = 0;
    this.currentMove = null;
    this.hasDealtHitThisAttack = false;
    this.guardStartedAt = 0;
    this.evadeCooldownTimer = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.animClock = Math.random() * 10;
    this.flashTimer = 0;

    this.tintPrimary = options.tintPrimary ?? (this.isPlayer ? 0x1e293b : 0x7f1d1d);
    this.tintAccent = options.tintAccent ?? 0xe0b354;

    this.root = new THREE.Group();
    this.rig = {};
    this.weaponMeshes = {};
    this._buildCharacterMesh();
    this.equipWeapon(this.weaponId);
    this.syncTransform();
  }

  _buildCharacterMesh() {
    const scale = this.bossType === "finalboss" ? 1.15 : this.bossType === "miniboss" ? 1.1 : 1.0;
    this.root.scale.set(scale, scale, scale);

    this.fabricTex = createNusantaraFabricTexture(this.tintPrimary, this.tintAccent);
    this.clothMat = new THREE.MeshStandardMaterial({
      map: this.fabricTex,
      roughness: 0.68,
      metalness: 0.12
    });
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xc68b59,
      roughness: 0.55,
      metalness: 0.05
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: this.tintAccent,
      roughness: 0.3,
      metalness: 0.8
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.8
    });

    // Pelvis / Pinggul (Root gerak utama)
    const pelvis = new THREE.Group();
    pelvis.position.y = 0.96;
    this.root.add(pelvis);
    this.rig.pelvis = pelvis;

    const hipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.26), this.clothMat);
    hipMesh.castShadow = true;
    pelvis.add(hipMesh);

    // Sabuk & Kain Sampur Nusantara
    const beltMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.09, 0.29), goldMat);
    beltMesh.position.y = 0.08;
    pelvis.add(beltMesh);

    const sampur = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.04), goldMat);
    sampur.position.set(0.18, -0.18, 0.14);
    sampur.rotation.z = -0.12;
    pelvis.add(sampur);
    this.rig.sampur = sampur;

    // Torso / Dada
    const torso = new THREE.Group();
    torso.position.y = 0.12;
    pelvis.add(torso);
    this.rig.torso = torso;

    const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.28), this.clothMat);
    chestMesh.position.y = 0.27;
    chestMesh.castShadow = true;
    torso.add(chestMesh);

    // Ornamen Bahu / Kerah Adat
    const collarMesh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 16), goldMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 0.53;
    torso.add(collarMesh);

    // Jubah untuk Final Boss Kala Wisesa
    if (this.bossType === "finalboss") {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.05), darkMat);
      cape.position.set(0, -0.05, -0.17);
      cape.rotation.x = 0.14;
      cape.castShadow = true;
      torso.add(cape);
      this.rig.cape = cape;
    }

    // Kepala & Iket Kepala / Mahkota
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.62;
    torso.add(headGroup);
    this.rig.head = headGroup;

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), this.skinMat);
    headMesh.position.y = 0.12;
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Iket Kepala Nusantara (Udeng / Destar)
    const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.165, 0.09, 16), this.clothMat);
    headband.position.y = 0.18;
    headGroup.add(headband);

    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 6), goldMat);
    crest.position.set(0, 0.25, 0.12);
    crest.rotation.x = 0.35;
    headGroup.add(crest);

    // Lengan Kiri & Kanan
    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.31, 0.46, 0);
      torso.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 6, 10), this.clothMat);
      upperArm.position.y = -0.15;
      upperArm.castShadow = true;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.y = -0.31;
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), this.skinMat);
      forearm.position.y = -0.13;
      forearm.castShadow = true;
      elbow.add(forearm);

      const hand = new THREE.Group();
      hand.position.y = -0.27;
      elbow.add(hand);

      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), this.skinMat);
      hand.add(fist);

      return { shoulder, elbow, hand };
    };

    this.rig.leftArm = buildArm(-1);
    this.rig.rightArm = buildArm(1);

    // Kaki Kiri & Kanan
    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.13, -0.08, 0);
      pelvis.add(hip);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 10), this.clothMat);
      thigh.position.y = -0.2;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 6, 10), darkMat);
      shin.position.y = -0.2;
      shin.castShadow = true;
      knee.add(shin);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.26), darkMat);
      foot.position.set(0, -0.4, 0.05);
      foot.castShadow = true;
      knee.add(foot);

      return { hip, knee, foot };
    };

    this.rig.leftLeg = buildLeg(-1);
    this.rig.rightLeg = buildLeg(1);

    // Bangun Model Senjata 3D di Tangan
    this._buildWeapons();

    // Debug Hitbox & Hurtbox 3D Wireframes
    const hurtGeo = new THREE.BoxGeometry(0.75, 1.75, 0.65);
    const hurtMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, wireframe: true });
    this.hurtboxMesh = new THREE.Mesh(hurtGeo, hurtMat);
    this.hurtboxMesh.position.y = 0.9;
    this.hurtboxMesh.visible = false;
    this.root.add(this.hurtboxMesh);

    const hitGeo = new THREE.BoxGeometry(0.75, 0.75, 1.0);
    const hitMat = new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true });
    this.hitboxMesh = new THREE.Mesh(hitGeo, hitMat);
    this.hitboxMesh.position.set(0, 1.05, 0.95);
    this.hitboxMesh.visible = false;
    this.root.add(this.hitboxMesh);

    // Aura Boss
    if (this.bossType) {
      const auraGeo = new THREE.RingGeometry(0.65, 0.88, 32);
      const auraMat = new THREE.MeshBasicMaterial({
        color: this.bossType === "finalboss" ? 0xef4444 : 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45
      });
      this.auraRing = new THREE.Mesh(auraGeo, auraMat);
      this.auraRing.rotation.x = -Math.PI / 2;
      this.auraRing.position.y = 0.02;
      this.root.add(this.auraRing);
    }
  }

  _buildWeapons() {
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.65
    });
    const shadowBladeMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.7,
      metalness: 0.85,
      roughness: 0.2
    });

    // 1. Keris Pusaka (Bilah ber-luk di tangan kanan)
    const kerisGroup = new THREE.Group();
    const kerisHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.14, 8), woodMat);
    kerisHilt.rotation.x = Math.PI / 2;
    kerisGroup.add(kerisHilt);

    const guardPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.05), steelMat);
    guardPlate.position.z = 0.07;
    kerisGroup.add(guardPlate);

    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.038 - i * 0.005, 0.012, 0.11), steelMat);
      seg.position.set(Math.sin(i * 1.4) * 0.016, 0, 0.13 + i * 0.095);
      kerisGroup.add(seg);
    }
    this.rig.rightArm.hand.add(kerisGroup);
    this.weaponMeshes.keris = [kerisGroup];

    // 2. Karambit Kembar (Bilah melengkung di kedua tangan)
    const buildKarambit = () => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 14), woodMat);
      ring.position.z = -0.05;
      g.add(ring);

      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.11, 8), woodMat);
      grip.rotation.x = Math.PI / 2;
      g.add(grip);

      const claw = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 16, Math.PI * 0.75), steelMat);
      claw.position.set(0, -0.08, 0.09);
      claw.rotation.y = Math.PI / 2;
      g.add(claw);
      return g;
    };

    const kRight = buildKarambit();
    const kLeft = buildKarambit();
    this.rig.rightArm.hand.add(kRight);
    this.rig.leftArm.hand.add(kLeft);
    this.weaponMeshes.karambit = [kRight, kLeft];

    // 3. Gada Besi (Mini-Boss Jagabaya)
    const gadaGroup = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.55, 8), woodMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.22;
    gadaGroup.add(shaft);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), steelMat);
    head.position.z = 0.52;
    gadaGroup.add(head);
    this.rig.rightArm.hand.add(gadaGroup);
    this.weaponMeshes.gada = [gadaGroup];

    // 4. Pedang Bayang (Final Boss Kala Wisesa)
    const shadowGroup = new THREE.Group();
    const sHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 8), woodMat);
    sHilt.rotation.x = Math.PI / 2;
    shadowGroup.add(sHilt);

    const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.016, 0.78), shadowBladeMat);
    sBlade.position.z = 0.46;
    shadowGroup.add(sBlade);
    this.rig.rightArm.hand.add(shadowGroup);
    this.weaponMeshes.shadow_blade = [shadowGroup];
  }

  equipWeapon(weaponId) {
    this.weaponId = weaponId || "unarmed";
    Object.values(this.weaponMeshes).forEach((meshList) => {
      meshList.forEach((m) => {
        m.visible = false;
      });
    });
    if (this.weaponMeshes[this.weaponId]) {
      this.weaponMeshes[this.weaponId].forEach((m) => {
        m.visible = true;
      });
    }
  }

  getWeaponStats() {
    return WEAPON_STATS[this.weaponId] || WEAPON_STATS.unarmed;
  }

  setDebugVisible(visible) {
    const show = Boolean(visible);
    this.hurtboxMesh.visible = show;
    const active = this.isAttackActive();
    this.hitboxMesh.visible = show && active;
    if (show && active && this.currentMove) {
      const reach = Math.max(0.6, this.currentMove.range + this.getWeaponStats().rangeBonus);
      this.hitboxMesh.scale.z = reach;
      this.hitboxMesh.position.z = reach * 0.55;
    }
  }

  canAct() {
    return ["idle", "walk", "crouch", "guard"].includes(this.state) && this.y <= 0.01;
  }

  isAttackActive() {
    if ((this.state !== "attack_light" && this.state !== "attack_heavy") || !this.currentMove) {
      return false;
    }
    const wSpeed = this.getWeaponStats().speedMultiplier;
    const startup = this.currentMove.startupMs / wSpeed;
    const active = this.currentMove.activeMs / wSpeed;
    return this.stateTimer >= startup && this.stateTimer <= startup + active;
  }

  startAttack(type) {
    const move = MOVES[type];
    if (!move) return false;
    if (this.stamina < move.staminaCost * 0.5) return false;

    this.stamina = Math.max(0, this.stamina - move.staminaCost);
    this.state = type === "heavy" ? "attack_heavy" : "attack_light";
    this.currentMove = move;
    this.stateTimer = 0;
    this.hasDealtHitThisAttack = false;
    this.vx = this.facing * (type === "heavy" ? 2.6 : 1.5);
    return true;
  }

  startEvade(dirX) {
    if (this.evadeCooldownTimer > 0) return false;
    if (this.stamina < 12) return false;

    this.stamina = Math.max(0, this.stamina - 12);
    this.state = "evade";
    this.stateTimer = 0;
    this.evadeCooldownTimer = COMBAT_CONFIG.evadeCooldownMs;
    const dir = dirX !== 0 ? Math.sign(dirX) : -this.facing;
    this.vx = dir * COMBAT_CONFIG.evadeSpeed;
    return true;
  }

  jump() {
    if (this.y > 0.02) return false;
    this.vy = COMBAT_CONFIG.jumpVelocity;
    this.state = "jump";
    this.stateTimer = 0;
    return true;
  }

  isInvulnerable() {
    if (this.state === "evade" && this.stateTimer <= COMBAT_CONFIG.evadeIframeMs) {
      return true;
    }
    // Wake-up protection mencegah OTG infinite loop saat terjatuh / bangkit
    if (this.state === "getup" || (this.state === "knockdown" && this.y <= 0.05 && this.stateTimer > 120)) {
      return true;
    }
    return false;
  }

  isParrying() {
    return (
      this.state === "guard" &&
      performance.now() - this.guardStartedAt <= COMBAT_CONFIG.parryWindowMs
    );
  }

  takeDamage(amount, hitstunMs, knockback, attackerFacing, causesKnockdown = false) {
    this.hp = Math.max(0, this.hp - amount);
    this.flashTimer = 140;
    this.currentMove = null;
    this.vx = attackerFacing * knockback;

    if (this.hp <= 0) {
      this.state = "defeat";
      this.stateTimer = 0;
      return;
    }

    if (causesKnockdown) {
      this.state = "knockdown";
      this.stateTimer = 0;
      this.vy = 3.2;
    } else {
      this.state = "hitstun";
      this.stateTimer = hitstunMs;
    }
  }

  update(dt, opponentX, debugMode = false, reducedMotion = false) {
    const dtMs = dt * 1000;
    this.animClock += dt;

    if (this.evadeCooldownTimer > 0) {
      this.evadeCooldownTimer = Math.max(0, this.evadeCooldownTimer - dtMs);
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dtMs);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dtMs;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // Kilatan visual saat terkena serangan
    if (this.clothMat) {
      if (this.flashTimer > 0 && !reducedMotion) {
        this.clothMat.emissive.setHex(0x7f1d1d);
        this.clothMat.emissiveIntensity = (this.flashTimer / 140) * 0.85;
      } else {
        this.clothMat.emissive.setHex(0x000000);
        this.clothMat.emissiveIntensity = 0;
      }
    }

    // Regenerasi Stamina saat tidak menyerang atau guard berat
    if (!["attack_light", "attack_heavy", "guard", "defeat"].includes(this.state)) {
      this.stamina = Math.min(this.maxStamina, this.stamina + COMBAT_CONFIG.staminaRegenPerSec * dt);
    }

    // State Machine Timers
    if (this.state === "attack_light" || this.state === "attack_heavy") {
      this.stateTimer += dtMs;
      const wSpeed = this.getWeaponStats().speedMultiplier;
      const totalMs =
        (this.currentMove.startupMs + this.currentMove.activeMs + this.currentMove.recoveryMs) / wSpeed;
      if (this.stateTimer >= totalMs) {
        this.state = "idle";
        this.currentMove = null;
        this.stateTimer = 0;
      }
    } else if (this.state === "evade") {
      this.stateTimer += dtMs;
      if (this.stateTimer >= COMBAT_CONFIG.evadeDurationMs) {
        this.state = "idle";
        this.stateTimer = 0;
      }
    } else if (this.state === "hitstun") {
      this.stateTimer -= dtMs;
      if (this.stateTimer <= 0) {
        this.state = "idle";
      }
    } else if (this.state === "knockdown") {
      this.stateTimer += dtMs;
      if (this.stateTimer >= 620 && this.y <= 0.01) {
        this.state = "getup";
        this.stateTimer = 0;
      }
    } else if (this.state === "getup") {
      this.stateTimer += dtMs;
      if (this.stateTimer >= 260) {
        this.state = "idle";
        this.stateTimer = 0;
      }
    }

    // Fisika Horizontal & Gravitasi
    this.x += this.vx * dt;
    this.vx *= Math.pow(0.0015, dt);

    if (this.y > 0 || this.vy !== 0) {
      this.y += this.vy * dt;
      this.vy += ARENA_CONFIG.gravity * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        if (this.state === "jump") {
          this.state = "idle";
        }
      }
    }

    // Batas Arena
    this.x = Math.max(ARENA_CONFIG.minX, Math.min(ARENA_CONFIG.maxX, this.x));

    // Hadap ke lawan secara otomatis saat netral
    if (["idle", "walk", "crouch", "guard"].includes(this.state)) {
      this.facing = opponentX >= this.x ? 1 : -1;
    }

    this._animatePose();
    this.setDebugVisible(debugMode);
    this.syncTransform();
  }

  _animatePose() {
    const t = this.animClock;
    const { pelvis, torso, head, leftArm, rightArm, leftLeg, rightLeg, sampur, cape } = this.rig;

    // Reset baseline halus
    pelvis.position.y = 0.96 + Math.sin(t * 3.2) * 0.018;
    pelvis.rotation.set(0, 0, 0);
    torso.rotation.set(0.06, -0.18, 0);
    head.rotation.set(-0.04, 0.18, 0);

    // Stance Bela Diri Nusantara Default
    rightArm.shoulder.rotation.set(-0.75, 0.25, -0.25);
    rightArm.elbow.rotation.set(-1.1, 0, 0);
    leftArm.shoulder.rotation.set(-0.95, -0.3, 0.25);
    leftArm.elbow.rotation.set(-1.25, 0, 0);

    leftLeg.hip.rotation.set(-0.22, 0, 0.08);
    leftLeg.knee.rotation.set(0.32, 0, 0);
    rightLeg.hip.rotation.set(0.24, 0, -0.08);
    rightLeg.knee.rotation.set(0.28, 0, 0);

    if (sampur) {
      sampur.rotation.z = -0.12 + Math.sin(t * 4.5) * 0.08;
    }
    if (cape) {
      cape.rotation.x = 0.16 + Math.sin(t * 3.8) * 0.06;
    }

    switch (this.state) {
      case "walk": {
        const stride = Math.sin(t * 11);
        pelvis.position.y = 0.94 + Math.abs(Math.cos(t * 11)) * 0.03;
        leftLeg.hip.rotation.x = stride * 0.55;
        leftLeg.knee.rotation.x = Math.max(0.1, -stride * 0.45);
        rightLeg.hip.rotation.x = -stride * 0.55;
        rightLeg.knee.rotation.x = Math.max(0.1, stride * 0.45);
        torso.rotation.y = -0.18 + stride * 0.12;
        break;
      }
      case "jump": {
        pelvis.position.y = 1.02;
        leftLeg.hip.rotation.x = -0.55;
        leftLeg.knee.rotation.x = 0.95;
        rightLeg.hip.rotation.x = -0.25;
        rightLeg.knee.rotation.x = 0.65;
        rightArm.shoulder.rotation.set(-1.3, 0.2, -0.35);
        leftArm.shoulder.rotation.set(-1.3, -0.2, 0.35);
        break;
      }
      case "crouch": {
        pelvis.position.y = 0.64;
        torso.rotation.x = 0.34;
        leftLeg.hip.rotation.x = -0.85;
        leftLeg.knee.rotation.x = 1.35;
        rightLeg.hip.rotation.x = -0.65;
        rightLeg.knee.rotation.x = 1.25;
        break;
      }
      case "guard": {
        pelvis.position.y = 0.88;
        torso.rotation.x = 0.14;
        rightArm.shoulder.rotation.set(-1.45, 0.45, -0.4);
        rightArm.elbow.rotation.set(-1.55, 0, 0);
        leftArm.shoulder.rotation.set(-1.5, -0.45, 0.4);
        leftArm.elbow.rotation.set(-1.6, 0, 0);
        break;
      }
      case "evade": {
        torso.rotation.x = 0.45;
        pelvis.position.y = 0.82;
        rightArm.shoulder.rotation.set(0.4, 0, -0.3);
        leftArm.shoulder.rotation.set(0.4, 0, 0.3);
        break;
      }
      case "attack_light": {
        const wSpeed = this.getWeaponStats().speedMultiplier;
        const startup = this.currentMove.startupMs / wSpeed;
        const active = this.currentMove.activeMs / wSpeed;
        if (this.stateTimer < startup) {
          torso.rotation.y = -0.55;
          rightArm.shoulder.rotation.set(-0.3, 0.4, -0.4);
        } else if (this.stateTimer <= startup + active) {
          torso.rotation.y = 0.48;
          torso.rotation.x = 0.18;
          rightArm.shoulder.rotation.set(-1.52, -0.1, 0);
          rightArm.elbow.rotation.set(-0.15, 0, 0);
        } else {
          torso.rotation.y = 0.22;
          rightArm.shoulder.rotation.set(-1.1, 0.1, -0.15);
        }
        break;
      }
      case "attack_heavy": {
        const wSpeed = this.getWeaponStats().speedMultiplier;
        const startup = this.currentMove.startupMs / wSpeed;
        const active = this.currentMove.activeMs / wSpeed;
        if (this.stateTimer < startup) {
          pelvis.position.y = 0.86;
          torso.rotation.y = -0.82;
          torso.rotation.x = -0.15;
          rightArm.shoulder.rotation.set(-2.4, 0.3, -0.5);
          rightArm.elbow.rotation.set(-0.6, 0, 0);
        } else if (this.stateTimer <= startup + active) {
          pelvis.position.y = 0.84;
          torso.rotation.y = 0.65;
          torso.rotation.x = 0.32;
          rightArm.shoulder.rotation.set(-1.45, -0.2, 0.1);
          rightArm.elbow.rotation.set(-0.08, 0, 0);
          leftArm.shoulder.rotation.set(-1.35, 0.1, 0.2);
        } else {
          torso.rotation.x = 0.24;
          rightArm.shoulder.rotation.set(-0.9, 0, -0.2);
        }
        break;
      }
      case "hitstun": {
        torso.rotation.x = -0.38;
        head.rotation.x = -0.35;
        rightArm.shoulder.rotation.set(-0.3, 0, -0.6);
        leftArm.shoulder.rotation.set(-0.3, 0, 0.6);
        break;
      }
      case "knockdown":
      case "defeat": {
        pelvis.position.y = 0.24;
        pelvis.rotation.x = -Math.PI * 0.46;
        torso.rotation.x = -0.15;
        leftLeg.hip.rotation.x = 0.2;
        rightLeg.hip.rotation.x = -0.1;
        break;
      }
      case "getup": {
        pelvis.position.y = 0.62;
        pelvis.rotation.x = -0.35;
        torso.rotation.x = 0.28;
        break;
      }
      case "victory": {
        pelvis.position.y = 0.98;
        torso.rotation.y = 0.15;
        rightArm.shoulder.rotation.set(-2.7, 0.1, -0.25);
        rightArm.elbow.rotation.set(-0.2, 0, 0);
        break;
      }
      default:
        break;
    }

    if (this.auraRing) {
      this.auraRing.rotation.z = t * 1.8;
      const phaseScale = 1 + (this.bossPhase - 1) * 0.22;
      this.auraRing.scale.set(phaseScale, phaseScale, 1);
    }
  }

  syncTransform() {
    this.root.position.set(this.x, this.y, 0);
    // Menghadap kiri (-X) atau kanan (+X) sepanjang sumbu X arena
    this.root.rotation.y = this.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
  }

  dispose() {
    if (this.fabricTex) {
      this.fabricTex.dispose();
    }
    this.root.traverse((child) => {
      if (child.geometry) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }
}
