import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  CircleUserRound,
  Info,
  Lock,
  LogOut,
  Mail,
  Phone,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  UserCog,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { ADMIN_WHATSAPP_NUMBER } from '../../config/constants';
import { supabase } from '../../lib/supabase';
import { ClosedDatesManager } from './ClosedDatesManager';

function AdminProfileView({ onSaved }) {
  const { adminProfile, updateAdminProfile } = useSalon();
  const [fullName, setFullName] = useState(adminProfile.fullName);
  const [email, setEmail] = useState(adminProfile.email);
  const [whatsapp, setWhatsapp] = useState(adminProfile.whatsapp);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateAdminProfile({
      fullName: fullName.trim() || 'Admin Hans Lash & Nails',
      email: email.trim() || 'admin@hanslashnails.com',
      whatsapp: whatsapp.trim() || ADMIN_WHATSAPP_NUMBER,
    });
    if (onSaved) onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl px-5 pt-4 pb-8 space-y-4 sm:px-7 lg:pt-8">
      <div>
        <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Profil Admin</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Kelola informasi akun kamu.
        </p>
      </div>

      <div className="flex justify-center py-2">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#DA7998] to-[#B74D70] flex items-center justify-center text-white shadow-md border-4 border-white">
          <CircleUserRound className="w-16 h-16 stroke-[1.5]" />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-[13px] font-bold text-[#882D49] mb-1.5">
          <User className="w-4 h-4" />
          <span>Nama Lengkap</span>
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#5C3A45]"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-[13px] font-bold text-[#882D49] mb-1.5">
          <Mail className="w-4 h-4" />
          <span>Email</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#5C3A45]"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-[13px] font-bold text-[#882D49] mb-1.5">
          <Phone className="w-4 h-4" />
          <span>Nomor WhatsApp</span>
        </label>
        <input
          type="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#5C3A45]"
        />
      </div>

      <motion.button
        type="submit"
        whileTap={{ scale: 0.98 }}
        className="mt-2 w-full tactile-btn-rose text-white rounded-2xl py-3.5 font-serif-brand text-[16px] font-bold cursor-pointer"
      >
        Simpan Perubahan
      </motion.button>
    </form>
  );
}

function ChangePasswordView({ onBack }) {
  const { showToast } = useSalon();
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (supabase) {
        const { error: authErr } = await supabase.auth.updateUser({ password: newPass });
        if (authErr) throw authErr;
      }
      showToast('Password admin berhasil diperbarui');
      onBack();
    } catch (err) {
      setError(err?.message || 'Gagal memperbarui password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl px-5 pt-4 pb-8 space-y-4 sm:px-7 lg:pt-8">
      <div>
        <h1 className="font-serif-brand text-[24px] font-bold text-[#882D49]">Ubah Password</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Perbarui keamanan akun admin Hans Lash &amp; Nails.
        </p>
      </div>

      <div className="tactile-card rounded-2xl p-4 space-y-3">
        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45]">Password Baru</label>
          <input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Minimal 6 karakter"
            className="mt-1 w-full rounded-xl bg-[#FDF2F5] border border-[#F3C6D3] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45]">
            Konfirmasi Password Baru
          </label>
          <input
            type="password"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            placeholder="Ulangi password baru"
            className="mt-1 w-full rounded-xl bg-[#FDF2F5] border border-[#F3C6D3] px-3 py-2 text-[13px]"
          />
        </div>
        {error && <p className="text-[12px] text-red-600 font-medium">{error}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full tactile-btn-rose disabled:opacity-65 text-white rounded-2xl py-3 font-serif-brand text-[16px] font-bold cursor-pointer"
      >
        {loading ? 'Menyimpan...' : 'Simpan Password'}
      </button>
    </form>
  );
}

