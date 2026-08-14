import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves } from 'lucide-react';
import { useAdminAuth, DEMO_ADMINS } from '../../context/AdminAuthContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const { lang } = useLocale();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.ok) navigate('/admin');
    else setError(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="h-14 w-14 rounded-2xl bg-brand-500 text-white flex items-center justify-center mb-3">
            <Waves size={28} />
          </div>
          <h1 className="text-white font-bold text-lg">Admin Login</h1>
          <p className="text-slate-400 text-sm">VN Soukkaserm Phaluay Laundry</p>
        </div>

        <form onSubmit={submit} className="bg-white rounded-2xl p-6 space-y-3">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">{lang === 'lo' ? 'ລະຫັດຜ່ານ' : 'Password'}</label>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {error && <div className="text-sm text-red-500">Invalid credentials</div>}
          <button className="btn-primary btn-block">{lang === 'lo' ? 'ເຂົ້າສູ່ລະບົບ' : 'Log in'}</button>
        </form>

        <div className="mt-4 bg-slate-800 rounded-xl p-4 text-xs text-slate-300">
          <div className="font-semibold text-slate-200 mb-1">Demo accounts (local mode)</div>
          {DEMO_ADMINS.map((a) => (
            <button
              key={a.email}
              onClick={() => setForm({ email: a.email, password: a.password })}
              className="block w-full text-left hover:text-white py-0.5"
            >
              {a.role}: {a.email} / {a.password}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
