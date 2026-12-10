import React from 'react';
import {fmtNum, toFractionLatex} from '../math/polynomial';
import {MathDisplay} from './MathDisplay';

interface RuffiniTableProps {
  r: number;
  coefs: number[];
  products: (number | null)[];
  sums: number[];
  activeSubStep?: number;
}

export const RuffiniTable: React.FC<RuffiniTableProps> = ({
  r,
  coefs,
  products,
  sums,
  activeSubStep = -1,
}) => {
  const n = coefs.length;

  let hlR = false;
  let activeCell: {row: 'top' | 'mid' | 'bot'; col: number} | null = null;
  const operandCells: {row: 'top' | 'mid' | 'bot'; col: number}[] = [];

  if (activeSubStep === 0) {
    operandCells.push({row: 'top', col: 0});
    activeCell = {row: 'bot', col: 0};
  } else if (activeSubStep > 0) {
    const pairIdx = Math.floor((activeSubStep - 1) / 2) + 1;
    const isProdStep = (activeSubStep - 1) % 2 === 0;
    if (isProdStep) {
      hlR = true;
      operandCells.push({row: 'bot', col: pairIdx - 1});
      activeCell = {row: 'mid', col: pairIdx};
    } else {
      operandCells.push({row: 'top', col: pairIdx});
      operandCells.push({row: 'mid', col: pairIdx});
      activeCell = {row: 'bot', col: pairIdx};
    }
  }

  const getCellState = (row: 'top' | 'mid' | 'bot', col: number) => {
    if (activeCell && activeCell.row === row && activeCell.col === col) {
      return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500 font-semibold';
    }
    if (operandCells.some((c) => c.row === row && c.col === col)) {
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/60';
    }
    return '';
  };

  const renderVal = (val: number) => {
    const frac = toFractionLatex(val);
    if (frac.includes('\\frac')) return <MathDisplay latex={frac} />;
    return <span>{fmtNum(val)}</span>;
  };

  return (
    <div className="overflow-x-auto pb-1">
      <table className="border-collapse font-mono text-sm tabular-nums">
        <tbody>
          <tr>
            <td
              className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center font-semibold min-w-[52px] transition-colors ${
                hlR
                  ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 ring-2 ring-sky-500'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-sky-700 dark:text-sky-400'
              }`}
            >
              {renderVal(r)}
            </td>
            {coefs.map((c, i) => (
              <td
                key={`t-${i}`}
                className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center min-w-[52px] text-slate-900 dark:text-slate-100 transition-colors ${getCellState(
                  'top',
                  i
                )}`}
              >
                {renderVal(c)}
              </td>
            ))}
          </tr>
          <tr>
            <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-3.5 py-2" />
            <td className="border border-slate-200 dark:border-slate-800 px-3.5 py-2" />
            {products.slice(1).map((p, i) => (
              <td
                key={`m-${i + 1}`}
                className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center min-w-[52px] text-slate-500 dark:text-slate-400 transition-colors ${getCellState(
                  'mid',
                  i + 1
                )}`}
              >
                {p !== null ? renderVal(p) : ''}
              </td>
            ))}
          </tr>
          <tr className="border-t-2 border-emerald-500">
            <td className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-3.5 py-2" />
            {sums.map((s, i) => {
              const isRem = i === n - 1;
              return (
                <td
                  key={`b-${i}`}
                  className={`border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-center min-w-[52px] font-semibold transition-colors ${
                    isRem
                      ? 'text-rose-600 dark:text-rose-400 bg-rose-500/5'
                      : 'text-emerald-700 dark:text-emerald-400'
                  } ${getCellState('bot', i)}`}
                >
                  {renderVal(s)}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
};
