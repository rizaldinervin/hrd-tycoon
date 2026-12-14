(function () {
  "use strict";

  var SAVE_KEY = "hrdsim_office_chaos_save_v1";
  var SET_KEY = "hrdsim_office_chaos_settings_v1";

  /* =====================================================
     PENYIMPANAN (localStorage, aman bila diblokir)
     ===================================================== */
  function readJSON(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function writeJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* diabaikan */ }
  }
  function removeKey(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* diabaikan */ }
  }

  /* =====================================================
     SOUND MANAGER — 100% Web Audio API (tanpa file mp3)
     ===================================================== */
  var SoundManager = (function () {
    var enabled = true;
    var unlocked = false;
    var ctx = null;
    var master = null;
    var bgmTimer = null;
    var bgmStep = 0;
    var STEP_MS = 440;

    var MELODY = [
      659, 0, 784, 0, 880, 784, 0, 659,
      587, 0, 659, 0, 784, 659, 0, 587,
      523, 0, 587, 659, 0, 587, 523, 0,
      587, 0, 784, 0, 659, 0, 587, 0
    ];
    var BASS = [130.81, 110.0, 87.31, 98.0];

    function getCtx() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { return null; }
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.8;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") { ctx.resume(); }
      return ctx;
    }

    function tone(freq, start, dur, type, vol, endFreq) {
      var c = getCtx();
      if (!c) { return; }
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) { osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur); }
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    }

    var SYNTH = {
      click: function (t) { tone(900, t, 0.06, "square", 0.12, 600); },
      notify: function (t) {
        tone(1319, t, 0.55, "sine", 0.25);
        tone(1976, t, 0.45, "sine", 0.12);
        tone(2637, t, 0.3, "sine", 0.06);
      },
      shock: function (t) {
        tone(247, t, 0.2, "sawtooth", 0.2);
        tone(233, t + 0.24, 0.2, "sawtooth", 0.2);
        tone(175, t + 0.48, 0.8, "sawtooth", 0.24, 160);
        tone(60, t + 0.48, 0.5, "sine", 0.3, 40);
      },
      comedy: function (t) {
        tone(300, t, 0.3, "sine", 0.3, 800);
        tone(800, t + 0.3, 0.3, "sine", 0.25, 250);
        tone(392, t + 0.65, 0.18, "triangle", 0.2);
        tone(330, t + 0.85, 0.35, "triangle", 0.2, 262);
      },
      accept: function (t) {
        tone(120, t, 0.25, "sine", 0.5, 40);
        tone(523, t + 0.1, 0.14, "triangle", 0.2);
        tone(659, t + 0.22, 0.14, "triangle", 0.2);
        tone(784, t + 0.34, 0.3, "triangle", 0.22);
      },
      reject: function (t) {
        tone(120, t, 0.25, "sine", 0.5, 40);
        tone(196, t + 0.1, 0.25, "sawtooth", 0.16, 120);
        tone(147, t + 0.34, 0.45, "sawtooth", 0.16, 90);
      },
      fanfare: function (t) {
        var notes = [523, 659, 784, 1047];
        var times = [0, 0.15, 0.3, 0.45];
        for (var i = 0; i < notes.length; i++) {
          var d = i === notes.length - 1 ? 0.9 : 0.16;
          tone(notes[i], t + times[i], d, "square", 0.12);
          tone(notes[i] * 2, t + times[i], d, "triangle", 0.08);
        }
        tone(392, t + 0.45, 0.9, "triangle", 0.12);
      },
      fail: function (t) {
        var notes = [392, 370, 349, 311];
        var times = [0, 0.32, 0.64, 0.96];
        var durs = [0.28, 0.28, 0.28, 0.9];
        for (var i = 0; i < notes.length; i++) {
          tone(notes[i], t + times[i], durs[i], "sawtooth", 0.14, notes[i] * 0.94);
        }
      }
    };

    function play(name) {
      if (!enabled) { return; }
      var c = getCtx();
      if (!c || !SYNTH[name]) { return; }
      SYNTH[name](c.currentTime + 0.01);
    }

    function bgmStepPlay() {
      var c = getCtx();
      if (!c || !enabled) { return; }
      var t = c.currentTime + 0.02;
      var i = bgmStep % MELODY.length;
      var chord = Math.floor(i / 8) % BASS.length;
      if (MELODY[i]) { tone(MELODY[i], t, 0.34, "triangle", 0.05); }
      if (i % 4 === 0) { tone(BASS[chord], t, 0.7, "sine", 0.09); }
      bgmStep++;
    }

    function stopBgm() {
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    }

    function startBgm() {
      if (!enabled || !unlocked || bgmTimer) { return; }
      bgmStep = 0;
      bgmStepPlay();
      bgmTimer = setInterval(bgmStepPlay, STEP_MS);
    }

    function unlock() {
      if (unlocked) { return; }
      unlocked = true;
      getCtx();
      startBgm();
    }

    function setEnabled(value) {
      enabled = value;
      if (!enabled) { stopBgm(); }
      else if (unlocked) { getCtx(); startBgm(); }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { stopBgm(); }
      else if (enabled && unlocked) { startBgm(); }
    });
    ["pointerdown", "touchstart", "keydown"].forEach(function (evt) {
      document.addEventListener(evt, unlock, { once: true, passive: true });
    });

    return {
      play: play,
      setEnabled: setEnabled,
      isEnabled: function () { return enabled; },
      unlock: unlock
    };
  })();

  /* =====================================================
     KARAKTER & EKSPRESI
     ===================================================== */
  var CHARS = {
    claire: { name: "Claire", dir: "assets/characters/claire/", normal: "claire_normal.png", multi: true },
    budi: { name: "Budi", dir: "assets/characters/budi/", normal: "budi_normal.png" },
    rina: { name: "Rina", dir: "assets/characters/rina/", normal: "rina_normal.png" },
    dewi: { name: "Dewi", dir: "assets/characters/dewi/", normal: "dewi_normal.png" },
    direktur: { name: "Direktur", dir: "assets/characters/supporting/", normal: "direktur_normal.png" }
  };
  var CLAIRE_EXPR = { normal: 1, nervous: 1, shy: 1, annoyed: 1, surprised: 1 };

  var EXPR = {
    normal: "😐 Santai", nervous: "😰 Gugup", shy: "😳 Malu", annoyed: "😠 Kesal",
    surprised: "😱 Kaget", thinking: "🤔 Berpikir", happy: "😊 Senang", proud: "😎 Percaya Diri",
    sweat: "😅 Berkeringat", worried: "😟 Cemas", serious: "😤 Tegas", impressed: "🤩 Terkesan"
  };
  var SHAKE = { nervous: 1, annoyed: 1, sweat: 1, worried: 1 };
  var SWEATY = { nervous: 1, sweat: 1, worried: 1 };
  var JUMPY = { surprised: 1, happy: 1, impressed: 1 };

  function normalSrc(char) { return CHARS[char].dir + CHARS[char].normal; }
  function spriteSrc(char, expr) {
    var c = CHARS[char];
    if (c.multi && CLAIRE_EXPR[expr]) { return c.dir + "claire_" + expr + ".png"; }
    return normalSrc(char);
  }

  /* =====================================================
     DATA EPISODE
     ===================================================== */
  var EPISODES = [
    {
      id: 1, badge: "EPISODE 1: The Fake Harvard", short: "The Fake Harvard", cand: "claire", startChar: "claire",
      evLabel: "Bukti Kebohongan", evTitle: "Bukti yang berhasil ditemukan",
      desc: "Claire dengan CV Harvard dan Google.",
      cv: [
        { k: "Nama", v: "Claire" },
        { k: "Posisi", v: "Senior Business Analyst" },
        { k: "Pendidikan", v: "S1 Harvard University", flag: 0, hint: "Petunjuk: jawaban soal kuliah Harvard pasti seru. Coba tanya pengalaman kuliahnya!" },
        { k: "Pengalaman", v: "5 Tahun di Google", flag: 2, hint: "Petunjuk: 5 tahun di Google? Korek proyek terbesarnya!" },
        { k: "Bahasa Inggris", v: "Advanced", flag: 1, hint: "Petunjuk: 'Advanced'? Minta dia menjelaskan pencapaian dalam Bahasa Inggris!" },
        { k: "Gaji Diminta", v: "Rp 15.000.000/bulan" }
      ],
      intro: [
        { s: "hrd", e: "normal", t: "(Batin HRD) Claire, Senior Business Analyst. CV-nya kinclong banget... saking kinclongnya, mata saya sampai butuh kacamata hitam." },
        { s: "claire", e: "normal", t: "Selamat pagi, Pak/Bu HRD! Saya Claire, lulusan Harvard, lima tahun di Google. Biasa, rapat sama CEO sudah seperti arisan keluarga bagi saya!" },
        { s: "hrd", t: "(Batin HRD) Percaya diri tingkat dewa. Tinggal dibuktikan: ini lulusan Harvard beneran, atau lulusan 'Harvard-Harvard-an'? Waktunya interogasi!" }
      ],
      questions: [
        { label: "Ceritakan pengalaman kuliah Anda di Harvard.", ev: true, sfx: "comedy", found: "Salah menyebut lokasi & jurusan Harvard",
          lines: [
            { s: "claire", e: "nervous", t: "Oh, Harvard! Seru banget itu... kampusnya di Cambridge, Texas. Eh, Kalimantan? Maksud saya... Boston, deket Monas! Jurusan saya Teknik... Sastra... Hukum Perikanan Bisnis!" },
            { s: "hrd", t: "(Batin HRD) Cambridge itu di Massachusetts, bukan Texas. Dan 'Hukum Perikanan Bisnis'? Bahkan ikan lele pun kebingungan." }
          ] },
        { label: "Bisa jelaskan pencapaian Anda dalam Bahasa Inggris?", ev: true, sfx: "comedy", found: "Bahasa Inggris berantakan & campur Bahasa Indonesia",
          lines: [
            { s: "claire", e: "shy", t: "Ehm... Yes, I am have made the sales... naik! Very naik! Omset-nya like... terbang to the langit, gitu. Thank you very banyak, ya!" },
            { s: "hrd", t: "(Batin HRD) Level 'Advanced'? Ini lebih ke 'Advance-Dikit-Doang'. Grammar-nya lagi demo di jalan raya." }
          ] },
        { label: "Apa proyek terbesar Anda selama 5 tahun di Google?", ev: true, sfx: "comedy", found: "Mengaku 5 tahun 'di Google' hanya memakai Google Search",
          lines: [
            { s: "claire", e: "annoyed", t: "Duh, kok kepo banget sih! Oke, oke... proyek terbesar saya ya... sering banget pakai Google Search. Tiap hari! Lima tahun nonstop! Itu juga kontribusi, kan?!" },
            { s: "hrd", t: "(Batin HRD) Jadi 'lima tahun di Google' maksudnya lima tahun mengetik di kolom pencarian. Pengalaman kerja yang... sangat berpengguna." }
          ] },
        { label: "Apakah Anda membawa sertifikat kelulusan dan surat referensi asli?", ev: false, sfx: "shock", found: "Panik saat diminta sertifikat & surat referensi asli",
          lines: [
            { s: "claire", e: "surprised", t: "HAH?! Sertifikat?! Surat referensi?! Anu... ketinggalan di rumah! Eh, dimakan kucing! Eh, ikut hanyut waktu banjir kemarin!" },
            { s: "hrd", t: "(Batin HRD) Tiga alasan dalam satu napas. Itu bukan alasan, itu menu paket hemat. Kebohongannya sudah terkonfirmasi kuat." }
          ] }
      ],
      rule: function (kind, c) {
        if (kind === "reject") {
          if (c.ev === 0) { return "D"; }
          if (c.ev >= 3 || (c.q4 && c.ev >= 2)) { return "C"; }
          return "B";
        }
        return c.ev >= 2 ? "D" : "A";
      },
      endings: {
        A: { title: "Korban Pencitraan", sd: -30, rd: -40, expr: "normal", sfx: "fail",
          reaction: "Claire: \"Terima kasih, Pak/Bu! Saya janji kerja keras... atau minimal kerja keras mencari tutorial YouTube.\"",
          evalText: "Anda menerima Claire padahal bukti kebohongannya hampir tidak digali. Seminggu kemudian, laporan analisisnya berisi 'Hasil Pencarian Google' lengkap dengan iklan. PT Maju Jaya tertipu berat dan reputasinya anjlok." },
        B: { title: "Insting HRD Tajam", sd: 20, rd: 15, expr: "annoyed", sfx: "notify",
          reaction: "Claire: \"Hmph! Perusahaan ini nggak punya selera! Saya pergi... tapi kalau ada lowongan jadi influencer, kabari ya.\"",
          evalText: "Insting Anda tajam. Dengan bukti yang ada, Anda menolak kandidat yang terindikasi tidak jujur. Belum sempurna, tapi PT Maju Jaya aman dan reputasi naik." },
        C: { title: "Detektif HRD Legendaris", sd: 40, rd: 30, expr: "surprised", sfx: "fanfare",
          reaction: "Claire: \"A-anu... saya baru ingat ada arisan! Permisi!\" (kabur sambil menabrak pintu, lalu kembali untuk mengambil sepatunya)",
          evalText: "Kasus tertutup! Semua kebohongan Claire terbongkar dan ia kehabisan kata-kata. Rekruter lain pun membicarakan Anda di grup WhatsApp HRD. Reputasi PT Maju Jaya sempurna." },
        D: { title: "HRD Asal-Asalan / Tidak Profesional", sd: -25, rd: -30, expr: "nervous", sfx: "fail",
          reaction: "Claire: \"Lho? Sudah? Gitu doang? ... Eh, ya sudah, saya senang-senang saja.\"",
          evalText: "Keputusan Anda tidak berdasarkan fakta: menolak tanpa wawancara, atau sengaja meloloskan penipu padahal buktinya sudah terang benderang. HRD macam apa ini? Reputasi PT Maju Jaya tercoreng." }
      }
    },
    {
      id: 2, badge: "EPISODE 2: The Experience Mystery", short: "The Experience Mystery", cand: "budi", startChar: "budi",
      evLabel: "Kejanggalan", evTitle: "Kejanggalan yang berhasil dibongkar",
      desc: "Budi, supervisor IT dengan 8 tahun pengalaman.",
      cv: [
        { k: "Nama", v: "Budi" },
        { k: "Posisi", v: "IT & Operations Supervisor" },
        { k: "Pendidikan", v: "S1 Teknik Informatika", flag: 0, hint: "Petunjuk: tes pemahaman dasarnya. Istilah teknis paling gampang membongkar." },
        { k: "Pengalaman", v: "8 Tahun", flag: 2, hint: "Petunjuk: 8 tahun? Cek tahun lulus dan umurnya!" },
        { k: "Keahlian", v: "Manajemen Server & Tim", flag: 1, hint: "Petunjuk: tanya nama proyek di kantor lamanya." },
        { k: "Gaji Diminta", v: "Rp 12.000.000/bulan" }
      ],
      intro: [
        { s: "hrd", e: "normal", t: "(Batin HRD) Budi, IT & Operations Supervisor, pengalaman 8 tahun. Tapi wajahnya kok masih seperti anak magang yang baru dapat ID card." },
        { s: "budi", e: "proud", t: "Selamat siang, Pak/Bu! Delapan tahun saya jagain server. Servernya sayang sama saya, saya juga sayang sama servernya." },
        { s: "hrd", t: "(Batin HRD) Ada yang janggal. Saatnya cek apakah pengalamannya sepanjang ceritanya." }
      ],
      questions: [
        { label: "Jelaskan istilah teknis dasar: apa itu server dan router?", ev: true, sfx: "comedy", found: "Gagal menjelaskan istilah teknis dasar",
          lines: [
            { s: "budi", e: "nervous", t: "Server itu... tempat makan, kan? Router itu... yang bikin kayu rata! Eh, itu serut. Maksud saya, yang di tembok itu, yang kedip-kedip!" },
            { s: "hrd", t: "(Batin HRD) Supervisor IT 8 tahun yang menukar router dengan alat tukang kayu. Baterai logikanya mungkin habis." }
          ] },
        { label: "Apa nama proyek terbesar Anda di kantor lama?", ev: true, sfx: "comedy", found: "Nama proyek & kantor lama ngawur",
          lines: [
            { s: "budi", e: "sweat", t: "Proyek... 'Project X'! Eh, 'Operasi Matahari'! Pokoknya kantornya PT... eh, CV... ya, yang itu, yang di sebelah warung bakso!" },
            { s: "hrd", t: "(Batin HRD) Nama kantor lamanya berubah tiga kali dalam satu kalimat. Keringatnya sudah mirip shower." }
          ] },
        { label: "Tahun berapa Anda lulus kuliah, dan berapa umur Anda sekarang?", ev: true, sfx: "comedy", found: "Umur 23 tahun tidak cocok dengan 8 tahun pengalaman",
          lines: [
            { s: "budi", e: "worried", t: "Lulus... tahun kemarin. Eh, tahun depan! Umur saya 23, tapi... saya mulai kerja sejak SD. Anak berbakat, Pak/Bu!" },
            { s: "hrd", t: "(Batin HRD) Umur 23, pengalaman 8 tahun. Berarti mulai kerja umur 15, sambil kuliah entah kapan. Matematika yang tidak matematik." }
          ] },
        { label: "Kalau server mati jam 3 pagi, apa langkah pertama Anda?", ev: false, sfx: "shock", found: "Prosedur darurat ngawur: cabut kabel lalu berdoa",
          lines: [
            { s: "budi", e: "surprised", t: "Hah?! Jam tiga pagi?! Langkah pertama... bangunin ibu saya! Eh, restart! Cabut kabelnya, colok lagi, doa bareng!" },
            { s: "hrd", t: "(Batin HRD) Prosedur darurat: cabut kabel dan berdoa. Itu bukan SOP, itu ritual. Kebohongannya terkonfirmasi." }
          ] }
      ],
      rule: function (kind, c) {
        if (kind === "reject") {
          if (c.ev === 0) { return "D"; }
          if (c.ev >= 3 || (c.q4 && c.ev >= 2)) { return "C"; }
          return "B";
        }
        return c.ev >= 2 ? "D" : "A";
      },
      endings: {
        A: { title: "Sistem Kantor Kacau", sd: -30, rd: -35, expr: "nervous", sfx: "fail",
          reaction: "Budi: \"Siap, Pak/Bu! Saya langsung cek servernya... sebentar, yang mana ya?\"",
          evalText: "Budi diterima tanpa dicek. Hari pertama, ia mencabut kabel server 'biar hemat listrik'. Seluruh kantor offline, printer ikut mogok, dan absensi fingerprint berubah jadi absensi tebak-tebakan." },
        B: { title: "Insting Mulai Terasah", sd: 20, rd: 15, expr: "sweat", sfx: "notify",
          reaction: "Budi: \"Saya pamit... tapi saya masih bisa jadi admin grup WhatsApp, kan?\"",
          evalText: "Anda mencium kejanggalan di CV '8 tahun' itu dan menolak. Belum semua terbongkar, tapi kantor selamat dari insiden server tak berdosa." },
        C: { title: "Auditor Pengalaman Legendaris", sd: 40, rd: 30, expr: "worried", sfx: "fanfare",
          reaction: "Budi: \"Baik, Pak/Bu... saya mengaku. Pengalaman saya 8 jam, bukan 8 tahun. Itu pun 6 jamnya nonton tutorial.\"",
          evalText: "Ketiga kejanggalan terbongkar rapi: istilah dasar, nama proyek, dan umur. Budi mengaku jujur, dan Anda dijuluki 'HRD yang tidak bisa dibohongi' oleh seluruh divisi IT." },
        D: { title: "HRD Asal-Asalan / Tidak Profesional", sd: -25, rd: -30, expr: "normal", sfx: "fail",
          reaction: "Budi: \"Lho, sudah selesai? Saya belum sempat jelasin apa-apa... ya sudah, saya pulang.\"",
          evalText: "Anda menolak tanpa wawancara, atau meloloskan kandidat padahal kebohongannya sudah jelas. Keputusan tanpa dasar seperti ini membuat reputasi PT Maju Jaya tercoreng." }
      }
    },
    {
      id: 3, badge: "EPISODE 3: Salary Expectation", short: "Salary Expectation", cand: "rina", startChar: "rina",
      evLabel: "Kemampuan Teruji", evTitle: "Kemampuan yang berhasil dibuktikan",
      desc: "Rina, kandidat jenius dengan gaji tinggi.",
      cv: [
        { k: "Nama", v: "Rina" },
        { k: "Posisi", v: "Product Strategist" },
        { k: "Pendidikan", v: "S2 Manajemen Bisnis (Cum Laude)", flag: 0, hint: "Petunjuk: uji dengan studi kasus bisnis nyata." },
        { k: "Pengalaman", v: "4 Tahun & Portofolio Terbukti", flag: 1, hint: "Petunjuk: minta bukti portofolio yang bisa diverifikasi." },
        { k: "Bahasa Inggris", v: "Fasih" },
        { k: "Gaji Diminta", v: "Rp 18.000.000/bulan", sub: "Catatan: anggaran standar posisi ini Rp 12.000.000", flag: 3, hint: "Petunjuk: gaji melewati anggaran. Coba negosiasi bonus berbasis target." }
      ],
      intro: [
        { s: "hrd", e: "normal", t: "(Batin HRD) Rina, Product Strategist, S2 Cum Laude. Auranya seperti kopi kualitas terbaik: kuat, mahal, dan jelas bukan kopi sachet." },
        { s: "rina", e: "proud", t: "Selamat siang. Saya datang bukan untuk basa-basi, tapi untuk menaikkan profit perusahaan Anda. Dan ya, saya tidak mau dibayar murah." },
        { s: "hrd", t: "(Batin HRD) Gaji yang diminta Rp 18 juta, anggaran cuma Rp 12 juta. Ada selisih Rp 6 juta yang sedang menatap saya dengan tajam." }
      ],
      questions: [
        { label: "Studi kasus: penjualan kantin kantor turun 30%. Strategi Anda?", ev: true, sfx: "notify", found: "Studi kasus bisnis dijawab sangat tajam",
          lines: [
            { s: "rina", e: "thinking", t: "Pertama, saya cek datanya: jam sepi dan menu yang tidak laku. Lalu buat paket 'Makan Siang Hemat Rapat' dan pre-order lewat aplikasi. Turun 30% itu masalah antrean, bukan rasa." },
            { s: "hrd", t: "(Batin HRD) Jawabannya runtut, tajam, tanpa 'eh... anu'. Saya jadi curiga ini manusia atau konsultan kiriman dari masa depan." }
          ] },
        { label: "Bisa tunjukkan bukti portofolio nyata Anda?", ev: true, sfx: "notify", found: "Portofolio nyata dan dapat diverifikasi",
          lines: [
            { s: "rina", e: "proud", t: "Tentu. Peluncuran fitur di startup lama: retensi pengguna naik 40% dalam enam bulan. Laporan, dashboard, dan kontak atasan lama sudah saya siapkan. Silakan verifikasi." },
            { s: "hrd", t: "(Batin HRD) Berkasnya rapi sampai ada daftar isinya. Nomor referensinya aktif pula. Ini langka di dunia nyata." }
          ] },
        { label: "Berapa dampak profit yang bisa Anda bawa untuk PT Maju Jaya?", ev: true, sfx: "notify", found: "Dampak profit terukur dan masuk akal",
          lines: [
            { s: "rina", e: "impressed", t: "Perkiraan konservatif: efisiensi dan strategi produk bisa menaikkan profit 15 sampai 20 persen dalam setahun. Itu jauh lebih besar dari selisih gaji saya. Silakan hitung sendiri." },
            { s: "hrd", t: "(Batin HRD) Ia minta tambah Rp 6 juta tapi menjanjikan keuntungan ratusan juta. Kalkulator saya sampai tersipu." }
          ] },
        { label: "Bagaimana jika gaji pokok Rp 12 juta plus bonus berbasis target?", ev: false, sfx: "notify", found: "Negosiasi bonus berbasis target disepakati",
          lines: [
            { s: "rina", e: "thinking", t: "Menarik. Saya terima Rp 12 juta pokok kalau bonus kinerja dibayar saat target profit tercapai. Saya bertaruh pada kemampuan sendiri. Adil untuk dua pihak." },
            { s: "hrd", t: "(Batin HRD) Ia tidak menolak negosiasi, malah menawarkan taruhan. Perusahaan bayar mahal hanya kalau untung besar. Jenius." }
          ] }
      ],
      rule: function (kind, c) {
        if (kind === "reject") { return c.ev === 0 ? "D" : "B"; }
        if (c.ev >= 3 && c.q4) { return "C"; }
        if (c.ev >= 2) { return "B2"; }
        return "A";
      },
      endings: {
        C: { title: "Rekrutan Emas", sd: 40, rd: 30, expr: "happy", sfx: "fanfare",
          reaction: "Rina: \"Deal! Saya pastikan profit PT Maju Jaya melonjak. Dan saya traktir kantin... pakai bonus saya.\"",
          evalText: "Anda menguji semuanya, lalu menutup kesepakatan: gaji pokok sesuai anggaran, bonus bila target profit tercapai. Enam bulan kemudian profit melonjak dan Direktur Keuangan mengirim bunga ke meja Anda." },
        B: { title: "Penolakan Sopan", sd: 10, rd: 5, expr: "normal", sfx: "notify",
          reaction: "Rina: \"Saya paham keterbatasan anggarannya. Terima kasih sudah sopan. Saya pamit ke perusahaan sebelah.\"",
          evalText: "Anda menolak sopan karena anggaran tidak cukup. Aman untuk kas, tapi sayang, sosok sehebat itu ujung-ujungnya direkrut kompetitor." },
        B2: { title: "Setuju, tapi Kurang Rapi", sd: 15, rd: 10, expr: "proud", sfx: "notify",
          reaction: "Rina: \"Baik, saya terima. Sayang kita belum bahas bonus. Tapi hasil kerja saya akan bicara.\"",
          evalText: "Anda menerima Rina dengan bukti yang cukup, tetapi kesepakatan gaji belum dikunci dengan bonus kinerja. Rina bekerja sangat baik, namun anggaran jebol Rp 6 juta tiap bulan." },
        A: { title: "Terima Asal-Asalan", sd: -25, rd: -15, expr: "serious", sfx: "fail",
          reaction: "Rina: \"Diterima begitu saja tanpa ditanya? Santai amat. Saya jadi khawatir sama manajemen di sini.\"",
          evalText: "Anda menerima tanpa menguji kemampuannya dan tanpa negosiasi. Rina memang bagus, tapi itu hanya kebetulan. Anggaran jebol, tim keuangan protes, dan Anda tidak punya dasar untuk membela keputusan." },
        D: { title: "Jenius yang Terlewat", sd: -30, rd: -35, expr: "annoyed", sfx: "fail",
          reaction: "Rina: \"Ditolak tanpa satu pertanyaan pun? Wow, wawancara tercepat dalam sejarah.\"",
          evalText: "Anda menolak kandidat jenius tanpa wawancara. Rina menaikkan profit perusahaan pesaing sebesar 20%, dan nama Anda jadi bahan pelatihan 'kesalahan HRD'." }
      }
    },
    {
      id: 4, badge: "EPISODE 4: The Director's Favorite", short: "The Director's Favorite", cand: "dewi", startChar: "direktur",
      evLabel: "Potensi Digali", evTitle: "Potensi yang berhasil digali",
      desc: "Dewi, keponakan Direktur yang gugup.",
      offer: true,
      cv: [
        { k: "Nama", v: "Dewi" },
        { k: "Posisi", v: "Finance Staff" },
        { k: "Pendidikan", v: "Lulusan SMA & Kursus Komputer Dasar", flag: 0, hint: "Petunjuk: tes pemahaman dasar pembukuan dan Excel." },
        { k: "Pengalaman", v: "Belum Ada (Fresh Graduate)", flag: 1, hint: "Petunjuk: tanya kesiapan menghadapi audit keuangan." },
        { k: "Rekomendasi", v: "Titipan Direktur", flag: 2, hint: "Petunjuk: titipan belum tentu keinginannya. Gali kejujuran minatnya." },
        { k: "Gaji Diminta", v: "Rp 6.500.000/bulan" }
      ],
      intro: [
        { s: "direktur", e: "normal", t: "Selamat pagi, HRD yang kami banggakan. Kenalkan, ini keponakan saya, Dewi. Anak baik, pintar, dan sangat cocok... jadi Finance Staff." },
        { s: "direktur", e: "serious", t: "Pokoknya saya percayakan padamu. Kalau salah langkah, ya... bonus akhir tahun ini sedang dalam pertimbangan. Selamat bekerja!" },
        { s: "narator", c: "dewi", e: "nervous", t: "(Direktur melangkah pergi sambil tersenyum penuh makna. Dewi duduk dengan tangan gemetar di pangkuan.)" },
        { s: "hrd", t: "(Batin HRD) Jabatan Finance, lulusan SMA, tanpa pengalaman, dan bonus saya jadi sandera. Selamat datang di dilema." }
      ],
      questions: [
        { label: "Apa yang Anda tahu tentang pembukuan dasar dan Excel?", ev: true, sfx: "comedy", found: "Belum paham pembukuan dasar & Excel",
          lines: [
            { s: "dewi", e: "nervous", t: "Anu... pembukuan itu buku yang ada tulisannya, kan? Excel itu aplikasi yang ada kotak-kotaknya. Saya bisa bikin tabel, Pak/Bu... tapi rumusnya belum." },
            { s: "hrd", t: "(Batin HRD) Jujur sekali, bahkan terlalu jujur. Setidaknya ia tidak pura-pura paham." }
          ] },
        { label: "Seberapa siap Anda menghadapi audit keuangan?", ev: true, sfx: "comedy", found: "Belum siap menghadapi audit",
          lines: [
            { s: "dewi", e: "sweat", t: "Audit itu seperti ujian dadakan ya? Saya takut, Pak/Bu. Kalau angkanya salah, Om Direktur malu, dan saya juga." },
            { s: "hrd", t: "(Batin HRD) Auditor pasti akan menyantap Dewi mentah-mentah, lengkap dengan sambal." }
          ] },
        { label: "Jujur saja, Anda sendiri ingin posisi apa?", ev: true, sfx: "notify", found: "Minat jujur: arsip & administrasi, bukan Finance",
          lines: [
            { s: "dewi", e: "shy", t: "Sebenarnya... saya suka mengatur jadwal dan arsip, tapi belum berani bilang ke Om. Finance itu bukan keinginan saya. Saya cuma tidak enak menolak." },
            { s: "hrd", t: "(Batin HRD) Ada kejujuran yang menyentuh. Anak ini bukan malas, ia cuma salah ruangan." }
          ] },
        { label: "Bagaimana jika mulai dari jalur Magang/Admin Umum dulu?", ev: false, sfx: "notify", found: "Jalur Magang/Admin Umum disambut lega",
          lines: [
            { s: "dewi", e: "happy", t: "Boleh?! Saya mau banget! Saya belajar Excel pelan-pelan, nanti kalau sudah siap baru pindah ke Finance. Terima kasih, Pak/Bu!" },
            { s: "hrd", t: "(Batin HRD) Wajahnya langsung cerah seperti lampu LED. Tinggal bagaimana menjelaskannya ke Direktur." }
          ] }
      ],
      rule: function (kind, c) {
        if (kind === "accept") { return "A"; }
        if (kind === "offer") { return (c.ev >= 2 && c.q4) ? "C" : "B"; }
        return c.ev === 0 ? "D" : "B2";
      },
      endings: {
        C: { title: "Keputusan Bijak", sd: 40, rd: 30, expr: "happy", sfx: "fanfare",
          reaction: "Dewi: \"Terima kasih, Pak/Bu! Saya janji belajar Excel sampai lancar. Dan Om... eh, Pak Direktur, maaf kalau mengecewakan.\"",
          evalText: "Anda menggali kejujuran Dewi, lalu menawarkan jalur Magang/Admin Umum. Keuangan perusahaan selamat dari kekacauan, Dewi tumbuh dengan nyaman, dan Direktur justru memuji keputusan bijak Anda." },
        B: { title: "Solusi Setengah Matang", sd: 15, rd: 10, expr: "shy", sfx: "notify",
          reaction: "Dewi: \"Magang ya... baik, Pak/Bu. Saya coba. Semoga Om tidak marah.\"",
          evalText: "Anda menawarkan jalur Magang tanpa menggali cukup dalam. Dewi lega dan keuangan aman, tetapi Direktur masih bertanya-tanya kenapa keponakannya tidak langsung jadi Finance." },
        B2: { title: "Penolakan Sopan", sd: 5, rd: -5, expr: "worried", sfx: "notify",
          reaction: "Dewi: \"Saya mengerti, Pak/Bu. Terima kasih sudah mau mendengar saya.\"",
          evalText: "Anda menolak sopan setelah menggali kemampuan Dewi. Keuangan aman, tapi Direktur kecewa karena Anda tidak menawarkan jalan tengah. Hubungan baik sedikit meregang." },
        A: { title: "Finance Berantakan", sd: -30, rd: -35, expr: "nervous", sfx: "fail",
          reaction: "Dewi: \"Diterima di Finance? Waduh... Saya harus mulai dari mana ya, Pak/Bu?\"",
          evalText: "Dewi langsung ditempatkan di posisi Finance tanpa uji kemampuan. Dua minggu kemudian, laporan keuangan berantakan, kolom Excel saling bertabrakan, dan auditor datang membawa tatapan dingin." },
        D: { title: "Direktur Mengamuk", sd: -35, rd: -40, expr: "worried", sfx: "fail",
          reaction: "Dewi: \"Hu... saya... saya pamit, Pak/Bu.\" (terdengar pintu terbuka, lalu suara Direktur menggelegar di lorong)",
          evalText: "Anda menolak Dewi dengan kasar tanpa menggali potensinya. Direktur marah besar, bonus akhir tahun Anda menguap, dan Dewi pulang dengan mata berkaca-kaca." }
      }
    }
  ];

  /* =====================================================
     STATE
     ===================================================== */
  var NAMES = { hrd: "Batin HRD", narator: "Narasi" };
  var state = null;
  var save = null;
  var settings = { sound: true, speed: "normal" };
  var el = {};
  var queue = [];
  var onQueueDone = null;
  var timer = null;
  var typing = false;
  var currentFull = "";
  var currentIndex = 0;
  var busy = false;
  var decided = false;
  var reacting = false;
  var reactTimer = null;
  var stampTimer = null;
  var resetArmed = false;
  var newGameArmed = false;

  function $(id) { return document.getElementById(id); }
  function typeSpeed() { return settings.speed === "fast" ? 9 : 26; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function currentEp() { return EPISODES[state.ep - 1]; }

  /* ---------- Save helpers ---------- */
  function loadSave() {
    var s = readJSON(SAVE_KEY);
    if (s && typeof s.unlocked === "number" && s.starts && s.totals) { save = s; } else { save = null; }
  }
  function freshStart() { return { score: 50, rep: 70 }; }
  function hasSave() { return !!save; }

  function recordProgress(epNum, key, score, rep) {
    if (!save) {
      save = { unlocked: 1, last: 1, finished: false, results: {}, starts: { 1: freshStart() }, totals: freshStart() };
    }
    if (!save.results) { save.results = {}; }
    if (!save.starts) { save.starts = { 1: freshStart() }; }
    save.results[epNum] = key;
    save.totals = { score: score, rep: rep };
    if (epNum < 4) {
      save.starts[epNum + 1] = { score: score, rep: rep };
      save.unlocked = Math.max(save.unlocked || 1, epNum + 1);
      save.last = epNum + 1;
    } else {
      save.finished = true;
      save.last = 4;
    }
    writeJSON(SAVE_KEY, save);
  }

  function loadSettings() {
    var s = readJSON(SET_KEY);
    if (s) {
      settings.sound = s.sound !== false;
      settings.speed = s.speed === "fast" ? "fast" : "normal";
    }
    SoundManager.setEnabled(settings.sound);
  }
  function saveSettings() { writeJSON(SET_KEY, settings); }

  /* =====================================================
     ANIMASI KARAKTER & EKSPRESI
     ===================================================== */
  var ANIMS = ["anim-idle", "anim-talking", "anim-shake", "anim-jump"];

  function setAnim(name) {
    for (var i = 0; i < ANIMS.length; i++) { el.claire.classList.remove(ANIMS[i]); }
    void el.claire.offsetWidth;
    el.claire.classList.add(name);
  }
  function restoreAnim() { setAnim(typing ? "anim-talking" : "anim-idle"); }
  function react(name) {
    reacting = true;
    setAnim(name);
    clearTimeout(reactTimer);
    reactTimer = setTimeout(function () {
      reacting = false;
      restoreAnim();
    }, 520);
  }

  function setChar(char) {
    state.char = char;
    el.claire.setAttribute("src", normalSrc(char));
    el.claire.setAttribute("alt", CHARS[char].name);
  }

  function setExpression(expr, animate) {
    state.expr = expr;
    var src = spriteSrc(state.char, expr);
    if (el.claire.getAttribute("src") !== src) { el.claire.setAttribute("src", src); }
    el.exprBadge.textContent = EXPR[expr] || EXPR.normal;
    el.exprBadge.classList.remove("pop");
    void el.exprBadge.offsetWidth;
    el.exprBadge.classList.add("pop");
    el.sweat.classList.toggle("show", !!SWEATY[expr]);
    if (animate === false) {
      reacting = false;
      clearTimeout(reactTimer);
      restoreAnim();
      return;
    }
    if (SHAKE[expr]) { react("anim-shake"); }
    else if (JUMPY[expr]) { react("anim-jump"); }
  }

  /* =====================================================
     HUD
     ===================================================== */
  function bump(node) {
    node.classList.remove("pulse");
    void node.offsetWidth;
    node.classList.add("pulse");
  }

  function updateHud(pulseWhich) {
    el.score.textContent = String(state.score);
    el.rep.textContent = state.rep + "%";
    el.evidence.textContent = state.evidence + "/3";
    el.rep.classList.toggle("good", state.rep >= 85);
    el.rep.classList.toggle("bad", state.rep <= 40);
    if (pulseWhich === "score") { bump(el.score); }
    if (pulseWhich === "evidence") { bump(el.evidence); }
  }

  /* =====================================================
     DIALOG / TYPEWRITER
     ===================================================== */
  function qId(i) { return "q" + (i + 1); }

  function lockButtons(lock) {
    for (var i = 0; i < 4; i++) { $(qId(i)).disabled = lock || decided; }
    var off = lock || decided || !state.intro;
    el.accept.disabled = off;
    el.reject.disabled = off;
    el.offer.disabled = off;
  }

  function playLines(lines, done) {
    queue = lines.slice();
    onQueueDone = done || null;
    busy = true;
    lockButtons(true);
    nextLine();
  }

  function nextLine() {
    if (!queue.length) { return; }
    var line = queue.shift();
    var speakerIsChar = !!CHARS[line.s];
    var target = line.c || (speakerIsChar ? line.s : state.char);
    if (target !== state.char) { setChar(target); }
    var inner = !speakerIsChar;
    el.dialog.classList.toggle("inner", inner);
    el.speaker.textContent = speakerIsChar ? CHARS[line.s].name : (NAMES[line.s] || "Narasi");
    el.tapHint.classList.remove("show");
    if (line.e) { setExpression(line.e, true); }
    startTyping(line.t);
  }

  function startTyping(text) {
    clearInterval(timer);
    currentFull = text;
    currentIndex = 0;
    typing = true;
    el.text.textContent = "";
    if (!reacting) { setAnim("anim-talking"); }
    timer = setInterval(function () {
      currentIndex++;
      el.text.textContent = currentFull.slice(0, currentIndex);
      if (currentIndex >= currentFull.length) { finishTyping(); }
    }, typeSpeed());
  }

  function finishTyping() {
    clearInterval(timer);
    typing = false;
    el.text.textContent = currentFull;
    if (!reacting) { setAnim("anim-idle"); }
    if (queue.length) {
      el.tapHint.classList.add("show");
    } else {
      busy = false;
      var cb = onQueueDone;
      onQueueDone = null;
      lockButtons(false);
      refreshAskedButtons();
      if (cb) { cb(); }
    }
  }

  function onDialogTap() {
    if (!state || decided) { return; }
    if (typing) {
      finishTyping();
    } else if (queue.length) {
      SoundManager.play("click");
      nextLine();
    }
  }

  /* =====================================================
     PERTANYAAN & CV
     ===================================================== */
  function refreshAskedButtons() {
    for (var i = 0; i < 4; i++) { $(qId(i)).classList.toggle("asked", !!state.asked[i]); }
  }

  function ask(i) {
    if (busy || decided || !state.intro) { return; }
    var q = currentEp().questions[i];
    var first = !state.asked[i];
    SoundManager.play("click");
    setTimeout(function () { SoundManager.play(q.sfx); }, 180);
    if (first) {
      state.asked[i] = true;
      state.score += 10;
      if (q.ev) { state.evidence += 1; }
      state.found.push(q.found);
    }
    playLines(q.lines, null);
    refreshAskedButtons();
    updateHud(first ? "score" : null);
    if (first && q.ev) { bump(el.evidence); }
  }

  function buildCv(ep) {
    el.cvRows.innerHTML = "";
    ep.cv.forEach(function (row) {
      var node;
      if (typeof row.flag === "number") {
        node = document.createElement("button");
        node.type = "button";
        node.className = "cv-item";
        node.addEventListener("click", function () { toggleFlag(node, row); });
      } else {
        node = document.createElement("div");
        node.className = "cv-row";
      }
      var k = document.createElement("span");
      k.className = "cv-key";
      k.textContent = row.k;
      var v = document.createElement("span");
      v.className = "cv-val";
      v.textContent = row.v;
      node.appendChild(k);
      node.appendChild(v);
      if (row.sub) {
        var sub = document.createElement("span");
        sub.className = "cv-key";
        sub.textContent = row.sub;
        node.appendChild(sub);
      }
      if (typeof row.flag === "number") {
        var mark = document.createElement("span");
        mark.className = "flag-mark";
        mark.textContent = "🚩";
        node.appendChild(mark);
      }
      el.cvRows.appendChild(node);
    });
    el.clue.textContent = "Ketuk poin bertanda untuk menandai bagian yang perlu digali.";
    el.clue.classList.remove("hot");
  }

  function toggleFlag(node, row) {
    if (!state || decided) { return; }
    var on = !state.flags[row.flag];
    state.flags[row.flag] = on;
    node.classList.toggle("flagged", on);
    $(qId(row.flag)).classList.toggle("hint", on);
    if (on) {
      SoundManager.play("notify");
      el.clue.textContent = row.hint;
      el.clue.classList.add("hot");
    } else {
      SoundManager.play("click");
      el.clue.textContent = "Tanda dilepas. Ketuk poin lain yang menurut Anda perlu digali.";
      el.clue.classList.remove("hot");
    }
  }

  /* =====================================================
     KEPUTUSAN, STEMPEL, ENDING
     ===================================================== */
  function decide(kind) {
    if (!state || decided || !state.intro) { return; }
    decided = true;
    clearInterval(timer);
    queue = [];
    busy = false;
    typing = false;
    lockButtons(true);
    var ep = currentEp();
    var key = ep.rule(kind, { ev: state.evidence, q4: !!state.asked[3] });
    showStamp(kind, function () { showEnding(key); });
  }

  function showStamp(kind, done) {
    var label = { accept: "DITERIMA", reject: "DITOLAK", offer: "MAGANG!" };
    el.stamp.textContent = label[kind];
    el.stamp.className = "";
    void el.stamp.offsetWidth;
    el.stamp.className = kind;

    setTimeout(function () {
      SoundManager.play(kind === "reject" ? "reject" : "accept");
      el.game.classList.remove("game-shake");
      void el.game.offsetWidth;
      el.game.classList.add("game-shake");
    }, 180);

    clearTimeout(stampTimer);
    stampTimer = setTimeout(function () {
      el.stamp.className = "";
      el.game.classList.remove("game-shake");
      done();
    }, 1000);
  }

  function showEnding(key) {
    var ep = currentEp();
    var e = ep.endings[key];
    var before = state.score;
    var repBefore = state.rep;
    var after = Math.max(0, before + e.sd);
    var repAfter = clamp(repBefore + e.rd, 0, 100);
    state.score = after;
    state.rep = repAfter;
    state.endKey = key;
    updateHud("score");
    setChar(ep.cand);
    setExpression(e.expr, true);
    recordProgress(ep.id, key, after, repAfter);

    $("endCode").textContent = key.charAt(0);
    $("endCode").className = key.charAt(0);
    $("endTitle").textContent = "Ending " + key.charAt(0) + ": " + e.title;
    $("endReaction").textContent = e.reaction;
    $("endEval").textContent = e.evalText;
    var sign = e.sd > 0 ? "+" : "";
    $("endScore").textContent = before + " → " + after + " (" + sign + e.sd + ")";
    $("endRep").textContent = repBefore + "% → " + repAfter + "%";

    var box = $("endEvidence");
    box.innerHTML = "";
    var title = document.createElement("b");
    title.textContent = ep.evTitle + " (" + state.evidence + "/3):";
    box.appendChild(title);
    if (state.found.length === 0) {
      var none = document.createElement("div");
      none.className = "none";
      none.textContent = "Tidak ada. Anda memutuskan tanpa menggali apa pun.";
      box.appendChild(none);
    } else {
      var ul = document.createElement("ul");
      state.found.forEach(function (f) {
        var li = document.createElement("li");
        li.textContent = f;
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    el.btnNext.hidden = ep.id >= 4;
    el.btnEval.hidden = ep.id < 4;
    el.modal.hidden = false;
    SoundManager.play(e.sfx);
  }

  /* =====================================================
     EVALUASI AKHIR
     ===================================================== */
  function rankTitle(score, rep) {
    if (score >= 300 && rep >= 90) { return "Legenda HRD PT Maju Jaya"; }
    if (score >= 200 && rep >= 70) { return "Senior HRD Andalan"; }
    if (score >= 100 && rep >= 40) { return "HRD Cukup Kompeten"; }
    return "HRD yang Perlu Pelatihan Ulang";
  }

  function showEvaluation() {
    var t = save ? save.totals : { score: state.score, rep: state.rep };
    $("evalScore").textContent = String(t.score);
    $("evalRep").textContent = t.rep + "%";
    $("evalRank").textContent = "Gelar: " + rankTitle(t.score, t.rep);
    var list = $("evalList");
    list.innerHTML = "";
    EPISODES.forEach(function (ep) {
      var key = save && save.results ? save.results[ep.id] : null;
      var li = document.createElement("li");
      if (key) {
        li.textContent = "Episode " + ep.id + " (" + ep.short + "): Ending " + key.charAt(0) + " — " + ep.endings[key].title;
      } else {
        li.textContent = "Episode " + ep.id + " (" + ep.short + "): belum diselesaikan";
      }
      list.appendChild(li);
    });
    var note = "Terima kasih sudah menjaga PT Maju Jaya dari kekacauan. ";
    if (t.rep >= 90) { note += "Perusahaan kini jadi tempat kerja impian berkat mata tajam Anda."; }
    else if (t.rep >= 60) { note += "Perusahaan stabil dan karyawan baru mulai percaya pada HRD-nya."; }
    else { note += "Reputasi perusahaan masih goyah. Coba ulang episode untuk keputusan yang lebih bijak."; }
    $("evalNote").textContent = note;
    el.modal.hidden = true;
    el.evalModal.hidden = false;
    SoundManager.play(t.rep >= 60 ? "fanfare" : "fail");
  }

  /* =====================================================
     MULAI / ULANG / MENU
     ===================================================== */
  function resetFlagsUi() {
    for (var j = 0; j < 4; j++) { $(qId(j)).classList.remove("hint", "asked"); }
  }

  function setQuestionLabels(ep) {
    ep.questions.forEach(function (q, i) {
      var btn = $(qId(i));
      btn.textContent = "";
      var check = document.createElement("span");
      check.className = "q-check";
      check.textContent = "✓";
      btn.appendChild(check);
      btn.appendChild(document.createTextNode(q.label));
    });
  }

  function stopEverything() {
    clearInterval(timer);
    clearTimeout(stampTimer);
    clearTimeout(reactTimer);
    queue = [];
    busy = false;
    typing = false;
    reacting = false;
    onQueueDone = null;
  }

  function startEpisode(n) {
    stopEverything();
    var ep = EPISODES[n - 1];
    var begin = (save && save.starts && save.starts[n]) ? save.starts[n] : freshStart();
    if (n === 1) { begin = freshStart(); }
    state = {
      ep: n, score: begin.score, rep: begin.rep, evidence: 0, asked: {}, found: [],
      flags: {}, intro: false, char: ep.startChar, expr: "normal", endKey: null
    };
    decided = false;
    el.modal.hidden = true;
    el.evalModal.hidden = true;
    el.menu.hidden = true;
    el.episodeModal.hidden = true;
    el.stamp.className = "";
    el.game.classList.remove("game-shake");
    el.badge.textContent = ep.badge;
    el.evLabel.textContent = ep.evLabel;
    el.offer.hidden = !ep.offer;
    el.decisions.classList.toggle("three", !!ep.offer);
    buildCv(ep);
    setQuestionLabels(ep);
    resetFlagsUi();
    updateHud(null);
    el.text.textContent = "";
    el.dialog.classList.remove("inner");
    setChar(ep.startChar);
    setExpression("normal", false);
    lockButtons(true);
    playLines(ep.intro, function () {
      state.intro = true;
      lockButtons(false);
    });
  }

  function refreshMenu() {
    loadSave();
    el.mContinue.disabled = !hasSave();
  }

  function showMenu() {
    stopEverything();
    if (state) { decided = true; }
    el.modal.hidden = true;
    el.evalModal.hidden = true;
    el.episodeModal.hidden = true;
    el.settingsModal.hidden = true;
    el.aboutModal.hidden = true;
    el.stamp.className = "";
    el.game.classList.remove("game-shake");
    refreshMenu();
    el.menu.hidden = false;
  }

  function openEpisodeSelect() {
    var list = $("episodeList");
    list.innerHTML = "";
    EPISODES.forEach(function (ep) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ep-btn";
      var open = save && ep.id <= save.unlocked;
      btn.disabled = !(ep.id === 1 || open);
      var res = save && save.results && save.results[ep.id] ? " — Ending " + save.results[ep.id].charAt(0) : "";
      btn.textContent = "Episode " + ep.id + ": " + ep.short + res;
      var small = document.createElement("small");
      small.textContent = btn.disabled ? "Terkunci. Selesaikan episode sebelumnya." : ep.desc;
      btn.appendChild(small);
      btn.addEventListener("click", function () {
        SoundManager.play("click");
        el.episodeModal.hidden = true;
        startEpisode(ep.id);
      });
      list.appendChild(btn);
    });
    newGameArmed = false;
    el.btnNewGame.textContent = "Permainan Baru";
    el.episodeModal.hidden = false;
  }

  function onPlay() {
    SoundManager.play("click");
    loadSave();
    if (save && save.unlocked > 1) { openEpisodeSelect(); }
    else { startEpisode(1); }
  }

  function onContinue() {
    if (!hasSave()) { return; }
    SoundManager.play("click");
    startEpisode(save.last || 1);
  }

  /* =====================================================
     PENGATURAN
     ===================================================== */
  function updateSoundButtons() {
    var on = SoundManager.isEnabled();
    el.sound.textContent = on ? "🔊 Suara: ON" : "🔇 Suara: OFF";
    el.sound.classList.toggle("off", !on);
    el.sound.setAttribute("aria-pressed", on ? "true" : "false");
    el.setSound.textContent = on ? "🔊 ON" : "🔇 OFF";
  }

  function updateSpeedButtons() {
    el.setSpeedNormal.classList.toggle("on", settings.speed === "normal");
    el.setSpeedFast.classList.toggle("on", settings.speed === "fast");
  }

  function toggleSound() {
    SoundManager.unlock();
    settings.sound = !SoundManager.isEnabled();
    SoundManager.setEnabled(settings.sound);
    saveSettings();
    updateSoundButtons();
    if (settings.sound) { SoundManager.play("click"); }
  }

  function setSpeed(v) {
    settings.speed = v;
    saveSettings();
    updateSpeedButtons();
    SoundManager.play("click");
  }

  function onResetProgress() {
    if (!resetArmed) {
      resetArmed = true;
      el.setReset.textContent = "Yakin? Ketuk lagi";
      SoundManager.play("notify");
      return;
    }
    resetArmed = false;
    removeKey(SAVE_KEY);
    save = null;
    el.setReset.textContent = "Progres terhapus ✓";
    refreshMenu();
    setTimeout(function () { el.setReset.textContent = "Reset Progres"; }, 1500);
  }

  function onNewGame() {
    if (!newGameArmed) {
      newGameArmed = true;
      el.btnNewGame.textContent = "Yakin? Progres dihapus. Ketuk lagi";
      return;
    }
    removeKey(SAVE_KEY);
    save = null;
    el.episodeModal.hidden = true;
    startEpisode(1);
  }

  /* =====================================================
     INIT
     ===================================================== */
  function init() {
    var ids = {
      game: "game", score: "scoreValue", rep: "repValue", evidence: "evidenceValue", evLabel: "evLabel",
      claire: "claire", exprBadge: "exprBadge", sweat: "sweat", dialog: "dialog", speaker: "speaker",
      text: "dialogText", tapHint: "tapHint", clue: "clueNote", cvRows: "cvRows", accept: "btnAccept",
      reject: "btnReject", offer: "btnOffer", decisions: "decisions", modal: "modal", evalModal: "evalModal",
      stamp: "stamp", sound: "btnSound", badge: "epBadge", menu: "mainMenu", mContinue: "mContinue",
      episodeModal: "episodeModal", settingsModal: "settingsModal", aboutModal: "aboutModal",
      btnNewGame: "btnNewGame", btnNext: "btnNext", btnEval: "btnEval",
      setSound: "setSound", setSpeedNormal: "setSpeedNormal", setSpeedFast: "setSpeedFast", setReset: "setReset"
    };
    Object.keys(ids).forEach(function (k) { el[k] = $(ids[k]); });

    loadSave();
    loadSettings();
    updateSoundButtons();
    updateSpeedButtons();

    el.claire.addEventListener("error", function () {
      var fb = state && state.char ? normalSrc(state.char) : normalSrc("claire");
      if (el.claire.getAttribute("src") !== fb) { el.claire.setAttribute("src", fb); }
    });

    el.dialog.addEventListener("click", onDialogTap);
    el.dialog.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onDialogTap(); }
    });

    [0, 1, 2, 3].forEach(function (i) {
      $(qId(i)).addEventListener("click", function () { ask(i); });
    });

    el.accept.addEventListener("click", function () { SoundManager.play("click"); decide("accept"); });
    el.reject.addEventListener("click", function () { SoundManager.play("click"); decide("reject"); });
    el.offer.addEventListener("click", function () { SoundManager.play("click"); decide("offer"); });

    el.btnNext.addEventListener("click", function () {
      SoundManager.play("click");
      startEpisode(state.ep + 1);
    });
    el.btnEval.addEventListener("click", function () { SoundManager.play("click"); showEvaluation(); });
    $("btnReplay").addEventListener("click", function () {
      SoundManager.play("click");
      startEpisode(state.ep);
    });
    $("btnToMenu").addEventListener("click", function () { SoundManager.play("click"); showMenu(); });
    $("btnMenu").addEventListener("click", function () { SoundManager.play("click"); showMenu(); });
    $("btnEvalMenu").addEventListener("click", function () { SoundManager.play("click"); showMenu(); });
    $("btnEvalRestart").addEventListener("click", function () {
      SoundManager.play("click");
      startEpisode(1);
    });

    el.sound.addEventListener("click", toggleSound);

    $("mPlay").addEventListener("click", onPlay);
    el.mContinue.addEventListener("click", onContinue);
    $("mSettings").addEventListener("click", function () {
      SoundManager.play("click");
      resetArmed = false;
      el.setReset.textContent = "Reset Progres";
      updateSoundButtons();
      updateSpeedButtons();
      el.settingsModal.hidden = false;
    });
    $("mAbout").addEventListener("click", function () {
      SoundManager.play("click");
      el.aboutModal.hidden = false;
    });

    el.setSound.addEventListener("click", toggleSound);
    el.setSpeedNormal.addEventListener("click", function () { setSpeed("normal"); });
    el.setSpeedFast.addEventListener("click", function () { setSpeed("fast"); });
    el.setReset.addEventListener("click", onResetProgress);
    $("setClose").addEventListener("click", function () { SoundManager.play("click"); el.settingsModal.hidden = true; });
    $("aboutClose").addEventListener("click", function () { SoundManager.play("click"); el.aboutModal.hidden = true; });
    $("btnEpisodeClose").addEventListener("click", function () { SoundManager.play("click"); el.episodeModal.hidden = true; });
    el.btnNewGame.addEventListener("click", onNewGame);

    refreshMenu();
    el.menu.hidden = false;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();