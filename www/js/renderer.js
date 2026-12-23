/* ==========================================================================
   RENDERER.JS (v1.4.0) — 2.5D Isometric Hybrid Visual Engine
   Combines true isometric architecture (textured floors, AO wall shadows,
   volumetric sunbeams, cutaway glass partitions, upgrade-reactive rooms,
   live wall clock & company signage) with richly shaded 2.5D stylized
   articulated characters, world-space clickable badges, & particle FX.
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Renderer = (function () {
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = Math.min(typeof r === "number" ? r : 0, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  let canvas = null;
  let ctx = null;
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let timeSec = 0;

  const cam = {
    x: 0,
    y: 40,
    zoom: 0.92,
    targetX: 0,
    targetY: 40,
    targetZoom: 0.92,
    lerping: false
  };

  let charHitboxes = [];
  let badgeHitboxes = [];
  const floatingTexts = [];
  const confettiParticles = [];

  function shadeHex(hex, percent) {
    const clean = String(hex || "#888888").replace("#", "");
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const amt = Math.round(2.55 * percent);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    resize();
    resetCamera(true);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
  }

  function gridToIso(gx, gy, gz) {
    const tw = HRD.CONFIG.TILE_W;
    const th = HRD.CONFIG.TILE_H;
    const ix = (gx - gy) * (tw * 0.5);
    const iy = (gx + gy) * (th * 0.5) - (gz || 0);
    return { x: ix, y: iy };
  }

  function gridToScreen(gx, gy, gz) {
    const iso = gridToIso(gx, gy, gz);
    return {
      x: width * 0.5 + (iso.x + cam.x) * cam.zoom,
      y: height * 0.5 + (iso.y + cam.y) * cam.zoom
    };
  }

  function screenToGrid(sx, sy) {
    const ix = (sx - width * 0.5) / cam.zoom - cam.x;
    const iy = (sy - height * 0.5) / cam.zoom - cam.y;
    const tw = HRD.CONFIG.TILE_W * 0.5;
    const th = HRD.CONFIG.TILE_H * 0.5;
    const gx = (ix / tw + iy / th) * 0.5;
    const gy = (iy / th - ix / tw) * 0.5;
    return { x: gx, y: gy };
  }

  function resetCamera(instant) {
    const centerIso = gridToIso(HRD.CONFIG.GRID_COLS * 0.48, HRD.CONFIG.GRID_ROWS * 0.52, 0);
    const minFit = width < 960 ? 0.44 : 0.66;
    const fitZoom = Math.max(minFit, Math.min(1.06, Math.min(width / 1580, height / 880)));
    cam.targetX = -centerIso.x;
    cam.targetY = -centerIso.y + 18;
    cam.targetZoom = fitZoom;
    if (instant) {
      cam.x = cam.targetX;
      cam.y = cam.targetY;
      cam.zoom = cam.targetZoom;
      cam.lerping = false;
    } else {
      cam.lerping = true;
    }
  }

  function focusRoom(roomId) {
    const rm = HRD.CONFIG.ROOMS.find(function (r) { return r.id === roomId; });
    if (!rm) return;
    const cx = rm.x + rm.w * 0.5;
    const cy = rm.y + rm.h * 0.5;
    const iso = gridToIso(cx, cy, 0);
    cam.targetX = -iso.x;
    cam.targetY = -iso.y + 10;
    cam.targetZoom = Math.max(1.06, Math.min(1.36, cam.zoom < 1.06 ? 1.2 : cam.zoom));
    cam.lerping = true;
  }

  function focusGrid(gx, gy, zoomOpt) {
    const iso = gridToIso(gx, gy, 0);
    cam.targetX = -iso.x;
    cam.targetY = -iso.y + 10;
    if (zoomOpt) cam.targetZoom = zoomOpt;
    cam.lerping = true;
  }

  function panBy(dxScreen, dyScreen) {
    cam.lerping = false;
    cam.x += dxScreen / cam.zoom;
    cam.y += dyScreen / cam.zoom;
    cam.targetX = cam.x;
    cam.targetY = cam.y;
  }

  function zoomBy(factor) {
    cam.lerping = false;
    cam.zoom = Math.max(0.40, Math.min(2.1, cam.zoom * factor));
    cam.targetZoom = cam.zoom;
  }

  function spawnFloatingText(gx, gy, text, color) {
    floatingTexts.push({ gx: gx, gy: gy, text: text, color: color || "#6CD3B8", age: 0, life: 2.3 });
    if (floatingTexts.length > 24) floatingTexts.shift();
  }

  function spawnConfetti(gx, gy, count) {
    const colors = ["#E4B963", "#2F6F73", "#7D9B84", "#F6F1E7", "#E07A5F", "#4B9196"];
    const p = gridToIso(gx, gy, 34);
    const n = count || 18;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 68;
      confettiParticles.push({
        x: p.x + (Math.random() - 0.5) * 16,
        y: p.y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: -45 - Math.random() * 60,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 10,
        size: 3 + Math.random() * 3,
        color: colors[i % colors.length],
        age: 0,
        life: 1.4 + Math.random() * 0.7
      });
    }
    if (confettiParticles.length > 160) confettiParticles.splice(0, confettiParticles.length - 160);
  }

  function drawIsoTile(gx, gy, fill, stroke, floorType) {
    const tw = HRD.CONFIG.TILE_W * 0.5;
    const th = HRD.CONFIG.TILE_H * 0.5;
    const p = gridToIso(gx, gy, 0);

    ctx.beginPath();
    ctx.moveTo(p.x, p.y - th);
    ctx.lineTo(p.x + tw, p.y);
    ctx.lineTo(p.x, p.y + th);
    ctx.lineTo(p.x - tw, p.y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    if (floorType === "wood_warm" || floorType === "cream_wood" || floorType === "expansion_unlocked") {
      ctx.strokeStyle = "rgba(110, 74, 38, 0.11)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(p.x - tw * 0.5, p.y - th * 0.5);
      ctx.lineTo(p.x + tw * 0.5, p.y + th * 0.5);
      ctx.stroke();
    } else if (floorType === "marble_cream") {
      if ((gx * 3 + gy * 5) % 4 === 0) {
        ctx.strokeStyle = "rgba(182, 165, 138, 0.28)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x - tw * 0.35, p.y - th * 0.1);
        ctx.quadraticCurveTo(p.x, p.y + th * 0.18, p.x + tw * 0.42, p.y - th * 0.15);
        ctx.stroke();
      }
    } else if (floorType === "carpet_navy" || floorType === "sage_carpet" || floorType === "sage_lounge") {
      if ((gx + gy) % 2 === 0) {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }
    }

    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
  }

  function drawIsoRug(x, y, w, h, mainCol, borderCol) {
    const pN = gridToIso(x - 0.35, y - 0.35, 1);
    const pE = gridToIso(x + w - 0.65, y - 0.35, 1);
    const pS = gridToIso(x + w - 0.65, y + h - 0.65, 1);
    const pW = gridToIso(x - 0.35, y + h - 0.65, 1);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pN.x, pN.y);
    ctx.lineTo(pE.x, pE.y);
    ctx.lineTo(pS.x, pS.y);
    ctx.lineTo(pW.x, pW.y);
    ctx.closePath();
    ctx.fillStyle = mainCol;
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawIsoBox(gx, gy, wTiles, hTiles, heightPx, colTop, colLeft, colRight, zBase, castShadow) {
    const z = zBase || 0;
    const x0 = gx - 0.44;
    const y0 = gy - 0.44;
    const x1 = gx + wTiles - 0.56;
    const y1 = gy + hTiles - 0.56;

    const pN = gridToIso(x0, y0, z);
    const pE = gridToIso(x1, y0, z);
    const pS = gridToIso(x1, y1, z);
    const pW = gridToIso(x0, y1, z);

    if (castShadow !== false && z === 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pW.x - 3, pW.y + 3);
      ctx.lineTo(pS.x + 2, pS.y + 5);
      ctx.lineTo(pE.x + 6, pE.y + 3);
      ctx.lineTo(pN.x + 2, pN.y + 1);
      ctx.closePath();
      ctx.fillStyle = "rgba(15, 25, 44, 0.20)";
      ctx.fill();
      ctx.restore();
    }

    const gradL = ctx.createLinearGradient(pW.x, pW.y - heightPx, pW.x, pW.y);
    gradL.addColorStop(0, colLeft);
    gradL.addColorStop(1, shadeHex(colLeft, -10));
    ctx.beginPath();
    ctx.moveTo(pW.x, pW.y);
    ctx.lineTo(pS.x, pS.y);
    ctx.lineTo(pS.x, pS.y - heightPx);
    ctx.lineTo(pW.x, pW.y - heightPx);
    ctx.closePath();
    ctx.fillStyle = gradL;
    ctx.fill();

    const gradR = ctx.createLinearGradient(pS.x, pS.y - heightPx, pS.x, pS.y);
    gradR.addColorStop(0, colRight);
    gradR.addColorStop(1, shadeHex(colRight, -12));
    ctx.beginPath();
    ctx.moveTo(pS.x, pS.y);
    ctx.lineTo(pE.x, pE.y);
    ctx.lineTo(pE.x, pE.y - heightPx);
    ctx.lineTo(pS.x, pS.y - heightPx);
    ctx.closePath();
    ctx.fillStyle = gradR;
    ctx.fill();

    const gradT = ctx.createLinearGradient(pN.x, pN.y - heightPx, pS.x, pS.y - heightPx);
    gradT.addColorStop(0, shadeHex(colTop, 6));
    gradT.addColorStop(1, colTop);
    ctx.beginPath();
    ctx.moveTo(pN.x, pN.y - heightPx);
    ctx.lineTo(pE.x, pE.y - heightPx);
    ctx.lineTo(pS.x, pS.y - heightPx);
    ctx.lineTo(pW.x, pW.y - heightPx);
    ctx.closePath();
    ctx.fillStyle = gradT;
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pW.x, pW.y - heightPx);
    ctx.lineTo(pN.x, pN.y - heightPx);
    ctx.lineTo(pE.x, pE.y - heightPx);
    ctx.stroke();

    ctx.strokeStyle = "rgba(22, 34, 58, 0.42)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(pW.x, pW.y - heightPx);
    ctx.lineTo(pS.x, pS.y - heightPx);
    ctx.lineTo(pE.x, pE.y - heightPx);
    ctx.moveTo(pS.x, pS.y - heightPx);
    ctx.lineTo(pS.x, pS.y);
    ctx.stroke();

    // Crisp outer silhouette ink border for cel-shaded polish
    ctx.strokeStyle = "rgba(20, 32, 56, 0.58)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pW.x, pW.y);
    ctx.lineTo(pW.x, pW.y - heightPx);
    ctx.lineTo(pN.x, pN.y - heightPx);
    ctx.lineTo(pE.x, pE.y - heightPx);
    ctx.lineTo(pE.x, pE.y);
    ctx.lineTo(pS.x, pS.y);
    ctx.closePath();
    ctx.stroke();

    return { topCenter: { x: (pN.x + pS.x) * 0.5, y: (pN.y + pS.y) * 0.5 - heightPx }, pN: pN, pE: pE, pS: pS, pW: pW };
  }

  function getTheme(state) {
    if (HRD.Systems && HRD.Systems.getViewTheme) {
      return HRD.Systems.getViewTheme();
    }
    return HRD.CONFIG.BRANCH_THEMES.hq;
  }

  function getFloorColor(floorType, gx, gy, stage, theme) {
    const t = theme || HRD.CONFIG.BRANCH_THEMES.hq;
    const fMap = t.floors || HRD.CONFIG.BRANCH_THEMES.hq.floors;
    const pair = (floorType === "expansion_zone" && stage >= 2) ? fMap.expansion_unlocked : (fMap[floorType] || ["#EAE1D1", "#E2D7C5"]);
    return ((gx + gy) % 2 === 0) ? pair[0] : pair[1];
  }

  function drawReceptionEntranceDoor(state, theme) {
    const p1 = gridToIso(1.45, 17.5, 0);
    const p2 = gridToIso(2.55, 17.5, 0);
    const pMat = gridToIso(2.0, 17.1, 1);
    const isClosing = state.dayPhase === "closing";
    const isArriving = state.dayPhase === "arriving";
    const doorH = 26;

    ctx.save();
    // Welcome floor mat inside Reception leading to front door
    const mN = gridToIso(1.5, 16.65, 1);
    const mE = gridToIso(2.5, 16.65, 1);
    const mS = gridToIso(2.5, 17.44, 1);
    const mW = gridToIso(1.5, 17.44, 1);
    ctx.beginPath();
    ctx.moveTo(mN.x, mN.y); ctx.lineTo(mE.x, mE.y); ctx.lineTo(mS.x, mS.y); ctx.lineTo(mW.x, mW.y);
    ctx.closePath();
    ctx.fillStyle = isClosing ? "#7A3B2E" : (theme.signBg || "#1B2A4A");
    ctx.fill();
    ctx.strokeStyle = "#E4B963";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cutaway glass double door frame at entrance (2, 17)
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x, p2.y - doorH); ctx.lineTo(p1.x, p1.y - doorH);
    ctx.closePath();
    ctx.fillStyle = isClosing ? "rgba(255, 198, 128, 0.24)" : "rgba(155, 224, 232, 0.24)";
    ctx.fill();
    ctx.strokeStyle = "#162034";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const mx = (p1.x + p2.x) * 0.5, my = (p1.y + p2.y) * 0.5;
    ctx.strokeStyle = "#162034";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mx, my); ctx.lineTo(mx, my - doorH);
    ctx.stroke();
    ctx.fillStyle = "#E4B963";
    ctx.fillRect(mx - 5.5, my - 15, 2.8, 6.2);
    ctx.fillRect(mx + 2.7, my - 15, 2.8, 6.2);

    // Status plaque floating cleanly beneath doorway edge
    const lbl = isClosing ? "PULANG 17:00" : (isArriving ? "PAGI • BUKA" : "PINTU UTAMA");
    const statusCol = isClosing ? "#E07A5F" : "#5EC17E";
    ctx.font = "800 8.5px Segoe UI, sans-serif";
    const tw = ctx.measureText(lbl).width + 18;
    ctx.fillStyle = "rgba(18, 28, 48, 0.92)";
    ctx.beginPath();
    ctx.roundRect(mx - tw * 0.5, my + 8, tw, 15, 5);
    ctx.fill();
    ctx.strokeStyle = statusCol;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = statusCol;
    ctx.beginPath(); ctx.arc(mx - tw * 0.5 + 7, my + 15.5, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(lbl, mx - tw * 0.5 + 12, my + 15.5);

    ctx.fillStyle = "rgba(246, 241, 231, 0.78)";
    ctx.font = "700 7.5px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isClosing ? "▼ KELUAR" : "▲ MASUK", pMat.x, pMat.y - 2);
    ctx.restore();
  }

  function drawBranchAccentDecor(theme, wallH) {
    const dec = theme.accentDecor;
    if (!dec || dec === "classic_hq") return;

    const pm = gridToIso(16.2, -0.45, wallH * 0.54);
    ctx.save();
    if (dec === "coastal_sby") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#2F5070"; ctx.strokeStyle = "#E6B478"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-22, -13, 44, 24, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#9CD9E8"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(0, -8, 15, 0); ctx.stroke();
      ctx.fillStyle = "#F6C978";
      ctx.beginPath(); ctx.arc(-14, 2, 2.3, 0, Math.PI * 2); ctx.arc(15, 0, 2.3, 0, Math.PI * 2); ctx.fill();
    } else if (dec === "botanical_bdg") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#F6F2E9"; ctx.strokeStyle = "#7A5D44"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-22, -14, 44, 25, 3); ctx.fill(); ctx.stroke();
      const notes = [[-16, -9, "#F7DC6F"], [-6, -9, "#A3E4D7"], [4, -9, "#F5B7B1"], [-14, 1, "#AED6F1"], [-4, 1, "#FAD7A0"], [6, 1, "#D2B4DE"]];
      notes.forEach(function (n) { ctx.fillStyle = n[2]; ctx.fillRect(n[0], n[1], 7.5, 7); });
    } else if (dec === "maritime_mks") {
      ctx.translate(pm.x, pm.y);
      ctx.fillStyle = "#125E6D"; ctx.strokeStyle = "#F0C978"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F0C978";
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(3, 0); ctx.lineTo(0, 10); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10, 0); ctx.lineTo(0, 3); ctx.lineTo(10, 0); ctx.lineTo(0, -3); ctx.closePath(); ctx.fill();
    } else if (dec === "industrial_bpn") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#1B2028"; ctx.strokeStyle = "#F0A83C"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-24, -14, 48, 25, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F0A83C";
      for (let i = -18; i < 18; i += 9) ctx.fillRect(i, 4, 5, 4);
      ctx.strokeStyle = "#6CD3B8"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-4, -9); ctx.lineTo(8, -4); ctx.lineTo(17, -10); ctx.stroke();
    } else if (dec === "tech_jkt") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#0F172A"; ctx.strokeStyle = "#4FD1C5"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-24, -14, 48, 25, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4FD1C5"; ctx.fillRect(-17, -3, 6, 9);
      ctx.fillStyle = "#38BDF8"; ctx.fillRect(-7, -8, 6, 14);
      ctx.fillStyle = "#A78BFA"; ctx.fillRect(3, -11, 6, 17);
      ctx.fillStyle = "#6EE7B7"; ctx.fillRect(13, -6, 6, 12);
    } else if (dec === "heritage_mdn") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#1F4D3A"; ctx.strokeStyle = "#E4B963"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-22, -14, 44, 25, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#E4B963";
      ctx.beginPath(); ctx.arc(0, -1, 7, Math.PI, 0); ctx.lineTo(7, 7); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill();
    } else if (dec === "batik_smg") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#5D2523"; ctx.strokeStyle = "#E0B472"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-22, -14, 44, 25, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#E0B472";
      for (let bx = -12; bx <= 12; bx += 12) {
        ctx.beginPath(); ctx.moveTo(bx, -8); ctx.lineTo(bx + 5, -1); ctx.lineTo(bx, 6); ctx.lineTo(bx - 5, -1); ctx.closePath(); ctx.fill();
      }
    } else if (dec === "tropical_bali") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#F5ECDC"; ctx.strokeStyle = "#8B5A2B"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-22, -14, 44, 25, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F2B65A"; ctx.beginPath(); ctx.arc(0, -2, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4B8673";
      ctx.beginPath(); ctx.ellipse(-11, 4, 6, 3, -0.4, 0, Math.PI * 2); ctx.ellipse(11, 4, 6, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (dec === "sunset_lombok") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#F2A56B"; ctx.strokeStyle = "#1F426E"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-23, -14, 46, 25, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFF0B8"; ctx.beginPath(); ctx.arc(6, -6, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#234B7C";
      ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-7, -5); ctx.lineTo(6, 5); ctx.lineTo(15, -2); ctx.lineTo(22, 10); ctx.closePath(); ctx.fill();
    } else if (dec === "energy_papua") {
      ctx.translate(pm.x, pm.y); ctx.transform(1, 0.5, 0, 1, 0, 0);
      ctx.fillStyle = "#16241E"; ctx.strokeStyle = "#E8B948"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-24, -14, 48, 25, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#E8B948"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-17, 5); ctx.lineTo(-8, -7); ctx.lineTo(0, 1); ctx.lineTo(9, -9); ctx.lineTo(18, 4); ctx.stroke();
      ctx.fillStyle = "#6CD3B8"; ctx.fillRect(-16, 7, 32, 2);
    }
    ctx.restore();
  }

  function drawRoomDecorations(state) {
    const decs = (state && Array.isArray(state.roomDecors)) ? state.roomDecors : [];
    if (decs.length === 0) return;

    // 1. Arcade Corner in Rest Area (16.2, 12.6)
    if (decs.indexOf("decor_arcade") !== -1) {
      const box = drawIsoBox(16.1, 12.6, 0.9, 0.9, 34, "#2A334E", "#1A2238", "#3B2854", 0, true);
      const tc = box.topCenter;
      ctx.save();
      ctx.fillStyle = "#4FD1C5";
      ctx.fillRect(tc.x - 8, tc.y + 4, 16, 11);
      ctx.fillStyle = Math.sin(timeSec * 5) > 0 ? "#F4CE74" : "#E07A5F";
      ctx.fillRect(tc.x - 5, tc.y + 7, 4, 4);
      ctx.fillStyle = "#E07A5F";
      ctx.beginPath(); ctx.arc(tc.x - 4, tc.y + 19, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5EC17E";
      ctx.beginPath(); ctx.arc(tc.x + 3, tc.y + 19, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 2. Tropical Aquarium in Reception & Lobby (4.2, 13.4)
    if (decs.indexOf("decor_aquarium") !== -1) {
      const box = drawIsoBox(4.2, 13.4, 1.1, 0.7, 28, "#7CCEE0", "#2A8CA6", "#1D6D85", 0, true);
      const tc = box.topCenter;
      ctx.save();
      ctx.fillStyle = "rgba(180, 245, 255, 0.45)";
      ctx.fillRect(tc.x - 14, tc.y + 3, 28, 13);
      const fishX = Math.sin(timeSec * 2.2) * 8;
      ctx.fillStyle = "#F4A261";
      ctx.beginPath(); ctx.ellipse(tc.x + fishX, tc.y + 9, 3.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFE066";
      ctx.beginPath(); ctx.ellipse(tc.x - fishX * 0.7, tc.y + 12, 2.4, 1.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Executive Trophy Case in Director Office (4.4, 0.4)
    if (decs.indexOf("decor_trophy_case") !== -1) {
      const box = drawIsoBox(4.4, 0.4, 0.9, 0.8, 36, "#E6D4B8", "#6B4A2B", "#52361D", 0, true);
      const tc = box.topCenter;
      const tCount = Math.min(4, Math.max(1, (state.completedTenders || []).length));
      ctx.save();
      ctx.fillStyle = "rgba(195, 234, 245, 0.42)";
      ctx.fillRect(tc.x - 10, tc.y + 4, 20, 18);
      for (let i = 0; i < tCount; i++) {
        ctx.fillStyle = "#F4CE74";
        ctx.fillRect(tc.x - 8 + i * 5, tc.y + 12, 3.5, 6);
        ctx.fillStyle = "#FFF5C0";
        ctx.fillRect(tc.x - 7.5 + i * 5, tc.y + 10, 2.5, 2.5);
      }
      ctx.restore();
    }

    // 4. Zen Bamboo & Stone Garden in Work Area (11.1, 12.1)
    if (decs.indexOf("decor_zen_garden") !== -1) {
      const box = drawIsoBox(11.1, 12.1, 0.9, 0.8, 9, "#E5DEC9", "#A69882", "#8C7E69", 0, true);
      const tc = box.topCenter;
      ctx.save();
      ctx.strokeStyle = "#4A8B5C";
      ctx.lineWidth = 2.4;
      [-4, 0, 4].forEach(function (dx, idx) {
        ctx.beginPath();
        ctx.moveTo(tc.x + dx, tc.y);
        ctx.lineTo(tc.x + dx, tc.y - 16 - idx * 3);
        ctx.stroke();
      });
      ctx.fillStyle = "#6FB87E";
      ctx.beginPath(); ctx.arc(tc.x, tc.y - 20, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 5. Neon Cafe Bar Sign in Pantry (15.2, 7.4)
    if (decs.indexOf("decor_neon_cafe") !== -1) {
      const p = gridToIso(15.2, 7.35, 34);
      ctx.save();
      ctx.shadowColor = "rgba(255, 198, 108, 0.8)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#1E2235";
      ctx.strokeStyle = "#F4B860";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(p.x - 22, p.y - 9, 44, 16, 5); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#FFE5A8";
      ctx.font = "800 8px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("☕ CAFÉ", p.x, p.y - 1);
      ctx.restore();
    }
  }

  function drawFloorAndWalls(state) {
    const activeBr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
    const theme = getTheme(state);
    const stage = activeBr ? Math.max(2, activeBr.targetHeadcount > 6 ? 3 : 2) : (state.stage || 1);
    const cols = HRD.CONFIG.GRID_COLS;
    const rows = HRD.CONFIG.GRID_ROWS;
    const hour = (state.timeMinutes || 480) / 60;
    const hasLobbyUp = state.upgrades && state.upgrades.indexOf("glass_lobby") !== -1;
    const hasHrisUp = activeBr ? (activeBr.upgrades && activeBr.upgrades.indexOf("br_hris") !== -1) : (state.upgrades && state.upgrades.indexOf("smart_hr_archive") !== -1);
    const hasLoungeUp = state.upgrades && state.upgrades.indexOf("acoustic_lounge") !== -1;

    const pTop = gridToIso(-0.5, -0.5, 0);
    const pRight = gridToIso(cols - 0.5, -0.5, 0);
    const pBot = gridToIso(cols - 0.5, rows - 0.5, 0);
    const pLeft = gridToIso(-0.5, rows - 0.5, 0);
    const slabH = 26;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pLeft.x - 10, pLeft.y + slabH + 16);
    ctx.lineTo(pBot.x, pBot.y + slabH + 24);
    ctx.lineTo(pRight.x + 10, pRight.y + slabH + 16);
    ctx.lineTo(pTop.x, pTop.y + slabH + 4);
    ctx.closePath();
    ctx.fillStyle = "rgba(6, 12, 24, 0.44)";
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pBot.x, pBot.y);
    ctx.lineTo(pBot.x, pBot.y + slabH);
    ctx.lineTo(pLeft.x, pLeft.y + slabH);
    ctx.closePath();
    ctx.fillStyle = theme.slabLeft;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pRight.x, pRight.y + slabH);
    ctx.lineTo(pBot.x, pBot.y + slabH);
    ctx.closePath();
    ctx.fillStyle = theme.slabRight;
    ctx.fill();

    ctx.strokeStyle = theme.slabAccent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y + 4);
    ctx.lineTo(pBot.x, pBot.y + 4);
    ctx.lineTo(pRight.x, pRight.y + 4);
    ctx.stroke();

    HRD.CONFIG.ROOMS.forEach(function (rm) {
      const fType = (rm.floor === "expansion_zone" && stage >= 2) ? "expansion_unlocked" : rm.floor;
      for (let y = rm.y; y < rm.y + rm.h; y++) {
        for (let x = rm.x; x < rm.x + rm.w; x++) {
          const fill = getFloorColor(rm.floor, x, y, stage, theme);
          const stroke = rm.floor === "expansion_zone" && stage < 2 ? "rgba(27,42,74,0.14)" : "rgba(27,42,74,0.05)";
          drawIsoTile(x, y, fill, stroke, fType);
        }
      }
    });

    // Area Rugs (Themed per city/branch)
    drawIsoRug(1, 1, 4, 4, theme.rugs[0][0], theme.rugs[0][1]);
    drawIsoRug(7, 1, 5, 4, theme.rugs[1][0], theme.rugs[1][1]);
    drawIsoRug(19, 1, 4, 4, theme.rugs[2][0], theme.rugs[2][1]);
    drawIsoRug(13, 13, 4, 4, hasLoungeUp ? "rgba(47, 111, 115, 0.25)" : theme.rugs[3][0], hasLoungeUp ? "rgba(212, 168, 87, 0.48)" : theme.rugs[3][1]);
    if (hasLobbyUp) {
      drawIsoRug(1, 14, 4, 3, "rgba(27, 42, 74, 0.14)", "rgba(212, 168, 87, 0.72)");
    }

    // Wall-to-Floor Ambient Occlusion
    drawWallFloorAO(-0.5, -0.5, cols - 0.5, -0.5, 0.75, true);
    drawWallFloorAO(-0.5, -0.5, -0.5, rows - 0.5, 0.75, false);

    if (stage < 2) {
      // Soft dark-glass overlay shading across locked expansion zone
      const eN = gridToIso(17.5, 6.5, 1);
      const eE = gridToIso(23.5, 6.5, 1);
      const eS = gridToIso(23.5, 17.5, 1);
      const eW = gridToIso(17.5, 17.5, 1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(eN.x, eN.y);
      ctx.lineTo(eE.x, eE.y);
      ctx.lineTo(eS.x, eS.y);
      ctx.lineTo(eW.x, eW.y);
      ctx.closePath();
      ctx.fillStyle = "rgba(19, 32, 58, 0.34)";
      ctx.fill();

      const pCenter = gridToIso(20.5, 12, 6);
      const cardGrad = ctx.createLinearGradient(pCenter.x - 102, pCenter.y - 36, pCenter.x + 102, pCenter.y + 36);
      cardGrad.addColorStop(0, "rgba(24, 36, 62, 0.88)");
      cardGrad.addColorStop(1, "rgba(17, 26, 46, 0.82)");
      ctx.shadowColor = "rgba(10, 18, 34, 0.42)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = cardGrad;
      ctx.beginPath();
      ctx.roundRect(pCenter.x - 102, pCenter.y - 34, 204, 66, 12);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(228, 185, 99, 0.78)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = "#F7DF9C";
      ctx.font = "800 11.5px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🔒 AREA EKSPANSI KANTOR", pCenter.x, pCenter.y - 12);
      ctx.fillStyle = "#E6EDF6";
      ctx.font = "600 10px Segoe UI, sans-serif";
      ctx.fillText("+4 Meja • Marketing & Finance", pCenter.x, pCenter.y + 6);
      ctx.fillStyle = "#9CC7C9";
      ctx.font = "700 9.5px Segoe UI, sans-serif";
      ctx.fillText("Terbuka di Growing Office (Tahap 2)", pCenter.x, pCenter.y + 22);
      ctx.restore();
    }

    const wallH = 66;
    drawBackWallSegment(-0.5, -0.5, cols - 0.5, -0.5, wallH, theme.wallNorth, theme.wallTrimNorth, true, theme.baseboard);
    drawBackWallSegment(-0.5, -0.5, -0.5, rows - 0.5, wallH, theme.wallSouth, theme.wallTrimSouth, false, theme.baseboard);

    [2, 8, 15, 20.5].forEach(function (wx) {
      drawWallWindow(wx, -0.5, true, wallH, hour, theme);
      drawWindowSunbeam(wx, 0.2, true, hour);
    });
    [2.5, 9.5, 15].forEach(function (wy) {
      drawWallWindow(-0.5, wy, false, wallH, hour, theme);
      drawWindowSunbeam(0.2, wy, false, hour);
    });

    drawLiveWallClock(11.3, -0.45, wallH, state.timeMinutes || 480);
    drawCompanyWallSignage(-0.45, 14.8, wallH, activeBr ? activeBr.name : (state.companyName || "PT Nusantara Karya"), hasLobbyUp || !!activeBr, theme);
    drawDirectorWallDecor(4.3, -0.45, wallH, (state.completedMissions || []).length + (state.completedTenders || []).length);
    if (hasHrisUp) {
      drawHRISWallScreen(19.2, -0.45, wallH, state);
    }

    drawBranchAccentDecor(theme, wallH);
    drawInteriorPartitions(stage, theme);

    HRD.CONFIG.ROOMS.forEach(function (rm) {
      if (rm.hiddenNav) return;
      const cx = rm.x + rm.w * 0.5 - 0.4;
      const cy = rm.y + 0.35;
      const pos = gridToIso(cx, cy, 4);
      ctx.save();
      ctx.font = "700 10px Segoe UI, sans-serif";
      const tw = ctx.measureText(rm.name.toUpperCase()).width;
      ctx.fillStyle = "rgba(22, 34, 58, 0.74)";
      ctx.beginPath();
      ctx.roundRect(pos.x - tw * 0.5 - 8, pos.y - 9, tw + 16, 17, 5);
      ctx.fill();
      ctx.strokeStyle = "rgba(246, 241, 231, 0.18)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = "#F6F1E7";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(rm.name.toUpperCase(), pos.x, pos.y - 0.5);
      ctx.restore();
    });

    drawReceptionEntranceDoor(state, theme);
  }

  function drawWallFloorAO(x1, y1, x2, y2, depthTiles, isNorth) {
    const a = gridToIso(x1, y1, 0);
    const b = gridToIso(x2, y2, 0);
    const c = isNorth ? gridToIso(x2, y2 + depthTiles, 0) : gridToIso(x2 + depthTiles, y2, 0);
    const d = isNorth ? gridToIso(x1, y1 + depthTiles, 0) : gridToIso(x1 + depthTiles, y1, 0);
    const grad = ctx.createLinearGradient(a.x, a.y, d.x, d.y);
    grad.addColorStop(0, "rgba(18, 28, 48, 0.22)");
    grad.addColorStop(1, "rgba(18, 28, 48, 0)");
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawBackWallSegment(x1, y1, x2, y2, wallH, fillCol, trimCol, isNorth, baseboardCol) {
    const a = gridToIso(x1, y1, 0);
    const b = gridToIso(x2, y2, 0);
    const wg = ctx.createLinearGradient(a.x, a.y - wallH, a.x, a.y);
    wg.addColorStop(0, shadeHex(fillCol, 4));
    wg.addColorStop(1, shadeHex(fillCol, -7));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - wallH);
    ctx.lineTo(a.x, a.y - wallH);
    ctx.closePath();
    ctx.fillStyle = wg;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 20);
    ctx.lineTo(b.x, b.y - 20);
    ctx.strokeStyle = "rgba(140, 98, 57, 0.26)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - 8);
    ctx.lineTo(a.x, a.y - 8);
    ctx.closePath();
    ctx.fillStyle = baseboardCol || "#8C6239";
    ctx.fill();

    const dx = isNorth ? -5 : 5;
    const dy = -3;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - wallH);
    ctx.lineTo(b.x, b.y - wallH);
    ctx.lineTo(b.x + dx, b.y - wallH + dy);
    ctx.lineTo(a.x + dx, a.y - wallH + dy);
    ctx.closePath();
    ctx.fillStyle = trimCol;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y - wallH);
    ctx.lineTo(b.x, b.y - wallH);
    ctx.lineTo(b.x, b.y - wallH + 5);
    ctx.lineTo(a.x, a.y - wallH + 5);
    ctx.closePath();
    ctx.fillStyle = shadeHex(trimCol, 10);
    ctx.fill();
  }

  function drawWallWindow(gx, gy, isNorth, wallH, hour, theme) {
    const p1 = isNorth ? gridToIso(gx - 0.95, gy, 18) : gridToIso(gx, gy - 0.95, 18);
    const p2 = isNorth ? gridToIso(gx + 0.95, gy, 18) : gridToIso(gx, gy + 0.95, 18);
    const wh = wallH - 28;
    const isMorning = hour < 10.5;
    const isGolden = hour >= 15.5;
    const skyPair = isGolden ? theme.skyGolden : (isMorning ? theme.skyMorning : theme.skyDay);
    const skyTop = skyPair[0];
    const skyBot = skyPair[1];

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x, p2.y - wh);
    ctx.lineTo(p1.x, p1.y - wh);
    ctx.closePath();
    const grad = ctx.createLinearGradient(p1.x, p1.y - wh, p2.x, p2.y);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBot);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.beginPath();
    ctx.moveTo(p1.x + 8, p1.y - wh);
    ctx.lineTo(p1.x + 22, p1.y - wh);
    ctx.lineTo(p1.x + 6, p1.y);
    ctx.lineTo(p1.x - 8, p1.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x, p2.y - wh);
    ctx.lineTo(p1.x, p1.y - wh);
    ctx.closePath();
    ctx.strokeStyle = "#1B2A4A";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const midX = (p1.x + p2.x) * 0.5;
    const midY = (p1.y + p2.y) * 0.5;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(midX, midY - wh);
    ctx.stroke();
    ctx.restore();
  }

  function drawWindowSunbeam(gx, gy, isNorth, hour) {
    const isGolden = hour >= 15.5;
    const shift = ((hour - 8) / 9) * 1.1;
    const a = isNorth ? gridToIso(gx - 0.85, -0.45, 0) : gridToIso(-0.45, gy - 0.85, 0);
    const b = isNorth ? gridToIso(gx + 0.85, -0.45, 0) : gridToIso(-0.45, gy + 0.85, 0);
    const c = isNorth ? gridToIso(gx + 0.6 + shift, 2.1, 0) : gridToIso(2.1, gy + 0.6 + shift, 0);
    const d = isNorth ? gridToIso(gx - 1.0 + shift, 2.1, 0) : gridToIso(2.1, gy - 1.0 + shift, 0);

    const grad = ctx.createLinearGradient(a.x, a.y, d.x, d.y);
    if (isGolden) {
      grad.addColorStop(0, "rgba(255, 206, 130, 0.22)");
      grad.addColorStop(1, "rgba(255, 206, 130, 0)");
    } else {
      grad.addColorStop(0, "rgba(255, 250, 232, 0.17)");
      grad.addColorStop(1, "rgba(255, 250, 232, 0)");
    }
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawLiveWallClock(gx, gy, wallH, timeMinutes) {
    const p = gridToIso(gx, gy, wallH * 0.56);
    const hAngle = (((timeMinutes / 60) % 12) / 12) * Math.PI * 2 - Math.PI * 0.5;
    const mAngle = ((timeMinutes % 60) / 60) * Math.PI * 2 - Math.PI * 0.5;

    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#1B2A4A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#1B2A4A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(hAngle) * 5.2, p.y + Math.sin(hAngle) * 5.2);
    ctx.stroke();

    ctx.strokeStyle = "#2F6F73";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(mAngle) * 7.6, p.y + Math.sin(mAngle) * 7.6);
    ctx.stroke();

    ctx.fillStyle = "#C54B4B";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCompanyWallSignage(gx, gy, wallH, companyName, upgraded, theme) {
    const p = gridToIso(gx, gy, wallH * 0.55);
    const label = (companyName || "PT NUSANTARA").slice(0, 18).toUpperCase();
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.transform(1, -0.5, 0, 1, 0, 0);
    ctx.font = "800 8.5px Segoe UI, sans-serif";
    const w = Math.max(76, ctx.measureText(label).width + 18);

    if (upgraded) {
      ctx.shadowColor = "rgba(212, 168, 87, 0.55)";
      ctx.shadowBlur = 10;
    }
    const thm = theme || HRD.CONFIG.BRANCH_THEMES.hq;
    ctx.fillStyle = upgraded ? thm.signBgUp : thm.signBg;
    ctx.strokeStyle = upgraded ? thm.signBorderUp : thm.signBorder;
    ctx.lineWidth = upgraded ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -11, w, 21, 4);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = thm.signText || (upgraded ? "#F8E3AE" : "#F6F1E7");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, -0.5);
    ctx.restore();
  }

  function drawDirectorWallDecor(gx, gy, wallH, trophiesCount) {
    const p = gridToIso(gx, gy, wallH * 0.54);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = "#8C6239";
    ctx.fillRect(-18, -14, 36, 22);
    ctx.fillStyle = "#F6F1E7";
    ctx.fillRect(-15, -11, 30, 16);
    ctx.fillStyle = "#2F6F73";
    ctx.fillRect(-12, -8, 12, 10);
    ctx.fillStyle = "#D4A857";
    ctx.beginPath();
    ctx.arc(6, -3, 5, 0, Math.PI * 2);
    ctx.fill();

    if (trophiesCount > 0) {
      ctx.fillStyle = "#7C5230";
      ctx.fillRect(-16, 12, 32, 3);
      const shown = Math.min(4, trophiesCount);
      for (let i = 0; i < shown; i++) {
        const tx = -11 + i * 7.5;
        ctx.fillStyle = "#E4B963";
        ctx.fillRect(tx, 6, 4.5, 6);
        ctx.fillStyle = "#FFF2C2";
        ctx.fillRect(tx + 1, 7, 1.5, 3);
      }
    }
    ctx.restore();
  }

  function drawHRISWallScreen(gx, gy, wallH, state) {
    const p = gridToIso(gx, gy, wallH * 0.55);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = "#16243D";
    ctx.strokeStyle = "#4B9196";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-22, -14, 44, 24, 3);
    ctx.fill();
    ctx.stroke();

    const prodH = Math.max(3, ((state.avgProductivity || 70) / 100) * 14);
    const morH = Math.max(3, ((state.avgMorale || 75) / 100) * 14);
    const repH = Math.max(3, ((state.reputation || 60) / 100) * 14);
    ctx.fillStyle = "#6CD3B8";
    ctx.fillRect(-16, 6 - prodH, 6, prodH);
    ctx.fillStyle = "#E4B963";
    ctx.fillRect(-7, 6 - morH, 6, morH);
    ctx.fillStyle = "#7FB8E6";
    ctx.fillRect(2, 6 - repH, 6, repH);

    ctx.fillStyle = Math.sin(timeSec * 4) > 0 ? "#5EC17E" : "#2F6F73";
    ctx.beginPath();
    ctx.arc(15, -8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawInteriorPartitions(stage, theme) {
    const pH = 26;
    const doorLookup = new Set();
    HRD.CONFIG.DOORS.forEach(function (d) {
      doorLookup.add(d.x1 + "," + d.y1 + "-" + d.x2 + "," + d.y2);
      doorLookup.add(d.x2 + "," + d.y2 + "-" + d.x1 + "," + d.y1);
    });

    const cols = HRD.CONFIG.GRID_COLS;
    const rows = HRD.CONFIG.GRID_ROWS;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const rHere = HRD.Pathfinding.getRoomAt(x, y);
        if (y + 1 < rows) {
          const rSouth = HRD.Pathfinding.getRoomAt(x, y + 1);
          if (rHere !== rSouth) {
            const isDoor = doorLookup.has(x + "," + y + "-" + x + "," + (y + 1));
            const a = gridToIso(x - 0.5, y + 0.5, 0);
            const b = gridToIso(x + 0.5, y + 0.5, 0);
            if (!isDoor) {
              const glass = rHere === "interview" || rHere === "meeting" || rSouth === "interview";
              drawLowPartition(a, b, pH, glass, theme);
            } else {
              drawDoorwayFrame(a, b, pH);
            }
          }
        }
        if (x + 1 < cols) {
          const rEast = HRD.Pathfinding.getRoomAt(x + 1, y);
          if (rHere !== rEast) {
            const isDoor = doorLookup.has(x + "," + y + "-" + (x + 1) + "," + y);
            const a = gridToIso(x + 0.5, y - 0.5, 0);
            const b = gridToIso(x + 0.5, y + 0.5, 0);
            if (!isDoor) {
              const glass = rHere === "interview" || rEast === "interview" || (rEast === "expansion" && stage >= 2);
              drawLowPartition(a, b, pH, glass, theme);
            } else {
              drawDoorwayFrame(a, b, pH);
            }
          }
        }
      }
    }
  }

  function drawLowPartition(a, b, h, isGlass, theme) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - h);
    ctx.lineTo(a.x, a.y - h);
    ctx.closePath();

    if (isGlass) {
      ctx.fillStyle = (theme && theme.glassTint) || "rgba(164, 214, 224, 0.36)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * 0.25, a.y + (b.y - a.y) * 0.25 - 3);
      ctx.lineTo(a.x + (b.x - a.x) * 0.55, a.y + (b.y - a.y) * 0.55 - h + 3);
      ctx.stroke();
    } else {
      const grad = ctx.createLinearGradient(a.x, a.y - h, a.x, a.y);
      grad.addColorStop(0, "rgba(241, 234, 221, 0.92)");
      grad.addColorStop(1, "rgba(218, 208, 192, 0.92)");
      ctx.fillStyle = grad;
      ctx.fill();
    }

    ctx.strokeStyle = isGlass ? "#1E3A4C" : "#5A6577";
    ctx.lineWidth = 1.35;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y - h);
    ctx.lineTo(b.x, b.y - h);
    ctx.strokeStyle = isGlass ? "#1B2A4A" : "#8C6239";
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  function drawDoorwayFrame(a, b, h) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = "#9C7144";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.strokeStyle = "#6C4A28";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(a.x, a.y - h);
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - h);
    ctx.stroke();

    ctx.fillStyle = "#D4A857";
    ctx.beginPath();
    ctx.arc(a.x + (b.x - a.x) * 0.14, a.y + (b.y - a.y) * 0.14 - h * 0.45, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWorkstation(ws, state, isOccupied, isLate) {
    const theme = getTheme(state);
    const desk = drawIsoBox(ws.deskX, ws.deskY, 1, 1, 19, theme.deskTop, theme.deskLeft, theme.deskRight, 0, true);
    const tc = desk.topCenter;

    ctx.save();
    ctx.fillStyle = "#6A8D72";
    ctx.strokeStyle = "#46614C";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tc.x - 16, tc.y - 17, 32, 11, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F7E08B";
    ctx.fillRect(tc.x + 8, tc.y - 14, 4, 4);

    ctx.fillStyle = "#4A5568";
    ctx.fillRect(tc.x - 2, tc.y - 6, 4, 6);
    ctx.fillStyle = "#1A2232";
    ctx.beginPath();
    ctx.roundRect(tc.x - 12, tc.y - 19, 24, 14, 2.5);
    ctx.fill();

    if (isOccupied && isLate) {
      const mg = ctx.createRadialGradient(tc.x, tc.y - 10, 2, tc.x, tc.y - 10, 20);
      mg.addColorStop(0, "rgba(145, 224, 228, 0.28)");
      mg.addColorStop(1, "rgba(145, 224, 228, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(tc.x, tc.y - 10, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isOccupied ? theme.monitorGlow : "#56677D";
    ctx.fillRect(tc.x - 10, tc.y - 17, 20, 10);
    if (isOccupied) {
      ctx.fillStyle = "#2F6F73";
      ctx.fillRect(tc.x - 8, tc.y - 15, 11, 2);
      ctx.fillStyle = "#1B2A4A";
      const barPulse = 8 + Math.sin(timeSec * 3 + ws.deskX) * 4;
      ctx.fillRect(tc.x - 8, tc.y - 12, barPulse, 1.8);
      ctx.fillStyle = "#6B8E74";
      ctx.fillRect(tc.x - 8, tc.y - 9, 13, 1.5);
    }

    ctx.fillStyle = "#2E394B";
    ctx.beginPath();
    ctx.roundRect(tc.x - 8, tc.y + 1, 14, 3.8, 1);
    ctx.fill();
    ctx.fillStyle = "#1F2937";
    ctx.beginPath();
    ctx.ellipse(tc.x + 10, tc.y + 3, 2.4, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F6F1E7";
    ctx.fillRect(tc.x - 14, tc.y - 2, 4, 4.5);
    ctx.fillStyle = "#6F4E37";
    ctx.fillRect(tc.x - 13.5, tc.y - 1.8, 3, 1.2);
    ctx.restore();

    const _ebr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
    const hasErgo = _ebr ? (_ebr.upgrades && _ebr.upgrades.indexOf("br_ergo") !== -1) : (state.upgrades && state.upgrades.indexOf("ergo_chairs") !== -1);
    drawSwivelChair(ws.seatX, ws.seatY, hasErgo ? theme.chairErgo : theme.chairFabric, hasErgo);
  }

  function drawSwivelChair(gx, gy, fabricColor, isErgo) {
    const p = gridToIso(gx, gy, 0);
    ctx.save();
    ctx.fillStyle = "rgba(19, 32, 58, 0.18)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 1, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#3E4A5C";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 7, p.y + 2);
    ctx.lineTo(p.x + 7, p.y - 2);
    ctx.moveTo(p.x - 5, p.y - 3);
    ctx.lineTo(p.x + 5, p.y + 3);
    ctx.stroke();

    ctx.fillStyle = fabricColor;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 6.5, 9.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(19,32,58,0.34)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const backH = isErgo ? 14 : 11;
    ctx.fillStyle = shadeHex(fabricColor, 8);
    ctx.beginPath();
    ctx.roundRect(p.x - 7.5, p.y - 9 - backH, 15, backH, 4.5);
    ctx.fill();
    ctx.stroke();
    if (isErgo) {
      ctx.fillStyle = "#1B2A4A";
      ctx.beginPath();
      ctx.roundRect(p.x - 5, p.y - 12 - backH, 10, 3.5, 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFurnitureItem(f, state, isLate) {
    const t = f.type;
    if (t === "director_desk") {
      const box = drawIsoBox(f.x, f.y, f.w, f.h, 21, "#855834", "#613E22", "#4E311A", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#1B2A4A";
      ctx.fillRect(tc.x - 17, tc.y - 3, 29, 8);
      ctx.fillStyle = "#1A2232";
      ctx.beginPath();
      ctx.roundRect(tc.x - 15, tc.y - 18, 18, 12, 2);
      ctx.fill();
      ctx.fillStyle = "#C4E9EC";
      ctx.fillRect(tc.x - 13, tc.y - 16, 14, 8);
      ctx.fillStyle = "#E4B963";
      ctx.fillRect(tc.x + 8, tc.y - 1, 11, 4.5);
      drawSwivelChair(HRD.CONFIG.SPOTS.directorDesk.seatX, HRD.CONFIG.SPOTS.directorDesk.seatY, "#1B2A4A", true);
    } else if (t === "hr_desk") {
      const box = drawIsoBox(f.x, f.y, 1, 1, 19, "#D5AF82", "#A0764B", "#865F38", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#1A2232";
      ctx.beginPath();
      ctx.roundRect(tc.x - 11, tc.y - 18, 22, 13, 2);
      ctx.fill();
      ctx.fillStyle = "#BBE6D8";
      ctx.fillRect(tc.x - 9, tc.y - 16, 18, 9);
      ctx.fillStyle = "#2F6F73";
      ctx.fillRect(tc.x + 7, tc.y - 3, 9, 4);
      ctx.fillStyle = "#F6F1E7";
      ctx.fillRect(tc.x + 8, tc.y - 6, 8, 3);
      drawSwivelChair(HRD.CONFIG.SPOTS.hrDesk.seatX, HRD.CONFIG.SPOTS.hrDesk.seatY, "#2F6F73", true);
    } else if (t === "meeting_table") {
      const box = drawIsoBox(f.x, f.y, f.w, f.h, 19, "#E7D9C2", "#BA9F7B", "#9F845F", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(tc.x - 25, tc.y - 2, 11, 7);
      ctx.fillRect(tc.x + 13, tc.y + 1, 11, 7);
      ctx.fillStyle = "#26354C";
      ctx.beginPath();
      ctx.roundRect(tc.x - 6, tc.y - 8, 14, 9, 1.5);
      ctx.fill();
      ctx.fillStyle = "#AEE1E5";
      ctx.fillRect(tc.x - 4.5, tc.y - 6.5, 11, 5.5);
      HRD.CONFIG.SPOTS.meetingSeats.forEach(function (ms) {
        drawSwivelChair(ms.x, ms.y, "#4C6382", false);
      });
    } else if (t === "interview_table") {
      const box = drawIsoBox(f.x, f.y, 1, 1, 18, "#F3E9D9", "#C8B89F", "#AE9D83", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#2F6F73";
      ctx.fillRect(tc.x - 7, tc.y - 4, 13, 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(tc.x - 5, tc.y - 2, 9, 5);
      drawSwivelChair(HRD.CONFIG.SPOTS.interviewHR.x, HRD.CONFIG.SPOTS.interviewHR.y, "#2F6F73", false);
      drawSwivelChair(HRD.CONFIG.SPOTS.interviewCandidate.x, HRD.CONFIG.SPOTS.interviewCandidate.y, "#7D9B84", false);
    } else if (t === "reception_desk") {
      const hasLobby = state.upgrades && state.upgrades.indexOf("glass_lobby") !== -1;
      const box = drawIsoBox(f.x, f.y, f.w, f.h, 25, hasLobby ? "#F4EEE3" : "#E2C6A0", hasLobby ? "#162440" : "#1B2A4A", hasLobby ? "#233B66" : "#253A63", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#E4B963";
      ctx.fillRect(tc.x - 18, tc.y + 10, 36, 3.2);
      ctx.fillStyle = "#1A2232";
      ctx.fillRect(tc.x - 8, tc.y - 13, 16, 10);
      ctx.fillStyle = "#B8E4E6";
      ctx.fillRect(tc.x - 6, tc.y - 11, 12, 6);
    } else if (t === "whiteboard") {
      const p = gridToIso(f.x + 0.5, f.y - 0.3, 18);
      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#485978";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(p.x - 29, p.y - 27, 58, 29, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2F6F73";
      ctx.fillRect(p.x - 21, p.y - 11, 6, 8);
      ctx.fillStyle = "#7D9B84";
      ctx.fillRect(p.x - 12, p.y - 16, 6, 13);
      ctx.fillStyle = "#D4A857";
      ctx.fillRect(p.x - 3, p.y - 20, 6, 17);
      ctx.fillStyle = "#1B2A4A";
      ctx.fillRect(p.x + 8, p.y - 19, 14, 2);
      ctx.fillRect(p.x + 8, p.y - 14, 11, 2);
      ctx.fillRect(p.x + 8, p.y - 9, 15, 2);
      ctx.restore();
    } else if (t === "filing_cabinet") {
      const box = drawIsoBox(f.x, f.y, 1, 1, 31, "#D8DEE7", "#A3AEBE", "#8793A5", 0, true);
      const tc = box.topCenter;
      ctx.strokeStyle = "#4E5B6E";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(tc.x + 2, tc.y + 12);
      ctx.lineTo(tc.x + 14, tc.y + 6);
      ctx.moveTo(tc.x + 2, tc.y + 20);
      ctx.lineTo(tc.x + 14, tc.y + 14);
      ctx.stroke();
    } else if (t === "doc_rack" || t === "bookshelf") {
      const box = drawIsoBox(f.x, f.y, 1, 1, 35, "#AE8053", "#835C36", "#6D4A29", 0, true);
      const tc = box.topCenter;
      const bookCols = ["#2F6F73", "#C54B4B", "#D4A857", "#1B2A4A", "#7D9B84"];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = bookCols[i];
        ctx.fillRect(tc.x - 11 + i * 4.6, tc.y + 7 - i * 1.1, 3.6, 8);
        ctx.fillRect(tc.x - 11 + i * 4.6, tc.y + 17 - i * 1.1, 3.6, 7);
      }
    } else if (t === "sofa_long" || t === "sofa_small" || t === "lounge_chair") {
      const isLoungeUp = state.upgrades && state.upgrades.indexOf("acoustic_lounge") !== -1;
      const _th = getTheme(state);
      const topC = isLoungeUp ? "#4A8A86" : _th.sofaTop;
      const leftC = isLoungeUp ? "#316764" : _th.sofaLeft;
      const rightC = isLoungeUp ? "#24504E" : _th.sofaRight;
      const seat = drawIsoBox(f.x, f.y, f.w || 1, f.h || 1, 14, topC, leftC, rightC, 0, true);
      drawIsoBox(f.x, f.y, f.w || 1, 0.36, 22, shadeHex(topC, 6), leftC, rightC, 4, false);
      if (isLoungeUp) {
        ctx.fillStyle = "#E8C882";
        ctx.beginPath();
        ctx.roundRect(seat.topCenter.x - 6, seat.topCenter.y - 7, 10, 7, 2.5);
        ctx.fill();
      }
    } else if (t === "coffee_table" || t === "pantry_table") {
      drawIsoBox(f.x, f.y, 1, 1, 12, "#DDBB8F", "#AE875A", "#916C43", 0, true);
    } else if (t === "pantry_counter") {
      const _pbr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
      const pro = _pbr ? (_pbr.upgrades && _pbr.upgrades.indexOf("br_espresso") !== -1) : (state.upgrades && state.upgrades.indexOf("espresso_pro") !== -1);
      const box = drawIsoBox(f.x, f.y, f.w, f.h, 23, pro ? "#F8F3EA" : "#F4F0E8", pro ? "#8B6240" : "#C8C1B4", pro ? "#6D4A2E" : "#B0A89B", 0, true);
      if (pro) {
        const tc = box.topCenter;
        ctx.save();
        ctx.fillStyle = "rgba(218, 240, 244, 0.55)";
        ctx.strokeStyle = "#8C6239";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tc.x + 20, tc.y - 2, 7.5, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (t === "coffee_machine") {
      const p = gridToIso(f.x, f.y, 24);
      const _pbr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
      const pro = _pbr ? (_pbr.upgrades && _pbr.upgrades.indexOf("br_espresso") !== -1) : (state.upgrades && state.upgrades.indexOf("espresso_pro") !== -1);
      ctx.save();
      ctx.fillStyle = pro ? "#1B2A4A" : "#374151";
      ctx.beginPath();
      ctx.roundRect(p.x - 10, p.y - 17, 20, 18, 3.5);
      ctx.fill();
      ctx.fillStyle = pro ? "#E4B963" : "#9CA3AF";
      ctx.fillRect(p.x - 7, p.y - 14, 14, 4.5);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = pro ? 1.7 : 1.3;
      const wave = Math.sin(timeSec * 3.5) * 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x - 2, p.y - 19);
      ctx.quadraticCurveTo(p.x - 2 + wave, p.y - 25, p.x - 1 - wave, p.y - 32);
      ctx.moveTo(p.x + 3, p.y - 18);
      ctx.quadraticCurveTo(p.x + 3 - wave, p.y - 24, p.x + 2 + wave, p.y - 30);
      ctx.stroke();
      ctx.restore();
    } else if (t === "fridge") {
      const box = drawIsoBox(f.x, f.y, 1, 1, 39, "#F4F7FA", "#D7DFE8", "#BFCAD7", 0, true);
      const tc = box.topCenter;
      ctx.fillStyle = "#6C7A8C";
      ctx.fillRect(tc.x + 6, tc.y + 10, 2.2, 13);
    } else if (t === "plant") {
      const p = gridToIso(f.x, f.y, 0);
      ctx.save();
      ctx.fillStyle = "rgba(19, 32, 58, 0.22)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#BC7856";
      ctx.beginPath();
      ctx.moveTo(p.x - 7.5, p.y - 11);
      ctx.lineTo(p.x + 7.5, p.y - 11);
      ctx.lineTo(p.x + 5.2, p.y + 1);
      ctx.lineTo(p.x - 5.2, p.y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#9A5B3D";
      ctx.fillRect(p.x - 8, p.y - 13, 16, 2.6);
      const leaves = [
        { dx: 0, dy: -23, r: 8.5, c: "#4B7A55" },
        { dx: -7.5, dy: -17.5, r: 6.8, c: "#5E8E68" },
        { dx: 7.5, dy: -17.5, r: 6.8, c: "#53825D" },
        { dx: -1, dy: -15.5, r: 7.2, c: "#74A57D" },
        { dx: -2.5, dy: -24, r: 3.5, c: "#92BF99" }
      ];
      leaves.forEach(function (lf) {
        ctx.fillStyle = lf.c;
        ctx.beginPath();
        ctx.arc(p.x + lf.dx, p.y + lf.dy, lf.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    } else if (t === "lamp") {
      const p = gridToIso(f.x, f.y, 0);
      ctx.save();
      ctx.fillStyle = "#2E3A4E";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 6.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8C6239";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y - 29);
      ctx.stroke();
      const glowRadius = isLate ? 34 : 22;
      const glowAlpha = isLate ? 0.62 : 0.36;
      const glow = ctx.createRadialGradient(p.x, p.y - 28, 2, p.x, p.y - 28, glowRadius);
      glow.addColorStop(0, "rgba(255, 224, 152, " + glowAlpha + ")");
      glow.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 28, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FAF0D4";
      ctx.strokeStyle = "#B68656";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x - 7.5, p.y - 25);
      ctx.lineTo(p.x + 7.5, p.y - 25);
      ctx.lineTo(p.x + 4.5, p.y - 35);
      ctx.lineTo(p.x - 4.5, p.y - 35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCharacter(char, state, isSelected, isHovered) {
    if (char.onLeave || char.commuteState === "away" || char.commuteState === "waiting_door") return;
    const p = gridToIso(char.x, char.y, 0);
    const app = char.appearance;
    const pose = char.pose || "idle";
    const phase = char.animPhase || 0;
    const scale = (app.heightScale || 1.0) * 1.04;

    const isSeated = (
      pose === "sitting" || pose === "typing" || pose === "reading" ||
      pose === "writing" || pose === "interviewing" || pose === "resting" ||
      (char.activity === "meeting" && (pose === "talking" || pose === "listening"))
    );
    const faceDir = (char.facing === "SE" || char.facing === "NE") ? 1 : -1;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(scale, scale);

    if (isSelected || isHovered) {
      ctx.save();
      ctx.strokeStyle = isSelected ? "#2F6F73" : "#E4B963";
      ctx.lineWidth = isSelected ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 8.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = isSelected ? "rgba(47, 111, 115, 0.16)" : "rgba(228, 185, 99, 0.14)";
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = "rgba(15, 24, 44, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 11.5, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();

    let bobY = Math.sin(phase) * 0.9;
    let bodyTilt = 0;
    let legL = 0;
    let legR = 0;
    let armL = { x: -8.5, y: -18 };
    let armR = { x: 8.5, y: -18 };
    let headTilt = 0;
    let seatOffsetY = isSeated ? 5 : 0;

    if (pose === "walking") {
      const stride = Math.sin(phase * 1.4);
      bobY = Math.abs(Math.cos(phase * 1.4)) * -2.8;
      legL = stride * 5.8;
      legR = -stride * 5.8;
      armL = { x: -8.5 + -stride * 3.8, y: -16 + Math.abs(stride) * 1.6 };
      armR = { x: 8.5 + stride * 3.8, y: -16 + Math.abs(stride) * 1.6 };
    } else if (pose === "typing") {
      bobY = Math.sin(phase * 2) * 0.5;
      bodyTilt = faceDir * 0.06;
      const tap = Math.sin(phase * 4.5) * 1.8;
      armL = { x: faceDir * 7 - 3, y: -17 + tap };
      armR = { x: faceDir * 9 + 2, y: -17 - tap };
    } else if (pose === "reading") {
      bobY = Math.sin(phase * 0.8) * 0.4;
      headTilt = faceDir * 0.08;
      armL = { x: faceDir * 6 - 4, y: -20 };
      armR = { x: faceDir * 6 + 4, y: -20 };
    } else if (pose === "writing") {
      bobY = 0;
      bodyTilt = faceDir * 0.08;
      const scribble = Math.sin(phase * 3.6) * 2.2;
      armL = { x: faceDir * 4 - 4, y: -17 };
      armR = { x: faceDir * 7 + scribble, y: -16 + Math.cos(phase * 3.6) * 1.1 };
    } else if (pose === "drinking_coffee") {
      const sip = (Math.sin(phase * 1.1) + 1) * 0.5;
      armL = { x: -8.5, y: -17 };
      armR = { x: faceDir * 6, y: -18 - sip * 7 };
    } else if (pose === "resting") {
      bodyTilt = -faceDir * 0.14;
      bobY = Math.sin(phase * 0.6) * 0.6;
      armL = { x: -10, y: -14 };
      armR = { x: 10, y: -14 };
    } else if (pose === "talking" || pose === "interviewing") {
      const gest = Math.sin(phase * 2.2) * 3.2;
      armL = { x: -8 + faceDir * 3, y: -19 + gest * 0.6 };
      armR = { x: 8 + faceDir * 3, y: -20 - gest };
      headTilt = Math.sin(phase * 1.4) * 0.05;
    } else if (pose === "listening") {
      headTilt = Math.sin(phase * 1.8) * 0.08;
      armL = { x: -6.5, y: -15 };
      armR = { x: 6.5, y: -15 };
    } else if (pose === "celebrating") {
      bobY = -Math.abs(Math.sin(phase * 2.4)) * 5.8;
      armL = { x: -12, y: -33 - Math.sin(phase * 2.4) * 3 };
      armR = { x: 12, y: -33 + Math.sin(phase * 2.4) * 3 };
    } else if (pose === "angry") {
      bobY = Math.sin(phase * 4.5) * 1.1;
      armL = { x: -11, y: -21 };
      armR = { x: 11, y: -25 + Math.sin(phase * 4.5) * 3 };
    } else if (pose === "sad") {
      bodyTilt = faceDir * 0.1;
      headTilt = 0.12;
      armL = { x: -7, y: -13 };
      armR = { x: 7, y: -13 };
    } else if (pose === "reacting") {
      bobY = -3;
      armL = { x: -11, y: -28 };
      armR = { x: 11, y: -28 };
    }

    ctx.translate(0, seatOffsetY + bobY);

    ctx.lineCap = "round";
    ctx.strokeStyle = "#141D2E";
    ctx.lineWidth = 5.6;
    if (isSeated) {
      ctx.beginPath();
      ctx.moveTo(-3.5, -12);
      ctx.lineTo(-4 + faceDir * 4, -6);
      ctx.lineTo(-4 + faceDir * 4, -1);
      ctx.moveTo(3.5, -12);
      ctx.lineTo(4 + faceDir * 4, -6);
      ctx.lineTo(4 + faceDir * 4, -1);
      ctx.stroke();
      ctx.strokeStyle = app.outfit.pants;
      ctx.lineWidth = 3.8;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-3.5, -13);
      ctx.lineTo(-3.5 + legL * 0.6, -2);
      ctx.moveTo(3.5, -13);
      ctx.lineTo(3.5 + legR * 0.6, -2);
      ctx.stroke();
      ctx.strokeStyle = app.outfit.pants;
      ctx.lineWidth = 3.8;
      ctx.stroke();
    }

    ctx.fillStyle = "#1A202C";
    if (isSeated) {
      ctx.beginPath();
      ctx.roundRect(-6 + faceDir * 4, -2.5, 5, 2.8, 1.2);
      ctx.roundRect(2 + faceDir * 4, -2.5, 5, 2.8, 1.2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-5.8 + legL * 0.6, -2.8, 5, 2.8, 1.2);
      ctx.roundRect(1.2 + legR * 0.6, -2.8, 5, 2.8, 1.2);
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(bodyTilt);
    const torsoGrad = ctx.createLinearGradient(-8, -28, 8, -12);
    torsoGrad.addColorStop(0, shadeHex(app.outfit.top, 14));
    torsoGrad.addColorStop(0.55, app.outfit.top);
    torsoGrad.addColorStop(1, shadeHex(app.outfit.top, -16));
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-8, -28.5, 16, 17.5, 5);
    ctx.fill();
    ctx.strokeStyle = "#162034";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = app.outfit.accent;
    ctx.beginPath();
    ctx.moveTo(-3.5, -28.2);
    ctx.lineTo(3.5, -28.2);
    ctx.lineTo(0, -20.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(18, 26, 42, 0.35)";
    ctx.fillRect(-7.4, -13.2, 14.8, 1.8);

    drawTorsoOutfitAccents(ctx, app, char, 1.0, false);

    ctx.strokeStyle = "#162034";
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(-6.8, -25);
    ctx.lineTo(armL.x, armL.y);
    ctx.moveTo(6.8, -25);
    ctx.lineTo(armR.x, armR.y);
    ctx.stroke();
    ctx.strokeStyle = app.outfit.top;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.fillStyle = app.skin;
    ctx.strokeStyle = "rgba(24,35,56,0.5)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(armL.x, armL.y, 2.2, 0, Math.PI * 2);
    ctx.arc(armR.x, armR.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (pose === "reading") {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#2F6F73";
      ctx.lineWidth = 0.9;
      ctx.fillRect(faceDir * 6 - 5, -23, 10, 7.5);
      ctx.strokeRect(faceDir * 6 - 5, -23, 10, 7.5);
    } else if (char.kind === "candidate" && (pose === "walking" || pose === "sitting")) {
      ctx.fillStyle = "#2F6F73";
      ctx.strokeStyle = "#1B2A4A";
      ctx.lineWidth = 0.7;
      ctx.fillRect(armR.x - 3, armR.y - 3, 6.5, 7.5);
      ctx.strokeRect(armR.x - 3, armR.y - 3, 6.5, 7.5);
    } else if (pose === "writing") {
      ctx.strokeStyle = "#1B2A4A";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(armR.x, armR.y);
      ctx.lineTo(armR.x + faceDir * 4.5, armR.y + 3);
      ctx.stroke();
    } else if (pose === "drinking_coffee") {
      ctx.fillStyle = "#FAF5EB";
      ctx.fillRect(armR.x - 2.6, armR.y - 3.2, 5.2, 5.8);
      ctx.fillStyle = "#5C3D2E";
      ctx.fillRect(armR.x - 2.1, armR.y - 3, 4.2, 1.5);
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(armR.x, armR.y - 4.5);
      ctx.lineTo(armR.x + Math.sin(timeSec * 4) * 1.5, armR.y - 9.5);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(0, -36.5);
    ctx.rotate(headTilt);
    const isBlinking = (Math.sin(timeSec * 0.9 + char.animPhase * 0.2) > 0.985) || pose === "resting";
    drawUnifiedHead(ctx, app, 1.24, {
      eyeShift: faceDir * 1.2,
      pose: pose,
      moodVal: (pose === "angry" ? "angry" : (pose === "sad" ? "sad" : ((pose === "celebrating" || (char.mood && char.mood >= 76)) ? "happy" : (pose === "talking" || pose === "interviewing" ? "talking" : "base")))),
      isBlinking: isBlinking,
      talkOpen: (pose === "talking" || pose === "interviewing") ? Math.abs(Math.sin(phase * 3.5)) * 1.4 : 0,
      isPortrait: false
    });
    ctx.restore();
    ctx.restore();

    if (pose === "typing" && Math.sin(timeSec * 6 + char.animPhase) > 0.4) {
      ctx.fillStyle = "rgba(47, 111, 115, 0.75)";
      ctx.font = "700 8px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("•••", faceDir * 12, -35);
    } else if (pose === "angry") {
      ctx.fillStyle = "#C54B4B";
      ctx.font = "900 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚡", 13, -51 + Math.sin(timeSec * 8) * 1.5);
    } else if (pose === "celebrating") {
      ctx.fillStyle = "#E4B963";
      ctx.font = "900 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", -13, -51 - Math.abs(Math.sin(timeSec * 6)) * 3);
      ctx.fillText("✦", 13, -53 - Math.abs(Math.cos(timeSec * 6)) * 3);
    } else if (pose === "reacting") {
      ctx.fillStyle = "#C98A2E";
      ctx.font = "900 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("?!", 13, -51);
    } else if (pose === "resting") {
      ctx.fillStyle = "#2F6F73";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("zZ", 12, -49 - ((timeSec * 8) % 6));
    }

    if (isSelected || isHovered || char.kind === "director" || char.kind === "hr_manager" || char.kind === "branch_lead" || char.kind === "candidate" || char.kind === "vip_visitor") {
      const hrLv = (state.career && state.career.level) || 1;
      const hrLvObj = HRD.CONFIG.CAREER_LEVELS && HRD.CONFIG.CAREER_LEVELS[hrLv - 1];
      const label = char.kind === "hr_manager"
        ? (hrLv === 5 ? "★ DIREKTUR" : ((hrLvObj ? hrLvObj.shortTag : "HRD") + " • " + (char.name.length > 10 ? "Anda" : char.name.split(" ")[0])))
        : (char.kind === "branch_lead" ? ("LEAD • " + char.name.split(" ")[0]) : (char.kind === "director" ? (hrLv === 5 ? "Komisaris" : "Direktur") : char.name.split(" ")[0]));
      ctx.font = "700 10px Segoe UI, sans-serif";
      const tw = ctx.measureText(label).width;
      const tagColor = char.kind === "director" ? "#1B2A4A" : (char.kind === "hr_manager" ? (hrLv === 5 ? "#9E7423" : "#2F6F73") : (char.kind === "candidate" ? "#8C6239" : "rgba(27,42,74,0.86)"));
      ctx.fillStyle = tagColor;
      ctx.beginPath();
      ctx.roundRect(-tw * 0.5 - 6, -66, tw + 12, 15, 4.5);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 0, -58.5);
    }

    const badgeInfo = getCharacterActionBadge(char, state);
    if (badgeInfo) {
      const bBob = Math.sin(timeSec * 4.2 + char.animPhase) * 2.5;
      const by = -84 + bBob;
      ctx.save();
      ctx.font = "800 9.5px Segoe UI, sans-serif";
      const bw = Math.max(36, ctx.measureText(badgeInfo.text).width + 14);
      ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = badgeInfo.bg;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, by - 10, bw, 20, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeInfo.text, 0, by);
      ctx.restore();

      const bsp = gridToScreen(char.x, char.y, 84 - bBob);
      badgeHitboxes.push({ type: badgeInfo.type, char: char, x: bsp.x, y: bsp.y, r: 20 * cam.zoom });
    }

    if (char.speech && char.speechTimer > 0) {
      drawSpeechBubble(ctx, 0, badgeInfo ? -100 : -73, char.speech);
    }

    ctx.restore();

    const sp = gridToScreen(char.x, char.y, 20);
    charHitboxes.push({ char: char, x: sp.x, y: sp.y, r: 23 * cam.zoom });
  }

  function getCharacterActionBadge(char, state) {
    if (char.kind === "vip_visitor" && !char.leaving) {
      return { type: "vip_" + (char.visitorType || "info"), text: char.badgeText || "VIP", bg: char.badgeBg || "#1B2A4A" };
    }
    if (char.needsLateHearing) {
      return { type: "late_hearing", text: "⏰ TELAT!", bg: "#C54B4B" };
    }
    if (char.probationReviewPending && !char.onLeave) {
      return { type: "probation", text: "📝 PROBASI", bg: "#6C4AB6" };
    }
    const _abr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
    if (_abr && _abr.activeIssue && char.kind === "branch_lead") {
      return { type: "branch_issue", text: "! ISU CABANG", bg: "#C98A2E" };
    }
    if (!_abr && state.activeDrama && (state.activeDrama.emp1Id === char.id || state.activeDrama.emp2Id === char.id)) {
      return { type: "drama", text: "! DRAMA", bg: "#C54B4B" };
    }
    if (char.kind === "candidate" && !char.leaving && !char.inInterview) {
      return { type: "interview", text: "CV", bg: "#2F6F73" };
    }
    if (char.kind === "employee" && char.leaveRequested && !char.onLeave) {
      return { type: "leave", text: "CUTI", bg: "#C98A2E" };
    }
    return null;
  }

  // =========================================================================
  // UNIFIED MULTI-TRAIT 2.5D HYBRID CARICATURE FACE ENGINE (v1.2.0)
  // Renders identical distinctive silhouettes on both 2.5D map & Portraits.
  // =========================================================================
  function getNormApp(app) {
    if (HRD.Character && HRD.Character.ensureAppearanceDefaults) {
      return HRD.Character.ensureAppearanceDefaults(app);
    }
    return app || {};
  }

  function drawTorsoOutfitAccents(c, rawApp, char, k, isPortrait) {
    const app = getNormApp(rawApp);
    const st = (app.outfit && app.outfit.style) || "blazer";
    const topY = isPortrait ? -11 * k : -28.2;
    const scaleY = isPortrait ? k : 1.0;

    if (st === "director_suit") {
      c.fillStyle = "#E4B963";
      c.fillRect(-1.2 * scaleY, topY + 1.6 * scaleY, 2.4 * scaleY, 9.5 * scaleY);
    } else if (st === "shirt_tie") {
      c.fillStyle = (app.outfit && app.outfit.accent) ? app.outfit.accent : "#1B2A4A";
      c.beginPath();
      c.moveTo(-1.1 * scaleY, topY + 1.8 * scaleY);
      c.lineTo(1.1 * scaleY, topY + 1.8 * scaleY);
      c.lineTo(1.5 * scaleY, topY + 9.2 * scaleY);
      c.lineTo(0, topY + 10.6 * scaleY);
      c.lineTo(-1.5 * scaleY, topY + 9.2 * scaleY);
      c.closePath();
      c.fill();
    } else if (st === "crisp_white") {
      // Crisp white executive shirt placket + subtle dark buttons
      c.fillStyle = "rgba(27, 42, 74, 0.25)";
      c.fillRect(-0.5 * scaleY, topY + 3 * scaleY, 1.0 * scaleY, 10 * scaleY);
      c.fillStyle = "#1B2A4A";
      c.beginPath();
      c.arc(0, topY + 5.5 * scaleY, 0.7 * scaleY, 0, Math.PI * 2);
      c.arc(0, topY + 9.0 * scaleY, 0.7 * scaleY, 0, Math.PI * 2);
      c.fill();
    } else if (st === "maroon_blazer") {
      // Crisp scarf / collar lapel accent
      c.fillStyle = "#F5EAE2";
      c.beginPath();
      c.moveTo(-4.6 * scaleY, topY + 0.2 * scaleY);
      c.lineTo(4.6 * scaleY, topY + 0.2 * scaleY);
      c.lineTo(0, topY + 6.8 * scaleY);
      c.closePath();
      c.fill();
      c.strokeStyle = "#5B1E29";
      c.lineWidth = 0.8 * scaleY;
      c.stroke();
    } else if (st === "royal_blazer") {
      c.fillStyle = "#F5EFE6";
      c.beginPath();
      c.moveTo(-4.4 * scaleY, topY + 0.2 * scaleY);
      c.lineTo(4.4 * scaleY, topY + 0.2 * scaleY);
      c.lineTo(0.8 * scaleY, topY + 8.0 * scaleY);
      c.lineTo(-1.2 * scaleY, topY + 6.4 * scaleY);
      c.closePath();
      c.fill();
      c.strokeStyle = "#163361";
      c.lineWidth = 0.7 * scaleY;
      c.stroke();
    } else if (st === "safari_exec") {
      // Executive safari pocket flaps + crisp badge line
      c.strokeStyle = "rgba(35, 34, 28, 0.45)";
      c.lineWidth = 0.9 * scaleY;
      c.strokeRect(-5.6 * scaleY, topY + 6.2 * scaleY, 3.6 * scaleY, 2.5 * scaleY);
      c.strokeRect(2.0 * scaleY, topY + 6.2 * scaleY, 3.6 * scaleY, 2.5 * scaleY);
    } else if (st === "podcast_dark") {
      // Minimal crew-neck dark t-shirt/jacket silhouette
      c.fillStyle = "#1A1E26";
      c.beginPath();
      c.ellipse(0, topY + 1.0 * scaleY, 4.2 * scaleY, 2.4 * scaleY, 0, 0, Math.PI);
      c.fill();
    } else if (st === "gamer_hoodie") {
      // Cozy streamer hoodie collar rib + crisp drawstring cords
      const cordCol = (app.outfit && app.outfit.accent) ? app.outfit.accent : "#F6F1E7";
      c.fillStyle = "rgba(15, 23, 38, 0.34)";
      c.beginPath();
      c.ellipse(0, topY + 1.4 * scaleY, 4.8 * scaleY, 2.8 * scaleY, 0, 0, Math.PI);
      c.fill();
      c.strokeStyle = cordCol;
      c.lineWidth = Math.max(0.9, 0.9 * scaleY);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-2.1 * scaleY, topY + 2.4 * scaleY);
      c.lineTo(-2.3 * scaleY, topY + 8.6 * scaleY);
      c.moveTo(2.1 * scaleY, topY + 2.4 * scaleY);
      c.lineTo(2.3 * scaleY, topY + 7.4 * scaleY);
      c.stroke();
      c.fillStyle = cordCol;
      c.beginPath();
      c.arc(-2.3 * scaleY, topY + 8.8 * scaleY, 0.68 * scaleY, 0, Math.PI * 2);
      c.arc(2.3 * scaleY, topY + 7.6 * scaleY, 0.68 * scaleY, 0, Math.PI * 2);
      c.fill();
    } else if (!isPortrait && char && (char.kind === "employee" || char.kind === "hr_manager")) {
      c.fillStyle = char.kind === "hr_manager" ? "#E4B963" : "#F0E8D8";
      c.fillRect(1.8, -20.5, 3.2, 4.4);
    }

    // Neck/Collar Accessories: Lapel Pin or Pearl Necklace
    if (app.accessory === "lapel_pin") {
      c.fillStyle = "#E4B963";
      c.strokeStyle = "#6E4F1B";
      c.lineWidth = 0.5 * scaleY;
      c.beginPath();
      c.arc(4.0 * scaleY, topY + 4.4 * scaleY, 1.35 * scaleY, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (app.accessory === "necklace") {
      c.fillStyle = "#FFF8EE";
      c.strokeStyle = "rgba(130, 115, 95, 0.45)";
      c.lineWidth = 0.4 * scaleY;
      for (let i = -3; i <= 3; i++) {
        const px = i * 1.35 * scaleY;
        const py = topY + (2.3 + (9 - i * i) * 0.24) * scaleY;
        c.beginPath();
        c.arc(px, py, 0.92 * scaleY, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }
  }

  function traceFaceShape(c, shape, k) {
    c.beginPath();
    if (shape === "square") {
      c.roundRect(-7.5 * k, -7.8 * k, 15.0 * k, 15.6 * k, 4.3 * k);
    } else if (shape === "round") {
      c.ellipse(0, 0.2 * k, 8.3 * k, 7.6 * k, 0, 0, Math.PI * 2);
    } else if (shape === "slim") {
      c.ellipse(0, 0.3 * k, 6.9 * k, 8.4 * k, 0, 0, Math.PI * 2);
    } else if (shape === "broad") {
      c.ellipse(0, 0.5 * k, 8.6 * k, 7.5 * k, 0, 0, Math.PI * 2);
    } else if (shape === "heart") {
      c.moveTo(0, 8.4 * k);
      c.bezierCurveTo(-5.8 * k, 6.5 * k, -8.3 * k, 1.5 * k, -7.5 * k, -3.5 * k);
      c.bezierCurveTo(-6.8 * k, -8.2 * k, 6.8 * k, -8.2 * k, 7.5 * k, -3.5 * k);
      c.bezierCurveTo(8.3 * k, 1.5 * k, 5.8 * k, 6.5 * k, 0, 8.4 * k);
      c.closePath();
    } else {
      // classic oval
      c.ellipse(0, 0.1 * k, 7.5 * k, 8.0 * k, 0, 0, Math.PI * 2);
    }
  }

  function getFaceWidthFactor(shape) {
    if (shape === "slim") return 0.9;
    if (shape === "broad" || shape === "round") return 1.08;
    if (shape === "square") return 1.03;
    return 1.0;
  }

  function drawHairBack(c, style, color, k, wf) {
    if (style !== "long_straight" && style !== "long_wavy" && style !== "bob_layered" && style !== "bob_glam" && style !== "bob_cut" && style !== "hijab_mod") {
      return;
    }
    c.save();
    c.fillStyle = style === "hijab_mod" ? "#3E6B6E" : color;
    c.strokeStyle = "rgba(18, 26, 42, 0.55)";
    c.lineWidth = Math.max(0.75, 0.55 * k);

    if (style === "hijab_mod") {
      c.beginPath();
      c.arc(0, -0.4 * k, 9.1 * k * wf, Math.PI * 0.78, Math.PI * 2.22);
      c.lineTo(9.0 * k * wf, 8.6 * k);
      c.quadraticCurveTo(0, 10.6 * k, -9.0 * k * wf, 8.6 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "long_straight") {
      c.beginPath();
      c.roundRect(-8.8 * k * wf, -4.5 * k, 17.6 * k * wf, 15.6 * k, 5.2 * k);
      c.fill();
      c.stroke();
    } else if (style === "long_wavy") {
      c.beginPath();
      c.moveTo(-8.8 * k * wf, -2.5 * k);
      c.bezierCurveTo(-10.8 * k * wf, 2.5 * k, -9.5 * k * wf, 7.5 * k, -10.2 * k * wf, 11.4 * k);
      c.quadraticCurveTo(0, 13.0 * k, 10.2 * k * wf, 11.4 * k);
      c.bezierCurveTo(9.5 * k * wf, 7.5 * k, 10.8 * k * wf, 2.5 * k, 8.8 * k * wf, -2.5 * k);
      c.quadraticCurveTo(0, -10.2 * k, -8.8 * k * wf, -2.5 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "bob_glam") {
      c.beginPath();
      c.moveTo(-9.0 * k * wf, -2.8 * k);
      c.bezierCurveTo(-10.8 * k * wf, 3.0 * k, -9.6 * k * wf, 6.2 * k, -7.2 * k * wf, 7.2 * k);
      c.lineTo(7.2 * k * wf, 7.2 * k);
      c.bezierCurveTo(9.6 * k * wf, 6.2 * k, 10.8 * k * wf, 3.0 * k, 9.0 * k * wf, -2.8 * k);
      c.quadraticCurveTo(0, -10.4 * k, -9.0 * k * wf, -2.8 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "bob_layered") {
      c.beginPath();
      c.roundRect(-8.9 * k * wf, -5.0 * k, 17.8 * k * wf, 12.6 * k, 4.6 * k);
      c.fill();
      c.stroke();
    } else if (style === "bob_cut") {
      c.beginPath();
      c.roundRect(-8.6 * k * wf, -5.0 * k, 17.2 * k * wf, 10.6 * k, 4.2 * k);
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  function drawHairFront(c, style, color, k, wf) {
    c.save();
    c.fillStyle = color;
    c.strokeStyle = "rgba(18, 26, 42, 0.52)";
    c.lineWidth = Math.max(0.7, 0.5 * k);

    if (style === "bald_clean") {
      // Smooth clean-shaven scalp specular shine!
      c.fillStyle = "rgba(255, 255, 255, 0.34)";
      c.beginPath();
      c.ellipse(-2.5 * k, -4.6 * k, 2.6 * k, 1.3 * k, -0.35, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }
    if (style === "hijab_mod") {
      // Draped hijab top frame with gentle satin fold highlight
      c.fillStyle = "#3E6B6E";
      c.beginPath();
      c.arc(0, -0.8 * k, 8.7 * k * wf, Math.PI * 1.05, Math.PI * 1.95);
      c.quadraticCurveTo(5.6 * k * wf, -5.6 * k, 0, -5.1 * k);
      c.quadraticCurveTo(-5.6 * k * wf, -5.6 * k, -8.6 * k * wf, -2.0 * k);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#E4B963";
      c.beginPath();
      c.arc(3.8 * k * wf, 5.2 * k, 0.9 * k, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }
    if (style === "bun_senior") {
      // Dignified grey-silver streaked swept bun
      c.beginPath();
      c.arc(0, -10.0 * k, 3.8 * k, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, -2.2 * k, 8.4 * k * wf, Math.PI * 0.98, Math.PI * 2.02);
      c.quadraticCurveTo(3.5 * k, -4.8 * k, 0, -4.5 * k);
      c.quadraticCurveTo(-3.5 * k, -4.8 * k, -8.4 * k * wf, -2.2 * k);
      c.closePath();
      c.fill();
      c.stroke();
      // Subtle silver wave streak
      c.strokeStyle = "rgba(235, 240, 248, 0.65)";
      c.lineWidth = Math.max(0.8, 0.9 * k);
      c.beginPath();
      c.moveTo(-4.8 * k, -5.4 * k);
      c.quadraticCurveTo(-1 * k, -7.2 * k, 4.0 * k, -5.8 * k);
      c.stroke();
      c.restore();
      return;
    }
    if (style === "bun_pro") {
      c.beginPath();
      c.arc(0, -9.6 * k, 3.4 * k, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, -2.2 * k, 8.0 * k * wf, Math.PI, Math.PI * 2);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "short_part_classic") {
      // Neat classic parted hair with crisp side sweep
      c.beginPath();
      c.arc(0, -2.6 * k, 7.6 * k * wf, Math.PI * 0.96, Math.PI * 2.04);
      c.lineTo(7.4 * k * wf, -2.0 * k);
      c.quadraticCurveTo(1.8 * k, -6.2 * k, -2.8 * k, -4.0 * k);
      c.lineTo(-7.4 * k * wf, -2.2 * k);
      c.closePath();
      c.fill();
      c.stroke();
      // Crisp side-part seam
      c.strokeStyle = "rgba(245, 220, 195, 0.35)";
      c.lineWidth = Math.max(0.6, 0.6 * k);
      c.beginPath();
      c.moveTo(-2.8 * k, -4.2 * k);
      c.lineTo(-3.4 * k, -8.2 * k);
      c.stroke();
    } else if (style === "side_sweep") {
      // Modern calm youthful side sweep
      c.beginPath();
      c.arc(0, -2.6 * k, 8.3 * k * wf, Math.PI * 0.98, Math.PI * 2.02);
      c.lineTo(8.1 * k * wf, -1.6 * k);
      c.quadraticCurveTo(3.5 * k, -3.5 * k, -4.8 * k, -4.5 * k);
      c.lineTo(-8.2 * k * wf, -1.6 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "slick_back") {
      // Executive swept-back high-volume hair
      c.beginPath();
      c.arc(0, -2.4 * k, 8.1 * k * wf, Math.PI * 1.04, Math.PI * 1.96);
      c.lineTo(7.6 * k * wf, -4.4 * k);
      c.quadraticCurveTo(0, -6.6 * k, -7.6 * k * wf, -4.4 * k);
      c.closePath();
      c.fill();
      c.stroke();
      // Subtle comb lines
      c.strokeStyle = "rgba(255,255,255,0.16)";
      c.lineWidth = Math.max(0.6, 0.55 * k);
      for (let i = -3; i <= 3; i += 2) {
        c.beginPath();
        c.moveTo(i * k, -5.0 * k);
        c.lineTo(i * 1.2 * k, -9.0 * k);
        c.stroke();
      }
    } else if (style === "high_forehead") {
      // Tidy short crop sitting higher on temples
      c.beginPath();
      c.arc(0, -3.4 * k, 7.6 * k * wf, Math.PI * 1.08, Math.PI * 1.92);
      c.quadraticCurveTo(3.5 * k, -5.8 * k, 0, -5.4 * k);
      c.quadraticCurveTo(-3.5 * k, -5.8 * k, -7.2 * k * wf, -5.0 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "fringe_short") {
      // Neat modern short fringe bangs
      c.beginPath();
      c.arc(0, -2.5 * k, 7.8 * k * wf, Math.PI * 0.96, Math.PI * 2.04);
      c.lineTo(7.4 * k * wf, -2.0 * k);
      c.lineTo(4.0 * k, -3.3 * k);
      c.lineTo(1.2 * k, -2.5 * k);
      c.lineTo(-1.8 * k, -3.5 * k);
      c.lineTo(-4.8 * k, -2.6 * k);
      c.lineTo(-7.4 * k * wf, -2.0 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "textured_crop") {
      // Modern textured short gamer cut with lively layered tufts
      c.beginPath();
      c.moveTo(-7.9 * k * wf, -2.5 * k);
      c.lineTo(-7.4 * k * wf, -7.2 * k);
      c.lineTo(-4.8 * k, -9.2 * k);
      c.lineTo(-2.4 * k, -8.3 * k);
      c.lineTo(0.2 * k, -9.8 * k);
      c.lineTo(3.1 * k, -8.5 * k);
      c.lineTo(5.6 * k, -9.1 * k);
      c.lineTo(7.4 * k * wf, -6.8 * k);
      c.lineTo(7.9 * k * wf, -2.5 * k);
      c.lineTo(5.0 * k, -3.9 * k);
      c.lineTo(2.2 * k, -3.1 * k);
      c.lineTo(-0.5 * k, -4.1 * k);
      c.lineTo(-3.4 * k, -3.0 * k);
      c.lineTo(-5.8 * k, -4.0 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "spiky_trendy") {
      // Energetic spiky crown silhouette
      c.beginPath();
      c.moveTo(-7.8 * k * wf, -2.8 * k);
      c.lineTo(-6.8 * k * wf, -8.8 * k);
      c.lineTo(-3.6 * k, -6.9 * k);
      c.lineTo(-1.2 * k, -10.8 * k);
      c.lineTo(1.8 * k, -7.2 * k);
      c.lineTo(4.8 * k, -10.2 * k);
      c.lineTo(7.2 * k * wf, -6.2 * k);
      c.lineTo(7.8 * k * wf, -2.8 * k);
      c.quadraticCurveTo(0, -5.2 * k, -7.8 * k * wf, -2.8 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "quiff_mod") {
      // Voluminous modern pompadour/quiff
      c.beginPath();
      c.moveTo(-7.6 * k * wf, -2.4 * k);
      c.quadraticCurveTo(-8.2 * k * wf, -9.2 * k, -1.5 * k, -11.4 * k);
      c.bezierCurveTo(3.5 * k, -12.6 * k, 8.8 * k * wf, -8.5 * k, 7.6 * k * wf, -2.4 * k);
      c.quadraticCurveTo(0, -5.2 * k, -7.6 * k * wf, -2.4 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (style === "curly_short") {
      for (let a = -6; a <= 6; a += 3) {
        c.beginPath();
        c.arc(a * k * wf, (-5.5 - (Math.abs(a) < 4 ? 1.8 : 0)) * k, 3.3 * k, 0, Math.PI * 2);
        c.fill();
      }
    } else if (style === "bob_layered" || style === "bob_glam" || style === "bob_cut" || style === "long_straight" || style === "long_wavy") {
      // Soft side-parted front bangs frame
      c.beginPath();
      c.arc(0, -2.3 * k, 8.2 * k * wf, Math.PI * 0.96, Math.PI * 2.04);
      c.quadraticCurveTo(3.5 * k, -3.2 * k, -1.4 * k, -5.2 * k);
      c.quadraticCurveTo(-5.0 * k, -3.0 * k, -8.1 * k * wf, -2.2 * k);
      c.closePath();
      c.fill();
      c.stroke();
    } else {
      // short_part / neat_fade
      c.beginPath();
      c.arc(0, -2.2 * k, 8.1 * k * wf, Math.PI, Math.PI * 2);
      c.lineTo(7.6 * k * wf, -2.5 * k);
      c.lineTo(2 * k, -4.5 * k);
      c.lineTo(-7.6 * k * wf, -2.2 * k);
      c.closePath();
      c.fill();
      c.stroke();
    }

    // Specular 2.5D hair highlight crescent
    c.strokeStyle = "rgba(255, 255, 255, 0.25)";
    c.lineWidth = Math.max(0.9, 0.95 * k);
    c.beginPath();
    c.arc(0, -2.3 * k, 5.5 * k, Math.PI * 1.18, Math.PI * 1.66);
    c.stroke();
    c.restore();
  }

  function drawHeadAccessory(c, acc, k, wf) {
    if (!acc || acc === "none") return;
    c.save();
    if (acc === "peci") {
      // Classic velvet black Indonesian peci/kopiah
      c.fillStyle = "#181B22";
      c.strokeStyle = "#0F1116";
      c.lineWidth = Math.max(0.8, 0.6 * k);
      c.beginPath();
      c.moveTo(-7.8 * k * wf, -4.4 * k);
      c.lineTo(-6.9 * k * wf, -9.8 * k);
      c.quadraticCurveTo(0, -10.8 * k, 6.9 * k * wf, -9.8 * k);
      c.lineTo(7.8 * k * wf, -4.4 * k);
      c.quadraticCurveTo(0, -5.8 * k, -7.8 * k * wf, -4.4 * k);
      c.closePath();
      c.fill();
      c.stroke();
      // Subtle satin top sheen
      c.strokeStyle = "rgba(255,255,255,0.18)";
      c.lineWidth = Math.max(0.7, 0.7 * k);
      c.beginPath();
      c.moveTo(-5.2 * k * wf, -8.5 * k);
      c.lineTo(4.2 * k * wf, -8.7 * k);
      c.stroke();
    } else if (acc === "headband") {
      // Sporty creator headband across forehead
      c.fillStyle = "#E07A5F";
      c.strokeStyle = "#1B2A4A";
      c.lineWidth = Math.max(0.7, 0.5 * k);
      c.beginPath();
      c.roundRect(-8.0 * k * wf, -5.8 * k, 16.0 * k * wf, 2.3 * k, 1.0 * k);
      c.fill();
      c.stroke();
      c.fillStyle = "#F6F1E7";
      c.fillRect(-1.8 * k, -5.3 * k, 3.6 * k, 1.2 * k);
    } else if (acc === "earbuds") {
      // Clean wireless earbuds sitting at ear level
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = "#2F6F73";
      c.lineWidth = Math.max(0.6, 0.5 * k);
      c.beginPath();
      c.roundRect(-8.6 * k * wf, -0.3 * k, 1.6 * k, 3.1 * k, 0.7 * k);
      c.roundRect(7.0 * k * wf, -0.3 * k, 1.6 * k, 3.1 * k, 0.7 * k);
      c.fill();
      c.stroke();
    } else if (acc === "gaming_headset") {
      // Sleek over-ear gaming headset with padded cups, muted-cyan LED & boom mic
      c.strokeStyle = "#18202C";
      c.lineWidth = Math.max(1.8, 1.45 * k);
      c.beginPath();
      c.arc(0, -1.6 * k, 8.9 * k * wf, Math.PI * 1.03, Math.PI * 1.97);
      c.stroke();
      c.strokeStyle = "#2F6F73";
      c.lineWidth = Math.max(1.0, 0.75 * k);
      c.beginPath();
      c.arc(0, -1.8 * k, 8.9 * k * wf, Math.PI * 1.28, Math.PI * 1.72);
      c.stroke();
      c.fillStyle = "#202A3A";
      c.strokeStyle = "#11161F";
      c.lineWidth = Math.max(0.8, 0.6 * k);
      c.beginPath();
      c.roundRect(-9.7 * k * wf, -2.1 * k, 2.7 * k, 5.2 * k, 1.2 * k);
      c.roundRect(7.0 * k * wf, -2.1 * k, 2.7 * k, 5.2 * k, 1.2 * k);
      c.fill();
      c.stroke();
      c.fillStyle = "#6CD3B8";
      c.beginPath();
      c.roundRect(-8.9 * k * wf, -0.9 * k, 0.9 * k, 2.8 * k, 0.45 * k);
      c.roundRect(8.0 * k * wf, -0.9 * k, 0.9 * k, 2.8 * k, 0.45 * k);
      c.fill();
      c.strokeStyle = "#1A2230";
      c.lineWidth = Math.max(0.85, 0.68 * k);
      c.beginPath();
      c.moveTo(-8.2 * k * wf, 2.4 * k);
      c.quadraticCurveTo(-6.2 * k * wf, 4.9 * k, -2.9 * k, 4.3 * k);
      c.stroke();
      c.fillStyle = "#2F6F73";
      c.beginPath();
      c.ellipse(-2.8 * k, 4.3 * k, 0.95 * k, 0.68 * k, 0.15, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  function drawUnifiedHead(c, rawApp, k, opts) {
    const app = getNormApp(rawApp);
    const shift = opts.eyeShift || 0;
    const shape = app.faceShape || "oval";
    const wf = getFaceWidthFactor(shape);
    const moodVal = opts.moodVal || "base";
    const isPortrait = !!opts.isPortrait;

    // Bespoke 2.5D Editorial Caricature Engine (v1.4.0)
    if (HRD.Caricature && (app.presetId || app.sculptId) && HRD.Caricature.hasSpec(app.presetId || app.sculptId)) {
      const drawn = HRD.Caricature.drawBespokeHead(c, app, k, {
        eyeShift: shift,
        moodVal: moodVal,
        isBlinking: opts.isBlinking,
        talkOpen: opts.talkOpen,
        isPortrait: isPortrait,
        fallbackHairFront: drawHairFront,
        fallbackHairBack: drawHairBack
      });
      if (drawn) return;
    }

    // 1. Back hair layer (for long / bob / hijab styles)
    drawHairBack(c, app.hairStyle, app.hairColor, k, wf);

    // 2. Neck shadow
    c.fillStyle = shadeHex(app.skin, -14);
    if (isPortrait) {
      c.fillRect(-3 * k, 4.8 * k, 6 * k, 5 * k);
    } else {
      c.fillRect(-2.4 * k, 5.2 * k, 4.8 * k, 3 * k);
    }

    // 3. Ears (visible when not covered by hijab or long hair)
    if (app.hairStyle !== "hijab_mod" && app.hairStyle !== "long_straight" && app.hairStyle !== "long_wavy") {
      c.fillStyle = shadeHex(app.skin, -6);
      c.strokeStyle = "#1A253B";
      c.lineWidth = Math.max(0.7, 0.55 * k);
      c.beginPath();
      c.arc(-7.6 * k * wf, 0.3 * k, 1.55 * k, 0, Math.PI * 2);
      c.arc(7.6 * k * wf, 0.3 * k, 1.55 * k, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    // 4. Sculpted Face Shape with Volumetric Radial Shading
    const headGrad = c.createRadialGradient(-2.4 * k, -2.5 * k, 1.0 * k, 0, 0, 8.8 * k);
    headGrad.addColorStop(0, shadeHex(app.skin, 7));
    headGrad.addColorStop(0.76, app.skin);
    headGrad.addColorStop(1, shadeHex(app.skin, -11));
    c.fillStyle = headGrad;
    traceFaceShape(c, shape, k);
    c.fill();
    c.strokeStyle = "#1A253B";
    c.lineWidth = isPortrait ? 1.4 : 1.05;
    c.stroke();

    // 5. Cheek Blush
    c.fillStyle = "rgba(219, 124, 114, 0.22)";
    c.beginPath();
    c.ellipse(-3.6 * k * wf + shift, 1.8 * k, 1.5 * k, 0.82 * k, 0, 0, Math.PI * 2);
    c.ellipse(3.6 * k * wf + shift, 1.8 * k, 1.5 * k, 0.82 * k, 0, 0, Math.PI * 2);
    c.fill();

    // 6. Facial Hair (under nose/mouth)
    const fh = app.facialHair || "none";
    if (fh === "stubble") {
      c.fillStyle = "rgba(38, 42, 52, 0.20)";
      c.beginPath();
      c.ellipse(shift, 5.2 * k, 4.6 * k * wf, 2.3 * k, 0, 0, Math.PI);
      c.fill();
    } else if (fh === "mustache_neat") {
      c.fillStyle = app.hairColor;
      c.beginPath();
      c.moveTo(-3.2 * k + shift, 2.8 * k);
      c.quadraticCurveTo(-1.2 * k + shift, 1.6 * k, shift, 2.4 * k);
      c.quadraticCurveTo(1.2 * k + shift, 1.6 * k, 3.2 * k + shift, 2.8 * k);
      c.quadraticCurveTo(0 + shift, 3.3 * k, -3.2 * k + shift, 2.8 * k);
      c.closePath();
      c.fill();
    } else if (fh === "goatee") {
      c.fillStyle = app.hairColor;
      c.beginPath();
      c.ellipse(shift, 6.2 * k, 1.8 * k, 1.4 * k, 0, 0, Math.PI * 2);
      c.fill();
    }

    // 7. Distinct Nose Style
    const ns = app.noseStyle || "dot";
    c.save();
    if (ns === "straight") {
      c.strokeStyle = "rgba(110, 68, 45, 0.48)";
      c.lineWidth = Math.max(0.7, 0.65 * k);
      c.beginPath();
      c.moveTo(0.2 * k + shift, -0.4 * k);
      c.lineTo(0.5 * k + shift, 1.6 * k);
      c.lineTo(-0.4 * k + shift, 1.7 * k);
      c.stroke();
    } else if (ns === "prominent") {
      c.fillStyle = shadeHex(app.skin, -10);
      c.beginPath();
      c.ellipse(shift, 1.2 * k, 1.25 * k, 1.0 * k, 0, 0, Math.PI * 2);
      c.fill();
    } else if (ns === "button") {
      c.fillStyle = shadeHex(app.skin, -12);
      c.beginPath();
      c.arc(shift, 1.3 * k, 0.85 * k, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = "rgba(110, 68, 45, 0.35)";
      c.beginPath();
      c.arc(shift, 1.25 * k, 0.55 * k, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // 8. Front Hair Layer & Scalp Shine
    drawHairFront(c, app.hairStyle, app.hairColor, k, wf);

    // 9. Distinct Eye Styles + Blinking
    const ey = -0.6 * k;
    const ex = 2.45 * k * wf;
    const eyeStyle = app.eyeStyle || "round";
    if (opts.isBlinking || eyeStyle === "smile_eyes") {
      c.strokeStyle = "#18243A";
      c.lineWidth = Math.max(1.1, 0.75 * k);
      c.beginPath();
      if (eyeStyle === "smile_eyes" && !opts.isBlinking) {
        c.arc(-ex + shift, ey + 0.4 * k, 1.25 * k, Math.PI * 1.15, Math.PI * 1.85);
        c.moveTo(ex + shift - 1.25 * k, ey + 0.1 * k);
        c.arc(ex + shift, ey + 0.4 * k, 1.25 * k, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        c.moveTo(-ex - 1.1 * k + shift, ey);
        c.lineTo(-ex + 1.1 * k + shift, ey);
        c.moveTo(ex - 1.1 * k + shift, ey);
        c.lineTo(ex + 1.1 * k + shift, ey);
      }
      c.stroke();
    } else {
      const rx = eyeStyle === "narrow" ? 1.35 * k : (eyeStyle === "bright" ? 1.45 * k : 1.25 * k);
      const ry = eyeStyle === "narrow" ? 0.85 * k : (eyeStyle === "calm" ? 1.0 * k : (eyeStyle === "bright" ? 1.45 * k : 1.25 * k));
      c.fillStyle = "#18243A";
      c.beginPath();
      c.ellipse(-ex + shift, ey, rx, ry, 0, 0, Math.PI * 2);
      c.ellipse(ex + shift, ey, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(-ex - 0.32 * k + shift, ey - 0.35 * k, 0.42 * k, 0, Math.PI * 2);
      c.arc(ex - 0.32 * k + shift, ey - 0.35 * k, 0.42 * k, 0, Math.PI * 2);
      c.fill();
    }

    // 10. Distinct Eyebrows (reactive to moodVal!)
    const br = app.browStyle || "normal";
    c.strokeStyle = app.hairStyle === "bald_clean" ? "#262830" : shadeHex(app.hairColor, -8);
    c.lineCap = "round";
    c.lineWidth = (br === "thick" || br === "strong" ? 1.55 : 0.95) * Math.max(0.9, k * 0.72);
    const by = br === "high" ? -3.4 * k : -2.65 * k;
    c.beginPath();
    if (moodVal === "angry") {
      c.moveTo(-ex - 1.4 * k + shift, by - 0.9 * k);
      c.lineTo(-ex + 1.4 * k + shift, by + 0.5 * k);
      c.moveTo(ex + 1.4 * k + shift, by - 0.9 * k);
      c.lineTo(ex - 1.4 * k + shift, by + 0.5 * k);
    } else if (br === "arched") {
      c.moveTo(-ex - 1.4 * k + shift, by + 0.2 * k);
      c.quadraticCurveTo(-ex + shift, by - 1.3 * k, -ex + 1.4 * k + shift, by + 0.1 * k);
      c.moveTo(ex - 1.4 * k + shift, by + 0.1 * k);
      c.quadraticCurveTo(ex + shift, by - 1.3 * k, ex + 1.4 * k + shift, by + 0.2 * k);
    } else if (br === "strong") {
      c.moveTo(-ex - 1.5 * k + shift, by - 0.3 * k);
      c.lineTo(-ex + 1.4 * k + shift, by + 0.2 * k);
      c.moveTo(ex + 1.5 * k + shift, by - 0.3 * k);
      c.lineTo(ex - 1.4 * k + shift, by + 0.2 * k);
    } else {
      c.moveTo(-ex - 1.3 * k + shift, by);
      c.lineTo(-ex + 1.3 * k + shift, by);
      c.moveTo(ex - 1.3 * k + shift, by);
      c.lineTo(ex + 1.3 * k + shift, by);
    }
    c.stroke();

    // 11. Distinct Glasses Styles
    const gs = app.glassesStyle || (app.glasses ? "rect_thin" : "none");
    if (gs !== "none") {
      c.save();
      c.fillStyle = "rgba(210, 238, 246, 0.26)";
      c.strokeStyle = gs === "rect_thin" ? "#4B5563" : "#18212E";
      c.lineWidth = (gs === "bold_dark" ? 1.55 : (gs === "rect_thin" ? 0.72 : 1.05)) * Math.max(0.85, k * 0.72);
      if (gs === "round_retro") {
        c.beginPath();
        c.arc(-ex + shift, ey, 1.95 * k, 0, Math.PI * 2);
        c.fill(); c.stroke();
        c.beginPath();
        c.arc(ex + shift, ey, 1.95 * k, 0, Math.PI * 2);
        c.fill(); c.stroke();
      } else if (gs === "half_rim") {
        c.fillRect(-ex - 1.8 * k + shift, ey - 1.4 * k, 3.6 * k, 2.8 * k);
        c.fillRect(ex - 1.8 * k + shift, ey - 1.4 * k, 3.6 * k, 2.8 * k);
        c.beginPath();
        c.moveTo(-ex - 1.85 * k + shift, ey - 1.4 * k);
        c.lineTo(-ex + 1.85 * k + shift, ey - 1.4 * k);
        c.moveTo(ex - 1.85 * k + shift, ey - 1.4 * k);
        c.lineTo(ex + 1.85 * k + shift, ey - 1.4 * k);
        c.stroke();
      } else {
        c.fillRect(-ex - 1.85 * k + shift, ey - 1.4 * k, 3.7 * k, 2.85 * k);
        c.strokeRect(-ex - 1.85 * k + shift, ey - 1.4 * k, 3.7 * k, 2.85 * k);
        c.fillRect(ex - 1.85 * k + shift, ey - 1.4 * k, 3.7 * k, 2.85 * k);
        c.strokeRect(ex - 1.85 * k + shift, ey - 1.4 * k, 3.7 * k, 2.85 * k);
      }
      c.beginPath();
      c.moveTo(-ex + 1.85 * k + shift, ey - 0.1 * k);
      c.lineTo(ex - 1.85 * k + shift, ey - 0.1 * k);
      c.stroke();
      c.restore();
    }

    // 12. Distinct Mouth Styles (reactive to moodVal & talking!)
    const ms = app.mouthStyle || "warm_smile";
    c.strokeStyle = "#3B261E";
    c.lineWidth = Math.max(1.0, 0.72 * k);
    if (moodVal === "angry") {
      c.beginPath();
      c.arc(shift, 5.0 * k, 2.2 * k, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    } else if (moodVal === "sad") {
      c.beginPath();
      c.arc(shift, 5.1 * k, 2.1 * k, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    } else if (moodVal === "talking") {
      c.fillStyle = "#8C3B3B";
      c.beginPath();
      c.ellipse(shift, 3.5 * k, 1.85 * k, (0.75 + (opts.talkOpen || 0.8)) * k, 0, 0, Math.PI * 2);
      c.fill();
    } else if (moodVal === "happy" || ms === "wide_grin") {
      // Crisp bright smile with subtle white teeth fill
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(shift, 2.6 * k, (ms === "wide_grin" ? 2.7 : 2.3) * k, 0.08 * Math.PI, 0.92 * Math.PI);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (ms === "smirk") {
      c.beginPath();
      c.moveTo(-1.6 * k + shift, 3.6 * k);
      c.quadraticCurveTo(0.8 * k + shift, 3.8 * k, 2.2 * k + shift, 2.7 * k);
      c.stroke();
    } else if (ms === "poised") {
      c.strokeStyle = "#9C4A4E";
      c.beginPath();
      c.arc(shift, 2.7 * k, 2.0 * k, 0.2 * Math.PI, 0.8 * Math.PI);
      c.stroke();
    } else if (ms === "neutral") {
      c.beginPath();
      c.moveTo(-1.8 * k + shift, 3.5 * k);
      c.lineTo(1.8 * k + shift, 3.5 * k);
      c.stroke();
    } else {
      c.beginPath();
      c.arc(shift, 2.4 * k, 2.15 * k, 0.16 * Math.PI, 0.84 * Math.PI);
      c.stroke();
    }

    // 13. Top Head Accessories (Peci / Headband / Earbuds)
    drawHeadAccessory(c, app.accessory, k, wf);
  }

  function drawSpeechBubble(c, x, y, text) {
    c.save();
    c.font = "600 10.5px Segoe UI, sans-serif";
    const maxW = 165;
    const clipped = text.length > 34 ? text.slice(0, 33) + "…" : text;
    const tw = Math.min(maxW, c.measureText(clipped).width);
    const bw = tw + 16;
    const bh = 22;

    c.shadowColor = "rgba(19, 32, 58, 0.18)";
    c.shadowBlur = 5;
    c.fillStyle = "rgba(255, 255, 255, 0.97)";
    c.strokeStyle = "rgba(27, 42, 74, 0.25)";
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(x - bw * 0.5, y - bh, bw, bh, 7);
    c.fill();
    c.shadowBlur = 0;
    c.stroke();

    c.beginPath();
    c.moveTo(x - 4, y);
    c.lineTo(x + 4, y);
    c.lineTo(x, y + 5);
    c.closePath();
    c.fill();

    c.fillStyle = "#1B2A4A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(clipped, x, y - bh * 0.5);
    c.restore();
  }

  function drawCharacterPortrait(targetCanvas, char, moodOverride) {
    if (!targetCanvas || !char || !char.appearance) return;
    const pctx = targetCanvas.getContext("2d");
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    const app = getNormApp(char.appearance);

    pctx.clearRect(0, 0, w, h);
    const grad = pctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, char.kind === "director" ? "#263D67" : ((app.presetId || app.sculptId) ? "#C8E0DF" : "#D6E6E2"));
    grad.addColorStop(1, char.kind === "director" ? "#15233E" : "#EFE6D6");
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, w, h);

    pctx.fillStyle = "rgba(255,255,255,0.22)";
    pctx.beginPath();
    pctx.arc(w * 0.78, h * 0.24, w * 0.22, 0, Math.PI * 2);
    pctx.fill();

    pctx.save();
    pctx.translate(w * 0.5, h * 0.89);
    const k = w / 36.2;

    const og = pctx.createLinearGradient(-12 * k, -10 * k, 12 * k, 4 * k);
    og.addColorStop(0, shadeHex(app.outfit.top, 12));
    og.addColorStop(1, shadeHex(app.outfit.top, -14));
    pctx.fillStyle = og;
    pctx.beginPath();
    pctx.roundRect(-12 * k, -11 * k, 24 * k, 15 * k, 6 * k);
    pctx.fill();
    pctx.strokeStyle = "#1A253B";
    pctx.lineWidth = 1.4;
    pctx.stroke();

    pctx.fillStyle = app.outfit.accent;
    pctx.beginPath();
    pctx.moveTo(-4.5 * k, -11 * k);
    pctx.lineTo(4.5 * k, -11 * k);
    pctx.lineTo(0, -3.5 * k);
    pctx.closePath();
    pctx.fill();

    drawTorsoOutfitAccents(pctx, app, char, k, true);

    pctx.translate(0, -18.2 * k);
    const moodVal = typeof moodOverride === "string"
      ? (moodOverride === "neutral" ? "base" : moodOverride)
      : ((char.mood || 75) >= 65 ? "happy" : ((char.mood || 75) < 42 ? "sad" : "base"));

    drawUnifiedHead(pctx, app, k, {
      eyeShift: 0,
      moodVal: moodVal,
      isBlinking: false,
      talkOpen: 0,
      isPortrait: true
    });

    pctx.restore();
  }

  function renderWorldFX(dt) {
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const c = confettiParticles[i];
      c.age += dt;
      if (c.age >= c.life) {
        confettiParticles.splice(i, 1);
        continue;
      }
      c.vy += 120 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;

      const alpha = 1 - (c.age / c.life);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size * 0.5, -c.size * 0.35, c.size, c.size * 0.7);
      ctx.restore();
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.age += dt;
      if (ft.age >= ft.life) {
        floatingTexts.splice(i, 1);
        continue;
      }
      const prog = ft.age / ft.life;
      const p = gridToIso(ft.gx, ft.gy, 56 + prog * 34);
      const alpha = prog < 0.7 ? 1 : 1 - (prog - 0.7) / 0.3;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = "800 12px Segoe UI, sans-serif";
      const tw = ctx.measureText(ft.text).width;
      ctx.fillStyle = "rgba(19, 32, 58, 0.86)";
      ctx.beginPath();
      ctx.roundRect(p.x - tw * 0.5 - 8, p.y - 10, tw + 16, 20, 8);
      ctx.fill();
      ctx.fillStyle = ft.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ft.text, p.x, p.y);
      ctx.restore();
    }
  }

  function render(state, dt, selectedCharId, hoveredCharId) {
    if (!ctx) return;
    timeSec += dt;

    if (cam.lerping) {
      const a = Math.min(1, dt * 6.5);
      cam.x += (cam.targetX - cam.x) * a;
      cam.y += (cam.targetY - cam.y) * a;
      cam.zoom += (cam.targetZoom - cam.zoom) * a;
      if (Math.abs(cam.targetX - cam.x) < 0.5 && Math.abs(cam.targetY - cam.y) < 0.5 && Math.abs(cam.targetZoom - cam.zoom) < 0.005) {
        cam.lerping = false;
      }
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const hour = (state.timeMinutes || 480) / 60;
    const isMorning = hour < 10.5;
    const isLate = hour >= 15.5;
    const theme = getTheme(state);
    const activeBr = (HRD.Systems && HRD.Systems.getActiveBranch) ? HRD.Systems.getActiveBranch() : null;
    const isClosing = state.dayPhase === "closing";
    const bgPair = (isLate || isClosing) ? theme.bgLate : (isMorning ? theme.bgMorning : theme.bgDay);
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, bgPair[0]);
    bgGrad.addColorStop(1, bgPair[1]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(cam.x, cam.y);

    drawFloorAndWalls(state);

    const renderables = [];
    const stage = activeBr ? Math.max(2, activeBr.targetHeadcount > 6 ? 3 : 2) : (state.stage || 1);
    const occupiedWs = new Set();
    const wsRoster = activeBr ? (activeBr.staff || []) : (state.employees || []);
    wsRoster.forEach(function (e) {
      if (!e.onLeave && e.commuteState !== "away" && e.workstationId) occupiedWs.add(e.workstationId);
    });

    HRD.CONFIG.WORKSTATIONS.forEach(function (ws) {
      if (ws.minStage <= stage) {
        renderables.push({
          depth: ws.deskX + ws.deskY + 0.15,
          draw: function () { drawWorkstation(ws, state, occupiedWs.has(ws.id), isLate || isClosing); }
        });
      }
    });

    renderables.push({
      depth: 13.5,
      draw: function () { drawRoomDecorations(state); }
    });

    HRD.CONFIG.FURNITURE.forEach(function (f) {
      const depthBias = f.overlay ? 0.45 : 0.1;
      renderables.push({
        depth: f.x + (f.w || 1) * 0.5 - 0.5 + f.y + (f.h || 1) * 0.5 - 0.5 + depthBias,
        draw: function () { drawFurnitureItem(f, state, isLate); }
      });
    });

    charHitboxes = [];
    badgeHitboxes = [];
    const seenIds = new Set();
    const allChars = [];
    if (activeBr) {
      if (activeBr.hrLeadChar) allChars.push(activeBr.hrLeadChar);
      (activeBr.staff || []).forEach(function (s) { allChars.push(s); });
      (activeBr.departingChars || []).forEach(function (dc) { allChars.push(dc); });
    } else {
      if (state.director) allChars.push(state.director);
      if (state.hrManager) allChars.push(state.hrManager);
      (state.employees || []).forEach(function (e) { allChars.push(e); });
      (state.candidates || []).forEach(function (c) { allChars.push(c); });
      (state.visitors || []).forEach(function (v) { allChars.push(v); });
      (state.departingChars || []).forEach(function (dc) { allChars.push(dc); });
    }

    allChars.forEach(function (ch) {
      if (seenIds.has(ch.id)) return;
      seenIds.add(ch.id);
      renderables.push({
        depth: ch.x + ch.y + 0.35,
        draw: function () {
          drawCharacter(ch, state, ch.id === selectedCharId, ch.id === hoveredCharId);
        }
      });
    });

    renderables.sort(function (a, b) { return a.depth - b.depth; });
    for (let i = 0; i < renderables.length; i++) {
      renderables[i].draw();
    }

    renderWorldFX(dt);
    ctx.restore();

    if (isLate || isClosing) {
      const warmth = isClosing ? 0.14 : Math.min(0.11, ((hour - 15.5) / 1.5) * 0.11);
      ctx.fillStyle = "rgba(232, 168, 92, " + warmth.toFixed(3) + ")";
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  function hitTestBadge(sx, sy) {
    for (let i = badgeHitboxes.length - 1; i >= 0; i--) {
      const b = badgeHitboxes[i];
      if (Math.hypot(sx - b.x, sy - b.y) <= Math.max(26, b.r)) {
        return b;
      }
    }
    return null;
  }

  function hitTestCharacter(sx, sy) {
    for (let i = charHitboxes.length - 1; i >= 0; i--) {
      const hb = charHitboxes[i];
      if (Math.hypot(sx - hb.x, sy - hb.y) <= Math.max(26, hb.r)) {
        return hb.char;
      }
    }
    return null;
  }

  function hitTestRoom(sx, sy) {
    const g = screenToGrid(sx, sy);
    const roomId = HRD.Pathfinding.getRoomAt(g.x, g.y);
    if (!roomId) return null;
    return HRD.CONFIG.ROOMS.find(function (r) { return r.id === roomId; }) || null;
  }

  return {
    init: init,
    resize: resize,
    render: render,
    resetCamera: resetCamera,
    focusRoom: focusRoom,
    focusGrid: focusGrid,
    panBy: panBy,
    zoomBy: zoomBy,
    spawnFloatingText: spawnFloatingText,
    spawnConfetti: spawnConfetti,
    hitTestBadge: hitTestBadge,
    hitTestCharacter: hitTestCharacter,
    hitTestRoom: hitTestRoom,
    drawCharacterPortrait: drawCharacterPortrait
  };
})();
