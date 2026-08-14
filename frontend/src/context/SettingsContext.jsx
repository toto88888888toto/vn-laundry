import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { dataService } from '../services/dataService.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [catalogue, setCatalogue] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const cat = await dataService.getCatalogue();
      setCatalogue(cat);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SettingsContext.Provider value={{ catalogue, loading, reload: load }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
