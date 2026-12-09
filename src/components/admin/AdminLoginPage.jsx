import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useSalon } from '../../context/SalonContext';

export function AdminLoginPage() {
  const { signInAdmin, isSupabaseConfigured } = useSalon();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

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
    <div className="admin-surface relative flex min-h-screen flex-col justify-center overflow-hidden py-8 sm:py-12">
      <div className="relative z-10 mx-auto w-full max-w-xl px-5 sm:px-7">
        <div className="mb-6 flex flex-col items-center text-center sm:mb-8">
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

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="tactile-card space-y-4 rounded-3xl border border-[#F4D0DC] bg-white/95 p-5 shadow-[0_14px_36px_-10px_rgba(136,45,73,0.1)] sm:p-7"
        >
          <span className="font-serif-brand text-[15px] font-bold text-[#2D1820]">
            Kredensial Admin
          </span>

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
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 pr-11 text-[13.5px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#882D49] hover:text-[#C85A7A] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#C85A7C]/40 rounded-r-xl"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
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
        </motion.form>
      </div>
    </div>
  );
}
