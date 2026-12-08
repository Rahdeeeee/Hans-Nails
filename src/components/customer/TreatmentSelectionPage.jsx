import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Clock, Info } from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { SilkBottomWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import { formatRupiah, formatRupiahDot } from '../../utils/formatters';

export function TreatmentSelectionPage({ category, initialSelectedId, onBack, onProceed }) {
  const { treatments, loadingData } = useSalon();

  const categoryTreatments = useMemo(
    () => treatments.filter((t) => t.category === category && t.active !== false),
    [treatments, category]
  );

  const [selectedId, setSelectedId] = useState(
    () => initialSelectedId || categoryTreatments[0]?.id || ''
  );

  useEffect(() => {
    if (!categoryTreatments.some((t) => t.id === selectedId)) {
      setSelectedId(categoryTreatments[0]?.id || '');
    }
  }, [categoryTreatments, selectedId]);

  const selectedTreatment =
    categoryTreatments.find((t) => t.id === selectedId) || categoryTreatments[0];

  const minPrice = useMemo(() => {
    if (categoryTreatments.length === 0) return category === 'Nails' ? 70000 : 150000;
    return Math.min(...categoryTreatments.map((t) => Number(t.price) || 0));
  }, [categoryTreatments, category]);

  const isNails = category === 'Nails';
  const bannerImage = isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard;
  const tagline = isNails ? 'Little details, big confidence' : 'Enhance your eyes with elegance';
  const defaultDuration = selectedTreatment?.durationLabel || (isNails ? '± 2 jam' : '± 1,5 jam');
  const defaultRetention = selectedTreatment?.retention || '± 3 - 4 minggu';

  return (
    <div className="relative min-h-screen pb-14 bg-[#FDF2F5] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#FDF2F5]/90 backdrop-blur-md px-4 py-3.5 flex items-center justify-between border-b border-[#F3C6D3]/60">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onBack}
          aria-label="Kembali ke Beranda"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#2D1820] hover:bg-[#FCE4EC] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <h1 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">Book Treatment</h1>
        <div className="w-9" />
      </header>

      <div className="relative z-10 px-5 pt-4 flex-1">
        {/* Category Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="tactile-pink-card rounded-2xl p-3.5"
        >
          <div className="w-full h-[156px] rounded-xl overflow-hidden border border-[#F3C6D3] bg-white shadow-sm">
            <AssetImage
              src={bannerImage}
              alt={category}
              fallbackType={isNails ? 'nails' : 'eyelash'}
              wrapperClassName="w-full h-full"
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-brand text-[26px] font-bold text-[#2D1820] leading-tight">
                {category}
              </h2>
              <p className="text-[11.5px] italic text-[#6E4452] mt-0.5">{tagline}</p>
            </div>
            <div className="shrink-0 rounded-2xl bg-[#D96B8D] px-3.5 py-2 text-center shadow-sm border border-[#E58AA7]">
              <p className="text-[10.5px] font-medium text-white/95 leading-tight">Start From</p>
              <p className="text-[12.5px] font-bold text-white leading-tight mt-0.5">
                {formatRupiahDot(minPrice)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Single-Select Radio List */}
        <div className="mt-5">
          <h3 className="font-serif-brand text-[19px] font-bold text-[#2D1820] mb-2.5">
            Pilih Jenis {category}
          </h3>

          {loadingData ? (
            <div className="tactile-pink-card rounded-2xl p-5 text-center text-[13px] text-[#882D49] animate-pulse">
              Memuat daftar treatment {category}...
            </div>
          ) : categoryTreatments.length === 0 ? (
            <div className="tactile-pink-card rounded-2xl p-4 text-center text-[13px] text-[#7A4B5A]">
              Belum ada layanan aktif untuk kategori {category}.
            </div>
          ) : (
            <div className="tactile-pink-card rounded-2xl overflow-hidden divide-y divide-[#F0B8CA]/70">
              {categoryTreatments.map((item) => {
                const isSelected = selectedTreatment?.id === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#FAD7E3]/75' : 'hover:bg-[#FCE8EF]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'border-[#2D1820] bg-white' : 'border-[#3D242C] bg-transparent'
                        }`}
                      >
                        {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#882D49]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#2D1820] truncate">
                          {item.name}
                        </p>
                        {item.description && (
                          <p className="text-[11px] text-[#7A4B5A] line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-[12.5px] font-semibold text-[#882D49]">
                      {formatRupiah(item.price)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-4 tactile-pink-card rounded-2xl overflow-hidden divide-y divide-[#F0B8CA]/70">
          <div className="px-4 py-3 flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#882D49] shrink-0" />
            <div>
              <p className="text-[13px] font-semibold text-[#2D1820]">Estimasi Pengerjaan</p>
              <p className="text-[12.5px] font-medium text-[#882D49]">{defaultDuration}</p>
            </div>
          </div>
          <div className="px-4 py-3 flex items-center gap-3">
            <Info className="w-5 h-5 text-[#882D49] shrink-0" />
            <p className="text-[13px] font-medium text-[#2D1820]">
              Hasil Tahan {defaultRetention}
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <motion.button
          type="button"
          disabled={!selectedTreatment}
          whileTap={{ scale: 0.98, y: 1 }}
          onClick={() => selectedTreatment && onProceed(selectedTreatment)}
          className="mt-6 w-full tactile-btn-primary disabled:opacity-50 text-white rounded-full py-3.5 px-6 flex items-center justify-center gap-3 font-serif-brand text-[16px] font-semibold cursor-pointer"
        >
          <span>Pilih Treatment ini</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

      <SilkBottomWave className="mt-6 opacity-90" />
    </div>
  );
}
