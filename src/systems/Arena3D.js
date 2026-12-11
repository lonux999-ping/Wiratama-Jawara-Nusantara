/**
 * WIRATAMA: Jawara Nusantara
 * Renderer 3D Three.js: Pencahayaan, 9 Lingkungan Arena Nusantara, Partikel 3D,
 * VFX Hit Spark / Shockwave, Kamera Dinamis, & Inisialisasi WebGL Bertingkat (Resilient Fallback)
 */

import * as THREE from "three";

const THEME_PALETTES = {
  village: { sky: 0x1b2432, fog: 0x1b2432, ground: 0x3b3228, accent: 0xe0b354, light: 0xffdfb0 },
  dojo: { sky: 0x241d18, fog: 0x241d18, ground: 0x4a3525, accent: 0xd97706, light: 0xfde68a },
  forest: { sky: 0x0f241d, fog: 0x0f241d, ground: 0x1e3528, accent: 0x4ade80, light: 0xbbf7d0 },
  mountain: { sky: 0x191d2e, fog: 0x191d2e, ground: 0x2f3545, accent: 0x818cf8, light: 0xc7d2fe },
  sanctuary: { sky: 0x261c14, fog: 0x261c14, ground: 0x3d2c1e, accent: 0xfbbf24, light: 0xfef08a },
  harbor: { sky: 0x10232b, fog: 0x10232b, ground: 0x2c363f, accent: 0x2dd4bf, light: 0x99f6e4 },
  fortress: { sky: 0x261417, fog: 0x261417, ground: 0x38282a, accent: 0xf97316, light: 0xfed7aa },
  temple: { sky: 0x171826, fog: 0x171826, ground: 0x2b2d3d, accent: 0xa78bfa, light: 0xddd6fe },
  summit: { sky: 0x120d14, fog: 0x120d14, ground: 0x1f1924, accent: 0xef4444, light: 0xfecaca }
};

function createStoneFloorTexture(baseHex, accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const cBase = new THREE.Color(baseHex);
  const cAcc = new THREE.Color(accentHex);

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.fillStyle = `#${cBase.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  // Pola ubin batu & ukiran pinggir gelanggang
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      ctx.strokeRect(x + 2, y + 2, 60, 60);
    }
  }

  ctx.strokeStyle = `#${cAcc.getHexString()}`;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 480, 480);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  return tex;
}

function disposeObject3D(obj) {
  obj.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      } else {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    }
  });
}

