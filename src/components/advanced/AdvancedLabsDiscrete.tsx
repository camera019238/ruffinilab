import React, {useMemo, useState} from 'react';
import {AdvancedTranslations} from '../../i18n/advancedTranslations';
import {
  binomialExpansionLatex,
  computeDFT,
  computePolyRegression,
  computeProbabilityDistributions,
  computeRsaDemo,
  eulerTotient,
  extendedGcd,
  modPow,
  nCr,
  primeFactorization,
  solveCrt2,
} from '../../math/advancedMath';
import {fmtNum, polyToLatex} from '../../math/polynomial';
import {MathDisplay} from '../MathDisplay';

// ============================================================================
// 10. Number Theory, Bezout, CRT & RSA
// ============================================================================

export const NumberTheoryRsaLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [aStr, setAStr] = useState('17');
  const [bStr, setBStr] = useState('43');
  const [expStr, setExpStr] = useState('13');
  const [crtA1, setCrtA1] = useState('2');
  const [crtM1, setCrtM1] = useState('5');
  const [crtA2, setCrtA2] = useState('3');
  const [crtM2, setCrtM2] = useState('7');

  const [rsaP, setRsaP] = useState('17');
  const [rsaQ, setRsaQ] = useState('23');
  const [rsaE, setRsaE] = useState('3');
  const [rsaMsg, setRsaMsg] = useState('42');

  const a = Math.max(1, Math.floor(Number(aStr) || 17));
  const b = Math.max(2, Math.floor(Number(bStr) || 43));
  const exp = Math.max(0, Math.floor(Number(expStr) || 13));

  const factorsA = useMemo(() => primeFactorization(a), [a]);
  const factorsB = useMemo(() => primeFactorization(b), [b]);
  const totB = useMemo(() => eulerTotient(b), [b]);
  const eg = useMemo(() => extendedGcd(a, b), [a, b]);
  const mp = useMemo(() => modPow(a, exp, b), [a, exp, b]);
  const crt = useMemo(
    () => solveCrt2(Number(crtA1) || 0, Number(crtM1) || 5, Number(crtA2) || 0, Number(crtM2) || 7),
    [crtA1, crtM1, crtA2, crtM2]
  );
  const rsa = useMemo(
    () => computeRsaDemo(Number(rsaP) || 17, Number(rsaQ) || 23, Number(rsaE) || 3, Number(rsaMsg) || 42),
    [rsaP, rsaQ, rsaE, rsaMsg]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.nt_title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.nt_desc}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 font-mono text-xs">
            <label>
              <span className="text-slate-500">a</span>
              <input type="number" value={aStr} onChange={(e) => setAStr(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm" />
            </label>
            <label>
              <span className="text-slate-500">b (mod)</span>
              <input type="number" value={bStr} onChange={(e) => setBStr(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm" />
            </label>
            <label>
              <span className="text-slate-500">exp k</span>
              <input type="number" value={expStr} onChange={(e) => setExpStr(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div className="text-slate-500 mb-1">{t.nt_factors}</div>
              <div>{a} = {factorsA.map((f) => (f.exp > 1 ? `${f.p}^${f.exp}` : f.p)).join(' · ') || a}</div>
              <div>{b} = {factorsB.map((f) => (f.exp > 1 ? `${f.p}^${f.exp}` : f.p)).join(' · ') || b}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div className="text-slate-500 mb-1">{t.nt_totient}</div>
              <div className="font-bold">φ({b}) = {totB}</div>
              <div className="mt-1 text-slate-500">{t.nt_modpow}: <strong>{mp}</strong></div>
            </div>
            <div className="sm:col-span-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
              <div className="text-emerald-700 dark:text-emerald-400 font-semibold mb-1">{t.nt_bezout}</div>
              <div>{a}·({eg.x}) + {b}·({eg.y}) = <strong>{eg.gcd}</strong></div>
              <div className="mt-1">{t.nt_modinv}: <strong>{eg.modInverse !== null ? eg.modInverse : '∄ (gcd ≠ 1)'}</strong></div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">{t.nt_crt}</div>
            <div className="grid grid-cols-4 gap-2 font-mono text-xs">
              <input type="number" value={crtA1} onChange={(e) => setCrtA1(e.target.value)} aria-label="a1" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-center" />
              <input type="number" value={crtM1} onChange={(e) => setCrtM1(e.target.value)} aria-label="m1" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-center" />
              <input type="number" value={crtA2} onChange={(e) => setCrtA2(e.target.value)} aria-label="a2" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-center" />
              <input type="number" value={crtM2} onChange={(e) => setCrtM2(e.target.value)} aria-label="m2" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-center" />
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs">
              x ≡ {crtA1} (mod {crtM1}), x ≡ {crtA2} (mod {crtM2}) ⇒{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {crt.valid ? `x ≡ ${crt.x} (mod ${crt.modulus})` : 'No solution'}
              </strong>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">{t.nt_rsa}</div>
            <div className="grid grid-cols-4 gap-2 font-mono text-xs">
              <label><span className="text-[11px] text-slate-500">p</span><input type="number" value={rsaP} onChange={(e) => setRsaP(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
              <label><span className="text-[11px] text-slate-500">q</span><input type="number" value={rsaQ} onChange={(e) => setRsaQ(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
              <label><span className="text-[11px] text-slate-500">e</span><input type="number" value={rsaE} onChange={(e) => setRsaE(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
              <label><span className="text-[11px] text-slate-500">M</span><input type="number" value={rsaMsg} onChange={(e) => setRsaMsg(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
            </div>
            {rsa.valid ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs space-y-1">
                <div>n = p·q = <strong>{rsa.n}</strong> · φ(n) = <strong>{rsa.phi}</strong> · d = e⁻¹ = <strong>{rsa.d}</strong></div>
                <div>Cipher C = Mᵉ mod n = <strong className="text-sky-600 dark:text-sky-400">{rsa.cipher}</strong> → Decrypted Cᵈ mod n = <strong className="text-emerald-600 dark:text-emerald-400">{rsa.decrypted}</strong></div>
              </div>
            ) : (
              <div className="text-xs text-amber-600 dark:text-amber-400">{rsa.error}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 11. Combinatorics, Binomial Expansion & Probability Distributions
// ============================================================================

export const ProbabilityLab: React.FC<{t: AdvancedTranslations}> = ({t}) => {
  const [nBin, setNBin] = useState('4');
  const [aBin, setABin] = useState('2');
  const [bBin, setBBin] = useState('-1');

  const [nTrial, setNTrial] = useState('10');
  const [pSucc, setPSucc] = useState('0.4');
  const [kTarget, setKTarget] = useState('4');
  const [lambda, setLambda] = useState('3.5');
  const [mu, setMu] = useState('0');
  const [sigma, setSigma] = useState('1');
  const [xNorm, setXNorm] = useState('1.96');

  const binLatex = useMemo(
    () => binomialExpansionLatex(Number(aBin) || 1, Number(bBin) || 1, Number(nBin) || 4),
    [aBin, bBin, nBin]
  );
  const prob = useMemo(
    () =>
      computeProbabilityDistributions(
        Number(nTrial) || 10,
        Number(pSucc) || 0.5,
        Number(kTarget) || 3,
        Number(lambda) || 3,
        Number(mu) || 0,
        Number(sigma) || 1,
        Number(xNorm) || 0
      ),
    [nTrial, pSucc, kTarget, lambda, mu, sigma, xNorm]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.prob_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.prob_desc}</p>
        </div>

        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t.prob_binom_exp}</div>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <label><span className="text-slate-500">a</span><input type="number" value={aBin} onChange={(e) => setABin(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5" /></label>
          <label><span className="text-slate-500">b</span><input type="number" value={bBin} onChange={(e) => setBBin(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5" /></label>
          <label><span className="text-slate-500">n (0..8)</span><input type="number" min={0} max={8} value={nBin} onChange={(e) => setNBin(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5" /></label>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
          <MathDisplay latex={`(${aBin}x ${Number(bBin) >= 0 ? '+' : '-'} ${Math.abs(Number(bBin))}y)^{${nBin}} = ${binLatex}`} displayMode />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs">
          C({nTrial}, {kTarget}) = <strong>{nCr(Number(nTrial) || 10, Number(kTarget) || 0)}</strong>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono text-xs">
          <label><span className="text-slate-500">n</span><input type="number" value={nTrial} onChange={(e) => setNTrial(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
          <label><span className="text-slate-500">p</span><input type="number" step="0.05" value={pSucc} onChange={(e) => setPSucc(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
          <label><span className="text-slate-500">k</span><input type="number" value={kTarget} onChange={(e) => setKTarget(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
          <label><span className="text-slate-500">λ</span><input type="number" step="0.5" value={lambda} onChange={(e) => setLambda(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
          <label><span className="text-slate-500">μ / σ</span><input type="number" step="0.5" value={mu} onChange={(e) => setMu(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
          <label><span className="text-slate-500">x (Normal)</span><input type="number" step="0.1" value={xNorm} onChange={(e) => setXNorm(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5" /></label>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-500">σ:</span>
          <input type="number" step="0.1" min="0.01" value={sigma} onChange={(e) => setSigma(e.target.value)} className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1" />
        </div>

        <div className="space-y-3 font-mono text-xs tabular-nums">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
            <div className="font-sans font-semibold text-emerald-700 dark:text-emerald-400 mb-1">{t.prob_binom}</div>
            <div>P(X = {kTarget}) = <strong>{prob.binomPmf}</strong> · P(X ≤ {kTarget}) = <strong>{prob.binomCdf}</strong></div>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5">
            <div className="font-sans font-semibold text-sky-700 dark:text-sky-400 mb-1">{t.prob_poisson}</div>
            <div>P(X = {kTarget}) = <strong>{prob.poissonPmf}</strong> · P(X ≤ {kTarget}) = <strong>{prob.poissonCdf}</strong></div>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <div className="font-sans font-semibold text-amber-700 dark:text-amber-400 mb-1">{t.prob_normal}</div>
            <div>z = <strong>{prob.normalZ}</strong> · φ(x) = <strong>{prob.normalPdfVal}</strong> · Φ(x) = <strong>{prob.normalCdfVal}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12. Fourier DFT & Polynomial Least-Squares Regression
// ============================================================================

export const DftAndRegressionLab: React.FC<{
  t: AdvancedTranslations;
  onSendPolyToSolver: (expr: string) => void;
}> = ({t, onSendPolyToSolver}) => {
  const [sigStr, setSigStr] = useState('1, 0.7, 0, -0.7, -1, -0.7, 0, 0.7');
  const [ptsStr, setPtsStr] = useState('0,1; 1,2.2; 2,4.9; 3,10.1; 4,17.2');
  const [deg, setDeg] = useState(2);

  const signal = useMemo(() => {
    const arr = sigStr
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return arr.length >= 2 ? arr.slice(0, 32) : [1, 0, -1, 0];
  }, [sigStr]);

  const dft = useMemo(() => computeDFT(signal), [signal]);

  const pts = useMemo(() => {
    return ptsStr
      .split(/[;\n]+/)
      .map((chunk) => {
        const parts = chunk.trim().split(/[,\s]+/).map(Number);
        return parts.length === 2 && parts.every(Number.isFinite) ? {x: parts[0], y: parts[1]} : null;
      })
      .filter((p): p is {x: number; y: number} => p !== null);
  }, [ptsStr]);

  const reg = useMemo(() => computePolyRegression(pts, deg), [pts, deg]);

  const maxMag = Math.max(1e-6, ...dft.bins.map((b) => b.magnitude));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.dft_title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t.dft_desc}</p>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">{t.dft_signal}</label>
          <input type="text" value={sigStr} onChange={(e) => setSigStr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 font-mono text-sm" />
        </div>

        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t.dft_spectrum} (N = {dft.N})</div>
        <div className="flex items-end gap-1.5 h-32 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          {dft.bins.map((b) => {
            const pct = Math.max(4, Math.round((b.magnitude / maxMag) * 100));
            return (
              <div key={b.k} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                <div className="text-[10px] font-mono text-slate-400">{fmtNum(b.magnitude)}</div>
                <div
                  className={`w-full rounded-t ${b.k === dft.dominantBin ? 'bg-emerald-500' : 'bg-sky-500/70'}`}
                  style={{height: `${pct}%`}}
                />
                <div className="text-[10px] font-mono text-slate-500">k{b.k}</div>
              </div>
            );
          })}
        </div>

        <div className="font-mono text-xs text-slate-500">
          Parseval energy: Σ|x|² = <strong>{dft.energyTime}</strong> · (1/N)Σ|X|² = <strong>{dft.energyFreq}</strong>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.reg_title}</div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">{t.reg_points}</label>
          <input type="text" value={ptsStr} onChange={(e) => setPtsStr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 font-mono text-sm" />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{t.reg_degree}:</span>
          {[1, 2, 3, 4].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeg(d)}
              className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold border ${
                deg === d ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              deg {d}
            </button>
          ))}
        </div>

        {reg.valid ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 overflow-x-auto">
              <MathDisplay latex={`\\hat{P}(x) = ${polyToLatex(reg.coefsDesc)}`} displayMode />
            </div>
            <div className="font-mono text-xs flex items-center justify-between">
              <span>R² = <strong className="text-emerald-600 dark:text-emerald-400">{reg.rSquared}</strong> · RMSE = <strong>{reg.rmse}</strong></span>
              <button
                type="button"
                onClick={() => onSendPolyToSolver(reg.coefsDesc.join(' '))}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                {t.send_solver}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-amber-600">{t.invalid_input}</div>
        )}
      </div>
    </div>
  );
};
