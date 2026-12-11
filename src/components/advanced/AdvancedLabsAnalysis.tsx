import React, {useMemo, useState} from 'react';
import {AdvancedTranslations} from '../../i18n/advancedTranslations';
import {
  computeNumericalIntegration,
  computeRationalLimit,
  computeTranscendentalTaylor,
  solveLinearODE2,
  solveODE1RK4,
  solveRootIterative,
  TaylorFnId,
} from '../../math/advancedMath';
import {fmtNum} from '../../math/polynomial';
import {MathDisplay} from '../MathDisplay';

// ============================================================================
// 5. Symbolic Limits
// ============================================================================

export const LimitsLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [numStr, setNumStr] = useState('x^2 - 4');
  const [denStr, setDenStr] = useState('x - 2');
  const [target, setTarget] = useState('2');

  const res = useMemo(() => computeRationalLimit(numStr, denStr, target), [numStr, denStr, target]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.lim_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.lim_desc}</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t.pf_num}</label>
          <input
            type="text"
            value={numStr}
            onChange={(e) => setNumStr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t.pf_den}</label>
          <input
            type="text"
            value={denStr}
            onChange={(e) => setDenStr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t.lim_target}</label>
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {n: 'x^2 - 4', d: 'x - 2', x: '2'},
            {n: 'x^3 - 1', d: 'x^2 - 1', x: '1'},
            {n: '3x^2 - 5x + 1', d: '2x^2 + 7', x: '+inf'},
            {n: 'x^3 + 2', d: 'x^2 - 1', x: '-inf'},
            {n: 'x + 3', d: 'x - 1', x: '1'},
          ].map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setNumStr(ex.n);
                setDenStr(ex.d);
                setTarget(ex.x);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs hover:border-emerald-500"
            >
              x→{ex.x}: ({ex.n})/({ex.d})
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        {!res.valid ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {t.invalid_input}
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 overflow-x-auto">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">{t.lim_result}</div>
              <MathDisplay latex={`\\lim_{x \\to ${res.targetDisplay}} ${res.simplifiedLatex} = ${res.limitLatex}`} displayMode />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                <div className="text-xs text-slate-500 mb-1">{t.lim_indet}</div>
                <MathDisplay latex={res.initialForm} />
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                <div className="text-xs text-slate-500 mb-1">{t.lim_simplified}</div>
                <MathDisplay latex={res.simplifiedLatex} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 6. Taylor / Maclaurin Series + Convergence Curve
// ============================================================================

export const TaylorSeriesLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [fnId, setFnId] = useState<TaylorFnId>('sin');
  const [order, setOrder] = useState(5);
  const [evalX, setEvalX] = useState('1.2');

  const x0 = Number(evalX.replace(',', '.')) || 0;
  const res = useMemo(() => computeTranscendentalTaylor(fnId, order, x0), [fnId, order, x0]);

  const W = 420;
  const H = 200;
  const xs = res.samples.map((s) => s.x);
  const ys = res.samples.flatMap((s) => [s.exact, s.approx]).filter((v) => Number.isFinite(v) && Math.abs(v) < 20);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.max(-6, Math.min(-1.5, ...ys));
  const maxY = Math.min(6, Math.max(1.5, ...ys));
  const mapX = (x: number) => 24 + ((x - minX) / (maxX - minX || 1)) * (W - 48);
  const mapY = (y: number) => H - 20 - ((Math.max(minY, Math.min(maxY, y)) - minY) / (maxY - minY || 1)) * (H - 40);

  const pathExact = res.samples
    .filter((s) => Number.isFinite(s.exact) && Math.abs(s.exact) < 15)
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mapX(s.x).toFixed(1)},${mapY(s.exact).toFixed(1)}`)
    .join(' ');
  const pathApprox = res.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mapX(s.x).toFixed(1)},${mapY(s.approx).toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.tay_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.tay_desc}</p>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">{t.tay_fn}</div>
          <div className="flex flex-wrap gap-1.5">
            {([
              {id: 'sin', label: 'sin(x)'},
              {id: 'cos', label: 'cos(x)'},
              {id: 'exp', label: 'eˣ'},
              {id: 'ln1px', label: 'ln(1+x)'},
              {id: 'atan', label: 'arctan(x)'},
              {id: 'geom', label: '1/(1−x)'},
              {id: 'sinh', label: 'sinh(x)'},
              {id: 'cosh', label: 'cosh(x)'},
            ] as {id: TaylorFnId; label: string}[]).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFnId(item.id)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border ${
                  fnId === item.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              {t.tay_order}: <span className="font-mono font-bold">{order}</span>
            </label>
            <input
              type="range"
              min={1}
              max={13}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t.tay_eval_x}</label>
            <input
              type="number"
              step="0.1"
              value={evalX}
              onChange={(e) => setEvalX(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
            <div className="text-[11px] text-slate-500">{t.tay_exact}</div>
            <div className="font-bold">{Number.isFinite(res.exactVal) ? fmtNum(res.exactVal) : 'NaN'}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
            <div className="text-[11px] text-slate-500">{t.tay_approx}</div>
            <div className="font-bold text-emerald-600 dark:text-emerald-400">{fmtNum(res.approxVal)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
            <div className="text-[11px] text-slate-500">{t.tay_error}</div>
            <div className="font-bold text-amber-600 dark:text-amber-400">
              {Number.isFinite(res.absError) ? fmtNum(res.absError) : '—'}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">{t.tay_series}</div>
          <MathDisplay latex={`T_{${res.order}}(x) = ${res.seriesLatex}`} displayMode />
          <div className="text-xs text-slate-500 mt-2">
            {t.tay_radius}: <MathDisplay latex={res.radiusText} />
          </div>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <line x1={0} y1={mapY(0)} x2={W} y2={mapY(0)} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1} />
          <line x1={mapX(0)} y1={0} x2={mapX(0)} y2={H} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1} />
          <path d={pathExact} fill="none" stroke="#0ea5e9" strokeWidth={2.5} />
          <path d={pathApprox} fill="none" stroke="#10b981" strokeDasharray="5 3" strokeWidth={2} />
        </svg>
        <div className="flex items-center justify-center gap-5 text-xs font-mono">
          <span className="text-sky-600 dark:text-sky-400">━━ f(x)</span>
          <span className="text-emerald-600 dark:text-emerald-400">╌╌ Tₙ(x)</span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 7. Numerical Integration (Quadrature) & Arc Length
// ============================================================================

export const QuadratureLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [expr, setExpr] = useState('exp(-x^2)');
  const [aStr, setAStr] = useState('-1');
  const [bStr, setBStr] = useState('1');
  const [nStr, setNStr] = useState('12');

  const res = useMemo(
    () =>
      computeNumericalIntegration(
        expr,
        Number(aStr) || 0,
        Number(bStr) || 1,
        Number(nStr) || 10
      ),
    [expr, aStr, bStr, nStr]
  );

  const W = 400;
  const H = 180;
  const xs = res.samples.map((s) => s.x);
  const ys = res.samples.map((s) => s.y);
  const minX = xs.length ? Math.min(...xs) : 0;
  const maxX = xs.length ? Math.max(...xs) : 1;
  const minY = ys.length ? Math.min(0, ...ys) : 0;
  const maxY = ys.length ? Math.max(0.5, ...ys) : 1;
  const mapX = (x: number) => 20 + ((x - minX) / (maxX - minX || 1)) * (W - 40);
  const mapY = (y: number) => H - 20 - ((y - minY) / (maxY - minY || 1)) * (H - 40);

  const curvePath = res.samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mapX(s.x).toFixed(1)},${mapY(s.y).toFixed(1)}`)
    .join(' ');
  const areaPath = res.samples.length
    ? `${curvePath} L${mapX(maxX).toFixed(1)},${mapY(0).toFixed(1)} L${mapX(minX).toFixed(1)},${mapY(0).toFixed(1)} Z`
    : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.quad_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.quad_desc}</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{t.quad_expr}</label>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.quad_a}</label>
            <input type="number" step="any" value={aStr} onChange={(e) => setAStr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.quad_b}</label>
            <input type="number" step="any" value={bStr} onChange={(e) => setBStr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.quad_n}</label>
            <input type="number" min={2} max={200} value={nStr} onChange={(e) => setNStr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {f: 'exp(-x^2)', a: '-1', b: '1'},
            {f: '4/(1 + x^2)', a: '0', b: '1'},
            {f: 'sin(x)^2', a: '0', b: '3.14159'},
            {f: 'sqrt(1 + x^2)', a: '0', b: '2'},
          ].map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setExpr(ex.f);
                setAStr(ex.a);
                setBStr(ex.b);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs hover:border-emerald-500"
            >
              ∫ {ex.f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        {!res.valid ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {t.invalid_input}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">{t.quad_gl5}</div>
                <div className="text-base font-bold mt-0.5">{fmtNum(res.gaussLegendre5)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">{t.quad_simpson}</div>
                <div className="text-base font-bold mt-0.5">{fmtNum(res.simpson)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">{t.quad_trap}</div>
                <div className="text-base font-bold mt-0.5">{fmtNum(res.trapezoid)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">{t.quad_mid}</div>
                <div className="text-base font-bold mt-0.5">{fmtNum(res.midpoint)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">{t.quad_arc}</div>
                <div className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">{fmtNum(res.arcLength)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="text-[11px] text-slate-500">{t.quad_mean}</div>
                <div className="text-base font-bold mt-0.5">{fmtNum(res.meanValue)}</div>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <line x1={0} y1={mapY(0)} x2={W} y2={mapY(0)} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1} />
              <path d={areaPath} fill="#10b981" fillOpacity={0.18} />
              <path d={curvePath} fill="none" stroke="#10b981" strokeWidth={2.5} />
            </svg>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 8. Newton-Raphson, Halley & Secant Iterative Root Finding
// ============================================================================

export const NewtonHalleyLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [expr, setExpr] = useState('cos(x) - x');
  const [x0, setX0] = useState('0.5');
  const [x1, setX1] = useState('1.0');

  const res = useMemo(
    () => solveRootIterative(expr, Number(x0) || 0, Number(x1) || 1),
    [expr, x0, x1]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.new_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.new_desc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-500 mb-1">f(x) = 0</label>
            <input type="text" value={expr} onChange={(e) => setExpr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.new_x0}</label>
            <input type="number" step="any" value={x0} onChange={(e) => setX0(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.new_x1}</label>
            <input type="number" step="any" value={x1} onChange={(e) => setX1(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {f: 'cos(x) - x', a: '0.5', b: '1.0'},
            {f: 'x^3 - x - 2', a: '1.5', b: '2.0'},
            {f: 'exp(x) - 3*x', a: '0.5', b: '1.0'},
            {f: 'x^2 - 2', a: '1.0', b: '2.0'},
          ].map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setExpr(ex.f);
                setX0(ex.a);
                setX1(ex.b);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs hover:border-emerald-500"
            >
              {ex.f} = 0
            </button>
          ))}
        </div>
      </div>

      {res.valid && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            {title: 'Newton-Raphson (O(h²))', rows: res.newton, accent: 'text-emerald-600 dark:text-emerald-400'},
            {title: 'Halley (O(h³))', rows: res.halley, accent: 'text-sky-600 dark:text-sky-400'},
            {title: 'Secant (O(h^1.618))', rows: res.secant, accent: 'text-amber-600 dark:text-amber-400'},
          ].map((col) => (
            <div key={col.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 overflow-x-auto">
              <div className={`text-xs font-semibold mb-3 ${col.accent}`}>{col.title}</div>
              <table className="w-full font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-1 text-left">k</th>
                    <th className="py-1 text-right">xₖ</th>
                    <th className="py-1 text-right">f(xₖ)</th>
                  </tr>
                </thead>
                <tbody>
                  {col.rows.map((r) => (
                    <tr key={r.iter} className="border-b border-slate-100 dark:border-slate-800/50">
                      <td className="py-1">{r.iter}</td>
                      <td className="py-1 text-right font-semibold">{fmtNum(r.x)}</td>
                      <td className="py-1 text-right text-slate-500">{r.fx}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 9. Ordinary Differential Equations (2nd Order Symbolic & 1st Order RK4)
// ============================================================================

export const OdeLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [a, setA] = useState('1');
  const [b, setB] = useState('0.4');
  const [c, setC] = useState('4');
  const [y0, setY0] = useState('2');
  const [dy0, setDy0] = useState('0');

  const [rkExpr, setRkExpr] = useState('x - y');
  const [rkX0, setRkX0] = useState('0');
  const [rkY0, setRkY0] = useState('1');
  const [rkXEnd, setRkXEnd] = useState('2');

  const ode2 = useMemo(
    () => solveLinearODE2(Number(a) || 1, Number(b) || 0, Number(c) || 0, Number(y0) || 0, Number(dy0) || 0),
    [a, b, c, y0, dy0]
  );

  const rk4 = useMemo(
    () => solveODE1RK4(rkExpr, Number(rkX0) || 0, Number(rkY0) || 1, Number(rkXEnd) || 2, 10),
    [rkExpr, rkX0, rkY0, rkXEnd]
  );

  const W = 380;
  const H = 160;
  const ys2 = ode2.samples.map((s) => s.y).filter((v) => Number.isFinite(v) && Math.abs(v) < 50);
  const minY2 = ys2.length ? Math.min(-1, ...ys2) : -2;
  const maxY2 = ys2.length ? Math.max(1, ...ys2) : 2;
  const mapX2 = (x: number) => 16 + (x / 6) * (W - 32);
  const mapY2 = (y: number) => H - 16 - ((Math.max(minY2, Math.min(maxY2, y)) - minY2) / (maxY2 - minY2 || 1)) * (H - 32);
  const odePath = ode2.samples
    .filter((s) => Number.isFinite(s.y) && Math.abs(s.y) < 50)
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${mapX2(s.x).toFixed(1)},${mapY2(s.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.ode_title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.ode_desc}</p>
          </div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.ode_order2}</div>
          <div className="grid grid-cols-5 gap-2 font-mono text-xs">
            {[
              {lbl: 'a', val: a, set: setA},
              {lbl: 'b', val: b, set: setB},
              {lbl: 'c', val: c, set: setC},
              {lbl: 'y(0)', val: y0, set: setY0},
              {lbl: "y'(0)", val: dy0, set: setDy0},
            ].map((f) => (
              <label key={f.lbl}>
                <span className="text-[11px] text-slate-500">{f.lbl}</span>
                <input
                  type="number"
                  step="any"
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-center"
                />
              </label>
            ))}
          </div>

          {ode2.valid && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 overflow-x-auto">
                <div className="text-[11px] text-slate-500 mb-1">{t.ode_char}</div>
                <MathDisplay latex={ode2.charRootsLatex} />
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 overflow-x-auto">
                <div className="text-[11px] text-slate-500 mb-1">{t.ode_general}</div>
                <MathDisplay latex={ode2.generalSolutionLatex} />
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 overflow-x-auto">
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mb-1">{t.ode_particular}</div>
                <MathDisplay latex={ode2.particularSolutionLatex} />
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <line x1={0} y1={mapY2(0)} x2={W} y2={mapY2(0)} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
                <path d={odePath} fill="none" stroke="#10b981" strokeWidth={2.4} />
              </svg>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">{t.ode_order1}</div>
          <div className="grid grid-cols-4 gap-2 font-mono text-xs">
            <label className="col-span-4 sm:col-span-1">
              <span className="text-[11px] text-slate-500">f(x, y)</span>
              <input type="text" value={rkExpr} onChange={(e) => setRkExpr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="text-[11px] text-slate-500">x₀</span>
              <input type="number" step="any" value={rkX0} onChange={(e) => setRkX0(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" />
            </label>
            <label>
              <span className="text-[11px] text-slate-500">y₀</span>
              <input type="number" step="any" value={rkY0} onChange={(e) => setRkY0(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" />
            </label>
            <label>
              <span className="text-[11px] text-slate-500">x_end</span>
              <input type="number" step="any" value={rkXEnd} onChange={(e) => setRkXEnd(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" />
            </label>
          </div>

          {rk4.valid && (
            <div className="overflow-x-auto max-h-80">
              <table className="w-full font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-1.5 text-left">step</th>
                    <th className="py-1.5 text-right">x</th>
                    <th className="py-1.5 text-right">Euler y</th>
                    <th className="py-1.5 text-right text-emerald-600 dark:text-emerald-400">RK4 y</th>
                  </tr>
                </thead>
                <tbody>
                  {rk4.rows.map((r) => (
                    <tr key={r.step} className="border-b border-slate-100 dark:border-slate-800/50">
                      <td className="py-1.5">{r.step}</td>
                      <td className="py-1.5 text-right">{fmtNum(r.x)}</td>
                      <td className="py-1.5 text-right text-slate-500">{fmtNum(r.yEuler)}</td>
                      <td className="py-1.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">{fmtNum(r.yRK4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
