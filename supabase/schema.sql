-- Hans Lash & Nails — Supabase PostgreSQL Schema, RLS, Storage & Seed Script
-- Run this script in your Supabase Project -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Treatments Table
create table if not exists public.treatments (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Eyelash', 'Nails')),
  name text not null,
  price integer not null default 150000,
  duration_label text not null default '± 1,5 jam',
  duration_minutes integer not null default 90,
  retention text not null default '± 3 - 4 minggu',
  description text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Salon Settings & Promo Table (Singleton row id = 1)
create table if not exists public.salon_settings (
  id integer primary key default 1,
  salon_name text not null default 'Hans Lash & Nails',
  salon_tagline text not null default 'A cozy beauty salon dedicated to bringing out your natural beauty',
  promo_text text not null default 'Get 10% OFF for your first booking!',
  is_promo_active boolean not null default true,
  admin_full_name text not null default 'Admin Hans Lash & Nails',
  admin_email text not null default 'admin@hanslashnails.com',
  admin_avatar_url text,
  admin_whatsapp text not null default '6285869617996',
  auto_confirm_walk_in boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 3. Bookings Table
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  customer_name text not null,
  customer_phone text not null default '',
  category text not null check (category in ('Eyelash', 'Nails')),
  treatment_id uuid references public.treatments(id) on delete set null,
  treatment_name text not null,
  base_price integer not null default 150000,
  final_price integer,
  custom_price_label text,
  admin_notes text,
  booking_date date not null,
  start_time text not null,
  end_time text,
  duration_minutes integer not null default 90,
  duration_label text not null default '1,5 jam',
  status text not null default 'Menunggu' check (status in ('Menunggu Konfirmasi Harga', 'Menunggu', 'Dikonfirmasi', 'Selesai', 'Dibatalkan', 'Ditolak')),
  rejection_reason text,
  design_image_url text,
  notes text,
  booking_source text not null default 'online' check (booking_source in ('online', 'walk-in')),
  created_at timestamptz not null default now()
);

alter table public.bookings add column if not exists admin_notes text;
alter table public.bookings add column if not exists end_time text;
alter table public.bookings add column if not exists rejection_reason text;
update public.bookings
set end_time = to_char(
  (replace(start_time, '.', ':')::time + make_interval(mins => duration_minutes)),
  'HH24.MI'
)
where end_time is null
  and start_time ~ '^([01]?[0-9]|2[0-3])([.:])[0-5][0-9]$';
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings
  add constraint bookings_status_check
  check (status in ('Menunggu Konfirmasi Harga', 'Menunggu', 'Dikonfirmasi', 'Selesai', 'Dibatalkan', 'Ditolak'));

create index if not exists idx_bookings_date_status on public.bookings (booking_date, status);
create index if not exists idx_bookings_created_at on public.bookings (created_at desc);

-- 4. Notifications Table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  booking_code text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Admin Web Push Subscriptions
create table if not exists public.admin_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Salon Closed Dates
create table if not exists public.salon_closed_dates (
  closed_date date primary key,
  reason text not null,
  created_at timestamptz not null default now()
);

create or replace function public.ensure_booking_date_open()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1
    from public.salon_closed_dates
    where closed_date = new.booking_date
  ) then
    raise exception 'Tanggal tersebut tutup. Silakan pilih tanggal lain.';
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_reject_closed_date on public.bookings;
create trigger bookings_reject_closed_date
  before insert or update of booking_date on public.bookings
  for each row
  execute function public.ensure_booking_date_open();

create or replace function public.reschedule_rejected_booking(
  p_booking_code text,
  p_booking_date date,
  p_start_time text
)
returns setof public.bookings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.bookings%rowtype;
  v_end_time time;
