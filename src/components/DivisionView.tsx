import React, {useEffect, useState} from 'react';
import {CheckCircle2, Divide, Send} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  evalPoly,
  fmtNum,
  hornerGeneralDivision,
  parsePolynomialInput,
  polynomialLongDivision,
  polyToLatex,
  polyToText,
  R6,
  ruffiniStep,
  toFractionLatex,
  toFractionText,
  trimLeadingZeros,
} from '../math/polynomial';
import {VersionSpec} from '../versionConfig';
import {MathDisplay} from './MathDisplay';
import {RuffiniTable} from './RuffiniTable';

interface DivisionViewProps {
  onSendToSolver: (expr: string) => void;
  versionSpec: VersionSpec;
  t: TranslationPack;
}

const DIVISION_PRESETS = [
  {p: '2x^4 - 3x^3 + 5x^2 - 2x + 7', d: 'x^2 - 2x + 3'},
  {p: '6x^3 + 5x^2 - 2x + 1', d: '2x^2 + x - 1'},
  {p: 'x^4 - 1', d: 'x^2 + 1'},
  {p: '2x^3 - 4x^2 + 3x - 5', d: 'x - 2'},
  {p: '2x^3 - 3x^2 - 2x + 3', d: '2x - 1'},
];

export const DivisionView: React.FC<DivisionViewProps> = ({onSendToSolver, versionSpec, t}) => {
  const [dividendInput, setDividendInput] = useState('2x^4 - 3x^3 + 5x^2 - 2x + 7');
  const [divisorInput, setDivisorInput] = useState('x^2 - 2x + 3');
  const [methodTab, setMethodTab] = useState<'long' | 'horner' | 'ruffini'>('long');
  const [verifyXInput, setVerifyXInput] = useState('2');

  const divdParsed = parsePolynomialInput(dividendInput, true);
  const divrParsed = parsePolynomialInput(divisorInput, true);
  const divdCoefs = trimLeadingZeros(divdParsed.coefs);
  const divrCoefs = trimLeadingZeros(divrParsed.coefs);
  const divrNonZero = divrParsed.valid && divrCoefs.some((c) => Math.abs(c) > 1e-9);
  const valid = divdParsed.valid && divrNonZero;

  const longRes = valid ? polynomialLongDivision(divdCoefs, divrCoefs) : null;
  const isExact = longRes ? longRes.remainder.every((c) => Math.abs(c) < 1e-8) : false;

  const allowHorner = versionSpec.divisionMethods.includes('horner');
  const canHorner = allowHorner && valid && divrCoefs.length >= 2 && divdCoefs.length >= divrCoefs.length;
  const hornerRes = canHorner ? hornerGeneralDivision(divdCoefs, divrCoefs) : null;

  const isLinearDivisor = valid && divrCoefs.length === 2;
  const linearRoot = isLinearDivisor ? R6(-divrCoefs[1] / divrCoefs[0]) : 0;
  const ruffiniRes = isLinearDivisor ? ruffiniStep(divdCoefs, linearRoot) : null;

  useEffect(() => {
    if (methodTab === 'horner' && !allowHorner) {
      setMethodTab('long');
    } else if (methodTab === 'ruffini' && !isLinearDivisor) {
      setMethodTab('long');
    }
  }, [methodTab, allowHorner, isLinearDivisor]);

  const verifyX = Number(verifyXInput.replace(',', '.'));
  const verifyValid = valid && longRes !== null && Number.isFinite(verifyX);
  const pAtX = verifyValid ? R6(evalPoly(divdCoefs, verifyX)) : 0;
  const rhsAtX =
    verifyValid && longRes
      ? R6(
          evalPoly(divrCoefs, verifyX) * evalPoly(longRes.quotient, verifyX) +
            evalPoly(longRes.remainder, verifyX)
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Input & Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Divide className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.div_title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.div_hint}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.ld_dividend}
            </label>
            <input
              type="text"
              value={dividendInput}
              onChange={(e) => setDividendInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.ld_divisor}
            </label>
            <input
              type="text"
              value={divisorInput}
              onChange={(e) => setDivisorInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t.div_presets}
            </div>
            <div className="flex flex-wrap gap-2">
              {DIVISION_PRESETS.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setDividendInput(ex.p);
                    setDivisorInput(ex.d);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors"
                >
                  ({ex.p}) ÷ ({ex.d})
                </button>
              ))}
            </div>
          </div>

          {verifyValid && versionSpec.division.verifyAtX && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {t.div_verify_x}
                </label>
                <input
                  type="text"
                  aria-label="x0"
                  value={verifyXInput}
                  onChange={(e) => setVerifyXInput(e.target.value)}
                  className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex flex-wrap items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  P({fmtNum(verifyX)}) = {fmtNum(pAtX)} · D({fmtNum(verifyX)})·Q({fmtNum(verifyX)}) + R({fmtNum(verifyX)}) = {fmtNum(rhsAtX)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Results Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.ld_result_title}
            </h2>

            {!valid || !longRes ? (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                {divrParsed.valid && !divrNonZero ? t.ld_err_zero : t.m_bad_input}
              </div>
            ) : (
              <div className="mt-4 space-y-4">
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
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {t.ld_exact}
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t.div_identity}
                  </div>
                  <MathDisplay
                    latex={`P(x) = (${polyToLatex(divrCoefs)})(${polyToLatex(longRes.quotient)})${
                      isExact ? '' : ` + (${polyToLatex(longRes.remainder)})`
                    }`}
                  />
                </div>

                {versionSpec.division.rationalFraction && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {t.div_fraction}
                    </div>
                    <MathDisplay
                      latex={`\\frac{${polyToLatex(divdCoefs)}}{${polyToLatex(divrCoefs)}} = ${polyToLatex(longRes.quotient)}${
                        isExact
                          ? ''
                          : ` + \\frac{${polyToLatex(longRes.remainder)}}{${polyToLatex(divrCoefs)}}`
                      }`}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {valid && longRes && (
            <div className="flex flex-wrap gap-2 pt-2">
              {longRes.quotient.length >= 2 && (
                <button
                  type="button"
                  onClick={() => onSendToSolver(polyToText(longRes.quotient))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.div_send_q}</span>
                </button>
              )}
              {longRes.remainder.length >= 2 && (
                <button
                  type="button"
                  onClick={() => onSendToSolver(polyToText(longRes.remainder))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.div_send_r}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Method Switcher Card */}
      {valid && longRes && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setMethodTab('long')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                methodTab === 'long'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.div_mode_long}
            </button>

            {canHorner && (
              <button
                type="button"
                onClick={() => setMethodTab('horner')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  methodTab === 'horner'
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.div_mode_horner}
              </button>
            )}

            {isLinearDivisor && ruffiniRes && (
              <button
                type="button"
                onClick={() => setMethodTab('ruffini')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  methodTab === 'ruffini'
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.div_mode_ruffini}
              </button>
            )}
          </div>

          {methodTab === 'long' && (
            <div className="space-y-3">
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
            </div>
          )}

          {methodTab === 'horner' && hornerRes && hornerRes.qLen > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.hor_table_hint}</p>
              <div className="overflow-x-auto pb-2">
                <table className="border-collapse font-mono text-sm tabular-nums">
                  <tbody>
                    <tr className="border-b-2 border-slate-300 dark:border-slate-700">
                      <td className="border border-slate-200 dark:border-slate-800 bg-sky-500/10 px-4 py-2.5 text-center font-bold text-sky-700 dark:text-sky-400 min-w-[64px]">
                        {fmtNum(hornerRes.leadDivisor)}
                      </td>
                      {hornerRes.dividend.map((c, idx) => (
                        <td
                          key={`hd-${idx}`}
                          className={`border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center font-semibold min-w-[64px] text-slate-900 dark:text-slate-100 ${
                            idx === hornerRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                          }`}
                        >
                          {fmtNum(c)}
                        </td>
                      ))}
                    </tr>
                    {Array.from({
                      length: Math.max(hornerRes.negTail.length, hornerRes.distributedRows.length),
                    }).map((_, rowIdx) => (
                      <tr key={`hr-${rowIdx}`}>
                        <td className="border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 px-4 py-2 text-center font-semibold text-rose-600 dark:text-rose-400">
                          {rowIdx < hornerRes.negTail.length
                            ? fmtNum(hornerRes.negTail[rowIdx])
                            : ''}
                        </td>
                        {hornerRes.dividend.map((_c, colIdx) => {
                          const val =
                            rowIdx < hornerRes.distributedRows.length
                              ? hornerRes.distributedRows[rowIdx][colIdx]
                              : null;
                          return (
                            <td
                              key={`hc-${rowIdx}-${colIdx}`}
                              className={`border border-slate-200 dark:border-slate-800 px-4 py-2 text-center text-slate-600 dark:text-slate-300 ${
                                colIdx === hornerRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                              }`}
                            >
                              {val === null ? '' : fmtNum(val)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr className="border-t-2 border-emerald-500">
                      <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-center text-xs text-slate-500">
                        Q | R
                      </td>
                      {hornerRes.columnSums.map((sum, colIdx) => {
                        const isQ = colIdx < hornerRes.qLen;
                        const dispVal = isQ ? R6(sum / hornerRes.leadDivisor) : sum;
                        return (
                          <td
                            key={`hs-${colIdx}`}
                            className={`border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center font-bold ${
                              colIdx === hornerRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                            } ${
                              isQ
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {fmtNum(dispVal)}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {methodTab === 'ruffini' && isLinearDivisor && ruffiniRes && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-900 dark:text-sky-200">
                {formatMsg(t.div_ruffini_note, {
                  r: toFractionText(linearRoot),
                  a: toFractionText(divrCoefs[0]),
                })}
              </div>

              <RuffiniTable
                r={linearRoot}
                coefs={divdCoefs}
                products={ruffiniRes.products}
                sums={ruffiniRes.sums}
              />

              {Math.abs(divrCoefs[0] - 1) > 1e-9 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                  <MathDisplay
                    latex={`Q(x) = \\frac{${polyToLatex(ruffiniRes.quotient)}}{${toFractionLatex(divrCoefs[0])}} = ${polyToLatex(longRes.quotient)}, \\qquad R = ${toFractionLatex(ruffiniRes.remainder)}`}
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
