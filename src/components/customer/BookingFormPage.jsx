import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Clock,
  Heart,
  ImagePlus,
  Loader2,
  MessageSquare,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AssetImage } from '../common/AssetImage';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import { ASSET_IMAGES } from '../../data/initialData';
import {
  formatIndonesianDateFull,
  formatRupiah,
  getSlotsForCategory,
  getTodayISO,
} from '../../utils/formatters';

export function BookingFormPage({ treatment, onBack, onSuccess }) {
  const { closedDates, treatments, fetchBookedSlotsForDate, createCustomerBooking } = useSalon();
  const reduceMotion = useReducedMotion();
  const today = useMemo(() => getTodayISO(), []);
  const slots = useMemo(() => getSlotsForCategory(treatment.category), [treatment.category]);
  const closedDateSet = useMemo(
    () => new Set(closedDates.map((closedDate) => closedDate.date)),
    [closedDates]
  );
  const upcomingClosedDates = useMemo(
    () =>
      closedDates
        .filter((closedDate) => closedDate.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [closedDates, today]
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedAddOnIds, setSelectedAddOnIds] = useState([]);
  const [date, setDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookedSlotsForDate, setBookedSlotsForDate] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [designFile, setDesignFile] = useState(null);
  const [designPreview, setDesignPreview] = useState(null);
  const [designFileName, setDesignFileName] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const bookingAddOns = useMemo(
    () =>
      treatments.filter(
        (item) =>
          item.category === treatment.category &&
          item.active !== false &&
          /(remove|retouch)/i.test(item.name || '')
      ),
    [treatments, treatment.category]
  );

  useEffect(() => {
    if (!closedDateSet.has(date)) return;

    const [year, month, day] = date.split('-').map(Number);
    const candidate = new Date(year, month - 1, day);
    for (let offset = 0; offset < 366; offset += 1) {
      const isoDate = [
        candidate.getFullYear(),
        String(candidate.getMonth() + 1).padStart(2, '0'),
        String(candidate.getDate()).padStart(2, '0'),
      ].join('-');
      if (!closedDateSet.has(isoDate)) {
        setDate(isoDate);
        setSelectedSlot('');
        return;
      }
      candidate.setDate(candidate.getDate() + 1);
    }
  }, [closedDateSet, date]);

  // Query Supabase for occupied slots whenever booking_date changes
  useEffect(() => {
    let active = true;
    async function loadSlots() {
      if (!date) return;
      if (closedDateSet.has(date)) {
        setBookedSlotsForDate([]);
        setLoadingSlots(false);
        return;
      }
      setLoadingSlots(true);
      try {
        const rows = await fetchBookedSlotsForDate(date);
        if (active) setBookedSlotsForDate(rows);
      } catch (error) {
        if (active) {
          setBookedSlotsForDate([]);
          setErrorMsg(error?.message || 'Gagal memuat slot booking.');
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [closedDateSet, date, fetchBookedSlotsForDate]);

  const isDateSlotOccupied = (slotTime) =>
    bookedSlotsForDate.some(
      (b) =>
        b.start_time === slotTime &&
        b.category === treatment.category &&
        b.status !== 'Dibatalkan' &&
        b.status !== 'Ditolak'
    );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Format gambar harus JPG, JPEG, atau PNG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran gambar maksimal 5 MB.');
      return;
    }

    setErrorMsg('');
    setDesignFile(file);
    setDesignFileName(file.name);
    setDesignPreview(URL.createObjectURL(file));
  };

  const handleDateChange = (newDate) => {
    setDate(newDate);
    setSelectedSlot('');
  };

  const toggleEyelashStyle = (style) => {
    const styleNote = `${style} (Gratis)`;
    setNotes((currentNotes) => {
      const currentParts = currentNotes
        .split(' • ')
        .map((part) => part.trim())
        .filter(Boolean);
      if (currentParts.includes(styleNote)) {
        return currentParts.filter((part) => part !== styleNote).join(' • ');
      }
      return [...currentParts, styleNote].join(' • ');
    });
  };

  const toggleAddOn = (addOnId) => {
    setSelectedAddOnIds((currentIds) =>
      currentIds.includes(addOnId)
        ? currentIds.filter((id) => id !== addOnId)
        : [...currentIds, addOnId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setErrorMsg('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Nomor WhatsApp wajib diisi.');
      return;
    }
    if (!date || date < today) {
      setErrorMsg('Pilih tanggal booking yang valid (tidak boleh tanggal lewat).');
      return;
    }
    if (closedDateSet.has(date)) {
      setErrorMsg('Tanggal tutup / libur. Silakan pilih tanggal lain.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Silakan pilih salah satu waktu booking yang tersedia.');
      return;
    }
    if (isDateSlotOccupied(selectedSlot)) {
      setErrorMsg('Maaf, slot waktu ini baru saja terisi. Silakan pilih jam lain.');
      setSelectedSlot('');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const created = await createCustomerBooking({
        customerName: customerName.trim(),
        phone: phone.trim(),
        category: treatment.category,
        treatmentId: treatment.id,
        treatmentIds: [treatment.id, ...selectedAddOnIds],
        treatmentName: treatment.name,
        basePrice: treatment.price,
        date,
        startTime: selectedSlot,
        durationMinutes: treatment.durationMinutes,
        durationLabel: treatment.durationLabel?.replace('± ', '') || '1,5 jam',
        designFile,
        notes,
      });

      try {
        confetti({
          particleCount: 75,
          spread: 68,
          origin: { y: 0.65 },
          colors: ['#882D49', '#E9407A', '#F48FB1', '#FDE68A', '#FCE4EC'],
        });
      } catch {
        // Ignore confetti errors
      }

      onSuccess(created);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan booking ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isNails = treatment.category === 'Nails';
  const fallbackThumb = isNails ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard;

  return (
    <div className="customer-surface relative min-h-screen pb-14 overflow-hidden">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#F4D0DC] bg-white/90 px-5 py-3.5 backdrop-blur-md sm:px-7 lg:px-8">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onBack}
          aria-label="Kembali ke Pilih Treatment"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4D0DC] bg-white text-[#22191B] transition-colors hover:bg-[#FFF8FA]"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <h1 className="font-serif-brand text-[18px] font-bold text-[#2D1820]">Book Treatment</h1>
        <div className="w-9" />
      </header>

      <motion.form
        onSubmit={handleSubmit}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 mx-auto w-full px-5 pt-5 pb-8 space-y-4 sm:px-7 md:grid md:max-w-3xl md:grid-cols-2 md:gap-x-5 md:gap-y-4 md:space-y-0 lg:max-w-5xl lg:px-8 lg:pt-8"
      >
        <div className="md:col-span-2">
          <h2 className="font-serif-brand text-[25px] font-semibold leading-tight text-[#882D49]">
            Booking Form
          </h2>
          <p className="mt-0.5 text-[13px] font-medium text-[#882D49]/90 flex items-center gap-1.5">
            <span>Fill the details below to continue your booking</span>
            <Heart className="w-3.5 h-3.5 text-[#882D49] fill-[#F48FB1]/40 shrink-0" />
          </p>
        </div>

        {/* Selected Treatment Card */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: reduceMotion ? 0 : 0.06 }}
          className="rounded-2xl border border-[#F4D0DC] bg-[#FFF8FA] p-3 flex items-center justify-between gap-3 shadow-[0_8px_24px_-6px_rgba(136,45,73,0.06)] md:col-span-2 md:p-4"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-[74px] h-[52px] shrink-0 rounded-xl overflow-hidden border border-[#F3C6D3] bg-white">
              <AssetImage
                src={treatment.image || fallbackThumb}
                alt={treatment.name}
                fallbackType={isNails ? 'nails' : 'eyelash'}
                wrapperClassName="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold text-[#2D1820] truncate">
                {treatment.name}
              </p>
              <p className="text-[12px] font-semibold text-[#882D49]">
                Mulai {formatRupiah(treatment.price)} • {treatment.durationLabel}
              </p>
              {treatment.retention && treatment.retention.trim() !== '-' && (
                <span className="mt-1 inline-flex rounded-full bg-[#FCE4EC] px-2 py-0.5 text-[10px] font-semibold text-[#882D49]">
                  Tahan {treatment.retention}
                </span>
              )}
              {treatment.description && (
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#685B5D]">
                  {treatment.description}
                </p>
              )}
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            title="Ubah pilihan treatment"
            aria-label="Batalkan treatment terpilih"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#882D49] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {bookingAddOns.length > 0 && (
          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-[13px] font-semibold text-[#2D1820]">
              Tambahan Remove / Retouch (Opsional)
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {bookingAddOns.map((addOn) => {
                const isSelected = selectedAddOnIds.includes(addOn.id);
                return (
                  <label
                    key={addOn.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? 'border-[#882D49] bg-[#FFF8FA]'
                        : 'border-[#F4D0DC] bg-white hover:bg-[#FFF8FA]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleAddOn(addOn.id)}
                      className="mt-0.5 h-4 w-4 accent-[#882D49]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[#2D1820]">
                          {addOn.name}
                        </span>
                        <span className="shrink-0 text-[11px] font-bold text-[#882D49]">
                          + {formatRupiah(addOn.price)}
                        </span>
                      </span>
                      {addOn.description && (
                        <span className="mt-1 block text-[11px] leading-relaxed text-[#685B5D]">
                          {addOn.description}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Nama */}
        <div>
          <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820] mb-1.5">
            <User className="w-4 h-4 text-[#882D49]" />
            <span>
              Nama <span className="text-[#E9407A]">*</span>
            </span>
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Masukkan nama kamu..."
            className="w-full rounded-xl border border-[#F4D0DC] bg-white px-3.5 py-2.5 text-[13.5px] text-[#22191B] placeholder:text-[#9C8D8F] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 tactile-pill"
          />
        </div>

        {/* Nomor WhatsApp */}
        <div>
          <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820] mb-1.5">
            <Phone className="w-4 h-4 text-[#882D49]" />
            <span>
              Nomor WhatsApp <span className="text-[#E9407A]">*</span>
            </span>
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contoh: 08xxxxxxxxxx"
            className="w-full rounded-xl border border-[#F4D0DC] bg-white px-3.5 py-2.5 text-[13.5px] text-[#22191B] placeholder:text-[#9C8D8F] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 tactile-pill"
          />
        </div>

        {/* Tanggal Booking */}
        <div>
          <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820] mb-1.5">
            <span>
              Tanggal Booking <span className="text-[#E9407A]">*</span>
            </span>
          </label>
          <CustomDatePicker
            value={date}
            onChange={handleDateChange}
            disablePastDates
            closedDates={upcomingClosedDates}
            ariaLabel="Tanggal Booking"
            placeholder="Pilih tanggal booking..."
          />
          {upcomingClosedDates.length > 0 && (
            <div className="mt-2 rounded-xl border border-rose-100 bg-rose-50/80 px-3 py-2.5 text-[11px] text-rose-800">
              <p className="font-bold">Tanggal tutup / libur</p>
              <ul className="mt-1 space-y-0.5">
                {upcomingClosedDates.map((closedDate) => (
                  <li key={closedDate.date}>
                    {formatIndonesianDateFull(closedDate.date)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Waktu Booking */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820]">
              <Clock className="w-4 h-4 text-[#882D49]" />
              <span>
                Waktu Booking <span className="text-[#E9407A]">*</span>
              </span>
            </label>
            <span className="text-[11px] text-[#7A4B5A] flex items-center gap-1.5">
              {loadingSlots ? (
                <Loader2 className="w-3 h-3 animate-spin text-[#882D49]" />
              ) : (
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#E9407A]" />
              )}
              <span>{loadingSlots ? 'Memeriksa slot...' : 'Terisi'}</span>
            </span>
          </div>

          <div className="tactile-pink-card rounded-2xl p-3.5 grid grid-cols-2 gap-2.5">
            {slots.map((slot) => {
              const booked = isDateSlotOccupied(slot);
              const isSelected = selectedSlot === slot;
              return (
                <motion.button
                  key={slot}
                  type="button"
                  disabled={booked}
                  whileTap={booked || reduceMotion ? undefined : { scale: 0.96 }}
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-full py-2.5 px-3 text-[13.5px] font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                    booked
                      ? 'bg-[#E9407A]/15 border-[#E9407A]/45 text-[#E9407A] line-through cursor-not-allowed opacity-75'
                      : isSelected
                        ? 'bg-[#882D49] border-[#882D49] text-white shadow-md cursor-pointer'
                        : 'bg-white border-[#D6B1BE] text-[#2D1820] hover:border-[#882D49] cursor-pointer tactile-pill'
                  }`}
                >
                  <span>{slot}</span>
                  {booked && (
                    <span className="no-underline text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#E9407A] text-white">
                      Penuh
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Upload Design (Opsional) */}
        <div>
          <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820] mb-1.5">
            <ImagePlus className="w-4 h-4 text-[#882D49]" />
            <span>Upload Design (Opsional)</span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={handleFileChange}
            className="hidden"
          />
          {!designPreview ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-xl bg-[#FCE9F0] border border-dashed border-[#D89FB1] hover:border-[#882D49] py-4 px-4 flex flex-col items-center justify-center gap-1 text-[#5C3A45] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-6 h-6 text-[#882D49]" />
              <span className="text-[12px] font-medium">Upload Gambar (JPG/PNG)</span>
              <span className="text-[10.5px] text-[#8E6573]">Maksimal 5 MB</span>
            </button>
          ) : (
            <div className="tactile-card rounded-xl p-2.5 flex items-center gap-3">
              <img
                src={designPreview}
                alt="Referensi Design"
                className="w-16 h-16 rounded-lg object-cover border border-[#F3C6D3]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-semibold text-[#2D1820] truncate">
                  {designFileName || 'Referensi Design'}
                </p>
                <p className="text-[11px] text-[#882D49]">Siap diunggah ke Storage</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDesignFile(null);
                  setDesignPreview(null);
                  setDesignFileName('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Hapus gambar referensi"
                className="p-2 rounded-lg text-[#C62828] hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Catatan Tambahan (Opsional) */}
        <div>
          {treatment.category === 'Eyelash' && (
            <div className="mb-3">
              <p className="mb-1.5 text-[12px] font-semibold text-[#5C3A45]">
                Pilih style (opsional, gratis)
              </p>
              <div className="flex flex-wrap gap-2">
                {['Cat Eye', 'Open Eye'].map((style) => {
                  const styleNote = `${style} (Gratis)`;
                  const isSelected = notes.split(' • ').includes(styleNote);
                  return (
                    <button
                      key={style}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleEyelashStyle(style)}
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? 'border-[#882D49] bg-[#882D49] text-white'
                          : 'border-[#E8B8C6] bg-white text-[#882D49] hover:bg-[#FFF8FA]'
                      }`}
                    >
                      {style} (Gratis)
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <label className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2D1820] mb-1.5">
            <MessageSquare className="w-4 h-4 text-[#882D49]" />
            <span>Catatan Tambahan (Opsional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tuliskan permintaan desain jika ada..."
            className="w-full resize-y rounded-xl border border-[#F4D0DC] bg-white px-3.5 py-2.5 text-[13.5px] text-[#22191B] placeholder:text-[#9C8D8F] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40 tactile-pill"
          />
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] font-medium text-red-700 md:col-span-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit CTA */}
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileTap={{ scale: 0.98, y: 1 }}
          className="mt-2 w-full tactile-btn-primary disabled:opacity-70 text-white rounded-full py-3.5 px-6 flex items-center justify-center gap-3 font-serif-brand text-[16.5px] font-semibold cursor-pointer md:col-span-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Menyimpan Booking...</span>
            </>
          ) : (
            <>
              <span>Melakukan Booking</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>
      </motion.form>

    </div>
  );
}
