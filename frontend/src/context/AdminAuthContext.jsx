import { createContext, useContext, useEffect, useState } from 'react';

// Lightweight admin session for local/demo mode. In production this is backed
// by Supabase Auth + a user_roles table and role-based route protection.
const AdminAuthContext = createContext(null);
const KEY = 'vn_admin';

// Demo credentials (local mode only). Replace with Supabase Auth in production.
const DEMO_ADMINS = [
  { email: 'admin@vnlaundry.la', password: 'admin123', name: 'Super Admin', role: 'super_admin' },
  { email: 'staff@vnlaundry.la', password: 'staff123', name: 'Staff', role: 'staff' },
  { email: 'driver@vnlaundry.la', password: 'driver123', name: 'Driver', role: 'driver' },
];

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setAdmin(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const login = async ({ email, password }) => {
    const found = DEMO_ADMINS.find((a) => a.email === email && a.password === password);
    if (!found) return { ok: false };
    const { password: _p, ...safe } = found;
    setAdmin(safe);
    localStorage.setItem(KEY, JSON.stringify(safe));
    return { ok: true, admin: safe };
  };

  const logout = () => {
    setAdmin(null);
    localStorage.removeItem(KEY);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, ready, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
export { DEMO_ADMINS };
