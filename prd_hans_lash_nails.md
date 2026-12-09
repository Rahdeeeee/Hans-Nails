# Product Requirements Document (PRD)
**Nama Produk:** Hans Lash & Nails — Salon Booking & Management Web App  
**Versi Dokumen:** 2.0 (Full-Stack / SPA Complete — Customer & Admin)  
**Target Platform:** Mobile-First Responsive Web Application (Mobile & Desktop)  
**Tech Stack:** React 18+, Vite, Tailwind CSS, Framer Motion, Lucide React, Canvas Confetti  

---

## 1. Ringkasan Produk & Arsitektur Navigasi
**Hans Lash & Nails** adalah aplikasi web reservasi layanan kecantikan (*Eyelash* & *Nails*) yang menghubungkan pelanggan dengan operasional salon secara *real-time*. Sistem terbagi menjadi dua antarmuka utama yang saling terintegrasi melalui *state* data terpusat:

1. **Customer Portal (`/`):** Antarmuka publik bagi pelanggan untuk menelusuri katalog layanan (*Eyelash* & *Nails*), memilih jenis *treatment*, menentukan jadwal kedatangan secara mandiri, mengunggah referensi desain, serta mengonfirmasi pesanan langsung ke WhatsApp admin.
2. **Admin Portal (`/admin`):** Antarmuka operasional berbasis *Bottom Navigation Bar* (5 tab utama: **Dashboard, Reservasi, Treatment, Staff, Lainnya**) dan *Top App Bar* (ikon Back, Logo *Hans Lash & Nails*, Notifikasi, dan Profil) untuk mengelola reservasi masuk, *walk-in booking*, katalog layanan, staf, dan jadwal kerja.

### Alur Utama Pengguna (*User Flow*)
* **Alur Pelanggan:** `Beranda` $\rightarrow$ `Pilih Kategori (Eyelash / Nails)` $\rightarrow$ `Pilih Jenis Treatment` $\rightarrow$ `Isi Form Booking` $\rightarrow$ `Ringkasan Booking` $\rightarrow$ `Konfirmasi via WhatsApp`
* **Alur Admin:** `Dashboard (Ringkasan & Jadwal Hari Ini)` $\rightarrow$ `Kelola Reservasi (Konfirmasi / Edit)` / `Tambah Walk-In Booking` / `Kelola Treatment & Staff`

---

## 2. Identitas Visual & Sistem Desain (*Design System*)
* **Tema & Nuansa:** Feminin, *coquette-luxury*, lembut, bersih, dan estetis.
* **Palet Warna:**
  * **Background Utama:** Soft Blush Pink (`#FDF2F5` / `#FFF5F7`) dengan aksen gelombang pita sutra pink transparan (*silk ribbon wave*) di bagian atas/bawah layar.
  * **Primary Accent / CTA:** Deep Berry / Maroon (`#882D49` & `#C85A7C`).
  * **Card & Input Surface:** Pastel Pink (`#FCE4EC` / `#FADADD` / `#FFFFFF`) dengan *border* halus (`#F3C6D3`).
  * **Status & Slot Indicators:**
    * Hijau Pastel (`#C8E6C9`, teks `#2E7D32`) untuk status `Aktif` dan `Dikonfirmasi`.
    * Kuning Pastel (`#FDE68A`, teks `#92400E`) untuk status `Menunggu`.
    * Pink Cerah (`#E9407A`) untuk slot waktu yang sudah terisi (*booked*) atau terpilih.
* **Tipografi:**
  * **Heading / Brand:** *Serif* klasik (`Playfair Display`) untuk judul utama (*"Hans Lash & Nails"*, *"Dashboard"*, *"Book Treatment"*).
  * **Body / UI:** *Sans-Serif* modern (`Plus Jakarta Sans`) untuk keterbacaan formulir, jadwal, dan rincian transaksi.

---

