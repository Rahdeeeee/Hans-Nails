import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from './AdminLayout';
import { DashboardTab } from './DashboardTab';
import { ReservationsTab } from './ReservationsTab';
import { TreatmentsTab } from './TreatmentsTab';
import { StaffTab } from './StaffTab';
import { MoreTab } from './MoreTab';
import { useSalon } from '../../context/SalonContext';
import { isAdminPushEnabled, subscribeAdminPush } from '../../lib/pushNotifications';

export function AdminPortal() {
  const { signOutAdmin, showToast, bookingAlert, fetchBookings } = useSalon();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported'
  );
  const [backgroundPushStatus, setBackgroundPushStatus] = useState('checking');
  const [backgroundPushError, setBackgroundPushError] = useState('');
  const [popupAlert, setPopupAlert] = useState(null);
  const [selectedReservationId, setSelectedReservationId] = useState(null);
  const [reservationMode, setReservationMode] = useState('list'); // 'list' | 'detail' | 'edit'
  const [reservationFilter, setReservationFilter] = useState('Semua');
  const [treatmentMode, setTreatmentMode] = useState('list'); // 'list' | 'walkin'
  const [staffMode, setStaffMode] = useState('list'); // 'list' | 'schedule'
  const [moreSubView, setMoreSubView] = useState('menu'); // 'menu' | 'profile' | 'password' | 'settings' | 'about'
  const audioContextRef = useRef(null);
  const audioUnlockedRef = useRef(false);
  const lastHandledAlertIdRef = useRef(null);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab !== 'reservasi') {
      setSelectedReservationId(null);
      setReservationMode('list');
    }
    if (tab !== 'treatment') setTreatmentMode('list');
    if (tab !== 'staff') setStaffMode('list');
    if (tab !== 'lainnya') setMoreSubView('menu');
  };

  const canGoBack =
    (activeTab === 'reservasi' && reservationMode !== 'list') ||
    (activeTab === 'treatment' && treatmentMode !== 'list') ||
    (activeTab === 'staff' && staffMode !== 'list') ||
    (activeTab === 'lainnya' && moreSubView !== 'menu') ||
    activeTab !== 'dashboard';

  const activePageTitle = (() => {
    if (activeTab === 'lainnya') {
      return (
        {
          profile: 'Profil Admin',
          password: 'Ubah Password',
          settings: 'Pengaturan',
          about: 'Tentang Aplikasi',
        }[moreSubView] || 'Lainnya'
      );
    }
    if (activeTab === 'reservasi' && reservationMode === 'detail') return 'Detail Reservasi';
    if (activeTab === 'reservasi' && reservationMode === 'edit') return 'Edit Reservasi';
    if (activeTab === 'treatment' && treatmentMode === 'walkin') return 'Booking Walk-In';
    if (activeTab === 'staff' && staffMode === 'schedule') return 'Jadwal Staff';

    return {
      dashboard: 'Dashboard',
      reservasi: 'Reservasi',
      treatment: 'Treatment',
      staff: 'Staff',
      lainnya: 'Lainnya',
    }[activeTab] || 'Admin';
  })();

  const handleBack = () => {
    if (activeTab === 'reservasi') {
      if (reservationMode === 'edit') {
        setReservationMode('detail');
        return;
      }
      if (reservationMode === 'detail') {
        setSelectedReservationId(null);
        setReservationMode('list');
        return;
      }
    }
    if (activeTab === 'treatment' && treatmentMode !== 'list') {
      setTreatmentMode('list');
      return;
    }
    if (activeTab === 'staff' && staffMode !== 'list') {
      setStaffMode('list');
      return;
    }
    if (activeTab === 'lainnya' && moreSubView !== 'menu') {
      setMoreSubView('menu');
      return;
    }
    handleTabChange('dashboard');
  };

  const openReservationDetail = useCallback((idOrCode) => {
    setActiveTab('reservasi');
    setSelectedReservationId(idOrCode);
    setReservationMode('detail');
  }, []);

  const playSpaChime = useCallback(() => {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      showToast('Browser ini tidak mendukung audio notifikasi.', 'info');
      return;
    }

    try {
      const audioContext =
        audioContextRef.current || new AudioContextConstructor();
      audioContextRef.current = audioContext;

      const playTones = () => {
        [523.25, 659.25].forEach((frequency, index) => {
          const startAt = audioContext.currentTime + index * 0.18;
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(frequency, startAt);
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.exponentialRampToValueAtTime(0.045, startAt + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.55);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.start(startAt);
          oscillator.stop(startAt + 0.58);
        });
      };

      if (audioContext.state === 'suspended') {
        audioContext.resume().then(playTones).catch((error) => {
          showToast(`Audio notifikasi tidak dapat diputar: ${error.message}`, 'info');
        });
      } else {
        playTones();
      }
    } catch (error) {
      showToast(`Audio notifikasi tidak dapat diputar: ${error.message}`, 'info');
    }
  }, [showToast]);

  const unlockAudio = useCallback(() => {
    if (audioUnlockedRef.current) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;

    try {
      const audioContext =
        audioContextRef.current || new AudioContextConstructor();
      audioContextRef.current = audioContext;

      if (audioContext.state === 'suspended') {
        audioContext.resume().then(() => {
          audioUnlockedRef.current = true;
        }).catch((error) => {
          showToast(`Audio notifikasi tidak dapat diaktifkan: ${error.message}`, 'info');
        });
      } else {
        audioUnlockedRef.current = true;
      }
    } catch (error) {
      showToast(`Audio notifikasi tidak dapat diaktifkan: ${error.message}`, 'info');
    }
  }, [showToast]);

  useEffect(() => {
    const onFirstInteraction = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction);
    window.addEventListener('keydown', onFirstInteraction);
    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
  }, [unlockAudio]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      showToast('Service Worker tidak didukung browser ini.', 'info');
      return;
    }

    navigator.serviceWorker.register('/sw.js').catch((error) => {
      showToast(`Gagal mendaftarkan Service Worker: ${error.message}`, 'info');
    });
  }, [showToast]);

  useEffect(() => {
    let active = true;

    isAdminPushEnabled()
      .then(({ enabled }) => {
        if (active) setBackgroundPushStatus(enabled ? 'enabled' : 'inactive');
      })
      .catch((error) => {
        console.error('[Hans Admin] Gagal memeriksa push subscription.', error);
        if (active) {
          setBackgroundPushStatus('inactive');
          setBackgroundPushError(error?.message || 'Gagal memeriksa push subscription.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncBookings = () => {
      if (document.visibilityState === 'visible') void fetchBookings();
    };

    syncBookings();
    const intervalId = window.setInterval(syncBookings, 8000);
    document.addEventListener('visibilitychange', syncBookings);
    window.addEventListener('focus', syncBookings);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', syncBookings);
      window.removeEventListener('focus', syncBookings);
    };
  }, [fetchBookings]);

  const showSystemNotification = useCallback(
    async (title, body, tag, bookingCode = null) => {
      if (typeof window.Notification === 'undefined' || window.Notification.permission !== 'granted') {
        return false;
      }

      try {
        if (!('serviceWorker' in navigator)) {
          throw new Error('Service Worker tidak didukung browser ini.');
        }

        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration?.active) {
          throw new Error('Service Worker belum siap.');
        }

        const readyRegistration = await navigator.serviceWorker.ready;
        await readyRegistration.showNotification(title, {
          body,
          tag,
          renotify: true,
          vibrate: [200, 100, 200],
          data: { url: '/admin', bookingCode },
        });
        return true;
      } catch (error) {
        const isMobile =
          /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        if (!isMobile) {
          try {
            new window.Notification(title, { body, tag });
            return true;
          } catch (fallbackError) {
            showToast(
              `Notifikasi sistem gagal (Service Worker: ${error.message}; browser: ${fallbackError.message}).`,
              'info'
            );
            return false;
          }
        }
        showToast(`Notifikasi sistem tidak dapat ditampilkan: ${error.message}`, 'info');
        return false;
      }
    },
    [showToast]
  );

  const triggerNewBookingAlert = useCallback(
    (booking, { forceSound = false } = {}) => {
      const alert = {
        ...booking,
        id: booking.id || `alert-${Date.now()}`,
        title: booking.title || 'Booking Baru Masuk!',
      };
      setPopupAlert(alert);

      if (soundEnabled || forceSound) {
        try {
          playSpaChime();
        } catch (error) {
          showToast(`Bunyi notifikasi tidak dapat diputar: ${error.message}`, 'info');
        }
      }

      if (window.Notification?.permission === 'granted') {
        void showSystemNotification(
          alert.title,
          alert.message,
          alert.bookingCode || alert.id,
          alert.bookingCode || null
        );
      }
    },
    [playSpaChime, showSystemNotification, showToast, soundEnabled]
  );

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window.Notification === 'undefined') {
      setNotificationPermission('unsupported');
      showToast('Browser ini tidak mendukung notifikasi sistem.', 'info');
      return false;
    }

    try {
      const permission = await window.Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission !== 'granted') {
        if (permission === 'denied') {
          showToast('Izin notifikasi diblokir. Ubah izin situs melalui pengaturan browser.', 'info');
        }
        return false;
      }
      return true;
    } catch (error) {
      showToast(`Gagal meminta izin notifikasi: ${error.message}`, 'info');
      return false;
    }
  }, [showToast]);

  const enableBackgroundNotifications = useCallback(async () => {
    setBackgroundPushStatus('saving');
    setBackgroundPushError('');

    try {
      await subscribeAdminPush();
      setNotificationPermission(window.Notification.permission);
      setBackgroundPushStatus('enabled');
      await showSystemNotification(
        'Notifikasi Latar Belakang Aktif',
        'Hans Lash & Nails siap memberi tahu Anda tentang booking baru.',
        'hans-admin-push-setup'
      );
      showToast('Notifikasi latar belakang berhasil diaktifkan.');
    } catch (error) {
      setNotificationPermission(
        typeof window.Notification !== 'undefined'
          ? window.Notification.permission
          : 'unsupported'
      );
      setBackgroundPushStatus('error');
      setBackgroundPushError(error?.message || 'Gagal mengaktifkan notifikasi latar belakang.');
      showToast(
        `Gagal mengaktifkan notifikasi latar belakang: ${
          error?.message || 'Kesalahan tidak diketahui.'
        }`,
        'info'
      );
    }
  }, [showSystemNotification, showToast]);

  const testNotification = useCallback(async () => {
    if (window.Notification?.permission === 'default') {
      await requestNotificationPermission();
    }

    let serviceWorkerStatus = 'unsupported';
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        serviceWorkerStatus = registration?.active
          ? 'active'
          : registration
            ? 'registered, waiting for activation'
            : 'not registered';
      } catch (error) {
        serviceWorkerStatus = `error: ${error.message}`;
      }
    }

    console.info('[Hans Admin] Tes pop-up & suara', {
      notificationPermission: window.Notification?.permission || 'unsupported',
      serviceWorker: serviceWorkerStatus,
    });

    triggerNewBookingAlert(
      {
        id: `test-${Date.now()}`,
        title: 'Tes Pop-up & Suara',
        message: 'Notifikasi uji Hans Lash & Nails.',
        bookingCode: 'TEST-001',
        isTest: true,
        customerName: 'Pelanggan Uji',
        treatmentName: 'Classic Eyelash',
        date: new Date().toLocaleDateString('sv-SE'),
        startTime: '10.00',
      },
      { forceSound: true }
    );
  }, [requestNotificationPermission, triggerNewBookingAlert]);

  useEffect(() => {
    if (!bookingAlert || lastHandledAlertIdRef.current === bookingAlert.id) return;
    lastHandledAlertIdRef.current = bookingAlert.id;
    triggerNewBookingAlert(bookingAlert);
  }, [bookingAlert, triggerNewBookingAlert]);

  const openClosedDates = () => {
    setActiveTab('lainnya');
    setMoreSubView('menu');
  };

  const handleLogout = async () => {
    try {
      await signOutAdmin();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      showToast(error?.message || 'Gagal keluar dari sesi Admin.', 'info');
    }
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      pageTitle={activePageTitle}
      onTabChange={handleTabChange}
      canGoBack={canGoBack}
      onBack={handleBack}
      onOpenProfile={() => {
        setActiveTab('lainnya');
        setMoreSubView('profile');
      }}
      onOpenReservation={openReservationDetail}
      bookingAlert={popupAlert}
      soundEnabled={soundEnabled}
      onToggleSound={() => setSoundEnabled((enabled) => !enabled)}
      onTestNotification={testNotification}
      onDismissAlert={() => setPopupAlert(null)}
    >
      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div
            key="admin-dashboard"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <DashboardTab
              onSeeAllReservations={() => {
                setReservationFilter('Semua');
                handleTabChange('reservasi');
              }}
              onFilterStatus={(status) => {
                setReservationFilter(status);
                handleTabChange('reservasi');
              }}
              onSelectReservation={openReservationDetail}
              notificationPermission={notificationPermission}
              backgroundPushStatus={backgroundPushStatus}
              backgroundPushError={backgroundPushError}
              onEnableNotifications={enableBackgroundNotifications}
            />
          </motion.div>
        )}

        {activeTab === 'reservasi' && (
          <motion.div
            key={`admin-res-${reservationMode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <ReservationsTab
              selectedReservationId={selectedReservationId}
              onSelectReservation={(id) => {
                setSelectedReservationId(id);
                if (!id) setReservationMode('list');
              }}
              initialStatusFilter={reservationFilter}
              mode={reservationMode}
              onChangeMode={setReservationMode}
              onOpenClosedDates={openClosedDates}
            />
          </motion.div>
        )}

        {activeTab === 'treatment' && (
          <motion.div
            key={`admin-trt-${treatmentMode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <TreatmentsTab mode={treatmentMode} onChangeMode={setTreatmentMode} />
          </motion.div>
        )}

        {activeTab === 'staff' && (
          <motion.div
            key={`admin-stf-${staffMode}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <StaffTab mode={staffMode} onChangeMode={setStaffMode} />
          </motion.div>
        )}

        {activeTab === 'lainnya' && (
          <motion.div
            key={`admin-more-${moreSubView}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <MoreTab
              subView={moreSubView}
              onChangeSubView={setMoreSubView}
              onLogout={handleLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
