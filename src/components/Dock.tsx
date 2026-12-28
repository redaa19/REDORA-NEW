import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  LayoutGrid,
  ClipboardCheck,
  CheckSquare,
  Repeat,
  Target,
  BarChart3,
  BookOpen,
  Headphones,
  Sparkles,
  HeartHandshake,
  Wrench,
  Settings,
  UserCircle2,
} from 'lucide-react';
import type { AppRoute } from '../types/redora';
import type { Translations } from '../lib/i18n';

export type ExtendedRoute = AppRoute | 'quran' | 'reciters' | 'adhkar' | 'duas' | 'settings';

interface DockProps {
  activeRoute: ExtendedRoute;
  labels: Translations['routes'];
  onSelect: (route: ExtendedRoute) => void;
}

const DOCK_ITEMS: Array<{ id: ExtendedRoute; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'desktop', icon: LayoutGrid },
  { id: 'checkin', icon: ClipboardCheck },
  { id: 'tasks', icon: CheckSquare },
  { id: 'habits', icon: Repeat },
  { id: 'goals', icon: Target },
  { id: 'analytics', icon: BarChart3 },
  { id: 'quran', icon: BookOpen },
  { id: 'reciters', icon: Headphones },
  { id: 'adhkar', icon: Sparkles },
  { id: 'duas', icon: HeartHandshake },
  { id: 'utilities', icon: Wrench },
  { id: 'settings', icon: Settings },
  { id: 'account', icon: UserCircle2 },
];

export const Dock: React.FC<DockProps> = ({ activeRoute, labels, onSelect }) => {
  const { t } = useTranslation();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-2">
      <nav
        aria-label={t('topbar.dockLabel')}
        className="glass-elevated pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[24px] px-2 py-1.5 redora-scroll"
      >
        {DOCK_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeRoute === id;
          return (
            <motion.button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              whileHover={{ y: -3, scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 480, damping: 28 }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-[52px] flex-col items-center gap-1 rounded-[15px] px-2 py-1.5 text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                isActive
                  ? 'bg-emerald-600/18 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300'
                  : 'text-slate-600 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-300/80 dark:hover:bg-white/[0.07] dark:hover:text-white'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="leading-none">{t(`routes.${id}`, { defaultValue: labels[id] ?? id })}</span>
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
};