export class Arena3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.backendLabel = "WebGL";
    this.contextLost = false;
    this.renderer = this._createResilientRenderer(canvas);
    this._configureCapabilities();

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
    this.camera.position.set(0, 2.35, 8.2);
    this.cameraLookTarget = new THREE.Vector3(0, 1.15, 0);

    this.shakeAmount = 0;
    this.cameraMode = "combat";
    this.dialogueFocusX = 0;
    this.propsGroup = new THREE.Group();
    this.vfxList = [];

    this._setupContextRecovery();
    this._setupLights();
    this._setupEnvironment();
    this._setupParticles();

    window.addEventListener("resize", () => this.onResize());
  }

  /**
   * Membuat WebGLRenderer secara bertingkat (4-stage fallback) agar kompatibel
   * dengan GPU terintegrasi (Intel HD / Mesa), mobile, maupun WebGL1/WebGL2.
   */
  _createResilientRenderer(initialCanvas) {
    const replaceCanvas = (oldCanvas) => {
      const fresh = document.createElement("canvas");
      fresh.id = oldCanvas.id || "game-canvas";
      fresh.className = oldCanvas.className || "";
      const aria = oldCanvas.getAttribute("aria-label");
      if (aria) fresh.setAttribute("aria-label", aria);
      if (oldCanvas.parentNode) {
        oldCanvas.parentNode.replaceChild(fresh, oldCanvas);
      }
      this.canvas = fresh;
      return fresh;
    };

    const attempts = [
      () =>
        new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false
        }),
      () =>
        new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: false,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false
        }),
      () => {
        const fresh = replaceCanvas(this.canvas);
        return new THREE.WebGLRenderer({
          canvas: fresh,
          antialias: false,
          alpha: false,
          depth: true,
          stencil: false,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false
        });
      },
      () => {
        const fresh = replaceCanvas(this.canvas);
        const contextNames = ["webgl2", "webgl", "experimental-webgl"];
        let gl = null;
        for (const name of contextNames) {
          try {
            gl =
              fresh.getContext(name, { failIfMajorPerformanceCaveat: false }) ||
              fresh.getContext(name);
          } catch {
            gl = null;
          }
          if (gl) break;
        }
        if (!gl) {
          throw new Error(
            "Browser atau driver GPU menolak pembuatan konteks WebGL2 maupun WebGL1."
          );
        }
        return new THREE.WebGLRenderer({
          canvas: fresh,
          context: gl,
          antialias: false,
          failIfMajorPerformanceCaveat: false
        });
      }
    ];

    let lastError = null;
    for (let i = 0; i < attempts.length; i++) {
      try {
        const renderer = attempts[i]();
        if (renderer && renderer.getContext()) {
          return renderer;
        }
      } catch (err) {
        lastError = err;
        console.warn(`[Wiratama] Inisialisasi WebGL tahap ${i + 1} gagal, mencoba fallback...`, err);
      }
    }

    throw lastError || new Error("Tidak dapat membuat konteks WebGL 3D.");
  }

  _configureCapabilities() {
    const gl = this.renderer.getContext();
    const isWebGL2 = Boolean(this.renderer.capabilities && this.renderer.capabilities.isWebGL2);
    let rendererInfo = "";

    try {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        rendererInfo = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
      }
    } catch {
      rendererInfo = "";
    }

    const isLowSpecOrSoftware =
      !isWebGL2 ||
      /llvmpipe|swiftshader|software|intel.*hd.*4\d\d\d|mesa/i.test(rendererInfo);

    this.backendLabel = isWebGL2 ? "WebGL2 3D" : "WebGL1 3D";

    const maxPixelRatio = isLowSpecOrSoftware ? 1.25 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    const maxTextures = this.renderer.capabilities ? this.renderer.capabilities.maxTextures : 8;
    if (maxTextures >= 8) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = isLowSpecOrSoftware
        ? THREE.BasicShadowMap
        : THREE.PCFSoftShadowMap;
      this.shadowMapSize = isLowSpecOrSoftware ? 512 : 1024;
    } else {
      this.renderer.shadowMap.enabled = false;
      this.shadowMapSize = 512;
    }

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
  }

  _setupContextRecovery() {
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.contextLost = false;
    });
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xffe8c2, 0x1a1e29, 0.9);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
    this.dirLight.position.set(5, 11, 7);
    this.dirLight.castShadow = this.renderer.shadowMap.enabled;
    this.dirLight.shadow.mapSize.width = this.shadowMapSize || 1024;
    this.dirLight.shadow.mapSize.height = this.shadowMapSize || 1024;
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 30;
    const d = 9;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
    this.rimLight.position.set(-6, 5, -5);
    this.scene.add(this.rimLight);
  }

  _setupEnvironment() {
    this.floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b3228, roughness: 0.78 })
    );
    this.floorMesh.position.y = -0.3;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    this.scene.add(this.propsGroup);
    this.applyTheme("village");
  }

  _setupParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = 0.3 + Math.random() * 5.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.particleMat = new THREE.PointsMaterial({
      color: 0xf7d683,
      size: 0.08,
      transparent: true,
      opacity: 0.65
    });
    this.ambientParticles = new THREE.Points(geo, this.particleMat);
    this.scene.add(this.ambientParticles);
  }

  applyTheme(themeKey) {
    const pal = THEME_PALETTES[themeKey] || THEME_PALETTES.village;
    this.scene.background = new THREE.Color(pal.sky);
    this.scene.fog = new THREE.FogExp2(pal.fog, 0.042);

    this.dirLight.color.setHex(pal.light);
    this.particleMat.color.setHex(pal.accent);

    if (this.floorMesh.material.map) {
      this.floorMesh.material.map.dispose();
    }
    this.floorMesh.material.map = createStoneFloorTexture(pal.ground, pal.accent);
    this.floorMesh.material.needsUpdate = true;

    // Bersihkan & dispose properti latar lama agar VRAM tidak bocor
    while (this.propsGroup.children.length > 0) {
      const child = this.propsGroup.children[0];
      this.propsGroup.remove(child);
      disposeObject3D(child);
    }

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x262322, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.35, metalness: 0.7 });
    const emberMat = new THREE.MeshBasicMaterial({ color: pal.light });

    // Pilar Gapura Nusantara & Lentera Batu di Latar Belakang
    [-5.8, -2.2, 2.2, 5.8].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.55), pillarMat);
      pillar.position.set(px, 2.2, -3.2);
      pillar.receiveShadow = true;
      this.propsGroup.add(pillar);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.82), goldMat);
      cap.position.set(px, 4.45, -3.2);
      this.propsGroup.add(cap);

      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), emberMat);
      lantern.position.set(px, 1.45, -2.85);
      this.propsGroup.add(lantern);
    });

    // Siluet Pegunungan / Candi Latar Jauh
    for (let i = -2; i <= 2; i++) {
      const peak = new THREE.Mesh(
        new THREE.ConeGeometry(3.8, 6.2, 4),
        new THREE.MeshStandardMaterial({ color: pal.sky, roughness: 1 })
      );
      peak.position.set(i * 5.2, 2.6, -12 - Math.abs(i) * 1.5);
      peak.rotation.y = Math.PI / 4;
      this.propsGroup.add(peak);
    }
  }

  addFighter(fighter) {
    this.scene.add(fighter.root);
  }

  removeFighter(fighter) {
    if (fighter && fighter.root) {
      this.scene.remove(fighter.root);
    }
  }

  spawnImpactVFX(x, y, colorHex = 0xf7d683, scale = 1.0) {
    const ringGeo = new THREE.RingGeometry(0.12, 0.28 * scale, 20);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(x, y, 0.25);
    this.scene.add(ring);

    this.vfxList.push({
      mesh: ring,
      age: 0,
      maxAge: 0.28,
      scaleSpeed: 4.5 * scale
    });
  }

  triggerShake(intensity, shakeSetting = "normal") {
    if (shakeSetting === "off") return;
    const mult = shakeSetting === "low" ? 0.45 : 1.0;
    this.shakeAmount = Math.max(this.shakeAmount, intensity * mult);
  }

  setCameraMode(mode, focusX = 0) {
    this.cameraMode = mode;
    this.dialogueFocusX = focusX;
  }

  update(dt, playerX, enemyX) {
    if (this.contextLost) return;

    // Update partikel atmosfer
    this.ambientParticles.rotation.y += dt * 0.04;

    // Update VFX Ring
    for (let i = this.vfxList.length - 1; i >= 0; i--) {
      const v = this.vfxList[i];
      v.age += dt;
      if (v.age >= v.maxAge) {
        this.scene.remove(v.mesh);
        v.mesh.geometry.dispose();
        v.mesh.material.dispose();
        this.vfxList.splice(i, 1);
      } else {
        const progress = v.age / v.maxAge;
        const s = 1 + progress * v.scaleSpeed;
        v.mesh.scale.set(s, s, 1);
        v.mesh.material.opacity = 1 - progress;
      }
    }

    // Kamera Sinematik & Pertarungan
    let desiredPos;
    let desiredLook;

    if (this.cameraMode === "dialogue") {
      desiredPos = new THREE.Vector3(this.dialogueFocusX * 0.65, 1.85, 4.6);
      desiredLook = new THREE.Vector3(this.dialogueFocusX, 1.35, 0);
    } else if (this.cameraMode === "menu") {
      const t = performance.now() * 0.0003;
      desiredPos = new THREE.Vector3(Math.sin(t) * 2.2, 2.5, 8.6);
      desiredLook = new THREE.Vector3(0, 1.2, 0);
    } else {
      const midX = (playerX + enemyX) * 0.5;
      const dist = Math.abs(playerX - enemyX);
      const zoomZ = THREE.MathUtils.clamp(6.8 + dist * 0.48, 6.8, 10.2);
      desiredPos = new THREE.Vector3(midX, 2.25, zoomZ);
      desiredLook = new THREE.Vector3(midX, 1.15, 0);
    }

    this.camera.position.lerp(desiredPos, Math.min(1, dt * 6.5));
    this.cameraLookTarget.lerp(desiredLook, Math.min(1, dt * 8.0));

    if (this.shakeAmount > 0.001) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeAmount;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeAmount;
      this.shakeAmount *= Math.pow(0.001, dt);
    } else {
      this.shakeAmount = 0;
    }

    this.camera.lookAt(this.cameraLookTarget);
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
