import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Waves } from 'lucide-react';
import LanguageSwitcher from '../common/LanguageSwitcher.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

export default function CustomerHeader() {
  const { catalogue } = useSettings();
  const { user } = useAuth();
  const { tt } = useLocale();
  const [logoError, setLogoError] = useState(false);
  const biz = catalogue?.businessSettings;
  const showLogo = biz?.logo_url && !logoError;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="mx-auto max-w-3xl px-4 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-brand-500 text-white flex items-center justify-center shrink-0 overflow-hidden">
            {showLogo ? (
              <img
                src={biz.logo_url}
                alt=""
                className="h-10 w-10 rounded-xl object-cover"
                onError={() => setLogoError(true)}
              />
            ) : (
              <Waves size={20} />
            )}
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-bold text-navy-700 text-sm truncate">
              {biz ? tt(biz, 'business_name') : 'VN Laundry'}
            </div>
            <div className="text-[11px] text-slate-400 truncate hidden sm:block">
              {biz ? tt(biz, 'slogan') : ''}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher />
          <Link
            to={user ? '/profile' : '/login'}
            className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
            aria-label="profile"
          >
            <User size={20} />
          </Link>
        </div>
      </div>
    </header>
  );
}
