/* ==========================================================================
   CONFIG.JS — Core Constants, Palette, 10-Room 2.5D Layout, Stages & Roles
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.CONFIG = {
  VERSION: "1.4.0",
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
