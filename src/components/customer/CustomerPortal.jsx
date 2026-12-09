import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { HomePage } from './HomePage';
import { TreatmentSelectionPage } from './TreatmentSelectionPage';
import { BookingFormPage } from './BookingFormPage';
import { BookingStatusPage } from './BookingStatusPage';
import { useSalon } from '../../context/SalonContext';
import { getStoredPublicToken, storeLastBookingAccess } from '../../utils/publicBookingAccess';

export function CustomerPortal() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const [selectedTreatment, setSelectedTreatment] = useState(null);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
        transition={{ duration: reduceMotion ? 0 : 0.22 }}
      >
        <Outlet context={{ selectedTreatment, setSelectedTreatment }} />
      </motion.div>
    </AnimatePresence>
  );
}

export function CustomerHomeRoute() {
  const navigate = useNavigate();

  return (
    <HomePage
      onCheckLastBooking={(code) => {
        const bookingCode = String(code || '').trim();
        if (/^[A-Za-z0-9-]+$/.test(bookingCode)) {
          navigate(`/booking/${encodeURIComponent(bookingCode)}`);
        }
      }}
      onSelectCategory={(category) => {
        const categoryPath = String(category || '').toLowerCase();
        if (categoryPath === 'eyelash' || categoryPath === 'nails') {
          navigate(`/treatment/${categoryPath}`);
        }
      }}
    />
  );
}

export function CustomerTreatmentRoute() {
  const { category: categoryParam } = useParams();
  const navigate = useNavigate();
  const { selectedTreatment, setSelectedTreatment } = useOutletContext();
  const category = {
    eyelash: 'Eyelash',
    nails: 'Nails',
  }[categoryParam?.toLowerCase()];

  if (!category) return <Navigate to="/" replace />;

  return (
    <TreatmentSelectionPage
      category={category}
      initialSelectedId={selectedTreatment?.id}
      onBack={() => navigate('/')}
      onProceed={(treatment) => {
        setSelectedTreatment(treatment);
        navigate('/booking', { state: { treatment } });
      }}
    />
  );
}

export function CustomerBookingRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedTreatment } = useOutletContext();
  const { treatments, loadingData, showToast } = useSalon();
  const treatment =
    selectedTreatment ||
    location.state?.treatment ||
    treatments.find((item) => item.active !== false);

  if (!treatment && loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm font-medium text-[#882D49]">
        Memuat daftar treatment...
      </div>
    );
  }
  if (!treatment) return <Navigate to="/treatment/eyelash" replace />;

  return (
    <BookingFormPage
      treatment={treatment}
      onBack={() => navigate(`/treatment/${treatment.category.toLowerCase()}`)}
      onSuccess={(createdBooking) => {
        try {
          storeLastBookingAccess(createdBooking.bookingCode, createdBooking.publicToken);
        } catch (error) {
          console.error('Gagal menyimpan akses booking ke localStorage.', error);
          showToast(
            'Booking berhasil, tetapi akses status tidak dapat disimpan. Simpan tautan booking ini.',
            'info'
          );
        }
        navigate(
          `/booking/${encodeURIComponent(createdBooking.bookingCode)}?token=${encodeURIComponent(
            createdBooking.publicToken
          )}`
        );
      }}
    />
  );
}

export function CustomerBookingStatusRoute() {
  const navigate = useNavigate();
  const { bookingCode = '' } = useParams();
  const [searchParams] = useSearchParams();
  const publicToken =
    searchParams.get('token') || getStoredPublicToken(bookingCode);

  if (!/^[A-Za-z0-9-]+$/.test(bookingCode)) {
    return <Navigate to="/" replace />;
  }

  return (
    <BookingStatusPage
      bookingCode={bookingCode}
      publicToken={publicToken}
      onBackHome={() => navigate('/')}
    />
  );
}