function SettingsView() {
  const { adminProfile, updateAdminProfile, refreshAllData, showToast } = useSalon();
  const [promoText, setPromoText] = useState(adminProfile.promoText);
  const [isPromoActive, setIsPromoActive] = useState(adminProfile.isPromoActive !== false);
  const [autoConfirm, setAutoConfirm] = useState(adminProfile.autoConfirmWalkIn);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-4 pb-8 space-y-4 sm:px-7 lg:pt-8">
      <div>
        <h1 className="font-serif-brand text-[24px] font-bold text-[#882D49]">Pengaturan</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Kustomisasi promo beranda &amp; preferensi operasional salon.
        </p>
      </div>

      <div className="tactile-card rounded-2xl p-4 space-y-3.5">
        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45]">
            Teks Banner Promo (Beranda)
          </label>
          <input
            type="text"
            value={promoText}
            onChange={(e) => setPromoText(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[#FDF2F5] border border-[#F3C6D3] px-3 py-2 text-[13px]"
          />
        </div>

        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <div>
            <p className="text-[13px] font-semibold text-[#2D1820]">Tampilkan Banner Promo</p>
            <p className="text-[11px] text-[#7A4B5A]">
              Aktifkan kartu Special Offer di halaman beranda pelanggan
            </p>
          </div>
          <input
            type="checkbox"
            checked={isPromoActive}
            onChange={(e) => setIsPromoActive(e.target.checked)}
            className="w-4 h-4 accent-[#882D49]"
          />
        </label>

        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <div>
            <p className="text-[13px] font-semibold text-[#2D1820]">
              Konfirmasi Otomatis Walk-In
            </p>
            <p className="text-[11px] text-[#7A4B5A]">
              Booking di tempat langsung berstatus Dikonfirmasi
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoConfirm}
            onChange={(e) => setAutoConfirm(e.target.checked)}
            className="w-4 h-4 accent-[#882D49]"
          />
        </label>

        <button
          type="button"
          onClick={() =>
            updateAdminProfile({
              promoText,
              isPromoActive,
              autoConfirmWalkIn: autoConfirm,
            })
          }
          className="w-full tactile-btn-rose text-white rounded-xl py-2.5 font-serif-brand text-[15px] font-bold cursor-pointer"
        >
          Simpan Pengaturan
        </button>
      </div>

      <div className="tactile-pink-card rounded-2xl p-4">
        <p className="text-[13px] font-bold text-[#882D49]">Sinkronisasi Database</p>
        <p className="text-[11.5px] text-[#5C3A45] mt-0.5">
          Muat ulang seluruh data reservasi, layanan, dan staff terbaru dari Supabase.
        </p>
        <button
          type="button"
          onClick={async () => {
            await refreshAllData();
            showToast('Data berhasil disinkronkan dengan Supabase');
          }}
          className="mt-3 w-full tactile-card rounded-xl py-2 px-3 flex items-center justify-center gap-2 text-[12.5px] font-bold text-[#882D49] hover:bg-white cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Sinkronkan Ulang</span>
        </button>
      </div>
    </div>
  );
}

function AboutAppView() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-4 pb-8 space-y-4 sm:px-7 lg:pt-8">
      <div>
        <h1 className="font-serif-brand text-[24px] font-bold text-[#882D49]">
          Tentang Aplikasi
        </h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Hans Lash &amp; Nails Management Suite
        </p>
      </div>

      <div className="tactile-card rounded-2xl p-4 space-y-2.5 text-[13px] text-[#4A2E37]">
        <div className="flex items-center gap-2 text-[#882D49] font-serif-brand text-[16px] font-bold">
          <Sparkles className="w-5 h-5" />
          <span>Hans Lash &amp; Nails v2.0</span>
        </div>
        <p className="leading-relaxed">
          Platform reservasi pelanggan dan operasional salon terintegrasi secara real-time dengan
          penyimpanan lokal, deteksi bentrok slot otomatis, dan konfirmasi WhatsApp instan.
        </p>
        <div className="pt-2 border-t border-[#F3C6D3] text-[12px] text-[#7A4B5A] space-y-1">
          <p>Kategori Layanan: Eyelash &amp; Nails Studio</p>
          <p>Jam Operasional: 08.00 – 22.00 WITA</p>
        </div>
      </div>
    </div>
  );
}

export function MoreTab({ subView, onChangeSubView, onLogout }) {
  if (subView === 'profile') {
    return <AdminProfileView onSaved={() => onChangeSubView('menu')} />;
  }
  if (subView === 'password') {
    return <ChangePasswordView onBack={() => onChangeSubView('menu')} />;
  }
  if (subView === 'settings') {
    return <SettingsView />;
  }
  if (subView === 'about') {
    return <AboutAppView />;
  }

  const menuItems = [
    { id: 'profile', label: 'Profil Admin', Icon: UserCog },
    { id: 'password', label: 'Ubah Password', Icon: Lock },
    { id: 'settings', label: 'Pengaturan', Icon: Settings },
    { id: 'about', label: 'Tentang Aplikasi', Icon: Info },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Lainnya</h1>
      <p className="text-[12.5px] font-semibold text-[#882D49]">Menu Tambahan Untuk admin</p>

      {/* Menu Card */}
      <div className="mt-5 tactile-card rounded-2xl overflow-hidden divide-y divide-[#F3C6D3]/80">
        {menuItems.map(({ id, label, Icon }) => (
          <motion.button
            key={id}
            type="button"
            whileTap={{ scale: 0.99 }}
            onClick={() => onChangeSubView(id)}
            className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#FCE4EC]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#9D3B5B]/15 text-[#882D49] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <span className="font-serif-brand text-[16px] font-bold text-[#2D1820]">
                {label}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#882D49]" />
          </motion.button>
        ))}
      </div>

      <ClosedDatesManager />

      {/* LogOut Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={onLogout}
        className="mt-5 w-full tactile-card hover:bg-[#FCE4EC]/60 rounded-2xl py-3.5 px-4 flex items-center justify-center gap-2.5 text-[#882D49] font-serif-brand text-[17px] font-bold cursor-pointer"
      >
        <LogOut className="w-5 h-5" />
        <span>LogOut</span>
      </motion.button>
    </div>
  );
}
