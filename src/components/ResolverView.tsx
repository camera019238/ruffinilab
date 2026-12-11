import React, {useEffect, useMemo, useState} from 'react';
import {
  Check,
  Code2,
  Copy,
  FileText,
  Pause,
  Play,
  Printer,
  Share2,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  analyzePolynomial,
  evalPoly,
  fmtNum,
  groupComplexRoots,
  groupRealRoots,
  parsePolynomialInput,
  PolynomialAnalysis,
  polyToLatex,
  polyToText,
  R6,
  toFractionLatex,
  toFractionText,
} from '../math/polynomial';
import {HistoryEntry, SolverSubTab, ThemeMode} from '../types';
import {VersionSpec} from '../versionConfig';
import {MathDisplay} from './MathDisplay';
import {PolynomialGraph} from './PolynomialGraph';
import {RuffiniTable} from './RuffiniTable';
import {
  SolverBasicDivSection,
  SolverCommonFactorSection,
  SolverEquationsSection,
  SolverHornerSection,
  SolverIdentitiesSection,
  SolverNumericPropsSection,
} from './SolverSubsections';

interface ResolverViewProps {
  inputValue: string;
  onChangeInput: (val: string) => void;
  onSaveHistory: (entry: Omit<HistoryEntry, 'id' | 'ts'>) => void;
  onNotify: (msg: string) => void;
  theme: ThemeMode;
  versionSpec: VersionSpec;
  t: TranslationPack;
}

const PRESETS = [
  'x^3 - 6x^2 + 11x - 6',
  '2x^4 - 3x^3 - 12x^2 + 7x + 6',
  'x^3 - 3x + 2',
  'x^3 - 2',
  'x^2 + 4',
];

