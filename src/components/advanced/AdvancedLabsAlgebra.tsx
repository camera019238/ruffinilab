import React, {useMemo, useState} from 'react';
import {AdvancedTranslations} from '../../i18n/advancedTranslations';
import {
  analyzeMatrix,
  analyzeScalarField2D,
  analyzeVectorsR3,
  CNum,
  computeComplexAlgebra,
  computeQuaternionAlgebra,
  decomposePartialFractions,
  fmtComplex,
  Quaternion,
  Vec3,
} from '../../math/advancedMath';
import {fmtNum, polyToLatex, polyToText} from '../../math/polynomial';
import {MathDisplay} from '../MathDisplay';

// ============================================================================
// 1. Complex Plane C, De Moivre & Quaternions H
// ============================================================================

export const ComplexAndQuaternionLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [re1, setRe1] = useState('1');
  const [im1, setIm1] = useState('1.732');
  const [re2, setRe2] = useState('2');
  const [im2, setIm2] = useState('-1');
  const [powN, setPowN] = useState('4');
  const [rootN, setRootN] = useState('5');

  const [q1, setQ1] = useState<[string, string, string, string]>(['1', '2', '-1', '0.5']);
  const [q2, setQ2] = useState<[string, string, string, string]>(['0', '1', '3', '-2']);

  const z1: CNum = {re: Number(re1) || 0, im: Number(im1) || 0};
  const z2: CNum = {re: Number(re2) || 0, im: Number(im2) || 0};
  const res = useMemo(
    () => computeComplexAlgebra(z1, z2, Number(powN) || 2, Number(rootN) || 3),
    [z1.re, z1.im, z2.re, z2.im, powN, rootN]
  );

  const qRes = useMemo(() => {
    const qa: Quaternion = {
      w: Number(q1[0]) || 0,
      x: Number(q1[1]) || 0,
      y: Number(q1[2]) || 0,
      z: Number(q1[3]) || 0,
    };
    const qb: Quaternion = {
      w: Number(q2[0]) || 0,
      x: Number(q2[1]) || 0,
      y: Number(q2[2]) || 0,
      z: Number(q2[3]) || 0,
    };
    return computeQuaternionAlgebra(qa, qb);
  }, [q1, q2]);

  // Argand SVG scaling
  const pts = [res.z1, res.z2, res.prod, ...res.roots];
  const maxCoord = Math.max(2, ...pts.map((p) => Math.max(Math.abs(p.re), Math.abs(p.im)))) * 1.18;
  const W = 320;
  const H = 320;
  const toSvg = (z: CNum) => ({
    cx: W / 2 + (z.re / maxCoord) * (W / 2 - 20),
    cy: H / 2 - (z.im / maxCoord) * (H / 2 - 20),
  });
  const rootRadius = res.roots.length > 0 ? Math.hypot(res.roots[0].re, res.roots[0].im) : 0;
  const rootRadiusPx = (rootRadius / maxCoord) * (W / 2 - 20);

  const fmtQuat = (q: Quaternion) =>
    `${fmtNum(q.w)} ${q.x >= 0 ? '+' : '-'} ${fmtNum(Math.abs(q.x))}i ${q.y >= 0 ? '+' : '-'} ${fmtNum(Math.abs(q.y))}j ${q.z >= 0 ? '+' : '-'} ${fmtNum(Math.abs(q.z))}k`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.cx_title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.cx_desc}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.cx_z1}</div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <input
                  type="number"
                  step="any"
                  value={re1}
                  onChange={(e) => setRe1(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <span>+</span>
                <input
                  type="number"
                  step="any"
                  value={im1}
                  onChange={(e) => setIm1(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <span>i</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">{t.cx_z2}</div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <input
                  type="number"
                  step="any"
                  value={re2}
                  onChange={(e) => setRe2(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <span>+</span>
                <input
                  type="number"
                  step="any"
                  value={im2}
                  onChange={(e) => setIm2(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <span>i</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t.cx_pow_n}
              </label>
              <input
                type="number"
                min={-12}
                max={12}
                value={powN}
                onChange={(e) => setPowN(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t.cx_root_n}
              </label>
              <input
                type="number"
                min={2}
                max={12}
                value={rootN}
                onChange={(e) => setRootN(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5">
              <div className="font-sans font-semibold text-slate-700 dark:text-slate-300">{t.cx_ops}</div>
              <div>z₁ + z₂ = <strong>{fmtComplex(res.sum)}</strong></div>
              <div>z₁ − z₂ = <strong>{fmtComplex(res.diff)}</strong></div>
              <div>z₁ · z₂ = <strong>{fmtComplex(res.prod)}</strong></div>
              <div>z₁ / z₂ = <strong>{res.quot ? fmtComplex(res.quot) : '∞ (z₂ = 0)'}</strong></div>
              <div>z₁* = <strong>{fmtComplex(res.conj1)}</strong></div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5">
              <div className="font-sans font-semibold text-slate-700 dark:text-slate-300">{t.cx_polar}</div>
              <div>|z₁| = <strong>{fmtNum(res.mod1)}</strong> · θ₁ = <strong>{fmtNum(res.arg1Deg)}°</strong></div>
              <div>z₁ = {fmtNum(res.mod1)} · e^({fmtNum(res.arg1Rad)}i)</div>
              <div>|z₂| = <strong>{fmtNum(res.mod2)}</strong> · θ₂ = <strong>{fmtNum(res.arg2Deg)}°</strong></div>
              <div>z₁^({res.powN}) = <strong>{fmtComplex(res.powResult)}</strong></div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.cx_roots_n} (n = {res.rootN})
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {res.roots.map((rk, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                >
                  w{i} = {fmtComplex(rk)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
            {t.cx_argand}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[340px] mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1} />
            <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1} />
            {rootRadiusPx > 2 && (
              <circle cx={W / 2} cy={H / 2} r={rootRadiusPx} fill="none" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1.2} />
            )}
            {res.roots.length >= 2 && (
              <polygon
                points={res.roots.map((r) => { const p = toSvg(r); return `${p.cx},${p.cy}`; }).join(' ')}
                fill="#f59e0b"
                fillOpacity={0.08}
                stroke="#f59e0b"
                strokeWidth={1.2}
              />
            )}
            {(() => {
              const p1 = toSvg(res.z1);
              const p2 = toSvg(res.z2);
              const pp = toSvg(res.prod);
              return (
                <>
                  <line x1={W / 2} y1={H / 2} x2={p1.cx} y2={p1.cy} stroke="#10b981" strokeWidth={2} />
                  <circle cx={p1.cx} cy={p1.cy} r={4.5} fill="#10b981" />
                  <text x={p1.cx + 6} y={p1.cy - 6} fontSize={11} fill="#10b981" fontWeight="bold">z₁</text>

                  <line x1={W / 2} y1={H / 2} x2={p2.cx} y2={p2.cy} stroke="#0ea5e9" strokeWidth={2} />
                  <circle cx={p2.cx} cy={p2.cy} r={4.5} fill="#0ea5e9" />
                  <text x={p2.cx + 6} y={p2.cy - 6} fontSize={11} fill="#0ea5e9" fontWeight="bold">z₂</text>

                  <circle cx={pp.cx} cy={pp.cy} r={4} fill="#8b5cf6" />
                  <text x={pp.cx + 6} y={pp.cy + 12} fontSize={10} fill="#8b5cf6">z₁·z₂</text>
                </>
              );
            })()}
            {res.roots.map((r, i) => {
              const p = toSvg(r);
              return <circle key={i} cx={p.cx} cy={p.cy} r={3.5} fill="#f59e0b" />;
            })}
          </svg>
          <div className="mt-3 flex flex-wrap justify-center gap-3 text-[11px] font-mono text-slate-500">
            <span className="text-emerald-600 dark:text-emerald-400">● z₁</span>
            <span className="text-sky-600 dark:text-sky-400">● z₂</span>
            <span className="text-violet-600 dark:text-violet-400">● z₁·z₂</span>
            <span className="text-amber-600 dark:text-amber-400">● ⁿ√z₁</span>
          </div>
        </div>
      </div>

      {/* Quaternions H */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.quat_title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([
            {label: 'q₁ (w + xi + yj + zk)', state: q1, setter: setQ1},
            {label: 'q₂ (w + xi + yj + zk)', state: q2, setter: setQ2},
          ] as const).map((item, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{item.label}</div>
              <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                {['w', 'i', 'j', 'k'].map((axis, k) => (
                  <label key={axis} className="space-y-1">
                    <span className="text-[11px] text-slate-500">{axis}</span>
                    <input
                      type="number"
                      step="any"
                      value={item.state[k]}
                      onChange={(e) => {
                        const copy = [...item.state] as [string, string, string, string];
                        copy[k] = e.target.value;
                        item.setter(copy);
                      }}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">q₁ · q₂</div>
            <div className="font-semibold text-emerald-700 dark:text-emerald-400">{fmtQuat(qRes.prod12)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">q₂ · q₁</div>
            <div className="font-semibold text-sky-700 dark:text-sky-400">{fmtQuat(qRes.prod21)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">|q₁| = {fmtNum(qRes.norm1)} · q₁⁻¹</div>
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              {qRes.inv1 ? fmtQuat(qRes.inv1) : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. Partial Fractions Decomposition
// ============================================================================

export const PartialFractionsLab: React.FC<{
  t: AdvancedTranslations;
  onSendPolyToSolver: (expr: string) => void;
}> = ({t, onSendPolyToSolver}) => {
  const [numStr, setNumStr] = useState('3x + 5');
  const [denStr, setDenStr] = useState('x^2 - 1');

  const res = useMemo(() => decomposePartialFractions(numStr, denStr), [numStr, denStr]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.pf_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.pf_desc}</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {t.pf_num}
          </label>
          <input
            type="text"
            value={numStr}
            onChange={(e) => setNumStr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {t.pf_den}
          </label>
          <input
            type="text"
            value={denStr}
            onChange={(e) => setDenStr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">{t.presets}</div>
          <div className="flex flex-wrap gap-2">
            {[
              {n: '3x + 5', d: 'x^2 - 1'},
              {n: 'x^2 + 2x + 3', d: '(x - 1)(x - 2)(x + 1)'},
              {n: '2x^2 - 3x + 4', d: 'x^3 - 3x + 2'},
              {n: 'x^3 + 2', d: 'x^2 - 4'},
              {n: '5x - 1', d: 'x^3 + x'},
            ].map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setNumStr(ex.n);
                  setDenStr(ex.d);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs hover:border-emerald-500"
              >
                ({ex.n}) / ({ex.d})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.pf_result}</div>
        {!res.valid ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {res.error || t.invalid_input}
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 overflow-x-auto">
              <MathDisplay latex={res.fullLatex} displayMode />
            </div>
            {res.verifySample && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                {t.pf_verify} = {res.verifySample.x}: N/D = <strong>{res.verifySample.orig}</strong> ·{' '}
                Σ = <strong>{res.verifySample.recon}</strong>
              </div>
            )}
            <button
              type="button"
              onClick={() => onSendPolyToSolver(polyToText(res.denominator))}
              className="px-4 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              {t.send_solver} (D(x))
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 3. Linear Algebra: Matrices, RREF, Inverse & Eigenvalues
// ============================================================================

export const MatricesEigenLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [size, setSize] = useState<2 | 3 | 4>(3);
  const [matA, setMatA] = useState<number[][]>([
    [4, 1, -1, 0],
    [1, 3, 2, 0],
    [-1, 2, 5, 0],
    [0, 0, 0, 2],
  ]);
  const [vecB, setVecB] = useState<number[]>([7, 13, 21, 4]);

  const activeA = useMemo(
    () => matA.slice(0, size).map((row) => row.slice(0, size)),
    [matA, size]
  );
  const activeB = useMemo(() => vecB.slice(0, size), [vecB, size]);
  const res = useMemo(() => analyzeMatrix(activeA, activeB), [activeA, activeB]);

  const statusText =
    res.systemStatus === 'unique'
      ? t.mat_unique
      : res.systemStatus === 'infinite'
      ? t.mat_infinite
      : t.mat_inconsistent;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.mat_title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.mat_desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.mat_size}:</span>
            {([2, 3, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSize(n)}
                className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold border ${
                  size === n
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {n}×{n}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <div className="inline-grid gap-1.5" style={{gridTemplateColumns: `repeat(${size + 1}, minmax(54px, 1fr))`}}>
              {Array.from({length: size}).map((_, r) => (
                <React.Fragment key={r}>
                  {Array.from({length: size}).map((__, c) => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      step="any"
                      value={matA[r][c]}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setMatA((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row)));
                      }}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 font-mono text-xs text-center tabular-nums"
                    />
                  ))}
                  <input
                    type="number"
                    step="any"
                    aria-label={`b${r + 1}`}
                    value={vecB[r]}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setVecB((prev) => prev.map((v, ri) => (ri === r ? val : v)));
                    }}
                    className="w-full rounded-lg border border-sky-500/40 bg-sky-500/5 px-2 py-1.5 font-mono text-xs text-center tabular-nums"
                  />
                </React.Fragment>
              ))}
            </div>
            <div className="text-[11px] text-slate-400 mt-1.5 font-mono">
              [ A ({size}×{size}) | b ]
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[11px] text-slate-500">{t.mat_det}</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{fmtNum(res.determinant)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[11px] text-slate-500">{t.mat_trace}</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{fmtNum(res.trace)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[11px] text-slate-500">{t.mat_rank}</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{res.rank}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-[11px] text-slate-500">{t.mat_spectral}</div>
              <div className="font-bold text-emerald-600 dark:text-emerald-400">{fmtNum(res.spectralRadius)}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.mat_system}</div>
            <div className="text-xs text-slate-700 dark:text-slate-200">{statusText}</div>
            {res.solutionVector && (
              <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 pt-1">
                x = ({res.solutionVector.map(fmtNum).join(', ')})
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2 overflow-x-auto">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t.mat_charpoly}</div>
            <MathDisplay latex={`p(\\lambda) = ${polyToLatex(res.charPolyCoefs).replaceAll('x', '\\lambda')}`} />
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 pt-1">{t.mat_eigen}</div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {res.eigenvaluesReal.map((ev, i) => (
                <span key={`r-${i}`} className="px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                  λ = {fmtNum(ev)}
                </span>
              ))}
              {res.eigenvaluesComplex.map((ev, i) => (
                <span key={`c-${i}`} className="px-2 py-0.5 rounded border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300">
                  λ = {fmtComplex(ev)}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{t.mat_rref}</div>
              <table className="font-mono text-[11px] tabular-nums w-full">
                <tbody>
                  {res.rref.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((v, ci) => (
                        <td
                          key={ci}
                          className={`px-1.5 py-0.5 text-right ${ci === size ? 'border-l border-slate-300 dark:border-slate-700 text-sky-600 dark:text-sky-400 font-semibold' : ''}`}
                        >
                          {fmtNum(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{t.mat_inv}</div>
              {res.inverse ? (
                <table className="font-mono text-[11px] tabular-nums w-full">
                  <tbody>
                    {res.inverse.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((v, ci) => (
                          <td key={ci} className="px-1.5 py-0.5 text-right">
                            {fmtNum(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-xs text-amber-700 dark:text-amber-300">{t.mat_singular}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. Vector Calculus R^3 & 2D Scalar Field Gradient / Hessian
// ============================================================================

export const VectorsAndFieldLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [u, setU] = useState<[string, string, string]>(['2', '-1', '3']);
  const [v, setV] = useState<[string, string, string]>(['1', '4', '-2']);
  const [w, setW] = useState<[string, string, string]>(['0', '2', '5']);
  const [fieldExpr, setFieldExpr] = useState('x^3 - 3*x*y + y^3');
  const [fx0, setFx0] = useState('1');
  const [fy0, setFy0] = useState('1');

  const vecRes = useMemo(() => {
    const parse3 = (arr: [string, string, string]): Vec3 => [
      Number(arr[0]) || 0,
      Number(arr[1]) || 0,
      Number(arr[2]) || 0,
    ];
    return analyzeVectorsR3(parse3(u), parse3(v), parse3(w));
  }, [u, v, w]);

  const fieldRes = useMemo(
    () => analyzeScalarField2D(fieldExpr, Number(fx0) || 0, Number(fy0) || 0),
    [fieldExpr, fx0, fy0]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.vec_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.vec_desc}</p>
        </div>

        {([
          {name: 'u', state: u, setter: setU},
          {name: 'v', state: v, setter: setV},
          {name: 'w', state: w, setter: setW},
        ] as const).map((row) => (
          <div key={row.name} className="grid grid-cols-4 gap-2 items-center font-mono text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{row.name} =</span>
            {[0, 1, 2].map((k) => (
              <input
                key={k}
                type="number"
                step="any"
                value={row.state[k]}
                onChange={(e) => {
                  const copy = [...row.state] as [string, string, string];
                  copy[k] = e.target.value;
                  row.setter(copy);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-center"
              />
            ))}
          </div>
        ))}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">{t.vec_dot}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{fmtNum(vecRes.dot)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">{t.vec_angle}</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-400">{fmtNum(vecRes.angleDeg)}°</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">{t.vec_cross}</div>
            <div className="font-bold text-sky-700 dark:text-sky-400">
              ({vecRes.cross.map(fmtNum).join(', ')})
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">{t.vec_triple}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{fmtNum(vecRes.tripleScalar)}</div>
          </div>
          <div className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <div className="text-slate-500 mb-1">{t.vec_proj}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              ({vecRes.projUonV.map(fmtNum).join(', ')})
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.vec_field_title}</h3>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">f(x, y)</label>
          <input
            type="text"
            value={fieldExpr}
            onChange={(e) => setFieldExpr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 font-mono text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">x₀</label>
            <input
              type="number"
              step="any"
              value={fx0}
              onChange={(e) => setFx0(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">y₀</label>
            <input
              type="number"
              step="any"
              value={fy0}
              onChange={(e) => setFy0(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {!fieldRes.valid ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
            {t.invalid_input}
          </div>
        ) : (
          <div className="space-y-3 font-mono text-xs">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
              <div className="text-slate-500 mb-1">{t.vec_grad}</div>
              <div className="font-bold text-emerald-700 dark:text-emerald-400">
                ∇f = ({fmtNum(fieldRes.grad[0])}, {fmtNum(fieldRes.grad[1])}) · |∇f| = {fmtNum(fieldRes.gradNorm)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1">
              <div className="text-slate-500">H = [[{fmtNum(fieldRes.hessian[0][0])}, {fmtNum(fieldRes.hessian[0][1])}], [{fmtNum(fieldRes.hessian[1][0])}, {fmtNum(fieldRes.hessian[1][1])}]]</div>
              <div>{t.vec_hessian}: <strong>{fmtNum(fieldRes.hessianDet)}</strong> · Δf = <strong>{fmtNum(fieldRes.laplacian)}</strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
