import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, ChevronDown, Search, X, ShieldCheck } from 'lucide-react';
import {
  COUNTRY_OPTIONS,
  EGYPT_GOVERNORATES,
  getCentersForGovernorate,
  loadEgyptLocalities,
  matchesBilingualQuery,
  formatLocationSummary,
  type EgyptLocality,
} from '../lib/egyptLocations';
import type { UserLocation } from '../types/redora';
import type { Locale } from '../lib/i18n';

interface SearchableOption {
  value: string;
  ar: string;
  en: string;
}

interface SearchableDropdownProps {
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  noMatchesLabel: string;
  options: SearchableOption[];
  value: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  locale: Locale;
  onChange: (opt: SearchableOption | null) => void;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  label,
  placeholder,
  searchPlaceholder,
  noMatchesLabel,
  options,
  value,
  disabled,
  loading,
  loadingLabel,
  locale,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const selected = useMemo(() => options.find((o) => o.value === value) ?? null, [options, value]);

  const filtered = useMemo(() => {
    if (!search.trim()) return options.slice(0, 120);
    return options.filter((o) => matchesBilingualQuery(search, o.ar, o.en)).slice(0, 120);
  }, [options, search]);

  const formatDisplay = (opt: SearchableOption) => {
    if (!opt.en || opt.en === opt.ar) return opt.ar;
    return locale === 'ar' ? `${opt.ar} — ${opt.en}` : `${opt.en} — ${opt.ar}`;
  };

