export const EYELASH_SLOTS = [
  '08.00',
  '09.30',
  '11.00',
  '12.30',
  '14.00',
  '15.30',
  '17.00',
  '18.30',
  '20.00',
  '21.30',
];

export const NAILS_SLOTS = [
  '08.00',
  '10.00',
  '12.00',
  '14.00',
  '16.00',
  '18.00',
  '20.00',
  '22.00',
];

export function getSlotsForCategory(category) {
  return category === 'Nails' ? NAILS_SLOTS : EYELASH_SLOTS;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTomorrowISO() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatRupiah(amount) {
  if (typeof amount === 'string' && isNaN(Number(amount))) return amount;
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

export function formatRupiahDot(amount) {
  const num = Number(amount) || 0;
  return 'Rp. ' + num.toLocaleString('id-ID');
}

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const BULAN_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatIndonesianDateFull(isoDate) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const dayName = HARI_ID[dt.getDay()];
  const monthName = BULAN_ID[dt.getMonth()];
  return `${dayName}, ${dt.getDate()} ${monthName} ${dt.getFullYear()}`;
}

export function formatIndonesianDateShort(isoDate) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const monthShort = BULAN_SHORT_ID[dt.getMonth()];
  return `${dt.getDate()} ${monthShort} ${dt.getFullYear()}`;
}

export function formatIndonesianDayShort(isoDate) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const dayName = HARI_ID[dt.getDay()];
  const monthShort = BULAN_SHORT_ID[dt.getMonth()];
  return `${dayName}, ${dt.getDate()} ${monthShort}, ${dt.getFullYear()}`;
}

export function computeEndTime(startTime, durationMinutes = 90) {
  if (!startTime) return '';
  const clean = startTime.replace(':', '.');
  const [hhStr, mmStr] = clean.split('.');
  const hh = parseInt(hhStr, 10);
  const mm = parseInt(mmStr || '0', 10);
  if (isNaN(hh) || isNaN(mm)) return startTime;
  const totalMin = hh * 60 + mm + durationMinutes;
  const endH = Math.floor(totalMin / 60) % 24;
  const endM = totalMin % 60;
  return `${String(endH).padStart(2, '0')}.${String(endM).padStart(2, '0')}`;
}

export function formatTimeRange(startTime, durationMinutes = 90) {
  if (!startTime) return '-';
  if (startTime.includes('-')) return startTime;
  const end = computeEndTime(startTime, durationMinutes);
  return `${startTime} - ${end}`;
}

export function normalizeWhatsAppNumber(raw) {
  const digits = String(raw || '081234567890').replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
}
