import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { SalonProvider, useSalon } from './context/SalonContext';
import { CustomerPortal } from './components/customer/CustomerPortal';
import { AdminPortal } from './components/admin/AdminPortal';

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

function AppShell() {
  const [role, setRole] = useState(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'customer'
  );

  useEffect(() => {
    const onPopState = () => {
      setRole(window.location.pathname.startsWith('/admin') ? 'admin' : 'customer');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const switchRole = (nextRole) => {
    setRole(nextRole);
    const targetPath = nextRole === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#FBE8EE] via-[#F7DDE6] to-[#F3CFD9] relative">
      <ToastBanner />

      {/* Desktop Floating Role Switcher Pill */}
      <div className="hidden md:flex fixed top-5 right-6 z-40 items-center gap-1 rounded-full bg-white/90 backdrop-blur-md p-1.5 shadow-lg border border-[#F3C6D3]">
        <button
          type="button"
          onClick={() => switchRole('customer')}
          className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            role === 'customer'
              ? 'bg-[#882D49] text-white shadow-sm'
              : 'text-[#882D49] hover:bg-[#FCE4EC]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Customer Mode</span>
        </button>
        <button
          type="button"
          onClick={() => switchRole('admin')}
          className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            role === 'admin'
              ? 'bg-[#882D49] text-white shadow-sm'
              : 'text-[#882D49] hover:bg-[#FCE4EC]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Admin Mode</span>
        </button>
      </div>

      {/* Centered Mobile-First App Frame */}
      <div className="max-w-[430px] mx-auto min-h-screen shadow-2xl md:border-x md:border-pink-200 bg-[#FDF2F5] relative">
        {/* Compact Mobile Quick Switcher (shown only on < md when in Customer mode top-right) */}
        {role === 'customer' && (
          <div className="md:hidden fixed bottom-3 right-3 z-40">
            <button
              type="button"
              onClick={() => switchRole('admin')}
              className="rounded-full bg-white/95 backdrop-blur-md px-3 py-1.5 text-[11px] font-bold text-[#882D49] border border-[#F3C6D3] shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {role === 'customer' ? (
            <motion.div
              key="portal-customer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <CustomerPortal />
            </motion.div>
          ) : (
            <motion.div
              key="portal-admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <AdminPortal onSwitchToCustomer={() => switchRole('customer')} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SalonProvider>
      <AppShell />
    </SalonProvider>
  );
}
