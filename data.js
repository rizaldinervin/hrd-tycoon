/* ==========================================================================
   DATA.JS — Rich Names, Character Archetypes, 6-Category Interviews,
             Workplace Dramas, Trainings, and Director Missions
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.DATA = {
  FIRST_NAMES_M: [
    "Aditya", "Bima", "Dimas", "Fajar", "Galih", "Hafiz", "Ilham", "Kevin",
    "Mahendra", "Nanda", "Raka", "Satria", "Taufik", "Yoga", "Bagus", "Reza"
  ],
  FIRST_NAMES_F: [
    "Aulia", "Citra", "Dinda", "Farah", "Gita", "Intan", "Kirana", "Laras",
    "Melati", "Nadia", "Putri", "Rania", "Salsa", "Tiara", "Vania", "Wulan"
  ],
  LAST_NAMES: [
    "Pratama", "Kusuma", "Santoso", "Wibowo", "Nugroho", "Saputra", "Lestari",
    "Permata", "Hidayat", "Maulana", "Ramadhan", "Puspita", "Setiawan", "Wijaya", "Utami", "Siregar"
  ],

  APPEARANCE_POOL: {
    skinTones: ["#F5D5BC", "#EBC19F", "#D9A47B", "#C5895D", "#AD7148", "#F1CCB0"],
    hairColors: ["#1A1E26", "#2E211A", "#4A3123", "#634634", "#3B3E47", "#7A7E87"],
    hairStylesM: [
      "short_part", "short_part_classic", "neat_fade", "slick_back",
      "side_sweep", "curly_short", "high_forehead", "bald_clean",
      "fringe_short", "spiky_trendy", "quiff_mod", "textured_crop"
    ],
    hairStylesF: [
      "bob_cut", "bob_layered", "bob_glam", "long_straight",
      "long_wavy", "bun_pro", "bun_senior", "hijab_mod"
    ],
    faceShapes: ["oval", "round", "square", "slim", "heart", "broad"],
    browStyles: ["normal", "thick", "arched", "straight", "high", "strong"],
    eyeStyles: ["round", "calm", "narrow", "bright", "smile_eyes"],
    noseStyles: ["dot", "button", "straight", "prominent"],
    mouthStyles: ["neutral", "warm_smile", "wide_grin", "smirk", "poised"],
    glassesStyles: ["none", "rect_thin", "round_retro", "bold_dark", "half_rim"],
    facialHairStyles: ["none", "stubble", "mustache_neat", "goatee"],
    accessories: ["none", "peci", "headband", "gaming_headset", "lapel_pin", "earbuds", "necklace"],
    outfitPalettes: [
      { top: "#28416B", accent: "#E7DFD1", pants: "#1F2937", style: "blazer" },
      { top: "#326F73", accent: "#FFFFFF", pants: "#243142", style: "shirt_tie" },
      { top: "#6A8670", accent: "#F6F1E7", pants: "#2C353D", style: "smart_casual" },
      { top: "#485978", accent: "#D9B98C", pants: "#1D2430", style: "vest" },
      { top: "#8B6240", accent: "#F7F2E8", pants: "#2A2B2F", style: "batik_office" },
      { top: "#3A4E6C", accent: "#A9C4C6", pants: "#222C3A", style: "cardigan" },
      { top: "#F4F2ED", accent: "#1B2A4A", pants: "#1F242D", style: "crisp_white" },
      { top: "#7D2D3B", accent: "#F5EAE2", pants: "#241D22", style: "maroon_blazer" },
      { top: "#4B4A3E", accent: "#E6C78A", pants: "#262520", style: "safari_exec" },
      { top: "#262B35", accent: "#6E7685", pants: "#181B21", style: "podcast_dark" },
      { top: "#2B3A4E", accent: "#6CD3B8", pants: "#19212E", style: "gamer_hoodie" },
      { top: "#2F6F73", accent: "#F6F1E7", pants: "#1C2733", style: "gamer_hoodie" },
      { top: "#5D7B64", accent: "#F6F1E7", pants: "#243028", style: "gamer_hoodie" },
      { top: "#7E3B3B", accent: "#F6F1E7", pants: "#2B1E1E", style: "gamer_hoodie" },
      { top: "#204A87", accent: "#F5EFE6", pants: "#1A2538", style: "royal_blazer" }
    ],
    personalities: [
      { id: "teliti", name: "Teliti & Terstruktur", prodMod: 6, moodDecay: 1.0, socialMod: 0 },
      { id: "kolaboratif", name: "Ramah & Kolaboratif", prodMod: 2, moodDecay: 0.88, socialMod: 12 },
      { id: "ambisius", name: "Ambisius & Kompetitif", prodMod: 10, moodDecay: 1.15, socialMod: -4 },
      { id: "tenang", name: "Tenang & Stabil", prodMod: 3, moodDecay: 0.82, socialMod: 6 },
      { id: "kreatif", name: "Kreatif & Ekspresif", prodMod: 5, moodDecay: 1.05, socialMod: 8 },
      { id: "perfeksionis", name: "Perfeksionis", prodMod: 8, moodDecay: 1.2, socialMod: -3 }
    ]
  },

  // 24 Respectful Fictionalized Editorial Caricature Presets (Office-Comedy Archetypes)
  // Inspired by recognizable Indonesian public, creator & entertainer silhouettes
  // without using real-person names, defamation, or trademark/likeness claims.
  FACE_PRESETS: [
    // === KATEGORI TOKOH & EKSEKUTIF (7) ===
    {
      id: "preset_solo",
      label: "Pak Solo",
      group: "Tokoh",
      tagline: "Pemimpin sederhana berkemeja putih rapi",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#22262E", hairStyle: "short_part_classic",
        faceShape: "slim", browStyle: "normal", eyeStyle: "calm", noseStyle: "straight",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#F4F2ED", accent: "#1B2A4A", pants: "#1F242D", style: "crisp_white" }
      }
    },
    {
      id: "preset_wali",
      label: "Mas Wali",
      group: "Tokoh",
      tagline: "Eksekutif muda santai & kalem",
      appearance: {
        gender: "M", skin: "#E5B48E", hairColor: "#1D2129", hairStyle: "side_sweep",
        faceShape: "round", browStyle: "straight", eyeStyle: "calm", noseStyle: "button",
        mouthStyle: "neutral", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "none",
        outfit: { top: "#8B6240", accent: "#F7F2E8", pants: "#2A2B2F", style: "batik_office" }
      }
    },
    {
      id: "preset_parlemen",
      label: "Bu Parlemen",
      group: "Tokoh",
      tagline: "Tegas, rapi, berblazer merah marun",
      appearance: {
        gender: "F", skin: "#EBC19F", hairColor: "#1F232C", hairStyle: "bob_layered",
        faceShape: "round", browStyle: "arched", eyeStyle: "bright", noseStyle: "straight",
        mouthStyle: "poised", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#7D2D3B", accent: "#F5EAE2", pants: "#241D22", style: "maroon_blazer" }
      }
    },
    {
      id: "preset_jenderal",
      label: "Pak Jenderal",
      group: "Tokoh",
      tagline: "Rahang tegas & wibawa klasik",
      appearance: {
        gender: "M", skin: "#DFAC84", hairColor: "#2C303A", hairStyle: "slick_back",
        faceShape: "square", browStyle: "strong", eyeStyle: "calm", noseStyle: "prominent",
        mouthStyle: "warm_smile", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#4B4A3E", accent: "#E6C78A", pants: "#262520", style: "safari_exec" }
      }
    },
    {
      id: "preset_dosen",
      label: "Pak Dosen",
      group: "Tokoh",
      tagline: "Artikulatif berkacamata tipis",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#20242D", hairStyle: "short_part",
        faceShape: "oval", browStyle: "normal", eyeStyle: "round", noseStyle: "straight",
        mouthStyle: "warm_smile", glassesStyle: "rect_thin", glasses: true, facialHair: "none",
        accessory: "none",
        outfit: { top: "#28416B", accent: "#FFFFFF", pants: "#1F2937", style: "blazer" }
      }
    },
    {
      id: "preset_senior",
      label: "Bu Senior",
      group: "Tokoh",
      tagline: "Sanggul perak klasik & kalung mutiara",
      appearance: {
        gender: "F", skin: "#E7BA96", hairColor: "#636873", hairStyle: "bun_senior",
        faceShape: "broad", browStyle: "arched", eyeStyle: "calm", noseStyle: "button",
        mouthStyle: "warm_smile", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "necklace",
        outfit: { top: "#7D2D3B", accent: "#F5EAE2", pants: "#241D22", style: "maroon_blazer" }
      }
    },
    {
      id: "preset_menteri",
      label: "Bang Menteri",
      group: "Tokoh",
      tagline: "Energik, dahi tegas, dasi aksen emas",
      appearance: {
        gender: "M", skin: "#C5895D", hairColor: "#1A1E26", hairStyle: "high_forehead",
        faceShape: "oval", browStyle: "thick", eyeStyle: "bright", noseStyle: "prominent",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#1E335A", accent: "#E4B963", pants: "#192338", style: "shirt_tie" }
      }
    },

    {
      id: "preset_bendahara",
      label: "Bu Bendahara",
      group: "Tokoh",
      tagline: "Eksekutif keuangan cerdas berkacamata tipis & blazer biru",
      appearance: {
        gender: "F", skin: "#EBC19F", hairColor: "#1F232C", hairStyle: "bob_cut",
        faceShape: "oval", browStyle: "arched", eyeStyle: "calm", noseStyle: "straight",
        mouthStyle: "poised", glassesStyle: "rect_thin", glasses: true, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#204A87", accent: "#F5EFE6", pants: "#1A2538", style: "royal_blazer" }
      }
    },
    {
      id: "preset_kang_kacamata",
      label: "Kang Arsitek",
      group: "Tokoh",
      tagline: "Komunikator ramah berkacamata kotak tebal & lesung pipi",
      appearance: {
        gender: "M", skin: "#DFAC84", hairColor: "#20242D", hairStyle: "neat_fade",
        faceShape: "square", browStyle: "thick", eyeStyle: "bright", noseStyle: "straight",
        mouthStyle: "warm_smile", glassesStyle: "bold_dark", glasses: true, facialHair: "stubble",
        accessory: "lapel_pin",
        outfit: { top: "#28416B", accent: "#FFFFFF", pants: "#1F2937", style: "blazer" }
      }
    },

    // === KATEGORI YOUTUBER & KREATOR (5) ===
    {
      id: "preset_podcast",
      label: "Bang Podcast",
      group: "YouTuber",
      tagline: "Host karismatik plontos & alis tajam",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#1E222A", hairStyle: "bald_clean",
        faceShape: "square", browStyle: "strong", eyeStyle: "narrow", noseStyle: "straight",
        mouthStyle: "smirk", glassesStyle: "none", glasses: false, facialHair: "stubble",
        accessory: "none",
        outfit: { top: "#262B35", accent: "#6E7685", pants: "#181B21", style: "podcast_dark" }
      }
    },
    {
      id: "preset_gadget",
      label: "Mas Gadget",
      group: "YouTuber",
      tagline: "Reviewer tekno berkacamata kotak",
      appearance: {
        gender: "M", skin: "#F1CCB0", hairColor: "#1C2029", hairStyle: "fringe_short",
        faceShape: "slim", browStyle: "normal", eyeStyle: "smile_eyes", noseStyle: "dot",
        mouthStyle: "warm_smile", glassesStyle: "bold_dark", glasses: true, facialHair: "none",
        accessory: "none",
        outfit: { top: "#326F73", accent: "#FFFFFF", pants: "#243142", style: "smart_casual" }
      }
    },
    {
      id: "preset_vlog",
      label: "Bang Vlog",
      group: "YouTuber",
      tagline: "Kreator energik ber-headband",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#242830", hairStyle: "spiky_trendy",
        faceShape: "oval", browStyle: "thick", eyeStyle: "bright", noseStyle: "button",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "headband",
        outfit: { top: "#2C426E", accent: "#E4B963", pants: "#1F2937", style: "smart_casual" }
      }
    },
    {
      id: "preset_review",
      label: "Mba Review",
      group: "YouTuber",
      tagline: "Kreator kuliner & gaya hidup ceria",
      appearance: {
        gender: "F", skin: "#F5D5BC", hairColor: "#3D2B22", hairStyle: "long_wavy",
        faceShape: "heart", browStyle: "arched", eyeStyle: "bright", noseStyle: "dot",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "earbuds",
        outfit: { top: "#6A8670", accent: "#F6F1E7", pants: "#2C353D", style: "cardigan" }
      }
    },

    {
      id: "preset_misteri",
      label: "Mas Misteri",
      group: "YouTuber",
      tagline: "Pencerita kisah misteri gondrong rapi berkacamata bulat",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#1D2028", hairStyle: "side_sweep",
        faceShape: "oval", browStyle: "normal", eyeStyle: "calm", noseStyle: "straight",
        mouthStyle: "smirk", glassesStyle: "round_retro", glasses: true, facialHair: "goatee",
        accessory: "none",
        outfit: { top: "#262B35", accent: "#6E7685", pants: "#181B21", style: "podcast_dark" }
      }
    },

    // === KATEGORI YOUTUBER GAME & STREAMER (5) ===
    {
      id: "preset_mabar",
      label: "Bang Mabar",
      group: "Gamer",
      tagline: "Streamer game heboh, ramah & ber-headset",
      appearance: {
        gender: "M", skin: "#D9A47B", hairColor: "#1A1E26", hairStyle: "textured_crop",
        faceShape: "round", browStyle: "high", eyeStyle: "bright", noseStyle: "button",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "gaming_headset",
        outfit: { top: "#2B3A4E", accent: "#6CD3B8", pants: "#19212E", style: "gamer_hoodie" }
      }
    },
    {
      id: "preset_proplayer",
      label: "Mas ProPlayer",
      group: "Gamer",
      tagline: "Atlet esports tenang & fokus strategi",
      appearance: {
        gender: "M", skin: "#EBC19F", hairColor: "#22262E", hairStyle: "neat_fade",
        faceShape: "slim", browStyle: "straight", eyeStyle: "narrow", noseStyle: "straight",
        mouthStyle: "smirk", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "gaming_headset",
        outfit: { top: "#2F6F73", accent: "#F6F1E7", pants: "#1C2733", style: "gamer_hoodie" }
      }
    },
    {
      id: "preset_cozygame",
      label: "Mba CozyGame",
      group: "Gamer",
      tagline: "Streamer santai pecinta game simulasi",
      appearance: {
        gender: "F", skin: "#F1CCB0", hairColor: "#4A3123", hairStyle: "bob_cut",
        faceShape: "heart", browStyle: "arched", eyeStyle: "smile_eyes", noseStyle: "dot",
        mouthStyle: "warm_smile", glassesStyle: "round_retro", glasses: true, facialHair: "none",
        accessory: "gaming_headset",
        outfit: { top: "#5D7B64", accent: "#F6F1E7", pants: "#243028", style: "gamer_hoodie" }
      }
    },

    {
      id: "preset_santai",
      label: "Bang Santai",
      group: "Gamer",
      tagline: "Streamer game ceria berambut ikal & senyum ramah",
      appearance: {
        gender: "M", skin: "#E5B48E", hairColor: "#211E1C", hairStyle: "curly_short",
        faceShape: "oval", browStyle: "thick", eyeStyle: "smile_eyes", noseStyle: "button",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "stubble",
        accessory: "gaming_headset",
        outfit: { top: "#7E3B3B", accent: "#F6F1E7", pants: "#2B1E1E", style: "gamer_hoodie" }
      }
    },
    {
      id: "preset_kombo",
      label: "Bang Kombo",
      group: "Gamer",
      tagline: "Streamer heboh berambut two-tone & kacamata retro",
      appearance: {
        gender: "M", skin: "#DFAC84", hairColor: "#1C1E26", hairStyle: "spiky_trendy",
        faceShape: "heart", browStyle: "strong", eyeStyle: "narrow", noseStyle: "straight",
        mouthStyle: "smirk", glassesStyle: "round_retro", glasses: true, facialHair: "goatee",
        accessory: "gaming_headset",
        outfit: { top: "#262B35", accent: "#E4B963", pants: "#181B21", style: "gamer_hoodie" }
      }
    },

    // === KATEGORI ARTIS & ENTERTAINER (5) ===
    {
      id: "preset_sultan",
      label: "Aa Sultan",
      group: "Artis",
      tagline: "Host & pengusaha berambut quiff",
      appearance: {
        gender: "M", skin: "#EBC19F", hairColor: "#22252C", hairStyle: "quiff_mod",
        faceShape: "oval", browStyle: "high", eyeStyle: "bright", noseStyle: "straight",
        mouthStyle: "wide_grin", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#3A4E6C", accent: "#D9B98C", pants: "#222C3A", style: "blazer" }
      }
    },
    {
      id: "preset_diva",
      label: "Mba Diva",
      group: "Artis",
      tagline: "Penyanyi & presenter anggun",
      appearance: {
        gender: "F", skin: "#F1CCB0", hairColor: "#4A3123", hairStyle: "bob_glam",
        faceShape: "heart", browStyle: "arched", eyeStyle: "smile_eyes", noseStyle: "straight",
        mouthStyle: "poised", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "necklace",
        outfit: { top: "#485978", accent: "#E4B963", pants: "#1D2430", style: "blazer" }
      }
    },
    {
      id: "preset_komedian",
      label: "Mas Komedian",
      group: "Artis",
      tagline: "Ceria, kumis rapi & ekspresi jenaka",
      appearance: {
        gender: "M", skin: "#C5895D", hairColor: "#1D2129", hairStyle: "curly_short",
        faceShape: "broad", browStyle: "thick", eyeStyle: "round", noseStyle: "prominent",
        mouthStyle: "wide_grin", glassesStyle: "round_retro", glasses: true, facialHair: "mustache_neat",
        accessory: "none",
        outfit: { top: "#8B6240", accent: "#F7F2E8", pants: "#2A2B2F", style: "batik_office" }
      }
    },
    {
      id: "preset_hijab",
      label: "Teh Kreatif",
      group: "Artis",
      tagline: "Artis & konten kreator berhijab",
      appearance: {
        gender: "F", skin: "#EBC19F", hairColor: "#2C221E", hairStyle: "hijab_mod",
        faceShape: "round", browStyle: "normal", eyeStyle: "bright", noseStyle: "dot",
        mouthStyle: "warm_smile", glassesStyle: "none", glasses: false, facialHair: "none",
        accessory: "earbuds",
        outfit: { top: "#326F73", accent: "#F6F1E7", pants: "#243142", style: "smart_casual" }
      }
    },
    {
      id: "preset_musisi",
      label: "Mas Musisi",
      group: "Artis",
      tagline: "Vokalis karismatik berambut gondrong tipis & cool",
      appearance: {
        gender: "M", skin: "#EBC19F", hairColor: "#1E1D21", hairStyle: "side_sweep",
        faceShape: "slim", browStyle: "straight", eyeStyle: "calm", noseStyle: "straight",
        mouthStyle: "smirk", glassesStyle: "none", glasses: false, facialHair: "stubble",
        accessory: "lapel_pin",
        outfit: { top: "#262B35", accent: "#FFFFFF", pants: "#181B21", style: "podcast_dark" }
      }
    }
  ],

  // Candidate Archetypes (Non-random meaningful hiring decisions)
  CANDIDATE_ARCHETYPES: [
    {
      id: "honest_solid",
      label: "Profesional Jujur",
      honest: true,
      cvInflation: 0,
      salaryFactor: 1.02,
      skillRange: [68, 84],
      expRange: [2, 5],
      interviewSkill: 82,
      loyaltyBase: 82,
      cvNote: "Riwayat kerja runtut dengan pencapaian terukur dan referensi jelas."
    },
    {
      id: "high_exp_expensive",
      label: "Senior Berpengalaman",
      honest: true,
      cvInflation: 0,
      salaryFactor: 1.38,
      skillRange: [82, 94],
      expRange: [5, 9],
      interviewSkill: 88,
      loyaltyBase: 70,
      cvNote: "Portofolio kuat di perusahaan besar, namun ekspektasi kompensasi cukup tinggi."
    },
    {
      id: "fresh_potential",
      label: "Fresh Graduate Potensial",
      honest: true,
      cvInflation: 0,
      salaryFactor: 0.78,
      skillRange: [52, 68],
      expRange: [0, 1],
      interviewSkill: 78,
      loyaltyBase: 86,
      growthBonus: true,
      cvNote: "Pengalaman minim, tetapi aktif di proyek kampus dan sangat cepat belajar."
    },
    {
      id: "good_cv_bad_iv",
      label: "CV Kuat tapi Gugup",
      honest: true,
      cvInflation: 4,
      salaryFactor: 0.96,
      skillRange: [70, 82],
      expRange: [2, 4],
      interviewSkill: 48,
      loyaltyBase: 76,
      cvNote: "Keahlian teknis solid, namun komunikasi saat wawancara cenderung kaku."
    },
    {
      id: "mismatch_exp",
      label: "Pengalaman Lintas Bidang",
      honest: true,
      cvInflation: 0,
      salaryFactor: 0.92,
      skillRange: [44, 62],
      expRange: [3, 6],
      interviewSkill: 68,
      loyaltyBase: 72,
      cvNote: "Lama bekerja di industri berbeda; perlu pelatihan adaptasi jika diterima."
    },
    {
      id: "cv_manipulator",
      label: "Terindikasi Manipulasi CV",
      honest: false,
      cvInflation: 28,
      salaryFactor: 1.16,
      skillRange: [36, 54],
      expRange: [1, 2], // Claims 5+ years on CV!
      interviewSkill: 55,
      loyaltyBase: 42,
      cvNote: "Mengklaim jabatan manajerial & 5+ tahun pengalaman meski usia masih muda."
    }
  ],

  // 6 Interactive Interview Categories
  INTERVIEW_QUESTIONS: [
    {
      id: "q_exp",
      category: "Pengalaman",
      question: "Ceritakan proyek tersulit dari pekerjaan terakhir Anda dan peran spesifik Anda di sana.",
      detectsFraud: true,
      responses: {
        honest_solid: { text: "Di kantor sebelumnya saya merapikan SOP laporan bulanan sehingga waktu rekap turun dari 4 hari menjadi 1 hari. Saya sendiri yang menyusun templatenya.", score: 20, flag: "green", note: "Detail konsisten dengan riwayat CV." },
        high_exp_expensive: { text: "Saya memimpin migrasi sistem operasional lintas 3 divisi dengan 18 staf. Hasilnya efisiensi biaya naik 19% dalam dua kuartal.", score: 24, flag: "green", note: "Pengalaman senior terbukti kuat." },
        fresh_potential: { text: "Saya belum punya pengalaman korporat panjang, namun saat magang saya membuat dashboard tracking mingguan yang akhirnya dipakai tim tetap.", score: 17, flag: "green", note: "Jujur & menunjukkan inisiatif tinggi." },
        good_cv_bad_iv: { text: "Eh... ya waktu itu saya bantu tim menyelesaikan target bulanan... maaf agak lupa detail angkanya, tapi sistemnya berjalan kok.", score: 10, flag: "neutral", note: "Jawaban gugup, kurang terstruktur." },
        mismatch_exp: { text: "Dulu saya lebih banyak menangani logistik lapangan dan gudang, belum pernah menyentuh alur kerja posisi ini secara langsung.", score: 9, flag: "neutral", note: "Pengalaman kurang relevan dengan posisi." },
        cv_manipulator: { text: "Oh proyek besar semua! Saya dulu pegang 40 orang... eh maksud saya 12 orang, lalu kantornya tutup jadi datanya tidak ada.", score: 4, flag: "red", note: "INKONSISTEN! Jumlah tim & tahun kerja bertentangan dengan CV." }
      }
    },
    {
      id: "q_personality",
      category: "Kepribadian",
      question: "Bagaimana Anda merespons kritik keras dari atasan atau rekan kerja di depan tim?",
      detectsFraud: false,
      responses: {
        honest_solid: { text: "Saya catat poin faktualnya dulu agar tidak emosional, lalu saya ajak diskusi 1-on-1 untuk memastikan perbaikannya tepat sasaran.", score: 19, flag: "green", note: "Kedewasaan emosional sangat baik." },
        high_exp_expensive: { text: "Saya terbuka pada masukan berbasis data. Jika penyampaiannya kurang tepat, saya tetap fokus pada solusi bisnisnya dulu.", score: 20, flag: "green", note: "Profesional & tegas." },
        fresh_potential: { text: "Jujur awalnya mungkin terasa canggung, tapi saya anggap kritik itu jalan tercepat agar saya bisa berkembang di sini.", score: 18, flag: "green", note: "Growth mindset positif." },
        good_cv_bad_iv: { text: "Saya biasanya diam saja dan langsung kerjakan ulang... saya tidak terlalu suka berdebat.", score: 11, flag: "neutral", note: "Cenderung pasif dalam komunikasi." },
        mismatch_exp: { text: "Selama bukan menyalahkan tanpa bukti, saya bisa menerima. Saya terbiasa dengan gaya kerja lapangan yang blak-blakan.", score: 14, flag: "neutral", note: "Cukup tangguh namun perlu penyesuaian budaya." },
        cv_manipulator: { text: "Sejujurnya saya jarang dikritik karena hasil kerja saya selalu sempurna. Kalau ada kritik, biasanya atasan yang kurang paham.", score: 5, flag: "red", note: "Sikap defensif & sulit menerima evaluasi." }
      }
    },
    {
      id: "q_problem",
      category: "Problem Solving",
      question: "Jika dua pekerjaan mendesak datang bersamaan menjelang jam pulang, apa prioritas Anda?",
      detectsFraud: false,
      responses: {
        honest_solid: { text: "Saya cek dampak bisnis dan tenggat riilnya, komunikasikan estimasi ke kedua pihak, lalu selesaikan yang paling kritis terlebih dahulu.", score: 20, flag: "green", note: "Prioritas sistematis & komunikatif." },
        high_exp_expensive: { text: "Saya pecah mana yang blocking tim lain, delegasikan bagian administratif jika memungkinkan, dan pastikan SLA utama aman.", score: 22, flag: "green", note: "Pola pikir strategis." },
        fresh_potential: { text: "Saya buat daftar cepat, konfirmasi urgensi ke atasan agar tidak salah tebak, lalu fokus satu per satu tanpa panik.", score: 17, flag: "green", note: "Terstruktur untuk level pemula." },
        good_cv_bad_iv: { text: "Mungkin saya kerjakan dua-duanya sekaligus sambil lembur sampai selesai... walaupun kadang jadi kurang fokus.", score: 10, flag: "neutral", note: "Risiko burnout tinggi." },
        mismatch_exp: { text: "Saya kerjakan yang paling mudah dulu biar cepat beres satu, baru sisanya menyusul besok pagi.", score: 10, flag: "neutral", note: "Kurang mempertimbangkan dampak bisnis." },
        cv_manipulator: { text: "Gampang, saya kasih saja satu ke rekan lain supaya cepat selesai dan terlihat beres di laporan.", score: 6, flag: "red", note: "Cenderung melempar tanggung jawab." }
      }
    },
    {
      id: "q_tech",
      category: "Technical Skills",
      question: "Coba jelaskan alur kerja teknis yang biasa Anda pakai untuk memastikan akurasi data harian.",
      detectsFraud: true,
      responses: {
        honest_solid: { text: "Saya selalu memakai checklist validasi, rumus cek silang di spreadsheet, dan log revisi harian sebelum dokumen diserahkan.", score: 20, flag: "green", note: "Kompetensi teknis terverifikasi." },
        high_exp_expensive: { text: "Saya menerapkan otomasi validasi input, audit sampling mingguan, dan dokumentasi standar agar siap diaudit kapan saja.", score: 23, flag: "green", note: "Penguasaan teknis level senior." },
        fresh_potential: { text: "Saya sudah menguasai dasar pengolahan data dan rumus standar, dan saya biasa membuat catatan cek ulang untuk menghindari salah input.", score: 15, flag: "neutral", note: "Fondasi bagus, butuh jam terbang." },
        good_cv_bad_iv: { text: "Saya... pakai pivot dan validasi ganda. Kalau boleh praktik langsung di komputer, saya jauh lebih lancar daripada menjelaskan lisan.", score: 16, flag: "green", note: "Skill teknis asli lebih tinggi dari performa bicara." },
        mismatch_exp: { text: "Biasanya saya catat manual di buku log dulu, baru akhir minggu dibantu admin untuk dimasukkan ke komputer.", score: 8, flag: "red", note: "Kesenjangan teknis cukup lebar." },
        cv_manipulator: { text: "Ah itu pakai fitur... itu lho, tombol otomatis di sistemnya. Saya lupa namanya karena di kantor lama pakai versi luar negeri.", score: 3, flag: "red", note: "INKONSISTEN! Tidak menguasai skill 'Mahir' yang tertulis di CV." }
      }
    },
    {
      id: "q_team",
      category: "Kerja Sama",
      question: "Pernahkah Anda bekerja dengan rekan yang ritme kerjanya jauh berbeda? Bagaimana solusinya?",
      detectsFraud: false,
      responses: {
        honest_solid: { text: "Pernah. Saya sepakati titik serah terima tugas dan tenggat internal lebih awal agar masing-masing tetap nyaman bekerja.", score: 19, flag: "green", note: "Kolaboratif & solutif." },
        high_exp_expensive: { text: "Saya petakan kekuatan masing-masing lalu menyelaraskan ekspektasi di awal minggu supaya tidak terjadi bottleneck.", score: 20, flag: "green", note: "Mampu menyelaraskan tim." },
        fresh_potential: { text: "Saat tugas kelompok akhir saya jadi penghubung jadwal dan menawarkan bantuan teknis agar semua anggota tetap selaras.", score: 18, flag: "green", note: "Adaptif dalam tim." },
        good_cv_bad_iv: { text: "Saya lebih suka mengerjakan bagian saya sendiri dengan rapi, selama tidak saling mengganggu biasanya aman.", score: 11, flag: "neutral", note: "Cenderung individualis." },
        mismatch_exp: { text: "Di lapangan biasanya tinggal ngobrol sambil ngopi langsung beres, saya mudah akrab dengan orang baru.", score: 15, flag: "green", note: "Sosialisasi baik." },
        cv_manipulator: { text: "Kalau rekan kerja lambat, biasanya saya laporkan langsung ke direktur biar cepat diganti.", score: 5, flag: "red", note: "Berpotensi memicu konflik internal!" }
      }
    },
    {
      id: "q_integrity",
      category: "Integritas",
      question: "Jika Anda menemukan kesalahan kecil pada laporan yang sudah telanjur dikirim ke klien/atasan, apa tindakan Anda?",
      detectsFraud: true,
      responses: {
        honest_solid: { text: "Saya segera melaporkan kesalahan tersebut, menyiapkan revisi yang benar, dan membuat langkah pencegahan agar tidak terulang.", score: 22, flag: "green", note: "Integritas tinggi & transparan." },
        high_exp_expensive: { text: "Transparansi nomor satu. Saya langsung keluarkan revisi resmi beserta penjelasan singkat ke pihak terkait sebelum dampaknya melebar.", score: 22, flag: "green", note: "Akuntabilitas sangat kuat." },
        fresh_potential: { text: "Saya langsung mengaku ke atasan, meminta arahan koreksi tercepat, dan bertanggung jawab memperbaikinya di hari yang sama.", score: 20, flag: "green", note: "Jujur dan bertanggung jawab." },
        good_cv_bad_iv: { text: "Saya perbaiki datanya lalu kirim ulang sambil menjelaskan di email bahwa ada pembaruan angka.", score: 16, flag: "green", note: "Cukup jujur meski sedikit canggung." },
        mismatch_exp: { text: "Saya cek dulu apakah kesalahannya berpengaruh besar, lalu konsultasi dengan rekan senior sebelum lapor.", score: 14, flag: "neutral", note: "Berhati-hati namun agak lambat." },
        cv_manipulator: { text: "Kalau kecil dan belum ketahuan, lebih baik diperbaiki diam-diam bulan depan saja biar tidak bikin ribut.", score: 2, flag: "red", note: "RED FLAG INTEGRITAS! Berisiko tinggi bagi perusahaan." }
      }
    }
  ],

  // 10+ Varied Workplace Drama Scenarios
  DRAMAS: [
    {
      id: "drama_argument",
      title: "Pertengkaran Panas di Ruang Kerja",
      category: "Konflik Internal",
      desc: "{emp1} dan {emp2} berdebat keras soal tanggung jawab laporan mingguan hingga mengganggu konsentrasi satu ruangan.",
      needsTwo: true,
      choices: [
        {
          label: "Mediasi 1-on-1 di Meeting Room",
          hint: "Dengarkan kedua sisi secara objektif dan perjelas batas tugas.",
          effects: { mood1: 8, mood2: 8, rel: 18, prod: 4, rep: 3, hrBudget: 0 },
          result: "Keduanya saling memahami akar miskomunikasi. Suasana kerja kembali kondusif."
        },
        {
          label: "Beri Teguran Tegas ke Keduanya",
          hint: "Hentikan keributan segera dengan aturan disiplin kantor.",
          effects: { mood1: -10, mood2: -10, rel: -6, prod: 5, rep: 1, hrBudget: 0 },
          result: "Keributan langsung berhenti, namun hubungan keduanya masih terasa dingin."
        },
        {
          label: "Traktir Kopi & Sesi Pendinginan di Pantry",
          hint: "Biaya Rp 350.000 dari Anggaran HR untuk mencairkan suasana.",
          effects: { mood1: 14, mood2: 12, rel: 14, prod: 2, rep: 2, hrBudget: -350000 },
          result: "Obrolan santai sambil ngopi mencairkan ketegangan dan meningkatkan moral tim."
        }
      ]
    },
    {
      id: "drama_late",
      title: "Keterlambatan Berulang",
      category: "Disiplin",
      desc: "{emp1} kembali datang terlambat lebih dari 45 menit minggu ini dan mulai memicu kasak-kusuk di antara rekan setim.",
      needsTwo: false,
      choices: [
        {
          label: "Sesi Coaching & Cari Akar Masalah",
          hint: "Tanyakan kendala pribadinya dan sepakati target perbaikan 1 minggu.",
          effects: { mood1: 5, loyalty1: 10, prod: 4, rep: 2, hrBudget: 0 },
          result: "{emp1} menghargai pendekatan manusiawi Anda dan berkomitmen memperbaiki jam hadir."
        },
        {
          label: "Terbitkan Surat Peringatan (SP1)",
          hint: "Tegakkan keadilan bagi karyawan lain yang disiplin.",
          effects: { mood1: -14, loyalty1: -8, allMood: 4, prod: 6, rep: 3, hrBudget: 0 },
          result: "Tim melihat HRD bertindak tegas dan adil, meski {emp1} terlihat murung."
        },
        {
          label: "Abaikan Kali Ini",
          hint: "Tidak ada tindakan langsung.",
          effects: { mood1: 4, allMood: -7, prod: -5, rep: -4, hrBudget: 0 },
          result: "Karyawan lain merasa aturan kantor tidak ditegakkan secara merata."
        }
      ]
    },
    {
      id: "drama_gossip",
      title: "Gosip Panas di Pantry",
      category: "Budaya Kerja",
      desc: "Beredar rumor tidak benar di Pantry bahwa perusahaan akan memotong tunjangan, dipicu obrolan {emp1}. Moral tim mulai goyah.",
      needsTwo: false,
      choices: [
        {
          label: "Klarifikasi Transparan ke Seluruh Tim",
          hint: "Sampaikan fakta kondisi perusahaan secara tenang dan terbuka.",
          effects: { allMood: 8, rep: 4, prod: 3, hrBudget: 0 },
          result: "Rumor langsung padam. Karyawan merasa tenang karena HRD komunikatif."
        },
        {
          label: "Panggil {emp1} secara Privat",
          hint: "Ingatkan dampak rumor terhadap psikologis rekan kerja.",
          effects: { mood1: -6, allMood: 5, rep: 2, prod: 2, hrBudget: 0 },
          result: "{emp1} meminta maaf dan berjanji lebih berhati-hati berbicara di kantor."
        },
        {
          label: "Biarkan Rumor Mereda Sendiri",
          hint: "Fokus pada pekerjaan lain.",
          effects: { allMood: -10, prod: -7, rep: -5, hrBudget: 0 },
          result: "Keresahan menyebar sepanjang hari dan menurunkan produktivitas kantor."
        }
      ]
    },
    {
      id: "drama_salary",
      title: "Ketidakpuasan Gaji",
      category: "Kompensasi",
      desc: "{emp1} mendatangi ruang HRD dengan wajah serius. Ia merasa beban kerjanya bertambah namun gajinya belum disesuaikan.",
      needsTwo: false,
      choices: [
        {
          label: "Berikan Bonus Kinerja Sekali Bayar (Rp 1.500.000)",
          hint: "Apresiasi cepat dari Anggaran HR tanpa menaikkan beban gaji tetap.",
          effects: { mood1: 16, loyalty1: 14, prod: 6, rep: 2, hrBudget: -1500000 },
          result: "{emp1} tersenyum lega dan merasa kontribusinya diakui perusahaan."
        },
        {
          label: "Buat Roadmap Promosi Berbasis KPI",
          hint: "Jelaskan syarat terukur untuk kenaikan gaji dalam evaluasi berikutnya.",
          effects: { mood1: 6, loyalty1: 8, prod: 8, rep: 3, hrBudget: 0 },
          result: "{emp1} menerima transparansi karier tersebut dan bekerja lebih terarah."
        },
        {
          label: "Tolak Mentah-Mentah karena Anggaran Ketat",
          hint: "Hemat anggaran, tetapi berisiko menurunkan loyalitas.",
          effects: { mood1: -18, loyalty1: -20, prod: -6, rep: -3, hrBudget: 0 },
          result: "{emp1} tampak sangat kecewa dan mulai mempertimbangkan mencari kantor lain."
        }
      ]
    },
    {
      id: "drama_missing_doc",
      title: "Dokumen Kontrak Penting Hilang",
      category: "Administrasi",
      desc: "Map kontrak vendor yang ditangani {emp1} tidak ditemukan di lemari arsip menjelang audit internal Direktur!",
      needsTwo: false,
      choices: [
        {
          label: "Bantu Audit Arsip Bersama & Rekonstruksi Digital",
          hint: "Luangkan waktu tim HR untuk melacak salinan resmi sebelum Direktur tahu.",
          effects: { mood1: 8, loyalty1: 10, prod: -2, rep: 4, hrBudget: -500000 },
          result: "Salinan kontrak berhasil ditemukan dan dirapikan tepat waktu sebelum audit!"
        },
        {
          label: "Laporkan Kelalaian {emp1} ke Direktur",
          hint: "Transparan penuh, tetapi membebankan kesalahan ke karyawan.",
          effects: { mood1: -16, loyalty1: -14, rep: -2, cash: -1200000 },
          result: "Perusahaan terkena denda administrasi ringan dan {emp1} kehilangan rasa percaya diri."
        },
        {
          label: "Bayar Jasa Legalisasi Cepat (Rp 1.800.000)",
          hint: "Selesaikan administrasi secepatnya tanpa drama.",
          effects: { mood1: 4, rep: 3, hrBudget: -1800000 },
          result: "Dokumen pengganti sah selesai dalam hitungan jam. Audit berjalan lancar."
        }
      ]
    },
    {
      id: "drama_star_performer",
      title: "Karyawan Berprestasi Raih Pujian Klien",
      category: "Apresiasi",
      desc: "Klien utama mengirim email khusus memuji ketelitian dan respons cepat {emp1} dalam proyek minggu ini!",
      needsTwo: false,
      choices: [
        {
          label: "Umumkan di Meeting & Beri Bonus Apresiasi (Rp 1.200.000)",
          hint: "Bangun budaya apresiasi yang menular ke seluruh kantor.",
          effects: { mood1: 20, loyalty1: 18, allMood: 8, rep: 6, hrBudget: -1200000, celebrate1: true },
          result: "Seluruh kantor bertepuk tangan! Semangat kerja melonjak dan reputasi naik."
        },
        {
          label: "Kirim Piagam Penghargaan Internal",
          hint: "Pengakuan formal tanpa biaya besar.",
          effects: { mood1: 12, loyalty1: 10, allMood: 4, rep: 3, celebrate1: true },
          result: "{emp1} bangga memajang sertifikat tersebut di mejanya."
        },
        {
          label: "Ucapkan Terima Kasih Singkat Saja",
          hint: "Tetap fokus pada target berikutnya.",
          effects: { mood1: 3, rep: 1 },
          result: "{emp1} tersenyum sopan, namun berharap prestasi besarnya lebih diperhatikan."
        }
      ]
    },
    {
      id: "drama_dept_misunderstanding",
      title: "Salah Paham Antar Departemen",
      category: "Koordinasi",
      desc: "Tim operasional dan administrasi saling menyalahkan karena perubahan jadwal pengiriman yang tidak sinkron.",
      needsTwo: true,
      choices: [
        {
          label: "Adakan Rapat Sinkronisasi SOP 30 Menit",
          hint: "Satukan alur kerja di Meeting Room agar tidak terulang.",
          effects: { allMood: 5, prod: 8, rel: 14, rep: 4 },
          result: "SOP baru disepakati di papan tulis Meeting Room. Alur kerja jauh lebih lancar!"
        },
        {
          label: "Minta Kedua Pihak Selesaikan Sendiri",
          hint: "Biarkan tim belajar mandiri.",
          effects: { allMood: -6, prod: -5, rel: -10, rep: -2 },
          result: "Gesekan berlanjut sampai sore dan memperlambat penyelesaian tugas."
        },
        {
          label: "Sediakan Sesi Team Lunch (Rp 1.600.000)",
          hint: "Cairkan sekat antar divisi sambil membahas perbaikan santai.",
          effects: { allMood: 14, rel: 20, prod: 5, rep: 3, hrBudget: -1600000 },
          result: "Suasana kantor jadi hangat kembali dan komunikasi antar tim membaik drastis."
        }
      ]
    },
    {
      id: "drama_promotion_req",
      title: "Permintaan Promosi Jabatan",
      category: "Karier",
      desc: "{emp1} merasa sudah banyak berkontribusi dan mengajukan kenaikan tingkat jabatan beserta penyesuaian tanggung jawab.",
      needsTwo: false,
      choices: [
        {
          label: "Setujui Promosi (+Level & +15% Gaji)",
          hint: "Tingkatkan loyalitas & produktivitas jangka panjang.",
          effects: { promote1: true, mood1: 22, loyalty1: 20, rep: 3, celebrate1: true },
          result: "{emp1} resmi dipromosikan! Produktivitasnya langsung meningkat signifikan."
        },
        {
          label: "Beri Pelatihan Kepemimpinan Dulu (Rp 1.500.000)",
          hint: "Persiapkan kompetensinya sebelum promosi resmi.",
          effects: { skill1: 8, mood1: 9, loyalty1: 8, hrBudget: -1500000 },
          result: "{emp1} antusias mengikuti pelatihan sebagai jalur resmi menuju promosi."
        },
        {
          label: "Tunda Tanpa Kepastian Waktu",
          hint: "Menahan biaya gaji untuk sementara.",
          effects: { mood1: -14, loyalty1: -15, prod: -4 },
          result: "Semangat {emp1} meredup karena merasa kariernya stagnan."
        }
      ]
    },
    {
      id: "drama_resign_threat",
      title: "Sinyal Pengunduran Diri",
      category: "Retensi",
      desc: "{emp1} diam-diam mendapat tawaran kerja dari kompetitor dan menemui Anda untuk membicarakan masa depannya.",
      needsTwo: false,
      choices: [
        {
          label: "Counter-Offer Bonus Retensi (Rp 2.500.000)",
          hint: "Pertahankan talenta kunci agar operasional tidak terganggu.",
          effects: { mood1: 15, loyalty1: 24, rep: 2, hrBudget: -2500000 },
          result: "{emp1} memutuskan bertahan dan menolak tawaran kompetitor!"
        },
        {
          label: "Tawarkan Fleksibilitas Jadwal & Coaching",
          hint: "Perbaiki work-life balance tanpa keluar biaya besar.",
          effects: { mood1: 10, loyalty1: 14, energy1: 20, rep: 3 },
          result: "Pendekatan empatik Anda membuat {emp1} memilih tetap tumbuh di kantor ini."
        },
        {
          label: "Lepaskan secara Profesional (Exit Interview)",
          hint: "Hormati keputusannya dan jaga reputasi perusahaan tetap baik.",
          effects: { resign1: true, rep: 2 },
          result: "{emp1} berpamitan dengan baik dan meninggalkan ulasan positif tentang budaya HRD."
        }
      ]
    },
    {
      id: "drama_candidate_cancel",
      title: "Kandidat Membatalkan Interview Mendadak",
      category: "Rekrutmen",
      desc: "Salah satu kandidat eksternal membatalkan jadwal secara mendadak dan menulis komentar soal lambatnya respons rekrutmen.",
      needsTwo: false,
      choices: [
        {
          label: "Balas Sopan & Evaluasi Alur Respons HR",
          hint: "Jaga employer branding agar reputasi tetap aman.",
          effects: { rep: 3, hrBudget: 0 },
          result: "Kandidat mengapresiasi respons profesional Anda dan meralat komentarnya."
        },
        {
          label: "Aktifkan Kampanye Employer Branding (Rp 1.200.000)",
          hint: "Ubah momen ini jadi promosi budaya kerja positif.",
          effects: { rep: 7, allMood: 4, hrBudget: -1200000 },
          result: "Citra perusahaan justru meningkat di mata pencari kerja!"
        },
        {
          label: "Abaikan Saja",
          hint: "Fokus pada kandidat yang sudah ada.",
          effects: { rep: -5 },
          result: "Komentar negatif sempat menurunkan sedikit minat pelamar baru."
        }
      ]
    }
  ],

  // Employee Training Catalog
  TRAININGS: [
    { id: "tr_excel", name: "Workshop Produktivitas & Data", cost: 1800000, skillGain: 8, moodGain: 4, repGain: 1, desc: "Meningkatkan kecepatan kerja & ketelitian semua peserta." },
    { id: "tr_comm", name: "Komunikasi Efektif & Anti-Konflik", cost: 2200000, skillGain: 5, moodGain: 10, repGain: 2, relGain: 10, desc: "Mempererat hubungan antar karyawan dan menurunkan risiko drama." },
    { id: "tr_lead", name: "Leadership & Problem Solving", cost: 3400000, skillGain: 12, moodGain: 6, repGain: 3, desc: "Mempersiapkan karyawan potensial untuk promosi & performa elite." },
    { id: "tr_wellbeing", name: "Seminar Work-Life Balance & Ergonomi", cost: 1600000, skillGain: 3, moodGain: 15, energyGain: 25, repGain: 2, desc: "Memulihkan moral dan stamina tim secara menyeluruh." }
  ],

  // Structured Director Missions (Pak Hendra Wijaya)
  MISSIONS: [
    {
      id: "m_1",
      title: "Rekrut 1 Kandidat Jujur untuk Posisi Admin HR",
      desc: "Pak Hendra meminta Anda membuka lowongan, melakukan wawancara teliti, dan merekrut minimal 1 kandidat jujur untuk posisi Admin HR agar operasional departemen HRD makin rapi.",
      type: "hire_honest_role",
      targetRole: "admin_hr",
      target: 1,
      deadlineDays: 4,
      rewardHrBudget: 8000000,
      rewardRep: 6,
      directorQuote: "Selamat bergabung sebagai HRD Manager! Tugas pertama Anda: pastikan kita merekrut Admin HR yang benar-benar jujur. Cek konsistensi CV mereka saat wawancara!"
    },
    {
      id: "m_2",
      title: "Capai Produktivitas Perusahaan Minimal 78%",
      desc: "Jaga energi, mood, dan kompetensi tim agar rata-rata produktivitas perusahaan menembus 78%.",
      type: "reach_productivity",
      target: 78,
      deadlineDays: 5,
      rewardHrBudget: 10000000,
      rewardRep: 7,
      directorQuote: "Tim kita sudah terbentuk, sekarang tunjukkan hasil kerjanya. Saya ingin rata-rata produktivitas perusahaan menyentuh 78%."
    },
    {
      id: "m_3",
      title: "Selenggarakan Pelatihan untuk Minimal 3 Karyawan",
      desc: "Buka menu Pelatihan dan tingkatkan keterampilan minimal 3 karyawan aktif untuk memperkuat daya saing perusahaan.",
      type: "train_count",
      target: 3,
      deadlineDays: 5,
      rewardHrBudget: 11000000,
      rewardRep: 7,
      directorQuote: "Perusahaan yang hebat selalu berinvestasi pada SDM-nya. Jalankan program pelatihan untuk minimal 3 karyawan kita."
    },
    {
      id: "m_4",
      title: "Kembangkan Perusahaan ke Tahap Growing Office",
      desc: "Penuhi syarat jumlah karyawan, reputasi, dan kas lalu lakukan ekspansi ke Tahap 2 (Growing Office) melalui menu Perusahaan.",
      type: "reach_stage",
      target: 2,
      deadlineDays: 8,
      rewardHrBudget: 16000000,
      rewardRep: 10,
      directorQuote: "Permintaan klien meningkat pesat! Siapkan tim, jaga reputasi, dan buka sayap ekspansi kantor untuk naik ke Growing Office."
    },
    {
      id: "m_5",
      title: "Jaga Moral Karyawan di Atas 80% & Reputasi 72",
      desc: "Pastikan keseimbangan kerja, fasilitas, dan penanganan drama berjalan prima hingga moral tim >= 80% dan reputasi >= 72.",
      type: "morale_and_rep",
      targetMorale: 80,
      targetRep: 72,
      target: 1,
      deadlineDays: 6,
      rewardHrBudget: 18000000,
      rewardRep: 8,
      directorQuote: "Pertumbuhan cepat sering mengorbankan budaya kerja. Buktikan bahwa Anda mampu menjaga moral tim tetap tinggi di atas 80%."
    },
    {
      id: "m_6",
      title: "Ekspansi Menuju Established Company (Tahap 3)",
      desc: "Bangun organisasi lintas divisi (termasuk IT & Finance) dan capai Tahap 3: Established Company.",
      type: "reach_stage",
      target: 3,
      deadlineDays: 12,
      rewardHrBudget: 25000000,
      rewardRep: 12,
      directorQuote: "Anda telah membuktikan kapasitas Anda. Mari bawa perusahaan ini naik kelas menjadi Established Company!"
    }
  ],


  // Sidang Evaluasi Promosi & Sidang Direksi (v1.3.0)
  PROMOTION_EXAMS: {
    to_2: {
      title: "Evaluasi Naik Jabatan: Staf HR",
      interviewer: "Pak Hendra Wijaya",
      passNeeded: 1,
      intro: "Sebelum diangkat menjadi Staf HR tetap, saya ingin menguji pemahaman dasar Anda dalam menjaga kualitas rekrutmen.",
      questions: [
        {
          q: "Saat mewawancarai kandidat yang CV-nya sangat mengesankan namun jawabannya berubah-ubah soal pengalaman, apa keputusan terbaik?",
          options: [
            "Langsung terima agar posisi cepat terisi.",
            "Verifikasi konsistensi teknis & referensi, lalu tolak jika terindikasi tidak jujur.",
            "Naikkan tawaran gaji supaya kandidat lebih percaya diri."
          ],
          correct: 1,
          explain: "Integritas dan konsistensi jawaban adalah fondasi rekrutmen yang sehat."
        }
      ]
    },
    to_3: {
      title: "Uji Kompetensi: Supervisor HR",
      interviewer: "Pak Hendra Wijaya",
      passNeeded: 2,
      intro: "Seorang Supervisor HR harus menyeimbangkan disiplin, moral tim, dan pembinaan karyawan secara adil.",
      questions: [
        {
          q: "Dua staf berprestasi berselisih karena miskomunikasi batas tugas. Langkah pertama paling tepat bagi Supervisor HR adalah?",
          options: [
            "Membiarkan keduanya berdebat agar terbiasa mandiri.",
            "Langsung mengeluarkan SP kepada yang bersuara lebih keras.",
            "Memfasilitasi mediasi objektif dan memperjelas pembagian tanggung jawab tertulis."
          ],
          correct: 2,
          explain: "Mediasi berbasis kejelasan peran menyelesaikan akar masalah tanpa merusak moral."
        },
        {
          q: "Karyawan potensial mulai sering kelelahan karena jadwal lembur. Strategi Supervisor HR yang paling berkelanjutan adalah?",
          options: [
            "Menyeimbangkan beban kerja, jadwalkan istirahat/cuti, lalu beri coaching efisiensi.",
            "Mengabaikan selama target harian masih tercapai.",
            "Langsung memberhentikannya karena dianggap kurang tahan tekanan."
          ],
          correct: 0,
          explain: "Retensi talenta kunci membutuhkan keseimbangan energi, beban kerja, dan pembinaan."
        }
      ]
    },
    to_4: {
      title: "Sidang Promosi: Manager HRD",
      interviewer: "Pak Hendra Wijaya",
      passNeeded: 2,
      intro: "Manager HRD memegang anggaran besar dan tanggung jawab lintas divisi serta cabang. Tunjukkan ketajaman strategis Anda!",
      questions: [
        {
          q: "Cabang baru Anda baru dibuka namun moral tim lokal turun dan produktivitas stagnan. Prioritas alokasi anggaran HRD adalah?",
          options: [
            "Menghentikan operasional cabang segera.",
            "Melakukan audit masalah cabang, melatih tim lokal, dan memperbaiki struktur koordinasi.",
            "Menurunkan gaji seluruh staf cabang untuk menghemat kas."
          ],
          correct: 1,
          explain: "Intervensi terarah pada pelatihan dan koordinasi memulihkan produktivitas jangka panjang."
        },
        {
          q: "Jika anggaran HR ketat tetapi ada risiko resign massal pada staf berkinerja tinggi, apa langkah terbaik?",
          options: [
            "Menyusun roadmap karier/promosi berbasis KPI, apresiasi selektif, dan komunikasi transparan.",
            "Menjanjikan kenaikan gaji besar tanpa perhitungan arus kas perusahaan.",
            "Membiarkan semua keluar karena mencari pengganti lebih mudah."
          ],
          correct: 0,
          explain: "Transparansi karier menjaga loyalitas sekaligus disiplin finansial perusahaan."
        }
      ]
    },
    to_5: {
      title: "Sidang Dewan Direksi: Direktur Utama Grup",
      interviewer: "Dewan Komisaris & Pak Hendra",
      passNeeded: 3,
      intro: "Sidang penentuan kursi Direktur Utama Grup (v1.8.0): wajib jawab tepat minimal 3 dari 4 kasus strategis bisnis & tata kelola SDM!",
      questions: [
        {
          q: "Satu perusahaan anak mencatat profit tinggi tetapi turnover karyawan melonjak tajam dan reputasinya mulai turun. Keputusan Direktur yang tepat?",
          options: [
            "Biarkan saja selama setoran dividen kuartal ini masih besar.",
            "Audit kepemimpinan unit tersebut, batasi burnout, dan perbaiki budaya kerja meski laba jangka pendek sedikit melambat.",
            "Ganti seluruh karyawan dengan tenaga magang agar biaya payroll turun drastis."
          ],
          correct: 1,
          explain: "Pertumbuhan multi-perusahaan yang berkelanjutan tidak boleh mengorbankan reputasi dan modal manusia."
        },
        {
          q: "Kas grup mencukupi untuk memilih satu prioritas: akuisisi anak usaha berisiko tinggi atau memperkuat 2 cabang yang sedang sehat & ekspansi HQ?",
          options: [
            "Evaluasi arus kas, kapasitas kepemimpinan HQ (span of control), dan ROI; utamakan fondasi stabil sebelum ekspansi agresif.",
            "Langsung akuisisi tanpa perhitungan karena jumlah perusahaan lebih penting dari kesehatannya.",
            "Bagikan seluruh kas sebagai bonus pribadi akhir tahun."
          ],
          correct: 0,
          explain: "Direktur sejati memprioritaskan kesehatan struktural grup dan kesiapan HQ sebelum membuka cabang baru."
        },
        {
          q: "Ditemukan manipulasi lembur & laporan KPI pada salah satu cabang yang membocorkan kas. Tindakan eksekutif Anda?",
          options: [
            "Tutup-tutupi agar citra Dewan Direksi tetap terlihat bersih.",
            "Tolak klaim fiktif, koreksi data transparan, audit integritas cabang, dan evaluasi/ganti HR Lead bila lalai.",
            "Potong bonus seluruh staf cabang termasuk yang jujur."
          ],
          correct: 1,
          explain: "Tata kelola perusahaan (GCG), audit absensi, dan integritas adalah syarat mutlak kursi Direktur."
        },
        {
          q: "Tiga cabang baru masih dalam fase soft opening (merugi sementara) sementara tim HQ mulai kewalahan mengurus dokumen absensi & konflik. Apa langkah terbaik?",
          options: [
            "Tunda ekspansi baru, perkuat kapasitas tim & sistem HRIS HQ, serta dampingi cabang sampai positif sebelum ekspansi lagi.",
            "Buka 2 cabang lagi sekaligus supaya total pendapatan terlihat naik di atas kertas.",
            "Hentikan pengawasan absensi cabang agar HQ tidak sibuk."
          ],
          correct: 0,
          explain: "Menahan ekspansi hingga span of control HQ pulih mencegah efek domino kebangkrutan grup."
        }
      ]
    }
  },

  // Varied Operational Issues for Branches & Subsidiaries
  BRANCH_ISSUES: [
    { id: "br_short_staff", title: "Kekurangan Tenaga Kerja", desc: "Volume pesanan meningkat namun jumlah tim lokal belum ideal.", fixCost: 3200000, moraleHit: -5, healthHit: -8 },
    { id: "br_low_morale", title: "Moral Tim Cabang Menurun", desc: "Kelelahan proyek membuat semangat staf cabang melemah.", fixCost: 2600000, moraleHit: -7, healthHit: -7 },
    { id: "br_audit", title: "Audit Kepatuhan & SOP HR", desc: "Dokumen kontrak dan absensi cabang perlu dirapikan segera.", fixCost: 3500000, moraleHit: -3, healthHit: -9 },
    { id: "br_target_miss", title: "Target Kinerja Meleset", desc: "Koordinasi lintas divisi cabang perlu sesi penyelarasan intensif.", fixCost: 2900000, moraleHit: -4, healthHit: -8 },
    { id: "br_lead_friction", title: "Friksi Manajer Lokal & Staf", desc: "Gaya komunikasi pimpinan lokal memicu keluhan internal.", fixCost: 3100000, moraleHit: -8, healthHit: -8 },
    { id: "br_onboarding", title: "Adaptasi Rekrutan Baru Lambat", desc: "Pelatihan induksi dibutuhkan agar staf baru segera produktif.", fixCost: 2400000, moraleHit: -4, healthHit: -6 }
  ],


  // Realistic Latecomer Excuses (v1.6.0)
  LATE_EXCUSES: [
    "Maaf banget Pak/Bu, macet total di perempatan tadi!",
    "Aduh maaf telat, ban motor bocor di tengah jalan...",
    "Maaf, alarm HP mati padahal sudah saya pasang...",
    "Hujan deras banget tadi pagi, nunggu reda sebentar.",
    "Antre SPBU panjang sekali, maaf terlambat masuk."
  ],

  // High-Stakes Timed Executive Crises (v1.6.0 — Real Pressure!)
  CRISES: [
    {
      id: "crisis_poach",
      title: "Kompetitor Membajak Talenta Bintang!",
      category: "PERANG TALENTA",
      timerSec: 45,
      desc: "Headhunter dari kompetitor langsung menghubungi {emp1} dengan tawaran gaji 25% lebih tinggi. Jika tidak segera direspons sebelum waktu habis, {emp1} akan langsung resign!",
      needsEmp: true,
      timeoutPenalty: { resignEmp: true, rep: -6, allMood: -5, msg: "Terlambat merespons! {emp1} menerima tawaran kompetitor dan langsung mengundurkan diri (Reputasi -6)." },
      choices: [
        { label: "Counter-Offer Retensi + Paket Karier (Rp 4.500.000 HR)", hint: "Pertahankan {emp1}, naikkan loyalitas & reputasi perusahaan.", effects: { hrBudget: -4500000, loyalty1: 26, mood1: 14, rep: 3, xp: 60 }, result: "{emp1} menolak kompetitor dan makin setia pada perusahaan!" },
        { label: "Promosi Jalur Cepat (+1 Level & +15% Gaji)", hint: "Beri tanggung jawab baru tanpa memotong Anggaran HR.", effects: { promote1: true, loyalty1: 22, mood1: 16, rep: 2, xp: 55 }, result: "{emp1} bangga dengan promosi ini dan memutuskan bertahan!" },
        { label: "Lepas Secara Elegan (Exit Interview)", hint: "Hemat anggaran, namun kehilangan 1 karyawan aktif.", effects: { resignEmp: true, rep: -1, xp: 20 }, result: "{emp1} berpamitan baik-baik menuju perusahaan kompetitor." }
      ]
    },
    {
      id: "crisis_audit",
      title: "Inspeksi Mendadak Disnaker & Audit Kepatuhan",
      category: "AUDIT DARURAT",
      timerSec: 45,
      desc: "Tim inspektor tiba mendadak di lobby untuk memeriksa kontrak kerja, jam lembur, dan integritas dokumen karyawan. Respons cepat dibutuhkan sebelum denda otomatis dijatuhkan!",
      needsEmp: false,
      timeoutPenalty: { cash: -18000000, rep: -8, msg: "Inspeksi tidak ditangani tepat waktu! Perusahaan dijatuhi denda kepatuhan Rp 18.000.000 & Reputasi -8." },
      choices: [
        { label: "Buka Audit Transparan (Cek Integritas & Lembur)", hint: "Gratis bila tim jujur & sedikit lembur; kena denda Rp 6 Jt per karyawan manipulatif/lembur ekstrem.", effects: { auditCheck: true, xp: 75 }, result: "Audit selesai diperiksa secara transparan oleh tim inspektor." },
        { label: "Panggil Konsultan Hukum & Compliance Cepat (Rp 6.500.000 Kas)", hint: "Rapi secara legal & melindungi reputasi perusahaan.", effects: { cash: -6500000, rep: 4, xp: 50 }, result: "Konsultan merapikan seluruh berkas tepat waktu. Inspeksi lolos mulus!" },
        { label: "Tunda Pemeriksaan & Bayar Denda Administrasi (Rp 12.000.000 Kas)", hint: "Selesai cepat tapi menguras kas & sedikit menurunkan reputasi.", effects: { cash: -12000000, rep: -3, xp: 20 }, result: "Pemeriksaan ditunda dengan biaya administrasi cukup besar." }
      ]
    },
    {
      id: "crisis_client",
      title: "Klien Utama Mengancam Putus Kontrak!",
      category: "KRISIS BISNIS",
      timerSec: 50,
      desc: "Klien korporat terbesar mengeluhkan keterlambatan laporan proyek dan memberi ultimatum sebelum jam pulang hari ini!",
      needsEmp: false,
      timeoutPenalty: { cash: -22000000, rep: -9, allMood: -6, msg: "Ultimatum klien terlewat! Kontrak diputus — kerugian Rp 22.000.000 & Reputasi -9." },
      choices: [
        { label: "Bentuk Task Force Lembur Darurat + Insentif (Rp 4.000.000 HR)", hint: "Selesaikan revisi hari ini juga; energi tim turun -12 tapi kontrak aman & bonus klien cair!", effects: { hrBudget: -4000000, cash: 8000000, allEnergy: -12, rep: 4, xp: 70 }, result: "Task force bekerja kilat! Klien sangat puas dan membayar bonus proyek Rp 8 Juta!" },
        { label: "Negosiasi Perpanjangan SLA & Diskon Tagihan (Rp 8.500.000 Kas)", hint: "Jaga energi tim tetap sehat dengan kompensasi diskon klien.", effects: { cash: -8500000, allMood: 4, rep: 1, xp: 45 }, result: "Klien menerima diskon & perpanjangan waktu; tim lega tidak perlu lembur." },
        { label: "Pertahankan Harga & Risiko Kehilangan Klien", hint: "Tidak keluar biaya, tapi reputasi dan arus kas terancam.", effects: { cash: -14000000, rep: -6, xp: 15 }, result: "Klien kecewa dan mengalihkan sebagian proyeknya ke kompetitor." }
      ]
    },
    {
      id: "crisis_strike",
      title: "Gejolak Beban Kerja & Ancaman Mogok!",
      category: "DARURAT SDM",
      timerSec: 45,
      desc: "Tekanan target memicu keresahan di ruang kerja. Perwakilan staf mendesak HRD segera merespons sebelum produktivitas lumpuh total!",
      needsEmp: false,
      timeoutPenalty: { allMood: -14, allEnergy: -10, rep: -7, cash: -10000000, msg: "Aksi mogok singkat terjadi! Operasional terganggu (-Rp 10 Jt, Moral -14, Reputasi -7)." },
      choices: [
        { label: "Townhall Terbuka + Reset Lembur & Tunjangan Kesehatan (Rp 5.000.000 HR)", hint: "Normalkan jadwal seluruh tim yang lembur dan pulihkan moral drastis.", effects: { hrBudget: -5000000, resetOvertime: true, allMood: 16, allEnergy: 12, rep: 4, xp: 70 }, result: "Suasana langsung mencair! Seluruh tim kembali bersemangat bekerja." },
        { label: "Dialog Kompromi & Janji Evaluasi KPI", hint: "Tanpa biaya, pemulihan moral moderat.", effects: { allMood: 7, rep: 1, xp: 40 }, result: "Perwakilan tim sepakat kembali bekerja sambil memantau komitmen HRD." },
        { label: "Ancam Sanksi Tegas Jika Berhenti Bekerja", hint: "Menghentikan gejolak paksa tapi merusak loyalitas & reputasi.", effects: { allMood: -10, allLoyalty: -12, rep: -5, xp: 15 }, result: "Karyawan kembali ke meja dengan wajah tegang; risiko resign meningkat." }
      ]
    },
    {
      id: "crisis_branch_scandal",
      title: "Krisis Koordinasi Lintas Cabang!",
      category: "KRISIS GRUP",
      timerSec: 50,
      desc: "Terjadi selisih data anggaran dan keluhan pelanggan besar di salah satu cabang/anak perusahaan yang menyebar ke media sosial!",
      needsEmp: false,
      timeoutPenalty: { cash: -16000000, rep: -8, allBranchHealth: -10, msg: "Krisis cabang dibiarkan membesar! Kas -Rp 16 Jt, Reputasi -8, kesehatan semua cabang turun." },
      choices: [
        { label: "Terjunkan Tim Audit Pusat & Klarifikasi Publik (Rp 7.500.000 Kas)", hint: "Pulihkan kepercayaan publik & perbaiki seluruh cabang sekaligus.", effects: { cash: -7500000, rep: 5, allBranchHealth: 8, xp: 80 }, result: "Klarifikasi cepat & audit pusat membalikkan sentimen publik menjadi positif!" },
        { label: "Selesaikan Internal via Anggaran HR (Rp 4.500.000 HR)", hint: "Redam keluhan klien secara senyap.", effects: { hrBudget: -4500000, rep: 1, allBranchHealth: 3, xp: 50 }, result: "Isu mereda sebelum melebar ke media nasional." },
        { label: "Serahkan ke Manajer Lokal Tanpa Bantuan", hint: "Hemat biaya tapi berisiko merusak reputasi grup.", effects: { rep: -6, allBranchHealth: -6, xp: 15 }, result: "Penanganan lokal terlalu lambat; reputasi grup ikut terdampak." }
      ]
    }
  ],


  // Collective Bargaining Proposals from Serikat / Forum Karyawan Grup (v1.7.0)
  UNION_DEMANDS: [
    {
      id: "un_salary",
      title: "Penyesuaian Gaji & Inflasi Tahunan",
      desc: "Perwakilan Serikat Karyawan mengajukan penyesuaian upah berkala seluruh grup menyusul kenaikan biaya hidup.",
      choices: [
        { label: "Setujui Penyesuaian Penuh (+6% Gaji & Rp 6 Jt Kas)", hint: "Kepuasan serikat melonjak +24, moral seluruh tim naik drastis!", effects: { cash: -6000000, salaryPct: 0.06, unionSat: 24, allMood: 12, rep: 4, xp: 65 }, result: "Serikat menyambut hangat! Seluruh kantor dan cabang bekerja dengan semangat baru." },
        { label: "Kompromi Bonus Tunjangan Sekali Bayar (Rp 5 Jt HR)", hint: "Tanpa menaikkan beban payroll tetap; kepuasan serikat +12.", effects: { hrBudget: -5000000, unionSat: 12, allMood: 6, rep: 2, xp: 50 }, result: "Perwakilan serikat menerima kompromi tunjangan khusus periode ini." },
        { label: "Tolak Tuntutan (Efisiensi Ketat)", hint: "Hemat kas, tetapi kepuasan serikat jatuh -24 dan rawan mogok serentak!", effects: { unionSat: -24, allMood: -10, rep: -3, xp: 15 }, result: "Perwakilan serikat keluar dengan wajah kecewa. Suasana tegang di beberapa cabang!" }
      ]
    },
    {
      id: "un_bpjs",
      title: "Tunjangan Kesehatan & BPJS Plus Grup",
      desc: "Forum Karyawan meminta jaminan kesehatan kelas eksekutif untuk karyawan tetap HQ dan cabang.",
      choices: [
        { label: "Aktifkan Paket Kesehatan BPJS Plus (Rp 9 Jt Kas)", hint: "Permanen! Energi tim pulih lebih cepat, kepuasan serikat +22, reputasi +5.", effects: { cash: -9000000, unlockHealth: true, unionSat: 22, allMood: 10, rep: 5, xp: 70 }, result: "Program Kesehatan Plus resmi berlaku! Loyalitas seluruh grup meroket." },
        { label: "Subsidi Medical Check-Up Tahunan (Rp 4 Jt HR)", hint: "Kompromi moderat yang menjaga hubungan baik (+11 kepuasan).", effects: { hrBudget: -4000000, unionSat: 11, allMood: 5, rep: 2, xp: 45 }, result: "Karyawan mengapresiasi program medical check-up tahunan." },
        { label: "Tunda Hingga Tahun Depan", hint: "Hemat anggaran tapi menurunkan kepuasan serikat -18.", effects: { unionSat: -18, allMood: -7, rep: -2, xp: 10 }, result: "Forum menilai manajemen kurang peduli pada kesejahteraan kesehatan." }
      ]
    },
    {
      id: "un_wfh",
      title: "Usulan Kebijakan Hybrid / WFH Hari Jumat",
      desc: "Karyawan lintas divisi mengusulkan fleksibilitas kerja hybrid di hari Jumat untuk menekan burnout.",
      choices: [
        { label: "Sahkan Kebijakan Hybrid Jumat (Gratis!)", hint: "Kelelahan kerja berkurang 12% permanen, kepuasan serikat +20, namun omzet -3%.", effects: { unlockWfh: true, unionSat: 20, allMood: 14, rep: 4, xp: 60 }, result: "Kebijakan Hybrid Jumat disambut sorak gembira! Employer branding ikut melonjak." },
        { label: "Uji Coba Fleksibel Jam Masuk + Traktir Jumat (Rp 2,5 Jt HR)", hint: "Jalan tengah tanpa mengubah jam kantor (+10 kepuasan).", effects: { hrBudget: -2500000, unionSat: 10, allMood: 7, rep: 2, xp: 45 }, result: "Tim senang dengan fleksibilitas baru dan kopi Jumat sore." },
        { label: "Tolak — Wajib Hadir Penuh di Kantor", hint: "Produktivitas tetap maksimal, tapi kepuasan serikat turun -16.", effects: { unionSat: -16, allMood: -6, xp: 15 }, result: "Sebagian karyawan kecewa meski tetap mematuhi aturan." }
      ]
    },
    {
      id: "un_welfare",
      title: "Dana Rekreasi, Pantry & Outing Grup",
      desc: "Serikat mengusulkan alokasi dana khusus untuk kegiatan kebersamaan dan fasilitas istirahat.",
      choices: [
        { label: "Alokasikan Dana Rekreasi Penuh (Rp 5,5 Jt HR)", hint: "Kepuasan serikat +20, moral +12, dan hubungan antar karyawan menghangat.", effects: { hrBudget: -5500000, unionSat: 20, allMood: 12, allRel: 10, rep: 3, xp: 60 }, result: "Suasana lintas divisi jauh lebih akrab dan kolaboratif!" },
        { label: "Beri Subsidi Pantry Bulanan (Rp 2,5 Jt HR)", hint: "Kompromi hemat dengan kepuasan serikat +10.", effects: { hrBudget: -2500000, unionSat: 10, allMood: 5, rep: 1, xp: 40 }, result: "Pantry kantor dan cabang kini makin lengkap." },
        { label: "Tolak Karena Prioritas Ekspansi", hint: "Hemat HR budget tapi kepuasan serikat -18.", effects: { unionSat: -18, allMood: -6, rep: -2, xp: 10 }, result: "Ketidakpuasan mulai terasa di ruang istirahat." }
      ]
    }
  ],

  // Office Relationship Dynamics: Cinlok (Office Romance) & Kubu Kantor (Cliques) (v1.7.0)
  SOCIAL_EVENTS: [
    {
      id: "soc_cinlok",
      title: "💞 Dinamika Cinlok (Cinta Lokasi) di Kantor!",
      category: "RELASI KANTOR",
      desc: "{emp1} dan {emp2} kedapatan menjalin hubungan spesial (cinlok) setelah sering satu proyek. Rekan lain mulai memperhatikan apakah ini memengaruhi objektivitas kerja.",
      choices: [
        { label: "Izinkan Secara Profesional (Aturan Etika Kerja)", hint: "Mood & loyalitas keduanya +14, sinergi tim +12, selama tidak mengganggu target.", effects: { setCinlok: true, mood1: 14, mood2: 14, loyalty1: 12, loyalty2: 12, rel: 18, rep: 2, xp: 45 }, result: "{emp1} & {emp2} berkomitmen menjaga profesionalisme; energi positif mereka menular ke tim!" },
        { label: "Pisahkan Meja / Rotasi Penugasan Secara Halus", hint: "Jaga objektivitas penuh (+4 Reputasi), meski keduanya sedikit canggung (-4 Mood).", effects: { separateDesk: true, setCinlok: true, mood1: -4, mood2: -4, rep: 4, xp: 40 }, result: "Posisi duduk diatur ulang dengan elegan; seluruh tim menilai HRD adil & profesional." },
        { label: "Tegur Keras & Larang Hubungan Pribadi di Kantor", hint: "Disiplin ketat, namun moral & loyalitas keduanya merosot drastis.", effects: { mood1: -16, mood2: -16, loyalty1: -16, loyalty2: -16, allMood: -3, rep: -2, xp: 15 }, result: "Suasana ruangan menjadi kaku dan {emp1} & {emp2} kehilangan semangat kerja." }
      ]
    },
    {
      id: "soc_clique",
      title: "⚡ Terbentuknya Kubu / Klik Antar Karyawan!",
      category: "BUDAYA TIM",
      desc: "Hubungan {emp1} dan {emp2} memanas hingga memicu dua kubu kecil yang enggan saling membantu saat jam sibuk.",
      choices: [
        { label: "Gelar Sesi Team Bonding & Rotasi Pair Kerja (Rp 1,8 Jt HR)", hint: "Cairkan sekat kubu (+22 Relasi, +9 Moral semua staf, +3 Reputasi).", effects: { hrBudget: -1800000, rel: 22, allMood: 9, rep: 3, xp: 55 }, result: "Sekat kubu mencair! Kolaborasi lintas meja kembali kompak." },
        { label: "Mediasi Terbuka di Meeting Room", hint: "Gratis, memulihkan relasi +14 dan menjaga produktivitas.", effects: { rel: 14, mood1: 5, mood2: 5, rep: 2, xp: 40 }, result: "{emp1} dan {emp2} sepakat mengesampingkan ego demi target bersama." },
        { label: "Biarkan Kompetisi Internal Berjalan", hint: "Produktivitas sedikit naik, tapi relasi makin retak (-12) & rawan drama.", effects: { rel: -12, allMood: -5, rep: -3, xp: 10 }, result: "Ketegangan antar kubu makin terasa di lorong kantor." }
      ]
    }
  ],

  TUTORIAL_STEPS: [
    {
      title: "Selamat Datang, HRD Manager!",
      desc: "Anda memulai karier dari Magang HR → Staf → Supervisor → Manager hingga Direktur! Geser kamera dengan drag mouse atau tombol WASD, dan scroll untuk zoom."
    },
    {
      title: "Target dari Direktur Pak Hendra",
      desc: "Lihat kartu 'Target Direktur' di kiri atas. Misi pertama Anda adalah merekrut kandidat jujur untuk posisi Admin HR. Jangan tertipu CV yang dimanipulasi!"
    },
    {
      title: "Rekrutmen & Interview Interaktif",
      desc: "Buka menu 'Rekrutmen' di dock bawah untuk memasang lowongan. Kandidat akan datang ke Waiting Room, lalu klik 'Kandidat' untuk mewawancarai mereka di Interview Room."
    },
    {
      title: "Kantor Hidup & Klik Karakter",
      desc: "Karyawan bekerja, minum kopi di Pantry, dan istirahat di Rest Area secara otomatis. Klik karakter mana saja di peta untuk melihat detail, memberi coaching, bonus, atau promosi."
    },
    {
      title: "Keuangan, Drama, & Ekspansi",
      desc: "Pantau Kotak Masuk HRD di kanan layar, audit dokumen absensi & lembur cabang, jaga seluruh cabang tetap untung, lalu capai syarat kas & anggaran HR untuk menjadi Direktur Utama Grup!"
    }
  ]
};
