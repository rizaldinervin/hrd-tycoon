const CANDIDATE_POOL = [
  {
    name: "Claire",
    role: "Senior Business Analyst",
    img: "assets/characters/claire/claire_normal.png",
    outfitColor: "#16264c",
    quote: "Saya lulusan Harvard dan 5 tahun di Google, gaji 15 juta itu standar buat saya!",
    cvClaim: "S1 Harvard & 5 Thn Google",
    expectedSalary: 15000000,
    fairSalary: 8000000,
    isFake: true,
    auditNote: "🚨 PALSU! Tidak tahu letak Harvard & di Google cuma pakai Google Search!",
    productivity: -1500000
  },
  {
    name: "Budi",
    role: "IT & Server Supervisor",
    img: "assets/characters/budi/budi_normal.png",
    outfitColor: "#475569",
    quote: "Pengalaman saya 8 tahun pegang server raksasa, Pak! Dijamin aman!",
    cvClaim: "Pengalaman IT 8 Tahun",
    expectedSalary: 12000000,
    fairSalary: 7500000,
    isFake: true,
    auditNote: "🚨 PALSU! Umurnya baru 23 tahun & panik saat ditanya perintah dasar jaringan!",
    productivity: -1200000
  },
  {
    name: "Rina",
    role: "Product Strategist",
    img: "assets/characters/rina/rina_normal.png",
    outfitColor: "#2563eb",
    quote: "Portofolio saya terbukti menaikkan omzet 40%. Saya minta gaji sesuai hasil kerja.",
    cvClaim: "S2 Cum Laude & Portofolio Nyata",
    expectedSalary: 16000000,
    fairSalary: 13500000,
    isFake: false,
    auditNote: "✅ ASLI & JENIUS! Portofolio terverifikasi, mampu mencetak profit besar!",
    productivity: 4500000
  },
  {
    name: "Dewi (Titipan)",
    role: "Staff Administrasi / Finance",
    img: "assets/characters/dewi/dewi_normal.png",
    outfitColor: "#ec4899",
    quote: "Maaf Pak/Bu, saya disuruh Paman Direktur melamar ke sini... saya siap belajar.",
    cvClaim: "Lulusan SMA & Rekomendasi Direktur",
    expectedSalary: 6500000,
    fairSalary: 4200000,
    isFake: false,
    auditNote: "✅ JUJUR & RAJIN! Cocok mulai dari Tawaran Ketat (Posisi Magang/Admin).",
    productivity: 2000000
  },
  {
    name: "Pak Direktur",
    role: "Konsultan Eksekutif",
    img: "assets/characters/supporting/direktur_normal.png",
    outfitColor: "#b91c1c",
    quote: "Saya meninjau kinerja divisi HRD hari ini. Pastikan anggaran dan kualitas SDM terjaga!",
    cvClaim: "Inspeksi Manajemen Pusat",
    expectedSalary: 10000000,
    fairSalary: 10000000,
    isFake: false,
    auditNote: "✅ VIP DIREKSI! Menyetujui anggaran operasional menambah bonus reputasi!",
    productivity: 3500000
  }
];

const WAYPOINTS = {
  door: { x: 14, y: 73 },
  chairs: [
    { x: 25, y: 47 },
    { x: 30, y: 41 },
    { x: 35, y: 35 },
    { x: 40, y: 29 }
  ],
  hrdDesk: { x: 54, y: 55 },
  workDesks: [
    { x: 67, y: 37 },
    { x: 76, y: 46 },
    { x: 65, y: 64 },
    { x: 75, y: 72 }
  ]
};

const UPGRADES = [
  { id: "coffee", name: "☕ Mesin Kopi Premium", desc: "Pelamar lebih sabar menunggu (+30% waktu antre)", cost: 4000000, bought: false },
  { id: "ai_cv", name: "🤖 Software Audit CV Otomatis", desc: "Otomatis membongkar CV palsu tanpa biaya audit", cost: 7500000, bought: false },
  { id: "lounge", name: "🛋️ Ruang Tunggu Eksekutif", desc: "Pendapatan harian kantor naik +Rp 2.500.000", cost: 10000000, bought: false }
];

