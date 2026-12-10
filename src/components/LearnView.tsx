import React, {useEffect, useState} from 'react';
import {ExternalLink} from 'lucide-react';
import {LangCode, TRANSLATIONS, TranslationPack} from '../i18n/translations';
import {CifrasLetrasPromo} from './CifrasLetrasPromo';
import {MathDisplay} from './MathDisplay';
import {RuffiniTable} from './RuffiniTable';

interface LearnViewProps {
  lang: LangCode;
  t: TranslationPack;
}

export const LearnView: React.FC<LearnViewProps> = ({lang, t}) => {
  const [guideLang, setGuideLang] = useState<LangCode>(lang);

  useEffect(() => {
    setGuideLang(lang);
  }, [lang]);

  const guideUrl = TRANSLATIONS[guideLang]?._guidePath || '/guides/guide-english.html';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.ln_title}</h2>
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Printable Guide Language"
              value={guideLang}
              onChange={(e) => setGuideLang(e.target.value as LangCode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {(Object.keys(TRANSLATIONS) as LangCode[]).map((code) => (
                <option key={code} value={code}>
                  {TRANSLATIONS[code]._name}
                </option>
              ))}
            </select>
            <a
              href={guideUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.ln_open_guide}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {t.ln_s1_title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
            {t.ln_s1_body}
          </p>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-5 py-4 overflow-x-auto">
            <MathDisplay latex={t.ln_s1_box} displayMode />
          </div>
          <div className="pt-2">
            <RuffiniTable
              r={2}
              coefs={[2, -4, 3, -5]}
              products={[null, 4, 0, 6]}
              sums={[2, 0, 3, 1]}
            />
          </div>
        </section>

        <section className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
          <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {t.ln_s2_title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
            {t.ln_s2_body}
          </p>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-5 py-4">
            <MathDisplay latex="P(a) = R" displayMode />
          </div>
        </section>

        <section className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
          <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {t.ln_s3_title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
            {t.ln_s3_body}
          </p>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-5 py-4">
            <MathDisplay latex="(x - a) \mid P(x) \iff P(a) = 0" displayMode />
          </div>
        </section>

        <section className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
          <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {t.ln_s4_title}
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>{t.ln_s4_body1}</li>
            <li>{t.ln_s4_body2}</li>
          </ul>
        </section>
      </div>

      <CifrasLetrasPromo variant="card" t={t} />
    </div>
  );
};
