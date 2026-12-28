import React, { useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useTranslation } from 'react-i18next';
import { LogOut, ShieldCheck, Copy, Check } from 'lucide-react';
import { supabase, getSupabaseConfigSummary } from '../lib/supabase';
import { CITY_PRESETS, localizeCityName, localizeCountryName } from '../lib/prayerTimes';
import type { PrayerMethod, UserLocation, UserProfile } from '../types/redora';
import type { Locale } from '../lib/i18n';
import { LocationSelector } from '../components/LocationSelector';
import { TiltCard3D } from '../components/Spatial3D';

interface AccountViewProps {
  session: Session | null;
  profile: UserProfile;
  locale: Locale;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onNotify: (title: string, body: string) => void;
}

type AuthMode = 'login' | 'register' | 'recovery';

export const AccountView: React.FC<AccountViewProps> = ({
  session,
  profile,
  locale,
  onUpdateProfile,
  onNotify,
}) => {
  const { t } = useTranslation();
  const config = getSupabaseConfigSummary();
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [registerLocation, setRegisterLocation] = useState<UserLocation>({
    country_code: 'EG',
    country_name: 'Egypt',
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [copiedCallback, setCopiedCallback] = useState(false);

  const handleProfileLocationChange = (
    next: UserLocation,
    coords?: { latitude: number; longitude: number; cityLabel: string }
  ) => {
    const patch: Partial<UserProfile> = { ...next };
    if (coords) {
      patch.latitude = coords.latitude;
      patch.longitude = coords.longitude;
      patch.city = coords.cityLabel;
      patch.timezone = next.country_code === 'EG' ? 'Africa/Cairo' : patch.timezone;
    }
    onUpdateProfile(patch);

    // Sync strictly to authenticated user's own row (protected by auth.uid() = id RLS)
    if (supabase && session?.user) {
      void supabase
        .from('profiles')
        .update({
          country_code: next.country_code ?? null,
          country_name: next.country_name ?? null,
          governorate_id: next.governorate_id ?? null,
          governorate_ar: next.governorate_ar ?? null,
          governorate_en: next.governorate_en ?? null,
          markaz_id: next.markaz_id ?? null,
          markaz_ar: next.markaz_ar ?? null,
          markaz_en: next.markaz_en ?? null,
          locality_id: next.locality_id ?? null,
          locality_ar: next.locality_ar ?? null,
          locality_en: next.locality_en ?? null,
          custom_locality: next.custom_locality ?? null,
          ...(coords
            ? {
                latitude: coords.latitude,
                longitude: coords.longitude,
                city: coords.cityLabel,
              }
            : {}),
          updated_at: new Date().toISOString(),
        })
        .eq('id', session.user.id);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!supabase) {
      setMessage({ kind: 'error', text: t('account.supabaseMissing') });
      return;
    }

    setBusy(true);
    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage({ kind: 'ok', text: t('account.signedInMsg') });
        onNotify(t('account.signedInMsg'), t('controlCenter.cloudActive'));
      } else if (authMode === 'register') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: displayName || email.split('@')[0],
              country_code: registerLocation.country_code ?? 'EG',
              country_name: registerLocation.country_name ?? 'Egypt',
              governorate_id: registerLocation.governorate_id ?? null,
              governorate_ar: registerLocation.governorate_ar ?? null,
              governorate_en: registerLocation.governorate_en ?? null,
              markaz_id: registerLocation.markaz_id ?? null,
              markaz_ar: registerLocation.markaz_ar ?? null,
              markaz_en: registerLocation.markaz_en ?? null,
              locality_id: registerLocation.locality_id ?? null,
              locality_ar: registerLocation.locality_ar ?? null,
              locality_en: registerLocation.locality_en ?? null,
              custom_locality: registerLocation.custom_locality ?? null,
            },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        // Also mirror chosen location locally immediately for seamless UX
        onUpdateProfile({ ...registerLocation });
        setMessage({ kind: 'ok', text: t('account.registerMsg') });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage({ kind: 'ok', text: t('account.recoveryMsg') });
      }
    } catch (err) {
      setMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : t('account.authFailed'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setMessage(null);
    if (!supabase) {
      setMessage({ kind: 'error', text: t('account.googleNotReady') });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
    } catch (err) {
      setMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : t('account.googleFailed'),
      });
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage({ kind: 'ok', text: t('account.signedOutMsg') });
  };

  const copyCallback = async () => {
    try {
      await navigator.clipboard.writeText(config.callbackHint);
      setCopiedCallback(true);
      window.setTimeout(() => setCopiedCallback(false), 1800);
    } catch {
      // clipboard denied
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Profile Preferences */}
        <TiltCard3D maxTilt={1.4} className="glass-panel rounded-[28px] p-6 lg:col-span-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{t('account.profileTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {session ? t('account.signedInAs', { email: session.user.email }) : t('account.localMode')}
          </p>

          <div className="mt-5 space-y-4">
            <label className="block space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>{t('account.displayName')}</span>
              <input
                type="text"
                value={profile.display_name}
                onChange={(e) => onUpdateProfile({ display_name: e.target.value })}
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/25 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>{t('account.fallbackCity')}</span>
                <select
                  value={profile.city}
                  onChange={(e) => {
                    const preset = CITY_PRESETS.find((c) => c.name === e.target.value);
                    if (preset) {
                      const isCairo = preset.name === 'Cairo';
                      onUpdateProfile({
                        city: preset.name,
                        latitude: preset.latitude,
                        longitude: preset.longitude,
                        timezone: preset.timezone,
                        country_code: isCairo ? 'EG' : null,
                        country_name: preset.country,
                        governorate_id: null,
                        governorate_ar: null,
                        governorate_en: null,
                        markaz_id: null,
                        markaz_ar: null,
                        markaz_en: null,
                        locality_id: null,
                        locality_ar: null,
                        locality_en: null,
                        custom_locality: null,
                      });
                    }
                  }}
                  className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/35"
                >
                  {CITY_PRESETS.map((c) => (
                    <option key={c.name} value={c.name}>
                      {localizeCityName(c.name, locale)}{locale === 'ar' ? '، ' : ', '}{localizeCountryName(c.country, locale)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>{t('account.prayerMethod')}</span>
                <select
                  value={profile.prayer_method}
                  onChange={(e) => onUpdateProfile({ prayer_method: e.target.value as PrayerMethod })}
                  className="w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/35"
                >
                  {(['UmmAlQura', 'MWL', 'ISNA', 'Egyptian', 'Karachi'] as PrayerMethod[]).map((m) => (
                    <option key={m} value={m}>{t(`prayers.methods.${m}`)}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>{t('account.hydrationGoal')}</span>
              <input
                type="number"
                min={500}
                max={6000}
                step={250}
                value={profile.hydration_goal_ml}
                onChange={(e) =>
                  onUpdateProfile({ hydration_goal_ml: Math.max(500, Number(e.target.value) || 2500) })
                }
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 font-mono-nums text-sm dark:border-white/10 dark:bg-black/25"
              />
            </label>

            {session && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl bg-rose-600/15 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-600/25 dark:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                {t('account.signOut')}
              </button>
            )}
          </div>
        </TiltCard3D>

        {/* Supabase Auth Card */}
        <TiltCard3D maxTilt={1.4} className="glass-panel rounded-[28px] p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{t('account.authTitle')}</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {config.configured ? t('account.envDetected') : t('account.awaitingKeys')}
            </span>
          </div>

          <div className="mb-4 flex items-center gap-1 rounded-xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
            {([
              ['login', t('account.tabLogin')],
              ['register', t('account.tabRegister')],
              ['recovery', t('account.tabRecovery')],
            ] as Array<[AuthMode, string]>).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setAuthMode(m);
                  setMessage(null);
                }}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  authMode === m
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === 'register' && (
              <>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t('account.fullNamePlaceholder')}
                  className="w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-black/25"
                />
                <div className="rounded-2xl bg-black/[0.03] p-3.5 dark:bg-white/[0.04]">
                  <p className="mb-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {t('account.registerLocationHint')}
                  </p>
                  <LocationSelector
                    value={registerLocation}
                    locale={locale}
                    compact
                    onChange={(next) => setRegisterLocation(next)}
                  />
                </div>
              </>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('account.emailPlaceholder')}
              className="w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-black/25"
            />
            {authMode !== 'recovery' && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('account.passwordPlaceholder')}
                className="w-full rounded-xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-black/25"
              />
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 disabled:opacity-50"
            >
              {busy
                ? t('account.pleaseWait')
                : authMode === 'login'
                ? t('account.submitLogin')
                : authMode === 'register'
                ? t('account.submitRegister')
                : t('account.submitRecovery')}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
            <span>{t('common.or')}</span>
            <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleLogin}
            className="w-full rounded-xl border border-black/10 bg-white/70 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white dark:border-white/15 dark:bg-white/[0.08] dark:text-white dark:hover:bg-white/[0.14]"
          >
            {t('account.googleOAuth')}
          </button>

          {message && (
            <div
              className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs ${
                message.kind === 'ok'
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/15 text-rose-800 dark:text-rose-200'
              }`}
            >
              {message.text}
            </div>
          )}
        </TiltCard3D>
      </div>

      {/* Dedicated Full Egypt Location Section for the User's Profile */}
      <TiltCard3D maxTilt={1.2} className="glass-panel rounded-[28px] p-6">
        <LocationSelector
          value={profile}
          locale={locale}
          onChange={handleProfileLocationChange}
        />
      </TiltCard3D>

      {/* Honest Supabase & Google OAuth Setup Instructions */}
      <section className="glass-panel rounded-[28px] p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#b48a3e] dark:text-[#d4af63]" />
          <div className="min-w-0 flex-1 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t('account.setupTitle')}
            </h2>
            <p className="text-xs leading-relaxed">
              {t('account.setupBody')}{' '}
              <code className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">
                001 → 002 → 003_redora_egypt_location.sql
              </code>
            </p>
            <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
              <div className="rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.05]">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {t('account.envVarsTitle')}
                </div>
                <pre dir="ltr" className="mt-2 overflow-x-auto font-mono text-[11px] text-slate-700 dark:text-slate-300 text-start">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY`}
                </pre>
              </div>
              <div className="rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.05]">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {t('account.redirectUriTitle')}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white/70 px-3 py-2 font-mono text-[11px] dark:bg-black/30">
                  <span dir="ltr" className="truncate">{config.callbackHint}</span>
                  <button
                    type="button"
                    onClick={copyCallback}
                    aria-label={t('common.copy')}
                    className="shrink-0 text-emerald-700 dark:text-emerald-400"
                  >
                    {copiedCallback ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {t('account.redirectUriHint')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