begin
  if p_booking_code is null or p_booking_date is null or p_start_time is null then
    raise exception 'Kode booking, tanggal, dan jam baru wajib diisi.';
  end if;

  if p_booking_date < current_date then
    raise exception 'Tanggal reschedule tidak boleh di masa lalu.';
  end if;

  select *
  into v_booking
  from public.bookings
  where booking_code = p_booking_code
    and status = 'Ditolak'
  for update;

  if not found then
    raise exception 'Booking tidak ditemukan atau statusnya tidak lagi ditolak.';
  end if;

  if not (
    (
      v_booking.category = 'Eyelash'
      and p_start_time = any(array[
        '08.00', '09.30', '11.00', '12.30', '14.00',
        '15.30', '17.00', '18.30', '20.00', '21.30'
      ]::text[])
    )
    or (
      v_booking.category = 'Nails'
      and p_start_time = any(array[
        '08.00', '10.00', '12.00', '14.00',
        '16.00', '18.00', '20.00', '22.00'
      ]::text[])
    )
  ) then
    raise exception 'Jam reschedule tidak valid untuk treatment ini.';
  end if;

  perform pg_advisory_xact_lock(
    hashtext(p_booking_date::text || ':' || v_booking.category || ':' || p_start_time)
  );

  if exists (
    select 1
    from public.salon_closed_dates
    where closed_date = p_booking_date
  ) then
    raise exception 'Tanggal tersebut tutup. Silakan pilih tanggal lain.';
  end if;

  if exists (
    select 1
    from public.bookings
    where booking_date = p_booking_date
      and category = v_booking.category
      and start_time = p_start_time
      and status not in ('Dibatalkan', 'Ditolak')
      and id <> v_booking.id
  ) then
    raise exception 'Slot tersebut sudah terisi. Silakan pilih jam lain.';
  end if;

  v_end_time :=
    (replace(p_start_time, '.', ':')::time + make_interval(mins => v_booking.duration_minutes));

  update public.bookings
  set booking_date = p_booking_date,
      start_time = p_start_time,
      end_time = to_char(v_end_time, 'HH24.MI'),
      status = 'Menunggu Konfirmasi Harga',
      rejection_reason = null,
      final_price = null,
      admin_notes = null
  where id = v_booking.id;

  insert into public.notifications (title, message, booking_code, is_read)
  values (
    'Jadwal Baru Diajukan ' || v_booking.booking_code,
    v_booking.customer_name || ' mengajukan jadwal baru ' ||
      to_char(p_booking_date, 'DD Mon YYYY') || ' pukul ' || p_start_time || '.',
    v_booking.booking_code,
    false
  );

  return query
  select *
  from public.bookings
  where id = v_booking.id;
end;
$$;

revoke all on function public.reschedule_rejected_booking(text, date, text) from public;
grant execute on function public.reschedule_rejected_booking(text, date, text) to anon, authenticated;

-- 7. Staff Table
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  specialty text not null default 'Eyelash & Nails Specialist',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Staff Schedules Table
create table if not exists public.staff_schedules (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  staff_name text not null,
  schedule_type text not null default 'Jadwal Kerja' check (schedule_type in ('Jadwal Kerja', 'Hari Libur')),
  schedule_date date not null,
  start_time text not null,
  end_time text not null,
  is_active boolean not null default true,
  note text,
  created_at timestamptz not null default now()
);

-- 9. Enable Realtime on operational tables
do $$
declare
  v_table_name text;
begin
  foreach v_table_name in array array[
    'treatments',
    'salon_settings',
    'bookings',
    'staff',
    'staff_schedules',
    'notifications',
    'salon_closed_dates'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_table_name);
    end if;
  end loop;
end
$$;

-- 10. Row Level Security (RLS)
alter table public.treatments enable row level security;
alter table public.salon_settings enable row level security;
alter table public.bookings enable row level security;
alter table public.staff enable row level security;
alter table public.staff_schedules enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_push_subscriptions enable row level security;
alter table public.salon_closed_dates enable row level security;

-- Public read access for active treatments & salon settings
create policy "Public read treatments" on public.treatments for select using (true);
create policy "Public read settings" on public.salon_settings for select using (true);
create policy "Public read salon closed dates"
  on public.salon_closed_dates
  for select
  to anon, authenticated
  using (true);

-- Public customer booking flow: read booked slots & create bookings + notifications
create policy "Public read bookings" on public.bookings for select using (true);
create policy "Public insert bookings" on public.bookings for insert with check (true);
create policy "Public insert notifications" on public.notifications for insert with check (true);

-- Authenticated Admin full CRUD access
create policy "Admin manage treatments" on public.treatments for all to authenticated using (true) with check (true);
create policy "Admin manage settings" on public.salon_settings for all to authenticated using (true) with check (true);
create policy "Admin update bookings" on public.bookings for update to authenticated using (true) with check (true);
create policy "Admin delete bookings" on public.bookings for delete to authenticated using (true) with check (true);
create policy "Admin manage staff" on public.staff for all to authenticated using (true) with check (true);
create policy "Admin manage schedules" on public.staff_schedules for all to authenticated using (true) with check (true);
create policy "Admin manage notifications" on public.notifications for all to authenticated using (true) with check (true);
grant select, insert, update on table public.admin_push_subscriptions to authenticated;
grant all on table public.admin_push_subscriptions to service_role;
create policy "Admin read own push subscriptions"
  on public.admin_push_subscriptions
  for select
  to authenticated
  using (user_id = (select auth.uid()));
create policy "Admin insert own push subscriptions"
  on public.admin_push_subscriptions
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));
create policy "Admin update own push subscriptions"
  on public.admin_push_subscriptions
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Admin manage salon closed dates"
  on public.salon_closed_dates
  for all
  to authenticated
  using (true)
  with check (true);

-- 11. Storage Bucket: booking-designs
insert into storage.buckets (id, name, public)
values ('booking-designs', 'booking-designs', true)
on conflict (id) do nothing;

create policy "Public read booking designs"
  on storage.objects for select
  using (bucket_id = 'booking-designs');

create policy "Public upload booking designs"
  on storage.objects for insert
  with check (bucket_id = 'booking-designs');