const DAYS = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];

let state = {
  day: 1,
  minutes: 8 * 60,
  speed: 1,
  money: 50000000,
  rating: 4.0,
  xp: 25,
  ticketCounter: 101,
  queue: [],
  activeTicket: null,
  walkers: [],
  employees: [
    { name: "Sari (Admin HR)", role: "Staff HR", salary: 4500000, productivity: 2200000 }
  ],
  soundOn: true
};

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playTone(freq, type = "sine", duration = 0.12) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function formatRp(num) {
  return "Rp " + Math.round(num).toLocaleString("id-ID");
}

function spawnFloatingMoney(x, y, amount) {
  const layer = document.getElementById("floating-fx-layer");
  const el = document.createElement("div");
  const isPlus = amount >= 0;
  el.className = `floating-money ${isPlus ? "plus" : "minus"}`;
  el.style.left = `${x}%`;
  el.style.top = `${y - 8}%`;
  el.textContent = `${isPlus ? "+" : ""}${formatRp(amount)}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function createWalkerElement(walker) {
  const layer = document.getElementById("walkers-layer");
  const el = document.createElement("div");
  el.className = "npc-walker";
  el.id = `walker-${walker.id}`;
  el.style.left = `${walker.x}%`;
  el.style.top = `${walker.y}%`;
  el.innerHTML = `
    <div class="walker-bubble" id="bubble-${walker.id}">${walker.bubble}</div>
    <div class="walker-body-wrap">
      <div class="walker-head">
        <img src="${walker.img}" onerror="this.src='assets/characters/claire/claire_normal.png'" alt="${walker.name}" />
      </div>
      <div class="walker-torso" style="background:${walker.outfitColor}"></div>
      <div class="walker-legs">
        <div class="walker-leg leg-left"></div>
        <div class="walker-leg leg-right"></div>
      </div>
    </div>
    <div class="walker-shadow"></div>
    <div class="walker-nametag">${walker.name}</div>
  `;

  el.onclick = () => {
    if (walker.mode === "waiting" || walker.mode === "interviewing") {
      openDossier(walker.id);
    }
  };

  layer.appendChild(el);
  walker.el = el;
}

function setWalkerDestination(walker, destX, destY, onArrive) {
  walker.targetX = destX;
  walker.targetY = destY;
  walker.onArrive = onArrive;
}

function updateWalkerBubble(walker, text) {
  walker.bubble = text;
  const b = document.getElementById(`bubble-${walker.id}`);
  if (b) b.textContent = text;
}

function spawnApplicant() {
  if (state.queue.length >= 4) return;

  const occupiedChairs = state.queue.map((q) => q.chairIndex);
  let freeChairIndex = [0, 1, 2, 3].find((idx) => !occupiedChairs.includes(idx));
  if (freeChairIndex === undefined) return;

  const template = CANDIDATE_POOL[Math.floor(Math.random() * CANDIDATE_POOL.length)];
  const maxPatience = UPGRADES[0].bought ? 130 : 100;
  const id = state.ticketCounter++;

  const ticket = {
    id,
    ...template,
    chairIndex: freeChairIndex,
    patience: maxPatience,
    maxPatience,
    audited: UPGRADES[1].bought
  };

  const walker = {
    id,
    name: template.name,
    img: template.img,
    outfitColor: template.outfitColor,
    productivity: template.productivity,
    x: WAYPOINTS.door.x,
    y: WAYPOINTS.door.y,
    targetX: WAYPOINTS.door.x,
    targetY: WAYPOINTS.door.y,
    mode: "waiting",
    bubble: ticket.audited ? (ticket.isFake ? "🚨" : "✅") : "📋",
    workTimer: 0,
    el: null
  };

  createWalkerElement(walker);
  const chairPos = WAYPOINTS.chairs[freeChairIndex];
  setWalkerDestination(walker, chairPos.x, chairPos.y, () => {
    updateWalkerBubble(walker, ticket.audited ? (ticket.isFake ? "🚨" : "✅") : "⏳");
  });

  state.queue.push(ticket);
  state.walkers.push(walker);
  playTone(580, "triangle", 0.1);
  renderQueue();
}

function animateWalkers() {
  if (state.speed > 0) {
    const moveStep = 0.24 * state.speed;

    state.walkers.forEach((w) => {
      const dx = w.targetX - w.x;
      const dy = w.targetY - w.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.4) {
        w.x += (dx / dist) * Math.min(moveStep, dist);
        w.y += (dy / dist) * Math.min(moveStep, dist);

        if (w.el) {
          w.el.classList.add("is-walking");
          w.el.classList.remove("is-working");
          if (dx < -0.1) w.el.classList.add("facing-left");
          else if (dx > 0.1) w.el.classList.remove("facing-left");
          w.el.style.left = `${w.x}%`;
          w.el.style.top = `${w.y}%`;
        }
      } else {
        if (w.el) {
          w.el.classList.remove("is-walking");
          if (w.mode === "working") w.el.classList.add("is-working");
        }
        if (w.onArrive) {
          const cb = w.onArrive;
          w.onArrive = null;
          cb();
        }
      }

      if (w.mode === "working" && dist <= 0.4) {
        w.workTimer += state.speed;
        if (w.workTimer >= 420) {
          w.workTimer = 0;
          const tickIncome = Math.round(w.productivity / 4);
          state.money += tickIncome;
          spawnFloatingMoney(w.x, w.y, tickIncome);
          renderHUD();
        }
      }
    });
  }
  requestAnimationFrame(animateWalkers);
}

function renderHUD() {
  const dayName = DAYS[(state.day - 1) % DAYS.length];
  document.getElementById("day-display").textContent = `📅 HARI ${state.day} - ${dayName}`;

  const hrs = String(Math.floor(state.minutes / 60)).padStart(2, "0");
  const mins = String(state.minutes % 60).padStart(2, "0");
  document.getElementById("clock-display").textContent = `🕒 ${hrs}:${mins}`;

  document.getElementById("money-display").textContent = formatRp(state.money);

  const clampedRating = Math.max(1, Math.min(5, state.rating));
  const fullStars = Math.round(clampedRating);
  document.getElementById("stars-display").textContent = "⭐".repeat(fullStars) + "☆".repeat(5 - fullStars);
  document.getElementById("rating-text").textContent = `${clampedRating.toFixed(1)} / 5.0`;

  let rank = "HR Magang";
  if (state.xp >= 300) rank = "Legenda HRD Korporat";
  else if (state.xp >= 180) rank = "HR Manager Senior";
  else if (state.xp >= 90) rank = "HR Supervisor";

  document.getElementById("rank-title").textContent = rank;
  document.getElementById("xp-bar-fill").style.width = `${Math.min(100, state.xp % 100)}%`;
}

function renderQueue() {
  const list = document.getElementById("ticket-list");
  document.getElementById("queue-count").textContent = `${state.queue.length}/4`;
  list.innerHTML = "";

  state.queue.forEach((t) => {
    const pct = Math.max(0, (t.patience / t.maxPatience) * 100);
    const item = document.createElement("div");
    item.className = `ticket-item ${pct < 35 ? "urgent" : ""}`;
    item.innerHTML = `
      <div class="ticket-title">
        <span>#${t.id} ${t.name}</span>
        <span>${t.audited ? (t.isFake ? "🚨" : "✅") : "❓"}</span>
      </div>
      <div class="ticket-sub">${t.role}</div>
      <div class="patience-bar-bg">
        <div class="patience-bar-fill" style="width:${pct}%; background:${pct < 35 ? '#dc2626' : '#16a34a'}"></div>
      </div>
    `;
    item.onclick = () => openDossier(t.id);
    list.appendChild(item);
  });
}

function openDossier(ticketId) {
  const ticket = state.queue.find((q) => q.id === ticketId);
  if (!ticket) return;

  state.activeTicket = ticket;
  playTone(520, "sine", 0.08);

  const walker = state.walkers.find((w) => w.id === ticket.id);
  if (walker) {
    walker.mode = "interviewing";
    updateWalkerBubble(walker, "💬 Wawancara");
    setWalkerDestination(walker, WAYPOINTS.hrdDesk.x, WAYPOINTS.hrdDesk.y, null);
  }

  const imgEl = document.getElementById("cand-img");
  imgEl.src = ticket.img;
  imgEl.onerror = () => {
    imgEl.src = "assets/characters/claire/claire_normal.png";
  };

  document.getElementById("cand-name-tag").textContent = ticket.name;
  document.getElementById("cand-ticket-id").textContent = `BERKAS #${ticket.id}`;
  document.getElementById("cand-role-badge").textContent = ticket.role;
  document.getElementById("cand-quote").textContent = `"${ticket.quote}"`;
  document.getElementById("cand-cv-claim").textContent = ticket.cvClaim;
  document.getElementById("cand-expected-salary").textContent = formatRp(ticket.expectedSalary);

  updateAuditUI(ticket);

  const lowSalary = Math.round(ticket.fairSalary * 0.65);
  const fairSalary = ticket.fairSalary;
  const highSalary = Math.round(ticket.expectedSalary * 1.05);

  document.getElementById("offer-low-price").textContent = formatRp(lowSalary);
  document.getElementById("offer-low-chance").textContent = ticket.name.includes("Dewi")
    ? "🟢 Peluang Terima: 85% (Cocok!)"
    : "🟡 Peluang Terima: 30%";

  document.getElementById("offer-fair-price").textContent = formatRp(fairSalary);
  document.getElementById("offer-fair-chance").textContent = "🟢 Peluang Terima: 80%";

  document.getElementById("offer-high-price").textContent = formatRp(highSalary);
  document.getElementById("offer-high-chance").textContent = "🟢 Peluang Terima: 100%";

  document.getElementById("decision-stamp").classList.add("hidden");
  document.getElementById("dossier-overlay").classList.remove("hidden");
}

