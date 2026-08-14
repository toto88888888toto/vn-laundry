import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await login({ identifier: form.email || form.phone, password: form.password });
        if (!res.ok) return toast.error(t('common.somethingWrong'));
      } else {
        if (!form.name || !form.phone || !form.password)
          return toast.error(t('validation.nameRequired'));
        const res = await register(form);
        if (!res.ok) return toast.error(t('common.somethingWrong'));
      }
      navigate('/profile');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto animate-fade-in py-4">
      <h1 className="text-xl font-extrabold text-slate-800 text-center">
        {mode === 'login' ? t('auth.login') : t('auth.register')}
      </h1>

      <form onSubmit={submit} className="card p-5 mt-5 space-y-3">
        {mode === 'register' && (
          <div>
            <label className="label">{t('auth.fullName')}</label>
            <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
        )}
        <div>
          <label className="label">{mode === 'register' ? t('auth.phone') : `${t('auth.email')} / ${t('auth.phone')}`}</label>
          <input
            className="input"
            value={mode === 'register' ? form.phone : form.email}
            onChange={(e) => set(mode === 'register' ? 'phone' : 'email', e.target.value)}
          />
        </div>
        {mode === 'register' && (
          <div>
            <label className="label">{t('auth.email')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
            <input className="input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
        )}
        <div>
          <label className="label">{t('auth.password')}</label>
          <input className="input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} />
        </div>
        <button disabled={busy} className="btn-primary btn-block">
          {mode === 'login' ? t('auth.loginCta') : t('auth.registerCta')}
        </button>
      </form>

      <div className="text-center text-sm text-slate-500 mt-4">
        {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
        <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-brand-600 font-semibold">
          {mode === 'login' ? t('auth.register') : t('auth.login')}
        </button>
      </div>

      <div className="text-center mt-4">
        <Link to="/book" className="text-sm text-slate-400 underline">
          {t('auth.guestContinue')}
        </Link>
      </div>
    </div>
  );
}