## 3. Spesifikasi Modul Pelanggan (*Customer-Facing*)

### 3.1. Halaman Beranda (*Landing Page*)
* **Header & Hero Section:**
  * Menampilkan logo *Hans Lash & Nails* dengan ikon pita.
  * Visual utama foto mata/bulu mata dengan bingkai pita pink lembut.
  * *Tagline*: **"Look Good, Feel Good ♡"** dan sub-judul **"Your beauty, our priority"**.
* **Navigasi Kategori Layanan (*Book Your Treatment*):**
  * **Kartu Eyelash:** Gambar pratinjau, judul *"Eyelash"*, deskripsi *"Enhance your eyes with elegance"*, dan tombol panah aksi menuju halaman detail Eyelash.
  * **Kartu Nails:** Gambar pratinjau, judul *"Nails"*, deskripsi *"Little details, big confidence"*, dan tombol panah aksi menuju halaman detail Nails.
* **Banner Promo (*Special Offer*):**
  * Kartu informasi promo aktif (contoh: *"Get 10% OFF for your first booking! ♡♡"*).
* **Tentang Kami (*About Hans Lash & Nails*):**
  * Foto interior salon dan deskripsi singkat mengenai salon (*"A cozy beauty salon dedicated to bringing out your natural beauty ♡"*).

### 3.2. Halaman Pemilihan Jenis Treatment (*Treatment Selection*)
* **Navigasi Atas:** Tombol kembali (`<`) ke Beranda dan judul *"Book Treatment"*.
* **Kartu Informasi Kategori:**
  * Gambar banner layanan, nama kategori (**Eyelash** atau **Nails**), *tagline*, serta badge harga awal (**Start From Rp. 150.000** untuk Eyelash; **Start From Rp. 70.000** untuk Nails).
* **Pilihan Varian (*Single-Select Radio Button*):**
  * **Kategori Eyelash:**
    1. *Classic Eyelash* — Start From Rp 150.000 (terpilih *default*)
    2. *Volume Eyelash* — Start From Rp 200.000
    3. *Hybrid Eyelash* — Start From Rp 180.000
  * **Kategori Nails:**
    1. *Nails Polish* — Start From Rp 70.000 (terpilih *default*)
    2. *Nails Gel* — Start From Rp 120.000
    3. *Nails Art* — Start From Rp 150.000
    4. *Gel Extension* — Start From Rp 200.000
* **Informasi Estimasi Layanan:**
  * **Estimasi Pengerjaan:** $\pm 1,5\text{ jam}$ (Eyelash) / $\pm 2\text{ jam}$ (Nails).
  * **Ketahanan Hasil:** $\pm 3 - 4\text{ minggu}$.
* **CTA Utama:** Tombol **"Pilih Treatment ini →"** menuju formulir reservasi.

### 3.3. Halaman Formulir Booking (*Booking Form*)
| Elemen / Field | Tipe Input | Wajib? | Aturan & Perilaku Sistem |
| :--- | :--- | :---: | :--- |
| **Navigasi Kembali (`<`)** | Tombol | - | Kembali ke halaman pemilihan jenis *treatment*. |
| **Kartu Layanan Terpilih** | Display Card | Ya | Menampilkan foto *thumbnail* dan nama layanan terpilih. Tombol **`X`** membatalkan pilihan dan kembali ke halaman pilih *treatment*. |
| **Nama** | Text Input | Ya | Input nama lengkap pemesan (minimal 2 karakter). |
| **Tanggal Booking** | Date Picker | Ya | Membuka pemilih tanggal kalender. Tanggal yang sudah lewat tidak dapat dipilih. |
| **Waktu Booking** | Time Slot Grid | Ya | Pilihan slot tunggal (*single-select*). Slot yang sudah terisi (*booked*) otomatis dinonaktifkan.<br>• **Eyelash (interval $1,5\text{ jam}$):** `08.00`, `09.30`, `11.00`, `12.30`, `14.00`, `15.30`, `17.00`, `18.30`, `20.00`, `21.30`.<br>• **Nails (interval $2\text{ jam}$):** `08.00`, `10.00`, `12.00`, `14.00`, `16.00`, `18.00`, `20.00`, `22.00`. |
| **Upload Design** | File Upload | Tidak | Menerima file gambar format `.jpg`, `.jpeg`, dan `.png` (maksimal $5\text{ MB}$) dengan fitur pratinjau gambar setelah diunggah. |
| **Catatan Tambahan** | Text Input | Tidak | Kolom teks bebas untuk permintaan khusus desain atau kondisi kuku/bulu mata. |
| **Melakukan Booking** | Submit Button | - | Memvalidasi input wajib, menyimpan booking dengan ID otomatis (misal `RVS-057`) berstatus `Menunggu`, dan mengarahkan ke Ringkasan Booking. |

