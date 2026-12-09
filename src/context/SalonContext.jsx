import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ADMIN_WHATSAPP_NUMBER } from '../config/constants';
import {
  ASSET_IMAGES,
  INITIAL_ADMIN_PROFILE,
  INITIAL_TODAY_ASSIGNMENTS,
} from '../data/initialData';
import { computeEndTime } from '../utils/formatters';

const SalonContext = createContext(null);
const ADMIN_AVATAR_BUCKET = 'admin-avatars';
const MAX_ADMIN_AVATAR_SIZE = 2 * 1024 * 1024;
const ADMIN_AVATAR_FILE_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getAdminAvatarStoragePath(publicUrl) {
  if (!publicUrl) return null;
  const marker = `/object/public/${ADMIN_AVATAR_BUCKET}/`;
  const markerIndex = publicUrl.indexOf(marker);
  if (markerIndex < 0) return null;

  const encodedPath = publicUrl.slice(markerIndex + marker.length).split(/[?#]/, 1)[0];
  try {
    return decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
}

function getBookingDesignStoragePath(publicUrl) {
  if (!publicUrl) return null;
  const marker = '/object/public/booking-designs/';
  const markerIndex = publicUrl.indexOf(marker);
  if (markerIndex < 0) return null;

  const encodedPath = publicUrl.slice(markerIndex + marker.length).split(/[?#]/, 1)[0];
  try {
    return decodeURIComponent(encodedPath);
  } catch {
    return encodedPath;
  }
}

function isMissingStorageObject(error) {
  const status = String(error?.statusCode || error?.status || '');
  return (
    status === '404' ||
    error?.error === 'not_found' ||
    /not found|does not exist/i.test(error?.message || '')
  );
}

function mapTreatmentFromDb(row) {
  const imageUrl = row.image_url?.replace(
    /\/images\/eyelash-open\.(?:webp|png)$/i,
    ASSET_IMAGES.eyelashCard
  );

  return {
    id: row.id,
    category: row.category,
    name: row.name,
    price: Number(row.price) || 0,
    durationLabel: row.duration_label || '± 1,5 jam',
    durationMinutes: Number(row.duration_minutes) || 90,
    retention: row.retention || '± 3 - 4 minggu',
    description: row.description || '',
    image: imageUrl || (row.category === 'Nails' ? ASSET_IMAGES.nailsCard : ASSET_IMAGES.eyelashCard),
    active: row.is_active !== false,
  };
}

function mapBookingFromDb(row) {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    customerName: row.customer_name,
    phone: row.customer_phone || '',
    category: row.category,
    treatmentId: row.treatment_id || null,
    treatmentName: row.treatment_name,
    basePrice: Number(row.base_price) || 150000,
    finalPrice: row.final_price !== null && row.final_price !== undefined ? Number(row.final_price) : null,
    customPriceLabel: row.custom_price_label || null,
    adminNotes: row.admin_notes || '',
    date: row.booking_date,
    startTime: row.start_time,
    endTime: row.end_time || null,
    durationMinutes: Number(row.duration_minutes) || 90,
    durationLabel: row.duration_label || '1,5 jam',
    status: row.status,
    rejectionReason: row.rejection_reason || '',
    designImage: row.design_image_url || null,
    notes: row.notes || '',
    source: row.booking_source || 'online',
    createdAt: row.created_at,
  };
}

function mapClosedDateFromDb(row) {
  return {
    date: row.closed_date,
    reason: row.reason || '',
  };
}

function mapStaffFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    specialty: row.specialty || 'Eyelash & Nails Specialist',
    active: row.is_active !== false,
  };
}

function mapScheduleFromDb(row) {
  return {
    id: row.id,
    staffId: row.staff_id,
    staffName: row.staff_name,
    type: row.schedule_type,
    date: row.schedule_date,
    startTime: row.start_time,
    endTime: row.end_time,
    active: row.is_active !== false,
    note: row.note || '',
  };
}

function mapSettingsFromDb(row) {
  if (!row) return { ...INITIAL_ADMIN_PROFILE, isPromoActive: true };
  return {
    fullName: row.admin_full_name || INITIAL_ADMIN_PROFILE.fullName,
    email: row.admin_email || INITIAL_ADMIN_PROFILE.email,
    whatsapp: row.admin_whatsapp || ADMIN_WHATSAPP_NUMBER,
    avatarUrl: row.admin_avatar_url || null,
    salonName: row.salon_name || INITIAL_ADMIN_PROFILE.salonName,
    salonTagline: row.salon_tagline || INITIAL_ADMIN_PROFILE.salonTagline,
    promoText: row.promo_text || INITIAL_ADMIN_PROFILE.promoText,
    isPromoActive: row.is_promo_active !== false,
    autoConfirmWalkIn: row.auto_confirm_walk_in !== false,
  };
}

function mapPublicSettingsFromDb(row) {
  const settings = Array.isArray(row) ? row[0] : row;
  return {
    salonName: settings?.salon_name || INITIAL_ADMIN_PROFILE.salonName,
    salonTagline: settings?.salon_tagline || INITIAL_ADMIN_PROFILE.salonTagline,
    promoText: settings?.promo_text || INITIAL_ADMIN_PROFILE.promoText,
    isPromoActive: settings?.is_promo_active !== false,
  };
}

async function convertImageToWebp(file) {
  const sourceUrl = URL.createObjectURL(file);
  const image = new Image();

  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Gambar desain tidak dapat dibaca.'));
      image.src = sourceUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    if (!canvas.width || !canvas.height) {
      throw new Error('Ukuran gambar desain tidak valid.');
    }

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Browser tidak dapat memproses gambar desain.');
    context.drawImage(image, 0, 0);

    const webpBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.type !== 'image/webp') {
            reject(new Error('Browser tidak mendukung konversi gambar ke WebP.'));
            return;
          }
          resolve(blob);
        },
        'image/webp',
        0.85
      );
    });

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'design';
    return new File([webpBlob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: file.lastModified,
    });
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

