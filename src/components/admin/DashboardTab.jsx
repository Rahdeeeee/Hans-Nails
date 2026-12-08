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
} from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { SilkTopWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';

export function DashboardTab({ onSeeAllReservations, onSelectReservation, onFilterStatus }) {
  const { metrics, reservations, todayAssignments } = useSalon();

  const recentReservations = reservations.slice(0, 4);

  const metricCards = [
    {
      label: 'Total Reservasi',
      value: metrics.total,
      Icon: ClipboardCheck,
      filter: 'Semua',
    },
    {
      label: 'Menunggu',
      value: metrics.menunggu,
      Icon: Hourglass,
      filter: 'Menunggu',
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
    <div className="relative px-5 pt-4 pb-6 overflow-hidden">
      <SilkTopWave className="absolute top-8 left-0 right-0 z-0 opacity-70" />

      <div className="relative z-10">
        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Dashboard</h1>
          <p className="text-[13.5px] font-semibold text-[#882D49] flex items-center gap-1.5">
            <span>Selamat datang, Admin</span>
            <Heart className="w-4 h-4 text-[#882D49] fill-[#F48FB1]/40" />
          </p>
        </motion.div>

        {/* 2x2 Metric Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3">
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
                res.status === 'Menunggu'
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
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${badgeClass}`}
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
            {todayAssignments.map((item) => (
              <div
                key={item.id}
                className="tactile-pink-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 shrink-0">
                  <Clock className="w-4 h-4 text-[#882D49]" />
                  <span className="text-[13px] font-bold text-[#2D1820]">{item.timeRange}</span>
                </div>
                <span className="text-[12.5px] font-medium text-[#4A2E37] text-right truncate">
                  {item.staffName} - {item.treatmentName}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
