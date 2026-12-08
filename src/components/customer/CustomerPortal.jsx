import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HomePage } from './HomePage';
import { TreatmentSelectionPage } from './TreatmentSelectionPage';
import { BookingFormPage } from './BookingFormPage';
import { BookingSummaryPage } from './BookingSummaryPage';

export function CustomerPortal() {
  const [step, setStep] = useState('home'); // 'home' | 'treatment' | 'booking' | 'summary'
  const [category, setCategory] = useState('Eyelash');
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [lastBooking, setLastBooking] = useState(null);

  const goHome = () => {
    setStep('home');
    setSelectedTreatment(null);
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'home' && (
        <motion.div
          key="cust-home"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
        >
          <HomePage
            onSelectCategory={(cat) => {
              setCategory(cat);
              setSelectedTreatment(null);
              setStep('treatment');
            }}
          />
        </motion.div>
      )}

      {step === 'treatment' && (
        <motion.div
          key={`cust-treatment-${category}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.22 }}
        >
          <TreatmentSelectionPage
            category={category}
            initialSelectedId={selectedTreatment?.id}
            onBack={goHome}
            onProceed={(trt) => {
              setSelectedTreatment(trt);
              setStep('booking');
            }}
          />
        </motion.div>
      )}

      {step === 'booking' && selectedTreatment && (
        <motion.div
          key="cust-booking"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.22 }}
        >
          <BookingFormPage
            treatment={selectedTreatment}
            onBack={() => setStep('treatment')}
            onSuccess={(createdBooking) => {
              setLastBooking(createdBooking);
              setStep('summary');
            }}
          />
        </motion.div>
      )}

      {step === 'summary' && lastBooking && (
        <motion.div
          key="cust-summary"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.24 }}
        >
          <BookingSummaryPage booking={lastBooking} onBackHome={goHome} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
