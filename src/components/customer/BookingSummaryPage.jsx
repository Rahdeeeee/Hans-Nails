import React from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarCheck2,
  ChevronLeft,
  Clock,
  Heart,
  Home,
  MessageCircle,
  Wallet,
} from 'lucide-react';
import { SilkBottomWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';
import {
  formatIndonesianDateFull,
  formatRupiah,
  formatTimeRange,
  normalizeWhatsAppNumber,
} from '../../utils/formatters';

export function BookingSummaryPage({ booking, onBackHome }) {
  const { adminProfile } = useSalon();

  if (!booking) return null;

  const formattedDate = formatIndonesianDateFull(booking.date);
  const formattedTime = formatTimeRange(booking.startTime, booking.durationMinutes);
  const priceDisplay = booking.customPriceLabel
    ? booking.customPriceLabel
    : formatRupiah(booking.basePrice);

  const waNumber = normalizeWhatsAppNumber(adminProfile?.whatsapp || '081234567890');
  const waMessage = [
    `Halo Admin Hans Lash & Nails, saya ingin konfirmasi booking:`,
    `- ID Booking: ${booking.bookingCode}`,
    `- Nama: ${booking.customerName}`,
    `- Treatment: ${booking.treatmentName}`,
    `- Tanggal: ${formattedDate}`,
    `- Waktu: ${formattedTime}`,
    `- Estimasi: ${booking.durationLabel}`,
    `- Harga: ${priceDisplay}`,
    booking.notes ? `- Catatan: ${booking.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="relative min-h-screen pb-14 bg-[#FDF2F5] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#FDF2F5]/90 backdrop-blur-md px-4 py-3.5 flex items-center justify-between border-b border-[#F3C6D3]/60">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onBackHome}
          aria-label="Kembali ke Beranda"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#2D1820] hover:bg-[#FCE4EC] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <h1 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">
          Ringkasan Booking
        </h1>
        <div className="w-9" />
      </header>

      <div className="relative z-10 px-5 pt-6 flex-1 flex flex-col items-center">
        {/* Calendar Check Indicator */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="w-24 h-24 rounded-3xl tactile-pink-card flex items-center justify-center text-[#882D49] shadow-md"
        >
          <CalendarCheck2 className="w-14 h-14 stroke-[2]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-4 text-center"
        >
          <span className="inline-block rounded-full bg-[#FDE68A] px-3 py-0.5 text-[11px] font-bold text-[#92400E] mb-2">
            ID: {booking.bookingCode} • {booking.status}
          </span>
          <h2 className="font-serif-brand text-[23px] font-bold text-[#882D49]">
            Booking Berhasil Dibuat !
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[#882D49]/85">
            Berikut ringkasan booking kamu :
          </p>
        </motion.div>

        {/* Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mt-5 w-full tactile-pink-card rounded-2xl overflow-hidden divide-y divide-[#F0B8CA]/75"
        >
          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Heart className="w-4 h-4 text-[#882D49] fill-[#882D49]" />
              <span>Treatment</span>
            </div>
            <span className="font-semibold text-[#2D1820]">: {booking.treatmentName}</span>
          </div>

          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Wallet className="w-4 h-4 text-[#882D49]" />
              <span>Harga</span>
            </div>
            <span className="italic text-[#2D1820]">: {priceDisplay}</span>
          </div>

          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Calendar className="w-4 h-4 text-[#882D49]" />
              <span>Tanggal</span>
            </div>
            <span className="text-[#2D1820]">: {formattedDate}</span>
          </div>

          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Clock className="w-4 h-4 text-[#882D49]" />
              <span>Waktu</span>
            </div>
            <span className="text-[#2D1820]">: {formattedTime}</span>
          </div>

          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Clock className="w-4 h-4 text-[#882D49]" />
              <span>Estimasi</span>
            </div>
            <span className="text-[#2D1820]">: {booking.durationLabel}</span>
          </div>
        </motion.div>

        {booking.designImage && (
          <div className="mt-3 w-full tactile-card rounded-2xl p-3 flex items-center gap-3">
            <img
              src={booking.designImage}
              alt="Referensi desain kamu"
              className="w-12 h-12 rounded-lg object-cover border border-[#F3C6D3]"
            />
            <div className="text-[12px] text-[#5C3A45]">
              <p className="font-semibold text-[#2D1820]">Referensi Desain Terlampir</p>
              {booking.notes && <p className="line-clamp-1">{booking.notes}</p>}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 w-full space-y-3">
          <motion.a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.98, y: 1 }}
            className="w-full tactile-btn-primary text-white rounded-full py-3.5 px-6 flex items-center justify-center gap-2.5 font-serif-brand text-[15.5px] font-semibold cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Konfirmasi via WhatsApp</span>
          </motion.a>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98, y: 1 }}
            onClick={onBackHome}
            className="w-full tactile-card hover:bg-[#FCE4EC]/50 text-[#882D49] rounded-full py-3.5 px-6 flex items-center justify-center gap-2.5 font-serif-brand text-[15.5px] font-semibold cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>Kembali ke Beranda</span>
          </motion.button>
        </div>
      </div>

      <SilkBottomWave className="mt-6 opacity-90" />
    </div>
  );
}
