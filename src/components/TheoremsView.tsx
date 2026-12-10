import React, {useState} from 'react';
import {CheckCircle2, Plus, XCircle} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  addPolynomials,
  buildPolynomialFromRoots,
  composePolynomials,
  definiteIntegral,
  divisors,
  evalPoly,
  fmtNum,
  lagrangeInterpolation,
  mulPolynomials,
  parsePolynomialInput,
  polynomialLongDivision,
  polyToLatex,
  polyToText,
  R6,
  ruffiniStep,
  subPolynomials,
  toFractionLatex,
  toFractionText,
  trimLeadingZeros,
} from '../math/polynomial';
import {TheoremSubTab} from '../types';
import {MathDisplay} from './MathDisplay';
import {RuffiniTable} from './RuffiniTable';

interface TheoremsViewProps {
  onSendToSolver: (expr: string) => void;
  onSendToPractice: (expr: string) => void;
  onNotify: (msg: string) => void;
  t: TranslationPack;
}

function parsePointsInput(raw: string): {x: number; y: number}[] | null {
  const chunks = raw
    .trim()
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (chunks.length < 2 || chunks.length > 6) return null;
  const pts: {x: number; y: number}[] = [];
  for (const chunk of chunks) {
    const cleaned = chunk.replace(/[()[\]]/g, '').trim();
    const parts = cleaned.split(/[,\s]+/).filter(Boolean);
    if (parts.length !== 2) return null;
    const x = Number(parts[0].replace(',', '.'));
    const y = Number(parts[1].replace(',', '.'));
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    pts.push({x, y});
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (Math.abs(pts[i].x - pts[j].x) < 1e-9) return null;
    }
  }
  return pts;
}

