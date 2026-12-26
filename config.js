/* ==========================================================================
   CONFIG.JS — Core Constants, Palette, 10-Room 2.5D Layout, Stages & Roles
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.CONFIG = {
  VERSION: "1.8.0",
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

  // 5 Company Progression Stages (v1.8.0 Hard Rebalance)
  STAGES: [
    {
      id: 1,
      name: "Small Office",
      maxEmployees: 6,
      revenueMultiplier: 1.0,
      hrMonthlyAllocation: 18000000,
      dailyOpsCost: 780000,
      upgradeCost: 0,
      reqReputation: 0,
      reqEmployees: 0,
      unlockedDepts: ["HR", "Operasional", "Admin"],
      description: "Kantor rintisan dengan 6 workstation utama. Arus kas awal ketat — bangun fondasi tim yang jujur & produktif."
    },
    {
      id: 2,
      name: "Growing Office",
      maxEmployees: 10,
      revenueMultiplier: 1.38,
      hrMonthlyAllocation: 32000000,
      dailyOpsCost: 1450000,
      upgradeCost: 95000000,
      reqReputation: 66,
      reqEmployees: 5,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance"],
      description: "Membuka sayap ekspansi utara (+4 workstation), divisi Marketing & Finance, serta menaikkan kapasitas koordinasi HQ."
    },
    {
      id: 3,
      name: "Established Company",
      maxEmployees: 14,
      revenueMultiplier: 1.85,
      hrMonthlyAllocation: 52000000,
      dailyOpsCost: 2450000,
      upgradeCost: 210000000,
      reqReputation: 76,
      reqEmployees: 9,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT"],
      description: "Membuka sayap ekspansi selatan (+4 workstation), divisi IT & syarat wajib menuju kursi Direktur Utama Grup."
    },
    {
      id: 4,
      name: "Corporate Office",
      maxEmployees: 18,
      revenueMultiplier: 2.38,
      hrMonthlyAllocation: 78000000,
      dailyOpsCost: 3900000,
      upgradeCost: 360000000,
      reqReputation: 85,
      reqEmployees: 13,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT", "Strategy"],
      description: "Kantor pusat skala korporat dengan kapasitas 18 karyawan, menampung span-of-control grup nasional."
    },
    {
      id: 5,
      name: "Large Enterprise",
      maxEmployees: 18,
      revenueMultiplier: 3.15,
      hrMonthlyAllocation: 120000000,
      dailyOpsCost: 5800000,
      upgradeCost: 580000000,
      reqReputation: 92,
      reqEmployees: 16,
      unlockedDepts: ["HR", "Operasional", "Admin", "Marketing", "Finance", "IT", "Strategy"],
      description: "18 workstation HQ penuh + koordinasi puncak grup nasional (Pendapatan ×3.15)."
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


  // 5-Tier HRD Career Ladder (v1.8.0: No Day Gate — Cash, HR Budget, Clean Group & Audit!)
  CAREER_LEVELS: [
    {
      level: 1,
      id: "magang",
      title: "Magang HR",
      shortTag: "Magang",
      personalSalary: 2500000,
      xpPerDay: 14,
      minXP: 0,
      budgetBonus: 0,
      badgeColor: "#6B7C93",
      desc: "Tahap belajar di bawah Pak Hendra. Fokus menumbuhkan kas perusahaan, menjaga anggaran HR, dan merekrut staf jujur.",
      unlocks: ["Lowongan Portal Gratis", "Wawancara Interaktif", "Coaching & Cuti", "Tangani Drama Kantor"],
      req: null
    },
    {
      level: 2,
      id: "staf",
      title: "Staf HR",
      shortTag: "Staf HR",
      personalSalary: 6000000,
      xpPerDay: 18,
      minXP: 180,
      budgetBonus: 5500000,
      badgeColor: "#57735D",
      desc: "Karyawan tetap departemen HR. Wajib membuktikan efisiensi kas & anggaran HRD tanpa mengorbankan reputasi.",
      unlocks: ["Job Portal Profesional", "Program Pelatihan Tim", "Bonus Kinerja", "Teguran Formal (SP)"],
      req: {
        minCash: 85000000,
        minHrBudget: 18000000,
        honestHired: 2,
        dramasResolved: 1,
        reputation: 62
      }
    },
    {
      level: 3,
      id: "supervisor",
      title: "Supervisor HR",
      shortTag: "Supv. HR",
      personalSalary: 11500000,
      xpPerDay: 22,
      minXP: 600,
      budgetBonus: 12000000,
      badgeColor: "#2F6F73",
      desc: "Pemimpin lini pertama yang mengawasi moral tim, promosi, fasilitas kantor, dan membuka cabang regional perdana.",
      unlocks: ["Headhunter Eksekutif", "Promosi Karyawan", "Upgrade Fasilitas Kantor", "Ekspansi Tahap 2 (Growing Office)", "Buka Cabang Regional"],
      req: {
        minCash: 160000000,
        minHrBudget: 28000000,
        honestHired: 4,
        totalTrained: 3,
        dramasResolved: 3,
        morale: 72,
        reputation: 68,
        minEvalGrade: "B"
      }
    },
    {
      level: 4,
      id: "manager",
      title: "Manager HRD",
      shortTag: "HRD Mgr",
      personalSalary: 22000000,
      xpPerDay: 26,
      minXP: 1450,
      budgetBonus: 24000000,
      badgeColor: "#1B2A4A",
      desc: "Pemimpin strategis HRD grup. Wajib mengaudit dokumen absensi cabang dan menjaga seluruh cabang tetap sehat & menguntungkan.",
      unlocks: ["Akuisisi Perusahaan Anak", "Ekspansi Tahap 3–5", "Cabang Regional Timur", "Otoritas Anggaran HR Penuh"],
      req: {
        minCash: 320000000,
        minHrBudget: 48000000,
        honestHired: 6,
        promotions: 1,
        totalTrained: 6,
        dramasResolved: 6,
        productivity: 76,
        reputation: 76,
        stage: 2,
        minBranches: 2,
        minAvgBranchHealth: 72,
        minAuditedDocs: 3,
        minEvalGrade: "A"
      }
    },
    {
      level: 5,
      id: "direktur",
      title: "Direktur Utama Grup",
      shortTag: "DIREKTUR",
      personalSalary: 55000000,
      xpPerDay: 32,
      minXP: 3200,
      budgetBonus: 65000000,
      badgeColor: "#B0822B",
      desc: "Puncak karier eksekutif tanpa batas hari: buktikan kekuatan kas & anggaran HRD setelah ekspansi, 0 cabang rugi, dokumen bersih, & lulus Sidang Dewan Direksi!",
      unlocks: ["Kursi Dewan Direksi", "Dividen Grup Harian (+5% Profit Cabang)", "Mode Empire Sandbox"],
      req: {
        minCash: 700000000,
        minHrBudget: 85000000,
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
        minEntities: 4,
        minAvgBranchHealth: 78,
        minAuditedDocs: 8,
        minEvalGrade: "S",
        requireCleanGroup: true
      }
    }
  ],

  // Multi-Branch Offices & Subsidiary Companies (v1.8.0: Real Payroll + Soft Opening J-Curve)
  // Note: baseDailyCost covers fixed rent/utilities/ops ONLY; actual staff salaries are billed in periodic group payroll!
  BRANCH_CATALOG: [
    {
      id: "br_surabaya",
      name: "Cabang Surabaya",
      entityType: "Cabang",
      city: "Surabaya",
      sector: "Operasional & Distribusi",
      minCareer: 3,
      openCost: 75000000,
      baseDailyRev: 4600000,
      baseDailyCost: 1100000,
      initialHeadcount: 4,
      targetHeadcount: 6,
      avgStaffSalary: 5200000,
      hrLead: "Raka Mahendra",
      hrLeadQuality: 74,
      desc: "Kantor cabang Jawa Timur. Butuh 7 hari soft opening sebelum omzet penuh & stabil."
    },
    {
      id: "br_bandung",
      name: "Cabang Bandung",
      entityType: "Cabang",
      city: "Bandung",
      sector: "Marketing & Kreatif",
      minCareer: 3,
      openCost: 92000000,
      baseDailyRev: 5500000,
      baseDailyCost: 1300000,
      initialHeadcount: 5,
      targetHeadcount: 7,
      avgStaffSalary: 5500000,
      hrLead: "Kirana Puspita",
      hrLeadQuality: 78,
      desc: "Hub pemasaran dan kampanye digital. Margin kuat setelah tim penuh & lewat masa adaptasi."
    },
    {
      id: "br_makassar",
      name: "Cabang Makassar",
      entityType: "Cabang",
      city: "Makassar",
      sector: "Niaga & Regional Timur",
      minCareer: 4,
      openCost: 118000000,
      baseDailyRev: 6800000,
      baseDailyCost: 1600000,
      initialHeadcount: 5,
      targetHeadcount: 8,
      avgStaffSalary: 5400000,
      hrLead: "Fajar Hidayat",
      hrLeadQuality: 70,
      desc: "Gerbang ekspansi Indonesia Timur dengan pertumbuhan pasar tinggi & tantangan logistik."
    },
    {
      id: "sub_logistik",
      name: "PT Lintas Logistik Nusantara",
      entityType: "Perusahaan Anak",
      city: "Balikpapan",
      sector: "Logistik & Rantai Pasok",
      minCareer: 4,
      openCost: 165000000,
      baseDailyRev: 9800000,
      baseDailyCost: 2350000,
      initialHeadcount: 7,
      targetHeadcount: 10,
      avgStaffSalary: 5800000,
      hrLead: "Bagus Setiawan",
      hrLeadQuality: 68,
      desc: "Akuisisi perusahaan logistik besar. Beban payroll berat selama soft opening, namun laba besar saat matang."
    },
    {
      id: "sub_digital",
      name: "PT Karya Digital Inovasi",
      entityType: "Perusahaan Anak",
      city: "Jakarta",
      sector: "Teknologi & SaaS",
      minCareer: 4,
      openCost: 210000000,
      baseDailyRev: 13200000,
      baseDailyCost: 3100000,
      initialHeadcount: 8,
      targetHeadcount: 12,
      avgStaffSalary: 7200000,
      hrLead: "Vania Permata",
      hrLeadQuality: 80,
      desc: "Anak usaha SaaS bernilai tinggi dengan gaji talenta digital mahal — butuh pengawasan absensi ketat."
    },
    {
      id: "br_medan",
      name: "Cabang Medan",
      entityType: "Cabang",
      city: "Medan",
      sector: "Perkebunan & Niaga Sumatera",
      minCareer: 3,
      openCost: 86000000,
      baseDailyRev: 5100000,
      baseDailyCost: 1220000,
      initialHeadcount: 4,
      targetHeadcount: 7,
      avgStaffSalary: 5200000,
      hrLead: "Taufik Siregar",
      hrLeadQuality: 66,
      desc: "Pusat niaga Sumatera Utara. Hati-hati potensi lembur fiktif bila kualitas HR Lead belum optimal."
    },
    {
      id: "br_semarang",
      name: "Cabang Semarang",
      entityType: "Cabang",
      city: "Semarang",
      sector: "Manufaktur & Pelabuhan",
      minCareer: 3,
      openCost: 98000000,
      baseDailyRev: 5900000,
      baseDailyCost: 1400000,
      initialHeadcount: 5,
      targetHeadcount: 8,
      avgStaffSalary: 5200000,
      hrLead: "Laras Utami",
      hrLeadQuality: 75,
      desc: "Penghubung pantura dan pelabuhan Tanjung Emas dengan ritme operasional padat."
    },
    {
      id: "br_bali",
      name: "Cabang Denpasar (Bali)",
      entityType: "Cabang",
      city: "Denpasar",
      sector: "Pariwisata & Hospitality",
      minCareer: 4,
      openCost: 128000000,
      baseDailyRev: 7600000,
      baseDailyCost: 1800000,
      initialHeadcount: 5,
      targetHeadcount: 8,
      avgStaffSalary: 5800000,
      hrLead: "Putri Kusuma",
      hrLeadQuality: 79,
      desc: "Kantor layanan hospitality Bali untuk klien global & festival regional."
    },
    {
      id: "br_lombok",
      name: "Cabang Mataram (Lombok)",
      entityType: "Cabang",
      city: "Lombok",
      sector: "Pariwisata & Agribisnis NTB",
      minCareer: 4,
      openCost: 135000000,
      baseDailyRev: 8000000,
      baseDailyCost: 1900000,
      initialHeadcount: 5,
      targetHeadcount: 8,
      avgStaffSalary: 5600000,
      hrLead: "Galih Pratama",
      hrLeadQuality: 73,
      desc: "Hub pertumbuhan NTB & koridor Mandalika dengan kombinasi pariwisata & ekspor."
    },
    {
      id: "sub_energi",
      name: "PT Cendrawasih Energi & Mineral",
      entityType: "Perusahaan Anak",
      city: "Jayapura",
      sector: "Energi & Pertambangan Papua",
      minCareer: 4,
      openCost: 255000000,
      baseDailyRev: 16000000,
      baseDailyCost: 3800000,
      initialHeadcount: 8,
      targetHeadcount: 12,
      avgStaffSalary: 7800000,
      hrLead: "Mahendra Wibowo",
      hrLeadQuality: 72,
      desc: "Entitas terbesar grup di timur Indonesia — investasi mahal & standar K3/audit paling ketat."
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
    },
    br_medan: {
      id: "br_medan",
      themeName: "Heritage Deli & Zamrud",
      cityTag: "Medan • Hub Sumatera",
      accentDecor: "heritage_mdn",
      signBg: "#1F4D3A", signBgUp: "#153628", signBorder: "#E4B963", signBorderUp: "#FFE08C", signText: "#FAF6E8",
      bgMorning: ["#1C3B31", "#11241F"], bgDay: ["#214338", "#122922"], bgLate: ["#2C2930", "#18161E"],
      skyMorning: ["#8CC4B4", "#EAF7F2"], skyDay: ["#7BB8AC", "#E5F3F0"], skyGolden: ["#E4A860", "#FDE5BC"],
      slabLeft: "#162A22", slabRight: "#223E32", slabAccent: "rgba(228, 185, 99, 0.55)",
      wallNorth: "#EDE6D4", wallSouth: "#E1D8C3", wallTrimNorth: "#1F4D3A", wallTrimSouth: "#153628", baseboard: "#6B4526",
      deskTop: "#C6955E", deskLeft: "#8F653A", deskRight: "#724E2A",
      chairFabric: "#2B5E48", chairErgo: "#B5862A",
      sofaTop: "#4B8268", sofaLeft: "#35614C", sofaRight: "#264A39",
      glassTint: "rgba(150, 214, 192, 0.34)", monitorGlow: "#D2F2E4",
      floors: {
        carpet_navy: ["#245440", "#1E4636"], wood_warm: ["#D4AE7A", "#C8A06A"],
        cream_tile: ["#F7F2E4", "#EDE6D4"], sage_carpet: ["#B8CCA8", "#AABF9A"],
        hallway: ["#E4E6DC", "#DADDD1"], cream_wood: ["#EFE5CF", "#E5D9BF"],
        pantry_tile: ["#F5F2E8", "#E3ECE2"], sage_lounge: ["#C4D4BA", "#B7C9AC"],
        marble_cream: ["#FAF6EB", "#F0EADE"], expansion_zone: ["#CFD4CA", "#C5CBC0"],
        expansion_unlocked: ["#EAE0C8", "#E0D4B9"]
      },
      rugs: [
        ["rgba(31, 77, 58, 0.38)", "rgba(228, 185, 99, 0.68)"],
        ["rgba(143, 101, 58, 0.18)", "rgba(114, 78, 42, 0.36)"],
        ["rgba(31, 77, 58, 0.18)", "rgba(228, 185, 99, 0.44)"],
        ["rgba(75, 130, 104, 0.22)", "rgba(38, 74, 57, 0.36)"]
      ]
    },
    br_semarang: {
      id: "br_semarang",
      themeName: "Batik Pesisir & Bata Klasik",
      cityTag: "Semarang • Kota Lama",
      accentDecor: "batik_smg",
      signBg: "#6B2D2C", signBgUp: "#4E1F1E", signBorder: "#E0B472", signBorderUp: "#F5CE8B", signText: "#FDF4EA",
      bgMorning: ["#382A38", "#221A24"], bgDay: ["#3D2F3E", "#241C27"], bgLate: ["#3C2428", "#201418"],
      skyMorning: ["#92BBD6", "#EAF2F7"], skyDay: ["#82AECB", "#E4EEF5"], skyGolden: ["#E38E58", "#FCD6AE"],
      slabLeft: "#2C1B1A", slabRight: "#422726", slabAccent: "rgba(224, 180, 114, 0.55)",
      wallNorth: "#EEDFD1", wallSouth: "#E3D0BF", wallTrimNorth: "#7D3532", wallTrimSouth: "#5D2523", baseboard: "#5E3828",
      deskTop: "#D5A879", deskLeft: "#9E7247", deskRight: "#7F5934",
      chairFabric: "#6B3A3A", chairErgo: "#2E5B70",
      sofaTop: "#A66A56", sofaLeft: "#824F3E", sofaRight: "#663D2F",
      glassTint: "rgba(182, 208, 224, 0.35)", monitorGlow: "#F8E3C6",
      floors: {
        carpet_navy: ["#5B3236", "#4D292D"], wood_warm: ["#D8B185", "#CCA274"],
        cream_tile: ["#F6EDE5", "#ECE0D4"], sage_carpet: ["#CFAF98", "#C3A188"],
        hallway: ["#E6DDD6", "#DDD2C9"], cream_wood: ["#F0E2D4", "#E6D5C4"],
        pantry_tile: ["#F6EFE9", "#E7DCD4"], sage_lounge: ["#D9C0B0", "#CEB3A2"],
        marble_cream: ["#FAF3EC", "#EFE5DB"], expansion_zone: ["#D6CCC6", "#CCC0B9"],
        expansion_unlocked: ["#EADACA", "#E0CEBC"]
      },
      rugs: [
        ["rgba(107, 45, 44, 0.36)", "rgba(224, 180, 114, 0.68)"],
        ["rgba(94, 56, 40, 0.18)", "rgba(94, 56, 40, 0.38)"],
        ["rgba(46, 91, 112, 0.18)", "rgba(224, 180, 114, 0.42)"],
        ["rgba(166, 106, 86, 0.22)", "rgba(102, 61, 47, 0.36)"]
      ]
    },
    br_bali: {
      id: "br_bali",
      themeName: "Resort Tropis Ubud Modern",
      cityTag: "Denpasar • Bali Hub",
      accentDecor: "tropical_bali",
      signBg: "#8B5A2B", signBgUp: "#6A421D", signBorder: "#F2D18A", signBorderUp: "#FFE4A6", signText: "#FFFDF5",
      bgMorning: ["#224A4F", "#143036"], bgDay: ["#255459", "#15343A"], bgLate: ["#45303A", "#221822"],
      skyMorning: ["#7FD4DF", "#EEFAFC"], skyDay: ["#68C8D8", "#E8F8FA"], skyGolden: ["#F49A64", "#FDE4B8"],
      slabLeft: "#2A241C", slabRight: "#3F3528", slabAccent: "rgba(242, 209, 138, 0.58)",
      wallNorth: "#F2EBDD", wallSouth: "#E8DEC9", wallTrimNorth: "#8B5A2B", wallTrimSouth: "#6B431E", baseboard: "#7A5229",
      deskTop: "#EBD5B0", deskLeft: "#C9AD7F", deskRight: "#AC9064",
      chairFabric: "#4B8673", chairErgo: "#C78D3B",
      sofaTop: "#7AB39B", sofaLeft: "#5B917B", sofaRight: "#457260",
      glassTint: "rgba(136, 224, 218, 0.35)", monitorGlow: "#C8F5EA",
      floors: {
        carpet_navy: ["#397268", "#306259"], wood_warm: ["#E8CFA4", "#DEC293"],
        cream_tile: ["#FAF5EA", "#F2EAD9"], sage_carpet: ["#B8D8C2", "#A9CCB4"],
        hallway: ["#EDE9DE", "#E3DDD0"], cream_wood: ["#F5ECDC", "#ECE0CA"],
        pantry_tile: ["#F9F7F0", "#E3F2EE"], sage_lounge: ["#C5E0CE", "#B8D6C2"],
        marble_cream: ["#FDFBF4", "#F5F0E4"], expansion_zone: ["#D9D5C9", "#CFCBC0"],
        expansion_unlocked: ["#F1E6D0", "#E8DAC0"]
      },
      rugs: [
        ["rgba(139, 90, 43, 0.28)", "rgba(242, 209, 138, 0.72)"],
        ["rgba(75, 134, 115, 0.18)", "rgba(69, 114, 96, 0.38)"],
        ["rgba(75, 134, 115, 0.18)", "rgba(242, 209, 138, 0.45)"],
        ["rgba(199, 141, 59, 0.18)", "rgba(139, 90, 43, 0.34)"]
      ]
    },
    br_lombok: {
      id: "br_lombok",
      themeName: "Pesisir Sasak & Senja Rinjani",
      cityTag: "Mataram • Lombok NTB",
      accentDecor: "sunset_lombok",
      signBg: "#1F426E", signBgUp: "#152E4F", signBorder: "#F0A854", signBorderUp: "#FFC57A", signText: "#FFF8F0",
      bgMorning: ["#21466E", "#132B45"], bgDay: ["#25517A", "#14304D"], bgLate: ["#4B2E3E", "#261826"],
      skyMorning: ["#7AC6EB", "#EEF8FD"], skyDay: ["#62B6E4", "#E6F4FC"], skyGolden: ["#F28A5B", "#FCD6A7"],
      slabLeft: "#18283E", slabRight: "#263D5C", slabAccent: "rgba(240, 168, 84, 0.58)",
      wallNorth: "#F1ECE2", wallSouth: "#E6DFD1", wallTrimNorth: "#234B7C", wallTrimSouth: "#19375C", baseboard: "#A66A38",
      deskTop: "#E7CA9E", deskLeft: "#BD9B6B", deskRight: "#9E7E52",
      chairFabric: "#2C5E8F", chairErgo: "#D47A3C",
      sofaTop: "#6A94B8", sofaLeft: "#4F7799", sofaRight: "#3B5C78",
      glassTint: "rgba(142, 212, 240, 0.36)", monitorGlow: "#CCEBF8",
      floors: {
        carpet_navy: ["#274E78", "#204266"], wood_warm: ["#E4C696", "#D9B986"],
        cream_tile: ["#FAF7F0", "#F0EBE0"], sage_carpet: ["#A8C8D8", "#9ABCCF"],
        hallway: ["#E8ECEF", "#DEE4E9"], cream_wood: ["#F5EEE0", "#ECE3D0"],
        pantry_tile: ["#F7F6F0", "#DFEEF4"], sage_lounge: ["#BDD4E0", "#B0CAD8"],
        marble_cream: ["#FDFBF6", "#F3EFE6"], expansion_zone: ["#D2D8DE", "#C7CFD6"],
        expansion_unlocked: ["#EFE6D4", "#E6DAC5"]
      },
      rugs: [
        ["rgba(31, 66, 110, 0.38)", "rgba(240, 168, 84, 0.72)"],
        ["rgba(212, 122, 60, 0.16)", "rgba(166, 106, 56, 0.36)"],
        ["rgba(35, 75, 124, 0.18)", "rgba(240, 168, 84, 0.44)"],
        ["rgba(106, 148, 184, 0.22)", "rgba(59, 92, 120, 0.36)"]
      ]
    },
    sub_energi: {
      id: "sub_energi",
      themeName: "Komando Energi & Mineral Papua",
      cityTag: "Jayapura • Energi Papua",
      accentDecor: "energy_papua",
      signBg: "#1F2E28", signBgUp: "#14201B", signBorder: "#E8B948", signBorderUp: "#FFD46B", signText: "#FFF9E8",
      bgMorning: ["#1B2D2B", "#101B1A"], bgDay: ["#1E3330", "#111F1E"], bgLate: ["#242622", "#141614"],
      skyMorning: ["#7CB3A8", "#E4F2EF"], skyDay: ["#6DA49C", "#DFEEEC"], skyGolden: ["#DCA056", "#F7D9A8"],
      slabLeft: "#141D1B", slabRight: "#202E2B", slabAccent: "rgba(232, 185, 72, 0.65)",
      wallNorth: "#D6DDD8", wallSouth: "#C8D1CB", wallTrimNorth: "#233A31", wallTrimSouth: "#192B24", baseboard: "#C2922B",
      deskTop: "#C6B69C", deskLeft: "#8A7B63", deskRight: "#6E614C",
      chairFabric: "#2F4A40", chairErgo: "#D4A028",
      sofaTop: "#4E6E61", sofaLeft: "#3A5449", sofaRight: "#2B4037",
      glassTint: "rgba(138, 206, 186, 0.34)", monitorGlow: "#B9F2DA",
      floors: {
        carpet_navy: ["#263F36", "#1F352D"], wood_warm: ["#C6B292", "#BAA482"],
        cream_tile: ["#E7ECE8", "#DCE3DE"], sage_carpet: ["#9CB2A4", "#8EA697"],
        hallway: ["#D4DCD7", "#C9D3CD"], cream_wood: ["#E3E4DC", "#D8DACF"],
        pantry_tile: ["#EAEDE8", "#D9E7E0"], sage_lounge: ["#B4C4BA", "#A7B9AE"],
        marble_cream: ["#EFF2EE", "#E4E9E4"], expansion_zone: ["#C0C9C4", "#B5C0BA"],
        expansion_unlocked: ["#DCE0D5", "#D1D6C9"]
      },
      rugs: [
        ["rgba(31, 46, 40, 0.44)", "rgba(232, 185, 72, 0.74)"],
        ["rgba(194, 146, 43, 0.16)", "rgba(148, 108, 28, 0.38)"],
        ["rgba(35, 58, 49, 0.22)", "rgba(232, 185, 72, 0.48)"],
        ["rgba(78, 110, 97, 0.22)", "rgba(43, 64, 55, 0.38)"]
      ]
    }
  },

  // Per-Branch Facility Upgrades (Director Executive Command v1.6.0)
  BRANCH_UPGRADES: [
    { id: "br_espresso", name: "Espresso Bar Cabang", cost: 6500000, moraleBonus: 6, prodBonus: 2, desc: "Mesin kopi premium khusus cabang: moral +6 & energi lebih awet." },
    { id: "br_ergo", name: "Kursi Ergonomis Cabang", cost: 9500000, moraleBonus: 2, prodBonus: 8, desc: "Workstation nyaman: produktivitas cabang +8% setiap hari." },
    { id: "br_exec_meet", name: "Ruang Rapat Executive", cost: 11000000, moraleBonus: 4, prodBonus: 5, issueReduction: 0.38, desc: "Koordinasi rapi: risiko isu operasional cabang turun 38%." },
    { id: "br_hris", name: "Absensi & HRIS Cabang", cost: 8000000, moraleBonus: 0, prodBonus: 4, lateReduction: 0.45, desc: "Monitoring kehadiran ketat: risiko keterlambatan cabang turun 45%." }
  ],

  // Challenge Modes (v1.6.0)
  DIFFICULTIES: {
    normal: { id: "normal", label: "Normal (Seimbang)", revMul: 0.96, opsMul: 1.05, crisisRate: 0.26, lateRate: 0.36, poachRisk: 0.18, desc: "Tantangan dinamis dengan krisis & siklus pasar moderat." },
    challenging: { id: "challenging", label: "Menantang (Direkomendasikan)", revMul: 0.86, opsMul: 1.22, crisisRate: 0.40, lateRate: 0.50, poachRisk: 0.30, desc: "Margin lebih ketat, krisis bertimer lebih sering, kompetitor agresif membajak talenta." },
    hardcore: { id: "hardcore", label: "Hardcore Eksekutif", revMul: 0.78, opsMul: 1.38, crisisRate: 0.55, lateRate: 0.65, poachRisk: 0.42, desc: "Tekanan kas tinggi, audit ketat, karyawan mudah burnout & telat bila tidak dikelola presisi!" }
  },

  // Dynamic Economic Market Cycles (rotates every 4 workdays)
  MARKET_CYCLES: [
    { id: "stable", name: "Pasar Stabil", icon: "⚖️", revMul: 1.0, costMul: 1.0, fatigueMul: 1.0, desc: "Kondisi ekonomi normal. Fokus membangun tim & cabang." },
    { id: "boom", name: "Booming Proyek", icon: "🚀", revMul: 1.22, costMul: 1.08, fatigueMul: 1.22, desc: "Order melonjak (+22% pendapatan), namun beban kerja lebih cepat menguras energi." },
    { id: "recession", name: "Lesu / Resesi", icon: "📉", revMul: 0.78, costMul: 1.06, fatigueMul: 1.0, desc: "Daya beli turun (-22% pendapatan). Efisiensi biaya & jaga kas agar tidak defisit!" },
    { id: "talent_war", name: "Perang Talenta", icon: "⚔️", revMul: 1.04, costMul: 1.04, fatigueMul: 1.05, desc: "Kompetitor gencar membajak karyawan berprestasi dengan loyalitas rendah!" },
    { id: "audit_season", name: "Musim Audit & K3", icon: "🛡️", revMul: 0.96, costMul: 1.10, fatigueMul: 1.0, desc: "Inspeksi ketat integritas & kepatuhan. Rekrutan manipulatif berisiko denda besar!" }
  ],

  // Rival National Groups for Competitive Endgame Leaderboard
  COMPETITORS: [
    { id: "comp_1", name: "Grup Nusantara Mega", baseScore: 420, dailyGrowth: 12 },
    { id: "comp_2", name: "PT Garuda Niaga Holdings", baseScore: 680, dailyGrowth: 18 },
    { id: "comp_3", name: "Pacific Digital Corp", baseScore: 980, dailyGrowth: 24 },
    { id: "comp_4", name: "Mandala Konglomerasi Tbk", baseScore: 1450, dailyGrowth: 30 },
    { id: "comp_5", name: "Archipelago Apex Group", baseScore: 2150, dailyGrowth: 38 }
  ],




  // v1.8.0 Anti-Spam Branch Scaling Constants
  SOFT_OPENING_DAYS: 7,
  SOFT_OPENING_EARLY_MUL: 0.30, // Days 1-3: 30% revenue, 100% cost
  SOFT_OPENING_MID_MUL: 0.62,   // Days 4-6: 62% revenue, 100% cost
  SPAN_OVERHEAD_PCT: 0.16,      // +16% fixed overhead per branch above HQ capacity
  SPAN_PROD_PENALTY: 4,         // -4 prod per excess branch above HQ capacity
  HQ_DAILY_REV_BASE: 1280000,   // Tightened from 1,650,000 in v1.7.0
  DIRECTOR_SANDBOX_CASH: 750000000,

  // Indonesian Annual Calendar (1 Bulan = 5 Hari Kerja, selaras siklus Payroll)
  DAYS_PER_MONTH: 5,
  CALENDAR_MONTHS: [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ],

  // 4 Playable Scenario Modes (v1.7.0 Replayability)
  SCENARIOS: [
    {
      id: "classic",
      name: "Karier Klasik (Magang → Direktur)",
      badge: "Standar",
      desc: "Mulai dari Small Office dengan ritme karier lengkap hingga memimpin 11 kota."
    },
    {
      id: "turnaround",
      name: "🔥 Selamatkan Perusahaan Nyaris Bangkrut",
      badge: "Tantangan Berat",
      desc: "Kas kritis Rp 14 Jt, Anggaran HR Rp 6 Jt, Reputasi 38, moral anjlok & ada staf bermasalah! Balikkan sebelum likuidasi."
    },
    {
      id: "expansion_race",
      name: "🚀 Balapan Ekspansi Nusantara (30 Hari)",
      badge: "Kompetitif",
      desc: "Mulai sebagai Supervisor HR (Tahap 2, Kas Rp 110 Jt, HR Rp 24 Jt). Bangun cabang sehat & salip Peringkat #1 Nasional!"
    },
    {
      id: "director_sandbox",
      name: "👑 Sandbox Direktur Utama",
      badge: "Bebas Eksekutif",
      desc: "Langsung menjabat Direktur Lv.5 (Tahap 3, Kas Rp 750 Jt, 2 cabang aktif) untuk menguji kendali grup, dokumen, & dekorasi."
    }
  ],

  // 5 Free-Choice Room Decorations (Visible on 2.5D Office Map + Mechanical Buffs!)
  ROOM_DECORS: [
    { id: "decor_arcade", name: "Arcade Corner", room: "rest", cost: 13000000, desc: "Mesin arcade retro di Rest Area: pemulihan mood +25% & energi +15%." },
    { id: "decor_aquarium", name: "Akuarium Tropis Lobby", room: "reception", cost: 14500000, desc: "Akuarium kaca bercahaya di Reception: Reputasi +6 & kualitas pelamar +6." },
    { id: "decor_trophy_case", name: "Lemari Trofi Eksekutif", room: "director", cost: 10000000, desc: "Etalase kaca piala tender di Ruang Direktur: Reputasi +5 & wibawa klien naik." },
    { id: "decor_zen_garden", name: "Sudut Tanaman Zen", room: "work", cost: 11500000, desc: "Taman bambu mini di Ruang Kerja: kelelahan kerja -12% & moral harian +2." },
    { id: "decor_neon_cafe", name: "Neon Café Bar", room: "pantry", cost: 9500000, desc: "Papan neon hangat di Pantry: bonus sinergi ngopi & produktivitas dasar +3%." }
  ],

  // 6 Active Client Tender Projects (v1.8.0 Rebalanced Rewards + HR Bonus!)
  TENDERS_CATALOG: [
    {
      id: "tnd_gov_audit",
      title: "Tender Digitalisasi Arsip Pemda",
      client: "Dinas Tata Usaha Daerah",
      minTeam: 2, maxTeam: 3, durationDays: 3, targetPoints: 260,
      rewardCash: 19000000, rewardHrBudget: 2500000, rewardRep: 5, rewardXP: 55,
      penaltyCash: 12000000, penaltyRep: 5,
      trophyName: "Piala Digitalisasi Pemda",
      desc: "Rapikan arsip elektronik instansi daerah secara cepat dan akurat dalam 3 hari kerja."
    },
    {
      id: "tnd_brand_nat",
      title: "Kampanye Brand Nasional",
      client: "PT Boga Raya Nusantara",
      minTeam: 2, maxTeam: 4, durationDays: 4, targetPoints: 380,
      rewardCash: 28000000, rewardHrBudget: 3500000, rewardRep: 6, rewardXP: 75,
      penaltyCash: 16000000, penaltyRep: 6,
      trophyName: "Piala Kampanye Nasional",
      desc: "Rancang peluncuran produk konsumen serentak di kota-kota besar Indonesia."
    },
    {
      id: "tnd_erp_mig",
      title: "Migrasi Sistem Korporat ERP",
      client: "Bank Niaga Regional",
      minTeam: 3, maxTeam: 4, durationDays: 4, targetPoints: 450,
      rewardCash: 38000000, rewardHrBudget: 4500000, rewardRep: 7, rewardXP: 95,
      penaltyCash: 22000000, penaltyRep: 7,
      trophyName: "Piala Migrasi ERP",
      desc: "Proyek teknologi berisiko tinggi yang membutuhkan tim ber-skill kuat & solid."
    },
    {
      id: "tnd_logistik",
      title: "Proyek Distribusi Lintas Pulau",
      client: "Konsorsium Pelabuhan Timur",
      minTeam: 3, maxTeam: 4, durationDays: 5, targetPoints: 540,
      rewardCash: 46000000, rewardHrBudget: 5500000, rewardRep: 8, rewardXP: 115,
      penaltyCash: 26000000, penaltyRep: 8,
      trophyName: "Piala Rantai Pasok Nusantara",
      desc: "Sinkronisasi rantai pasok Surabaya–Makassar–Balikpapan dengan SLA ketat."
    },
    {
      id: "tnd_tourism",
      title: "Festival Pariwisata Bali–Mandalika",
      client: "Asosiasi Hospitality Nusantara",
      minTeam: 3, maxTeam: 4, durationDays: 4, targetPoints: 470,
      rewardCash: 42000000, rewardHrBudget: 5000000, rewardRep: 9, rewardXP: 105,
      penaltyCash: 20000000, penaltyRep: 7,
      trophyName: "Piala Event Internasional",
      desc: "Koordinasi ribuan tamu internasional dan SDM operasional event secara presisi."
    },
    {
      id: "tnd_energy",
      title: "Konsultasi K3 & SDM Energi Timur",
      client: "BUMN Energi Cendrawasih",
      minTeam: 3, maxTeam: 4, durationDays: 5, targetPoints: 610,
      rewardCash: 58000000, rewardHrBudget: 6500000, rewardRep: 10, rewardXP: 135,
      penaltyCash: 32000000, penaltyRep: 9,
      trophyName: "Piala Kepatuhan Energi",
      desc: "Tender bernilai paling besar: menuntut tim senior berproduktivitas puncak."
    }
  ],

  // 14 Unlockable Achievements (v1.8.0)
  ACHIEVEMENTS: [
    { id: "ach_cv_detective", icon: "🕵️", title: "Detektif CV", desc: "Rekrut minimal 5 kandidat jujur dengan maks. 1 salah rekrut.", xp: 90 },
    { id: "ach_strict_boss", icon: "🔥", title: "Bos Tegas", desc: "Pecat karyawan ber-track record buruk pada sidang keterlambatan.", xp: 80 },
    { id: "ach_probation_pro", icon: "📝", title: "Penilai Probation Jeli", desc: "Selesaikan evaluasi masa percobaan (Probation) 3 karyawan baru.", xp: 85 },
    { id: "ach_tender_win", icon: "🏆", title: "Pemenang Tender", desc: "Berhasil memenangkan proyek tender klien pertama.", xp: 100 },
    { id: "ach_tender_master", icon: "🥇", title: "Raja Proyek Klien", desc: "Menangkan 3 tender klien dan koleksi pialanya.", xp: 180 },
    { id: "ach_mentor", icon: "🎓", title: "Mentor Teladan", desc: "Pasangkan program mentoring antara karyawan senior & junior.", xp: 75 },
    { id: "ach_thr_ready", icon: "🧧", title: "Siap THR & Mudik", desc: "Bayar penuh THR karyawan saat musim THR tiba.", xp: 110 },
    { id: "ach_union_peace", icon: "🤝", title: "Anti-Mogok", desc: "Selesaikan tuntutan Forum / Serikat Karyawan secara damai.", xp: 120 },
    { id: "ach_crisis_hero", icon: "🚨", title: "Penyelamat Krisis", desc: "Atasi 3 Krisis Darurat bertimer tanpa melewati batas waktu.", xp: 140 },
    { id: "ach_decorator", icon: "🎨", title: "Desainer Interior", desc: "Pasang minimal 3 dekorasi ruangan atau renovasi tema kantor.", xp: 95 },
    { id: "ach_director", icon: "👑", title: "Direktur Utama Grup", desc: "Raih jabatan puncak Level 5: Direktur Utama Grup.", xp: 200 },
    { id: "ach_king_11", icon: "🌏", title: "Raja Nusantara", desc: "Kuasa 5+ cabang/anak sehat atau tembus Peringkat #1 Konglomerasi Nasional.", xp: 160 },
    { id: "ach_doc_auditor", icon: "🔍", title: "Auditor Tajam HQ", desc: "Audit & tolak klaim lembur fiktif cabang sebanyak 3 kali.", xp: 75 },
    { id: "ach_clean_empire", icon: "🏛️", title: "Ekspansi Disiplin", desc: "Punya 3+ cabang/anak matang yang seluruhnya mencetak laba positif.", xp: 140 }
  ],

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
