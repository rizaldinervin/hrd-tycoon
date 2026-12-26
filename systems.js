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
    if (!state.difficulty) state.difficulty = "challenging";
    if (!state.marketCycleId) state.marketCycleId = "stable";
    if (!state.groupPolicy) state.groupPolicy = { workStyle: "balanced", payPolicy: "standard" };
    if (typeof state.liquidityWarningDays !== "number") state.liquidityWarningDays = 0;
    if (typeof state.crisisCooldownHours !== "number") state.crisisCooldownHours = 2;
    if (typeof state.lastLateCheckDay !== "number") state.lastLateCheckDay = 0;

    const ensureAttendFields = function (e) {
      if (!e) return;
      if (typeof e.lateCount !== "number") e.lateCount = 0;
      if (!Array.isArray(e.attendanceHistory)) e.attendanceHistory = [];
      if (typeof e.warnings !== "number") e.warnings = 0;
    };
    (state.employees || []).forEach(ensureAttendFields);

    state.branches.forEach(function (br) {
      if (!br.hrLeadChar || !Array.isArray(br.staff) || br.staff.length === 0) {
        const team = HRD.Character.createBranchTeam(br);
        br.hrLeadChar = team.hrLeadChar;
        br.staff = team.staff;
      }
      if (!Array.isArray(br.departingChars)) br.departingChars = [];
      if (!Array.isArray(br.upgrades)) br.upgrades = [];
      br.staff.forEach(ensureAttendFields);
    });

    if (state.activeLocationId !== "hq" && !state.branches.some(function (b) { return b.id === state.activeLocationId; })) {
      state.activeLocationId = "hq";
    }
    // v1.7.0 State Initialization & Backward Compatibility
    if (!Array.isArray(state.visitors)) state.visitors = [];
    if (!Array.isArray(state.roomDecors)) state.roomDecors = [];
    if (!Array.isArray(state.completedTenders)) state.completedTenders = [];
    if (!Array.isArray(state.availableTenders) || state.availableTenders.length === 0) {
      state.availableTenders = buildFreshTenderOffers();
    }
    if (!Array.isArray(state.achievements)) state.achievements = [];
    if (!state.union) {
      state.union = { active: false, satisfaction: 74, strikeDaysLeft: 0, activeDemand: null, wfhFriday: false, healthBenefit: false, nextDemandDay: (state.day || 1) + 4 };
    }
    if (!state.stats) state.stats = {};
    if (typeof state.stats.probationsReviewed !== "number") state.stats.probationsReviewed = 0;
    if (typeof state.stats.crisesResolved !== "number") state.stats.crisesResolved = 0;
    if (typeof state.stats.badFired !== "number") state.stats.badFired = 0;
    if (typeof state.stats.thrPaidFull !== "number") state.stats.thrPaidFull = 0;
    if (typeof state.stats.unionPeaceDeals !== "number") state.stats.unionPeaceDeals = 0;
    if (typeof state.stats.mentorsPaired !== "number") state.stats.mentorsPaired = 0;
    if (typeof state.stats.themesApplied !== "number") state.stats.themesApplied = 0;
    if (typeof state.lastOutingDay !== "number") state.lastOutingDay = -20;
    if (typeof state.socialCooldownDays !== "number") state.socialCooldownDays = 2;
    if (!state.scenarioId) state.scenarioId = "classic";
    if (!Array.isArray(state.branchDocs)) state.branchDocs = [];
    if (typeof state.stats.docsAudited !== "number") state.stats.docsAudited = 0;
    if (typeof state.stats.fraudCaught !== "number") state.stats.fraudCaught = 0;
    if (typeof state.stats.totalPayrollPaid !== "number") state.stats.totalPayrollPaid = 0;

    (state.branches || []).forEach(function (br) {
      const cat = (HRD.CONFIG.BRANCH_CATALOG || []).find(function (c) { return c.id === br.id; });
      if (typeof br.softOpeningDaysLeft !== "number") br.softOpeningDaysLeft = 0;
      if (typeof br.onboardingDaysLeft !== "number") br.onboardingDaysLeft = 0;
      if (typeof br.issueDaysOpen !== "number") br.issueDaysOpen = br.activeIssue ? 1 : 0;
      if (typeof br.lossDaysStreak !== "number") br.lossDaysStreak = 0;
      if (typeof br.hrLeadQuality !== "number") br.hrLeadQuality = (cat && cat.hrLeadQuality) || 72;
      if (typeof br.avgStaffSalary !== "number") br.avgStaffSalary = (cat && cat.avgStaffSalary) || 5200000;
      if (!br._v18Migrated && cat) {
        br.baseDailyRev = cat.baseDailyRev;
        br.baseDailyCost = cat.baseDailyCost;
        br.avgStaffSalary = cat.avgStaffSalary || 5200000;
        br.hrLeadQuality = cat.hrLeadQuality || 72;
        br._v18Migrated = true;
      }
      (br.staff || []).forEach(function (s) {
        if (typeof s.salary !== "number" || s.salary <= 0) s.salary = br.avgStaffSalary;
        if (typeof s.probationDaysLeft !== "number") s.probationDaysLeft = 0;
      });
    });

    (state.employees || []).forEach(function (e) {
      if (typeof e.probationDaysLeft !== "number") e.probationDaysLeft = 0;
      if (typeof e.probationReviewPending !== "boolean") e.probationReviewPending = false;
    });
  }

  function getActiveLocationId() {
    return (state && state.activeLocationId) ? state.activeLocationId : "hq";
  }

  function getActiveBranch() {
    if (!state || !state.activeLocationId || state.activeLocationId === "hq") return null;
    return state.branches.find(function (b) { return b.id === state.activeLocationId; }) || null;
  }

  function getDifficultyObj() {
    const diffs = HRD.CONFIG.DIFFICULTIES || {};
    const id = (state && state.difficulty) ? state.difficulty : "challenging";
    return diffs[id] || diffs.challenging || diffs.normal;
  }

  function getMarketCycleObj() {
    const cycles = HRD.CONFIG.MARKET_CYCLES || [];
    const id = (state && state.marketCycleId) ? state.marketCycleId : "stable";
    return cycles.find(function (c) { return c.id === id; }) || cycles[0];
  }

  function getViewTheme() {
    const loc = getActiveLocationId();
    const themes = HRD.CONFIG.BRANCH_THEMES || {};
    if (loc === "hq") {
      const customHq = state && state.hqThemeId;
      return (customHq && themes[customHq]) ? themes[customHq] : themes.hq;
    }
    const br = getActiveBranch();
    if (br && br.themeId && themes[br.themeId]) return themes[br.themeId];
    return themes[loc] || themes.hq;
  }

  function seatOnTimeStaff(list, br) {
    if (!Array.isArray(list)) return;
    list.forEach(function (ch) {
      if (!ch || ch.onLeave || ch.pendingLeave || ch.needsLateHearing) return;
      if (ch.commuteState === "waiting_door" || ch.commuteState === "arriving") {
        const spot = getHomeSpotForChar(ch, br);
        ch.x = spot.x;
        ch.y = spot.y;
        ch.facing = spot.facing;
        ch.activity = spot.activity;
        ch.path = [];
        ch.commuteState = "in_office";
        ch.arrivalDelay = 0;
      }
    });
  }

  function setActiveLocation(locId) {
    if (!state) return false;
    ensureCareerAndBranches();
    if (locId === "hq") {
      state.activeLocationId = "hq";
      HRD.Pathfinding.rebuildGrid(state.stage || 1);
      if (state.timeMinutes >= HRD.CONFIG.WORK_START_HOUR * 60 && state.dayPhase !== "closing") {
        seatOnTimeStaff([state.director, state.hrManager].concat(state.employees, state.candidates), null);
      }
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
    if (state.timeMinutes >= HRD.CONFIG.WORK_START_HOUR * 60 && state.dayPhase !== "closing") {
      seatOnTimeStaff(getAllBranchActiveChars(br), br);
    }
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

  function getSpanOfControlInfo() {
    if (!state) return { hqCapacity: 2, branchCount: 0, excess: 0, overheadPct: 0, prodDrag: 0 };
    const hqActive = (state.employees || []).filter(function (e) { return !e.onLeave; }).length;
    const hqCap = Math.max(
      1,
      Math.floor(hqActive / 2) +
      (state.stage >= 2 ? 1 : 0) +
      (state.stage >= 3 ? 1 : 0) +
      (hasUpgrade("smart_hr_archive") ? 2 : 0)
    );
    const brCount = (state.branches || []).length;
    const excess = Math.max(0, brCount - hqCap);
    const ovPct = excess * (HRD.CONFIG.SPAN_OVERHEAD_PCT || 0.16);
    const pDrag = excess * (HRD.CONFIG.SPAN_PROD_PENALTY || 4);
    return { hqCapacity: hqCap, branchCount: brCount, excess: excess, overheadPct: ovPct, prodDrag: pDrag };
  }

  function calcBranchPayrollWeekly(br) {
    if (!br) return 0;
    const staffSum = (Array.isArray(br.staff) && br.staff.length > 0)
      ? br.staff.reduce(function (a, s) { return a + (s.salary || br.avgStaffSalary || 5200000); }, 0)
      : (br.headcount || 4) * (br.avgStaffSalary || 5200000);
    return Math.round(staffSum / 4);
  }

  function calcBranchDailyCashflow(br) {
    const diff = getDifficultyObj();
    const mkt = getMarketCycleObj();
    const pol = (state && state.groupPolicy) || { workStyle: "balanced", payPolicy: "standard" };
    const span = getSpanOfControlInfo();
    const staffRatio = Math.min(1.12, (br.headcount || 0) / Math.max(1, br.targetHeadcount || 6));
    const modeRev = br.mode === "growth" ? 1.16 : (br.mode === "efficiency" ? 0.92 : 1.0);
    const modeCost = br.mode === "growth" ? 1.18 : (br.mode === "efficiency" ? 0.85 : 1.0);
    const polRev = pol.workStyle === "strict" ? 1.07 : (pol.workStyle === "flexible" ? 0.95 : 1.0);
    const polCost = pol.payPolicy === "generous" ? 1.12 : (pol.payPolicy === "lean" ? 0.90 : 1.0);
    const upProd = (br.upgrades || []).reduce(function (a, uid) {
      const u = (HRD.CONFIG.BRANCH_UPGRADES || []).find(function (x) { return x.id === uid; });
      return a + (u ? (u.prodBonus || 0) : 0);
    }, 0);
    const onboardDrag = (br.onboardingDaysLeft || 0) > 0 ? 5 : 0;
    const strikePen = (state && state.union && state.union.strikeDaysLeft > 0) ? 14 : 0;
    const effProd = clamp((br.productivity || 65) + upProd - span.prodDrag - onboardDrag - strikePen, 18, 100);
    const perfFactor = 0.60 + (effProd / 100) * 0.56;
    const issueFactor = br.activeIssue ? 0.74 : 1.0;

    // Soft Opening J-Curve! New branches burn cash before maturing.
    const soDays = br.softOpeningDaysLeft || 0;
    let softMul = 1.0;
    let phaseLabel = "Matang";
    if (soDays >= 5) {
      softMul = HRD.CONFIG.SOFT_OPENING_EARLY_MUL || 0.30;
      phaseLabel = "Setup (" + (8 - soDays) + "/7)";
    } else if (soDays >= 1) {
      softMul = HRD.CONFIG.SOFT_OPENING_MID_MUL || 0.62;
      phaseLabel = "Soft Open (" + (8 - soDays) + "/7)";
    }

    const rev = Math.round(br.baseDailyRev * staffRatio * perfFactor * modeRev * issueFactor * diff.revMul * mkt.revMul * polRev * softMul);
    const overheadMul = 1 + span.overheadPct;
    const fixedCost = Math.round(br.baseDailyCost * (0.72 + staffRatio * 0.28) * modeCost * diff.opsMul * mkt.costMul * polCost * overheadMul);
    const payrollDaily = Math.round(calcBranchPayrollWeekly(br) / 5);
    const totalCost = fixedCost + payrollDaily;

    br.payrollWeekly = calcBranchPayrollWeekly(br);
    br.dailyRev = rev;
    br.dailyFixedCost = fixedCost;
    br.dailyPayrollEquiv = payrollDaily;
    br.dailyCost = totalCost;
    br.dailyNet = rev - totalCost;
    br.phaseLabel = phaseLabel;
    br.softOpeningMul = softMul;
    return { revenue: rev, fixedCost: fixedCost, payrollDaily: payrollDaily, cost: totalCost, net: rev - totalCost, phaseLabel: phaseLabel, overheadPct: span.overheadPct };
  }

  function getCleanGroupStatus() {
    if (!state) return { clean: true, reasons: [] };
    getGroupSummary();
    const reasons = [];
    const losing = (state.branches || []).filter(function (b) { return (b.dailyNet || 0) < 0; });
    if (losing.length > 0) reasons.push(losing.length + " cabang masih rugi (" + losing.map(function (b) { return b.city; }).join(", ") + ")");
    if (state.activeCrisis) reasons.push("Krisis Darurat aktif belum selesai");
    if (state.union && state.union.strikeDaysLeft > 0) reasons.push("Sedang terjadi Mogok Kerja Serikat");
    if (state.activeSeasonalEvent) reasons.push("Kewajiban Tahunan (THR/Pajak/Outing) belum diselesaikan");
    const pendingAudits = (state.branchDocs || []).filter(function (d) { return d.type === "attendance_audit"; });
    if (pendingAudits.length > 0) reasons.push(pendingAudits.length + " Audit Absensi Cabang belum diverifikasi HQ");
    const overdueDocs = (state.branchDocs || []).filter(function (d) { return (d.ageDays || 0) >= 2; });
    if (overdueDocs.length > 0 && pendingAudits.length === 0) reasons.push(overdueDocs.length + " dokumen cabang tertunggak (>2 hr)");
    return { clean: reasons.length === 0, reasons: reasons };
  }

  function canOpenNewBranch(catalogId) {
    if (!state) return { ok: false, blockers: ["Permainan belum aktif."] };
    ensureCareerAndBranches();
    getGroupSummary();
    const blockers = [];
    const tpl = catalogId ? HRD.CONFIG.BRANCH_CATALOG.find(function (b) { return b.id === catalogId; }) : null;
    if (tpl) {
      if (state.branches.some(function (b) { return b.id === catalogId; })) blockers.push(tpl.name + " sudah dimiliki.");
      if (getCareerLevel() < tpl.minCareer) blockers.push("Butuh jabatan " + getCareerObj(tpl.minCareer).title + ".");
      if (state.cash < tpl.openCost) blockers.push("Kas kurang (" + formatIDR(tpl.openCost) + ").");
    }
    const softList = (state.branches || []).filter(function (b) { return (b.softOpeningDaysLeft || 0) > 0; });
    if (softList.length > 0) blockers.push("Cabang " + softList[0].city + " masih dalam masa Soft Opening (" + softList[0].softOpeningDaysLeft + " hr tersisa).");
    const losingList = (state.branches || []).filter(function (b) { return (b.dailyNet || 0) < 0; });
    if (losingList.length > 0) blockers.push("Cabang " + losingList[0].city + " masih merugi (" + formatIDR(losingList[0].dailyNet) + "/hr).");
    const unhealthyList = (state.branches || []).filter(function (b) { return (b.health || 0) < 72 || !!b.activeIssue; });
    if (unhealthyList.length > 0) blockers.push("Cabang " + unhealthyList[0].city + " belum stabil (Kesehatan < 72% atau ada isu aktif).");
    const pendingAudits = (state.branchDocs || []).filter(function (d) { return d.type === "attendance_audit" || (d.ageDays || 0) >= 2; });
    if (pendingAudits.length > 0) blockers.push("Ada " + pendingAudits.length + " dokumen/audit absensi cabang yang belum diselesaikan HQ.");
    return { ok: blockers.length === 0, blockers: blockers, msg: blockers[0] || "" };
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
    const weeklyBrPay = branches.reduce(function (a, b) { return a + calcBranchPayrollWeekly(b); }, 0);
    const losingCnt = branches.filter(function (b) { return (b.dailyNet || 0) < 0; }).length;
    const softCnt = branches.filter(function (b) { return (b.softOpeningDaysLeft || 0) > 0; }).length;
    return {
      totalEntities: 1 + branches.length,
      branchCount: branches.length,
      avgBranchHealth: branches.length > 0 ? Math.round(sumHealth / branches.length) : 0,
      dailyBranchRev: totalRev,
      dailyBranchCost: totalCost,
      dailyBranchNet: totalRev - totalCost,
      weeklyBranchPayroll: weeklyBrPay,
      losingCount: losingCnt,
      softOpeningCount: softCnt,
      pendingDocsCount: (state && Array.isArray(state.branchDocs)) ? state.branchDocs.length : 0,
      spanInfo: getSpanOfControlInfo(),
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
    const cleanInfo = getCleanGroupStatus();
    const bestG = state.career.bestEvalGrade || "-";
    const bestGRank = GRADE_RANK[bestG] || 0;
    const items = [];
    const addChk = function (label, cur, req, ok, fmtCur) {
      items.push({ label: label, cur: fmtCur !== undefined ? fmtCur : cur, req: req, met: !!ok });
    };

    if (r.minCash) addChk("Kas Perusahaan Likuid", formatIDR(state.cash), formatIDR(r.minCash), state.cash >= r.minCash);
    if (r.minHrBudget) addChk("Sisa Anggaran HRD", formatIDR(state.hrBudget), formatIDR(r.minHrBudget), state.hrBudget >= r.minHrBudget);
    addChk("Pengalaman (XP Karier)", state.career.xp, tObj.minXP, state.career.xp >= tObj.minXP);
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
    if (r.minAuditedDocs) addChk("Dokumen Cabang Diaudit HQ", state.stats.docsAudited || 0, r.minAuditedDocs, (state.stats.docsAudited || 0) >= r.minAuditedDocs);
    if (r.minEvalGrade) addChk("Evaluasi Direktur Terbaik", bestG, "min. " + r.minEvalGrade, bestGRank >= (GRADE_RANK[r.minEvalGrade] || 9));
    if (r.requireCleanGroup) addChk("Kondisi Bersih Grup (0 Rugi/Mogok/Audit)", cleanInfo.clean ? "Bersih" : (cleanInfo.reasons[0] || "Belum"), "Bersih", cleanInfo.clean);

    const allMet = items.every(function (x) { return x.met; });
    const cooldownLeft = Math.max(0, (state.career.examCooldownDay || 0) - state.day);
    return {
      target: tObj,
      checklist: items,
      allMet: allMet,
      cooldownLeft: cooldownLeft,
      cleanInfo: cleanInfo,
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
      state.career.examCooldownDay = state.day + (nextLv === 5 ? 2 : 1);
      if (nextLv === 5) state.reputation = clamp(state.reputation - 2, 0, 100);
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

    const gate = canOpenNewBranch(catalogId);
    if (!gate.ok) {
      return { ok: false, msg: "Syarat ekspansi belum terpenuhi: " + gate.blockers[0] };
    }

    recordFinance(tpl.entityType, (tpl.entityType === "Perusahaan Anak" ? "Akuisisi " : "Buka ") + tpl.name, -tpl.openCost, "cash");
    const br = {
      id: tpl.id,
      name: tpl.name,
      entityType: tpl.entityType,
      city: tpl.city,
      sector: tpl.sector,
      hrLead: tpl.hrLead,
      hrLeadQuality: tpl.hrLeadQuality || 72,
      avgStaffSalary: tpl.avgStaffSalary || 5200000,
      headcount: tpl.initialHeadcount,
      targetHeadcount: tpl.targetHeadcount,
      baseDailyRev: tpl.baseDailyRev,
      baseDailyCost: tpl.baseDailyCost,
      morale: 66,
      productivity: 60,
      mode: "balanced",
      activeIssue: null,
      issueDaysOpen: 0,
      lossDaysStreak: 0,
      softOpeningDaysLeft: HRD.CONFIG.SOFT_OPENING_DAYS || 7,
      onboardingDaysLeft: 1,
      openedDay: state.day,
      _v18Migrated: true,
      health: 65,
      dailyRev: 0,
      dailyCost: 0,
      dailyNet: 0
    };
    const bTeam = HRD.Character.createBranchTeam(br);
    br.hrLeadChar = bTeam.hrLeadChar;
    br.staff = bTeam.staff;
    br.departingChars = [];
    br.upgrades = [];
    const cf = calcBranchDailyCashflow(br);
    br.health = calcBranchHealth(br);
    state.branches.push(br);
    state.reputation = clamp(state.reputation + (tpl.entityType === "Perusahaan Anak" ? 3 : 2), 0, 100);
    addCareerXP(tpl.entityType === "Perusahaan Anak" ? 95 : 65, "Ekspansi " + tpl.name);
    HRD.Audio.playHire();
    fxConfetti(state.director.x, state.director.y, 22);
    addLog("🏢 CABANG BARU DIBUKA: " + tpl.name + " (" + tpl.city + ") memasuki fase Soft Opening 7 hari — siapkan kas & pantau dokumen cabangnya di HQ!", "warn");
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
      br.onboardingDaysLeft = 2;
      br.productivity = clamp(br.productivity - 3, 25, 100);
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
    } else if (actionType === "replace_lead") {
      const cost = 4500000;
      if (state.hrBudget < cost) return { ok: false, msg: "Anggaran HR tidak cukup untuk rekrut HR Lead baru (" + formatIDR(cost) + ")." };
      recordFinance("Rekrutmen HR Lead", "Ganti HR Lead di " + br.name, -cost, "hr");
      const newQ = 82 + Math.floor(Math.random() * 11);
      br.hrLeadQuality = newQ;
      br.hrLead = (HRD.DATA.FIRST_NAMES_M[Math.floor(Math.random() * 12)] + " " + HRD.DATA.LAST_NAMES[Math.floor(Math.random() * 12)]);
      if (br.hrLeadChar) {
        br.hrLeadChar.name = br.hrLead;
        HRD.Character.say(br.hrLeadChar, "Siap menertibkan absensi & kinerja " + br.city + "!", 3.6);
      }
      if (br.activeIssue && br.activeIssue.id === "br_lead_friction") { br.activeIssue = null; br.issueDaysOpen = 0; }
      br.morale = clamp(br.morale + 7, 20, 100);
      br.productivity = clamp(br.productivity + 4, 25, 100);
      addCareerXP(30, "Ganti HR Lead");
      HRD.Audio.playHire();
      addLog("👔 HR LEAD BARU: " + br.hrLead + " (Kualitas " + newQ + ") memimpin " + br.name + "! Risiko fraud & telat turun drastis.", "teal");
    } else {
      return { ok: false, msg: "Aksi cabang tidak dikenal." };
    }

    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, branch: br };
  }

  function createNewState(companyName, hrCustom, startCareerLevel, starterCast, scenarioId) {
    const scenId = scenarioId || "classic";
    HRD.Pathfinding.rebuildGrid(1);
    const initLv = scenId === "director_sandbox" ? 5 : (scenId === "turnaround" || scenId === "expansion_race" ? 3 : ((startCareerLevel === 4) ? 4 : 1));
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
      cash: 55000000,
      hrBudget: 15000000,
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
        { day: 1, time: "08:00", category: "Modal Awal", desc: "Kas Operasional Awal Perusahaan (v1.8.0 Tight Economy)", amount: 55000000, wallet: "cash" },
        { day: 1, time: "08:00", category: "Anggaran HR", desc: "Alokasi Anggaran Departemen HRD", amount: 15000000, wallet: "hr" }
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
      difficulty: "challenging",
      marketCycleId: "stable",
      groupPolicy: { workStyle: "balanced", payPolicy: "standard" },
      activeCrisis: null,
      crisisCooldownHours: 3,
      liquidityWarningDays: 0,
      lastLateCheckDay: 0,
      hqThemeId: null,
      tutorialStep: 0,
      tutorialDone: false,
      visitors: [],
      roomDecors: [],
      availableTenders: [],
      activeTender: null,
      completedTenders: [],
      achievements: [],
      union: { active: false, satisfaction: 74, strikeDaysLeft: 0, activeDemand: null, wfhFriday: false, healthBenefit: false, nextDemandDay: 6 },
      activeSeasonalEvent: null,
      activeSocialEvent: null,
      lastOutingDay: -20,
      socialCooldownDays: 3,
      scenarioId: scenId,
      branchDocs: [],
      audioAmbientTimer: 0
    };

    state.availableTenders = buildFreshTenderOffers();

    // Apply Special Scenario Setups (v1.7.0)
    if (scenId === "turnaround") {
      state.cash = 14000000;
      state.hrBudget = 6000000;
      state.reputation = 38;
      state.difficulty = "hardcore";
      state.career.xp = 480;
      state.career.bestEvalGrade = "C";
      state.career.history = [{ day: 1, title: "Supervisor HR", note: "Skenario Darurat: Selamatkan Perusahaan Nyaris Bangkrut!" }];
      const probEmp1 = HRD.Character.createEmployeeFromRole("staff_ops", "ws_4", 14, {
        name: "Rudi (Sering Telat)", skill: 48, mood: 42, energy: 55, loyalty: 45, honest: false
      });
      probEmp1.lateCount = 2; probEmp1.warnings = 1;
      const probEmp2 = HRD.Character.createEmployeeFromRole("admin_office", "ws_5", 19, {
        name: "Siska (Burnout)", skill: 62, mood: 38, energy: 35, loyalty: 40, honest: true
      });
      probEmp2.workload = "overtime";
      state.employees.forEach(function (e) { e.mood = 48; e.energy = 52; });
      state.employees.push(probEmp1, probEmp2);
      state.activityLog.unshift({ day: 1, time: "08:00", text: "🔥 SKENARIO DARURAT: Kas hanya Rp 14 Jt, Anggaran HR Rp 6 Jt, Reputasi 38, & tim krisis moral! Balikkan keadaan sekarang!", type: "danger" });
    } else if (scenId === "expansion_race") {
      state.stage = 2;
      HRD.Pathfinding.rebuildGrid(2);
      state.cash = 110000000;
      state.hrBudget = 24000000;
      state.reputation = 68;
      state.career.xp = 520;
      state.career.bestEvalGrade = "B";
      state.career.history = [{ day: 1, title: "Supervisor HR", note: "Skenario Balapan Ekspansi Nusantara (Target #1 dalam 30 Hari!)" }];
      state.activityLog.unshift({ day: 1, time: "08:00", text: "🚀 BALAPAN EKSPANSI: Buka 4+ cabang & salip Peringkat #1 Konglomerasi sebelum Hari 30!", type: "teal" });
    } else if (scenId === "director_sandbox") {
      state.stage = 3;
      HRD.Pathfinding.rebuildGrid(3);
      state.cash = HRD.CONFIG.DIRECTOR_SANDBOX_CASH || 750000000;
      state.hrBudget = 95000000;
      state.reputation = 86;
      state.career.xp = 3400;
      state.career.bestEvalGrade = "S";
      state.career.wonDirector = true;
      state.career.history = [{ day: 1, title: "Direktur Utama Grup", note: "Mode Sandbox Direktur — Kendali Penuh 11 Daerah!" }];
      // Seed 2 mature branches cleanly in Sandbox (bypass expansion gate)
      ["br_surabaya", "br_bandung"].forEach(function (bid) {
        const tpl = HRD.CONFIG.BRANCH_CATALOG.find(function (b) { return b.id === bid; });
        if (!tpl) return;
        const br = {
          id: tpl.id, name: tpl.name, entityType: tpl.entityType, city: tpl.city, sector: tpl.sector,
          hrLead: tpl.hrLead, hrLeadQuality: tpl.hrLeadQuality || 76, avgStaffSalary: tpl.avgStaffSalary || 5200000,
          headcount: tpl.initialHeadcount, targetHeadcount: tpl.targetHeadcount,
          baseDailyRev: tpl.baseDailyRev, baseDailyCost: tpl.baseDailyCost,
          morale: 78, productivity: 76, mode: "balanced", activeIssue: null,
          issueDaysOpen: 0, lossDaysStreak: 0, softOpeningDaysLeft: 0, onboardingDaysLeft: 0,
          openedDay: 1, _v18Migrated: true, health: 78, dailyRev: 0, dailyCost: 0, dailyNet: 0
        };
        const bTeam = HRD.Character.createBranchTeam(br);
        br.hrLeadChar = bTeam.hrLeadChar; br.staff = bTeam.staff; br.departingChars = []; br.upgrades = [];
        calcBranchDailyCashflow(br); br.health = calcBranchHealth(br);
        state.branches.push(br);
      });
      generateBranchDocumentForDay(true);
      state.cash = HRD.CONFIG.DIRECTOR_SANDBOX_CASH || 750000000;
      state.activityLog.unshift({ day: 1, time: "08:00", text: "👑 SANDBOX DIREKTUR: Seluruh Kendali Direktur, 11 daerah, Tender, & Dekorasi langsung terbuka!", type: "teal" });
    }

    ensureCareerAndBranches();
    recalcCompanyMetrics();
    checkAchievements();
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
  function hasRoomDecor(decorId) {
    return !!(state && Array.isArray(state.roomDecors) && state.roomDecors.indexOf(decorId) !== -1);
  }

  function getDeskSynergyInfo(emp) {
    if (!state || !emp || !emp.workstationId) return { bonus: 0, partners: [] };
    const myWs = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === emp.workstationId; });
    if (!myWs) return { bonus: 0, partners: [] };
    const partners = [];
    (state.employees || []).forEach(function (other) {
      if (!other || other.id === emp.id || other.onLeave || !other.workstationId) return;
      const ows = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === other.workstationId; });
      if (!ows) return;
      const dist = Math.hypot(myWs.deskX - ows.deskX, myWs.deskY - ows.deskY);
      const rel = (emp.relationships && emp.relationships[other.id]) || 55;
      if (dist <= 3.5 && rel >= 70) {
        partners.push(other.name.split(" ")[0]);
      }
    });
    const bonus = partners.length > 0 ? Math.min(8, partners.length * 4) : 0;
    return { bonus: bonus, partners: partners };
  }

  function calcEmployeeProductivity(emp) {
    if (emp.onLeave) return 0;
    const ergoBonus = hasUpgrade("ergo_chairs") ? 6 : 0;
    const cafeBonus = hasRoomDecor("decor_neon_cafe") ? 3 : 0;
    const mentorBonus = (emp.mentorId || emp.menteeId) ? 4 : 0;
    const synBonus = getDeskSynergyInfo(emp).bonus;
    const levelBonus = (emp.level - 1) * 7;
    const workloadBonus = emp.workload === "overtime" ? 10 : (emp.workload === "relaxed" ? -8 : 0);
    const honestyPenalty = emp.honest ? 0 : -14;
    const persBonus = (emp.personality && emp.personality.prodMod) || 0;
    const strikePen = (state && state.union && state.union.strikeDaysLeft > 0) ? -22 : 0;

    const raw = (
      emp.skill * 0.45 +
      emp.mood * 0.28 +
      emp.energy * 0.27 +
      levelBonus +
      ergoBonus +
      cafeBonus +
      mentorBonus +
      synBonus +
      workloadBonus +
      persBonus +
      honestyPenalty +
      strikePen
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
    tickVipVisitors(dt, simSpeed);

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

    // Countdown Urgent Timed Executive Crisis!
    if (state.activeCrisis && state.activeCrisis.timeLeftSec > 0) {
      state.activeCrisis.timeLeftSec -= dt * Math.max(0.75, simSpeed * 0.8);
      if (state.activeCrisis.timeLeftSec <= 0) {
        triggerCrisisTimeout();
      }
    }

    // By 08:00, snap any remaining/background on-time commuters cleanly into their desks!
    if (state.dayPhase === "arriving" && state.timeMinutes >= HRD.CONFIG.WORK_START_HOUR * 60 + 2) {
      seatOnTimeStaff([state.director, state.hrManager].concat(state.employees, state.candidates), null);
      (state.branches || []).forEach(function (br) {
        seatOnTimeStaff(getAllBranchActiveChars(br), br);
      });
      state.dayPhase = "working";
    }

    // Trigger realistic Latecomer Arrival between 08:18 - 09:10 (walks in late to face HRD!)
    if (state.dayPhase === "working" && state.lastLateCheckDay !== state.day && state.timeMinutes >= 8 * 60 + 18 && state.timeMinutes <= 9 * 60 + 10) {
      state.lastLateCheckDay = state.day;
      maybeTriggerLatecomer();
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
    const mktHr = getMarketCycleObj();
    const polHr = state.groupPolicy || { workStyle: "balanced", payPolicy: "standard" };
    const polFat = polHr.workStyle === "strict" ? 1.15 : (polHr.workStyle === "flexible" ? 0.85 : 1.0);
    const zenRed = hasRoomDecor("decor_zen_garden") ? 0.88 : 1.0;
    const wfhRed = (state.union && state.union.wfhFriday) ? 0.88 : 1.0;
    const healthRed = (state.union && state.union.healthBenefit) ? 0.90 : 1.0;
    const fatigueRed = (hasUpgrade("ergo_chairs") ? 0.78 : 1.0) * (mktHr.fatigueMul || 1.0) * polFat * zenRed * wfhRed * healthRed;
    const pantryBoost = hasUpgrade("espresso_pro") ? 1.35 : 1.0;
    const restBoost = (hasUpgrade("acoustic_lounge") ? 1.4 : 1.0) * (hasRoomDecor("decor_arcade") ? 1.25 : 1.0);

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

    // Trigger Urgent Timed Executive Crisis (v1.6.0 Challenge Engine!)
    state.crisisCooldownHours = Math.max(0, (state.crisisCooldownHours || 0) - 1);
    const diffObj = getDifficultyObj();
    const crisisBoost = (mktHr.id === "talent_war" || mktHr.id === "audit_season" || mktHr.id === "recession") ? 0.12 : 0;
    if (!state.activeCrisis && !state.activeDrama && state.crisisCooldownHours <= 0 && hour >= 10 && hour <= 15 && state.day >= 2) {
      if (Math.random() < Math.min(0.65, (diffObj.crisisRate || 0.30) * 0.52 + crisisBoost)) {
        triggerTimedCrisis();
      }
    }

    // Trigger Varied Workplace Drama
    state.dramaCooldownHours = Math.max(0, state.dramaCooldownHours - 1);
    const dramaChance = hasUpgrade("acoustic_lounge") ? 0.17 : 0.23;
    if (!state.activeDrama && !state.activeCrisis && state.dramaCooldownHours <= 0 && hour >= 10 && hour <= 15 && state.employees.length >= 2) {
      if (Math.random() < dramaChance) {
        triggerRandomDrama();
      }
    }

    // Occasional Office Social Dynamics: Cinlok / Kubu Kantor (v1.7.0)
    if (hour === 13 && !state.activeSocialEvent && !state.activeDrama && !state.activeCrisis && state.employees.length >= 2 && (state.socialCooldownDays || 0) <= 0) {
      if (Math.random() < 0.24) {
        triggerSocialEvent();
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
      dailyRev += (emp.productivity / 100) * role.revenueWeight * (HRD.CONFIG.HQ_DAILY_REV_BASE || 1280000);
    });
    const repFactor = 0.75 + state.reputation / 200;
    const diffEod = getDifficultyObj();
    const mktEod = getMarketCycleObj();
    const polEod = state.groupPolicy || { workStyle: "balanced", payPolicy: "standard" };
    const polRevMul = polEod.workStyle === "strict" ? 1.07 : (polEod.workStyle === "flexible" ? 0.95 : 1.0);
    const wfhRevMul = (state.union && state.union.wfhFriday) ? 0.97 : 1.0;
    const strikeRevMul = (state.union && state.union.strikeDaysLeft > 0) ? 0.65 : 1.0;
    dailyRev = Math.round(dailyRev * stageObj.revenueMultiplier * repFactor * diffEod.revMul * mktEod.revMul * polRevMul * wfhRevMul * strikeRevMul);

    const polCostMul = polEod.payPolicy === "generous" ? 1.12 : (polEod.payPolicy === "lean" ? 0.90 : 1.0);
    const opsCost = Math.round(stageObj.dailyOpsCost * diffEod.opsMul * mktEod.costMul * polCostMul);
    ensureCareerAndBranches();
    recordFinance("Pendapatan", "Pendapatan Proyek & Operasional Hari " + state.day, dailyRev, "cash");
    if (dailyRev > 0) fxText(state.director.x, state.director.y, "+" + formatIDR(dailyRev), "#5EC17E");
    recordFinance("Operasional", "Biaya Operasional & Utilitas Kantor", -opsCost, "cash");

    // Multi-Branch & Subsidiary Daily Simulation
    let totalBranchNetToday = 0;
    const branchIssuesPool = HRD.DATA.BRANCH_ISSUES || [];
    let totalBranchFixedAndRevToday = 0;
    let totalBranchPayrollToday = 0;
    state.branches.forEach(function (br) {
      // Soft Opening & Onboarding daily countdown!
      if ((br.softOpeningDaysLeft || 0) > 0) {
        br.softOpeningDaysLeft -= 1;
        if (br.softOpeningDaysLeft === 0) {
          addLog("🎉 " + br.name + " menyelesaikan masa Soft Opening! Omzet kini beroperasi 100% normal.", "teal");
        }
      }
      if ((br.onboardingDaysLeft || 0) > 0) {
        br.onboardingDaysLeft -= 1;
        if (br.onboardingDaysLeft === 0) {
          br.productivity = clamp(br.productivity + 6, 25, 100);
        }
      }
      // Branch probation tick in background!
      (br.staff || []).forEach(function (s) {
        if ((s.probationDaysLeft || 0) > 0) s.probationDaysLeft -= 1;
      });

      if (br.mode === "growth") {
        br.morale = clamp(br.morale - 1.8, 25, 100);
        br.productivity = clamp(br.productivity + 0.9, 25, 100);
      } else if (br.mode === "efficiency") {
        br.morale = clamp(br.morale - 0.9, 25, 100);
      } else {
        br.morale = clamp(br.morale + 0.5, 25, 100);
      }

      // Issue escalation & Domino Contagion when ignored!
      if (br.activeIssue) {
        br.issueDaysOpen = (br.issueDaysOpen || 0) + 1;
        br.morale = clamp(br.morale - 2.6, 18, 100);
        br.productivity = clamp(br.productivity - 1.8, 20, 100);
        const repHit = br.issueDaysOpen >= 3 ? 1.5 : 0.7;
        state.reputation = clamp(state.reputation - repHit, 0, 100);
        if (br.issueDaysOpen >= 3) {
          state.branches.forEach(function (ob) {
            if (ob.id !== br.id) ob.morale = clamp(ob.morale - 1.5, 20, 100);
          });
          addLog("🚨 EFEK DOMINO: Isu " + br.name + " dibiarkan " + br.issueDaysOpen + " hari! Reputasi -" + repHit + " & moral cabang lain ikut turun!", "danger");
        }
      } else {
        br.issueDaysOpen = 0;
        const leadRiskMul = Math.max(0.5, 1.35 - ((br.hrLeadQuality || 72) / 100));
        if (branchIssuesPool.length > 0 && Math.random() < (0.24 * leadRiskMul * ((br.upgrades && br.upgrades.indexOf("br_exec_meet") !== -1) ? 0.62 : 1.0))) {
          const iss = branchIssuesPool[Math.floor(Math.random() * branchIssuesPool.length)];
          br.activeIssue = { id: iss.id, title: iss.title, desc: iss.desc, fixCost: iss.fixCost };
          br.issueDaysOpen = 1;
          br.morale = clamp(br.morale + (iss.moraleHit || -4), 18, 100);
          addLog("⚠ CABANG: " + iss.title + " di " + br.name + "! Cek Karier → Grup & Cabang.", "warn");
        }
      }

      br.health = calcBranchHealth(br);
      const cf = calcBranchDailyCashflow(br);
      // Actual cashflow billed DAILY = revenue - fixedOps (real staff payroll deducted every 5 workdays!)
      totalBranchFixedAndRevToday += (cf.revenue - cf.fixedCost);
      totalBranchPayrollToday += cf.payrollDaily;
      totalBranchNetToday += cf.net;
      br.lossDaysStreak = cf.net < 0 ? ((br.lossDaysStreak || 0) + 1) : 0;
    });

    if (state.branches.length > 0 && totalBranchFixedAndRevToday !== 0) {
      recordFinance("Operasional Cabang", "Pendapatan dikurangi Ops Tetap (" + state.branches.length + " Cabang/Anak, sebelum payroll)", totalBranchFixedAndRevToday, "cash");
      if (getCareerLevel() === 5 && totalBranchNetToday > 0) {
        const div = Math.round(totalBranchNetToday * 0.05);
        state.career.personalWealth = (state.career.personalWealth || 0) + div;
      }
    }

    // Age pending branch docs & spawn new HQ Branch Documents daily!
    stepBranchDocumentsDaily();
    state.reputation = Math.round(state.reputation);
    const cObjToday = getCareerObj();
    addCareerXP(cObjToday.xpPerDay, "Hari kerja selesai");

    let payrollPaid = 0;
    // Every 5 workdays -> Weekly Payroll + Director HR Budget Allocation + Evaluation
    if (state.day % 5 === 0) {
      const hqMonthlySalary = state.employees.reduce(function (acc, e) { return acc + e.salary; }, 0);
      const hqPay = Math.round(hqMonthlySalary / 4);
      const brPay = (state.branches || []).reduce(function (acc, b) { return acc + calcBranchPayrollWeekly(b); }, 0);
      payrollPaid = hqPay + brPay;
      state.stats.totalPayrollPaid = (state.stats.totalPayrollPaid || 0) + payrollPaid;
      recordFinance("Gaji HQ", "Payroll Mingguan HQ (" + state.employees.length + " Karyawan)", -hqPay, "cash");
      if (brPay > 0) {
        recordFinance("Gaji Cabang", "Payroll Mingguan Riil " + state.branches.length + " Cabang/Anak", -brPay, "cash");
      }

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
      addCareerXP(evalRes.grade === "S" ? 50 : (evalRes.grade === "A" ? 32 : (evalRes.grade === "B" ? 18 : 8)), "Evaluasi " + evalRes.grade);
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

    // v1.7.0 Daily Steps: Active Tender, Mentoring, Probation, Seasonal Calendar, Union & Achievements
    stepActiveTenderDaily();
    stepMentoringAndZenDaily();
    stepProbationDaily();
    stepUnionDaily();
    checkSeasonalCalendarEvents();
    checkAchievements();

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

    // Liquidity / Bankruptcy Risk Check (Real Stakes!)
    if (state.cash < -25000000 || state.reputation < 15) {
      state.liquidityWarningDays = (state.liquidityWarningDays || 0) + 1;
      addLog("PERINGATAN DEWAN KOMISARIS (" + state.liquidityWarningDays + "/2): Kas kritis atau reputasi jatuh! Pulihkan segera atau terkena restrukturisasi paksa!", "danger");
      if (state.liquidityWarningDays >= 2) {
        state.liquidityWarningDays = 0;
        if (state.branches.length > 0) {
          const sold = state.branches.pop();
          if (state.activeLocationId === sold.id) state.activeLocationId = "hq";
          const bail = Math.round((sold.baseDailyRev || 3000000) * 6);
          recordFinance("Restrukturisasi Paksa", "Likuidasi " + sold.name + " untuk menutup defisit grup", bail, "cash");
          state.reputation = clamp(state.reputation - 8, 10, 100);
          addLog("RESTRUKTURISASI PAKSA: " + sold.name + " dijual Dewan Komisaris (+" + formatIDR(bail) + ") akibat krisis kas!", "danger");
        } else {
          recordFinance("Dana Talangan Darurat", "Pinjaman darurat bank + penalti bunga", 45000000, "cash");
          state.reputation = clamp(state.reputation - 10, 10, 100);
          addLog("BAILOUT DARURAT: Kas disuntik Rp 45 Juta namun Reputasi jatuh -10!", "danger");
        }
        emit("liquidityCrisis", state);
      }
    } else {
      state.liquidityWarningDays = 0;
    }

    // Advance to Next Morning (07:45 — On-time arrivals finish cleanly before 08:00!)
    state.day += 1;
    state.timeMinutes = HRD.CONFIG.WORK_START_HOUR * 60 - 15;
    // Rotate Economic Market Cycle every 4 workdays
    if (state.day % 4 === 1) {
      const mList = HRD.CONFIG.MARKET_CYCLES || [];
      const candidatesMkt = mList.filter(function (x) { return x.id !== state.marketCycleId; });
      if (candidatesMkt.length > 0) {
        const nextMkt = candidatesMkt[Math.floor(Math.random() * candidatesMkt.length)];
        state.marketCycleId = nextMkt.id;
        addLog("SIKLUS PASAR: " + nextMkt.icon + " " + nextMkt.name + " — " + nextMkt.desc, nextMkt.id === "recession" ? "danger" : "teal");
      }
    }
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
      emp.lateToday = false;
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
        ch.lateToday = false;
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

    const lobbyBonus = (hasUpgrade("glass_lobby") ? 8 : 0) + (hasRoomDecor("decor_aquarium") ? 6 : 0);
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
      probationDaysLeft: 3,
      history: ["Diterima (Masa Probation 3 Hari) pada Hari " + state.day + " (Gaji " + formatIDR(salary) + ")"]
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

    addCareerXP(emp.honest ? 45 : -25, emp.honest ? "Rekrutmen Jujur" : "Salah Rekrut");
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
    addCareerXP(26, "Drama Diselesaikan");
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
        addCareerXP(68, "Misi Direktur");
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


  // ================= LATECOMER & DISCIPLINARY HEARING ENGINE (v1.6.0) =================
  function evaluateTrackRecord(emp) {
    if (!emp) return { isBad: false, rating: "Baik", badge: "pill-sage", reasons: [] };
    const late = emp.lateCount || 0;
    const sp = emp.warnings || 0;
    const reasons = [];
    if (late >= 2) reasons.push("Sudah terlambat " + late + " kali");
    else if (late === 1) reasons.push("Terlambat pertama kali");
    if (sp >= 1) reasons.push("Memiliki " + sp + " Surat Peringatan (SP)");
    if (emp.coachedAfterLate) reasons.push("Pernah di-coaching disiplin namun masih mengulang");
    if (emp.honest === false) reasons.push("Terindikasi ketidakjujuran data CV");
    if ((emp.productivity || 70) < 62) reasons.push("Produktivitas rendah (" + (emp.productivity || 0) + "%)");

    const isBad = (late >= 3) || (late >= 2 && (sp >= 1 || emp.coachedAfterLate || emp.honest === false || (emp.productivity || 70) < 65));
    return {
      isBad: isBad,
      rating: isBad ? "TRACK RECORD BURUK (Layak Dipecat!)" : (late >= 2 ? "Perlu Pembinaan Tegas" : "Peringatan Awal"),
      badge: isBad ? "pill-danger" : "pill-warn",
      reasons: reasons
    };
  }

  function findEmployeeAnyLocation(empId) {
    if (!state) return null;
    const hqEmp = (state.employees || []).find(function (e) { return e.id === empId; });
    if (hqEmp) return { emp: hqEmp, branch: null };
    for (let i = 0; i < (state.branches || []).length; i++) {
      const br = state.branches[i];
      const bs = (br.staff || []).find(function (s) { return s.id === empId; });
      if (bs) return { emp: bs, branch: br };
    }
    return null;
  }

  function maybeTriggerLatecomer() {
    if (!state) return;
    const diff = getDifficultyObj();
    const activeBr = getActiveBranch();
    const pool = activeBr
      ? (activeBr.staff || []).filter(function (s) { return !s.onLeave && !s.needsLateHearing && !s.lateToday; })
      : (state.employees || []).filter(function (e) { return !e.onLeave && !e.pendingLeave && !e.needsLateHearing && !e.lateToday; });
    if (pool.length === 0) return;

    const hrisFactor = (activeBr && activeBr.upgrades && activeBr.upgrades.indexOf("br_hris") !== -1) ? 0.55 : 1.0;
    const pol = state.groupPolicy || { workStyle: "balanced" };
    const polFactor = pol.workStyle === "strict" ? 0.72 : (pol.workStyle === "flexible" ? 1.18 : 1.0);
    if (Math.random() > Math.min(0.82, (diff.lateRate || 0.42) * hrisFactor * polFactor)) return;

    const weighted = [];
    pool.forEach(function (e) {
      let w = 1;
      if ((e.lateCount || 0) >= 1) w += 3;
      if (e.honest === false) w += 3;
      if ((e.loyalty || 75) < 60) w += 2;
      if (e.workload === "overtime") w += 2;
      for (let k = 0; k < w; k++) weighted.push(e);
    });
    const chosen = weighted[Math.floor(Math.random() * weighted.length)];
    if (!chosen) return;

    const excuses = HRD.DATA.LATE_EXCUSES || ["Maaf terlambat, jalanan macet!"];
    const excuse = excuses[Math.floor(Math.random() * excuses.length)];
    chosen.lateCount = (chosen.lateCount || 0) + 1;
    chosen.lateToday = true;
    chosen.needsLateHearing = true;
    chosen.lateReason = excuse;
    if (!Array.isArray(chosen.attendanceHistory)) chosen.attendanceHistory = [];
    chosen.attendanceHistory.unshift("Hari " + state.day + " (" + formatTime(state.timeMinutes) + "): Terlambat #" + chosen.lateCount + " — " + excuse);

    chosen.x = HRD.CONFIG.SPOTS.entrance.x;
    chosen.y = HRD.CONFIG.SPOTS.entrance.y;
    chosen.commuteState = "in_office";
    chosen.activity = "idle";
    chosen.dramaPose = "sad";
    chosen.dramaTimer = 60;
    HRD.Character.moveTo(chosen, 20, 3, "SE");
    HRD.Character.say(chosen, "Maaf telat! " + excuse.slice(0, 26), 4.5);
    playDoorThrottled();
    HRD.Audio.playDrama();
    addLog("⏰ TERLAMBAT (#" + chosen.lateCount + "): " + chosen.name + " baru masuk lewat Pintu Resepsionis & berjalan menghadap HRD!", "danger");
    emit("latecomerArrived", { emp: chosen, branch: activeBr });
    emit("stateChanged", state);
  }

  function resolveLateHearing(empId, action) {
    const found = findEmployeeAnyLocation(empId);
    if (!found) return { ok: false, msg: "Karyawan tidak ditemukan." };
    const emp = found.emp;
    const br = found.branch;
    const track = evaluateTrackRecord(emp);
    const hrChar = br ? br.hrLeadChar : state.hrManager;

    emp.needsLateHearing = false;
    emp.dramaPose = null;
    emp.dramaTimer = 0;

    if (action === "warn") {
      emp.warnings = (emp.warnings || 0) + 1;
      emp.mood = clamp((emp.mood || 75) - 9, 5, 100);
      emp.loyalty = clamp((emp.loyalty || 75) - 4, 5, 100);
      emp.attendanceHistory.unshift("Hari " + state.day + ": Diberi Peringatan Resmi (SP" + emp.warnings + ") oleh HRD.");
      emp.history.unshift("Hari " + state.day + ": Peringatan terlambat (SP" + emp.warnings + ")");
      if (hrChar) HRD.Character.say(hrChar, "Ini peringatan SP" + emp.warnings + ", jangan telat lagi!", 3.6);
      HRD.Character.say(emp, "Baik Pak/Bu, saya janji tidak mengulangi.", 3.4);
      const spot = getHomeSpotForChar(emp);
      emp.activity = "working";
      HRD.Character.moveTo(emp, spot.x, spot.y, spot.facing);
      addCareerXP(22, "Peringatan Disiplin");
      HRD.Audio.playNotify();
      addLog("Sidang Telat: " + emp.name + " menerima SP" + emp.warnings + " lalu kembali ke meja kerjanya.", "warn");
    } else if (action === "coach") {
      emp.coachedAfterLate = true;
      emp.skill = clamp((emp.skill || 68) + 2, 1, 99);
      emp.mood = clamp((emp.mood || 75) + 6, 5, 100);
      emp.loyalty = clamp((emp.loyalty || 75) + 6, 5, 100);
      emp.attendanceHistory.unshift("Hari " + state.day + ": Coaching disiplin & evaluasi track record oleh HRD.");
      emp.history.unshift("Hari " + state.day + ": Coaching kedisiplinan HRD");
      if (hrChar) HRD.Character.say(hrChar, "Saya bantu coaching, tapi track record kamu saya pantau!", 3.8);
      HRD.Character.say(emp, "Terima kasih arahannya, saya akan lebih disiplin.", 3.4);
      const spot = getHomeSpotForChar(emp);
      emp.activity = "working";
      HRD.Character.moveTo(emp, spot.x, spot.y, spot.facing);
      addCareerXP(28, "Coaching Disiplin");
      HRD.Audio.playNotify();
      addLog("Sidang Telat: " + emp.name + " menjalani coaching disiplin (Track Record dipantau).", "teal");
    } else if (action === "fire") {
      if (hrChar) HRD.Character.say(hrChar, "Track record kamu buruk! KAMU SAYA PECAT!!!", 4.6);
      fxText(emp.x, emp.y, "KAMU SAYA PECAT!!!", "#E26262");

      const ghost = Object.assign({}, emp, {
        id: emp.id + "_fired_" + Date.now().toString(36),
        onLeave: false, pendingLeave: false, needsLateHearing: false, leaving: true,
        commuteState: "leaving", departTimer: 0, dramaPose: "sad", dramaTimer: 16
      });
      HRD.Character.say(ghost, "Baik Pak/Bu, saya terima keputusan ini... pamit.", 4.2);
      HRD.Character.moveTo(ghost, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");

      if (br) {
        br.staff = (br.staff || []).filter(function (s) { return s.id !== emp.id; });
        br.headcount = Math.max(0, br.staff.length);
        if (!Array.isArray(br.departingChars)) br.departingChars = [];
        br.departingChars.push(ghost);
        br.morale = clamp(br.morale + (track.isBad ? 4 : -5), 20, 100);
      } else {
        state.employees = state.employees.filter(function (e) { return e.id !== emp.id; });
        if (!Array.isArray(state.departingChars)) state.departingChars = [];
        state.departingChars.push(ghost);
      }

      if (track.isBad) {
        state.stats.badFired = (state.stats.badFired || 0) + 1;
        state.reputation = clamp(state.reputation + 2, 0, 100);
        state.employees.forEach(function (e) { e.mood = clamp(e.mood + 3, 5, 100); });
        addCareerXP(40, "Tegas Memecat Pelanggar");
        addLog("🔥 DIPECAT: '" + emp.name + ", kamu saya pecat!' — Keputusan tegas berbasis track record buruk (Reputasi +2, tim makin disiplin).", "teal");
      } else {
        state.reputation = clamp(state.reputation - 3, 0, 100);
        state.employees.forEach(function (e) { e.mood = clamp(e.mood - 4, 5, 100); });
        addLog("🔥 DIPECAT: " + emp.name + " langsung dipecat meski belum berulang/coaching (Reputasi -3).", "danger");
      }
      HRD.Audio.playDrama();
    } else {
      return { ok: false, msg: "Aksi sidang tidak valid." };
    }

    recalcCompanyMetrics();
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, track: track };
  }

  // ================= HIGH-STAKES TIMED CRISIS ENGINE (v1.6.0) =================
  function triggerTimedCrisis() {
    const crises = HRD.DATA.CRISES || [];
    if (crises.length === 0) return;
    const mkt = getMarketCycleObj();
    const activeEmps = state.employees.filter(function (e) { return !e.onLeave && !e.pendingLeave; });

    const candidates = crises.filter(function (cr) {
      if (cr.needsEmp && activeEmps.length < 2) return false;
      if (cr.id === "crisis_branch_scandal" && (state.branches || []).length === 0) return false;
      return true;
    });
    if (candidates.length === 0) return;

    let tpl = candidates[Math.floor(Math.random() * candidates.length)];
    if (mkt.id === "talent_war" && activeEmps.length >= 2 && Math.random() < 0.6) {
      tpl = crises.find(function (x) { return x.id === "crisis_poach"; }) || tpl;
    } else if (mkt.id === "audit_season" && Math.random() < 0.6) {
      tpl = crises.find(function (x) { return x.id === "crisis_audit"; }) || tpl;
    }

    const starEmp = activeEmps.slice().sort(function (a, b) { return b.skill - a.skill; })[0] || activeEmps[0];
    const repName = function (txt) { return String(txt || "").replace(/\{emp1\}/g, starEmp ? starEmp.name : "Karyawan"); };

    state.activeCrisis = {
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      desc: repName(tpl.desc),
      emp1Id: (tpl.needsEmp && starEmp) ? starEmp.id : null,
      timeLeftSec: tpl.timerSec || 45,
      maxTimeSec: tpl.timerSec || 45,
      timeoutPenalty: Object.assign({}, tpl.timeoutPenalty, { msg: repName(tpl.timeoutPenalty.msg) }),
      choices: tpl.choices.map(function (ch) {
        return { label: repName(ch.label), hint: repName(ch.hint), effects: ch.effects, result: repName(ch.result) };
      })
    };
    state.crisisCooldownHours = 7;
    HRD.Audio.playDrama();
    addLog("🚨 KRISIS DARURAT (" + state.activeCrisis.timeLeftSec + " dtk): " + state.activeCrisis.title, "danger");
    spawnCrisisVipVisitor(state.activeCrisis);
    emit("crisisTriggered", state.activeCrisis);
    emit("stateChanged", state);
  }

  function triggerCrisisTimeout() {
    if (!state || !state.activeCrisis) return;
    const cr = state.activeCrisis;
    const pen = cr.timeoutPenalty || {};
    dismissVipVisitorsByType("crisis");
    state.activeCrisis = null;

    if (pen.cash) recordFinance("Penalti Krisis", cr.title, pen.cash, "cash");
    if (pen.rep) state.reputation = clamp(state.reputation + pen.rep, 0, 100);
    if (pen.allMood) state.employees.forEach(function (e) { e.mood = clamp(e.mood + pen.allMood, 5, 100); });
    if (pen.allEnergy) state.employees.forEach(function (e) { e.energy = clamp(e.energy + pen.allEnergy, 5, 100); });
    if (pen.allBranchHealth) {
      (state.branches || []).forEach(function (b) {
        b.morale = clamp(b.morale + pen.allBranchHealth, 20, 100);
        b.productivity = clamp(b.productivity + Math.round(pen.allBranchHealth * 0.7), 20, 100);
      });
    }
    if (pen.resignEmp && cr.emp1Id) dismissEmployee(cr.emp1Id, "resign");

    HRD.Audio.playDrama();
    addLog("⏱️ KRISIS GAGAL DITANGANI: " + (pen.msg || cr.title), "danger");
    recalcCompanyMetrics();
    getGroupSummary();
    emit("crisisTimeout", { title: cr.title, msg: pen.msg });
    emit("stateChanged", state);
  }

  function resolveCrisis(choiceIdx) {
    if (!state || !state.activeCrisis) return { ok: false, msg: "Tidak ada krisis aktif." };
    const cr = state.activeCrisis;
    const ch = cr.choices[choiceIdx];
    if (!ch) return { ok: false, msg: "Pilihan tidak valid." };

    const ef = ch.effects || {};
    if (ef.hrBudget && ef.hrBudget < 0 && state.hrBudget < Math.abs(ef.hrBudget)) {
      return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(Math.abs(ef.hrBudget)) + ")." };
    }
    if (ef.cash && ef.cash < 0 && state.cash < Math.abs(ef.cash)) {
      return { ok: false, msg: "Kas perusahaan tidak cukup (" + formatIDR(Math.abs(ef.cash)) + ")." };
    }

    let resultMsg = ch.result;
    if (ef.auditCheck) {
      const dishonestCount = state.employees.filter(function (e) { return e.honest === false; }).length;
      const otCount = state.employees.filter(function (e) { return e.workload === "overtime"; }).length;
      const fine = dishonestCount * 6000000 + Math.max(0, otCount - 2) * 3500000;
      if (fine > 0) {
        recordFinance("Denda Audit", "Temuan Audit (" + dishonestCount + " CV palsu, " + otCount + " lembur)", -fine, "cash");
        state.reputation = clamp(state.reputation - 3, 0, 100);
        resultMsg = "Audit menemukan pelanggaran! Denda " + formatIDR(fine) + " dijatuhkan (Reputasi -3).";
      } else {
        state.reputation = clamp(state.reputation + 5, 0, 100);
        recordFinance("Insentif Kepatuhan", "Apresiasi Audit Bersih Tanpa Pelanggaran", 5000000, "hr");
        resultMsg = "Audit 100% BERSIH! Tim Anda jujur & patuh — Reputasi +5 & Bonus HR +Rp 5 Juta!";
      }
    }

    if (ef.hrBudget) recordFinance("Penanganan Krisis", cr.title, ef.hrBudget, "hr");
    if (ef.cash) recordFinance("Penanganan Krisis", cr.title, ef.cash, "cash");
    if (ef.rep) state.reputation = clamp(state.reputation + ef.rep, 0, 100);
    if (ef.allMood) state.employees.forEach(function (e) { e.mood = clamp(e.mood + ef.allMood, 5, 100); });
    if (ef.allEnergy) state.employees.forEach(function (e) { e.energy = clamp(e.energy + ef.allEnergy, 5, 100); });
    if (ef.allLoyalty) state.employees.forEach(function (e) { e.loyalty = clamp(e.loyalty + ef.allLoyalty, 5, 100); });
    if (ef.resetOvertime) state.employees.forEach(function (e) { if (e.workload === "overtime") e.workload = "normal"; });
    if (ef.allBranchHealth) {
      (state.branches || []).forEach(function (b) {
        b.morale = clamp(b.morale + ef.allBranchHealth, 20, 100);
        b.productivity = clamp(b.productivity + Math.round(ef.allBranchHealth * 0.6), 20, 100);
      });
    }

    const emp1 = cr.emp1Id ? state.employees.find(function (e) { return e.id === cr.emp1Id; }) : null;
    if (emp1) {
      if (ef.loyalty1) emp1.loyalty = clamp(emp1.loyalty + ef.loyalty1, 5, 100);
      if (ef.mood1) emp1.mood = clamp(emp1.mood + ef.mood1, 5, 100);
      if (ef.promote1 && emp1.level < 4) {
        emp1.level += 1;
        emp1.salary = Math.round((emp1.salary * 1.15) / 100000) * 100000;
        state.stats.promotions += 1;
      }
      if (ef.resignEmp) dismissEmployee(emp1.id, "resign");
    }

    dismissVipVisitorsByType("crisis");
    state.activeCrisis = null;
    state.stats.dramasResolved += 1;
    state.stats.crisesResolved = (state.stats.crisesResolved || 0) + 1;
    addCareerXP(ef.xp || 50, "Krisis Teratasi");
    HRD.Audio.playHire();
    addLog("✓ KRISIS TERATASI: " + resultMsg, "teal");
    recalcCompanyMetrics();
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, resultText: resultMsg };
  }

  function setDifficulty(diffId) {
    if (!state || !HRD.CONFIG.DIFFICULTIES[diffId]) return false;
    state.difficulty = diffId;
    addLog("Tingkat kesulitan diubah ke: " + HRD.CONFIG.DIFFICULTIES[diffId].label + ".", "teal");
    emit("stateChanged", state);
    return true;
  }

  function getMarketRanking() {
    if (!state) return [];
    const grp = getGroupSummary();
    const healthyBr = (state.branches || []).filter(function (b) { return (b.dailyNet || 0) >= 0 && (b.health || 0) >= 70; }).length;
    const losingBr = (state.branches || []).filter(function (b) { return (b.dailyNet || 0) < 0; }).length;
    const span = getSpanOfControlInfo();
    const playerScore = Math.round(
      Math.max(0, state.cash / 2000000) +
      state.stage * 115 +
      healthyBr * 220 -
      losingBr * 240 -
      span.excess * 85 +
      (grp.branchCount ? grp.avgBranchHealth * 1.6 : 0) +
      state.reputation * 3.0 +
      (state.avgProductivity || 0) * 2.0
    );
    const list = (HRD.CONFIG.COMPETITORS || []).map(function (c) {
      return { id: c.id, name: c.name, score: Math.round(c.baseScore + (state.day - 1) * c.dailyGrowth), isPlayer: false };
    });
    list.push({ id: "player", name: state.companyName + " (Grup Anda)", score: Math.max(0, playerScore), isPlayer: true });
    list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  // ================= DIRECTOR EXECUTIVE COMMAND (v1.6.0 — Lv.5 Power!) =================
  function directorRecruitToBranch(branchId, roleId, presetId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Rekrutmen kustom cabang khusus untuk Direktur Utama Grup (Lv.5)!" };
    const br = state.branches.find(function (b) { return b.id === branchId; });
    if (!br) return { ok: false, msg: "Cabang tidak ditemukan." };
    if (br.headcount >= br.targetHeadcount) return { ok: false, msg: "Formasi meja " + br.name + " sudah penuh!" };
    const cost = 3500000;
    if (state.hrBudget < cost) return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(cost) + ")." };

    recordFinance("Rekrutmen Direktur", "Penempatan Khusus ke " + br.name, -cost, "hr");
    const wsPool = HRD.CONFIG.WORKSTATIONS.filter(function (w) { return w.minStage <= getBranchRenderStage(br); });
    const usedWs = new Set((br.staff || []).map(function (s) { return s.workstationId; }));
    const freeWs = wsPool.find(function (w) { return !usedWs.has(w.id); }) || wsPool[(br.staff || []).length % wsPool.length];
    const newStf = HRD.Character.createSingleBranchStaff(br, (br.staff || []).length + 1, freeWs.id, roleId, presetId || null);
    newStf.skill = clamp(newStf.skill + 8, 70, 96);
    newStf.x = HRD.CONFIG.SPOTS.entrance.x;
    newStf.y = HRD.CONFIG.SPOTS.entrance.y;
    newStf.commuteState = "in_office";
    HRD.Character.moveTo(newStf, freeWs.seatX, freeWs.seatY, freeWs.facing);
    HRD.Character.say(newStf, "Siap bertugas atas arahan Direktur!", 3.8);
    br.staff.push(newStf);
    br.headcount = br.staff.length;
    br.productivity = clamp(br.productivity + 6, 25, 100);
    playDoorThrottled();
    HRD.Audio.playHire();
    addLog("👑 DIREKTUR: Menempatkan " + newStf.name + " (" + newStf.roleTitle + ") di " + br.name + "!", "teal");
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, staff: newStf };
  }

  function directorTransferStaff(empId, fromLocId, toLocId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Mutasi karyawan lintas cabang khusus untuk Direktur Utama Grup (Lv.5)!" };
    if (fromLocId === toLocId) return { ok: false, msg: "Lokasi asal dan tujuan sama." };

    let emp = null;
    const fromBr = fromLocId === "hq" ? null : state.branches.find(function (b) { return b.id === fromLocId; });
    const toBr = toLocId === "hq" ? null : state.branches.find(function (b) { return b.id === toLocId; });
    if (fromLocId !== "hq" && !fromBr) return { ok: false, msg: "Cabang asal tidak ditemukan." };
    if (toLocId !== "hq" && !toBr) return { ok: false, msg: "Cabang tujuan tidak ditemukan." };

    if (fromBr) {
      const idx = (fromBr.staff || []).findIndex(function (s) { return s.id === empId; });
      if (idx === -1) return { ok: false, msg: "Karyawan tidak ditemukan di " + fromBr.name + "." };
      emp = fromBr.staff[idx];
    } else {
      const idx = state.employees.findIndex(function (e) { return e.id === empId; });
      if (idx === -1) return { ok: false, msg: "Karyawan tidak ditemukan di HQ." };
      if (state.employees.length <= 2) return { ok: false, msg: "Minimal 2 karyawan harus tetap berada di HQ." };
      emp = state.employees[idx];
    }

    let destWs = null;
    if (toBr) {
      if (toBr.headcount >= toBr.targetHeadcount) return { ok: false, msg: toBr.name + " sudah penuh!" };
      const wsPool = HRD.CONFIG.WORKSTATIONS.filter(function (w) { return w.minStage <= getBranchRenderStage(toBr); });
      const used = new Set((toBr.staff || []).map(function (s) { return s.workstationId; }));
      destWs = wsPool.find(function (w) { return !used.has(w.id); }) || wsPool[0];
    } else {
      const freeHq = getFreeWorkstations();
      if (freeHq.length === 0) return { ok: false, msg: "Tidak ada workstation kosong di HQ!" };
      destWs = freeHq[0];
    }

    if (fromBr) {
      fromBr.staff = fromBr.staff.filter(function (s) { return s.id !== empId; });
      fromBr.headcount = fromBr.staff.length;
    } else {
      state.employees = state.employees.filter(function (e) { return e.id !== empId; });
    }

    emp.kind = toBr ? "branch_staff" : "employee";
    emp.branchId = toBr ? toBr.id : null;
    emp.workstationId = destWs.id;
    emp.x = HRD.CONFIG.SPOTS.entrance.x;
    emp.y = HRD.CONFIG.SPOTS.entrance.y;
    emp.commuteState = "in_office";
    emp.activity = "working";
    HRD.Character.moveTo(emp, destWs.seatX, destWs.seatY, destWs.facing);
    HRD.Character.say(emp, "Siap mutasi ke " + (toBr ? toBr.city : "Kantor Pusat") + "!", 3.6);
    emp.history.unshift("Hari " + state.day + ": Dimutasi Direktur ke " + (toBr ? toBr.name : "HQ"));

    if (toBr) {
      toBr.staff.push(emp);
      toBr.headcount = toBr.staff.length;
      toBr.productivity = clamp(toBr.productivity + 5, 25, 100);
    } else {
      state.employees.push(emp);
    }

    HRD.Audio.playNotify();
    addLog("👑 MUTASI GRUP: " + emp.name + " dipindahkan dari " + (fromBr ? fromBr.city : "HQ") + " → " + (toBr ? toBr.city : "HQ") + ".", "teal");
    recalcCompanyMetrics();
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true };
  }

  function directorSetOfficeTheme(locId, themeId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Renovasi desain interior khusus untuk Direktur Utama Grup (Lv.5)!" };
    const thm = (HRD.CONFIG.BRANCH_THEMES || {})[themeId];
    if (!thm) return { ok: false, msg: "Tema desain tidak ditemukan." };
    const cost = 12000000;
    if (state.cash < cost) return { ok: false, msg: "Kas perusahaan belum cukup (" + formatIDR(cost) + ")." };

    if (locId === "hq") {
      state.hqThemeId = themeId;
    } else {
      const br = state.branches.find(function (b) { return b.id === locId; });
      if (!br) return { ok: false, msg: "Cabang tidak ditemukan." };
      br.themeId = themeId;
      br.morale = clamp(br.morale + 6, 20, 100);
    }
    recordFinance("Desain Interior", "Renovasi Tema '" + thm.themeName + "' di " + (locId === "hq" ? "HQ" : locId), -cost, "cash");
    state.reputation = clamp(state.reputation + 2, 0, 100);
    HRD.Audio.playHire();
    state.stats.themesApplied = (state.stats.themesApplied || 0) + 1;
    addLog("🎨 RENOVASI DIREKTUR: Desain kantor diperbarui menjadi tema '" + thm.themeName + "'!", "teal");
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true, theme: thm };
  }

  function directorBuyBranchUpgrade(branchId, upgradeId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Upgrade fasilitas cabang khusus untuk Direktur Utama Grup (Lv.5)!" };
    const br = state.branches.find(function (b) { return b.id === branchId; });
    const up = (HRD.CONFIG.BRANCH_UPGRADES || []).find(function (u) { return u.id === upgradeId; });
    if (!br || !up) return { ok: false, msg: "Cabang atau fasilitas tidak ditemukan." };
    if (!Array.isArray(br.upgrades)) br.upgrades = [];
    if (br.upgrades.indexOf(upgradeId) !== -1) return { ok: false, msg: up.name + " sudah terpasang di " + br.name + "." };
    if (state.cash < up.cost) return { ok: false, msg: "Kas perusahaan tidak cukup (" + formatIDR(up.cost) + ")." };

    recordFinance("Upgrade Cabang", up.name + " — " + br.name, -up.cost, "cash");
    br.upgrades.push(upgradeId);
    br.morale = clamp(br.morale + (up.moraleBonus || 0), 20, 100);
    br.productivity = clamp(br.productivity + (up.prodBonus || 0), 25, 100);
    HRD.Audio.playHire();
    addLog("🏢 UPGRADE CABANG: " + up.name + " dipasang di " + br.name + "!", "teal");
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true };
  }

  function directorManageBranchStaff(branchId, empId, action, payload) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Pengaturan detail staf cabang terbuka penuh di jabatan Direktur Utama Grup (Lv.5)!" };
    const br = state.branches.find(function (b) { return b.id === branchId; });
    if (!br) return { ok: false, msg: "Cabang tidak ditemukan." };
    const emp = (br.staff || []).find(function (s) { return s.id === empId; });
    if (!emp) return { ok: false, msg: "Staf cabang tidak ditemukan." };

    if (action === "role") {
      const roleObj = HRD.CONFIG.ROLES.find(function (r) { return r.id === payload; });
      if (!roleObj) return { ok: false, msg: "Posisi tidak valid." };
      emp.roleId = roleObj.id;
      emp.roleTitle = roleObj.title;
      emp.dept = roleObj.dept;
      emp.history.unshift("Hari " + state.day + ": Direktur mengubah posisi menjadi " + roleObj.title);
      addLog("👑 Posisi " + emp.name + " di " + br.city + " diubah menjadi " + roleObj.title + ".", "teal");
    } else if (action === "desk") {
      const ws = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === payload; });
      if (!ws) return { ok: false, msg: "Meja tidak ditemukan." };
      emp.workstationId = ws.id;
      emp.activity = "working";
      HRD.Character.moveTo(emp, ws.seatX, ws.seatY, ws.facing);
      addLog("👑 " + emp.name + " dipindahkan ke " + ws.label + " (" + br.city + ").", "info");
    } else if (action === "workload") {
      emp.workload = payload || "normal";
      addLog("Jadwal " + emp.name + " (" + br.city + ") diubah menjadi " + emp.workload.toUpperCase() + ".", "info");
    } else if (action === "promote") {
      if (emp.level >= 4) return { ok: false, msg: "Sudah level maksimal." };
      emp.level += 1;
      emp.skill = clamp(emp.skill + 5, 1, 99);
      emp.mood = clamp(emp.mood + 16, 0, 100);
      emp.celebrateTimer = 3.5;
      br.productivity = clamp(br.productivity + 4, 25, 100);
      HRD.Audio.playHire();
      addLog("👑 " + emp.name + " (" + br.city + ") dipromosikan ke Lv." + emp.level + "!", "teal");
    } else if (action === "fire") {
      return resolveLateHearing(empId, "fire");
    }
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true };
  }

  function directorSetGroupPolicy(policyKey, value) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (getCareerLevel() < 5) return { ok: false, msg: "Kebijakan Grup Nasional khusus untuk Direktur Utama Grup (Lv.5)!" };
    if (!state.groupPolicy) state.groupPolicy = { workStyle: "balanced", payPolicy: "standard" };
    state.groupPolicy[policyKey] = value;
    addLog("👑 KEBIJAKAN GRUP: " + policyKey + " diubah ke " + String(value).toUpperCase() + " untuk seluruh kantor.", "teal");
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true };
  }


  // ================= v1.7.0 CALENDAR, THR, OUTING, TENDER, UNION, PROBATION, MENTOR, VIP, DECOR & ACHIEVEMENTS =================
  function getCalendarInfo(dayNum) {
    const d = Math.max(1, dayNum || (state ? state.day : 1));
    const dpm = HRD.CONFIG.DAYS_PER_MONTH || 5;
    const months = HRD.CONFIG.CALENDAR_MONTHS || ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    const totalMonthIdx = Math.floor((d - 1) / dpm);
    const monthIdx = totalMonthIdx % 12; // 0..11
    const yearNum = Math.floor(totalMonthIdx / 12) + 1;
    const dayInMonth = ((d - 1) % dpm) + 1;
    const dayOfYear = ((d - 1) % (dpm * 12)) + 1; // 1..60
    const thrDay = dpm * 4; // Day 20 of each 60-day year (end of April)
    const taxDay = dpm * 12; // Day 60 of each year (end of December)
    const daysToTHR = dayOfYear <= thrDay ? (thrDay - dayOfYear) : (dpm * 12 - dayOfYear + thrDay);
    const daysToTax = taxDay - dayOfYear;
    return {
      monthNum: monthIdx + 1,
      monthName: months[monthIdx],
      shortMonth: months[monthIdx].slice(0, 3),
      yearNum: yearNum,
      dayInMonth: dayInMonth,
      dayOfYear: dayOfYear,
      daysToTHR: daysToTHR,
      daysToTax: daysToTax
    };
  }

  function getTotalGroupHeadcount() {
    if (!state) return 0;
    const hq = (state.employees || []).length;
    const brs = (state.branches || []).reduce(function (a, b) { return a + (b.headcount || (b.staff ? b.staff.length : 0)); }, 0);
    return hq + brs;
  }

  // --- Physical VIP Visitors (Walk in/out via Receptionist Door!) ---
  function spawnVipVisitor(visitorType, name, roleTitle, presetId, badgeText, badgeBg, destSpot, greeting) {
    if (!state) return null;
    if (!Array.isArray(state.visitors)) state.visitors = [];
    const vis = HRD.Character.createVipVisitor(visitorType, name, roleTitle, presetId, badgeText, badgeBg, destSpot);
    HRD.Character.moveTo(vis, vis.destSpot.x, vis.destSpot.y, vis.destSpot.facing || "NE");
    if (greeting) HRD.Character.say(vis, greeting, 4.2);
    state.visitors.push(vis);
    playDoorThrottled();
    return vis;
  }

  function spawnCrisisVipVisitor(cr) {
    if (!cr) return;
    if (cr.id === "crisis_audit") {
      spawnVipVisitor("crisis", "Inspektor Disnaker", "Tim Audit Kepatuhan", "preset_jenderal", "INSPEKTOR", "#C54B4B", HRD.CONFIG.SPOTS.meetingSeats[0], "Permisi, inspeksi mendadak Disnaker!");
    } else if (cr.id === "crisis_client") {
      spawnVipVisitor("crisis", "Klien Korporat VIP", "Direktur Klien Utama", "preset_sultan", "KLIEN VIP", "#C98A2E", HRD.CONFIG.SPOTS.meetingSeats[2], "Saya perlu penjelasan soal SLA hari ini!");
    } else if (cr.id === "crisis_poach") {
      spawnVipVisitor("crisis", "Headhunter Rival", "Perekrut Kompetitor", "preset_podcast", "RIVAL", "#7D2D3B", HRD.CONFIG.SPOTS.waitingSeats[0], "Halo, saya ingin bertemu talenta bintang Anda...");
    }
  }

  function dismissVipVisitorsByType(vType) {
    if (!state || !Array.isArray(state.visitors)) return;
    state.visitors.forEach(function (v) {
      if (!vType || v.visitorType === vType) {
        v.leaving = true;
        v.activity = "idle";
        HRD.Character.say(v, "Terima kasih, saya pamit dulu.", 2.8);
        HRD.Character.moveTo(v, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
      }
    });
  }

  function tickVipVisitors(dt, speedMul) {
    if (!state || !Array.isArray(state.visitors)) return;
    for (let i = state.visitors.length - 1; i >= 0; i--) {
      const v = state.visitors[i];
      HRD.Character.updateMovementAndPose(v, dt, Math.max(1.2, speedMul));
      if (v.leaving) {
        v.leaveTimer = (v.leaveTimer || 0) + dt;
        if (isAtEntranceDoor(v) || v.leaveTimer > 15) {
          playDoorThrottled();
          state.visitors.splice(i, 1);
        }
      } else if (v.autoLeaveAfter) {
        v.autoLeaveAfter -= dt;
        if (v.autoLeaveAfter <= 0) {
          v.leaving = true;
          HRD.Character.moveTo(v, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
        }
      }
    }
  }

  // --- Seasonal Calendar Events (THR & Mudik, Outing, Annual Tax Closing) ---
  function checkSeasonalCalendarEvents() {
    if (!state || state.activeSeasonalEvent) return;
    const cal = getCalendarInfo(state.day);
    const dpm = HRD.CONFIG.DAYS_PER_MONTH || 5;
    const hqSalary = (state.employees || []).reduce(function (a, e) { return a + (e.salary || 5500000); }, 0);
    const brEstSalary = (state.branches || []).reduce(function (a, b) { return a + (b.headcount || 4) * 2800000; }, 0);

    if (cal.dayOfYear === dpm * 4) {
      // Month 4 end: MUSIM THR & MUDIK!
      const thrFull = Math.round((hqSalary + brEstSalary) * 0.55);
      const thrPartial = Math.round(thrFull * 0.6);
      state.activeSeasonalEvent = {
        type: "thr_mudik",
        title: "🧧 Musim THR & Cuti Mudik Tahunan!",
        desc: "Memasuki puncak bulan April (Tahun " + cal.yearNum + ")! Seluruh karyawan HQ & cabang menantikan pencairan THR dan sebagian staf mengajukan izin mudik 1 hari.",
        thrFull: thrFull,
        choices: [
          { label: "Bayar THR Penuh 100% (" + formatIDR(thrFull) + " Kas)", hint: "Moral +16, Loyalitas +18, Reputasi +6, Serikat +18, & buka Achievement Siap THR!", effects: { cash: -thrFull, allMood: 16, allLoyalty: 18, rep: 6, unionSat: 18, mudikLeave: true, thrFullPaid: true, xp: 90 }, result: "THR cair 100%! Seluruh grup bersorak gembira dan loyalitas melonjak!" },
          { label: "Bayar THR Bertahap 60% (" + formatIDR(thrPartial) + " Kas)", hint: "Ringankan arus kas, tapi moral turun -5 & kepuasan serikat -8.", effects: { cash: -thrPartial, allMood: -5, unionSat: -8, rep: -1, mudikLeave: true, xp: 35 }, result: "Karyawan menerima cicilan THR meski sebagian sedikit kecewa." },
          { label: "Tunda Pembayaran THR (Risiko Demo & Penalti!)", hint: "Hemat kas sementara, tapi Reputasi -10, Moral -18, & risiko mogok tinggi!", effects: { allMood: -18, allLoyalty: -16, unionSat: -28, rep: -10, mudikLeave: true, xp: 10 }, result: "Penundaan THR memicu kekecewaan besar dan keluhan keras dari Serikat!" }
        ]
      };
      HRD.Audio.playNotify();
      addLog("🧧 MUSIM THR & MUDIK: Siapkan pencairan THR grup pada bulan " + cal.monthName + " Tahun " + cal.yearNum + "!", "warn");
      emit("seasonalEventTriggered", state.activeSeasonalEvent);
    } else if (cal.dayOfYear === dpm * 7) {
      // Month 7 end: OUTING / FAMILY GATHERING!
      const outCost = Math.min(24000000, 4500000 + getTotalGroupHeadcount() * 450000);
      state.activeSeasonalEvent = {
        type: "outing_season",
        title: "🏖️ Musim Outing & Family Gathering Grup!",
        desc: "Pertengahan Tahun " + cal.yearNum + "! Momen ideal untuk menyegarkan stamina seluruh karyawan HQ & cabang.",
        choices: [
          { label: "Gelar Family Gathering & Outing Besar (" + formatIDR(outCost) + " HR/Kas)", hint: "Moral +18, Energi 100%, Relasi tim +16, Kesehatan cabang +10, Reputasi +5!", effects: { smartBudget: -outCost, allMood: 18, fullEnergy: true, allRel: 16, allBranchHealth: 10, unionSat: 15, rep: 5, xp: 85 }, result: "Outing sukses meriah! Seluruh tim kembali segar, kompak, dan penuh semangat!" },
          { label: "Makan Bersama & Games di Kantor (Rp 3.000.000 HR)", hint: "Hemat biaya dengan peningkatan moral +8 & relasi +8.", effects: { hrBudget: -3000000, allMood: 8, allRel: 8, unionSat: 6, rep: 2, xp: 45 }, result: "Acara keakraban di kantor berlangsung hangat dan seru." },
          { label: "Fokus Target — Lewati Outing Tahun Ini", hint: "Tidak keluar biaya, tapi moral turun sedikit -4.", effects: { allMood: -4, unionSat: -5, xp: 10 }, result: "Tim melanjutkan rutinitas tanpa agenda rekreasi pertengahan tahun." }
        ]
      };
      HRD.Audio.playNotify();
      emit("seasonalEventTriggered", state.activeSeasonalEvent);
    } else if (cal.dayOfYear === dpm * 12) {
      // Month 12 end: TUTUP BUKU & PAJAK TAHUNAN!
      const taxBase = Math.max(8000000, Math.round(Math.max(0, state.cash) * 0.08 + (state.branches || []).length * 4500000));
      const bonusEnd = Math.round(taxBase * 0.45);
      state.activeSeasonalEvent = {
        type: "annual_tax",
        title: "📊 Tutup Buku & Pajak Tahunan (Tahun " + cal.yearNum + ")",
        desc: "Akhir Desember Tahun " + cal.yearNum + "! Saatnya menyelesaikan kewajiban pajak tahunan perusahaan dan mengevaluasi pembagian bonus akhir tahun.",
        choices: [
          { label: "Bayar Pajak Tepat Waktu + Bonus Akhir Tahun (" + formatIDR(taxBase + bonusEnd) + " Kas)", hint: "Kepatuhan sempurna: Reputasi +8, Moral +14, Kepuasan Serikat +15!", effects: { cash: -(taxBase + bonusEnd), allMood: 14, allLoyalty: 12, unionSat: 15, rep: 8, xp: 110 }, result: "Tutup buku Tahun " + cal.yearNum + " gemilang! Kepatuhan pajak & apresiasi tim dipuji Dewan." },
          { label: "Bayar Pajak Tepat Waktu Saja (" + formatIDR(taxBase) + " Kas)", hint: "Aman secara hukum & menjaga kas tetap sehat (Reputasi +3).", effects: { cash: -taxBase, rep: 3, xp: 65 }, result: "Kewajiban pajak tahunan Tahun " + cal.yearNum + " tuntas tepat waktu." },
          { label: "Ajukan Relaksasi Cicilan Pajak (" + formatIDR(Math.round(taxBase * 0.5)) + " Kas)", hint: "Hemat kas jangka pendek tapi kena biaya administrasi & Reputasi -4.", effects: { cash: -Math.round(taxBase * 0.5), rep: -4, xp: 20 }, result: "Relaksasi pajak disetujui dengan catatan pengawasan fiskal." }
        ]
      };
      HRD.Audio.playNotify();
      addLog("📊 TUTUP BUKU TAHUN " + cal.yearNum + ": Selesaikan kewajiban pajak & laporan tahunan!", "warn");
      emit("seasonalEventTriggered", state.activeSeasonalEvent);
    }
  }

  function resolveSeasonalEvent(choiceIdx) {
    if (!state || !state.activeSeasonalEvent) return { ok: false, msg: "Tidak ada acara musiman aktif." };
    const ev = state.activeSeasonalEvent;
    const ch = ev.choices[choiceIdx];
    if (!ch) return { ok: false, msg: "Pilihan tidak valid." };
    const ef = ch.effects || {};

    if (ef.hrBudget && ef.hrBudget < 0 && state.hrBudget < Math.abs(ef.hrBudget)) {
      return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(Math.abs(ef.hrBudget)) + ")." };
    }
    if (ef.smartBudget && ef.smartBudget < 0) {
      const need = Math.abs(ef.smartBudget);
      if (state.hrBudget >= need) recordFinance("Outing Grup", ev.title, -need, "hr");
      else recordFinance("Outing Grup", ev.title, -need, "cash");
      state.lastOutingDay = state.day;
    }
    if (ef.hrBudget) recordFinance("Kalender Tahunan", ev.title, ef.hrBudget, "hr");
    if (ef.cash) recordFinance("Kalender Tahunan", ev.title, ef.cash, "cash");
    if (ef.rep) state.reputation = clamp(state.reputation + ef.rep, 0, 100);
    if (ef.allMood) state.employees.forEach(function (e) { e.mood = clamp(e.mood + ef.allMood, 5, 100); });
    if (ef.allLoyalty) state.employees.forEach(function (e) { e.loyalty = clamp(e.loyalty + ef.allLoyalty, 5, 100); });
    if (ef.fullEnergy) state.employees.forEach(function (e) { e.energy = 100; });
    if (ef.allRel) {
      state.employees.forEach(function (e1) {
        state.employees.forEach(function (e2) {
          if (e1.id !== e2.id) e1.relationships[e2.id] = clamp((e1.relationships[e2.id] || 55) + ef.allRel, 0, 100);
        });
      });
    }
    if (ef.allBranchHealth) {
      (state.branches || []).forEach(function (b) {
        b.morale = clamp(b.morale + ef.allBranchHealth, 20, 100);
        b.productivity = clamp(b.productivity + Math.round(ef.allBranchHealth * 0.5), 20, 100);
      });
    }
    if (ef.unionSat && state.union) {
      state.union.satisfaction = clamp(state.union.satisfaction + ef.unionSat, 0, 100);
    }
    if (ef.thrFullPaid) state.stats.thrPaidFull = (state.stats.thrPaidFull || 0) + 1;

    // Mudik seasonal leave for ~25% of HQ employees (1 day)
    if (ef.mudikLeave && state.employees.length >= 3) {
      const mudikCount = Math.max(1, Math.floor(state.employees.length * 0.25));
      state.employees.slice(0, mudikCount).forEach(function (e) {
        if (!e.onLeave) {
          e.onLeave = true;
          e.leaveDaysLeft = 1;
          e.commuteState = "away";
          e.history.unshift("Hari " + state.day + ": Cuti mudik musiman (1 hari).");
        }
      });
      addLog("🚗 " + mudikCount + " karyawan mengambil cuti mudik 1 hari dan akan kembali segar besok.", "info");
    }

    state.activeSeasonalEvent = null;
    addCareerXP(ef.xp || 50, ev.title);
    HRD.Audio.playHire();
    addLog(ch.result, "teal");
    recalcCompanyMetrics();
    getGroupSummary();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true, resultText: ch.result };
  }

  function holdCompanyOuting() {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (state.day - (state.lastOutingDay || -20) < 10) {
      return { ok: false, msg: "Outing baru bisa digelar lagi dalam " + (10 - (state.day - state.lastOutingDay)) + " hari kerja." };
    }
    const cost = Math.min(20000000, 3800000 + getTotalGroupHeadcount() * 400000);
    if (state.hrBudget < cost && state.cash < cost) {
      return { ok: false, msg: "Anggaran HR / Kas tidak cukup (" + formatIDR(cost) + ")." };
    }
    recordFinance("Outing / Gathering", "Family Gathering & Outing Karyawan Grup", -cost, state.hrBudget >= cost ? "hr" : "cash");
    state.lastOutingDay = state.day;
    state.employees.forEach(function (e) {
      e.mood = clamp(e.mood + 16, 0, 100);
      e.energy = clamp(e.energy + 25, 0, 100);
      e.loyalty = clamp(e.loyalty + 10, 0, 100);
      e.celebrateTimer = 3.5;
      state.employees.forEach(function (o) {
        if (o.id !== e.id) e.relationships[o.id] = clamp((e.relationships[o.id] || 55) + 12, 0, 100);
      });
    });
    (state.branches || []).forEach(function (b) { b.morale = clamp(b.morale + 10, 20, 100); });
    if (state.union) state.union.satisfaction = clamp(state.union.satisfaction + 12, 0, 100);
    state.reputation = clamp(state.reputation + 3, 0, 100);
    addCareerXP(65, "Outing Grup");
    HRD.Audio.playHire();
    fxConfetti(state.hrManager.x, state.hrManager.y, 26);
    addLog("🏖️ Outing & Family Gathering sukses digelar! Moral +16, Relasi +12, Kesehatan Cabang naik!", "teal");
    recalcCompanyMetrics();
    getGroupSummary();
    emit("stateChanged", state);
    return { ok: true, cost: cost };
  }

  // --- Active Client Tenders Engine ---
  function buildFreshTenderOffers() {
    const cat = HRD.CONFIG.TENDERS_CATALOG || [];
    const shuffled = cat.slice().sort(function () { return Math.random() - 0.5; });
    return shuffled.slice(0, 3).map(function (t) { return Object.assign({}, t); });
  }

  function startTender(tenderId, memberKeys) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (state.activeTender) return { ok: false, msg: "Masih ada proyek tender aktif yang berjalan!" };
    const tpl = (state.availableTenders || []).find(function (t) { return t.id === tenderId; });
    if (!tpl) return { ok: false, msg: "Tender tidak ditemukan." };
    if (!Array.isArray(memberKeys) || memberKeys.length < tpl.minTeam || memberKeys.length > tpl.maxTeam) {
      return { ok: false, msg: "Pilih antara " + tpl.minTeam + " sampai " + tpl.maxTeam + " anggota tim proyek!" };
    }
    const members = [];
    memberKeys.forEach(function (mk) {
      const found = findEmployeeAnyLocation(mk);
      if (found && !found.emp.onLeave) {
        members.push({ id: found.emp.id, name: found.emp.name, loc: found.branch ? found.branch.city : "HQ" });
      }
    });
    if (members.length < tpl.minTeam) return { ok: false, msg: "Anggota aktif yang dipilih belum memenuhi kuota minimal." };

    state.activeTender = Object.assign({}, tpl, {
      memberIds: members.map(function (m) { return m.id; }),
      memberSummary: members,
      progressPoints: 0,
      daysLeft: tpl.durationDays,
      startDay: state.day
    });
    // Client VIP walks into Meeting Room to sign kick-off!
    const vis = spawnVipVisitor("tender_kickoff", tpl.client, "Perwakilan Klien Tender", "preset_bendahara", "KLIEN VIP", "#2F6F73", HRD.CONFIG.SPOTS.meetingSeats[1], "Selamat! Proyek " + tpl.title.slice(0, 22) + " resmi dimulai!");
    if (vis) vis.autoLeaveAfter = 14;
    HRD.Audio.playHire();
    addLog("📑 TENDER DIMULAI: " + tpl.title + " (" + members.length + " personel, tenggat " + tpl.durationDays + " hari).", "teal");
    emit("stateChanged", state);
    return { ok: true, tender: state.activeTender };
  }

  function stepActiveTenderDaily() {
    if (!state || !state.activeTender) return;
    const t = state.activeTender;
    let dailyGain = 0;
    (t.memberIds || []).forEach(function (mid) {
      const found = findEmployeeAnyLocation(mid);
      if (!found || found.emp.onLeave) return;
      const e = found.emp;
      const contrib = Math.round((e.skill || 68) * 0.42 + (e.productivity || 70) * 0.36 + (e.level || 1) * 5);
      dailyGain += contrib;
      e.energy = clamp((e.energy || 80) - 10, 10, 100);
    });
    t.progressPoints = Math.min(t.targetPoints, (t.progressPoints || 0) + dailyGain);
    t.daysLeft = Math.max(0, (t.daysLeft || 1) - 1);

    if (t.progressPoints >= t.targetPoints) {
      recordFinance("Bonus Tender Klien", "Selesai: " + t.title, t.rewardCash, "cash");
      if (t.rewardHrBudget) recordFinance("Bonus HR Tender", "Insentif Tim: " + t.title, t.rewardHrBudget, "hr");
      state.reputation = clamp(state.reputation + t.rewardRep, 0, 100);
      addCareerXP(t.rewardXP, "Menang Tender");
      state.completedTenders.unshift({ title: t.title, trophyName: t.trophyName, day: state.day, rewardCash: t.rewardCash });
      state.activeTender = null;
      state.availableTenders = buildFreshTenderOffers();
      if (state.director) {
        state.director.celebrateTimer = 4.0;
        fxConfetti(state.director.x, state.director.y, 32);
        fxText(state.director.x, state.director.y, "TENDER MENANG!", "#F4CE74");
      }
      const vis = spawnVipVisitor("tender_win", t.client, "Penyerahan Piala Klien", "preset_sultan", "KLIEN VIP", "#B0822B", HRD.CONFIG.SPOTS.meetingSeats[1], "Hasil proyek luar biasa! Bonus cair!");
      if (vis) vis.autoLeaveAfter = 14;
      HRD.Audio.playHire();
      addLog("🏆 TENDER BERHASIL: '" + t.title + "' tuntas! Kas +" + formatIDR(t.rewardCash) + ", Rep +" + t.rewardRep + " & Piala baru masuk Ruang Direktur!", "teal");
      emit("tenderCompleted", { ok: true, tender: t });
    } else if (t.daysLeft <= 0) {
      recordFinance("Penalti Tender", "Gagal SLA: " + t.title, -t.penaltyCash, "cash");
      state.reputation = clamp(state.reputation - t.penaltyRep, 0, 100);
      state.activeTender = null;
      state.availableTenders = buildFreshTenderOffers();
      HRD.Audio.playDrama();
      addLog("❌ TENDER GAGAL: '" + t.title + "' melewati batas waktu! Denda -" + formatIDR(t.penaltyCash) + " & Reputasi -" + t.penaltyRep + ".", "danger");
      emit("tenderCompleted", { ok: false, tender: t });
    }
  }

  // --- Probation System (3-Day Trial) ---
  function stepProbationDaily() {
    if (!state) return;
    (state.employees || []).forEach(function (emp) {
      if (emp.probationDaysLeft > 0) {
        emp.probationDaysLeft -= 1;
        if (emp.probationDaysLeft === 0) {
          emp.probationReviewPending = true;
          addLog("📝 MASA PROBATION SELESAI: Evaluasi " + emp.name + " sekarang (Angkat Tetap / Tidak Diperpanjang tanpa penalti reputasi)!", "warn");
          HRD.Audio.playNotify();
        }
      }
    });
  }

  function resolveProbation(empId, decision) {
    const emp = (state.employees || []).find(function (e) { return e.id === empId; });
    if (!emp) return { ok: false, msg: "Karyawan tidak ditemukan." };
    emp.probationDaysLeft = 0;
    emp.probationReviewPending = false;
    state.stats.probationsReviewed = (state.stats.probationsReviewed || 0) + 1;

    if (decision === "confirm") {
      emp.mood = clamp(emp.mood + 14, 0, 100);
      emp.loyalty = clamp(emp.loyalty + 16, 0, 100);
      emp.celebrateTimer = 3.6;
      emp.history.unshift("Hari " + state.day + ": Resmi diangkat sebagai Karyawan Tetap.");
      HRD.Character.say(emp, "Yes! Resmi jadi karyawan tetap!", 3.8);
      fxText(emp.x, emp.y, "KARYAWAN TETAP!", "#5EC17E");
      fxConfetti(emp.x, emp.y, 18);
      addCareerXP(35, "Evaluasi Probation");
      HRD.Audio.playHire();
      addLog("✓ PROBATION LULUS: " + emp.name + " resmi diangkat menjadi Karyawan Tetap!", "teal");
    } else {
      // Clean non-renewal: walks out through Receptionist Door with ZERO reputation penalty!
      state.employees = state.employees.filter(function (e) { return e.id !== empId; });
      const ghost = Object.assign({}, emp, {
        id: emp.id + "_probexit_" + Date.now().toString(36),
        onLeave: false, pendingLeave: false, leaving: true,
        commuteState: "leaving", departTimer: 0, dramaPose: "sad", dramaTimer: 12
      });
      HRD.Character.say(ghost, "Baik, terima kasih atas kesempatan masa percobaan ini.", 3.6);
      HRD.Character.moveTo(ghost, HRD.CONFIG.SPOTS.entrance.x, HRD.CONFIG.SPOTS.entrance.y, "SW");
      state.departingChars.push(ghost);
      addCareerXP(emp.honest === false || emp.lateCount > 0 ? 40 : 20, "Evaluasi Probation");
      HRD.Audio.playNotify();
      addLog("📝 PROBATION TIDAK DIPERPANJANG: " + emp.name + " dilepas secara profesional (0 penalti reputasi).", "info");
    }
    recalcCompanyMetrics();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true };
  }

  // --- Mentoring, Zen Garden Daily & Cinlok / Kubu Social Events ---
  function assignMentor(seniorId, juniorId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    if (seniorId === juniorId) return { ok: false, msg: "Mentor dan mentee harus berbeda." };
    const sen = state.employees.find(function (e) { return e.id === seniorId; });
    const jun = state.employees.find(function (e) { return e.id === juniorId; });
    if (!sen || !jun) return { ok: false, msg: "Karyawan tidak ditemukan." };
    if ((sen.level || 1) < 2 && (sen.skill || 0) < 72) {
      return { ok: false, msg: "Mentor harus minimal Level 2 atau Skill ≥ 72!" };
    }
    // Clear previous pairings cleanly
    state.employees.forEach(function (e) {
      if (e.mentorId === sen.id) e.mentorId = null;
      if (e.menteeId === jun.id) e.menteeId = null;
    });
    sen.menteeId = jun.id;
    jun.mentorId = sen.id;
    sen.relationships[jun.id] = clamp((sen.relationships[jun.id] || 55) + 12, 0, 100);
    jun.relationships[sen.id] = clamp((jun.relationships[sen.id] || 55) + 12, 0, 100);
    state.stats.mentorsPaired = (state.stats.mentorsPaired || 0) + 1;
    HRD.Character.say(sen, "Ayo " + jun.name.split(" ")[0] + ", saya bimbing biar makin jago!", 3.6);
    fxText(jun.x, jun.y, "🎓 MENTORING AKTIF!", "#6CD3B8");
    addCareerXP(30, "Program Mentoring");
    HRD.Audio.playNotify();
    addLog("🎓 MENTORING: " + sen.name + " resmi membimbing " + jun.name + " (Skill mentee +2/hari & Sinergi +4%).", "teal");
    recalcCompanyMetrics();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true };
  }

  function stepMentoringAndZenDaily() {
    if (!state) return;
    const hasZen = hasRoomDecor("decor_zen_garden");
    (state.employees || []).forEach(function (e) {
      if (hasZen && !e.onLeave) e.mood = clamp(e.mood + 2, 0, 100);
      if (e.mentorId && !e.onLeave) {
        const mentor = state.employees.find(function (m) { return m.id === e.mentorId && !m.onLeave; });
        if (mentor) {
          e.skill = clamp(e.skill + 2, 1, 99);
          e.mood = clamp(e.mood + 3, 0, 100);
          mentor.mood = clamp(mentor.mood + 2, 0, 100);
          e.relationships[mentor.id] = clamp((e.relationships[mentor.id] || 60) + 4, 0, 100);
          mentor.relationships[e.id] = clamp((mentor.relationships[e.id] || 60) + 4, 0, 100);
        } else {
          e.mentorId = null;
        }
      }
    });
    if (state.socialCooldownDays > 0) state.socialCooldownDays -= 1;
  }

  function triggerSocialEvent() {
    const emps = (state.employees || []).filter(function (e) { return !e.onLeave && !e.pendingLeave; });
    if (emps.length < 2) return;
    const pool = HRD.DATA.SOCIAL_EVENTS || [];
    if (pool.length === 0) return;

    // Pick pair: prefer high relationship for Cinlok, otherwise Kubu!
    let bestHigh = null, bestHighVal = -1;
    let bestLow = null, bestLowVal = 999;
    for (let i = 0; i < emps.length; i++) {
      for (let j = i + 1; j < emps.length; j++) {
        const rv = (emps[i].relationships && emps[i].relationships[emps[j].id]) || 58;
        if (rv > bestHighVal) { bestHighVal = rv; bestHigh = [emps[i], emps[j]]; }
        if (rv < bestLowVal) { bestLowVal = rv; bestLow = [emps[i], emps[j]]; }
      }
    }
    const isCinlok = bestHighVal >= 64 && Math.random() < 0.6;
    const tpl = isCinlok ? pool[0] : (pool[1] || pool[0]);
    const pair = isCinlok ? bestHigh : bestLow;
    if (!pair) return;
    const e1 = pair[0], e2 = pair[1];
    const rep = function (s) { return String(s || "").replace(/\{emp1\}/g, e1.name).replace(/\{emp2\}/g, e2.name); };

    state.activeSocialEvent = {
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      desc: rep(tpl.desc),
      emp1Id: e1.id,
      emp2Id: e2.id,
      choices: tpl.choices.map(function (c) {
        return { label: rep(c.label), hint: rep(c.hint), effects: c.effects, result: rep(c.result) };
      })
    };
    state.socialCooldownDays = 4;
    HRD.Audio.playNotify();
    addLog(tpl.title + " (" + e1.name.split(" ")[0] + " & " + e2.name.split(" ")[0] + ") — tentukan sikap HRD!", "warn");
    emit("socialEventTriggered", state.activeSocialEvent);
    emit("stateChanged", state);
  }

  function resolveSocialEvent(choiceIdx) {
    if (!state || !state.activeSocialEvent) return { ok: false, msg: "Tidak ada dinamika relasi aktif." };
    const ev = state.activeSocialEvent;
    const ch = ev.choices[choiceIdx];
    if (!ch) return { ok: false, msg: "Pilihan tidak valid." };
    const ef = ch.effects || {};
    if (ef.hrBudget && ef.hrBudget < 0 && state.hrBudget < Math.abs(ef.hrBudget)) {
      return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(Math.abs(ef.hrBudget)) + ")." };
    }
    if (ef.hrBudget) recordFinance("Relasi & Budaya", ev.title, ef.hrBudget, "hr");
    if (ef.rep) state.reputation = clamp(state.reputation + ef.rep, 0, 100);
    if (ef.allMood) state.employees.forEach(function (e) { e.mood = clamp(e.mood + ef.allMood, 5, 100); });

    const e1 = state.employees.find(function (e) { return e.id === ev.emp1Id; });
    const e2 = state.employees.find(function (e) { return e.id === ev.emp2Id; });
    if (e1 && e2) {
      if (ef.mood1) e1.mood = clamp(e1.mood + ef.mood1, 5, 100);
      if (ef.mood2) e2.mood = clamp(e2.mood + ef.mood2, 5, 100);
      if (ef.loyalty1) e1.loyalty = clamp(e1.loyalty + ef.loyalty1, 5, 100);
      if (ef.loyalty2) e2.loyalty = clamp(e2.loyalty + ef.loyalty2, 5, 100);
      if (ef.rel) {
        e1.relationships[e2.id] = clamp((e1.relationships[e2.id] || 60) + ef.rel, 0, 100);
        e2.relationships[e1.id] = clamp((e2.relationships[e1.id] || 60) + ef.rel, 0, 100);
      }
      if (ef.setCinlok) {
        e1.cinlokPartnerId = e2.id;
        e2.cinlokPartnerId = e1.id;
      }
      if (ef.separateDesk) {
        const free = getFreeWorkstations();
        if (free.length > 0) {
          const far = free[free.length - 1];
          e2.workstationId = far.id;
          HRD.Character.moveTo(e2, far.seatX, far.seatY, far.facing);
        }
      }
    }

    state.activeSocialEvent = null;
    addCareerXP(ef.xp || 35, "Relasi Kantor");
    HRD.Audio.playNotify();
    addLog(ch.result, "teal");
    recalcCompanyMetrics();
    emit("stateChanged", state);
    return { ok: true, resultText: ch.result };
  }

  // --- Forum / Serikat Karyawan Grup ---
  function stepUnionDaily() {
    if (!state || !state.union) return;
    const totalStaff = getTotalGroupHeadcount();
    if (!state.union.active && totalStaff >= 12) {
      state.union.active = true;
      state.union.satisfaction = 72;
      state.union.nextDemandDay = state.day + 2;
      addLog("✊ SERIKAT KARYAWAN TERBENTUK: Jumlah tim grup mencapai " + totalStaff + " orang! Pantau di menu Karyawan → Serikat.", "warn");
    }
    if (!state.union.active) return;

    if (state.union.strikeDaysLeft > 0) {
      state.union.strikeDaysLeft -= 1;
      if (state.union.strikeDaysLeft === 0) {
        addLog("✊ Aksi mogok berakhir. Jaga kepuasan Serikat agar tidak terulang!", "info");
      }
    }

    // Drift satisfaction with average morale
    if (state.avgMorale < 62) state.union.satisfaction = clamp(state.union.satisfaction - 5, 0, 100);
    else if (state.avgMorale >= 78) state.union.satisfaction = clamp(state.union.satisfaction + 2, 0, 100);

    // Trigger collective negotiation proposal
    if (!state.union.activeDemand && state.day >= (state.union.nextDemandDay || 0)) {
      const pool = HRD.DATA.UNION_DEMANDS || [];
      const avail = pool.filter(function (d) {
        if (d.id === "un_wfh" && state.union.wfhFriday) return false;
        if (d.id === "un_bpjs" && state.union.healthBenefit) return false;
        return true;
      });
      const chosen = avail.length > 0 ? avail[Math.floor(Math.random() * avail.length)] : pool[0];
      if (chosen) {
        state.union.activeDemand = Object.assign({}, chosen);
        state.union.nextDemandDay = state.day + 6;
        spawnVipVisitor("union", "Ketua Serikat Grup", "Perwakilan Forum Karyawan", "preset_menteri", "SERIKAT", "#C98A2E", HRD.CONFIG.SPOTS.meetingSeats[3], "Kami membawa aspirasi resmi karyawan grup!");
        addLog("✊ USULAN SERIKAT: " + chosen.title + " — tangani di menu Karyawan → Serikat Karyawan!", "warn");
        HRD.Audio.playNotify();
      }
    }

    // Strike check if satisfaction collapses!
    if (state.union.satisfaction < 35 && state.union.strikeDaysLeft === 0) {
      state.union.strikeDaysLeft = 2;
      state.reputation = clamp(state.reputation - 6, 0, 100);
      addLog("🚨 MOGOK KERJA SERENTAK (2 Hari): Kepuasan Serikat jatuh di bawah 35%! Omzet HQ & cabang turun -35%!", "danger");
      HRD.Audio.playDrama();
    }
  }

  function resolveUnionDemand(choiceIdx) {
    if (!state || !state.union || !state.union.activeDemand) return { ok: false, msg: "Tidak ada tuntutan serikat aktif." };
    const dem = state.union.activeDemand;
    const ch = dem.choices[choiceIdx];
    if (!ch) return { ok: false, msg: "Pilihan tidak valid." };
    const ef = ch.effects || {};

    if (ef.hrBudget && ef.hrBudget < 0 && state.hrBudget < Math.abs(ef.hrBudget)) {
      return { ok: false, msg: "Anggaran HR tidak cukup (" + formatIDR(Math.abs(ef.hrBudget)) + ")." };
    }
    if (ef.cash && ef.cash < 0 && state.cash < Math.abs(ef.cash)) {
      return { ok: false, msg: "Kas perusahaan tidak cukup (" + formatIDR(Math.abs(ef.cash)) + ")." };
    }

    if (ef.hrBudget) recordFinance("Kesepakatan Serikat", dem.title, ef.hrBudget, "hr");
    if (ef.cash) recordFinance("Kesepakatan Serikat", dem.title, ef.cash, "cash");
    if (ef.salaryPct) {
      state.employees.forEach(function (e) { e.salary = Math.round((e.salary * (1 + ef.salaryPct)) / 100000) * 100000; });
    }
    if (ef.unlockHealth) state.union.healthBenefit = true;
    if (ef.unlockWfh) state.union.wfhFriday = true;
    if (ef.unionSat) state.union.satisfaction = clamp(state.union.satisfaction + ef.unionSat, 0, 100);
    if (ef.allMood) state.employees.forEach(function (e) { e.mood = clamp(e.mood + ef.allMood, 5, 100); });
    if (ef.rep) state.reputation = clamp(state.reputation + ef.rep, 0, 100);
    if (ef.allRel) {
      state.employees.forEach(function (e1) {
        state.employees.forEach(function (e2) {
          if (e1.id !== e2.id) e1.relationships[e2.id] = clamp((e1.relationships[e2.id] || 55) + ef.allRel, 0, 100);
        });
      });
    }
    if ((ef.unionSat || 0) > 0) {
      state.union.strikeDaysLeft = 0;
      state.stats.unionPeaceDeals = (state.stats.unionPeaceDeals || 0) + 1;
    }

    dismissVipVisitorsByType("union");
    state.union.activeDemand = null;
    addCareerXP(ef.xp || 45, "Negosiasi Serikat");
    HRD.Audio.playHire();
    addLog("✊ SERIKAT: " + ch.result, (ef.unionSat || 0) >= 0 ? "teal" : "danger");
    recalcCompanyMetrics();
    getGroupSummary();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true, resultText: ch.result };
  }

  // --- Free-Choice Room Decorations ---
  function buyRoomDecor(decorId) {
    if (!state) return { ok: false, msg: "Permainan belum aktif." };
    const dec = (HRD.CONFIG.ROOM_DECORS || []).find(function (d) { return d.id === decorId; });
    if (!dec) return { ok: false, msg: "Dekorasi tidak ditemukan." };
    if (hasRoomDecor(decorId)) return { ok: false, msg: dec.name + " sudah terpasang!" };
    if (state.cash < dec.cost) return { ok: false, msg: "Kas perusahaan belum mencukupi (" + formatIDR(dec.cost) + ")." };

    recordFinance("Dekorasi Ruangan", "Pasang " + dec.name, -dec.cost, "cash");
    state.roomDecors.push(decorId);
    if (decorId === "decor_aquarium") state.reputation = clamp(state.reputation + 6, 0, 100);
    if (decorId === "decor_trophy_case") state.reputation = clamp(state.reputation + 5, 0, 100);
    addCareerXP(55, "Dekorasi Kantor");
    HRD.Audio.playHire();
    addLog("✨ DEKORASI BARU: " + dec.name + " kini terpasang di ruangan kantor!", "teal");
    recalcCompanyMetrics();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true, decor: dec };
  }


  // ================= v1.8.0 HQ BRANCH DOCUMENTS, ATTENDANCE AUDIT & INBOX =================
  function generateBranchDocumentForDay(forceSpawn) {
    if (!state || !state.branches || state.branches.length === 0) return null;
    if (!Array.isArray(state.branchDocs)) state.branchDocs = [];
    if (state.branchDocs.length >= 5) return null;

    const br = state.branches[Math.floor(Math.random() * state.branches.length)];
    if (!br || !Array.isArray(br.staff) || br.staff.length === 0) return null;
    const leadQ = br.hrLeadQuality || 72;
    const fraudChance = clamp((95 - leadQ) / 100 + 0.18, 0.15, 0.72);
    const roll = Math.random();
    const docId = "doc_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 999);

    let doc = null;
    if (forceSpawn || roll < 0.44) {
      // 1. Audit Absensi & Klaim Lembur Cabang
      const sample = br.staff.slice().sort(function () { return Math.random() - 0.5; }).slice(0, Math.min(4, br.staff.length));
      let hasFraud = false;
      let totalClaim = 0;
      const rows = sample.map(function (s, idx) {
        const isFraud = (idx === 0 && Math.random() < fraudChance) || (Math.random() < fraudChance * 0.4);
        const lateDays = isFraud ? (2 + Math.floor(Math.random() * 3)) : (Math.random() < 0.35 ? 1 : 0);
        const absentDays = isFraud && Math.random() < 0.5 ? 1 : 0;
        const otHours = isFraud ? (14 + Math.floor(Math.random() * 14)) : (2 + Math.floor(Math.random() * 7));
        const claimAmt = otHours * 65000 + (isFraud ? 950000 : 0);
        if (isFraud) hasFraud = true;
        totalClaim += claimAmt;
        const clue = isFraud
          ? ("Klaim " + otHours + " jam lembur padahal telat " + lateDays + "x" + (absentDays ? " & bolos 1x" : "") + "!")
          : "Sesuai log presensi & output normal";
        return { empId: s.id, name: s.name, role: s.roleTitle, lateDays: lateDays, absentDays: absentDays, otHours: otHours, claimAmt: claimAmt, isFraud: isFraud, clue: clue };
      });
      doc = {
        id: docId,
        type: "attendance_audit",
        branchId: br.id,
        branchName: br.name,
        city: br.city,
        title: "Audit Absensi & Klaim Lembur — " + br.city,
        summary: "HR Lead " + br.hrLead + " mengirim rekap absensi & klaim lembur " + rows.length + " staf senilai " + formatIDR(totalClaim) + ".",
        rows: rows,
        totalClaim: totalClaim,
        hasFraud: hasFraud,
        ageDays: 0,
        createdDay: state.day
      };
    } else if (roll < 0.68) {
      // 2. Evaluasi Probation / Perpanjangan Kontrak PKWT Cabang
      const target = br.staff.slice().sort(function (a, b) { return (b.probationDaysLeft || 0) - (a.probationDaysLeft || 0) || (a.skill - b.skill); })[0];
      doc = {
        id: docId,
        type: "contract_probation",
        branchId: br.id,
        branchName: br.name,
        city: br.city,
        empId: target.id,
        empName: target.name,
        empRole: target.roleTitle,
        skill: target.skill,
        lateCount: target.lateCount || 0,
        honest: target.honest !== false,
        title: "Evaluasi Kontrak PKWT — " + target.name + " (" + br.city + ")",
        summary: "Putuskan status " + target.name + " (" + target.roleTitle + ", Skill " + target.skill + ", Telat " + (target.lateCount || 0) + "x).",
        ageDays: 0,
        createdDay: state.day
      };
    } else if (roll < 0.85) {
      // 3. Pengajuan Cuti / SP Cabang
      const target = br.staff[Math.floor(Math.random() * br.staff.length)];
      doc = {
        id: docId,
        type: "leave_batch",
        branchId: br.id,
        branchName: br.name,
        city: br.city,
        empId: target.id,
        empName: target.name,
        title: "Pengajuan Cuti & Disiplin — " + br.city,
        summary: "HR Lead meminta persetujuan cuti istirahat 1 hari untuk " + target.name + " & staf operasional shift pagi.",
        ageDays: 0,
        createdDay: state.day
      };
    } else {
      // 4. Proposal Anggaran Cabang
      const cost = 3500000 + Math.floor(Math.random() * 2500000);
      doc = {
        id: docId,
        type: "budget_proposal",
        branchId: br.id,
        branchName: br.name,
        city: br.city,
        cost: cost,
        title: "Proposal Dana Pelatihan & Fasilitas — " + br.city,
        summary: br.hrLead + " mengajukan dana " + formatIDR(cost) + " untuk upgrade ruang kerja & coaching singkat.",
        ageDays: 0,
        createdDay: state.day
      };
    }

    state.branchDocs.unshift(doc);
    addLog("📄 DOKUMEN CABANG: " + doc.title + " masuk ke Kotak Masuk HRD!", "warn");
    HRD.Audio.playNotify();
    return doc;
  }

  function stepBranchDocumentsDaily() {
    if (!state || !state.branches || state.branches.length === 0) return;
    if (!Array.isArray(state.branchDocs)) state.branchDocs = [];
    state.branchDocs.forEach(function (d) {
      d.ageDays = (d.ageDays || 0) + 1;
      if (d.ageDays >= 3) {
        const br = state.branches.find(function (b) { return b.id === d.branchId; });
        if (br) br.morale = clamp(br.morale - 1.5, 18, 100);
      }
    });
    // Spawn 1 new branch document nearly every day when branches exist (faster when >2 branches!)
    const chance = Math.min(0.88, 0.45 + state.branches.length * 0.14);
    if (Math.random() < chance) {
      generateBranchDocumentForDay(false);
    }
  }

  function resolveBranchDocument(docId, decision) {
    if (!state || !Array.isArray(state.branchDocs)) return { ok: false, msg: "Dokumen tidak ditemukan." };
    const idx = state.branchDocs.findIndex(function (d) { return d.id === docId; });
    if (idx === -1) return { ok: false, msg: "Dokumen sudah diproses." };
    const doc = state.branchDocs[idx];
    const br = (state.branches || []).find(function (b) { return b.id === doc.branchId; });
    let msg = "";

    if (doc.type === "attendance_audit") {
      if (decision === "approve_all") {
        recordFinance("Klaim Lembur Cabang", "ACC Langsung: " + doc.city, -doc.totalClaim, "cash");
        if (doc.hasFraud) {
          state.reputation = clamp(state.reputation - 3, 0, 100);
          if (br) br.productivity = clamp(br.productivity - 3, 20, 100);
          msg = "⚠ Lembur fiktif LOLOS! Kas bocor " + formatIDR(doc.totalClaim) + " & Reputasi -3.";
          addLog(msg, "danger");
        } else {
          if (br) br.morale = clamp(br.morale + 5, 20, 100);
          msg = "✓ Klaim lembur jujur dicairkan (" + formatIDR(doc.totalClaim) + "). Moral cabang naik!";
          addLog(msg, "teal");
        }
      } else if (decision === "audit_reject") {
        if (doc.hasFraud) {
          const legitClaim = doc.rows.filter(function (r) { return !r.isFraud; }).reduce(function (a, r) { return a + r.claimAmt; }, 0);
          const saved = doc.totalClaim - legitClaim;
          const hrBonus = Math.min(3500000, Math.round(saved * 0.45) + 1200000);
          if (legitClaim > 0) recordFinance("Klaim Lembur Sah", "ACC Bersih: " + doc.city, -legitClaim, "cash");
          recordFinance("Insentif Audit HQ", "Temukan Fraud Lembur di " + doc.city, hrBonus, "hr");
          state.stats.fraudCaught = (state.stats.fraudCaught || 0) + 1;
          state.reputation = clamp(state.reputation + 2, 0, 100);
          addCareerXP(32, "Audit Fraud Cabang");
          msg = "🔍 FRAUD TERDETEKSI! Menghemat " + formatIDR(saved) + " kas & bonus Anggaran HR +" + formatIDR(hrBonus) + "!";
          addLog(msg, "teal");
        } else {
          recordFinance("Klaim Lembur Sah", "ACC Terverifikasi: " + doc.city, -doc.totalClaim, "cash");
          if (br) br.morale = clamp(br.morale - 2, 20, 100);
          addCareerXP(16, "Audit Absensi Bersih");
          msg = "✓ Audit selesai — semua klaim bersih & sah dibayarkan (" + formatIDR(doc.totalClaim) + ").";
          addLog(msg, "info");
        }
      } else {
        const half = Math.round(doc.totalClaim * 0.5);
        recordFinance("Klaim Lembur Cabang", "Kompromi 50%: " + doc.city, -half, "cash");
        if (br) br.morale = clamp(br.morale - 2, 20, 100);
        addCareerXP(12, "Klarifikasi Lembur");
        msg = "Klaim dipotong 50% sambil menunggu klarifikasi (" + formatIDR(half) + ").";
        addLog(msg, "info");
      }
    } else if (doc.type === "contract_probation") {
      if (br) {
        const stf = (br.staff || []).find(function (s) { return s.id === doc.empId; });
        if (decision === "confirm") {
          if (stf) { stf.probationDaysLeft = 0; stf.mood = clamp(stf.mood + 12, 0, 100); stf.loyalty = clamp(stf.loyalty + 12, 0, 100); }
          br.morale = clamp(br.morale + 5, 20, 100);
          msg = "✓ " + doc.empName + " di " + doc.city + " resmi diangkat Karyawan Tetap!";
        } else if (decision === "extend") {
          if (stf) stf.probationDaysLeft = 3;
          msg = "Kontrak PKWT " + doc.empName + " diperpanjang 3 hari evaluasi tambahan.";
        } else {
          if ((br.staff || []).length <= 1) {
            return { ok: false, msg: "Minimal 1 staf harus bertahan di " + br.city + " sebelum mengakhiri kontrak staf terakhir." };
          }
          br.staff = (br.staff || []).filter(function (s) { return s.id !== doc.empId; });
          br.headcount = br.staff.length;
          msg = "Kontrak " + doc.empName + " tidak diperpanjang (0 penalti reputasi).";
        }
      }
      addCareerXP(18, "Evaluasi Kontrak Cabang");
      addLog("📄 " + msg, "teal");
    } else if (doc.type === "leave_batch") {
      if (br) {
        if (decision === "approve") { br.morale = clamp(br.morale + 8, 20, 100); br.productivity = clamp(br.productivity - 2, 20, 100); msg = "✓ Cuti tim " + doc.city + " disetujui (Moral +8)."; }
        else { br.morale = clamp(br.morale - 6, 20, 100); msg = "Cuti ditolak karena beban target " + doc.city + " (Moral -6)."; }
      }
      addCareerXP(12, "Dokumen Cuti Cabang");
      addLog("📄 " + msg, "info");
    } else if (doc.type === "budget_proposal") {
      if (decision === "approve") {
        if (state.hrBudget < doc.cost && state.cash < doc.cost) {
          return { ok: false, msg: "Dana tidak cukup (" + formatIDR(doc.cost) + ")." };
        }
        recordFinance("Proposal Cabang", "Dana Pengembangan " + doc.city, -doc.cost, state.hrBudget >= doc.cost ? "hr" : "cash");
        if (br) { br.morale = clamp(br.morale + 9, 20, 100); br.productivity = clamp(br.productivity + 6, 20, 100); }
        addCareerXP(24, "Dukung Cabang");
        msg = "✓ Proposal " + doc.city + " disetujui! Moral +9, Prod +6.";
        addLog(msg, "teal");
      } else {
        if (br) br.morale = clamp(br.morale - 4, 20, 100);
        msg = "Proposal " + doc.city + " ditunda untuk menjaga kas grup.";
        addLog(msg, "info");
      }
    }

    state.branchDocs.splice(idx, 1);
    state.stats.docsAudited = (state.stats.docsAudited || 0) + 1;
    HRD.Audio.playNotify();
    getGroupSummary();
    checkAchievements();
    emit("stateChanged", state);
    return { ok: true, msg: msg };
  }

  function getInboxItems() {
    if (!state) return [];
    const items = [];
    if (state.activeSeasonalEvent) {
      items.push({ id: "seas", kind: "seasonal", prio: 1, icon: "🧧", title: state.activeSeasonalEvent.title, sub: "Kewajiban kalender tahunan grup", actionLabel: "Putuskan" });
    }
    if (state.union && (state.union.activeDemand || state.union.strikeDaysLeft > 0)) {
      items.push({ id: "union", kind: "union", prio: 2, icon: "✊", title: state.union.activeDemand ? state.union.activeDemand.title : ("Mogok Kerja (" + state.union.strikeDaysLeft + " hr)"), sub: "Kepuasan Serikat: " + state.union.satisfaction + "%", actionLabel: "Negosiasi" });
    }
    (state.branchDocs || []).forEach(function (d) {
      items.push({ id: d.id, kind: "branch_doc", prio: d.type === "attendance_audit" ? 3 : 5, icon: d.type === "attendance_audit" ? "🔍" : "📄", title: d.title, sub: d.summary + (d.ageDays >= 2 ? " [TERTUNGGAK!]" : ""), actionLabel: "Audit" });
    });
    const lateHq = (state.employees || []).find(function (e) { return e.needsLateHearing; });
    const activeBr = getActiveBranch();
    const lateBr = activeBr ? (activeBr.staff || []).find(function (s) { return s.needsLateHearing; }) : null;
    if (lateHq || lateBr) {
      const lc = lateBr || lateHq;
      items.push({ id: lc.id, kind: "late", prio: 3, icon: "⏰", title: lc.name + " Terlambat #" + (lc.lateCount || 1), sub: "Menunggu sidang kedisiplinan HRD", actionLabel: "Sidang" });
    }
    if (state.activeDrama) {
      items.push({ id: "drama", kind: "drama", prio: 4, icon: "🔥", title: state.activeDrama.title, sub: "Konflik / drama kantor HQ", actionLabel: "Tangani" });
    }
    if (state.activeSocialEvent) {
      items.push({ id: "social", kind: "social", prio: 6, icon: "💞", title: state.activeSocialEvent.title, sub: "Dinamika hubungan antar karyawan", actionLabel: "Arahkan" });
    }
    (state.employees || []).filter(function (e) { return e.probationReviewPending; }).forEach(function (e) {
      items.push({ id: e.id, kind: "probation", prio: 5, icon: "📝", title: "Evaluasi Probation: " + e.name, sub: "Masa percobaan 3 hari selesai", actionLabel: "Evaluasi" });
    });
    items.sort(function (a, b) { return a.prio - b.prio; });
    return items;
  }

  // --- Achievement Engine (14 Badges) ---
  function checkAchievements() {
    if (!state) return;
    if (!Array.isArray(state.achievements)) state.achievements = [];
    const grp = getGroupSummary();
    const ranking = getMarketRanking();
    const isRank1 = ranking.length > 0 && ranking[0].isPlayer;

    const checks = {
      ach_cv_detective: (state.stats.honestHired || 0) >= 5 && (state.stats.dishonestHired || 0) <= 1,
      ach_strict_boss: (state.stats.badFired || 0) >= 1,
      ach_probation_pro: (state.stats.probationsReviewed || 0) >= 3,
      ach_tender_win: (state.completedTenders || []).length >= 1,
      ach_tender_master: (state.completedTenders || []).length >= 3,
      ach_mentor: (state.stats.mentorsPaired || 0) >= 1,
      ach_thr_ready: (state.stats.thrPaidFull || 0) >= 1,
      ach_union_peace: (state.stats.unionPeaceDeals || 0) >= 1,
      ach_crisis_hero: (state.stats.crisesResolved || 0) >= 3,
      ach_decorator: ((state.roomDecors || []).length + (state.stats.themesApplied || 0)) >= 3,
      ach_director: getCareerLevel() >= 5,
      ach_king_11: grp.branchCount >= 5 || isRank1,
      ach_doc_auditor: (state.stats.fraudCaught || 0) >= 3,
      ach_clean_empire: (state.branches || []).filter(function (b) { return (b.softOpeningDaysLeft || 0) === 0 && (b.dailyNet || 0) > 0; }).length >= 3
    };

    (HRD.CONFIG.ACHIEVEMENTS || []).forEach(function (ach) {
      if (state.achievements.indexOf(ach.id) === -1 && checks[ach.id]) {
        state.achievements.push(ach.id);
        addCareerXP(ach.xp || 80, "Achievement: " + ach.title);
        addLog("🏅 ACHIEVEMENT TERBUKA: " + ach.icon + " " + ach.title + " (+" + ach.xp + " XP)!", "teal");
        emit("achievementUnlocked", ach);
      }
    });
  }

  // ================= OFFICE UPGRADES & 5-STAGE EXPANSION =================
  function updateCharacterAppearance(charId, newAppearance, newName) {
    if (!state) return { ok: false, msg: "Permainan belum dimulai." };
    let target = null;
    if (state.hrManager && state.hrManager.id === charId) target = state.hrManager;
    else if (state.director && state.director.id === charId) target = state.director;
    else {
      const foundAny = findEmployeeAnyLocation(charId);
      if (foundAny) target = foundAny.emp;
      else {
        for (let i = 0; i < (state.branches || []).length; i++) {
          if (state.branches[i].hrLeadChar && state.branches[i].hrLeadChar.id === charId) {
            target = state.branches[i].hrLeadChar;
            break;
          }
        }
      }
    }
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
    addCareerXP(85, "Ekspansi " + nextStage.name);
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
    getDifficultyObj: getDifficultyObj,
    setDifficulty: setDifficulty,
    getMarketCycleObj: getMarketCycleObj,
    getMarketRanking: getMarketRanking,
    evaluateTrackRecord: evaluateTrackRecord,
    resolveLateHearing: resolveLateHearing,
    resolveCrisis: resolveCrisis,
    directorRecruitToBranch: directorRecruitToBranch,
    directorTransferStaff: directorTransferStaff,
    directorSetOfficeTheme: directorSetOfficeTheme,
    directorBuyBranchUpgrade: directorBuyBranchUpgrade,
    directorManageBranchStaff: directorManageBranchStaff,
    directorSetGroupPolicy: directorSetGroupPolicy,
    getCalendarInfo: getCalendarInfo,
    getTotalGroupHeadcount: getTotalGroupHeadcount,
    hasRoomDecor: hasRoomDecor,
    getDeskSynergyInfo: getDeskSynergyInfo,
    buyRoomDecor: buyRoomDecor,
    startTender: startTender,
    resolveProbation: resolveProbation,
    assignMentor: assignMentor,
    resolveSocialEvent: resolveSocialEvent,
    resolveSeasonalEvent: resolveSeasonalEvent,
    holdCompanyOuting: holdCompanyOuting,
    resolveUnionDemand: resolveUnionDemand,
    checkAchievements: checkAchievements,
    getSpanOfControlInfo: getSpanOfControlInfo,
    getCleanGroupStatus: getCleanGroupStatus,
    canOpenNewBranch: canOpenNewBranch,
    calcBranchPayrollWeekly: calcBranchPayrollWeekly,
    resolveBranchDocument: resolveBranchDocument,
    generateBranchDocumentForDay: generateBranchDocumentForDay,
    getInboxItems: getInboxItems,
    addLog: addLog
  };
})();
