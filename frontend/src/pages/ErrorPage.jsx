import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Waves } from 'lucide-react';

// Generic error page. code: 404 | 403 | 500
export default function ErrorPage({ code = 404 }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-slate-50">
      <div className="h-16 w-16 rounded-2xl bg-brand-500 text-white flex items-center justify-center mb-4">
        <Waves size={30} />
      </div>
      <div className="text-5xl font-extrabold text-brand-500">{code}</div>
      <h1 className="text-lg font-bold text-slate-800 mt-2">{t(`errors.${code}title`)}</h1>
      <p className="text-sm text-slate-500 mt-1 max-w-xs">{t(`errors.${code}sub`)}</p>
      <Link to="/" className="btn-primary mt-6">{t('errors.goHome')}</Link>
    </div>
  );
}
