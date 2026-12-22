/* ==========================================================================
   SYSTEMS.JS — Core Simulation Engine: Time, Economy, Recruitment, Interview,
                Employee Management, Mood/Energy, Dramas, Director & Expansion
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Systems = (function () {
  let state = null;
  const listeners = {};
  let checkingMission = false;
  let lastDoorAudioTs = 0;

  function playDoorThrottled() {
    const now = Date.now();
    if (now - lastDoorAudioTs > 280) {
      lastDoorAudioTs = now;
      HRD.Audio.playDoor();
    }
  }

  function getBranchRenderStage(br) {
    return (br && br.targetHeadcount > 6) ? 3 : 2;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function formatIDR(amount) {
    const sign = amount < 0 ? "-" : "";
    const abs = Math.round(Math.abs(amount || 0));
    return sign + "Rp " + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function formatTime(minutes) {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }

  function on(evt, fn) {
    if (!listeners[evt]) listeners[evt] = [];
    listeners[evt].push(fn);
  }

  function emit(evt, payload) {
    (listeners[evt] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) { console.error("Event error:", evt, e); }
    });
  }

  function fxText(x, y, text, color) {
    if (HRD.Renderer && HRD.Renderer.spawnFloatingText) {
      HRD.Renderer.spawnFloatingText(x, y, text, color);
    }
  }
  function fxConfetti(x, y, count) {
    if (HRD.Renderer && HRD.Renderer.spawnConfetti) {
      HRD.Renderer.spawnConfetti(x, y, count || 18);
    }
  }

  function addLog(text, type) {
    if (!state) return;
    state.activityLog.unshift({
      day: state.day,
      time: formatTime(state.timeMinutes),
      text: text,
      type: type || "info"
    });
    if (state.activityLog.length > 40) state.activityLog.pop();
    emit("log", state.activityLog[0]);
  }

  function recordFinance(category, desc, amount, wallet) {
    // wallet: "cash" | "hr"
    if (wallet === "hr") {
      state.hrBudget += amount;
    } else {
      state.cash += amount;
    }
    state.ledger.unshift({
      day: state.day,
      time: formatTime(state.timeMinutes),
      category: category,
      desc: desc,
      amount: amount,
      wallet: wallet || "cash"
    });
    if (state.ledger.length > 60) state.ledger.pop();
  }

  function getStageObj(stageNum) {
    const idx = clamp((stageNum || state.stage) - 1, 0, HRD.CONFIG.STAGES.length - 1);
    return HRD.CONFIG.STAGES[idx];
  }

  function hasUpgrade(upId) {
    return state && state.upgrades && state.upgrades.indexOf(upId) !== -1;
  }

  function getUnlockedWorkstations() {
    return HRD.CONFIG.WORKSTATIONS.filter(function (ws) {
      return ws.minStage <= state.stage;
    });
  }

  function getFreeWorkstations() {
    const taken = new Set(state.employees.map(function (e) { return e.workstationId; }));
    return getUnlockedWorkstations().filter(function (ws) {
      return !taken.has(ws.id);
    });
  }


  // ================= CAREER & MULTI-BRANCH HELPERS (v1.3.0) =================
  const GRADE_RANK = { C: 1, B: 2, A: 3, S: 4 };

  function getCareerObj(levelNum) {
    const levels = HRD.CONFIG.CAREER_LEVELS;
    const lv = clamp(levelNum || (state && state.career ? state.career.level : 1), 1, levels.length);
    return levels[lv - 1];
  }

  function getCareerLevel() {
    return (state && state.career && state.career.level) ? state.career.level : 1;
  }

  function ensureCareerAndBranches() {
    if (!state) return;
    if (!state.career) {
      const bestG = (state.evaluations || []).reduce(function (best, ev) {
        return (GRADE_RANK[ev.grade] || 0) > (GRADE_RANK[best] || 0) ? ev.grade : best;
      }, null);
      state.career = {
        level: 4,
        xp: 1150,
        personalWealth: 0,
        bestEvalGrade: bestG,
        examCooldownDay: 0,
        wonDirector: false,
        history: [{ day: state.day || 1, title: "Manager HRD", note: "Migrasi otomatis dari save versi sebelumnya" }]
      };
    }
    if (!Array.isArray(state.branches)) {
      state.branches = [];
    }
    if (state.hrManager) {
      const cObj = getCareerObj(state.career.level);
      state.hrManager.roleTitle = cObj.title;
      state.hrManager.level = cObj.level;
    }
    if (!state.activeLocationId) state.activeLocationId = "hq";
    if (!Array.isArray(state.departingChars)) state.departingChars = [];
    if (!state.dayPhase) state.dayPhase = "working";
    if (typeof state.endlessMissionCursor !== "number") state.endlessMissionCursor = 0;

    state.branches.forEach(function (br) {
      if (!br.hrLeadChar || !Array.isArray(br.staff) || br.staff.length === 0) {
        const team = HRD.Character.createBranchTeam(br);
        br.hrLeadChar = team.hrLeadChar;
        br.staff = team.staff;
      }
      if (!Array.isArray(br.departingChars)) br.departingChars = [];
    });

    if (state.activeLocationId !== "hq" && !state.branches.some(function (b) { return b.id === state.activeLocationId; })) {
      state.activeLocationId = "hq";
    }
  }

  function getActiveLocationId() {
    return (state && state.activeLocationId) ? state.activeLocationId : "hq";
  }

  function getActiveBranch() {
    if (!state || !state.activeLocationId || state.activeLocationId === "hq") return null;
    return state.branches.find(function (b) { return b.id === state.activeLocationId; }) || null;
  }

  function getViewTheme() {
    const loc = getActiveLocationId();
    const themes = HRD.CONFIG.BRANCH_THEMES || {};
    return themes[loc] || themes.hq;
  }

  function setActiveLocation(locId) {
    if (!state) return false;
    ensureCareerAndBranches();
    if (locId === "hq") {
      state.activeLocationId = "hq";
      HRD.Pathfinding.rebuildGrid(state.stage || 1);
      HRD.Audio.playDoor();
      HRD.Renderer.resetCamera(false);
      emit("locationChanged", { locId: "hq" });
      emit("stateChanged", state);
      return true;
    }
    const br = state.branches.find(function (b) { return b.id === locId; });
    if (!br) return false;
    state.activeLocationId = br.id;
    HRD.Pathfinding.rebuildGrid(getBranchRenderStage(br));
    HRD.Audio.playDoor();
    HRD.Renderer.resetCamera(false);
    addLog("Mengunjungi " + br.name + " (" + br.city + " — Nuansa " + getViewTheme().themeName + ").", "teal");
    emit("locationChanged", { locId: br.id, branch: br });
    emit("stateChanged", state);
    return true;
  }

  function addCareerXP(amount, reason) {
    if (!state || !state.career) return;
    const delta = Math.round(amount || 0);
    state.career.xp = Math.max(0, (state.career.xp || 0) + delta);
    if (delta !== 0 && state.hrManager) {
      const sign = delta > 0 ? "+" : "";
      fxText(state.hrManager.x, state.hrManager.y, sign + delta + " XP", delta > 0 ? "#6CD3B8" : "#F28B82");
    }
    if (reason && Math.abs(delta) >= 25) {
      emit("careerUpdated", state.career);
    }
  }

  function calcBranchHealth(br) {
    const staffRatio = Math.min(1, br.headcount / Math.max(1, br.targetHeadcount));
    const issuePen = br.activeIssue ? 14 : 0;
    const raw = br.morale * 0.38 + br.productivity * 0.38 + staffRatio * 24 - issuePen;
    return clamp(Math.round(raw), 10, 100);
  }

  function calcBranchDailyCashflow(br) {
    const staffRatio = Math.min(1.18, br.headcount / Math.max(1, br.targetHeadcount));
    const modeRev = br.mode === "growth" ? 1.18 : (br.mode === "efficiency" ? 0.94 : 1.0);
    const modeCost = br.mode === "growth" ? 1.16 : (br.mode === "efficiency" ? 0.84 : 1.0);
    const perfFactor = 0.62 + (br.productivity / 100) * 0.58;
    const issueFactor = br.activeIssue ? 0.82 : 1.0;
    const rev = Math.round(br.baseDailyRev * staffRatio * perfFactor * modeRev * issueFactor);
    const cost = Math.round(br.baseDailyCost * (0.65 + staffRatio * 0.35) * modeCost);
    return { revenue: rev, cost: cost, net: rev - cost };
  }

  function getGroupSummary() {
    const branches = (state && state.branches) ? state.branches : [];
    let sumHealth = 0;
    let totalRev = 0;
    let totalCost = 0;
    let issueCount = 0;
    branches.forEach(function (br) {
      br.health = calcBranchHealth(br);
      const cf = calcBranchDailyCashflow(br);
      br.dailyRev = cf.revenue;
      br.dailyCost = cf.cost;
      br.dailyNet = cf.net;
      sumHealth += br.health;
      totalRev += cf.revenue;
      totalCost += cf.cost;
      if (br.activeIssue) issueCount += 1;
    });
    return {
      totalEntities: 1 + branches.length,
      branchCount: branches.length,
      avgBranchHealth: branches.length > 0 ? Math.round(sumHealth / branches.length) : 0,
      dailyBranchRev: totalRev,
      dailyBranchCost: totalCost,
      dailyBranchNet: totalRev - totalCost,
      issueCount: issueCount
    };
  }

  function checkPromotionEligibility(targetLevel) {
    if (!state) return { eligible: false, checklist: [], allMet: false, cooldownLeft: 0 };
    ensureCareerAndBranches();
    const curLv = state.career.level;
    const tLv = targetLevel || Math.min(HRD.CONFIG.CAREER_LEVELS.length, curLv + 1);
    const tObj = getCareerObj(tLv);
    if (!tObj || !tObj.req || tLv <= curLv) {
      return { target: tObj, eligible: false, checklist: [], allMet: false, cooldownLeft: 0 };
    }

    const r = tObj.req;
    const grp = getGroupSummary();
    const bestG = state.career.bestEvalGrade || "-";
    const bestGRank = GRADE_RANK[bestG] || 0;
    const items = [];
    const addChk = function (label, cur, req, ok, fmtCur) {
      items.push({ label: label, cur: fmtCur !== undefined ? fmtCur : cur, req: req, met: !!ok });
    };

    addChk("Pengalaman (XP Karier)", state.career.xp, tObj.minXP, state.career.xp >= tObj.minXP);
    if (r.days) addChk("Hari Kerja Dijalani", state.day, r.days, state.day >= r.days);
    if (r.honestHired) addChk("Rekrutmen Kandidat Jujur", state.stats.honestHired, r.honestHired, state.stats.honestHired >= r.honestHired);
    if (typeof r.maxDishonest === "number") addChk("Salah Rekrut (Manipulasi CV)", state.stats.dishonestHired, "maks. " + r.maxDishonest, state.stats.dishonestHired <= r.maxDishonest);
    if (typeof r.maxResignations === "number") addChk("Turnover / Resign", state.stats.resignations, "maks. " + r.maxResignations, state.stats.resignations <= r.maxResignations);
    if (r.dramasResolved) addChk("Drama Kantor Diselesaikan", state.stats.dramasResolved, r.dramasResolved, state.stats.dramasResolved >= r.dramasResolved);
    if (r.totalTrained) addChk("Karyawan Dilatih", state.stats.totalTrained, r.totalTrained, state.stats.totalTrained >= r.totalTrained);
    if (r.promotions) addChk("Promosi Karyawan Diberikan", state.stats.promotions, r.promotions, state.stats.promotions >= r.promotions);
    if (r.morale) addChk("Moral Tim HQ", state.avgMorale + "%", r.morale + "%", state.avgMorale >= r.morale);
    if (r.productivity) addChk("Produktivitas HQ", state.avgProductivity + "%", r.productivity + "%", state.avgProductivity >= r.productivity);
    if (r.reputation) addChk("Reputasi Perusahaan", state.reputation, r.reputation, state.reputation >= r.reputation);
    if (r.stage) addChk("Tahap Kantor Pusat", "Tahap " + state.stage, "Tahap " + r.stage, state.stage >= r.stage);
    if (r.minBranches) addChk("Cabang / Anak Dibuka", grp.branchCount, r.minBranches, grp.branchCount >= r.minBranches);
    if (r.minEntities) addChk("Total Entitas (HQ + Cabang/Anak)", grp.totalEntities, r.minEntities, grp.totalEntities >= r.minEntities);
    if (r.minAvgBranchHealth) addChk("Kesehatan Rata-rata Cabang", grp.branchCount > 0 ? grp.avgBranchHealth + "%" : "Belum ada", r.minAvgBranchHealth + "%", grp.branchCount > 0 && grp.avgBranchHealth >= r.minAvgBranchHealth);
    if (r.minCash) addChk("Kas Grup (HQ)", formatIDR(state.cash), formatIDR(r.minCash), state.cash >= r.minCash);
    if (r.minEvalGrade) addChk("Evaluasi Direktur Terbaik", bestG, "min. " + r.minEvalGrade, bestGRank >= (GRADE_RANK[r.minEvalGrade] || 9));

    const allMet = items.every(function (x) { return x.met; });
    const cooldownLeft = Math.max(0, (state.career.examCooldownDay || 0) - state.day);
    return {
      target: tObj,
      checklist: items,
      allMet: allMet,
      cooldownLeft: cooldownLeft,
      eligible: allMet && cooldownLeft === 0
    };
  }

  function submitPromotionExam(answers) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    ensureCareerAndBranches();
    const curLv = state.career.level;
    const nextLv = curLv + 1;
    if (nextLv > HRD.CONFIG.CAREER_LEVELS.length) {
      return { ok: false, msg: "Anda sudah mencapai puncak karier: Direktur Utama Grup!" };
    }
    const elig = checkPromotionEligibility(nextLv);
    if (!elig.eligible) {
      return { ok: false, msg: elig.cooldownLeft > 0 ? ("Sidang ulang dibuka dalam " + elig.cooldownLeft + " hari kerja.") : "Syarat KPI belum seluruhnya terpenuhi." };
    }
    const exam = HRD.DATA.PROMOTION_EXAMS["to_" + nextLv];
    if (!exam) return { ok: false, msg: "Data sidang tidak ditemukan." };

    let score = 0;
    const review = exam.questions.map(function (q, idx) {
      const picked = answers[idx];
      const ok = picked === q.correct;
      if (ok) score += 1;
      return { q: q.q, ok: ok, explain: q.explain };
    });

    const passed = score >= exam.passNeeded;
    if (!passed) {
      state.career.examCooldownDay = state.day + 1;
      HRD.Audio.playDrama();
      addLog("Sidang promosi ke " + elig.target.title + " belum lulus (" + score + "/" + exam.questions.length + "). Coba lagi besok!", "warn");
      emit("stateChanged", state);
      return { ok: true, passed: false, score: score, total: exam.questions.length, passNeeded: exam.passNeeded, review: review };
    }

    const tObj = elig.target;
    state.career.level = tObj.level;
    state.career.examCooldownDay = 0;
    state.career.history.unshift({
      day: state.day,
      title: tObj.title,
      note: "Lulus sidang promosi (" + score + "/" + exam.questions.length + ")"
    });
    if (state.hrManager) {
      state.hrManager.roleTitle = tObj.title;
      state.hrManager.level = tObj.level;
      state.hrManager.celebrateTimer = 5.0;
      HRD.Character.say(state.hrManager, tObj.level === 5 ? "Resmi jadi Direktur Utama Grup!" : ("Resmi naik ke " + tObj.title + "!"), 4.6);
      fxText(state.hrManager.x, state.hrManager.y, "NAIK KE " + tObj.shortTag.toUpperCase() + "!", "#F4CE74");
      fxConfetti(state.hrManager.x, state.hrManager.y, tObj.level === 5 ? 48 : 30);
    }
    if (tObj.budgetBonus) {
      recordFinance("Promosi HRD", "Penambahan Anggaran HR — Naik ke " + tObj.title, tObj.budgetBonus, "hr");
    }
    state.reputation = clamp(state.reputation + (tObj.level === 5 ? 8 : 4), 0, 100);
    if (tObj.level === 5) {
      state.career.wonDirector = true;
      HRD.Character.say(state.director, "Selamat! Estafet kepemimpinan Grup kini di tangan Anda!", 5.0);
    }

    HRD.Audio.playHire();
    addLog("PROMOSI KARIER: Anda resmi menjabat sebagai " + tObj.title + "!" + (tObj.budgetBonus ? " (Anggaran HR +" + formatIDR(tObj.budgetBonus) + ")" : ""), "teal");
    HRD.Storage.autoSave(state);
    emit("careerPromoted", { levelObj: tObj, score: score, total: exam.questions.length, review: review });
    emit("stateChanged", state);
    return { ok: true, passed: true, score: score, total: exam.questions.length, passNeeded: exam.passNeeded, review: review, levelObj: tObj };
  }

  function openBranch(catalogId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    ensureCareerAndBranches();
    const tpl = HRD.CONFIG.BRANCH_CATALOG.find(function (b) { return b.id === catalogId; });
    if (!tpl) return { ok: false, msg: "Entitas tidak ditemukan." };
    if (state.branches.some(function (b) { return b.id === catalogId; })) {
      return { ok: false, msg: tpl.name + " sudah Anda miliki." };
    }
    if (getCareerLevel() < tpl.minCareer) {
      const reqObj = getCareerObj(tpl.minCareer);
      return { ok: false, msg: "Wewenang belum cukup! Butuh jabatan " + reqObj.title + " untuk membuka " + tpl.name + "." };
    }
    if (state.cash < tpl.openCost) {
      return { ok: false, msg: "Kas perusahaan belum cukup (" + formatIDR(tpl.openCost) + ")." };
    }

    recordFinance(tpl.entityType, (tpl.entityType === "Perusahaan Anak" ? "Akuisisi " : "Buka ") + tpl.name, -tpl.openCost, "cash");
    const br = {
      id: tpl.id,
      name: tpl.name,
      entityType: tpl.entityType,
      city: tpl.city,
      sector: tpl.sector,
      hrLead: tpl.hrLead,
      headcount: tpl.initialHeadcount,
      targetHeadcount: tpl.targetHeadcount,
      baseDailyRev: tpl.baseDailyRev,
      baseDailyCost: tpl.baseDailyCost,
      morale: 76,
      productivity: 72,
      mode: "balanced",
      activeIssue: null,
      openedDay: state.day,
      health: 75,
      dailyRev: tpl.baseDailyRev,
      dailyCost: tpl.baseDailyCost,
      dailyNet: tpl.baseDailyRev - tpl.baseDailyCost
    };
    br.health = calcBranchHealth(br);
    const cf = calcBranchDailyCashflow(br);
    br.dailyRev = cf.revenue;
    br.dailyCost = cf.cost;
    br.dailyNet = cf.net;
    const bTeam = HRD.Character.createBranchTeam(br);
    br.hrLeadChar = bTeam.hrLeadChar;
    br.staff = bTeam.staff;
    br.departingChars = [];
    state.branches.push(br);
    state.reputation = clamp(state.reputation + (tpl.entityType === "Perusahaan Anak" ? 4 : 3), 0, 100);
    addCareerXP(tpl.entityType === "Perusahaan Anak" ? 200 : 140, "Ekspansi " + tpl.name);
    HRD.Audio.playHire();
    fxConfetti(state.director.x, state.director.y, 26);
    addLog("GRUP BERKEMBANG: " + tpl.name + " (" + tpl.city + ") resmi beroperasi di bawah manajemen Anda!", "teal");
    emit("stateChanged", state);
    return { ok: true, branch: br };
  }

  function branchAction(branchId, actionType) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    ensureCareerAndBranches();
    const br = state.branches.find(function (b) { return b.id === branchId; });
    if (!br) return { ok: false, msg: "Cabang / perusahaan tidak ditemukan." };

    if (actionType === "hire") {
      if (br.headcount >= br.targetHeadcount) return { ok: false, msg: "Formasi staf " + br.name + " sudah penuh!" };
      const cost = 2200000;
      if (state.hrBudget < cost) return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(cost) + ")." };
      recordFinance("Rekrutmen Cabang", "Rekrut Staf Lokal — " + br.name, -cost, "hr");
      br.headcount += 1;
      br.productivity = clamp(br.productivity + 4, 25, 100);
      if (Array.isArray(br.staff)) {
        const wsPool = HRD.CONFIG.WORKSTATIONS.filter(function (w) { return w.minStage <= getBranchRenderStage(br); });
        const usedWs = new Set(br.staff.map(function (s) { return s.workstationId; }));
        const freeWs = wsPool.find(function (w) { return !usedWs.has(w.id); }) || wsPool[br.staff.length % wsPool.length];
        const newStf = HRD.Character.createSingleBranchStaff(br, br.staff.length + 1, freeWs.id);
        newStf.x = HRD.CONFIG.SPOTS.entrance.x;
        newStf.y = HRD.CONFIG.SPOTS.entrance.y;
        newStf.commuteState = "in_office";
        HRD.Character.moveTo(newStf, freeWs.seatX, freeWs.seatY, freeWs.facing);
        HRD.Character.say(newStf, "Halo tim " + br.city + "! Siap bergabung.", 3.6);
        br.staff.push(newStf);
        playDoorThrottled();
      }
      addCareerXP(35, "Rekrutmen Cabang");
      HRD.Audio.playNotify();
      addLog("Staf baru ditempatkan di " + br.name + " (" + br.headcount + "/" + br.targetHeadcount + ").", "teal");
    } else if (actionType === "train") {
      const cost = 2800000;
      if (state.hrBudget < cost) return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(cost) + ")." };
      recordFinance("Pelatihan Cabang", "Workshop & Coaching — " + br.name, -cost, "hr");
      br.morale = clamp(br.morale + 10, 20, 100);
      br.productivity = clamp(br.productivity + 7, 25, 100);
      if (Array.isArray(br.staff)) {
        br.staff.slice(0, 6).forEach(function (s, idx) {
          s.celebrateTimer = 3.0;
          const ms = HRD.CONFIG.SPOTS.meetingSeats[idx % HRD.CONFIG.SPOTS.meetingSeats.length];
          s.activity = "meeting";
          HRD.Character.moveTo(s, ms.x, ms.y, ms.facing);
          if (idx === 0) HRD.Character.say(s, "Workshop seru! Semangat naik!", 3.2);
        });
      }
      addCareerXP(40, "Pelatihan Cabang");
      HRD.Audio.playHire();
      addLog("Pelatihan tim " + br.name + " selesai! Moral +10, Prod +7.", "teal");
    } else if (actionType === "resolve_issue") {
      if (!br.activeIssue) return { ok: false, msg: "Tidak ada masalah aktif di " + br.name + "." };
      const cost = br.activeIssue.fixCost || 2800000;
      if (state.hrBudget < cost) return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(cost) + ")." };
      const issTitle = br.activeIssue.title;
      recordFinance("Inspeksi Cabang", "Atasi " + issTitle + " — " + br.name, -cost, "hr");
      br.activeIssue = null;
      if (br.hrLeadChar) {
        br.hrLeadChar.dramaPose = null;
        br.hrLeadChar.dramaTimer = 0;
        br.hrLeadChar.celebrateTimer = 3.2;
        HRD.Character.say(br.hrLeadChar, "Masalah cabang beres! Terima kasih.", 3.5);
        if (state.activeLocationId === br.id) fxConfetti(br.hrLeadChar.x, br.hrLeadChar.y, 20);
      }
      br.morale = clamp(br.morale + 9, 20, 100);
      br.productivity = clamp(br.productivity + 5, 25, 100);
      state.reputation = clamp(state.reputation + 1, 0, 100);
      addCareerXP(65, "Inspeksi Cabang");
      HRD.Audio.playHire();
      addLog("Masalah '" + issTitle + "' di " + br.name + " tuntas diselesaikan!", "teal");
    } else if (actionType === "mode_growth" || actionType === "mode_balanced" || actionType === "mode_efficiency") {
      br.mode = actionType.replace("mode_", "");
      addLog("Strategi " + br.name + " diubah ke mode: " + br.mode.toUpperCase() + ".", "info");
    } else {
      return { ok: false, msg: "Aksi cabang tidak dikenal." };
    }

    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, branch: br };
  }

  function createNewState(companyName, hrCustom, startCareerLevel, starterCast) {
    HRD.Pathfinding.rebuildGrid(1);
    const initLv = (startCareerLevel === 4) ? 4 : 1;
    const specials = HRD.Character.createSpecialCharacters(hrCustom, initLv);

    const castSets = {
      mixed: [
        { name: "Dimas (Gaya Mabar)", role: "staff_ops", ws: "ws_1", pid: "preset_mabar", h: 1.02 },
        { name: "Nadia (Gaya Review)", role: "admin_office", ws: "ws_2", pid: "preset_review", h: 0.97 },
        { name: "Bima (Gaya Arsitek)", role: "staff_ops", ws: "ws_3", pid: "preset_kang_kacamata", h: 1.0 }
      ],
      tokoh: [
        { name: "Pak Solo (Parodi)", role: "staff_ops", ws: "ws_1", pid: "preset_solo", h: 1.01 },
        { name: "Bu Parlemen (Parodi)", role: "admin_office", ws: "ws_2", pid: "preset_parlemen", h: 0.98 },
        { name: "Pak Jenderal (Parodi)", role: "staff_ops", ws: "ws_3", pid: "preset_jenderal", h: 1.04 }
      ],
      gamer: [
        { name: "Bang Mabar (Parodi)", role: "staff_ops", ws: "ws_1", pid: "preset_mabar", h: 1.02 },
        { name: "Mba Cozy (Parodi)", role: "admin_office", ws: "ws_2", pid: "preset_cozygame", h: 0.96 },
        { name: "Bang Santai (Parodi)", role: "staff_ops", ws: "ws_3", pid: "preset_santai", h: 1.01 }
      ]
    };
    const chosenCast = castSets[starterCast] || castSets.mixed;
    const starter1App = HRD.Character.applyPresetToAppearance(chosenCast[0].pid, { heightScale: chosenCast[0].h });
    const starter2App = HRD.Character.applyPresetToAppearance(chosenCast[1].pid, { heightScale: chosenCast[1].h });
    const starter3App = HRD.Character.applyPresetToAppearance(chosenCast[2].pid, { heightScale: chosenCast[2].h });
    const starter1 = HRD.Character.createEmployeeFromRole(chosenCast[0].role, chosenCast[0].ws, 2, {
      name: chosenCast[0].name, gender: starter1App.gender, skill: 70, experience: 2, mood: 80, energy: 90, loyalty: 82, appearance: starter1App
    });
    const starter2 = HRD.Character.createEmployeeFromRole(chosenCast[1].role, chosenCast[1].ws, 5, {
      name: chosenCast[1].name, gender: starter2App.gender, skill: 73, experience: 3, mood: 84, energy: 88, loyalty: 85, appearance: starter2App
    });
    const starter3 = HRD.Character.createEmployeeFromRole(chosenCast[2].role, chosenCast[2].ws, 8, {
      name: chosenCast[2].name, gender: starter3App.gender, skill: 65, experience: 1, mood: 76, energy: 86, loyalty: 78, appearance: starter3App
    });

    // Seed friendly initial relationships
    starter1.relationships[starter2.id] = 68;
    starter2.relationships[starter1.id] = 68;
    starter1.relationships[starter3.id] = 62;
    starter3.relationships[starter1.id] = 62;
    starter2.relationships[starter3.id] = 65;
    starter3.relationships[starter2.id] = 65;

    const firstMission = Object.assign({}, HRD.DATA.MISSIONS[0], {
      startDay: 1,
      deadlineDay: 1 + HRD.DATA.MISSIONS[0].deadlineDays,
      progress: 0,
      completed: false
    });

    state = {
      version: HRD.CONFIG.VERSION,
      companyName: companyName || "PT Nusantara Karya",
      stage: 1,
      day: 1,
      timeMinutes: HRD.CONFIG.WORK_START_HOUR * 60, // 08:00
      speed: 1,
      cash: 165000000,
      hrBudget: 32000000,
      reputation: 60,
      director: specials.director,
      hrManager: specials.hrManager,
      employees: [starter1, starter2, starter3],
      candidates: [],
      upgrades: [],
      activeInterviewId: null,
      activeDrama: null,
      recentDramaIds: [],
      dramaCooldownHours: 3,
      missionIndex: 0,
      activeMission: firstMission,
      completedMissions: [],
      evaluations: [],
      stats: {
        totalHired: 0,
        honestHired: 0,
        dishonestHired: 0,
        totalTrained: 0,
        dramasResolved: 0,
        resignations: 0,
        promotions: 0,
        dailyRevenueToday: 0,
        lastHourProcessed: 8
      },
      ledger: [
        { day: 1, time: "08:00", category: "Modal Awal", desc: "Kas Operasional Awal Perusahaan", amount: 165000000, wallet: "cash" },
        { day: 1, time: "08:00", category: "Anggaran HR", desc: "Alokasi Anggaran Departemen HRD", amount: 32000000, wallet: "hr" }
      ],
      financeHistory: [],
      activityLog: [
        { day: 1, time: "08:00", text: "Selamat datang di " + (companyName || "PT Nusantara Karya") + " sebagai " + (HRD.CONFIG.CAREER_LEVELS[initLv - 1]).title + "! Buka menu Karier untuk memantau syarat promosi.", type: "teal" }
      ],
      career: {
        level: initLv,
        xp: initLv === 4 ? 1150 : 0,
        personalWealth: 0,
        bestEvalGrade: initLv === 4 ? "A" : null,
        examCooldownDay: 0,
        wonDirector: false,
        history: [{ day: 1, title: (HRD.CONFIG.CAREER_LEVELS[initLv - 1]).title, note: initLv === 4 ? "Mulai sebagai Manager HRD (Mode Cepat)" : "Mulai perjalanan dari posisi Magang HR" }]
      },
      branches: [],
      activeLocationId: "hq",
      departingChars: [],
      dayPhase: "working",
      closingTimer: 0,
      closingWarnedDay: 0,
      endlessMissionCursor: 0,
      tutorialStep: 0,
      tutorialDone: false,
      audioAmbientTimer: 0
    };

    recalcCompanyMetrics();
    emit("stateLoaded", state);
    return state;
  }

  function loadState(savedObj) {
    if (!savedObj || !savedObj.employees) return false;
    state = JSON.parse(JSON.stringify(savedObj));
    HRD.Pathfinding.rebuildGrid(state.stage || 1);
    // Safety reset of transient interview lock if interrupted mid-save
    if (state.activeInterviewId) {
      const exists = state.candidates.some(function (c) { return c.id === state.activeInterviewId; });
      if (!exists) {
        state.activeInterviewId = null;
        if (state.hrManager) state.hrManager.inInterview = false;
      }
    }
    ensureCareerAndBranches();
    // Migrate v1.4.0 stuck instant-completing endless mission ("m_endless_*")!
    if (state.activeMission && String(state.activeMission.id || "").indexOf("m_endless_") === 0 && state.activeMission.type === "reach_productivity") {
      const targetProd = state.activeMission.target || clamp(78 + (state.stage * 2), 82, 90);
      state.activeMission = {
        id: "m_sustain_prod_" + state.day,
        title: "Pertahankan Produktivitas Minimal " + targetProd + "% (3 Hari)",
        desc: "Jaga rata-rata produktivitas kantor minimal " + targetProd + "% pada akhir hari selama 3 hari kerja. Progres bertambah setiap jam pulang 17:00!",
        type: "sustain_productivity",
        threshold: targetProd,
        target: 3,
        unit: "hari",
        progress: 0,
        lastCheckedDay: 0,
        deadlineDays: 6,
        startDay: state.day,
        deadlineDay: state.day + 6,
        rewardHrBudget: 12000000,
        rewardRep: 3,
        completed: false,
        directorQuote: "Konsistensi adalah kunci! Pertahankan produktivitas tinggi selama 3 hari kerja penuh."
      };
      addLog("Target Direktur diperbarui ke mode 'bertahan 3 hari kerja' agar tidak berulang otomatis.", "info");
    }
    state.dayPhase = "working";
    state.closingTimer = 0;
    state.departingChars = [];
    const resetCharInOffice = function (ch) {
      if (!ch) return;
      if (ch.onLeave) { ch.commuteState = "away"; return; }
      ch.commuteState = "in_office";
      ch.arrivalDelay = 0;
      ch.pendingLeave = false;
    };
    resetCharInOffice(state.director);
    resetCharInOffice(state.hrManager);
    (state.employees || []).forEach(resetCharInOffice);
    (state.candidates || []).forEach(resetCharInOffice);
    (state.branches || []).forEach(function (br) {
      br.departingChars = [];
      resetCharInOffice(br.hrLeadChar);
      (br.staff || []).forEach(resetCharInOffice);
    });
    const actBrLoad = getActiveBranch();
    HRD.Pathfinding.rebuildGrid(actBrLoad ? getBranchRenderStage(actBrLoad) : (state.stage || 1));
    getGroupSummary();
    recalcCompanyMetrics();
    emit("stateLoaded", state);
    return true;
  }

  function getState() {
    return state;
  }

  // ================= METRICS & PRODUCTIVITY FORMULAS =================
  function calcEmployeeProductivity(emp) {
    if (emp.onLeave) return 0;
    const ergoBonus = hasUpgrade("ergo_chairs") ? 6 : 0;
    const levelBonus = (emp.level - 1) * 7;
    const workloadBonus = emp.workload === "overtime" ? 10 : (emp.workload === "relaxed" ? -8 : 0);
    const honestyPenalty = emp.honest ? 0 : -14;
    const persBonus = (emp.personality && emp.personality.prodMod) || 0;

    const raw = (
      emp.skill * 0.45 +
      emp.mood * 0.28 +
      emp.energy * 0.27 +
      levelBonus +
      ergoBonus +
      workloadBonus +
      persBonus +
      honestyPenalty
    );
    return clamp(Math.round(raw), 15, 100);
  }

  function recalcCompanyMetrics() {
    if (!state) return { productivity: 0, morale: 0, avgEnergy: 0 };
    const activeEmps = state.employees.filter(function (e) { return !e.onLeave && !e.pendingLeave; });
    if (activeEmps.length === 0) {
      state.avgProductivity = 0;
      state.avgMorale = 60;
      return { productivity: 0, morale: 60 };
    }
    let sumProd = 0;
    let sumMood = 0;
    activeEmps.forEach(function (e) {
      e.productivity = calcEmployeeProductivity(e);
      sumProd += e.productivity;
      sumMood += e.mood;
    });
    state.avgProductivity = Math.round(sumProd / activeEmps.length);
    state.avgMorale = Math.round(sumMood / activeEmps.length);
    return { productivity: state.avgProductivity, morale: state.avgMorale };
  }

  // ================= SIMULATION LOOP TICK =================
  function getAllBranchActiveChars(br) {
    if (!br) return [];
    const list = [];
    if (br.hrLeadChar) list.push(br.hrLeadChar);
    if (Array.isArray(br.staff)) br.staff.forEach(function (s) { list.push(s); });
    return list;
  }

  function isAtEntranceDoor(ch) {
    const ent = HRD.CONFIG.SPOTS.entrance;
    return Math.hypot(ch.x - ent.x, ch.y - ent.y) <= 0.65 && (!ch.path || ch.path.length === 0);
  }

  function tickDepartingArray(arr, dt, speedMul) {
    if (!Array.isArray(arr)) return;
    for (let i = arr.length - 1; i >= 0; i--) {
      const dc = arr[i];
      dc.departTimer = (dc.departTimer || 0) + dt;
      HRD.Character.updateMovementAndPose(dc, dt, Math.max(1.35, speedMul));
      if (isAtEntranceDoor(dc) || dc.departTimer > 16) {
        playDoorThrottled();
        arr.splice(i, 1);
      }
    }
  }

  function sendCharOutReceptionDoor(ch, speechText, delaySec) {
    if (!ch || ch.onLeave || ch.commuteState === "away") return;
    ch.inInterview = false;
    ch.dramaPose = null;
    ch.dramaTimer = 0;
    ch.activity = "idle";
    ch.commuteState = "leaving";
    ch.leaveDelay = delaySec || 0;
    if (ch.leaveDelay <= 0) {
      if (speechText) HRD.Character.say(ch, speechText, 3.2);
      HRD.Character.moveTo(ch, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
    } else {
      ch._queuedLeaveSpeech = speechText || "";
    }
  }

  function beginClosingPhase() {
    if (!state || state.dayPhase === "closing") return;
    state.dayPhase = "closing";
    state.closingTimer = 0;
    state.timeMinutes = HRD.CONFIG.WORK_END_HOUR * 60;
    if (state.activeInterviewId) {
      endInterviewSession(true);
    }

    const byeQuotes = ["Pamit pulang dulu!", "Sampai besok pagi!", "Hati-hati di jalan!", "Selesai hari ini, pulang yuk!", "Duluan ya!"];
    const hqList = [state.director, state.hrManager].concat(
      state.employees.filter(function (e) { return !e.onLeave && !e.pendingLeave; }),
      state.candidates.filter(function (c) { return !c.leaving; })
    ).filter(Boolean);

    hqList.forEach(function (ch, idx) {
      const q = ch.kind === "candidate" ? "Besok saya kembali lagi ya." : byeQuotes[idx % byeQuotes.length];
      sendCharOutReceptionDoor(ch, q, (idx % 4) * 0.25);
    });

    (state.branches || []).forEach(function (br) {
      getAllBranchActiveChars(br).forEach(function (ch, idx) {
        sendCharOutReceptionDoor(ch, byeQuotes[idx % byeQuotes.length], (idx % 4) * 0.25);
      });
    });

    addLog("17:00 Jam pulang! Semua karyawan & tamu berjalan keluar melalui Pintu Resepsionis.", "info");
    emit("closingStarted", state);
    emit("tickUI", state);
  }

  function skipClosingPhase() {
    if (!state || state.dayPhase !== "closing") return;
    finishEndOfDayAndStartMorning();
  }

  function getHomeSpotForChar(ch) {
    if (ch.kind === "director") return { x: HRD.CONFIG.SPOTS.directorDesk.seatX, y: HRD.CONFIG.SPOTS.directorDesk.seatY, facing: HRD.CONFIG.SPOTS.directorDesk.facing, activity: "working" };
    if (ch.kind === "hr_manager" || ch.kind === "branch_lead") return { x: HRD.CONFIG.SPOTS.hrDesk.seatX, y: HRD.CONFIG.SPOTS.hrDesk.seatY, facing: HRD.CONFIG.SPOTS.hrDesk.facing, activity: "working" };
    if (ch.kind === "candidate") {
      const seat = HRD.CONFIG.SPOTS.waitingSeats[ch.waitingSeatIdx >= 0 ? ch.waitingSeatIdx : 0] || HRD.CONFIG.SPOTS.waitingSeats[0];
      return { x: seat.x, y: seat.y, facing: seat.facing, activity: "waiting" };
    }
    const ws = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === ch.workstationId; }) || HRD.CONFIG.WORKSTATIONS[0];
    return { x: ws.seatX, y: ws.seatY, facing: ws.facing, activity: "working" };
  }

  function queueMorningArrival(ch, delaySec, speechText, targetSpot) {
    if (!ch || ch.onLeave) return;
    ch.x = HRD.CONFIG.SPOTS.entrance.x;
    ch.y = HRD.CONFIG.SPOTS.entrance.y;
    ch.facing = "NE";
    ch.path = [];
    ch.inInterview = false;
    ch.pendingLeave = false;
    ch.commuteState = "waiting_door";
    ch.arrivalDelay = delaySec;
    ch._morningSpot = targetSpot;
    ch._morningSpeech = speechText;
  }

  function tick(dt) {
    if (!state || state.speed === 0) return;

    const simSpeed = state.speed;
    const activeBr = getActiveBranch();

    tickDepartingArray(state.departingChars, dt, simSpeed);
    if (activeBr) tickDepartingArray(activeBr.departingChars, dt, simSpeed);

    if (state.dayPhase === "closing") {
      state.closingTimer = (state.closingTimer || 0) + dt * simSpeed;
      const walkMul = Math.max(1.9, simSpeed * 1.45);
      const checkLeavingPool = function (pool, countTag) {
        let stillWalking = 0;
        pool.forEach(function (ch) {
          if (!ch || ch.onLeave || ch.commuteState === "away") return;
          if (ch.leaveDelay && ch.leaveDelay > 0) {
            ch.leaveDelay -= dt * simSpeed;
            stillWalking += 1;
            if (ch.leaveDelay <= 0) {
              if (ch._queuedLeaveSpeech) {
                HRD.Character.say(ch, ch._queuedLeaveSpeech, 2.8);
                ch._queuedLeaveSpeech = "";
              }
              HRD.Character.moveTo(ch, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
            }
            return;
          }
          HRD.Character.updateMovementAndPose(ch, dt, walkMul);
          if (isAtEntranceDoor(ch)) {
            ch.commuteState = "away";
            ch.path = [];
            playDoorThrottled();
            if (countTag && ch.kind !== "candidate") {
              fxText(HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "Pulang", "#E9C786");
            }
          } else {
            stillWalking += 1;
          }
        });
        return stillWalking;
      };

      const hqList = [state.director, state.hrManager].concat(state.employees, state.candidates).filter(Boolean);
      const activeList = activeBr ? getAllBranchActiveChars(activeBr) : [];
      const remVisible = activeBr ? checkLeavingPool(activeList, true) : checkLeavingPool(hqList, true);
      if (activeBr) checkLeavingPool(hqList, false);

      if (remVisible === 0 || state.closingTimer >= 16) {
        finishEndOfDayAndStartMorning();
      }
      return;
    }

    const prevHour = Math.floor(state.timeMinutes / 60);
    if (state.activeInterviewId && state.timeMinutes >= HRD.CONFIG.WORK_END_HOUR * 60 - 1) {
      state.timeMinutes = HRD.CONFIG.WORK_END_HOUR * 60 - 1;
    } else {
      state.timeMinutes += dt * HRD.CONFIG.MINUTES_PER_REAL_SEC * simSpeed;
    }
    const curHour = Math.floor(state.timeMinutes / 60);

    if (state.dayPhase === "working" && state.timeMinutes >= 16 * 60 + 40 && state.closingWarnedDay !== state.day) {
      state.closingWarnedDay = state.day;
      addLog("16:40 — Sebentar lagi jam pulang (17:00). Semua bersiap merapikan meja.", "info");
      emit("closingWarning", state);
    }

    const hqAllChars = [state.director, state.hrManager].concat(state.employees, state.candidates);
    let anyArriving = false;
    const arriveWalkMul = state.dayPhase === "arriving" ? Math.max(1.9, simSpeed * 1.45) : simSpeed;

    const stepCharList = function (list, isViewed) {
      list.forEach(function (ch) {
        if (!ch) return;
        if (ch.commuteState === "waiting_door") {
          anyArriving = true;
          HRD.Character.updateMovementAndPose(ch, dt, arriveWalkMul);
          if (ch.arrivalDelay <= 0) {
            ch.commuteState = "arriving";
            if (isViewed) playDoorThrottled();
            const spot = ch._morningSpot || getHomeSpotForChar(ch);
            ch.activity = spot.activity;
            HRD.Character.moveTo(ch, spot.x, spot.y, spot.facing);
            if (ch._morningSpeech) {
              HRD.Character.say(ch, ch._morningSpeech, 2.8);
              ch._morningSpeech = "";
            }
          }
          return;
        }
        HRD.Character.updateMovementAndPose(ch, dt, ch.commuteState === "arriving" ? arriveWalkMul : simSpeed);
        if (ch.commuteState === "arriving") {
          anyArriving = true;
          if (!ch.path || ch.path.length === 0) {
            ch.commuteState = "in_office";
          }
          return;
        }
        if (ch.pendingLeave && ch.commuteState === "leaving" && isAtEntranceDoor(ch)) {
          ch.onLeave = true;
          ch.pendingLeave = false;
          ch.commuteState = "away";
          ch.path = [];
          playDoorThrottled();
          return;
        }
        HRD.Character.tickAutonomousAI(ch, state, dt * simSpeed);
      });
    };

    stepCharList(hqAllChars, !activeBr);
    if (activeBr) stepCharList(getAllBranchActiveChars(activeBr), true);

    if (state.dayPhase === "arriving" && !anyArriving) {
      state.dayPhase = "working";
    }

    for (let i = state.candidates.length - 1; i >= 0; i--) {
      const c = state.candidates[i];
      if (c.leaving && (isAtEntranceDoor(c) || (!c.path || c.path.length === 0))) {
        playDoorThrottled();
        state.candidates.splice(i, 1);
      }
    }

    state.audioAmbientTimer += dt;
    if (state.audioAmbientTimer > 2.4) {
      state.audioAmbientTimer = 0;
      const typingCount = state.employees.filter(function (e) { return !e.onLeave && e.pose === "typing"; }).length;
      if (typingCount > 0 && Math.random() < 0.45) {
        HRD.Audio.playKeyboard();
      }
    }

    if (curHour > prevHour && curHour <= HRD.CONFIG.WORK_END_HOUR - 1) {
      processHourlyStep(curHour);
    }

    if (state.timeMinutes >= HRD.CONFIG.WORK_END_HOUR * 60 && state.dayPhase !== "closing") {
      beginClosingPhase();
    }
  }

  function processHourlyStep(hour) {
    const fatigueRed = hasUpgrade("ergo_chairs") ? 0.78 : 1.0;
    const pantryBoost = hasUpgrade("espresso_pro") ? 1.35 : 1.0;
    const restBoost = hasUpgrade("acoustic_lounge") ? 1.4 : 1.0;

    state.employees.forEach(function (emp) {
      if (emp.onLeave) return;

      // Energy & Mood dynamics based on real activity
      if (emp.activity === "pantry") {
        emp.energy = clamp(emp.energy + 12 * pantryBoost, 0, 100);
        emp.mood = clamp(emp.mood + 3 + (hasUpgrade("espresso_pro") ? 2 : 0), 0, 100);
      } else if (emp.activity === "resting") {
        emp.energy = clamp(emp.energy + 18, 0, 100);
        emp.mood = clamp(emp.mood + 5 * restBoost, 0, 100);
      } else if (emp.activity === "meeting") {
        emp.energy = clamp(emp.energy - 5 * fatigueRed, 0, 100);
        emp.mood = clamp(emp.mood + (emp.personality.socialMod >= 0 ? 1 : -1), 0, 100);
      } else {
        // Working
        const wlEnergy = emp.workload === "overtime" ? 11.5 : (emp.workload === "relaxed" ? 4.5 : 7.5);
        const wlMood = emp.workload === "overtime" ? -3.2 : (emp.workload === "relaxed" ? 1.5 : -0.6);
        emp.energy = clamp(emp.energy - wlEnergy * fatigueRed, 5, 100);
        emp.mood = clamp(emp.mood + wlMood * (emp.personality.moodDecay || 1), 5, 100);

        // Low energy drags down mood
        if (emp.energy < 28) emp.mood = clamp(emp.mood - 3.5, 5, 100);
        // Very low mood erodes loyalty
        if (emp.mood < 38) emp.loyalty = clamp(emp.loyalty - 2.2, 5, 100);
        else if (emp.mood > 75) emp.loyalty = clamp(emp.loyalty + 0.6, 5, 100);
      }

      // Fresh graduates with growthBonus gradually gain skill while working
      if (emp.growthBonus && emp.activity === "working" && Math.random() < 0.14) {
        emp.skill = clamp(emp.skill + 1, 1, 99);
      }

      // Dishonest employee occasionally causes subtle reputation or error drag
      if (!emp.honest && Math.random() < 0.08) {
        state.reputation = clamp(state.reputation - 1, 0, 100);
        addLog(emp.name + " membuat kesalahan data karena skill asli tidak sesuai CV.", "warn");
      }
    });

    recalcCompanyMetrics();
    checkMissionProgress();

    // Occasional Leave Request
    if (hour === 10 && Math.random() < 0.28) {
      const tired = state.employees.find(function (e) { return !e.onLeave && !e.leaveRequested && (e.energy < 65 || e.mood < 68); });
      if (tired) {
        tired.leaveRequested = true;
        addLog(tired.name + " mengajukan permohonan cuti 1 hari. Cek menu Karyawan.", "warn");
        HRD.Audio.playNotify();
      }
    }

    // Trigger Varied Workplace Drama
    state.dramaCooldownHours = Math.max(0, state.dramaCooldownHours - 1);
    const dramaChance = hasUpgrade("acoustic_lounge") ? 0.17 : 0.23;
    if (!state.activeDrama && state.dramaCooldownHours <= 0 && hour >= 10 && hour <= 15 && state.employees.length >= 2) {
      if (Math.random() < dramaChance) {
        triggerRandomDrama();
      }
    }

    // Check voluntary resignation if loyalty collapses
    if (hour === 15) {
      const quitting = state.employees.find(function (e) { return !e.onLeave && e.loyalty <= 18; });
      if (quitting && !state.activeDrama) {
        triggerResignDrama(quitting);
      }
    }

    emit("tickUI", state);
  }

  function finishEndOfDayAndStartMorning() {
    const stageObj = getStageObj();
    recalcCompanyMetrics();

    // Calculate Daily Company Revenue grounded in active employees' productivity
    let dailyRev = 0;
    state.employees.forEach(function (emp) {
      if (emp.onLeave) return;
      const role = HRD.CONFIG.ROLES.find(function (r) { return r.id === emp.roleId; }) || HRD.CONFIG.ROLES[1];
      dailyRev += (emp.productivity / 100) * role.revenueWeight * 1650000;
    });
    const repFactor = 0.75 + state.reputation / 200;
    dailyRev = Math.round(dailyRev * stageObj.revenueMultiplier * repFactor);

    const opsCost = stageObj.dailyOpsCost;
    ensureCareerAndBranches();
    recordFinance("Pendapatan", "Pendapatan Proyek & Operasional Hari " + state.day, dailyRev, "cash");
    if (dailyRev > 0) fxText(state.director.x, state.director.y, "+" + formatIDR(dailyRev), "#5EC17E");
    recordFinance("Operasional", "Biaya Operasional & Utilitas Kantor", -opsCost, "cash");

    // Multi-Branch & Subsidiary Daily Simulation
    let totalBranchNetToday = 0;
    const branchIssuesPool = HRD.DATA.BRANCH_ISSUES || [];
    state.branches.forEach(function (br) {
      if (br.mode === "growth") {
        br.morale = clamp(br.morale - 1.5, 25, 100);
        br.productivity = clamp(br.productivity + 0.8, 30, 100);
      } else if (br.mode === "efficiency") {
        br.morale = clamp(br.morale - 0.8, 25, 100);
      } else {
        br.morale = clamp(br.morale + 0.6, 25, 100);
      }
      if (br.activeIssue) {
        br.morale = clamp(br.morale - 2.2, 20, 100);
        br.productivity = clamp(br.productivity - 1.5, 25, 100);
        state.reputation = clamp(state.reputation - 0.5, 0, 100);
      } else if (branchIssuesPool.length > 0 && Math.random() < 0.22) {
        const iss = branchIssuesPool[Math.floor(Math.random() * branchIssuesPool.length)];
        br.activeIssue = { id: iss.id, title: iss.title, desc: iss.desc, fixCost: iss.fixCost };
        br.morale = clamp(br.morale + (iss.moraleHit || -4), 20, 100);
        addLog("CABANG: " + iss.title + " di " + br.name + "! Tangani di menu Karier -> Grup & Cabang.", "warn");
      }
      br.health = calcBranchHealth(br);
      const cf = calcBranchDailyCashflow(br);
      br.dailyRev = cf.revenue;
      br.dailyCost = cf.cost;
      br.dailyNet = cf.net;
      totalBranchNetToday += cf.net;
    });
    if (totalBranchNetToday !== 0) {
      recordFinance("Setoran Grup", "Laba Bersih " + state.branches.length + " Cabang / Perusahaan Anak", totalBranchNetToday, "cash");
      if (getCareerLevel() === 5 && totalBranchNetToday > 0) {
        const div = Math.round(totalBranchNetToday * 0.05);
        state.career.personalWealth = (state.career.personalWealth || 0) + div;
      }
    }
    state.reputation = Math.round(state.reputation);
    const cObjToday = getCareerObj();
    addCareerXP(cObjToday.xpPerDay, "Hari kerja selesai");

    let payrollPaid = 0;
    // Every 5 workdays -> Weekly Payroll + Director HR Budget Allocation + Evaluation
    if (state.day % 5 === 0) {
      const totalMonthlySalary = state.employees.reduce(function (acc, e) { return acc + e.salary; }, 0);
      payrollPaid = Math.round(totalMonthlySalary / 4);
      recordFinance("Gaji", "Pembayaran Payroll Mingguan (" + state.employees.length + " Karyawan)", -payrollPaid, "cash");

      // Director HR Allocation & Evaluation
      const evalRes = runDirectorEvaluation();
      const hrAlloc = Math.round(stageObj.hrMonthlyAllocation / 4) + evalRes.bonusBudget;
      recordFinance("Alokasi HR", "Anggaran HRD Periode + Bonus Evaluasi (" + evalRes.grade + ")", hrAlloc, "hr");
      const cPayObj = getCareerObj();
      const periodPersonalPay = Math.round(cPayObj.personalSalary / 4);
      state.career.personalWealth = (state.career.personalWealth || 0) + periodPersonalPay;
      if ((GRADE_RANK[evalRes.grade] || 0) > (GRADE_RANK[state.career.bestEvalGrade] || 0)) {
        state.career.bestEvalGrade = evalRes.grade;
      }
      addCareerXP(evalRes.grade === "S" ? 80 : (evalRes.grade === "A" ? 55 : (evalRes.grade === "B" ? 30 : 10)), "Evaluasi " + evalRes.grade);
      addLog("Evaluasi Direktur Hari " + state.day + ": Grade " + evalRes.grade + "! Alokasi HR +" + formatIDR(hrAlloc) + " | Gaji Pribadi +" + formatIDR(periodPersonalPay), "teal");
      emit("evaluationReady", evalRes);
    }

    // Store daily chart snapshot
    state.financeHistory.push({
      day: state.day,
      revenue: dailyRev + Math.max(0, totalBranchNetToday),
      expense: opsCost + payrollPaid + Math.max(0, -totalBranchNetToday),
      net: dailyRev + totalBranchNetToday - opsCost - payrollPaid
    });
    if (state.financeHistory.length > 14) state.financeHistory.shift();

    addLog("Hari " + state.day + " selesai. Pendapatan: " + formatIDR(dailyRev) + " | Ops: " + formatIDR(opsCost), "teal");

    // Check daily sustained executive missions ONCE per finished workday!
    const actM = state.activeMission;
    if (actM && !actM.completed && actM.lastCheckedDay !== state.day) {
      if (actM.type === "sustain_productivity") {
        actM.lastCheckedDay = state.day;
        if (state.avgProductivity >= actM.threshold) {
          actM.progress = (actM.progress || 0) + 1;
          addLog("Target bertahan tercapai hari ini (" + actM.progress + "/" + actM.target + " hari)!", "teal");
        } else {
          actM.progress = Math.max(0, (actM.progress || 0) - 1);
          addLog("Produktivitas (" + state.avgProductivity + "%) di bawah target " + actM.threshold + "% — progres ditahan.", "warn");
        }
      } else if (actM.type === "sustain_morale_rep") {
        actM.lastCheckedDay = state.day;
        if (state.avgMorale >= actM.targetMorale && state.reputation >= actM.targetRep) {
          actM.progress = (actM.progress || 0) + 1;
        }
      } else if (actM.type === "sustain_branch_health") {
        actM.lastCheckedDay = state.day;
        const grpNow = getGroupSummary();
        if (grpNow.branchCount > 0 && grpNow.avgBranchHealth >= actM.threshold) {
          actM.progress = (actM.progress || 0) + 1;
        }
      }
      checkMissionProgress();
    }

    // Advance to Next Morning (07:50 — Staff walk back in through the Receptionist Door!)
    state.day += 1;
    state.timeMinutes = HRD.CONFIG.WORK_START_HOUR * 60 - 10;
    state.dayPhase = "arriving";
    state.closingTimer = 0;

    const morningQuotes = ["Selamat pagi!", "Semangat hari baru!", "Pagi semua!", "Kopi dulu yuk pagi ini.", "Siap fokus!"];
    let arriveIdx = 0;
    const scheduleArrival = function (ch, customMsg) {
      if (!ch || ch.onLeave) return;
      const msg = customMsg || morningQuotes[arriveIdx % morningQuotes.length];
      queueMorningArrival(ch, 0.25 + arriveIdx * 0.52, msg, getHomeSpotForChar(ch));
      arriveIdx += 1;
    };

    state.employees.forEach(function (emp) {
      emp.coachedToday = false;
      if (emp.pendingLeave) {
        emp.onLeave = true;
        emp.pendingLeave = false;
      }
      if (emp.onLeave) {
        emp.leaveDaysLeft -= 1;
        if (emp.leaveDaysLeft <= 0) {
          emp.onLeave = false;
          emp.energy = 100;
          emp.mood = clamp(emp.mood + 16, 0, 100);
          emp.loyalty = clamp(emp.loyalty + 8, 0, 100);
          scheduleArrival(emp, "Kembali masuk segar habis cuti!");
          addLog(emp.name + " kembali masuk kerja setelah cuti melalui Pintu Resepsionis.", "info");
        } else {
          emp.commuteState = "away";
        }
      } else {
        emp.energy = clamp(emp.energy + 42, 40, 100);
        scheduleArrival(emp);
      }
    });
    scheduleArrival(state.director, "Selamat pagi, tim!");
    scheduleArrival(state.hrManager, "Pagi! Mari cek target hari ini.");
    state.candidates.filter(function (c) { return !c.leaving; }).forEach(function (c) {
      scheduleArrival(c, "Permisi, hadir kembali untuk interview.");
    });

    (state.branches || []).forEach(function (br) {
      let bIdx = 0;
      getAllBranchActiveChars(br).forEach(function (ch) {
        queueMorningArrival(ch, 0.3 + bIdx * 0.5, morningQuotes[bIdx % morningQuotes.length], getHomeSpotForChar(ch));
        bIdx += 1;
      });
    });

    // Check mission deadline expiration
    if (state.activeMission && !state.activeMission.completed && state.day > state.activeMission.deadlineDay) {
      state.reputation = clamp(state.reputation - 5, 0, 100);
      addLog("Tenggat misi Direktur '" + state.activeMission.title + "' terlewat! Reputasi -5. Pak Hendra memberi target baru.", "danger");
      HRD.Audio.playDrama();
      advanceNextMission(false);
    }

    recalcCompanyMetrics();
    HRD.Storage.autoSave(state);
    emit("dayChanged", state);
  }

  // ================= RECRUITMENT & INTERACTIVE INTERVIEW =================
  function getWaitingSeatForCandidate() {
    const used = new Set(state.candidates.map(function (c) { return c.waitingSeatIdx; }));
    for (let i = 0; i < HRD.CONFIG.SPOTS.waitingSeats.length; i++) {
      if (!used.has(i)) return i;
    }
    return 0;
  }

  function postJob(roleId, channelId, faceTheme) {
    const role = HRD.CONFIG.ROLES.find(function (r) { return r.id === roleId; });
    const channel = HRD.CONFIG.JOB_CHANNELS.find(function (c) { return c.id === channelId; });
    if (!role || !channel) return { ok: false, msg: "Posisi atau kanal tidak valid." };
    if (role.minStage > state.stage) return { ok: false, msg: "Posisi ini belum terbuka pada tahap kantor saat ini." };
    if ((channel.minCareer || 1) > getCareerLevel()) {
      return { ok: false, msg: "Kanal " + channel.name + " terbuka pada jabatan " + getCareerObj(channel.minCareer).title + "!" };
    }
    if (state.candidates.length >= 6) return { ok: false, msg: "Ruang tunggu kandidat penuh (maks. 6 kandidat aktif)." };

    const discount = hasUpgrade("smart_hr_archive") ? 0.85 : 1.0;
    const cost = Math.round(channel.cost * discount);
    if (state.hrBudget < cost) {
      return { ok: false, msg: "Anggaran HR tidak mencukupi (" + formatIDR(cost) + ")." };
    }

    recordFinance("Rekrutmen", "Pasang Lowongan " + role.title + " (" + channel.name + ")", -cost, "hr");

    const lobbyBonus = hasUpgrade("glass_lobby") ? 8 : 0;
    const spawnCount = Math.min(channel.candidateCount, 6 - state.candidates.length);
    const spawned = [];

    for (let i = 0; i < spawnCount; i++) {
      const cand = HRD.Character.createCandidate(roleId, channel.qualityBonus + lobbyBonus, state.reputation, faceTheme);
      cand.arrivedDay = state.day;
      const seatIdx = getWaitingSeatForCandidate();
      cand.waitingSeatIdx = seatIdx;
      const seat = HRD.CONFIG.SPOTS.waitingSeats[seatIdx];
      // Start at Reception entrance and walk naturally to Waiting Room sofa!
      cand.x = HRD.CONFIG.SPOTS.entrance.x + (i % 2);
      cand.y = HRD.CONFIG.SPOTS.entrance.y;
      cand.activity = "waiting";
      HRD.Character.moveTo(cand, seat.x, seat.y, seat.facing);
      HRD.Character.say(cand, "Permisi, saya pelamar posisi " + role.title + ".", 3.4);
      state.candidates.push(cand);
      spawned.push(cand);
    }

    HRD.Audio.playNotify();
    addLog(spawned.length + " kandidat untuk posisi " + role.title + " tiba di Waiting Room.", "teal");
    emit("stateChanged", state);
    return { ok: true, count: spawned.length, cost: cost };
  }

  function startInterview(candidateId) {
    const cand = state.candidates.find(function (c) { return c.id === candidateId && !c.leaving; });
    if (!cand) return { ok: false, msg: "Kandidat tidak ditemukan." };

    // Release any previous interview cleanly first
    if (state.activeInterviewId && state.activeInterviewId !== candidateId) {
      endInterviewSession(false);
    }

    state.activeInterviewId = cand.id;
    cand.inInterview = true;
    cand.path = [];
    cand.x = HRD.CONFIG.SPOTS.interviewCandidate.x;
    cand.y = HRD.CONFIG.SPOTS.interviewCandidate.y;
    cand.facing = HRD.CONFIG.SPOTS.interviewCandidate.facing;
    cand.pose = "interviewing";

    state.hrManager.inInterview = true;
    state.hrManager.path = [];
    state.hrManager.x = HRD.CONFIG.SPOTS.interviewHR.x;
    state.hrManager.y = HRD.CONFIG.SPOTS.interviewHR.y;
    state.hrManager.facing = HRD.CONFIG.SPOTS.interviewHR.facing;
    state.hrManager.pose = "interviewing";

    HRD.Audio.playDoor();
    HRD.Renderer.focusRoom("interview");
    emit("stateChanged", state);
    return { ok: true, candidate: cand };
  }

  function askInterviewQuestion(candidateId, questionId) {
    const cand = state.candidates.find(function (c) { return c.id === candidateId; });
    const q = HRD.DATA.INTERVIEW_QUESTIONS.find(function (item) { return item.id === questionId; });
    if (!cand || !q) return null;
    if (cand.askedQuestions.indexOf(questionId) !== -1) return null;

    const resp = q.responses[cand.archetypeId] || q.responses.honest_solid;
    cand.askedQuestions.push(questionId);
    cand.interviewed = true;
    cand.interviewScore += resp.score;
    addCareerXP(8, "Wawancara");

    let extraNote = resp.note;
    let flag = resp.flag;
    if (!cand.honest && q.detectsFraud) {
      cand.detectedRedFlags += 1;
      flag = "red";
    } else if (!cand.honest && hasUpgrade("smart_hr_archive")) {
      extraNote += " [HRIS Alert: Riwayat pengalaman di CV perlu diwaspadai.]";
    }
    if (flag === "green") cand.detectedGreenFlags += 1;

    const entry = {
      category: q.category,
      question: q.question,
      answer: resp.text,
      score: resp.score,
      flag: flag,
      note: extraNote
    };
    cand.interviewLog.push(entry);

    HRD.Audio.playChat();
    HRD.Character.say(cand, resp.text.slice(0, 32) + "...", 2.8);
    emit("stateChanged", state);
    return entry;
  }

  function getInterviewRecommendation(cand) {
    if (!cand) return { score: 0, label: "Belum Diwawancara", badge: "pill-navy" };
    if (cand.askedQuestions.length === 0) {
      return { score: 0, label: "Ajukan min. 3 pertanyaan untuk penilaian akurat", badge: "pill-navy" };
    }
    const avgQ = cand.interviewScore / cand.askedQuestions.length; // ~3 to 24
    const normalizedQ = clamp(Math.round((avgQ / 22) * 100), 10, 100);
    const redPenalty = cand.detectedRedFlags * 22;
    const finalScore = clamp(Math.round(normalizedQ * 0.72 + cand.claimedSkill * 0.28 - redPenalty), 5, 99);

    if (cand.detectedRedFlags > 0 || finalScore < 52) {
      return { score: finalScore, label: "Tidak Direkomendasikan (Risiko Tinggi)", badge: "pill-danger" };
    }
    if (finalScore >= 78) {
      return { score: finalScore, label: "Sangat Direkomendasikan", badge: "pill-sage" };
    }
    return { score: finalScore, label: "Layak Dipertimbangkan", badge: "pill-warn" };
  }

  function endInterviewSession(returnToWaiting) {
    if (state.activeInterviewId) {
      const cand = state.candidates.find(function (c) { return c.id === state.activeInterviewId; });
      if (cand) {
        cand.inInterview = false;
        if (returnToWaiting && !cand.leaving) {
          const seat = HRD.CONFIG.SPOTS.waitingSeats[cand.waitingSeatIdx] || HRD.CONFIG.SPOTS.waitingSeats[0];
          cand.activity = "waiting";
          HRD.Character.moveTo(cand, seat.x, seat.y, seat.facing);
        }
      }
      state.activeInterviewId = null;
    }

    if (state.hrManager) {
      state.hrManager.inInterview = false;
      const hd = HRD.CONFIG.SPOTS.hrDesk;
      state.hrManager.activity = "working";
      HRD.Character.moveTo(state.hrManager, hd.seatX, hd.seatY, hd.facing);
    }
  }

  function hireCandidate(candidateId, offeredSalary, workstationId) {
    const idx = state.candidates.findIndex(function (c) { return c.id === candidateId; });
    if (idx === -1) return { ok: false, msg: "Kandidat tidak ditemukan." };
    const cand = state.candidates[idx];

    const stageObj = getStageObj();
    if (state.employees.length >= stageObj.maxEmployees) {
      return { ok: false, msg: "Kapasitas karyawan penuh (" + stageObj.maxEmployees + "). Ekspansi kantor dulu!" };
    }

    const freeWs = getFreeWorkstations();
    const chosenWs = freeWs.find(function (w) { return w.id === workstationId; }) || freeWs[0];
    if (!chosenWs) {
      return { ok: false, msg: "Tidak ada meja kerja (workstation) kosong! Ekspansi kantor terlebih dahulu." };
    }

    // Check salary negotiation fairness
    const salary = Math.max(3500000, Math.round(offeredSalary || cand.expectedSalary));
    const ratio = salary / cand.expectedSalary;
    if (ratio < 0.85) {
      return { ok: false, msg: cand.name + " menolak penawaran gaji karena terlalu jauh di bawah ekspektasi (" + formatIDR(cand.expectedSalary) + ")." };
    }

    // End interview cleanly BEFORE removing candidate
    if (state.activeInterviewId === cand.id) {
      endInterviewSession(false);
    }

    // Remove from candidates list -> ZERO duplicate sprites!
    state.candidates.splice(idx, 1);

    const startMood = ratio >= 1.0 ? 84 : 74;
    const emp = HRD.Character.createEmployeeFromRole(cand.roleId, chosenWs.id, 0, {
      name: cand.name,
      age: cand.age,
      gender: cand.gender,
      personality: cand.personality,
      skill: cand.realSkill,
      experience: cand.realExp,
      salary: salary,
      mood: startMood,
      energy: 92,
      loyalty: cand.loyaltyBase,
      honest: cand.honest,
      growthBonus: cand.growthBonus,
      appearance: cand.appearance,
      history: ["Diterima melalui seleksi HRD pada Hari " + state.day + " (Gaji " + formatIDR(salary) + ")"]
    });

    // Walk seamlessly from Interview Room / Waiting Room to new Workstation!
    emp.x = cand.x;
    emp.y = cand.y;
    emp.activity = "working";
    emp.celebrateTimer = 2.6;
    HRD.Character.moveTo(emp, chosenWs.seatX, chosenWs.seatY, chosenWs.facing);
    HRD.Character.say(emp, "Terima kasih! Siap berkontribusi!", 3.6);

    // Initialize neutral-friendly relationships with existing team
    state.employees.forEach(function (other) {
      emp.relationships[other.id] = 55;
      other.relationships[emp.id] = 55;
    });

    state.employees.push(emp);
    state.stats.totalHired += 1;
    if (emp.honest) {
      state.stats.honestHired += 1;
      state.reputation = clamp(state.reputation + 2, 0, 100);
    } else {
      state.stats.dishonestHired += 1;
      addLog("Peringatan: " + emp.name + " mulai bekerja, namun beberapa data CV-nya tampak janggal...", "warn");
    }

    // Check mission: hire_honest_role
    if (state.activeMission && state.activeMission.type === "hire_honest_role") {
      if (emp.roleId === state.activeMission.targetRole && emp.honest) {
        state.activeMission.progress += 1;
      } else if (emp.roleId === state.activeMission.targetRole && !emp.honest) {
        addLog("Pak Hendra kecewa: Admin HR yang direkrut ternyata memanipulasi CV! Misi belum terpenuhi.", "danger");
      }
    }

    addCareerXP(emp.honest ? 80 : -30, emp.honest ? "Rekrutmen Jujur" : "Salah Rekrut");
    HRD.Audio.playHire();
    fxText(emp.x, emp.y, "BERGABUNG!", "#5EC17E");
    fxConfetti(emp.x, emp.y, 20);
    addLog(emp.name + " resmi bergabung sebagai " + emp.roleTitle + " di " + chosenWs.label + ".", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true, employee: emp };
  }

  function rejectCandidate(candidateId) {
    const cand = state.candidates.find(function (c) { return c.id === candidateId; });
    if (!cand) return false;
    if (state.activeInterviewId === cand.id) {
      endInterviewSession(false);
    }
    cand.inInterview = false;
    cand.leaving = true;
    cand.activity = "idle";
    HRD.Character.say(cand, "Baik, terima kasih atas kesempatannya.", 2.6);
    HRD.Character.moveTo(cand, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
    addLog("Lamaran " + cand.name + " telah ditolak secara sopan.", "info");
    emit("stateChanged", state);
    return true;
  }

  // ================= EMPLOYEE MANAGEMENT ACTIONS =================
  function coachEmployee(empId) {
    const emp = state.employees.find(function (e) { return e.id === empId; });
    if (!emp || emp.onLeave) return { ok: false, msg: "Karyawan sedang tidak aktif." };
    if (emp.coachedToday) return { ok: false, msg: emp.name + " sudah menerima sesi coaching hari ini." };

    emp.coachedToday = true;
    const gain = emp.growthBonus ? 7 : 4;
    emp.skill = clamp(emp.skill + gain, 1, 99);
    emp.mood = clamp(emp.mood + 7, 0, 100);
    emp.loyalty = clamp(emp.loyalty + 6, 0, 100);
    emp.history.unshift("Hari " + state.day + ": Mengikuti sesi Coaching HRD (Skill +" + gain + ")");
    HRD.Character.say(emp, "Masukan yang sangat membantu, terima kasih!", 3.2);
    addCareerXP(25, "Coaching");
    HRD.Audio.playNotify();
    fxText(emp.x, emp.y, "Skill +" + gain + " • Mood +7", "#6CD3B8");
    addLog("Sesi Coaching untuk " + emp.name + " berhasil (Skill +" + gain + ", Mood +7).", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true };
  }

  function reprimandEmployee(empId) {
    if (getCareerLevel() < 2) return { ok: false, msg: "Teguran SP formal membutuhkan jabatan minimal Staf HR (Lv.2)." };
    const emp = state.employees.find(function (e) { return e.id === empId; });
    if (!emp || emp.onLeave) return { ok: false, msg: "Karyawan sedang tidak aktif." };

    emp.warnings += 1;
    emp.mood = clamp(emp.mood - 12, 5, 100);
    emp.loyalty = clamp(emp.loyalty - 9, 5, 100);
    emp.skill = clamp(emp.skill + 2, 1, 99);
    emp.dramaPose = "sad";
    emp.dramaTimer = 4.5;
    emp.history.unshift("Hari " + state.day + ": Menerima Teguran Formal (SP" + emp.warnings + ")");
    HRD.Character.say(emp, "Baik, saya akan perbaiki kinerja saya...", 3.4);
    addCareerXP(18, "Penegakan Disiplin");
    HRD.Audio.playDrama();
    fxText(emp.x, emp.y, "SP" + emp.warnings + " • Mood -12", "#F28B82");
    addLog("Teguran formal (SP" + emp.warnings + ") diberikan kepada " + emp.name + ".", "warn");
    recalcCompanyMetrics();
    emit("stateChanged", state);
    return { ok: true };
  }

  function giveBonus(empId, amount) {
    if (getCareerLevel() < 2) return { ok: false, msg: "Pemberian bonus kinerja membutuhkan jabatan minimal Staf HR (Lv.2)." };
    const emp = state.employees.find(function (e) { return e.id === empId; });
    const bonus = amount || 1500000;
    if (!emp) return { ok: false, msg: "Karyawan tidak ditemukan." };
    if (state.hrBudget < bonus) return { ok: false, msg: "Anggaran HR tidak cukup untuk bonus " + formatIDR(bonus) + "." };

    recordFinance("Bonus", "Bonus Kinerja untuk " + emp.name, -bonus, "hr");
    emp.mood = clamp(emp.mood + 18, 0, 100);
    emp.loyalty = clamp(emp.loyalty + 15, 0, 100);
    emp.celebrateTimer = 3.5;
    emp.history.unshift("Hari " + state.day + ": Menerima Bonus " + formatIDR(bonus));
    HRD.Character.say(emp, "Wah terima kasih atas apresiasinya!", 3.5);
    HRD.Audio.playHire();
    addCareerXP(15, "Apresiasi Bonus");
    fxText(emp.x, emp.y, "Bonus! Mood +18", "#F4CE74");
    fxConfetti(emp.x, emp.y, 14);
    addLog("Bonus " + formatIDR(bonus) + " diberikan kepada " + emp.name + ".", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true };
  }

  function promoteEmployee(empId) {
    if (getCareerLevel() < 3) return { ok: false, msg: "Promosi karyawan membutuhkan jabatan minimal Supervisor HR (Lv.3)." };
    const emp = state.employees.find(function (e) { return e.id === empId; });
    if (!emp) return { ok: false, msg: "Karyawan tidak ditemukan." };
    if (emp.level >= 4) return { ok: false, msg: emp.name + " sudah berada pada tingkat jabatan tertinggi." };
    if (emp.skill < 68) return { ok: false, msg: "Skill minimal 68 diperlukan untuk promosi (saat ini " + emp.skill + ")." };

    emp.level += 1;
    emp.salary = Math.round((emp.salary * 1.15) / 100000) * 100000;
    emp.mood = clamp(emp.mood + 20, 0, 100);
    emp.loyalty = clamp(emp.loyalty + 20, 0, 100);
    emp.celebrateTimer = 4.0;
    state.stats.promotions += 1;
    state.reputation = clamp(state.reputation + 2, 0, 100);
    emp.history.unshift("Hari " + state.day + ": Dipromosikan ke Level " + emp.level + " (Gaji " + formatIDR(emp.salary) + ")");
    HRD.Character.say(emp, "Saya bangga bisa naik jabatan! Terima kasih!", 4.0);
    HRD.Audio.playHire();
    addCareerXP(55, "Promosi Karyawan");
    fxText(emp.x, emp.y, "PROMOSI Lv." + emp.level + "!", "#F4CE74");
    fxConfetti(emp.x, emp.y, 26);
    addLog(emp.name + " resmi dipromosikan ke Level " + emp.level + "!", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true };
  }

  function setWorkload(empId, workload) {
    const emp = state.employees.find(function (e) { return e.id === empId; });
    if (!emp) return false;
    emp.workload = workload;
    recalcCompanyMetrics();
    addLog("Jadwal kerja " + emp.name + " diubah menjadi: " + workload.toUpperCase() + ".", "info");
    emit("stateChanged", state);
    return true;
  }

  function reassignWorkstation(empId, wsId) {
    const emp = state.employees.find(function (e) { return e.id === empId; });
    const free = getFreeWorkstations().find(function (w) { return w.id === wsId; });
    if (!emp || !free) return { ok: false, msg: "Meja kerja tidak tersedia." };
    emp.workstationId = free.id;
    emp.activity = "working";
    HRD.Character.moveTo(emp, free.seatX, free.seatY, free.facing);
    addLog(emp.name + " dipindahkan ke " + free.label + ".", "info");
    emit("stateChanged", state);
    return { ok: true };
  }

  function handleLeave(empId, approve) {
    const emp = state.employees.find(function (e) { return e.id === empId; });
    if (!emp) return false;
    emp.leaveRequested = false;
    if (approve) {
      emp.pendingLeave = true;
      emp.leaveDaysLeft = 1;
      emp.mood = clamp(emp.mood + 10, 0, 100);
      emp.loyalty = clamp(emp.loyalty + 10, 0, 100);
      emp.history.unshift("Hari " + state.day + ": Pengajuan cuti disetujui HRD.");
      sendCharOutReceptionDoor(emp, "Izin cuti disetujui, pamit pulang dulu!", 0);
      addLog("Cuti " + emp.name + " disetujui — berjalan keluar melalui Pintu Resepsionis.", "teal");
    } else {
      emp.mood = clamp(emp.mood - 14, 5, 100);
      emp.loyalty = clamp(emp.loyalty - 10, 5, 100);
      emp.dramaPose = "sad";
      emp.dramaTimer = 4;
      emp.history.unshift("Hari " + state.day + ": Pengajuan cuti ditolak.");
      addLog("Pengajuan cuti " + emp.name + " ditolak. Mood menurun.", "warn");
    }
    recalcCompanyMetrics();
    emit("stateChanged", state);
    return true;
  }

  function dismissEmployee(empId, reason) {
    const idx = state.employees.findIndex(function (e) { return e.id === empId; });
    if (idx === -1) return false;
    const emp = state.employees[idx];
    state.employees.splice(idx, 1);
    state.stats.resignations += 1;
    if (!Array.isArray(state.departingChars)) state.departingChars = [];
    const ghost = Object.assign({}, emp, {
      id: emp.id + "_exit",
      onLeave: false, pendingLeave: false, leaving: true,
      commuteState: "leaving", departTimer: 0,
      dramaPose: reason === "fire" ? "sad" : null,
      dramaTimer: reason === "fire" ? 12 : 0
    });
    HRD.Character.say(ghost, reason === "fire" ? "Baik, saya bereskan barang & pamit..." : "Terima kasih atas kesempatannya, pamit!", 3.8);
    HRD.Character.moveTo(ghost, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
    state.departingChars.push(ghost);
    if (reason === "fire") {
      state.reputation = clamp(state.reputation - 4, 0, 100);
      addLog(emp.name + " diberhentikan dari perusahaan. Reputasi -4.", "danger");
    } else {
      addLog(emp.name + " resmi mengundurkan diri dari perusahaan.", "warn");
    }
    recalcCompanyMetrics();
    emit("stateChanged", state);
    return true;
  }

  // ================= TRAINING PROGRAM =================
  function runTraining(trainingId, employeeIds) {
    if (getCareerLevel() < 2) return { ok: false, msg: "Penyelenggaraan pelatihan membutuhkan jabatan minimal Staf HR (Lv.2)." };
    const tr = HRD.DATA.TRAININGS.find(function (t) { return t.id === trainingId; });
    if (!tr) return { ok: false, msg: "Program pelatihan tidak ditemukan." };
    const participants = state.employees.filter(function (e) {
      return employeeIds.indexOf(e.id) !== -1 && !e.onLeave;
    });
    if (participants.length === 0) return { ok: false, msg: "Pilih minimal 1 karyawan aktif." };

    const totalCost = Math.round(tr.cost * (0.65 + participants.length * 0.35));
    if (state.hrBudget < totalCost) {
      return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(totalCost) + ")." };
    }

    recordFinance("Pelatihan", tr.name + " (" + participants.length + " peserta)", -totalCost, "hr");
    state.reputation = clamp(state.reputation + (tr.repGain || 1), 0, 100);

    participants.forEach(function (emp, idx) {
      emp.skill = clamp(emp.skill + tr.skillGain, 1, 99);
      emp.mood = clamp(emp.mood + tr.moodGain, 0, 100);
      if (tr.energyGain) emp.energy = clamp(emp.energy + tr.energyGain, 0, 100);
      emp.trainedCount += 1;
      emp.celebrateTimer = 2.6;
      emp.history.unshift("Hari " + state.day + ": Menyelesaikan " + tr.name + " (Skill +" + tr.skillGain + ")");

      // Walk participants to Meeting Room for visible training session!
      const ms = HRD.CONFIG.SPOTS.meetingSeats[idx % HRD.CONFIG.SPOTS.meetingSeats.length];
      emp.activity = "meeting";
      HRD.Character.moveTo(emp, ms.x, ms.y, ms.facing);
      HRD.Character.say(emp, "Materi pelatihannya sangat berguna!", 3.4);
      fxText(emp.x, emp.y, "Skill +" + tr.skillGain, "#6CD3B8");

      if (tr.relGain) {
        participants.forEach(function (other) {
          if (other.id !== emp.id) {
            emp.relationships[other.id] = clamp((emp.relationships[other.id] || 55) + tr.relGain, 0, 100);
          }
        });
      }
    });

    state.stats.totalTrained += participants.length;
    addCareerXP(participants.length * 20, "Pelatihan Tim");
    if (state.activeMission && state.activeMission.type === "train_count") {
      state.activeMission.progress += participants.length;
    }

    HRD.Audio.playHire();
    addLog("Pelatihan '" + tr.name + "' sukses diikuti " + participants.length + " karyawan!", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true, cost: totalCost, count: participants.length };
  }

  // ================= WORKPLACE DRAMA ENGINE =================
  function triggerRandomDrama() {
    const activeEmps = state.employees.filter(function (e) { return !e.onLeave; });
    if (activeEmps.length === 0) return;

    const pool = HRD.DATA.DRAMAS.filter(function (d) {
      if (d.needsTwo && activeEmps.length < 2) return false;
      return state.recentDramaIds.indexOf(d.id) === -1;
    });
    const list = pool.length > 0 ? pool : HRD.DATA.DRAMAS.filter(function (d) { return !d.needsTwo || activeEmps.length >= 2; });
    const tpl = list[Math.floor(Math.random() * list.length)];

    const shuffled = activeEmps.slice().sort(function () { return Math.random() - 0.5; });
    const emp1 = shuffled[0];
    const emp2 = shuffled[1] || shuffled[0];

    const replaceNames = function (txt) {
      return txt.replace(/\{emp1\}/g, emp1.name).replace(/\{emp2\}/g, emp2.name);
    };

    const dramaInstance = {
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      desc: replaceNames(tpl.desc),
      emp1Id: emp1.id,
      emp2Id: tpl.needsTwo ? emp2.id : null,
      choices: tpl.choices.map(function (ch) {
        return {
          label: replaceNames(ch.label),
          hint: replaceNames(ch.hint),
          effects: ch.effects,
          result: replaceNames(ch.result)
        };
      })
    };

    state.activeDrama = dramaInstance;
    state.recentDramaIds.push(tpl.id);
    if (state.recentDramaIds.length > 5) state.recentDramaIds.shift();
    state.dramaCooldownHours = 5;

    // Visual Pose Reaction on Office Map!
    emp1.dramaPose = tpl.id === "drama_star_performer" ? "reacting" : "angry";
    emp1.dramaTimer = 18;
    HRD.Character.say(emp1, tpl.id === "drama_star_performer" ? "Ada kabar hebat dari klien!" : "HRD, kita perlu bicara!", 4.5);
    if (tpl.needsTwo && emp2) {
      emp2.dramaPose = "angry";
      emp2.dramaTimer = 18;
      HRD.Character.say(emp2, "Bukan salah saya dong!", 4.5);
    }

    HRD.Audio.playDrama();
    addLog("DRAMA KANTOR: " + dramaInstance.title + " — butuh keputusan HRD!", "danger");
    emit("dramaTriggered", dramaInstance);
  }

  function triggerResignDrama(emp) {
    const tpl = HRD.DATA.DRAMAS.find(function (d) { return d.id === "drama_resign_threat"; });
    if (!tpl) return;
    const replaceNames = function (txt) { return txt.replace(/\{emp1\}/g, emp.name); };
    state.activeDrama = {
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      desc: replaceNames(tpl.desc),
      emp1Id: emp.id,
      emp2Id: null,
      choices: tpl.choices.map(function (ch) {
        return { label: replaceNames(ch.label), hint: replaceNames(ch.hint), effects: ch.effects, result: replaceNames(ch.result) };
      })
    };
    emp.dramaPose = "sad";
    emp.dramaTimer = 18;
    HRD.Character.say(emp, "Saya sedang mempertimbangkan resign...", 4.5);
    HRD.Audio.playDrama();
    emit("dramaTriggered", state.activeDrama);
  }

  function resolveDrama(choiceIdx) {
    if (!state.activeDrama) return { ok: false, msg: "Tidak ada drama aktif." };
    const drama = state.activeDrama;
    const ch = drama.choices[choiceIdx];
    if (!ch) return { ok: false, msg: "Pilihan tidak valid." };

    const ef = ch.effects || {};
    if (ef.hrBudget && ef.hrBudget < 0 && state.hrBudget < Math.abs(ef.hrBudget)) {
      return { ok: false, msg: "Anggaran HR tidak cukup untuk opsi ini (" + formatIDR(Math.abs(ef.hrBudget)) + ")." };
    }

    const emp1 = state.employees.find(function (e) { return e.id === drama.emp1Id; });
    const emp2 = drama.emp2Id ? state.employees.find(function (e) { return e.id === drama.emp2Id; }) : null;

    if (ef.hrBudget) recordFinance("Penanganan HR", drama.title, ef.hrBudget, "hr");
    if (ef.cash) recordFinance("Denda / Risiko", drama.title, ef.cash, "cash");
    if (ef.rep) state.reputation = clamp(state.reputation + ef.rep, 0, 100);

    if (emp1) {
      emp1.dramaPose = null;
      emp1.dramaTimer = 0;
      if (ef.mood1) emp1.mood = clamp(emp1.mood + ef.mood1, 5, 100);
      if (ef.loyalty1) emp1.loyalty = clamp(emp1.loyalty + ef.loyalty1, 5, 100);
      if (ef.energy1) emp1.energy = clamp(emp1.energy + ef.energy1, 5, 100);
      if (ef.skill1) emp1.skill = clamp(emp1.skill + ef.skill1, 1, 99);
      if (ef.celebrate1) emp1.celebrateTimer = 3.6;
      if (ef.promote1 && emp1.level < 4) {
        emp1.level += 1;
        emp1.salary = Math.round((emp1.salary * 1.15) / 100000) * 100000;
        state.stats.promotions += 1;
      }
      if (ef.resign1) {
        dismissEmployee(emp1.id, "resign");
      }
    }

    if (emp2) {
      emp2.dramaPose = null;
      emp2.dramaTimer = 0;
      if (ef.mood2) emp2.mood = clamp(emp2.mood + ef.mood2, 5, 100);
      if (ef.rel && emp1) {
        emp1.relationships[emp2.id] = clamp((emp1.relationships[emp2.id] || 55) + ef.rel, 0, 100);
        emp2.relationships[emp1.id] = clamp((emp2.relationships[emp1.id] || 55) + ef.rel, 0, 100);
      }
    }

    if (ef.allMood) {
      state.employees.forEach(function (e) {
        e.mood = clamp(e.mood + ef.allMood, 5, 100);
      });
    }
    if (ef.prod) {
      state.employees.forEach(function (e) {
        e.energy = clamp(e.energy + Math.round(ef.prod * 0.6), 5, 100);
      });
    }

    if (emp1) fxText(emp1.x, emp1.y, "Konflik Selesai!", "#5EC17E");
    state.stats.dramasResolved += 1;
    if (state.activeMission && state.activeMission.type === "resolve_dramas" && !state.activeMission.completed) {
      state.activeMission.progress = (state.activeMission.progress || 0) + 1;
    }
    addCareerXP(45, "Drama Diselesaikan");
    state.activeDrama = null;
    addLog("Drama '" + drama.title + "' diselesaikan: " + ch.result, "teal");
    HRD.Audio.playNotify();
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true, resultText: ch.result };
  }

  // ================= DIRECTOR MISSIONS & EVALUATIONS =================
  function checkMissionProgress() {
    if (checkingMission || !state) return;
    const m = state.activeMission;
    if (!m || m.completed) return;

    checkingMission = true;
    try {
      if (m.type === "reach_productivity") {
        m.progress = state.avgProductivity;
      } else if (m.type === "reach_stage") {
        m.progress = state.stage;
      } else if (m.type === "morale_and_rep") {
        m.progress = (state.avgMorale >= m.targetMorale && state.reputation >= m.targetRep) ? 1 : 0;
      }

      if (m.progress >= m.target) {
        m.completed = true;
        recordFinance("Bonus Misi Direktur", "Hadiah Target: " + m.title, m.rewardHrBudget, "hr");
        state.reputation = clamp(state.reputation + m.rewardRep, 0, 100);
        state.director.celebrateTimer = 3.5;
        HRD.Character.say(state.director, "Kerja luar biasa, HRD Manager!", 4.2);
        addCareerXP(120, "Misi Direktur");
        fxText(state.director.x, state.director.y, "TARGET TERCAPAI!", "#F4CE74");
        fxConfetti(state.director.x, state.director.y, 28);
        state.completedMissions.push({
          title: m.title,
          completedDay: state.day,
          rewardHrBudget: m.rewardHrBudget
        });
        HRD.Audio.playHire();
        addLog("TARGET DIREKTUR TERCAPAI: " + m.title + " (Anggaran HR +" + formatIDR(m.rewardHrBudget) + ", Rep +" + m.rewardRep + ")", "teal");
        const completedCopy = Object.assign({}, m);
        advanceNextMission(true);
        emit("missionCompleted", completedCopy);
      }
    } finally {
      checkingMission = false;
    }
  }

  function advanceNextMission(wasSuccess) {
    state.missionIndex += 1;
    if (state.missionIndex < HRD.DATA.MISSIONS.length) {
      const nextTpl = HRD.DATA.MISSIONS[state.missionIndex];
      state.activeMission = Object.assign({}, nextTpl, {
        startDay: state.day,
        deadlineDay: state.day + nextTpl.deadlineDays,
        progress: 0,
        completed: false
      });
    } else {
      const pool = [];
      const targetProd = clamp(78 + (state.stage * 2), 82, 90);
      pool.push({
        id: "m_sustain_prod_" + state.day,
        title: "Pertahankan Produktivitas Minimal " + targetProd + "% (3 Hari)",
        desc: "Jaga rata-rata produktivitas kantor minimal " + targetProd + "% pada akhir hari selama 3 hari kerja. Progres bertambah setiap jam pulang 17:00!",
        type: "sustain_productivity",
        threshold: targetProd,
        target: 3,
        unit: "hari",
        deadlineDays: 6,
        rewardHrBudget: 12000000,
        rewardRep: 3,
        directorQuote: "Konsistensi adalah kunci! Pertahankan produktivitas minimal " + targetProd + "% selama 3 hari kerja."
      });
      pool.push({
        id: "m_train_rot_" + state.day,
        title: "Latih 4 Karyawan pada Periode Ini",
        desc: "Jalankan program pelatihan di menu Pelatihan untuk meningkatkan kompetensi 4 peserta aktif.",
        type: "train_count",
        target: 4,
        unit: "peserta",
        deadlineDays: 6,
        rewardHrBudget: 11000000,
        rewardRep: 3,
        directorQuote: "Terus perbarui kemampuan tim kita melalui program pelatihan terarah!"
      });
      pool.push({
        id: "m_sustain_morale_" + state.day,
        title: "Jaga Moral ≥ 78% & Reputasi ≥ " + Math.min(92, 74 + state.stage * 3) + " (3 Hari)",
        desc: "Pastikan moral tim dan reputasi perusahaan bertahan tinggi selama 3 hari kerja berturut-turut saat tutup kantor.",
        type: "sustain_morale_rep",
        targetMorale: 78,
        targetRep: Math.min(92, 74 + state.stage * 3),
        target: 3,
        unit: "hari",
        deadlineDays: 6,
        rewardHrBudget: 12500000,
        rewardRep: 3,
        directorQuote: "Budaya kerja sehat menjaga performa jangka panjang. Pertahankan moral dan reputasi selama 3 hari!"
      });
      pool.push({
        id: "m_drama_rot_" + state.day,
        title: "Selesaikan 2 Kasus Drama Kantor",
        desc: "Tangani 2 skenario dinamika/drama kantor secara profesional saat muncul di kantor.",
        type: "resolve_dramas",
        target: 2,
        unit: "kasus",
        deadlineDays: 8,
        rewardHrBudget: 10000000,
        rewardRep: 3,
        directorQuote: "Dinamika tim selalu muncul. Selesaikan 2 situasi kantor dengan bijaksana!"
      });
      if ((state.branches || []).length > 0) {
        pool.push({
          id: "m_sustain_branch_" + state.day,
          title: "Jaga Kesehatan Rata-rata Cabang ≥ 75% (3 Hari)",
          desc: "Awasi cabang dan perusahaan anak agar rata-rata kesehatannya bertahan di atas 75% selama 3 hari kerja.",
          type: "sustain_branch_health",
          threshold: 75,
          target: 3,
          unit: "hari",
          deadlineDays: 6,
          rewardHrBudget: 14000000,
          rewardRep: 4,
          directorQuote: "Kunjungi kantor cabang secara berkala dan pastikan kesehatannya prima selama 3 hari!"
        });
      }
      const curIdx = (state.endlessMissionCursor || 0) % pool.length;
      state.endlessMissionCursor = curIdx + 1;
      const picked = pool[curIdx];
      state.activeMission = Object.assign({}, picked, {
        startDay: state.day,
        deadlineDay: state.day + picked.deadlineDays,
        progress: 0,
        lastCheckedDay: 0,
        completed: false
      });
    }
    emit("stateChanged", state);
  }

  function runDirectorEvaluation() {
    recalcCompanyMetrics();
    const score = Math.round(
      state.avgProductivity * 0.38 +
      state.avgMorale * 0.30 +
      state.reputation * 0.32 -
      state.stats.dishonestHired * 6
    );
    let grade = "B";
    let bonusBudget = 4000000;
    let feedback = "Kinerja HRD stabil. Tingkatkan terus kualitas rekrutmen dan efisiensi pelatihan.";
    if (score >= 86) {
      grade = "S";
      bonusBudget = 12000000;
      feedback = "Luar biasa! Budaya kantor, produktivitas, dan reputasi perusahaan berada di level terbaik.";
    } else if (score >= 76) {
      grade = "A";
      bonusBudget = 8000000;
      feedback = "Sangat baik! Tim bekerja produktif dengan moral tinggi. Pertahankan momentum ini.";
    } else if (score < 62) {
      grade = "C";
      bonusBudget = 1000000;
      feedback = "Perlu perhatian serius pada moral karyawan dan produktivitas. Evaluasi beban kerja serta konflik kantor.";
    }

    const record = {
      day: state.day,
      score: score,
      grade: grade,
      productivity: state.avgProductivity,
      morale: state.avgMorale,
      reputation: state.reputation,
      bonusBudget: bonusBudget,
      feedback: feedback
    };
    state.evaluations.unshift(record);
    return record;
  }

  // ================= OFFICE UPGRADES & 5-STAGE EXPANSION =================
  function updateCharacterAppearance(charId, newAppearance, newName) {
    if (!state) return { ok: false, msg: "Permainan belum dimulai." };
    let target = null;
    if (state.hrManager && state.hrManager.id === charId) target = state.hrManager;
    else if (state.director && state.director.id === charId) target = state.director;
    else target = state.employees.find(function (e) { return e.id === charId; }) || null;
    if (!target) return { ok: false, msg: "Karakter tidak ditemukan." };

    target.appearance = HRD.Character.ensureAppearanceDefaults(Object.assign({}, target.appearance, newAppearance, {
      sculptId: newAppearance.sculptId || newAppearance.presetId || null,
      outfit: newAppearance.outfit ? Object.assign({}, newAppearance.outfit) : target.appearance.outfit,
      heightScale: target.appearance.heightScale || 1.0,
      posture: target.appearance.posture || "upright"
    }));
    if (typeof newName === "string" && newName.trim()) {
      target.name = newName.trim().slice(0, 28);
    }
    HRD.Audio.playNotify();
    fxText(target.x, target.y, "Gaya Baru!", "#6CD3B8");
    addLog("Penampilan " + target.name + " diperbarui" + (target.appearance.presetLabel ? " (Gaya: " + target.appearance.presetLabel + ")." : "."), "teal");
    emit("stateChanged", state);
    return { ok: true, char: target };
  }

  function buyOfficeUpgrade(upgradeId) {
    if (getCareerLevel() < 3) return { ok: false, msg: "Pengadaan upgrade fasilitas kantor membutuhkan jabatan minimal Supervisor HR (Lv.3)." };
    const up = HRD.CONFIG.OFFICE_UPGRADES.find(function (u) { return u.id === upgradeId; });
    if (!up) return { ok: false, msg: "Upgrade tidak ditemukan." };
    if (hasUpgrade(up.id)) return { ok: false, msg: "Fasilitas ini sudah dimiliki." };
    if (state.cash < up.cost) return { ok: false, msg: "Kas perusahaan belum mencukupi (" + formatIDR(up.cost) + ")." };

    recordFinance("Fasilitas Kantor", "Pembelian " + up.name, -up.cost, "cash");
    state.upgrades.push(up.id);
    if (up.repBonus) state.reputation = clamp(state.reputation + up.repBonus, 0, 100);
    HRD.Audio.playHire();
    addCareerXP(50, "Upgrade Kantor");
    addLog("Fasilitas baru terpasang: " + up.name + "!", "teal");
    recalcCompanyMetrics();
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true };
  }

  function upgradeCompanyStage() {
    if (state.stage >= HRD.CONFIG.STAGES.length) {
      return { ok: false, msg: "Perusahaan sudah mencapai tahap puncak (Large Enterprise)!" };
    }
    const nextStage = HRD.CONFIG.STAGES[state.stage];
    const reqCareerForStage = nextStage.id <= 2 ? 3 : 4;
    if (getCareerLevel() < reqCareerForStage) {
      return { ok: false, msg: "Ekspansi ke " + nextStage.name + " membutuhkan wewenang minimal " + getCareerObj(reqCareerForStage).title + "!" };
    }
    if (state.cash < nextStage.upgradeCost) {
      return { ok: false, msg: "Kas perusahaan belum cukup (" + formatIDR(nextStage.upgradeCost) + ")." };
    }
    if (state.reputation < nextStage.reqReputation) {
      return { ok: false, msg: "Reputasi minimal " + nextStage.reqReputation + " diperlukan (saat ini " + state.reputation + ")." };
    }
    if (state.employees.length < nextStage.reqEmployees) {
      return { ok: false, msg: "Minimal " + nextStage.reqEmployees + " karyawan aktif diperlukan." };
    }

    recordFinance("Ekspansi", "Ekspansi ke Tahap " + nextStage.id + ": " + nextStage.name, -nextStage.upgradeCost, "cash");
    state.stage = nextStage.id;
    if (getActiveLocationId() === "hq") HRD.Pathfinding.rebuildGrid(state.stage);
    state.reputation = clamp(state.reputation + 5, 0, 100);
    state.hrBudget += Math.round(nextStage.hrMonthlyAllocation * 0.4);

    // Everyone celebrates expansion!
    state.employees.forEach(function (e) { e.celebrateTimer = 4.0; });
    state.director.celebrateTimer = 4.0;
    HRD.Character.say(state.director, "Selamat! Kita resmi menjadi " + nextStage.name + "!", 4.5);
    addCareerXP(150, "Ekspansi " + nextStage.name);
    fxText(20.5, 11.5, nextStage.name.toUpperCase() + "!", "#F4CE74");
    fxConfetti(20.5, 11.5, 36);

    HRD.Audio.playHire();
    HRD.Renderer.focusRoom("expansion");
    addLog("EKSPANSI BERHASIL! Perusahaan naik tahap menjadi " + nextStage.name + "!", "teal");
    checkMissionProgress();
    emit("stateChanged", state);
    return { ok: true, stage: nextStage };
  }

  return {
    on: on,
    formatIDR: formatIDR,
    formatTime: formatTime,
    createNewState: createNewState,
    loadState: loadState,
    getState: getState,
    getStageObj: getStageObj,
    hasUpgrade: hasUpgrade,
    getUnlockedWorkstations: getUnlockedWorkstations,
    getFreeWorkstations: getFreeWorkstations,
    recalcCompanyMetrics: recalcCompanyMetrics,
    tick: tick,
    postJob: postJob,
    startInterview: startInterview,
    askInterviewQuestion: askInterviewQuestion,
    getInterviewRecommendation: getInterviewRecommendation,
    endInterviewSession: endInterviewSession,
    hireCandidate: hireCandidate,
    rejectCandidate: rejectCandidate,
    coachEmployee: coachEmployee,
    reprimandEmployee: reprimandEmployee,
    giveBonus: giveBonus,
    promoteEmployee: promoteEmployee,
    setWorkload: setWorkload,
    reassignWorkstation: reassignWorkstation,
    handleLeave: handleLeave,
    dismissEmployee: dismissEmployee,
    runTraining: runTraining,
    resolveDrama: resolveDrama,
    buyOfficeUpgrade: buyOfficeUpgrade,
    updateCharacterAppearance: updateCharacterAppearance,
    upgradeCompanyStage: upgradeCompanyStage,
    getCareerObj: getCareerObj,
    getCareerLevel: getCareerLevel,
    getGroupSummary: getGroupSummary,
    checkPromotionEligibility: checkPromotionEligibility,
    submitPromotionExam: submitPromotionExam,
    openBranch: openBranch,
    branchAction: branchAction,
    getActiveLocationId: getActiveLocationId,
    getActiveBranch: getActiveBranch,
    getViewTheme: getViewTheme,
    setActiveLocation: setActiveLocation,
    skipClosingPhase: skipClosingPhase,
    addLog: addLog
  };
})();