### 3.4. Halaman Ringkasan Booking (*Booking Summary*)
* **Indikator Sukses:** Ikon kalender dengan tanda centang, judul **"Booking Berhasil Dibuat !"**, dan sub-judul *"Berikut ringkasan booking kamu :"*.
* **Kartu Detail Ringkasan:**
  * **Treatment:** Nama layanan yang dipilih (contoh: *Classic Eyelash*).
  * **Harga:** Harga dasar layanan atau keterangan dinamis *"Menyesuaikan request design"* jika pelanggan mengunggah referensi desain / mengisi catatan tambahan.
  * **Tanggal:** Format hari, tanggal bulan tahun (contoh: *Selasa, 18 November 2026*).
  * **Waktu:** Rentang jam mulai hingga selesai berdasarkan estimasi durasi (contoh: *09.30 - 11.00*).
  * **Estimasi:** Durasi pengerjaan (contoh: *1,5 jam*).
* **Aksi Lanjutan (CTA):**
  * **Konfirmasi via WhatsApp (Primary CTA):** Membuka tautan `https://wa.me/...` menuju nomor WhatsApp admin salon dengan pesan otomatis berisi ID Booking, Nama, Treatment, Tanggal, dan Jam.
  * **Kembali ke Beranda (Secondary CTA):** Mengarahkan pengguna kembali ke Halaman Beranda.

---

## 4. Spesifikasi Modul Admin (*Admin Portal*)

### 4.1. Dashboard Admin (`Tab 1: Dashboard`)
* **Header & Sapaan:** Ikon menu/drawer, logo *Hans Lash & Nails*, serta teks *"Dashboard — Selamat datang, Admin ♡"*.
* **Kartu Statistik (Grid 2x2 — Dinamis):**
  1. **Total Reservasi** (contoh: `56`)
  2. **Menunggu** (contoh: `12`)
  3. **Dikonfirmasi** (contoh: `28`)
  4. **Selesai** (contoh: `56`)
* **Reservasi Terbaru:**
  * Tautan *"Lihat Semua →"* menuju tab Reservasi.
  * Daftar kartu ringkas berisi foto layanan, Kode ID (`RVS-056`), Nama Pelanggan (*Putu Sari*), Layanan (*Classic Eyelash*), dan *badge* status (`Menunggu` / `Dikonfirmasi`).
* **Jadwal Hari Ini:**
  * Daftar jadwal pengerjaan terapis pada hari berjalan (contoh: `08.00 - 09.30 | Gita - Classic Eyelash`, `09.30 - 11.00 | Ayu - Nail Gel`, `11.00 - 13.00 | Rara - Nail Art`, `13.00 - 14.30 | Shella - Volume Eyelash`).

