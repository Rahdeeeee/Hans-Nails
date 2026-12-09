import { getTodayISO, getTomorrowISO } from '../utils/formatters';
import { ADMIN_WHATSAPP_NUMBER } from '../config/constants';

export const ASSET_IMAGES = {
  eyelashHero: '/images/Logo-transparent.webp',
  eyelashCard: '/images/eyelash-open.webp',
  nailsCard: '/images/nails-art.webp',
  salonInterior: '/images/salon-interior.webp',
};

export const INITIAL_TREATMENTS = [
  {
    id: 'trt-eye-1',
    category: 'Eyelash',
    name: 'Classic Eyelash',
    price: 150000,
    durationLabel: '± 1,5 jam',
    durationMinutes: 90,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.eyelashCard,
    description: 'Satu helai ekstensi per bulu mata asli untuk tampilan natural elegan.',
  },
  {
    id: 'trt-eye-2',
    category: 'Eyelash',
    name: 'Volume Eyelash',
    price: 200000,
    durationLabel: '± 1,5 jam',
    durationMinutes: 90,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.eyelashHero,
    description: 'Teknik fan lembut yang memberikan efek penuh, fluffy, dan glamor.',
  },
  {
    id: 'trt-eye-3',
    category: 'Eyelash',
    name: 'Hybrid Eyelash',
    price: 180000,
    durationLabel: '± 1,5 jam',
    durationMinutes: 90,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.eyelashCard,
    description: 'Perpaduan Classic dan Volume untuk dimensi wispy yang memikat.',
  },
  {
    id: 'trt-nail-1',
    category: 'Nails',
    name: 'Nails Polish',
    price: 70000,
    durationLabel: '± 2 jam',
    durationMinutes: 120,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.nailsCard,
    description: 'Perawatan kuku rapi dengan warna kuteks pilihan yang bersih dan berkilau.',
  },
  {
    id: 'trt-nail-2',
    category: 'Nails',
    name: 'Nails Gel',
    price: 120000,
    durationLabel: '± 2 jam',
    durationMinutes: 120,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.nailsCard,
    description: 'Pewarnaan gel tahan lama dengan kilau kaca lembut anti mudah terkelupas.',
  },
  {
    id: 'trt-nail-3',
    category: 'Nails',
    name: 'Nails Art',
    price: 150000,
    durationLabel: '± 2 jam',
    durationMinutes: 120,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.nailsCard,
    description: 'Desain custom nail art estetis dengan detail mutiara, pita, atau ombre.',
  },
  {
    id: 'trt-nail-4',
    category: 'Nails',
    name: 'Gel Extension',
    price: 200000,
    durationLabel: '± 2 jam',
    durationMinutes: 120,
    retention: '± 3 - 4 minggu',
    active: true,
    image: ASSET_IMAGES.nailsCard,
    description: 'Ekstensi kuku gel ringan dengan bentuk almond, oval, atau ballerina.',
  },
];

export const INITIAL_STAFF = [
  {
    id: 'stf-1',
    name: 'Gita',
    phone: '087654895544',
    specialty: 'Eyelash Specialist',
    active: true,
    avatarBg: '#FCE4EC',
  },
  {
    id: 'stf-2',
    name: 'Ayu',
    phone: '081234567854',
    specialty: 'Senior Nail Artist',
    active: true,
    avatarBg: '#FADADD',
  },
  {
    id: 'stf-3',
    name: 'Rara',
    phone: '081234567865',
    specialty: 'Nail Art & Extension',
    active: true,
    avatarBg: '#F9D8E4',
  },
  {
    id: 'stf-4',
    name: 'Sena',
    phone: '081234563487',
    specialty: 'Lash & Brow Stylist',
    active: true,
    avatarBg: '#FBE5EE',
  },
];

export function buildInitialSchedules() {
  const today = getTodayISO();
  const tomorrow = getTomorrowISO();
  return [
    {
      id: 'sch-1',
      staffId: 'stf-1',
      staffName: 'Gita',
      type: 'Jadwal Kerja',
      date: today,
      startTime: '08.00',
      endTime: '17.30',
      active: true,
      note: 'Shift Pagi - Sore',
    },
    {
      id: 'sch-2',
      staffId: 'stf-2',
      staffName: 'Ayu',
      type: 'Jadwal Kerja',
      date: today,
      startTime: '09.30',
      endTime: '17.30',
      active: true,
      note: 'Shift Regular Nails',
    },
    {
      id: 'sch-3',
      staffId: 'stf-3',
      staffName: 'Rara',
      type: 'Jadwal Kerja',
      date: today,
      startTime: '08.00',
      endTime: '17.00',
      active: true,
      note: 'Shift Pagi Nail Art',
    },
    {
      id: 'sch-4',
      staffId: 'stf-4',
      staffName: 'Sena',
      type: 'Jadwal Kerja',
      date: today,
      startTime: '09.30',
      endTime: '17.30',
      active: true,
      note: 'Shift Regular Lash',
    },
    {
      id: 'sch-5',
      staffId: 'stf-4',
      staffName: 'Sena',
      type: 'Hari Libur',
      date: tomorrow,
      startTime: '08.00',
      endTime: '22.00',
      active: true,
      note: 'Cuti Mingguan',
    },
  ];
}

