import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Info, HelpCircle, Phone, Mail, MapPin, MessageCircle, Facebook,
  CalendarPlus, Search, ChevronRight,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

const faqKeys = ['faq1', 'faq2', 'faq3', 'faq4'];

// Public "About" page — two clear halves:
//   1. Owner section: who the shop is + how to contact/find it (from businessSettings)
//   2. Customer section: self-service FAQ + quick links to book/track
export default function About() {
  const { t } = useTranslation();
  const { catalogue } = useSettings();
  const { tt } = useLocale();
  const navigate = useNavigate();
  const biz = catalogue?.businessSettings;
  const bizName = biz ? tt(biz, 'business_name') : t('common.appName');
  const waLink = biz?.whatsapp_number
    ? `https://wa.me/${biz.whatsapp_number.replace(/[^\d]/g, '')}`
    : null;

  return (
    <div className="max-w-md mx-auto animate-fade-in space-y-8">
      <h1 className="text-lg font-bold text-slate-800">{t('about.title')}</h1>

      {/* ---------------- On behalf of the Owner ---------------- */}
      <section className="card p-5 space-y-4">
        <div className="flex items-center gap-2 text-brand-600">
          <Info size={18} />
          <h2 className="font-bold text-slate-800">{t('about.ownerTitle')}</h2>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          {t('about.ownerBody', { name: bizName })}
        </p>

        {biz && (
          <div className="pt-3 border-t border-slate-100 space-y-2.5 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t('about.contactTitle')}
            </div>

            {biz.phone && (
              <a href={`tel:${biz.phone}`} className="flex items-center gap-2 text-slate-600 hover:text-brand-600">
                <Phone size={15} className="text-brand-400 shrink-0" /> {biz.phone}
              </a>
            )}
            {biz.email && (
              <a href={`mailto:${biz.email}`} className="flex items-center gap-2 text-slate-600 hover:text-brand-600">
                <Mail size={15} className="text-brand-400 shrink-0" /> {biz.email}
              </a>
            )}
            {biz.address_en && (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin size={15} className="text-brand-400 shrink-0" /> {tt(biz, 'address')}
              </div>
            )}
            {waLink && (
              <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-600 hover:text-brand-600">
                <MessageCircle size={15} className="text-brand-400 shrink-0" /> {t('about.whatsapp')}
              </a>
            )}
            {biz.facebook_url && (
              <a href={biz.facebook_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-600 hover:text-brand-600">
                <Facebook size={15} className="text-brand-400 shrink-0" /> Facebook
              </a>
            )}
            {biz.google_maps_url && (
              <a
                href={biz.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-brand-600 font-medium"
              >
                <MapPin size={15} className="shrink-0" /> {t('about.viewMap')} <ChevronRight size={14} />
              </a>
            )}
          </div>
        )}
      </section>

      {/* ---------------- On behalf of the Customer ---------------- */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-brand-600">
          <HelpCircle size={18} />
          <h2 className="font-bold text-slate-800">{t('about.customerTitle')}</h2>
        </div>
        <p className="text-sm text-slate-500 -mt-2">{t('about.customerSub')}</p>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/book')}
            className="card p-4 text-left hover:shadow-card-hover transition active:scale-[0.99]"
          >
            <CalendarPlus size={20} className="text-brand-500 mb-2" />
            <div className="text-sm font-semibold text-slate-800">{t('home.bookNow')}</div>
          </button>
          <button
            onClick={() => navigate('/track')}
            className="card p-4 text-left hover:shadow-card-hover transition active:scale-[0.99]"
          >
            <Search size={20} className="text-brand-500 mb-2" />
            <div className="text-sm font-semibold text-slate-800">{t('home.trackOrder')}</div>
          </button>
        </div>

        {/* FAQ */}
        <div className="card divide-y divide-slate-100">
          <div className="p-4 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t('about.faqTitle')}
          </div>
          {faqKeys.map((key) => (
            <div key={key} className="p-4">
              <div className="font-semibold text-slate-700 text-sm">{t(`about.${key}q`)}</div>
              <div className="text-sm text-slate-500 mt-1 leading-relaxed">{t(`about.${key}a`)}</div>
            </div>
          ))}
        </div>

        {/* Still need help */}
        {(biz?.phone || waLink) && (
          <div className="card p-5 text-center">
            <div className="font-semibold text-slate-800 text-sm">{t('about.needHelp')}</div>
            <div className="text-xs text-slate-500 mt-1">{t('about.needHelpSub')}</div>
            <div className="mt-4 flex justify-center gap-2">
              {biz?.phone && (
                <a href={`tel:${biz.phone}`} className="btn-secondary">
                  <Phone size={16} /> {t('about.call')}
                </a>
              )}
              {waLink && (
                <a href={waLink} target="_blank" rel="noreferrer" className="btn-secondary">
                  <MessageCircle size={16} /> {t('about.whatsapp')}
                </a>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
