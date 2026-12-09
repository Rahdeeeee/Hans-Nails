import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Clock3, Heart, Instagram, Sparkles } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { AssetImage } from '../common/AssetImage';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import { getLastBookingCode } from '../../utils/publicBookingAccess';

const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function HomePage({ onSelectCategory, onCheckLastBooking }) {
  const { adminProfile, isSupabaseConfigured, dbError } = useSalon();
  const reduceMotion = useReducedMotion();
  const [lastBookingCode] = useState(getLastBookingCode);
  const categories = [
    {
      name: 'Eyelash',
      description: 'Enhance your eyes with elegance',
      image: ASSET_IMAGES.eyelashCard,
      fallbackType: 'eyelash',
    },
    {
      name: 'Nails',
      description: 'Little details, big confidence',
      image: ASSET_IMAGES.nailsCard,
      fallbackType: 'nails',
    },
  ];

  return (
    <div className="customer-surface relative min-h-screen overflow-hidden pb-12">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-5 sm:px-7 sm:pt-7 lg:px-10 lg:pt-8">
        {(!isSupabaseConfigured || dbError) && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-800">
            {!isSupabaseConfigured
              ? 'Mode Pratinjau: Tambahkan VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY di .env untuk menghubungkan database.'
              : `Koneksi Supabase: ${dbError}`}
          </div>
        )}

        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-5 flex items-center justify-between gap-3"
        >
          <BrandLogo align="left" size="md" />
          <span className="rounded-full border border-[#F4D0DC] bg-[#FFF8FA] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#882D49]">
            Beauty Studio
          </span>
        </motion.header>

        {lastBookingCode && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => onCheckLastBooking(lastBookingCode)}
            className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#F4D0DC] bg-white px-3.5 py-2 text-[11.5px] font-semibold text-[#882D49] shadow-sm transition-colors hover:bg-[#FFF8FA]"
          >
            <span>Cek Status Booking Terakhir</span>
            <span className="max-w-32 truncate rounded-full bg-[#FCE4EC] px-2 py-0.5 text-[10px]">
              {lastBookingCode}
            </span>
          </motion.button>
        )}

        <main className="space-y-6 lg:space-y-8">
          <motion.article
            initial={reduceMotion ? false : 'hidden'}
            animate="visible"
            variants={reveal}
            transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden rounded-[24px] border border-[#F4D0DC] bg-white shadow-[0_10px_28px_-8px_rgba(136,45,73,0.10)] lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch"
          >
            <motion.div
              initial={reduceMotion ? false : { scale: 1.04 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="aspect-[4/3] overflow-hidden bg-[#FFF8FA] md:aspect-[16/9] lg:aspect-auto lg:min-h-[360px]"
            >
              <AssetImage
                src={ASSET_IMAGES.eyelashHero}
                alt="Perawatan eyelash Hans Lash & Nails"
                fallbackType="eyelash-hero"
                wrapperClassName="h-full w-full"
              />
            </motion.div>
            <div className="flex flex-col gap-3.5 p-4 sm:p-6 lg:justify-center lg:p-8">
              <div>
                <h1 className="font-serif-brand text-[28px] font-semibold leading-tight tracking-tight text-[#882D49] sm:text-[32px] lg:text-[38px]">
                  Look Good, Feel Good <Heart className="inline h-5 w-5 fill-[#F48FB1]/30 align-middle" />
                </h1>
                <p className="mt-1 text-sm text-[#685B5D]">Your beauty, our priority</p>
              </div>
              {adminProfile?.isPromoActive !== false && (
                <span className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full bg-[#FCE4EC] px-3 py-1.5 text-[11px] font-semibold leading-relaxed text-[#610D2C]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Special Offer: {adminProfile?.promoText || 'Get 10% OFF for your first booking!'}
                  </span>
                </span>
              )}
            </div>
          </motion.article>

          <div className="flex justify-end">
            <a
              href="https://www.instagram.com/hans.lashnails/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4D0DC] bg-white px-3 py-2 text-[11px] font-semibold text-[#882D49] transition-colors hover:bg-[#FFF8FA]"
            >
              <Instagram className="h-4 w-4" />
              @hans.lashnails
            </a>
          </div>

          <section aria-labelledby="categories-heading">
            <div className="mb-3 flex items-baseline justify-between">
              <h2
                id="categories-heading"
                className="font-serif-brand text-[22px] font-semibold text-[#22191B]"
              >
                Our Treatments
              </h2>
              <span className="text-xs font-semibold text-[#882D49]">2 Services</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:gap-4">
              {categories.map((category, index) => (
                <motion.button
                  key={category.name}
                  type="button"
                  initial={reduceMotion ? false : 'hidden'}
                  animate="visible"
                  variants={reveal}
                  transition={{ duration: 0.35, delay: reduceMotion ? 0 : 0.08 * index }}
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                  onClick={() => onSelectCategory(category.name)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-[#F4D0DC] bg-white p-3 text-left shadow-[0_8px_24px_-6px_rgba(136,45,73,0.07)] transition-colors hover:bg-[#FFF8FA] sm:gap-4 sm:p-4"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#F4D0DC] bg-[#FFF8FA] sm:h-[72px] sm:w-[72px]">
                    <AssetImage
                      src={category.image}
                      alt={`${category.name} treatment`}
                      fallbackType={category.fallbackType}
                      wrapperClassName="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif-brand text-[18px] font-semibold text-[#882D49]">
                      {category.name}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#685B5D]">
                      {category.description}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C85A7C] text-white transition-colors group-hover:bg-[#882D49]">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </motion.button>
              ))}
            </div>
          </section>

          <motion.section
            initial={reduceMotion ? false : 'hidden'}
            animate="visible"
            variants={reveal}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-2xl border border-[#F4D0DC] bg-[#FFF8FA] p-4 shadow-[0_8px_24px_-6px_rgba(136,45,73,0.06)] sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif-brand text-[18px] font-semibold text-[#882D49]">
                About Hans Lash &amp; Nails
              </h2>
              <Sparkles className="h-5 w-5 shrink-0 text-[#C85A7C]" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#22191B]">
              {adminProfile?.salonTagline ||
                'A calm, boutique beauty studio dedicated to thoughtful lash artistry and meticulous nail care.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#F4D0DC] pt-3 text-xs text-[#685B5D]">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 text-[#882D49]" />
                08.00 – 21.30
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-[#882D49]" />
                By Appointment
              </span>
            </div>
          </motion.section>
        </main>
      </div>
    </div>
  );
}