export const INITIAL_TODAY_ASSIGNMENTS = [
  {
    id: 'asn-1',
    timeRange: '08.00 - 09.30',
    staffName: 'Gita',
    treatmentName: 'Classic Eyelash',
  },
  {
    id: 'asn-2',
    timeRange: '09.30 - 11.00',
    staffName: 'Ayu',
    treatmentName: 'Nails Gel',
  },
  {
    id: 'asn-3',
    timeRange: '11.00 - 13.00',
    staffName: 'Rara',
    treatmentName: 'Nails Art',
  },
  {
    id: 'asn-4',
    timeRange: '13.00 - 14.30',
    staffName: 'Shella',
    treatmentName: 'Volume Eyelash',
  },
];

const EXTRA_NAMES = [
  'Nadia Putri',
  'Kadek Wulandari',
  'Sinta Maharani',
  'Luh Ariani',
  'Cinta Permata',
  'Ni Made Ratna',
  'Bella Kusuma',
  'Tasya Pratiwi',
  'Devi Anggraini',
  'Aurel Wijaya',
  'Mei Ling',
  'Sari Dewi',
  'Kirana Larasati',
  'Vania Oktavia',
  'Nisa Rahma',
  'Tiara Anjani',
  'Gek Mirah',
  'Dina Kartika',
  'Yulia Santoso',
  'Melati Puspita',
];

