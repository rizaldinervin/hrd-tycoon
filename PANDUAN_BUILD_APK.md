# Panduan Build & Update APK — HRD Simulator: Office Life Tycoon v1.7.0

## Pembaruan Utama v1.7.0
1. **Kalender Tahunan & Momen Khas Indonesia:** Siklus 12 bulan (`Januari`–`Desember`, 1 bulan = 5 hari kerja) memicu **Musim THR & Cuti Mudik** (April), **Outing / Family Gathering** (Juli + tombol opsional di menu *Karyawan*), serta **Pajak Tutup Buku Tahunan** (Desember).
2. **Papan Tender & Proyek Klien Aktif:** Subtab **`📑 Papan Tender Klien`** di menu *Misi* — pilih tim proyek lintas HQ & cabang, kejar poin target sebelum tenggat untuk bonus kas besar + piala di Ruang Direktur (atau kena penalti bila gagal).
3. **Forum / Serikat Karyawan Grup:** Aktif otomatis saat total karyawan HQ + cabang ≥ 12 orang (subtab **`✊ Forum & Serikat Grup`** di menu *Karyawan*). Negosiasi gaji tahunan, BPJS Plus, WFH Jumat, hingga dana rekreasi — kepuasan di bawah 35% memicu **Mogok Kerja Serentak** (`-35%` omzet).
4. **Masa Probation (Kontrak Percobaan 3 Hari):** Karyawan baru menjalani 3 hari masa percobaan; setelah selesai muncul badge **`📝 PROBASI`** untuk memilih **Angkat Tetap** atau **Tidak Diperpanjang** (0 penalti reputasi).
5. **Mentoring, Sinergi Meja & Dinamika Cinlok / Kubu:** Karyawan senior (Lv.2+ / Skill ≥ 72) bisa menjadi **Mentor** (+2 Skill/hari untuk junior), rekan akrab yang duduk berdekatan dapat **Sinergi Meja (+4%–8% Prod)**, serta muncul dinamika **Cinlok (Cinta Lokasi)** & **Kubu Kantor**.
6. **Kunjungan Fisik Klien VIP, Inspektor & Perwakilan Serikat:** NPC eksternal berjalan masuk & keluar melalui Pintu Resepsionis saat krisis audit, tender klien, atau perundingan serikat.
7. **4 Mode Skenario Khusus (*Permainan Baru*):** *Karier Klasik*, **🔥 Selamatkan Perusahaan Nyaris Bangkrut**, **🚀 Balapan Ekspansi Nusantara (30 Hari)**, dan **👑 Sandbox Direktur Utama**.
8. **Dekorasi Bebas per Ruangan (5 Item 2.5D) & 12 Achievement:** Pasang *Arcade Corner*, *Akuarium Tropis Lobby*, *Lemari Trofi Eksekutif*, *Sudut Tanaman Zen*, & *Neon Café Bar* di menu *Kantor*, plus koleksi 12 pencapaian di *Misi → Pencapaian*.

---

## Cara Update APK Tanpa Uninstall (Seperti ArtaVault)
Agar Android mau menimpa aplikasi langsung (**Update** tanpa uninstall & tanpa menghapus save), 3 syarat harus identik di setiap versi:
1. **`applicationId` tetap sama:** `com.rizaldinervin.hrdsimulator`.
2. **Sertifikat tanda tangan (*keystore*) tetap sama:** v1.7.0 memakai **file `signing/hrd-fixed-debug.jks` yang persis sama dengan v1.6.0** (dan workflow juga mendukung GitHub Secret `KEYSTORE_BASE64` seperti ArtaVault).
3. **`versionCode` selalu lebih tinggi:** v1.7.0 otomatis naik ke `10700 + GITHUB_RUN_NUMBER` (lebih tinggi dari v1.6.0 `10600+`).

**Alur transisi:**
- Jika di HP sudah terpasang **v1.6.0** (yang dibangun memakai `signing/hrd-fixed-debug.jks`), APK **v1.7.0** langsung muncul tombol **Update** tanpa uninstall!
- Jika di HP masih terpasang **v1.4.0/v1.5.0**, salin dulu **Kode Backup Teks** di menu *Pengaturan*, lakukan **1 kali install ulang terakhir** ke v1.7.0, lalu tempel kode save kembali. Semua versi berikutnya (v1.8.0, v1.9.0, dst.) tinggal ketuk **Update**!