  return (
    <div ref={wrapperRef} className="relative space-y-1.5 text-xs font-medium">
      <span className="block text-slate-600 dark:text-slate-300">{label}</span>
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => {
          setOpen((v) => !v);
          setSearch('');
        }}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-black/10 bg-white/75 px-3.5 py-2.5 text-start text-sm text-slate-900 transition-colors hover:bg-white disabled:opacity-50 dark:border-white/10 dark:bg-black/30 dark:text-white"
      >
        <span className={`truncate ${selected ? '' : 'text-slate-400'}`}>
          {loading
            ? loadingLabel
            : selected
            ? formatDisplay(selected)
            : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="glass-elevated absolute start-0 end-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-black/10 p-2 shadow-xl dark:border-white/15">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-black/10 bg-white/80 py-2 ps-8 pe-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/40 dark:text-white"
            />
          </div>
          <div className="max-h-56 overflow-y-auto space-y-0.5 redora-scroll">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">{noMatchesLabel}</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                    opt.value === value
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-800 hover:bg-black/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.1]'
                  }`}
                >
                  <span className="truncate">{formatDisplay(opt)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface LocationSelectorProps {
  value: UserLocation;
  locale: Locale;
  compact?: boolean;
  onChange: (next: UserLocation, coords?: { latitude: number; longitude: number; cityLabel: string }) => void;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  value,
  locale,
  compact = false,
  onChange,
}) => {
  const { t } = useTranslation();
  const [localities, setLocalities] = useState<EgyptLocality[] | null>(null);
  const [loadingLocalities, setLoadingLocalities] = useState(false);
  const [manualMode, setManualMode] = useState(Boolean(value.custom_locality && !value.locality_id));

  const countryCode = value.country_code || 'EG';
  const isEgypt = countryCode === 'EG';

  useEffect(() => {
    if (!isEgypt || !value.markaz_id || localities !== null) return;
    setLoadingLocalities(true);
    void loadEgyptLocalities()
      .then((rows) => setLocalities(rows))
      .finally(() => setLoadingLocalities(false));
  }, [isEgypt, value.markaz_id, localities]);

  const countryOptions = useMemo<SearchableOption[]>(
    () => COUNTRY_OPTIONS.map((c) => ({ value: c.code, ar: c.name_ar, en: c.name_en })),
    []
  );

  const govOptions = useMemo<SearchableOption[]>(
    () => EGYPT_GOVERNORATES.map((g) => ({ value: g.id, ar: g.name_ar, en: g.name_en })),
    []
  );

  const centerOptions = useMemo<SearchableOption[]>(() => {
    return getCentersForGovernorate(value.governorate_id).map((c) => ({
      value: c.id,
      ar: c.name_ar,
      en: c.name_en,
    }));
  }, [value.governorate_id]);

  const localityOptions = useMemo<SearchableOption[]>(() => {
    if (!localities || !value.markaz_id) return [];
    return localities
      .filter((l) => l.center_id === value.markaz_id)
      .map((l) => ({ value: l.id, ar: l.name_ar, en: l.name_en }));
  }, [localities, value.markaz_id]);

  const summary = formatLocationSummary(value, locale);

  const handleCountryChange = (opt: SearchableOption | null) => {
    if (!opt) return;
    if (opt.value === 'EG') {
      onChange({
        country_code: 'EG',
        country_name: 'Egypt',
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
    } else {
      onChange({
        country_code: opt.value,
        country_name: opt.en,
        governorate_id: null,
        governorate_ar: null,
        governorate_en: null,
        markaz_id: null,
        markaz_ar: null,
        markaz_en: null,
        locality_id: null,
        locality_ar: null,
        locality_en: null,
        custom_locality: value.custom_locality || null,
      });
    }
  };

  const handleGovernorateChange = (opt: SearchableOption | null) => {
    if (!opt) return;
    const gov = EGYPT_GOVERNORATES.find((g) => g.id === opt.value);
    setManualMode(false);
    onChange(
      {
        country_code: 'EG',
        country_name: 'Egypt',
        governorate_id: opt.value,
        governorate_ar: opt.ar,
        governorate_en: opt.en,
        markaz_id: null,
        markaz_ar: null,
        markaz_en: null,
        locality_id: null,
        locality_ar: null,
        locality_en: null,
        custom_locality: null,
      },
      gov ? { latitude: gov.lat, longitude: gov.lng, cityLabel: locale === 'ar' ? gov.name_ar : gov.name_en } : undefined
    );
  };

  const handleMarkazChange = (opt: SearchableOption | null) => {
    if (!opt) return;
    setManualMode(false);
    onChange({
      ...value,
      country_code: 'EG',
      country_name: 'Egypt',
      markaz_id: opt.value,
      markaz_ar: opt.ar,
      markaz_en: opt.en,
      locality_id: null,
      locality_ar: null,
      locality_en: null,
      custom_locality: null,
    });
  };

  const handleLocalityChange = (opt: SearchableOption | null) => {
    if (!opt) return;
    setManualMode(false);
    onChange({
      ...value,
      locality_id: opt.value,
      locality_ar: opt.ar,
      locality_en: opt.en || null,
      custom_locality: null,
    });
  };

  const handleClear = () => {
    setManualMode(false);
    onChange({
      country_code: 'EG',
      country_name: 'Egypt',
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
  };

  return (
    <div className="space-y-3.5">
      {!compact && (
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {t('location.sectionTitle')}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {t('location.sectionSubtitle')}
            </p>
          </div>
          {(value.governorate_id || value.custom_locality) && (
            <button
              type="button"
              onClick={handleClear}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-black/[0.05] px-2.5 py-1 text-[11px] text-slate-600 hover:bg-rose-500/15 hover:text-rose-600 dark:bg-white/[0.08] dark:text-slate-300"
            >
              <X className="h-3 w-3" />
              {t('location.clearLocation')}
            </button>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <SearchableDropdown
          label={t('location.country')}
          placeholder={t('location.country')}
          searchPlaceholder={t('location.searchPlaceholder')}
          noMatchesLabel={t('location.noMatches')}
          options={countryOptions}
          value={countryCode}
          locale={locale}
          onChange={handleCountryChange}
        />

        {isEgypt ? (
          <>
            <SearchableDropdown
              label={t('location.governorate')}
              placeholder={t('location.selectGovernorate')}
              searchPlaceholder={t('location.searchPlaceholder')}
              noMatchesLabel={t('location.noMatches')}
              options={govOptions}
              value={value.governorate_id ?? ''}
              locale={locale}
              onChange={handleGovernorateChange}
            />

            <SearchableDropdown
              label={t('location.markaz')}
              placeholder={t('location.selectMarkaz')}
              searchPlaceholder={t('location.searchPlaceholder')}
              noMatchesLabel={t('location.noMatches')}
              options={centerOptions}
              value={value.markaz_id ?? ''}
              disabled={!value.governorate_id}
              locale={locale}
              onChange={handleMarkazChange}
            />

            {!manualMode ? (
              <SearchableDropdown
                label={t('location.locality')}
                placeholder={t('location.selectLocality')}
                searchPlaceholder={t('location.searchPlaceholder')}
                noMatchesLabel={t('location.noMatches')}
                options={localityOptions}
                value={value.locality_id ?? ''}
                disabled={!value.markaz_id}
                loading={loadingLocalities}
                loadingLabel={t('location.loadingLocalities')}
                locale={locale}
                onChange={handleLocalityChange}
              />
            ) : (
              <label className="block space-y-1.5 text-xs font-medium">
                <span className="text-slate-600 dark:text-slate-300">{t('location.locality')}</span>
                <input
                  type="text"
                  maxLength={120}
                  value={value.custom_locality ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      locality_id: null,
                      locality_ar: null,
                      locality_en: null,
                      custom_locality: e.target.value,
                    })
                  }
                  placeholder={t('location.manualPlaceholder')}
                  className="w-full rounded-xl border border-black/10 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/30 dark:text-white"
                />
              </label>
            )}
          </>
        ) : (
          <label className="block space-y-1.5 text-xs font-medium">
            <span className="text-slate-600 dark:text-slate-300">{t('location.locality')}</span>
            <input
              type="text"
              maxLength={120}
              value={value.custom_locality ?? ''}
              onChange={(e) => onChange({ ...value, custom_locality: e.target.value })}
              placeholder={t('location.externalCityPlaceholder')}
              className="w-full rounded-xl border border-black/10 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-black/30 dark:text-white"
            />
          </label>
        )}
      </div>

      {isEgypt && value.markaz_id && (
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={manualMode}
            onChange={(e) => {
              const checked = e.target.checked;
              setManualMode(checked);
              if (checked) {
                onChange({ ...value, locality_id: null, locality_ar: null, locality_en: null });
              } else {
                onChange({ ...value, custom_locality: null });
              }
            }}
            className="h-3.5 w-3.5 rounded accent-emerald-600"
          />
          <span>{t('location.manualToggle')}</span>
        </label>
      )}

      {summary && (
        <div className="rounded-xl bg-emerald-600/10 px-3.5 py-2 text-xs text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
          <span className="font-semibold">{t('location.savedSummary')}</span>{' '}
          <span>{summary}</span>
        </div>
      )}

      {!compact && (
        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b48a3e] dark:text-[#d4af63]" />
          <span>
            {t('location.privacyNote')} {t('location.approxCoordsNote')}
          </span>
        </p>
      )}
    </div>
  );
};
