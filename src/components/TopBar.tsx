import React from 'react';
import {History} from 'lucide-react';
import {TranslationPack} from '../i18n/translations';
import {AppVersion, TabId} from '../types';
import {VERSION_CONFIGS} from '../versionConfig';

interface TopBarProps {
  activeTab: TabId;
  activeVersion: AppVersion;
  onSelectTab: (tab: TabId) => void;
  onOpenHistory: () => void;
  t: TranslationPack;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  activeVersion,
  onSelectTab,
  onOpenHistory,
  t,
}) => {
  const allowedTabs = VERSION_CONFIGS[activeVersion].tabs;
  const allNavItems: {id: TabId; label: string}[] = [
    {id: 'resolver', label: t.nav_solver},
    {id: 'division', label: t.nav_division},
    {id: 'theorems', label: t.nav_theorems},
    {id: 'sandbox', label: t.nav_sandbox},
    {id: 'quiz', label: t.nav_quiz},
    {id: 'learn', label: t.nav_learn},
    {id: 'advanced', label: t.nav_advanced},
  ];
  const navItems = allNavItems.filter((item) => allowedTabs.includes(item.id));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#resolver"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('resolver');
          }}
          aria-label={`RUFFINI://LAB ${activeVersion}`}
          className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
        >
          <span className="font-mono font-bold tracking-tight text-emerald-600 dark:text-emerald-400">RUFFINI://</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">LAB</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {activeVersion}
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400 border-emerald-600 dark:border-emerald-400'
                    : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <History className="w-3.5 h-3.5" />
            <span>{t.nav_history}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
