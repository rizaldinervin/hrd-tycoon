# Panduan Build APK Android — HRD Simulator: Office Life Tycoon v1.5.0

Paket ini sudah berisi seluruh game **v1.5.0** (lengkap dengan **24 karikatur wajah tokoh & kreator**, **5 jenjang karier HRD**, **multi-cabang**, serta optimasi **layar sentuh Android landscape + cubit zoom + fullscreen + ikon aplikasi**) yang siap di-compile menjadi file **`.apk`** menggunakan **GitHub Actions** (gratis & tanpa perlu install Android Studio berat di laptop).

---

## Cara 1: Build APK Otomatis via GitHub Actions (Paling Praktis)
1. **Ekstrak** seluruh isi `HRD_Simulator_v1.5.0_Android_APK_Kit.zip` ke sebuah folder, misalnya `HRD-Simulator-Android`.
2. Buat repository baru di GitHub (contoh: `hrd-simulator-android`, boleh *Public* atau *Private*).
3. **Push isi folder `HRD-Simulator-Android`** menggunakan VS Code / Git (pastikan folder tersembunyi **`.github/workflows/build-apk.yml`** ikut ter-upload!):
   ```bash
   cd HRD-Simulator-Android
   git init
   git add .
   git commit -m "HRD Simulator v1.5.0 Android APK setup"
   git branch -M main
   git remote add origin https://github.com/rizaldinervin/hrd-simulator-android.git
   git push -u origin main
   ```
   *(Catatan: Jika upload lewat drag-and-drop web GitHub, folder `.github` sering tidak ikut. Lebih aman pakai Git/VS Code, atau buat file `.github/workflows/build-apk.yml` langsung lewat menu **Add file → Create new file** di web GitHub.)*
4. Buka tab **Actions** di repository GitHub kamu → tunggu workflow **"Build Android APK (HRD Simulator v1.5.0)"** selesai (sekitar 3–6 menit saat run pertama).
5. Klik hasil run yang hijau (✓) → gulir ke bagian **Artifacts** → unduh **`HRD-Simulator-v1.5.0-APK`**.
6. Ekstrak file ZIP artifact tersebut di HP Android kamu → ketuk **`HRD-Simulator-v1.5.0.apk`** → izinkan *Install from unknown sources* jika diminta → **Install & Mainkan!**

---

## Cara 2: Pakai Langsung Tanpa Compile APK (PWA / Fullscreen Web)
Kalau ingin langsung tes di HP sekarang juga:
- Host isi folder **`www/`** lewat **GitHub Pages** (atau buka di server lokal).
- Buka link di **Chrome Android** → menu titik tiga (`⋮`) → **Tambahkan ke layar utama / Install app**.
- Game akan terbuka dalam mode *fullscreen landscape* berkat `manifest.json` + ikon yang sudah disertakan.

---

## Kontrol Sentuh Android (Sudah Terpasang di v1.5.0 Android Edition)
- **Geser 1 jari:** Menggeser kamera peta kantor.
- **Cubit 2 jari (Pinch):** Zoom in / zoom out halus.
- **Tap karakter / ikon badge (`CV`, `! DRAMA`, `CUTI`):** Membuka inspeksi, wawancara, atau drama.
- **Tombol Back HP:** Menutup modal/panel yang sedang terbuka sebelum keluar aplikasi.
- **Auto-Save otomatis:** Progress langsung tersimpan ke `localStorage` setiap pagi hari kerja dan saat aplikasi berpindah ke *background*.

---

## Catatan Teknis & Penyesuaian Versi
- Package ID default: **`com.rizaldinervin.hrdsimulator`** (bisa diubah di `capacitor.config.json` & baris `javaPkgDir` di `scripts/patch-android.js`).
- Workflow mengunci **Capacitor 6 (`^6.1.2`)**, **Node 20**, **Java 17**, dan **Android SDK 34** agar versi saling kompatibel saat build pertama. Jika ke depan runner GitHub atau npm mewajibkan versi baru, sesuaikan versi `node-version`, `java-version`, atau `@capacitor/*` di `package.json` dan `.github/workflows/build-apk.yml`.
- APK yang dihasilkan adalah **Debug APK** (langsung bisa di-install di HP pribadi tanpa perlu membuat *keystore* tanda tangan). Untuk rilis Play Store, gunakan `assembleRelease` dengan *keystore* resmi.

---

## Pembaruan v1.5.0
- **Perbaikan Loop Target Direktur:** Target akhir permainan (*Pertahankan Produktivitas...*) kini berganti-ganti (5 jenis tantangan) dan memakai sistem **tahan 3 hari kerja** (dihitung sekali saat tutup kantor 17:00) — save lama v1.4.0 otomatis dimigrasi.
- **Kunjungi Kantor Cabang & Perusahaan Anak:** Tombol **Masuk** (di *Karier → Grup & Cabang*) dan **bar pemilih lokasi** di bawah HUD menampilkan bagian dalam tiap cabang dengan **6 tema warna/dekorasi/langit berbeda** (*Surabaya*, *Bandung*, *Makassar*, *Balikpapan Logistik*, *Jakarta Tech Loft*, & *HQ*) beserta tim karikatur lokalnya.
- **Jam Pulang & Masuk Pagi lewat Pintu Resepsionis:** Pukul **17:00**, seluruh karyawan, manajer, direktur, dan tamu berjalan pulang melewati **Pintu Utama Resepsionis** (disediakan tombol **⏭️ Besok Pagi** jika ingin melewati animasi), lalu masuk kembali bertahap pukul **07:50** keesokan harinya. Cuti, resign, PHK, dan penolakan kandidat juga berjalan keluar lewat pintu tersebut.
