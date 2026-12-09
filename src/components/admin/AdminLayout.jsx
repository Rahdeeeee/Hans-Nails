import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  CalendarCheck2,
  CheckCheck,
  ChevronLeft,
  CircleUserRound,
  Home,
  Layers,
  Menu,
  MoreHorizontal,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', Icon: Home },
  { id: 'reservasi', label: 'Reservasi', Icon: CalendarCheck2 },
  { id: 'treatment', label: 'Treatment', Icon: Layers },
  { id: 'staff', label: 'Staff', Icon: User },
  { id: 'lainnya', label: 'Lainnya', Icon: MoreHorizontal },
];

function formatRelativeTime(createdAt, fallback) {
  if (!createdAt) return fallback || 'Baru saja';

  const timestamp = new Date(createdAt).getTime();
  if (!Number.isFinite(timestamp)) return fallback || 'Baru saja';
  const elapsedMs = Math.max(0, Date.now() - timestamp);
  const elapsedMinutes = Math.floor(elapsedMs / 60000);
  if (elapsedMinutes < 1) return 'Baru saja';
  if (elapsedMinutes < 60) return `${elapsedMinutes} menit lalu`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} jam lalu`;
  return `${Math.floor(elapsedHours / 24)} hari lalu`;
}

export function AdminLayout({
  activeTab,
  onTabChange,
  pageTitle,
  canGoBack,
  onBack,
  onOpenProfile,
  onOpenReservation,
  bookingAlert,
  soundEnabled,
  onToggleSound,
  onTestNotification,
  onDismissAlert,
  children,
}) {
  const {
    adminProfile,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    metrics,
    bookingRealtimeStatus,
    bookingSyncError,
  } = useSalon();
  const [notifOpen, setNotifOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isRealtimeLive = bookingRealtimeStatus === 'SUBSCRIBED';

  return (
    <div className="admin-surface relative flex min-h-screen flex-col pb-20 lg:pb-0">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[#F4D0DC] lg:bg-white/90 lg:backdrop-blur-md">
        <div className="flex h-16 shrink-0 items-center border-b border-pink-100 px-5">
          <img
            src="/images/Logo-transparent.webp"
            alt="Hans Lash & Nails"
            className="h-10 w-auto shrink-0 object-contain mix-blend-multiply lg:h-12 xl:h-14"
          />
        </div>

        <nav aria-label="Navigasi Admin" className="mt-8 space-y-1.5 px-5">
          {NAV_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === id
                  ? 'bg-[#FCE4EC] text-[#882D49]'
                  : 'text-[#685B5D] hover:bg-[#FFF8FA] hover:text-[#882D49]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="mx-5 mb-6 mt-auto rounded-2xl border border-[#F4D0DC] bg-[#FFF8FA] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#685B5D]">
            Ringkasan Studio
          </p>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-[#685B5D]">Menunggu</span>
            <span className="font-bold text-[#882D49]">{metrics.menunggu}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-[#685B5D]">Dikonfirmasi</span>
            <span className="font-bold text-[#1D6C2F]">{metrics.dikonfirmasi}</span>
          </div>
        </div>
      </aside>

      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-pink-100 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:fixed lg:left-64 lg:right-0 lg:top-0 lg:h-16 lg:px-8">
        {canGoBack ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onBack}
            aria-label="Kembali"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#2D1820] hover:bg-[#FCE4EC] lg:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu Admin"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#882D49] hover:bg-[#FCE4EC] lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        )}

        <div className="hidden flex-1 items-center lg:flex">
          <h1 className="text-lg font-semibold text-[#5C1D33]">
            Hans Lash &amp; Nails
            <span className="mx-1.5 text-[#B77D8E]">·</span>
            <span>{pageTitle}</span>
          </h1>
        </div>

        <div className="flex flex-1 items-center justify-center lg:hidden">
          <img
            src="/images/Logo-transparent.webp"
            alt="Hans Lash & Nails"
            className="h-9 w-auto shrink-0 object-contain mix-blend-multiply sm:h-10 md:h-12"
          />
        </div>

        <div className="relative flex items-center gap-3 sm:gap-4">
          <span
            role="status"
            aria-live="polite"
            aria-label={isRealtimeLive ? 'Realtime aktif' : 'Realtime sedang menyinkronkan'}
            title={
              bookingSyncError
                ? `Live realtime; sinkronisasi cadangan gagal: ${bookingSyncError}`
                : isRealtimeLive
                  ? 'Realtime terhubung'
                  : 'Menghubungkan ulang ke realtime'
            }
            className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[9px] font-semibold text-[#685B5D] sm:px-2 sm:text-[10px]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isRealtimeLive ? 'bg-emerald-500' : 'animate-pulse bg-amber-500'
              }`}
            />
            <span>{isRealtimeLive ? 'Live' : 'Syncing...'}</span>
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifikasi"
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
          >
            <Bell className="w-5 h-5 fill-[#882D49]/15" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E9407A] px-1 text-[10px] font-bold text-white shadow">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenProfile}
            aria-label="Profil Admin"
            className="flex h-9 w-9 aspect-square items-center justify-center overflow-hidden rounded-full text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
          >
            {adminProfile.avatarUrl ? (
              <img
                src={adminProfile.avatarUrl}
                alt=""
                className="h-full w-full aspect-square rounded-full object-cover"
              />
            ) : (
              <CircleUserRound className="h-5 w-5" />
            )}
          </motion.button>

          {/* Notification Popover */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 top-11 z-50 w-[min(360px,calc(100vw-24px))] rounded-2xl border border-[#F4D0DC] bg-white p-3 shadow-[0_16px_48px_rgba(87,35,53,0.18)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#F3C6D3] pb-2">
                  <span className="font-serif-brand text-[14px] font-bold text-[#882D49]">
                    Notifikasi Masuk
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#882D49] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Tandai semua dibaca
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onToggleSound}
                      aria-label={soundEnabled ? 'Matikan suara notifikasi' : 'Aktifkan suara notifikasi'}
                      title={soundEnabled ? 'Suara aktif' : 'Suara mati'}
                      className="rounded-full p-1 text-[#882D49] hover:bg-[#FCE4EC]"
                    >
                      {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Tutup notifikasi"
                      className="text-[#7A4B5A] hover:text-[#2D1820] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={onTestNotification}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F0B8CA] bg-[#FFF8FA] px-3 py-1.5 text-[11px] font-semibold text-[#882D49] transition-colors hover:bg-[#FCE4EC]"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Tes Pop-up &amp; Suara
                  </button>
                </div>

                <div className="mt-2 max-h-64 overflow-y-auto space-y-2 no-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-[12px] text-[#7A4B5A]">
                      Belum ada notifikasi.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.bookingCode && onOpenReservation) {
                            onOpenReservation(n.bookingCode);
                          }
                        }}
                        className={`w-full text-left rounded-xl p-2.5 border transition-colors cursor-pointer ${
                          n.read
                            ? 'bg-white border-[#F3C6D3]/60'
                            : 'bg-[#FCE4EC]/75 border-[#E9407A]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-bold text-[#2D1820]">{n.title}</span>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-[#E9407A]" />}
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-[#5C3A45] leading-snug">
                          {n.message}
                        </p>
                        <p className="mt-1 text-[10px] text-[#8E6573]">
                          {formatRelativeTime(n.createdAt, n.timeLabel)}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <AnimatePresence>
        {bookingAlert && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14, x: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: [1, 1.012, 1] }}
            exit={{ opacity: 0, y: 12, x: 12, scale: 0.98 }}
            transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
            className="fixed bottom-20 right-4 z-[9999] w-[calc(100%-32px)] max-w-sm overflow-hidden rounded-2xl border border-[#F0B8CA] bg-white shadow-[0_18px_48px_rgba(87,35,53,0.22)] md:bottom-6 md:right-6"
          >
            <div className="absolute inset-y-0 left-0 w-1 animate-pulse bg-[#882D49]" />
            <div className="flex items-start gap-3 p-3.5 pl-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCE4EC] text-[#882D49]">
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif-brand text-[14px] font-bold text-[#882D49]">
                  {bookingAlert.title}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-semibold text-[#2D1820]">
                  {bookingAlert.customerName || bookingAlert.message}
                  {bookingAlert.customerName && bookingAlert.bookingCode
                    ? ` · ${bookingAlert.bookingCode}`
                    : ''}
                </p>
                {bookingAlert.treatmentName && (
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#5C3A45]">
                    {bookingAlert.treatmentName}
                    {bookingAlert.date ? ` · ${bookingAlert.date}` : ''}
                    {bookingAlert.startTime ? ` · ${bookingAlert.startTime}` : ''}
                  </p>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    const unreadNotification = notifications.find(
                      (notification) =>
                        notification.bookingCode === bookingAlert.bookingCode && !notification.read
                    );
                    if (unreadNotification) markNotificationRead(unreadNotification.id);
                    onDismissAlert();
                    if (!bookingAlert.isTest) {
                      onOpenReservation?.(bookingAlert.bookingCode);
                    }
                  }}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#882D49] px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#6E223B]"
                >
                  Proses Sekarang →
                </motion.button>
              </div>
              <button
                type="button"
                onClick={onDismissAlert}
                aria-label="Tutup notifikasi booking"
                className="rounded-full p-1 text-[#8E6573] hover:bg-[#FFF3F7] hover:text-[#882D49]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="relative z-10 flex-1 lg:ml-64 lg:pt-16">{children}</main>

      {/* Sticky 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Admin"
        className="admin-bottom-navigation fixed bottom-0 left-1/2 z-30 w-full max-w-[560px] -translate-x-1/2 border-t border-[#F4D0DC] bg-white/95 px-2 py-1.5 shadow-[0_-6px_18px_rgba(136,45,73,0.08)] backdrop-blur-md md:max-w-[720px] md:px-6 lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => onTabChange(id)}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer group"
              >
                <div
                  className={`w-10 h-7 rounded-lg flex items-center justify-center transition-all ${
                    active
                      ? 'bg-[#D96B8D] text-white shadow-sm'
                      : 'text-[#882D49] group-hover:bg-[#FCE4EC]'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span
                  className={`mt-0.5 text-[10.5px] font-serif-brand transition-colors ${
                    active ? 'font-bold text-[#882D49]' : 'font-medium text-[#882D49]/80'
                  }`}
                >
                  {label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Side Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-start bg-black/25 backdrop-blur-[1px] lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <div className="relative flex h-full w-full">
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="h-full w-[270px] max-w-[calc(100vw-48px)] bg-white border-r border-[#F4D0DC] p-5 flex flex-col shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#F3C6D3]">
                  <img
                    src="/images/Logo-transparent.webp"
                    alt="Hans Lash & Nails"
                    className="h-12 w-auto shrink-0 object-contain mix-blend-multiply"
                  />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 rounded-2xl tactile-pink-card p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#882D49]">
                    Ringkasan Cepat
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-xl bg-white/80 py-1.5">
                      <p className="text-[16px] font-bold text-[#882D49]">{metrics.menunggu}</p>
                      <p className="text-[10.5px] text-[#5C3A45]">Menunggu</p>
                    </div>
                    <div className="rounded-xl bg-white/80 py-1.5">
                      <p className="text-[16px] font-bold text-[#2E7D32]">{metrics.dikonfirmasi}</p>
                      <p className="text-[10.5px] text-[#5C3A45]">Dikonfirmasi</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 flex-1">
                  {NAV_TABS.map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onTabChange(id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold cursor-pointer transition-colors ${
                        activeTab === id
                          ? 'bg-[#882D49] text-white'
                          : 'text-[#2D1820] hover:bg-[#FCE4EC]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

              </motion.aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
