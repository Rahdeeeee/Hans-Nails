import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  ChevronLeft,
  CircleUserRound,
  Home,
  Layers,
  Menu,
  MoreHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { SilkBottomWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', Icon: Home },
  { id: 'reservasi', label: 'Reservasi', Icon: CalendarCheck2 },
  { id: 'treatment', label: 'Treatment', Icon: Layers },
  { id: 'staff', label: 'Staff', Icon: User },
  { id: 'lainnya', label: 'Lainnya', Icon: MoreHorizontal },
];

export function AdminLayout({
  activeTab,
  onTabChange,
  canGoBack,
  onBack,
  onOpenProfile,
  onOpenReservation,
  onSwitchCustomer,
  children,
}) {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, metrics } =
    useSalon();
  const [notifOpen, setNotifOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#FDF2F5] flex flex-col pb-20">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#FDF2F5]/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between border-b border-[#F3C6D3]/70">
        {canGoBack ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onBack}
            aria-label="Kembali"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#2D1820] hover:bg-[#FCE4EC] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu Admin"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        )}

        <BrandLogo align="center" size="md" />

        <div className="flex items-center gap-1 relative">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifikasi"
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
          >
            <Bell className="w-5 h-5 fill-[#882D49]/15" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E9407A] text-white text-[10px] font-bold flex items-center justify-center shadow">
                {unreadCount}
              </span>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenProfile}
            aria-label="Profil Admin"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#882D49] hover:bg-[#FCE4EC] cursor-pointer"
          >
            <CircleUserRound className="w-5 h-5" />
          </motion.button>

          {/* Notification Popover */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 top-11 w-[296px] rounded-2xl tactile-card p-3 z-50"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#F3C6D3]">
                  <span className="font-serif-brand text-[14px] font-bold text-[#882D49]">
                    Notifikasi
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#882D49] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Baca semua
                      </button>
                    )}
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
                        <p className="mt-1 text-[10px] text-[#8E6573]">{n.timeLabel}</p>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">{children}</main>

      <SilkBottomWave className="mt-4 opacity-80" />

      {/* Sticky 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Admin"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-[#FFF7FA]/95 backdrop-blur-md border-t border-[#F3C6D3] px-2 py-1.5 shadow-[0_-6px_18px_rgba(136,45,73,0.08)]"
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
            className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] flex justify-center"
            onClick={() => setDrawerOpen(false)}
          >
            <div className="w-full max-w-[430px] relative h-full flex">
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="w-[270px] h-full bg-[#FDF2F5] border-r border-[#F3C6D3] p-5 flex flex-col shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#F3C6D3]">
                  <BrandLogo align="left" size="md" />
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

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onSwitchCustomer();
                  }}
                  className="w-full tactile-card rounded-xl py-2.5 px-3.5 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#882D49] hover:bg-[#FCE4EC]/70 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Lihat Customer Portal</span>
                </button>
              </motion.aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