export function buildInitialReservations() {
  const today = getTodayISO();
  const tomorrow = getTomorrowISO();

  // Top 4 featured reservations matching PRD & mockups (plus pre-booked slots on today & tomorrow)
  const featured = [
    {
      id: 'RVS-056',
      customerName: 'Putu Sari',
      phone: '081234567891',
      category: 'Eyelash',
      treatmentName: 'Classic Eyelash',
      basePrice: 150000,
      customPriceLabel: 'Menyesuaikan request design',
      finalPrice: null,
      date: today,
      startTime: '09.30',
      durationMinutes: 90,
      durationLabel: '1,5 jam',
      status: 'Menunggu',
      designImage: null,
      notes: 'Request natural curl dan lembut di sudut luar mata.',
      source: 'Online',
      createdAt: Date.now() - 1000 * 60 * 15,
    },
    {
      id: 'RVS-055',
      customerName: 'Ayu Lestari',
      phone: '081298765432',
      category: 'Nails',
      treatmentName: 'Nails Art, Nails Gel',
      basePrice: 270000,
      customPriceLabel: null,
      finalPrice: 270000,
      date: today,
      startTime: '10.00',
      durationMinutes: 120,
      durationLabel: '2 jam',
      status: 'Dikonfirmasi',
      designImage: null,
      notes: 'Soft blush pink ombre dengan aksen pita kecil.',
      source: 'Online',
      createdAt: Date.now() - 1000 * 60 * 60,
    },
    {
      id: 'RVS-054',
      customerName: 'Dewa Intan',
      phone: '081345678901',
      category: 'Eyelash',
      treatmentName: 'Volume Eyelash',
      basePrice: 200000,
      customPriceLabel: null,
      finalPrice: 200000,
      date: today,
      startTime: '14.00',
      durationMinutes: 90,
      durationLabel: '1,5 jam',
      status: 'Dikonfirmasi',
      designImage: null,
      notes: '',
      source: 'Online',
      createdAt: Date.now() - 1000 * 60 * 120,
    },
    {
      id: 'RVS-053',
      customerName: 'Rania',
      phone: '081567890123',
      category: 'Eyelash',
      treatmentName: 'Classic Eyelash',
      basePrice: 150000,
      customPriceLabel: null,
      finalPrice: 150000,
      date: today,
      startTime: '21.30',
      durationMinutes: 90,
      durationLabel: '1,5 jam',
      status: 'Dikonfirmasi',
      designImage: null,
      notes: '',
      source: 'Walk-In',
      createdAt: Date.now() - 1000 * 60 * 180,
    },
    {
      id: 'RVS-052',
      customerName: 'Clarissa Tania',
      phone: '081776655443',
      category: 'Nails',
      treatmentName: 'Gel Extension',
      basePrice: 200000,
      customPriceLabel: null,
      finalPrice: 200000,
      date: tomorrow,
      startTime: '14.00',
      durationMinutes: 120,
      durationLabel: '2 jam',
      status: 'Menunggu',
      designImage: null,
      notes: 'Bentuk almond medium length.',
      source: 'Online',
      createdAt: Date.now() - 1000 * 60 * 240,
    },
  ];

  // Seed remaining 51 historical reservations so totals start cleanly at:
  // Total = 56, Menunggu = 12 (2 featured + 10 seeded), Dikonfirmasi = 28 (3 featured + 25 seeded), Selesai = 16
  const rest = [];
  const sampleTreatments = [
    { category: 'Eyelash', name: 'Classic Eyelash', price: 150000, dur: 90, durLabel: '1,5 jam', slots: ['08.00', '11.00', '15.30', '17.00'] },
    { category: 'Eyelash', name: 'Hybrid Eyelash', price: 180000, dur: 90, durLabel: '1,5 jam', slots: ['09.30', '12.30', '18.30'] },
    { category: 'Eyelash', name: 'Volume Eyelash', price: 200000, dur: 90, durLabel: '1,5 jam', slots: ['11.00', '14.00', '20.00'] },
    { category: 'Nails', name: 'Nails Polish', price: 70000, dur: 120, durLabel: '2 jam', slots: ['08.00', '12.00', '16.00'] },
    { category: 'Nails', name: 'Nails Gel', price: 120000, dur: 120, durLabel: '2 jam', slots: ['10.00', '14.00', '18.00'] },
    { category: 'Nails', name: 'Nails Art', price: 150000, dur: 120, durLabel: '2 jam', slots: ['12.00', '16.00', '20.00'] },
  ];

  for (let num = 51; num >= 1; num--) {
    const idx = 51 - num;
    const trt = sampleTreatments[idx % sampleTreatments.length];
    const name = EXTRA_NAMES[idx % EXTRA_NAMES.length];
    // First 10 => Menunggu (total 12), next 25 => Dikonfirmasi (total 28), last 16 => Selesai (total 16)
    let status = 'Selesai';
    if (idx < 10) status = 'Menunggu';
    else if (idx < 35) status = 'Dikonfirmasi';

    // Past dates so they don't block today's or tomorrow's slots
    const daysAgo = 2 + Math.floor(idx / 2);
    const dt = new Date();
    dt.setDate(dt.getDate() - daysAgo);
    const dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

    rest.push({
      id: `RVS-${String(num).padStart(3, '0')}`,
      customerName: name,
      phone: `0812${String(34560000 + num * 137).slice(0, 8)}`,
      category: trt.category,
      treatmentName: trt.name,
      basePrice: trt.price,
      customPriceLabel: null,
      finalPrice: trt.price,
      date: dateStr,
      startTime: trt.slots[idx % trt.slots.length],
      durationMinutes: trt.dur,
      durationLabel: trt.durLabel,
      status,
      designImage: null,
      notes: '',
      source: idx % 5 === 0 ? 'Walk-In' : 'Online',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * daysAgo,
    });
  }

  return [...featured, ...rest];
}

export const INITIAL_ADMIN_PROFILE = {
  fullName: 'Admin Hans Lash & Nails',
  email: 'admin@hanslashnails.com',
  whatsapp: ADMIN_WHATSAPP_NUMBER,
  avatarUrl: null,
  salonName: 'Hans Lash & Nails',
  salonTagline: 'A cozy beauty salon dedicated to bringing out your natural beauty',
  promoText: 'Get 10% OFF for your first booking!',
  autoConfirmWalkIn: true,
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Reservasi Baru RVS-056',
    message: 'Putu Sari memesan Classic Eyelash (Menunggu konfirmasi).',
    timeLabel: '15 menit lalu',
    read: false,
    reservationId: 'RVS-056',
  },
  {
    id: 'notif-2',
    title: 'Reservasi Baru RVS-052',
    message: 'Clarissa Tania memesan Gel Extension untuk besok.',
    timeLabel: '4 jam lalu',
    read: false,
    reservationId: 'RVS-052',
  },
  {
    id: 'notif-3',
    title: 'Jadwal Hari Ini Aktif',
    message: '4 terapis siap bertugas hari ini (Gita, Ayu, Rara, Shella).',
    timeLabel: 'Hari ini, 07.45',
    read: true,
    reservationId: null,
  },
];
