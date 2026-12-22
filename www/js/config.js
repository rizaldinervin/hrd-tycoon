/* ==========================================================================
   CONFIG.JS — Core Constants, Palette, 10-Room 2.5D Layout, Stages & Roles
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.CONFIG = {
  VERSION: "1.5.0",
  GRID_COLS: 24,
  GRID_ROWS: 18,
  TILE_W: 64,
  TILE_H: 32,
  WORK_START_HOUR: 8,
  WORK_END_HOUR: 17,
  MINUTES_PER_REAL_SEC: 4.5, // At 1x speed, 1 game hour ≈ 13.3 real seconds

  PALETTE: {
    navy: "#1B2A4A",
    navyLight: "#2C426E",
    cream: "#F6F1E7",
    creamFloor: "#EAE1D1",
    wood: "#B68656",
    woodLight: "#CFA57A",
    woodDark: "#825B36",
    sage: "#7D9B84",
    sageLight: "#A5BEA9",
    gray: "#D4D8DF",
    grayDark: "#8F99A8",
    white: "#FFFFFF",
    teal: "#2F6F73",
    tealLight: "#4B9196",
    carpetNavy: "#31466B",
    tilePantry: "#DFDBD2"
  },

  // 5 Company Progression Stages
  STAGES: [
    {
      id: 1,
      name: "Small Office",
      maxEmployees: 6,
      revenueMultiplier: 1.0,
      hrMonthlyAllocation: 22000000,
      dailyOpsCost: 650000,
      upgradeCost: 0,
      reqReputation: 0,
      reqEmployees: 0,
      unlockedDepts: ["HR", "Operasional", "Admin"],
      description: "Kantor rintisan dengan 6 workstation utama. Fokus membangun fondasi tim yang solid."
    },
    {
      id: 2,
      name: "Growing Office",
      maxEmployees: 10,
      revenueMultiplier: 1.38,
      hrMonthlyAllocation: 36000000,
      dailyOpsCost: 1100000,
      upgradeCost: 55000000,
      reqReputation: 64,
      reqEmployees: 4,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance"],
      description: "Membuka sayap ekspansi utara (+4 workstation), departemen Marketing & Finance, serta program pelatihan."
    },
    {
      id: 3,
      name: "Established Company",
      maxEmployees: 14,
      revenueMultiplier: 1.82,
      hrMonthlyAllocation: 55000000,
      dailyOpsCost: 1750000,
      upgradeCost: 115000000,
      reqReputation: 74,
      reqEmployees: 8,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT"],
      description: "Membuka sayap ekspansi selatan (+4 workstation), divisi IT & sistem promosi jabatan penuh."
    },
    {
      id: 4,
      name: "Corporate Office",
      maxEmployees: 18,
      revenueMultiplier: 2.35,
      hrMonthlyAllocation: 82000000,
      dailyOpsCost: 2600000,
      upgradeCost: 210000000,
      reqReputation: 84,
      reqEmployees: 12,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT", "Strategy"],
      description: "Renovasi kantor kelas korporat, kapasitas 18 karyawan, kandidat level senior & tantangan HR kompleks."
    },
    {
      id: 5,
      name: "Large Enterprise",
      maxEmployees: 18,
      revenueMultiplier: 3.1,
      hrMonthlyAllocation: 125000000,
      dailyOpsCost: 3800000,
      upgradeCost: 360000000,
      reqReputation: 92,
      reqEmployees: 16,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT", "Strategy"],
      description: "18 workstation HQ penuh + operasional cabang regional (Pendapatan ×3.1). Prestise puncak karier HRD Manager."
    }
  ],

  // Job Roles & Department Definitions
  ROLES: [
    { id: "admin_hr", title: "Admin HR", dept: "HR", baseSalary: 5500000, minStage: 1, revenueWeight: 0.75, hrBoost: 0.12, keySkills: ["Administrasi", "Komunikasi", "Integritas"] },
    { id: "staff_ops", title: "Staf Operasional", dept: "Operasional", baseSalary: 5800000, minStage: 1, revenueWeight: 1.15, hrBoost: 0, keySkills: ["Eksekusi", "Ketelitian", "Kerja Sama"] },
    { id: "admin_office", title: "Staf Administrasi", dept: "Admin", baseSalary: 5200000, minStage: 1, revenueWeight: 0.92, hrBoost: 0.04, keySkills: ["Arsip", "Excel", "Komunikasi"] },
    { id: "marketing_spec", title: "Marketing Specialist", dept: "Marketing", baseSalary: 7200000, minStage: 2, revenueWeight: 1.48, hrBoost: 0, keySkills: ["Kampanye", "Kreativitas", "Negosiasi"] },
    { id: "finance_staff", title: "Finance & Accounting", dept: "Finance", baseSalary: 7600000, minStage: 2, revenueWeight: 1.32, hrBoost: 0, keySkills: ["Akuntansi", "Audit", "Integritas"] },
    { id: "it_support", title: "IT & Systems Specialist", dept: "IT", baseSalary: 8800000, minStage: 3, revenueWeight: 1.68, hrBoost: 0, keySkills: ["Sistem", "Troubleshooting", "Analitik"] },
    { id: "business_analyst", title: "Senior Business Analyst", dept: "Strategy", baseSalary: 10800000, minStage: 4, revenueWeight: 2.05, hrBoost: 0, keySkills: ["Strategi", "Data", "Kepemimpinan"] }
  ],

  JOB_CHANNELS: [
    { id: "organic", name: "Portal Gratis & Referensi", cost: 400000, candidateCount: 2, qualityBonus: 0, minCareer: 1, desc: "Biaya hemat, variasi kualitas acak. Terbuka sejak Magang." },
    { id: "portal", name: "Job Portal Profesional", cost: 1600000, candidateCount: 3, qualityBonus: 10, minCareer: 2, desc: "Kandidat lebih relevan & CV rapi. Terbuka di Staf HR." },
    { id: "headhunter", name: "Headhunter Eksekutif", cost: 4200000, candidateCount: 3, qualityBonus: 22, minCareer: 3, desc: "Talenta senior & integritas tinggi. Terbuka di Supervisor HR." }
  ],


  // 5-Tier HRD Career Ladder (Magang -> Staf -> Supervisor -> Manager -> Direktur)
  CAREER_LEVELS: [
    {
      level: 1,
      id: "magang",
      title: "Magang HR",
      shortTag: "Magang",
      personalSalary: 2500000,
      xpPerDay: 22,
      minXP: 0,
      budgetBonus: 0,
      badgeColor: "#6B7C93",
      desc: "Tahap belajar di bawah bimbingan langsung Pak Hendra. Fokus pada rekrutmen dasar, wawancara teliti, coaching, dan penyelesaian drama harian.",
      unlocks: ["Lowongan Portal Gratis", "Wawancara Interaktif", "Coaching & Cuti", "Tangani Drama Kantor"],
      req: null
    },
    {
      level: 2,
      id: "staf",
      title: "Staf HR",
      shortTag: "Staf HR",
      personalSalary: 6000000,
      xpPerDay: 26,
      minXP: 140,
      budgetBonus: 5000000,
      badgeColor: "#57735D",
      desc: "Karyawan tetap departemen HR. Dipercaya menjalankan pelatihan tim, pemberian bonus kinerja, teguran SP, dan kanal rekrutmen profesional.",
      unlocks: ["Job Portal Profesional", "Program Pelatihan Tim", "Bonus Kinerja", "Teguran Formal (SP)"],
      req: {
        days: 2,
        honestHired: 1,
        dramasResolved: 1,
        reputation: 60
      }
    },
    {
      level: 3,
      id: "supervisor",
      title: "Supervisor HR",
      shortTag: "Supv. HR",
      personalSalary: 11500000,
      xpPerDay: 30,
      minXP: 450,
      budgetBonus: 12000000,
      badgeColor: "#2F6F73",
      desc: "Pemimpin lini pertama yang mengawasi moral tim, promosi jabatan, peningkatan fasilitas kantor, serta pembukaan cabang regional perdana.",
      unlocks: ["Headhunter Eksekutif", "Promosi Karyawan", "Upgrade Fasilitas Kantor", "Ekspansi Tahap 2 (Growing Office)", "Buka Cabang Regional"],
      req: {
        days: 5,
        honestHired: 3,
        totalTrained: 3,
        dramasResolved: 3,
        morale: 72,
        reputation: 66,
        minEvalGrade: "B"
      }
    },
    {
      level: 4,
      id: "manager",
      title: "Manager HRD",
      shortTag: "HRD Mgr",
      personalSalary: 22000000,
      xpPerDay: 36,
      minXP: 1100,
      budgetBonus: 22000000,
      badgeColor: "#1B2A4A",
      desc: "Pemimpin strategis HRD perusahaan. Mengelola ekspansi skala besar, akuisisi perusahaan anak, dan menyiapkan fondasi grup menuju kursi Direksi.",
      unlocks: ["Akuisisi Perusahaan Anak", "Ekspansi Tahap 3-5", "Cabang Regional Timur", "Otoritas Anggaran HR Penuh"],
      req: {
        days: 10,
        honestHired: 6,
        promotions: 1,
        totalTrained: 6,
        dramasResolved: 6,
        productivity: 76,
        reputation: 76,
        stage: 2,
        minBranches: 1,
        minEvalGrade: "A"
      }
    },
    {
      level: 5,
      id: "direktur",
      title: "Direktur Utama Grup",
      shortTag: "DIREKTUR",
      personalSalary: 55000000,
      xpPerDay: 45,
      minXP: 2600,
      budgetBonus: 60000000,
      badgeColor: "#B0822B",
      desc: "Puncak karier eksekutif yang sangat menantang: memimpin Kantor Pusat beserta beberapa cabang dan perusahaan anak secara sehat, produktif, serta berintegritas tinggi.",
      unlocks: ["Kursi Dewan Direksi", "Dividen Grup Harian (+5% Profit Cabang)", "Mode Empire Sandbox"],
      req: {
        days: 18,
        honestHired: 10,
        maxDishonest: 1,
        maxResignations: 2,
        promotions: 3,
        totalTrained: 10,
        dramasResolved: 10,
        morale: 80,
        productivity: 82,
        reputation: 88,
        stage: 3,
        minEntities: 3,
        minAvgBranchHealth: 75,
        minCash: 250000000,
        minEvalGrade: "S"
      }
    }
  ],

  // Multi-Branch Offices & Subsidiary Companies
  BRANCH_CATALOG: [
    {
      id: "br_surabaya",
      name: "Cabang Surabaya",
      entityType: "Cabang",
      city: "Surabaya",
      sector: "Operasional & Distribusi",
      minCareer: 3,
      openCost: 38000000,
      baseDailyRev: 3400000,
      baseDailyCost: 1900000,
      initialHeadcount: 4,
      targetHeadcount: 6,
      hrLead: "Raka Mahendra",
      desc: "Kantor cabang Jawa Timur untuk mempercepat distribusi dan layanan klien area barat-tengah."
    },
    {
      id: "br_bandung",
      name: "Cabang Bandung",
      entityType: "Cabang",
      city: "Bandung",
      sector: "Marketing & Kreatif",
      minCareer: 3,
      openCost: 48000000,
      baseDailyRev: 4200000,
      baseDailyCost: 2350000,
      initialHeadcount: 5,
      targetHeadcount: 7,
      hrLead: "Kirana Puspita",
      desc: "Hub pemasaran dan kampanye digital yang mendongkrak reputasi grup secara nasional."
    },
    {
      id: "br_makassar",
      name: "Cabang Makassar",
      entityType: "Cabang",
      city: "Makassar",
      sector: "Niaga & Regional Timur",
      minCareer: 4,
      openCost: 62000000,
      baseDailyRev: 5400000,
      baseDailyCost: 3000000,
      initialHeadcount: 5,
      targetHeadcount: 8,
      hrLead: "Fajar Hidayat",
      desc: "Gerbang ekspansi Indonesia Timur dengan pertumbuhan pasar tinggi."
    },
    {
      id: "sub_logistik",
      name: "PT Lintas Logistik Nusantara",
      entityType: "Perusahaan Anak",
      city: "Balikpapan",
      sector: "Logistik & Rantai Pasok",
      minCareer: 4,
      openCost: 85000000,
      baseDailyRev: 7600000,
      baseDailyCost: 4300000,
      initialHeadcount: 7,
      targetHeadcount: 10,
      hrLead: "Bagus Setiawan",
      desc: "Akuisisi perusahaan logistik regional dengan margin kuat namun menuntut disiplin operasional."
    },
    {
      id: "sub_digital",
      name: "PT Karya Digital Inovasi",
      entityType: "Perusahaan Anak",
      city: "Jakarta",
      sector: "Teknologi & SaaS",
      minCareer: 4,
      openCost: 110000000,
      baseDailyRev: 10200000,
      baseDailyCost: 5800000,
      initialHeadcount: 8,
      targetHeadcount: 12,
      hrLead: "Vania Permata",
      desc: "Perusahaan anak berbasis teknologi bernilai tambah tinggi; sangat memperkuat posisi menuju Direktur."
    }
  ],

  // Distinct Visual Themes & Architectural Vibes per Office Location (v1.5.0)
  BRANCH_THEMES: {
    hq: {
      id: "hq",
      themeName: "Klasik Korporat",
      cityTag: "Kantor Pusat",
      accentDecor: "classic_hq",
      signBg: "#283D66", signBgUp: "#1B2A4A", signBorder: "#B68656", signBorderUp: "#E4B963", signText: "#F6F1E7",
      bgMorning: ["#223A5C", "#182840"], bgDay: ["#253D60", "#18273E"], bgLate: ["#242B46", "#151D31"],
      skyMorning: ["#92C5DF", "#E8F4F8"], skyDay: ["#89C2E0", "#E4F3FA"], skyGolden: ["#E8A96B", "#FCE3B6"],
      slabLeft: "#142038", slabRight: "#1E3052", slabAccent: "rgba(212, 168, 87, 0.35)",
      wallNorth: "#DFD7C8", wallSouth: "#D3CABB", wallTrimNorth: "#24395E", wallTrimSouth: "#1B2A4A", baseboard: "#8C6239",
      deskTop: "#DCBA8F", deskLeft: "#A97D50", deskRight: "#8C633B",
      chairFabric: "#445775", chairErgo: "#2F6F73",
      sofaTop: "#80A087", sofaLeft: "#5F7E66", sofaRight: "#4A6651",
      glassTint: "rgba(164, 214, 224, 0.36)", monitorGlow: "#BCE9EB",
      floors: {
        carpet_navy: ["#324970", "#2C4164"], wood_warm: ["#D7BA92", "#CEAE83"],
        cream_tile: ["#F4EEE3", "#ECE4D6"], sage_carpet: ["#A8C2AD", "#9DB9A2"],
        hallway: ["#DFE4EA", "#D6DCE3"], cream_wood: ["#EFE6D6", "#E7DCC9"],
        pantry_tile: ["#F3F0EA", "#DFECEA"], sage_lounge: ["#BFD2C2", "#B4C9B8"],
        marble_cream: ["#FAF6EE", "#F0EAE0"], expansion_zone: ["#CFD6DD", "#C5CDD5"],
        expansion_unlocked: ["#ECE2D2", "#E4D8C4"]
      },
      rugs: [
        ["rgba(27, 42, 74, 0.42)", "rgba(212, 168, 87, 0.55)"],
        ["rgba(182, 134, 86, 0.16)", "rgba(140, 98, 57, 0.30)"],
        ["rgba(47, 111, 115, 0.16)", "rgba(47, 111, 115, 0.32)"],
        ["rgba(125, 155, 132, 0.20)", "rgba(87, 115, 93, 0.30)"]
      ]
    },
    br_surabaya: {
      id: "br_surabaya",
      themeName: "Pesisir Terakota & Logistik",
      cityTag: "Surabaya • Hub Jatim",
      accentDecor: "coastal_sby",
      signBg: "#7D3E2B", signBgUp: "#5B2B1E", signBorder: "#E6B478", signBorderUp: "#F6C978", signText: "#FFF5EC",
      bgMorning: ["#254059", "#1B2E40"], bgDay: ["#2B4861", "#1B2F42"], bgLate: ["#3B2B3A", "#1E1A2A"],
      skyMorning: ["#7CC2E2", "#E4F5FC"], skyDay: ["#6CB8DE", "#E3F2FA"], skyGolden: ["#EC9B63", "#FDE0AF"],
      slabLeft: "#2B2220", slabRight: "#4A342C", slabAccent: "rgba(232, 165, 92, 0.48)",
      wallNorth: "#EAD9C9", wallSouth: "#DFC8B4", wallTrimNorth: "#8E4530", wallTrimSouth: "#6E3323", baseboard: "#5B3B2E",
      deskTop: "#E0BA8E", deskLeft: "#AE7E4E", deskRight: "#8A5E35",
      chairFabric: "#3B5978", chairErgo: "#B85C38",
      sofaTop: "#C98966", sofaLeft: "#A2684A", sofaRight: "#845238",
      glassTint: "rgba(155, 206, 224, 0.36)", monitorGlow: "#C4ECF2",
      floors: {
        carpet_navy: ["#415A77", "#384E68"], wood_warm: ["#DEBA8E", "#D4AC7D"],
        cream_tile: ["#F5ECE3", "#ECE0D2"], sage_carpet: ["#D8B89E", "#CCA88C"],
        hallway: ["#E6DFD6", "#DDD4C9"], cream_wood: ["#F0E2D0", "#E8D7C2"],
        pantry_tile: ["#F7F1EB", "#E8DED4"], sage_lounge: ["#DEC3AD", "#D4B69E"],
        marble_cream: ["#FAF3EB", "#F0E5D9"], expansion_zone: ["#D8CFC6", "#CFC4BA"],
        expansion_unlocked: ["#EADBC9", "#E1CFBA"]
      },
      rugs: [
        ["rgba(142, 69, 48, 0.34)", "rgba(230, 180, 120, 0.65)"],
        ["rgba(65, 90, 119, 0.18)", "rgba(65, 90, 119, 0.38)"],
        ["rgba(184, 92, 56, 0.15)", "rgba(184, 92, 56, 0.34)"],
        ["rgba(201, 137, 102, 0.22)", "rgba(142, 69, 48, 0.34)"]
      ]
    },
    br_bandung: {
      id: "br_bandung",
      themeName: "Studio Botani Dataran Tinggi",
      cityTag: "Bandung • Hub Kreatif",
      accentDecor: "botanical_bdg",
      signBg: "#2E5B4C", signBgUp: "#214338", signBorder: "#B5D6B2", signBorderUp: "#E6C882", signText: "#F2FAF5",
      bgMorning: ["#1F3C3B", "#14292A"], bgDay: ["#234440", "#162C2B"], bgLate: ["#24303B", "#161E26"],
      skyMorning: ["#9AD1CB", "#ECF8F5"], skyDay: ["#8EC8CE", "#E9F5F6"], skyGolden: ["#DCA67C", "#F8E6CE"],
      slabLeft: "#1B2E29", slabRight: "#26423A", slabAccent: "rgba(165, 214, 178, 0.45)",
      wallNorth: "#DFE9DF", wallSouth: "#D1DFD2", wallTrimNorth: "#2E5B4C", wallTrimSouth: "#23473B", baseboard: "#7A5D44",
      deskTop: "#E7D5B8", deskLeft: "#C1A781", deskRight: "#A38A67",
      chairFabric: "#4B7A67", chairErgo: "#2E5B4C",
      sofaTop: "#6DA187", sofaLeft: "#508068", sofaRight: "#3C6350",
      glassTint: "rgba(162, 224, 206, 0.34)", monitorGlow: "#C8F2E2",
      floors: {
        carpet_navy: ["#355D54", "#2E5149"], wood_warm: ["#E4D0AE", "#DAC39D"],
        cream_tile: ["#F2F6F0", "#E8EEE5"], sage_carpet: ["#B2CEBA", "#A4C2AD"],
        hallway: ["#E1EAE3", "#D7E1D9"], cream_wood: ["#F2EADF", "#E8DEC9"],
        pantry_tile: ["#F4F6F0", "#E2EDE4"], sage_lounge: ["#C2D9C5", "#B5CEB8"],
        marble_cream: ["#F7FAF5", "#EDF2EA"], expansion_zone: ["#CFD8D0", "#C5CFC6"],
        expansion_unlocked: ["#EAE3D2", "#E0D7C3"]
      },
      rugs: [
        ["rgba(46, 91, 76, 0.34)", "rgba(218, 195, 130, 0.62)"],
        ["rgba(109, 161, 135, 0.20)", "rgba(60, 99, 80, 0.36)"],
        ["rgba(46, 91, 76, 0.16)", "rgba(46, 91, 76, 0.35)"],
        ["rgba(182, 134, 86, 0.18)", "rgba(122, 93, 68, 0.34)"]
      ]
    },
    br_makassar: {
      id: "br_makassar",
      themeName: "Maritim Matahari & Bahari",
      cityTag: "Makassar • Regional Timur",
      accentDecor: "maritime_mks",
      signBg: "#125E6D", signBgUp: "#0D4552", signBorder: "#F0C978", signBorderUp: "#FFE099", signText: "#F2FBFC",
      bgMorning: ["#1B415A", "#11283B"], bgDay: ["#194C64", "#102F42"], bgLate: ["#383047", "#1C1B2D"],
      skyMorning: ["#75CBE6", "#EAF8FD"], skyDay: ["#5DBCE0", "#E0F5FB"], skyGolden: ["#F0A658", "#FDE2B0"],
      slabLeft: "#112F3B", slabRight: "#1B4657", slabAccent: "rgba(240, 201, 120, 0.48)",
      wallNorth: "#EDE6D5", wallSouth: "#E3DAC3", wallTrimNorth: "#125E6D", wallTrimSouth: "#0E4854", baseboard: "#8C6839",
      deskTop: "#E3C594", deskLeft: "#B9945E", deskRight: "#9A7744",
      chairFabric: "#226F82", chairErgo: "#0E4854",
      sofaTop: "#4998A6", sofaLeft: "#337885", sofaRight: "#255D67",
      glassTint: "rgba(130, 212, 226, 0.38)", monitorGlow: "#B9F0F6",
      floors: {
        carpet_navy: ["#1D5668", "#184958"], wood_warm: ["#DEC08E", "#D4B37F"],
        cream_tile: ["#F9F4E8", "#F0E9D8"], sage_carpet: ["#A5CDD1", "#96C1C6"],
        hallway: ["#E4EAEC", "#D8E1E4"], cream_wood: ["#F4EAD6", "#EBDDC3"],
        pantry_tile: ["#F5F5EE", "#DCECEE"], sage_lounge: ["#B9D7D8", "#AACBCD"],
        marble_cream: ["#FCF8EE", "#F3EDE0"], expansion_zone: ["#CCD6DA", "#C2CCD1"],
        expansion_unlocked: ["#EFE4CC", "#E5D8BC"]
      },
      rugs: [
        ["rgba(18, 94, 109, 0.36)", "rgba(240, 201, 120, 0.68)"],
        ["rgba(212, 168, 87, 0.18)", "rgba(154, 119, 68, 0.38)"],
        ["rgba(18, 94, 109, 0.18)", "rgba(18, 94, 109, 0.38)"],
        ["rgba(73, 152, 166, 0.20)", "rgba(37, 93, 103, 0.36)"]
      ]
    },
    sub_logistik: {
      id: "sub_logistik",
      themeName: "Pusat Kendali Industrial",
      cityTag: "Balikpapan • Logistik",
      accentDecor: "industrial_bpn",
      signBg: "#2B313B", signBgUp: "#1F242C", signBorder: "#F0A83C", signBorderUp: "#FFC25C", signText: "#FFF4E0",
      bgMorning: ["#252B36", "#161A22"], bgDay: ["#2B323E", "#181D26"], bgLate: ["#2C2526", "#181416"],
      skyMorning: ["#9BB0C2", "#E4ECF2"], skyDay: ["#8CA3B8", "#DDE6EE"], skyGolden: ["#D99252", "#F5D2A9"],
      slabLeft: "#1B1E24", slabRight: "#2B3038", slabAccent: "rgba(240, 168, 60, 0.65)",
      wallNorth: "#D9DCE0", wallSouth: "#CBCFD4", wallTrimNorth: "#2E3540", wallTrimSouth: "#232830", baseboard: "#D48C28",
      deskTop: "#C9AD88", deskLeft: "#8A7152", deskRight: "#6E583E",
      chairFabric: "#404856", chairErgo: "#D48C28",
      sofaTop: "#5C6472", sofaLeft: "#444B56", sofaRight: "#333842",
      glassTint: "rgba(176, 198, 214, 0.34)", monitorGlow: "#FFE2A8",
      floors: {
        carpet_navy: ["#39404C", "#313842"], wood_warm: ["#CBB18D", "#BEA27D"],
        cream_tile: ["#E8EAED", "#DEE1E6"], sage_carpet: ["#B8B09E", "#ACA38F"],
        hallway: ["#D4D8DD", "#CACFD6"], cream_wood: ["#E4DFD5", "#DAD4C8"],
        pantry_tile: ["#ECEAE4", "#DFE2E6"], sage_lounge: ["#C7C4BC", "#BCB9B0"],
        marble_cream: ["#F0F1F3", "#E5E7EB"], expansion_zone: ["#C0C6CE", "#B6BCC5"],
        expansion_unlocked: ["#DED8CD", "#D4CDC0"]
      },
      rugs: [
        ["rgba(46, 53, 64, 0.42)", "rgba(240, 168, 60, 0.72)"],
        ["rgba(212, 140, 40, 0.14)", "rgba(140, 92, 24, 0.35)"],
        ["rgba(64, 72, 86, 0.18)", "rgba(240, 168, 60, 0.40)"],
        ["rgba(92, 100, 114, 0.22)", "rgba(51, 56, 66, 0.38)"]
      ]
    },
    sub_digital: {
      id: "sub_digital",
      themeName: "Tech Startup Loft",
      cityTag: "Jakarta • Teknologi & SaaS",
      accentDecor: "tech_jkt",
      signBg: "#1E2942", signBgUp: "#131C31", signBorder: "#4FD1C5", signBorderUp: "#7CECE2", signText: "#E6FFFD",
      bgMorning: ["#162238", "#0E1626"], bgDay: ["#17253F", "#0E1729"], bgLate: ["#1D1A36", "#100E22"],
      skyMorning: ["#6F9EDB", "#DCEBFA"], skyDay: ["#5F91D4", "#D8E8FA"], skyGolden: ["#A97DC4", "#F2CFA9"],
      slabLeft: "#0F172A", slabRight: "#1E293B", slabAccent: "rgba(79, 209, 197, 0.65)",
      wallNorth: "#CFD7E6", wallSouth: "#BEC8DC", wallTrimNorth: "#1E293B", wallTrimSouth: "#151E2E", baseboard: "#2D7B82",
      deskTop: "#CBD5E1", deskLeft: "#7D8CA1", deskRight: "#5C6B80",
      chairFabric: "#2B3F5E", chairErgo: "#0EA5A4",
      sofaTop: "#4B6488", sofaLeft: "#364A66", sofaRight: "#26354B",
      glassTint: "rgba(110, 224, 228, 0.30)", monitorGlow: "#89F2EB",
      floors: {
        carpet_navy: ["#24344F", "#1E2C44"], wood_warm: ["#B8A38F", "#AB9580"],
        cream_tile: ["#E4EBF5", "#DAE3F0"], sage_carpet: ["#8FAAB8", "#809DAD"],
        hallway: ["#D4DCE8", "#C8D2E2"], cream_wood: ["#E3E7F0", "#D8DDEA"],
        pantry_tile: ["#E8EEF5", "#D1E4EA"], sage_lounge: ["#B4C4D8", "#A7B9CF"],
        marble_cream: ["#EEF2F8", "#E4EAF3"], expansion_zone: ["#C1CBD9", "#B5C0D0"],
        expansion_unlocked: ["#DCE3EE", "#D2DAE8"]
      },
      rugs: [
        ["rgba(30, 41, 66, 0.44)", "rgba(79, 209, 197, 0.72)"],
        ["rgba(79, 209, 197, 0.14)", "rgba(45, 123, 130, 0.40)"],
        ["rgba(30, 41, 66, 0.22)", "rgba(79, 209, 197, 0.46)"],
        ["rgba(75, 100, 136, 0.22)", "rgba(79, 209, 197, 0.42)"]
      ]
    }
  },

  // 10 Mandatory Architectural Rooms + Central Corridor
  ROOMS: [
    { id: "director", name: "Director Office", shortName: "Direktur", x: 0, y: 0, w: 6, h: 6, floor: "carpet_navy", minStage: 1, desc: "Ruang kerja Direktur Pak Hendra Wijaya. Tempat evaluasi & target strategis." },
    { id: "meeting", name: "Meeting Room", shortName: "Meeting", x: 6, y: 0, w: 7, h: 6, floor: "wood_warm", minStage: 1, desc: "Ruang rapat koordinasi antar departemen dan presentasi proyek." },
    { id: "interview", name: "Interview Room", shortName: "Interview", x: 13, y: 0, w: 5, h: 6, floor: "cream_tile", minStage: 1, desc: "Ruang wawancara privat antara HRD Manager dan kandidat." },
    { id: "hr", name: "HR Department", shortName: "HR Dept", x: 18, y: 0, w: 6, h: 6, floor: "sage_carpet", minStage: 1, desc: "Pusat operasional HRD, lemari arsip karyawan, dan meja kerja HRD Manager." },
    { id: "corridor", name: "Main Hallway", shortName: "Koridor", x: 0, y: 6, w: 24, h: 1, floor: "hallway", minStage: 1, hiddenNav: true, desc: "Koridor utama penghubung seluruh ruangan." },
    { id: "work", name: "Ruang Kerja Karyawan", shortName: "Ruang Kerja", x: 0, y: 7, w: 12, h: 6, floor: "cream_wood", minStage: 1, desc: "Area workstation utama tempat karyawan menyelesaikan pekerjaan harian." },
    { id: "pantry", name: "Pantry", shortName: "Pantry", x: 12, y: 7, w: 6, h: 5, floor: "pantry_tile", minStage: 1, desc: "Mesin kopi espresso & area minuman untuk memulihkan fokus dan mood." },
    { id: "rest", name: "Rest Area", shortName: "Rest Area", x: 12, y: 12, w: 6, h: 6, floor: "sage_lounge", minStage: 1, desc: "Sofa santai dan ruang relaksasi untuk memulihkan energi karyawan." },
    { id: "reception", name: "Reception & Lobby", shortName: "Reception", x: 0, y: 13, w: 6, h: 5, floor: "marble_cream", minStage: 1, desc: "Pintu masuk utama kantor dan meja resepsionis penyambut tamu." },
    { id: "waiting", name: "Waiting Room", shortName: "Waiting", x: 6, y: 13, w: 6, h: 5, floor: "cream_tile", minStage: 1, desc: "Ruang tunggu nyaman bagi kandidat sebelum sesi wawancara dimulai." },
    { id: "expansion", name: "Area Ekspansi Kantor", shortName: "Ekspansi", x: 18, y: 7, w: 6, h: 11, floor: "expansion_zone", minStage: 2, desc: "Sayap ekspansi kantor yang terbuka bertahap untuk workstation tambahan & divisi baru." }
  ],

  // Doorways connecting adjacent tiles (bidirectional walkable openings across room boundaries)
  DOORS: [
    // North rooms <-> Corridor (y=5 <-> y=6)
    { x1: 3, y1: 5, x2: 3, y2: 6, label: "Pintu Direktur" },
    { x1: 9, y1: 5, x2: 9, y2: 6, label: "Pintu Meeting" },
    { x1: 15, y1: 5, x2: 15, y2: 6, label: "Pintu Interview" },
    { x1: 20, y1: 5, x2: 20, y2: 6, label: "Pintu HRD" },
    // Corridor <-> South Wing (y=6 <-> y=7)
    { x1: 3, y1: 6, x2: 3, y2: 7, label: "Pintu Kerja Barat" },
    { x1: 9, y1: 6, x2: 9, y2: 7, label: "Pintu Kerja Timur" },
    { x1: 14, y1: 6, x2: 14, y2: 7, label: "Pintu Pantry" },
    { x1: 20, y1: 6, x2: 20, y2: 7, label: "Pintu Ekspansi" },
    // Work Area <-> Reception & Waiting (y=12 <-> y=13)
    { x1: 3, y1: 12, x2: 3, y2: 13, label: "Akses Lobby" },
    { x1: 9, y1: 12, x2: 9, y2: 13, label: "Akses Waiting" },
    // Reception <-> Waiting (x=5 <-> x=6)
    { x1: 5, y1: 15, x2: 6, y2: 15, label: "Lorong Lobby" },
    // Waiting <-> Rest Area (x=11 <-> x=12)
    { x1: 11, y1: 14, x2: 12, y2: 14, label: "Akses Lounge" },
    // Pantry <-> Rest Area (y=11 <-> y=12)
    { x1: 14, y1: 11, x2: 14, y2: 12, label: "Akses Pantry-Rest" }
  ],

  // Office Upgrades (purchasable in Office Panel to visually & mechanically enhance rooms)
  OFFICE_UPGRADES: [
    { id: "espresso_pro", name: "Mesin Espresso Profesional", room: "pantry", cost: 8500000, desc: "Pemulihan energi di Pantry +35% lebih cepat & mood +4.", bonusEnergy: 1.35, bonusMood: 4 },
    { id: "ergo_chairs", name: "Kursi Ergonomis Premium", room: "work", cost: 14000000, desc: "Kelelahan kerja berkurang 22% & produktivitas dasar +6%.", bonusProd: 6, fatigueReduction: 0.22 },
    { id: "acoustic_lounge", name: "Sofa Lounge & Peredam Suara", room: "rest", cost: 11000000, desc: "Pemulihan mood di Rest Area +40% & mengurangi potensi konflik.", bonusRestMood: 1.4, dramaReduction: 0.2 },
    { id: "smart_hr_archive", name: "Sistem Arsip HRIS Digital", room: "hr", cost: 12500000, desc: "Cek konsistensi CV saat interview lebih akurat & biaya rekrutmen -15%.", recruitDiscount: 0.15, cvInsightBonus: true },
    { id: "glass_lobby", name: "Renovasi Lobby & Signage Korporat", room: "reception", cost: 16000000, desc: "Reputasi perusahaan +8 & kandidat yang melamar lebih berkualitas.", repBonus: 8, candQualityBonus: 8 }
  ],

  // Workstation Catalog (Exact seat/desk tiles + facing direction so characters sit facing monitor)
  WORKSTATIONS: [
    // Initial 6 desks in Main Work Area (unlocked Stage 1; first 4 active immediately, 2 unlockable or open)
    { id: "ws_1", room: "work", deskX: 1, deskY: 8, seatX: 1, seatY: 9, facing: "NE", minStage: 1, label: "Meja Kerja A1" },
    { id: "ws_2", room: "work", deskX: 4, deskY: 8, seatX: 4, seatY: 9, facing: "NE", minStage: 1, label: "Meja Kerja A2" },
    { id: "ws_3", room: "work", deskX: 7, deskY: 8, seatX: 7, seatY: 9, facing: "NE", minStage: 1, label: "Meja Kerja A3" },
    { id: "ws_4", room: "work", deskX: 10, deskY: 8, seatX: 10, seatY: 9, facing: "NE", minStage: 1, label: "Meja Kerja A4" },
    { id: "ws_5", room: "work", deskX: 1, deskY: 11, seatX: 1, seatY: 10, facing: "SW", minStage: 1, label: "Meja Kerja B1" },
    { id: "ws_6", room: "work", deskX: 6, deskY: 11, seatX: 6, seatY: 10, facing: "SW", minStage: 1, label: "Meja Kerja B2" },
    // Stage 2 Expansion Wing (North Expansion +4 desks)
    { id: "ws_7", room: "expansion", deskX: 19, deskY: 8, seatX: 19, seatY: 9, facing: "NE", minStage: 2, label: "Ekspansi C1" },
    { id: "ws_8", room: "expansion", deskX: 22, deskY: 8, seatX: 22, seatY: 9, facing: "NE", minStage: 2, label: "Ekspansi C2" },
    { id: "ws_9", room: "expansion", deskX: 19, deskY: 11, seatX: 19, seatY: 10, facing: "SW", minStage: 2, label: "Ekspansi C3" },
    { id: "ws_10", room: "expansion", deskX: 22, deskY: 11, seatX: 22, seatY: 10, facing: "SW", minStage: 2, label: "Ekspansi C4" },
    // Stage 3 Expansion Wing (South Expansion +4 desks)
    { id: "ws_11", room: "expansion", deskX: 19, deskY: 13, seatX: 19, seatY: 14, facing: "NE", minStage: 3, label: "Ekspansi D1" },
    { id: "ws_12", room: "expansion", deskX: 22, deskY: 13, seatX: 22, seatY: 14, facing: "NE", minStage: 3, label: "Ekspansi D2" },
    { id: "ws_13", room: "expansion", deskX: 19, deskY: 16, seatX: 19, seatY: 15, facing: "SW", minStage: 3, label: "Ekspansi D3" },
    { id: "ws_14", room: "expansion", deskX: 22, deskY: 16, seatX: 22, seatY: 15, facing: "SW", minStage: 3, label: "Ekspansi D4" },
    // Stage 4 Corporate Expansion (+4 desks in HR & Work Mezzanine)
    { id: "ws_15", room: "work", deskX: 10, deskY: 11, seatX: 10, seatY: 10, facing: "SW", minStage: 4, label: "Korporat E1" },
    { id: "ws_16", room: "hr", deskX: 19, deskY: 1, seatX: 19, seatY: 2, facing: "NE", minStage: 4, label: "HR Senior E2" },
    { id: "ws_17", room: "hr", deskX: 22, deskY: 4, seatX: 21, seatY: 4, facing: "SE", minStage: 4, label: "HR Ops E3" },
    { id: "ws_18", room: "work", deskX: 4, deskY: 11, seatX: 4, seatY: 10, facing: "SW", minStage: 4, label: "Korporat E4" }
  ],

  // Key Functional Spots (Seats & Interaction Points)
  SPOTS: {
    entrance: { x: 2, y: 17 },
    hrDesk: { deskX: 21, deskY: 2, seatX: 21, seatY: 3, facing: "NE" },
    directorDesk: { deskX: 2, deskY: 2, seatX: 2, seatY: 1, facing: "SW" },
    interviewHR: { x: 14, y: 2, facing: "SE" },
    interviewCandidate: { x: 16, y: 2, facing: "NW" },
    waitingSeats: [
      { x: 7, y: 16, facing: "NE" },
      { x: 8, y: 16, facing: "NE" },
      { x: 10, y: 16, facing: "NW" },
      { x: 10, y: 15, facing: "NW" }
    ],
    meetingSeats: [
      { x: 8, y: 2, facing: "SE" },
      { x: 9, y: 2, facing: "SE" },
      { x: 10, y: 2, facing: "SE" },
      { x: 8, y: 4, facing: "NW" },
      { x: 9, y: 4, facing: "NW" },
      { x: 10, y: 4, facing: "NW" }
    ],
    pantrySpots: [
      { x: 13, y: 9, facing: "NE" },
      { x: 15, y: 9, facing: "NE" },
      { x: 16, y: 10, facing: "NW" }
    ],
    restSpots: [
      { x: 13, y: 15, facing: "SE" },
      { x: 15, y: 16, facing: "NE" },
      { x: 16, y: 14, facing: "NW" }
    ]
  },

  // Decorative & Functional Furniture Layout (solid: blocks pathfinding)
  FURNITURE: [
    // Director Office
    { type: "director_desk", x: 2, y: 2, w: 2, h: 1, solid: true, room: "director" },
    { type: "bookshelf", x: 0, y: 0, w: 1, h: 1, solid: true, room: "director" },
    { type: "bookshelf", x: 1, y: 0, w: 1, h: 1, solid: true, room: "director" },
    { type: "plant", x: 5, y: 0, w: 1, h: 1, solid: true, room: "director" },
    { type: "sofa_small", x: 4, y: 3, w: 1, h: 1, solid: true, room: "director" },
    { type: "lamp", x: 0, y: 4, w: 1, h: 1, solid: true, room: "director" },

    // Meeting Room
    { type: "meeting_table", x: 8, y: 3, w: 3, h: 1, solid: true, room: "meeting" },
    { type: "whiteboard", x: 8, y: 0, w: 2, h: 1, solid: true, room: "meeting" },
    { type: "plant", x: 6, y: 0, w: 1, h: 1, solid: true, room: "meeting" },
    { type: "filing_cabinet", x: 12, y: 0, w: 1, h: 1, solid: true, room: "meeting" },

    // Interview Room
    { type: "interview_table", x: 15, y: 2, w: 1, h: 1, solid: true, room: "interview" },
    { type: "plant", x: 13, y: 0, w: 1, h: 1, solid: true, room: "interview" },
    { type: "doc_rack", x: 17, y: 0, w: 1, h: 1, solid: true, room: "interview" },
    { type: "lamp", x: 17, y: 4, w: 1, h: 1, solid: true, room: "interview" },

    // HR Department
    { type: "hr_desk", x: 21, deskLabel: "Meja HRD", y: 2, w: 1, h: 1, solid: true, room: "hr" },
    { type: "filing_cabinet", x: 18, y: 0, w: 1, h: 1, solid: true, room: "hr" },
    { type: "filing_cabinet", x: 22, y: 0, w: 1, h: 1, solid: true, room: "hr" },
    { type: "doc_rack", x: 23, y: 0, w: 1, h: 1, solid: true, room: "hr" },
    { type: "plant", x: 23, y: 2, w: 1, h: 1, solid: true, room: "hr" },

    // Main Work Area Accents
    { type: "plant", x: 0, y: 7, w: 1, h: 1, solid: true, room: "work" },
    { type: "filing_cabinet", x: 11, y: 7, w: 1, h: 1, solid: true, room: "work" },
    { type: "doc_rack", x: 0, y: 12, w: 1, h: 1, solid: true, room: "work" },

    // Reception & Lobby
    { type: "reception_desk", x: 1, y: 15, w: 2, h: 1, solid: true, room: "reception" },
    { type: "plant", x: 0, y: 13, w: 1, h: 1, solid: true, room: "reception" },
    { type: "plant", x: 4, y: 17, w: 1, h: 1, solid: true, room: "reception" },

    // Waiting Room
    { type: "sofa_long", x: 7, y: 17, w: 2, h: 1, solid: true, room: "waiting" },
    { type: "coffee_table", x: 8, y: 15, w: 1, h: 1, solid: true, room: "waiting" },
    { type: "sofa_small", x: 11, y: 16, w: 1, h: 1, solid: true, room: "waiting" },
    { type: "plant", x: 6, y: 13, w: 1, h: 1, solid: true, room: "waiting" },

    // Pantry
    { type: "pantry_counter", x: 13, y: 8, w: 3, h: 1, solid: true, room: "pantry" },
    { type: "coffee_machine", x: 14, y: 8, w: 1, h: 1, solid: false, overlay: true, room: "pantry" },
    { type: "fridge", x: 17, y: 8, w: 1, h: 1, solid: true, room: "pantry" },
    { type: "pantry_table", x: 16, y: 10, w: 1, h: 1, solid: false, room: "pantry" },

    // Rest Area
    { type: "sofa_long", x: 13, y: 16, w: 2, h: 1, solid: true, room: "rest" },
    { type: "lounge_chair", x: 16, y: 15, w: 1, h: 1, solid: true, room: "rest" },
    { type: "bookshelf", x: 17, y: 12, w: 1, h: 1, solid: true, room: "rest" },
    { type: "plant", x: 12, y: 17, w: 1, h: 1, solid: true, room: "rest" },
    { type: "lamp", x: 17, y: 17, w: 1, h: 1, solid: true, room: "rest" }
  ]
};
