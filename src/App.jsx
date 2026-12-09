import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2, Info, Instagram, Loader2, MessageCircle, Phone } from 'lucide-react';
import { SalonProvider, useSalon } from './context/SalonContext';
import { ADMIN_WHATSAPP_NUMBER } from './config/constants';
import {
  CustomerBookingRoute,
  CustomerBookingStatusRoute,
  CustomerHomeRoute,
  CustomerPortal,
  CustomerTreatmentRoute,
} from './components/customer/CustomerPortal';
import { AdminPortal } from './components/admin/AdminPortal';
import { AdminLoginPage } from './components/admin/AdminLoginPage';

function ToastBanner() {
  const { toast } = useSalon();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-32px)] max-w-[390px] rounded-2xl bg-[#2D1820] text-white px-4 py-3 shadow-xl border border-[#882D49] flex items-center gap-2.5 text-[13px] font-medium"
        >
          {toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#F8BBD0] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#BCE3B7] shrink-0" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AuthLoading() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3 text-[#882D49]">
      <Loader2 className="w-7 h-7 animate-spin" />
      <p className="text-[13px] font-semibold">Memeriksa sesi Admin...</p>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { session, authLoading } = useSalon();
  const location = useLocation();

  if (authLoading) return <AuthLoading />;
  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}

function AdminLoginRoute() {
  const { session, authLoading } = useSalon();

  if (authLoading) return <AuthLoading />;
  if (session) return <Navigate to="/admin" replace />;

  return <AdminLoginPage />;
}

function WhatsAppIcon() {
  return (
    <span className="relative inline-flex h-6 w-6 items-center justify-center" aria-hidden="true">
      <MessageCircle className="absolute inset-0 h-6 w-6" />
      <Phone className="absolute h-2.5 w-2.5" strokeWidth={2.8} />
    </span>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <div className="min-h-screen w-full bg-white relative">
      <ToastBanner />
      <Routes>
        <Route element={<CustomerPortal />}>
          <Route index element={<CustomerHomeRoute />} />
          <Route path="treatment/:category" element={<CustomerTreatmentRoute />} />
          <Route path="booking" element={<CustomerBookingRoute />} />
          <Route path="booking/:bookingCode" element={<CustomerBookingStatusRoute />} />
        </Route>
        <Route path="/admin/login" element={<AdminLoginRoute />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPortal />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {location.pathname === '/' && (
        <a
          href="https://www.instagram.com/hans.lashnails/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kunjungi Instagram @hans.lashnails"
          title="@hans.lashnails"
          className="fixed bottom-[5.25rem] right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#FCAF45] via-[#E1306C] to-[#833AB4] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C13584] sm:right-6 sm:w-auto sm:gap-2 sm:px-4"
        >
          <Instagram className="h-5 w-5" />
          <span className="sr-only sm:not-sr-only sm:text-sm sm:font-semibold">
            @hans.lashnails
          </span>
        </a>
      )}
      {!location.pathname.startsWith('/admin') && (
        <a
          href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Hubungi Hans Lash & Nails melalui WhatsApp"
          title="Hubungi Hans Lash & Nails melalui WhatsApp"
          className="fixed bottom-5 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] sm:right-6 sm:w-auto sm:gap-2 sm:px-4"
        >
          <WhatsAppIcon />
          <span className="sr-only sm:not-sr-only sm:text-sm sm:font-semibold">
            Chat WhatsApp
          </span>
        </a>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SalonProvider>
        <AppRoutes />
      </SalonProvider>
    </BrowserRouter>
  );
}