### 4.2. Manajemen Reservasi & Pelanggan (`Tab 2: Reservasi`)
* **Daftar Reservasi:**
  * **Pencarian & Filter:** Kolom cari berdasarkan nama pelanggan atau ID (`RVS-xxx`), filter **Pilih tanggal**, dan filter **Semua Status** (*Semua, Menunggu, Dikonfirmasi, Selesai*).
  * **Kartu Reservasi:** Menampilkan ID Reservasi, *badge* status, Nama Pelanggan, Layanan (mendukung multi-layanan seperti *Nail Art, Nail Gel*), Tanggal, Jam, dan tombol detail (`>`).
* **Detail Pelanggan (`Pelanggan`):**
  * Menampilkan kartu profil pelanggan (avatar, nama, nomor telepon), rincian booking (Treatment, Harga, Tanggal, Waktu, Estimasi), tombol **"Edit"** di pojok kanan atas, dan tombol hijau besar **"Konfirmasi"** untuk menyetujui reservasi (`Menunggu` $\rightarrow$ `Dikonfirmasi`).
* **Edit Data Pelanggan (`Edit`):**
  * Form penyuntingan detail reservasi pelanggan (mengubah jenis treatment, menyesuaikan harga final, tanggal, atau jam) dengan tombol **"Simpan"**.

### 4.3. Manajemen Treatment & Walk-In Booking (`Tab 3: Treatment`)
* **Katalog Layanan:**
  * Tombol aksi utama **"+ Booking"** di kanan atas untuk membuat reservasi langsung di tempat (*walk-in booking*).
  * **Tab Kategori:** Switcher antara **Eyelash (3)** dan **Nails (4)**.
  * **Kartu Layanan:** Menampilkan foto, nama layanan, harga awal (*Start From*), durasi, *badge* **Aktif**, serta tombol **Edit (Pensil)** dan **Hapus (Tong Sampah)**.
* **Form Booking Di Tempat (`Admin Walk-In Booking`):**
  * Form input booking manual oleh admin dengan visualisasi slot waktu: slot yang sudah terisi ditandai warna pink cerah (`#E9407A`), sedangkan slot kosong berwarna putih.

### 4.4. Manajemen Staff & Jadwal Kerja (`Tab 4: Staff`)
* **Daftar Staff (`Staff`):**
  * Tombol navigasi **"Jadwal Staff"** dan **"+ Tambah staff"** (membuka modal tambah/edit staf).
  * Kartu daftar terapis (contoh: *Gita, Ayu, Rara, Sena*) berisi avatar, nama, nomor telepon, *badge* **Aktif**, serta tombol Edit dan Hapus.
* **Jadwal Staff (`Jadwal Staff`):**
  * **Tab Mode:** **Jadwal Kerja** vs **Hari Libur**.
  * **Filter & Aksi:** Dropdown **Pilih staff**, **Pilih Tanggal**, dan tombol **"+ Tambah Jadwal"**.
  * **Kartu Jadwal:** Menampilkan nama staf, tanggal bertugas, jam *shift* (contoh: `08.00 - 17.30`), *badge* **Aktif**, serta ikon Edit dan Hapus.

### 4.5. Menu Lainnya & Profil Admin (`Tab 5: Lainnya`)
* **Menu Tambahan (`Lainnya`):** Daftar navigasi menuju **Profil Admin**, **Ubah Password**, **Pengaturan**, **Tentang Aplikasi**, dan tombol **LogOut**.
* **Profil Admin (`Profil Admin`):** Form pengelolaan akun admin meliputi avatar, **Nama Lengkap** (*Admin Hans Lash & Nails*), **Email** (*admin@hanslashnails.com*), **Nomor WhatsApp** (*6285869617996*), dan tombol **"Simpan Perubahan"**.

---

