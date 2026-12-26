/* ==========================================================================
   UI.JS — Complete PC Tycoon UI Controller: Main Menu, HUD, 10 Functional
           Management Panels, Interactive Interview Studio, Drama & Director
           Modals, Character Inspector, Finance Chart & Interactive Tutorial
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.UI = (function () {
  let activePanel = null;
  let selectedCharId = null;
  let hoveredCharId = null;
  let careerSubTab = "ladder";
  let tasksSubTab = "mission";
  let empSubTab = "list";

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg, type) {
    const box = $("toast-container");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast " + (type || "");
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function init() {
    bindMainMenu();
    bindHUD();
    bindModals();
    bindSystemEvents();
    refreshMainMenuMeta();
    setInterval(function () {
      const st = HRD.Systems.getState();
      if (st && st.activeCrisis && $("crisis-timer-pill")) {
        $("crisis-timer-pill").textContent = Math.max(0, Math.ceil(st.activeCrisis.timeLeftSec)) + "d";
      }
    }, 350);
  }

  // ================= MAIN MENU =================
  function refreshMainMenuMeta() {
    const auto = HRD.Storage.loadAutoSave();
    const btnCont = $("btn-menu-continue");
    const meta = $("continue-meta");
    if (auto && auto.meta) {
      btnCont.disabled = false;
      meta.textContent = auto.meta.companyName + " • Hari " + auto.meta.day + " (" + auto.meta.stageName + ")";
    } else {
      btnCont.disabled = true;
      meta.textContent = "Belum ada progres tersimpan";
    }
  }

  function showMainMenu() {
    refreshMainMenuMeta();
    $("main-menu").classList.remove("hidden");
    $("game-shell").classList.add("hidden");
    closeAllModals();
  }

  function enterGameShell() {
    $("main-menu").classList.add("hidden");
    $("game-shell").classList.remove("hidden");
    HRD.Renderer.resize();
    HRD.Renderer.resetCamera(true);
    buildRoomNavigator();
    updateHUD();
    const st = HRD.Systems.getState();
    if (st && !st.tutorialDone) {
      showTutorialStep(st.tutorialStep || 0);
    }
  }

  function bindMainMenu() {
    $("btn-menu-continue").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      const auto = HRD.Storage.loadAutoSave();
      if (auto && auto.state && HRD.Systems.loadState(auto.state)) {
        enterGameShell();
        toast("Progres permainan dilanjutkan!", "success");
      }
    });

    $("btn-menu-new").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      openNewGameDialog();
    });

    $("btn-menu-load").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      openSaveLoadModal("load");
    });

    $("btn-menu-settings").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      openAudioSettingsModal();
    });

    $("btn-menu-credits").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      openCreditsModal();
    });
  }

  const FACE_LABELS = {
    hair: {
      short_part: "Belah Samping",
      short_part_classic: "Klasik Rapi",
      neat_fade: "Fade Rapi",
      slick_back: "Klimis Belakang",
      side_sweep: "Samping Muda",
      curly_short: "Ikal Pendek",
      high_forehead: "Cepak Dahi Tegas",
      bald_clean: "Plontos Bersih",
      fringe_short: "Poni Pendek",
      spiky_trendy: "Spiky Trendy",
      quiff_mod: "Quiff / Pompadour",
      textured_crop: "Textured Crop Gamer",
      bob_cut: "Bob Klasik",
      bob_layered: "Bob Layer",
      bob_glam: "Bob Gelombang",
      long_straight: "Panjang Lurus",
      long_wavy: "Panjang Gelombang",
      bun_pro: "Sanggul Modern",
      bun_senior: "Sanggul Perak",
      hijab_mod: "Hijab Modern"
    },
    faceShape: { oval: "Oval", round: "Bulat", square: "Rahang Kotak", slim: "Tirus", broad: "Lebar", heart: "Hati / V" },
    browStyle: { normal: "Normal", thick: "Tebal", arched: "Melengkung", straight: "Lurus Kalem", high: "Tinggi Ceria", strong: "Tegas Tajam" },
    eyeStyle: { round: "Bulat", calm: "Kalem", narrow: "Tajam", bright: "Cerah Besar", smile_eyes: "Senyum Menyipit" },
    noseStyle: { dot: "Minimalis", button: "Bulat Kecil", straight: "Mancung Lurus", prominent: "Berisi / Tegas" },
    mouthStyle: { neutral: "Tenang", warm_smile: "Senyum Hangat", wide_grin: "Senyum Lebar", smirk: "Seringai Percaya Diri", poised: "Anggun Sopan" },
    glassesStyle: { none: "Tanpa Kacamata", rect_thin: "Kotak Tipis", round_retro: "Bulat Retro", bold_dark: "Kotak Tebal", half_rim: "Half-Rim" },
    facialHair: { none: "Bersih", stubble: "Stubble Tipis", mustache_neat: "Kumis Rapi", goatee: "Goatee" },
    accessory: { none: "Tanpa Aksesori", peci: "Peci / Kopiah", headband: "Headband Kreator", gaming_headset: "Headset Gaming", lapel_pin: "Pin Emas Kerah", earbuds: "Earbuds Nirkabel", necklace: "Kalung Mutiara" },
    outfits: ["Blazer Navy", "Kemeja Teal", "Smart Sage", "Rompi Elegan", "Batik Kantor", "Kardigan", "Kemeja Putih", "Blazer Marun", "Safari Eksekutif", "Setelan Gelap", "Hoodie Gamer Slate", "Hoodie Gamer Teal", "Hoodie Cozy Sage", "Hoodie Gamer Maroon", "Blazer Royal Biru"]
  };

  function mountFaceStudio(container, opts) {
    const pool = HRD.DATA.APPEARANCE_POOL;
    const presets = HRD.DATA.FACE_PRESETS || [];
    const stateApp = HRD.Character.ensureAppearanceDefaults(opts.initialAppearance);
    let charName = opts.initialName || "HRD Manager";
    let companyName = opts.initialCompany || "PT Nusantara Karya";
    let activeGroup = "Semua";

    const selectHTML = function (id, label, keys, currentVal, mapObj) {
      return (
        '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' +
          keys.map(function (k) {
            return '<option value="' + k + '"' + (currentVal === k ? ' selected' : '') + '>' + esc((mapObj && mapObj[k]) || k) + '</option>';
          }).join("") +
        '</select></div>'
      );
    };

    const groups = ["Semua", "Tokoh", "YouTuber", "Gamer", "Artis"];

    container.innerHTML =
      '<div class="card">' +
        '<div class="preset-filter-row">' +
          '<strong style="font-size:12px;color:#1B2A4A;margin-right:4px;">Preset Gaya Tokoh:</strong>' +
          groups.map(function (g) {
            return '<button type="button" class="chip-opt btn-preset-grp' + (g === "Semua" ? ' active' : '') + '" data-grp="' + g + '">' + g + '</button>';
          }).join("") +
          '<button type="button" id="btn-fs-random" class="btn btn-secondary btn-sm" style="margin-left:auto;">🎲 Acak Wajah</button><button type="button" id="btn-fs-plain" class="btn btn-ghost btn-sm">Polos</button>' +
        '</div>' +
        '<div id="fs-preset-gallery" class="preset-gallery"></div>' +
        '<div class="customizer-layout">' +
          '<div class="customizer-preview">' +
            '<canvas id="fs-live-preview" width="156" height="156" class="portrait-canvas"></canvas>' +
            '<strong id="fs-name-lbl" style="font-size:13px;color:#1B2A4A;text-align:center;"></strong>' +
            '<span id="fs-preset-pill" class="pill pill-teal" style="text-align:center;">Kustom</span>' +
            '<div class="field" style="width:100%;margin-top:4px;"><label style="font-size:10.5px;">Warna Kulit</label><div id="fs-skin-sw" class="swatch-row"></div></div>' +
            '<div class="field" style="width:100%;margin-top:4px;"><label style="font-size:10.5px;">Warna Rambut</label><div id="fs-hc-sw" class="swatch-row"></div></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:9px;">' +
            '<div class="form-grid">' +
              (opts.showCompany ? (
                '<div class="field"><label for="input-company-name">Nama Perusahaan</label><input id="input-company-name" type="text" value="' + esc(companyName) + '" maxlength="32" /></div>'
              ) : '') +
              (opts.showCompany ? (
                '<div class="field" style="grid-column: span 2;"><label for="input-scenario">Mode Skenario Permainan (v1.8.0)</label><select id="input-scenario">' +
                  (HRD.CONFIG.SCENARIOS || []).map(function (sc) {
                    return '<option value="' + sc.id + '">' + esc(sc.name) + ' — ' + esc(sc.badge) + '</option>';
                  }).join("") +
                '</select></div>'
              ) : '') +
              (opts.showCompany ? (
                '<div class="field" style="grid-column: span 2;"><label for="input-start-career">Jalur Awal Karier (Khusus Mode Klasik)</label><select id="input-start-career">' +
                  '<option value="1" selected>Jalur Penuh: Magang HR → Staf → Supervisor → Manager → Direktur (Direkomendasikan)</option>' +
                  '<option value="4">Mode Cepat: Langsung Manager HRD → Kejar Kursi Direktur Multi-Cabang</option>' +
                '</select></div>'
              ) : '') +
              (opts.showCompany ? (
                '<div class="field" style="grid-column: span 2;"><label for="input-starter-cast">Cast 3 Karyawan Awal (Langsung Terlihat di Hari 1)</label><select id="input-starter-cast">' +
                  '<option value="mixed" selected>Campuran Kreator & Tokoh (Bang Mabar, Mba Review, Kang Arsitek)</option>' +
                  '<option value="tokoh">All-Star Tokoh Publik (Pak Solo, Bu Parlemen, Pak Jenderal)</option>' +
                  '<option value="gamer">All-Star Streamer & Gamer (Bang Mabar, Mba Cozy, Bang Santai)</option>' +
                '</select></div>'
              ) : '') +
              '<div class="field"><label for="fs-input-name">' + esc(opts.nameLabel || "Nama Karakter") + '</label><input id="fs-input-name" type="text" value="' + esc(charName) + '" maxlength="28" /></div>' +
            '</div>' +
            '<div class="face-trait-grid">' +
              '<div class="field"><label for="fs-gender">Gender</label><select id="fs-gender"><option value="M"' + (stateApp.gender === "M" ? " selected" : "") + '>Pria</option><option value="F"' + (stateApp.gender === "F" ? " selected" : "") + '>Wanita</option></select></div>' +
              '<div class="field"><label for="fs-hair">Gaya Rambut</label><select id="fs-hair"></select></div>' +
              selectHTML("fs-face-shape", "Bentuk Wajah", pool.faceShapes, stateApp.faceShape, FACE_LABELS.faceShape) +
              selectHTML("fs-brow", "Bentuk Alis", pool.browStyles, stateApp.browStyle, FACE_LABELS.browStyle) +
              selectHTML("fs-eye", "Bentuk Mata", pool.eyeStyles, stateApp.eyeStyle, FACE_LABELS.eyeStyle) +
              selectHTML("fs-nose", "Bentuk Hidung", pool.noseStyles, stateApp.noseStyle, FACE_LABELS.noseStyle) +
              selectHTML("fs-mouth", "Ekspresi / Senyum", pool.mouthStyles, stateApp.mouthStyle, FACE_LABELS.mouthStyle) +
              selectHTML("fs-glasses", "Kacamata", pool.glassesStyles, stateApp.glassesStyle, FACE_LABELS.glassesStyle) +
              selectHTML("fs-fhair", "Kumis / Janggut", pool.facialHairStyles, stateApp.facialHair, FACE_LABELS.facialHair) +
              selectHTML("fs-acc", "Aksesori", pool.accessories, stateApp.accessory, FACE_LABELS.accessory) +
              '<div class="field" style="grid-column: span 2;"><label for="fs-outfit">Setelan Kantor</label><select id="fs-outfit">' +
                pool.outfitPalettes.map(function (op, idx) {
                  return '<option value="' + idx + '"' + (stateApp.outfit && stateApp.outfit.style === op.style && stateApp.outfit.top === op.top ? ' selected' : '') + '>' + esc(FACE_LABELS.outfits[idx] || ("Setelan " + (idx + 1))) + '</option>';
                }).join("") +
              '</select></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="disclaimer-note">Catatan: Seluruh preset di atas adalah karikatur kartun editorial 2.5D fiktif (bukan foto/deepfake) yang dibuat sopan untuk hiburan simulasi kantor—tidak menggunakan nama asli, foto, atau klaim afiliasi tokoh nyata.</div>' +
        (opts.extraNote ? '<p style="font-size:12px;color:#5E6A7C;margin-top:10px;">' + opts.extraNote + '</p>' : '') +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">' +
          '<button id="btn-fs-cancel" class="btn btn-secondary">Batal</button>' +
          '<button id="btn-fs-confirm" class="btn btn-teal">' + esc(opts.confirmLabel || "Simpan") + '</button>' +
        '</div>' +
      '</div>';

    const syncHairSelect = function () {
      const hList = stateApp.gender === "M" ? pool.hairStylesM : pool.hairStylesF;
      if (hList.indexOf(stateApp.hairStyle) === -1) stateApp.hairStyle = hList[0];
      $("fs-hair").innerHTML = hList.map(function (hs) {
        return '<option value="' + hs + '"' + (stateApp.hairStyle === hs ? ' selected' : '') + '>' + esc(FACE_LABELS.hair[hs] || hs) + '</option>';
      }).join("");
    };

    const syncAllControls = function () {
      $("fs-gender").value = stateApp.gender;
      syncHairSelect();
      $("fs-face-shape").value = stateApp.faceShape;
      $("fs-brow").value = stateApp.browStyle;
      $("fs-eye").value = stateApp.eyeStyle;
      $("fs-nose").value = stateApp.noseStyle;
      $("fs-mouth").value = stateApp.mouthStyle;
      $("fs-glasses").value = stateApp.glassesStyle;
      $("fs-fhair").value = stateApp.facialHair;
      $("fs-acc").value = stateApp.accessory;
      let oIdx = pool.outfitPalettes.findIndex(function (op) { return op.top === stateApp.outfit.top && op.style === stateApp.outfit.style; });
      if (oIdx < 0) oIdx = pool.outfitPalettes.findIndex(function (op) { return op.style === stateApp.outfit.style; });
      if (oIdx >= 0) $("fs-outfit").value = String(oIdx);

      $("fs-skin-sw").querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-skin") === stateApp.skin);
      });
      $("fs-hc-sw").querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-hc") === stateApp.hairColor);
      });
      container.querySelectorAll(".preset-card").forEach(function (pc) {
        pc.classList.toggle("active", pc.getAttribute("data-pid") === (stateApp.presetId || stateApp.sculptId));
      });
    };

    const drawPreview = function () {
      HRD.Renderer.drawCharacterPortrait($("fs-live-preview"), { kind: "hr_manager", mood: 74, appearance: stateApp }, "base");
      $("fs-name-lbl").textContent = charName || "Karakter";
      $("fs-preset-pill").textContent = stateApp.presetLabel ? ("Gaya: " + stateApp.presetLabel) : (stateApp.sculptId ? "Karikatur Kustom" : "Wajah Polos Kustom");
    };

    const renderPresetGallery = function () {
      const box = $("fs-preset-gallery");
      const list = activeGroup === "Semua" ? presets : presets.filter(function (p) { return p.group === activeGroup; });
      box.innerHTML = list.map(function (p) {
        return '<button type="button" class="preset-card' + (stateApp.presetId === p.id ? ' active' : '') + '" data-pid="' + p.id + '" title="' + esc(p.tagline) + '">' +
          '<canvas width="68" height="68" data-pcanvas="' + p.id + '"></canvas>' +
          '<strong>' + esc(p.label) + '</strong>' +
          '<small>' + esc(p.group) + '</small>' +
        '</button>';
      }).join("");

      box.querySelectorAll("canvas[data-pcanvas]").forEach(function (cv) {
        const pr = presets.find(function (x) { return x.id === cv.getAttribute("data-pcanvas"); });
        if (pr) {
          HRD.Renderer.drawCharacterPortrait(cv, { kind: "employee", mood: 72, appearance: pr.appearance }, "base");
        }
      });

      box.querySelectorAll(".preset-card").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const pid = btn.getAttribute("data-pid");
          const applied = HRD.Character.applyPresetToAppearance(pid);
          Object.assign(stateApp, applied, { outfit: Object.assign({}, applied.outfit) });
          HRD.Audio.playClick();
          syncAllControls();
          drawPreview();
        });
      });
    };

    // Swatches
    $("fs-skin-sw").innerHTML = pool.skinTones.map(function (st) {
      return '<button type="button" class="swatch-btn' + (stateApp.skin === st ? ' active' : '') + '" data-skin="' + st + '" style="background:' + st + ';"></button>';
    }).join("");
    $("fs-skin-sw").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        stateApp.skin = b.getAttribute("data-skin");
        clearPreset();
        syncAllControls(); drawPreview();
      });
    });

    $("fs-hc-sw").innerHTML = pool.hairColors.map(function (hc) {
      return '<button type="button" class="swatch-btn' + (stateApp.hairColor === hc ? ' active' : '') + '" data-hc="' + hc + '" style="background:' + hc + ';"></button>';
    }).join("");
    $("fs-hc-sw").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        stateApp.hairColor = b.getAttribute("data-hc");
        syncAllControls(); drawPreview();
      });
    });

    // Group filter buttons
    container.querySelectorAll(".btn-preset-grp").forEach(function (b) {
      b.addEventListener("click", function () {
        activeGroup = b.getAttribute("data-grp");
        container.querySelectorAll(".btn-preset-grp").forEach(function (x) { x.classList.toggle("active", x === b); });
        renderPresetGallery();
      });
    });

    // Randomize
    $("btn-fs-random").addEventListener("click", function () {
      const rnd = HRD.Character.generateAppearance(null, "employee", Math.floor(Math.random() * 999));
      Object.assign(stateApp, rnd, { outfit: Object.assign({}, rnd.outfit), presetId: null, sculptId: null, presetLabel: null });
      HRD.Audio.playClick();
      syncAllControls();
      drawPreview();
    });

    $("btn-fs-plain").addEventListener("click", function () {
      stateApp.presetId = null;
      stateApp.sculptId = null;
      stateApp.presetLabel = null;
      HRD.Audio.playClick();
      syncAllControls();
      drawPreview();
    });

    // Bind Selects
    const clearPreset = function () { stateApp.presetId = stateApp.sculptId || null; };
    $("fs-gender").addEventListener("change", function (e) { stateApp.gender = e.target.value; stateApp.presetId = null; stateApp.sculptId = null; stateApp.presetLabel = null; syncHairSelect(); drawPreview(); syncAllControls(); });
    $("fs-hair").addEventListener("change", function (e) { stateApp.hairStyle = e.target.value; clearPreset(); drawPreview(); syncAllControls(); });
    $("fs-face-shape").addEventListener("change", function (e) { stateApp.faceShape = e.target.value; stateApp.presetId = null; stateApp.sculptId = null; stateApp.presetLabel = null; drawPreview(); });
    $("fs-brow").addEventListener("change", function (e) { stateApp.browStyle = e.target.value; clearPreset(); drawPreview(); });
    $("fs-eye").addEventListener("change", function (e) { stateApp.eyeStyle = e.target.value; clearPreset(); drawPreview(); });
    $("fs-nose").addEventListener("change", function (e) { stateApp.noseStyle = e.target.value; clearPreset(); drawPreview(); });
    $("fs-mouth").addEventListener("change", function (e) { stateApp.mouthStyle = e.target.value; clearPreset(); drawPreview(); });
    $("fs-glasses").addEventListener("change", function (e) {
      stateApp.glassesStyle = e.target.value;
      stateApp.glasses = stateApp.glassesStyle !== "none";
      clearPreset(); drawPreview();
    });
    $("fs-fhair").addEventListener("change", function (e) { stateApp.facialHair = e.target.value; clearPreset(); drawPreview(); });
    $("fs-acc").addEventListener("change", function (e) { stateApp.accessory = e.target.value; clearPreset(); drawPreview(); });
    $("fs-outfit").addEventListener("change", function (e) {
      const op = pool.outfitPalettes[parseInt(e.target.value, 10)];
      if (op) stateApp.outfit = Object.assign({}, op);
      drawPreview();
    });

    $("fs-input-name").addEventListener("input", function (e) {
      charName = e.target.value;
      drawPreview();
    });
    if ($("input-company-name")) {
      $("input-company-name").addEventListener("input", function (e) {
        companyName = e.target.value;
      });
    }

    const doConfirm = function () {
      const finalName = ($("fs-input-name").value || "").trim() || opts.initialName || "HRD Manager";
      const finalCo = $("input-company-name") ? (($("input-company-name").value || "").trim() || "PT Nusantara Karya") : null;
      const startLv = $("input-start-career") ? parseInt($("input-start-career").value, 10) : 1;
      const starterCast = $("input-starter-cast") ? $("input-starter-cast").value : "mixed";
      const scenarioId = $("input-scenario") ? $("input-scenario").value : "classic";
      opts.onConfirm(HRD.Character.ensureAppearanceDefaults(stateApp), finalName, finalCo, startLv, starterCast, scenarioId);
    };

    $("btn-fs-cancel").addEventListener("click", closeSystemModal);
    $("btn-fs-confirm").addEventListener("click", doConfirm);

    if ($("input-company-name")) {
      $("input-company-name").addEventListener("keydown", function (e) {
        if (e.key === "Enter") doConfirm();
      });
    }

    syncAllControls();
    renderPresetGallery();
    drawPreview();
  }

  function openNewGameDialog() {
    $("system-modal-title").textContent = "Mulai Karier HRD Baru";
    $("system-modal-subtitle").textContent = "Pilih salah satu dari 24 karikatur wajah tokoh, YouTuber, gamer, & artis parodi—langsung tampil mirip di peta & potret!";
    const win = $("system-backdrop").querySelector(".modal-window");
    if (win) win.classList.add("modal-studio");
    $("system-backdrop").classList.remove("hidden");

    mountFaceStudio($("system-modal-body"), {
      showCompany: true,
      initialCompany: "PT Nusantara Karya",
      initialName: "HRD Manager",
      nameLabel: "Nama Karakter HRD",
      confirmLabel: "Mulai Permainan",
      extraNote: "Mulai di <strong>Small Office</strong> bersama 3 karyawan awal berwajah karikatur ikonik, Kas Rp 55 Juta, Anggaran HR Rp 15 Juta (v1.8.0 Ekonomi Ketat). Kelola <strong>Kotak Masuk HRD</strong> & audit dokumen cabang untuk naik hingga <strong>Direktur Utama Grup</strong>!",
      initialAppearance: HRD.Character.applyPresetToAppearance("preset_dosen"),
      onConfirm: function (app, hrName, coName, startLv, starterCast, scenarioId) {
        closeSystemModal();
        HRD.Systems.createNewState(coName, Object.assign({}, app, { name: hrName }), startLv || 1, starterCast || "mixed", scenarioId || "classic");
        HRD.Storage.autoSave(HRD.Systems.getState());
        enterGameShell();
        openDirectorBriefing();
      }
    });
  }

  function openFaceStudioModal(charId) {
    const ch = findCharById(charId);
    if (!ch) return;
    $("system-modal-title").textContent = "Studio Wajah & Preset Karakter";
    $("system-modal-subtitle").textContent = "Ubah tampilan wajah " + ch.name + " langsung di atas peta kantor 2.5D.";
    const win = $("system-backdrop").querySelector(".modal-window");
    if (win) win.classList.add("modal-studio");
    $("system-backdrop").classList.remove("hidden");

    mountFaceStudio($("system-modal-body"), {
      showCompany: false,
      initialName: ch.name,
      nameLabel: "Nama Karakter",
      confirmLabel: "Terapkan Penampilan",
      initialAppearance: ch.appearance,
      onConfirm: function (app, newName) {
        const res = HRD.Systems.updateCharacterAppearance(charId, app, newName);
        closeSystemModal();
        if (res.ok) {
          toast("Penampilan " + res.char.name + " berhasil diperbarui!", "success");
          if (selectedCharId === charId) renderInspector(charId);
        }
      }
    });
  }

  function openCreditsModal() {
    $("system-modal-title").textContent = "Kredit & Panduan Bermain";
    $("system-modal-subtitle").textContent = "HRD Simulator: Office Life Tycoon v" + HRD.CONFIG.VERSION;
    $("system-modal-body").innerHTML =
      '<div class="card" style="margin-bottom:12px;">' +
        '<div class="card-title">Kontrol Cepat</div>' +
        '<div class="stat-row"><span>Geser Kamera</span><strong>Drag Mouse atau W/A/S/D / Panah</strong></div>' +
        '<div class="stat-row"><span>Zoom In / Out</span><strong>Scroll Mouse atau tombol + / −</strong></div>' +
        '<div class="stat-row"><span>Jeda / Lanjut Waktu</span><strong>Tombol Spasi (Space)</strong></div>' +
        '<div class="stat-row"><span>Inspeksi Karakter</span><strong>Klik langsung karakter di kantor</strong></div>' +
        '<div class="stat-row"><span>Tutup Panel</span><strong>Tombol Esc</strong></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Tips Sukses HRD Manager</div>' +
        '<p style="font-size:12.5px;color:#5E6A7C;line-height:1.55;">' +
          '1. Saat <strong>Wawancara</strong>, selalu ajukan pertanyaan kategori <em>Pengalaman</em>, <em>Technical Skills</em>, dan <em>Integritas</em> untuk mendeteksi kandidat yang memanipulasi CV.<br>' +
          '2. Pantau <strong>Energi & Moral</strong> tim; beli upgrade Mesin Espresso & Kursi Ergonomis untuk mendongkrak produktivitas jangka panjang.<br>' +
          '3. Pendapatan harian bergantung langsung pada produktivitas karyawan aktif dan reputasi perusahaan.' +
        '</p>' +
      '</div>';
    $("system-backdrop").classList.remove("hidden");
  }

  function openAudioSettingsModal() {
    const s = HRD.Audio.settings;
    $("system-modal-title").textContent = "Pengaturan Audio";
    $("system-modal-subtitle").textContent = "Atur volume musik latar dan efek suara kantor.";
    $("system-modal-body").innerHTML = buildAudioControlsHTML(s);
    $("system-backdrop").classList.remove("hidden");
    wireAudioControls();
  }

  function buildAudioControlsHTML(s) {
    return (
      '<div class="card">' +
        '<div class="stat-row"><span>Status Suara</span><button id="btn-set-mute" class="btn btn-sm ' + (s.muted ? 'btn-danger' : 'btn-sage') + '">' + (s.muted ? 'Dibisukan (Mute)' : 'Aktif') + '</button></div>' +
        '<div class="field" style="margin-top:10px;"><label>Volume Utama (' + Math.round(s.master * 100) + '%)</label><input id="rng-master" type="range" min="0" max="100" value="' + Math.round(s.master * 100) + '" /></div>' +
        '<div class="field" style="margin-top:8px;"><label>Efek Suara / SFX (' + Math.round(s.sfx * 100) + '%)</label><input id="rng-sfx" type="range" min="0" max="100" value="' + Math.round(s.sfx * 100) + '" /></div>' +
        '<div class="field" style="margin-top:8px;"><label>Musik Latar Kantor (' + Math.round(s.bgm * 100) + '%)</label><input id="rng-bgm" type="range" min="0" max="100" value="' + Math.round(s.bgm * 100) + '" /></div>' +
      '</div>'
    );
  }

  function wireAudioControls() {
    const btnMute = $("btn-set-mute");
    const rM = $("rng-master");
    const rS = $("rng-sfx");
    const rB = $("rng-bgm");
    const sync = function () {
      HRD.Audio.setSettings({
        master: Number(rM.value) / 100,
        sfx: Number(rS.value) / 100,
        bgm: Number(rB.value) / 100
      });
      HRD.Storage.saveAudioSettings(HRD.Audio.settings);
      updateAudioIcon();
    };
    if (btnMute) {
      btnMute.addEventListener("click", function () {
        const m = HRD.Audio.toggleMute();
        btnMute.textContent = m ? "Dibisukan (Mute)" : "Aktif";
        btnMute.className = "btn btn-sm " + (m ? "btn-danger" : "btn-sage");
        HRD.Storage.saveAudioSettings(HRD.Audio.settings);
        updateAudioIcon();
      });
    }
    if (rM) rM.addEventListener("input", sync);
    if (rS) rS.addEventListener("input", sync);
    if (rB) rB.addEventListener("input", sync);
  }

  function updateAudioIcon() {
    const b = $("btn-hud-audio");
    if (b) b.textContent = HRD.Audio.settings.muted ? "🔇" : "🔊";
  }

  // ================= HUD & DOCK BINDINGS =================
  function bindHUD() {
    $("btn-hud-career").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.playClick();
      openPanel("career");
    });

    $("btn-hud-menu").addEventListener("click", function () {
      HRD.Audio.playClick();
      const st = HRD.Systems.getState();
      if (st) HRD.Storage.autoSave(st);
      showMainMenu();
    });

    $("btn-hud-audio").addEventListener("click", function () {
      HRD.Audio.initOnGesture();
      HRD.Audio.toggleMute();
      HRD.Storage.saveAudioSettings(HRD.Audio.settings);
      updateAudioIcon();
    });

    $("btn-hud-save").addEventListener("click", function () {
      HRD.Audio.playClick();
      const st = HRD.Systems.getState();
      if (st && HRD.Storage.autoSave(st)) {
        toast("Progres berhasil disimpan otomatis!", "success");
      }
    });

    $("btn-hud-help").addEventListener("click", function () {
      HRD.Audio.playClick();
      showTutorialStep(0);
    });

    $("btn-open-director").addEventListener("click", function () {
      HRD.Audio.playClick();
      openDirectorBriefing();
    });


    if ($("btn-open-active-crisis")) {
      $("btn-open-active-crisis").addEventListener("click", function () {
        HRD.Audio.playClick();
        openCrisisModal();
      });
    }
    if ($("btn-open-inbox")) {
      $("btn-open-inbox").addEventListener("click", function () {
        HRD.Audio.playClick();
        openInboxModal();
      });
    }

    $("btn-cam-zoom-in").addEventListener("click", function () { HRD.Renderer.zoomBy(1.16); });
    $("btn-cam-zoom-out").addEventListener("click", function () { HRD.Renderer.zoomBy(0.86); });
    $("btn-cam-reset").addEventListener("click", function () { HRD.Renderer.resetCamera(false); });

    // Speed controls
    document.querySelectorAll(".speed-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        HRD.Audio.playClick();
        const spd = parseInt(btn.getAttribute("data-speed"), 10);
        setSpeed(spd);
      });
    });

    // Bottom Action Dock
    document.querySelectorAll(".dock-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        HRD.Audio.initOnGesture();
        HRD.Audio.playClick();
        const panelName = btn.getAttribute("data-panel");
        openPanel(panelName);
      });
    });

    $("btn-close-inspector").addEventListener("click", closeInspector);
    $("btn-tut-skip").addEventListener("click", finishTutorial);
    $("btn-tut-next").addEventListener("click", nextTutorialStep);
    if ($("btn-skip-commute")) {
      $("btn-skip-commute").addEventListener("click", function () {
        HRD.Audio.playClick();
        HRD.Systems.skipClosingPhase();
      });
    }
  }

  function bindModals() {
    $("btn-close-panel").addEventListener("click", closePanel);
    $("panel-backdrop").addEventListener("click", function (e) {
      if (e.target === $("panel-backdrop")) closePanel();
    });

    $("btn-close-interview").addEventListener("click", closeInterviewModal);
    $("btn-close-event").addEventListener("click", closeEventModal);
    $("btn-close-system").addEventListener("click", closeSystemModal);
    $("system-backdrop").addEventListener("click", function (e) {
      if (e.target === $("system-backdrop")) closeSystemModal();
    });
  }

  function bindSystemEvents() {
    HRD.Systems.on("stateChanged", function () {
      updateHUD();
      if (activePanel) renderPanelContent(activePanel);
      if (selectedCharId) renderInspector(selectedCharId);
    });
    HRD.Systems.on("tickUI", updateHUD);
    HRD.Systems.on("dayChanged", function (st) {
      updateHUD();
      buildRoomNavigator();
      toast("Pagi Hari " + st.day + " dimulai! Progres tersimpan otomatis.", "success");
    });
    HRD.Systems.on("dramaTriggered", function () {
      updateHUD();
      toast("Drama kantor terjadi! Klik tombol merah di kanan untuk menangani.", "danger");
    });
    HRD.Systems.on("missionCompleted", function (m) {
      updateHUD();
      openDirectorMissionSuccessModal(m);
    });
    HRD.Systems.on("careerPromoted", function (info) {
      updateHUD();
      openCareerPromotionModal(info);
    });
    HRD.Systems.on("careerUpdated", updateHUD);
    HRD.Systems.on("locationChanged", function () { closeInspector(); updateHUD(); buildRoomNavigator(); });
    HRD.Systems.on("closingWarning", function () { toast("16:40 — Sebentar lagi jam pulang (17:00) lewat Pintu Resepsionis!", "info"); });
    HRD.Systems.on("closingStarted", function () { updateHUD(); });
    HRD.Systems.on("crisisTriggered", function () { updateHUD(); toast("🚨 KRISIS DARURAT! Tangani sebelum timer habis!", "danger"); });
    HRD.Systems.on("crisisTimeout", function (info) { updateHUD(); toast("⏱️ " + (info.msg || "Krisis gagal ditangani!"), "danger"); });
    HRD.Systems.on("latecomerArrived", function (info) { updateHUD(); toast("⏰ " + info.emp.name + " terlambat (#" + info.emp.lateCount + ") & menghadap HRD!", "warn"); });
    HRD.Systems.on("liquidityCrisis", function () { updateHUD(); toast("🚨 Restrukturisasi paksa / dana talangan darurat akibat defisit kas!", "danger"); });
    HRD.Systems.on("seasonalEventTriggered", function (ev) { updateHUD(); toast("📅 " + ev.title, "warn"); });
    HRD.Systems.on("socialEventTriggered", function (ev) { updateHUD(); toast(ev.title, "info"); });
    HRD.Systems.on("tenderCompleted", function (info) { updateHUD(); toast(info.ok ? ("🏆 Tender '" + info.tender.title + "' MENANG!") : ("❌ Tender '" + info.tender.title + "' GAGAL!"), info.ok ? "success" : "danger"); });
    HRD.Systems.on("achievementUnlocked", function (ach) { updateHUD(); toast("🏅 Achievement Terbuka: " + ach.icon + " " + ach.title + " (+" + ach.xp + " XP)!", "success"); });
    HRD.Systems.on("evaluationReady", function (ev) {
      toast("Evaluasi Direktur Periode: Grade " + ev.grade + " (Bonus " + HRD.Systems.formatIDR(ev.bonusBudget) + ")", "success");
    });
  }

  function setSpeed(spd) {
    const st = HRD.Systems.getState();
    if (!st) return;
    st.speed = spd;
    document.querySelectorAll(".speed-btn").forEach(function (b) {
      b.classList.toggle("active", parseInt(b.getAttribute("data-speed"), 10) === spd);
    });
  }

  function buildRoomNavigator() {
    const st = HRD.Systems.getState();
    const wrap = $("room-nav-list");
    if (!wrap || !st) return;
    wrap.innerHTML = "";
    HRD.CONFIG.ROOMS.forEach(function (rm) {
      if (rm.hiddenNav) return;
      const _ab = HRD.Systems.getActiveBranch();
      const effStage = _ab ? 3 : st.stage;
      const locked = rm.minStage > effStage;
      const btn = document.createElement("button");
      btn.className = "room-chip" + (locked ? " locked" : "");
      btn.textContent = (locked ? "🔒 " : "") + rm.shortName;
      btn.title = rm.name + " — " + rm.desc;
      btn.addEventListener("click", function () {
        HRD.Audio.playClick();
        HRD.Renderer.focusRoom(rm.id);
      });
      wrap.appendChild(btn);
    });
  }

  function updateHUD() {
    const st = HRD.Systems.getState();
    if (!st) return;
    const stageObj = HRD.Systems.getStageObj();

    $("hud-company-name").textContent = st.companyName;
    $("hud-stage-badge").textContent = "Tahap " + stageObj.id + ": " + stageObj.name;
    const cal = HRD.Systems.getCalendarInfo(st.day);
    $("hud-day").textContent = "H" + st.day + " • " + cal.shortMonth + " Th" + cal.yearNum;
    $("hud-time").textContent = HRD.Systems.formatTime(st.timeMinutes);
    $("hud-cash").textContent = HRD.Systems.formatIDR(st.cash);
    $("hud-hr-budget").textContent = HRD.Systems.formatIDR(st.hrBudget);
    $("hud-reputation").textContent = st.reputation + "/100";
    $("hud-productivity").textContent = (st.avgProductivity || 0) + "%";
    $("hud-morale").textContent = (st.avgMorale || 0) + "%";

    const unlockedWs = HRD.Systems.getUnlockedWorkstations().length;
    $("hud-headcount").textContent = st.employees.length + " / " + unlockedWs + " Meja";

    // Active Mission Widget
    const m = st.activeMission;
    if (m) {
      $("hud-mission-title").textContent = m.title;
      const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
      $("hud-mission-bar").style.width = pct + "%";
      const mUnit = m.unit ? (" " + m.unit) : "";
      $("hud-mission-progress").textContent = m.progress + " / " + m.target + mUnit;
      const rem = Math.max(0, m.deadlineDay - st.day);
      $("hud-mission-deadline").textContent = "Sisa " + rem + " hari";
    }

    // Market Cycle & Difficulty Pill
    const mktObj = HRD.Systems.getMarketCycleObj();
    const diffObj = HRD.Systems.getDifficultyObj();
    if ($("hud-market-title") && mktObj) {
      $("hud-market-title").textContent = mktObj.icon + " " + mktObj.name;
      $("hud-market-desc").textContent = mktObj.desc;
    }
    if ($("hud-diff-pill") && diffObj) {
      $("hud-diff-pill").textContent = diffObj.id === "hardcore" ? "Hardcore" : (diffObj.id === "challenging" ? "Menantang" : "Normal");
    }

    // Active Timed Crisis Banner
    const crBanner = $("crisis-banner");
    if (crBanner) {
      if (st.activeCrisis) {
        crBanner.classList.remove("hidden");
        $("crisis-alert-text").textContent = st.activeCrisis.title;
        $("crisis-timer-pill").textContent = Math.max(0, Math.ceil(st.activeCrisis.timeLeftSec)) + "d";
      } else {
        crBanner.classList.add("hidden");
      }
    }

    // Unified Kotak Masuk HRD Widget (v1.8.0)
    const inboxWidget = $("inbox-widget");
    if (inboxWidget) {
      const inboxItems = (HRD.Systems.getInboxItems && HRD.Systems.getInboxItems()) || [];
      const cntPill = $("inbox-count-pill");
      const preview = $("inbox-preview");
      const hasUrgent = inboxItems.some(function (x) { return x.prio <= 3; });
      inboxWidget.classList.toggle("has-items", inboxItems.length > 0);
      inboxWidget.classList.toggle("has-urgent", hasUrgent);
      if (cntPill) {
        cntPill.textContent = inboxItems.length;
        cntPill.classList.toggle("zero", inboxItems.length === 0);
      }
      if (preview) {
        if (inboxItems.length === 0) {
          preview.innerHTML = '<span style="font-size:11px;color:#5E6A7C;">Semua agenda & dokumen bersih!</span>';
        } else {
          preview.innerHTML = inboxItems.slice(0, 2).map(function (it) {
            return '<div class="inbox-preview-item' + (it.prio <= 3 ? ' prio-high' : '') + '">' + esc(it.icon + " " + it.title) + '</div>';
          }).join("") + (inboxItems.length > 2 ? ('<div style="font-size:10px;color:#5E6A7C;text-align:right;font-weight:700;">+' + (inboxItems.length - 2) + ' agenda lainnya...</div>') : '');
        }
      }
    }

    // Dock Badges
    const waitingCount = st.candidates.filter(function (c) { return !c.leaving; }).length;
    const bCand = $("badge-candidates");
    bCand.textContent = waitingCount;
    bCand.classList.toggle("hidden", waitingCount === 0);

    const leaveCount = st.employees.filter(function (e) { return e.leaveRequested; }).length;
    const bEmp = $("badge-employees");
    bEmp.textContent = leaveCount > 0 ? "!" : st.employees.length;
    bEmp.classList.toggle("hidden", leaveCount === 0);

    // Activity Log
    const feed = $("activity-feed");
    feed.innerHTML = st.activityLog.slice(0, 8).map(function (item) {
      return '<li class="type-' + esc(item.type) + '"><span class="activity-time">H' + item.day + ' ' + esc(item.time) + '</span>' + esc(item.text) + '</li>';
    }).join("");

    const cLv = HRD.Systems.getCareerLevel();
    const cObj = HRD.Systems.getCareerObj(cLv);
    const nextObj = cLv < HRD.CONFIG.CAREER_LEVELS.length ? HRD.CONFIG.CAREER_LEVELS[cLv] : null;
    const cBtn = $("btn-hud-career");
    if (cBtn && cObj) {
      cBtn.classList.toggle("rank-director", cLv === 5);
      $("hud-career-title").textContent = "Lv." + cLv + " " + cObj.shortTag + (cLv === 5 ? " ★" : "");
      const curXP = (st.career && st.career.xp) || 0;
      if (nextObj) {
        const span = Math.max(1, nextObj.minXP - cObj.minXP);
        const pctXP = Math.max(0, Math.min(100, Math.round(((curXP - cObj.minXP) / span) * 100)));
        $("hud-career-xp-bar").style.width = pctXP + "%";
        $("hud-career-meta").textContent = curXP + "/" + nextObj.minXP + " XP";
      } else {
        $("hud-career-xp-bar").style.width = "100%";
        $("hud-career-meta").textContent = curXP + " XP • Puncak";
      }
    }
    const eligNext = cLv < 5 ? HRD.Systems.checkPromotionEligibility(cLv + 1) : { eligible: false };
    const grpSum = HRD.Systems.getGroupSummary();
    const bCareer = $("badge-career");
    if (bCareer) {
      const pendAlerts = (grpSum.issueCount || 0) + (grpSum.pendingDocsCount || 0);
      const showAlert = eligNext.eligible || pendAlerts > 0;
      bCareer.textContent = eligNext.eligible ? "↑" : pendAlerts;
      bCareer.classList.toggle("hidden", !showAlert);
    }

    const locBar = $("location-switcher");
    if (locBar) {
      const branches = st.branches || [];
      if (branches.length === 0) {
        locBar.classList.add("hidden");
      } else {
        locBar.classList.remove("hidden");
        const activeLoc = HRD.Systems.getActiveLocationId();
        let chips = '<button type="button" class="loc-chip' + (activeLoc === "hq" ? " active" : "") + '" data-loc="hq"><span class="loc-dot"></span>🏢 HQ</button>';
        branches.forEach(function (br) {
          chips += '<button type="button" class="loc-chip' + (activeLoc === br.id ? " active" : "") + '" data-loc="' + br.id + '"><span class="loc-dot' + (br.activeIssue ? " warn" : "") + '"></span>' + (br.entityType === "Perusahaan Anak" ? "🏛️ " : "🏬 ") + esc(br.city) + '</button>';
        });
        locBar.innerHTML = chips;
        locBar.querySelectorAll(".loc-chip").forEach(function (btn) {
          btn.addEventListener("click", function () {
            HRD.Systems.setActiveLocation(btn.getAttribute("data-loc"));
          });
        });
      }
    }

    const activeBrHud = HRD.Systems.getActiveBranch();
    if (activeBrHud) {
      $("hud-headcount").textContent = activeBrHud.city + " • " + activeBrHud.headcount + "/" + activeBrHud.targetHeadcount + " Staf";
    }

    const cBanner = $("commute-banner");
    if (cBanner) {
      cBanner.classList.toggle("hidden", st.dayPhase !== "closing");
    }

    // Speed buttons sync
    document.querySelectorAll(".speed-btn").forEach(function (b) {
      b.classList.toggle("active", parseInt(b.getAttribute("data-speed"), 10) === st.speed);
    });
    updateAudioIcon();
  }

  // ================= CHARACTER INSPECTOR DRAWER =================
  function findFirstLateChar() {
    const st = HRD.Systems.getState();
    if (!st) return null;
    const br = HRD.Systems.getActiveBranch();
    if (br) return (br.staff || []).find(function (s) { return s.needsLateHearing; }) || null;
    return (st.employees || []).find(function (e) { return e.needsLateHearing; }) || null;
  }

  function selectCharacter(charId) {
    selectedCharId = charId;
    if (!charId) {
      closeInspector();
      return;
    }
    renderInspector(charId);
  }

  function closeInspector() {
    selectedCharId = null;
    $("inspector-drawer").classList.add("hidden");
  }

  function findCharById(charId) {
    const st = HRD.Systems.getState();
    if (!st) return null;
    if (st.director && st.director.id === charId) return st.director;
    if (st.hrManager && st.hrManager.id === charId) return st.hrManager;
    const allBrs = st.branches || [];
    for (let i = 0; i < allBrs.length; i++) {
      const br = allBrs[i];
      if (br.hrLeadChar && br.hrLeadChar.id === charId) return br.hrLeadChar;
      const bs = (br.staff || []).find(function (s) { return s.id === charId; });
      if (bs) return bs;
    }
    return st.employees.find(function (e) { return e.id === charId; }) ||
      st.candidates.find(function (c) { return c.id === charId; }) ||
      (st.visitors || []).find(function (v) { return v.id === charId; }) || null;
  }

  function renderInspector(charId) {
    const ch = findCharById(charId);
    if (!ch) { closeInspector(); return; }

    $("inspector-drawer").classList.remove("hidden");
    $("insp-name").textContent = ch.name;
    $("insp-role").textContent = ch.roleTitle + " • " + ch.dept + (ch.level ? " (Lv." + ch.level + ")" : "");
    $("insp-pose-badge").textContent = HRD.Character.POSE_LABELS[ch.pose] || ch.pose;
    HRD.Renderer.drawCharacterPortrait($("inspector-portrait"), ch);

    const body = $("inspector-body");

    if (ch.kind === "branch_lead" || ch.kind === "branch_staff") {
      const br = HRD.Systems.getActiveBranch();
      const thm = HRD.Systems.getViewTheme();
      const isDir = HRD.Systems.getCareerLevel() >= 5;
      const wsPool = HRD.CONFIG.WORKSTATIONS.filter(function (w) { return w.minStage <= (br && br.targetHeadcount > 6 ? 3 : 2); });
      const trk = HRD.Systems.evaluateTrackRecord(ch);

      body.innerHTML =
        '<div class="card-cream">' +
          '<div class="stat-row"><span>Lokasi</span><strong>' + esc(br ? br.name : "-") + '</strong></div>' +
          '<div class="stat-row"><span>Nuansa Kantor</span><strong>' + esc(thm ? thm.themeName : "-") + '</strong></div>' +
          (br ? '<div class="stat-row"><span>Kesehatan Cabang</span><strong>' + br.health + '% (Moral ' + Math.round(br.morale) + '%)</strong></div>' : '') +
          '<div class="stat-row"><span>Track Record Hadir</span><strong>Telat ' + (ch.lateCount || 0) + 'x • SP ' + (ch.warnings || 0) + '</strong></div>' +
        '</div>' +
        (ch.needsLateHearing ? (
          '<button id="btn-insp-late-go" class="btn btn-danger btn-sm full-width">⏰ Buka Sidang Keterlambatan!</button>'
        ) : '') +
        (br && br.activeIssue ? (
          '<div class="branch-issue-box"><strong>⚠ ' + esc(br.activeIssue.title) + '</strong><br>' + esc(br.activeIssue.desc) +
          '<br><button id="btn-insp-br-fix" class="btn btn-warn btn-sm full-width" style="margin-top:8px;">Selesaikan (' + HRD.Systems.formatIDR(br.activeIssue.fixCost) + ')</button></div>'
        ) : '') +
        (ch.kind === "branch_staff" && isDir && br ? (
          '<div class="card">' +
            '<div class="card-title" style="font-size:12px;">👑 Kendali Direktur Cabang</div>' +
            '<div class="field" style="margin-bottom:6px;"><label>Ubah Posisi / Jabatan</label><select id="insp-br-role">' +
              HRD.CONFIG.ROLES.map(function (r) { return '<option value="' + r.id + '"' + (ch.roleId === r.id ? ' selected' : '') + '>' + esc(r.title) + '</option>'; }).join("") +
            '</select></div>' +
            '<div class="field" style="margin-bottom:6px;"><label>Pindah Meja Workstation</label><select id="insp-br-desk">' +
              wsPool.map(function (w) { return '<option value="' + w.id + '"' + (ch.workstationId === w.id ? ' selected' : '') + '>' + esc(w.label) + '</option>'; }).join("") +
            '</select></div>' +
            '<div class="field" style="margin-bottom:8px;"><label>Beban Kerja</label><select id="insp-br-wl">' +
              '<option value="relaxed"' + (ch.workload === "relaxed" ? ' selected' : '') + '>Santai</option>' +
              '<option value="normal"' + (ch.workload === "normal" ? ' selected' : '') + '>Normal</option>' +
              '<option value="overtime"' + (ch.workload === "overtime" ? ' selected' : '') + '>Lembur</option>' +
            '</select></div>' +
            '<div class="section-grid-2">' +
              '<button id="btn-insp-br-promo" class="btn btn-primary btn-sm">Promosi Lv.' + Math.min(4, (ch.level || 1) + 1) + '</button>' +
              '<button id="btn-insp-br-fire" class="btn btn-danger btn-sm">🔥 Pecat Staf</button>' +
            '</div>' +
          '</div>'
        ) : (ch.kind === "branch_staff" ? '<p style="font-size:11.5px;color:#5E6A7C;text-align:center;">Capai jabatan <strong>Direktur (Lv.5)</strong> untuk mengatur posisi, meja, & memecat staf cabang secara langsung.</p>' : '')) +
        '<button id="btn-insp-edit-face" class="btn btn-secondary btn-sm full-width">🎭 Ubah Wajah / Preset Tokoh</button>' +
        '<div class="section-grid-2">' +
          '<button id="btn-insp-br-hire" class="btn btn-teal btn-sm">Rekrut Lokal</button>' +
          '<button id="btn-insp-br-train" class="btn btn-sage btn-sm">Latih Tim</button>' +
        '</div>' +
        '<button id="btn-insp-br-hq" class="btn btn-primary btn-sm full-width">🏢 Kembali ke Kantor Pusat (HQ)</button>';

      if ($("btn-insp-late-go")) $("btn-insp-late-go").addEventListener("click", function () { openLateHearingModal(ch.id); });
      if ($("btn-insp-br-fix")) {
        $("btn-insp-br-fix").addEventListener("click", function () {
          const r = HRD.Systems.branchAction(br.id, "resolve_issue");
          toast(r.ok ? "Isu cabang selesai!" : r.msg, r.ok ? "success" : "danger");
        });
      }
      if ($("insp-br-role")) {
        $("insp-br-role").addEventListener("change", function (e) { HRD.Systems.directorManageBranchStaff(br.id, ch.id, "role", e.target.value); });
        $("insp-br-desk").addEventListener("change", function (e) { HRD.Systems.directorManageBranchStaff(br.id, ch.id, "desk", e.target.value); });
        $("insp-br-wl").addEventListener("change", function (e) { HRD.Systems.directorManageBranchStaff(br.id, ch.id, "workload", e.target.value); });
        $("btn-insp-br-promo").addEventListener("click", function () {
          const r = HRD.Systems.directorManageBranchStaff(br.id, ch.id, "promote");
          toast(r.ok ? "Staf cabang dipromosikan!" : r.msg, r.ok ? "success" : "warn");
        });
        $("btn-insp-br-fire").addEventListener("click", function () {
          if (window.confirm("Yakin memecat " + ch.name + "? (" + trk.rating + ")")) {
            HRD.Systems.directorManageBranchStaff(br.id, ch.id, "fire");
            closeInspector();
            toast("🔥 'Kamu saya pecat!' — " + ch.name + " berjalan keluar lewat Pintu Resepsionis.", "warn");
          }
        });
      }
      $("btn-insp-edit-face").addEventListener("click", function () { openFaceStudioModal(ch.id); });
      $("btn-insp-br-hire").addEventListener("click", function () {
        const r = HRD.Systems.branchAction(br.id, "hire");
        toast(r.ok ? "Staf baru berjalan masuk lewat Pintu Resepsionis!" : r.msg, r.ok ? "success" : "danger");
      });
      $("btn-insp-br-train").addEventListener("click", function () {
        const r = HRD.Systems.branchAction(br.id, "train");
        toast(r.ok ? "Pelatihan cabang selesai!" : r.msg, r.ok ? "success" : "danger");
      });
      $("btn-insp-br-hq").addEventListener("click", function () { HRD.Systems.setActiveLocation("hq"); });
      return;
    }

    if (ch.kind === "vip_visitor") {
      body.innerHTML =
        '<div class="card-cream">' +
          '<div class="stat-row"><span>Jenis Kunjungan</span><strong>' + esc(ch.badgeText || "Tamu VIP") + '</strong></div>' +
          '<p style="font-size:12.5px;color:#5E6A7C;margin-top:8px;line-height:1.45;">Tamu eksternal yang sedang berkunjung langsung ke kantor Anda melalui Pintu Resepsionis.</p>' +
        '</div>' +
        (ch.visitorType === "crisis" ? '<button id="btn-insp-vip-act" class="btn btn-danger btn-sm full-width">🚨 Tangani Krisis Sekarang</button>' : '') +
        (ch.visitorType === "union" ? '<button id="btn-insp-vip-act" class="btn btn-warn btn-sm full-width">✊ Buka Negosiasi Serikat</button>' : '');
      if ($("btn-insp-vip-act")) {
        $("btn-insp-vip-act").addEventListener("click", function () {
          closeInspector();
          if (ch.visitorType === "crisis") openCrisisModal();
          else if (ch.visitorType === "union") openUnionDemandModal();
        });
      }
      return;
    }

    if (ch.kind === "director") {
      body.innerHTML =
        '<div class="card-cream">' +
          '<p style="font-size:12.5px;line-height:1.45;margin-bottom:10px;">Direktur Utama perusahaan. Memberikan target strategis, evaluasi kinerja HRD berkala, dan alokasi anggaran departemen.</p>' +
          '<button id="btn-insp-director-talk" class="btn btn-primary btn-sm full-width" style="margin-bottom:6px;">Lihat Arahan & Misi Direktur</button>' +
          '<button id="btn-insp-edit-face" class="btn btn-secondary btn-sm full-width">🎭 Ubah Wajah / Preset Tokoh</button>' +
        '</div>';
      $("btn-insp-director-talk").addEventListener("click", openDirectorBriefing);
      $("btn-insp-edit-face").addEventListener("click", function () { openFaceStudioModal(ch.id); });
      return;
    }

    if (ch.kind === "hr_manager") {
      const st = HRD.Systems.getState();
      body.innerHTML =
        '<div class="card-cream">' +
          '<div class="stat-row"><span>Total Rekrutmen</span><strong>' + st.stats.totalHired + '</strong></div>' +
          '<div class="stat-row"><span>Drama Diselesaikan</span><strong>' + st.stats.dramasResolved + '</strong></div>' +
          '<div class="stat-row"><span>Pelatihan Terlaksana</span><strong>' + st.stats.totalTrained + '</strong></div>' +
          '<div class="stat-row"><span>Promosi Diberikan</span><strong>' + st.stats.promotions + '</strong></div>' +
          (ch.appearance && ch.appearance.presetLabel ? '<div class="stat-row"><span>Gaya Wajah</span><span class="pill pill-teal">' + esc(ch.appearance.presetLabel) + '</span></div>' : '') +
        '</div>' +
        '<button id="btn-insp-edit-face" class="btn btn-teal btn-sm full-width">🎭 Ubah Wajah / Preset Tokoh</button>';
      $("btn-insp-edit-face").addEventListener("click", function () { openFaceStudioModal(ch.id); });
      return;
    }

    if (ch.kind === "candidate") {
      body.innerHTML =
        '<div class="card">' +
          '<div class="stat-row"><span>Posisi Dilamar</span><strong>' + esc(ch.roleTitle) + '</strong></div>' +
          '<div class="stat-row"><span>Usia / Klaim Pengalaman</span><strong>' + ch.age + ' th / ' + ch.claimedExp + ' th</strong></div>' +
          '<div class="stat-row"><span>Ekspektasi Gaji</span><strong>' + HRD.Systems.formatIDR(ch.expectedSalary) + '</strong></div>' +
          '<p style="font-size:12px;color:#5E6A7C;margin-top:8px;">' + esc(ch.cvSummary) + '</p>' +
          '<div style="display:flex;gap:8px;margin-top:12px;">' +
            '<button id="btn-insp-iv" class="btn btn-teal btn-sm" style="flex:1;">Mulai Interview</button>' +
            '<button id="btn-insp-rej" class="btn btn-danger btn-sm">Tolak</button>' +
          '</div>' +
        '</div>';
      $("btn-insp-iv").addEventListener("click", function () { openInterviewModal(ch.id); });
      $("btn-insp-rej").addEventListener("click", function () {
        HRD.Systems.rejectCandidate(ch.id);
        closeInspector();
      });
      return;
    }

    // Employee Inspector
    const freeWs = HRD.Systems.getFreeWorkstations();
    const curWs = HRD.CONFIG.WORKSTATIONS.find(function (w) { return w.id === ch.workstationId; });
    const barHTML = function (label, val, cls) {
      return '<div class="bar-wrap"><div class="bar-label"><span>' + label + '</span><span>' + Math.round(val) + '%</span></div><div class="bar-bg"><div class="bar-val ' + cls + '" style="width:' + Math.round(val) + '%"></div></div></div>';
    };

    body.innerHTML =
      '<div class="card">' +
        barHTML("Produktivitas", ch.productivity, "bar-teal") +
        barHTML("Kompetensi / Skill", ch.skill, "bar-navy") +
        barHTML("Mood / Kepuasan", ch.mood, ch.mood < 45 ? "bar-danger" : "bar-sage") +
        barHTML("Energi", ch.energy, ch.energy < 40 ? "bar-warn" : "bar-sage") +
        barHTML("Loyalitas", ch.loyalty, ch.loyalty < 45 ? "bar-danger" : "bar-teal") +
      '</div>' +
      '<div class="card-cream">' +
        '<div class="stat-row"><span>Kepribadian</span><strong>' + esc(ch.personality.name) + '</strong></div>' +
        '<div class="stat-row"><span>Gaji Bulanan</span><strong>' + HRD.Systems.formatIDR(ch.salary) + '</strong></div>' +
        '<div class="stat-row"><span>Workstation</span><strong>' + esc(curWs ? curWs.label : "-") + '</strong></div>' +
        '<div class="stat-row"><span>Track Record Hadir</span><strong>Telat ' + (ch.lateCount || 0) + 'x • SP ' + (ch.warnings || 0) + '</strong></div>' +
        (ch.needsLateHearing ? '<button id="btn-insp-hq-late" class="btn btn-danger btn-sm full-width" style="margin-top:6px;">⏰ Sidang Keterlambatan Sekarang!</button>' : '') +
        '<div class="field" style="margin-top:8px;">' +
          '<label>Jadwal & Beban Kerja</label>' +
          '<select id="insp-workload">' +
            '<option value="relaxed"' + (ch.workload === "relaxed" ? " selected" : "") + '>Santai (Mood+, Prod-)</option>' +
            '<option value="normal"' + (ch.workload === "normal" ? " selected" : "") + '>Normal (Seimbang)</option>' +
            '<option value="overtime"' + (ch.workload === "overtime" ? " selected" : "") + '>Lembur (Prod+, Energi--)</option>' +
          '</select>' +
        '</div>' +
        (freeWs.length > 0 ? (
          '<div class="field" style="margin-top:8px;">' +
            '<label>Pindah Workstation</label>' +
            '<select id="insp-ws-move"><option value="">-- Tetap di ' + esc(curWs ? curWs.label : "Meja") + ' --</option>' +
              freeWs.map(function (w) { return '<option value="' + w.id + '">' + esc(w.label) + '</option>'; }).join("") +
            '</select>' +
          '</div>'
        ) : '') +
      '</div>' +
      (ch.probationReviewPending ? (
        '<div class="card" style="border:2px solid #6C4AB6;background:#F8F4FF;">' +
          '<strong style="font-size:12.5px;color:#543496;display:block;margin-bottom:4px;">📝 Evaluasi Akhir Masa Probation (3 Hari)</strong>' +
          '<p style="font-size:11.5px;color:#5E6A7C;margin-bottom:8px;">Track record: Telat ' + (ch.lateCount || 0) + 'x • Prod ' + ch.productivity + '% • ' + (ch.honest === false ? '<strong style="color:#C54B4B;">CV Bermasalah!</strong>' : 'Jujur') + '</p>' +
          '<div style="display:flex;gap:6px;">' +
            '<button id="btn-insp-prob-ok" class="btn btn-teal btn-sm" style="flex:1;">✓ Angkat Tetap</button>' +
            '<button id="btn-insp-prob-no" class="btn btn-danger btn-sm" style="flex:1;">✕ Lepas (0 Penalti)</button>' +
          '</div>' +
        '</div>'
      ) : (ch.probationDaysLeft > 0 ? '<div style="text-align:center;"><span class="pill pill-purple">📝 Masa Probation: Sisa ' + ch.probationDaysLeft + ' Hari</span></div>' : '')) +
      (function () {
        const syn = HRD.Systems.getDeskSynergyInfo(ch);
        const stNow = HRD.Systems.getState();
        const partner = ch.cinlokPartnerId ? stNow.employees.find(function (x) { return x.id === ch.cinlokPartnerId; }) : null;
        const mentor = ch.mentorId ? stNow.employees.find(function (x) { return x.id === ch.mentorId; }) : null;
        const mentee = ch.menteeId ? stNow.employees.find(function (x) { return x.id === ch.menteeId; }) : null;
        const canBeMentor = (ch.level || 1) >= 2 || (ch.skill || 0) >= 72;
        const juniors = stNow.employees.filter(function (x) { return x.id !== ch.id && !x.onLeave; });
        return '<div class="card-cream">' +
          '<div class="stat-row"><span>Sinergi Meja Dekat</span><strong>' + (syn.bonus > 0 ? ('+' + syn.bonus + '% (' + esc(syn.partners.join(", ")) + ')') : 'Belum ada') + '</strong></div>' +
          (partner ? '<div class="stat-row"><span>Status Relasi</span><strong style="color:#B54D5A;">💞 Cinlok dgn ' + esc(partner.name.split(" ")[0]) + '</strong></div>' : '') +
          (mentor ? '<div class="stat-row"><span>Mentor Pembimbing</span><strong>🎓 ' + esc(mentor.name) + ' (+2 Skill/hr)</strong></div>' : '') +
          (mentee ? '<div class="stat-row"><span>Membimbing Junior</span><strong>🎓 ' + esc(mentee.name) + '</strong></div>' : '') +
          (canBeMentor && juniors.length > 0 ? (
            '<div class="field" style="margin-top:6px;"><label>Pasangkan Program Mentoring</label><select id="insp-assign-mentee"><option value="">-- Pilih Junior untuk Dibimbing --</option>' +
              juniors.map(function (j) { return '<option value="' + j.id + '"' + (ch.menteeId === j.id ? ' selected' : '') + '>' + esc(j.name + ' (Skill ' + j.skill + ')') + '</option>'; }).join("") +
            '</select></div>'
          ) : '') +
        '</div>';
      })() +
      (ch.leaveRequested ? (
        '<div class="card" style="border-color:#C98A2E;background:#FFFBF2;">' +
          '<strong style="font-size:12.5px;display:block;margin-bottom:6px;">Permohonan Cuti 1 Hari</strong>' +
          '<div style="display:flex;gap:6px;">' +
            '<button id="btn-insp-leave-ok" class="btn btn-sage btn-sm" style="flex:1;">Setujui</button>' +
            '<button id="btn-insp-leave-no" class="btn btn-danger btn-sm" style="flex:1;">Tolak</button>' +
          '</div>' +
        '</div>'
      ) : '') +
      (ch.appearance && ch.appearance.presetLabel ? '<div style="text-align:center;"><span class="pill pill-teal">Gaya Wajah: ' + esc(ch.appearance.presetLabel) + '</span></div>' : '') +
      '<button id="btn-insp-edit-face" class="btn btn-secondary btn-sm full-width">🎭 Ubah Wajah / Preset Tokoh</button>' +
      '<div class="section-grid-2">' +
        '<button id="btn-insp-coach" class="btn btn-teal btn-sm">Coaching</button>' +
        '<button id="btn-insp-bonus" class="btn btn-sage btn-sm">' + (HRD.Systems.getCareerLevel() < 2 ? '🔒 Bonus (Lv.2)' : 'Bonus 1,5Jt') + '</button>' +
        '<button id="btn-insp-promote" class="btn btn-primary btn-sm">' + (HRD.Systems.getCareerLevel() < 3 ? '🔒 Promosi (Lv.3)' : 'Promosi') + '</button>' +
        '<button id="btn-insp-warn" class="btn btn-warn btn-sm">' + (HRD.Systems.getCareerLevel() < 2 ? '🔒 SP (Lv.2)' : 'Teguran SP') + '</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title" style="font-size:12px;">Riwayat Karyawan</div>' +
        '<ul style="font-size:11.5px;color:#5E6A7C;padding-left:16px;line-height:1.45;">' +
          ch.history.slice(0, 4).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join("") +
        '</ul>' +
      '</div>';

    $("insp-workload").addEventListener("change", function (e) {
      HRD.Systems.setWorkload(ch.id, e.target.value);
    });
    const wsSel = $("insp-ws-move");
    if (wsSel) {
      wsSel.addEventListener("change", function (e) {
        if (e.target.value) {
          const r = HRD.Systems.reassignWorkstation(ch.id, e.target.value);
          if (r.ok) toast(ch.name + " pindah meja kerja.", "success");
        }
      });
    }
    if ($("btn-insp-prob-ok")) {
      $("btn-insp-prob-ok").addEventListener("click", function () { HRD.Systems.resolveProbation(ch.id, "confirm"); toast(ch.name + " resmi diangkat Karyawan Tetap!", "success"); });
      $("btn-insp-prob-no").addEventListener("click", function () { HRD.Systems.resolveProbation(ch.id, "release"); closeInspector(); toast(ch.name + " tidak diperpanjang (0 penalti reputasi).", "info"); });
    }
    if ($("insp-assign-mentee")) {
      $("insp-assign-mentee").addEventListener("change", function (e) {
        if (e.target.value) {
          const r = HRD.Systems.assignMentor(ch.id, e.target.value);
          toast(r.ok ? "Program Mentoring aktif!" : r.msg, r.ok ? "success" : "warn");
        }
      });
    }
    if ($("btn-insp-leave-ok")) {
      $("btn-insp-leave-ok").addEventListener("click", function () { HRD.Systems.handleLeave(ch.id, true); toast("Cuti disetujui.", "success"); });
      $("btn-insp-leave-no").addEventListener("click", function () { HRD.Systems.handleLeave(ch.id, false); toast("Cuti ditolak.", "warn"); });
    }
    if ($("btn-insp-hq-late")) $("btn-insp-hq-late").addEventListener("click", function () { openLateHearingModal(ch.id); });
    if ($("btn-insp-edit-face")) $("btn-insp-edit-face").addEventListener("click", function () { openFaceStudioModal(ch.id); });
    $("btn-insp-coach").addEventListener("click", function () {
      const r = HRD.Systems.coachEmployee(ch.id);
      toast(r.ok ? "Coaching selesai!" : r.msg, r.ok ? "success" : "warn");
    });
    $("btn-insp-bonus").addEventListener("click", function () {
      const r = HRD.Systems.giveBonus(ch.id, 1500000);
      toast(r.ok ? "Bonus kinerja diberikan!" : r.msg, r.ok ? "success" : "danger");
    });
    $("btn-insp-promote").addEventListener("click", function () {
      const r = HRD.Systems.promoteEmployee(ch.id);
      toast(r.ok ? ch.name + " dipromosikan!" : r.msg, r.ok ? "success" : "warn");
    });
    $("btn-insp-warn").addEventListener("click", function () {
      const r = HRD.Systems.reprimandEmployee(ch.id);
      toast(r.ok ? "Teguran SP diberikan." : r.msg, "warn");
    });
  }

  // ================= 10 ACTION DOCK PANELS =================
  const PANEL_META = {
    recruitment: { title: "Rekrutmen & Lowongan Kerja", sub: "Buka lowongan baru berdasarkan kebutuhan departemen dan anggaran HR." },
    candidates: { title: "Antrean Kandidat (Waiting Room)", sub: "Tinjau CV pelamar dan panggil ke Interview Room untuk seleksi mendalam." },
    employees: { title: "Manajemen Karyawan", sub: "Pantau kinerja, moral, cuti, coaching, bonus, dan promosi seluruh tim." },
    tasks: { title: "Target & Misi Direktur", sub: "Arahan strategis dari Direktur Utama Pak Hendra Wijaya." },
    evaluation: { title: "Evaluasi Kinerja HRD", sub: "Rapor berkala departemen HRD, kualitas rekrutmen, dan retensi tim." },
    training: { title: "Pelatihan & Pengembangan SDM", sub: "Tingkatkan kompetensi dan kekompakan karyawan melalui program terarah." },
    finance: { title: "Laporan Keuangan & Anggaran", sub: "Arus kas perusahaan, payroll, operasional, dan transparansi anggaran HRD." },
    office: { title: "Manajemen Ruangan & Fasilitas", sub: "Navigasi 10 ruangan kantor serta pengadaan fasilitas pendukung kinerja." },
    career: { title: "Jenjang Karier HRD, Cabang & Dokumen HQ", sub: "Syarat karier berbasis Kas & Anggaran HR (tanpa batas hari), kendali Span of Control, serta Audit Absensi & Dokumen Cabang." },
    company: { title: "Progres & Ekspansi Perusahaan", sub: "Kembangkan kantor dari Small Office hingga Large Enterprise." },
    settings: { title: "Pengaturan & Simpan Permainan", sub: "Kelola audio, tingkat kesulitan, 3 slot simpan lokal, & backup darurat." }
  };

  function openPanel(name) {
    activePanel = name;
    document.querySelectorAll(".dock-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-panel") === name);
    });
    const meta = PANEL_META[name] || { title: name, sub: "" };
    $("panel-title").textContent = meta.title;
    $("panel-subtitle").textContent = meta.sub;
    $("panel-backdrop").classList.remove("hidden");
    renderPanelContent(name);
  }

  function closePanel() {
    activePanel = null;
    $("panel-backdrop").classList.add("hidden");
    document.querySelectorAll(".dock-btn").forEach(function (b) { b.classList.remove("active"); });
  }

  function closeAllModals() {
    closePanel();
    closeInterviewModal();
    closeEventModal();
    closeSystemModal();
    closeInspector();
  }

  function renderPanelContent(name) {
    const c = $("panel-content");
    const st = HRD.Systems.getState();
    if (!c || !st) return;

    if (name === "recruitment") renderRecruitmentPanel(c, st);
    else if (name === "candidates") renderCandidatesPanel(c, st);
    else if (name === "employees") renderEmployeesPanel(c, st);
    else if (name === "tasks") renderTasksPanel(c, st);
    else if (name === "evaluation") renderEvaluationPanel(c, st);
    else if (name === "training") renderTrainingPanel(c, st);
    else if (name === "finance") renderFinancePanel(c, st);
    else if (name === "office") renderOfficePanel(c, st);
    else if (name === "career") renderCareerPanel(c, st);
    else if (name === "company") renderCompanyPanel(c, st);
    else if (name === "settings") renderSettingsPanel(c, st);
  }

  // 1. RECRUITMENT PANEL
  function renderRecruitmentPanel(c, st) {
    const freeWs = HRD.Systems.getFreeWorkstations();
    const disc = HRD.Systems.hasUpgrade("smart_hr_archive") ? 0.85 : 1.0;

    c.innerHTML =
      '<div class="section-grid-2" style="margin-bottom:14px;">' +
        '<div class="card-cream">' +
          '<div class="stat-row"><span>Anggaran HR Tersedia</span><strong>' + HRD.Systems.formatIDR(st.hrBudget) + '</strong></div>' +
          '<div class="stat-row"><span>Workstation Kosong</span><strong>' + freeWs.length + ' meja</strong></div>' +
          '<div class="stat-row"><span>Antrean Waiting Room</span><strong>' + st.candidates.filter(function (x) { return !x.leaving; }).length + ' / 6 kandidat</strong></div>' +
        '</div>' +
        '<div class="card-cream">' +
          '<div class="field" style="margin-bottom:8px;">' +
            '<label for="rec-role">Pilih Posisi / Jabatan</label>' +
            '<select id="rec-role">' +
              HRD.CONFIG.ROLES.map(function (r) {
                const locked = r.minStage > st.stage;
                return '<option value="' + r.id + '"' + (locked ? ' disabled' : '') + '>' + esc(r.title) + ' (' + esc(r.dept) + ') — Gaji Dasar ' + HRD.Systems.formatIDR(r.baseSalary) + (locked ? ' [Tahap ' + r.minStage + ']' : '') + '</option>';
              }).join("") +
            '</select>' +
          '</div>' +
          '<div class="field" style="margin-bottom:4px;">' +
            '<label for="rec-face-theme">Variasi Gaya Wajah Pelamar</label>' +
            '<select id="rec-face-theme">' +
              '<option value="parody" selected>Prioritas 100% Karikatur Tokoh, YouTuber, Gamer & Artis</option>' +
              '<option value="mix">Campuran (80% Karikatur + 20% Acak)</option>' +
              '<option value="standard">Standar Wajah Kantor Acak</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="section-grid-3">' +
        HRD.CONFIG.JOB_CHANNELS.map(function (ch) {
          const finalCost = Math.round(ch.cost * disc);
          return (
            '<div class="card">' +
              '<div class="card-title">' + esc(ch.name) + '</div>' +
              '<p style="font-size:12px;color:#5E6A7C;min-height:36px;margin-bottom:10px;">' + esc(ch.desc) + '</p>' +
              '<div class="stat-row"><span>Biaya Iklan</span><strong>' + HRD.Systems.formatIDR(finalCost) + '</strong></div>' +
              '<div class="stat-row"><span>Estimasi Pelamar</span><strong>' + ch.candidateCount + ' kandidat</strong></div>' +
              '<div class="stat-row"><span>Bonus Kualitas</span><strong>+' + ch.qualityBonus + '</strong></div>' +
              '<button class="btn ' + ((ch.minCareer || 1) > HRD.Systems.getCareerLevel() ? 'btn-secondary' : 'btn-teal') + ' full-width btn-post-job" data-channel="' + ch.id + '" style="margin-top:12px;"' + ((ch.minCareer || 1) > HRD.Systems.getCareerLevel() ? ' disabled' : '') + '>' +
                ((ch.minCareer || 1) > HRD.Systems.getCareerLevel() ? ('🔒 Butuh ' + esc(HRD.Systems.getCareerObj(ch.minCareer).title)) : 'Buka Lowongan') +
              '</button>' +
            '</div>'
          );
        }).join("") +
      '</div>';

    c.querySelectorAll(".btn-post-job").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const roleId = $("rec-role").value;
        const chanId = btn.getAttribute("data-channel");
        const faceTheme = $("rec-face-theme") ? $("rec-face-theme").value : "mix";
        const res = HRD.Systems.postJob(roleId, chanId, faceTheme);
        if (res.ok) {
          toast(res.count + " kandidat baru berjalan menuju Waiting Room!", "success");
          HRD.Renderer.focusRoom("waiting");
          renderPanelContent("recruitment");
        } else {
          toast(res.msg, "danger");
        }
      });
    });
  }

  // 2. CANDIDATES PANEL
  function renderCandidatesPanel(c, st) {
    const activeCands = st.candidates.filter(function (x) { return !x.leaving; });
    if (activeCands.length === 0) {
      c.innerHTML =
        '<div class="card" style="text-align:center;padding:30px;">' +
          '<h3 style="margin-bottom:8px;">Waiting Room Masih Kosong</h3>' +
          '<p style="font-size:13px;color:#5E6A7C;margin-bottom:14px;">Belum ada pelamar yang menunggu. Buka lowongan kerja melalui menu Rekrutmen untuk mendatangkan kandidat.</p>' +
          '<button id="btn-goto-rec" class="btn btn-teal">Buka Menu Rekrutmen</button>' +
        '</div>';
      $("btn-goto-rec").addEventListener("click", function () { openPanel("recruitment"); });
      return;
    }

    c.innerHTML = '<div class="section-grid-2">' + activeCands.map(function (cand) {
      const rec = HRD.Systems.getInterviewRecommendation(cand);
      return (
        '<div class="card">' +
          '<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">' +
            '<canvas class="portrait-canvas cand-mini-port" data-cid="' + cand.id + '" width="56" height="56"></canvas>' +
            '<div style="flex:1;">' +
              '<strong style="font-size:14.5px;display:block;">' + esc(cand.name) + '</strong>' +
              '<span style="font-size:12px;color:#5E6A7C;">Melamar: <strong>' + esc(cand.roleTitle) + '</strong> • ' + cand.age + ' th</span><br>' +
              '<span class="pill ' + rec.badge + '" style="margin-top:4px;">' + (cand.interviewed ? 'Skor ' + rec.score + ' — ' + rec.label : 'Belum Diwawancara') + '</span>' +
              (cand.appearance && cand.appearance.presetLabel ? ' <span class="pill pill-navy" style="margin-top:4px;">Gaya: ' + esc(cand.appearance.presetLabel) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="stat-row"><span>Klaim Pengalaman (CV)</span><strong>' + cand.claimedExp + ' tahun (' + esc(cand.prevCompany) + ')</strong></div>' +
          '<div class="stat-row"><span>Klaim Skill (CV)</span><strong>' + cand.claimedSkill + '/100</strong></div>' +
          '<div class="stat-row"><span>Ekspektasi Gaji</span><strong>' + HRD.Systems.formatIDR(cand.expectedSalary) + '</strong></div>' +
          '<p style="font-size:12px;color:#5E6A7C;margin:8px 0 12px;">' + esc(cand.cvSummary) + '</p>' +
          '<div style="display:flex;gap:7px;">' +
            '<button class="btn btn-teal btn-sm btn-start-iv" data-cid="' + cand.id + '" style="flex:1;">' + (cand.interviewed ? 'Lanjut Interview / Putuskan' : 'Mulai Interview') + '</button>' +
            '<button class="btn btn-secondary btn-sm btn-focus-c" data-cid="' + cand.id + '">Lihat</button>' +
            '<button class="btn btn-danger btn-sm btn-rej-c" data-cid="' + cand.id + '">Tolak</button>' +
          '</div>' +
        '</div>'
      );
    }).join("") + '</div>';

    c.querySelectorAll(".cand-mini-port").forEach(function (cv) {
      const cand = activeCands.find(function (x) { return x.id === cv.getAttribute("data-cid"); });
      if (cand) HRD.Renderer.drawCharacterPortrait(cv, cand, "neutral");
    });
    c.querySelectorAll(".btn-start-iv").forEach(function (b) {
      b.addEventListener("click", function () {
        closePanel();
        openInterviewModal(b.getAttribute("data-cid"));
      });
    });
    c.querySelectorAll(".btn-focus-c").forEach(function (b) {
      b.addEventListener("click", function () {
        const cand = activeCands.find(function (x) { return x.id === b.getAttribute("data-cid"); });
        if (cand) { closePanel(); HRD.Renderer.focusGrid(cand.x, cand.y, 1.3); selectCharacter(cand.id); }
      });
    });
    c.querySelectorAll(".btn-rej-c").forEach(function (b) {
      b.addEventListener("click", function () {
        HRD.Systems.rejectCandidate(b.getAttribute("data-cid"));
        toast("Kandidat ditolak dan berjalan keluar kantor.", "info");
      });
    });
  }

  // 3. EMPLOYEES & UNION PANEL (v1.7.0)
  function renderEmployeesPanel(c, st) {
    const un = st.union || { active: false, satisfaction: 74, strikeDaysLeft: 0, activeDemand: null };
    const totalStaff = HRD.Systems.getTotalGroupHeadcount();
    const cal = HRD.Systems.getCalendarInfo(st.day);

    const tabs =
      '<div class="subtab-row">' +
        '<button type="button" class="subtab-btn' + (empSubTab === "list" ? " active" : "") + '" data-etab="list">👥 Daftar Karyawan HQ (' + st.employees.length + ')</button>' +
        '<button type="button" class="subtab-btn' + (empSubTab === "union" ? " active" : "") + '" data-etab="union">✊ Forum & Serikat Grup' + (un.activeDemand ? ' (!)' : (un.strikeDaysLeft > 0 ? ' [MOGOK!]' : '')) + '</button>' +
        '<button type="button" id="btn-hold-outing" class="btn btn-sage btn-sm" style="margin-left:auto;">🏖️ Gelar Outing / Gathering</button>' +
      '</div>';

    if (empSubTab === "union") {
      c.innerHTML = tabs +
        '<div class="section-grid-3" style="margin-bottom:12px;">' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Total Karyawan Grup</span><strong style="font-size:18px;display:block;margin-top:2px;">' + totalStaff + ' Orang</strong><small style="color:#5E6A7C;">Serikat aktif mulai 12+ orang</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Kepuasan Serikat</span><strong style="font-size:18px;display:block;margin-top:2px;color:' + (un.satisfaction < 45 ? '#C54B4B' : '#2F6F73') + ';">' + (un.active ? un.satisfaction + '%' : 'Belum Terbentuk') + '</strong><small style="color:#5E6A7C;">' + (un.strikeDaysLeft > 0 ? '🚨 SEDANG MOGOK!' : 'Di bawah 35% memicu mogok!') + '</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Kalender & THR</span><strong style="font-size:15px;display:block;margin-top:2px;">' + esc(cal.monthName) + ' Th.' + cal.yearNum + '</strong><small style="color:#5E6A7C;">THR dalam ' + cal.daysToTHR + ' hari kerja</small></div>' +
        '</div>' +
        '<div class="card" style="margin-bottom:12px;">' +
          '<div class="card-title">Fasilitas & Kebijakan Kolektif Aktif</div>' +
          '<div class="stat-row"><span>Kebijakan Hybrid / WFH Jumat</span><strong>' + (un.wfhFriday ? '✅ Aktif (Lelah -12%)' : 'Belum disahkan') + '</strong></div>' +
          '<div class="stat-row"><span>Tunjangan Kesehatan BPJS Plus</span><strong>' + (un.healthBenefit ? '✅ Aktif (Stamina +10%)' : 'Belum disahkan') + '</strong></div>' +
        '</div>' +
        (un.activeDemand ? (
          '<div class="card" style="border:2px solid #C98A2E;background:#FFFBF0;">' +
            '<div class="card-title">✊ Tuntutan Kolektif Aktif: ' + esc(un.activeDemand.title) + '</div>' +
            '<p style="font-size:12.5px;color:#5E6A7C;margin-bottom:10px;">' + esc(un.activeDemand.desc) + '</p>' +
            '<button id="btn-panel-open-union" class="btn btn-warn">Buka Meja Perundingan Serikat</button>' +
          '</div>'
        ) : (
          '<div class="card"><p style="font-size:12.5px;color:#5E6A7C;">' + (un.active ? 'Tidak ada tuntutan kolektif tertunda saat ini. Jaga moral dan gelar Outing berkala agar kepuasan serikat tetap tinggi!' : 'Forum / Serikat Karyawan akan otomatis terbentuk ketika total karyawan HQ + cabang mencapai 12 orang.') + '</p></div>'
        ));
    } else {
      c.innerHTML = tabs +
        '<table class="table-clean">' +
          '<thead><tr><th>Karyawan</th><th>Jabatan</th><th>Status</th><th>Skill</th><th>Mood / Energi</th><th>Prod</th><th>Gaji</th><th>Aksi Cepat</th></tr></thead>' +
          '<tbody>' +
            st.employees.map(function (e) {
              const syn = HRD.Systems.getDeskSynergyInfo(e);
              const extraTags = (e.probationReviewPending ? ' <span class="pill pill-purple">Evaluasi Probasi!</span>' : (e.probationDaysLeft > 0 ? ' <span class="pill pill-purple">Probasi ' + e.probationDaysLeft + 'h</span>' : '')) +
                (e.mentorId ? ' <span class="pill pill-teal">🎓 Mentee</span>' : '') +
                (e.menteeId ? ' <span class="pill pill-navy">🎓 Mentor</span>' : '') +
                (e.cinlokPartnerId ? ' <span class="pill pill-danger">💞</span>' : '') +
                (syn.bonus > 0 ? ' <span class="pill pill-sage">+' + syn.bonus + '% Sinergi</span>' : '');
              const statusPill = e.onLeave ? '<span class="pill pill-warn">Cuti</span>' :
                (e.leaveRequested ? '<span class="pill pill-danger">Minta Cuti!</span>' : '<span class="pill pill-sage">' + esc(HRD.Character.POSE_LABELS[e.pose] || e.pose) + '</span>');
              return (
                '<tr>' +
                  '<td><strong>' + esc(e.name) + '</strong>' + extraTags + '<br><small style="color:#5E6A7C;">' + esc(e.personality.name) + ' • Telat ' + (e.lateCount || 0) + 'x</small></td>' +
                  '<td>' + esc(e.roleTitle) + ' <span class="pill pill-navy">Lv.' + e.level + '</span></td>' +
                  '<td>' + statusPill + '</td>' +
                  '<td><strong>' + e.skill + '</strong></td>' +
                  '<td>' + Math.round(e.mood) + '% / ' + Math.round(e.energy) + '%</td>' +
                  '<td><strong>' + e.productivity + '%</strong></td>' +
                  '<td>' + HRD.Systems.formatIDR(e.salary) + '</td>' +
                  '<td style="white-space:nowrap;">' +
                    '<button class="btn btn-teal btn-sm emp-inspect" data-eid="' + e.id + '">Kelola</button> ' +
                    '<button class="btn btn-secondary btn-sm emp-locate" data-eid="' + e.id + '">Fokus</button>' +
                  '</td>' +
                '</tr>'
              );
            }).join("") +
          '</tbody>' +
        '</table>';
    }

    c.querySelectorAll(".subtab-btn[data-etab]").forEach(function (b) {
      b.addEventListener("click", function () { empSubTab = b.getAttribute("data-etab"); HRD.Audio.playClick(); renderEmployeesPanel(c, st); });
    });
    if ($("btn-hold-outing")) {
      $("btn-hold-outing").addEventListener("click", function () {
        const r = HRD.Systems.holdCompanyOuting();
        toast(r.ok ? "🏖️ Outing & Family Gathering sukses digelar!" : r.msg, r.ok ? "success" : "warn");
      });
    }
    if ($("btn-panel-open-union")) {
      $("btn-panel-open-union").addEventListener("click", function () { closePanel(); openUnionDemandModal(); });
    }
    c.querySelectorAll(".emp-inspect").forEach(function (b) {
      b.addEventListener("click", function () {
        const eid = b.getAttribute("data-eid");
        const emp = st.employees.find(function (x) { return x.id === eid; });
        closePanel();
        if (emp) HRD.Renderer.focusGrid(emp.x, emp.y, 1.25);
        selectCharacter(eid);
      });
    });
    c.querySelectorAll(".emp-locate").forEach(function (b) {
      b.addEventListener("click", function () {
        const emp = st.employees.find(function (x) { return x.id === b.getAttribute("data-eid"); });
        if (emp) { closePanel(); HRD.Renderer.focusGrid(emp.x, emp.y, 1.35); }
      });
    });
  }

  // 4. TASKS, CLIENT TENDERS & ACHIEVEMENTS PANEL (v1.7.0)
  function renderTasksPanel(c, st) {
    const m = st.activeMission;
    const pct = m ? Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100)) : 0;
    const achOwned = st.achievements || [];
    const achTotal = (HRD.CONFIG.ACHIEVEMENTS || []).length;

    const tabs =
      '<div class="subtab-row">' +
        '<button type="button" class="subtab-btn' + (tasksSubTab === "mission" ? " active" : "") + '" data-ttab="mission">🎯 Misi Direktur</button>' +
        '<button type="button" class="subtab-btn' + (tasksSubTab === "tender" ? " active" : "") + '" data-ttab="tender">📑 Papan Tender Klien' + (st.activeTender ? ' (Aktif)' : '') + '</button>' +
        '<button type="button" class="subtab-btn' + (tasksSubTab === "achieve" ? " active" : "") + '" data-ttab="achieve">🏅 Pencapaian (' + achOwned.length + '/' + achTotal + ')</button>' +
      '</div>';

    if (tasksSubTab === "tender") {
      const allPool = [];
      (st.employees || []).forEach(function (e) { if (!e.onLeave) allPool.push({ id: e.id, name: e.name, loc: "HQ", skill: e.skill, prod: e.productivity }); });
      (st.branches || []).forEach(function (b) {
        (b.staff || []).forEach(function (s) { if (!s.onLeave) allPool.push({ id: s.id, name: s.name, loc: b.city, skill: s.skill, prod: s.productivity }); });
      });

      const at = st.activeTender;
      const tPct = at ? Math.min(100, Math.round((at.progressPoints / Math.max(1, at.targetPoints)) * 100)) : 0;
      c.innerHTML = tabs +
        (at ? (
          '<div class="card" style="border:2px solid #2F6F73;background:#F4FAFA;margin-bottom:14px;">' +
            '<div class="card-title">📑 Proyek Aktif: ' + esc(at.title) + ' <span class="pill pill-teal">Sisa ' + at.daysLeft + ' Hari</span></div>' +
            '<p style="font-size:12px;color:#5E6A7C;margin-bottom:8px;">Klien: <strong>' + esc(at.client) + '</strong> • Tim: ' + esc((at.memberSummary || []).map(function (x) { return x.name.split(" ")[0] + " (" + x.loc + ")"; }).join(", ")) + '</p>' +
            '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + tPct + '%"></div></div>' +
            '<div class="stat-row"><span>Output Proyek</span><strong>' + at.progressPoints + ' / ' + at.targetPoints + ' poin (' + tPct + '%)</strong></div>' +
            '<div class="stat-row"><span>Hadiah Sukses / Denda Gagal</span><strong>+' + HRD.Systems.formatIDR(at.rewardCash) + ' • Denda -' + HRD.Systems.formatIDR(at.penaltyCash) + '</strong></div>' +
          '</div>'
        ) : (
          '<div class="section-grid-2" style="margin-bottom:14px;">' +
            '<div class="card">' +
              '<div class="card-title">1. Pilih Tim Proyek (HQ + Cabang)</div>' +
              '<div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">' +
                allPool.map(function (p, i) {
                  return '<label style="display:flex;align-items:center;justify-content:space-between;padding:6px 8px;background:#F6F1E7;border-radius:7px;font-size:12px;cursor:pointer;">' +
                    '<span><input type="checkbox" class="tnd-mem-chk" value="' + p.id + '"' + (i < 3 ? ' checked' : '') + ' style="margin-right:6px;"><strong>' + esc(p.name) + '</strong> <small>[' + esc(p.loc) + ']</small></span>' +
                    '<span class="pill pill-navy">Sk ' + p.skill + '</span>' +
                  '</label>';
                }).join("") +
              '</div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:9px;">' +
              (st.availableTenders || []).map(function (t) {
                return '<div class="card">' +
                  '<div class="card-title">' + esc(t.title) + ' <span class="pill pill-teal">' + t.durationDays + ' hr</span></div>' +
                  '<p style="font-size:11.5px;color:#5E6A7C;margin-bottom:6px;">' + esc(t.desc) + '</p>' +
                  '<div class="stat-row"><span>Tim & Target</span><strong>' + t.minTeam + '–' + t.maxTeam + ' staf • ' + t.targetPoints + ' poin</strong></div>' +
                  '<div class="stat-row"><span>Bonus / Penalti</span><strong style="color:#3E8458;">+' + HRD.Systems.formatIDR(t.rewardCash) + '</strong></div>' +
                  '<button class="btn btn-teal btn-sm full-width btn-take-tender" data-tid="' + t.id + '" style="margin-top:8px;">Ambil Tender & Mulai Proyek</button>' +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>'
        )) +
        '<div class="card">' +
          '<div class="card-title">🏆 Lemari Piala Tender Selesai (' + (st.completedTenders || []).length + ')</div>' +
          ((st.completedTenders || []).length === 0 ? '<p style="font-size:12px;color:#5E6A7C;">Belum ada piala tender. Menangkan tender untuk memajang piala emas di Ruang Direktur!</p>' :
            st.completedTenders.map(function (ct) {
              return '<div class="stat-row"><span>🏆 <strong>' + esc(ct.trophyName || ct.title) + '</strong></span><strong>Hari ' + ct.day + ' (+' + HRD.Systems.formatIDR(ct.rewardCash) + ')</strong></div>';
            }).join("")
          ) +
        '</div>';
    } else if (tasksSubTab === "achieve") {
      c.innerHTML = tabs +
        '<div class="ach-grid">' +
          (HRD.CONFIG.ACHIEVEMENTS || []).map(function (a) {
            const done = achOwned.indexOf(a.id) !== -1;
            return '<div class="ach-card' + (done ? ' unlocked' : '') + '">' +
              '<div class="ach-ico">' + a.icon + '</div>' +
              '<div style="flex:1;">' +
                '<strong style="font-size:13px;display:block;color:#1B2A4A;">' + esc(a.title) + (done ? ' <span class="pill pill-sage">✓ Terbuka</span>' : ' <span class="pill pill-navy">+' + a.xp + ' XP</span>') + '</strong>' +
                '<span style="font-size:11.5px;color:#5E6A7C;">' + esc(a.desc) + '</span>' +
              '</div>' +
            '</div>';
          }).join("") +
        '</div>';
    } else {
      c.innerHTML = tabs +
        '<div class="card" style="display:flex;gap:16px;align-items:center;margin-bottom:14px;background:#FBF8F3;">' +
          '<canvas id="task-dir-portrait" width="76" height="76" class="portrait-canvas"></canvas>' +
          '<div>' +
            '<span class="pill pill-navy" style="margin-bottom:5px;">DIREKTUR UTAMA • PAK HENDRA WIJAYA</span>' +
            '<p style="font-size:13.5px;font-style:italic;color:#1B2A4A;line-height:1.45;">"' + esc(m ? m.directorQuote : 'Teruskan kinerja hebat Anda!') + '"</p>' +
          '</div>' +
        '</div>' +
        (m ? (
          '<div class="card" style="margin-bottom:14px;">' +
            '<div class="card-title">' + esc(m.title) + ' <span class="pill pill-teal">Sisa ' + Math.max(0, m.deadlineDay - st.day) + ' Hari</span></div>' +
            '<p style="font-size:13px;color:#5E6A7C;margin-bottom:10px;">' + esc(m.desc) + '</p>' +
            '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="stat-row"><span>Progres Saat Ini</span><strong>' + m.progress + ' / ' + m.target + (m.unit ? (" " + esc(m.unit)) : "") + ' (' + pct + '%)</strong></div>' +
            '<div class="stat-row"><span>Hadiah Target</span><strong>Anggaran HR +' + HRD.Systems.formatIDR(m.rewardHrBudget) + ' & Reputasi +' + m.rewardRep + '</strong></div>' +
          '</div>'
        ) : '') +
        '<div class="card">' +
          '<div class="card-title">Arsip Misi Selesai (' + st.completedMissions.length + ')</div>' +
          (st.completedMissions.length === 0 ? '<p style="font-size:12.5px;color:#5E6A7C;">Belum ada misi yang diselesaikan.</p>' :
            st.completedMissions.map(function (cm) {
              return '<div class="stat-row"><span>✓ ' + esc(cm.title) + '</span><strong>Hari ' + cm.completedDay + ' (+' + HRD.Systems.formatIDR(cm.rewardHrBudget) + ')</strong></div>';
            }).join("")
          ) +
        '</div>';
      HRD.Renderer.drawCharacterPortrait($("task-dir-portrait"), st.director, "happy");
    }

    c.querySelectorAll(".subtab-btn[data-ttab]").forEach(function (b) {
      b.addEventListener("click", function () { tasksSubTab = b.getAttribute("data-ttab"); HRD.Audio.playClick(); renderTasksPanel(c, st); });
    });
    c.querySelectorAll(".btn-take-tender").forEach(function (b) {
      b.addEventListener("click", function () {
        const ids = [];
        c.querySelectorAll(".tnd-mem-chk:checked").forEach(function (chk) { ids.push(chk.value); });
        const r = HRD.Systems.startTender(b.getAttribute("data-tid"), ids);
        toast(r.ok ? ("Proyek '" + r.tender.title + "' resmi dimulai! Klien VIP masuk ke Meeting Room.") : r.msg, r.ok ? "success" : "danger");
      });
    });
  }

  // 5. EVALUATION PANEL
  function renderEvaluationPanel(c, st) {
    const liveScore = Math.round(st.avgProductivity * 0.38 + st.avgMorale * 0.30 + st.reputation * 0.32 - st.stats.dishonestHired * 6);
    const liveGrade = liveScore >= 86 ? "S" : (liveScore >= 76 ? "A" : (liveScore >= 62 ? "B" : "C"));

    c.innerHTML =
      '<div class="section-grid-3" style="margin-bottom:14px;">' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Proyeksi Grade HRD</span><div style="font-size:28px;font-weight:800;color:#2F6F73;">' + liveGrade + ' <small style="font-size:13px;">(' + liveScore + '/100)</small></div></div>' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Kualitas Rekrutmen</span><div style="font-size:18px;font-weight:700;margin-top:4px;">' + st.stats.honestHired + ' Jujur / ' + st.stats.dishonestHired + ' Bermasalah</div></div>' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Turnover & Drama</span><div style="font-size:18px;font-weight:700;margin-top:4px;">' + st.stats.resignations + ' Keluar • ' + st.stats.dramasResolved + ' Drama</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Riwayat Evaluasi Berkala Direktur (Setiap 5 Hari Kerja)</div>' +
        (st.evaluations.length === 0 ? '<p style="font-size:12.5px;color:#5E6A7C;">Evaluasi resmi pertama Pak Hendra akan diterbitkan pada akhir Hari 5.</p>' :
          st.evaluations.map(function (ev) {
            return '<div class="card-cream" style="margin-bottom:8px;">' +
              '<div class="card-title">Hari ' + ev.day + ' — Grade ' + ev.grade + ' (' + ev.score + ') <span class="pill pill-sage">Bonus +' + HRD.Systems.formatIDR(ev.bonusBudget) + '</span></div>' +
              '<p style="font-size:12.5px;color:#5E6A7C;">' + esc(ev.feedback) + '</p>' +
            '</div>';
          }).join("")
        ) +
      '</div>';
  }

  // 6. TRAINING PANEL
  function renderTrainingPanel(c, st) {
    const activeEmps = st.employees.filter(function (e) { return !e.onLeave; });
    const trLocked = HRD.Systems.getCareerLevel() < 2;
    c.innerHTML =
      '<div class="section-grid-2">' +
        '<div class="card">' +
          '<div class="card-title">1. Pilih Peserta Pelatihan</div>' +
          '<div id="tr-emp-list" style="display:flex;flex-direction:column;gap:6px;">' +
            activeEmps.map(function (e) {
              return '<label style="display:flex;align-items:center;justify-content:space-between;padding:7px 9px;background:#F6F1E7;border-radius:8px;font-size:12.5px;cursor:pointer;">' +
                '<span><input type="checkbox" class="tr-emp-chk" value="' + e.id + '" checked style="margin-right:7px;"><strong>' + esc(e.name) + '</strong> (' + esc(e.roleTitle) + ')</span>' +
                '<span class="pill pill-navy">Skill ' + e.skill + '</span>' +
              '</label>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:10px;">' +
          HRD.DATA.TRAININGS.map(function (tr) {
            return (
              '<div class="card">' +
                '<div class="card-title">' + esc(tr.name) + ' <span class="pill pill-teal">Skill +' + tr.skillGain + '</span></div>' +
                '<p style="font-size:12px;color:#5E6A7C;margin-bottom:8px;">' + esc(tr.desc) + '</p>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;">' +
                  '<strong style="font-size:12.5px;">Dasar: ' + HRD.Systems.formatIDR(tr.cost) + '</strong>' +
                  '<button class="btn ' + (trLocked ? 'btn-secondary' : 'btn-teal') + ' btn-sm btn-run-tr" data-tid="' + tr.id + '"' + (trLocked ? ' disabled' : '') + '>' + (trLocked ? '🔒 Staf HR (Lv.2)' : 'Jalankan Pelatihan') + '</button>' +
                '</div>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
      '</div>';

    c.querySelectorAll(".btn-run-tr").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const ids = [];
        c.querySelectorAll(".tr-emp-chk:checked").forEach(function (chk) { ids.push(chk.value); });
        const r = HRD.Systems.runTraining(btn.getAttribute("data-tid"), ids);
        if (r.ok) {
          toast("Pelatihan sukses diikuti " + r.count + " karyawan! Peserta menuju Meeting Room.", "success");
          HRD.Renderer.focusRoom("meeting");
          renderPanelContent("training");
        } else {
          toast(r.msg, "danger");
        }
      });
    });
  }

  // 7. FINANCE PANEL + CANVAS BAR CHART (v1.8.0 Real Group Payroll & P&L per Branch)
  function renderFinancePanel(c, st) {
    const stageObj = HRD.Systems.getStageObj();
    const grp = HRD.Systems.getGroupSummary();
    const span = grp.spanInfo || { hqCapacity: 1, branchCount: 0, excess: 0, overheadPct: 0, prodDrag: 0 };
    const hqPay = Math.round(st.employees.reduce(function (a, e) { return a + e.salary; }, 0) / 4);
    const brPay = grp.weeklyBranchPayroll || 0;
    const estPayroll = hqPay + brPay;
    const nextPayrollDays = 5 - ((st.day - 1) % 5);

    c.innerHTML =
      '<div class="section-grid-3" style="margin-bottom:12px;">' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Kas Perusahaan</span><strong style="font-size:17px;display:block;margin-top:3px;">' + HRD.Systems.formatIDR(st.cash) + '</strong><small style="color:#5E6A7C;">Ops HQ: ' + HRD.Systems.formatIDR(stageObj.dailyOpsCost) + '/hr</small></div>' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Anggaran HRD</span><strong style="font-size:17px;color:#2F6F73;display:block;margin-top:3px;">' + HRD.Systems.formatIDR(st.hrBudget) + '</strong><small style="color:#5E6A7C;">Bonus dari audit fraud & tender</small></div>' +
        '<div class="card"><span class="m-label" style="color:#5E6A7C;">Payroll Grup (' + nextPayrollDays + ' hr lagi)</span><strong style="font-size:17px;color:#C54B4B;display:block;margin-top:3px;">' + HRD.Systems.formatIDR(estPayroll) + '</strong><small style="color:#5E6A7C;">HQ ' + HRD.Systems.formatIDR(hqPay) + (brPay > 0 ? (' + Cabang ' + HRD.Systems.formatIDR(brPay)) : '') + '</small></div>' +
      '</div>' +
      (span.excess > 0 ? (
        '<div class="gate-banner" style="border-color:#C54B4B;background:#FFF3F3;color:#7B1D1D;">' +
          '⚠️ <strong>Beban Koordinasi HQ Melampaui Batas (Span of Control):</strong> ' + span.branchCount + ' cabang aktif vs kapasitas HQ ' + span.hqCapacity + ' cabang → Biaya tetap cabang naik <strong>+' + Math.round(span.overheadPct * 100) + '%</strong> & produktivitas cabang <strong>-' + span.prodDrag + '</strong>.' +
        '</div>'
      ) : '') +
      ((st.branches || []).length > 0 ? (
        '<div class="card" style="margin-bottom:12px;">' +
          '<div class="card-title">Laba / Rugi Riil per Cabang (Estimasi Harian)</div>' +
          '<table class="table-clean"><thead><tr><th>Entitas</th><th>Fase</th><th>Staf</th><th>Rev / hr</th><th>Ops + Payroll/hr</th><th>Net / hr</th></tr></thead><tbody>' +
            st.branches.map(function (b) {
              const netCol = (b.dailyNet || 0) >= 0 ? "#3E8458" : "#C54B4B";
              const phCls = (b.softOpeningDaysLeft || 0) > 0 ? "phase-pill-soft" : ((b.dailyNet || 0) < 0 ? "phase-pill-loss" : "phase-pill-mature");
              return '<tr>' +
                '<td><strong>' + esc(b.name) + '</strong><br><small style="color:#5E6A7C;">' + esc(b.city) + ' • HR Lead Q:' + (b.hrLeadQuality || 72) + '</small></td>' +
                '<td><span class="pill ' + phCls + '">' + esc(b.phaseLabel || "Matang") + '</span></td>' +
                '<td>' + b.headcount + '/' + b.targetHeadcount + '</td>' +
                '<td>' + HRD.Systems.formatIDR(b.dailyRev || 0) + '</td>' +
                '<td>' + HRD.Systems.formatIDR(b.dailyFixedCost || 0) + ' + ' + HRD.Systems.formatIDR(b.dailyPayrollEquiv || 0) + '</td>' +
                '<td style="font-weight:700;color:' + netCol + ';">' + ((b.dailyNet || 0) >= 0 ? "+" : "") + HRD.Systems.formatIDR(b.dailyNet || 0) + '</td>' +
              '</tr>';
            }).join("") +
          '</tbody></table>' +
        '</div>'
      ) : '') +
      '<div class="card" style="margin-bottom:12px;">' +
        '<div class="card-title">Grafik Pendapatan vs Pengeluaran Harian</div>' +
        '<canvas id="finance-chart-canvas" class="finance-chart" width="820" height="165"></canvas>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Buku Besar Transaksi Terbaru</div>' +
        '<table class="table-clean"><thead><tr><th>Waktu</th><th>Kategori</th><th>Keterangan</th><th>Dompet</th><th>Nominal</th></tr></thead><tbody>' +
          st.ledger.slice(0, 14).map(function (tx) {
            const col = tx.amount >= 0 ? "#3E8458" : "#C54B4B";
            return '<tr><td>H' + tx.day + ' ' + esc(tx.time) + '</td><td>' + esc(tx.category) + '</td><td>' + esc(tx.desc) + '</td><td>' + (tx.wallet === "hr" ? "Anggaran HR" : "Kas") + '</td><td style="font-weight:700;color:' + col + ';">' + (tx.amount >= 0 ? "+" : "") + HRD.Systems.formatIDR(tx.amount) + '</td></tr>';
          }).join("") +
        '</tbody></table>' +
      '</div>';

    drawFinanceChart($("finance-chart-canvas"), st.financeHistory);
  }

  function drawFinanceChart(cv, history) {
    if (!cv) return;
    const g = cv.getContext("2d");
    const w = cv.width;
    const h = cv.height;
    g.clearRect(0, 0, w, h);

    if (!history || history.length === 0) {
      g.fillStyle = "#5E6A7C";
      g.font = "600 13px Segoe UI, sans-serif";
      g.textAlign = "center";
      g.fillText("Grafik arus kas harian akan muncul setelah Hari 1 berakhir (17:00).", w * 0.5, h * 0.5);
      return;
    }

    let maxVal = 1000000;
    history.forEach(function (d) { maxVal = Math.max(maxVal, d.revenue, d.expense); });
    const padL = 24, padB = 26, padT = 18;
    const chartH = h - padB - padT;
    const slotW = (w - padL * 2) / history.length;

    history.forEach(function (d, idx) {
      const bx = padL + idx * slotW + slotW * 0.14;
      const bw = Math.min(24, slotW * 0.32);
      const revH = (d.revenue / maxVal) * chartH;
      const expH = (d.expense / maxVal) * chartH;

      g.fillStyle = "#2F6F73";
      g.fillRect(bx, h - padB - revH, bw, revH);
      g.fillStyle = "#C54B4B";
      g.fillRect(bx + bw + 3, h - padB - expH, bw, expH);

      g.fillStyle = "#1B2A4A";
      g.font = "600 11px Segoe UI, sans-serif";
      g.textAlign = "center";
      g.fillText("H" + d.day, bx + bw, h - 8);
    });
  }

  // 8. OFFICE & UPGRADES PANEL
  function renderOfficePanel(c, st) {
    c.innerHTML =
      '<div class="card" style="margin-bottom:14px;">' +
        '<div class="card-title">10 Area Kantor (Klik untuk Fokus Kamera)</div>' +
        '<div class="section-grid-2">' +
          HRD.CONFIG.ROOMS.filter(function (r) { return !r.hiddenNav; }).map(function (rm) {
            const locked = rm.minStage > st.stage;
            return '<button class="choice-card btn-room-focus" data-rid="' + rm.id + '" style="padding:9px 11px;">' +
              '<strong>' + (locked ? '🔒 ' : '📍 ') + esc(rm.name) + '</strong>' +
              '<span>' + esc(rm.desc) + '</span>' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Peningkatan Fasilitas Kantor (Dari Kas Perusahaan)</div>' +
        '<div class="section-grid-2">' +
          HRD.CONFIG.OFFICE_UPGRADES.map(function (up) {
            const owned = HRD.Systems.hasUpgrade(up.id);
            return (
              '<div class="card-cream">' +
                '<div class="card-title">' + esc(up.name) + (owned ? ' <span class="pill pill-sage">Terpasang</span>' : '') + '</div>' +
                '<p style="font-size:12px;color:#5E6A7C;margin-bottom:10px;">' + esc(up.desc) + '</p>' +
                '<button class="btn btn-sm ' + (owned || HRD.Systems.getCareerLevel() < 3 ? 'btn-secondary' : 'btn-primary') + ' btn-buy-up" data-uid="' + up.id + '"' + (owned || HRD.Systems.getCareerLevel() < 3 ? ' disabled' : '') + '>' +
                  (owned ? 'Sudah Dimiliki' : (HRD.Systems.getCareerLevel() < 3 ? '🔒 Butuh Supervisor HR' : ('Beli — ' + HRD.Systems.formatIDR(up.cost)))) +
                '</button>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
      '</div>';

    c.querySelectorAll(".btn-room-focus").forEach(function (b) {
      b.addEventListener("click", function () {
        HRD.Renderer.focusRoom(b.getAttribute("data-rid"));
        closePanel();
      });
    });
    c.innerHTML +=
      '<div class="card" style="margin-top:14px;">' +
        '<div class="card-title">✨ Dekorasi Bebas per Ruangan (Terlihat di Peta 2.5D + Bonus Ruangan)</div>' +
        '<div class="section-grid-2">' +
          (HRD.CONFIG.ROOM_DECORS || []).map(function (dc) {
            const owned = HRD.Systems.hasRoomDecor(dc.id);
            return '<div class="card-cream">' +
              '<div class="card-title">' + esc(dc.name) + (owned ? ' <span class="pill pill-sage">Terpasang</span>' : '') + '</div>' +
              '<p style="font-size:12px;color:#5E6A7C;margin-bottom:9px;">' + esc(dc.desc) + '</p>' +
              '<button class="btn btn-sm ' + (owned ? 'btn-secondary' : 'btn-teal') + ' btn-buy-decor" data-did="' + dc.id + '"' + (owned ? ' disabled' : '') + '>' +
                (owned ? 'Sudah Dipajang' : ('Pasang — ' + HRD.Systems.formatIDR(dc.cost))) +
              '</button>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';

    c.querySelectorAll(".btn-room-focus").forEach(function (b) {
      b.addEventListener("click", function () { HRD.Renderer.focusRoom(b.getAttribute("data-rid")); closePanel(); });
    });
    c.querySelectorAll(".btn-buy-up").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.buyOfficeUpgrade(b.getAttribute("data-uid"));
        toast(r.ok ? "Fasilitas kantor berhasil ditingkatkan!" : r.msg, r.ok ? "success" : "danger");
      });
    });
    c.querySelectorAll(".btn-buy-decor").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.buyRoomDecor(b.getAttribute("data-did"));
        if (r.ok) {
          toast("✨ " + r.decor.name + " terpasang di ruangan!", "success");
          HRD.Renderer.focusRoom(r.decor.room);
          closePanel();
        } else toast(r.msg, "danger");
      });
    });
  }

  // 9A. CAREER LADDER & MULTI-BRANCH EMPIRE PANEL (v1.3.0)
  function renderCareerPanel(c, st) {
    const cLv = HRD.Systems.getCareerLevel();
    const curObj = HRD.Systems.getCareerObj(cLv);
    const grp = HRD.Systems.getGroupSummary();
    const nextElig = cLv < HRD.CONFIG.CAREER_LEVELS.length ? HRD.Systems.checkPromotionEligibility(cLv + 1) : null;

    const pendDocs = (st.branchDocs || []).length;
    const tabsHTML =
      '<div class="subtab-row">' +
        '<button type="button" class="subtab-btn' + (careerSubTab === "ladder" ? " active" : "") + '" data-ctab="ladder">🏆 Jenjang Karier</button>' +
        '<button type="button" class="subtab-btn' + (careerSubTab === "branches" ? " active" : "") + '" data-ctab="branches">🌐 Cabang (' + grp.totalEntities + (grp.issueCount ? ' • ' + grp.issueCount + ' Isu' : '') + ')</button>' +
        '<button type="button" class="subtab-btn' + (careerSubTab === "docs" ? " active" : "") + '" data-ctab="docs">📄 Dokumen HQ' + (pendDocs > 0 ? (' (' + pendDocs + ')') : '') + '</button>' +
        '<button type="button" class="subtab-btn' + (careerSubTab === "director" ? " active" : "") + '" data-ctab="director">👑 Kendali Direktur</button>' +
        '<button type="button" class="subtab-btn' + (careerSubTab === "perms" ? " active" : "") + '" data-ctab="perms">🔑 Hak Akses</button>' +
      '</div>';

    let bodyHTML = "";
    if (careerSubTab === "ladder") {
      bodyHTML =
        '<div class="ladder-track">' +
          HRD.CONFIG.CAREER_LEVELS.map(function (lv) {
            const cls = (lv.level < cLv ? "done" : (lv.level === cLv ? "current" : "")) + (lv.level === 5 ? " director-tier" : "");
            return (
              '<div class="ladder-step ' + cls + '">' +
                '<span class="ladder-lv">Level ' + lv.level + (lv.level < cLv ? ' ✓' : (lv.level === cLv ? ' • Aktif' : '')) + '</span>' +
                '<strong class="ladder-title">' + esc(lv.title) + '</strong>' +
                '<span class="ladder-sal">' + HRD.Systems.formatIDR(lv.personalSalary) + '/bln</span>' +
              '</div>'
            );
          }).join("") +
        '</div>' +
        '<div class="section-grid-3" style="margin-bottom:14px;">' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Jabatan Saat Ini</span><strong style="font-size:16px;display:block;margin-top:2px;color:' + curObj.badgeColor + ';">' + esc(curObj.title) + '</strong><small style="color:#5E6A7C;">XP: ' + ((st.career && st.career.xp) || 0) + ' • +' + curObj.xpPerDay + ' XP/hari</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Kekayaan Pribadi</span><strong style="font-size:16px;display:block;margin-top:2px;">' + HRD.Systems.formatIDR((st.career && st.career.personalWealth) || 0) + '</strong><small style="color:#5E6A7C;">Gaji: ' + HRD.Systems.formatIDR(curObj.personalSalary) + '/bln' + (cLv === 5 ? ' + Dividen 5%' : '') + '</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Skala Grup Dipegang</span><strong style="font-size:16px;display:block;margin-top:2px;">' + grp.totalEntities + ' Entitas</strong><small style="color:#5E6A7C;">HQ + ' + grp.branchCount + ' Cabang/Anak' + (grp.branchCount ? ' (Sehat ' + grp.avgBranchHealth + '%)' : '') + '</small></div>' +
        '</div>';

      if (nextElig && nextElig.target) {
        const t = nextElig.target;
        const metCount = nextElig.checklist.filter(function (x) { return x.met; }).length;
        bodyHTML +=
          '<div class="card" style="border:2px solid ' + (t.level === 5 ? '#B0822B' : '#2F6F73') + ';">' +
            '<div class="card-title">' +
              '<span>Target Naik Jabatan → Level ' + t.level + ': ' + esc(t.title) + '</span>' +
              '<span class="pill ' + (nextElig.allMet ? 'pill-sage' : 'pill-warn') + '">' + metCount + ' / ' + nextElig.checklist.length + ' Syarat Terpenuhi</span>' +
            '</div>' +
            '<p style="font-size:12.5px;color:#5E6A7C;margin-bottom:6px;">' + esc(t.desc) + '</p>' +
            '<div style="font-size:11.5px;color:#2F6F73;font-weight:700;margin-bottom:6px;">✦ Tanpa batas hari — murni berdasarkan kekuatan Kas, Anggaran HRD, & kesehatan operasional grup!</div>' +
            '<div class="chk-grid">' +
              nextElig.checklist.map(function (it) {
                return '<div class="chk-item' + (it.met ? ' met' : '') + '"><span>' + (it.met ? '✅ ' : '⏳ ') + esc(it.label) + '</span><strong>' + esc(String(it.cur)) + ' / ' + esc(String(it.req)) + '</strong></div>';
              }).join("") +
            '</div>' +
            (t.level === 5 && nextElig.cleanInfo && !nextElig.cleanInfo.clean ? (
              '<div class="gate-banner"><strong>🔒 Alasan Grup Belum Bersih:</strong> ' + esc(nextElig.cleanInfo.reasons.join(" • ")) + '</div>'
            ) : '') +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px dashed #CFD5DE;">' +
              '<span style="font-size:12px;color:#5E6A7C;">Hadiah Promosi: Gaji <strong>' + HRD.Systems.formatIDR(t.personalSalary) + '/bln</strong> • Anggaran HR <strong>+' + HRD.Systems.formatIDR(t.budgetBonus) + '</strong>' +
                (nextElig.cooldownLeft > 0 ? ('<br><strong style="color:#C54B4B;">Sidang ulang dibuka ' + nextElig.cooldownLeft + ' hari kerja lagi.</strong>') : '') +
              '</span>' +
              '<button id="btn-open-promo-exam" class="btn ' + (nextElig.eligible ? (t.level === 5 ? 'btn-warn' : 'btn-teal') : 'btn-secondary') + '"' + (nextElig.eligible ? '' : ' disabled') + '>' +
                (t.level === 5 ? '👑 Ajukan Sidang Dewan Direksi' : ('Ajukan Sidang → ' + esc(t.title))) +
              '</button>' +
            '</div>' +
          '</div>';
      } else {
        bodyHTML +=
          '<div class="card" style="background:linear-gradient(135deg,#FFF8E4,#F3E6C3);border:2px solid #B0822B;text-align:center;padding:24px;">' +
            '<div style="font-size:32px;margin-bottom:6px;">👑</div>' +
            '<h3 style="color:#1B2A4A;margin-bottom:6px;">Selamat! Anda Telah Menjadi Direktur Utama Grup</h3>' +
            '<p style="font-size:13px;color:#5C4A22;max-width:560px;margin:0 auto;">Anda berhasil meniti karier dari Magang HR hingga puncak Dewan Direksi. Terus kembangkan seluruh cabang dan perusahaan anak untuk memperbesar dividen dan reputasi grup!</p>' +
          '</div>';
      }
    } else if (careerSubTab === "branches") {
      const span = grp.spanInfo || HRD.Systems.getSpanOfControlInfo();
      const gateGlobal = HRD.Systems.canOpenNewBranch(null);
      bodyHTML =
        '<div class="span-card' + (span.excess > 0 ? ' overloaded' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '<div><strong style="font-size:13px;color:' + (span.excess > 0 ? '#9B1C1C' : '#1B2A4A') + ';">' + (span.excess > 0 ? '⚠️ Overload Span of Control HQ!' : '✅ Kapasitas Pengawasan HQ Sehat') + '</strong>' +
            '<div style="font-size:11.5px;color:#5E6A7C;margin-top:2px;">Cabang Aktif: <strong>' + span.branchCount + '</strong> / Kapasitas HQ: <strong>' + span.hqCapacity + '</strong> (naik dengan staf HQ, Tahap HQ, & Arsip HRIS Digital)</div></div>' +
            '<span class="pill ' + (span.excess > 0 ? 'pill-danger' : 'pill-sage') + '">' + (span.excess > 0 ? ('Overhead +' + Math.round(span.overheadPct * 100) + '% • Prod -' + span.prodDrag) : '0% Penalti Koordinasi') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gate-banner' + (gateGlobal.ok ? ' open' : '') + '">' +
          (gateGlobal.ok
            ? '✅ <strong>Expansion Gate Terbuka:</strong> Semua cabang yang ada sudah matang, untung, sehat, & audit absensi bersih. Anda boleh membuka cabang baru!'
            : ('🔒 <strong>Ekspansi Ditahan (Expansion Gate):</strong> ' + esc(gateGlobal.blockers.join(" • ")))) +
        '</div>' +
        '<div class="section-grid-3" style="margin-bottom:14px;">' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Total Entitas Grup</span><strong style="font-size:17px;display:block;margin-top:2px;">' + grp.totalEntities + ' Entitas</strong><small style="color:#5E6A7C;">' + (grp.losingCount ? (grp.losingCount + ' rugi!') : '0 rugi') + ' • ' + (grp.softOpeningCount || 0) + ' soft open</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Kesehatan Cabang</span><strong style="font-size:17px;display:block;margin-top:2px;color:#2F6F73;">' + (grp.branchCount ? grp.avgBranchHealth + '%' : '-') + '</strong><small style="color:#5E6A7C;">Payroll cabang: ' + HRD.Systems.formatIDR(grp.weeklyBranchPayroll || 0) + '/5 hr</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Arus Bersih Cabang / Hari</span><strong style="font-size:17px;display:block;margin-top:2px;color:' + (grp.dailyBranchNet >= 0 ? '#3E8458' : '#C54B4B') + ';">' + (grp.dailyBranchNet >= 0 ? '+' : '') + HRD.Systems.formatIDR(grp.dailyBranchNet) + '</strong><small style="color:#5E6A7C;">Setelah ops tetap & beban payroll</small></div>' +
        '</div>' +
        '<div class="card" style="margin-bottom:14px;">' +
          '<div class="card-title">Entitas yang Anda Pegang Saat Ini</div>' +
          '<div class="branch-card" style="margin-bottom:9px;background:#F4FAFA;border-color:#2F6F73;">' +
            '<div class="card-title" style="margin-bottom:4px;"><span>🏢 ' + esc(st.companyName) + ' (Kantor Pusat / HQ)</span><span class="pill pill-teal">Tahap ' + st.stage + '</span></div>' +
            '<span style="font-size:12px;color:#5E6A7C;display:block;margin-bottom:7px;">Karyawan HQ: <strong>' + st.employees.length + '</strong> • Produktivitas: <strong>' + st.avgProductivity + '%</strong> • Moral: <strong>' + st.avgMorale + '%</strong> • Reputasi: <strong>' + st.reputation + '</strong></span>' +
            '<button class="btn btn-teal btn-sm btn-visit-loc" data-loc="hq">' + (HRD.Systems.getActiveLocationId() === "hq" ? "✓ Sedang Dilihat" : "👁️ Masuk Kantor Pusat") + '</button>' +
          '</div>' +
          (st.branches.length === 0 ? '<p style="font-size:12.5px;color:#5E6A7C;">Belum ada cabang atau perusahaan anak. Capai jabatan <strong>Supervisor HR (Lv.3)</strong> dan kumpulkan modal untuk membuka cabang pertama!</p>' :
            '<div class="section-grid-2">' + st.branches.map(function (br) {
              const isSoft = (br.softOpeningDaysLeft || 0) > 0;
              const isLoss = (br.dailyNet || 0) < 0;
              const phCls = isSoft ? "phase-pill-soft" : (isLoss ? "phase-pill-loss" : "phase-pill-mature");
              return (
                '<div class="branch-card' + (br.activeIssue || isLoss ? ' has-issue' : '') + '">' +
                  '<div class="card-title" style="margin-bottom:5px;">' +
                    '<span>' + esc(br.name) + '</span>' +
                    '<span class="pill ' + phCls + '">' + esc(br.phaseLabel || "Matang") + (isLoss ? " • RUGI" : "") + '</span>' +
                  '</div>' +
                  '<div style="font-size:11.5px;color:#5E6A7C;margin-bottom:6px;">' + esc(br.city) + ' • HR Lead: <strong>' + esc(br.hrLead) + '</strong> (Kualitas ' + (br.hrLeadQuality || 72) + '/100)</div>' +
                  '<div class="stat-row"><span>Kesehatan / Moral / Prod</span><strong>' + br.health + '% • ' + Math.round(br.morale) + '% • ' + Math.round(br.productivity) + '%</strong></div>' +
                  '<div class="stat-row"><span>Arus Bersih Harian</span><strong style="color:' + (isLoss ? '#C54B4B' : '#3E8458') + ';">' + (br.dailyNet >= 0 ? '+' : '') + HRD.Systems.formatIDR(br.dailyNet) + '/hr</strong></div>' +
                  '<div style="font-size:10.5px;color:#5E6A7C;margin-bottom:5px;">Rincian: Omzet ' + HRD.Systems.formatIDR(br.dailyRev || 0) + ' • Ops ' + HRD.Systems.formatIDR(br.dailyFixedCost || 0) + ' • Gaji ' + HRD.Systems.formatIDR(br.dailyPayrollEquiv || 0) + '/hr (' + br.headcount + '/' + br.targetHeadcount + ' staf)</div>' +
                  (br.activeIssue ? (
                    '<div class="branch-issue-box"><strong>⚠ ' + esc(br.activeIssue.title) + ((br.issueDaysOpen || 0) >= 2 ? (' [Hari ' + br.issueDaysOpen + ' — Rawan Efek Domino!]') : '') + '</strong><br>' + esc(br.activeIssue.desc) +
                    '<br><button class="btn btn-warn btn-sm btn-br-act" data-bid="' + br.id + '" data-act="resolve_issue" style="margin-top:6px;">Selesaikan (' + HRD.Systems.formatIDR(br.activeIssue.fixCost) + ')</button></div>'
                  ) : '') +
                  '<div class="field" style="margin:7px 0;"><select class="sel-br-mode" data-bid="' + br.id + '">' +
                    '<option value="balanced"' + (br.mode === "balanced" ? " selected" : "") + '>Strategi: Seimbang</option>' +
                    '<option value="growth"' + (br.mode === "growth" ? " selected" : "") + '>Strategi: Ekspansi (Profit+, Moral-)</option>' +
                    '<option value="efficiency"' + (br.mode === "efficiency" ? " selected" : "") + '>Strategi: Efisiensi (Biaya-, Profit-)</option>' +
                  '</select></div>' +
                  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">' +
                    '<button class="btn btn-primary btn-sm btn-visit-loc" data-loc="' + br.id + '">👁️ Masuk</button>' +
                    '<button class="btn btn-teal btn-sm btn-br-act" data-bid="' + br.id + '" data-act="hire"' + (br.headcount >= br.targetHeadcount ? ' disabled' : '') + '>Rekrut (2,2Jt)</button>' +
                    '<button class="btn btn-sage btn-sm btn-br-act" data-bid="' + br.id + '" data-act="train">Latih (2,8Jt)</button>' +
                    '<button class="btn btn-secondary btn-sm btn-br-act" data-bid="' + br.id + '" data-act="replace_lead" title="Ganti HR Lead untuk menekan fraud lembur & keterlambatan">👔 Ganti Lead (4,5Jt)</button>' +
                  '</div>' +
                '</div>'
              );
            }).join("") + '</div>'
          ) +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title">Buka Cabang Baru / Akuisisi Perusahaan Anak (Wajib Lulus Expansion Gate)</div>' +
          '<div class="section-grid-2">' +
            HRD.CONFIG.BRANCH_CATALOG.map(function (tpl) {
              const owned = st.branches.some(function (b) { return b.id === tpl.id; });
              const lockedLv = cLv < tpl.minCareer;
              const reqTitle = HRD.Systems.getCareerObj(tpl.minCareer).title;
              const gate = HRD.Systems.canOpenNewBranch(tpl.id);
              const disabled = owned || lockedLv || !gate.ok;
              const btnLabel = owned ? "Sudah Beroperasi"
                : (lockedLv ? ("🔒 Butuh " + reqTitle)
                  : (!gate.ok ? "🔒 Gate / Kas Belum Siap"
                    : ((tpl.entityType === "Perusahaan Anak" ? "Akuisisi — " : "Buka Cabang — ") + HRD.Systems.formatIDR(tpl.openCost))));
              return (
                '<div class="card-cream">' +
                  '<div class="card-title"><span>' + esc(tpl.name) + '</span><span class="pill ' + (owned ? 'pill-sage' : (tpl.entityType === 'Perusahaan Anak' ? 'pill-navy' : 'pill-teal')) + '">' + (owned ? 'Dimiliki' : esc(tpl.entityType)) + '</span></div>' +
                  '<p style="font-size:12px;color:#5E6A7C;margin-bottom:6px;">' + esc(tpl.desc) + '</p>' +
                  '<div class="stat-row"><span>Lokasi & Gaji Rata-rata Staf</span><strong>' + esc(tpl.city) + ' • ' + HRD.Systems.formatIDR(tpl.avgStaffSalary || 5200000) + '</strong></div>' +
                  '<div class="stat-row"><span>Investasi Awal & Soft Open</span><strong>' + HRD.Systems.formatIDR(tpl.openCost) + ' (7 hr)</strong></div>' +
                  '<button class="btn btn-sm ' + (disabled ? 'btn-secondary' : 'btn-primary') + ' full-width btn-open-branch" data-cid="' + tpl.id + '" title="' + esc(gate.blockers.join(" | ")) + '" style="margin-top:9px;"' + (disabled ? ' disabled' : '') + '>' +
                    esc(btnLabel) +
                  '</button>' +
                '</div>'
              );
            }).join("") +
          '</div>' +
        '</div>';
    } else if (careerSubTab === "docs") {
      const docs = st.branchDocs || [];
      const hasHris = HRD.Systems.hasUpgrade("smart_hr_archive");
      bodyHTML =
        '<div class="section-grid-3" style="margin-bottom:12px;">' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Dokumen Menunggu HQ</span><strong style="font-size:18px;display:block;margin-top:2px;color:' + (docs.length ? '#C98A2E' : '#3E8458') + ';">' + docs.length + ' Berkas</strong><small style="color:#5E6A7C;">Wajib bersih sebelum Direktur Lv.5</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Total Diaudit HQ</span><strong style="font-size:18px;display:block;margin-top:2px;color:#1B2A4A;">' + ((st.stats && st.stats.docsAudited) || 0) + ' Dokumen</strong><small style="color:#5E6A7C;">Syarat Manager: 3 • Direktur: 8</small></div>' +
          '<div class="card-cream"><span class="m-label" style="color:#5E6A7C;">Fraud Lembur Terbongkar</span><strong style="font-size:18px;display:block;margin-top:2px;color:#2F6F73;">' + ((st.stats && st.stats.fraudCaught) || 0) + ' Kasus</strong><small style="color:#5E6A7C;">' + (hasHris ? '✅ Filter HRIS Digital Aktif' : 'Beli Arsip HRIS di Kantor utk tanda fraud') + '</small></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title">Meja Verifikasi Absensi, Kontrak & Proposal Cabang</div>' +
          (docs.length === 0
            ? '<p style="font-size:12.5px;color:#5E6A7C;">Belum ada dokumen masuk dari cabang hari ini. Cabang yang sudah beroperasi otomatis mengirim rekap absensi, lembur, kontrak PKWT, cuti, & proposal fasilitas ke HQ.</p>'
            : docs.map(function (d) {
              const overdue = (d.ageDays || 0) >= 2;
              return '<div class="inbox-card' + (overdue ? ' overdue' : ' urgent') + '">' +
                '<div style="flex:1;">' +
                  '<strong style="font-size:13px;color:#1B2A4A;display:block;">' + (d.type === "attendance_audit" ? "🔍 " : "📄 ") + esc(d.title) + (overdue ? ' <span class="pill pill-danger">TERTUNGGAK ' + d.ageDays + ' HR!</span>' : '') + '</strong>' +
                  '<span style="font-size:12px;color:#5E6A7C;">' + esc(d.summary) + '</span>' +
                '</div>' +
                '<button class="btn btn-teal btn-sm btn-open-bdoc" data-did="' + d.id + '">Periksa & Putuskan</button>' +
              '</div>';
            }).join("")
          ) +
        '</div>';
    } else if (careerSubTab === "director") {
      const isDir = cLv >= 5;
      const ranking = HRD.Systems.getMarketRanking();
      const pol = st.groupPolicy || { workStyle: "balanced", payPolicy: "standard" };
      const themes = HRD.CONFIG.BRANCH_THEMES || {};
      const themeKeys = Object.keys(themes);
      const locOpts = [{ id: "hq", name: "🏢 Kantor Pusat (HQ)" }].concat(
        (st.branches || []).map(function (b) { return { id: b.id, name: "🏬 " + b.name + " (" + b.city + ")" }; })
      );
      const allStaffOpts = [];
      (st.employees || []).forEach(function (e) { allStaffOpts.push({ id: e.id, loc: "hq", label: "[HQ] " + e.name + " — " + e.roleTitle + " (Skill " + e.skill + ")" }); });
      (st.branches || []).forEach(function (b) {
        (b.staff || []).forEach(function (s) { allStaffOpts.push({ id: s.id, loc: b.id, label: "[" + b.city + "] " + s.name + " — " + s.roleTitle + " (Skill " + s.skill + ")" }); });
      });

      bodyHTML =
        (!isDir ? (
          '<div class="card" style="background:#FFF8E6;border:1.5px solid #B0822B;margin-bottom:12px;">' +
            '<strong style="color:#8C6218;display:block;margin-bottom:4px;">🔒 Pratinjau Ruang Kendali Direktur Utama Grup (Lv.5)</strong>' +
            '<p style="font-size:12px;color:#5C4A22;">Capai jabatan <strong>Direktur Utama Grup (Lv.5)</strong> untuk mengaktifkan kendali penuh: rekrutmen kustom cabang, mutasi staf lintas daerah, desain interior semua kantor, upgrade fasilitas per cabang, & kebijakan grup nasional!</p>' +
          '</div>'
        ) : '') +
        '<div class="card" style="margin-bottom:12px;">' +
          '<div class="card-title">🏆 Peringkat Konglomerasi Pasar Nasional (Kejar Posisi #1!)</div><p style="font-size:11.5px;color:#5E6A7C;margin-bottom:8px;">Cabang sehat & untung (+220 poin) • Cabang merugi (-240 poin) • Overload Span of Control (-85 poin/cabang)</p>' +
          ranking.map(function (rk, idx) {
            return '<div class="rank-row' + (rk.isPlayer ? ' is-player' : '') + '"><span>#' + (idx + 1) + ' ' + esc(rk.name) + '</span><strong>' + rk.score + ' Poin Valuasi</strong></div>';
          }).join("") +
        '</div>' +
        '<div class="section-grid-2" style="margin-bottom:12px;">' +
          '<div class="card">' +
            '<div class="card-title">⚖️ Kebijakan Grup Nasional</div>' +
            '<div class="field" style="margin-bottom:8px;"><label>Standar Jam Kerja Grup</label><select id="dir-pol-work"' + (isDir ? '' : ' disabled') + '>' +
              '<option value="balanced"' + (pol.workStyle === "balanced" ? ' selected' : '') + '>Seimbang (Normal)</option>' +
              '<option value="strict"' + (pol.workStyle === "strict" ? ' selected' : '') + '>Disiplin Ketat (Omzet +7%, Telat -28%, Lelah +15%)</option>' +
              '<option value="flexible"' + (pol.workStyle === "flexible" ? ' selected' : '') + '>Fleksibel Modern (Lelah -15%, Omzet -5%)</option>' +
            '</select></div>' +
            '<div class="field"><label>Kebijakan Tunjangan & Biaya Grup</label><select id="dir-pol-pay"' + (isDir ? '' : ' disabled') + '>' +
              '<option value="standard"' + (pol.payPolicy === "standard" ? ' selected' : '') + '>Standar Pasar</option>' +
              '<option value="generous"' + (pol.payPolicy === "generous" ? ' selected' : '') + '>Sejahtera (Biaya +12%, Loyalitas & Retensi Kuat)</option>' +
              '<option value="lean"' + (pol.payPolicy === "lean" ? ' selected' : '') + '>Efisiensi Ketat (Biaya -10%, Tekanan Moral)</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-title">🎨 Studio Desain Interior Kantor (Rp 12 Jt)</div>' +
            '<div class="field" style="margin-bottom:7px;"><label>Pilih Kantor Target</label><select id="dir-theme-loc"' + (isDir ? '' : ' disabled') + '>' +
              locOpts.map(function (lo) { return '<option value="' + lo.id + '">' + esc(lo.name) + '</option>'; }).join("") +
            '</select></div>' +
            '<div class="field" style="margin-bottom:9px;"><label>Pilih Tema Interior (11 Gaya Daerah)</label><select id="dir-theme-id"' + (isDir ? '' : ' disabled') + '>' +
              themeKeys.map(function (tk) { return '<option value="' + tk + '">' + esc(themes[tk].themeName + " (" + themes[tk].cityTag + ")") + '</option>'; }).join("") +
            '</select></div>' +
            '<button id="btn-dir-apply-theme" class="btn btn-teal btn-sm full-width"' + (isDir ? '' : ' disabled') + '>Terapkan Desain Interior</button>' +
          '</div>' +
        '</div>' +
        '<div class="section-grid-2" style="margin-bottom:12px;">' +
          '<div class="card">' +
            '<div class="card-title">📢 Rekrutmen Khusus ke Cabang (Rp 3,5 Jt HR)</div>' +
            (st.branches.length === 0 ? '<p style="font-size:12px;color:#5E6A7C;">Buka minimal 1 cabang terlebih dahulu.</p>' : (
              '<div class="field" style="margin-bottom:6px;"><label>Cabang Tujuan</label><select id="dir-rec-br"' + (isDir ? '' : ' disabled') + '>' +
                st.branches.map(function (b) { return '<option value="' + b.id + '">' + esc(b.name + " (" + b.headcount + "/" + b.targetHeadcount + ")") + '</option>'; }).join("") +
              '</select></div>' +
              '<div class="field" style="margin-bottom:6px;"><label>Posisi / Jabatan</label><select id="dir-rec-role"' + (isDir ? '' : ' disabled') + '>' +
                HRD.CONFIG.ROLES.map(function (r) { return '<option value="' + r.id + '">' + esc(r.title) + '</option>'; }).join("") +
              '</select></div>' +
              '<div class="field" style="margin-bottom:8px;"><label>Karikatur Tokoh</label><select id="dir-rec-preset"' + (isDir ? '' : ' disabled') + '><option value="">Acak Karikatur</option>' +
                (HRD.DATA.FACE_PRESETS || []).map(function (p) { return '<option value="' + p.id + '">' + esc(p.label + " (" + p.group + ")") + '</option>'; }).join("") +
              '</select></div>' +
              '<button id="btn-dir-rec" class="btn btn-primary btn-sm full-width"' + (isDir ? '' : ' disabled') + '>Tempatkan Karyawan ke Cabang</button>'
            )) +
          '</div>' +
          '<div class="card">' +
            '<div class="card-title">✈️ Mutasi Karyawan Lintas Kantor</div>' +
            (st.branches.length === 0 ? '<p style="font-size:12px;color:#5E6A7C;">Buka minimal 1 cabang terlebih dahulu.</p>' : (
              '<div class="field" style="margin-bottom:6px;"><label>Pilih Karyawan</label><select id="dir-tr-emp"' + (isDir ? '' : ' disabled') + '>' +
                allStaffOpts.map(function (so) { return '<option value="' + so.loc + '::' + so.id + '">' + esc(so.label) + '</option>'; }).join("") +
              '</select></div>' +
              '<div class="field" style="margin-bottom:8px;"><label>Pindahkan ke Kantor</label><select id="dir-tr-dest"' + (isDir ? '' : ' disabled') + '>' +
                locOpts.map(function (lo) { return '<option value="' + lo.id + '">' + esc(lo.name) + '</option>'; }).join("") +
              '</select></div>' +
              '<button id="btn-dir-transfer" class="btn btn-sage btn-sm full-width"' + (isDir ? '' : ' disabled') + '>Jalankan Mutasi Sekarang</button>'
            )) +
          '</div>' +
        '</div>' +
        (st.branches.length > 0 ? (
          '<div class="card">' +
            '<div class="card-title">🏢 Upgrade Fasilitas per Cabang (Dari Kas Grup)</div>' +
            '<div class="field" style="margin-bottom:10px;"><label>Pilih Cabang untuk Di-upgrade</label><select id="dir-up-br"' + (isDir ? '' : ' disabled') + '>' +
              st.branches.map(function (b) { return '<option value="' + b.id + '">' + esc(b.name + " (" + (b.upgrades || []).length + "/4 terpasang)") + '</option>'; }).join("") +
            '</select></div>' +
            '<div class="section-grid-2">' +
              (HRD.CONFIG.BRANCH_UPGRADES || []).map(function (bu) {
                return '<div class="card-cream"><strong style="font-size:12.5px;display:block;margin-bottom:4px;">' + esc(bu.name) + '</strong><p style="font-size:11.5px;color:#5E6A7C;margin-bottom:7px;">' + esc(bu.desc) + '</p><button class="btn btn-primary btn-sm full-width btn-dir-br-up" data-buid="' + bu.id + '"' + (isDir ? '' : ' disabled') + '>Pasang — ' + HRD.Systems.formatIDR(bu.cost) + '</button></div>';
              }).join("") +
            '</div>' +
          '</div>'
        ) : '');
    } else {
      bodyHTML =
        '<div class="card" style="margin-bottom:12px;">' +
          '<div class="card-title">Peta Wewenang per Level Karier HRD</div>' +
          '<table class="table-clean"><thead><tr><th>Level</th><th>Jabatan</th><th>Gaji Pribadi/Bln</th><th>Wewenang yang Terbuka</th></tr></thead><tbody>' +
            HRD.CONFIG.CAREER_LEVELS.map(function (lv) {
              return '<tr style="' + (lv.level === cLv ? 'background:#EAF6F6;font-weight:600;' : '') + '"><td>Lv.' + lv.level + '</td><td>' + esc(lv.title) + (lv.level === cLv ? ' <span class="pill pill-teal">Anda</span>' : '') + '</td><td>' + HRD.Systems.formatIDR(lv.personalSalary) + '</td><td>' + esc(lv.unlocks.join(", ")) + '</td></tr>';
            }).join("") +
          '</tbody></table>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title">Riwayat Karier Anda</div>' +
          ((st.career && st.career.history) || []).map(function (h) {
            return '<div class="stat-row"><span><strong>' + esc(h.title) + '</strong> — ' + esc(h.note) + '</span><strong>Hari ' + h.day + '</strong></div>';
          }).join("") +
        '</div>';
    }

    c.innerHTML = tabsHTML + bodyHTML;

    c.querySelectorAll(".subtab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        careerSubTab = b.getAttribute("data-ctab");
        HRD.Audio.playClick();
        renderCareerPanel(c, st);
      });
    });
    c.querySelectorAll(".btn-open-bdoc").forEach(function (b) {
      b.addEventListener("click", function () {
        closePanel();
        openBranchDocModal(b.getAttribute("data-did"));
      });
    });
    if ($("btn-open-promo-exam")) {
      $("btn-open-promo-exam").addEventListener("click", function () {
        closePanel();
        openPromotionExamModal(cLv + 1);
      });
    }
    c.querySelectorAll(".btn-open-branch").forEach(function (b) {
      b.addEventListener("click", function () {
        const res = HRD.Systems.openBranch(b.getAttribute("data-cid"));
        toast(res.ok ? (res.branch.name + " resmi dibuka! Klik tombol di atas HUD atau Masuk untuk mengunjunginya.") : res.msg, res.ok ? "success" : "danger");
      });
    });
    c.querySelectorAll(".btn-visit-loc").forEach(function (b) {
      b.addEventListener("click", function () {
        HRD.Systems.setActiveLocation(b.getAttribute("data-loc"));
        closePanel();
      });
    });
    c.querySelectorAll(".btn-br-act").forEach(function (b) {
      b.addEventListener("click", function () {
        const res = HRD.Systems.branchAction(b.getAttribute("data-bid"), b.getAttribute("data-act"));
        toast(res.ok ? ("Aksi di " + res.branch.name + " berhasil!") : res.msg, res.ok ? "success" : "danger");
      });
    });
    if ($("dir-pol-work")) {
      $("dir-pol-work").addEventListener("change", function (e) { HRD.Systems.directorSetGroupPolicy("workStyle", e.target.value); toast("Kebijakan jam kerja grup diperbarui!", "success"); });
      $("dir-pol-pay").addEventListener("change", function (e) { HRD.Systems.directorSetGroupPolicy("payPolicy", e.target.value); toast("Kebijakan tunjangan grup diperbarui!", "success"); });
    }
    if ($("btn-dir-apply-theme")) {
      $("btn-dir-apply-theme").addEventListener("click", function () {
        const loc = $("dir-theme-loc").value;
        const thmId = $("dir-theme-id").value;
        const r = HRD.Systems.directorSetOfficeTheme(loc, thmId);
        if (r.ok) {
          toast("Desain kantor diperbarui menjadi " + r.theme.themeName + "!", "success");
          HRD.Systems.setActiveLocation(loc);
          closePanel();
        } else toast(r.msg, "danger");
      });
    }
    if ($("btn-dir-rec")) {
      $("btn-dir-rec").addEventListener("click", function () {
        const r = HRD.Systems.directorRecruitToBranch($("dir-rec-br").value, $("dir-rec-role").value, $("dir-rec-preset").value);
        toast(r.ok ? (r.staff.name + " ditempatkan di cabang!") : r.msg, r.ok ? "success" : "danger");
      });
    }
    if ($("btn-dir-transfer")) {
      $("btn-dir-transfer").addEventListener("click", function () {
        const parts = ($("dir-tr-emp").value || "").split("::");
        const r = HRD.Systems.directorTransferStaff(parts[1], parts[0], $("dir-tr-dest").value);
        toast(r.ok ? "Mutasi karyawan antar-kantor berhasil!" : r.msg, r.ok ? "success" : "danger");
      });
    }
    c.querySelectorAll(".btn-dir-br-up").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.directorBuyBranchUpgrade($("dir-up-br").value, b.getAttribute("data-buid"));
        toast(r.ok ? "Fasilitas cabang berhasil dipasang!" : r.msg, r.ok ? "success" : "danger");
      });
    });
    c.querySelectorAll(".sel-br-mode").forEach(function (sel) {
      sel.addEventListener("change", function (e) {
        HRD.Systems.branchAction(sel.getAttribute("data-bid"), "mode_" + e.target.value);
        toast("Strategi cabang diperbarui.", "info");
      });
    });
  }

  function openPromotionExamModal(targetLv) {
    const st = HRD.Systems.getState();
    const exam = HRD.DATA.PROMOTION_EXAMS["to_" + targetLv];
    if (!exam || !st) return;

    $("event-kicker").textContent = targetLv === 5 ? "SIDANG DEWAN DIREKSI" : "SIDANG EVALUASI PROMOSI";
    $("event-title").textContent = exam.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">' +
        '<canvas id="exam-dir-port" width="66" height="66" class="portrait-canvas"></canvas>' +
        '<div><strong style="font-size:12.5px;color:#2F6F73;">' + esc(exam.interviewer) + '</strong><p style="font-size:12.5px;color:#1B2A4A;line-height:1.45;margin-top:3px;">"' + esc(exam.intro) + '"</p></div>' +
      '</div>' +
      '<div id="exam-q-wrap">' +
        exam.questions.map(function (q, qIdx) {
          return (
            '<div class="exam-q-card">' +
              '<strong style="font-size:12.5px;color:#1B2A4A;">' + (qIdx + 1) + '. ' + esc(q.q) + '</strong>' +
              q.options.map(function (opt, oIdx) {
                return '<label class="exam-opt"><input type="radio" name="ex_q_' + qIdx + '" value="' + oIdx + '"' + (oIdx === 0 ? ' checked' : '') + ' style="margin-top:2px;"><span>' + esc(opt) + '</span></label>';
              }).join("") +
            '</div>'
          );
        }).join("") +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">' +
        '<span style="font-size:11.5px;color:#5E6A7C;">Syarat lulus: minimal <strong>' + exam.passNeeded + ' dari ' + exam.questions.length + '</strong> jawaban tepat.</span>' +
        '<div style="display:flex;gap:8px;">' +
          '<button id="btn-exam-cancel" class="btn btn-secondary btn-sm">Tunda</button>' +
          '<button id="btn-exam-submit" class="btn btn-teal">Serahkan Jawaban</button>' +
        '</div>' +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("exam-dir-port"), st.director, "neutral");

    $("btn-exam-cancel").addEventListener("click", closeEventModal);
    $("btn-exam-submit").addEventListener("click", function () {
      const answers = exam.questions.map(function (_, qIdx) {
        const picked = document.querySelector('input[name="ex_q_' + qIdx + '"]:checked');
        return picked ? parseInt(picked.value, 10) : -1;
      });
      const res = HRD.Systems.submitPromotionExam(answers);
      if (!res.ok) {
        toast(res.msg, "danger");
        return;
      }
      if (!res.passed) {
        $("event-content").innerHTML =
          '<div class="card-cream" style="margin-bottom:12px;">' +
            '<h3 style="color:#C54B4B;margin-bottom:5px;">Belum Lulus Sidang (' + res.score + '/' + res.total + ')</h3>' +
            '<p style="font-size:12.5px;color:#5E6A7C;">Minimal ' + res.passNeeded + ' jawaban tepat diperlukan. Pelajari catatan evaluasi di bawah lalu ajukan sidang ulang setelah cooldown selesai!</p>' +
          '</div>' +
          res.review.map(function (rv, idx) {
            return '<div class="iv-bubble ' + (rv.ok ? 'flag-green' : 'flag-red') + '" style="margin-bottom:7px;"><strong>Soal ' + (idx + 1) + ':</strong> ' + (rv.ok ? 'Tepat ✓' : 'Kurang tepat ✕') + ' — ' + esc(rv.explain) + '</div>';
          }).join("") +
          '<div style="display:flex;justify-content:flex-end;margin-top:12px;"><button id="btn-exam-close" class="btn btn-primary">Siap Evaluasi & Coba Lagi</button></div>';
        $("btn-exam-close").addEventListener("click", closeEventModal);
      }
    });
  }

  function openCareerPromotionModal(info) {
    const st = HRD.Systems.getState();
    const lv = info.levelObj;
    const isDir = lv.level === 5;
    $("event-kicker").textContent = isDir ? "🏆 PENCAPAIAN PUNCAK EKSEKUTIF!" : "🎉 PROMOSI KARIER BERHASIL!";
    $("event-title").textContent = "Selamat, " + lv.title + "!";
    $("event-content").innerHTML =
      '<div style="display:flex;gap:16px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="promo-win-port" width="80" height="80" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;margin-bottom:8px;">' +
            (isDir
              ? '"Luar biasa! Dewan Komisaris resmi melantik Anda sebagai <strong>Direktur Utama Grup</strong> atas seluruh cabang dan perusahaan anak. Saya bangga menyerahkan estafet ini!"'
              : '"Hasil sidang Anda gemilang (' + info.score + '/' + info.total + ')! Anda resmi diangkat sebagai <strong>' + esc(lv.title) + '</strong>."') +
          '</p>' +
          '<span class="pill ' + (isDir ? 'pill-warn' : 'pill-sage') + '">Gaji ' + HRD.Systems.formatIDR(lv.personalSalary) + '/bln • Anggaran HR +' + HRD.Systems.formatIDR(lv.budgetBonus) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="card-cream" style="margin-bottom:12px;">' +
        '<strong style="font-size:12.5px;display:block;margin-bottom:5px;">Wewenang Baru yang Terbuka:</strong>' +
        '<ul style="font-size:12.5px;padding-left:18px;color:#1B2A4A;line-height:1.5;">' +
          lv.unlocks.map(function (uk) { return '<li>' + esc(uk) + '</li>'; }).join("") +
        '</ul>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
        '<button id="btn-promo-ok" class="btn btn-teal">' + (isDir ? 'Lanjut Mode Empire!' : 'Buka Panel Karier') + '</button>' +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("promo-win-port"), st.hrManager, "happy");
    $("btn-promo-ok").addEventListener("click", function () {
      closeEventModal();
      openPanel("career");
    });
  }


  // 9. COMPANY 5-STAGE PROGRESSION PANEL
  function renderCompanyPanel(c, st) {
    c.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
        HRD.CONFIG.STAGES.map(function (sg) {
          const isCurrent = sg.id === st.stage;
          const isUnlocked = sg.id <= st.stage;
          const isNext = sg.id === st.stage + 1;
          return (
            '<div class="card" style="' + (isCurrent ? 'border:2px solid #2F6F73;background:#F4FAFA;' : '') + '">' +
              '<div class="card-title">' +
                '<span>Tahap ' + sg.id + ': ' + esc(sg.name) + '</span>' +
                (isCurrent ? '<span class="pill pill-teal">Tahap Aktif</span>' : (isUnlocked ? '<span class="pill pill-sage">Tercapai</span>' : '<span class="pill pill-navy">Terkunci</span>')) +
              '</div>' +
              '<p style="font-size:12.5px;color:#5E6A7C;margin-bottom:8px;">' + esc(sg.description) + '</p>' +
              '<div class="stat-row"><span>Kapasitas & Pengali Pendapatan</span><strong>Maks. ' + sg.maxEmployees + ' Karyawan • Pendapatan ×' + sg.revenueMultiplier + '</strong></div>' +
              '<div class="stat-row"><span>Departemen Terbuka</span><strong>' + esc(sg.unlockedDepts.join(", ")) + '</strong></div>' +
              (isNext ? (
                '<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #CFD5DE;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
                  '<span style="font-size:12px;">Syarat: Kas <strong>' + HRD.Systems.formatIDR(sg.upgradeCost) + '</strong> • Reputasi <strong>' + sg.reqReputation + '</strong> • Min. <strong>' + sg.reqEmployees + '</strong> Karyawan</span>' +
                  '<button id="btn-do-expand" class="btn ' + (HRD.Systems.getCareerLevel() < (sg.id <= 2 ? 3 : 4) ? 'btn-secondary' : 'btn-teal') + '">' +
                    (HRD.Systems.getCareerLevel() < (sg.id <= 2 ? 3 : 4) ? ('🔒 Butuh ' + esc(HRD.Systems.getCareerObj(sg.id <= 2 ? 3 : 4).title)) : ('Ekspansi ke ' + esc(sg.name))) +
                  '</button>' +
                '</div>'
              ) : '') +
            '</div>'
          );
        }).join("") +
      '</div>';

    const btnExp = $("btn-do-expand");
    if (btnExp) {
      btnExp.addEventListener("click", function () {
        const r = HRD.Systems.upgradeCompanyStage();
        if (r.ok) {
          buildRoomNavigator();
          toast("Selamat! Perusahaan berkembang ke " + r.stage.name + "!", "success");
          closePanel();
        } else {
          toast(r.msg, "danger");
        }
      });
    }
  }

  // 10. SETTINGS & SAVE/LOAD PANEL
  function renderSettingsPanel(c, st) {
    const curDiff = (st && st.difficulty) || "challenging";
    const diffs = HRD.CONFIG.DIFFICULTIES || {};
    c.innerHTML =
      '<div class="section-grid-2" style="margin-bottom:14px;">' +
        buildAudioControlsHTML(HRD.Audio.settings) +
        '<div class="card">' +
          '<div class="card-title">Tingkat Tantangan & Utilitas</div>' +
          '<div class="field" style="margin-bottom:10px;">' +
            '<label for="sel-set-diff">Tingkat Kesulitan Permainan</label>' +
            '<select id="sel-set-diff">' +
              Object.keys(diffs).map(function (k) {
                return '<option value="' + k + '"' + (curDiff === k ? ' selected' : '') + '>' + esc(diffs[k].label) + '</option>';
              }).join("") +
            '</select>' +
            '<small style="font-size:11px;color:#5E6A7C;">' + esc((diffs[curDiff] && diffs[curDiff].desc) || "") + '</small>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button id="btn-set-saveload" class="btn btn-teal">Kelola 3 Slot Simpan & Muat</button>' +
            '<button id="btn-set-reset" class="btn btn-danger">Reset Semua Progres</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<details class="backup-details">' +
        '<summary>📦 Backup Darurat / Pindah HP (Opsional — Klik untuk Buka)</summary>' +
        '<div class="backup-details-body">' +
          '<p style="font-size:11.5px;color:#5E6A7C;line-height:1.4;">Saat rilis di Google Play Store, pembaruan normal umumnya otomatis menjaga save lokal lewat Play App Signing. Opsi ini berguna bila Anda ingin memindahkan save ke perangkat lain secara manual sebelum Cloud Save aktif.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button id="btn-set-export" class="btn btn-secondary btn-sm" style="flex:1;">Ekspor File (.JSON)</button>' +
            '<label class="btn btn-secondary btn-sm" style="cursor:pointer;flex:1;">Impor File (.JSON)<input id="inp-import-json" type="file" accept=".json" style="display:none;" /></label>' +
          '</div>' +
          '<textarea id="txt-save-backup" class="text-backup-area" placeholder="Klik Buat & Salin Kode Save untuk mengekspor teks backup, atau tempel kode di sini..."></textarea>' +
          '<div style="display:flex;gap:8px;">' +
            '<button id="btn-copy-save-txt" class="btn btn-teal btn-sm" style="flex:1;">📋 Buat & Salin Kode Save</button>' +
            '<button id="btn-load-save-txt" class="btn btn-primary btn-sm" style="flex:1;">📥 Pulihkan dari Kode Teks</button>' +
          '</div>' +
        '</div>' +
      '</details>';

    wireAudioControls();
    if ($("sel-set-diff")) {
      $("sel-set-diff").addEventListener("change", function (e) {
        HRD.Systems.setDifficulty(e.target.value);
        toast("Kesulitan diubah ke " + HRD.Systems.getDifficultyObj().label + "!", "success");
        renderPanelContent("settings");
      });
    }
    if ($("btn-copy-save-txt")) {
      $("btn-copy-save-txt").addEventListener("click", function () {
        const code = HRD.Storage.exportTextCode(st);
        $("txt-save-backup").value = code;
        $("txt-save-backup").select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () { toast("Kode save berhasil disalin ke clipboard!", "success"); }).catch(function () { toast("Kode muncul di kotak — salin manual jika perlu.", "info"); });
        } else {
          toast("Kode save siap di kotak teks — silakan Salin Semua.", "info");
        }
      });
    }
    if ($("btn-load-save-txt")) {
      $("btn-load-save-txt").addEventListener("click", function () {
        const raw = ($("txt-save-backup").value || "").trim();
        const parsed = HRD.Storage.parseImportJSON(raw);
        if (parsed && HRD.Systems.loadState(parsed)) {
          HRD.Storage.autoSave(HRD.Systems.getState());
          buildRoomNavigator();
          closePanel();
          toast("Seluruh progres & cabang berhasil dipulihkan!", "success");
        } else {
          toast("Kode backup teks tidak valid atau terpotong.", "danger");
        }
      });
    }
    $("btn-set-saveload").addEventListener("click", function () { closePanel(); openSaveLoadModal("manage"); });
    $("btn-set-export").addEventListener("click", function () {
      const ok = HRD.Storage.exportJSON(st);
      toast(ok ? "File backup JSON berhasil diunduh!" : "Unduhan dibatasi WebView Android — gunakan 3 Slot Simpan di dalam game.", ok ? "success" : "warn");
    });
    $("inp-import-json").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const parsed = HRD.Storage.parseImportJSON(reader.result);
        if (parsed && HRD.Systems.loadState(parsed)) {
          buildRoomNavigator();
          closePanel();
          toast("Backup JSON berhasil dimuat!", "success");
        } else {
          toast("File JSON tidak valid.", "danger");
        }
      };
      reader.readAsText(file);
    });
    $("btn-set-reset").addEventListener("click", function () {
      if (window.confirm("Yakin ingin menghapus seluruh data simpanan dan memulai ulang dari awal?")) {
        HRD.Storage.resetAllSaves();
        HRD.Systems.createNewState("PT Nusantara Karya");
        buildRoomNavigator();
        closePanel();
        toast("Seluruh progres berhasil direset.", "warn");
      }
    });
  }

  // ================= SAVE / LOAD SLOT MODAL =================
  function openSaveLoadModal(mode) {
    const slots = HRD.Storage.getAllSlots();
    const inGame = !!HRD.Systems.getState();

    $("system-modal-title").textContent = mode === "load" ? "Muat Permainan Tersimpan" : "Manajer Simpan & Muat";
    $("system-modal-subtitle").textContent = "Progres tersimpan lokal di browser Anda (LocalStorage).";
    $("system-modal-body").innerHTML =
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
        slots.map(function (sl) {
          const d = sl.data;
          const info = d && d.meta
            ? (esc(d.meta.companyName) + " • Hari " + d.meta.day + (d.meta.careerTitle ? (" • " + esc(d.meta.careerTitle)) : "") + " • " + esc(d.meta.stageName) + " • " + d.meta.employees + " Karyawan" + (d.meta.branchCount ? (" +" + d.meta.branchCount + " Cabang") : "") + "<br><small style='color:#5E6A7C;'>Disimpan: " + esc(d.savedAt) + "</small>")
            : '<span style="color:#8F99A8;">Slot kosong</span>';
          return (
            '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
              '<div><strong>' + esc(sl.name) + '</strong><div style="font-size:12.5px;margin-top:3px;">' + info + '</div></div>' +
              '<div style="display:flex;gap:6px;">' +
                (inGame && sl.id !== "auto" ? '<button class="btn btn-teal btn-sm sl-save" data-sid="' + sl.id + '">Simpan</button>' : '') +
                (d ? '<button class="btn btn-primary btn-sm sl-load" data-sid="' + sl.id + '">Muat</button>' : '') +
                (d ? '<button class="btn btn-danger btn-sm sl-del" data-sid="' + sl.id + '">Hapus</button>' : '') +
              '</div>' +
            '</div>'
          );
        }).join("") +
      '</div>';

    $("system-backdrop").classList.remove("hidden");

    $("system-modal-body").querySelectorAll(".sl-save").forEach(function (b) {
      b.addEventListener("click", function () {
        const sid = parseInt(b.getAttribute("data-sid"), 10);
        HRD.Storage.saveSlot(sid, HRD.Systems.getState(), "Slot Manual " + sid);
        toast("Disimpan ke Slot " + sid + "!", "success");
        openSaveLoadModal(mode);
      });
    });
    $("system-modal-body").querySelectorAll(".sl-load").forEach(function (b) {
      b.addEventListener("click", function () {
        const rawSid = b.getAttribute("data-sid");
        const env = rawSid === "auto" ? HRD.Storage.loadAutoSave() : HRD.Storage.loadSlot(parseInt(rawSid, 10));
        if (env && env.state && HRD.Systems.loadState(env.state)) {
          closeSystemModal();
          enterGameShell();
          toast("Simpanan berhasil dimuat!", "success");
        }
      });
    });
    $("system-modal-body").querySelectorAll(".sl-del").forEach(function (b) {
      b.addEventListener("click", function () {
        const rawSid = b.getAttribute("data-sid");
        if (window.confirm("Hapus data pada slot ini?")) {
          HRD.Storage.deleteSlot(rawSid === "auto" ? "auto" : parseInt(rawSid, 10));
          refreshMainMenuMeta();
          openSaveLoadModal(mode);
        }
      });
    });
  }

  function closeSystemModal() {
    $("system-backdrop").classList.add("hidden");
    const win = $("system-backdrop").querySelector(".modal-window");
    if (win) win.classList.remove("modal-studio");
  }

  // ================= INTERACTIVE INTERVIEW STUDIO =================
  function openInterviewModal(candidateId) {
    const res = HRD.Systems.startInterview(candidateId);
    if (!res.ok) { toast(res.msg, "danger"); return; }
    $("interview-backdrop").classList.remove("hidden");
    renderInterviewModal(candidateId);
  }

  function closeInterviewModal() {
    if (!$("interview-backdrop").classList.contains("hidden")) {
      $("interview-backdrop").classList.add("hidden");
      HRD.Systems.endInterviewSession(true);
    }
  }

  function renderInterviewModal(candidateId) {
    const st = HRD.Systems.getState();
    const cand = st.candidates.find(function (c) { return c.id === candidateId; });
    if (!cand) { closeInterviewModal(); return; }

    const rec = HRD.Systems.getInterviewRecommendation(cand);
    const freeWs = HRD.Systems.getFreeWorkstations();
    $("iv-header-title").textContent = "Wawancara: " + cand.name + " (" + cand.roleTitle + ")";

    $("interview-content").innerHTML =
      // LEFT COLUMN: Portraits + Full CV + Consistency Audit
      '<div>' +
        '<div class="iv-stage-box">' +
          '<div class="iv-person"><canvas id="iv-port-hr" width="66" height="66" class="portrait-canvas"></canvas><span>HRD (Anda)</span></div>' +
          '<div style="font-size:18px;font-weight:800;color:#2F6F73;">⇄</div>' +
          '<div class="iv-person"><canvas id="iv-port-cand" width="66" height="66" class="portrait-canvas"></canvas><span>' + esc(cand.name.split(" ")[0]) + '</span></div>' +
        '</div>' +
        '<div class="card" style="margin-bottom:10px;">' +
          '<div class="card-title">Curriculum Vitae (CV)</div>' +
          '<div class="stat-row"><span>Usia / Kepribadian</span><strong>' + cand.age + ' th • ' + esc(cand.personality.name) + '</strong></div>' +
          '<div class="stat-row"><span>Klaim Pengalaman</span><strong>' + cand.claimedExp + ' tahun</strong></div>' +
          '<div class="stat-row"><span>Perusahaan Sebelumnya</span><strong>' + esc(cand.prevCompany) + '</strong></div>' +
          '<div class="stat-row"><span>Klaim Kompetensi</span><strong>' + cand.claimedSkill + ' / 100</strong></div>' +
          '<div class="stat-row"><span>Ekspektasi Gaji</span><strong>' + HRD.Systems.formatIDR(cand.expectedSalary) + '</strong></div>' +
          '<p style="font-size:12px;color:#5E6A7C;margin-top:8px;line-height:1.45;">' + esc(cand.cvSummary) + '</p>' +
        '</div>' +
        '<div class="card-cream">' +
          '<div class="card-title">Rekomendasi Penilaian</div>' +
          '<span class="pill ' + rec.badge + '" style="margin-bottom:6px;">' + (cand.askedQuestions.length ? 'Skor ' + rec.score + ' — ' + rec.label : rec.label) + '</span>' +
          '<div class="stat-row"><span>Sinyal Positif</span><strong style="color:#3E8458;">' + cand.detectedGreenFlags + '</strong></div>' +
          '<div class="stat-row"><span>Indikasi Kontradiksi / Red Flag</span><strong style="color:#C54B4B;">' + cand.detectedRedFlags + '</strong></div>' +
        '</div>' +
      '</div>' +

      // RIGHT COLUMN: 6-Category Questions + Live Transcript + Offer Decision
      '<div>' +
        '<div style="font-size:12px;font-weight:700;color:#5E6A7C;margin-bottom:7px;text-transform:uppercase;">Pilih Pertanyaan Wawancara (6 Kategori)</div>' +
        '<div class="iv-q-grid">' +
          HRD.DATA.INTERVIEW_QUESTIONS.map(function (q) {
            const asked = cand.askedQuestions.indexOf(q.id) !== -1;
            return (
              '<button class="iv-q-btn btn-ask-q" data-qid="' + q.id + '"' + (asked ? ' disabled' : '') + '>' +
                '<span class="iv-q-cat">' + esc(q.category) + (asked ? ' ✓' : '') + '</span>' +
                '<span class="iv-q-text">' + esc(q.question) + '</span>' +
              '</button>'
            );
          }).join("") +
        '</div>' +
        '<div class="iv-log">' +
          (cand.interviewLog.length === 0 ?
            '<div style="font-size:12.5px;color:#5E6A7C;text-align:center;padding:18px;">Ajukan pertanyaan di atas untuk menggali kompetensi dan memeriksa kejujuran CV kandidat.</div>' :
            cand.interviewLog.map(function (entry) {
              const cls = entry.flag === "red" ? "flag-red" : (entry.flag === "green" ? "flag-green" : "");
              return (
                '<div class="iv-bubble ' + cls + '">' +
                  '<strong style="font-size:11px;color:#2F6F73;">[' + esc(entry.category) + ']</strong> ' + esc(entry.answer) +
                  '<div style="font-size:11px;font-weight:700;margin-top:4px;color:' + (entry.flag === "red" ? "#C54B4B" : "#3E8458") + ';">Catatan HR: ' + esc(entry.note) + '</div>' +
                '</div>'
              );
            }).join("")
          ) +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title">Keputusan & Penawaran Kerja</div>' +
          '<div class="form-grid" style="margin-bottom:10px;">' +
            '<div class="field">' +
              '<label for="iv-offer-salary">Penawaran Gaji Bulanan (Rp)</label>' +
              '<input id="iv-offer-salary" type="number" step="100000" value="' + cand.expectedSalary + '" />' +
            '</div>' +
            '<div class="field">' +
              '<label for="iv-offer-ws">Pilih Workstation Kosong</label>' +
              '<select id="iv-offer-ws">' +
                (freeWs.length === 0 ? '<option value="">Tidak ada meja kosong!</option>' :
                  freeWs.map(function (w) { return '<option value="' + w.id + '">' + esc(w.label) + '</option>'; }).join("")
                ) +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
            '<button id="btn-iv-reject" class="btn btn-danger">Tolak Kandidat</button>' +
            '<button id="btn-iv-hold" class="btn btn-secondary">Tahan di Waiting Room</button>' +
            '<button id="btn-iv-hire" class="btn btn-teal"' + (freeWs.length === 0 ? ' disabled' : '') + '>Beri Penawaran & Rekrut</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    HRD.Renderer.drawCharacterPortrait($("iv-port-hr"), st.hrManager, "happy");
    HRD.Renderer.drawCharacterPortrait($("iv-port-cand"), cand, cand.detectedRedFlags > 0 ? "sad" : "neutral");

    $("interview-content").querySelectorAll(".btn-ask-q").forEach(function (b) {
      b.addEventListener("click", function () {
        HRD.Systems.askInterviewQuestion(cand.id, b.getAttribute("data-qid"));
        renderInterviewModal(cand.id);
      });
    });
    $("btn-iv-hold").addEventListener("click", closeInterviewModal);
    $("btn-iv-reject").addEventListener("click", function () {
      $("interview-backdrop").classList.add("hidden");
      HRD.Systems.rejectCandidate(cand.id);
      toast(cand.name + " ditolak dengan sopan.", "info");
    });
    $("btn-iv-hire").addEventListener("click", function () {
      const sal = parseInt($("iv-offer-salary").value, 10) || cand.expectedSalary;
      const wsId = $("iv-offer-ws").value;
      const res = HRD.Systems.hireCandidate(cand.id, sal, wsId);
      if (res.ok) {
        $("interview-backdrop").classList.add("hidden");
        toast(cand.name + " resmi direkrut dan berjalan menuju meja kerjanya!", "success");
      } else {
        toast(res.msg, "danger");
      }
    });
  }

  // ================= DRAMA & DIRECTOR MODALS =================
  function openCrisisModal() {
    const st = HRD.Systems.getState();
    if (!st || !st.activeCrisis) return;
    const cr = st.activeCrisis;
    const emp1 = cr.emp1Id ? st.employees.find(function (e) { return e.id === cr.emp1Id; }) : null;

    $("event-kicker").textContent = "🚨 KRISIS DARURAT • " + cr.category + " (" + Math.ceil(cr.timeLeftSec) + " DETIK)";
    $("event-title").textContent = cr.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="crisis-portrait" width="68" height="68" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;margin-bottom:6px;">' + esc(cr.desc) + '</p>' +
          '<span class="pill pill-danger">⏱️ Jika waktu habis: penalti otomatis berat!</span>' +
        '</div>' +
      '</div>' +
      '<div class="choice-list">' +
        cr.choices.map(function (ch, idx) {
          return '<button class="choice-card btn-crisis-choice" data-idx="' + idx + '"><strong>' + (idx + 1) + '. ' + esc(ch.label) + '</strong><span>' + esc(ch.hint) + '</span></button>';
        }).join("") +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("crisis-portrait"), emp1 || st.director, "angry");

    $("event-content").querySelectorAll(".btn-crisis-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.resolveCrisis(parseInt(b.getAttribute("data-idx"), 10));
        if (r.ok) {
          closeEventModal();
          toast(r.resultText, "success");
        } else {
          toast(r.msg, "danger");
        }
      });
    });
  }

  function openInboxModal() {
    const st = HRD.Systems.getState();
    if (!st) return;
    const items = (HRD.Systems.getInboxItems && HRD.Systems.getInboxItems()) || [];
    $("event-kicker").textContent = "📬 KOTAK MASUK & AGENDA HQ";
    $("event-title").textContent = "Antrean Tindakan HRD (" + items.length + ")";
    $("event-content").innerHTML = items.length === 0
      ? '<div class="card" style="text-align:center;padding:24px;"><div style="font-size:28px;margin-bottom:6px;">✅</div><strong>Semua beres!</strong><p style="font-size:12.5px;color:#5E6A7C;margin-top:4px;">Tidak ada dokumen cabang, sidang, drama, atau tuntutan serikat yang menunggu keputusan saat ini.</p></div>'
      : items.map(function (it) {
        const cls = it.prio <= 2 ? "overdue" : (it.prio <= 4 ? "urgent" : "");
        return '<div class="inbox-card ' + cls + '">' +
          '<div style="flex:1;">' +
            '<strong style="font-size:13px;color:#1B2A4A;display:block;">' + esc(it.icon + " " + it.title) + '</strong>' +
            '<span style="font-size:11.5px;color:#5E6A7C;">' + esc(it.sub) + '</span>' +
          '</div>' +
          '<button class="btn btn-teal btn-sm btn-inbox-go" data-kind="' + esc(it.kind) + '" data-id="' + esc(it.id) + '">' + esc(it.actionLabel) + '</button>' +
        '</div>';
      }).join("");
    $("event-backdrop").classList.remove("hidden");

    $("event-content").querySelectorAll(".btn-inbox-go").forEach(function (b) {
      b.addEventListener("click", function () {
        const k = b.getAttribute("data-kind");
        const id = b.getAttribute("data-id");
        closeEventModal();
        if (k === "seasonal") openSeasonalEventModal();
        else if (k === "union") openUnionDemandModal();
        else if (k === "branch_doc") openBranchDocModal(id);
        else if (k === "late") openLateHearingModal(id);
        else if (k === "drama") openDramaModal();
        else if (k === "social") openSocialEventModal();
        else if (k === "probation") openProbationModal(id);
      });
    });
  }

  function openBranchDocModal(docId) {
    const st = HRD.Systems.getState();
    if (!st || !Array.isArray(st.branchDocs)) return;
    const doc = st.branchDocs.find(function (d) { return d.id === docId; });
    if (!doc) { openInboxModal(); return; }
    const hasHris = HRD.Systems.hasUpgrade("smart_hr_archive");

    $("event-kicker").textContent = "📄 DOKUMEN CABANG • " + doc.branchName.toUpperCase();
    $("event-title").textContent = doc.title;

    let bodyHTML = '<p style="font-size:13px;color:#1B2A4A;line-height:1.45;margin-bottom:10px;">' + esc(doc.summary) + '</p>';

    if (doc.type === "attendance_audit") {
      bodyHTML +=
        '<div style="font-size:11.5px;color:#5E6A7C;margin-bottom:6px;">Periksa ketidaksesuaian antara <strong>Telat/Bolos</strong> dengan <strong>Jam Lembur & Nominal Klaim</strong>' + (hasHris ? ' <span class="pill pill-sage">Filter HRIS Aktif</span>' : '') + ':</div>' +
        '<div class="doc-audit-wrap"><table class="doc-audit-table"><thead><tr><th>Staf</th><th>Telat</th><th>Bolos</th><th>Lembur</th><th>Klaim</th>' + (hasHris ? '<th>HRIS</th>' : '') + '</tr></thead><tbody>' +
          (doc.rows || []).map(function (r) {
            const sus = r.lateDays >= 2 || r.absentDays > 0 || r.otHours >= 14;
            return '<tr class="' + (hasHris && r.isFraud ? 'suspicious' : (sus && !hasHris ? 'suspicious' : '')) + '">' +
              '<td><strong>' + esc(r.name) + '</strong><br><small style="color:#5E6A7C;">' + esc(r.role) + '</small></td>' +
              '<td>' + r.lateDays + 'x</td>' +
              '<td>' + r.absentDays + 'x</td>' +
              '<td>' + r.otHours + ' jam</td>' +
              '<td><strong>' + HRD.Systems.formatIDR(r.claimAmt) + '</strong></td>' +
              (hasHris ? ('<td>' + (r.isFraud ? '<span class="pill pill-danger">Janggal!</span>' : '<span class="pill pill-sage">Wajar</span>') + '</td>') : '') +
            '</tr>';
          }).join("") +
        '</tbody></table></div>' +
        '<div class="choice-list">' +
          '<button class="choice-card btn-bdoc-act" data-dec="audit_reject"><strong>🔍 Audit Ketat & Tolak Klaim Fiktif</strong><span>Hanya bayar klaim yang sah. Jika ada lembur fiktif, kas selamat & Anda dapat bonus Anggaran HRD!</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="approve_all"><strong>✓ ACC Semua & Cairkan (' + HRD.Systems.formatIDR(doc.totalClaim) + ')</strong><span>Cepat & tingkatkan moral jika jujur — tetapi kas bocor & reputasi turun bila ada klaim fiktif lolos!</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="partial"><strong>⚖️ Tahan & Bayar 50% Dulu (' + HRD.Systems.formatIDR(Math.round(doc.totalClaim * 0.5)) + ')</strong><span>Jalan tengah sambil menunggu klarifikasi HR Lead cabang (Moral -2).</span></button>' +
        '</div>';
    } else if (doc.type === "contract_probation") {
      bodyHTML +=
        '<div class="card-cream" style="margin-bottom:12px;">' +
          '<div class="stat-row"><span>Karyawan</span><strong>' + esc(doc.empName) + ' (' + esc(doc.empRole) + ')</strong></div>' +
          '<div class="stat-row"><span>Kompetensi / Keterlambatan</span><strong>Skill ' + doc.skill + ' • Telat ' + doc.lateCount + 'x</strong></div>' +
          '<div class="stat-row"><span>Catatan Integritas</span><strong>' + (doc.honest ? '<span style="color:#3E8458;">Jujur & Bersih</span>' : '<span style="color:#C54B4B;">Terindikasi CV Janggal!</span>') + '</strong></div>' +
        '</div>' +
        '<div class="choice-list">' +
          '<button class="choice-card btn-bdoc-act" data-dec="confirm"><strong>✓ Angkat Jadi Karyawan Tetap</strong><span>Moral & loyalitas staf naik (+12), cabang makin solid (+5 Moral).</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="extend"><strong>⏳ Perpanjang Masa Evaluasi PKWT (+3 Hari)</strong><span>Beri kesempatan pembuktian kinerja tambahan sebelum keputusan akhir.</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="release" style="border-color:#C54B4B;"><strong style="color:#C54B4B;">✕ Tidak Diperpanjang Kontraknya</strong><span>Akhiri kontrak secara profesional (0 penalti reputasi).</span></button>' +
        '</div>';
    } else if (doc.type === "leave_batch") {
      bodyHTML +=
        '<div class="choice-list">' +
          '<button class="choice-card btn-bdoc-act" data-dec="approve"><strong>✓ Setujui Cuti Tim ' + esc(doc.city) + '</strong><span>Moral cabang naik (+8), produktivitas sedikit menyesuaikan (-2).</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="reject"><strong>✕ Tolak Karena Beban Target</strong><span>Jaga ritme operasional cabang, namun moral turun (-6).</span></button>' +
        '</div>';
    } else if (doc.type === "budget_proposal") {
      bodyHTML +=
        '<div class="choice-list">' +
          '<button class="choice-card btn-bdoc-act" data-dec="approve"><strong>✓ Setujui Proposal (' + HRD.Systems.formatIDR(doc.cost) + ' HR/Kas)</strong><span>Tingkatkan Moral cabang (+9) & Produktivitas (+6).</span></button>' +
          '<button class="choice-card btn-bdoc-act" data-dec="reject"><strong>✕ Tunda Sementara</strong><span>Jaga likuiditas kas grup (Moral cabang -4).</span></button>' +
        '</div>';
    }

    $("event-content").innerHTML = bodyHTML;
    $("event-backdrop").classList.remove("hidden");

    $("event-content").querySelectorAll(".btn-bdoc-act").forEach(function (b) {
      b.addEventListener("click", function () {
        const res = HRD.Systems.resolveBranchDocument(doc.id, b.getAttribute("data-dec"));
        if (res.ok) {
          closeEventModal();
          toast(res.msg, res.msg.indexOf("⚠") === 0 ? "danger" : "success");
        } else {
          toast(res.msg, "danger");
        }
      });
    });
  }

  function openLateHearingModal(empId) {
    const ch = findCharById(empId);
    if (!ch) return;
    const trk = HRD.Systems.evaluateTrackRecord(ch);
    const logs = (ch.attendanceHistory || []).slice(0, 4);

    $("event-kicker").textContent = "⏰ SIDANG KEDISIPLINAN & TRACK RECORD HRD";
    $("event-title").textContent = ch.name + " — Terlambat #" + (ch.lateCount || 1);
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">' +
        '<canvas id="late-portrait" width="72" height="72" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<span class="pill ' + trk.badge + '" style="margin-bottom:5px;">' + esc(trk.rating) + '</span>' +
          '<p style="font-size:13px;font-style:italic;color:#1B2A4A;line-height:1.45;">"' + esc(ch.lateReason || "Maaf Pak/Bu, saya terlambat hari ini...") + '"</p>' +
        '</div>' +
      '</div>' +
      '<div class="card-cream" style="margin-bottom:12px;">' +
        '<div class="card-title" style="font-size:12.5px;">📋 Rapor Track Record Karyawan</div>' +
        '<div class="stat-row"><span>Total Terlambat / SP</span><strong>' + (ch.lateCount || 0) + ' kali telat • ' + (ch.warnings || 0) + ' SP</strong></div>' +
        '<div class="stat-row"><span>Pernah Coaching Disiplin?</span><strong>' + (ch.coachedAfterLate ? "Sudah (Masih Mengulang!)" : "Belum") + '</strong></div>' +
        '<div class="stat-row"><span>Produktivitas / Integritas</span><strong>' + (ch.productivity || 70) + '% • ' + (ch.honest === false ? '<span style="color:#C54B4B;">CV Bermasalah!</span>' : 'Jujur') + '</strong></div>' +
        (logs.length > 0 ? ('<ul style="font-size:11px;color:#5E6A7C;padding-left:16px;margin-top:6px;line-height:1.4;">' + logs.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join("") + '</ul>') : '') +
      '</div>' +
      '<div class="choice-list">' +
        '<button class="choice-card btn-late-act" data-act="warn"><strong>1. Beri Peringatan Resmi (SP' + ((ch.warnings || 0) + 1) + ')</strong><span>Tegur tegas & catat SP pada track record kehadiran karyawan.</span></button>' +
        '<button class="choice-card btn-late-act" data-act="coach"><strong>2. Sesi Coaching Disiplin & Pantau Track Record</strong><span>Beri pembinaan 1-on-1 untuk memperbaiki kedisiplinan (jika terulang, track record jadi buruk).</span></button>' +
        '<button class="choice-card btn-late-act" data-act="fire" style="border-color:#C54B4B;background:' + (trk.isBad ? '#FFF0F0' : '#FFFFFF') + ';"><strong style="color:#C54B4B;">3. 🔥 "KAMU SAYA PECAT!!!"</strong><span>' + (trk.isBad ? 'Track record terbukti BURUK! Pecat tegas (+2 Reputasi, +40 XP) & langsung keluar lewat Pintu Resepsionis!' : 'Pecat langsung sekarang (catatan: belum berulang/coaching, Reputasi -3).') + '</span></button>' +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("late-portrait"), ch, "sad");

    $("event-content").querySelectorAll(".btn-late-act").forEach(function (b) {
      b.addEventListener("click", function () {
        const act = b.getAttribute("data-act");
        const r = HRD.Systems.resolveLateHearing(ch.id, act);
        if (r.ok) {
          closeEventModal();
          if (act === "fire") {
            closeInspector();
            toast('🔥 HRD: "Track record kamu buruk! KAMU SAYA PECAT!!!"', "danger");
          } else {
            toast(act === "coach" ? "Coaching disiplin tercatat di track record!" : "Peringatan SP diberikan!", "success");
          }
        }
      });
    });
  }

  function openSeasonalEventModal() {
    const st = HRD.Systems.getState();
    if (!st || !st.activeSeasonalEvent) return;
    const ev = st.activeSeasonalEvent;
    $("event-kicker").textContent = "📅 KALENDER TAHUNAN PERUSAHAAN";
    $("event-title").textContent = ev.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="seas-portrait" width="68" height="68" class="portrait-canvas"></canvas>' +
        '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;">' + esc(ev.desc) + '</p>' +
      '</div>' +
      '<div class="choice-list">' +
        ev.choices.map(function (ch, idx) {
          return '<button class="choice-card btn-seas-choice" data-idx="' + idx + '"><strong>' + (idx + 1) + '. ' + esc(ch.label) + '</strong><span>' + esc(ch.hint) + '</span></button>';
        }).join("") +
      '</div>';
    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("seas-portrait"), st.director, "happy");
    $("event-content").querySelectorAll(".btn-seas-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.resolveSeasonalEvent(parseInt(b.getAttribute("data-idx"), 10));
        if (r.ok) { closeEventModal(); toast(r.resultText, "success"); }
        else toast(r.msg, "danger");
      });
    });
  }

  function openSocialEventModal() {
    const st = HRD.Systems.getState();
    if (!st || !st.activeSocialEvent) return;
    const ev = st.activeSocialEvent;
    const e1 = st.employees.find(function (e) { return e.id === ev.emp1Id; });
    $("event-kicker").textContent = "💞 " + ev.category;
    $("event-title").textContent = ev.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="soc-portrait" width="68" height="68" class="portrait-canvas"></canvas>' +
        '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;">' + esc(ev.desc) + '</p>' +
      '</div>' +
      '<div class="choice-list">' +
        ev.choices.map(function (ch, idx) {
          return '<button class="choice-card btn-soc-choice" data-idx="' + idx + '"><strong>' + (idx + 1) + '. ' + esc(ch.label) + '</strong><span>' + esc(ch.hint) + '</span></button>';
        }).join("") +
      '</div>';
    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("soc-portrait"), e1 || st.hrManager, "neutral");
    $("event-content").querySelectorAll(".btn-soc-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.resolveSocialEvent(parseInt(b.getAttribute("data-idx"), 10));
        if (r.ok) { closeEventModal(); toast(r.resultText, "success"); }
        else toast(r.msg, "danger");
      });
    });
  }

  function openUnionDemandModal() {
    const st = HRD.Systems.getState();
    if (!st || !st.union || !st.union.activeDemand) {
      empSubTab = "union";
      openPanel("employees");
      return;
    }
    const dem = st.union.activeDemand;
    $("event-kicker").textContent = "✊ PERUNDINGAN FORUM / SERIKAT KARYAWAN (KEPUASAN " + st.union.satisfaction + "%)";
    $("event-title").textContent = dem.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="un-portrait" width="68" height="68" class="portrait-canvas"></canvas>' +
        '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;">' + esc(dem.desc) + '</p>' +
      '</div>' +
      '<div class="choice-list">' +
        dem.choices.map(function (ch, idx) {
          return '<button class="choice-card btn-un-choice" data-idx="' + idx + '"><strong>' + (idx + 1) + '. ' + esc(ch.label) + '</strong><span>' + esc(ch.hint) + '</span></button>';
        }).join("") +
      '</div>';
    $("event-backdrop").classList.remove("hidden");
    const vis = (st.visitors || []).find(function (v) { return v.visitorType === "union"; });
    HRD.Renderer.drawCharacterPortrait($("un-portrait"), vis || st.hrManager, "neutral");
    $("event-content").querySelectorAll(".btn-un-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        const r = HRD.Systems.resolveUnionDemand(parseInt(b.getAttribute("data-idx"), 10));
        if (r.ok) { closeEventModal(); toast(r.resultText, "success"); }
        else toast(r.msg, "danger");
      });
    });
  }

  function openProbationModal(empId) {
    const ch = findCharById(empId);
    if (!ch) return;
    $("event-kicker").textContent = "📝 EVALUASI AKHIR MASA PROBATION (3 HARI)";
    $("event-title").textContent = ch.name + " (" + ch.roleTitle + ")";
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">' +
        '<canvas id="prob-portrait" width="72" height="72" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<p style="font-size:13px;color:#1B2A4A;line-height:1.45;">Masa percobaan 3 hari telah selesai! Periksa kinerja asli & kedisiplinan sebelum mengangkatnya sebagai karyawan tetap.</p>' +
        '</div>' +
      '</div>' +
      '<div class="card-cream" style="margin-bottom:12px;">' +
        '<div class="stat-row"><span>Skill / Produktivitas</span><strong>' + ch.skill + ' • ' + ch.productivity + '%</strong></div>' +
        '<div class="stat-row"><span>Track Record Hadir</span><strong>Telat ' + (ch.lateCount || 0) + 'x • SP ' + (ch.warnings || 0) + '</strong></div>' +
        '<div class="stat-row"><span>Kejujuran CV</span><strong>' + (ch.honest === false ? '<span style="color:#C54B4B;">Terindikasi Manipulasi CV!</span>' : '<span style="color:#3E8458;">Jujur & Konsisten</span>') + '</strong></div>' +
      '</div>' +
      '<div class="choice-list">' +
        '<button class="choice-card btn-prob-dec" data-dec="confirm"><strong>1. ✓ Angkat Menjadi Karyawan Tetap</strong><span>Mood +14, Loyalitas +16, & resmi bergabung penuh.</span></button>' +
        '<button class="choice-card btn-prob-dec" data-dec="release" style="border-color:#C54B4B;"><strong style="color:#C54B4B;">2. ✕ Tidak Diperpanjang (Akhiri Probation)</strong><span>Keluar sopan lewat Pintu Resepsionis dengan 0 penalti reputasi!</span></button>' +
      '</div>';
    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("prob-portrait"), ch, "neutral");
    $("event-content").querySelectorAll(".btn-prob-dec").forEach(function (b) {
      b.addEventListener("click", function () {
        const dec = b.getAttribute("data-dec");
        HRD.Systems.resolveProbation(ch.id, dec);
        closeEventModal();
        if (dec === "release") closeInspector();
        toast(dec === "confirm" ? (ch.name + " resmi diangkat Karyawan Tetap!") : (ch.name + " dilepas tanpa penalti reputasi."), dec === "confirm" ? "success" : "info");
      });
    });
  }

  function openDramaModal() {
    const st = HRD.Systems.getState();
    if (!st || !st.activeDrama) return;
    const d = st.activeDrama;
    const emp1 = st.employees.find(function (e) { return e.id === d.emp1Id; });

    $("event-kicker").textContent = "DRAMA KANTOR • " + d.category.toUpperCase();
    $("event-title").textContent = d.title;
    $("event-content").innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;">' +
        (emp1 ? '<canvas id="drama-portrait" width="68" height="68" class="portrait-canvas"></canvas>' : '') +
        '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;">' + esc(d.desc) + '</p>' +
      '</div>' +
      '<div class="choice-list">' +
        d.choices.map(function (ch, idx) {
          return (
            '<button class="choice-card btn-drama-choice" data-idx="' + idx + '">' +
              '<strong>' + (idx + 1) + '. ' + esc(ch.label) + '</strong>' +
              '<span>' + esc(ch.hint) + '</span>' +
            '</button>'
          );
        }).join("") +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    if (emp1) HRD.Renderer.drawCharacterPortrait($("drama-portrait"), emp1, "angry");

    $("event-content").querySelectorAll(".btn-drama-choice").forEach(function (b) {
      b.addEventListener("click", function () {
        const idx = parseInt(b.getAttribute("data-idx"), 10);
        const r = HRD.Systems.resolveDrama(idx);
        if (r.ok) {
          closeEventModal();
          toast(r.resultText, "success");
        } else {
          toast(r.msg, "danger");
        }
      });
    });
  }

  function openDirectorBriefing() {
    const st = HRD.Systems.getState();
    if (!st || !st.activeMission) return;
    const m = st.activeMission;
    $("event-kicker").textContent = "ARAHAN DIREKTUR UTAMA";
    $("event-title").textContent = "Pak Hendra Wijaya";
    $("event-content").innerHTML =
      '<div style="display:flex;gap:15px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="dir-brief-port" width="76" height="76" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<p style="font-size:13.5px;line-height:1.5;font-style:italic;color:#1B2A4A;margin-bottom:8px;">"' + esc(m.directorQuote) + '"</p>' +
          '<span class="pill pill-teal">Target Aktif: ' + esc(m.title) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="card-cream" style="margin-bottom:14px;">' +
        '<p style="font-size:12.5px;color:#5E6A7C;margin-bottom:8px;">' + esc(m.desc) + '</p>' +
        '<div class="stat-row"><span>Batas Waktu</span><strong>Hari ' + m.deadlineDay + ' (Sisa ' + Math.max(0, m.deadlineDay - st.day) + ' hari)</strong></div>' +
        '<div class="stat-row"><span>Hadiah Keberhasilan</span><strong>Anggaran HR +' + HRD.Systems.formatIDR(m.rewardHrBudget) + ' • Reputasi +' + m.rewardRep + '</strong></div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;">' +
        '<button id="btn-dir-ok" class="btn btn-primary">Siap Laksanakan, Pak!</button>' +
      '</div>';

    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("dir-brief-port"), st.director, "happy");
    $("btn-dir-ok").addEventListener("click", closeEventModal);
  }

  function openDirectorMissionSuccessModal(m) {
    const st = HRD.Systems.getState();
    $("event-kicker").textContent = "TARGET DIREKTUR TERCAPAI!";
    $("event-title").textContent = "Apresiasi dari Pak Hendra Wijaya";
    $("event-content").innerHTML =
      '<div style="display:flex;gap:15px;align-items:center;margin-bottom:14px;">' +
        '<canvas id="dir-win-port" width="76" height="76" class="portrait-canvas"></canvas>' +
        '<div>' +
          '<p style="font-size:13.5px;line-height:1.5;color:#1B2A4A;margin-bottom:8px;">"Kerja cerdas, HRD Manager! Target <strong>' + esc(m.title) + '</strong> berhasil Anda selesaikan dengan gemilang."</p>' +
          '<span class="pill pill-sage">Hadiah: Anggaran HR +' + HRD.Systems.formatIDR(m.rewardHrBudget) + ' & Reputasi +' + m.rewardRep + '</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;">' +
        '<button id="btn-win-ok" class="btn btn-teal">Lihat Target Berikutnya</button>' +
      '</div>';
    $("event-backdrop").classList.remove("hidden");
    HRD.Renderer.drawCharacterPortrait($("dir-win-port"), st.director, "happy");
    $("btn-win-ok").addEventListener("click", function () {
      closeEventModal();
      openDirectorBriefing();
    });
  }

  function closeEventModal() {
    $("event-backdrop").classList.add("hidden");
  }

  // ================= INTERACTIVE TUTORIAL =================
  function showTutorialStep(stepIdx) {
    const steps = HRD.DATA.TUTORIAL_STEPS;
    const st = HRD.Systems.getState();
    if (!st || stepIdx >= steps.length) { finishTutorial(); return; }
    st.tutorialStep = stepIdx;
    const cur = steps[stepIdx];
    $("tut-step-tag").textContent = "PANDUAN " + (stepIdx + 1) + "/" + steps.length;
    $("tut-title").textContent = cur.title;
    $("tut-desc").textContent = cur.desc;
    $("btn-tut-next").textContent = stepIdx === steps.length - 1 ? "Mulai Kelola Kantor!" : "Lanjut →";
    $("tutorial-card").classList.remove("hidden");
  }

  function nextTutorialStep() {
    const st = HRD.Systems.getState();
    if (!st) return;
    showTutorialStep((st.tutorialStep || 0) + 1);
  }

  function finishTutorial() {
    const st = HRD.Systems.getState();
    if (st) st.tutorialDone = true;
    $("tutorial-card").classList.add("hidden");
  }

  // ================= TOOLTIP & STATE ACCESSORS =================
  function updateCanvasTooltip(x, y, charObj, roomObj) {
    const tip = $("canvas-tooltip");
    if (!tip) return;
    if (charObj) {
      hoveredCharId = charObj.id;
      const poseText = HRD.Character.POSE_LABELS[charObj.pose] || charObj.pose;
      tip.innerHTML = '<strong>' + esc(charObj.name) + '</strong><span>' + esc(charObj.roleTitle) + ' • ' + esc(poseText) + '</span>' +
        (charObj.kind === "employee" ? '<br><span>Mood ' + Math.round(charObj.mood) + '% • Energi ' + Math.round(charObj.energy) + '% • Prod ' + charObj.productivity + '%</span>' : '');
      tip.style.left = (x + 14) + "px";
      tip.style.top = (y + 14) + "px";
      tip.classList.remove("hidden");
      return;
    }
    hoveredCharId = null;
    if (roomObj && !roomObj.hiddenNav) {
      tip.innerHTML = '<strong>' + esc(roomObj.name) + '</strong><span>' + esc(roomObj.desc) + '</span>';
      tip.style.left = (x + 14) + "px";
      tip.style.top = (y + 14) + "px";
      tip.classList.remove("hidden");
    } else {
      tip.classList.add("hidden");
    }
  }

  function handleBackButton() {
    if (!$("system-backdrop").classList.contains("hidden")) { closeSystemModal(); return true; }
    if (!$("event-backdrop").classList.contains("hidden")) { closeEventModal(); return true; }
    if (!$("interview-backdrop").classList.contains("hidden")) { closeInterviewModal(); return true; }
    if (!$("panel-backdrop").classList.contains("hidden")) { closePanel(); return true; }
    if (!$("inspector-drawer").classList.contains("hidden")) { closeInspector(); return true; }
    if (!$("tutorial-card").classList.contains("hidden")) { finishTutorial(); return true; }
    return false;
  }
  window.__hrdHandleBack = handleBackButton;

  return {
    init: init,
    handleBackButton: handleBackButton,
    toast: toast,
    updateHUD: updateHUD,
    setSpeed: setSpeed,
    openPanel: openPanel,
    closePanel: closePanel,
    openInterviewModal: openInterviewModal,
    openDramaModal: openDramaModal,
    openCrisisModal: openCrisisModal,
    openLateHearingModal: openLateHearingModal,
    openProbationModal: openProbationModal,
    openUnionDemandModal: openUnionDemandModal,
    openSeasonalEventModal: openSeasonalEventModal,
    openSocialEventModal: openSocialEventModal,
    openInboxModal: openInboxModal,
    openBranchDocModal: openBranchDocModal,
    closeAllModals: closeAllModals,
    selectCharacter: selectCharacter,
    getSelectedCharId: function () { return selectedCharId; },
    getHoveredCharId: function () { return hoveredCharId; },
    updateCanvasTooltip: updateCanvasTooltip
  };
})();
