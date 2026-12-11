import React, {useMemo, useState} from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Divide,
  ExternalLink,
  Hash,
  Layers,
  Scale,
  Send,
  Sparkles,
  Wand2,
  XCircle,
} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  computeNumericProperties,
  detectNotableIdentity,
  evalPoly,
  extractCommonFactor,
  fmtNum,
  hornerEvaluate,
  hornerGeneralDivision,
  NotableIdentityKind,
  parsePolynomialInput,
  PolynomialAnalysis,
  polynomialLongDivision,
  polyToLatex,
  polyToText,
  R6,
  RelationOperator,
  ruffiniStep,
  solveEquationOrInequality,
  toFractionLatex,
  toFractionText,
  trimLeadingZeros,
} from '../math/polynomial';
import {HistoryEntry} from '../types';
import {VersionSpec} from '../versionConfig';
import {HornerDivisionStepper, HornerEvalStepper} from './HornerStepperTable';
import {MathDisplay} from './MathDisplay';
import {RuffiniTable} from './RuffiniTable';

/* ------------------------------------------------------------------ */
/* 1. Horner Subsection                                               */
/* ------------------------------------------------------------------ */

interface SolverHornerSectionProps {
  coefs: number[];
  evalXInput: string;
  onChangeEvalX: (val: string) => void;
  t: TranslationPack;
}

const HORNER_DIVISORS = ['x - 2', 'x^2 - 1', 'x^2 - 2x + 3', '2x^2 + x - 1'];