## 5. Catatan Perbaikan Copywriting & Kualitas UX
Seluruh *typo* pada desain awal wajib diperbaiki saat implementasi kode:
* *"Booking From"* $\rightarrow$ **Booking Form**; *"your bppking"* $\rightarrow$ **your booking**.
* Placeholder *"Masukan nama kamu......"* pada kolom Tanggal Booking $\rightarrow$ **Pilih tanggal booking...**.
* *"Nails Polis"* $\rightarrow$ **Nails Polish**; *"Enhace"* $\rightarrow$ **Enhance**; *"Littel"* $\rightarrow$ **Little**; *"delicated"* $\rightarrow$ **dedicated**; *"bringin"* $\rightarrow$ **bringing**; *"yor"* $\rightarrow$ **your**.
* *"Nomor Whatshapp"* $\rightarrow$ **Nomor WhatsApp**.

---

## 6. Master Prompt untuk AI Coding Agent

Gunakan prompt terstruktur berikut untuk memerintahkan AI Coding Agent membangun keseluruhan aplikasi web ini:

```text
**Project Name:** Hans Lash & Nails — Beauty Salon Booking & Admin Management Web  
**Version:** 1.0  
**Tech Stack:** React 18+, Vite, Tailwind CSS, Framer Motion, Lucide React, Canvas Confetti  
**Target Output:** Static Single Page Application (SPA) — Mobile-First Responsive (with sleek centered mobile-frame view on Desktop & quick role switcher between Customer View and Admin View)

### 1. ROLE & OBJECTIVE
Act as a Senior Frontend Engineer and UI/UX Designer. Build a complete, production-ready, interactive Single Page Application (SPA) for **Hans Lash & Nails**, a luxury eyelash and nail art studio. The application must seamlessly integrate both the **Customer Booking Portal** and the **Admin Management Dashboard** using shared reactive state (`localStorage` persisted with pre-seeded realistic Indonesian data) so that any booking made by a customer immediately appears in the Admin Dashboard, blocks the chosen time slot, and can be confirmed or edited by the Admin.

### 2. VISUAL AESTHETIC & DESIGN SYSTEM
- **Theme & Mood:** Feminine, coquette-luxury, clean, and soft pastel aesthetic.
- **Color Palette:**
  - App Background: `#FDF2F5` (Soft Blush Pink) with decorative translucent pink silk-ribbon SVG waves at the top/bottom corners.
  - Card & Input Surfaces: `#FCE4EC` / `#FFFFFF` with subtle `#F3C6D3` borders and soft elevation shadows.
  - Primary Brand / Action Color: `#882D49` (Deep Berry/Maroon) and `#C85A7C` (Rose Pink).
  - Booked / Active Slot Highlight: `#E9407A` (Vibrant Rose).
  - Status Badges: Soft Green (`#C8E6C9` text `#2E7D32`) for `Aktif` / `Dikonfirmasi`, Soft Amber (`#FDE68A` text `#92400E`) for `Menunggu`.
- **Typography:** Load Google Fonts `'Playfair Display'` (for elegant serif headings like "Hans Lash & Nails", "Dashboard", "Book Treatment") and `'Plus Jakarta Sans'` (for crisp UI labels, forms, and schedules).
- **Desktop Presentation:** On desktop screens (`md:` and up), render the app inside a refined centered mobile-app container (`max-w-[430px] mx-auto min-h-screen shadow-2xl border-x border-pink-200 bg-[#FDF2F5] relative`) alongside a floating subtle **Role Switcher Pill** outside the frame (allowing instant toggle between **"Customer Mode"** and **"Admin Mode"** for testing/demo purposes, in addition to the Admin Logout/Login flow).

### 3. COMPLETE FUNCTIONAL SPECIFICATIONS

#### A. CUSTOMER PORTAL (`/`)
1. **Halaman Beranda (Home):**
   - Brand Header: *"Hans Lash & Nails"* with ribbon-bow icon.
   - Hero Visual: Aesthetic eyelash close-up framed with soft pink ribbon graphics, *"Look Good, Feel Good ♡"*, *"Your beauty, our priority"*.
   - **Book Your Treatment** cards (clickable with Framer Motion hover/tap effects):
     - **Eyelash**: *"Enhance your eyes with elegance"* -> navigates to Eyelash Selection.
     - **Nails**: *"Little details, big confidence"* -> navigates to Nails Selection.
   - **Special Offer Card**: *"Get 10% OFF for your first booking! ♡♡"*.
   - **About Hans Lash & Nails**: Salon interior thumbnail + *"A cozy beauty salon dedicated to bringing out your natural beauty ♡"*.
