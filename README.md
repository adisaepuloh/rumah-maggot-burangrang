# Aplikasi Pencatatan & Monitoring Produksi Budidaya Maggot — Rumah Maggot Burangrang

Aplikasi Android (`.apk`) & Web Mobile-First **100% Offline** berbasis **SQLite Lokal** untuk pencatatan operasional budidaya maggot BSF di Rumah Maggot Burangrang (implementasi Skripsi / Tugas Akhir oleh Adi Saepuloh).

## Fitur Utama
1. **Login Pengurus** (Role `admin` dan `pengurus`, plus manajemen akun pengurus)
   - Demo Admin: `admin` / `admin123`
   - Demo Pengurus: `pengurus` / `maggot123`
2. **Dashboard**: Ringkasan produksi hari ini & bulan berjalan, pengingat pakan harian, status siklus siap panen, serta tombol catat cepat.
3. **Data Sampah Organik**: Pencatatan sampah organik masuk (tanggal, berat kg, sumber sampah, catatan).
4. **Data Pakan Harian**: Pencatatan total berat pakan harian (kg) yang diberikan bersamaan ke seluruh wadah aktif.
5. **Siklus Budidaya**: Pengelolaan siklus per **Rak** dan **Wadah**, tracking umur siklus (hari), update perkembangan fase (*Penetasan → Pembesaran → Siap Panen → Panen Parsial → Selesai*), dan riwayat log perkembangan.
6. **Data Panen Maggot**: Mendukung panen berulang (*Panen Parsial* dan *Panen Total* yang otomatis menutup siklus).
7. **Data Kasgot**: Pencatatan produksi kasgot (residu pupuk organik) per tanggal & kondisi (*Basah / Ayak/Kering / Siap Kemas*).
8. **Grafik Produksi**: Visualisasi harian (7/14 hari) dan bulanan untuk Sampah Masuk, Pakan, Panen Maggot, dan Kasgot, serta rasio Pakan/Panen.
9. **Laporan & Export**: Filter Laporan Harian dan Laporan Bulanan, Export ke CSV (Excel), dan Cetak / Simpan PDF.
10. **Pengaturan & Backup**: Backup JSON, Reset Data Demo, dan Kosongkan Transaksi untuk mulai penggunaan lapangan.

## Struktur Folder
- `www/` — Antarmuka aplikasi mobile-first offline (`index.html`, `css/styles.css`, `js/db.js`, `js/charts.js`, `js/reports.js`, `js/app.js`).
- `database/schema.sql` — Skema SQLite 9 tabel relasional (siap untuk dokumentasi ERD Skripsi).
- `android/` — Proyek native Android (`MainActivity.java` + `DatabaseHelper.java` menggunakan `SQLiteOpenHelper`).
- `.github/workflows/build-apk.yml` — Workflow GitHub Actions untuk compile file `.apk` otomatis di cloud.

## Cara Menjalankan Preview Langsung di Laptop
Jalankan dari folder `www/`:
```powershell
python -m http.server 8080 --directory www
```
Lalu buka `http://localhost:8080` di browser (aktifkan mode perangkat mobile di DevTools `F12` untuk melihat tampilan ukuran HP).

## Cara Build File `.apk`
### Opsi 1: Otomatis via GitHub Actions (Tanpa Install Android Studio)
1. Upload / push folder proyek ini ke repository GitHub kamu.
2. Buka tab **Actions** di GitHub → pilih workflow **Build Android APK (Rumah Maggot Burangrang)** → klik **Run workflow** (atau otomatis jalan saat push ke `main`).
3. Setelah selesai, download artifact **`rumah-maggot-burangrang-debug-apk`** berisi file `app-debug.apk` yang siap di-install ke HP Android atau BlueStacks!

### Opsi 2: Menggunakan Android Studio di Laptop
1. Buka folder `android/` di Android Studio.
2. Tunggu Gradle Sync selesai.
3. Pilih menu **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
