import React from 'react';
import {Check, ExternalLink, GraduationCap, Lock, Unlock, X} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {AppVersion} from '../types';
import {APP_VERSIONS, VERSION_CONFIGS} from '../versionConfig';

interface VersionSelectorPanelProps {
  open: boolean;
  activeVersion: AppVersion;
  v5Unlocked: boolean;
  onSelectVersion: (v: AppVersion) => void;
  onClose: () => void;
  t: TranslationPack;
}

export const VersionSelectorPanel: React.FC<VersionSelectorPanelProps> = ({
  open,
  activeVersion,
  v5Unlocked,
  onSelectVersion,
  onClose,
  t,
}) => {
  if (!open) return null;

  return (
    <section
      aria-label={t.ver_panel_title}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.ver_panel_title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t.ver_panel_hint}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {APP_VERSIONS.map((ver) => {
          const spec = VERSION_CONFIGS[ver];
          const active = ver === activeVersion;
          const locked = Boolean(spec.requiresPassword && !v5Unlocked);
          const stageLabel = t[spec.esoStageKey];
          const descLabel = t[spec.summaryKey];
          const countLabel = formatMsg(t.ver_features_count, {n: spec.featureCount});

          return (
            <button
              key={ver}
              type="button"
              onClick={() => onSelectVersion(ver)}
              aria-pressed={active}
              className={`text-left rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                active
                  ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/5'
                  : spec.requiresPassword
                  ? 'border-amber-500/40 dark:border-amber-500/30 bg-amber-500/5 hover:border-amber-500'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 hover:border-emerald-500/60'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                    <span>{spec.label}</span>
                    {spec.requiresPassword &&
                      (locked ? (
                        <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ))}
                  </span>
                  {active ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.ver_active}</span>
                    </span>
                  ) : locked ? (
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      {t.ver_v5_locked}
                    </span>
                  ) : (
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {countLabel}
                    </span>
                  )}
                </div>

                <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {stageLabel}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {descLabel}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>{countLabel}</span>
                <span>{spec.tabs.length} tabs</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">{t.promo_prev_v3}</span>
        <a
          href="https://ruffini.pages.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <span>ruffini.pages.dev</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
};
