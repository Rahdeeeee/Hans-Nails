import React, { useMemo, useState } from 'react';
import { CalendarDays, RotateCcw } from 'lucide-react';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import { formatIndonesianDateFull, getTodayISO } from '../../utils/formatters';

export function ClosedDatesManager() {
  const { closedDates, addClosedDate, deleteClosedDate } = useSalon();
  const today = useMemo(() => getTodayISO(), []);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingDate, setDeletingDate] = useState('');
  const upcomingClosedDates = useMemo(
    () => closedDates.filter((closedDate) => closedDate.date >= today),
    [closedDates, today]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!date || !reason.trim()) {
      setError('Pilih tanggal dan isi alasan salon tutup.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await addClosedDate(date, reason);
      setDate('');
      setReason('');
    } catch (saveError) {
      setError(saveError?.message || 'Gagal menyimpan tanggal tutup.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReopen = async (closedDate) => {
    setError('');
    setDeletingDate(closedDate.date);
    try {
      await deleteClosedDate(closedDate.date);
    } catch (deleteError) {
      setError(deleteError?.message || 'Gagal membuka kembali tanggal.');
    } finally {
      setDeletingDate('');
    }
  };

  return (
    <section className="mt-5 rounded-2xl border border-[#F3C6D3] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE4EC] text-[#882D49]">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-serif-brand text-[17px] font-bold text-[#882D49]">
            Atur Tanggal Tutup / Libur Salon
          </h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#7A4B5A]">
            Tanggal yang ditambahkan tidak dapat dipilih pelanggan saat membuat atau mengajukan
            ulang booking.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.2fr_auto] sm:items-end">
        <div>
          <label className="mb-1 block text-[12px] font-semibold text-[#5C3A45]">
            Tanggal tutup
          </label>
          <CustomDatePicker
            value={date}
            onChange={setDate}
            disablePastDates
            ariaLabel="Tanggal salon tutup"
            placeholder="Pilih tanggal..."
          />
        </div>
        <div>
          <label htmlFor="closed-date-reason" className="mb-1 block text-[12px] font-semibold text-[#5C3A45]">
            Alasan / keterangan
          </label>
          <input
            id="closed-date-reason"
            type="text"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Contoh: Tutup - Hari Raya"
            maxLength={160}
            className="w-full rounded-xl border border-[#F3C6D3] bg-white px-3 py-2.5 text-[13px] text-[#2D1820] placeholder:text-[#B48A97] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/35"
          />
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-[#882D49] px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#6E223B] disabled:cursor-wait disabled:opacity-60"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Tanggal'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-5 border-t border-[#F3C6D3]/70 pt-4">
        <h3 className="text-[13px] font-bold text-[#5C3A45]">Tanggal tutup mendatang</h3>
        {upcomingClosedDates.length === 0 ? (
          <p className="mt-2 rounded-xl bg-[#FFF7FA] px-3 py-3 text-[12px] text-[#7A4B5A]">
            Belum ada tanggal tutup yang dijadwalkan.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-[#F3C6D3]/60">
            {upcomingClosedDates.map((closedDate) => (
              <li
                key={closedDate.date}
                className="flex items-center justify-between gap-3 py-3 first:pt-1"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#2D1820]">
                    {formatIndonesianDateFull(closedDate.date)}
                  </p>
                  <p className="mt-0.5 break-words text-[12px] text-[#7A4B5A]">
                    {closedDate.reason}
                  </p>
                </div>
                <button
                  type="button"
                  title="Buka kembali tanggal"
                  aria-label={`Buka kembali ${formatIndonesianDateFull(closedDate.date)}`}
                  disabled={deletingDate === closedDate.date}
                  onClick={() => handleReopen(closedDate)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#882D49] transition-colors hover:bg-[#FCE4EC] disabled:cursor-wait disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
