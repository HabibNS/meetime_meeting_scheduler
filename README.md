# Online Meeting Scheduler "Meetime"

Aplikasi penjadwalan meeting *full-stack* minimalis yang dibangun menggunakan **Next.js**, **TypeScript**, dan **MySQL**.
Proyek ini memungkinkan *organizer* untuk menentukan aturan ketersediaan waktu dan memungkinkan tamu (*invitee*) untuk memesan slot pertemuan tanpa risiko jadwal bentrok.

## 🛠️ Cara Install & Menjalankan (Setup)

**Prasyarat:** Pastikan komputer sudah terinstall Node.js (v18+) dan MySQL Server (misalnya XAMPP) sudah menyala.

1.  **Install Dependencies:**
    Ekstrak file zip, buka terminal di folder proyek, lalu jalankan:
    ```bash
    npm install
    ```

2.  **Konfigurasi Database:**
    * Buat database kosong baru bernama `meetime_db` di phpMyAdmin.
    * Pastikan file `.env` sudah sesuai dengan konfigurasi database lokal Anda:
    ```env
    DATABASE_URL="mysql://root:@localhost:3306/meetime_db"
    ```

3.  **Inisialisasi & Isi Data Awal (Seeding):**
    Jalankan perintah berikut untuk membuat tabel dan mengisi data pengaturan awal (Jam Kerja, Buffer, Hari Libur):
    ```bash
    npx prisma db push
    npx prisma db seed
    ```

4.  **Jalankan Aplikasi:**
    ```bash
    npm run dev
    ```
    * **Halaman Booking (Tamu):** Akses di `http://localhost:3000`
    * **Dashboard Admin (Organizer):** Akses di `http://localhost:3000/dashboard`

---

## 🏗️ Arsitektur Aplikasi

* **Framework:** **Next.js 14 (App Router)** menangani Frontend (React) dan Backend (API Routes) dalam satu basis kode TypeScript yang terpadu.
* **Database Layer:** **Prisma ORM** digunakan untuk koneksi ke **MySQL**, menjamin keamanan tipe data (*type safety*) dari database hingga ke tampilan.
* **Strategi API:** Menggunakan pendekatan "Thin API Layer" (`/app/api/*`) untuk memproses logika bisnis (validasi, transaksi) sebelum berinteraksi dengan database.
* **Styling:** **Tailwind CSS** untuk pengembangan UI yang cepat dan responsif.

*(architecture_diagram.png)*

## 💾 Model Data & Penanganan Konkurensi

### Model Data
* **OrganizerSettings:** Menyimpan konfigurasi (Jam kerja 09:00-17:00, durasi 30 menit, buffer 10 menit, min notice 60 menit) dan Zona Waktu (`Asia/Jakarta`).
* **Booking:** Menyimpan detail tamu, waktu mulai/selesai (dalam UTC), dan status (`CONFIRMED`/`CANCELLED`).
* **BlackoutDate:** Menyimpan tanggal-tanggal libur spesifik yang tidak bisa dipesan.

### Konkurensi & Integritas Data (Anti-Bentrok)
Untuk mencegah **Double Booking** (dua orang memesan jam yang sama), saya mengimplementasikan **Atomic Database Transactions** menggunakan `prisma.$transaction` pada API Booking (`/api/book`):
1.  **Lock & Check:** Di dalam transaksi, sistem mengecek apakah ada booking aktif lain yang tumpang tindih (*overlap*) dengan slot yang diminta.
2.  **Commit atau Rollback:** Jika ditemukan bentrok (jumlah > 0), transaksi akan membatalkan proses dan melempar error. Jika aman, booking baru dibuat. Ini menjamin integritas data meski diakses banyak user sekaligus.

## 🧪 Instruksi Pengujian Fitur

1.  **Alur Booking:**
    * Buka `localhost:3000`.
    * Pilih slot yang tersedia, isi formulir, dan konfirmasi.
    * **Verifikasi:** Slot yang dipilih akan langsung hilang dari daftar.
2.  **Dashboard Organizer:**
    * Buka `localhost:3000/dashboard`.
    * Pastikan data booking baru muncul di tabel daftar tamu.
3.  **Pembatalan & Reschedule:**
    * Klik **"Batalkan"** untuk mengubah status menjadi *CANCELLED* (Soft Delete).
    * Klik **"Reschedule"** untuk membatalkan slot lama dan mengarahkan kembali ke halaman booking.
4.  **Blackout Dates (Tanggal Libur):**
    * Cek tanggal **25 November 2025** (atau tanggal lain sesuai data di Database). Seharusnya tidak ada slot waktu yang muncul pada tanggal tersebut.

## 🤖 Catatan Penggunaan AI
Proyek ini dikembangkan menggunakan **VS Code** dan pendekatan *AI-Assisted*:
* **Penggunaan:** AI digunakan sebagai mitra diskusi (*thought partner*) untuk merancang skema aplikasi dan *debugging* error yang kompleks, serta sebagai editor untuk mempercepat penulisan kode (*autocomplete*) dan pembuatan *boilerplate* UI **(Google Gemini & Windsurf/Codeium)**.
* **Verifikasi:** Seluruh logika kritis—terutama Transaksi Konkurensi dan perhitungan Zona Waktu/Buffer—telah saya **review dan uji secara manual** untuk memastikan kesesuaiannya dengan persyaratan proyek.

## ⚠️ Keterbatasan & Pengembangan Selanjutnya

1.  **UI Pengaturan (Settings):** Saat ini pengaturan (Jam Kerja, Hari Libur) dikelola secara manual melalui Database/Seeding. **Next Step:** Membuat halaman khusus `/dashboard/settings` agar Organizer bisa mengubahnya melalui UI tanpa menyentuh kode atau Database.
2.  **Kompleksitas Timezone:** Sistem saat ini mengasumsikan Organizer melihat dashboard dalam WIB (`Asia/Jakarta`). **Next Step:** Mengimplementasikan pemilihan zona waktu dinamis untuk Organizer.
3.  **Autentikasi:** Dashboard saat ini bersifat publik. **Next Step:** Menambahkan NextAuth.js atau Clerk untuk login Admin yang aman.
4.  **Notifikasi:** Konfirmasi hanya ditampilkan di layar (UI). **Next Step:** Mengintegrasikan layanan SMTP untuk mengirim email konfirmasi kepada Tamu.
5.  **Pemisahan Logika Bisnis:** Logika bisnis (validasi, kalkulasi slot, transaksi database) ditulis langsung di dalam *API Routes* (`app/api/...`) dan komponen UI (`page.tsx`) untuk mempercepat pengembangan MVP. **Next Step:** Refactoring kode dengan menerapkan **Service Layer Pattern**. Logika akan dipisahkan ke dalam folder `services/` (misal: `bookingService.ts`), sehingga kode API menjadi lebih bersih dan mudah diuji (*testable*).
6.  **Automated Testing:** Pengujian dilakukan secara manual sesuai instruksi MVP. **Next Step:** Mengimplementasikan *tools testing* untuk melakukan *Unit Testing* dan *End-to-End Testing* guna mencegah *regresi* di masa depan.

---
*Dibuat oleh: Habib Nur Sholeh*