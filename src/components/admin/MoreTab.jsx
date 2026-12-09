import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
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
  Trash2,
  User,
  UserCog,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { supabase } from '../../lib/supabase';
import { ClosedDatesManager } from './ClosedDatesManager';

const MAX_ADMIN_AVATAR_SIZE = 2 * 1024 * 1024;
const ADMIN_AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function AdminProfileView({ onSaved }) {
  const { adminProfile, updateAdminProfile } = useSalon();
  const [fullName, setFullName] = useState(adminProfile.fullName);
  const [email, setEmail] = useState(adminProfile.email);
  const [whatsapp, setWhatsapp] = useState(adminProfile.whatsapp);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    setFullName(adminProfile.fullName);
    setEmail(adminProfile.email);
    setWhatsapp(adminProfile.whatsapp);
  }, [adminProfile.fullName, adminProfile.email, adminProfile.whatsapp]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  const clearAvatarSelection = () => {
    setAvatarFile(null);
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ADMIN_AVATAR_MIME_TYPES.includes(file.type)) {
      setFormError('Foto profil harus berformat JPG, PNG, atau WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_ADMIN_AVATAR_SIZE) {
      setFormError('Ukuran foto profil maksimal 2 MB.');
      event.target.value = '';
      return;
    }

    setFormError('');
    setAvatarFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedWhatsapp = whatsapp.trim();
    if (!trimmedName || !trimmedEmail || !trimmedWhatsapp) {
      setFormError('Nama lengkap, email, dan nomor WhatsApp wajib diisi.');
      return;
    }

    setFormError('');
    setIsSaving(true);
    try {
      const saved = await updateAdminProfile(
        {
          fullName: trimmedName,
          email: trimmedEmail,
          whatsapp: trimmedWhatsapp,
        },
        avatarFile
      );
      if (!saved) {
        setFormError('Perubahan belum tersimpan. Periksa notifikasi dan coba lagi.');
        return;
      }

      clearAvatarSelection();
      if (onSaved) onSaved();
    } catch (error) {
      setFormError(error.message || 'Gagal menyimpan profil admin.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setFormError('');
    if (!adminProfile.avatarUrl) {
      clearAvatarSelection();
      return;
    }

    setIsRemovingAvatar(true);
    try {
      const removed = await updateAdminProfile({ avatarUrl: null });
      if (!removed) {
        setFormError('Foto profil belum berhasil dihapus. Coba lagi.');
        return;
      }
      clearAvatarSelection();
    } catch (error) {
      setFormError(error.message || 'Gagal menghapus foto profil.');
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-3xl space-y-4 px-5 pb-8 pt-4 sm:px-7 lg:pt-8"
    >
      <div>
        <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Profil Admin</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Kelola informasi akun kamu.
        </p>
      </div>

      <div className="flex flex-col items-center gap-2 py-2">
        <div className="relative h-24 w-24">
          <div className="flex h-24 w-24 aspect-square items-center justify-center overflow-hidden rounded-full border-2 border-pink-200 bg-gradient-to-br from-[#DA7998] to-[#B74D70] text-white">
            {(avatarPreview || (!avatarFile && adminProfile.avatarUrl)) ? (
              <img
                src={avatarPreview || adminProfile.avatarUrl}
                alt="Foto profil admin"
                className="h-full w-full aspect-square rounded-full object-cover"
              />
            ) : (
              <CircleUserRound className="h-16 w-16 stroke-[1.5]" />
            )}
          </div>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            aria-label="Ubah Foto"
            title="Ubah Foto"
            className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#882D49] text-white shadow"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
          className="sr-only"
        />
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="text-[12px] font-semibold text-[#882D49] hover:underline"
          >
            Ubah Foto
          </button>
          {(adminProfile.avatarUrl || avatarFile) && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              disabled={isRemovingAvatar || isSaving}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-700 hover:underline disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {isRemovingAvatar ? 'Menghapus...' : 'Hapus Foto'}
            </button>
          )}
        </div>
        {avatarFile && (
          <p className="max-w-full truncate text-[11px] text-[#685B5D]">
            Foto baru: {avatarFile.name}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-center gap-2 text-[13px] font-bold text-[#882D49] mb-1.5">
          <User className="w-4 h-4" />
          <span>Nama Lengkap</span>
        </label>
        <input
          type="text"
          required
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
          required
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
          required
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#5C3A45]"
        />
      </div>

      {formError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
          {formError}
        </p>
      )}

      <motion.button
        type="submit"
        whileTap={{ scale: 0.98 }}
        disabled={isSaving || isRemovingAvatar}
        className="mt-2 w-full cursor-pointer rounded-2xl py-3.5 font-serif-brand text-[16px] font-bold text-white tactile-btn-rose disabled:cursor-wait disabled:opacity-60"
      >
        {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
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
