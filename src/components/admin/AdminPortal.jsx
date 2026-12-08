import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './AdminLoginPage';
import { DashboardTab } from './DashboardTab';
import { ReservationsTab } from './ReservationsTab';
import { TreatmentsTab } from './TreatmentsTab';
import { StaffTab } from './StaffTab';
import { MoreTab } from './MoreTab';
import { useSalon } from '../../context/SalonContext';

export function AdminPortal({ onSwitchToCustomer }) {
  const { session, authLoading, signOutAdmin } = useSalon();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedReservationId, setSelectedReservationId] = useState(null);
  const [reservationMode, setReservationMode] = useState('list'); // 'list' | 'detail' | 'edit'
  const [reservationFilter, setReservationFilter] = useState('Semua');
  const [treatmentMode, setTreatmentMode] = useState('list'); // 'list' | 'walkin'
  const [staffMode, setStaffMode] = useState('list'); // 'list' | 'schedule'
  const [moreSubView, setMoreSubView] = useState('menu'); // 'menu' | 'profile' | 'password' | 'settings' | 'about'

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FDF2F5] flex flex-col items-center justify-center gap-3 text-[#882D49]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-[13px] font-semibold">Memeriksa sesi Admin...</p>
      </div>
    );
  }

  if (!session) {
    return <AdminLoginPage onBackToCustomer={onSwitchToCustomer} />;
  }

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

  const openReservationDetail = (idOrCode) => {
    setActiveTab('reservasi');
    setSelectedReservationId(idOrCode);
    setReservationMode('detail');
  };

  const handleLogout = async () => {
    await signOutAdmin();
    onSwitchToCustomer();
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
      onSwitchCustomer={onSwitchToCustomer}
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
