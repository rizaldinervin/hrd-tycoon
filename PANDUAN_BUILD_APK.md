# Panduan Build & Update APK — HRD Simulator: Office Life Tycoon v1.8.0

## Pembaruan Utama v1.8.0
1. **Rebalance Ekonomi Ketat:** Modal awal mode Klasik turun dari Rp 165 Jt / Rp 32 Jt HR menjadi **Rp 55 Jt Kas / Rp 15 Jt Anggaran HR**. Biaya ekspansi HQ, pembukaan cabang, dan operasional naik; margin pendapatan harian & hadiah tender diperketat (disertai bonus kecil Anggaran HR).
2. **Syarat Karier Tanpa Batas Hari:** Naik jabatan dari *Magang HR* hingga **Direktur Utama Grup** tidak lagi terkunci jumlah hari, melainkan ditentukan oleh **Kas Perusahaan Likuid**, **Sisa Anggaran HRD**, **Audit Dokumen Cabang**, **Kualitas Evaluasi**, dan **Kondisi Bersih Grup** (Direktur: **Rp 700 Jt Kas, Rp 85 Jt Anggaran HR, Tahap 3, 4 entitas, 0 cabang rugi/mogok/audit tertunda**, serta lulus **Sidang Dewan Direksi 4 kasus min. 3/4 benar**).
3. **6 Mekanik Anti-Spam Cabang:**
   - **Soft Opening (J-Curve 7 Hari):** Hari 1–3 omzet 30%, Hari 4–6 omzet 62%, sementara biaya tetap & gaji tetap keluar penuh.
   - **Span of Control HQ:** Membuka cabang melebihi kapasitas pengawasan HQ menambah beban *overhead* koordinasi **+16%/cabang berlebih** & menekan produktivitas **-4/cabang**.
   - **Expansion Gate:** Cabang baru terkunci selama ada cabang yang masih *soft opening*, merugi, kesehatan < 72%, berisu aktif, atau masih ada dokumen audit absensi tertunggak.
   - **Payroll Riil Cabang:** Gaji tiap staf cabang benar-benar dipotong dalam *payroll* mingguan grup.
   - **Onboarding Dip & Efek Domino:** Rekrutmen cabang memberi jeda adaptasi sementara (-3 prod, lalu +6 setelah selesai), dan isu cabang yang dibiarkan >= 3 hari menjatuhkan reputasi grup serta moral cabang lain.
   - **Penalti Cabang Rugi di Leaderboard:** Skor konglomerasi menghukum cabang merugi (-240) dan cabang berlebih di luar *span of control* (-85).
4. **Meja Dokumen & Audit Absensi Cabang HQ (Subtab `Dokumen HQ`):** Cabang mengirim **Audit Absensi & Klaim Lembur** (menemukan lembur fiktif menghemat kas & memberi bonus Anggaran HR!), **Evaluasi Kontrak PKWT**, **Pengajuan Cuti & Disiplin**, serta **Proposal Dana Fasilitas**, ditambah fitur **Ganti HR Lead Cabang (Rp 4,5 Jt HR)**.
5. **Kotak Masuk HRD Terpadu & UI Rapi:** 5 banner peringatan kanan digabung menjadi **1 Widget Kotak Masuk HRD** (Krisis Darurat bertimer tetap mencolok terpisah), panel Backup JSON/Teks dirapikan ke submenu lipat *Backup Darurat*, dan **14 Achievement** (2 baru: *Auditor Tajam HQ* & *Ekspansi Disiplin*).

---

## Cara Update APK Tanpa Uninstall (In-Place Update)
Agar HP Android bisa langsung menekan tombol **Update** tanpa uninstall & tanpa menghapus progres:
1. **`applicationId` tetap sama:** `com.rizaldinervin.hrdsimulator`.
2. **Keystore tanda tangan identik:** `signing/hrd-fixed-debug.jks` tetap identik dengan v1.6.0 dan v1.7.0 (workflow juga tetap mendukung GitHub Secret `KEYSTORE_BASE64`).
3. **`versionCode` otomatis lebih tinggi:** `10800 + GITHUB_RUN_NUMBER` (di atas v1.7.0 `10700+`).

**Penting saat push ke GitHub:** Pastikan `.github/workflows/build-apk.yml`, `signing/hrd-fixed-debug.jks`, `package.json`, `scripts/patch-android.js`, `resources/`, dan `www/` ikut ter-commit agar nama artifact otomatis menjadi **`HRD-Simulator-v1.8.0.apk`**.
Progres simpanan lama dari v1.6.0 / v1.7.0 otomatis dimigrasi saat dimuat (nilai *base revenue/cost* cabang disesuaikan ke skala v1.8.0 agar tidak terkena *double-charge* payroll).