2. **Treatment Selection Page (`Eyelash` & `Nails`):**
   - Top bar with Back (`<`) button & *"Book Treatment"* title.
   - Category Banner Card with price badge: `Start From Rp. 150.000` (Eyelash) / `Start From Rp. 70.000` (Nails).
   - **Single-Select Radio List:**
     - *Eyelash options:* `Classic Eyelash` (Rp 150.000, 1.5 jam), `Volume Eyelash` (Rp 200.000, 1.5 jam), `Hybrid Eyelash` (Rp 180.000, 1.5 jam).
     - *Nails options:* `Nails Polish` (Rp 70.000, 2 jam), `Nails Gel` (Rp 120.000, 2 jam), `Nails Art` (Rp 150.000, 2 jam), `Gel Extension` (Rp 200.000, 2 jam).
   - Info Box: `Estimasi Pengerjaan` (`± 1,5 jam` for Eyelash / `± 2 jam` for Nails) & `Hasil Tahan ± 3 - 4 minggu`.
   - Primary CTA: **"Pilih Treatment ini →"**.
3. **Booking Form Page:**
   - Header: *"Booking Form — Fill the details below to continue your booking ♡"*.
   - Selected Treatment Card with thumbnail, name, and `X` button to go back and change treatment.
   - Inputs:
     - **Nama** (Required text input).
     - **Tanggal Booking** (Required date picker, default to upcoming date).
     - **Waktu Booking** (2-column grid of pill buttons; automatically disable/highlight slots already booked on that date):
       - *Eyelash slots:* `08.00`, `09.30`, `11.00`, `12.30`, `14.00`, `15.30`, `17.00`, `18.30`, `20.00`, `21.30`.
       - *Nails slots:* `08.00`, `10.00`, `12.00`, `14.00`, `16.00`, `18.00`, `20.00`, `22.00`.
     - **Upload Design (Opsional)**: Drag/click image uploader (`JPG/PNG`) using `URL.createObjectURL` with live image preview.
     - **Catatan Tambahan (Opsional)**: Text input for custom design requests.
   - Submit CTA: **"Melakukan Booking →"** (saves booking with auto-incremented ID like `RVS-057`, status `Menunggu`, triggers `canvas-confetti` celebration, and routes to Summary).
4. **Ringkasan Booking (Summary Page):**
   - Calendar check icon + *"Booking Berhasil Dibuat !"* + *"Berikut ringkasan booking kamu :"*.
   - Summary Card: Treatment, Harga (shows base price or *"Menyesuaikan request design"* if design image/notes are provided), Tanggal (formatted in Indonesian, e.g., `Selasa, 18 November 2026`), Waktu (calculated start-end range, e.g., `09.30 - 11.00`), Estimasi (`1,5 jam`).
   - Primary CTA: **"Konfirmasi via WhatsApp"** (opens `https://wa.me/6285869617996?text=...` with pre-filled Indonesian booking summary).
   - Secondary CTA: **"Kembali ke Beranda"**.

#### B. ADMIN PORTAL (`/admin`)
Features a sticky **Top App Bar** (Back button, *Hans Lash & Nails* logo, Notification bell with unread badge, Profile icon) and a sticky **5-Tab Bottom Navigation Bar** (`Dashboard`, `Reservasi`, `Treatment`, `Staff`, `Lainnya`).