export const TheoremsView: React.FC<TheoremsViewProps> = ({
  onSendToSolver,
  onSendToPractice,
  onNotify,
  t,
}) => {
  const [subTab, setSubTab] = useState<TheoremSubTab>('remainder');

  // Remainder state
  const [remPoly, setRemPoly] = useState('2 -4 3 -5');
  const [remA, setRemA] = useState('2');

  // Factor state
  const [facPoly, setFacPoly] = useState('1 -3 -4 12');
  const [facA, setFacA] = useState('2');

  // Rational roots state
  const [ratPoly, setRatPoly] = useState('2 3 -8 3');

  // Builder state
  const [bldRoots, setBldRoots] = useState('-2 1 3');
  const [bldLead, setBldLead] = useState('1');

  // Long division state
  const [ldDividend, setLdDividend] = useState('x^3 - 3x^2 + 5x - 2');
  const [ldDivisor, setLdDivisor] = useState('x^2 - 1');

  // Operations & integral state
  const [opP, setOpP] = useState('x^2 - 3x + 2');
  const [opQ, setOpQ] = useState('2x + 1');
  const [opA, setOpA] = useState('0');
  const [opB, setOpB] = useState('2');

  // Lagrange state
  const [lagPointsRaw, setLagPointsRaw] = useState('0,1; 1,3; 2,9');

  const subTabs: {id: TheoremSubTab; label: string}[] = [
    {id: 'remainder', label: t.sub_remainder},
    {id: 'factor', label: t.sub_factor},
    {id: 'rational', label: t.sub_rational},
    {id: 'builder', label: t.sub_builder},
    {id: 'longdiv', label: t.sub_longdiv},
    {id: 'operations', label: t.sub_operations},
    {id: 'lagrange', label: t.sub_lagrange},
  ];

  // Remainder
  const remParsed = parsePolynomialInput(remPoly);
  const remAVal = Number(remA.replace(',', '.'));
  const remValid = remParsed.valid && Number.isFinite(remAVal);
  const remEval = remValid ? R6(evalPoly(remParsed.coefs, remAVal)) : 0;
  const remRuffini = remValid ? ruffiniStep(remParsed.coefs, remAVal) : null;

  // Factor
  const facParsed = parsePolynomialInput(facPoly);
  const facAVal = Number(facA.replace(',', '.'));
  const facValid = facParsed.valid && Number.isFinite(facAVal);
  const facRuffini = facValid ? ruffiniStep(facParsed.coefs, facAVal) : null;
  const facIsFactor = facRuffini ? Math.abs(facRuffini.remainder) < 1e-8 : false;

  // Rational roots
  const ratParsed = parsePolynomialInput(ratPoly);
  const ratAllInt = ratParsed.valid && ratParsed.coefs.every((n) => Number.isInteger(n));
  const ratA0 = ratAllInt ? Math.abs(ratParsed.coefs[ratParsed.coefs.length - 1]) : 0;
  const ratAn = ratAllInt ? Math.abs(ratParsed.coefs[0]) : 1;
  const ratPs = ratAllInt && ratA0 !== 0 ? divisors(ratA0) : [];
  const ratQs = ratAllInt && ratA0 !== 0 ? divisors(ratAn) : [];

  const ratCandidates = (() => {
    if (!ratAllInt || ratA0 === 0) return [];
    const seen = new Map<number, {p: number; q: number; val: number; isRoot: boolean}>();
    for (const p of ratPs) {
      for (const q of ratQs) {
        const valPos = p / q;
        const valNeg = -p / q;
        if (!seen.has(valPos)) {
          seen.set(valPos, {
            p,
            q,
            val: valPos,
            isRoot: Math.abs(evalPoly(ratParsed.coefs, valPos)) < 1e-8,
          });
        }
        if (!seen.has(valNeg)) {
          seen.set(valNeg, {
            p: -p,
            q,
            val: valNeg,
            isRoot: Math.abs(evalPoly(ratParsed.coefs, valNeg)) < 1e-8,
          });
        }
      }
    }
    return [...seen.values()].sort((a, b) => a.val - b.val);
  })();

  // Builder
  const parsedRoots = bldRoots
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((tok) => {
      if (tok.includes('/')) {
        const [n, d] = tok.split('/').map(Number);
        return d ? n / d : NaN;
      }
      return Number(tok.replace(',', '.'));
    });
  const parsedLead = Number(bldLead.replace(',', '.'));
  const bldValid =
    parsedRoots.length > 0 &&
    parsedRoots.every((n) => Number.isFinite(n)) &&
    Number.isFinite(parsedLead) &&
    Math.abs(parsedLead) > 1e-9;
  const builtCoefs = bldValid ? buildPolynomialFromRoots(parsedRoots, parsedLead) : [];

  // Long Division
  const ldDivdParsed = parsePolynomialInput(ldDividend, true);
  const ldDivrParsed = parsePolynomialInput(ldDivisor, true);
  const ldDivdCoefs = trimLeadingZeros(ldDivdParsed.coefs);
  const ldDivrCoefs = trimLeadingZeros(ldDivrParsed.coefs);
  const ldDivrNonZero = ldDivrParsed.valid && ldDivrCoefs.some((c) => Math.abs(c) > 1e-9);
  const ldValid = ldDivdParsed.valid && ldDivrNonZero;
  const ldRes = ldValid ? polynomialLongDivision(ldDivdCoefs, ldDivrCoefs) : null;
  const ldIsExact = ldRes ? ldRes.remainder.every((c) => Math.abs(c) < 1e-8) : false;

  // Operations & Integral
  const opPParsed = parsePolynomialInput(opP, true);
  const opQParsed = parsePolynomialInput(opQ, true);
  const opAVal = Number(opA.replace(',', '.'));
  const opBVal = Number(opB.replace(',', '.'));
  const opValid = opPParsed.valid && opQParsed.valid;
  const opBoundsValid = opPParsed.valid && Number.isFinite(opAVal) && Number.isFinite(opBVal);
  const opSum = opValid ? addPolynomials(opPParsed.coefs, opQParsed.coefs) : [];
  const opDiff = opValid ? subPolynomials(opPParsed.coefs, opQParsed.coefs) : [];
  const opProd = opValid ? mulPolynomials(opPParsed.coefs, opQParsed.coefs) : [];
  const opComp = opValid && opQParsed.coefs.length <= 5 ? composePolynomials(opPParsed.coefs, opQParsed.coefs) : null;
  const opDefInt = opBoundsValid ? definiteIntegral(opPParsed.coefs, opAVal, opBVal) : null;

  // Lagrange Interpolation
  const lagPts = parsePointsInput(lagPointsRaw);
  const lagCoefs = lagPts ? lagrangeInterpolation(lagPts) : null;

  const appendSamplePoint = () => {
    const cur = parsePointsInput(lagPointsRaw);
    if (!cur) {
      setLagPointsRaw('0,1; 1,3; 2,9; 3,25');
      return;
    }
    if (cur.length >= 6) {
      setLagPointsRaw('-1,2; 0,1; 1,4; 2,17');
      return;
    }
    const maxX = Math.max(...cur.map((p) => p.x));
    const nextX = Math.round(maxX + 1);
    const nextY = nextX * nextX + 1;
    setLagPointsRaw(`${lagPointsRaw.trim()}; ${nextX},${nextY}`);
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
        {subTabs.map((item) => {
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

      {subTab === 'remainder' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.rem_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.rem_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.res_coef}
            </label>
            <input
              type="text"
              value={remPoly}
              onChange={(e) => setRemPoly(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-2">
              {t.rem_aval}
            </label>
            <input
              type="text"
              value={remA}
              onChange={(e) => setRemA(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
              {remValid ? (
                <MathDisplay latex={`P(x) = ${polyToLatex(remParsed.coefs)}, \\quad a = ${fmtNum(remAVal)}`} />
              ) : (
                <span className="text-sm text-amber-600 dark:text-amber-400">{t.m_bad_input}</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.rem_result_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.rem_result_hint}</p>

            {remValid && remRuffini ? (
              <div className="mt-5 space-y-4">
                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.rem_step_direct}
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                    <MathDisplay
                      latex={`P(${fmtNum(remAVal)}) = ${remParsed.coefs
                        .map((c, i) => {
                          const p = remParsed.coefs.length - 1 - i;
                          if (c === 0) return '';
                          const sign = c < 0 ? ' - ' : i === 0 ? '' : ' + ';
                          const pow = p === 0 ? '' : p === 1 ? `(${fmtNum(remAVal)})` : `(${fmtNum(remAVal)})^{${p}}`;
                          return `${sign}${fmtNum(Math.abs(c))}${pow ? `\\cdot ${pow}` : ''}`;
                        })
                        .join('')} = ${fmtNum(remEval)}`}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.rem_step_ruffini}
                  </div>
                  <RuffiniTable
                    r={remAVal}
                    coefs={remParsed.coefs}
                    products={remRuffini.products}
                    sums={remRuffini.sums}
                  />
                </div>

                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-900 dark:text-sky-200">
                  {formatMsg(t.rem_match_yes, {a: fmtNum(remAVal), rem: fmtNum(remEval)})}
                </div>
              </div>
            ) : (
              <div className="mt-6 text-slate-500">—</div>
            )}
          </div>
        </div>
      )}

      {subTab === 'factor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.fac_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.fac_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.res_coef}
            </label>
            <input
              type="text"
              value={facPoly}
              onChange={(e) => setFacPoly(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-2">
              {t.fac_aval}
            </label>
            <input
              type="text"
              value={facA}
              onChange={(e) => setFacA(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
              {facValid ? (
                <MathDisplay
                  latex={`P(x) = ${polyToLatex(facParsed.coefs)}, \\quad (x ${
                    facAVal >= 0 ? `- ${fmtNum(facAVal)}` : `+ ${fmtNum(Math.abs(facAVal))}`
                  })`}
                />
              ) : (
                <span className="text-sm text-amber-600 dark:text-amber-400">{t.m_bad_input}</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.fac_result_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.fac_result_hint}</p>

            {facValid && facRuffini ? (
              <div className="mt-5 space-y-4">
                <div
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
                    facIsFactor
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {facIsFactor ? (
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  )}
                  <span>
                    {facIsFactor
                      ? formatMsg(t.fac_is_factor, {a: fmtNum(facAVal)})
                      : formatMsg(t.fac_not_factor, {
                          a: fmtNum(facAVal),
                          rem: fmtNum(facRuffini.remainder),
                        })}
                  </span>
                </div>

                <RuffiniTable
                  r={facAVal}
                  coefs={facParsed.coefs}
                  products={facRuffini.products}
                  sums={facRuffini.sums}
                />

                {facIsFactor && (
                  <div>
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      {t.fac_quotient}
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                      <MathDisplay
                        latex={`P(x) = (x ${
                          facAVal >= 0 ? `- ${fmtNum(facAVal)}` : `+ ${fmtNum(Math.abs(facAVal))}`
                        })(${polyToLatex(facRuffini.quotient)})`}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 text-slate-500">—</div>
            )}
          </div>
        </div>
      )}

      {subTab === 'rational' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.rat_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.rat_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.res_coef}
            </label>
            <input
              type="text"
              value={ratPoly}
              onChange={(e) => setRatPoly(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
              {ratParsed.valid ? (
                <MathDisplay latex={`P(x) = ${polyToLatex(ratParsed.coefs)}`} />
              ) : (
                <span className="text-sm text-amber-600 dark:text-amber-400">{t.m_bad_input}</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.rat_candidates_title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.rat_candidates_hint}</p>

            {!ratParsed.valid ? (
              <div className="mt-5 text-sm text-amber-600 dark:text-amber-400">{t.m_bad_input}</div>
            ) : !ratAllInt ? (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                {t.rat_nonint_err}
              </div>
            ) : ratA0 === 0 ? (
              <div className="mt-5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-900 dark:text-sky-200">
                {t.rat_zero_const}
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {formatMsg(t.rat_div_p, {a0: ratA0})}
                  </span>{' '}
                  <span className="font-mono text-slate-600 dark:text-slate-400">±{ratPs.join(', ±')}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {formatMsg(t.rat_div_q, {an: ratAn})}
                  </span>{' '}
                  <span className="font-mono text-slate-600 dark:text-slate-400">±{ratQs.join(', ±')}</span>
                </div>
                <div>
                  <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {t.rat_cands_label}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ratCandidates.map((c, idx) => {
                      const label = `${c.val > 0 ? '+' : ''}${toFractionText(c.val)}`;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const val = R6(evalPoly(ratParsed.coefs, c.val));
                            onNotify(`P(${label}) = ${fmtNum(val)}`);
                          }}
                          className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors ${
                            c.isRoot
                              ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                              : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.bld_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.bld_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.bld_roots_label}
            </label>
            <input
              type="text"
              value={bldRoots}
              onChange={(e) => setBldRoots(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-2">
              {t.bld_lead_label}
            </label>
            <input
              type="text"
              value={bldLead}
              onChange={(e) => setBldLead(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.bld_result_title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.bld_result_hint}</p>

              {bldValid ? (
                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                    <MathDisplay latex={`P(x) = ${polyToLatex(builtCoefs)}`} />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {t.res_coef}: {builtCoefs.map(toFractionText).join(' ')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <MathDisplay
                      latex={`${
                        Math.abs(parsedLead - 1) > 1e-9 ? toFractionLatex(parsedLead) : ''
                      }${parsedRoots
                        .map((r) =>
                          r === 0 ? 'x' : `(x ${r > 0 ? '-' : '+'} ${toFractionLatex(Math.abs(r))})`
                        )
                        .join('')}`}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                  {t.bld_err_input}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!bldValid}
                onClick={() => bldValid && onSendToSolver(builtCoefs.map(toFractionText).join(' '))}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 disabled:opacity-40 transition-colors"
              >
                {t.bld_send_solver}
              </button>
              <button
                type="button"
                disabled={!bldValid}
                onClick={() => bldValid && onSendToPractice(builtCoefs.map(toFractionText).join(' '))}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-40 transition-colors"
              >
                {t.bld_send_practice}
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'longdiv' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.ld_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.ld_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.ld_dividend}
            </label>
            <input
              type="text"
              value={ldDividend}
              onChange={(e) => setLdDividend(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-2">
              {t.ld_divisor}
            </label>
            <input
              type="text"
              value={ldDivisor}
              onChange={(e) => setLdDivisor(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                {p: 'x^3 - 3x^2 + 5x - 2', d: 'x^2 - 1'},
                {p: 'x^4 - 1', d: 'x^2 + 1'},
                {p: '2x^4 + 3x^3 - x + 5', d: 'x^2 + 2x - 1'},
              ].map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setLdDividend(ex.p);
                    setLdDivisor(ex.d);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-600 dark:text-slate-300 hover:border-emerald-500"
                >
                  ({ex.p}) ÷ ({ex.d})
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.ld_result_title}
            </h2>

            {!ldValid || !ldRes ? (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                {ldDivrParsed.valid && !ldDivrNonZero ? t.ld_err_zero : t.m_bad_input}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {t.ld_quotient}
                    </div>
                    <MathDisplay latex={`Q(x) = ${polyToLatex(ldRes.quotient)}`} />
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {t.ld_remainder}
                    </div>
                    <MathDisplay latex={`R(x) = ${polyToLatex(ldRes.remainder)}`} />
                  </div>
                </div>

                {ldIsExact && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {t.ld_exact}
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 overflow-x-auto">
                  <MathDisplay
                    latex={`P(x) = (${polyToLatex(ldDivrCoefs)})(${polyToLatex(ldRes.quotient)})${
                      ldIsExact ? '' : ` + (${polyToLatex(ldRes.remainder)})`
                    }`}
                  />
                </div>

                {ldRes.steps.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                      {t.ld_steps}
                    </div>
                    <ol className="space-y-2 text-xs">
                      {ldRes.steps.map((st, idx) => {
                        const termPoly = [st.termCoef, ...new Array(st.termDeg).fill(0)];
                        return (
                          <li
                            key={idx}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                          >
                            <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                              +{idx + 1}: {polyToText(termPoly)}
                            </span>
                            <span className="font-mono text-slate-600 dark:text-slate-300">
                              → {polyToText(st.remainderAfter)}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'operations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.op_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.op_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.op_p}
            </label>
            <input
              type="text"
              value={opP}
              onChange={(e) => setOpP(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-2">
              {t.op_q}
            </label>
            <input
              type="text"
              value={opQ}
              onChange={(e) => setOpQ(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                {t.op_bounds}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  aria-label="a"
                  value={opA}
                  onChange={(e) => setOpA(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  aria-label="b"
                  value={opB}
                  onChange={(e) => setOpB(e.target.value)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {opValid && (
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSendToSolver(polyToText(opProd))}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
                >
                  P·Q → {t.bld_send_solver}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            {!opValid ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                {t.m_bad_input}
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t.op_sum}
                  </div>
                  <MathDisplay latex={polyToLatex(opSum)} />
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t.op_diff}
                  </div>
                  <MathDisplay latex={polyToLatex(opDiff)} />
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t.op_prod}
                  </div>
                  <MathDisplay latex={polyToLatex(opProd)} />
                </div>

                {opComp && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {t.op_comp}
                    </div>
                    <MathDisplay latex={polyToLatex(opComp)} />
                  </div>
                )}

                {opDefInt !== null && (
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 overflow-x-auto">
                    <div className="text-xs font-medium text-sky-800 dark:text-sky-300 mb-1">
                      {t.op_def_int}
                    </div>
                    <MathDisplay
                      latex={`\\int_{${fmtNum(opAVal)}}^{${fmtNum(opBVal)}} (${polyToLatex(opPParsed.coefs)})\\,dx = ${fmtNum(opDefInt)}`}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {subTab === 'lagrange' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.lag_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.lag_hint}</p>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-5 mb-2">
              {t.lag_points_label}
            </label>
            <textarea
              rows={4}
              value={lagPointsRaw}
              onChange={(e) => setLagPointsRaw(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={appendSamplePoint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.lag_add_pt}
              </button>
              <button
                type="button"
                onClick={() => setLagPointsRaw('0,1; 1,3; 2,9')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-600 dark:text-slate-300 hover:border-sky-500"
              >
                (0,1) (1,3) (2,9)
              </button>
              <button
                type="button"
                onClick={() => setLagPointsRaw('-1,-6; 0,0; 1,0; 2,6')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-xs text-slate-600 dark:text-slate-300 hover:border-sky-500"
              >
                (-1,-6) (0,0) (1,0) (2,6)
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.lag_result_title}
              </h2>

              {!lagPts || !lagCoefs ? (
                <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                  {t.lag_err_dup}
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-4 overflow-x-auto">
                    <MathDisplay latex={`P(x) = ${polyToLatex(lagCoefs)}`} />
                  </div>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {t.res_coef}: {lagCoefs.map(toFractionText).join(' ')}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {lagPts.map((pt, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300"
                      >
                        P({fmtNum(pt.x)}) = {fmtNum(evalPoly(lagCoefs, pt.x))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!lagCoefs}
                onClick={() => lagCoefs && onSendToSolver(lagCoefs.map(toFractionText).join(' '))}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 disabled:opacity-40 transition-colors"
              >
                {t.bld_send_solver}
              </button>
              <button
                type="button"
                disabled={!lagCoefs || lagCoefs.length < 2}
                onClick={() => lagCoefs && onSendToPractice(lagCoefs.map(toFractionText).join(' '))}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-40 transition-colors"
              >
                {t.bld_send_practice}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
