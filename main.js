/* ==========================================================================
   MAIN.JS — Bootstrap, Main Loop, Mouse & Android Touch Controls (Drag/Tap/Pinch)
   ========================================================================== */
window.HRD = window.HRD || {};

(function () {
  let lastTs = 0;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;

  // Touch state for Android WebView / mobile browsers
  let touchActive = false;
  let touchMoved = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let lastTouchX = 0;
  let lastTouchY = 0;
  let isPinching = false;
  let lastPinchDist = 0;
  let lastPinchMidX = 0;
  let lastPinchMidY = 0;

  const keysDown = new Set();

  function boot() {
    const savedAudio = HRD.Storage.loadAudioSettings();
    if (savedAudio) HRD.Audio.setSettings(savedAudio);

    const canvas = document.getElementById("office-canvas");
    HRD.Renderer.init(canvas);
    HRD.UI.init();
    bindCanvasInputs(canvas);
    bindKeyboard();

    window.addEventListener("resize", function () {
      HRD.Renderer.resize();
    });
    window.addEventListener("orientationchange", function () {
      setTimeout(function () {
        HRD.Renderer.resize();
        HRD.Renderer.resetCamera(false);
      }, 200);
    });

    // Save automatically when Android app moves to background
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        const st = HRD.Systems.getState();
        if (st) HRD.Storage.autoSave(st);
      }
    });

    requestAnimationFrame(gameLoop);
  }

  function handleCanvasTap(clientX, clientY) {
    if (!HRD.Systems.getState()) return;
    const hitBadge = HRD.Renderer.hitTestBadge(clientX, clientY);
    if (hitBadge) {
      HRD.Audio.playClick();
      if (hitBadge.type === "interview") {
        HRD.UI.openInterviewModal(hitBadge.char.id);
      } else if (hitBadge.type === "late_hearing") {
        HRD.UI.openLateHearingModal(hitBadge.char.id);
      } else if (hitBadge.type === "probation") {
        HRD.UI.openProbationModal(hitBadge.char.id);
      } else if (hitBadge.type === "vip_crisis") {
        HRD.UI.openCrisisModal();
      } else if (hitBadge.type === "vip_union") {
        HRD.UI.openUnionDemandModal();
      } else if (hitBadge.type && hitBadge.type.indexOf("vip_") === 0) {
        HRD.UI.selectCharacter(hitBadge.char.id);
      } else if (hitBadge.type === "drama") {
        HRD.UI.openDramaModal();
      } else if (hitBadge.type === "leave" || hitBadge.type === "branch_issue") {
        HRD.UI.selectCharacter(hitBadge.char.id);
      }
      return;
    }
    const hitChar = HRD.Renderer.hitTestCharacter(clientX, clientY);
    if (hitChar) {
      HRD.Audio.playClick();
      HRD.UI.selectCharacter(hitChar.id);
    } else {
      HRD.UI.selectCharacter(null);
    }
  }

  function bindCanvasInputs(canvas) {
    // --- Mouse Controls (PC / Chrome) ---
    canvas.addEventListener("mousedown", function (e) {
      HRD.Audio.initOnGesture();
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.classList.add("dragging");
    });

    window.addEventListener("mousemove", function (e) {
      const st = HRD.Systems.getState();
      if (!st) return;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        HRD.Renderer.panBy(dx, dy);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        HRD.UI.updateCanvasTooltip(0, 0, null, null);
        return;
      }

      if (e.target === canvas) {
        const hitBadge = HRD.Renderer.hitTestBadge(e.clientX, e.clientY);
        const hitChar = hitBadge ? hitBadge.char : HRD.Renderer.hitTestCharacter(e.clientX, e.clientY);
        const hitRoom = hitChar ? null : HRD.Renderer.hitTestRoom(e.clientX, e.clientY);
        canvas.classList.toggle("pointer", !!(hitBadge || hitChar));
        HRD.UI.updateCanvasTooltip(e.clientX, e.clientY, hitChar, hitRoom);
      } else {
        HRD.UI.updateCanvasTooltip(0, 0, null, null);
      }
    });

    window.addEventListener("mouseup", function (e) {
      if (!isDragging) return;
      isDragging = false;
      canvas.classList.remove("dragging");
      if (!dragMoved && e.target === canvas) {
        handleCanvasTap(e.clientX, e.clientY);
      }
    });

    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      HRD.Renderer.zoomBy(factor);
    }, { passive: false });

    // --- Touch Controls (Android APK / Mobile Web) ---
    canvas.addEventListener("touchstart", function (e) {
      HRD.Audio.initOnGesture();
      if (e.touches.length === 1) {
        const t = e.touches[0];
        touchActive = true;
        touchMoved = false;
        isPinching = false;
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
      } else if (e.touches.length === 2) {
        isPinching = true;
        touchMoved = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        lastPinchMidX = (t0.clientX + t1.clientX) * 0.5;
        lastPinchMidY = (t0.clientY + t1.clientY) * 0.5;
      }
      HRD.UI.updateCanvasTooltip(0, 0, null, null);
      e.preventDefault();
    }, { passive: false });

    canvas.addEventListener("touchmove", function (e) {
      if (!HRD.Systems.getState()) return;
      e.preventDefault();
      if (e.touches.length === 1 && touchActive && !isPinching) {
        const t = e.touches[0];
        const dx = t.clientX - lastTouchX;
        const dy = t.clientY - lastTouchY;
        if (Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY) > 10) {
          touchMoved = true;
        }
        HRD.Renderer.panBy(dx, dy);
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
      } else if (e.touches.length === 2) {
        isPinching = true;
        touchMoved = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const midX = (t0.clientX + t1.clientX) * 0.5;
        const midY = (t0.clientY + t1.clientY) * 0.5;
        if (lastPinchDist > 12 && dist > 12) {
          const ratio = Math.max(0.84, Math.min(1.18, dist / lastPinchDist));
          HRD.Renderer.zoomBy(ratio);
        }
        HRD.Renderer.panBy(midX - lastPinchMidX, midY - lastPinchMidY);
        lastPinchDist = dist;
        lastPinchMidX = midX;
        lastPinchMidY = midY;
      }
    }, { passive: false });

    canvas.addEventListener("touchend", function (e) {
      if (e.touches.length === 0) {
        if (touchActive && !isPinching && !touchMoved && e.changedTouches && e.changedTouches[0]) {
          const t = e.changedTouches[0];
          handleCanvasTap(t.clientX, t.clientY);
        }
        touchActive = false;
        isPinching = false;
      } else if (e.touches.length === 1) {
        const t = e.touches[0];
        isPinching = false;
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
      }
    }, { passive: false });

    canvas.addEventListener("touchcancel", function () {
      touchActive = false;
      isPinching = false;
    }, { passive: false });
  }

  function bindKeyboard() {
    window.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) {
        return;
      }
      keysDown.add(e.key.toLowerCase());

      if (e.key === "Escape") {
        HRD.UI.closeAllModals();
      } else if (e.code === "Space") {
        const st = HRD.Systems.getState();
        if (st && document.getElementById("main-menu").classList.contains("hidden")) {
          e.preventDefault();
          HRD.UI.setSpeed(st.speed === 0 ? 1 : 0);
        }
      }
    });

    window.addEventListener("keyup", function (e) {
      keysDown.delete(e.key.toLowerCase());
    });
  }

  function handleCameraKeys(dt) {
    const panSpd = 460 * dt;
    let dx = 0;
    let dy = 0;
    if (keysDown.has("w") || keysDown.has("arrowup")) dy += panSpd;
    if (keysDown.has("s") || keysDown.has("arrowdown")) dy -= panSpd;
    if (keysDown.has("a") || keysDown.has("arrowleft")) dx += panSpd;
    if (keysDown.has("d") || keysDown.has("arrowright")) dx -= panSpd;
    if (dx !== 0 || dy !== 0) HRD.Renderer.panBy(dx, dy);
  }

  function gameLoop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    const st = HRD.Systems.getState();
    if (st && document.getElementById("main-menu").classList.contains("hidden")) {
      handleCameraKeys(dt);
      HRD.Systems.tick(dt);
      HRD.Renderer.render(st, dt, HRD.UI.getSelectedCharId(), HRD.UI.getHoveredCharId());
    }

    requestAnimationFrame(gameLoop);
  }

  if (document.readyState === "loading") { window.addEventListener("DOMContentLoaded", boot); } else { boot(); }
})();
