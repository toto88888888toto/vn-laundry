import { useMemo } from 'react';
import { calculatePrice } from '../utils/pricing.js';
import { useBooking } from '../context/BookingContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

// Live price for the current booking draft. Recomputes whenever the draft or
// catalogue changes — this drives the sticky total during booking.
export function usePrice() {
  const { draft } = useBooking();
  const { catalogue } = useSettings();

  return useMemo(() => {
    if (!catalogue) return null;
    return calculatePrice(draft, catalogue);
  }, [draft, catalogue]);
}
