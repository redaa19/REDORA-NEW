import React from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, ExternalLink } from 'lucide-react';
import { TiltCard3D } from './Spatial3D';

const CONTACT_PHONE_DISPLAY = '01064315604';
const CONTACT_PHONE_HREF = 'tel:+201064315604';
const INSTAGRAM_URL = 'https://www.instagram.com/reda_74h?fqnt=bXdteWhzbjI4am5i';
const FACEBOOK_URL = 'https://www.facebook.com/share/1CpLE5HFZR/';

const InstagramIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5.5" />
    <circle cx="12" cy="12" r="4.3" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M13.5 22v-8.6h2.9l.44-3.36H13.5V7.9c0-.97.27-1.64 1.67-1.64H17V3.24A23.7 23.7 0 0 0 14.35 3c-2.62 0-4.42 1.6-4.42 4.54v2.5H7v3.36h2.93V22h3.57Z" />
  </svg>
);

export const ContactSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="redora-contact-heading"
      className="glass-panel rounded-[28px] p-6"
    >
      <div className="mb-5 text-start">
        <h2
          id="redora-contact-heading"
          className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          {t('contact.title')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {t('contact.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Phone Number */}
        <TiltCard3D maxTilt={3.5} className="rounded-2xl bg-black/[0.035] transition-colors hover:bg-emerald-600/10 dark:bg-white/[0.05] dark:hover:bg-emerald-500/14">
          <a
            href={CONTACT_PHONE_HREF}
            aria-label={`${t('contact.phoneLabel')}: ${CONTACT_PHONE_DISPLAY}`}
            className="flex items-center gap-3.5 p-4 text-start focus-visible:outline-2 focus-visible:outline-emerald-500 rounded-2xl"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <Phone className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {t('contact.phoneLabel')}
              </span>
              <span dir="ltr" className="block font-mono-nums text-sm font-semibold text-slate-900 dark:text-white">
                {CONTACT_PHONE_DISPLAY}
              </span>
              <span className="block text-[11px] text-emerald-700 dark:text-emerald-400">
                {t('contact.phoneAction')}
              </span>
            </span>
          </a>
        </TiltCard3D>

        {/* Instagram */}
        <TiltCard3D maxTilt={3.5} className="rounded-2xl bg-black/[0.035] transition-colors hover:bg-[#d4af63]/14 dark:bg-white/[0.05] dark:hover:bg-[#d4af63]/16">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('contact.instagramLabel')}
            className="flex items-center gap-3.5 p-4 text-start focus-visible:outline-2 focus-visible:outline-emerald-500 rounded-2xl"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f58529]/20 via-[#dd2a7b]/20 to-[#8134af]/20 text-pink-600 dark:text-pink-400">
              <InstagramIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                {t('contact.instagramLabel')}
              </span>
              <span dir="ltr" className="block truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                @reda_74h
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#9a732f] dark:text-[#d4af63]">
                {t('contact.instagramAction')}
                <ExternalLink className="h-3 w-3" />
              </span>
            </span>
          </a>
        </TiltCard3D>

        {/* Facebook */}
        <TiltCard3D maxTilt={3.5} className="rounded-2xl bg-black/[0.035] transition-colors hover:bg-blue-500/12 dark:bg-white/[0.05] dark:hover:bg-blue-500/16">
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('contact.facebookLabel')}
            className="flex items-center gap-3.5 p-4 text-start focus-visible:outline-2 focus-visible:outline-emerald-500 rounded-2xl"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
              <FacebookIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                {t('contact.facebookLabel')}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-blue-700 dark:text-blue-400">
                {t('contact.facebookAction')}
                <ExternalLink className="h-3 w-3" />
              </span>
            </span>
          </a>
        </TiltCard3D>
      </div>
    </section>
  );
};
