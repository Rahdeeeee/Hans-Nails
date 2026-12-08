import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { AssetImage } from '../common/AssetImage';
import { CoquetteBowIcon, SilkBottomWave, SilkTopWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';

export function HomePage({ onSelectCategory }) {
  const { adminProfile, isSupabaseConfigured, dbError } = useSalon();

  return (
    <div className="relative min-h-screen pb-14 overflow-hidden bg-[#FDF2F5]">
      <SilkTopWave className="absolute top-0 left-0 right-0 z-0 opacity-85" />

      <div className="relative z-10 px-5 pt-6">
        {(!isSupabaseConfigured || dbError) && (
          <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11.5px] text-amber-800">
            {!isSupabaseConfigured
              ? 'Mode Pratinjau: Tambahkan VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY di .env untuk menghubungkan database.'
              : `Koneksi Supabase: ${dbError}`}
          </div>
        )}
        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-3"
        >
          <BrandLogo align="left" size="lg" />
        </motion.div>

        {/* Hero Visual + Tagline */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="relative mb-6"
        >
          <div className="relative ml-auto w-[86%] aspect-[16/10] rounded-[32px] overflow-hidden border-2 border-[#F6C8D6] shadow-[0_14px_28px_-10px_rgba(200,90,124,0.3)] bg-[#FCE4EC]">
            <AssetImage
              src={ASSET_IMAGES.eyelashHero}
              alt="Hans Lash & Nails Hero Eyelash"
              fallbackType="eyelash-hero"
              wrapperClassName="w-full h-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FDF2F5]/40 via-transparent to-[#FCE4EC]/20" />
            <div className="pointer-events-none absolute inset-0 rounded-[30px] ring-4 ring-inset ring-pink-100/60" />
          </div>

          {/* Coquette Silk Bow Badge */}
          <div className="absolute -bottom-3 right-3 z-20 rounded-full bg-[#FFF5F8] px-3 py-1.5 border border-[#F3C6D3] shadow-md">
            <CoquetteBowIcon className="w-9 h-5" color="#DF6E94" />
          </div>

          <div className="-mt-3 relative z-10 pr-12">
            <h1 className="font-serif-brand text-[26px] font-bold leading-[1.15] text-[#6E223B] flex flex-wrap items-center gap-1.5">
              <span>Look Good,</span>
              <span className="inline-flex items-center gap-1.5">
                Feel Good
                <Heart className="w-5 h-5 text-[#882D49] fill-[#F48FB1]/40 stroke-[2.2]" />
              </span>
            </h1>
            <p className="mt-1 text-[14px] font-medium text-[#882D49]/90 font-serif-brand">
              Your beauty, our priority
            </p>
          </div>
        </motion.section>

        {/* Section Heading Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="mb-4 rounded-xl tactile-btn-primary py-2.5 px-4 text-center"
        >
          <span className="font-serif-brand text-[17px] font-semibold tracking-wide text-white">
            Book Your Treatment
          </span>
        </motion.div>

        {/* Category Cards */}
        <div className="space-y-3.5">
          {/* Eyelash Card */}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985, y: 1 }}
            onClick={() => onSelectCategory('Eyelash')}
            className="w-full text-left tactile-pink-card rounded-2xl p-3.5 flex items-center gap-3.5 transition-all cursor-pointer group"
          >
            <div className="w-[104px] h-[78px] shrink-0 rounded-2xl overflow-hidden border-2 border-[#F6C8D6] shadow-sm bg-white">
              <AssetImage
                src={ASSET_IMAGES.eyelashCard}
                alt="Layanan Eyelash"
                fallbackType="eyelash"
                wrapperClassName="w-full h-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">Eyelash</h2>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#5C3A45]">
                Enhance your eyes with elegance
              </p>
            </div>
            <div className="w-9 h-9 shrink-0 rounded-full bg-[#F5B7CB] border border-[#EA9AB5] flex items-center justify-center text-[#882D49] shadow-sm group-hover:bg-[#882D49] group-hover:text-white transition-colors">
              <ArrowRight className="w-4 h-4" />
            </div>
          </motion.button>

          {/* Nails Card */}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985, y: 1 }}
            onClick={() => onSelectCategory('Nails')}
            className="w-full text-left tactile-pink-card rounded-2xl p-3.5 flex items-center gap-3.5 transition-all cursor-pointer group"
          >
            <div className="w-[104px] h-[78px] shrink-0 rounded-2xl overflow-hidden border-2 border-[#F6C8D6] shadow-sm bg-white">
              <AssetImage
                src={ASSET_IMAGES.nailsCard}
                alt="Layanan Nails"
                fallbackType="nails"
                wrapperClassName="w-full h-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">Nails</h2>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#5C3A45]">
                Little details, big confidence
              </p>
            </div>
            <div className="w-9 h-9 shrink-0 rounded-full bg-[#F5B7CB] border border-[#EA9AB5] flex items-center justify-center text-[#882D49] shadow-sm group-hover:bg-[#882D49] group-hover:text-white transition-colors">
              <ArrowRight className="w-4 h-4" />
            </div>
          </motion.button>
        </div>

        {/* Special Offer Banner */}
        {adminProfile?.isPromoActive !== false && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18 }}
            className="mt-5 tactile-pink-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
          >
            <div className="flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#882D49] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                <Sparkles className="w-3 h-3" />
                Special Offer
              </span>
              <p className="mt-2 text-[13px] font-medium text-[#6E223B] leading-snug">
                {adminProfile?.promoText || 'Get 10% OFF for your first booking!'}
                <span className="inline-flex items-center gap-0.5 ml-1.5 align-middle">
                  <Heart className="w-3.5 h-3.5 text-[#882D49] fill-[#F48FB1]/50" />
                  <Heart className="w-3.5 h-3.5 text-[#882D49] fill-[#F48FB1]/50" />
                </span>
              </p>
            </div>
            <div className="w-[88px] h-[62px] shrink-0 rounded-2xl overflow-hidden border-2 border-[#F6C8D6] shadow-sm">
              <AssetImage
                src={ASSET_IMAGES.nailsCard}
                alt="Promo Spesial Nails"
                fallbackType="nails"
                wrapperClassName="w-full h-full"
              />
            </div>
          </motion.div>
        )}

        {/* About Hans Lash & Nails */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="mt-4 tactile-card rounded-2xl p-3.5 flex items-center gap-3.5"
        >
          <div className="w-[62px] h-[62px] shrink-0 rounded-full overflow-hidden border-2 border-[#F3C6D3] shadow-sm">
            <AssetImage
              src={ASSET_IMAGES.salonInterior}
              alt="Interior Salon Hans Lash & Nails"
              fallbackType="interior"
              wrapperClassName="w-full h-full"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-serif-brand text-[15px] font-bold text-[#2D1820]">
              About Hans Lash &amp; Nails
            </h3>
            <p className="mt-0.5 text-[12px] leading-relaxed text-[#5C3A45]">
              {adminProfile?.salonTagline ||
                'A cozy beauty salon dedicated to bringing out your natural beauty'}
              <Heart className="inline-block w-3.5 h-3.5 ml-1 text-[#882D49] fill-[#F48FB1]/40 align-text-bottom" />
            </p>
          </div>
        </motion.div>
      </div>

      <SilkBottomWave className="absolute bottom-0 left-0 right-0 z-0 opacity-90" />
    </div>
  );
}