function updateAuditUI(ticket) {
  const resEl = document.getElementById("cand-audit-result");
  const btnEl = document.getElementById("btn-audit-cv");
  if (ticket.audited) {
    resEl.textContent = ticket.auditNote;
    resEl.className = ticket.isFake ? "audit-fake" : "audit-clean";
    btnEl.disabled = true;
    btnEl.textContent = "✓ Sudah Diaudit";
  } else {
    resEl.textContent = "🔍 Status CV: Belum diaudit (Cek keaslian sebelum merekrut!)";
    resEl.className = "audit-hidden";
    btnEl.disabled = false;
    btnEl.textContent = "🔍 Audit CV (Rp 500rb)";
  }
}

function finishInterview(accepted, stampText, bannerMsg) {
  const ticket = state.activeTicket;
  if (!ticket) return;

  const stamp = document.getElementById("decision-stamp");
  document.getElementById("stamp-main-text").textContent = stampText;
  document.getElementById("stamp-sub-text").textContent = `BERKAS #${ticket.id}`;
  stamp.className = `stamp ${accepted ? "" : "rejected"}`;

  playTone(accepted ? 660 : 220, "square", 0.18);
  document.getElementById("event-banner").textContent = bannerMsg;

  const walker = state.walkers.find((w) => w.id === ticket.id);

  setTimeout(() => {
    document.getElementById("dossier-overlay").classList.add("hidden");
    state.queue = state.queue.filter((q) => q.id !== ticket.id);
    state.activeTicket = null;

    if (walker) {
      if (accepted) {
        const usedDesks = state.walkers.filter((w) => w.mode === "working").map((w) => w.deskIndex);
        const freeDesk = [0, 1, 2, 3].find((idx) => !usedDesks.includes(idx));

        if (freeDesk !== undefined) {
          walker.mode = "working";
          walker.deskIndex = freeDesk;
          updateWalkerBubble(walker, ticket.isFake ? "😈 Malas" : "💻 Kerja");
          const deskPos = WAYPOINTS.workDesks[freeDesk];
          setWalkerDestination(walker, deskPos.x, deskPos.y, null);
        } else {
          walker.mode = "leaving";
          updateWalkerBubble(walker, "🎉 Cabang");
          setWalkerDestination(walker, WAYPOINTS.door.x, WAYPOINTS.door.y, () => removeWalker(walker.id));
        }
      } else {
        walker.mode = "leaving";
        updateWalkerBubble(walker, "💢 Ditolak");
        setWalkerDestination(walker, WAYPOINTS.door.x, WAYPOINTS.door.y, () => removeWalker(walker.id));
      }
    }

    renderQueue();
    renderHUD();
  }, 900);
}

