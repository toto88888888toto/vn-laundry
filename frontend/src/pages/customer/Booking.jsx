import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BookingStepper from '../../components/customer/BookingStepper.jsx';
import StickyActionBar from '../../components/customer/StickyActionBar.jsx';
import StepService from '../../components/customer/steps/StepService.jsx';
import StepClothes from '../../components/customer/steps/StepClothes.jsx';
import StepPickup from '../../components/customer/steps/StepPickup.jsx';
import StepConfirm from '../../components/customer/steps/StepConfirm.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePrice } from '../../hooks/usePrice.js';
import { dataService } from '../../services/dataService.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function Booking() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { draft, reset } = useBooking();
  const { catalogue, loading } = useSettings();
  const { user } = useAuth();
  const price = usePrice();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [guest, setGuest] = useState({ name: '', phone: '', email: '' });

  if (loading || !catalogue) return <LoadingSpinner full label={t('common.loading')} />;

  // ---- per-step validation ----
  const validateStep = () => {
    if (step === 1) {
      if (!draft.serviceType) return t('validation.serviceRequired');
      if (draft.serviceType === 'self_service' && !draft.machineId)
        return t('validation.serviceRequired');
      if (draft.serviceType === 'laundry' && !draft.serviceId)
        return t('validation.serviceRequired');
      return null;
    }
    if (step === 2) {
      if (draft.serviceType === 'self_service') return null;
      if (draft.clothesMode === 'detailed' || draft.serviceType === 'iron_only') {
        const total = Object.values(draft.items).reduce((s, v) => s + (v.qty || 0), 0);
        if (total <= 0) return t('validation.clothesRequired');
      } else if (draft.clothesMode === 'quick') {
        const q = draft.quickMode === 'weight' ? draft.quickWeight : draft.quickPieces;
        if (!q || q <= 0) return t('validation.clothesRequired');
      } else {
        return t('validation.clothesRequired');
      }
      return null;
    }
    if (step === 3) {
      if (!draft.bookingDate) return t('validation.dateRequired');
      if (!draft.bookingTime) return t('validation.timeRequired');
      if (draft.pickupMethod === 'pickup') {
        const a = draft.pickupAddress;
        if (!a?.phone || !a?.village) return t('validation.addressRequired');
      }
      if (draft.returnMethod === 'delivery') {
        const a = draft.deliveryAddress;
        if (!a?.phone || !a?.village) return t('validation.addressRequired');
      }
      return null;
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (step === 1) {
      navigate('/');
      return;
    }
    setStep((s) => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirm = async () => {
    // customer info
    const customer = user
      ? { id: user.id, name: user.name, phone: user.phone, email: user.email }
      : { name: guest.name, phone: guest.phone, email: guest.email };

    if (!customer.name) return toast.error(t('validation.nameRequired'));
    if (!customer.phone) return toast.error(t('validation.phoneRequired'));
    if (!confirmed) return toast.error(t('validation.mustConfirm'));

    setSubmitting(true);
    try {
      const booking = await dataService.createBooking({
        draft: { ...draft, language: i18n.language },
        customer,
        price,
      });
      reset();
      setConfirmed(false);
      toast.success(t('toast.bookingCreated'));
      navigate('/success', { state: { booking } });
    } catch (e) {
      toast.error(t('toast.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-40 md:pb-28">
      <BookingStepper current={step} />

      {step === 1 && <StepService />}
      {step === 2 && <StepClothes />}
      {step === 3 && <StepPickup />}
      {step === 4 && (
        <StepConfirm
          price={price}
          guest={guest}
          setGuest={setGuest}
          confirmed={confirmed}
          setConfirmed={setConfirmed}
        />
      )}

      <StickyActionBar
        count={price?.count}
        price={price}
        onBack={handleBack}
        onNext={step === 4 ? handleConfirm : handleNext}
        nextLabel={step === 4 ? t('booking.confirmBooking') : t('common.continue')}
        nextLoading={submitting}
      />
    </div>
  );
}
