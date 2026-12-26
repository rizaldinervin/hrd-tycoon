/* ==========================================================================
   CHARACTER.JS — Distinct Character DNA, Exclusive Pose State Machine (15 Poses),
                  and Autonomous Living Office AI Scheduler
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Character = (function () {
  let uidCounter = 1;

  const POSE_LABELS = {
    idle: "Siaga",
    walking: "Berjalan",
    sitting: "Menunggu",
    typing: "Mengetik",
    reading: "Membaca Dokumen",
    writing: "Menulis Laporan",
    talking: "Berdiskusi",
    listening: "Menyimak",
    drinking_coffee: "Minum Kopi",
    resting: "Beristirahat",
    reacting: "Kaget / Merespons",
    celebrating: "Selebrasi!",
    angry: "Kesal / Konflik",
    sad: "Murung / Stres",
    interviewing: "Wawancara"
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function ensureAppearanceDefaults(app) {
    const a = app || {};
    const glassesStyle = a.glassesStyle || (a.glasses ? "rect_thin" : "none");
    return {
      gender: a.gender || "M",
      skin: a.skin || "#EBC19F",
      hairColor: a.hairColor || "#242830",
      hairStyle: a.hairStyle || (a.gender === "F" ? "bob_cut" : "short_part"),
      faceShape: a.faceShape || "oval",
      browStyle: a.browStyle || "normal",
      eyeStyle: a.eyeStyle || "round",
      noseStyle: a.noseStyle || "dot",
      mouthStyle: a.mouthStyle || "warm_smile",
      glassesStyle: glassesStyle,
      glasses: glassesStyle !== "none",
      facialHair: a.facialHair || "none",
      accessory: a.accessory || "none",
      presetId: a.presetId || null,
      sculptId: a.sculptId || a.presetId || null,
      presetLabel: a.presetLabel || null,
      outfit: a.outfit ? Object.assign({}, a.outfit) : { top: "#28416B", accent: "#FFFFFF", pants: "#1F2937", style: "blazer" },
      heightScale: a.heightScale || 1.0,
      posture: a.posture || "upright"
    };
  }

  function applyPresetToAppearance(presetId, overrides) {
    const preset = (HRD.DATA.FACE_PRESETS || []).find(function (p) { return p.id === presetId; });
    if (!preset) return generateAppearance(null, "employee", 1);
    const cloned = ensureAppearanceDefaults(Object.assign({}, preset.appearance, {
      outfit: Object.assign({}, preset.appearance.outfit),
      presetId: preset.id,
      sculptId: preset.id,
      presetLabel: preset.label
    }, overrides || {}));
    return cloned;
  }

  function generateAppearance(gender, roleType, seedIndex, presetId) {
    const pool = HRD.DATA.APPEARANCE_POOL;
    if (presetId) {
      return applyPresetToAppearance(presetId, { heightScale: 0.96 + Math.random() * 0.1 });
    }

    const g = gender || (Math.random() < 0.5 ? "M" : "F");
    const hairList = g === "M" ? pool.hairStylesM : pool.hairStylesF;

    if (roleType === "director") {
      return ensureAppearanceDefaults({
        gender: "M",
        skin: "#DFAC84",
        hairColor: "#484E59",
        hairStyle: "slick_back",
        faceShape: "square",
        browStyle: "strong",
        eyeStyle: "calm",
        noseStyle: "straight",
        mouthStyle: "warm_smile",
        glassesStyle: "half_rim",
        glasses: true,
        facialHair: "none",
        accessory: "lapel_pin",
        outfit: { top: "#1B2A4A", accent: "#C99A4E", pants: "#141D30", style: "director_suit" },
        heightScale: 1.05,
        posture: "confident"
      });
    }
    if (roleType === "hr_manager") {
      return ensureAppearanceDefaults({
        gender: "M",
        skin: "#EBC19F",
        hairColor: "#242830",
        hairStyle: "short_part",
        faceShape: "oval",
        browStyle: "normal",
        eyeStyle: "bright",
        noseStyle: "straight",
        mouthStyle: "warm_smile",
        glassesStyle: "none",
        glasses: false,
        facialHair: "none",
        accessory: "none",
        outfit: { top: "#2F6F73", accent: "#F6F1E7", pants: "#1E293B", style: "blazer" },
        heightScale: 1.02,
        posture: "upright"
      });
    }

    const idx = typeof seedIndex === "number" ? seedIndex : randInt(0, 999);
    const glRoll = Math.random();
    const glassesStyle = glRoll < 0.34 ? pool.glassesStyles[1 + (idx % (pool.glassesStyles.length - 1))] : "none";
    const fh = g === "M" && Math.random() < 0.25 ? pick(["stubble", "mustache_neat", "goatee"]) : "none";
    const acc = Math.random() < 0.22 ? pick(g === "F" ? ["earbuds", "necklace", "lapel_pin", "gaming_headset"] : ["peci", "lapel_pin", "earbuds", "headband", "gaming_headset"]) : "none";

    return ensureAppearanceDefaults({
      gender: g,
      skin: pool.skinTones[idx % pool.skinTones.length],
      hairColor: pool.hairColors[(idx * 3 + randInt(0, 2)) % pool.hairColors.length],
      hairStyle: hairList[(idx + randInt(0, hairList.length - 1)) % hairList.length],
      faceShape: pool.faceShapes[(idx * 2 + randInt(0, 2)) % pool.faceShapes.length],
      browStyle: pool.browStyles[(idx + randInt(0, 3)) % pool.browStyles.length],
      eyeStyle: pool.eyeStyles[(idx + randInt(0, 2)) % pool.eyeStyles.length],
      noseStyle: pool.noseStyles[(idx + randInt(0, 2)) % pool.noseStyles.length],
      mouthStyle: pool.mouthStyles[(idx + randInt(0, 2)) % pool.mouthStyles.length],
      glassesStyle: glassesStyle,
      glasses: glassesStyle !== "none",
      facialHair: fh,
      accessory: acc,
      outfit: pool.outfitPalettes[(idx + randInt(0, pool.outfitPalettes.length - 1)) % pool.outfitPalettes.length],
      heightScale: 0.94 + Math.random() * 0.12,
      posture: pick(["upright", "relaxed", "focused"])
    });
  }

  function createSpecialCharacters(hrCustom, startCareerLevel) {
    const director = {
      id: "char_director",
      kind: "director",
      name: "Hendra Wijaya",
      age: 46,
      roleId: "director",
      roleTitle: "Direktur Utama",
      dept: "Executive",
      personality: { id: "ambisius", name: "Visioner & Tegas", prodMod: 0, moodDecay: 0.5, socialMod: 0 },
      skill: 95,
      experience: 18,
      level: 5,
      salary: 0,
      mood: 82,
      energy: 90,
      loyalty: 100,
      productivity: 95,
      honest: true,
      appearance: generateAppearance("M", "director", 0),
      x: HRD.CONFIG.SPOTS.directorDesk.seatX,
      y: HRD.CONFIG.SPOTS.directorDesk.seatY,
      facing: HRD.CONFIG.SPOTS.directorDesk.facing,
      path: [],
      speed: 2.3,
      activity: "working",
      workSubPose: "reading",
      pose: "reading",
      poseTimer: 0,
      animPhase: Math.random() * 10,
      inInterview: false,
      dramaPose: null,
      dramaTimer: 0,
      celebrateTimer: 0,
      speech: null,
      speechTimer: 0,
      aiCooldown: 8,
      onLeave: false,
      commuteState: "in_office",
      arrivalDelay: 0,
      relationships: {},
      history: ["Pendiri & Direktur Utama perusahaan"]
    };

    const defaultHrApp = generateAppearance("M", "hr_manager", 1);
    const mergedHrApp = hrCustom ? ensureAppearanceDefaults(Object.assign({}, defaultHrApp, hrCustom, {
      outfit: hrCustom.outfit ? Object.assign({}, hrCustom.outfit) : defaultHrApp.outfit,
      heightScale: 1.02,
      posture: "upright"
    })) : defaultHrApp;
    const hrDisplayName = (hrCustom && hrCustom.name && hrCustom.name.trim()) ? hrCustom.name.trim() : "Anda (HRD Manager)";

    const hrManager = {
      id: "char_hrd",
      kind: "hr_manager",
      name: hrDisplayName,
      age: 29,
      roleId: "hr_manager",
      roleTitle: (HRD.CONFIG.CAREER_LEVELS[(startCareerLevel || 1) - 1] || HRD.CONFIG.CAREER_LEVELS[0]).title,
      dept: "HR",
      personality: { id: "kolaboratif", name: "Empatik & Strategis", prodMod: 0, moodDecay: 0.5, socialMod: 10 },
      skill: (startCareerLevel || 1) >= 4 ? 86 : 64,
      experience: (startCareerLevel || 1) >= 4 ? 5 : 0,
      level: startCareerLevel || 1,
      salary: 0,
      mood: 85,
      energy: 92,
      loyalty: 100,
      productivity: 90,
      honest: true,
      appearance: mergedHrApp,
      x: HRD.CONFIG.SPOTS.hrDesk.seatX,
      y: HRD.CONFIG.SPOTS.hrDesk.seatY,
      facing: HRD.CONFIG.SPOTS.hrDesk.facing,
      path: [],
      speed: 2.9,
      activity: "working",
      workSubPose: "typing",
      pose: "typing",
      poseTimer: 0,
      animPhase: Math.random() * 10,
      inInterview: false,
      dramaPose: null,
      dramaTimer: 0,
      celebrateTimer: 0,
      speech: null,
      speechTimer: 0,
      aiCooldown: 12,
      onLeave: false,
      commuteState: "in_office",
      arrivalDelay: 0,
      relationships: {},
      history: ["Ditunjuk memimpin transformasi Departemen HRD"]
    };

    return { director: director, hrManager: hrManager };
  }

  function createEmployeeFromRole(roleId, workstationId, seedIndex, custom) {
    const role = HRD.CONFIG.ROLES.find(function (r) { return r.id === roleId; }) || HRD.CONFIG.ROLES[1];
    const ws = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === workstationId; });
    const gender = (custom && custom.gender) || (Math.random() < 0.5 ? "M" : "F");
    const first = gender === "M" ? pick(HRD.DATA.FIRST_NAMES_M) : pick(HRD.DATA.FIRST_NAMES_F);
    const name = (custom && custom.name) || (first + " " + pick(HRD.DATA.LAST_NAMES));
    const personality = (custom && custom.personality) || pick(HRD.DATA.APPEARANCE_POOL.personalities);

    uidCounter++;
    return {
      id: (custom && custom.id) || ("emp_" + Date.now().toString(36) + "_" + uidCounter),
      kind: "employee",
      name: name,
      age: (custom && custom.age) || randInt(23, 35),
      roleId: role.id,
      roleTitle: role.title,
      dept: role.dept,
      personality: personality,
      skill: (custom && custom.skill) || randInt(60, 78),
      experience: (custom && custom.experience) || randInt(1, 4),
      level: (custom && custom.level) || 1,
      salary: (custom && custom.salary) || role.baseSalary,
      mood: (custom && custom.mood) || randInt(72, 86),
      energy: (custom && custom.energy) || randInt(80, 96),
      loyalty: (custom && custom.loyalty) || randInt(74, 88),
      productivity: 74,
      honest: custom && typeof custom.honest === "boolean" ? custom.honest : true,
      growthBonus: !!(custom && custom.growthBonus),
      workload: "normal", // relaxed | normal | overtime
      warnings: 0,
      lateCount: 0,
      coachedAfterLate: false,
      needsLateHearing: false,
      lateReason: null,
      lateToday: false,
      attendanceHistory: [],
      probationDaysLeft: (custom && typeof custom.probationDaysLeft === "number") ? custom.probationDaysLeft : 0,
      probationReviewPending: false,
      mentorId: null,
      menteeId: null,
      cinlokPartnerId: null,
      trainedCount: 0,
      leaveRequested: false,
      pendingLeave: false,
      onLeave: false,
      leaveDaysLeft: 0,
      commuteState: "in_office",
      arrivalDelay: 0,
      workstationId: workstationId,
      appearance: (custom && custom.appearance) || generateAppearance(gender, "employee", seedIndex || uidCounter),
      x: ws ? ws.seatX : HRD.CONFIG.SPOTS.entrance.x,
      y: ws ? ws.seatY : HRD.CONFIG.SPOTS.entrance.y,
      facing: ws ? ws.facing : "NE",
      path: [],
      speed: 2.4 + Math.random() * 0.35,
      activity: ws ? "working" : "idle",
      workSubPose: pick(["typing", "reading", "writing"]),
      pose: ws ? "typing" : "idle",
      poseTimer: randInt(4, 9),
      animPhase: Math.random() * 10,
      inInterview: false,
      dramaPose: null,
      dramaTimer: 0,
      celebrateTimer: 0,
      speech: null,
      speechTimer: 0,
      aiCooldown: randInt(6, 15),
      targetSpot: null,
      relationships: {},
      history: (custom && custom.history) || ["Bergabung sebagai " + role.title]
    };
  }

  function createCandidate(roleId, channelQualityBonus, repBonus, faceTheme) {
    const role = HRD.CONFIG.ROLES.find(function (r) { return r.id === roleId; }) || HRD.CONFIG.ROLES[0];
    const archetypes = HRD.DATA.CANDIDATE_ARCHETYPES;

    // Weighted selection based on channel quality & reputation
    const roll = Math.random() * 100 + (channelQualityBonus || 0) * 0.6 + ((repBonus || 60) - 60) * 0.25;
    let arch;
    if (roll < 19) arch = archetypes[5]; // cv_manipulator
    else if (roll < 34) arch = archetypes[4]; // mismatch_exp
    else if (roll < 50) arch = archetypes[3]; // good_cv_bad_iv
    else if (roll < 68) arch = archetypes[2]; // fresh_potential
    else if (roll < 87) arch = archetypes[0]; // honest_solid
    else arch = archetypes[1]; // high_exp_expensive

    const presetsList = HRD.DATA.FACE_PRESETS || [];
    const effTheme = faceTheme || "mix";
    const chosenPreset = (presetsList.length > 0 && (effTheme === "parody" || (effTheme === "mix" && Math.random() < 0.80)))
      ? presetsList[randInt(0, presetsList.length - 1)]
      : null;
    const gender = chosenPreset ? chosenPreset.appearance.gender : (Math.random() < 0.5 ? "M" : "F");
    const first = gender === "M" ? pick(HRD.DATA.FIRST_NAMES_M) : pick(HRD.DATA.FIRST_NAMES_F);
    const name = first + " " + pick(HRD.DATA.LAST_NAMES);
    const realSkill = clamp(randInt(arch.skillRange[0], arch.skillRange[1]) + Math.round((channelQualityBonus || 0) * 0.25), 35, 96);
    const realExp = randInt(arch.expRange[0], arch.expRange[1]);
    const claimedSkill = clamp(realSkill + arch.cvInflation, 40, 98);
    const claimedExp = arch.id === "cv_manipulator" ? realExp + randInt(3, 5) : realExp;
    const expectedSalary = Math.round((role.baseSalary * arch.salaryFactor) / 100000) * 100000;
    const age = arch.id === "fresh_potential" ? randInt(22, 24) : (arch.id === "cv_manipulator" ? randInt(23, 25) : clamp(22 + realExp + randInt(0, 4), 23, 41));

    uidCounter++;
    return {
      id: "cand_" + Date.now().toString(36) + "_" + uidCounter,
      kind: "candidate",
      name: name,
      age: age,
      gender: gender,
      roleId: role.id,
      roleTitle: role.title,
      dept: role.dept,
      archetypeId: arch.id,
      archetypeLabel: arch.label,
      honest: arch.honest,
      growthBonus: !!arch.growthBonus,
      personality: pick(HRD.DATA.APPEARANCE_POOL.personalities),
      realSkill: realSkill,
      claimedSkill: claimedSkill,
      realExp: realExp,
      claimedExp: claimedExp,
      interviewSkill: arch.interviewSkill,
      loyaltyBase: arch.loyaltyBase,
      expectedSalary: expectedSalary,
      cvSummary: arch.cvNote,
      cvSkills: role.keySkills.slice(),
      prevCompany: pick(["PT Sinar Mandiri", "CV Karya Prima", "PT Mitra Nusantara", "PT Global Niaga", "Startup Digital Lokal", "PT Sentosa Logistik"]),
      appearance: chosenPreset
        ? applyPresetToAppearance(chosenPreset.id, { heightScale: 0.96 + Math.random() * 0.1 })
        : generateAppearance(gender, "candidate", uidCounter + randInt(1, 10)),
      // Physical presence in Waiting Room / Interview Room
      x: HRD.CONFIG.SPOTS.entrance.x,
      y: HRD.CONFIG.SPOTS.entrance.y,
      facing: "NE",
      path: [],
      speed: 2.35,
      activity: "waiting",
      workSubPose: "sitting",
      pose: "walking",
      poseTimer: 0,
      animPhase: Math.random() * 10,
      inInterview: false,
      waitingSeatIdx: -1,
      dramaPose: null,
      dramaTimer: 0,
      celebrateTimer: 0,
      speech: null,
      speechTimer: 0,
      leaving: false,
      commuteState: "in_office",
      arrivalDelay: 0,
      // Interview session state
      interviewed: false,
      askedQuestions: [],
      interviewLog: [],
      interviewScore: 0,
      detectedRedFlags: 0,
      detectedGreenFlags: 0,
      arrivedDay: 1
    };
  }

  // =========================================================================
  // EXCLUSIVE POSE STATE MACHINE — Single Source of Truth!
  // Strict priority ensures NO duplicate sprites or conflicting poses ever.
  // =========================================================================
    function createBranchTeam(branchObj) {
    const bid = branchObj.id;
    const presetMap = {
      br_surabaya: ["preset_jenderal", "preset_kang_kacamata", "preset_gadget", "preset_mabar", "preset_santai", "preset_vlog", "preset_komedian"],
      br_bandung: ["preset_hijab", "preset_review", "preset_cozygame", "preset_musisi", "preset_diva", "preset_misteri", "preset_sultan"],
      br_makassar: ["preset_menteri", "preset_sultan", "preset_solo", "preset_kombo", "preset_proplayer", "preset_vlog", "preset_santai", "preset_wali"],
      sub_logistik: ["preset_podcast", "preset_jenderal", "preset_dosen", "preset_menteri", "preset_wali", "preset_solo", "preset_kang_kacamata", "preset_gadget", "preset_komedian", "preset_mabar"],
      sub_digital: ["preset_proplayer", "preset_gadget", "preset_bendahara", "preset_cozygame", "preset_misteri", "preset_kombo", "preset_hijab", "preset_review", "preset_musisi", "preset_parlemen", "preset_dosen", "preset_mabar"],
      br_medan: ["preset_jenderal", "preset_menteri", "preset_vlog", "preset_sultan", "preset_parlemen", "preset_santai", "preset_komedian"],
      br_semarang: ["preset_senior", "preset_solo", "preset_bendahara", "preset_dosen", "preset_review", "preset_gadget", "preset_wali", "preset_hijab"],
      br_bali: ["preset_diva", "preset_musisi", "preset_hijab", "preset_cozygame", "preset_sultan", "preset_review", "preset_mabar", "preset_kang_kacamata"],
      br_lombok: ["preset_kang_kacamata", "preset_santai", "preset_vlog", "preset_hijab", "preset_wali", "preset_review", "preset_proplayer", "preset_misteri"],
      sub_energi: ["preset_podcast", "preset_jenderal", "preset_menteri", "preset_bendahara", "preset_dosen", "preset_proplayer", "preset_kombo", "preset_solo", "preset_parlemen", "preset_mabar", "preset_gadget", "preset_sultan"]
    };
    const roleMap = {
      br_surabaya: "staff_ops",
      br_bandung: "marketing_spec",
      br_makassar: "staff_ops",
      sub_logistik: "staff_ops",
      sub_digital: "it_support",
      br_medan: "staff_ops",
      br_semarang: "admin_office",
      br_bali: "marketing_spec",
      br_lombok: "marketing_spec",
      sub_energi: "business_analyst"
    };
    const pList = presetMap[bid] || ["preset_dosen", "preset_gadget", "preset_review", "preset_mabar"];
    const leadApp = applyPresetToAppearance(pList[0], { heightScale: 1.02 });
    const hrLeadChar = {
      id: bid + "_lead",
      kind: "branch_lead",
      branchId: bid,
      name: branchObj.hrLead || ("Lead " + branchObj.city),
      age: 31,
      roleId: "hr_manager",
      roleTitle: "HR Lead " + branchObj.city,
      dept: branchObj.sector,
      personality: { id: "kolaboratif", name: "Sigap & Komunikatif", prodMod: 4, moodDecay: 0.7, socialMod: 10 },
      skill: 80, experience: 5, level: 3, salary: 0,
      mood: branchObj.morale || 76, energy: 90, loyalty: 92, productivity: branchObj.productivity || 74,
      honest: true,
      appearance: leadApp,
      x: HRD.CONFIG.SPOTS.hrDesk.seatX,
      y: HRD.CONFIG.SPOTS.hrDesk.seatY,
      facing: HRD.CONFIG.SPOTS.hrDesk.facing,
      path: [], speed: 2.6, activity: "working", workSubPose: "typing", pose: "typing",
      poseTimer: 5, animPhase: Math.random() * 10,
      inInterview: false, dramaPose: null, dramaTimer: 0, celebrateTimer: 0,
      speech: null, speechTimer: 0, aiCooldown: 10, onLeave: false,
      commuteState: "in_office", arrivalDelay: 0,
      relationships: {}, history: ["Memimpin operasional SDM " + branchObj.name]
    };

    const maxDesks = HRD.CONFIG.WORKSTATIONS.filter(function (w) { return w.minStage <= (branchObj.targetHeadcount > 6 ? 3 : 2); });
    const staff = [];
    const targetCount = Math.max(1, branchObj.headcount || 4);
    for (let i = 0; i < targetCount; i++) {
      const ws = maxDesks[i % maxDesks.length];
      const pid = pList[(i + 1) % pList.length];
      const app = applyPresetToAppearance(pid, { heightScale: 0.95 + (i % 4) * 0.025 });
      const baseBrSal = Math.round(((branchObj.avgStaffSalary || 5200000) * (0.9 + (i % 3) * 0.1)) / 100000) * 100000;
      const emp = createEmployeeFromRole(roleMap[bid] || "staff_ops", ws.id, i + 10, {
        id: bid + "_staff_" + (i + 1),
        gender: app.gender,
        appearance: app,
        salary: baseBrSal,
        mood: branchObj.morale || 68,
        energy: 82 + (i % 15),
        skill: 60 + (i % 18),
        probationDaysLeft: (i === targetCount - 1) ? 2 : 0,
        history: ["Bertugas di " + branchObj.name + " (" + branchObj.city + ")"]
      });
      emp.kind = "branch_staff";
      emp.branchId = bid;
      emp.commuteState = "in_office";
      emp.arrivalDelay = 0;
      staff.push(emp);
    }
    return { hrLeadChar: hrLeadChar, staff: staff };
  }

  function createSingleBranchStaff(branchObj, indexNum, wsId, customRoleId, customPresetId) {
    const bid = branchObj.id;
    const presets = HRD.DATA.FACE_PRESETS || [];
    const pr = customPresetId
      ? presets.find(function (p) { return p.id === customPresetId; })
      : (presets.length > 0 ? presets[(indexNum * 3 + 5) % presets.length] : null);
    const app = pr ? applyPresetToAppearance(pr.id, { heightScale: 0.97 + Math.random() * 0.07 }) : generateAppearance(null, "employee", indexNum + 20);
    const defaultRole = (bid === "br_bandung" || bid === "br_bali" || bid === "br_lombok") ? "marketing_spec" : (bid === "sub_digital" ? "it_support" : (bid === "sub_energi" ? "business_analyst" : "staff_ops"));
    const brSal = Math.round(((branchObj.avgStaffSalary || 5200000) * (0.92 + Math.random() * 0.16)) / 100000) * 100000;
    const emp = createEmployeeFromRole(customRoleId || defaultRole, wsId, indexNum + 30, {
      id: bid + "_staff_" + Date.now().toString(36) + "_" + indexNum,
      gender: app.gender,
      appearance: app,
      salary: brSal,
      mood: Math.max(68, branchObj.morale || 68),
      energy: 92,
      probationDaysLeft: 3,
      history: ["Direkrut (Probation 3 hr) untuk " + branchObj.name + " (" + branchObj.city + ")"]
    });
    emp.kind = "branch_staff";
    emp.branchId = bid;
    emp.commuteState = "in_office";
    emp.arrivalDelay = 0;
    return emp;
  }

  function createVipVisitor(visitorType, name, roleTitle, presetId, badgeText, badgeBg, destSpot) {
    uidCounter++;
    const app = presetId ? applyPresetToAppearance(presetId, { heightScale: 1.03 }) : generateAppearance("M", "director", uidCounter);
    return {
      id: "vip_" + visitorType + "_" + Date.now().toString(36) + "_" + uidCounter,
      kind: "vip_visitor",
      visitorType: visitorType,
      name: name,
      roleTitle: roleTitle,
      dept: "Tamu Eksternal",
      badgeText: badgeText || "VIP",
      badgeBg: badgeBg || "#1B2A4A",
      appearance: app,
      x: HRD.CONFIG.SPOTS.entrance.x,
      y: HRD.CONFIG.SPOTS.entrance.y,
      facing: "NE",
      path: [],
      speed: 2.5,
      activity: "waiting",
      workSubPose: "sitting",
      pose: "walking",
      poseTimer: 4,
      animPhase: Math.random() * 10,
      inInterview: false,
      dramaPose: null,
      dramaTimer: 0,
      celebrateTimer: 0,
      speech: null,
      speechTimer: 0,
      aiCooldown: 99,
      onLeave: false,
      leaving: false,
      commuteState: "in_office",
      arrivalDelay: 0,
      destSpot: destSpot || HRD.CONFIG.SPOTS.meetingSeats[0],
      mood: 75,
      history: ["Kunjungan resmi: " + roleTitle]
    };
  }

  function resolveExclusivePose(char) {
    // 1. Active drama reaction (highest priority)
    if (char.dramaPose && char.dramaTimer > 0) {
      return char.dramaPose; // "angry" | "sad" | "reacting"
    }
    // 2. Walking along A* path
    if (char.path && char.path.length > 0) {
      return "walking";
    }
    // 3. Active interview session
    if (char.inInterview) {
      return "interviewing";
    }
    // 4. Celebration moment
    if (char.celebrateTimer > 0) {
      return "celebrating";
    }
    // 5. Waiting in Waiting Room
    if (char.activity === "waiting") {
      return "sitting";
    }
    // 6. Working at desk -> typing / reading / writing
    if (char.activity === "working") {
      return char.workSubPose || "typing";
    }
    // 7. Meeting -> talking / listening
    if (char.activity === "meeting") {
      return char.workSubPose === "talking" ? "talking" : "listening";
    }
    // 8. Pantry -> drinking coffee
    if (char.activity === "pantry") {
      return "drinking_coffee";
    }
    // 9. Rest Area -> resting
    if (char.activity === "resting") {
      return "resting";
    }
    // 10. Casual conversation
    if (char.activity === "talking") {
      return "talking";
    }
    // 11. Low mood reaction when idle
    if (typeof char.mood === "number" && char.mood < 32) {
      return "sad";
    }
    return "idle";
  }

  function say(char, text, duration) {
    char.speech = text;
    char.speechTimer = duration || 3.4;
  }

  function moveTo(char, tx, ty, finalFacing) {
    const path = HRD.Pathfinding.findPath(char.x, char.y, tx, ty);
    char.path = path;
    char.finalFacing = finalFacing || char.facing;
    if (path.length === 0 && finalFacing) {
      char.facing = finalFacing;
    }
    return path.length > 0;
  }

  function updateMovementAndPose(char, dt, speedMul) {
    if (char.commuteState === "away") return;
    if (char.commuteState === "waiting_door") {
      char.arrivalDelay = (char.arrivalDelay || 0) - dt * Math.max(0.7, speedMul);
      return;
    }
    const effDt = dt * Math.max(0.5, speedMul);
    char.animPhase += effDt * (char.pose === "walking" ? 7.5 : 3.2);

    if (char.speechTimer > 0) {
      char.speechTimer -= dt;
      if (char.speechTimer <= 0) char.speech = null;
    }
    if (char.dramaTimer > 0) {
      char.dramaTimer -= dt;
      if (char.dramaTimer <= 0) char.dramaPose = null;
    }
    if (char.celebrateTimer > 0) {
      char.celebrateTimer -= dt;
    }

    // Move along A* waypoints smoothly
    if (char.path && char.path.length > 0 && !char.inInterview) {
      const target = char.path[0];
      const dx = target.x - char.x;
      const dy = target.y - char.y;
      const dist = Math.hypot(dx, dy);
      const step = char.speed * effDt;

      // Update isometric facing direction
      if (Math.abs(dx) > Math.abs(dy)) {
        char.facing = dx > 0 ? "SE" : "NW";
      } else if (Math.abs(dy) > 0.001) {
        char.facing = dy > 0 ? "SW" : "NE";
      }

      if (dist <= step) {
        char.x = target.x;
        char.y = target.y;
        char.path.shift();
        if (char.path.length === 0 && char.finalFacing) {
          char.facing = char.finalFacing;
        }
      } else {
        char.x += (dx / dist) * step;
        char.y += (dy / dist) * step;
      }
    }

    // Rotate subtle work/meeting sub-poses so employees feel alive
    char.poseTimer -= effDt;
    if (char.poseTimer <= 0) {
      char.poseTimer = randInt(5, 11);
      if (char.activity === "working") {
        if (char.kind === "director") {
          char.workSubPose = pick(["reading", "writing", "typing"]);
        } else {
          char.workSubPose = pick(["typing", "typing", "reading", "writing"]);
        }
      } else if (char.activity === "meeting") {
        char.workSubPose = Math.random() < 0.42 ? "talking" : "listening";
      }
    }

    // Single authoritative pose resolution
    char.pose = resolveExclusivePose(char);
  }

  // Autonomous office life AI for employees, director, and HR manager
  function tickAutonomousAI(char, state, dt) {
    if (char.kind === "vip_visitor" || char.onLeave || char.pendingLeave || char.needsLateHearing || char.inInterview || (char.path && char.path.length > 0)) return;
    if (char.commuteState && char.commuteState !== "in_office") return;
    if (state.dayPhase === "closing" || state.dayPhase === "arriving") return;
    if (char.dramaTimer > 0) return;

    char.aiCooldown -= dt;
    if (char.aiCooldown > 0) return;

    const hour = state.timeMinutes / 60;

    // Director routine: Director Desk -> occasional Meeting Room / HR Dept check-in
    if (char.kind === "director") {
      char.aiCooldown = randInt(16, 26);
      if (char.activity === "working" && Math.random() < 0.35) {
        const ms = HRD.CONFIG.SPOTS.meetingSeats[1];
        char.activity = "meeting";
        moveTo(char, ms.x, ms.y, ms.facing);
        say(char, "Mari cek progres target tim hari ini.", 3.6);
      } else {
        const d = HRD.CONFIG.SPOTS.directorDesk;
        char.activity = "working";
        moveTo(char, d.seatX, d.seatY, d.facing);
      }
      return;
    }

    // HR Manager routine (when not interviewing)
    if (char.kind === "hr_manager" || char.kind === "branch_lead") {
      char.aiCooldown = randInt(18, 28);
      if (char.activity !== "working") {
        const hd = HRD.CONFIG.SPOTS.hrDesk;
        char.activity = "working";
        moveTo(char, hd.seatX, hd.seatY, hd.facing);
      } else if (Math.random() < 0.25) {
        const ps = pick(HRD.CONFIG.SPOTS.pantrySpots);
        char.activity = "pantry";
        moveTo(char, ps.x, ps.y, ps.facing);
        say(char, "Ambil kopi sebentar sebelum review CV.", 3.2);
      }
      return;
    }

    // Regular Employees AI driven by Energy, Mood, and Work Schedule
    if (char.kind === "employee" || char.kind === "branch_staff") {
      char.aiCooldown = randInt(9, 16);

      // 1. Very low energy -> go to Rest Area
      if (char.energy < 38 && char.activity !== "resting") {
        const spot = pick(HRD.CONFIG.SPOTS.restSpots);
        char.activity = "resting";
        moveTo(char, spot.x, spot.y, spot.facing);
        say(char, pick(["Butuh istirahat sebentar...", "Punggung pegal, ke Rest Area dulu."]), 3.0);
        return;
      }

      // 2. Moderate energy or lunch/break hour (12:00-13:00) -> Pantry coffee break
      if ((char.energy < 62 || (hour >= 12 && hour < 13)) && char.activity === "working" && Math.random() < 0.55) {
        const spot = pick(HRD.CONFIG.SPOTS.pantrySpots);
        char.activity = "pantry";
        moveTo(char, spot.x, spot.y, spot.facing);
        say(char, pick(["Waktunya ngopi di Pantry!", "Seduh kopi biar fokus lagi.", "Istirahat siang dulu."]), 3.0);
        return;
      }

      // 3. Occasional quick team sync in Meeting Room
      if (char.activity === "working" && hour >= 10 && hour <= 15 && char.energy > 55 && Math.random() < 0.16) {
        const spot = pick(HRD.CONFIG.SPOTS.meetingSeats);
        char.activity = "meeting";
        moveTo(char, spot.x, spot.y, spot.facing);
        say(char, pick(["Koordinasi cepat di Meeting Room.", "Bahas progres proyek yuk."]), 3.0);
        return;
      }

      // 4. Recovered from Pantry / Rest / Meeting -> Return to assigned workstation
      if (char.activity !== "working" && (char.energy >= 68 || char.activity === "meeting")) {
        const ws = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === char.workstationId; });
        if (ws) {
          char.activity = "working";
          moveTo(char, ws.seatX, ws.seatY, ws.facing);
          if (Math.random() < 0.35) {
            say(char, pick(["Kembali fokus ke target!", "Lanjut selesaikan laporan.", "Segar lagi, ayo kerja!"]), 2.8);
          }
        }
      }
    }
  }

  return {
    POSE_LABELS: POSE_LABELS,
    ensureAppearanceDefaults: ensureAppearanceDefaults,
    applyPresetToAppearance: applyPresetToAppearance,
    generateAppearance: generateAppearance,
    createSpecialCharacters: createSpecialCharacters,
    createEmployeeFromRole: createEmployeeFromRole,
    createCandidate: createCandidate,
    createBranchTeam: createBranchTeam,
    createSingleBranchStaff: createSingleBranchStaff,
    createVipVisitor: createVipVisitor,
    resolveExclusivePose: resolveExclusivePose,
    moveTo: moveTo,
    say: say,
    updateMovementAndPose: updateMovementAndPose,
    tickAutonomousAI: tickAutonomousAI
  };
})();