export const ResolverView: React.FC<ResolverViewProps> = ({
  inputValue,
  onChangeInput,
  onSaveHistory,
  onNotify,
  theme,
  versionSpec,
  t,
}) => {
  const [subTab, setSubTab] = useState<SolverSubTab>('ruffini');
  const [solvedCoefs, setSolvedCoefs] = useState<number[]>([1, -6, 11, -6]);
  const [notes, setNotes] = useState<string[]>([]);
  const [passIdx, setPassIdx] = useState(0);
  const [subStepIdx, setSubStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1100);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [evalXInput, setEvalXInput] = useState('1');

  useEffect(() => {
    if (!versionSpec.solverSubTabs.includes(subTab)) {
      setSubTab('ruffini');
    }
  }, [versionSpec, subTab]);

  const allSubTabs: {id: SolverSubTab; label: string}[] = [
    {id: 'ruffini', label: t.sol_sub_ruffini},
    {id: 'horner', label: t.sol_sub_horner},
    {id: 'basic_div', label: t.sol_sub_basic_div},
    {id: 'common_factor', label: t.sol_sub_common_factor},
    {id: 'identities', label: t.sol_sub_identities},
    {id: 'numeric_props', label: t.sol_sub_numeric_props},
    {id: 'equations', label: t.sol_sub_equations},
  ];
  const visibleSubTabs = allSubTabs.filter((item) =>
    versionSpec.solverSubTabs.includes(item.id)
  );

  const analysis: PolynomialAnalysis | null = useMemo(() => {
    if (solvedCoefs.length < 2) return null;
    return analyzePolynomial(solvedCoefs);
  }, [solvedCoefs]);

  const executeSolve = (raw: string, save: boolean) => {
    const parsed = parsePolynomialInput(raw);
    const nextNotes: string[] = [];
    if (!parsed.valid) {
      setNotes([t.m_bad_input]);
      return;
    }
    const coefs = parsed.coefs.slice();
    if (coefs[0] === 0) {
      while (coefs.length > 2 && coefs[0] === 0) coefs.shift();
      nextNotes.push(t.m_leadzero);
    }
    if (!coefs.every((n) => Number.isInteger(n))) {
      nextNotes.push(t.m_nonint);
    }
    setNotes(nextNotes);
    setSolvedCoefs(coefs);
    setPassIdx(0);
    setSubStepIdx(0);
    setPlaying(false);

    const a = analyzePolynomial(coefs);
    if (save) {
      onSaveHistory({
        type: 'solve',
        subMode: 'ruffini',
        coefs,
        poly: polyToText(coefs),
        factor: a.factorizationText,
        degree: a.degree,
        rationalRoots: a.rational,
        irrationalRoots: a.irrational,
        complexRoots: a.complex,
        derivative: polyToText(a.firstDerivative),
        secondDerivative: polyToText(a.secondDerivative),
        integral: `${polyToText(a.integralCoefs)} + C`,
        vietaSum: a.vieta.sumOfRoots,
        vietaProd: a.vieta.productOfRoots,
        cauchyBound: a.cauchyBound,
        parity: a.parity,
        yIntercept: a.yIntercept,
        pAtOne: R6(evalPoly(coefs, 1)),
        r: a.steps[0]?.r,
        remainder: a.steps[0]?.remainder ?? 0,
      });
    }
    window.location.hash = 'p=' + encodeURIComponent(coefs.join(','));
  };

  useEffect(() => {
    const parsed = parsePolynomialInput(inputValue);
    if (parsed.valid) {
      const coefs = parsed.coefs.slice();
      while (coefs.length > 2 && coefs[0] === 0) coefs.shift();
      setSolvedCoefs(coefs);
      setPassIdx(0);
      setSubStepIdx(0);
      setPlaying(false);
    }
  }, [inputValue]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        executeSolve(inputValue, true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const getTotalSubSteps = (coefsLen: number) => 1 + (coefsLen - 1) * 2;

  const stepAnimation = (dir: 1 | -1) => {
    if (!analysis || analysis.steps.length === 0) return;
    const totalPasses = analysis.steps.length;
    const curPass = analysis.steps[passIdx] ?? analysis.steps[0];
    const maxSub = getTotalSubSteps(curPass.coefs.length);

    if (dir === 1) {
      if (subStepIdx + 1 < maxSub) {
        setSubStepIdx(subStepIdx + 1);
      } else {
        setSubStepIdx(0);
        setPassIdx((passIdx + 1) % totalPasses);
      }
    } else {
      if (subStepIdx - 1 >= 0) {
        setSubStepIdx(subStepIdx - 1);
      } else {
        const prevPass = (passIdx - 1 + totalPasses) % totalPasses;
        setPassIdx(prevPass);
        setSubStepIdx(getTotalSubSteps(analysis.steps[prevPass].coefs.length) - 1);
      }
    }
  };

  useEffect(() => {
    if (!playing || !analysis || analysis.steps.length === 0) return;
    const timer = window.setInterval(() => {
      setSubStepIdx((prevSub) => {
        const curPass = analysis.steps[passIdx] ?? analysis.steps[0];
        const maxSub = getTotalSubSteps(curPass.coefs.length);
        if (prevSub + 1 < maxSub) return prevSub + 1;
        setPassIdx((prevPass) => (prevPass + 1) % analysis.steps.length);
        return 0;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [playing, speedMs, analysis, passIdx]);

  const copyText = async (text: string, id: string, customMsg?: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
    onNotify(customMsg ?? t.m_copied);
  };

  const handleSpeak = () => {
    if (!analysis || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const msg = `${polyToText(analysis.coefs)}. ${t.r_factor}: ${analysis.factorizationText}`;
    const utter = new SpeechSynthesisUtterance(msg);
    utter.lang = t._speechLocale;
    window.speechSynthesis.speak(utter);
  };

  const handleExportMarkdown = () => {
    if (!analysis) return;
    let md = `### ${polyToText(analysis.coefs)}\n\n`;
    md += `- **${t.r_rational}:** ${analysis.rational.map(toFractionText).join(', ') || t.r_none}\n`;
    md += `- **${t.r_irrational}:** ${analysis.irrational.map(fmtNum).join(', ') || t.r_none}\n`;
    md += `- **${t.r_factor}:** \`${analysis.factorizationText}\`\n`;
    md += `- **${t.calc_d1}:** \`${polyToText(analysis.firstDerivative)}\`\n\n`;
    analysis.steps.forEach((s, idx) => {
      md += `**${t.res_pass_label} ${idx + 1} (r = ${toFractionText(s.r)})**\n`;
      md += `| ${s.coefs.map(fmtNum).join(' | ')} |\n`;
      md += `| ${s.products.map((p) => (p === null ? ' ' : fmtNum(p))).join(' | ')} |\n`;
      md += `| ${s.sums.map(fmtNum).join(' | ')} |\n\n`;
    });
    copyText(md, 'md');
  };

  const realRatGrouped = analysis ? groupRealRoots(analysis.rational) : [];
  const realIrrGrouped = analysis ? groupRealRoots(analysis.irrational) : [];
  const complexGrouped = analysis ? groupComplexRoots(analysis.complex) : [];

  const summarySentences = useMemo(() => {
    if (!analysis) return '';
    const parts = [formatMsg(t.exp_degree, {deg: analysis.degree})];
    if (analysis.rational.length > 0) {
      parts.push(
        formatMsg(t.exp_rat, {
          n: analysis.rational.length,
          roots: analysis.rational.map(toFractionText).join(', '),
        })
      );
      parts.push(t.exp_exact_div);
    } else {
      parts.push(t.exp_no_rat);
    }
    if (analysis.irrational.length > 0) parts.push(t.exp_irr);
    if (analysis.complex.length > 0) parts.push(t.exp_cx);
    return parts.join(' ');
  }, [analysis, t]);

  const parsedEvalX = Number(evalXInput.replace(',', '.'));
  const evalXValid = Number.isFinite(parsedEvalX) && analysis !== null;
  const evalYVal = evalXValid && analysis ? R6(evalPoly(analysis.coefs, parsedEvalX)) : 0;
  const evalSlopeVal = evalXValid && analysis ? R6(evalPoly(analysis.firstDerivative, parsedEvalX)) : 0;
  const tangentIntercept = R6(evalYVal - evalSlopeVal * (evalXValid ? parsedEvalX : 0));

  const parityLabel =
    analysis?.parity === 'even'
      ? t.parity_even
      : analysis?.parity === 'odd'
      ? t.parity_odd
      : t.parity_neither;

  const handleLoadPolyFromSub = (expr: string, goToRuffini = false) => {
    onChangeInput(expr);
    executeSolve(expr, true);
    if (goToRuffini) {
      setSubTab('ruffini');
    }
  };

  return (
    <div className="space-y-6">
      {/* Segmented Solver Subsection Bar */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
        {visibleSubTabs.map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Compact Shared P(x) Input Bar for Non-Ruffini Subsections (except Equations which has its own L(x) ⋈ R(x) editor) */}
      {subTab !== 'ruffini' && subTab !== 'equations' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 space-y-1.5">
              <label
                htmlFor="solver-shared-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t.res_coef}
              </label>
              <div className="flex gap-2">
                <input
                  id="solver-shared-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => onChangeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') executeSolve(inputValue, true);
                  }}
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => executeSolve(inputValue, true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  {t.res_solve}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.res_polyprev}
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-slate-900 dark:text-slate-100 overflow-x-auto">
                {analysis ? <MathDisplay latex={`P(x) = ${polyToLatex(analysis.coefs)}`} /> : '—'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onChangeInput(preset);
                  executeSolve(preset, true);
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>

          {notes.length > 0 && (
            <div className="space-y-2">
              {notes.map((n, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-300"
                >
                  {n}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'horner' && (
        <SolverHornerSection
          coefs={solvedCoefs}
          evalXInput={evalXInput}
          onChangeEvalX={setEvalXInput}
          t={t}
        />
      )}

      {subTab === 'basic_div' && (
        <SolverBasicDivSection
          coefs={solvedCoefs}
          onLoadPoly={handleLoadPolyFromSub}
          t={t}
        />
      )}

      {subTab === 'common_factor' && (
        <SolverCommonFactorSection
          coefs={solvedCoefs}
          onLoadPoly={handleLoadPolyFromSub}
          t={t}
        />
      )}

      {subTab === 'identities' && (
        <SolverIdentitiesSection
          coefs={solvedCoefs}
          onLoadPoly={handleLoadPolyFromSub}
          t={t}
        />
      )}

      {subTab === 'numeric_props' && analysis && (
        <SolverNumericPropsSection
          coefs={solvedCoefs}
          analysis={analysis}
          versionSpec={versionSpec}
          evalXInput={evalXInput}
          onChangeEvalX={setEvalXInput}
          t={t}
        />
      )}

      {subTab === 'equations' && (
        <SolverEquationsSection
          activeCoefs={solvedCoefs}
          onLoadPoly={handleLoadPolyFromSub}
          onSaveEquation={onSaveHistory}
          onNotify={onNotify}
          t={t}
        />
      )}

      {subTab === 'ruffini' && (
        <>
      {/* Top 2-column Input + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.res_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.res_hint}</p>

            <label
              htmlFor="solver-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2"
            >
              {t.res_coef}
            </label>
            <input
              id="solver-input"
              type="text"
              value={inputValue}
              onChange={(e) => onChangeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') executeSolve(inputValue, true);
              }}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{t.res_example}</p>

            <div className="flex flex-wrap gap-2 mt-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onChangeInput(preset);
                    executeSolve(preset, true);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>

            {notes.length > 0 && (
              <div className="mt-4 space-y-2">
                {notes.map((n, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300"
                  >
                    {n}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.res_polyprev}
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 overflow-x-auto">
                {analysis ? <MathDisplay latex={`P(x) = ${polyToLatex(analysis.coefs)}`} /> : '—'}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => executeSolve(inputValue, true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-emerald-500 dark:hover:bg-emerald-400 transition-colors"
              >
                {t.res_solve}
              </button>
              {versionSpec.solver.exports && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      executeSolve(inputValue, false);
                      copyText(window.location.href, 'share', t.m_sharecopied);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {t.res_share}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    {t.res_print}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {copiedId === 'md' ? t.m_copied : t.res_markdown}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      analysis &&
                      copyText(`P(x) = ${polyToLatex(analysis.coefs)} = ${analysis.factorizationLatex}`, 'latex')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    {copiedId === 'latex' ? t.m_copied : t.res_copy_latex}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.res_results}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.res_results_hint}</p>
              </div>
              {versionSpec.solver.exports && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {t.res_speak}
                </button>
              )}
            </div>

            {analysis ? (
              <div className="mt-5 space-y-4 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{t.r_rational}:</span>
                  {realRatGrouped.length > 0 ? (
                    <span className="font-mono text-emerald-700 dark:text-emerald-400 space-x-3">
                      {realRatGrouped.map((g, i) => (
                        <span key={i} className="inline-flex items-center gap-1">
                          <MathDisplay latex={toFractionLatex(g.v)} />
                          {g.m > 1 && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              ({t.r_mult} {g.m})
                            </span>
                          )}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">{t.r_none}</span>
                  )}
                </div>

                {versionSpec.solver.irrationalRoots && (
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{t.r_irrational}:</span>
                    {realIrrGrouped.length > 0 ? (
                      <span className="font-mono text-amber-700 dark:text-amber-300 space-x-3">
                        {realIrrGrouped.map((g, i) => (
                          <span key={i}>
                            {fmtNum(g.v)}
                            {g.m > 1 ? ` (×${g.m})` : ''}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">{t.r_none}</span>
                    )}
                  </div>
                )}

                {versionSpec.solver.complexRoots && (
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{t.r_complex}:</span>
                    {complexGrouped.length > 0 ? (
                      <span className="font-mono text-sky-700 dark:text-sky-400 space-x-3">
                        {complexGrouped.map((g, i) => (
                          <span key={i}>
                            {fmtNum(g.re)} {g.im >= 0 ? '+' : '−'} {fmtNum(Math.abs(g.im))}i
                            {g.m > 1 ? ` (×${g.m})` : ''}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">{t.r_none}</span>
                    )}
                  </div>
                )}

                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    {t.r_factor}
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 overflow-x-auto">
                    <MathDisplay latex={analysis.factorizationLatex} />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-slate-100">{t.exp_pedagogical}</strong>{' '}
                  {summarySentences}
                </div>
              </div>
            ) : (
              <div className="mt-6 text-slate-500">—</div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => analysis && copyText(analysis.factorizationText, 'fact')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
            >
              {copiedId === 'fact' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {t.res_copyfact}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!analysis) return;
                const all = [
                  ...analysis.rational.map(toFractionText),
                  ...analysis.irrational.map(fmtNum),
                  ...analysis.complex.map((c) => `${fmtNum(c.re)}${c.im >= 0 ? '+' : '-'}${fmtNum(Math.abs(c.im))}i`),
                ];
                copyText(all.join(', '), 'roots');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
            >
              {copiedId === 'roots' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {t.res_copyroots}
            </button>
          </div>
        </div>
      </div>

      {/* Middle 2-column Interactive Stage: Step-by-Step Ruffini + Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.res_steps}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.res_steps_hint}</p>
            </div>

            {analysis && analysis.steps.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Playback speed"
                  value={speedMs}
                  onChange={(e) => setSpeedMs(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-200"
                >
                  <option value={1800}>0.5x</option>
                  <option value={1100}>1x</option>
                  <option value={550}>2x</option>
                  <option value={300}>3x</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    stepAnimation(-1);
                  }}
                  aria-label="Previous step"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="p-2 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 hover:bg-emerald-500 transition-colors"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    stepAnimation(1);
                  }}
                  aria-label="Next step"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {!analysis || analysis.steps.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-500 dark:text-slate-400">
              {t.r_nofactor}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>
                  {t.res_pass_label} {passIdx + 1} / {analysis.steps.length}
                </span>
                <span>
                  {t.res_op_label} {subStepIdx + 1} / {getTotalSubSteps(analysis.steps[passIdx].coefs.length)}
                </span>
              </div>

              {analysis.steps.map((s, idx) => {
                const isActivePass = idx === passIdx;
                const activeSub = isActivePass ? subStepIdx : -1;

                const stepsText: {label: string; active: boolean}[] = [
                  {
                    label: formatMsg(t.st_bringdown, {v: toFractionLatex(s.sums[0])}),
                    active: isActivePass && subStepIdx === 0,
                  },
                ];
                let cursor = 1;
                for (let i = 1; i < s.coefs.length; i++) {
                  stepsText.push({
                    label: formatMsg(t.st_mul_detail, {
                      r: toFractionLatex(s.r),
                      sum: toFractionLatex(s.sums[i - 1]),
                      p: toFractionLatex(s.products[i] ?? 0),
                    }),
                    active: isActivePass && subStepIdx === cursor,
                  });
                  const isLast = i === s.coefs.length - 1;
                  stepsText.push({
                    label: isLast
                      ? formatMsg(t.st_rem, {v: toFractionLatex(s.remainder), r: toFractionLatex(s.r)})
                      : formatMsg(t.st_sum_detail, {
                          c: toFractionLatex(s.coefs[i]),
                          p: toFractionLatex(s.products[i] ?? 0),
                          s: toFractionLatex(s.sums[i]),
                        }),
                    active: isActivePass && subStepIdx === cursor + 1,
                  });
                  cursor += 2;
                }

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setPlaying(false);
                      setPassIdx(idx);
                      setSubStepIdx(0);
                    }}
                    className={`rounded-xl border p-4 cursor-pointer transition-colors ${
                      isActivePass
                        ? 'border-emerald-500/60 bg-emerald-500/5'
                        : 'border-slate-200 dark:border-slate-800 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="text-sm font-semibold text-sky-700 dark:text-sky-400 mb-2.5">
                      <MathDisplay
                        latex={formatMsg(t.st_divby, {r: toFractionLatex(s.r)}).replace(/\$/g, '')}
                      />
                    </div>
                    <RuffiniTable
                      r={s.r}
                      coefs={s.coefs}
                      products={s.products}
                      sums={s.sums}
                      activeSubStep={activeSub}
                    />
                    <ol className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {stepsText.map((item, j) => (
                        <li
                          key={j}
                          className={`flex items-start gap-2 rounded-lg px-2 py-1 ${
                            item.active
                              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-medium'
                              : ''
                          }`}
                        >
                          <span className="font-mono text-[11px] text-slate-400 w-4 shrink-0 tabular-nums">
                            {j + 1}.
                          </span>
                          <span>
                            {item.label.split(/(\$[^$]+\$)/g).map((seg, k) =>
                              seg.startsWith('$') && seg.endsWith('$') ? (
                                <MathDisplay key={k} latex={seg.slice(1, -1)} />
                              ) : (
                                <React.Fragment key={k}>{seg}</React.Fragment>
                              )
                            )}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <PolynomialGraph
          analysis={analysis}
          theme={theme}
          title={t.res_graph}
          hint={t.res_graph_hint}
          resetLabel={t.res_resetview}
          zoomHint={t.res_zoomhint}
          showDerivLabel={t.graph_show_deriv}
          showTangentLabel={t.graph_show_tangent}
          exportPngLabel={t.graph_export_png}
          tangentX={evalXValid ? parsedEvalX : 1}
          allowCalculusGraph={versionSpec.solver.tangentPlot}
        />
      </div>

      {/* Bottom: Calculus, Root Bounds, Descartes, Vieta & Tangent Inspector */}
      {analysis && (versionSpec.solver.algebraicBoundsCard || versionSpec.solver.calculusCard) && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.calc_title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.calc_hint}</p>
          </div>

          {versionSpec.solver.calculusCard && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.calc_d1}
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                  <MathDisplay latex={`P'(x) = ${polyToLatex(analysis.firstDerivative)}`} />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.calc_d2}
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                  <MathDisplay latex={`P''(x) = ${polyToLatex(analysis.secondDerivative)}`} />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.calc_int}
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                  <MathDisplay latex={`${polyToLatex(analysis.integralCoefs)} + C`} />
                </div>
              </div>
            </div>
          )}

          {versionSpec.solver.algebraicBoundsCard && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
                <div className="font-semibold text-slate-700 dark:text-slate-300">{t.calc_vieta}</div>
                <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  {t.calc_vieta_sum}: <strong className="text-slate-900 dark:text-slate-100">{fmtNum(analysis.vieta.sumOfRoots)}</strong>
                </div>
                <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  {t.calc_vieta_prod}: <strong className="text-slate-900 dark:text-slate-100">{fmtNum(analysis.vieta.productOfRoots)}</strong>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
                <div className="font-semibold text-slate-700 dark:text-slate-300">{t.calc_descartes}</div>
                <div className="font-mono text-slate-600 dark:text-slate-400">
                  {t.calc_descartes_pos}: <strong className="text-emerald-600 dark:text-emerald-400">{analysis.descartes.posPossible.join(' / ')}</strong>
                </div>
                <div className="font-mono text-slate-600 dark:text-slate-400">
                  {t.calc_descartes_neg}: <strong className="text-sky-600 dark:text-sky-400">{analysis.descartes.negPossible.join(' / ')}</strong>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
                <div className="font-semibold text-slate-700 dark:text-slate-300">{t.calc_cauchy}</div>
                <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  |x| ≤ <strong className="text-slate-900 dark:text-slate-100">{fmtNum(analysis.cauchyBound)}</strong>
                </div>
                <div className="text-slate-600 dark:text-slate-400 pt-1">
                  {t.calc_parity}: <strong className="text-slate-900 dark:text-slate-100">{parityLabel}</strong>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                <label htmlFor="eval-x0" className="block font-semibold text-slate-700 dark:text-slate-300">
                  {t.calc_eval_label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="eval-x0"
                    type="text"
                    value={evalXInput}
                    onChange={(e) => setEvalXInput(e.target.value)}
                    className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-slate-100"
                  />
                  {evalXValid && (
                    <span className="font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                      P = <strong>{fmtNum(evalYVal)}</strong>
                      {versionSpec.solver.calculusCard && (
                        <>
                          {' · '}P' = <strong>{fmtNum(evalSlopeVal)}</strong>
                        </>
                      )}
                    </span>
                  )}
                </div>
                {evalXValid && versionSpec.solver.calculusCard && (
                  <div className="font-mono text-[11px] text-amber-700 dark:text-amber-300 tabular-nums">
                    {t.calc_tangent_eq}: y = {fmtNum(evalSlopeVal)}x {tangentIntercept >= 0 ? '+' : '−'}{' '}
                    {fmtNum(Math.abs(tangentIntercept))}
                  </div>
                )}
              </div>
            </div>
          )}
          {versionSpec.solver.advancedCriticalCard && analysis.criticalPoints.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                P'(x) = 0 · Critical &amp; Inflection Points
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-xs tabular-nums">
                {analysis.criticalPoints.map((cp, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1.5 rounded-xl border ${
                      cp.kind === 'min'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : cp.kind === 'max'
                        ? 'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {cp.kind.toUpperCase()} ({fmtNum(cp.x)}, {fmtNum(cp.y)})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};
