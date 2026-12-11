import React from 'react';
import {ExternalLink, Gamepad2, Scale, X} from 'lucide-react';
import {TranslationPack} from '../i18n/translations';

interface CifrasLetrasPromoProps {
  variant: 'banner' | 'card';
  onDismiss?: () => void;
  t: TranslationPack;
}

export const CifrasLetrasPromo: React.FC<CifrasLetrasPromoProps> = ({
  variant,
  onDismiss,
  t,
}) => {
  if (variant === 'banner') {
    return (
      <div className="noprint rounded-xl border border-sky-500/30 bg-sky-500/8 dark:bg-sky-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Gamepad2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 truncate">
            <strong className="font-semibold text-sky-800 dark:text-sky-300">
              {t.promo_cyl_short}:
            </strong>{' '}
            <span>{t.promo_cyl_title}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="https://cyl4.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.promo_cyl_cta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://ecuaciones.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-500/40 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>ecuaciones.pages.dev</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.promo_cyl_dismiss}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="noprint grid grid-cols-1 lg:grid-cols-2 gap-4">
      <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
            {t.promo_cyl_kicker}
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.promo_cyl_title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.promo_cyl_desc}
          </p>
        </div>

        <div>
          <a
            href="https://cyl4.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>{t.promo_cyl_cta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>

      <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            ecuaciones.pages.dev
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.promo_ec_title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.promo_ec_desc}
          </p>
        </div>

        <div>
          <a
            href="https://ecuaciones.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Scale className="w-4 h-4" />
            <span>{t.promo_ec_cta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>
    </div>
  );
};

