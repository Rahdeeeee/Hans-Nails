import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Clock, Info } from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import { formatRupiah } from '../../utils/formatters';

export function TreatmentSelectionPage({ category, initialSelectedId, onBack, onProceed }) {
  const { treatments, loadingData } = useSalon();
  const reduceMotion = useReducedMotion();

  const categoryTreatments = useMemo(
    () =>
      treatments.filter(
        (treatment) =>
          treatment.category === category &&
          treatment.active !== false &&
          !/(remove|retouch)/i.test(treatment.name || '')
      ),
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
    const primaryTreatments = categoryTreatments.filter(
      (treatment) => !/(remove|retouch)/i.test(treatment.name || '')
    );
    if (primaryTreatments.length === 0) return category === 'Nails' ? 45000 : 110000;
    return Math.min(...primaryTreatments.map((treatment) => Number(treatment.price) || 0));
  }, [categoryTreatments, category]);

  const isNails = category === 'Nails';
  const bannerImage = isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard;
  const tagline = isNails ? 'Little details, big confidence' : 'Enhance your eyes with elegance';
  const defaultDuration = selectedTreatment?.durationLabel || (isNails ? '± 2 jam' : '± 1,5 jam');
  const defaultRetention = selectedTreatment?.retention || '± 3 - 4 minggu';

  return (
    <div className="customer-surface relative min-h-screen pb-14 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F4D0DC] bg-white/90 px-5 py-3.5 backdrop-blur-md sm:px-7 lg:px-8">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onBack}
          aria-label="Kembali ke Beranda"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4D0DC] bg-white text-[#22191B] transition-colors hover:bg-[#FFF8FA]"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <h1 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">Book Treatment</h1>
        <div className="w-9" />
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-5 pt-5 sm:px-7 sm:pt-7 lg:gap-6 lg:px-10 lg:pt-8">
        {/* Category Banner Card */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-[24px] border border-[#F4D0DC] bg-white shadow-[0_10px_28px_-8px_rgba(136,45,73,0.08)] lg:grid lg:grid-cols-2 lg:items-stretch"
        >
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#FFF8FA] lg:aspect-auto lg:min-h-[300px]">
            <AssetImage
              src={bannerImage}
              alt={category}
              fallbackType={isNails ? 'nails' : 'eyelash'}
              wrapperClassName="w-full h-full"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-4 sm:p-6 lg:p-8">
            <div className="min-w-0">
              <h2 className="font-serif-brand text-[22px] font-semibold leading-tight text-[#882D49]">
                {category}
              </h2>
              <p className="mt-1 text-xs text-[#685B5D]">{tagline}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#C85A7C] px-3 py-1.5 text-[11px] font-semibold text-white">
              Mulai {formatRupiah(minPrice)}
            </span>
          </div>
        </motion.div>

        {/* Single-Select Radio List */}
        <div>
          <h3 className="mb-3 font-serif-brand text-[19px] font-semibold text-[#22191B]">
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
            <div className="space-y-2.5 md:grid md:grid-cols-2 md:items-stretch md:gap-3 md:space-y-0">
              {categoryTreatments.map((item) => {
                const isSelected = selectedTreatment?.id === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    whileHover={reduceMotion ? undefined : { y: -1 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#882D49] bg-[#FFF8FA]'
                        : 'border-[#F4D0DC] bg-white hover:bg-[#FFF8FA]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          isSelected ? 'border-[#882D49] bg-white' : 'border-[#9C8D8F] bg-transparent'
                        }`}
                      >
                        {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#882D49]" />}
                      </span>
                      <div className="min-w-0">
                        <p className={`truncate text-[14px] font-semibold ${isSelected ? 'text-[#882D49]' : 'text-[#22191B]'}`}>
                          {item.name}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#7A4B5A]">
                            {item.description}
                          </p>
                        )}
                        {item.retention && item.retention.trim() !== '-' && (
                          <span className="mt-1.5 inline-flex rounded-full bg-[#FCE4EC] px-2 py-0.5 text-[10px] font-semibold text-[#882D49]">
                            Tahan {item.retention}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="max-w-[48%] shrink-0 text-right text-[11px] font-semibold leading-snug text-[#882D49]">
                      Mulai {formatRupiah(item.price)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="overflow-hidden rounded-2xl border border-[#F4D0DC] bg-[#FFF8FA] shadow-[0_8px_24px_-6px_rgba(136,45,73,0.06)] divide-y divide-[#F4D0DC] sm:grid sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#882D49] shrink-0" />
            <div>
              <p className="text-[13px] font-semibold text-[#2D1820]">Estimasi Pengerjaan</p>
              <p className="text-[12.5px] font-medium text-[#882D49]">{defaultDuration}</p>
            </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Info className="w-5 h-5 text-[#882D49] shrink-0" />
            <p className="flex-1 text-[13px] font-medium text-[#2D1820]">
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
          className="w-full rounded-full bg-[#882D49] px-6 py-3.5 font-serif-brand text-[16px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(136,45,73,0.35)] transition-colors hover:bg-[#76243E] disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center gap-3"
        >
          <span>Pilih Treatment ini</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

    </div>
  );
}