create policy "Admin delete booking designs"
  on storage.objects for delete to authenticated
  using (bucket_id = 'booking-designs');

-- Public reads and authenticated uploads/deletes for Admin profile avatars.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'admin-avatars',
  'admin-avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public read admin avatars"
  on storage.objects for select
  using (bucket_id = 'admin-avatars');

create policy "Admin upload admin avatars"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'admin-avatars');

create policy "Admin delete admin avatars"
  on storage.objects for delete to authenticated
  using (bucket_id = 'admin-avatars');

-- 12. Initial Seed Data
insert into public.salon_settings (id, salon_name, salon_tagline, promo_text, is_promo_active, admin_full_name, admin_email, admin_whatsapp, auto_confirm_walk_in)
values (1, 'Hans Lash & Nails', 'A cozy beauty salon dedicated to bringing out your natural beauty', 'Get 10% OFF for your first booking!', true, 'Admin Hans Lash & Nails', 'admin@hanslashnails.com', '6285869617996', true)
on conflict (id) do nothing;

insert into public.treatments (category, name, price, duration_label, duration_minutes, retention, description, image_url, is_active)
select * from (values
  ('Eyelash', 'Classic Eyelash', 150000, '± 1,5 jam', 90, '± 3 - 4 minggu', 'Satu helai ekstensi per bulu mata asli untuk tampilan natural elegan.', '/images/eyelash-open.webp', true),
  ('Eyelash', 'Volume Eyelash', 200000, '± 1,5 jam', 90, '± 3 - 4 minggu', 'Teknik fan lembut yang memberikan efek penuh, fluffy, dan glamor.', '/images/eyelash-open.webp', true),
  ('Eyelash', 'Hybrid Eyelash', 180000, '± 1,5 jam', 90, '± 3 - 4 minggu', 'Perpaduan Classic dan Volume untuk dimensi wispy yang memikat.', '/images/eyelash-open.webp', true),
  ('Nails', 'Nails Polish', 70000, '± 2 jam', 120, '± 3 - 4 minggu', 'Perawatan kuku rapi dengan warna kuteks pilihan yang bersih dan berkilau.', '/images/nails-art.webp', true),
  ('Nails', 'Nails Gel', 120000, '± 2 jam', 120, '± 3 - 4 minggu', 'Pewarnaan gel tahan lama dengan kilau kaca lembut anti mudah terkelupas.', '/images/nails-art.webp', true),
  ('Nails', 'Nails Art', 150000, '± 2 jam', 120, '± 3 - 4 minggu', 'Desain custom nail art estetis dengan detail mutiara, pita, atau ombre.', '/images/nails-art.webp', true),
  ('Nails', 'Gel Extension', 200000, '± 2 jam', 120, '± 3 - 4 minggu', 'Ekstensi kuku gel ringan dengan bentuk almond, oval, atau ballerina.', '/images/nails-art.webp', true)
) as v(category, name, price, duration_label, duration_minutes, retention, description, image_url, is_active)
where not exists (select 1 from public.treatments);

insert into public.staff (name, phone, specialty, is_active)
select * from (values
  ('Gita', '087654895544', 'Eyelash Specialist', true),
  ('Ayu', '081234567854', 'Senior Nail Artist', true),
  ('Rara', '081234567865', 'Nail Art & Extension', true),
  ('Sena', '081234563487', 'Lash & Brow Stylist', true)
) as v(name, phone, specialty, is_active)
where not exists (select 1 from public.staff);

insert into public.bookings (booking_code, customer_name, customer_phone, category, treatment_name, base_price, final_price, custom_price_label, booking_date, start_time, duration_minutes, duration_label, status, notes, booking_source)
select * from (values
  ('RVS-056', 'Putu Sari', '081234567891', 'Eyelash', 'Classic Eyelash', 150000, null, 'Menyesuaikan request design', current_date, '09.30', 90, '1,5 jam', 'Menunggu', 'Request natural cat-eye wispy curl.', 'online'),
  ('RVS-055', 'Ayu Lestari', '081298765432', 'Nails', 'Nails Art, Nails Gel', 270000, 270000, null, current_date, '10.00', 120, '2 jam', 'Dikonfirmasi', 'Soft blush pink ombre dengan aksen pita kecil.', 'online'),
  ('RVS-054', 'Dewa Intan', '081345678901', 'Eyelash', 'Volume Eyelash', 200000, 200000, null, current_date, '14.00', 90, '1,5 jam', 'Dikonfirmasi', '', 'online'),
  ('RVS-053', 'Rania', '081567890123', 'Eyelash', 'Classic Eyelash', 150000, 150000, null, current_date, '21.30', 90, '1,5 jam', 'Dikonfirmasi', '', 'walk-in')
) as v(booking_code, customer_name, customer_phone, category, treatment_name, base_price, final_price, custom_price_label, booking_date, start_time, duration_minutes, duration_label, status, notes, booking_source)
where not exists (select 1 from public.bookings);
