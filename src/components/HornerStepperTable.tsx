import React, {useEffect, useState} from 'react';
import {Eye, Pause, Play, SkipBack, SkipForward} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  fmtNum,
  HornerDivisionResult,
  HornerEvalResult,
  polyToText,
  R6,
  toFractionLatex,
} from '../math/polynomial';
import {MathDisplay} from './MathDisplay';

interface HornerDivisionStepperProps {
  horDivRes: HornerDivisionResult;
  t: TranslationPack;
}

export const HornerDivisionStepper: React.FC<HornerDivisionStepperProps> = ({horDivRes, t}) => {
  const totalSteps = horDivRes.qLen * 2 + 1;
  const [activeStep, setActiveStep] = useState<number>(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1100);

  // Reset to step 0 when inputs change
  const signature = `${horDivRes.dividend.join(',')}|${horDivRes.divisor.join(',')}`;
  useEffect(() => {
    setActiveStep(0);
    setPlaying(false);
  }, [signature]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => {
        if (prev < 0) return 0;
        if (prev + 1 < totalSteps) return prev + 1;
        setPlaying(false);
        return prev;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [playing, speedMs, totalSteps]);

  const showAll = activeStep < 0;
  const currentCol = showAll ? -1 : Math.floor(activeStep / 2);
  const isFinalRemStep = !showAll && activeStep === totalSteps - 1;
  const isSumSubStep = !showAll && !isFinalRemStep && activeStep % 2 === 0;
  const isDistSubStep = !showAll && !isFinalRemStep && activeStep % 2 === 1;

  // Build pedagogical step list (1 entry per major quotient column + 1 final remainder step,
  // or 2 entries per column? Let's show one clean entry per step = qLen*2 + 1?
  // Better: 1 entry per quotient column + 1 remainder entry, OR qLen*2+1 matching the exact highlights!)
  const stepEntries: {stepIdx: number; text: string}[] = [];
  for (let col = 0; col < horDivRes.qLen; col++) {
    const sum = horDivRes.columnSums[col];
    const qVal = R6(sum / horDivRes.leadDivisor);
    const tailStr = horDivRes.negTail.map(fmtNum).join(', ');
    stepEntries.push({
      stepIdx: col * 2,
      text: formatMsg(t.hor_step_col, {
        k: col + 1,
        s: fmtNum(sum),
        d0: fmtNum(horDivRes.leadDivisor),
        q: fmtNum(qVal),
        tail: tailStr,
      }),
    });
  }
  stepEntries.push({
    stepIdx: horDivRes.qLen * 2,
    text: formatMsg(t.hor_step_rem, {
      r: polyToText(horDivRes.remainder),
    }),
  });

  const handlePrev = () => {
    setPlaying(false);
    if (showAll) {
      setActiveStep(totalSteps - 1);
    } else {
      setActiveStep((prev) => (prev > 0 ? prev - 1 : 0));
    }
  };

  const handleNext = () => {
    setPlaying(false);
    if (showAll) {
      setActiveStep(0);
    } else {
      setActiveStep((prev) => (prev + 1 < totalSteps ? prev + 1 : prev));
    }
  };

  const handleTogglePlay = () => {
    if (showAll || activeStep >= totalSteps - 1) {
      setActiveStep(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const maxRows = Math.max(horDivRes.negTail.length, horDivRes.distributedRows.length);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {showAll
            ? t.hor_step_show_all
            : `${t.res_op_label} ${activeStep + 1} / ${totalSteps}`}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Playback speed"
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-200"
          >
            <option value={1800}>0.5x</option>
            <option value={1100}>1x</option>
            <option value={550}>2x</option>
          </select>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous step"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            className="p-2 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 hover:bg-emerald-500 transition-colors"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next step"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveStep(showAll ? 0 : -1);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showAll
                ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t.hor_step_show_all}</span>
          </button>
        </div>
      </div>

      {/* Interactive Horner Grid */}
      <div className="overflow-x-auto pb-2">
        <table className="border-collapse font-mono text-sm tabular-nums">
          <tbody>
            {/* Header row: d0 | dividend coefficients */}
            <tr className="border-b-2 border-slate-300 dark:border-slate-700">
              <td
                className={`border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center font-bold min-w-[64px] transition-colors ${
                  isSumSubStep
                    ? 'bg-sky-500/25 text-sky-700 dark:text-sky-300 ring-2 ring-sky-500'
                    : 'bg-sky-500/10 text-sky-700 dark:text-sky-400'
                }`}
              >
                {fmtNum(horDivRes.leadDivisor)}
              </td>
              {horDivRes.dividend.map((c, idx) => {
                const isDividendOperand =
                  (isSumSubStep && idx === currentCol) ||
                  (isFinalRemStep && idx >= horDivRes.qLen);
                return (
                  <td
                    key={`hd-${idx}`}
                    className={`border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center font-semibold min-w-[64px] text-slate-900 dark:text-slate-100 transition-colors ${
                      idx === horDivRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                    } ${
                      isDividendOperand
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/60'
                        : ''
                    }`}
                  >
                    {fmtNum(c)}
                  </td>
                );
              })}
            </tr>

            {/* Distributed rows paired with negated divisor tail */}
            {Array.from({length: maxRows}).map((_, rowIdx) => (
              <tr key={`hr-${rowIdx}`}>
                <td
                  className={`border border-slate-200 dark:border-slate-800 px-4 py-2 text-center font-semibold transition-colors ${
                    isDistSubStep && rowIdx < horDivRes.negTail.length
                      ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 ring-2 ring-sky-500'
                      : 'bg-slate-100 dark:bg-slate-800/70 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {rowIdx < horDivRes.negTail.length ? fmtNum(horDivRes.negTail[rowIdx]) : ''}
                </td>
                {horDivRes.dividend.map((_, colIdx) => {
                  const val =
                    rowIdx < horDivRes.distributedRows.length
                      ? horDivRes.distributedRows[rowIdx][colIdx]
                      : null;
                  const isRevealed = showAll || activeStep >= rowIdx * 2 + 1;
                  const isTargetDist = isDistSubStep && rowIdx === currentCol && val !== null;
                  const isSumOperand =
                    val !== null &&
                    ((isSumSubStep && colIdx === currentCol && rowIdx < currentCol) ||
                      (isFinalRemStep && colIdx >= horDivRes.qLen));

                  return (
                    <td
                      key={`hc-${rowIdx}-${colIdx}`}
                      className={`border border-slate-200 dark:border-slate-800 px-4 py-2 text-center transition-colors ${
                        colIdx === horDivRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                      } ${
                        isTargetDist
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500 font-semibold'
                          : isSumOperand
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/60'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {val !== null && isRevealed ? fmtNum(val) : ''}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Final row: Quotient (left) | Remainder (right) */}
            <tr className="border-t-2 border-emerald-500">
              <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-center text-xs text-slate-500">
                Q | R
              </td>
              {horDivRes.columnSums.map((sum, colIdx) => {
                const isQ = colIdx < horDivRes.qLen;
                const dispVal = isQ ? R6(sum / horDivRes.leadDivisor) : sum;
                const isRevealed =
                  showAll ||
                  (isQ ? activeStep >= colIdx * 2 : isFinalRemStep);
                const isActiveResult =
                  (isSumSubStep && colIdx === currentCol) ||
                  (isFinalRemStep && !isQ);
                const isActiveOperand = isDistSubStep && colIdx === currentCol;

                return (
                  <td
                    key={`hs-${colIdx}`}
                    className={`border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-center font-bold transition-colors ${
                      colIdx === horDivRes.qLen ? 'border-l-2 border-l-amber-500' : ''
                    } ${
                      isActiveResult
                        ? 'bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500'
                        : isActiveOperand
                        ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500'
                        : isQ
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {isRevealed ? fmtNum(dispVal) : ''}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Step-by-step explanation list */}
      <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
        {stepEntries.map((entry, idx) => {
          const isCurrent =
            !showAll &&
            (idx < horDivRes.qLen
              ? currentCol === idx
              : isFinalRemStep);
          return (
            <li
              key={entry.stepIdx}
              onClick={() => {
                setPlaying(false);
                setActiveStep(entry.stepIdx);
              }}
              className={`flex items-start gap-2.5 rounded-lg px-3 py-2 cursor-pointer transition-colors ${
                isCurrent
                  ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 font-medium border border-emerald-500/40'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span className="font-mono text-[11px] text-slate-400 w-5 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <span className="font-mono leading-relaxed">{entry.text}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

interface HornerEvalStepperProps {
  coefs: number[];
  x0: number;
  evalRes: HornerEvalResult;
  t: TranslationPack;
}

export const HornerEvalStepper: React.FC<HornerEvalStepperProps> = ({
  coefs,
  x0,
  evalRes,
  t,
}) => {
  const totalSteps = evalRes.steps.length;
  const [activeStep, setActiveStep] = useState<number>(0);
  const [playing, setPlaying] = useState(false);

  const sig = `${coefs.join(',')}|${x0}`;
  useEffect(() => {
    setActiveStep(0);
    setPlaying(false);
  }, [sig]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => {
        if (prev < 0) return 0;
        if (prev + 1 < totalSteps) return prev + 1;
        setPlaying(false);
        return prev;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [playing, totalSteps]);

  const showAll = activeStep < 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {t.hor_eval_steps}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveStep((prev) => (prev < 0 ? totalSteps - 1 : Math.max(0, prev - 1)));
            }}
            aria-label="Previous step"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (showAll || activeStep >= totalSteps - 1) {
                setActiveStep(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            aria-label={playing ? 'Pause' : 'Play'}
            className="p-1.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 hover:bg-emerald-500"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveStep((prev) =>
                prev < 0 ? 0 : prev + 1 < totalSteps ? prev + 1 : prev
              );
            }}
            aria-label="Next step"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveStep(showAll ? 0 : -1);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
              showAll
                ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{t.hor_step_show_all}</span>
          </button>
        </div>
      </div>

      {/* Compact Horner evaluation grid */}
      <div className="overflow-x-auto pb-1">
        <table className="border-collapse font-mono text-xs tabular-nums">
          <tbody>
            <tr>
              <td className="border border-slate-200 dark:border-slate-800 bg-sky-500/10 px-3 py-2 text-center font-bold text-sky-700 dark:text-sky-400 min-w-[48px]">
                <MathDisplay latex={`x_0=${toFractionLatex(x0)}`} />
              </td>
              {evalRes.steps.map((st) => {
                const isOp = !showAll && st.index === activeStep;
                return (
                  <td
                    key={`ev-c-${st.index}`}
                    className={`border border-slate-200 dark:border-slate-800 px-3 py-2 text-center min-w-[48px] text-slate-900 dark:text-slate-100 ${
                      isOp ? 'bg-amber-500/15 ring-1 ring-amber-500/60 font-semibold' : ''
                    }`}
                  >
                    {fmtNum(st.coef)}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 px-3 py-2" />
              {evalRes.steps.map((st) => {
                const revealed = showAll || st.index <= activeStep;
                const isCur = !showAll && st.index === activeStep;
                return (
                  <td
                    key={`ev-p-${st.index}`}
                    className={`border border-slate-200 dark:border-slate-800 px-3 py-2 text-center text-slate-500 dark:text-slate-400 ${
                      isCur && st.product !== null ? 'bg-amber-500/15 ring-1 ring-amber-500/60' : ''
                    }`}
                  >
                    {revealed && st.product !== null ? fmtNum(st.product) : ''}
                  </td>
                );
              })}
            </tr>
            <tr className="border-t-2 border-emerald-500">
              <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 px-3 py-2 text-center text-slate-400">
                P(x₀)
              </td>
              {evalRes.steps.map((st) => {
                const revealed = showAll || st.index <= activeStep;
                const isLast = st.index === evalRes.steps.length - 1;
                const isCur = !showAll && st.index === activeStep;
                return (
                  <td
                    key={`ev-a-${st.index}`}
                    className={`border border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-bold ${
                      isCur
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500'
                        : isLast
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {revealed ? fmtNum(st.acc) : ''}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Step list */}
      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
        {evalRes.steps.map((st) => {
          const isCur = !showAll && st.index === activeStep;
          return (
            <button
              key={st.index}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveStep(st.index);
              }}
              className={`w-full text-left rounded-lg border px-3 py-2 font-mono text-xs flex items-center justify-between gap-2 transition-colors ${
                isCur
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500/40'
              }`}
            >
              <span className="text-slate-600 dark:text-slate-300">
                {st.prevAcc === null
                  ? `b₀ = aₙ = ${fmtNum(st.coef)}`
                  : `b${st.index} = (${fmtNum(st.prevAcc)})·(${fmtNum(x0)}) + (${fmtNum(st.coef)})`}
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                = {fmtNum(st.acc)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
