alter table public.bookings add column if not exists admin_notes text;

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings
  add constraint bookings_status_check
  check (status in ('Menunggu Konfirmasi Harga', 'Menunggu', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'));