function removeWalker(id) {
  const idx = state.walkers.findIndex((w) => w.id === id);
  if (idx !== -1) {
    if (state.walkers[idx].el) state.walkers[idx].el.remove();
    state.walkers.splice(idx, 1);
  }
}

document.getElementById("btn-audit-cv").onclick = () => {
  if (!state.activeTicket || state.activeTicket.audited) return;
  if (state.money < 500000) {
    alert("Anggaran HR tidak cukup untuk biaya audit!");
    return;
  }
  state.money -= 500000;
  state.activeTicket.audited = true;
  playTone(740, "sine", 0.12);
  updateAuditUI(state.activeTicket);
  renderHUD();
  renderQueue();
};

document.querySelectorAll(".offer-card").forEach((card) => {
  card.onclick = () => {
    const t = state.activeTicket;
    if (!t) return;
    const tier = card.dataset.tier;

    let offeredSalary = t.fairSalary;
    let chance = 0.8;

    if (tier === "low") {
      offeredSalary = Math.round(t.fairSalary * 0.65);
      chance = t.name.includes("Dewi") ? 0.85 : 0.3;
    } else if (tier === "high") {
      offeredSalary = Math.round(t.expectedSalary * 1.05);
      chance = 1.0;
    }

    if (Math.random() <= chance) {
      state.money -= offeredSalary;
      state.employees.push({
        name: t.name,
        role: tier === "low" ? `Magang ${t.role}` : t.role,
        salary: offeredSalary,
        productivity: t.productivity
      });

      if (t.isFake) {
        state.rating -= 0.6;
        finishInterview(true, "DITERIMA", `⚠️ Waduh! ${t.name} ber-CV palsu duduk di meja kerja & merugikan divisi!`);
      } else {
        state.rating += 0.3;
        state.xp += 35;
        finishInterview(true, "DITERIMA", `🎉 ${t.name} berjalan ke meja kerjanya & siap menghasilkan profit!`);
      }
    } else {
      finishInterview(false, "BATAL", `💬 ${t.name} menolak tawaran gaji terlalu rendah dan berjalan keluar.`);
    }
  };
});