export const SolverHornerSection: React.FC<SolverHornerSectionProps> = ({
  coefs,
  evalXInput,
  onChangeEvalX,
  t,
}) => {
  const [mode, setMode] = useState<'eval' | 'div'>('eval');
  const [divisorInput, setDivisorInput] = useState('x^2 - 2x + 3');

  const x0 = Number(evalXInput.replace(',', '.'));
  const x0Valid = Number.isFinite(x0);
  const evalRes = useMemo(
    () => (x0Valid ? hornerEvaluate(coefs, x0) : null),
    [coefs, x0, x0Valid]
  );

  const divParsed = parsePolynomialInput(divisorInput, true);
  const divCoefs = trimLeadingZeros(divParsed.coefs);
  const divNonZero = divParsed.valid && divCoefs.some((c) => Math.abs(c) > 1e-9);
  const canHornerDiv = divNonZero && divCoefs.length >= 2 && coefs.length >= divCoefs.length;
  const horDivRes = useMemo(
    () => (canHornerDiv ? hornerGeneralDivision(coefs, divCoefs) : null),
    [coefs, divCoefs, canHornerDiv]
  );

  const deg = Math.max(0, coefs.length - 1);
  const standardMults = (deg * (deg + 1)) / 2;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.sol_sub_horner}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.hor_hint}</p>
        </div>

        <div className="inline-flex gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setMode('eval')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'eval'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.hor_mode_eval}
          </button>
          <button
            type="button"
            onClick={() => setMode('div')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'div'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.hor_mode_div}
          </button>
        </div>
      </div>

      {mode === 'eval' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
              <label
                htmlFor="sol-hor-x0"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t.hor_xval}
              </label>
              <input
                id="sol-hor-x0"
                type="text"
                value={evalXInput}
                onChange={(e) => onChangeEvalX(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {evalRes && (
                <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tabular-nums pt-1">
                  P({fmtNum(x0)}) = <strong className="text-sm">{fmtNum(evalRes.value)}</strong>
                </div>
              )}
            </div>

            <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col justify-between gap-2 overflow-x-auto">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.hor_nested_label}
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100">
                  {evalRes ? (
                    <MathDisplay latex={`P(x) = ${evalRes.nestedLatex}`} />
                  ) : (
                    <MathDisplay latex={`P(x) = ${polyToLatex(coefs)}`} />
                  )}
                </div>
              </div>
              {evalRes && (
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {formatMsg(t.hor_mult_saved, {
                    m: evalRes.multiplications,
                    std: standardMults,
                  })}
                </div>
              )}
            </div>
          </div>

          {evalRes && x0Valid && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4">
              <HornerEvalStepper coefs={coefs} x0={x0} evalRes={evalRes} t={t} />
            </div>
          )}
        </div>
      )}

      {mode === 'div' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="sol-hor-div"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t.ld_divisor}
              </label>
              <input
                id="sol-hor-div"
                type="text"
                value={divisorInput}
                onChange={(e) => setDivisorInput(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {HORNER_DIVISORS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDivisorInput(d)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {horDivRes ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                    {t.ld_quotient}
                  </div>
                  <MathDisplay latex={`Q(x) = ${polyToLatex(horDivRes.quotient)}`} />
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">
                    {t.ld_remainder}
                  </div>
                  <MathDisplay latex={`R(x) = ${polyToLatex(horDivRes.remainder)}`} />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center">
                {!divParsed.valid
                  ? t.m_bad_input
                  : !divNonZero
                  ? t.ld_err_zero
                  : t.hor_table_hint}
              </div>
            )}
          </div>

          {horDivRes && horDivRes.qLen > 0 && (
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.hor_table_title}
                </div>
                {horDivRes.isExact && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.ld_exact}
                  </span>
                )}
              </div>
              <HornerDivisionStepper horDivRes={horDivRes} t={t} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Basic Division Subsection                                       */
/* ------------------------------------------------------------------ */

interface SolverBasicDivSectionProps {
  coefs: number[];
  onLoadPoly: (expr: string, goToRuffini?: boolean) => void;
  t: TranslationPack;
}

const BASIC_DIVISORS = ['x - 1', 'x + 2', '2x - 1', 'x^2 - 1', '2x', 'x'];

export const SolverBasicDivSection: React.FC<SolverBasicDivSectionProps> = ({
  coefs,
  onLoadPoly,
  t,
}) => {
  const [divisorInput, setDivisorInput] = useState('x - 1');

  const divParsed = parsePolynomialInput(divisorInput, true);
  const divCoefs = trimLeadingZeros(divParsed.coefs);
  const divNonZero = divParsed.valid && divCoefs.some((c) => Math.abs(c) > 1e-9);
  const longRes = divNonZero ? polynomialLongDivision(coefs, divCoefs) : null;
  const isExact = longRes ? longRes.remainder.every((c) => Math.abs(c) < 1e-8) : false;

  const isLinearDivisor = divNonZero && divCoefs.length === 2;
  const linearRoot = isLinearDivisor ? R6(-divCoefs[1] / divCoefs[0]) : 0;
  const ruffiniRes = isLinearDivisor ? ruffiniStep(coefs, linearRoot) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Divide className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.bd_title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.bd_hint}</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="sol-bd-div"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              {t.ld_divisor}
            </label>
            <input
              id="sol-bd-div"
              type="text"
              value={divisorInput}
              onChange={(e) => setDivisorInput(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t.bd_presets}
            </div>
            <div className="flex flex-wrap gap-2">
              {BASIC_DIVISORS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDivisorInput(d)}
                  className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs transition-colors ${
                    divisorInput.trim() === d
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                  }`}
                >
                  ÷ ({d})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4">
          {!divNonZero || !longRes ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
              {divParsed.valid && !divNonZero ? t.ld_err_zero : t.m_bad_input}
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                      {t.ld_quotient}
                    </div>
                    <MathDisplay latex={`Q(x) = ${polyToLatex(longRes.quotient)}`} />
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">
                      {t.ld_remainder}
                    </div>
                    <MathDisplay latex={`R(x) = ${polyToLatex(longRes.remainder)}`} />
                  </div>
                </div>

                {isExact && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{t.ld_exact}</span>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t.div_identity}
                  </div>
                  <MathDisplay
                    latex={`P(x) = (${polyToLatex(divCoefs)})(${polyToLatex(longRes.quotient)})${
                      isExact ? '' : ` + (${polyToLatex(longRes.remainder)})`
                    }`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {longRes.quotient.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => onLoadPoly(polyToText(longRes.quotient), true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.div_send_q}</span>
                  </button>
                )}
                {longRes.remainder.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => onLoadPoly(polyToText(longRes.remainder), true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.div_send_r}</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {divNonZero && longRes && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          {longRes.steps.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
              <MathDisplay
                latex={`\\deg(P) < \\deg(D) \\implies Q(x) = 0,\\quad R(x) = ${polyToLatex(longRes.remainder)}`}
              />
            </div>
          ) : (
            <div className="space-y-3">
              {longRes.steps.map((st, idx) => {
                const termPoly = [st.termCoef, ...new Array(st.termDeg).fill(0)];
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {t.res_pass_label} {idx + 1} · {t.div_step_term}
                      </span>
                      <div className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                        <MathDisplay latex={`t_{${idx + 1}} = ${polyToLatex(termPoly)}`} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 overflow-x-auto">
                        <div className="text-[11px] text-slate-400 mb-1">{t.div_step_div}</div>
                        <MathDisplay latex={polyToLatex(st.workingDividend)} />
                      </div>
                      <div className="rounded-lg border border-rose-500/20 bg-white dark:bg-slate-900 px-3 py-2 overflow-x-auto">
                        <div className="text-[11px] text-rose-500 mb-1">{t.div_step_sub}</div>
                        <MathDisplay latex={`-(${polyToLatex(st.subtrahend)})`} />
                      </div>
                      <div className="rounded-lg border border-sky-500/20 bg-white dark:bg-slate-900 px-3 py-2 overflow-x-auto">
                        <div className="text-[11px] text-sky-600 dark:text-sky-400 mb-1">
                          {t.div_step_rem}
                        </div>
                        <MathDisplay latex={polyToLatex(st.remainderAfter)} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {isLinearDivisor && ruffiniRes && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-900 dark:text-sky-200">
                {formatMsg(t.div_ruffini_note, {
                  r: toFractionText(linearRoot),
                  a: toFractionText(divCoefs[0]),
                })}
              </div>
              <RuffiniTable
                r={linearRoot}
                coefs={coefs}
                products={ruffiniRes.products}
                sums={ruffiniRes.sums}
              />
              {Math.abs(divCoefs[0] - 1) > 1e-9 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                  <MathDisplay
                    latex={`Q(x) = \\frac{${polyToLatex(ruffiniRes.quotient)}}{${toFractionLatex(divCoefs[0])}} = ${polyToLatex(longRes.quotient)}, \\qquad R = ${toFractionLatex(ruffiniRes.remainder)}`}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Common Factor Subsection                                        */
/* ------------------------------------------------------------------ */

interface SolverCommonFactorSectionProps {
  coefs: number[];
  onLoadPoly: (expr: string, goToRuffini?: boolean) => void;
  t: TranslationPack;
}

const COMMON_FACTOR_PRESETS = [
  '6x^4 - 12x^3 + 18x^2',
  '-4x^3 + 8x^2 - 12x',
  '5x^3 - 10x',
  '3x^3 + 9x^2 - 6x',
];

export const SolverCommonFactorSection: React.FC<SolverCommonFactorSectionProps> = ({
  coefs,
  onLoadPoly,
  t,
}) => {
  const cf = useMemo(() => extractCommonFactor(coefs), [coefs]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.cf_title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.cf_hint}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COMMON_FACTOR_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onLoadPoly(preset, false)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {!cf.hasCommonFactor ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
          {t.cf_none}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                {t.cf_monomial}
              </div>
              <MathDisplay latex={cf.monomialLatex} />
            </div>

            <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-1.5">
                {t.cf_remainder_poly}
              </div>
              <MathDisplay latex={`Q(x) = ${polyToLatex(cf.quotientCoefs)}`} />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.cf_factored}
              </div>
              <MathDisplay latex={cf.factoredLatex} />
            </div>
          </div>

          {cf.termSteps.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t.cf_steps}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {cf.termSteps.map((step, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm overflow-x-auto"
                  >
                    <MathDisplay
                      latex={`\\frac{${step.origLatex}}{${cf.monomialLatex}} = ${step.quotientLatex}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {cf.quotientCoefs.length >= 2 && (
            <div>
              <button
                type="button"
                onClick={() => onLoadPoly(polyToText(cf.quotientCoefs), true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.cf_send_q}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Notable Identities Subsection                                   */
/* ------------------------------------------------------------------ */

interface SolverIdentitiesSectionProps {
  coefs: number[];
  onLoadPoly: (expr: string, goToRuffini?: boolean) => void;
  t: TranslationPack;
}

const IDENTITY_PRESETS = [
  'x^2 + 6x + 9',
  '4x^2 - 12x + 9',
  '9x^2 - 16',
  'x^3 + 6x^2 + 12x + 8',
  'x^3 - 8',
  '8x^3 + 27',
];

type BuilderIdentityKind = Exclude<NotableIdentityKind, 'none'>;

function buildIdentityCoefs(kind: BuilderIdentityKind, a: number, b: number): number[] {
  switch (kind) {
    case 'square_sum':
      return [a * a, 2 * a * b, b * b];
    case 'square_diff':
      return [a * a, -2 * a * b, b * b];
    case 'diff_squares':
      return [a * a, 0, -(b * b)];
    case 'cube_sum':
      return [a * a * a, 3 * a * a * b, 3 * a * b * b, b * b * b];
    case 'cube_diff':
      return [a * a * a, -3 * a * a * b, 3 * a * b * b, -(b * b * b)];
    case 'sum_cubes':
      return [a * a * a, 0, 0, b * b * b];
    case 'diff_cubes':
      return [a * a * a, 0, 0, -(b * b * b)];
  }
}

export const SolverIdentitiesSection: React.FC<SolverIdentitiesSectionProps> = ({
  coefs,
  onLoadPoly,
  t,
}) => {
  const res = useMemo(() => detectNotableIdentity(coefs), [coefs]);
  const [builderKind, setBuilderKind] = useState<BuilderIdentityKind>('square_sum');
  const [paramA, setParamA] = useState(1);
  const [paramB, setParamB] = useState(3);

  const kindLabel = (kind: BuilderIdentityKind): string => {
    switch (kind) {
      case 'square_sum':
        return t.id_kind_square_sum;
      case 'square_diff':
        return t.id_kind_square_diff;
      case 'diff_squares':
        return t.id_kind_diff_squares;
      case 'cube_sum':
        return t.id_kind_cube_sum;
      case 'cube_diff':
        return t.id_kind_cube_diff;
      case 'sum_cubes':
        return t.id_kind_sum_cubes;
      case 'diff_cubes':
        return t.id_kind_diff_cubes;
    }
  };

  const safeA = Math.max(1, Math.min(9, Math.round(paramA) || 1));
  const safeB = Math.max(1, Math.min(12, Math.round(paramB) || 1));
  const builtCoefs = useMemo(
    () => buildIdentityCoefs(builderKind, safeA, safeB),
    [builderKind, safeA, safeB]
  );
  const builtRes = useMemo(() => detectNotableIdentity(builtCoefs), [builtCoefs]);

  const builderKinds: BuilderIdentityKind[] = [
    'square_sum',
    'square_diff',
    'diff_squares',
    'cube_sum',
    'cube_diff',
    'sum_cubes',
    'diff_cubes',
  ];

  return (
    <div className="space-y-6">
      {/* Detector Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.id_title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.id_hint}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {IDENTITY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onLoadPoly(preset, false)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {res.kind !== 'none' ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {t.id_detected}: {kindLabel(res.kind)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-500/30 bg-white dark:bg-slate-900 p-3.5 overflow-x-auto">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {t.id_formula}
                </div>
                <MathDisplay latex={res.formulaLatex} />
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-white dark:bg-slate-900 p-3.5 overflow-x-auto">
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                  P(x)
                </div>
                <MathDisplay latex={`${polyToLatex(coefs)} = ${res.factoredLatex}`} />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
            {t.id_none}
          </div>
        )}

        {res.vertexFormLatex !== null && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.id_vertex_form}
              </div>
              <MathDisplay latex={`P(x) = ${res.vertexFormLatex}`} />
            </div>

            {res.discriminant !== null && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col justify-center">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {t.id_discriminant}
                </div>
                <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  Δ = b² − 4ac = {fmtNum(res.discriminant)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Identity Builder */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Wand2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.id_builder_title}
          </h4>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {builderKinds.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setBuilderKind(k)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                builderKind === k
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-emerald-500'
              }`}
            >
              {kindLabel(k)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
              <span>a =</span>
              <input
                type="number"
                min={1}
                max={9}
                value={safeA}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
              <span>b =</span>
              <input
                type="number"
                min={1}
                max={12}
                value={safeB}
                onChange={(e) => setParamB(Number(e.target.value))}
                className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </label>
          </div>

          <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto flex flex-wrap items-center justify-between gap-3">
            <MathDisplay latex={`${builtRes.factoredLatex} = ${polyToLatex(builtCoefs)}`} />
            <button
              type="button"
              onClick={() => onLoadPoly(polyToText(builtCoefs), false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.id_load_solver}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Numeric Properties Subsection                                   */
/* ------------------------------------------------------------------ */

interface SolverNumericPropsSectionProps {
  coefs: number[];
  analysis: PolynomialAnalysis;
  versionSpec: VersionSpec;
  evalXInput: string;
  onChangeEvalX: (val: string) => void;
  t: TranslationPack;
}

export const SolverNumericPropsSection: React.FC<SolverNumericPropsSectionProps> = ({
  coefs,
  analysis,
  versionSpec,
  evalXInput,
  onChangeEvalX,
  t,
}) => {
  const props = useMemo(() => computeNumericProperties(coefs), [coefs]);

  const parityLabel =
    props.parity === 'even'
      ? t.parity_even
      : props.parity === 'odd'
      ? t.parity_odd
      : t.parity_neither;

  const parsedEvalX = Number(evalXInput.replace(',', '.'));
  const evalXValid = Number.isFinite(parsedEvalX);
  const evalYVal = evalXValid ? R6(evalPoly(coefs, parsedEvalX)) : 0;
  const evalSlopeVal = evalXValid ? R6(evalPoly(analysis.firstDerivative, parsedEvalX)) : 0;
  const tangentIntercept = R6(evalYVal - evalSlopeVal * (evalXValid ? parsedEvalX : 0));

  const isRoot1 = Math.abs(props.pAt1) < 1e-7;
  const isRootNeg1 = Math.abs(props.pAtNeg1) < 1e-7;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.np_title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.np_hint}</p>
          </div>
        </div>

        {/* Core Structural & Numeric Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.np_degree}</div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {props.degree}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.np_lead}</div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {fmtNum(props.leadCoef)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.np_const}</div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {fmtNum(props.constantTerm)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.np_terms}</div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {props.nonZeroTerms}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.calc_parity}</div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1.5">
              {parityLabel}
            </div>
          </div>
        </div>

        {/* Special Values P(1), P(-1) & Custom x0 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`rounded-xl border p-4 space-y-1.5 ${
              isRoot1
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
            }`}
          >
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.np_sum_coefs}
            </div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {fmtNum(props.pAt1)}
            </div>
            {isRoot1 && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{t.np_root1_yes}</span>
              </div>
            )}
          </div>

          <div
            className={`rounded-xl border p-4 space-y-1.5 ${
              isRootNeg1
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
            }`}
          >
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.np_alt_sum}
            </div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {fmtNum(props.pAtNeg1)}
            </div>
            {isRootNeg1 && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{t.np_rootm1_yes}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
            <label
              htmlFor="np-eval-x0"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.calc_eval_label}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="np-eval-x0"
                type="text"
                value={evalXInput}
                onChange={(e) => onChangeEvalX(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
              {evalXValid && (
                <span className="font-mono text-xs text-slate-700 dark:text-slate-200 tabular-nums">
                  P = <strong>{fmtNum(evalYVal)}</strong>
                  {versionSpec.solver.calculusCard && (
                    <>
                      {' · '}P&apos; = <strong>{fmtNum(evalSlopeVal)}</strong>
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

        {/* Value Table x in [-3..3] */}
        <div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            {t.np_table_title}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs tabular-nums">
              <tbody>
                <tr>
                  <th className="border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2 text-left text-slate-500">
                    x
                  </th>
                  {props.valueTable.map((row) => (
                    <td
                      key={`vx-${row.x}`}
                      className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-center font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {row.x}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2 text-left text-slate-500">
                    P(x)
                  </th>
                  {props.valueTable.map((row) => {
                    const isZero = Math.abs(row.y) < 1e-7;
                    return (
                      <td
                        key={`vy-${row.x}`}
                        className={`border border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-semibold ${
                          isZero
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {fmtNum(row.y)}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Integer Divisors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.np_divisors_a0}
            </div>
            <div className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              {props.constDivisors.length > 0
                ? props.constDivisors.map((d) => `±${d}`).join(', ')
                : '—'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.np_divisors_an}
            </div>
            <div className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              {props.leadDivisors.length > 0
                ? props.leadDivisors.map((d) => `±${d}`).join(', ')
                : '—'}
            </div>
          </div>
        </div>

        {/* ESO v3+ / v4+ Algebraic Bounds & Calculus */}
        {versionSpec.solver.algebraicBoundsCard && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                {t.calc_vieta}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                {t.calc_vieta_sum}:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {fmtNum(analysis.vieta.sumOfRoots)}
                </strong>
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                {t.calc_vieta_prod}:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {fmtNum(analysis.vieta.productOfRoots)}
                </strong>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                {t.calc_descartes}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400">
                {t.calc_descartes_pos}:{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {analysis.descartes.posPossible.join(' / ')}
                </strong>
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400">
                {t.calc_descartes_neg}:{' '}
                <strong className="text-sky-600 dark:text-sky-400">
                  {analysis.descartes.negPossible.join(' / ')}
                </strong>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                {t.calc_cauchy}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                |x| ≤{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {fmtNum(analysis.cauchyBound)}
                </strong>
              </div>
            </div>
          </div>
        )}

        {versionSpec.solver.calculusCard && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.calc_d1}
              </div>
              <MathDisplay latex={`P'(x) = ${polyToLatex(analysis.firstDerivative)}`} />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.calc_d2}
              </div>
              <MathDisplay latex={`P''(x) = ${polyToLatex(analysis.secondDerivative)}`} />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.calc_int}
              </div>
              <MathDisplay latex={`${polyToLatex(analysis.integralCoefs)} + C`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Equations & Inequalities Subsection                             */
/* ------------------------------------------------------------------ */

interface SolverEquationsSectionProps {
  activeCoefs: number[];
  onLoadPoly: (expr: string, goToRuffini?: boolean) => void;
  onSaveEquation?: (entry: Omit<HistoryEntry, 'id' | 'ts'>) => void;
  onNotify?: (msg: string) => void;
  t: TranslationPack;
}

const EQ_PRESETS: {lhs: string; op: RelationOperator; rhs: string}[] = [
  {lhs: 'x^2 - 5x + 6', op: '>=', rhs: '0'},
  {lhs: 'x^3 - 6x^2 + 11x - 6', op: '=', rhs: '0'},
  {lhs: 'x^3 - 4x', op: '<', rhs: '0'},
  {lhs: '2x^2 + 1', op: '=', rhs: 'x^2 + 4'},
  {lhs: 'x^2 - 4x + 4', op: '<=', rhs: '0'},
  {lhs: '3x - 5', op: '>', rhs: 'x + 3'},
];

const OP_LABELS: {id: RelationOperator; symbol: string}[] = [
  {id: '=', symbol: '='},
  {id: '<', symbol: '<'},
  {id: '<=', symbol: '≤'},
  {id: '>', symbol: '>'},
  {id: '>=', symbol: '≥'},
];

function opToLatex(op: RelationOperator): string {
  switch (op) {
    case '=':
      return '=';
    case '<':
      return '<';
    case '<=':
      return '\\le';
    case '>':
      return '>';
    case '>=':
      return '\\ge';
  }
}

function formatBoundText(v: number | null, isLeft: boolean): string {
  if (v === null) return isLeft ? '−∞' : '+∞';
  return toFractionText(v);
}

export const SolverEquationsSection: React.FC<SolverEquationsSectionProps> = ({
  activeCoefs,
  onLoadPoly,
  onSaveEquation,
  onNotify,
  t,
}) => {
  const [lhsInput, setLhsInput] = useState('x^2 - 5x + 6');
  const [rhsInput, setRhsInput] = useState('0');
  const [op, setOp] = useState<RelationOperator>('>=');

  const handleLhsChange = (raw: string) => {
    const match = raw.match(/^(.*?)(<=|>=|≤|≥|=|<|>)(.*)$/);
    if (match) {
      const left = match[1].trim();
      const rawOp = match[2];
      const right = match[3].trim();
      const normalizedOp: RelationOperator =
        rawOp === '≤' ? '<=' : rawOp === '≥' ? '>=' : (rawOp as RelationOperator);
      if (left) setLhsInput(left);
      setOp(normalizedOp);
      if (right) setRhsInput(right);
      return;
    }
    setLhsInput(raw);
  };

  const lhsParsed = parsePolynomialInput(lhsInput, true);
  const rhsParsed = parsePolynomialInput(rhsInput, true);
  const valid = lhsParsed.valid && rhsParsed.valid;

  const eqRes = useMemo(() => {
    if (!valid) return null;
    return solveEquationOrInequality(lhsParsed.coefs, rhsParsed.coefs, op);
  }, [valid, lhsParsed.coefs, rhsParsed.coefs, op]);

  const opSymbol = OP_LABELS.find((item) => item.id === op)?.symbol ?? op;

  // Compute SVG Number Line geometry
  const numberLineData = useMemo(() => {
    if (!eqRes) return null;
    const roots = eqRes.sortedRealRoots.map((r) => r.v);
    const width = 640;
    const padX = 56;
    const span = width - padX * 2;
    const n = roots.length;
    const positions = roots.map((_, idx) => padX + ((idx + 1) / (n + 1)) * span);

    const coordForBound = (b: number | null, isStart: boolean): number => {
      if (b === null) return isStart ? 18 : width - 18;
      const idx = roots.findIndex((r) => Math.abs(r - b) < 1e-7);
      return idx >= 0 ? positions[idx] : width / 2;
    };

    return {width, padX, roots, positions, coordForBound};
  }, [eqRes]);

  return (
    <div className="space-y-6">
      {/* Input & Result Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.eq_title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                {t.eq_hint}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLhsInput(polyToText(activeCoefs));
              setRhsInput('0');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{t.eq_use_active}</span>
          </button>
        </div>

        {/* Equation/Inequality Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5 space-y-1.5">
            <label
              htmlFor="eq-lhs-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {t.eq_lhs}
            </label>
            <input
              id="eq-lhs-input"
              type="text"
              value={lhsInput}
              onChange={(e) => handleLhsChange(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.eq_op}
            </span>
            <div className="flex gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
              {OP_LABELS.map((item) => {
                const active = op === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOp(item.id)}
                    className={`flex-1 py-1.5 rounded-lg font-mono text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.symbol}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-1.5">
            <label
              htmlFor="eq-rhs-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {t.eq_rhs}
            </label>
            <input
              id="eq-rhs-input"
              type="text"
              value={rhsInput}
              onChange={(e) => setRhsInput(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Presets */}
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            {t.eq_presets}
          </div>
          <div className="flex flex-wrap gap-2">
            {EQ_PRESETS.map((pr, idx) => {
              const sym = OP_LABELS.find((o) => o.id === pr.op)?.symbol ?? pr.op;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setLhsInput(pr.lhs);
                    setOp(pr.op);
                    setRhsInput(pr.rhs);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors"
                >
                  {pr.lhs} {sym} {pr.rhs}
                </button>
              );
            })}
          </div>
        </div>

        {!valid || !eqRes ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {t.m_bad_input}
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            {/* Expression + Normalized + Factored + Solution Set */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 overflow-x-auto">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.eq_normalized}
                </div>
                <MathDisplay
                  latex={`${polyToLatex(eqRes.lhsCoefs)} ${opToLatex(op)} ${polyToLatex(eqRes.rhsCoefs)} \\iff ${polyToLatex(eqRes.diffCoefs)} ${opToLatex(op)} 0`}
                />
                {eqRes.analysis && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {t.eq_factored}
                    </div>
                    <MathDisplay
                      latex={`${eqRes.analysis.factorizationLatex} ${opToLatex(op)} 0`}
                    />
                  </div>
                )}
              </div>

              <div
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 overflow-x-auto ${
                  eqRes.empty
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-emerald-500/40 bg-emerald-500/10'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span className="inline-flex items-center gap-2">
                      {eqRes.empty ? (
                        <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      <span>{t.eq_solutions}</span>
                    </span>
                    {onSaveEquation && (
                      <button
                        type="button"
                        onClick={() => {
                          onSaveEquation({
                            type: 'equation',
                            subMode: op === '=' ? 'equation' : 'inequality',
                            coefs: eqRes.diffCoefs,
                            poly: `${polyToText(eqRes.lhsCoefs)} ${opSymbol} ${polyToText(eqRes.rhsCoefs)}`,
                            operator: opSymbol,
                            solutionText: eqRes.intervalsText,
                            factor: eqRes.analysis?.factorizationText,
                            degree: Math.max(0, eqRes.diffCoefs.length - 1),
                            rationalRoots: eqRes.analysis?.rational,
                            irrationalRoots: eqRes.analysis?.irrational,
                            complexRoots: eqRes.analysis?.complex,
                            derivative: eqRes.analysis ? polyToText(eqRes.analysis.firstDerivative) : undefined,
                            yIntercept: eqRes.analysis?.yIntercept,
                          });
                          onNotify?.(t.nav_history);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>{t.nav_history}</span>
                      </button>
                    )}
                  </div>

                  <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    <MathDisplay latex={eqRes.intervalsLatex} />
                  </div>

                  {eqRes.allReal && (
                    <p className="text-xs text-emerald-800 dark:text-emerald-300">
                      {t.eq_all_real}
                    </p>
                  )}
                  {eqRes.empty && (
                    <p className="text-xs text-amber-800 dark:text-amber-300">
                      {t.eq_empty_set}
                    </p>
                  )}
                  {eqRes.analysis && eqRes.analysis.complex.length > 0 && (
                    <div className="text-xs font-mono text-sky-700 dark:text-sky-400 pt-1">
                      {t.eq_complex_note}:{' '}
                      {eqRes.analysis.complex
                        .map(
                          (c) =>
                            `${fmtNum(c.re)} ${c.im >= 0 ? '+' : '−'} ${fmtNum(Math.abs(c.im))}i`
                        )
                        .join(', ')}
                    </div>
                  )}
                </div>

                {eqRes.diffCoefs.length >= 2 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => onLoadPoly(polyToText(eqRes.diffCoefs), true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Ruffini F(x)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Real Number Line Visualization */}
            {numberLineData && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>{t.eq_number_line}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {eqRes.intervalsText}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${numberLineData.width} 96`}
                    className="w-full min-w-[460px] h-24 select-none"
                    role="img"
                    aria-label={t.eq_number_line}
                  >
                    {/* Base number line */}
                    <line
                      x1={18}
                      y1={52}
                      x2={numberLineData.width - 18}
                      y2={52}
                      stroke="currentColor"
                      className="text-slate-300 dark:text-slate-700"
                      strokeWidth={2}
                    />
                    <polygon
                      points={`${numberLineData.width - 14},52 ${numberLineData.width - 22},47 ${numberLineData.width - 22},57`}
                      fill="currentColor"
                      className="text-slate-400 dark:text-slate-600"
                    />
                    <polygon
                      points="14,52 22,47 22,57"
                      fill="currentColor"
                      className="text-slate-400 dark:text-slate-600"
                    />

                    {/* Sign labels above each interval (for inequalities) */}
                    {eqRes.signTable.map((seg, idx) => {
                      const x1 = numberLineData.coordForBound(seg.from, true);
                      const x2 = numberLineData.coordForBound(seg.to, false);
                      const cx = (x1 + x2) / 2;
                      return (
                        <text
                          key={`sgn-${idx}`}
                          x={cx}
                          y={24}
                          textAnchor="middle"
                          className={`font-mono text-xs font-bold ${
                            seg.sign === '+'
                              ? 'fill-emerald-600 dark:fill-emerald-400'
                              : seg.sign === '-'
                              ? 'fill-rose-600 dark:fill-rose-400'
                              : 'fill-slate-500'
                          }`}
                        >
                          {seg.sign}
                        </text>
                      );
                    })}

                    {/* Highlighted solution intervals */}
                    {eqRes.intervals.map((iv, idx) => {
                      if (iv.isPoint && iv.from !== null) {
                        const px = numberLineData.coordForBound(iv.from, true);
                        return (
                          <circle
                            key={`pt-${idx}`}
                            cx={px}
                            cy={52}
                            r={6}
                            className="fill-emerald-500 stroke-white dark:stroke-slate-950"
                            strokeWidth={2}
                          />
                        );
                      }
                      const x1 = numberLineData.coordForBound(iv.from, true);
                      const x2 = numberLineData.coordForBound(iv.to, false);
                      return (
                        <line
                          key={`seg-${idx}`}
                          x1={x1}
                          y1={52}
                          x2={x2}
                          y2={52}
                          className="stroke-emerald-500"
                          strokeWidth={5}
                          strokeLinecap="round"
                        />
                      );
                    })}

                    {/* Critical root markers & labels */}
                    {numberLineData.roots.map((r, idx) => {
                      const px = numberLineData.positions[idx];
                      const isIncluded =
                        op === '=' || op === '<=' || op === '>=';
                      return (
                        <g key={`rt-${idx}`}>
                          <circle
                            cx={px}
                            cy={52}
                            r={5.5}
                            className={
                              isIncluded
                                ? 'fill-emerald-500 stroke-white dark:stroke-slate-950'
                                : 'fill-white dark:fill-slate-950 stroke-emerald-500'
                            }
                            strokeWidth={2.5}
                          />
                          <text
                            x={px}
                            y={78}
                            textAnchor="middle"
                            className="font-mono text-[11px] font-semibold fill-slate-700 dark:fill-slate-200"
                          >
                            {toFractionText(r)}
                          </text>
                        </g>
                      );
                    })}

                    <text
                      x={22}
                      y={78}
                      textAnchor="start"
                      className="font-mono text-[11px] fill-slate-400"
                    >
                      −∞
                    </text>
                    <text
                      x={numberLineData.width - 22}
                      y={78}
                      textAnchor="end"
                      className="font-mono text-[11px] fill-slate-400"
                    >
                      +∞
                    </text>
                  </svg>
                </div>
              </div>
            )}

            {/* Sign Chart for Inequalities */}
            {op !== '=' && eqRes.signTable.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.eq_sign_table} ({polyToText(eqRes.diffCoefs)} {opSymbol} 0)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
                        <th className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-left">
                          {t.eq_col_interval}
                        </th>
                        <th className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center">
                          {t.eq_col_test}
                        </th>
                        <th className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center">
                          {t.eq_col_val}
                        </th>
                        <th className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center">
                          {t.eq_col_sign}
                        </th>
                        <th className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center">
                          {t.eq_col_holds}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {eqRes.signTable.map((row, idx) => (
                        <tr
                          key={idx}
                          className={
                            row.satisfied
                              ? 'bg-emerald-500/8'
                              : 'bg-white dark:bg-slate-900'
                          }
                        >
                          <td className="border border-slate-200 dark:border-slate-800 px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">
                            ({formatBoundText(row.from, true)},{' '}
                            {formatBoundText(row.to, false)})
                          </td>
                          <td className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center text-slate-600 dark:text-slate-300">
                            x = {fmtNum(row.testX)}
                          </td>
                          <td className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center text-slate-900 dark:text-slate-100">
                            {fmtNum(row.val)}
                          </td>
                          <td
                            className={`border border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-bold ${
                              row.sign === '+'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : row.sign === '-'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-500'
                            }`}
                          >
                            {row.sign}
                          </td>
                          <td className="border border-slate-200 dark:border-slate-800 px-3 py-2 text-center">
                            {row.satisfied ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {t.eq_yes}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                <XCircle className="w-3.5 h-3.5" />
                                {t.eq_no}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Root Verification Table for Equations */}
            {op === '=' && eqRes.sortedRealRoots.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.eq_verify_roots}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {eqRes.sortedRealRoots.map((rt, idx) => {
                    const lhsVal = R6(evalPoly(eqRes.lhsCoefs, rt.v));
                    const rhsVal = R6(evalPoly(eqRes.rhsCoefs, rt.v));
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs font-mono tabular-nums flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          r = {toFractionText(rt.v)}
                          {rt.m > 1 ? ` (×${rt.m})` : ''}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          L = {fmtNum(lhsVal)} · R = {fmtNum(rhsVal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Companion Link to ecuaciones.pages.dev */}
      <aside className="rounded-2xl border border-sky-500/30 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
            ecuaciones.pages.dev
          </div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.promo_ec_title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">{t.promo_ec_desc}</p>
        </div>

        <a
          href="https://ecuaciones.pages.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Scale className="w-4 h-4" />
          <span>{t.promo_ec_cta}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </aside>
    </div>
  );
};

