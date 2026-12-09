import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Home,
  Loader2,
  MessageCircle,
  Wallet,
} from 'lucide-react';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  formatIndonesianDateFull,
  formatRupiah,
  formatTimeRange,
  getSlotsForCategory,
  getTodayISO,
  normalizeWhatsAppNumber,
} from '../../utils/formatters';

function mapBooking(row) {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    customerName: row.customer_name,
    category: row.category,
    treatmentName: row.treatment_name,
    date: row.booking_date,
    startTime: row.start_time,
    endTime: row.end_time || null,
    durationMinutes: Number(row.duration_minutes) || 90,
    basePrice: Number(row.base_price) || 0,
    finalPrice:
      row.final_price !== null && row.final_price !== undefined ? Number(row.final_price) : null,
    status: row.status,
    adminNotes: row.admin_notes || '',
    rejectionReason: row.rejection_reason || '',
  };
}

export function BookingStatusPage({ bookingCode, onBackHome }) {
  const { adminProfile, closedDates, fetchBookedSlotsForDate, rescheduleRejectedBooking } = useSalon();
  const reduceMotion = useReducedMotion();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleStartTime, setRescheduleStartTime] = useState('');
  const [bookedSlotsForDate, setBookedSlotsForDate] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');
  const realtimeUpdated = useRef(false);
  const today = useMemo(() => getTodayISO(), []);
  const closedDateSet = useMemo(
    () => new Set(closedDates.map((closedDate) => closedDate.date)),
    [closedDates]
  );
  const slots = useMemo(
    () => (booking ? getSlotsForCategory(booking.category) : []),
    [booking?.category]
  );

  useEffect(() => {
    let active = true;
    realtimeUpdated.current = false;

    if (!isSupabaseConfigured || !supabase) {
      setError('Koneksi Supabase belum tersedia. Silakan coba lagi nanti.');
      setLoading(false);
      return undefined;
    }

    if (!/^[A-Za-z0-9-]+$/.test(bookingCode)) {
      setError('Kode booking tidak valid.');
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError('');

    let latestRequestId = 0;
    const channel = supabase
      .channel(`booking-status-${bookingCode}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bookings',
          filter: `booking_code=eq.${bookingCode}`,
        },
        (payload) => {
          if (!active || !payload.new) return;
          realtimeUpdated.current = true;
          setBooking(mapBooking(payload.new));
        }
      );

    async function loadBooking(showLoading = false) {
      const requestId = ++latestRequestId;
      if (showLoading && active) setLoading(true);
      try {
        const { data, error: queryError } = await supabase
          .from('bookings')
          .select(
            'id, booking_code, customer_name, category, treatment_name, booking_date, start_time, end_time, duration_minutes, base_price, final_price, status, admin_notes, rejection_reason'
          )
          .eq('booking_code', bookingCode)
          .maybeSingle();

        if (queryError) throw queryError;
        if (!active) return;
        if (requestId === latestRequestId && !realtimeUpdated.current) {
          setBooking(data ? mapBooking(data) : null);
        }
      } catch (loadError) {
        if (active && requestId === latestRequestId) {
          const message = String(loadError?.message || '');
          setError(
            /column bookings\.(admin_notes|rejection_reason|end_time) does not exist/i.test(message)
              ? 'Database Supabase belum diperbarui. Jalankan migration terbaru di folder supabase/migrations.'
              : message || 'Gagal memuat status booking.'
          );
        }
      } finally {
        if (active && requestId === latestRequestId) setLoading(false);
      }
    }

    channel.subscribe((status) => {
      if (!active) return;
      if (status === 'SUBSCRIBED') {
        realtimeUpdated.current = false;
        setError('');
        loadBooking();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setError('Koneksi status realtime terputus. Muat ulang halaman untuk mencoba kembali.');
      }
    });

    loadBooking(true);

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [bookingCode]);

  useEffect(() => {
    let active = true;
    async function loadRescheduleSlots() {
      if (!booking || !isRescheduleOpen || !rescheduleDate || closedDateSet.has(rescheduleDate)) {
        setBookedSlotsForDate([]);
        setLoadingSlots(false);
        return;
      }

      setLoadingSlots(true);
      const rows = await fetchBookedSlotsForDate(rescheduleDate);
      if (active) {
        setBookedSlotsForDate(rows);
        setLoadingSlots(false);
      }
    }

    loadRescheduleSlots();
    return () => {
      active = false;
    };
  }, [booking, closedDateSet, fetchBookedSlotsForDate, isRescheduleOpen, rescheduleDate]);

  const isRejected = booking?.status === 'Ditolak';
  const isCancelled = booking?.status === 'Dibatalkan';
  const isConfirmed =
    !isRejected &&
    !isCancelled &&
    (booking?.finalPrice !== null && booking?.finalPrice !== undefined
      ? true
      : booking?.status === 'Dikonfirmasi');
  const formattedDate = booking ? formatIndonesianDateFull(booking.date) : '';
  const formattedTime = booking
    ? formatTimeRange(booking.startTime, booking.durationMinutes)
    : '';
  const whatsappNumber = normalizeWhatsAppNumber(adminProfile?.whatsapp || '081234567890');
  const whatsappMessage = booking
    ? [
        `Halo Admin Hans Lash & Nails, saya ingin membahas booking ${booking.bookingCode}.`,
        `Nama: ${booking.customerName}`,
        `Treatment: ${booking.treatmentName}`,
        `Tanggal: ${formattedDate}`,
        `Waktu: ${formattedTime}`,
        isConfirmed
          ? `Harga akhir: ${formatRupiah(booking.finalPrice ?? booking.basePrice)}`
          : isRejected
            ? `Booking saya ditolak dengan alasan: ${booking.rejectionReason}. Mohon info slot tanggal/jam pengganti yang tersedia.`
            : 'Mohon diskusikan harga akhir sesuai request desain/catatan saya.',
      ].join('\n')
    : '';
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleRequestReschedule = async (event) => {
    event.preventDefault();
    if (!rescheduleDate || rescheduleDate < today) {
      setRescheduleError('Pilih tanggal baru yang valid.');
      return;
    }
    if (closedDateSet.has(rescheduleDate)) {
      setRescheduleError('Tanggal tersebut tutup. Silakan pilih tanggal lain.');
      return;
    }
    if (!rescheduleStartTime) {
      setRescheduleError('Pilih jam baru yang tersedia.');
      return;
    }
    const slotIsOccupied = bookedSlotsForDate.some(
      (row) =>
        row.start_time === rescheduleStartTime &&
        row.category === booking.category &&
        row.status !== 'Dibatalkan' &&
        row.status !== 'Ditolak'
    );
    if (slotIsOccupied) {
      setRescheduleError('Slot baru saja terisi. Silakan pilih jam lain.');
      setRescheduleStartTime('');
      return;
    }

    setRescheduleError('');
    setIsRescheduling(true);
    try {
      const updatedBooking = await rescheduleRejectedBooking(
        booking.bookingCode,
        rescheduleDate,
        rescheduleStartTime
      );
      setBooking(updatedBooking);
      setIsRescheduleOpen(false);
    } catch (requestError) {
      setRescheduleError(requestError?.message || 'Gagal mengajukan jadwal baru.');
    } finally {
      setIsRescheduling(false);
    }
  };

  return (
    <div className="customer-surface relative flex min-h-screen flex-col overflow-hidden text-[#22191B]">
      <header className="sticky top-0 z-20 border-b border-[#F4D0DC] bg-white/90 px-5 py-3.5 backdrop-blur-md sm:px-7">
        <h1 className="text-center font-serif-brand text-[18px] font-semibold text-[#882D49]">
          Status Booking
        </h1>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-xl flex-1 px-5 pt-7 pb-8 sm:max-w-2xl sm:px-7 lg:max-w-3xl lg:pt-10">
        {loading ? (
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-[#882D49]">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-sm font-medium">Memuat status booking...</p>
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>Status booking tidak dapat dimuat</span>
            </div>
            <p className="mt-2 text-sm">{error}</p>
          </div>
        ) : !booking ? (
          <div className="mt-8 rounded-2xl border border-[#F3C6D3] bg-white p-5 text-center">
            <p className="font-semibold text-[#882D49]">Booking tidak ditemukan</p>
            <p className="mt-1 text-sm text-[#5C3A45]">Periksa kembali kode booking kamu.</p>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={
                  isConfirmed
                    ? 'confirmed'
                    : isCancelled
                      ? 'cancelled'
                      : isRejected
                        ? 'rejected'
                        : 'waiting'
                }
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.24 }}
                className="text-center"
              >
                <div
                  className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#F4D0DC] shadow-[0_8px_24px_-6px_rgba(136,45,73,0.12)] ${
                    isConfirmed
                      ? 'bg-[#E6F4EA] text-[#1D6C2F]'
                      : isRejected
                        ? 'bg-[#FCE4EC] text-[#882D49]'
                        : 'bg-[#FCE4EC] text-[#C85A7C]'
                  }`}
                >
                  {isConfirmed ? (
                    <CheckCircle2 className="h-11 w-11" />
                  ) : isRejected ? (
                    <AlertCircle className="h-10 w-10" />
                  ) : (
                    <Clock3 className="h-10 w-10" />
                  )}
                </div>
                <div className="mt-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${
                      isConfirmed
                        ? 'bg-[#E6F4EA] text-[#1D6C2F]'
                        : isCancelled
                          ? 'bg-slate-100 text-slate-700'
                          : isRejected
                            ? 'bg-[#FCE4EC] text-[#882D49]'
                            : 'bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    {isConfirmed
                      ? 'Harga Akhir Dikonfirmasi ✓'
                      : isCancelled
                        ? 'Booking Dibatalkan'
                        : isRejected
                          ? 'Perlu Ganti Jadwal (Ditolak)'
                          : 'Menunggu Konfirmasi Harga Akhir'}
                  </span>
                  <h2 className="mt-3 font-serif-brand text-[26px] font-semibold text-[#882D49]">
                    Status Booking Kamu
                  </h2>
                  <p className="mt-1 text-sm text-[#685B5D]">
                    {booking.customerName} · {booking.treatmentName}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <motion.article
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: reduceMotion ? 0 : 0.08 }}
              className="mt-6 overflow-hidden rounded-2xl border border-[#F4D0DC] bg-white shadow-[0_10px_28px_-8px_rgba(136,45,73,0.08)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#F4D0DC] bg-[#FFF8FA] px-4 py-3">
                <h3 className="font-serif-brand text-[17px] font-semibold text-[#882D49]">
                  Detail Reservasi
                </h3>
                <span className="text-xs font-semibold tabular-nums text-[#882D49]">
                  {booking.bookingCode}
                </span>
              </div>
              <dl className="divide-y divide-[#F4D0DC]">
                <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-xs text-[#685B5D]">Booking ID</dt>
                  <dd className="text-right text-sm font-semibold tabular-nums">{booking.bookingCode}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-xs text-[#685B5D]">Treatment</dt>
                  <dd className="text-right text-sm font-semibold">{booking.treatmentName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="flex items-center gap-2 text-xs text-[#685B5D]">
                    <CalendarDays className="h-4 w-4 text-[#882D49]" />
                    Tanggal
                  </dt>
                  <dd className="text-right text-sm">{formattedDate}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="flex items-center gap-2 text-xs text-[#685B5D]">
                    <Clock3 className="h-4 w-4 text-[#882D49]" />
                    Waktu
                  </dt>
                  <dd className="text-right text-sm">{formattedTime}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 bg-[#FFF8FA] px-4 py-3 text-sm">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-[#22191B]">
                    <Wallet className="h-4 w-4 text-[#882D49]" />
                    {isConfirmed ? 'Harga Akhir' : 'Harga Pokok'}
                  </dt>
                  <dd className="text-right font-serif-brand text-[18px] font-semibold text-[#882D49]">
                    {formatRupiah(
                      isConfirmed ? booking.finalPrice ?? booking.basePrice : booking.basePrice
                    )}
                  </dd>
                </div>
              </dl>
            </motion.article>

            {isRejected && (
              <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-xs font-bold text-rose-800">
                  Alasan penolakan & saran jadwal dari Admin
                </p>
                <p className="mt-1 text-sm leading-relaxed text-rose-950">
                  {booking.rejectionReason || 'Admin meminta kamu memilih tanggal atau jam lain.'}
                </p>
              </div>
            )}

            {isConfirmed && booking.adminNotes && (
              <div className="mt-3 rounded-2xl border border-[#CFE2CC] bg-[#F5FAF4] p-4">
                <p className="text-xs font-bold text-[#426B48]">
                  Catatan Harga / Promo dari Admin
                </p>
                <p className="mt-1 text-sm text-[#2D1820]">{booking.adminNotes}</p>
              </div>
            )}

            {!isConfirmed && !isCancelled && !isRejected && (
              <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
                Harga akhir menunggu konfirmasi admin sesuai request desain/catatan kamu.
              </div>
            )}

            <div className="mt-6 space-y-3">
              {isRejected && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError('');
                      setIsRescheduleOpen((open) => !open);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#882D49] px-5 py-3.5 font-serif-brand text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#6E223B]"
                  >
                    <CalendarDays className="h-5 w-5" />
                    <span>Pilih Tanggal / Jam Baru (Reschedule)</span>
                  </button>
                  {isRescheduleOpen && (
                    <form
                      onSubmit={handleRequestReschedule}
                      className="rounded-2xl border border-[#F3C6D3] bg-white p-4"
                    >
                      <h3 className="font-serif-brand text-[16px] font-bold text-[#882D49]">
                        Ajukan Jadwal Baru
                      </h3>
                      <label className="mb-1 mt-3 block text-[12px] font-semibold text-[#5C3A45]">
                        Tanggal baru
                      </label>
                      <CustomDatePicker
                        value={rescheduleDate}
                        onChange={(newDate) => {
                          setRescheduleDate(newDate);
                          setRescheduleStartTime('');
                          setRescheduleError('');
                        }}
                        disablePastDates
                        closedDates={closedDates}
                        ariaLabel="Tanggal reschedule"
                        placeholder="Pilih tanggal baru..."
                      />
                      <div className="mt-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[12px] font-semibold text-[#5C3A45]">
                            Jam tersedia
                          </label>
                          {loadingSlots && (
                            <span className="text-[11px] text-[#7A4B5A]">Memeriksa slot...</span>
                          )}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {slots.map((slot) => {
                            const isBooked = bookedSlotsForDate.some(
                              (row) =>
                                row.start_time === slot &&
                                row.category === booking.category &&
                                row.status !== 'Dibatalkan' &&
                                row.status !== 'Ditolak'
                            );
                            const isSelected = rescheduleStartTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={
                                  !rescheduleDate ||
                                  closedDateSet.has(rescheduleDate) ||
                                  loadingSlots ||
                                  isBooked
                                }
                                onClick={() => {
                                  setRescheduleStartTime(slot);
                                  setRescheduleError('');
                                }}
                                className={`rounded-xl border px-3 py-2 text-[12px] font-semibold transition-colors ${
                                  isBooked
                                    ? 'cursor-not-allowed border-rose-100 bg-rose-50 text-rose-400 line-through'
                                    : isSelected
                                      ? 'border-[#882D49] bg-[#882D49] text-white'
                                      : 'border-[#F3C6D3] bg-white text-[#5C3A45] hover:bg-[#FFF7FA] disabled:cursor-not-allowed disabled:opacity-45'
                                }`}
                              >
                                {slot}{isBooked ? ' · Penuh' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {rescheduleError && (
                        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
                          {rescheduleError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={isRescheduling || loadingSlots}
                        className="mt-4 w-full rounded-xl bg-[#C85A7C] px-4 py-3 text-[13px] font-bold text-white transition-colors hover:bg-[#B44B6B] disabled:cursor-wait disabled:opacity-60"
                      >
                        {isRescheduling ? 'Mengajukan...' : 'Ajukan Jadwal Baru'}
                      </button>
                    </form>
                  )}
                </>
              )}
              {!isCancelled && (
                <motion.a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={{ scale: 0.98 }}
                  className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 font-serif-brand text-[15px] font-semibold shadow-sm transition-colors ${
                    isRejected
                      ? 'border border-[#F3C6D3] bg-white text-[#882D49] hover:bg-[#FFF7FA]'
                      : 'bg-[#882D49] text-white hover:bg-[#6E223B]'
                  }`}
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>
                    {isConfirmed
                      ? 'Hubungi Admin via WhatsApp'
                      : isRejected
                        ? 'Diskusi via WhatsApp'
                        : 'Konsultasi via WhatsApp'}
                  </span>
                </motion.a>
              )}
              <button
                type="button"
                onClick={onBackHome}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#F3C6D3] bg-white px-5 py-3.5 font-serif-brand text-[15px] font-semibold text-[#882D49] hover:bg-[#FFF7FA]"
              >
                <Home className="h-5 w-5" />
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </>
        )}
      </main>

    </div>
  );
}
