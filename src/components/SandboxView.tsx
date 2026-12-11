import React, {useEffect, useRef, useState} from 'react';
import {CheckCircle2, HelpCircle, Lightbulb, Sparkles} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  buildPolynomialFromRoots,
  evalPoly,
  fmtNum,
  parsePolynomialInput,
  polyToLatex,
  polyToText,
  ruffiniStep,
} from '../math/polynomial';
import {Difficulty} from '../types';
import {VersionSpec} from '../versionConfig';
import {MathDisplay} from './MathDisplay';

interface SandboxViewProps {
  externalPoly?: string;
  score: number;
  streak: number;
  best: number;
  onAddScore: (pts: number) => void;
  onBreakStreak: () => void;
  onSavePractice: (coefs: number[], poly: string, r: number, remainder: number) => void;
  versionSpec: VersionSpec;
  t: TranslationPack;
}

interface MissingParamProblem {
  polyLatex: string;
  r: number;
  rem: number;
  kAnswer: number;
  coefsWithK: number[];
}

function generateMissingProblem(diff: Difficulty): MissingParamProblem {
  const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
  const r = rnd(-3, 3) || 1;
  const kAnswer = rnd(-8, 8) || 3;
  const deg = diff === 'easy' ? 2 : diff === 'medium' || diff === 'hard' ? 3 : 4;
  const kIdx = rnd(1, deg); // position of k (x^(deg-kIdx))

  const coefs = [diff === 'hard' || diff === 'genius' ? rnd(1, 2) : 1];
  for (let i = 1; i <= deg; i++) {
    if (i === kIdx) coefs.push(kAnswer);
    else coefs.push(rnd(-5, 5));
  }
  const rem = diff === 'easy' ? 0 : rnd(-4, 4);
  // Adjust constant or compute actual eval so rem matches; if kIdx is constant, rem = evalPoly directly;
  // actually computing rem = evalPoly(coefs, r) guarantees exact integer kAnswer and exact remainder!
  const exactRem = evalPoly(coefs, r);
  // Make divisibility (rem=0) common on easy by shifting constant if kIdx !== deg
  if (diff === 'easy' && kIdx !== deg) {
    coefs[deg] -= exactRem;
  }
  const targetRem = diff === 'easy' && kIdx !== deg ? 0 : exactRem;

  // Build LaTeX string with k at kIdx
  const d = coefs.length - 1;
  const parts: string[] = [];
  coefs.forEach((co, i) => {
    const p = d - i;
    const powStr = p > 1 ? `x^{${p}}` : p === 1 ? 'x' : '';
    if (i === kIdx) {
      parts.push(`${parts.length ? ' + ' : ''}k${powStr}`);
      return;
    }
    if (co === 0) return;
    const absCo = Math.abs(co);
    const numStr = absCo === 1 && p !== 0 ? '' : String(absCo);
    const term = `${numStr}${powStr}`;
    if (parts.length === 0) parts.push(co < 0 ? `-${term}` : term);
    else parts.push(co < 0 ? ` - ${term}` : ` + ${term}`);
  });

  return {
    polyLatex: parts.join(''),
    r,
    rem: targetRem,
    kAnswer,
    coefsWithK: coefs,
  };
}

