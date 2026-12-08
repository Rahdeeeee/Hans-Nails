import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Phone,
  Search,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { SilkTopWave } from '../common/SilkWaves';
import { useSalon } from '../../context/SalonContext';
import {
  formatIndonesianDateFull,
  formatIndonesianDateShort,
  formatRupiah,
  formatTimeRange,
  getSlotsForCategory,
} from '../../utils/formatters';

function ReservationDetailView({ reservation, onEdit, onBack }) {
  const { updateReservationStatus } = useSalon();

  if (!reservation) return null;

  const formattedDate = formatIndonesianDateFull(reservation.date);
  const formattedTime = formatTimeRange(reservation.startTime, reservation.durationMinutes);
  const priceDisplay = reservation.customPriceLabel
    ? reservation.customPriceLabel
    : formatRupiah(reservation.finalPrice ?? reservation.basePrice);

  return (
    <div className="px-5 pt-4 pb-8">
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
              <span>{reservation.phone || '081234567890'}</span>
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
            reservation.status === 'Menunggu'
              ? 'bg-[#FDE68A] text-[#92400E]'
              : reservation.status === 'Dikonfirmasi'
                ? 'bg-[#C8E6C9] text-[#2E7D32]'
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
            <span>Harga</span>
          </div>
          <span className="italic text-[#2D1820]">: {priceDisplay}</span>
        </div>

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
              <img
                src={reservation.designImage}
                alt="Referensi desain pelanggan"
                className="w-full max-h-48 object-cover rounded-xl border border-[#F3C6D3]"
              />
            </div>
          )}
        </div>
      )}

      {/* Primary Status Action */}
      <div className="mt-6 space-y-2.5">
        {reservation.status === 'Menunggu' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98, y: 1 }}
            onClick={() => updateReservationStatus(reservation.id, 'Dikonfirmasi')}
            className="w-full rounded-2xl bg-[#BCE3B7] hover:bg-[#AEDBA8] border border-[#8FC688] py-3.5 px-6 font-serif-brand text-[18px] font-bold text-[#1B4318] shadow-sm cursor-pointer transition-colors"
          >
            Konfirmasi
          </motion.button>
        )}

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
          onClick={onBack}
          className="w-full rounded-2xl tactile-card py-2.5 text-[13px] font-semibold text-[#882D49] hover:bg-[#FCE4EC]/60 cursor-pointer"
        >
          Kembali ke Daftar Reservasi
        </button>
      </div>
    </div>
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
  const [useCustomPrice, setUseCustomPrice] = useState(Boolean(reservation.customPriceLabel));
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
      finalPrice: useCustomPrice ? null : numericPrice,
      customPriceLabel: useCustomPrice ? 'Menyesuaikan request design' : null,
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
    <form onSubmit={handleSave} className="px-5 pt-4 pb-8 space-y-4">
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
            <span>{reservation.phone || '081234567890'}</span>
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
            <label className="text-[12px] font-semibold text-[#5C3A45]">Harga Final (Rp)</label>
            <label className="flex items-center gap-1.5 text-[11px] text-[#882D49] cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomPrice}
                onChange={(e) => setUseCustomPrice(e.target.checked)}
                className="accent-[#882D49]"
              />
              <span>Sesuaikan request</span>
            </label>
          </div>
          <input
            type="number"
            disabled={useCustomPrice}
            value={priceValue}
            onChange={(e) => setPriceValue(e.target.value)}
            className="w-full rounded-xl bg-white disabled:opacity-50 border border-[#F3C6D3] px-3 py-2 text-[13px] text-[#2D1820]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[12px] font-semibold text-[#5C3A45] block mb-1">Tanggal</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-white border border-[#F3C6D3] px-2.5 py-2 text-[12.5px] text-[#2D1820]"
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
            <option value="Menunggu">Menunggu</option>
            <option value="Dikonfirmasi">Dikonfirmasi</option>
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
}) {
  const { reservations } = useSalon();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      const matchQuery =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        (r.bookingCode || '').toLowerCase().includes(q) ||
        r.treatmentName.toLowerCase().includes(q);
      const matchDate = !dateFilter || r.date === dateFilter;
      const matchStatus = statusFilter === 'Semua' || r.status === statusFilter;
      return matchQuery && matchDate && matchStatus;
    });
  }, [reservations, search, dateFilter, statusFilter]);

  if (activeReservation && mode === 'detail') {
    return (
      <ReservationDetailView
        reservation={activeReservation}
        onEdit={() => onChangeMode('edit')}
        onBack={() => onSelectReservation(null)}
      />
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
    <div className="relative px-5 pt-4 pb-6 overflow-hidden">
      <SilkTopWave className="absolute top-6 left-0 right-0 z-0 opacity-65" />

      <div className="relative z-10">
        <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Reservasi</h1>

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
          <div className="relative tactile-card rounded-xl px-3 py-2 flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-[#882D49] shrink-0" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter tanggal"
              className="w-full bg-transparent text-[12px] font-semibold text-[#2D1820] focus:outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                aria-label="Hapus filter tanggal"
                className="text-[#882D49] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="tactile-card rounded-xl px-3 py-2 text-[12.5px] font-semibold text-[#2D1820] focus:outline-none cursor-pointer"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Dikonfirmasi">Dikonfirmasi</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        {/* Reservation List */}
        <div className="mt-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="tactile-card rounded-2xl p-6 text-center text-[13px] text-[#7A4B5A]">
              Tidak ada reservasi yang cocok dengan filter saat ini.
            </div>
          ) : (
            filtered.slice(0, 20).map((res) => {
              const badgeClass =
                res.status === 'Menunggu'
                  ? 'bg-[#FDE68A] text-[#92400E]'
                  : res.status === 'Dikonfirmasi'
                    ? 'bg-[#C8E6C9] text-[#2E7D32]'
                    : 'bg-[#E2E8F0] text-[#475569]';

              return (
                <motion.button
                  key={res.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    onSelectReservation(res.id);
                    onChangeMode('detail');
                  }}
                  className="w-full text-left tactile-card rounded-2xl p-3.5 hover:border-[#DF9EB3] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-serif-brand text-[16px] font-bold text-[#882D49]">
                        {res.bookingCode}
                      </p>
                      <p className="text-[13px] font-semibold text-[#2D1820] flex items-center gap-1.5 mt-0.5">
                        <User className="w-3.5 h-3.5 text-[#882D49]" />
                        <span>{res.customerName}</span>
                      </p>
                      <p className="text-[12px] text-[#5C3A45] mt-0.5">{res.treatmentName}</p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${badgeClass}`}
                      >
                        {res.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#882D49]" />
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F3C6D3]/60 flex items-center justify-between text-[12px] font-semibold text-[#2D1820]">
                    <span className="flex items-center gap-1.5">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-[#882D49]" />
                      {formatIndonesianDateShort(res.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#882D49]" />
                      {formatTimeRange(res.startTime, res.durationMinutes)}
                    </span>
                  </div>
                </motion.button>
              );
            })
          )}
          {filtered.length > 20 && (
            <p className="text-center text-[11.5px] text-[#7A4B5A] py-1">
              Menampilkan 20 dari {filtered.length} reservasi. Gunakan pencarian atau filter tanggal untuk mempersempit hasil.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
