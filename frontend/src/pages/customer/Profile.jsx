import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, MapPin, Bell, Globe, LogOut, LogIn, Phone, Mail, Info, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';
import LanguageSwitcher from '../../components/common/LanguageSwitcher.jsx';

export default function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { catalogue } = useSettings();
  const { tt } = useLocale();
  const biz = catalogue?.businessSettings;

  return (
    <div className="max-w-md mx-auto animate-fade-in space-y-4">
      <h1 className="text-lg font-bold text-slate-800">{t('profile.title')}</h1>

      <div className="card p-5 flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center">
          <User size={28} />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-slate-800">{user ? user.name : t('profile.guest')}</div>
          {user ? (
            <div className="text-sm text-slate-500">{user.phone || user.email}</div>
          ) : (
            <div className="text-sm text-slate-500">{t('profile.loginPrompt')}</div>
          )}
        </div>
      </div>

      {!user && (
        <button onClick={() => navigate('/login')} className="btn-primary btn-block">
          <LogIn size={18} /> {t('auth.login')}
        </button>
      )}

      <div className="card divide-y divide-slate-100">
        <Row icon={Globe} label={t('profile.language')} right={<LanguageSwitcher />} />
        <Row
          icon={Info}
          label={t('about.title')}
          to="/about"
          right={<ChevronRight size={16} className="text-slate-300" />}
        />
        {user && (
          <Row
            icon={MapPin}
            label={t('profile.myAddresses')}
            right={<span className="text-sm text-slate-400">{user.addresses?.length || 0}</span>}
          />
        )}
        <Row icon={Bell} label={t('profile.notifications')} right={<span className="text-sm text-slate-400">{t('common.comingSoon')}</span>} />
      </div>

      {/* Business contact */}
      {biz && (
        <div className="card p-4 space-y-2 text-sm">
          <div className="font-semibold text-slate-700">{tt(biz, 'business_name')}</div>
          {biz.phone && (
            <a href={`tel:${biz.phone}`} className="flex items-center gap-2 text-slate-600">
              <Phone size={15} /> {biz.phone}
            </a>
          )}
          {biz.email && (
            <a href={`mailto:${biz.email}`} className="flex items-center gap-2 text-slate-600">
              <Mail size={15} /> {biz.email}
            </a>
          )}
          {biz.address_en && (
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin size={15} /> {tt(biz, 'address')}
            </div>
          )}
        </div>
      )}

      {user && (
        <button onClick={logout} className="btn-ghost btn-block text-red-500">
          <LogOut size={18} /> {t('nav.logout')}
        </button>
      )}

      <Link to="/admin" className="block text-center text-xs text-slate-300 pt-4">
        Admin
      </Link>
    </div>
  );
}

function Row({ icon: Icon, label, right, to }) {
  const content = (
    <>
      <span className="flex items-center gap-3 text-slate-700 font-medium">
        <Icon size={18} className="text-brand-400" /> {label}
      </span>
      {right}
    </>
  );
  if (to) {
    return (
      <Link to={to} className="flex items-center justify-between p-4">
        {content}
      </Link>
    );
  }
  return <div className="flex items-center justify-between p-4">{content}</div>;
}
