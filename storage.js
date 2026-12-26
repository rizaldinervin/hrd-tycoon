/* ==========================================================================
   STORAGE.JS — Auto-Save, 3 Manual Save Slots, Reset with Confirmation,
                and JSON Export / Import Backup via LocalStorage (with fallback)
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Storage = (function () {
  const PREFIX = "HRD_TYCOON_V1_";
  const AUTO_KEY = PREFIX + "AUTO";
  const SETTINGS_KEY = PREFIX + "SETTINGS";
  const memFallback = {};

  function slotKey(slotIndex) {
    return PREFIX + "SLOT_" + slotIndex;
  }

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return memFallback[key] || null;
    }
  }

  function safeSet(key, val) {
    memFallback[key] = val;
    try {
      window.localStorage.setItem(key, val);
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeRemove(key) {
    delete memFallback[key];
    try {
      window.localStorage.removeItem(key);
    } catch (e) {}
  }

  function safeParse(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function buildEnvelope(state, label) {
    const stageObj = HRD.CONFIG.STAGES[(state.stage || 1) - 1] || HRD.CONFIG.STAGES[0];
    return {
      savedAt: new Date().toLocaleString("id-ID"),
      label: label || "Auto Save",
      meta: {
        companyName: state.companyName,
        stageName: stageObj.name,
        careerTitle: (state.career && HRD.CONFIG.CAREER_LEVELS[(state.career.level || 1) - 1]) ? HRD.CONFIG.CAREER_LEVELS[(state.career.level || 1) - 1].title : "HRD Manager",
        branchCount: (state.branches || []).length,
        day: state.day,
        employees: (state.employees || []).length,
        cash: state.cash,
        reputation: state.reputation
      },
      state: state
    };
  }

  return {
    autoSave: function (state) {
      if (!state) return false;
      return safeSet(AUTO_KEY, JSON.stringify(buildEnvelope(state, "Simpan Otomatis")));
    },

    loadAutoSave: function () {
      return safeParse(safeGet(AUTO_KEY));
    },

    saveSlot: function (slotIndex, state, customLabel) {
      if (!state) return false;
      return safeSet(slotKey(slotIndex), JSON.stringify(buildEnvelope(state, customLabel || ("Slot " + slotIndex))));
    },

    loadSlot: function (slotIndex) {
      return safeParse(safeGet(slotKey(slotIndex)));
    },

    getAllSlots: function () {
      return [
        { id: "auto", name: "Simpan Otomatis", data: safeParse(safeGet(AUTO_KEY)) },
        { id: 1, name: "Slot Manual 1", data: safeParse(safeGet(slotKey(1))) },
        { id: 2, name: "Slot Manual 2", data: safeParse(safeGet(slotKey(2))) },
        { id: 3, name: "Slot Manual 3", data: safeParse(safeGet(slotKey(3))) }
      ];
    },

    deleteSlot: function (slotId) {
      if (slotId === "auto") safeRemove(AUTO_KEY);
      else safeRemove(slotKey(slotId));
    },

    resetAllSaves: function () {
      safeRemove(AUTO_KEY);
      safeRemove(slotKey(1));
      safeRemove(slotKey(2));
      safeRemove(slotKey(3));
    },

    saveAudioSettings: function (audioObj) {
      safeSet(SETTINGS_KEY, JSON.stringify(audioObj));
    },

    loadAudioSettings: function () {
      return safeParse(safeGet(SETTINGS_KEY));
    },

    exportJSON: function (state) {
      try {
        const env = buildEnvelope(state, "Backup Ekspor");
        const text = JSON.stringify(env, null, 2);
        const blob = new Blob([text], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "HRD_Simulator_Hari_" + state.day + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        return true;
      } catch (e) {
        return false;
      }
    },

    exportTextCode: function (state) {
      if (!state) return "";
      const env = buildEnvelope(state, "Backup Teks Android");
      return JSON.stringify(env);
    },

    parseImportJSON: function (jsonText) {
      const parsed = safeParse(jsonText);
      if (!parsed) return null;
      if (parsed.state && parsed.state.employees) return parsed.state;
      if (parsed.employees && parsed.day) return parsed;
      return null;
    }
  };
})();
