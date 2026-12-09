import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Clock,
  ImagePlus,
  Loader2,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import {
  formatRupiah,
  formatRupiahDot,
  getSlotsForCategory,
  getTodayISO,
} from '../../utils/formatters';

function WalkInBookingView({ onBack }) {
  const { treatments, fetchBookedSlotsForDate, createReservation, showToast } = useSalon();
  const today = useMemo(() => getTodayISO(), []);

  const [category, setCategory] = useState('Eyelash');
  const categoryTreatments = useMemo(
    () => treatments.filter((t) => t.category === category && t.active !== false),
    [treatments, category]
  );

  const [selectedId, setSelectedId] = useState(() => categoryTreatments[0]?.id || '');
  const activeTreatment =
    categoryTreatments.find((t) => t.id === selectedId) || categoryTreatments[0];

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookedSlotsForDate, setBookedSlotsForDate] = useState([]);
  const [designFile, setDesignFile] = useState(null);
  const [designPreview, setDesignPreview] = useState(null);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [slotLoadError, setSlotLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!date) return;
      try {
        const rows = await fetchBookedSlotsForDate(date);
        if (mounted) {
          setBookedSlotsForDate(rows);
          setSlotLoadError('');
        }
      } catch (error) {
        if (mounted) {
          setBookedSlotsForDate([]);
          setSlotLoadError(error?.message || 'Gagal memuat slot booking.');
        }
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [date, fetchBookedSlotsForDate]);

  const isDateSlotOccupied = (slotTime) =>
    bookedSlotsForDate.some(
      (b) => b.start_time === slotTime && b.category === category && b.status !== 'Dibatalkan'
    );

  const slots = useMemo(() => getSlotsForCategory(category), [category]);
  const isNails = category === 'Nails';
  const bannerImg = isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard;
  const minPrice = useMemo(() => {
    if (categoryTreatments.length === 0) return isNails ? 70000 : 150000;
    return Math.min(...categoryTreatments.map((t) => Number(t.price) || 0));
  }, [categoryTreatments, isNails]);

  const handleCategorySwitch = (cat) => {
    setCategory(cat);
    const list = treatments.filter((t) => t.category === cat && t.active !== false);
    setSelectedId(list[0]?.id || '');
    setSelectedSlot('');
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      setErrorMsg('Format gambar harus JPG atau PNG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran gambar maksimal 5 MB.');
      return;
    }
    setErrorMsg('');
    setDesignFile(file);
    setDesignPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeTreatment) return;
    if (customerName.trim().length < 2) {
      setErrorMsg('Nama pelanggan wajib diisi minimal 2 karakter.');
      return;
    }
    if (!date) {
      setErrorMsg('Pilih tanggal booking.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Pilih slot waktu yang tersedia.');
      return;
    }
    if (isDateSlotOccupied(selectedSlot)) {
      setErrorMsg('Slot waktu ini sudah terisi.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const created = await createReservation({
        customerName: customerName.trim(),
        phone: phone.trim(),
        category,
        treatmentId: activeTreatment.id,
        treatmentName: activeTreatment.name,
        basePrice: activeTreatment.price,
        date,
        startTime: selectedSlot,
        durationMinutes: activeTreatment.durationMinutes,
        durationLabel: activeTreatment.durationLabel?.replace('± ', '') || (isNails ? '2 jam' : '1,5 jam'),
        designFile,
        notes,
        source: 'walk-in',
      });

      showToast(`Walk-in booking ${created?.bookingCode || ''} berhasil dibuat`);
      onBack();
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal membuat walk-in booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative mx-auto w-full max-w-4xl px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8"
    >
      <div className="relative z-10 space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0">
        <div className="flex items-start justify-between gap-2 md:col-span-2">
          <div>
            <h1 className="font-serif-brand text-[24px] font-bold text-[#882D49]">
              Booking Treatment
            </h1>
            <p className="text-[12.5px] font-semibold text-[#882D49]">
              Booking di tempat • {category}
            </p>
          </div>

          <div className="flex rounded-xl bg-white border border-[#F3C6D3] p-0.5 shadow-sm">
            {['Eyelash', 'Nails'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySwitch(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold cursor-pointer transition-colors ${
                  category === cat ? 'bg-[#D96B8D] text-white' : 'text-[#882D49]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Category Banner */}
        <div className="tactile-pink-card rounded-2xl p-3 md:col-span-2">
          <div className="w-full h-[136px] rounded-xl overflow-hidden border border-[#F3C6D3] bg-white">
            <AssetImage
              src={bannerImg}
              alt={category}
              fallbackType={isNails ? 'nails' : 'eyelash'}
              wrapperClassName="w-full h-full"
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-brand text-[22px] font-bold text-[#2D1820]">
                {category}
              </h2>
              <p className="text-[11px] italic text-[#6E4452]">
                {isNails ? 'Little details, big confidence' : 'Enhance your eyes with elegance'}
              </p>
            </div>
            <div className="rounded-xl bg-[#D96B8D] px-3 py-1.5 text-center text-white">
              <p className="text-[10px]">Start From</p>
              <p className="text-[12px] font-bold">{formatRupiahDot(minPrice)}</p>
            </div>
          </div>
        </div>

        {/* Radio Types */}
        <div className="md:col-span-2">
          <h3 className="font-serif-brand text-[17px] font-bold text-[#2D1820] mb-2">
            Pilih Jenis {category}
          </h3>
          <div className="tactile-pink-card rounded-2xl overflow-hidden divide-y divide-[#F0B8CA]/70">
            {categoryTreatments.map((t) => {
              const selected = activeTreatment?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full border-2 border-[#2D1820] flex items-center justify-center">
                      {selected && <span className="w-2 h-2 rounded-full bg-[#882D49]" />}
                    </span>
                    <span className="text-[13.5px] font-medium text-[#2D1820]">{t.name}</span>
                  </div>
                  <span className="text-[12px] font-semibold text-[#882D49]">
                    {formatRupiah(t.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Customer Name & Phone */}
        <div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] mb-1">
            <User className="w-4 h-4 text-[#882D49]" />
            <span>Nama Pelanggan</span>
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Masukkan nama pelanggan..."
            className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 text-[13px] text-[#2D1820]"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] mb-1">
            <Phone className="w-4 h-4 text-[#882D49]" />
            <span>Nomor WhatsApp (Opsional)</span>
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 text-[13px] text-[#2D1820]"
          />
        </div>

        {/* Date */}
        <div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] mb-1">
            <span>Tanggal Booking</span>
          </label>
          <CustomDatePicker
            value={date}
            onChange={(newDate) => {
              setDate(newDate);
              setSelectedSlot('');
            }}
            disablePastDates
            ariaLabel="Tanggal Booking"
          />
        </div>

        {/* Time Slot Grid — booked slots marked #E9407A */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820]">
              <Clock className="w-4 h-4 text-[#882D49]" />
              <span>Waktu Booking</span>
            </label>
            <span className="text-[11px] font-medium text-[#E9407A] flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E9407A] inline-block" />
              Sudah Terisi
            </span>
          </div>
          {slotLoadError && (
            <p className="mb-2 text-[12px] text-red-700" role="alert">
              {slotLoadError}
            </p>
          )}

          <div className="tactile-pink-card rounded-2xl p-3.5 grid grid-cols-2 gap-2.5">
            {slots.map((slot) => {
              const booked = isDateSlotOccupied(slot);
              const selected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={booked}
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-xl py-2 px-3 text-[13px] font-bold border transition-all ${
                    booked
                      ? 'bg-[#E9407A] border-[#D82E68] text-white cursor-not-allowed shadow-sm'
                      : selected
                        ? 'bg-[#882D49] border-[#882D49] text-white shadow cursor-pointer'
                        : 'bg-white border-[#D6B1BE] text-[#2D1820] hover:border-[#882D49] cursor-pointer'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload Design */}
        <div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] mb-1">
            <ImagePlus className="w-4 h-4 text-[#882D49]" />
            <span>Upload Design (Opsional)</span>
          </label>
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={handleFile}
            className="hidden"
          />
          {!designPreview ? (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full rounded-xl bg-[#FCE9F0] border border-dashed border-[#D89FB1] py-3.5 flex flex-col items-center gap-1 text-[12px] text-[#5C3A45] cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 text-[#882D49]" />
              <span>Upload Gambar (JPG/PNG)</span>
            </button>
          ) : (
            <div className="tactile-card rounded-xl p-2 flex items-center justify-between gap-2">
              <img
                src={designPreview}
                alt="Preview"
                className="w-12 h-12 rounded-lg object-cover border border-[#F3C6D3]"
              />
              <span className="text-[12px] font-medium text-[#2D1820] flex-1">
                Gambar desain siap diunggah
              </span>
              <button
                type="button"
                onClick={() => {
                  setDesignFile(null);
                  setDesignPreview(null);
                }}
                className="p-1.5 text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] mb-1">
            <MessageSquare className="w-4 h-4 text-[#882D49]" />
            <span>Catatan Tambahan (Opsional)</span>
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tuliskan permintaan desain jika ada..."
            className="w-full rounded-xl bg-[#FCE9F0] border border-[#F3C6D3] px-3.5 py-2.5 text-[13px] text-[#2D1820]"
          />
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 flex items-center gap-2 text-[12px] text-red-700 md:col-span-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="pt-1 flex gap-2.5 md:col-span-2">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 tactile-card rounded-2xl py-3 text-[13.5px] font-semibold text-[#882D49] cursor-pointer"
          >
            Batal
          </button>
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.98 }}
            className="flex-[2] tactile-btn-rose disabled:opacity-65 text-white rounded-2xl py-3 font-serif-brand text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{isSubmitting ? 'Menyimpan...' : 'Booking'}</span>
          </motion.button>
        </div>
      </div>
    </form>
  );
}

export function TreatmentsTab({ mode, onChangeMode }) {
  const { treatments, addTreatment, updateTreatment, deleteTreatment } = useSalon();
  const [activeCategory, setActiveCategory] = useState('Eyelash');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Eyelash');
  const [formPrice, setFormPrice] = useState('150000');
  const [formDuration, setFormDuration] = useState('± 1,5 jam');
  const [formActive, setFormActive] = useState(true);

  const eyelashCount = treatments.filter((t) => t.category === 'Eyelash').length;
  const nailsCount = treatments.filter((t) => t.category === 'Nails').length;
  const visibleList = treatments.filter((t) => t.category === activeCategory);

  const openAddModal = () => {
    setEditingItem(null);
    setFormName('');
    setFormCategory(activeCategory);
    setFormPrice(activeCategory === 'Nails' ? '120000' : '150000');
    setFormDuration(activeCategory === 'Nails' ? '± 2 jam' : '± 1,5 jam');
    setFormActive(true);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormDuration(item.durationLabel || '± 1,5 jam');
    setFormActive(item.active !== false);
    setModalOpen(true);
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const isNails = formCategory === 'Nails';
    const payload = {
      name: formName.trim(),
      category: formCategory,
      price: Number(formPrice) || 100000,
      durationLabel: formDuration,
      durationMinutes: isNails ? 120 : 90,
      active: formActive,
      image: isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard,
    };
    if (editingItem) {
      updateTreatment(editingItem.id, payload);
    } else {
      addTreatment(payload);
    }
    setActiveCategory(formCategory);
    setModalOpen(false);
  };

  if (mode === 'walkin') {
    return <WalkInBookingView onBack={() => onChangeMode('list')} />;
  }

  return (
    <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="relative z-10">
        <div>
          <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Treatment</h1>
          <p className="text-[12.5px] font-semibold text-[#882D49]">
            Kelola data treatment Eyelash dan Nails.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center justify-end gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={openAddModal}
            className="tactile-card rounded-2xl px-3.5 py-2 flex items-center gap-1.5 text-[12.5px] font-bold text-[#882D49] hover:bg-[#FCE4EC]/70 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Treatment</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onChangeMode('walkin')}
            className="tactile-btn-rose text-white rounded-2xl px-4 py-2 flex items-center gap-1.5 font-serif-brand text-[14px] font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Booking</span>
          </motion.button>
        </div>

        {/* Category Switcher Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveCategory('Eyelash')}
            className={`rounded-2xl py-2.5 font-serif-brand text-[15px] font-bold transition-all cursor-pointer ${
              activeCategory === 'Eyelash'
                ? 'tactile-btn-rose text-white'
                : 'tactile-card text-[#882D49]'
            }`}
          >
            Eyelash ({eyelashCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('Nails')}
            className={`rounded-2xl py-2.5 font-serif-brand text-[15px] font-bold transition-all cursor-pointer ${
              activeCategory === 'Nails'
                ? 'tactile-btn-rose text-white'
                : 'tactile-card text-[#882D49]'
            }`}
          >
            Nails ({nailsCount})
          </button>
        </div>

        {/* Treatment Cards */}
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleList.map((item) => {
            const isNails = item.category === 'Nails';
            return (
              <div
                key={item.id}
                className="tactile-card rounded-2xl p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[74px] h-[54px] shrink-0 rounded-xl overflow-hidden border border-[#F3C6D3]">
                    <AssetImage
                      src={item.image}
                      alt={item.name}
                      fallbackType={isNails ? 'nails' : 'eyelash'}
                      wrapperClassName="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif-brand text-[16px] font-bold text-[#2D1820] truncate">
                      {item.name}
                    </h3>
                    <p className="text-[12.5px] font-bold text-[#882D49]">
                      Start From {formatRupiah(item.price)}
                    </p>
                    <p className="text-[11.5px] text-[#7A4B5A]">{item.durationLabel}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className={`rounded-lg px-3 py-0.5 text-[11px] font-bold ${
                      item.active !== false
                        ? 'bg-[#C8E6C9] text-[#2E7D32]'
                        : 'bg-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {item.active !== false ? 'Aktif' : 'Nonaktif'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      aria-label={`Edit ${item.name}`}
                      className="p-1.5 rounded-lg text-[#6E223B] hover:bg-[#FCE4EC] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add/Edit Treatment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveModal}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[360px] overflow-y-auto rounded-2xl border border-[#F4D0DC] bg-white p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-brand text-[18px] font-bold text-[#882D49]">
                {editingItem ? 'Edit Treatment' : 'Tambah Treatment'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#882D49] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#5C3A45]">Nama Layanan</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Contoh: Mega Volume Eyelash"
                className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Kategori</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
                >
                  <option value="Eyelash">Eyelash</option>
                  <option value="Nails">Nails</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Harga (Rp)</label>
                <input
                  type="number"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 items-end">
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Durasi</label>
                <input
                  type="text"
                  value={formDuration}
                  onChange={(e) => setFormDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
                />
              </div>
              <label className="flex items-center gap-2 py-2 text-[13px] font-semibold text-[#2D1820] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="accent-[#882D49]"
                />
                <span>Status Aktif</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full tactile-btn-primary text-white rounded-xl py-2.5 font-serif-brand text-[15px] font-bold cursor-pointer"
            >
              Simpan
            </button>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-[330px] overflow-y-auto rounded-2xl border border-[#F4D0DC] bg-white p-5 shadow-2xl text-center">
            <h3 className="font-serif-brand text-[18px] font-bold text-[#882D49]">
              Hapus Treatment?
            </h3>
            <p className="mt-1.5 text-[12.5px] text-[#5C3A45]">
              Layanan ini akan dihapus dari katalog pilihan pelanggan.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 tactile-card rounded-xl py-2 text-[13px] font-semibold text-[#882D49] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTreatment(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 rounded-xl bg-[#C62828] text-white py-2 text-[13px] font-semibold cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