document.getElementById("btn-reject-cand").onclick = () => {
  const t = state.activeTicket;
  if (!t) return;

  if (t.isFake) {
    state.rating += 0.4;
    state.xp += 45;
    finishInterview(false, "DITOLAK", `🕵️ Tepat sekali! Anda mengusir pelamar ber-CV palsu (${t.name})!`);
  } else {
    state.rating -= 0.2;
    finishInterview(false, "DITOLAK", `📋 Anda menolak lamaran ${t.name}.`);
  }
};

document.getElementById("btn-close-dossier").onclick = () => {
  if (state.activeTicket) {
    const walker = state.walkers.find((w) => w.id === state.activeTicket.id);
    if (walker) {
      walker.mode = "waiting";
      updateWalkerBubble(walker, "⏳");
      const chairPos = WAYPOINTS.chairs[state.activeTicket.chairIndex];
      setWalkerDestination(walker, chairPos.x, chairPos.y, null);
    }
    state.activeTicket = null;
  }
  document.getElementById("dossier-overlay").classList.add("hidden");
};

document.getElementById("btn-call-next").onclick = () => {
  if (state.queue.length > 0) openDossier(state.queue[0].id);
  else spawnApplicant();
};

document.getElementById("btn-open-dossier").onclick = () => {
  if (state.activeTicket) openDossier(state.activeTicket.id);
  else if (state.queue.length > 0) openDossier(state.queue[0].id);
};