export const SandboxView: React.FC<SandboxViewProps> = ({
  externalPoly,
  score,
  streak,
  best,
  onAddScore,
  onBreakStreak,
  onSavePractice,
  versionSpec,
  t,
}) => {
  const [mode, setMode] = useState<'table' | 'missing'>('table');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [coefInput, setCoefInput] = useState('1 -3 2');
  const [rInput, setRInput] = useState('1');
  const [activeCoefs, setActiveCoefs] = useState<number[]>([1, -3, 2]);
  const [activeR, setActiveR] = useState<number>(1);
  const [prodInputs, setProdInputs] = useState<string[]>(['']);
  const [sumInputs, setSumInputs] = useState<string[]>(['', '', '']);
  const [cellStates, setCellStates] = useState<Record<string, 'good' | 'bad' | undefined>>({});
  const [feedback, setFeedback] = useState<{kind: 'ok' | 'err' | 'hint'; text: string} | null>(null);

  // Missing parameter k drill
  const [missingProblem, setMissingProblem] = useState<MissingParamProblem>(() =>
    generateMissingProblem('easy')
  );
  const [kInput, setKInput] = useState('');
  const [missingFb, setMissingFb] = useState<{kind: 'ok' | 'err' | 'hint'; text: string} | null>(null);

  const cellRefs = useRef<(HTMLInputElement | null)[]>([]);

  const solution = ruffiniStep(activeCoefs, activeR);

  const setupBoard = (coefs: number[], r: number) => {
    setActiveCoefs(coefs);
    setActiveR(r);
    setProdInputs(new Array(Math.max(0, coefs.length - 1)).fill(''));
    setSumInputs(new Array(coefs.length).fill(''));
    setCellStates({});
    setFeedback(null);
  };

  useEffect(() => {
    if (externalPoly) {
      setMode('table');
      setCoefInput(externalPoly);
      const parsed = parsePolynomialInput(externalPoly);
      if (parsed.valid) {
        const rv = Number(rInput.replace(',', '.')) || 1;
        setupBoard(parsed.coefs, rv);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPoly]);

  const handleBuild = (customR?: number) => {
    const parsed = parsePolynomialInput(coefInput);
    const rv = customR !== undefined ? customR : Number(rInput.replace(',', '.'));
    if (!parsed.valid || !Number.isFinite(rv)) {
      setFeedback({kind: 'err', text: t.m_bad_input});
      return;
    }
    setupBoard(parsed.coefs, rv);
  };

  const generateProblem = (diff: Difficulty) => {
    const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
    let roots: number[];
    if (diff === 'easy') roots = [rnd(-3, 3) || 1, rnd(-4, 4)];
    else if (diff === 'medium') roots = [rnd(-4, 4) || 1, rnd(-4, 4), rnd(-3, 3)];
    else if (diff === 'hard') roots = [rnd(-5, 5) || 2, rnd(-5, 5), rnd(-5, 5)];
    else roots = [rnd(-6, 6) || 2, rnd(-6, 6), rnd(-5, 5), rnd(-4, 4)];

    const r = roots[0];
    const lead = diff === 'hard' || diff === 'genius' ? rnd(1, 3) : 1;
    const coefs = buildPolynomialFromRoots(roots, lead);
    const str = coefs.join(' ');
    setCoefInput(str);
    setRInput(String(r));
    setupBoard(coefs, r);
  };

  const verify = () => {
    const allFilled =
      sumInputs.every((v) => v.trim() !== '') && prodInputs.every((v) => v.trim() !== '');
    if (!allFilled) {
      setFeedback({kind: 'hint', text: t.fb_empty});
      return;
    }

    const near = (a: number, b: number) => Math.abs(a - b) < 1e-4;
    const nextStates: Record<string, 'good' | 'bad'> = {};
    let firstErr: {idx: number; got: number; exp: number; why: string} | null = null;
    let cellCounter = 0;

    for (let i = 1; i < activeCoefs.length; i++) {
      cellCounter++;
      const got = Number(prodInputs[i - 1].replace(',', '.'));
      const exp = solution.products[i] ?? 0;
      if (Number.isFinite(got) && near(got, exp)) {
        nextStates[`prod-${i}`] = 'good';
      } else {
        nextStates[`prod-${i}`] = 'bad';
        if (!firstErr) firstErr = {idx: cellCounter, got, exp, why: t.fb_why_prod};
      }
    }

    for (let i = 0; i < activeCoefs.length; i++) {
      cellCounter++;
      const got = Number(sumInputs[i].replace(',', '.'));
      const exp = solution.sums[i];
      if (Number.isFinite(got) && near(got, exp)) {
        nextStates[`sum-${i}`] = 'good';
      } else {
        nextStates[`sum-${i}`] = 'bad';
        if (!firstErr) {
          firstErr = {idx: cellCounter, got, exp, why: i === 0 ? '' : t.fb_why_sum};
        }
      }
    }

    setCellStates(nextStates);
    if (firstErr) {
      setFeedback({
        kind: 'err',
        text: formatMsg(t.fb_wrong_cell, {
          i: firstErr.idx,
          got: fmtNum(firstErr.got),
          exp: fmtNum(firstErr.exp),
          why: firstErr.why,
        }),
      });
      onBreakStreak();
      return;
    }

    const pts = activeCoefs.length + (Math.abs(solution.remainder) < 1e-9 ? 5 : 2);
    onAddScore(pts);
    const msg =
      Math.abs(solution.remainder) < 1e-9
        ? formatMsg(t.fb_correct, {p: pts})
        : formatMsg(t.fb_correct_r, {rem: fmtNum(solution.remainder), p: pts});
    setFeedback({kind: 'ok', text: msg});
    onSavePractice(activeCoefs, polyToText(activeCoefs), activeR, solution.remainder);
  };

  const giveHint = () => {
    if (sumInputs[0].trim() === '') {
      setFeedback({kind: 'hint', text: t.hint_first});
      return;
    }
    for (let i = 1; i < activeCoefs.length; i++) {
      if (prodInputs[i - 1].trim() === '') {
        setFeedback({
          kind: 'hint',
          text: formatMsg(t.hint_prod, {
            s: fmtNum(solution.sums[i - 1]),
            r: fmtNum(activeR),
            p: fmtNum(solution.products[i] ?? 0),
          }),
        });
        return;
      }
      if (sumInputs[i].trim() === '') {
        setFeedback({
          kind: 'hint',
          text: formatMsg(t.hint_sum, {
            c: fmtNum(activeCoefs[i]),
            p: fmtNum(solution.products[i] ?? 0),
            s: fmtNum(solution.sums[i]),
          }),
        });
        return;
      }
    }
    setFeedback({kind: 'hint', text: t.hint_done});
  };

  const reveal = () => {
    setProdInputs(solution.products.slice(1).map((p) => fmtNum(p ?? 0)));
    setSumInputs(solution.sums.map((s) => fmtNum(s)));
    const goodStates: Record<string, 'good'> = {};
    for (let i = 1; i < activeCoefs.length; i++) goodStates[`prod-${i}`] = 'good';
    for (let i = 0; i < activeCoefs.length; i++) goodStates[`sum-${i}`] = 'good';
    setCellStates(goodStates);
    setFeedback({kind: 'hint', text: t.revealed});
    onBreakStreak();
  };

  const newMissingProblem = (diff: Difficulty = difficulty) => {
    setMissingProblem(generateMissingProblem(diff));
    setKInput('');
    setMissingFb(null);
  };

  const checkMissingK = () => {
    const val = Number(kInput.replace(',', '.'));
    if (!kInput.trim() || !Number.isFinite(val)) {
      setMissingFb({kind: 'hint', text: t.m_bad_input});
      return;
    }
    if (Math.abs(val - missingProblem.kAnswer) < 1e-6) {
      const pts = missingProblem.coefsWithK.length + 4;
      onAddScore(pts);
      setMissingFb({
        kind: 'ok',
        text: `${t.quiz_correct} k = ${missingProblem.kAnswer} (+${pts})`,
      });
      onSavePractice(
        missingProblem.coefsWithK,
        polyToText(missingProblem.coefsWithK),
        missingProblem.r,
        missingProblem.rem
      );
    } else {
      onBreakStreak();
      setMissingFb({
        kind: 'err',
        text: formatMsg(t.quiz_wrong, {ans: String(missingProblem.kAnswer)}),
      });
    }
  };

  const allDifficulties: {id: Difficulty; label: string}[] = [
    {id: 'easy', label: t.diff_easy},
    {id: 'medium', label: t.diff_medium},
    {id: 'hard', label: t.diff_hard},
    {id: 'genius', label: t.diff_genius},
  ];
  const difficulties = allDifficulties.filter((d) =>
    versionSpec.sandbox.difficulties.includes(d.id)
  );

  useEffect(() => {
    if (!versionSpec.sandbox.difficulties.includes(difficulty)) {
      setDifficulty(versionSpec.sandbox.difficulties[0] ?? 'easy');
    }
    if (!versionSpec.sandbox.missingParamMode && mode === 'missing') {
      setMode('table');
    }
  }, [versionSpec, difficulty, mode]);

  const getRefIndex = (kind: 'sum' | 'prod', col: number) => {
    if (kind === 'sum' && col === 0) return 0;
    if (kind === 'prod') return col * 2 - 1;
    return col * 2;
  };
  const totalInputs = activeCoefs.length * 2 - 1;

  const missingPromptParts = t.sb_missing_prompt.split('{poly}');

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      {versionSpec.sandbox.missingParamMode && (
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setMode('table')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'table'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.sb_mode_table}
          </button>
          <button
            type="button"
            onClick={() => setMode('missing')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'missing'
                ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.sb_mode_missing}
          </button>
        </div>
      )}

      {mode === 'table' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.sb_title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sb_hint}</p>

              <div className="mt-4">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                  {t.sb_diff}
                </span>
                <div className="flex flex-wrap gap-2">
                  {difficulties.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        difficulty === d.id
                          ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                          : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => generateProblem(difficulty)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity ml-auto"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.sb_generate}
                  </button>
                </div>
              </div>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-4 mb-1.5">
                {t.sb_coef}
              </label>
              <input
                type="text"
                value={coefInput}
                onChange={(e) => setCoefInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.sb_r}
                  </label>
                  <input
                    type="text"
                    value={rInput}
                    onChange={(e) => setRInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleBuild()}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500 transition-colors"
                >
                  {t.sb_build}
                </button>
              </div>

              <div className="mt-4">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.sb_chips}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[-3, -2, -1, 1, 2, 3].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setRInput(String(v));
                        handleBuild(v);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-sky-500"
                    >
                      {v > 0 ? `+${v}` : v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.sb_scoreT}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sb_score_hint}</p>

                <div className="grid grid-cols-3 gap-3 mt-5">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                    <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {score}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_score}</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                    <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {streak}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_streak}</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                    <div className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {best}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_best}</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <div>
                  <MathDisplay
                    latex={`P(x) = ${polyToLatex(activeCoefs)} \\quad \\div \\quad (x ${
                      activeR >= 0 ? `- ${fmtNum(activeR)}` : `+ ${fmtNum(Math.abs(activeR))}`
                    })`}
                  />
                </div>
                <div className="text-slate-500 dark:text-slate-400">{t.sb_target}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.sb_table}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">{t.sb_table_hint}</p>

            <div className="overflow-x-auto pb-2">
              <table className="border-collapse font-mono text-sm tabular-nums">
                <tbody>
                  <tr>
                    <td className="border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 px-4 py-2.5 text-center font-semibold text-sky-700 dark:text-sky-400 min-w-[64px]">
                      {fmtNum(activeR)}
                    </td>
                    {activeCoefs.map((c, i) => (
                      <td
                        key={`top-${i}`}
                        className="border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center min-w-[74px] text-slate-900 dark:text-slate-100"
                      >
                        {fmtNum(c)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5" />
                    <td className="border border-slate-200 dark:border-slate-800 px-4 py-2.5" />
                    {prodInputs.map((val, idx) => {
                      const col = idx + 1;
                      const state = cellStates[`prod-${col}`];
                      const refIdx = getRefIndex('prod', col);
                      return (
                        <td key={`prod-${col}`} className="border border-slate-200 dark:border-slate-800 p-1.5 text-center">
                          <input
                            ref={(el) => {
                              cellRefs.current[refIdx] = el;
                            }}
                            type="text"
                            inputMode="decimal"
                            aria-label={`Product column ${col}`}
                            value={val}
                            onChange={(e) => {
                              const next = prodInputs.slice();
                              next[idx] = e.target.value;
                              setProdInputs(next);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (refIdx + 1 < totalInputs) cellRefs.current[refIdx + 1]?.focus();
                                else verify();
                              }
                            }}
                            className={`w-16 rounded-lg border px-2 py-1.5 text-center font-mono text-sm bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              state === 'good'
                                ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                : state === 'bad'
                                ? 'border-rose-500 text-rose-700 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-t-2 border-emerald-500">
                    <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5" />
                    {sumInputs.map((val, col) => {
                      const state = cellStates[`sum-${col}`];
                      const refIdx = getRefIndex('sum', col);
                      const isRem = col === activeCoefs.length - 1;
                      return (
                        <td
                          key={`sum-${col}`}
                          className={`border border-slate-200 dark:border-slate-800 p-1.5 text-center ${
                            isRem ? 'bg-rose-500/5' : ''
                          }`}
                        >
                          <input
                            ref={(el) => {
                              cellRefs.current[refIdx] = el;
                            }}
                            type="text"
                            inputMode="decimal"
                            aria-label={`Sum column ${col}`}
                            value={val}
                            onChange={(e) => {
                              const next = sumInputs.slice();
                              next[col] = e.target.value;
                              setSumInputs(next);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (refIdx + 1 < totalInputs) cellRefs.current[refIdx + 1]?.focus();
                                else verify();
                              }
                            }}
                            className={`w-16 rounded-lg border px-2 py-1.5 text-center font-mono text-sm bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              isRem ? 'font-bold' : ''
                            } ${
                              state === 'good'
                                ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                : state === 'bad'
                                ? 'border-rose-500 text-rose-700 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={verify}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.sb_verify}
              </button>
              <button
                type="button"
                onClick={giveHint}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                {t.sb_hint2}
              </button>
              <button
                type="button"
                onClick={reveal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-slate-400 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                {t.sb_reveal}
              </button>
            </div>

            {feedback && (
              <div
                role="status"
                className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                  feedback.kind === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : feedback.kind === 'err'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.sb_missing_title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sb_missing_hint}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDifficulty(d.id);
                    newMissingProblem(d.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    difficulty === d.id
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => newMissingProblem(difficulty)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity ml-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.sb_missing_new}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              <span>{missingPromptParts[0]}</span>
              <MathDisplay latex={missingProblem.polyLatex} />
              <span>
                {formatMsg(missingPromptParts[1] || '', {
                  r: fmtNum(missingProblem.r),
                  rem: fmtNum(missingProblem.rem),
                })}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                  k =
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={kInput}
                  onChange={(e) => setKInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && checkMissingK()}
                  className="w-28 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="button"
                onClick={checkMissingK}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.sb_missing_check}
              </button>

              <button
                type="button"
                onClick={() => {
                  setKInput(String(missingProblem.kAnswer));
                  onBreakStreak();
                  setMissingFb({kind: 'hint', text: `k = ${missingProblem.kAnswer}`});
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-slate-400 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                {t.sb_reveal}
              </button>
            </div>

            {missingFb && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                  missingFb.kind === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : missingFb.kind === 'err'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                }`}
              >
                {missingFb.text}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.sb_scoreT}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sb_score_hint}</p>

              <div className="grid grid-cols-3 gap-3 mt-5">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {score}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_score}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {streak}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_streak}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
                  <div className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                    {best}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.sb_best}</div>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
              <MathDisplay
                latex={`P(${fmtNum(missingProblem.r)}) = ${fmtNum(missingProblem.rem)}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
