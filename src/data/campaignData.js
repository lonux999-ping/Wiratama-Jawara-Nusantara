/**
 * WIRATAMA: Jawara Nusantara
 * Data 9 Babak Campaign (Prolog + 8 Stage) dengan Lingkungan 3D, AI, Dialog, & Codex
 */

export const CAMPAIGN_STAGES = [
  {
    id: "prolog",
    tag: "PROLOG",
    title: "Nama yang Belum Terukir",
    location: "Halaman Padepokan Desa",
    theme: "village",
    codexId: "padepokan_etika",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Penyusup Berjubah",
      role: "Pencuri Naskah",
      maxHp: 75,
      maxStamina: 80,
      weapon: "unarmed",
      tintPrimary: 0x3b4252,
      tintAccent: 0x9ca3af,
      ai: {
        aggression: 0.35,
        reactionMs: 520,
        guardChance: 0.25,
        heavyChance: 0.2,
        evadeChance: 0.12
      }
    },
    introDialogue: [
      {
        speaker: "Ki Ageng Waskita",
        role: "Sesepuh Padepokan",
        side: "player",
        text: "{PLAYER}, kabut kelam mulai menyelimuti batas desa. Antarkan gulungan naskah silsilah perguruan ini ke padepokan utama sebelum jatuh ke tangan yang keliru."
      },
      {
        speaker: "Penyusup Berjubah",
        role: "Utusan Kabut Kelam",
        side: "enemy",
        text: "Langkahmu berhenti di sini! Serahkan naskah itu jika tak ingin merasakan amarah Kabut Kelam."
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Amanah guru tak akan kulepaskan begitu saja. Majulah!"
      }
    ],
    outroDialogue: [
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Ia melarikan diri menuju arah padepokan tetangga. Aku harus segera menyusul dan meluruskan kesalahpahaman ini."
      }
    ]
  },
  {
    id: "stage_01",
    tag: "STAGE 1",
    title: "Jejak di Tanah Latihan",
    location: "Gelanggang Padepokan",
    theme: "dojo",
    codexId: "pencak_silat_diversity",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Raka Pratama",
      role: "Murid Utama Padepokan",
      maxHp: 95,
      maxStamina: 95,
      weapon: "unarmed",
      tintPrimary: 0x1e3a8a,
      tintAccent: 0xe0b354,
      ai: {
        aggression: 0.48,
        reactionMs: 430,
        guardChance: 0.35,
        heavyChance: 0.28,
        evadeChance: 0.2
      }
    },
    introDialogue: [
      {
        speaker: "Raka Pratama",
        role: "Murid Utama",
        side: "enemy",
        text: "Berhenti! Naskah di tanganmu itu milik perguruan kami yang hilang semalam. Mengapa kau membawanya?"
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Tenang dulu, Raka! Naskah ini justru kutemukan saat menghadang pencuri di batas hutan."
      },
      {
        speaker: "Raka Pratama",
        role: "Murid Utama",
        side: "enemy",
        text: "Buktikan kejujuranmu lewat ketenangan kuda-kudamu di gelanggang ini!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Raka Pratama",
        role: "Murid Utama",
        side: "enemy",
        text: "Gerakanmu bersih tanpa niat mencelakai... Maafkan kecurigaanku. Ada pihak ketiga yang sengaja mengadu domba perguruan kita."
      }
    ]
  },
  {
    id: "stage_02",
    tag: "STAGE 2",
    title: "Napas Rimba",
    location: "Jalur Perbukitan Tropis",
    theme: "forest",
    codexId: "kesadaran_ruang_alam",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Sekar Rimba",
      role: "Penjaga Jalur Bukit",
      maxHp: 105,
      maxStamina: 105,
      weapon: "unarmed",
      tintPrimary: 0x14532d,
      tintAccent: 0x86efac,
      ai: {
        aggression: 0.56,
        reactionMs: 370,
        guardChance: 0.32,
        heavyChance: 0.3,
        evadeChance: 0.34
      }
    },
    introDialogue: [
      {
        speaker: "Sekar Rimba",
        role: "Penjaga Jalur",
        side: "enemy",
        text: "Jalur perbukitan ini sedang bergolak. Hanya pendekar yang mampu menyelaraskan napas dengan alam yang kuizinkan melintas."
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Aku siap menjalani ujianmu, penjaga rimba."
      }
    ],
    outroDialogue: [
      {
        speaker: "Sekar Rimba",
        role: "Penjaga Jalur",
        side: "enemy",
        text: "Langkahmu ringan namun kokoh. Teruskan perjalananmu ke kaki gunung; kabut pekat berkumpul di sana."
      }
    ]
  },
  {
    id: "stage_03",
    tag: "STAGE 3",
    title: "Padepokan yang Terpecah",
    location: "Pelataran Kaki Gunung",
    theme: "mountain",
    codexId: "tanggung_jawab_ilmu",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Damar Wicaksono",
      role: "Pendekar Terpengaruh Kabut",
      maxHp: 115,
      maxStamina: 110,
      weapon: "unarmed",
      tintPrimary: 0x4c1d95,
      tintAccent: 0xc084fc,
      ai: {
        aggression: 0.64,
        reactionMs: 330,
        guardChance: 0.44,
        heavyChance: 0.36,
        evadeChance: 0.28
      }
    },
    introDialogue: [
      {
        speaker: "Damar Wicaksono",
        role: "Pendekar Kaki Gunung",
        side: "enemy",
        text: "Guru kami menghilang, dan kekuatan Kabut Kelam menjanjikan kejayaan bagi perguruan yang tunduk! Menyingkirlah, {PLAYER}!"
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Kekuatan yang menghapus jati diri bukanlah kejayaan, Damar! Sadarlah!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Damar Wicaksono",
        role: "Pendekar Kaki Gunung",
        side: "enemy",
        text: "Kepalaku terasa jernih kembali... Terima kasih. Pergilah ke Balai Pusaka sebelum utusan kabut merebut warisan leluhur."
      }
    ]
  },
  {
    id: "stage_04",
    tag: "STAGE 4",
    title: "Pilihan Pusaka",
    location: "Balai Pusaka Nusantara",
    theme: "sanctuary",
    codexId: "keris_dan_karambit",
    isWeaponChoice: true,
    bossType: null,
    opponent: {
      name: "Empu Wiraatmaja",
      role: "Penjaga Balai Pusaka",
      maxHp: 125,
      maxStamina: 115,
      weapon: "keris",
      tintPrimary: 0x78350f,
      tintAccent: 0xfbbf24,
      ai: {
        aggression: 0.62,
        reactionMs: 320,
        guardChance: 0.45,
        heavyChance: 0.38,
        evadeChance: 0.3
      }
    },
    introDialogue: [
      {
        speaker: "Empu Wiraatmaja",
        role: "Penjaga Balai Pusaka",
        side: "enemy",
        text: "Selamat datang, {PLAYER}. Pilihlah satu pusaka yang selaras dengan watak bertarungmu, lalu ujilah ketajaman tekadmu di hadapanku!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Empu Wiraatmaja",
        role: "Penjaga Balai Pusaka",
        side: "enemy",
        text: "Pusaka itu telah menyatu dengan ritme langkahmu. Sekarang pergilah menuju bandar pesisir; jejak pemimpin Kabut Kelam mengarah ke sana."
      }
    ]
  },
  {
    id: "stage_05",
    tag: "STAGE 5",
    title: "Pasar di Bawah Kabut",
    location: "Dermaga & Pasar Pesisir",
    theme: "harbor",
    codexId: "pelabuhan_pertemuan_budaya",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Guntur Samudra",
      role: "Jagoan Bandar Bayaran",
      maxHp: 135,
      maxStamina: 120,
      weapon: "karambit",
      tintPrimary: 0x0f766e,
      tintAccent: 0x2dd4bf,
      ai: {
        aggression: 0.72,
        reactionMs: 280,
        guardChance: 0.42,
        heavyChance: 0.4,
        evadeChance: 0.38
      }
    },
    introDialogue: [
      {
        speaker: "Guntur Samudra",
        role: "Jagoan Bandar",
        side: "enemy",
        text: "Bandar ini dikuasai oleh mereka yang membayar paling mahal. Kau tak akan lewat menuju benteng pesisir!"
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Pasar adalah tempat persaudaraan lintas pulau, bukan sarang fitnah!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Guntur Samudra",
        role: "Jagoan Bandar",
        side: "enemy",
        text: "Tangguh sekali... Gerbang benteng dijaga oleh Jagabaya. Hati-hati terhadap ayunan gada besinya."
      }
    ]
  },
  {
    id: "stage_06",
    tag: "STAGE 6 • MINI-BOSS",
    title: "Penjaga Gerbang",
    location: "Gerbang Benteng Pesisir",
    theme: "fortress",
    codexId: "penjaga_komunitas",
    isWeaponChoice: false,
    bossType: "miniboss",
    opponent: {
      name: "Jagabaya",
      role: "Mini-Boss • Panglima Gerbang",
      maxHp: 175,
      maxStamina: 140,
      weapon: "gada",
      tintPrimary: 0x7f1d1d,
      tintAccent: 0xf59e0b,
      ai: {
        aggression: 0.75,
        reactionMs: 260,
        guardChance: 0.5,
        heavyChance: 0.48,
        evadeChance: 0.25
      }
    },
    introDialogue: [
      {
        speaker: "Jagabaya",
        role: "Panglima Gerbang",
        side: "enemy",
        text: "Hanya ketakutan yang mampu menjaga ketertiban! Jika kau tak sanggup menahan gempuranku, jangan bermimpi menantang Kala Wisesa!"
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Ketertiban sejati lahir dari rasa hormat, bukan rasa takut. Bersiaplah, Jagabaya!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Jagabaya",
        role: "Panglima Gerbang",
        side: "enemy",
        text: "Kau bertahan menghadapi gempuranku tanpa goyah... Gerbang menuju ruang arsip kuno kubuka untukmu, {PLAYER}."
      }
    ]
  },
  {
    id: "stage_07",
    tag: "STAGE 7",
    title: "Naskah yang Hilang",
    location: "Kompleks Candi & Arsip Batu",
    theme: "temple",
    codexId: "tradisi_lisan_naskah",
    isWeaponChoice: false,
    bossType: null,
    opponent: {
      name: "Panji Suroso",
      role: "Pengawal Utama Kabut",
      maxHp: 150,
      maxStamina: 130,
      weapon: "keris",
      tintPrimary: 0x312e81,
      tintAccent: 0x818cf8,
      ai: {
        aggression: 0.78,
        reactionMs: 245,
        guardChance: 0.52,
        heavyChance: 0.44,
        evadeChance: 0.36
      }
    },
    introDialogue: [
      {
        speaker: "Panji Suroso",
        role: "Pengawal Utama",
        side: "enemy",
        text: "Seluruh fragmen naskah telah dikumpulkan di puncak. Dengan menyatukan semua jurus menjadi satu aliran tunggal, pertikaian antar-perguruan akan lenyap!"
      },
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Menghapus perbedaan tradisi sama saja dengan memadamkan jiwa Nusantara!"
      }
    ],
    outroDialogue: [
      {
        speaker: "{PLAYER}",
        role: "Pendekar Muda",
        side: "player",
        text: "Tangga menuju puncak telah terbuka. Kini saatnya mengakhiri Kabut Kelam."
      }
    ]
  },
  {
    id: "stage_08",
    tag: "STAGE 8 • FINAL BOSS",
    title: "Bayang Terakhir",
    location: "Arena Puncak Kabut Kelam",
    theme: "summit",
    codexId: "bhinneka_perguruan",
    isWeaponChoice: false,
    bossType: "finalboss",
    opponent: {
      name: "Kala Wisesa",
      role: "Final Boss • Penguasa Kabut Kelam",
      maxHp: 230,
      maxStamina: 165,
      weapon: "shadow_blade",
      tintPrimary: 0x111318,
      tintAccent: 0xef4444,
      ai: {
        aggression: 0.84,
        reactionMs: 220,
        guardChance: 0.55,
        heavyChance: 0.5,
        evadeChance: 0.42
      }
    },
    introDialogue: [
      {
        speaker: "Kala Wisesa",
        role: "Penguasa Kabut Kelam",
        side: "enemy",
        text: "Lihatlah, {PLAYER}! Selama perguruan-perguruan terpecah dalam tradisi berbeda, perselisihan tak akan usai. Kabutku akan melebur semuanya menjadi satu!"
      },
      {
        speaker: "{PLAYER}",
        role: "Jawara Nusantara",
        side: "player",
        text: "Persatuan bukan berarti menyeragamkan! Keberagaman jurus dan warisan leluhur justru membuat kita saling melengkapi!"
      },
      {
        speaker: "Kala Wisesa",
        role: "Penguasa Kabut Kelam",
        side: "enemy",
        text: "Buktikan keyakinanmu di bawah langit puncak ini!"
      }
    ],
    outroDialogue: [
      {
        speaker: "Kala Wisesa",
        role: "Penguasa Kabut Kelam",
        side: "enemy",
        text: "Kabutku memudar... Ternyata keteguhan yang menghormati sesama jauh lebih kokoh daripada paksaan."
      },
      {
        speaker: "{PLAYER}",
        role: "Jawara Nusantara",
        side: "player",
        text: "Naskah-naskah ini akan dikembalikan ke setiap perguruan, agar cahaya ilmu Nusantara terus hidup."
      }
    ]
  }
];
