alter table public.bookings
  add column if not exists end_time text,
  add column if not exists rejection_reason text;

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
  check (
    status in (
      'Menunggu Konfirmasi Harga',
      'Menunggu',
      'Dikonfirmasi',
      'Selesai',
      'Dibatalkan',
      'Ditolak'
    )
  );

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

alter table public.salon_closed_dates enable row level security;

drop policy if exists "Public read salon closed dates" on public.salon_closed_dates;
create policy "Public read salon closed dates"
  on public.salon_closed_dates
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin manage salon closed dates" on public.salon_closed_dates;
create policy "Admin manage salon closed dates"
  on public.salon_closed_dates
  for all
  to authenticated
  using (true)
  with check (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'salon_closed_dates'
  ) then
    alter publication supabase_realtime add table public.salon_closed_dates;
  end if;
end
$$;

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
