# LAPORAN SISTEM HANS LASH & NAILS
## Buku Panduan Pengguna dan Dokumentasi Teknis

| Metadata | Nilai |
|---|---|
| Nama sistem | Hans Lash & Nails Management Suite |
| Versi yang ditampilkan aplikasi | 2.0 |
| Jenis dokumen | Dokumentasi sistem dan panduan operasional |
**Dasar penyusunan:** Pemeriksaan kode aplikasi, skema SQL, migrasi, dan konfigurasi yang tersedia di repositori.

> **Catatan ketepatan dokumentasi:** Laporan ini menggambarkan berkas yang benar-benar tersedia di repositori, bukan kondisi basis data Supabase atau konfigurasi produksi yang tidak disertakan. Beberapa RPC yang dipanggil aplikasi, tabel `admins`, kolom `public_token`, dan fungsi `is_admin()` tidak didefinisikan dalam berkas SQL yang ditinjau. Nama dan harga katalog di produksi dapat berbeda karena katalog dikelola secara dinamis. Kesenjangan tersebut dicatat secara eksplisit agar dokumentasi tidak menyajikan asumsi sebagai fitur yang telah terverifikasi.

## Daftar Isi

1. [Bab 1: Pendahuluan dan Gambaran Umum Sistem](#bab-1-pendahuluan-dan-gambaran-umum-sistem)
2. [Bab 2: Arsitektur Teknologi dan Struktur Proyek](#bab-2-arsitektur-teknologi-dan-struktur-proyek)
3. [Bab 3: Perancangan Basis Data dan Keamanan Sistem](#bab-3-perancangan-basis-data-dan-keamanan-sistem)
4. [Bab 4: Katalog Layanan dan Aturan Bisnis](#bab-4-katalog-layanan-dan-aturan-bisnis)
5. [Bab 5: Panduan Pengguna](#bab-5-panduan-pengguna)
6. [Bab 6: Penutup dan Rencana Pengembangan Selanjutnya](#bab-6-penutup-dan-rencana-pengembangan-selanjutnya)

---

## Bab 1: Pendahuluan dan Gambaran Umum Sistem

### 1.1 Latar Belakang

Pemesanan layanan studio kecantikan secara manual melalui percakapan atau pencatatan terpisah dapat menyulitkan pelanggan dan pengelola salon. Informasi layanan, harga, ketersediaan waktu, referensi desain, dan perubahan jadwal berpotensi tersebar di beberapa kanal. Pengelola juga perlu mencocokkan jadwal, menindaklanjuti permintaan, serta menyampaikan harga akhir secara individual.

Hans Lash & Nails menyediakan aplikasi web untuk membantu mengatur proses tersebut melalui satu antarmuka. Pelanggan dapat melihat kategori layanan, memilih jadwal, menyampaikan detail dan referensi, kemudian memantau status reservasi. Administrator mengelola reservasi, katalog treatment, profil, staf, tanggal tutup salon, serta informasi promo.

### 1.2 Tujuan

Tujuan sistem yang tercermin dalam implementasi adalah:

- Menyediakan pengalaman pemesanan pelanggan yang mengutamakan tampilan mobile dan tetap menyesuaikan ukuran layar lebih besar.
- Menyediakan dashboard operasional responsif untuk pengelola salon.
- Menampilkan katalog berdasarkan kategori **Eyelash** dan **Nails**, termasuk harga awal, durasi, dan keterangan layanan yang tersedia pada data.
- Mengurangi benturan jadwal melalui pemeriksaan slot yang telah terisi dan penandaan tanggal salon tutup.
- Memungkinkan pelanggan memeriksa status reservasi tanpa membuat akun pelanggan, dengan kode booking dan token yang diminta antarmuka.
- Memusatkan pencatatan reservasi, notifikasi admin, layanan, staf, serta konfigurasi salon di Supabase.

### 1.3 Ruang Lingkup Pengguna dan Fungsi

| Peran | Akses dan fungsi utama |
|---|---|
| Pelanggan (*Public User*) | Membuka beranda, melihat kategori dan katalog, mengisi formulir booking, memilih tanggal dan slot, mengunggah referensi desain, melihat status booking, mengajukan jadwal baru setelah penolakan, dan menghubungi salon melalui WhatsApp. Tidak ada alur registrasi/login pelanggan pada UI. |
| Administrator Salon (*Authenticated Admin*) | Masuk menggunakan akun Supabase Auth, memantau dashboard dan notifikasi, mengelola reservasi dan harga akhir, mengelola treatment dan staf, mengatur jadwal staf/tanggal tutup, memperbarui profil, promo, preferensi walk-in, dan password. |

### 1.4 Batasan dan Asumsi Operasional

- Website dibangun sebagai aplikasi satu halaman (*single-page application*) React; URL yang ditangani klien dirutekan menggunakan React Router.
- Operasi data produksi memerlukan konfigurasi Supabase. Bila konfigurasi belum tersedia, beranda menampilkan pesan **“Mode Pratinjau”**; pembuatan booking publik pada implementasi saat ini tetap membutuhkan Supabase.
- Harga akhir dapat ditetapkan administrator setelah pelanggan mengirim permintaan. Karena itu, angka pada katalog merupakan harga awal dan bukan selalu harga final.
- Pengiriman pesan WhatsApp dilakukan dengan membuka tautan `wa.me` berisi pesan yang telah disiapkan. Kode yang ditinjau tidak mengirim pesan WhatsApp secara otomatis.

---

## Bab 2: Arsitektur Teknologi dan Struktur Proyek

### 2.1 Tumpukan Teknologi

Rincian berikut berasal dari `package.json`, konfigurasi, dan pemakaian di kode:

| Lapisan | Teknologi | Fungsi dalam sistem |
|---|---|---|
| Antarmuka | React 18, React DOM 18 | Komponen halaman pelanggan dan dashboard admin. |
| Perutean | React Router DOM 6 | Mengatur halaman berdasarkan path URL. |
| Build dan pengembangan | Vite 6, plugin React Vite | Menjalankan server pengembangan dan membangun aset frontend. |
| CSS | Tailwind CSS 4 dan `@tailwindcss/vite` | Utilitas styling dan integrasi styling melalui Vite. |
| Ikon dan animasi | Lucide React, Framer Motion | Ikon antarmuka, transisi, dan animasi komponen. |
| Efek konfirmasi | `canvas-confetti` | Efek visual setelah formulir booking berhasil dikirim. |
| Backend terkelola | Supabase JS v2 | Klien untuk Supabase Auth, PostgreSQL, Storage, Realtime, dan pemanggilan RPC. |
| Basis data | Supabase PostgreSQL | Menyimpan treatment, reservasi, pengaturan, notifikasi, staf, jadwal, dan tanggal tutup. |
| Berkas | Supabase Storage | Menyimpan referensi desain booking dan foto profil admin. |
| Pembaruan langsung | Supabase Realtime | Memantau perubahan pada tabel operasional untuk menyegarkan data/admin alert. |
| Notifikasi web | Service Worker, Web Push, Supabase Edge Function | Notifikasi browser dan push booking; memerlukan konfigurasi deployment tambahan. |
| Hosting | Vercel-compatible SPA rewrite | `vercel.json` mengarahkan semua path ke `/index.html` agar rute React dapat dimuat langsung. Tidak ada SDK Vercel di dependensi aplikasi. |

Konfigurasi klien membaca `VITE_SUPABASE_URL` serta `VITE_SUPABASE_PUBLISHABLE_KEY` atau `VITE_SUPABASE_ANON_KEY`. Kunci privat/service-role bukan bagian dari bundle frontend dan tidak boleh digunakan sebagai kunci publik.

### 2.2 Rute Aplikasi

Rute berikut didefinisikan pada `src/App.jsx`:

| Path | Halaman/fungsi |
|---|---|
| `/` | Beranda pelanggan, kategori Eyelash/Nails, promo, tautan Instagram/WhatsApp, dan akses booking terakhir pada perangkat yang sama. |
| `/treatment/:category` | Pemilihan layanan berdasarkan kategori; nilai kategori yang diterima adalah `eyelash` atau `nails`. |
| `/booking` | Formulir reservasi untuk treatment yang dipilih. |
| `/booking/:bookingCode` | Halaman status booking. UI memerlukan token akses pada query `?token=...` atau token tersimpan di browser. |
| `/admin/login` | Formulir login administrator dengan Supabase Auth. |
| `/admin` | Dashboard operasional yang dilindungi pemeriksaan sesi frontend. |
| Path lain | Dialihkan ke `/`. |

### 2.3 Struktur Folder dan Komponen Utama

```text
.
├── index.html                         # Dokumen HTML awal aplikasi
├── package.json                       # Dependensi dan perintah npm
├── vite.config.js                     # Konfigurasi Vite
├── vercel.json                        # Rewrite SPA untuk hosting Vercel
├── public/
│   ├── images/                         # Logo, gambar layanan, dan interior
│   ├── manifest.json                   # Metadata aplikasi web/PWA
│   ├── sw.js                           # Service Worker untuk notifikasi
│   └── icon.webp                       # Ikon aplikasi
├── src/
│   ├── App.jsx                         # Router, proteksi rute admin, tautan kontak
│   ├── main.jsx                        # Titik masuk React
│   ├── index.css                       # Gaya global dan Tailwind
│   ├── components/
│   │   ├── admin/                      # Dashboard, reservasi, treatment, staf, profil
│   │   ├── common/                     # Komponen bersama seperti date picker/logo
│   │   └── customer/                   # Beranda, pemilihan treatment, booking, status
│   ├── config/constants.js             # Konstanta aplikasi, termasuk nomor WhatsApp
│   ├── context/SalonContext.jsx         # State bersama, data, auth, RPC, Storage, Realtime
│   ├── data/initialData.js              # Data awal/fallback untuk beberapa tampilan
│   ├── lib/
│   │   ├── supabase.js                 # Inisialisasi klien Supabase
│   │   └── pushNotifications.ts        # Registrasi push subscription admin
│   └── utils/
│       ├── formatters.js               # Format harga/tanggal dan slot waktu
│       └── publicBookingAccess.js       # Penyimpanan kode/token booking di localStorage
└── supabase/
    ├── schema.sql                      # Skema, policy, bucket, dan data seed
    ├── migrations/                     # Perubahan skema/policy bertahap
    ├── functions/send-booking-push/     # Edge Function untuk notifikasi push
    └── config.toml                     # Konfigurasi fungsi Edge
```

Komponen admin utama meliputi `AdminPortal`, `AdminLayout`, `DashboardTab`, `ReservationsTab`, `TreatmentsTab`, `StaffTab`, `MoreTab`, dan `ClosedDatesManager`. Komponen pelanggan utama meliputi `HomePage`, `TreatmentSelectionPage`, `BookingFormPage`, dan `BookingStatusPage`.

### 2.4 Pola Komunikasi dan Sinkronisasi

`SalonContext` menjadi lapisan state bersama. Data pelanggan memuat treatment aktif dan pengaturan publik; konteks admin memuat data operasional. Dashboard memuat ulang daftar reservasi saat halaman terlihat/fokus dan secara berkala, sedangkan Supabase Realtime memantau perubahan data. Status pada halaman pelanggan diperbarui dengan pemanggilan berkala. Push latar belakang menggunakan Service Worker dan Edge Function, dengan aktivasi per perangkat admin dan konfigurasi webhook Supabase.

---

## Bab 3: Perancangan Basis Data dan Keamanan Sistem

### 3.1 Tabel Inti

Kolom di bawah merangkum definisi dalam `supabase/schema.sql`. Tipe `UUID`, `TEXT`, `INTEGER`, `DATE`, dan `TIMESTAMPTZ` ditulis sesuai definisi SQL.

#### Tabel `treatments`

| Kolom | Tipe / aturan | Keterangan |
|---|---|---|
| `id` | UUID, PK, `gen_random_uuid()` | Identitas treatment. |
| `category` | TEXT, wajib, nilai terbatas `Eyelash`/`Nails` | Kategori layanan. |
| `name` | TEXT, wajib | Nama layanan. |
| `price` | INTEGER, wajib, default 150000 | Harga awal dalam rupiah. |
| `duration_label` | TEXT, wajib, default `± 1,5 jam` | Durasi untuk ditampilkan. |
| `duration_minutes` | INTEGER, wajib, default 90 | Durasi numerik untuk kalkulasi. |
| `retention` | TEXT, wajib, default `± 3 - 4 minggu` | Estimasi ketahanan layanan. |
| `description` | TEXT, opsional | Deskripsi layanan. |
| `image_url` | TEXT, opsional | URL/path gambar layanan. |
| `is_active` | BOOLEAN, wajib, default `true` | Penanda layanan aktif. |
| `created_at` | TIMESTAMPTZ, wajib, default `now()` | Waktu pembuatan. |

#### Tabel `bookings`

| Kolom | Tipe / aturan | Keterangan |
|---|---|---|
| `id` | UUID, PK, `gen_random_uuid()` | Identitas internal reservasi. |
| `booking_code` | TEXT, unik dan wajib | Kode yang ditampilkan, misalnya `RVS-057`. |
| `customer_name` | TEXT, wajib | Nama pelanggan. |
| `customer_phone` | TEXT, default string kosong | Nomor WhatsApp pelanggan. |
| `category` | TEXT, wajib, `Eyelash`/`Nails` | Kategori booking. |
| `treatment_id` | UUID, FK ke `treatments.id`, `ON DELETE SET NULL` | Referensi treatment utama, bila tersedia. |
| `treatment_name` | TEXT, wajib | Nama layanan yang dicatat pada booking. |
| `base_price` | INTEGER, default 150000 | Harga pokok/acuan. |
| `final_price` | INTEGER, nullable | Harga akhir yang ditentukan admin. |
| `custom_price_label` | TEXT, nullable | Keterangan penyesuaian harga. |
| `admin_notes` | TEXT, nullable | Catatan harga/promo dari admin. |
| `booking_date` | DATE, wajib | Tanggal reservasi. |
| `start_time` | TEXT, wajib | Jam mulai dalam format seperti `08.00`. |
| `end_time` | TEXT, nullable | Jam selesai. |
| `duration_minutes` | INTEGER, default 90 | Durasi numerik. |
| `duration_label` | TEXT, default `1,5 jam` | Durasi untuk ditampilkan. |
| `status` | TEXT, default `Menunggu` | Nilai yang diizinkan dijelaskan pada Bab 4. |
| `rejection_reason` | TEXT, nullable | Alasan penolakan dan saran penggantian jadwal. |
| `design_image_url` | TEXT, nullable | URL referensi desain di Storage. |
| `notes` | TEXT, nullable | Catatan/permintaan pelanggan. |
| `booking_source` | TEXT, default `online`, `online`/`walk-in` | Sumber booking. |
| `created_at` | TIMESTAMPTZ, default `now()` | Waktu booking dibuat. |

Skema membuat indeks pada kombinasi `(booking_date, status)` dan `created_at` menurun. Definisi yang ditinjau **tidak** memiliki kolom `public_token`.

#### Tabel `salon_settings`

| Kolom | Tipe / aturan | Keterangan |
|---|---|---|
| `id` | INTEGER, PK, default 1 | Kunci untuk baris konfigurasi tunggal. |
| `salon_name` | TEXT, wajib | Nama salon. |
| `salon_tagline` | TEXT, wajib | Tagline/deskripsi singkat. |
| `promo_text` | TEXT, wajib | Teks banner promo. |
| `is_promo_active` | BOOLEAN, wajib | Mengaktifkan/menyembunyikan promo. |
| `admin_full_name` | TEXT, wajib | Nama profil admin yang ditampilkan/disimpan. |
| `admin_email` | TEXT, wajib | Email profil admin. |
| `admin_avatar_url` | TEXT, nullable | URL foto profil. Kolom ditambahkan/dijamin pula oleh migrasi profil avatar. |
| `admin_whatsapp` | TEXT, wajib | Nomor WhatsApp salon/admin. |
| `auto_confirm_walk_in` | BOOLEAN, wajib | Preferensi konfirmasi otomatis walk-in. |
| `updated_at` | TIMESTAMPTZ, wajib, default `now()` | Waktu perubahan pengaturan. |

#### Tabel `notifications`

| Kolom | Tipe / aturan | Keterangan |
|---|---|---|
| `id` | UUID, PK, `gen_random_uuid()` | Identitas notifikasi. |
| `title` | TEXT, wajib | Judul. |
| `message` | TEXT, wajib | Isi notifikasi. |
| `booking_code` | TEXT, nullable | Kode reservasi terkait. |
| `is_read` | BOOLEAN, wajib, default `false` | Status dibaca. |
| `created_at` | TIMESTAMPTZ, wajib, default `now()` | Waktu dibuat. |

#### Tabel `admins`

Tabel publik `admins` **tidak didefinisikan** dalam `schema.sql` atau migrasi yang tersedia. Login admin diimplementasikan melalui Supabase Auth (`auth.users`) dengan email dan password. Oleh sebab itu, kolom tabel `admins` tidak dapat didokumentasikan sebagai bagian dari skema proyek ini.

### 3.2 Tabel Pendukung

| Tabel | Kolom utama | Fungsi |
|---|---|---|
| `admin_push_subscriptions` | `id`, `user_id`, `endpoint`, `p256dh`, `auth`, `created_at`, `updated_at` | Menyimpan langganan Web Push perangkat admin; `user_id` merujuk `auth.users`. |
| `salon_closed_dates` | `closed_date`, `reason`, `created_at` | Menandai tanggal salon tutup; tanggal yang sama menjadi kunci utama. |
| `staff` | `id`, `name`, `phone`, `specialty`, `is_active`, `created_at` | Data staf salon. |
| `staff_schedules` | `id`, `staff_id`, `staff_name`, `schedule_type`, `schedule_date`, `start_time`, `end_time`, `is_active`, `note`, `created_at` | Jadwal kerja atau hari libur staf. |

Skema menambahkan tabel operasional—termasuk `treatments`, `salon_settings`, `bookings`, `staff`, `staff_schedules`, `notifications`, dan `salon_closed_dates`—ke publikasi `supabase_realtime` jika belum terdaftar.

### 3.3 Keamanan dan Akses: Implementasi yang Tersedia

**RLS.** RLS diaktifkan pada tabel-tabel operasional. Namun, SQL yang tersedia tidak mendefinisikan fungsi `is_admin()`. Policy admin menggunakan role `authenticated` dengan kondisi `using (true)`/`with check (true)` untuk operasi yang diizinkan; tidak terlihat pemeriksaan keanggotaan admin khusus di dalam policy tersebut. Login frontend melindungi halaman `/admin`, tetapi proteksi rute klien bukan pengganti otorisasi database.

Policy publik dalam `schema.sql` antara lain mengizinkan pembacaan `bookings` dan penyisipan booking/notifikasi secara langsung (`using (true)` atau `with check (true)`). Maka, deskripsi “RLS berbasis `is_admin()`” dan akses publik yang hanya dibatasi per pemilik booking tidak sesuai dengan SQL yang dilacak. Pengaturan policy produksi harus diperiksa dan diselaraskan sebelum sistem dipakai untuk data nyata.

**RPC dan token akses.** Antarmuka memanggil fungsi berikut:

| RPC yang dipanggil aplikasi | Parameter yang dikirim dari klien | Tujuan yang tampak pada UI |
|---|---|---|
| `create_booking` | `p_customer_name`, `p_customer_phone`, `p_treatment_ids`, `p_booking_date`, `p_start_time`, `p_design_image_url`, `p_notes` | Membuat booking dan mengembalikan objek yang memuat `code` serta `token`. |
| `get_booking_status` | `p_booking_code`, `p_token` | Membaca status dan ringkasan booking untuk halaman pelanggan. |
| `get_booked_slots` | `p_date` | Mengambil slot yang sudah terisi untuk tanggal tertentu. |
| `get_public_settings` | Tidak ada parameter | Mengambil pengaturan yang ditampilkan di halaman publik. |
| `get_closed_dates` | Tidak ada parameter | Mengambil daftar tanggal tutup untuk pelanggan. |
| `reschedule_booking` | `p_booking_code`, `p_token`, `p_booking_date`, `p_start_time` | Mengajukan ulang waktu booking yang ditolak. |

**Definisi RPC di repositori tidak lengkap.** Pencarian pada `schema.sql` dan migrasi yang disertakan tidak menemukan definisi fungsi-fungsi di tabel di atas. Fungsi SQL yang berkaitan dengan jadwal ulang dan memang tersedia bernama `reschedule_rejected_booking(p_booking_code, p_booking_date, p_start_time)`; fungsi ini tidak menerima token dan berbeda nama dengan RPC `reschedule_booking` yang dipanggil UI. Implementasi SQL aktual di proyek Supabase perlu diverifikasi agar alur dapat dijalankan dan memiliki pemeriksaan akses yang sesuai.

Frontend mengharuskan token untuk membaca status dan mengirim pengajuan jadwal ulang. Token disimpan pada `localStorage` browser dengan pasangan kode booking terakhir, dan disertakan sebagai query parameter pada URL status setelah booking berhasil. Akan tetapi, skema yang dilacak tidak memperlihatkan kolom `public_token`, constraint UUID, ataupun definisi RPC yang mengikat token ke satu booking. Dengan demikian, mekanisme “UUID unik per booking” tidak dapat diverifikasi hanya dari kode SQL repo.

**Supabase Storage.**

| Bucket | Konfigurasi/policy dalam repo | Catatan |
|---|---|---|
| `booking-designs` | Bucket publik; policy membolehkan pembacaan dan upload publik. Policy autentikasi tersedia untuk penghapusan. | Kode formulir membatasi input pelanggan pada gambar JPG/PNG maksimal 5 MB dan melakukan konversi WebP untuk alur booking online, tetapi pembatasan klien tidak sama dengan pembatasan server. Definisi bucket yang ditinjau tidak menetapkan batas ukuran/MIME seperti bucket avatar. |
| `admin-avatars` | Bucket publik, batas 2 MiB, MIME `image/jpeg`, `image/png`, `image/webp`; baca publik, upload dan hapus untuk role `authenticated`. | Tidak ada pemeriksaan `is_admin()` pada policy yang ditinjau. |

Kedua bucket memakai pembacaan publik, sehingga URL berkas bukan mekanisme kerahasiaan. Penerapan yang aman untuk produksi perlu meninjau ulang policy tabel, RPC, otorisasi admin, dan eksposur berkas pelanggan.

### 3.4 Autentikasi Admin

`AdminLoginPage` menggunakan `supabase.auth.signInWithPassword`. Status sesi dipulihkan melalui `getSession` dan perubahan auth didengarkan dengan `onAuthStateChange`. `ProtectedRoute` mengalihkan pengguna tanpa sesi ke `/admin/login`; halaman login mengarahkan sesi aktif ke `/admin`. Ini adalah mekanisme UI, sementara pengamanan data tetap bergantung pada konfigurasi Supabase dan policy database.

---

## Bab 4: Katalog Layanan dan Aturan Bisnis

### 4.1 Katalog: Data Seed yang Tersimpan di Repositori

Katalog di bawah berasal dari seed `supabase/schema.sql` dan sama dengan data awal yang ada di `src/data/initialData.js`. Durasi dan retensi dapat diedit langsung pada basis data, tetapi form admin saat ini hanya mengelola nama, kategori, harga, durasi, serta status aktif. Harga ditampilkan sebagai harga awal (*mulai dari*).

| Kategori | Layanan pada seed | Harga awal | Estimasi durasi | Retensi |
|---|---|---:|---|---|
| Eyelash | Classic Eyelash | Rp150.000 | ± 1,5 jam (90 menit) | ± 3–4 minggu |
| Eyelash | Volume Eyelash | Rp200.000 | ± 1,5 jam (90 menit) | ± 3–4 minggu |
| Eyelash | Hybrid Eyelash | Rp180.000 | ± 1,5 jam (90 menit) | ± 3–4 minggu |
| Nails | Nails Polish | Rp70.000 | ± 2 jam (120 menit) | ± 3–4 minggu |
| Nails | Nails Gel | Rp120.000 | ± 2 jam (120 menit) | ± 3–4 minggu |
| Nails | Nails Art | Rp150.000 | ± 2 jam (120 menit) | ± 3–4 minggu |
| Nails | Gel Extension | Rp200.000 | ± 2 jam (120 menit) | ± 3–4 minggu |

### 4.2 Nama Layanan yang Diminta tetapi Tidak Ada pada Seed

Nama-nama berikut tidak ditemukan pada data seed atau kode sumber yang ditinjau. Karena itu, harga, durasi individual, dan retensi aktualnya tidak boleh dianggap telah ditetapkan oleh repositori. Sistem mengambil katalog aktif dari Supabase dan admin dapat menambah/mengubahnya; nilai produksi harus dikonfirmasi dari tabel `treatments` pada proyek yang digunakan.

| Kategori | Nama yang diminta | Harga/durasi/retensi aktual pada repo |
|---|---|---|
| Nails | Nail Gel | Tidak tercatat dengan nama tersebut. Seed memuat **Nails Gel** dengan harga Rp120.000, durasi ±2 jam, retensi ±3–4 minggu. |
| Nails | Nailtip | Tidak ditemukan pada seed. |
| Nails | Halftip | Tidak ditemukan pada seed. |
| Nails | Dual Form | Tidak ditemukan pada seed. |
| Nails | Add-on Remove Nails | Tidak ditemukan pada seed. |
| Eyelash | Mascara Lash | Tidak ditemukan pada seed. |
| Eyelash | Volume Lash | Tidak tercatat dengan nama tersebut. Seed memuat **Volume Eyelash** dengan harga Rp200.000, durasi ±1,5 jam, retensi ±3–4 minggu. |
| Eyelash | 3D Lash | Tidak ditemukan pada seed. |
| Eyelash | Wispy Lash | Tidak ditemukan pada seed. |
| Eyelash | Megavolume Lash | Tidak ditemukan pada seed. |
| Eyelash | Retouch Eyelash | Tidak ditemukan pada seed. |
| Eyelash | Add-on Remove Eyelash | Tidak ditemukan pada seed. |

Pada formulir pelanggan, layanan yang namanya mengandung `remove` atau `retouch` diperlakukan sebagai pilihan tambahan opsional dan dikeluarkan dari daftar treatment utama. Ketersediaan add-on bergantung pada data aktif yang ada di Supabase.

### 4.3 Aturan Pemesanan dan Slot Waktu

- Kategori beranda adalah **Eyelash** dan **Nails**. Daftar treatment dan status aktif bersumber dari database.
- Pelanggan mengisi nama dan nomor WhatsApp; nama minimum dua karakter dan nomor WhatsApp diwajibkan.
- Satu layanan utama dipilih; ID layanan tambahan dapat ikut dikirim pada permintaan booking.
- Khusus kategori Eyelash, pelanggan dapat memilih style gratis **Cat Eye** dan/atau **Open Eye**. Pilihan disimpan sebagai bagian dari catatan.
- Referensi desain bersifat opsional. Form pelanggan menerima JPG/PNG maksimal 5 MB. Proses booking online meminta konversi WebP sebelum upload ke bucket `booking-designs`.
- Tanggal lampau dinonaktifkan pada pemilih tanggal. Tanggal tutup dibaca dari daftar tanggal yang dikelola admin.
- Slot yang ditampilkan berbeda menurut kategori dan berasal dari `src/utils/formatters.js`:

| Kategori | Slot yang ditampilkan |
|---|---|
| Eyelash | 08.00, 09.30, 11.00, 12.30, 14.00, 15.30, 17.00, 18.30, 20.00, 21.30 |
| Nails | 08.00, 10.00, 12.00, 14.00, 16.00, 18.00, 20.00, 22.00 |

- UI memeriksa slot untuk tanggal terpilih dan menandai slot yang telah terisi. Slot dianggap tidak tersedia bila status booking bukan `Dibatalkan` atau `Ditolak`.
- Karena UI melakukan pemeriksaan sebelum submit, pemeriksaan akhir dan pencegahan tabrakan bersamaan juga harus ditegakkan oleh RPC/backend. Definisi `create_booking` tidak tersedia dalam SQL repo untuk memverifikasi transaksi atau validasi slotnya.
- Kode booking ditampilkan dengan pola seperti `RVS-057`; nomor aktual dikembalikan oleh RPC pada alur pelanggan.

### 4.4 Siklus Status Reservasi

Nilai status yang diizinkan oleh constraint `bookings_status_check` meliputi `Menunggu Konfirmasi Harga`, `Menunggu`, `Dikonfirmasi`, `Selesai`, `Dibatalkan`, dan `Ditolak`.

| Status/peristiwa | Arti operasional |
|---|---|
| `Menunggu Konfirmasi Harga` | Booking pelanggan online menunggu admin meninjau request dan menerbitkan harga akhir. Halaman status menampilkan harga pokok sementara. |
| `Menunggu` | Status menunggu umum yang juga dapat digunakan pada alur admin/edit dan nilai default tabel. |
| `Dikonfirmasi` | Admin telah menerbitkan harga akhir; booking dapat dilanjutkan dan kemudian ditandai selesai. |
| `Selesai` | Layanan telah selesai; admin dapat menandai dari detail reservasi booking yang terkonfirmasi. |
| `Ditolak` | Admin mengirim alasan dan saran waktu/tanggal pengganti. Pelanggan dapat mengajukan jadwal ulang dari halaman status. |
| `Dibatalkan` | Status tersedia pada skema dan filter admin. Tidak ada aksi pembatalan pelanggan yang terlihat pada halaman status yang ditinjau. |

Pada alur online, `createCustomerBooking` mengirim permintaan melalui RPC `create_booking`. Alur admin menetapkan `final_price` dan status `Dikonfirmasi` melalui aksi konfirmasi harga. Penolakan menyimpan alasan, mengosongkan harga final, dan mengubah status menjadi `Ditolak`. Form edit admin juga dapat mengubah sebagian data/status. Pengajuan ulang pelanggan pada UI mengembalikan booking ke `Menunggu Konfirmasi Harga` menurut state halaman, dengan validasi akhir bergantung pada RPC backend.

### 4.5 Diagram Alur Pelanggan

```mermaid
flowchart TD
    A[Beranda /] --> B[Pilih kategori Eyelash atau Nails]
    B --> C[Pilih treatment utama]
    C --> D[Isi nama dan nomor WhatsApp]
    D --> E[Pilih add-on opsional, bila tersedia]
    E --> F[Pilih style gratis untuk Eyelash, bila diinginkan]
    F --> G[Pilih tanggal dan slot yang tersedia]
    G --> H[Unggah referensi desain dan/atau catatan]
    H --> I[Kirim booking melalui RPC create_booking]
    I --> J[Terima kode RVS dan token akses]
    J --> K[Halaman status /booking/:bookingCode]
    K --> L{Keputusan admin}
    L -->|Harga dikonfirmasi| M[Periksa harga akhir dan hubungi melalui WhatsApp]
    L -->|Ditolak dengan alasan| N[Diskusikan via WhatsApp atau ajukan jadwal baru]
    N --> O[Pengajuan kembali menunggu konfirmasi admin]
```

### 4.6 Diagram Verifikasi Administrator

```mermaid
flowchart TD
    A[Login /admin/login dengan Supabase Auth] --> B[Dashboard]
    B --> C[Notifikasi booking baru / pengajuan jadwal]
    C --> D[Buka detail reservasi]
    D --> E[Tinjau pelanggan, layanan, tanggal, catatan, dan referensi desain]
    E --> F{Tindakan admin}
    F -->|Konfirmasi| G[Masukkan harga akhir dan catatan harga/promo]
    G --> H[Status menjadi Dikonfirmasi]
    H --> I[Layanan diberikan]
    I --> J[Tandai Selesai]
    F -->|Tolak atau minta ganti jadwal| K[Isi alasan dan saran waktu pengganti]
    K --> L[Status Ditolak; alasan terlihat di halaman status]
    L --> M[Pelanggan mengajukan tanggal/jam baru]
    M --> N[Booking kembali menunggu konfirmasi harga]
```

---

## Bab 5: Panduan Pengguna

### Bagian A — Panduan Pelanggan

#### A.1 Membuka Beranda dan Memilih Layanan

1. Buka alamat situs Hans Lash & Nails. Beranda menampilkan nama studio, promo yang sedang aktif, serta dua kategori **Eyelash** dan **Nails**.
2. Jika tersedia, tekan **“Cek Status Booking Terakhir”** untuk menuju booking terakhir yang tersimpan di browser/perangkat tersebut.
3. Pilih kategori **Eyelash** atau **Nails**. Halaman menampilkan daftar layanan aktif, deskripsi, harga mulai, durasi, dan retensi yang disediakan database.
4. Pilih satu layanan utama, lalu tekan **“Pilih Treatment ini”**.

#### A.2 Mengisi Formulir Booking

1. Pada halaman **“Booking Form”**, pastikan treatment utama yang dipilih sudah benar.
2. Jika tersedia, pilih add-on pada bagian **“Tambahan Remove / Retouch (Opsional)”**. Harga tambahan ditampilkan pada kartu pilihan.
3. Untuk kategori Eyelash, pilihan **“Cat Eye (Gratis)”** dan **“Open Eye (Gratis)”** dapat ditambahkan dari bagian **“Pilih style (opsional, gratis)”**.
4. Isi **Nama** dan **Nomor WhatsApp**. Nomor WhatsApp wajib untuk booking pelanggan online.
5. Pilih **Tanggal Booking**. Tanggal lampau dan tanggal tutup/libur tidak dapat dipilih.
6. Pilih salah satu **Waktu Booking** yang belum terisi. Slot yang penuh ditandai **“Penuh”**; saat pemeriksaan berlangsung, UI menampilkan **“Memeriksa slot...”**.
7. (Opsional) Unggah desain melalui **“Upload Design (Opsional)”**. Form menerima JPG/PNG hingga 5 MB.
8. (Opsional) Isi **“Catatan Tambahan (Opsional)”** untuk permintaan desain atau informasi pendukung.
9. Tekan **“Melakukan Booking”**. Jika pengiriman berhasil, aplikasi menyimpan kode dan token akses pada browser serta membuka halaman status. Jika terjadi kesalahan, pesan ditampilkan di formulir.

#### A.3 Memantau Status Booking

1. Halaman status berada pada `/booking/RVS-XXX`, dengan kode booking yang diterima setelah pengiriman.
2. Link status menyertakan token akses. Simpan link tersebut dan jangan membagikan token kepada orang lain. Kode booking saja tidak cukup pada UI untuk memuat status.
3. Halaman menampilkan status, detail reservasi, tanggal, waktu, harga pokok atau harga akhir, serta catatan admin/alasan penolakan bila ada.
4. Halaman memperbarui data secara berkala. Beranda juga menyediakan **“Cek Status Booking Terakhir”** pada browser yang menyimpan akses sebelumnya.
5. Sebelum harga akhir dikonfirmasi, gunakan **“Konsultasi via WhatsApp”** untuk membahas request. Setelah dikonfirmasi, gunakan **“Hubungi Admin via WhatsApp”**.
6. Tautan WhatsApp membuka aplikasi/situs WhatsApp dengan pesan yang telah diisi; pelanggan tetap perlu menekan tombol kirim di WhatsApp.

#### A.4 Pengajuan Jadwal Ulang

1. Jika status menunjukkan **“Perlu Ganti Jadwal (Ditolak)”**, baca bagian **“Alasan penolakan & saran jadwal dari Admin”**.
2. Tekan **“Pilih Tanggal / Jam Baru (Reschedule)”**.
3. Pilih tanggal baru yang bukan tanggal lampau maupun tanggal tutup.
4. Pilih jam yang tersedia pada bagian **“Jam tersedia”**.
5. Tekan **“Ajukan Jadwal Baru”**. Pengajuan dikirim untuk ditinjau admin kembali; halaman menampilkan status menunggu konfirmasi harga setelah permintaan berhasil.
6. Jika memerlukan klarifikasi, tekan **“Diskusi via WhatsApp”**.

### Bagian B — Panduan Administrator

#### B.1 Login dan Dashboard

1. Buka `/admin`. Jika belum memiliki sesi, aplikasi mengarahkan ke `/admin/login`.
2. Masukkan email dan password akun Supabase Auth pada **“Kredensial Admin”**, lalu pilih **“Masuk Admin”**.
3. Pada **Dashboard**, tinjau kartu **“Total Reservasi”**, **“Menunggu Harga”**, **“Dikonfirmasi”**, dan **“Selesai”**. Kartu dapat dipilih untuk membuka daftar reservasi dengan filter yang sesuai.
4. Gunakan bagian **“Reservasi Terbaru”** dan **“Jadwal Hari Ini”** untuk menemukan booking yang perlu ditinjau.
5. Perubahan data dapat diterima melalui sinkronisasi Realtime dan refresh berkala. Untuk push saat browser ditutup, browser harus mendukung notifikasi dan perangkat harus diaktifkan melalui **“Aktifkan Notifikasi Latar Belakang”**. Fitur ini juga membutuhkan konfigurasi VAPID, Edge Function, dan Database Webhook di Supabase; aktivasi UI saja tidak memasang konfigurasi server.
6. Ikon notifikasi dapat menampilkan alert booking baru. Dashboard menyediakan kontrol pengingat notifikasi, suara, dan uji notifikasi sesuai dukungan browser.

#### B.2 Meninjau, Mengonfirmasi, atau Menolak Reservasi

1. Buka tab **“Reservasi”** atau pilih reservasi terbaru pada Dashboard.
2. Gunakan pencarian nama/ID, filter tanggal, atau filter status. Daftar menampilkan maksimal 20 hasil per tampilan; gunakan filter/pencarian bila hasil lebih banyak.
3. Buka detail untuk memeriksa nama dan nomor pelanggan, treatment, harga pokok, tanggal, waktu, catatan, serta referensi desain.
4. Untuk menetapkan harga, isi **“Input Harga Akhir (Rp)”** dan (bila perlu) **“Catatan Harga / Promo untuk Customer”**, lalu pilih **“Konfirmasi & Terbitkan Harga”**. Harga harus berupa bilangan bulat nol atau lebih.
5. Untuk menolak atau meminta penggantian waktu, pilih **“Tolak / Minta Ganti Jadwal”**, pilih atau tulis alasan beserta saran, kemudian tekan **“Kirim Penolakan & Opsi Ganti Jadwal”**. Pelanggan akan melihat alasan tersebut di halaman status.
6. Booking yang berstatus **“Dikonfirmasi”** dapat diselesaikan menggunakan tombol **“Tandai Selesai”**.
7. **“Edit”** membuka perubahan data booking. **“Hapus Reservasi”** menghapus data secara permanen setelah konfirmasi; penghapusan reservasi selesai juga mengeluarkannya dari statistik yang dihitung dari data reservasi.
8. Untuk tanggal salon tutup, pilih **“Atur Tanggal Tutup”**. Pada halaman Lainnya, masukkan tanggal dan alasan, lalu pilih **“Simpan Tanggal”**. Gunakan kontrol buka kembali untuk menghapus penutupan tanggal.

#### B.3 Mengelola Katalog Treatment

1. Buka tab **“Treatment”**.
2. Pilih kategori **“Eyelash”** atau **“Nails”**.
3. Tekan **“Treatment”** untuk menambah layanan. Isi **“Nama Layanan”**, **“Kategori”**, **“Harga (Rp)”**, **“Durasi”**, dan status aktif.
4. Gunakan ikon edit untuk mengubah data layanan. Status **“Aktif”**/**“Nonaktif”** menentukan apakah layanan tersedia bagi pelanggan.
5. Gunakan ikon hapus jika layanan memang perlu dihapus. Pertimbangkan dampak pada booking historis sebelum menghapus.
6. Form admin menetapkan nilai durasi numerik berdasarkan kategori—120 menit untuk Nails dan 90 menit untuk Eyelash. Retensi dan deskripsi tidak tersedia sebagai input pada form yang ditinjau; perubahan kolom tersebut memerlukan pengelolaan data di luar form ini.
7. Tombol **“Booking”** pada tab Treatment membuka formulir booking *walk-in*. Untuk walk-in, nomor telepon opsional; perilaku konfirmasi mengikuti preferensi **“Konfirmasi Otomatis Walk-In”**.

#### B.4 Mengelola Staf dan Pengaturan

- Tab **“Staff”** digunakan untuk menambah, mengubah, menonaktifkan, atau menghapus staf. Bagian **“Jadwal Staff”** mendukung **“Jadwal Kerja”** dan **“Hari Libur”**, filter staf/tanggal, serta tambah/edit/hapus jadwal.
- Tab **“Lainnya”** berisi **“Profil Admin”**, **“Ubah Password”**, **“Pengaturan”**, **“Tentang Aplikasi”**, pengelola tanggal tutup, dan **“LogOut”**.
- Pada **“Profil Admin”**, ubah nama lengkap, email profil, nomor WhatsApp, dan foto. Foto menerima JPEG/PNG/WebP hingga 2 MB; pilih **“Simpan Perubahan”** untuk menyimpan.
- Pada **“Pengaturan”**, edit teks promo, aktif/nonaktifkan banner melalui **“Tampilkan Banner Promo”**, serta atur **“Konfirmasi Otomatis Walk-In”**. Gunakan **“Simpan Pengaturan”** untuk menyimpan. Pengaturan juga menyediakan **“Sinkronkan Ulang”** untuk memuat data kembali dari Supabase.
- Password admin dapat diubah pada **“Ubah Password”**; UI mensyaratkan minimal enam karakter dan kecocokan konfirmasi.

---

## Bab 6: Penutup dan Rencana Pengembangan Selanjutnya

### 6.1 Kesimpulan

Hans Lash & Nails mengintegrasikan pemilihan layanan, permintaan booking, pemantauan status, pengelolaan harga dan reservasi, pengaturan katalog, pengelolaan staf, serta komunikasi WhatsApp dalam aplikasi web responsif. Supabase menjadi layanan backend untuk autentikasi, data, penyimpanan berkas, dan sinkronisasi langsung. Fitur tambahan meliputi kalender tanggal tutup, referensi desain, notifikasi browser/push, serta alur penolakan dan pengajuan jadwal baru.

Keunggulan tersebut perlu disertai validasi konfigurasi backend. Kode yang ditinjau belum memuat semua definisi RPC yang dipanggil UI; skema tidak menunjukkan `public_token` atau tabel `admins`; serta policy RLS yang tersedia tidak menggunakan fungsi `is_admin()`. Sebelum dipakai dengan data pelanggan nyata, pemilik sistem perlu memverifikasi skema dan policy di Supabase produksi terhadap kebutuhan aplikasi.

### 6.2 Rekomendasi Pengembangan

1. **Selaraskan migrasi dan RPC:** sertakan definisi serta hak eksekusi untuk `create_booking`, `get_booking_status`, `get_booked_slots`, `get_public_settings`, `get_closed_dates`, dan `reschedule_booking`, atau sesuaikan klien dengan fungsi yang benar-benar tersedia. Pastikan validasi jadwal dan perubahan booking berlangsung transaksional di server.
2. **Perkuat otorisasi:** terapkan pemeriksaan admin yang eksplisit di tingkat database/RLS, tinjau akses publik terhadap tabel booking, dan pastikan akses status pelanggan benar-benar divalidasi dengan token per reservasi.
3. **Perketat penyimpanan berkas:** evaluasi bucket referensi desain yang saat ini publik, validasi tipe/ukuran di server, dan pertimbangkan URL bertanda tangan serta kebijakan retensi/penghapusan.
4. **Lengkapi katalog:** tambahkan layanan Nails dan Eyelash yang memang disediakan salon—termasuk layanan utama dan add-on—dengan harga, durasi, retensi, serta deskripsi yang dikonfirmasi. Jadikan form admin mampu mengelola atribut katalog secara konsisten.
5. **Integrasi pembayaran:** pertimbangkan payment gateway untuk pembayaran uang muka atau pelunasan, dengan rekonsiliasi status transaksi dan bukti pembayaran.
6. **Pengingat WhatsApp otomatis:** pertimbangkan integrasi resmi untuk pengingat jadwal, konfirmasi harga, dan perubahan/reschedule. Saat ini interaksi WhatsApp membutuhkan tindakan manual pelanggan/admin.
7. **Pengujian operasional:** tambahkan pengujian untuk reservasi bersamaan, token invalid/kedaluwarsa, tanggal tutup, perubahan status, serta pengalaman mobile; dokumentasikan prosedur backup dan pemulihan data.

---

**Akhir dokumen**
