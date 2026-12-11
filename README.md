# WIRATAMA: Jawara Nusantara

**Dikembangkan oleh Tim SiHitamGames Studio**  
Game aksi bela diri 3D *side-view* berbasis **HTML5, CSS3, JavaScript (ES Modules), dan Three.js** yang dirancang sebagai situs statis siap *deploy* ke **GitHub Pages** tanpa memerlukan server *backend* maupun proses *build* wajib.

---

## 1. Gambaran Umum & Identitas Budaya

Di kepulauan fiktif yang terinspirasi oleh Nusantara, keseimbangan ilmu bela diri dijaga oleh para pendekar dari berbagai perguruan. Kekuatan **Kabut Kelam** mulai mengadu domba perguruan, mencuri naskah jurus, dan berupaya menghapus keberagaman tradisi dengan menyeragamkan seluruh aliran.

Pemain berperan sebagai pendekar muda yang memulai perjalanan tanpa gelar, mengenal ragam nilai bela diri Nusantara melalui dialog sinematik, duel antar-perguruan, pilihan pusaka (**Keris** atau **Karambit**), serta ensiklopedia **Codex Budaya** yang memisahkan lore fiksi dari fakta warisan budaya Indonesia.

---

## 2. Struktur Proyek Modular

```text
wiratama-jawara-nusantara/
├── index.html                    # Shell HTML5, ImportMap Three.js r160, HUD, Dialog, & Modal UI
├── .nojekyll                     # Konfigurasi statis GitHub Pages agar ES Modules dimuat langsung
├── README.md                     # Dokumentasi proyek, panduan deploy GitHub Pages, & log pengembangan
├── styles/
│   └── main.css                  # Desain antarmuka Triple-A Nusantara, responsif, & safe-area mobile
└── src/
    ├── main.js                   # Orkestrasi loop utama, alur Prolog -> 8 Stage -> Epilog, & UI binding
    ├── config.js                 # Konstanta arena 3D, frame data serangan, senjata, & balancing
    ├── data/
    │   ├── campaignData.js       # Data 9 babak (Prolog + 8 Stage), tema arena, dialog, & konfigurasi AI
    │   └── codexData.js          # Catatan budaya Nusantara & pemisahan fakta vs fiksi
    ├── entities/
    │   └── Fighter3D.js          # Model 3D hierarkis Three.js, senjata 3D nyata, tekstur kain, & state machine
    ├── input/
    │   └── InputManager.js       # Abstraksi input Keyboard, Multi-Touch Pointer Events, & Gamepad API
    └── systems/
        ├── Arena3D.js            # Scene 3D Three.js, pencahayaan 3-titik, 9 tema latar, VFX, & kamera dinamis
        ├── AIController.js       # FSM AI lawan, telegraph serangan berat, & multi-phase Boss
        ├── AudioEngine.js        # Sintesis audio Web Audio API (tangga nada Slendro/Pelog & SFX duel)
        └── SaveSystem.js         # Penyimpanan terpisah (settings/profile/run) & atomic hard reset
```

---

## 3. Kontrol Multi-Perangkat

Game mendukung deteksi perangkat otomatis (**Auto Detect**) maupun pemilihan manual pada menu **Perangkat & Kontrol**:

| Aksi | Keyboard (Desktop) | Smartphone (Multi-Touch) | Gamepad / Controller |
| :--- | :--- | :--- | :--- |
| **Maju / Mundur** | `A` / `D` atau `←` / `→` | Tombol arah kiri / kanan (`◀` `▶`) | D-Pad Kiri/Kanan atau Analog Stick Kiri |
| **Lompat** | `W` atau `Spasi` | Tombol atas (`▲`) | Tombol Bawah (`A` / `Cross`) / D-Pad Atas |
| **Runduk (Crouch)** | `S` atau `↓` | Tombol bawah (`▼`) | D-Pad Bawah / Analog Bawah |
| **Elak Cepat (Evade)** | `Shift` | Tombol `ELAK` | Tombol Kanan (`B` / `Circle`) atau `R1` |
| **Serangan Cepat** | `J` | Tombol `CEPAT` | Tombol Kiri (`X` / `Square`) |
| **Serangan Kuat** | `K` | Tombol `KUAT` | Tombol Atas (`Y` / `Triangle`) |
| **Tangkis (Guard/Parry)** | `L` | Tombol `TANGKIS` | `L1` / `L2` / `R2` |
| **Jeda (Pause)** | `Esc` | Tombol `❚❚` di HUD | Tombol `Start` |