function mapNotificationFromDb(row) {
  const isReschedule = String(row.title || '').startsWith('Jadwal Baru Diajukan ');
  const bookingCode = row.booking_code || null;
  const customerName = isReschedule
    ? String(row.message || '').split(' mengajukan jadwal baru ')[0]
    : null;

  return {
    id: row.id,
    title: isReschedule ? 'Pengajuan Jadwal Baru!' : row.title,
    message: isReschedule
      ? `${customerName} mengajukan jadwal pengganti untuk ${bookingCode}`
      : row.message,
    bookingCode,
    read: Boolean(row.is_read),
    createdAt: row.created_at || null,
    timeLabel: row.created_at
      ? new Date(row.created_at).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Baru saja',
  };
}

export function SalonProvider({ children }) {
  const location = useLocation();
  const [treatments, setTreatments] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [staff, setStaff] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [closedDates, setClosedDates] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [bookingAlert, setBookingAlert] = useState(null);
  const [adminProfile, setAdminProfile] = useState({
    ...INITIAL_ADMIN_PROFILE,
    isPromoActive: true,
  });
  const [todayAssignments] = useState(INITIAL_TODAY_ASSIGNMENTS);

  const [session, setSession] = useState(null);
  const isAdminContext = location.pathname.startsWith('/admin') && Boolean(session?.user);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [loadingData, setLoadingData] = useState(isSupabaseConfigured);
  const [dbError, setDbError] = useState(null);
  const [toast, setToast] = useState(null);
  const [bookingRealtimeStatus, setBookingRealtimeStatus] = useState(
    isSupabaseConfigured ? 'CONNECTING' : 'CLOSED'
  );
  const [bookingSyncError, setBookingSyncError] = useState(null);
  const reservationsRef = useRef(reservations);
  const bookingEventRevisionRef = useRef(0);
  const bookingFetchSequenceRef = useRef(0);
  const knownBookingIdsRef = useRef(new Set());
  const knownBookingIdsInitializedRef = useRef(false);
  const knownBookingStatusesRef = useRef(new Map());

  useEffect(() => {
    reservationsRef.current = reservations;
  }, [reservations]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  const triggerNewBookingAlert = useCallback((booking, alertType = 'booking') => {
    const bookingId = String(booking.id);
    if (alertType === 'booking' && knownBookingIdsRef.current.has(bookingId)) return false;
    knownBookingIdsRef.current.add(bookingId);

    const createdAt = new Date().toISOString();
    const alertId = `rt-${alertType}-${bookingId}-${Date.now()}`;
    const title =
      alertType === 'reschedule' ? 'Pengajuan Jadwal Baru!' : 'Booking Baru Masuk!';
    const message =
      alertType === 'reschedule'
        ? `${booking.customerName} mengajukan jadwal pengganti untuk ${booking.bookingCode}`
        : `${booking.customerName} memesan ${booking.treatmentName} (${booking.date} • ${booking.startTime})`;
    const alert = {
      id: alertId,
      title,
      message,
      bookingCode: booking.bookingCode,
      eventType: alertType === 'booking' ? 'INSERT' : 'UPDATE',
      customerName: booking.customerName,
      treatmentName: booking.treatmentName,
      date: booking.date,
      startTime: booking.startTime,
    };

    setNotifications((prev) => [
      {
        ...alert,
        read: false,
        createdAt,
        timeLabel: 'Baru saja',
      },
      ...prev.filter((notification) => notification.bookingCode !== booking.bookingCode),
    ].slice(0, 20));
    setBookingAlert(alert);
    return true;
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !isAdminContext) return false;

    const fetchSequence = ++bookingFetchSequenceRef.current;
    const eventRevision = bookingEventRevisionRef.current;
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (
        fetchSequence !== bookingFetchSequenceRef.current ||
        eventRevision !== bookingEventRevisionRef.current
      ) {
        return false;
      }

      const mappedBookings = (data || []).map(mapBookingFromDb);
      if (!knownBookingIdsInitializedRef.current) {
        for (const booking of mappedBookings) {
          const bookingId = String(booking.id);
          knownBookingIdsRef.current.add(bookingId);
          knownBookingStatusesRef.current.set(bookingId, booking.status);
        }
        knownBookingIdsInitializedRef.current = true;
      } else {
        for (const booking of mappedBookings) {
          const bookingId = String(booking.id);
          const previouslyKnown = knownBookingIdsRef.current.has(bookingId);
          const previousStatus = knownBookingStatusesRef.current.get(bookingId);

          if (!previouslyKnown) {
            triggerNewBookingAlert(booking);
          } else if (
            previousStatus !== 'Menunggu Konfirmasi Harga' &&
            booking.status === 'Menunggu Konfirmasi Harga'
          ) {
            triggerNewBookingAlert(
              booking,
              previousStatus === 'Ditolak' ? 'reschedule' : 'status'
            );
          }

          knownBookingIdsRef.current.add(bookingId);
          knownBookingStatusesRef.current.set(bookingId, booking.status);
        }
      }

      reservationsRef.current = mappedBookings;
      setReservations(mappedBookings);
      setBookingSyncError(null);
      return true;
    } catch (error) {
      if (fetchSequence === bookingFetchSequenceRef.current) {
        setBookingSyncError(error?.message || 'Gagal menyinkronkan reservasi.');
      }
      return false;
    }
  }, [isAdminContext, triggerNewBookingAlert]);

  // 1. Auth Session Listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setSession(null);
      } else {
        setSession(data?.session || null);
      }
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession);
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // 2. Fetch Public & Operational Data from Supabase
  const refreshAllData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDbError(null);
    const fetchSequence = ++bookingFetchSequenceRef.current;
    const eventRevision = bookingEventRevisionRef.current;

    try {
      if (!isAdminContext) {
        setTreatments([]);
        setAdminProfile({ ...INITIAL_ADMIN_PROFILE, isPromoActive: true });
        setReservations([]);
        reservationsRef.current = [];
        setStaff([]);
        setSchedules([]);
        setClosedDates([]);
        setNotifications([]);

        const [trtRes, settingsRes, closedRes] = await Promise.all([
          supabase
            .from('treatments')
            .select('*')
            .eq('is_active', true)
            .order('created_at', { ascending: true }),
          supabase.rpc('get_public_settings'),
          supabase.rpc('get_closed_dates'),
        ]);

        if (trtRes.error) throw trtRes.error;
        if (settingsRes.error) throw settingsRes.error;
        if (closedRes.error) throw closedRes.error;
        if (
          fetchSequence !== bookingFetchSequenceRef.current ||
          eventRevision !== bookingEventRevisionRef.current
        ) {
          return;
        }

        setTreatments((trtRes.data || []).map(mapTreatmentFromDb));
        setAdminProfile({
          ...INITIAL_ADMIN_PROFILE,
          ...mapPublicSettingsFromDb(settingsRes.data),
        });
        setClosedDates(
          (closedRes.data || []).map((row) => ({
            date: row.closed_date,
            reason: '',
          }))
        );
        return;
      }

      const [trtRes, setRes, bookRes, stfRes, schRes, closedRes, notifRes] = await Promise.all([
        supabase.from('treatments').select('*').order('created_at', { ascending: true }),
        supabase.from('salon_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('staff').select('*').order('created_at', { ascending: true }),
        supabase.from('staff_schedules').select('*').order('schedule_date', { ascending: false }),
        supabase
          .from('salon_closed_dates')
          .select('*')
          .order('closed_date', { ascending: true }),
        supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (trtRes.error) throw trtRes.error;
      if (bookRes.error) throw bookRes.error;
      if (closedRes.error) throw closedRes.error;

      setTreatments((trtRes.data || []).map(mapTreatmentFromDb));
      setAdminProfile(mapSettingsFromDb(setRes.data));
      if (
        fetchSequence === bookingFetchSequenceRef.current &&
        eventRevision === bookingEventRevisionRef.current
      ) {
        const mappedBookings = (bookRes.data || []).map(mapBookingFromDb);
        reservationsRef.current = mappedBookings;
        setReservations(mappedBookings);
      }
      setClosedDates((closedRes.data || []).map(mapClosedDateFromDb));
      if (!stfRes.error) setStaff((stfRes.data || []).map(mapStaffFromDb));
      if (!schRes.error) setSchedules((schRes.data || []).map(mapScheduleFromDb));
      if (!notifRes.error) {
        const persistedNotifications = (notifRes.data || []).map(mapNotificationFromDb);
        setNotifications((prev) => {
          const persistedBookingCodes = new Set(
            persistedNotifications.map((notification) => notification.bookingCode).filter(Boolean)
          );
          const transientNotifications = prev.filter(
            (notification) =>
              String(notification.id).startsWith('rt-') &&
              !persistedBookingCodes.has(notification.bookingCode)
          );
          return [...transientNotifications, ...persistedNotifications].slice(0, 20);
        });
      }
    } catch (err) {
      setDbError(err?.message || 'Gagal memuat data dari Supabase.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdminContext]);

  const refreshNotifications = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !isAdminContext) return;

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const persistedNotifications = (data || []).map(mapNotificationFromDb);
      setNotifications((prev) => {
        const persistedBookingCodes = new Set(
          persistedNotifications.map((notification) => notification.bookingCode).filter(Boolean)
        );
        const transientNotifications = prev.filter(
          (notification) =>
            String(notification.id).startsWith('rt-') &&
            !persistedBookingCodes.has(notification.bookingCode)
        );
        return [...transientNotifications, ...persistedNotifications].slice(0, 20);
      });
    } catch (error) {
      setDbError(`Gagal menyinkronkan notifikasi: ${error?.message || 'Koneksi tidak tersedia.'}`);
    }
  }, [isAdminContext]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // 3. Realtime Subscription for `bookings`
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !isAdminContext) {
      setBookingRealtimeStatus('CLOSED');
      return;
    }

    setBookingRealtimeStatus('CONNECTING');
    const channel = supabase
      .channel('admin-realtime-bookings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            bookingEventRevisionRef.current += 1;
            const mapped = mapBookingFromDb(payload.new);
            const bookingId = String(mapped.id);
            setReservations((prev) => {
              if (prev.some((b) => b.id === mapped.id || b.bookingCode === mapped.bookingCode)) {
                return prev;
              }
              return [mapped, ...prev];
            });
            triggerNewBookingAlert(mapped);
            knownBookingStatusesRef.current.set(bookingId, mapped.status);
            void fetchBookings();
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            bookingEventRevisionRef.current += 1;
            const mapped = mapBookingFromDb(payload.new);
            const bookingId = String(mapped.id);
            const previous = reservationsRef.current.find(
              (reservation) => reservation.id === mapped.id
            );
            const wasKnown = knownBookingIdsRef.current.has(bookingId);
            const oldStatus =
              knownBookingStatusesRef.current.get(bookingId) ??
              payload.old?.status ??
              previous?.status;
            setReservations((prev) => {
              const exists = prev.some((reservation) => reservation.id === mapped.id);
              return exists
                ? prev.map((reservation) => (reservation.id === mapped.id ? mapped : reservation))
                : [mapped, ...prev];
            });

            if (
              mapped.status === 'Menunggu Konfirmasi Harga' &&
              oldStatus !== 'Menunggu Konfirmasi Harga'
            ) {
              triggerNewBookingAlert(
                mapped,
                oldStatus === 'Ditolak' ? 'reschedule' : 'status'
              );
            } else if (!wasKnown && mapped.status === 'Menunggu Konfirmasi Harga') {
              triggerNewBookingAlert(mapped);
            }

            knownBookingIdsRef.current.add(bookingId);
            knownBookingStatusesRef.current.set(bookingId, mapped.status);
            void fetchBookings();
          } else if (payload.eventType === 'DELETE' && payload.old) {
            bookingEventRevisionRef.current += 1;
            const deletedId = String(payload.old.id);
            const deletedBooking = reservationsRef.current.find(
              (reservation) => String(reservation.id) === deletedId
            );
            const nextReservations = reservationsRef.current.filter(
              (reservation) => String(reservation.id) !== deletedId
            );
            reservationsRef.current = nextReservations;
            setReservations(nextReservations);
            knownBookingIdsRef.current.delete(deletedId);
            knownBookingStatusesRef.current.delete(deletedId);
            if (deletedBooking?.bookingCode) {
              setNotifications((prev) =>
                prev.filter((notification) => notification.bookingCode !== deletedBooking.bookingCode)
              );
            }
            void fetchBookings();
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'treatments' },
        () => refreshAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'salon_settings' },
        () => refreshAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'staff' },
        () => refreshAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'staff_schedules' },
        () => refreshAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'salon_closed_dates' },
        () => refreshAllData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => refreshNotifications()
      )
      .subscribe((status) => {
        setBookingRealtimeStatus(status);
        if (status === 'SUBSCRIBED') refreshAllData();
      });

    return () => {
      supabase.removeChannel(channel);
      setBookingRealtimeStatus('CLOSED');
    };
  }, [fetchBookings, isAdminContext, refreshAllData, refreshNotifications, triggerNewBookingAlert]);

  // Public pages use the sanitized RPC; authenticated Admin views retain table access.
  const fetchBookedSlotsForDate = useCallback(async (bookingDate) => {
    if (!isSupabaseConfigured || !supabase || !bookingDate) return [];
    const result = isAdminContext
      ? await supabase
          .from('bookings')
          .select('id, start_time, category, status')
          .eq('booking_date', bookingDate)
          .neq('status', 'Dibatalkan')
          .neq('status', 'Ditolak')
      : await supabase.rpc('get_booked_slots', { p_date: bookingDate });

    if (result.error) {
      throw new Error(`Gagal memuat slot booking: ${result.error.message}`);
    }
    return result.data || [];
  }, [isAdminContext]);

  const isSlotBooked = useCallback(
    (date, startTime, category, excludeId = null) => {
      if (!date || !startTime) return false;
      return reservations.some(
        (r) =>
          r.id !== excludeId &&
          r.status !== 'Dibatalkan' &&
          r.status !== 'Ditolak' &&
          r.date === date &&
          r.startTime === startTime &&
          (!category || r.category === category)
      );
    },
    [reservations]
  );

  // Upload design reference image to Supabase Storage bucket `booking-designs`
  const uploadDesignImage = useCallback(async (file, convertToWebp = false) => {
    if (!file) return null;
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase belum dikonfigurasi.');
    }

    const uploadFile = convertToWebp ? await convertImageToWebp(file) : file;
    const ext = {
      'image/webp': 'webp',
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
    }[uploadFile.type];
    if (!ext) throw new Error('Format gambar harus JPG, JPEG, PNG, atau WebP.');

    const filePath = `references/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('booking-designs')
      .upload(filePath, uploadFile, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Gagal mengunggah gambar desain: ${uploadError.message}`);
    }

    const { data: urlData } = supabase.storage.from('booking-designs').getPublicUrl(filePath);
    return urlData?.publicUrl || null;
  }, []);

  const createCustomerBooking = useCallback(
    async (payload) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Konfigurasi Supabase belum tersedia (.env).');
      }
      if (!payload.phone?.trim()) {
        throw new Error('Nomor WhatsApp wajib diisi.');
      }
      if (closedDates.some((closedDate) => closedDate.date === payload.date)) {
        throw new Error('Tanggal tutup / libur. Silakan pilih tanggal lain.');
      }

      let designImageUrl = payload.designImageUrl || null;
      if (payload.designFile) {
        designImageUrl = await uploadDesignImage(payload.designFile, true);
      }

      const treatmentIds = Array.isArray(payload.treatmentIds)
        ? payload.treatmentIds
        : [payload.treatmentId].filter(Boolean);
      if (treatmentIds.length === 0) {
        throw new Error('Pilih minimal satu treatment.');
      }

      const { data, error } = await supabase.rpc('create_booking', {
        p_customer_name: payload.customerName.trim(),
        p_customer_phone: payload.phone.trim(),
        p_treatment_ids: treatmentIds,
        p_booking_date: payload.date,
        p_start_time: payload.startTime,
        p_design_image_url: designImageUrl,
        p_notes: payload.notes?.trim() || '',
      });

      if (error) throw new Error(`Gagal membuat booking: ${error.message}`);

      const result = Array.isArray(data) ? data[0] : data;
      if (!result?.code || !result?.token) {
        throw new Error('Respons booking tidak berisi kode dan token akses.');
      }

      return {
        bookingCode: String(result.code),
        publicToken: String(result.token),
      };
    },
    [closedDates, uploadDesignImage]
  );

  // Generate next sequential booking_code (e.g., RVS-057)
  const getNextBookingCode = useCallback(async () => {
    let maxNum = 56;
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from('bookings').select('booking_code');
      for (const row of data || []) {
        const match = /^RVS-(\d+)$/i.exec(row.booking_code || '');
        if (match) {
          const n = parseInt(match[1], 10);
          if (n > maxNum) maxNum = n;
        }
      }
    } else {
      for (const r of reservations) {
        const match = /^RVS-(\d+)$/i.exec(r.bookingCode || '');
        if (match) {
          const n = parseInt(match[1], 10);
          if (n > maxNum) maxNum = n;
        }
      }
    }
    return `RVS-${String(maxNum + 1).padStart(3, '0')}`;
  }, [reservations]);

  const createReservation = useCallback(
    async (payload) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Konfigurasi Supabase belum tersedia (.env).');
      }
      if (closedDates.some((closedDate) => closedDate.date === payload.date)) {
        throw new Error('Tanggal tersebut tutup. Silakan pilih tanggal lain.');
      }

      let designImageUrl = payload.designImageUrl || null;
      if (payload.designFile) {
        designImageUrl = await uploadDesignImage(payload.designFile);
      }

      const bookingCode = await getNextBookingCode();
      const basePrice = Math.round(Number(payload.basePrice) || 150000);
      const hasCustomDesign = Boolean(designImageUrl || (payload.notes && payload.notes.trim()));
      const source = payload.source === 'Walk-In' || payload.source === 'walk-in' ? 'walk-in' : 'online';
      const needsPriceConfirmation = source === 'online';
      const status = needsPriceConfirmation
        ? 'Menunggu Konfirmasi Harga'
        : source === 'walk-in' && adminProfile?.autoConfirmWalkIn
          ? 'Dikonfirmasi'
          : payload.status || 'Menunggu';

      const insertPayload = {
        booking_code: bookingCode,
        customer_name: payload.customerName.trim(),
        customer_phone: payload.phone ? payload.phone.trim() : '',
        category: payload.category,
        treatment_id: payload.treatmentId || null,
        treatment_name: payload.treatmentName,
        base_price: basePrice,
        final_price: needsPriceConfirmation || hasCustomDesign ? null : basePrice,
        custom_price_label:
          !needsPriceConfirmation && hasCustomDesign ? 'Menyesuaikan request design' : null,
        admin_notes: null,
        booking_date: payload.date,
        start_time: payload.startTime,
        end_time: computeEndTime(
          payload.startTime,
          payload.durationMinutes || (payload.category === 'Nails' ? 120 : 90)
        ),
        duration_minutes: payload.durationMinutes || (payload.category === 'Nails' ? 120 : 90),
        duration_label: payload.durationLabel || (payload.category === 'Nails' ? '2 jam' : '1,5 jam'),
        status,
        design_image_url: designImageUrl,
        notes: payload.notes ? payload.notes.trim() : '',
        booking_source: source,
      };

      const { data, error } = await supabase
        .from('bookings')
        .insert(insertPayload)
        .select('*')
        .single();

      if (error) {
        throw new Error(error.message);
      }

      // Persist notification row for Admin inbox
      const notifRow = {
        title: 'Booking Baru Masuk!',
        message: `${insertPayload.customer_name} memesan ${insertPayload.treatment_name} (${insertPayload.booking_date} • ${insertPayload.start_time})`,
        booking_code: bookingCode,
        is_read: false,
      };
      const { data: notifCreated } = await supabase
        .from('notifications')
        .insert(notifRow)
        .select('*')
        .maybeSingle();

      const mapped = mapBookingFromDb(data);
      setReservations((prev) => {
        if (prev.some((r) => r.id === mapped.id)) return prev;
        return [mapped, ...prev];
      });
      if (notifCreated) {
        setNotifications((prev) => [mapNotificationFromDb(notifCreated), ...prev].slice(0, 20));
      }
      return mapped;
    },
    [adminProfile?.autoConfirmWalkIn, closedDates, getNextBookingCode, uploadDesignImage]
  );

  const updateReservation = useCallback(
    async (id, updates) => {
      if (!isSupabaseConfigured || !supabase) return;
      const dbUpdates = {
        category: updates.category,
        treatment_name: updates.treatmentName,
        base_price: updates.basePrice,
        final_price: updates.finalPrice,
        custom_price_label: updates.customPriceLabel,
        admin_notes: updates.adminNotes,
        booking_date: updates.date,
        start_time: updates.startTime,
        end_time: computeEndTime(updates.startTime, updates.durationMinutes),
        duration_minutes: updates.durationMinutes,
        duration_label: updates.durationLabel,
        status: updates.status,
        notes: updates.notes,
      };

      const { data, error } = await supabase
        .from('bookings')
        .update(dbUpdates)
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal memperbarui reservasi: ${error.message}`, 'info');
        return;
      }

      const mapped = mapBookingFromDb(data);
      setReservations((prev) => prev.map((r) => (r.id === id ? mapped : r)));
      showToast(`Reservasi ${mapped.bookingCode} berhasil diperbarui`);
    },
    [showToast]
  );

  const updateReservationStatus = useCallback(
    async (id, status) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal memperbarui status: ${error.message}`, 'info');
        return;
      }

      const mapped = mapBookingFromDb(data);
      setReservations((prev) => prev.map((r) => (r.id === id ? mapped : r)));
      showToast(`Status ${mapped.bookingCode} diubah menjadi ${status}`);
    },
    [showToast]
  );

  const deleteReservation = useCallback(
    async (reservation) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }
      if (!reservation?.id) throw new Error('Data reservasi tidak valid.');

      const currentReservation =
        reservationsRef.current.find(
          (item) => String(item.id) === String(reservation.id)
        ) || reservation;
      const bookingCode = currentReservation.bookingCode || String(currentReservation.id);

      try {
        const designPath = getBookingDesignStoragePath(currentReservation.designImage);
        if (designPath) {
          const { error } = await supabase.storage
            .from('booking-designs')
            .remove([designPath]);
          if (error && !isMissingStorageObject(error)) {
            throw new Error(`Gagal menghapus foto desain: ${error.message}`);
          }
        }

        if (currentReservation.bookingCode) {
          const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('booking_code', currentReservation.bookingCode);
          if (error) throw new Error(`Gagal menghapus notifikasi reservasi: ${error.message}`);
        }

        const { error } = await supabase
          .from('bookings')
          .delete()
          .eq('id', currentReservation.id);
        if (error) throw new Error(error.message);
      } catch (error) {
        const message = `Gagal menghapus reservasi ${bookingCode}: ${
          error?.message || 'Terjadi kesalahan.'
        }`;
        showToast(message, 'info');
        throw new Error(message);
      }

      const deletedId = String(currentReservation.id);
      const nextReservations = reservationsRef.current.filter(
        (item) => String(item.id) !== deletedId
      );
      reservationsRef.current = nextReservations;
      setReservations(nextReservations);
      setNotifications((prev) =>
        prev.filter((notification) => notification.bookingCode !== currentReservation.bookingCode)
      );
      knownBookingIdsRef.current.delete(deletedId);
      knownBookingStatusesRef.current.delete(deletedId);
      bookingEventRevisionRef.current += 1;
      bookingFetchSequenceRef.current += 1;

      showToast(`Reservasi ${bookingCode} berhasil dihapus`);
      return true;
    },
    [showToast]
  );

  const confirmReservationPrice = useCallback(
    async (id, finalPrice, adminNotes) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }

      const price = Number(finalPrice);
      if (!Number.isSafeInteger(price) || price < 0) {
        throw new Error('Masukkan harga akhir berupa angka bulat nol atau lebih.');
      }

      const { data, error } = await supabase
        .from('bookings')
        .update({
          final_price: price,
          admin_notes: adminNotes?.trim() || null,
          rejection_reason: null,
          status: 'Dikonfirmasi',
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw new Error(`Gagal menerbitkan harga akhir: ${error.message}`);

      const mapped = mapBookingFromDb(data);
      setReservations((prev) => prev.map((reservation) => (reservation.id === id ? mapped : reservation)));
      showToast(`Harga akhir booking ${mapped.bookingCode} berhasil diterbitkan`);
      return mapped;
    },
    [showToast]
  );

  const rejectReservation = useCallback(
    async (id, rejectionReason) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }

      const reason = rejectionReason?.trim();
      if (!reason) throw new Error('Masukkan alasan penolakan dan saran jadwal pengganti.');

      const { data, error } = await supabase
        .from('bookings')
        .update({
          status: 'Ditolak',
          rejection_reason: reason,
          final_price: null,
          admin_notes: null,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw new Error(`Gagal mengirim penolakan: ${error.message}`);

      const mapped = mapBookingFromDb(data);
      setReservations((prev) => prev.map((reservation) => (reservation.id === id ? mapped : reservation)));
      showToast(`Penolakan booking ${mapped.bookingCode} berhasil dikirim`);
      return mapped;
    },
    [showToast]
  );

  const rescheduleRejectedBooking = useCallback(
    async (bookingCode, token, date, startTime) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }
      if (!token) throw new Error('Token akses booking tidak ditemukan.');
      if (closedDates.some((closedDate) => closedDate.date === date)) {
        throw new Error('Tanggal tutup / libur. Silakan pilih tanggal lain.');
      }

      const { data, error } = await supabase.rpc('reschedule_booking', {
        p_booking_code: bookingCode,
        p_token: token,
        p_booking_date: date,
        p_start_time: startTime,
      });

      if (error) throw new Error(`Gagal mengajukan jadwal baru: ${error.message}`);

      showToast(`Jadwal baru booking ${bookingCode} berhasil diajukan`);
      return data;
    },
    [closedDates, showToast]
  );

  const addClosedDate = useCallback(
    async (date, reason) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }
      const trimmedReason = reason?.trim();
      if (!date || !trimmedReason) throw new Error('Tanggal dan alasan tutup wajib diisi.');

      const { data, error } = await supabase
        .from('salon_closed_dates')
        .upsert({ closed_date: date, reason: trimmedReason }, { onConflict: 'closed_date' })
        .select('*')
        .single();

      if (error) throw new Error(`Gagal menyimpan tanggal tutup: ${error.message}`);

      const mapped = mapClosedDateFromDb(data);
      setClosedDates((prev) =>
        [...prev.filter((closedDate) => closedDate.date !== mapped.date), mapped].sort((a, b) =>
          a.date.localeCompare(b.date)
        )
      );
      showToast('Tanggal tutup salon berhasil disimpan');
      return mapped;
    },
    [showToast]
  );

  const deleteClosedDate = useCallback(
    async (date) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase belum dikonfigurasi.');
      }

      const { error } = await supabase
        .from('salon_closed_dates')
        .delete()
        .eq('closed_date', date);

      if (error) throw new Error(`Gagal membuka kembali tanggal: ${error.message}`);
      setClosedDates((prev) => prev.filter((closedDate) => closedDate.date !== date));
      showToast('Tanggal berhasil dibuka kembali');
    },
    [showToast]
  );

  // Treatment CRUD
  const addTreatment = useCallback(
    async (treatment) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('treatments')
        .insert({
          category: treatment.category,
          name: treatment.name,
          price: Number(treatment.price) || 100000,
          duration_label: treatment.durationLabel || '± 1,5 jam',
          duration_minutes: treatment.durationMinutes || (treatment.category === 'Nails' ? 120 : 90),
          retention: treatment.retention || '± 3 - 4 minggu',
          description: treatment.description || '',
          image_url: treatment.image || null,
          is_active: treatment.active !== false,
        })
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal menambah treatment: ${error.message}`, 'info');
        return;
      }

      const mapped = mapTreatmentFromDb(data);
      setTreatments((prev) => [...prev, mapped]);
      showToast(`Treatment ${mapped.name} ditambahkan`);
    },
    [showToast]
  );

  const updateTreatment = useCallback(
    async (id, updates) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('treatments')
        .update({
          category: updates.category,
          name: updates.name,
          price: Number(updates.price) || 100000,
          duration_label: updates.durationLabel,
          duration_minutes: updates.durationMinutes,
          image_url: updates.image,
          is_active: updates.active !== false,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal mengubah treatment: ${error.message}`, 'info');
        return;
      }

      const mapped = mapTreatmentFromDb(data);
      setTreatments((prev) => prev.map((t) => (t.id === id ? mapped : t)));
      showToast('Data treatment berhasil disimpan');
    },
    [showToast]
  );

  const deleteTreatment = useCallback(
    async (id) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { error } = await supabase.from('treatments').delete().eq('id', id);
      if (error) {
        showToast(`Gagal menghapus treatment: ${error.message}`, 'info');
        return;
      }
      setTreatments((prev) => prev.filter((t) => t.id !== id));
      showToast('Treatment berhasil dihapus', 'info');
    },
    [showToast]
  );

  // Staff CRUD
  const addStaff = useCallback(
    async (member) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('staff')
        .insert({
          name: member.name,
          phone: member.phone,
          specialty: member.specialty || 'Eyelash & Nails Specialist',
          is_active: member.active !== false,
        })
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal menambah staff: ${error.message}`, 'info');
        return;
      }

      const mapped = mapStaffFromDb(data);
      setStaff((prev) => [...prev, mapped]);
      showToast(`Staff ${mapped.name} berhasil ditambahkan`);
    },
    [showToast]
  );

  const updateStaff = useCallback(
    async (id, updates) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('staff')
        .update({
          name: updates.name,
          phone: updates.phone,
          specialty: updates.specialty,
          is_active: updates.active !== false,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal memperbarui staff: ${error.message}`, 'info');
        return;
      }

      const mapped = mapStaffFromDb(data);
      setStaff((prev) => prev.map((s) => (s.id === id ? mapped : s)));
      showToast('Data staff diperbarui');
    },
    [showToast]
  );

  const deleteStaff = useCallback(
    async (id) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { error } = await supabase.from('staff').delete().eq('id', id);
      if (error) {
        showToast(`Gagal menghapus staff: ${error.message}`, 'info');
        return;
      }
      setStaff((prev) => prev.filter((s) => s.id !== id));
      setSchedules((prev) => prev.filter((sch) => sch.staffId !== id));
      showToast('Staff berhasil dihapus', 'info');
    },
    [showToast]
  );

  // Staff Schedule CRUD
  const addSchedule = useCallback(
    async (schedule) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('staff_schedules')
        .insert({
          staff_id: schedule.staffId,
          staff_name: schedule.staffName,
          schedule_type: schedule.type,
          schedule_date: schedule.date,
          start_time: schedule.startTime,
          end_time: schedule.endTime,
          is_active: schedule.active !== false,
          note: schedule.note || '',
        })
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal menambah jadwal: ${error.message}`, 'info');
        return;
      }

      const mapped = mapScheduleFromDb(data);
      setSchedules((prev) => [mapped, ...prev]);
      showToast('Jadwal staff ditambahkan');
    },
    [showToast]
  );

  const updateSchedule = useCallback(
    async (id, updates) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('staff_schedules')
        .update({
          staff_id: updates.staffId,
          staff_name: updates.staffName,
          schedule_type: updates.type,
          schedule_date: updates.date,
          start_time: updates.startTime,
          end_time: updates.endTime,
          is_active: updates.active !== false,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        showToast(`Gagal memperbarui jadwal: ${error.message}`, 'info');
        return;
      }

      const mapped = mapScheduleFromDb(data);
      setSchedules((prev) => prev.map((s) => (s.id === id ? mapped : s)));
      showToast('Jadwal staff diperbarui');
    },
    [showToast]
  );

  const deleteSchedule = useCallback(
    async (id) => {
      if (!isSupabaseConfigured || !supabase) return;
      const { error } = await supabase.from('staff_schedules').delete().eq('id', id);
      if (error) {
        showToast(`Gagal menghapus jadwal: ${error.message}`, 'info');
        return;
      }
      setSchedules((prev) => prev.filter((s) => s.id !== id));
      showToast('Jadwal dihapus', 'info');
    },
    [showToast]
  );

  // Admin Profile & Settings
  const updateAdminProfile = useCallback(
    async (updates, avatarFile = null) => {
      const merged = { ...adminProfile, ...updates };
      const previousAvatarUrl = adminProfile.avatarUrl || null;
      let uploadedAvatarPath = null;
      let uploadedAvatarUrl = null;

      if (avatarFile) {
        if (!ADMIN_AVATAR_FILE_EXTENSIONS[avatarFile.type]) {
          showToast('Foto profil harus berformat JPG, PNG, atau WebP.', 'info');
          return false;
        }
        if (avatarFile.size > MAX_ADMIN_AVATAR_SIZE) {
          showToast('Ukuran foto profil maksimal 2 MB.', 'info');
          return false;
        }
        if (!isSupabaseConfigured || !supabase) {
          showToast('Supabase belum dikonfigurasi untuk mengunggah foto profil.', 'info');
          return false;
        }
      }

      if (!isSupabaseConfigured || !supabase) {
        setAdminProfile(merged);
        showToast('Perubahan profil & pengaturan disimpan secara lokal');
        return true;
      }

      try {
        if (avatarFile) {
          const extension = ADMIN_AVATAR_FILE_EXTENSIONS[avatarFile.type];
          uploadedAvatarPath = `${crypto.randomUUID()}.${extension}`;
          const { error: uploadError } = await supabase.storage
            .from(ADMIN_AVATAR_BUCKET)
            .upload(uploadedAvatarPath, avatarFile, {
              cacheControl: '3600',
              contentType: avatarFile.type,
              upsert: false,
            });
          if (uploadError) throw uploadError;

          uploadedAvatarUrl = supabase.storage
            .from(ADMIN_AVATAR_BUCKET)
            .getPublicUrl(uploadedAvatarPath).data.publicUrl;
          merged.avatarUrl = uploadedAvatarUrl;
        }

        const { data, error } = await supabase
          .from('salon_settings')
          .upsert({
            id: 1,
            salon_name: merged.salonName,
            salon_tagline: merged.salonTagline,
            promo_text: merged.promoText,
            is_promo_active: merged.isPromoActive !== false,
            admin_full_name: merged.fullName,
            admin_email: merged.email,
            admin_whatsapp: merged.whatsapp,
            admin_avatar_url: merged.avatarUrl || null,
            auto_confirm_walk_in: merged.autoConfirmWalkIn !== false,
            updated_at: new Date().toISOString(),
          })
          .select('*')
          .single();

        if (error) throw error;
        setAdminProfile(mapSettingsFromDb(data));
      } catch (error) {
        let cleanupError = null;
        if (uploadedAvatarPath) {
          try {
            const { error: storageError } = await supabase.storage
              .from(ADMIN_AVATAR_BUCKET)
              .remove([uploadedAvatarPath]);
            cleanupError = storageError;
          } catch (storageError) {
            cleanupError = storageError;
          }
        }
        showToast(
          `Gagal menyimpan profil: ${error.message}${
            cleanupError ? ` File foto baru juga gagal dibersihkan: ${cleanupError.message}` : ''
          }`,
          'info'
        );
        return false;
      }

      if (previousAvatarUrl && previousAvatarUrl !== (uploadedAvatarUrl || merged.avatarUrl || null)) {
        const previousAvatarPath = getAdminAvatarStoragePath(previousAvatarUrl);
        if (previousAvatarPath) {
          try {
            const { error } = await supabase.storage
              .from(ADMIN_AVATAR_BUCKET)
              .remove([previousAvatarPath]);
            if (error) {
              showToast(
                `Profil tersimpan, tetapi foto profil lama gagal dihapus: ${error.message}`,
                'info'
              );
              return true;
            }
          } catch (error) {
            showToast(
              `Profil tersimpan, tetapi foto profil lama gagal dihapus: ${error.message}`,
              'info'
            );
            return true;
          }
        }
      }

      showToast('Perubahan profil & pengaturan disimpan ke Supabase');
      return true;
    },
    [adminProfile, showToast]
  );

  const markNotificationRead = useCallback(async (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (isSupabaseConfigured && supabase && !String(id).startsWith('rt-')) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    }
  }, []);

  // Auth Helpers
  const signInAdmin = useCallback(async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase belum dikonfigurasi pada file .env.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setSession(data.session);
    return data.session;
  }, []);

  const signOutAdmin = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    setSession(null);
    showToast('Berhasil keluar dari sesi Admin', 'info');
  }, [showToast]);

  const metrics = useMemo(() => {
    const total = reservations.length;
    const menunggu = reservations.filter(
      (r) => r.status === 'Menunggu' || r.status === 'Menunggu Konfirmasi Harga'
    ).length;
    const dikonfirmasi = reservations.filter((r) => r.status === 'Dikonfirmasi').length;
    const selesai = reservations.filter((r) => r.status === 'Selesai').length;
    return { total, menunggu, dikonfirmasi, selesai };
  }, [reservations]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = {
    isSupabaseConfigured,
    session,
    authLoading,
    loadingData,
    dbError,
    treatments,
    reservations,
    staff,
    schedules,
    closedDates,
    todayAssignments,
    adminProfile,
    notifications,
    bookingAlert,
    bookingRealtimeStatus,
    bookingSyncError,
    metrics,
    unreadCount,
    toast,
    showToast,
    refreshAllData,
    fetchBookings,
    fetchBookedSlotsForDate,
    isSlotBooked,
    createCustomerBooking,
    createReservation,
    updateReservation,
    updateReservationStatus,
    deleteReservation,
    confirmReservationPrice,
    rejectReservation,
    rescheduleRejectedBooking,
    addClosedDate,
    deleteClosedDate,
    addTreatment,
    updateTreatment,
    deleteTreatment,
    addStaff,
    updateStaff,
    deleteStaff,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    updateAdminProfile,
    markNotificationRead,
    markAllNotificationsRead,
    signInAdmin,
    signOutAdmin,
  };

  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
