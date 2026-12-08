import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronLeft,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { SilkBottomWave, SilkTopWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';

export function AdminLoginPage({ onBackToCustomer }) {
  const { signInAdmin, isSupabaseConfigured } = useSalon();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemoAutoFill = () => {
    setEmail('admin@hanslashnails.com');
    setPassword('AdminHans2026!');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Masukkan email dan password admin.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    try {
      await signInAdmin(email.trim(), password);
    } catch (err) {
      setErrorMsg(
        err?.message || 'Login gagal. Periksa kembali email dan password akun Supabase Auth.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FDF2F5] flex flex-col justify-between overflow-hidden">
      <SilkTopWave className="absolute top-0 left-0 right-0 z-0 opacity-85" />

      <div className="relative z-10 px-5 pt-5">
        <button
          type="button"
          onClick={onBackToCustomer}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-[#F3C6D3] px-3 py-1.5 text-[12px] font-semibold text-[#882D49] hover:bg-[#FCE4EC] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="mt-6 flex flex-col items-center text-center">
          <BrandLogo align="center" size="lg" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FCE4EC] border border-[#F3C6D3] px-3.5 py-1 text-[11.5px] font-bold text-[#882D49]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Portal Operasional Admin</span>
          </div>
          <h1 className="mt-3 font-serif-brand text-[25px] font-bold text-[#882D49]">
            Masuk ke Dashboard
          </h1>
          <p className="mt-1 text-[12.5px] text-[#5C3A45] max-w-[280px]">
            Masuk menggunakan akun Supabase Auth untuk mengelola reservasi, layanan, dan staff.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-[12px] text-amber-900 space-y-1">
            <p className="font-bold">Konfigurasi Supabase Diperlukan</p>
            <p>
              Salin <code className="font-mono">.env.example</code> menjadi{' '}
              <code className="font-mono">.env</code> lalu isi{' '}
              <code className="font-mono">VITE_SUPABASE_URL</code> &amp;{' '}
              <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> (atau{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>), serta jalankan{' '}
              <code className="font-mono">supabase/schema.sql</code>.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 tactile-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-serif-brand text-[15px] font-bold text-[#2D1820]">
              Kredensial Admin
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleDemoAutoFill}
              className="inline-flex items-center gap-1 rounded-full bg-[#FCE4EC] hover:bg-[#FAD2E0] border border-[#F3C6D3] px-3 py-1 text-[11px] font-bold text-[#882D49] cursor-pointer transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              <span>Demo Auto-Fill</span>
            </motion.button>
          </div>

          <div>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#2D1820] mb-1.5">
              <Mail className="w-4 h-4 text-[#882D49]" />
              <span>Email Admin</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hanslashnails.com"
              className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#2D1820] mb-1.5">
              <Lock className="w-4 h-4 text-[#882D49]" />
              <span>Password</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 focus:bg-white transition-all"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 flex items-center gap-2 text-[12px] text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            whileTap={{ scale: 0.98 }}
            className="w-full tactile-btn-primary disabled:opacity-55 text-white rounded-full py-3.5 font-serif-brand text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <span>Masuk Admin</span>
            )}
          </motion.button>
        </form>
      </div>

      <SilkBottomWave className="mt-8 opacity-90" />
    </div>
  );
}