---

## 4. Cara Menjalankan Secara Lokal

Karena proyek menggunakan ES Modules (`<script type="module">`), jalankan melalui server HTTP statis lokal (bukan `file://`):

1. **Menggunakan Python 3:**
   ```bash
   python3 -m http.server 8080
   ```
   Buka `http://localhost:8080` di browser.
2. **Menggunakan VS Code Live Server:**
   Klik kanan `index.html` → pilih **Open with Live Server**.

---

## 5. Panduan Hosting di GitHub Pages

Seluruh jalur (*path*) pada proyek ini menggunakan jalur relatif (`./styles/main.css`, `./src/main.js`) sehingga kompatibel penuh dengan subpath repositori GitHub Pages (`https://username.github.io/nama-repositori/`):

1. Ekstrak seluruh isi file ZIP ini ke folder root repositori GitHub Anda (pastikan `index.html` dan `.nojekyll` berada di tingkat paling atas repositori).
2. Unggah (*push*) ke GitHub:
   ```bash
   git add .
   git commit -m "Deploy WIRATAMA: Jawara Nusantara v3.2.0"
   git branch -M main
   git push -u origin main
   ```
3. Buka halaman repositori di GitHub → masuk ke **Settings** → **Pages**.
4. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**.
5. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
6. Tunggu 1–2 menit hingga tautan GitHub Pages aktif dan siap dimainkan di desktop maupun smartphone.

---

## 6. Histori Log Pengembangan — Tim SiHitamGames Studio

- **v1.0.0 — Fondasi Prototipe Pertarungan & Campaign Awal:**
  - Pembangunan arsitektur modular ES Modules, state machine karakter, input buffer, sistem tangkisan/parry, combo damage scaling, 9 babak campaign Nusantara, pilihan pusaka Keris vs Karambit di Stage 4, serta sistem *atomic hard reset* saat pemain kalah.
- **v2.0.0 — Peningkatan Antarmuka UI/UX & Multi-Perangkat:**
  - Desain antarmuka kontras tinggi bernuansa emas & obsidian Nusantara, dukungan *multi-touch pointer events* dengan *safe-area* smartphone, *Gamepad API polling*, serta menu aksesibilitas (*Reduced Motion*, *Screen Shake*, dan indikator angka HP).
- **v3.0.0 — Migrasi Penuh ke Engine 3D Three.js:**
  - Konversi arena menjadi ruang 3D real-time menggunakan Three.js (`r152.2` dengan dukungan adaptif WebGL2 & WebGL1) dengan pencahayaan 3-titik, *PCFSoftShadowMap*, model karakter 3D hierarkis berartikulasi, tekstur kain batik/kawung prosedural, senjata 3D di genggaman, serta sistem dialog sinematik dengan pergerakan kamera dinamis.
- **v3.2.0 — Pemisahan Modul ES & Kesiapan GitHub Pages:**
  - Pemisahan struktur kode ke folder modular `styles/` dan `src/` (`config`, `data`, `entities`, `input`, `systems`), penambahan berkas `.nojekyll`, perbaikan pencegahan kebocoran input setelah dialog, serta validasi jalur relatif untuk deployment GitHub Pages tanpa error.

- **v3.2.0 — Stabilitas WebGL2/WebGL1 Lintas GPU & Perbaikan Menyeluruh:**
  - Implementasi inisialisasi `WebGLRenderer` 4-tahap bertingkat (*resilient fallback*) dengan pemulihan konteks otomatis (`webglcontextlost`/`restored`) dan penyesuaian kapabilitas GPU (*Intel HD Graphics / Mesa / Mobile*) sehingga bebas error inisialisasi WebGL 3D.
  - Perbaikan sintaks CSS aturan `prefers-reduced-motion`, perlindungan *wake-up invulnerability* saat bangkit, indikator visual *hit flash* 3D, pembersihan memori VRAM antar-babak, serta penanganan aman penghentian duel ke menu utama.
