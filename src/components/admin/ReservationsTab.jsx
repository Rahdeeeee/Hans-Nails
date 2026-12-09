import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Phone,
  Search,
  Trash2,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import {
  formatIndonesianDateFull,
  formatIndonesianDateShort,
  formatRupiah,
  formatTimeRange,
  getSlotsForCategory,
} from '../../utils/formatters';

function ReservationDetailView({ reservation, onEdit, onBack, onRequestDelete }) {
  const { confirmReservationPrice, rejectReservation, updateReservationStatus } = useSalon();
  const [isDesignLightboxOpen, setIsDesignLightboxOpen] = useState(false);
  const [priceValue, setPriceValue] = useState(
    String(reservation?.finalPrice ?? reservation?.basePrice ?? '')
  );
  const [adminNotes, setAdminNotes] = useState(reservation?.adminNotes || '');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState(reservation?.rejectionReason || '');
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionError, setRejectionError] = useState('');
  const [isPublishingPrice, setIsPublishingPrice] = useState(false);
  const [priceError, setPriceError] = useState('');
  const rejectionReasonChips = [
    'Slot jam tersebut sudah penuh',
    'Terapis berhalangan di jam ini',
    'Salon tutup di tanggal tersebut',
    'Desain membutuhkan durasi lebih lama',
  ];

  useEffect(() => {
    if (!reservation) return;
    setPriceValue(String(reservation.finalPrice ?? reservation.basePrice));
    setAdminNotes(reservation.adminNotes || '');
  }, [reservation?.id, reservation?.finalPrice, reservation?.basePrice, reservation?.adminNotes]);

  useEffect(() => {
    setRejectionReason(reservation?.rejectionReason || '');
  }, [reservation?.id, reservation?.rejectionReason]);

  useEffect(() => {
    if (!isDesignLightboxOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsDesignLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDesignLightboxOpen]);

  if (!reservation) return null;

  const formattedDate = formatIndonesianDateFull(reservation.date);
  const formattedTime = formatTimeRange(reservation.startTime, reservation.durationMinutes);

  const handlePublishPrice = async () => {
    const finalPrice = Number(priceValue);
    if (!priceValue.trim() || !Number.isSafeInteger(finalPrice) || finalPrice < 0) {
      setPriceError('Masukkan harga akhir berupa angka bulat nol atau lebih.');
      return;
    }

    setPriceError('');
    setIsPublishingPrice(true);
    try {
      await confirmReservationPrice(reservation.id, finalPrice, adminNotes);
    } catch (error) {
      setPriceError(error?.message || 'Gagal menerbitkan harga akhir.');
    } finally {
      setIsPublishingPrice(false);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();
    if (!rejectionReason.trim()) {
      setRejectionError('Isi alasan penolakan dan saran jam/tanggal pengganti.');
      return;
    }

    setRejectionError('');
    setIsRejecting(true);
    try {
      await rejectReservation(reservation.id, rejectionReason);
      setIsRejectModalOpen(false);
    } catch (error) {
      setRejectionError(error?.message || 'Gagal mengirim penolakan.');
    } finally {
      setIsRejecting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Pelanggan</h1>
          <p className="text-[12.5px] font-semibold text-[#882D49]">
            Kelola data pelanggan • {reservation.bookingCode}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={onEdit}
          className="tactile-btn-rose text-white rounded-xl px-4 py-1.5 text-[13px] font-serif-brand font-semibold cursor-pointer"
        >
          Edit
        </motion.button>
      </div>

      {/* Customer Profile Card */}
      <div className="mt-4 tactile-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-[#FCE4EC] to-[#F4AFC7] border border-[#F3C6D3] flex items-center justify-center text-[#882D49] font-serif-brand font-bold text-[18px]">
            {reservation.customerName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-serif-brand text-[16px] font-bold text-[#2D1820] truncate">
              {reservation.customerName}
            </p>
            <p className="mt-0.5 text-[12.5px] text-[#5C3A45] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#882D49]" />
              <span>{reservation.phone || '-'}</span>
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
            reservation.status === 'Menunggu' ||
            reservation.status === 'Menunggu Konfirmasi Harga'
              ? 'bg-[#FDE68A] text-[#92400E]'
              : reservation.status === 'Dikonfirmasi'
                ? 'bg-[#C8E6C9] text-[#2E7D32]'
                : reservation.status === 'Ditolak'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-[#E2E8F0] text-[#475569]'
          }`}
        >
          {reservation.status}
        </span>
      </div>

      {/* Booking Details Card */}
      <div className="mt-4 tactile-pink-card rounded-2xl overflow-hidden divide-y divide-[#F0B8CA]/75">
        <div className="px-4 py-3 flex items-center text-[13px]">
          <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
            <Heart className="w-4 h-4 text-[#882D49] fill-[#882D49]" />
            <span>Treatment</span>
          </div>
          <span className="font-semibold text-[#2D1820]">: {reservation.treatmentName}</span>
        </div>

        <div className="px-4 py-3 flex items-center text-[13px]">
          <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
            <Wallet className="w-4 h-4 text-[#882D49]" />
            <span>Harga Pokok</span>
          </div>
          <span className="italic text-[#2D1820]">
            : {formatRupiah(reservation.basePrice)}
          </span>
        </div>

        {reservation.finalPrice !== null && reservation.finalPrice !== undefined && (
          <div className="px-4 py-3 flex items-center text-[13px]">
            <div className="w-[106px] shrink-0 flex items-center gap-2 font-semibold text-[#5C3A45]">
              <Wallet className="w-4 h-4 text-[#882D49]" />
              <span>Harga Akhir</span>
            </div>
            <span className="font-bold text-[#882D49]">
              : {formatRupiah(reservation.finalPrice)}
            </span>
          </div>
        )}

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
          <span className="text-[#2D1820]">: {reservation.durationLabel}</span>
        </div>
      </div>

      {/* Notes & Design Image */}
      {(reservation.notes || reservation.designImage) && (
        <div className="mt-4 tactile-card rounded-2xl p-3.5 space-y-2.5">
          {reservation.notes && (
            <div>
              <p className="text-[11.5px] font-semibold text-[#882D49]">Catatan Pelanggan</p>
              <p className="text-[12.5px] text-[#2D1820] mt-0.5">{reservation.notes}</p>
            </div>
          )}
          {reservation.designImage && (
            <div>
              <p className="text-[11.5px] font-semibold text-[#882D49] mb-1.5">
                Referensi Desain
              </p>
              <button
                type="button"
                onClick={() => setIsDesignLightboxOpen(true)}
                aria-label="Perbesar referensi desain pelanggan"
                className="block w-full cursor-zoom-in overflow-hidden rounded-xl border border-[#F3C6D3]"
              >
                <img
                  src={reservation.designImage}
                  alt="Referensi desain pelanggan"
                  className="w-full max-h-64 object-contain bg-white"
                />
              </button>
            </div>
          )}
        </div>
      )}

      {isDesignLightboxOpen && reservation.designImage && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau referensi desain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsDesignLightboxOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={() => setIsDesignLightboxOpen(false)}
            aria-label="Tutup pratinjau gambar"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={reservation.designImage}
            alt="Referensi desain pelanggan ukuran penuh"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
          />
        </motion.div>
      )}

      {reservation.rejectionReason && (
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <p className="text-xs font-bold text-rose-700">Alasan penolakan / saran jadwal</p>
          <p className="mt-1 text-sm text-[#2D1820]">{reservation.rejectionReason}</p>
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-[#F3C6D3] bg-white p-4 space-y-3">
        <div>
          <h2 className="font-serif-brand text-[16px] font-bold text-[#882D49]">
            Konfirmasi Harga Akhir
          </h2>
          <p className="mt-1 text-[11.5px] text-[#5C3A45]">
            Harga Pokok sebagai referensi: {formatRupiah(reservation.basePrice)}
          </p>
        </div>
        <div>
          <label
            htmlFor="final-price"
            className="mb-1 block text-[12px] font-semibold text-[#5C3A45]"
          >
            Input Harga Akhir (Rp)
          </label>
          <input
            id="final-price"
            type="number"
            min="0"
            step="1"
            value={priceValue}
            onChange={(event) => setPriceValue(event.target.value)}
            className="w-full rounded-xl border border-[#F3C6D3] bg-white px-3 py-2.5 text-[14px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/35"
          />
        </div>
        <div>
          <label
            htmlFor="admin-price-notes"
            className="mb-1 block text-[12px] font-semibold text-[#5C3A45]"
          >
            Catatan Harga / Promo untuk Customer
          </label>
          <textarea
            id="admin-price-notes"
            rows="2"
            value={adminNotes}
            onChange={(event) => setAdminNotes(event.target.value)}
            placeholder="Contoh: Sudah termasuk nail art 3D + promo"
            className="w-full resize-y rounded-xl border border-[#F3C6D3] bg-white px-3 py-2.5 text-[13px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/35"
          />
        </div>
        {priceError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-700">
            {priceError}
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <motion.button
            type="button"
            disabled={isPublishingPrice || isRejecting}
            whileTap={{ scale: 0.98 }}
            onClick={handlePublishPrice}
            className="w-full rounded-2xl bg-[#882D49] px-4 py-3.5 font-serif-brand text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#6E223B] disabled:cursor-wait disabled:opacity-60"
          >
            {isPublishingPrice ? 'Menerbitkan Harga...' : 'Konfirmasi & Terbitkan Harga'}
          </motion.button>
          <button
            type="button"
            disabled={isPublishingPrice || isRejecting}
            onClick={() => {
              setRejectionError('');
              setIsRejectModalOpen(true);
            }}
            className="w-full rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3.5 font-serif-brand text-[14px] font-bold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-wait disabled:opacity-60"
          >
            Tolak / Minta Ganti Jadwal
          </button>
        </div>
      </div>

      {isRejectModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rejection-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => !isRejecting && setIsRejectModalOpen(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/45 p-4"
        >
          <motion.form
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onSubmit={handleReject}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#F3C6D3] bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="rejection-dialog-title"
                  className="font-serif-brand text-[18px] font-bold text-[#882D49]"
                >
                  Tolak / Minta Ganti Jadwal
                </h2>
                <p className="mt-1 text-[12px] text-[#7A4B5A]">
                  Pelanggan akan menerima alasan ini pada halaman status booking.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog penolakan"
                disabled={isRejecting}
                onClick={() => setIsRejectModalOpen(false)}
                className="rounded-full p-1.5 text-[#882D49] hover:bg-[#FCE4EC] disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {rejectionReasonChips.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectionReason(reason)}
                  className={`rounded-full border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                    rejectionReason === reason
                      ? 'border-rose-300 bg-rose-100 text-rose-800'
                      : 'border-rose-200 bg-white text-[#7A4B5A] hover:bg-rose-50'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <label
              htmlFor="booking-rejection-reason"
              className="mt-4 mb-1 block text-[12px] font-semibold text-[#5C3A45]"
            >
              Alasan Penolakan & Saran Jam/Tanggal Pengganti
            </label>
            <textarea
              id="booking-rejection-reason"
              rows="4"
              required
              maxLength={500}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Contoh: Mohon maaf, slot jam 14.00 penuh. Silakan pilih jam 16.00 atau tanggal lain ya kak."
              className="w-full resize-y rounded-xl border border-[#F3C6D3] bg-white px-3 py-2.5 text-[13px] text-[#2D1820] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/35"
            />
            {rejectionError && (
              <p role="alert" className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
                {rejectionError}
              </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isRejecting}
                onClick={() => setIsRejectModalOpen(false)}
                className="rounded-xl border border-[#F3C6D3] px-3 py-2.5 text-[12px] font-semibold text-[#882D49] hover:bg-[#FFF7FA] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isRejecting}
                className="rounded-xl bg-rose-600 px-3 py-2.5 text-[12px] font-bold text-white hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
              >
                {isRejecting ? 'Mengirim...' : 'Kirim Penolakan & Opsi Ganti Jadwal'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}

      {/* Primary Status Action */}
      <div className="mt-6 space-y-2.5">
        {reservation.status === 'Dikonfirmasi' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98, y: 1 }}
            onClick={() => updateReservationStatus(reservation.id, 'Selesai')}
            className="w-full tactile-btn-primary text-white rounded-2xl py-3.5 px-6 font-serif-brand text-[16px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Tandai Selesai</span>
          </motion.button>
        )}

        <button
          type="button"
          onClick={() => onRequestDelete(reservation)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white py-3 text-[13px] font-semibold text-rose-700 transition-colors hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" />
          Hapus Reservasi
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-2xl tactile-card py-2.5 text-[13px] font-semibold text-[#882D49] hover:bg-[#FCE4EC]/60 cursor-pointer"
        >
          Kembali ke Daftar Reservasi
        </button>
      </div>
    </div>
  );
}

function ReservationDeleteDialog({ reservation, isDeleting, error, onCancel, onConfirm }) {
  return (
    <AnimatePresence>
      {reservation && (
        <motion.div
          key="delete-reservation-dialog"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isDeleting && onCancel()}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-reservation-title"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-5 shadow-2xl"
          >
            <h2
              id="delete-reservation-title"
              className="font-serif-brand text-lg font-bold text-rose-800"
            >
              Hapus Reservasi?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C3A45]">
              Yakin ingin menghapus reservasi{' '}
              <span className="font-bold text-[#2D1820]">
                {reservation.bookingCode || reservation.id}
              </span>{' '}
              secara permanen? Data yang dihapus tidak dapat dikembalikan.
            </p>
            {reservation.status === 'Selesai' && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[12px] font-medium text-amber-800">
                Reservasi selesai ini akan dihapus dari total pendapatan dan statistik dashboard.
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
                {error}
              </p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={isDeleting}
                className="rounded-xl border border-[#F3C6D3] px-3 py-2.5 text-[12px] font-semibold text-[#882D49] hover:bg-[#FFF7FA] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2.5 text-[12px] font-bold text-white hover:bg-rose-800 disabled:cursor-wait disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                {isDeleting ? 'Menghapus...' : 'Hapus Permanen'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ReservationEditView({ reservation, onDone }) {
  const { treatments, updateReservation } = useSalon();
  const [treatmentName, setTreatmentName] = useState(reservation.treatmentName);
  const [category, setCategory] = useState(reservation.category);
  const [priceValue, setPriceValue] = useState(
    reservation.finalPrice !== null && reservation.finalPrice !== undefined
      ? String(reservation.finalPrice)
      : String(reservation.basePrice)
  );
  const [date, setDate] = useState(reservation.date);
  const [startTime, setStartTime] = useState(reservation.startTime);
  const [status, setStatus] = useState(reservation.status);
  const [notes, setNotes] = useState(reservation.notes || '');

  const slots = getSlotsForCategory(category);

  const handleTreatmentSelect = (name) => {
    setTreatmentName(name);
    const match = treatments.find((t) => t.name === name);
    if (match) {
      setCategory(match.category);
      setPriceValue(String(match.price));
      const newSlots = getSlotsForCategory(match.category);
      if (!newSlots.includes(startTime)) setStartTime(newSlots[0]);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const numericPrice = Number(priceValue) || reservation.basePrice;
    const isNails = category === 'Nails';
    updateReservation(reservation.id, {
      category,
      treatmentName,
      basePrice: numericPrice,
      finalPrice: reservation.finalPrice,
      customPriceLabel: reservation.customPriceLabel,
      adminNotes: reservation.adminNotes,
      date,
      startTime,
      durationMinutes: isNails ? 120 : 90,
      durationLabel: isNails ? '2 jam' : '1,5 jam',
      status,
      notes,
    });
    onDone();
  };

  return (
    <form onSubmit={handleSave} className="mx-auto w-full max-w-3xl px-5 pt-4 pb-8 space-y-4 sm:px-7 lg:pt-8">
      <div className="rounded-xl tactile-btn-rose py-2 px-4 text-center text-white font-serif-brand text-[16px] font-bold">
        Edit
      </div>

      {/* Customer Info */}
      <div className="tactile-card rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-[#FCE4EC] to-[#F4AFC7] border border-[#F3C6D3] flex items-center justify-center text-[#882D49] font-serif-brand font-bold">
          {reservation.customerName.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-serif-brand text-[16px] font-bold text-[#2D1820]">
            {reservation.customerName}
          </p>
          <p className="text-[12px] text-[#5C3A45] flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-[#882D49]" />
            <span>{reservation.phone || '-'}</span>
          </p>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="tactile-pink-card rounded-2xl p-4 space-y-3">
        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Treatment</label>
          <select
            value={treatments.some((t) => t.name === treatmentName) ? treatmentName : '__custom'}
            onChange={(e) => {
              if (e.target.value !== '__custom') handleTreatmentSelect(e.target.value);
            }}
            className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px] text-[#2D1820]"
          >
            {treatments.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name} ({formatRupiah(t.price)})
              </option>
            ))}
            {!treatments.some((t) => t.name === treatmentName) && (
              <option value="__custom">{treatmentName}</option>
            )}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[12px] font-semibold text-[#5C3A45]">Harga Pokok (Rp)</label>
          </div>
          <input
            type="number"
            value={priceValue}
            onChange={(e) => setPriceValue(e.target.value)}
            className="w-full rounded-xl bg-white disabled:opacity-50 border border-[#F3C6D3] px-3 py-2 text-[13px] text-[#2D1820]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Tanggal</label>
            <CustomDatePicker
              value={date}
              onChange={setDate}
              ariaLabel="Tanggal reservasi"
            />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Waktu</label>
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl bg-white border border-[#F3C6D3] px-2.5 py-2 text-[12.5px] text-[#2D1820]"
            >
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px] text-[#2D1820]"
          >
            <option value="Menunggu Konfirmasi Harga">Menunggu Konfirmasi Harga</option>
            <option value="Menunggu">Menunggu</option>
            {status === 'Ditolak' && <option value="Ditolak">Ditolak</option>}
            <option
              value="Dikonfirmasi"
              disabled={reservation.finalPrice === null || reservation.finalPrice === undefined}
            >
              Dikonfirmasi
            </option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        <div>
          <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Catatan</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tambahkan catatan..."
            className="w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px] text-[#2D1820]"
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98, y: 1 }}
          className="w-full tactile-btn-primary text-white rounded-2xl py-3.5 font-serif-brand text-[17px] font-bold cursor-pointer"
        >
          Simpan
        </motion.button>
        <button
          type="button"
          onClick={onDone}
          className="w-full tactile-card rounded-2xl py-2.5 text-[13px] font-semibold text-[#882D49] cursor-pointer"
        >
          Batal
        </button>
      </div>
    </form>
  );
}

export function ReservationsTab({
  selectedReservationId,
  onSelectReservation,
  initialStatusFilter = 'Semua',
  mode,
  onChangeMode,
  onOpenClosedDates,
}) {
  const { reservations, deleteReservation } = useSalon();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [reservationToDelete, setReservationToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  React.useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  const activeReservation = useMemo(
    () =>
      reservations.find(
        (r) => r.id === selectedReservationId || r.bookingCode === selectedReservationId
      ) || null,
    [reservations, selectedReservationId]
  );

  const requestDelete = (reservation) => {
    setDeleteError('');
    setReservationToDelete(reservation);
  };

  const confirmDelete = async () => {
    if (!reservationToDelete) return;

    setDeleteError('');
    setIsDeleting(true);
    try {
      await deleteReservation(reservationToDelete);
      if (
        String(selectedReservationId) === String(reservationToDelete.id) ||
        selectedReservationId === reservationToDelete.bookingCode
      ) {
        onSelectReservation(null);
        onChangeMode('list');
      }
      setReservationToDelete(null);
    } catch (error) {
      setDeleteError(error?.message || 'Gagal menghapus reservasi.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      const matchQuery =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        (r.bookingCode || '').toLowerCase().includes(q) ||
        r.treatmentName.toLowerCase().includes(q);
      const matchDate = !dateFilter || r.date === dateFilter;
      const matchStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Menunggu Semua' &&
          (r.status === 'Menunggu' || r.status === 'Menunggu Konfirmasi Harga')) ||
        r.status === statusFilter;
      return matchQuery && matchDate && matchStatus;
    });
  }, [reservations, search, dateFilter, statusFilter]);

  if (activeReservation && mode === 'detail') {
    return (
      <>
        <ReservationDetailView
          reservation={activeReservation}
          onEdit={() => onChangeMode('edit')}
          onBack={() => onSelectReservation(null)}
          onRequestDelete={requestDelete}
        />
        <ReservationDeleteDialog
          reservation={reservationToDelete}
          isDeleting={isDeleting}
          error={deleteError}
          onCancel={() => !isDeleting && setReservationToDelete(null)}
          onConfirm={confirmDelete}
        />
      </>
    );
  }

  if (activeReservation && mode === 'edit') {
    return (
      <ReservationEditView
        reservation={activeReservation}
        onDone={() => onChangeMode('detail')}
      />
    );
  }

  return (
    <>
      <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Reservasi</h1>
          <button
            type="button"
            onClick={onOpenClosedDates}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C6D3] bg-white px-3 py-2 text-[11px] font-bold text-[#882D49] transition-colors hover:bg-[#FFF7FA] sm:text-[12px]"
          >
            <Calendar className="h-4 w-4" />
            <span>Atur Tanggal Tutup</span>
          </button>
          </div>

        {/* Search Input */}
        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-[#882D49] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pelanggan atau ID..."
            className="w-full rounded-2xl bg-white border border-[#F3C6D3] pl-10 pr-4 py-2.5 text-[13px] text-[#2D1820] placeholder:text-[#B48A97] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/35 shadow-sm"
          />
        </div>

        {/* Filters */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <CustomDatePicker
              value={dateFilter}
              onChange={setDateFilter}
              ariaLabel="Filter tanggal"
              placeholder="Semua tanggal"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="tactile-card rounded-xl px-3 py-2 text-[12.5px] font-semibold text-[#2D1820] focus:outline-none cursor-pointer"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu Semua">Menunggu (Semua)</option>
            <option value="Menunggu Konfirmasi Harga">Menunggu Konfirmasi Harga</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Dikonfirmasi">Dikonfirmasi</option>
            <option value="Ditolak">Ditolak</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>

        {/* Reservation List */}
        <div className="mt-4 space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
          {filtered.length === 0 ? (
            <div className="tactile-card rounded-2xl p-6 text-center text-[13px] text-[#7A4B5A] md:col-span-2">
              Tidak ada reservasi yang cocok dengan filter saat ini.
            </div>
          ) : (
            filtered.slice(0, 20).map((res) => {
              const badgeClass =
                res.status === 'Menunggu' || res.status === 'Menunggu Konfirmasi Harga'
                  ? 'bg-[#FDE68A] text-[#92400E]'
                  : res.status === 'Dikonfirmasi'
                    ? 'bg-[#C8E6C9] text-[#2E7D32]'
                    : res.status === 'Ditolak'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-[#E2E8F0] text-[#475569]';

              return (
                <motion.div
                  key={res.id}
                  className="w-full rounded-2xl p-3.5 tactile-card transition-colors hover:border-[#DF9EB3]"
                >
                  <div className="flex items-start gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        onSelectReservation(res.id);
                        onChangeMode('detail');
                      }}
                      aria-label={`Buka reservasi ${res.bookingCode}`}
                      className="block min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-serif-brand text-[16px] font-bold text-[#882D49]">
                            {res.bookingCode}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#2D1820]">
                            <User className="h-3.5 w-3.5 shrink-0 text-[#882D49]" />
                            <span className="truncate">{res.customerName}</span>
                          </p>
                          <p className="mt-0.5 truncate text-[12px] text-[#5C3A45]">
                            {res.treatmentName}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span
                            className={`max-w-[120px] rounded-full px-2.5 py-1 text-center text-[10px] font-bold leading-tight sm:max-w-none sm:px-3 sm:text-[11px] ${badgeClass}`}
                          >
                            {res.status}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[#882D49]" />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#F3C6D3]/60 pt-2.5 text-[12px] font-semibold text-[#2D1820]">
                        <span className="flex items-center gap-1.5">
                          <CalendarCheck2 className="h-3.5 w-3.5 text-[#882D49]" />
                          {formatIndonesianDateShort(res.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#882D49]" />
                          {formatTimeRange(res.startTime, res.durationMinutes)}
                        </span>
                      </div>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => requestDelete(res)}
                      aria-label={`Hapus reservasi ${res.bookingCode}`}
                      title="Hapus reservasi"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-rose-700 transition-colors hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
          {filtered.length > 20 && (
            <p className="text-center text-[11.5px] text-[#7A4B5A] py-1 md:col-span-2">
              Menampilkan 20 dari {filtered.length} reservasi. Gunakan pencarian atau filter tanggal untuk mempersempit hasil.
            </p>
          )}
        </div>
      </div>
      </div>
      <ReservationDeleteDialog
        reservation={reservationToDelete}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => !isDeleting && setReservationToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