document.getElementById("btn-employees").onclick = () => {
  const body = document.getElementById("submodal-body");
  document.getElementById("submodal-title").textContent = `👥 Daftar Karyawan Aktif (${state.employees.length} Orang)`;
  body.innerHTML = state.employees.map((emp) => `
    <div class="list-row">
      <div><strong>${emp.name}</strong><br><small>${emp.role}</small></div>
      <div style="text-align:right">
        <span style="color:#dc2626">Gaji: ${formatRp(emp.salary)}/hr</span><br>
        <small style="color:${emp.productivity >= 0 ? '#16a34a' : '#dc2626'}">
          Kontribusi: ${emp.productivity >= 0 ? '+' : ''}${formatRp(emp.productivity)}/hr
        </small>
      </div>
    </div>
  `).join("");
  document.getElementById("submodal-overlay").classList.remove("hidden");
};

document.getElementById("btn-upgrade").onclick = () => {
  const body = document.getElementById("submodal-body");
  document.getElementById("submodal-title").textContent = "🏢 Upgrade Fasilitas Kantor HRD";
  body.innerHTML = UPGRADES.map((u, idx) => `
    <div class="list-row">
      <div><strong>${u.name}</strong><br><small>${u.desc}</small></div>
      <button class="buy-btn" ${u.bought || state.money < u.cost ? "disabled" : ""} onclick="buyUpgrade(${idx})">
        ${u.bought ? "Terpasang" : formatRp(u.cost)}
      </button>
    </div>
  `).join("");
  document.getElementById("submodal-overlay").classList.remove("hidden");
};

window.buyUpgrade = function (idx) {
  const u = UPGRADES[idx];
  if (u.bought || state.money < u.cost) return;
  state.money -= u.cost;
  u.bought = true;
  state.xp += 40;
  playTone(800, "triangle", 0.15);
  renderHUD();
  document.getElementById("btn-upgrade").click();
};

document.getElementById("btn-close-submodal").onclick = () => {
  document.getElementById("submodal-overlay").classList.add("hidden");
};

document.getElementById("btn-audio").onclick = () => {
  state.soundOn = !state.soundOn;
  document.getElementById("audio-icon").textContent = state.soundOn ? "🔊" : "🔇";
};

document.querySelectorAll(".speed-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.speed = Number(btn.dataset.speed);
  };
});

setInterval(() => {
  if (state.speed === 0) return;

  state.minutes += state.speed;

  if (Math.random() < 0.08 * state.speed && state.queue.length < 4) {
    spawnApplicant();
  }

  state.queue.forEach((t) => {
    if (!state.activeTicket || state.activeTicket.id !== t.id) {
      t.patience -= 0.4 * state.speed;
    }
  });

  const expired = state.queue.filter((t) => t.patience <= 0);
  if (expired.length > 0) {
    expired.forEach((t) => {
      const w = state.walkers.find((wk) => wk.id === t.id);
      if (w) {
        w.mode = "leaving";
        updateWalkerBubble(w, "😤 Kelamaan!");
        setWalkerDestination(w, WAYPOINTS.door.x, WAYPOINTS.door.y, () => removeWalker(w.id));
      }
    });
    state.queue = state.queue.filter((t) => t.patience > 0);
    state.rating -= 0.15 * expired.length;
    document.getElementById("event-banner").textContent = "⏰ Pelamar kesal menunggu terlalu lama dan berjalan pulang!";
  }

  if (state.minutes >= 17 * 60) {
    let totalProd = UPGRADES[2].bought ? 6500000 : 4000000;
    let totalSalary = 0;
    state.employees.forEach((e) => {
      totalProd += e.productivity;
      totalSalary += e.salary;
    });
    const netDaily = totalProd - totalSalary;
    state.money += netDaily;
    state.day += 1;
    state.minutes = 8 * 60;
    document.getElementById("event-banner").textContent =
      `📊 Rekap Hari Kemarin: Laba Bersih Divisi ${netDaily >= 0 ? "+" : ""}${formatRp(netDaily)}!`;
    spawnApplicant();
  }

  renderHUD();
  renderQueue();
}, 650);

spawnApplicant();
setTimeout(spawnApplicant, 1200);
renderHUD();
renderQueue();
requestAnimationFrame(animateWalkers);