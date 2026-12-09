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

export function AdminPortal() {
  const { signOutAdmin, showToast, bookingAlert, notifications, markNotificationRead } = useSalon();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dismissedAlertId, setDismissedAlertId] = useState(null);
  const [selectedReservationId, setSelectedReservationId] = useState(null);
  const [reservationMode, setReservationMode] = useState('list'); // 'list' | 'detail' | 'edit'
  const [reservationFilter, setReservationFilter] = useState('Semua');
  const [treatmentMode, setTreatmentMode] = useState('list'); // 'list' | 'walkin'
  const [staffMode, setStaffMode] = useState('list'); // 'list' | 'schedule'
  const [moreSubView, setMoreSubView] = useState('menu'); // 'menu' | 'profile' | 'password' | 'settings' | 'about'
  const audioContextRef = useRef(null);
  const lastHandledAlertIdRef = useRef(null);
  const notificationsRef = useRef(notifications);
  notificationsRef.current = notifications;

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

  useEffect(() => {
    if (!bookingAlert || lastHandledAlertIdRef.current === bookingAlert.id) return;
    lastHandledAlertIdRef.current = bookingAlert.id;

    if (soundEnabled) playSpaChime();

    if (typeof window.Notification !== 'undefined' && window.Notification.permission === 'granted') {
      try {
        const nativeNotification = new window.Notification(bookingAlert.title, {
          body: bookingAlert.message,
          tag: `booking-${bookingAlert.bookingCode}`,
        });
        nativeNotification.onclick = () => {
          window.focus();
          const unreadNotification = notificationsRef.current.find(
            (notification) =>
              notification.bookingCode === bookingAlert.bookingCode && !notification.read
          );
          if (unreadNotification) markNotificationRead(unreadNotification.id);
          openReservationDetail(bookingAlert.bookingCode);
          nativeNotification.close();
        };
      } catch (error) {
        showToast(`Notifikasi browser tidak dapat ditampilkan: ${error.message}`, 'info');
      }
    }
  }, [
    bookingAlert,
    markNotificationRead,
    openReservationDetail,
    playSpaChime,
    showToast,
    soundEnabled,
  ]);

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
      onTabChange={handleTabChange}
      canGoBack={canGoBack}
      onBack={handleBack}
      onOpenProfile={() => {
        setActiveTab('lainnya');
        setMoreSubView('profile');
      }}
      onOpenReservation={openReservationDetail}
      bookingAlert={bookingAlert?.id === dismissedAlertId ? null : bookingAlert}
      soundEnabled={soundEnabled}
      onToggleSound={() => setSoundEnabled((enabled) => !enabled)}
      onDismissAlert={() => setDismissedAlertId(bookingAlert?.id || null)}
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
