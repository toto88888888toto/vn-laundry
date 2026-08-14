import { createContext, useContext, useEffect, useState } from 'react';

// Auth abstraction. Local mode stores a lightweight profile in localStorage.
// Structured so Supabase Auth (and later OTP) can drop in behind the same API.
const AuthContext = createContext(null);
const USER_KEY = 'vn_user';
const USERS_KEY = 'vn_users';

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const persist = (u) => {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  };

  const register = async ({ name, phone, email, password }) => {
    const users = readUsers();
    if (users.some((u) => u.email === email || u.phone === phone)) {
      return { ok: false, error: 'exists' };
    }
    const u = { id: `u_${Date.now()}`, name, phone, email, password, addresses: [] };
    users.push(u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _p, ...safe } = u;
    persist(safe);
    return { ok: true };
  };

  const login = async ({ identifier, password }) => {
    const users = readUsers();
    const u = users.find(
      (x) => (x.email === identifier || x.phone === identifier) && x.password === password
    );
    if (!u) return { ok: false, error: 'invalid' };
    const { password: _p, ...safe } = u;
    persist(safe);
    return { ok: true };
  };

  const logout = () => persist(null);

  const saveAddress = (address) => {
    if (!user) return;
    const users = readUsers();
    const idx = users.findIndex((x) => x.id === user.id);
    if (idx === -1) return;
    users[idx].addresses = [...(users[idx].addresses || []), { id: `a_${Date.now()}`, ...address }];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _p, ...safe } = users[idx];
    persist(safe);
  };

  return (
    <AuthContext.Provider value={{ user, ready, register, login, logout, saveAddress }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
