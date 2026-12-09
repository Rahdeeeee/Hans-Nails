import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatIndonesianDateFull, getTodayISO } from '../../utils/formatters';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function parseISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function CustomDatePicker({
  value = '',
  onChange,
  disablePastDates = false,
  closedDates = [],
  placeholder = 'Pilih tanggal...',
  ariaLabel = 'Pilih tanggal',
  clearable = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const today = getTodayISO();
  const selectedDate = useMemo(() => parseISODate(value), [value]);
  const closedDatesByDate = useMemo(
    () =>
      new Map(
        closedDates.map((closedDate) => [
          closedDate.date || closedDate.closed_date,
          closedDate.reason || '',
        ])
      ),
    [closedDates]
  );
  const [isOpen, setIsOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(selectedDate || parseISODate(today) || new Date())
  );

  useEffect(() => {
    if (selectedDate) setVisibleMonth(startOfMonth(selectedDate));
  }, [selectedDate]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(visibleMonth);
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarDays = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const toggleCalendar = () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    const anchor = containerRef.current?.getBoundingClientRect();
    setAlignRight(Boolean(anchor && anchor.right > window.innerWidth - 336));
    setOpenAbove(Boolean(anchor && anchor.bottom + 360 > window.innerHeight - 8));
    setVisibleMonth(startOfMonth(selectedDate || parseISODate(today) || new Date()));
    setIsOpen(true);
  };

  const selectDate = (isoDate) => {
    if (closedDatesByDate.has(isoDate)) return;
    onChange(isoDate);
    setIsOpen(false);
  };

  const clearDate = () => {
    onChange('');
    setVisibleMonth(startOfMonth(parseISODate(today) || new Date()));
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div
        className={`flex w-full items-center rounded-xl border bg-white transition-colors ${
          isOpen
            ? 'border-[#C85A7C] ring-2 ring-[#FCE4EC]'
            : 'border-[#F4D0DC] hover:border-[#E9AFC1] focus-within:ring-2 focus-within:ring-[#FCE4EC]'
        }`}
      >
        <button
          type="button"
          onClick={toggleCalendar}
          aria-label={selectedDate ? `${ariaLabel}: ${formatIndonesianDateFull(value)}` : ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left text-[13px] focus:outline-none"
        >
          <CalendarDays className="h-4 w-4 shrink-0 text-[#882D49]" />
          <span className={`truncate ${selectedDate ? 'text-[#22191B]' : 'text-[#9C8D8F]'}`}>
            {selectedDate ? formatIndonesianDateFull(value) : placeholder}
          </span>
        </button>
        {clearable && value && (
          <button
            type="button"
            onClick={clearDate}
            aria-label="Hapus tanggal"
            className="mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#882D49] transition-colors hover:bg-[#FCE4EC] focus:outline-none focus:ring-2 focus:ring-[#C85A7C]/40"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Kalender tanggal"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`absolute z-50 w-[320px] max-w-[calc(100vw-32px)] rounded-2xl border border-[#F4D0DC] bg-white p-4 shadow-xl ${
              openAbove ? 'bottom-full mb-2' : 'top-full mt-2'
            } ${alignRight ? 'right-0' : 'left-0'}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif-brand text-[16px] font-bold capitalize text-[#882D49]">
                {monthLabel}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
                  aria-label="Bulan sebelumnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE4EC] text-[#882D49] transition-colors hover:bg-[#F8D4E0]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
                  aria-label="Bulan berikutnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE4EC] text-[#882D49] transition-colors hover:bg-[#F8D4E0]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAYS.map((weekday) => (
                <span
                  key={weekday}
                  className="pb-2 text-[10px] font-semibold text-[#9C8D8F]"
                >
                  {weekday}
                </span>
              ))}
              {calendarDays.map((day, index) => {
                if (!day) return <span key={`blank-${index}`} aria-hidden="true" />;

                const date = new Date(year, month, day);
                const isoDate = toISODate(date);
                const isSelected = value === isoDate;
                const isToday = today === isoDate;
                const isPast = disablePastDates && isoDate < today;
                const isClosed = closedDatesByDate.has(isoDate);
                const isDisabled = isPast || isClosed;
                const closedReason = closedDatesByDate.get(isoDate);

                return (
                  <button
                    key={isoDate}
                    type="button"
                    disabled={isDisabled}
                    aria-label={
                      isClosed
                        ? `${formatIndonesianDateFull(isoDate)} tutup${closedReason ? `: ${closedReason}` : ''}`
                        : formatIndonesianDateFull(isoDate)
                    }
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    onClick={() => selectDate(isoDate)}
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-medium transition-colors ${
                      isClosed
                        ? 'cursor-not-allowed bg-rose-50 text-rose-400 line-through'
                        : isSelected
                        ? 'bg-[#882D49] text-white shadow-sm'
                        : isToday
                          ? 'bg-[#FCE4EC] text-[#882D49] ring-1 ring-[#C85A7C]/40'
                          : isPast
                            ? 'cursor-not-allowed text-gray-300'
                            : 'text-[#22191B] hover:bg-[#FFF0F5]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#F4D0DC] pt-3">
              <button
                type="button"
                onClick={clearDate}
                disabled={!value}
                className="text-[12px] font-medium text-[#685B5D] transition-colors hover:text-[#882D49] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Hapus / Reset
              </button>
              <button
                type="button"
                onClick={() => selectDate(today)}
                disabled={closedDatesByDate.has(today)}
                className="rounded-full px-3 py-1.5 text-[12px] font-bold text-[#C85A7C] transition-colors hover:bg-[#FFF0F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Hari Ini
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
