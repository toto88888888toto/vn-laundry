import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Shirt, WashingMachine, Wind, Truck, ArrowRight, Search,
  ClipboardCheck, PackageCheck, CalendarCheck, CheckCircle2,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

const serviceCards = [
  { icon: WashingMachine, key: 'laundry' },
  { icon: Shirt, key: 'selfService' },
  { icon: Wind, key: 'ironing' },
  { icon: Truck, key: 'pickupDelivery' },
];

const steps = [
  { icon: ClipboardCheck, key: 'step1' },
  { icon: Shirt, key: 'step2' },
  { icon: PackageCheck, key: 'step3' },
  { icon: CheckCircle2, key: 'step4' },
];

export default function Home() {
  const { t } = useTranslation();
  const { catalogue } = useSettings();
  const { tt } = useLocale();
  const navigate = useNavigate();
  const biz = catalogue?.businessSettings;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-accent-300 to-accent-500 text-navy-900 p-6 sm:p-8 shadow-card">
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-navy-900">
          {biz ? tt(biz, 'business_name') : t('home.heroTitle')}
        </h1>
        <p className="mt-1 text-brand-700 font-bold">
          {biz ? tt(biz, 'slogan') : t('home.heroSlogan')}
        </p>
        <p className="mt-3 text-sm text-navy-900/80 max-w-md">{t('home.heroSub')}</p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/book')}
            className="btn bg-brand-700 text-white font-bold hover:bg-brand-800 shadow-card"
          >
            {t('home.bookNow')} <ArrowRight size={18} />
          </button>
          <Link
            to="/track"
            className="btn bg-white text-brand-700 border-2 border-white hover:bg-brand-50"
          >
            <Search size={18} /> {t('home.trackOrder')}
          </Link>
        </div>
      </section>

      {/* Services */}
      <section>
        <h2 className="text-lg font-bold text-slate-800 mb-3">{t('home.servicesTitle')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {serviceCards.map(({ icon: Icon, key }) => (
            <button
              key={key}
              onClick={() => navigate('/book')}
              className="card p-4 text-left hover:shadow-card-hover transition active:scale-[0.99]"
            >
              <div className="h-11 w-11 rounded-xl bg-accent-100 text-brand-700 flex items-center justify-center mb-3">
                <Icon size={22} />
              </div>
              <div className="font-semibold text-slate-800 text-sm">{t(`services.${key}`)}</div>
              <div className="text-xs text-slate-500 mt-1">{t(`services.${key}Desc`)}</div>
            </button>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-lg font-bold text-slate-800 mb-3">{t('home.howTitle')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {steps.map(({ icon: Icon, key }, i) => (
            <div key={key} className="card p-4 text-center">
              <div className="mx-auto h-11 w-11 rounded-full bg-brand-500 text-white flex items-center justify-center mb-2 relative">
                <Icon size={20} />
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent-400 text-navy-900 text-[11px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div className="text-xs font-medium text-slate-700">{t(`home.${key}`)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card p-6 text-center">
        <h3 className="font-bold text-slate-800">{t('home.ctaTitle')}</h3>
        <p className="text-sm text-slate-500 mt-1">{t('home.ctaSub')}</p>
        <button onClick={() => navigate('/book')} className="btn-primary mt-4 w-full sm:w-auto sm:px-10">
          {t('home.bookNow')} <ArrowRight size={18} />
        </button>
      </section>
    </div>
  );
}
