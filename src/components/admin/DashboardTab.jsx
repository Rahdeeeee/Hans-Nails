import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Heart,
  Hourglass,
  BellRing,
  X,
} from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import { formatTimeRange, getTodayISO } from '../../utils/formatters';

export function DashboardTab({
  onSeeAllReservations,
  onSelectReservation,
  onFilterStatus,
  notificationPermission,
  backgroundPushStatus,
  backgroundPushError,
  onEnableNotifications,
}) {
  const { metrics, reservations, todayAssignments } = useSalon();
  const [permissionBannerDismissed, setPermissionBannerDismissed] = React.useState(false);

  const recentReservations = reservations.slice(0, 4);
  const todayBookings = reservations
    .filter(
      (reservation) =>
        reservation.date === getTodayISO() &&
        reservation.status !== 'Dibatalkan' &&
        reservation.status !== 'Ditolak'
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const scheduleItems = todayBookings.length
    ? todayBookings.map((reservation) => ({
        id: reservation.id,
        timeRange: formatTimeRange(reservation.startTime, reservation.durationMinutes),
        customerName: reservation.customerName,
        treatmentName: reservation.treatmentName,
      }))
    : todayAssignments;
  const isAppleMobile =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const isStandalone =
    typeof window !== 'undefined' &&
    ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      navigator.standalone === true);
  const showInstallInstructions = isAppleMobile && !isStandalone;
  const needsNotificationSetup =
    notificationPermission !== 'granted' || backgroundPushStatus !== 'enabled';

  const metricCards = [
    {
      label: 'Total Reservasi',
      value: metrics.total,
      Icon: ClipboardCheck,
      filter: 'Semua',
    },
    {
      label: 'Menunggu Harga',
      value: metrics.menunggu,
      Icon: Hourglass,
      filter: 'Menunggu Semua',
    },
    {
      label: 'Dikonfirmasi',
      value: metrics.dikonfirmasi,
      Icon: CheckCircle2,
      filter: 'Dikonfirmasi',
    },
    {
      label: 'Selesai',
      value: metrics.selesai,
      Icon: ClipboardList,
      filter: 'Selesai',
    },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="relative z-10">
        {needsNotificationSetup && !permissionBannerDismissed && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#F0B8CA] bg-white/95 p-3.5 shadow-sm sm:items-center">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCE4EC] text-[#882D49]">
              <BellRing className="h-4 w-4" />
            </div>
            <p className="flex-1 text-[12px] leading-snug text-[#5C3A45]">
              {showInstallInstructions
                ? "Pengguna iPad/iPhone: Ketuk ikon Share (Kotak Panah Atas) di Safari → pilih 'Tambah ke Layar Utama (Add to Home Screen)', lalu buka aplikasi dari ikon tersebut untuk mengaktifkan notifikasi."
                : notificationPermission === 'unsupported'
                  ? 'Notifikasi sistem tidak didukung browser ini. Gunakan browser modern atau aplikasi PWA yang terpasang.'
                  : notificationPermission === 'denied'
                    ? 'Izin notifikasi diblokir. Ubah izin situs melalui pengaturan browser untuk menerima peringatan booking.'
                    : backgroundPushError
                      ? `Notifikasi latar belakang belum aktif: ${backgroundPushError}`
                      : notificationPermission !== 'granted'
                        ? 'Aktifkan notifikasi latar belakang agar tetap mendapat peringatan booking saat browser ditutup.'
                        : backgroundPushStatus === 'checking'
                          ? 'Memeriksa status notifikasi latar belakang...'
                          : 'Notifikasi browser aktif, tetapi perangkat ini belum terdaftar untuk menerima push saat browser ditutup.'}
            </p>
            {!showInstallInstructions &&
              notificationPermission !== 'unsupported' &&
              notificationPermission !== 'denied' && (
                <button
                  type="button"
                  onClick={onEnableNotifications}
                  disabled={
                    backgroundPushStatus === 'checking' ||
                    backgroundPushStatus === 'saving'
                  }
                  className="shrink-0 rounded-xl bg-[#882D49] px-3 py-2 text-[11px] font-bold text-white transition-colors hover:bg-[#6E223B] disabled:cursor-wait disabled:opacity-60"
                >
                  {backgroundPushStatus === 'saving'
                    ? 'Mengaktifkan...'
                    : backgroundPushStatus === 'error'
                      ? 'Coba Lagi'
                      : 'Aktifkan Notifikasi Latar Belakang'}
                </button>
              )}
            <button
              type="button"
              onClick={() => setPermissionBannerDismissed(true)}
              aria-label="Tutup pengingat notifikasi browser"
              className="shrink-0 rounded-full p-1 text-[#8E6573] hover:bg-[#FCE4EC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Dashboard</h1>
          <p className="text-[13.5px] font-semibold text-[#882D49] flex items-center gap-1.5">
            <span>Selamat datang, Admin</span>
            <Heart className="w-4 h-4 text-[#882D49] fill-[#F48FB1]/40" />
          </p>
        </motion.div>

        {/* 2x2 Metric Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:mt-6 lg:gap-4">
          {metricCards.map(({ label, value, Icon, filter }, idx) => (
            <motion.button
              key={label}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onFilterStatus(filter)}
              className="tactile-card rounded-2xl p-3.5 flex flex-col items-center justify-center text-center hover:border-[#E29CB3] transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#882D49] mb-1.5">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[12px] font-semibold text-[#2D1820]">{label}</span>
              <span className="mt-0.5 font-serif-brand text-[26px] font-bold text-[#882D49] leading-none">
                {value}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
        {/* Reservasi Terbaru */}
        <section className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#882D49] text-white flex items-center justify-center">
                <CalendarCheck2 className="w-3.5 h-3.5" />
              </div>
              <h2 className="font-serif-brand text-[17px] font-bold text-[#2D1820]">
                Reservasi Terbaru
              </h2>
            </div>

            <button
              type="button"
              onClick={onSeeAllReservations}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#882D49] hover:underline cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {recentReservations.map((res) => {
              const isNails = res.category === 'Nails';
              const thumb = isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard;
              const badgeClass =
                res.status === 'Menunggu' || res.status === 'Menunggu Konfirmasi Harga'
                  ? 'bg-[#FDE68A] text-[#92400E]'
                  : res.status === 'Dikonfirmasi'
                    ? 'bg-[#C8E6C9] text-[#2E7D32]'
                    : 'bg-[#E2E8F0] text-[#475569]';

              return (
                <motion.button
                  key={res.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onSelectReservation(res.id)}
                  className="w-full text-left tactile-card rounded-2xl p-2.5 flex items-center justify-between gap-3 hover:border-[#DF9EB3] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-11 shrink-0 rounded-xl overflow-hidden border border-[#F3C6D3]">
                      <AssetImage
                        src={thumb}
                        alt={res.treatmentName}
                        fallbackType={isNails ? 'nails' : 'eyelash'}
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif-brand text-[14.5px] font-bold text-[#2D1820] leading-tight">
                        {res.bookingCode}
                      </p>
                      <p className="text-[12px] font-medium text-[#4A2E37] truncate">
                        {res.customerName}
                      </p>
                      <p className="text-[11.5px] text-[#7A4B5A] truncate">{res.treatmentName}</p>
                    </div>
                  </div>
                  <span
                    className={`max-w-[120px] shrink-0 rounded-full px-2.5 py-1 text-center text-[10px] font-bold leading-tight sm:max-w-none sm:px-3 sm:text-[11px] ${badgeClass}`}
                  >
                    {res.status}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Jadwal Hari Ini */}
        <section className="mt-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-md bg-[#882D49] text-white flex items-center justify-center">
              <CalendarCheck2 className="w-3.5 h-3.5" />
            </div>
            <h2 className="font-serif-brand text-[17px] font-bold text-[#2D1820]">
              Jadwal Hari Ini
            </h2>
          </div>

          <div className="space-y-2.5">
            {scheduleItems.map((item) => (
              <div
                key={item.id}
                className="tactile-pink-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 shrink-0">
                  <Clock className="w-4 h-4 text-[#882D49]" />
                  <span className="text-[13px] font-bold text-[#2D1820]">{item.timeRange}</span>
                </div>
                <span className="text-[12.5px] font-medium text-[#4A2E37] text-right truncate">
                  {item.customerName
                    ? `${item.customerName} · ${item.treatmentName}`
                    : `${item.staffName} - ${item.treatmentName}`}
                </span>
              </div>
            ))}
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