1. **Tab 1: Dashboard:**
   - Greeting: *"Dashboard — Selamat datang, Admin ♡"*.
   - **2x2 Metric Cards** (dynamically computed from state): `Total Reservasi` (56), `Menunggu` (12), `Dikonfirmasi` (28), `Selesai` (56).
   - **Reservasi Terbaru** (with *"Lihat Semua →"* link): Cards showing thumbnail, ID (`RVS-056`), Customer Name (*Putu Sari*), Treatment (*Classic Eyelash*), and status badge (`Menunggu` / `Dikonfirmasi`). Clicking opens Reservation Detail.
   - **Jadwal Hari Ini**: List of daily therapist assignments (e.g., `08.00 - 09.30 | Gita - Classic Eyelash`, `09.30 - 11.00 | Ayu - Nail Gel`, `11.00 - 13.00 | Rara - Nail Art`, `13.00 - 14.30 | Shella - Volume Eyelash`).
2. **Tab 2: Reservasi (Booking Management):**
   - Search input (`Cari nama pelanggan atau ID......`) + Filter pills (`Pilih tanggal`, `Semua Status`).
   - Interactive list of reservation cards (`RVS-056`, `RVS-055`, etc.) with status pills and chevron `>`.
   - **Detail Pelanggan View**: Shows customer avatar, name, phone (`08xxxxxxxxxx`), booking details card, **"Edit"** button (opens inline/screen editor for treatment, price, date, time with **"Simpan"** button), and green **"Konfirmasi"** button (updates status to `Dikonfirmasi` with toast feedback).
3. **Tab 3: Treatment (Catalog & Walk-In Booking):**
   - **"+ Booking"** button at top right -> opens **Admin Walk-In Booking Form** where admin can book on behalf of walk-in customers and visually see occupied time slots highlighted in vibrant pink (`#E9407A`).
   - Category Filter Tabs: **`Eyelash (3)`** and **`Nails (4)`**.
   - Treatment Cards with thumbnail, name, `Start From Rp...`, duration, `Aktif` badge, and working **Edit (Modal/Form)** & **Delete** buttons (plus ability to add new treatment).
4. **Tab 4: Staff & Jadwal Staff:**
   - Sub-navigation buttons: **"Jadwal Staff"** and **"+ Tambah staff"** (opens add/edit staff modal).
   - Staff Cards (*Gita, Ayu, Rara, Sena*) with avatar, phone number, `Aktif` badge, Edit & Delete actions.
   - **Jadwal Staff Sub-page**: Toggle tabs (**`Jadwal Kerja`** vs **`Hari Libur`**), dropdown filters (`Pilih staff`, `Pilih Tanggal`), **"+ Tambah Jadwal"** button, and shift cards showing staff name, date, shift hours (`08.00 - 17.30`), `Aktif` badge, Edit & Delete icons.
5. **Tab 5: Lainnya (Settings & Profile):**
   - Menu list: **Profil Admin**, **Ubah Password**, **Pengaturan**, **Tentang Aplikasi**, and **LogOut** button (switches back to Customer Portal).
   - **Profil Admin Sub-page**: Avatar, editable inputs for *Nama Lengkap* (`Admin Hans Lash & Nails`), *Email* (`admin@hanslashnails.com`), *Nomor WhatsApp* (`6285869617996`), and **"Simpan Perubahan"** button.

### 4. INTERACTIVITY & CODE QUALITY REQUIREMENTS
- Use **Framer Motion** (`AnimatePresence`, smooth page/tab slide transitions, tap scales) for a native mobile app feel.
- Trigger **Canvas Confetti** (in pastel pink, berry, and gold colors) when a customer successfully completes a booking.
- Include realistic Indonesian pre-populated mock data (matching the names, IDs, prices, and schedules above) so every screen looks rich and immediately functional upon load.
- Ensure clean modular React component architecture (`src/components/customer/*`, `src/components/admin/*`, `src/context/SalonContext.jsx`, `src/data/initialData.js`) with zero broken icons or layout overflow.
```