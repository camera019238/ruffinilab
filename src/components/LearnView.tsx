import React, {useEffect, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  ListOrdered,
} from 'lucide-react';
import {ArticleExample, getLearnArticle} from '../i18n/learnArticle';
import {LangCode, TRANSLATIONS, TranslationPack} from '../i18n/translations';
import {fmtNum} from '../math/polynomial';
import {CifrasLetrasPromo} from './CifrasLetrasPromo';
import {MathDisplay} from './MathDisplay';
import {RuffiniTable} from './RuffiniTable';

interface LearnViewProps {
  lang: LangCode;
  t: TranslationPack;
  onTryInSolver?: (expr: string) => void;
}

const HornerDemoGrid: React.FC<{
  demo: NonNullable<ArticleExample['hornerTableDemo']>;
}> = ({demo}) => {
  return (
    <div className="overflow-x-auto pb-1">
      <table className="border-collapse font-mono text-xs sm:text-sm tabular-nums">
        <tbody>
          <tr className="border-b-2 border-slate-300 dark:border-slate-700">
            <td className="border border-slate-200 dark:border-slate-800 bg-sky-500/10 px-3.5 py-2 text-center font-bold text-sky-700 dark:text-sky-400 min-w-[54px]">
              {fmtNum(demo.leadDivisor)}
            </td>
            {demo.dividend.map((c, idx) => (
              <td
                key={`d-${idx}`}
                className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center font-semibold min-w-[54px] text-slate-900 dark:text-slate-100 ${
                  idx === demo.qLen ? 'border-l-2 border-l-amber-500' : ''
                }`}
              >
                {fmtNum(c)}
              </td>
            ))}
          </tr>
          {demo.rows.map((rowVals, rowIdx) => (
            <tr key={`r-${rowIdx}`}>
              <td className="border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 px-3.5 py-2 text-center font-semibold text-rose-600 dark:text-rose-400">
                {rowIdx < demo.negTail.length ? fmtNum(demo.negTail[rowIdx]) : ''}
              </td>
              {rowVals.map((val, colIdx) => (
                <td
                  key={`c-${rowIdx}-${colIdx}`}
                  className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center text-slate-600 dark:text-slate-300 ${
                    colIdx === demo.qLen ? 'border-l-2 border-l-amber-500' : ''
                  }`}
                >
                  {val === null ? '' : fmtNum(val)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t-2 border-emerald-500">
            <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-center text-xs font-semibold text-slate-500">
              Q | R
            </td>
            {demo.bottomRow.map((val, colIdx) => {
              const isQuotient = colIdx < demo.qLen;
              return (
                <td
                  key={`b-${colIdx}`}
                  className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center font-bold ${
                    colIdx === demo.qLen ? 'border-l-2 border-l-amber-500' : ''
                  } ${
                    isQuotient
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {fmtNum(val)}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export const LearnView: React.FC<LearnViewProps> = ({lang, t, onTryInSolver}) => {
  const [guideLang, setGuideLang] = useState<LangCode>(lang);

  useEffect(() => {
    setGuideLang(lang);
  }, [lang]);

  const guideUrl = TRANSLATIONS[guideLang]?._guidePath || '/guides/guide-english.html';
  const article = getLearnArticle(lang);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`learn-sec-${id}`);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Article Header */}
      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{article.kicker}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              {article.title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {article.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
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

        {/* Table of Contents */}
        <nav
          aria-label={article.tocTitle}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            <ListOrdered className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{article.tocTitle}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {article.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                  {sec.number}
                </span>
                <span className="truncate">{sec.title}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Detailed Long-Form Sections */}
        <div className="space-y-12 pt-2">
          {article.sections.map((sec) => (
            <section
              key={sec.id}
              id={`learn-sec-${sec.id}`}
              className="scroll-mt-24 border-t border-slate-200 dark:border-slate-800 pt-8 space-y-5"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                  {sec.number}
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {sec.title}
                </h3>
              </div>

              <p className="text-base font-medium leading-relaxed text-slate-800 dark:text-slate-200 max-w-4xl">
                {sec.lead}
              </p>

              <div className="space-y-3 max-w-4xl">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {p}
                  </p>
                ))}
              </div>

              {sec.keyFormulaLatex && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-5 py-4 overflow-x-auto">
                  <MathDisplay latex={sec.keyFormulaLatex} displayMode />
                </div>
              )}

              {sec.keyPoints && sec.keyPoints.length > 0 && (
                <ul className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 max-w-4xl">
                  {sec.keyPoints.map((kp, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Worked Examples */}
              <div className="space-y-5 pt-2">
                {sec.examples.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-semibold">
                          {article.exampleBadge}
                        </span>
                        <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                          {ex.label}
                        </h4>
                      </div>

                      {ex.solverPreset && onTryInSolver && (
                        <button
                          type="button"
                          onClick={() => onTryInSolver(ex.solverPreset!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-white dark:bg-slate-900 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                        >
                          <span>{article.tryInSolverLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ex.problem}
                    </p>

                    {ex.problemLatex && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 overflow-x-auto">
                        <MathDisplay latex={ex.problemLatex} />
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {article.stepsTitle}
                      </div>
                      <ol className="space-y-2">
                        {ex.stepsLatex.map((st, sIdx) => (
                          <li
                            key={sIdx}
                            className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 overflow-x-auto"
                          >
                            <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 mt-0.5 shrink-0">
                              {sIdx + 1}.
                            </span>
                            <MathDisplay latex={st} />
                          </li>
                        ))}
                      </ol>
                    </div>

                    {ex.ruffiniDemo && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <RuffiniTable
                          r={ex.ruffiniDemo.r}
                          coefs={ex.ruffiniDemo.coefs}
                          products={ex.ruffiniDemo.products}
                          sums={ex.ruffiniDemo.sums}
                        />
                      </div>
                    )}

                    {ex.hornerTableDemo && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <HornerDemoGrid demo={ex.hornerTableDemo} />
                      </div>
                    )}

                    <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                      <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">{article.conclusionTitle}: </span>
                        <span>{ex.conclusion}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      <CifrasLetrasPromo variant="card" t={t} />
    </div>
  );
};
