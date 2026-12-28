import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
} from 'date-fns';
import {
  Play,
  Pause,
  CloudSun,
  Download,
  ClipboardCopy,
  Shield,
  Plus,
  Trash2,
  Newspaper,
  Puzzle,
  Smartphone,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type {
  ClipboardItem,
  DownloadItem,
  PluginItem,
  ShelfItem,
  WorkspaceState,
} from '../types/redora';
import { AMBIENT_TRACKS, type AmbientTrack } from '../lib/audio';
import { classifyClipboardText } from '../lib/smartClipboard';
import { localizeCityName } from '../lib/prayerTimes';
import { TiltCard3D } from '../components/Spatial3D';

type UtilTab =
  | 'music'
  | 'calendar'
  | 'weather'
  | 'shelf'
  | 'clipboard'
  | 'downloads'
  | 'privacy'
  | 'news'
  | 'plugins'
  | 'platforms';

interface UtilitiesViewProps {
  state: WorkspaceState;
  isPlaying: boolean;
  currentTrack: AmbientTrack;
  onSelectTrack: (track: AmbientTrack) => void;
  onTogglePlay: () => void;
  onAddShelfItem: (title: string, content: string, kind: ShelfItem['kind']) => void;
  onDeleteShelfItem: (id: string) => void;
  onAddClipboard: (text: string) => void;
  onDeleteClipboard: (id: string) => void;
  onTogglePlugin: (id: string) => void;
  onExportBackup: () => void;
  onAddDownload: (item: DownloadItem) => void;
}

export const UtilitiesView: React.FC<UtilitiesViewProps> = ({
  state,
  isPlaying,
  currentTrack,
  onSelectTrack,
  onTogglePlay,
  onAddShelfItem,
  onDeleteShelfItem,
  onAddClipboard,
  onDeleteClipboard,
  onTogglePlugin,
  onExportBackup,
}) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const dateLocale = isAr ? 'ar-EG' : 'en-US';

  const [tab, setTab] = useState<UtilTab>('music');
  const [calMonth, setCalMonth] = useState(new Date());

  // Weather state (Open-Meteo public API, no key required)
  const [weather, setWeather] = useState<{ temp: number; wind: number; code: number } | null>(null);
  const [weatherStatusKey, setWeatherStatusKey] = useState<string>('utilities.weatherReady');

  // Shelf form
  const [shelfTitle, setShelfTitle] = useState('');
  const [shelfContent, setShelfContent] = useState('');
  const [shelfKind, setShelfKind] = useState<ShelfItem['kind']>('note');

  // Clipboard manual input
  const [clipText, setClipText] = useState('');
  const [clipStatusKey, setClipStatusKey] = useState<string | null>(null);

  // News state
  const [headlines, setHeadlines] = useState<Array<{ title: string; url: string; by: string }>>([]);
  const [newsStatusKey, setNewsStatusKey] = useState<string>('utilities.newsIdle');

  const activeLocationLabel = isAr
    ? state.profile.governorate_ar || localizeCityName(state.profile.city, 'ar')
    : state.profile.governorate_en || state.profile.city;

  useEffect(() => {
    if (tab !== 'weather' || weather) return;
    let active = true;
    setWeatherStatusKey('utilities.weatherLoading');
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${state.profile.latitude}&longitude=${state.profile.longitude}&current_weather=true`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const cw = data?.current_weather;
        if (cw && typeof cw.temperature === 'number') {
          setWeather({ temp: cw.temperature, wind: cw.windspeed, code: cw.weathercode });
          setWeatherStatusKey('utilities.weatherLive');
        } else {
          setWeatherStatusKey('utilities.weatherUnavailable');
        }
      })
      .catch(() => {
        if (!active) return;
        setWeatherStatusKey('utilities.weatherOffline');
      });
    return () => {
      active = false;
    };
  }, [tab, state.profile.latitude, state.profile.longitude, weather]);

  const loadNews = async () => {
    setNewsStatusKey('utilities.newsLoading');
    try {
      const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
      const ids = (await idsRes.json()).slice(0, 6) as number[];
      const items = await Promise.all(
        ids.map((id) =>
          fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then((r) => r.json())
        )
      );
      setHeadlines(
        items
          .filter((it) => it && it.title)
          .map((it) => ({
            title: String(it.title),
            url:
              typeof it.url === 'string' && it.url.startsWith('https://')
                ? it.url
                : `https://news.ycombinator.com/item?id=${it.id}`,
            by: String(it.by ?? 'community'),
          }))
      );
      setNewsStatusKey('utilities.newsLoaded');
    } catch {
      setNewsStatusKey('utilities.newsOffline');
    }
  };

  const handleReadBrowserClipboard = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt.trim()) {
        onAddClipboard(txt.trim());
        setClipStatusKey('utilities.clipCaptured');
      } else {
        setClipStatusKey('utilities.clipEmpty');
      }
    } catch {
      setClipStatusKey('utilities.clipDenied');
    }
  };

  const weekdayLabels = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(dateLocale, { weekday: 'short' });
    // Jan 4, 2026 was a Sunday
    return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(2026, 0, 4 + i)));
  }, [dateLocale]);

  const monthHeading = useMemo(
    () => new Intl.DateTimeFormat(dateLocale, { month: 'long', year: 'numeric' }).format(calMonth),
    [dateLocale, calMonth]
  );

  const calDays = eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) });
  const leadBlanks = getDay(startOfMonth(calMonth));

  const tabs: UtilTab[] = [
    'music',
    'calendar',
    'weather',
    'shelf',
    'clipboard',
    'downloads',
    'privacy',
    'news',
    'plugins',
    'platforms',
  ];

  const androidItems = t('utilities.androidItems', { returnObjects: true }) as string[];
  const windowsItems = t('utilities.windowsItems', { returnObjects: true }) as string[];
  const notifStatus =
    typeof Notification !== 'undefined' ? Notification.permission : t('common.offline');

  return (
    <div className="mx-auto max-w-[1160px] space-y-5">
      <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-black/[0.05] p-1 dark:bg-white/[0.06]">
        {tabs.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t(`utilities.tabs.${id}`)}
          </button>
        ))}
      </div>

      {tab === 'music' && (
        <TiltCard3D maxTilt={1.6} className="glass-panel space-y-4 rounded-[28px] p-6">
          <h1 className="font-display text-2xl font-semibold">{t('utilities.musicTitle')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('utilities.musicSubtitle')}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {AMBIENT_TRACKS.map((track) => {
              const selected = currentTrack.id === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    if (selected) onTogglePlay();
                    else onSelectTrack(track);
                  }}
                  className={`flex items-center justify-between rounded-2xl p-4 text-start transition-colors ${
                    selected
                      ? 'bg-emerald-600/15 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100'
                      : 'bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]'
                  }`}
                >
                  <div>
                    <div className="font-medium">
                      {t(`utilities.tracks.${track.id}.title`, { defaultValue: track.title })}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t(`utilities.tracks.${track.id}.subtitle`, { defaultValue: track.subtitle })}
                    </div>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
                    {selected && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ms-0.5 h-4 w-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </TiltCard3D>
      )}

      {tab === 'calendar' && (
        <TiltCard3D maxTilt={1.4} className="glass-panel rounded-[28px] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="font-display text-xl font-semibold">{monthHeading}</h1>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={t('utilities.prevMonth')}
                onClick={() => setCalMonth((m) => subMonths(m, 1))}
                className="rounded-xl bg-black/[0.05] p-2 hover:bg-black/10 dark:bg-white/[0.08]"
              >
                {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
              <button
                type="button"
                aria-label={t('utilities.nextMonth')}
                onClick={() => setCalMonth((m) => addMonths(m, 1))}
                className="rounded-xl bg-black/[0.05] p-2 hover:bg-black/10 dark:bg-white/[0.08]"
              >
                {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500">
            {weekdayLabels.map((d) => (
              <div key={d} className="pb-1 font-medium">{d}</div>
            ))}
            {Array.from({ length: leadBlanks }).map((_, i) => <div key={`b-${i}`} />)}
            {calDays.map((d) => {
              const ds = format(d, 'yyyy-MM-dd');
              const isToday = ds === format(new Date(), 'yyyy-MM-dd');
              const tasksDue = state.tasks.filter((task) => task.due_date === ds).length;
              const prayersDone = state.prayerLogs.filter(
                (p) => p.log_date === ds && (p.status === 'prayed' || p.status === 'late')
              ).length;
              return (
                <div
                  key={ds}
                  className={`min-h-[68px] rounded-2xl p-2 text-start ${
                    isToday
                      ? 'bg-emerald-600/18 ring-1 ring-emerald-500/40'
                      : 'bg-black/[0.03] dark:bg-white/[0.04]'
                  }`}
                >
                  <div className="font-mono-nums text-xs font-semibold">{format(d, 'd')}</div>
                  {prayersDone > 0 && (
                    <div className="mt-1 text-[10px] text-emerald-700 dark:text-emerald-400">
                      {prayersDone}/5 {t('utilities.prayersCount')}
                    </div>
                  )}
                  {tasksDue > 0 && (
                    <div className="text-[10px] text-[#9a732f] dark:text-[#d4af63]">
                      {tasksDue} {t('utilities.tasksCount')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </TiltCard3D>
      )}

      {tab === 'weather' && (
        <TiltCard3D maxTilt={2.4} className="glass-panel space-y-4 rounded-[28px] p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">{activeLocationLabel}</div>
              <h1 className="font-display text-2xl font-semibold">{t('utilities.weatherTitle')}</h1>
            </div>
            <CloudSun className="h-8 w-8 text-[#b48a3e] dark:text-[#d4af63]" />
          </div>
          {weather ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500">{t('utilities.temperature')}</div>
                <div className="font-mono-nums text-3xl font-semibold" dir="ltr">{weather.temp}°C</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t('utilities.windSpeed')}</div>
                <div className="font-mono-nums text-3xl font-semibold" dir="ltr">{weather.wind} km/h</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t('utilities.conditionCode')}</div>
                <div className="font-mono-nums text-3xl font-semibold" dir="ltr">WMO {weather.code}</div>
              </div>
            </div>
          ) : null}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(weatherStatusKey, { city: activeLocationLabel })}
          </p>
          <p className="text-[11px] text-slate-400">{t('location.approxCoordsNote')}</p>
        </TiltCard3D>
      )}

      {tab === 'shelf' && (
        <section className="glass-panel space-y-4 rounded-[28px] p-6">
          <h1 className="font-display text-xl font-semibold">{t('utilities.shelfTitle')}</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!shelfTitle.trim() || !shelfContent.trim()) return;
              onAddShelfItem(shelfTitle.trim(), shelfContent.trim(), shelfKind);
              setShelfTitle('');
              setShelfContent('');
            }}
            className="grid grid-cols-1 gap-3 md:grid-cols-12"
          >
            <input
              type="text"
              value={shelfTitle}
              onChange={(e) => setShelfTitle(e.target.value)}
              placeholder={t('utilities.shelfTitlePlaceholder')}
              className="rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm md:col-span-3 dark:border-white/10 dark:bg-black/25"
            />
            <input
              type="text"
              value={shelfContent}
              onChange={(e) => setShelfContent(e.target.value)}
              placeholder={t('utilities.shelfContentPlaceholder')}
              className="rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm md:col-span-6 dark:border-white/10 dark:bg-black/25"
            />
            <select
              value={shelfKind}
              onChange={(e) => setShelfKind(e.target.value as ShelfItem['kind'])}
              className="rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm md:col-span-2 dark:border-white/10 dark:bg-black/35"
            >
              <option value="note">{t('utilities.shelfKinds.note')}</option>
              <option value="link">{t('utilities.shelfKinds.link')}</option>
              <option value="snippet">{t('utilities.shelfKinds.snippet')}</option>
            </select>
            <button
              type="submit"
              className="flex items-center justify-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-medium text-white md:col-span-1"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('common.save')}
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.shelfItems.map((item) => (
              <div key={item.id} className="rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.05]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">
                      {t(`utilities.shelfKinds.${item.kind}`, { defaultValue: item.kind })}
                    </div>
                    <div className="font-medium">{item.title}</div>
                  </div>
                  <button
                    type="button"
                    aria-label={t('utilities.deleteShelfItem')}
                    onClick={() => onDeleteShelfItem(item.id)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 break-words text-xs text-slate-600 dark:text-slate-300">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'clipboard' && (
        <section className="glass-panel space-y-4 rounded-[28px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-semibold">{t('utilities.clipboardTitle')}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('utilities.clipboardSubtitle')}</p>
            </div>
            <button
              type="button"
              onClick={handleReadBrowserClipboard}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-600"
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
              {t('utilities.readClipboard')}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!clipText.trim()) return;
              onAddClipboard(clipText.trim());
              setClipText('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={clipText}
              onChange={(e) => setClipText(e.target.value)}
              placeholder={t('utilities.pasteManualPlaceholder')}
              className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-black/25"
            />
            <button
              type="submit"
              className="rounded-xl bg-black/[0.08] px-4 py-2 text-xs font-medium dark:bg-white/[0.1]"
            >
              {t('common.save')}
            </button>
          </form>
          {clipStatusKey && <p className="text-xs text-slate-500">{t(clipStatusKey)}</p>}

          <div className="space-y-2">
            {state.clipboardHistory.map((item: ClipboardItem) => {
              const parsed = classifyClipboardText(item.text);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-black/[0.04] px-4 py-3 text-xs dark:bg-white/[0.05]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    {parsed.colorHex && (
                      <span
                        className="h-5 w-5 shrink-0 rounded-md border border-black/15"
                        style={{ backgroundColor: parsed.colorHex }}
                      />
                    )}
                    <div className="min-w-0">
                      <span className="block truncate font-medium">{item.text}</span>
                      <span className="text-[10px] text-[#9a732f] dark:text-[#d4af63]">
                        {parsed.kind} · {parsed.summary}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void navigator.clipboard.writeText(item.text)}
                      className="text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {t('common.copy')}
                    </button>
                    <button
                      type="button"
                      aria-label={t('utilities.deleteClip')}
                      onClick={() => onDeleteClipboard(item.id)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'downloads' && (
        <section className="glass-panel space-y-4 rounded-[28px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-semibold">{t('utilities.downloadsTitle')}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('utilities.downloadsSubtitle')}</p>
            </div>
            <button
              type="button"
              onClick={onExportBackup}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-600"
            >
              <Download className="h-3.5 w-3.5" />
              {t('utilities.exportJson')}
            </button>
          </div>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {state.downloads.map((dl) => (
              <div key={dl.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <div className="font-medium">{dl.filename}</div>
                  <div className="text-xs text-slate-500">
                    {dl.sizeLabel} · {dl.status === 'completed' ? t('common.completed') : dl.status}
                  </div>
                </div>
                <span className="font-mono-nums text-xs text-emerald-700 dark:text-emerald-400" dir="ltr">
                  {dl.progress}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'privacy' && (
        <section className="glass-panel space-y-3 rounded-[28px] p-6">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h1 className="font-display text-xl font-semibold">{t('utilities.privacyTitle')}</h1>
          </div>
          <div className="divide-y divide-black/[0.06] text-sm dark:divide-white/[0.08]">
            {(['supabase', 'clipboard', 'files', 'notifications'] as const).map((key) => {
              const pair = t(`utilities.privacyItems.${key}`, {
                returnObjects: true,
                status: notifStatus,
              }) as [string, string];
              return (
                <div key={key} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-medium">{pair[0]}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{pair[1]}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'news' && (
        <section className="glass-panel space-y-4 rounded-[28px] p-6">
          <div className="flex items-center justify-between">
            <h1 className="flex items-center gap-2 font-display text-xl font-semibold">
              <Newspaper className="h-5 w-5 text-[#b48a3e] dark:text-[#d4af63]" />
              {t('utilities.newsTitle')}
            </h1>
            <button
              type="button"
              onClick={loadNews}
              className="rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
            >
              {t('utilities.refreshFeed')}
            </button>
          </div>
          <p className="text-xs text-slate-500">{t(newsStatusKey)}</p>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {headlines.map((h) => (
              <a
                key={h.url}
                href={h.url}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="block py-3 text-start text-sm transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                <div className="font-medium">{h.title}</div>
                <div className="text-xs text-slate-500">{t('utilities.byAuthor', { author: h.by })}</div>
              </a>
            ))}
          </div>
        </section>
      )}

      {tab === 'plugins' && (
        <section className="glass-panel space-y-4 rounded-[28px] p-6">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h1 className="font-display text-xl font-semibold">{t('utilities.pluginsTitle')}</h1>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.plugins.map((plg: PluginItem) => (
              <div
                key={plg.id}
                className="flex items-start justify-between gap-3 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.05]"
              >
                <div>
                  <div className="text-xs text-[#9a732f] dark:text-[#d4af63]">{plg.category}</div>
                  <div className="font-medium">{plg.name}</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{plg.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePlugin(plg.id)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    plg.enabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-black/10 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {plg.enabled ? t('common.on') : t('common.off')}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'platforms' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TiltCard3D maxTilt={2.4} className="glass-panel space-y-3 rounded-[28px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Smartphone className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
              {t('utilities.androidTitle')}
            </h2>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {Array.isArray(androidItems) && androidItems.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="text-[11px] text-slate-500">{t('utilities.specNote')}</p>
          </TiltCard3D>

          <TiltCard3D maxTilt={2.4} className="glass-panel space-y-3 rounded-[28px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Monitor className="h-5 w-5 text-[#b48a3e] dark:text-[#d4af63]" />
              {t('utilities.windowsTitle')}
            </h2>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {Array.isArray(windowsItems) && windowsItems.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="text-[11px] text-slate-500">{t('utilities.specNote')}</p>
          </TiltCard3D>
        </div>
      )}
    </div>
  );
};
