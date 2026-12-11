import {
  analyzePolynomial,
  evalPoly,
  fmtNum,
  gcd as intGcd,
  parsePolynomialInput,
  polynomialLongDivision,
  polyToLatex,
  R6,
  toFractionLatex,
  trimLeadingZeros,
} from './polynomial';

// ============================================================================
// Safe Mathematical Expression Parser (no eval / Function constructor)
// Supports variables (x, y, t), constants (pi, e), +, -, *, /, ^, implicit mul,
// and sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, exp, ln, log, log10,
// sqrt, cbrt, abs.
// ============================================================================

type Tok =
  | {type: 'num'; val: number}
  | {type: 'id'; val: string}
  | {type: 'op'; val: '+' | '-' | '*' | '/' | '^'}
  | {type: 'lparen'}
  | {type: 'rparen'};

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  log10: Math.log10,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
};

function tokenizeExpr(raw: string): Tok[] | null {
  const s = raw.replace(/\s+/g, '').replace(/,/g, '.');
  if (!s) return null;
  const out: Tok[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let j = i;
      let dots = 0;
      while (j < s.length && ((s[j] >= '0' && s[j] <= '9') || s[j] === '.')) {
        if (s[j] === '.') dots++;
        j++;
      }
      if (dots > 1) return null;
      const num = Number(s.slice(i, j));
      if (!Number.isFinite(num)) return null;
      out.push({type: 'num', val: num});
      i = j;
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let j = i;
      while (
        j < s.length &&
        ((s[j] >= 'a' && s[j] <= 'z') ||
          (s[j] >= 'A' && s[j] <= 'Z') ||
          (s[j] >= '0' && s[j] <= '9'))
      ) {
        j++;
      }
      const id = s.slice(i, j).toLowerCase();
      // Handle implicit split like "2x" already handled; handle "xy" or "ex" if not a known func/const
      if (!FUNCTIONS[id] && !CONSTANTS[id] && id.length > 1 && id !== 'x' && id !== 'y' && id !== 't') {
        // Split character by character if each is a known variable
        let allVars = true;
        for (const c of id) {
          if (c !== 'x' && c !== 'y' && c !== 't' && c !== 'e') {
            allVars = false;
            break;
          }
        }
        if (!allVars) return null;
        for (let k = 0; k < id.length; k++) {
          if (k > 0) out.push({type: 'op', val: '*'});
          out.push({type: 'id', val: id[k]});
        }
      } else {
        out.push({type: 'id', val: id});
      }
      i = j;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      out.push({type: 'op', val: ch});
      i++;
      continue;
    }
    if (ch === '(') {
      out.push({type: 'lparen'});
      i++;
      continue;
    }
    if (ch === ')') {
      out.push({type: 'rparen'});
      i++;
      continue;
    }
    return null;
  }

  // Insert implicit multiplication: num (id|lparen), rparen (num|id|lparen), var (lparen)
  const withMul: Tok[] = [];
  for (let idx = 0; idx < out.length; idx++) {
    const cur = out[idx];
    const prev = withMul[withMul.length - 1];
    if (prev) {
      const prevVal =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'id' && !FUNCTIONS[prev.val]);
      const curStarts =
        cur.type === 'num' || cur.type === 'id' || cur.type === 'lparen';
      if (prevVal && curStarts) {
        withMul.push({type: 'op', val: '*'});
      }
    }
    withMul.push(cur);
  }
  return withMul;
}

export type MathEvaluator = (vars: Record<string, number>) => number;

export function compileMathExpr(raw: string): MathEvaluator | null {
  const tokens = tokenizeExpr(raw);
  if (!tokens || tokens.length === 0) return null;

  let pos = 0;

  const peek = (): Tok | undefined => tokens[pos];
  const consume = (): Tok => tokens[pos++];

  function parseExpr(): MathEvaluator | null {
    const first = parseTerm();
    if (!first) return null;
    let left: MathEvaluator = first;
    while (true) {
      const tk = peek();
      if (tk?.type === 'op' && (tk.val === '+' || tk.val === '-')) {
        consume();
        const right = parseTerm();
        if (!right) return null;
        const l: MathEvaluator = left;
        const op = tk.val;
        left = (vars) => (op === '+' ? l(vars) + right(vars) : l(vars) - right(vars));
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): MathEvaluator | null {
    const first = parseUnary();
    if (!first) return null;
    let left: MathEvaluator = first;
    while (true) {
      const tk = peek();
      if (tk?.type === 'op' && (tk.val === '*' || tk.val === '/')) {
        consume();
        const right = parseUnary();
        if (!right) return null;
        const l: MathEvaluator = left;
        const op = tk.val;
        left = (vars) => (op === '*' ? l(vars) * right(vars) : l(vars) / right(vars));
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): MathEvaluator | null {
    const tk = peek();
    if (tk?.type === 'op' && (tk.val === '+' || tk.val === '-')) {
      consume();
      const inner = parseUnary();
      if (!inner) return null;
      return tk.val === '-' ? (vars) => -inner(vars) : inner;
    }
    return parsePower();
  }

  function parsePower(): MathEvaluator | null {
    const base = parsePrimary();
    if (!base) return null;
    const tk = peek();
    if (tk?.type === 'op' && tk.val === '^') {
      consume();
      const exp = parseUnary();
      if (!exp) return null;
      return (vars) => Math.pow(base(vars), exp(vars));
    }
    return base;
  }

  function parsePrimary(): MathEvaluator | null {
    const tk = peek();
    if (!tk) return null;
    if (tk.type === 'num') {
      consume();
      const v = tk.val;
      return () => v;
    }
    if (tk.type === 'lparen') {
      consume();
      const inner = parseExpr();
      if (!inner || peek()?.type !== 'rparen') return null;
      consume();
      return inner;
    }
    if (tk.type === 'id') {
      consume();
      const id = tk.val;
      if (FUNCTIONS[id]) {
        if (peek()?.type !== 'lparen') return null;
        consume();
        const arg = parseExpr();
        if (!arg || peek()?.type !== 'rparen') return null;
        consume();
        const fn = FUNCTIONS[id];
        return (vars) => fn(arg(vars));
      }
      if (CONSTANTS[id] !== undefined) {
        const c = CONSTANTS[id];
        return () => c;
      }
      if (id === 'x' || id === 'y' || id === 't') {
        return (vars) => vars[id] ?? 0;
      }
      return null;
    }
    return null;
  }

  const fn = parseExpr();
  if (!fn || pos !== tokens.length) return null;
  return fn;
}

// ============================================================================
// 1. Complex Numbers & Quaternions
// ============================================================================

export interface CNum {
  re: number;
  im: number;
}

export function fmtComplex(z: CNum): string {
  const re = Math.abs(z.re) < 1e-8 ? 0 : R6(z.re);
  const im = Math.abs(z.im) < 1e-8 ? 0 : R6(z.im);
  if (im === 0) return fmtNum(re);
  if (re === 0) {
    if (Math.abs(im - 1) < 1e-8) return 'i';
    if (Math.abs(im + 1) < 1e-8) return '-i';
    return `${fmtNum(im)}i`;
  }
  const sign = im >= 0 ? ' + ' : ' - ';
  const absIm = Math.abs(im);
  const imStr = Math.abs(absIm - 1) < 1e-8 ? 'i' : `${fmtNum(absIm)}i`;
  return `${fmtNum(re)}${sign}${imStr}`;
}

export interface ComplexAlgebraResult {
  z1: CNum;
  z2: CNum;
  sum: CNum;
  diff: CNum;
  prod: CNum;
  quot: CNum | null;
  conj1: CNum;
  mod1: number;
  arg1Rad: number;
  arg1Deg: number;
  mod2: number;
  arg2Rad: number;
  arg2Deg: number;
  powN: number;
  powResult: CNum;
  rootN: number;
  roots: CNum[];
}

export function computeComplexAlgebra(
  z1: CNum,
  z2: CNum,
  powN: number,
  rootN: number
): ComplexAlgebraResult {
  const sum = {re: z1.re + z2.re, im: z1.im + z2.im};
  const diff = {re: z1.re - z2.re, im: z1.im - z2.im};
  const prod = {
    re: z1.re * z2.re - z1.im * z2.im,
    im: z1.re * z2.im + z1.im * z2.re,
  };
  const denom = z2.re * z2.re + z2.im * z2.im;
  const quot =
    denom > 1e-12
      ? {
          re: (z1.re * z2.re + z1.im * z2.im) / denom,
          im: (z1.im * z2.re - z1.re * z2.im) / denom,
        }
      : null;

  const mod1 = Math.hypot(z1.re, z1.im);
  const arg1Rad = Math.atan2(z1.im, z1.re);
  const arg1Deg = (arg1Rad * 180) / Math.PI;

  const mod2 = Math.hypot(z2.re, z2.im);
  const arg2Rad = Math.atan2(z2.im, z2.re);
  const arg2Deg = (arg2Rad * 180) / Math.PI;

  const nPow = Math.max(-12, Math.min(12, Math.round(powN)));
  const powR = mod1 === 0 && nPow <= 0 ? 0 : Math.pow(mod1, nPow);
  const powResult: CNum = {
    re: powR * Math.cos(nPow * arg1Rad),
    im: powR * Math.sin(nPow * arg1Rad),
  };

  const nRoot = Math.max(2, Math.min(12, Math.round(rootN)));
  const rRoot = Math.pow(mod1, 1 / nRoot);
  const roots: CNum[] = [];
  for (let k = 0; k < nRoot; k++) {
    const theta = (arg1Rad + 2 * Math.PI * k) / nRoot;
    roots.push({
      re: rRoot * Math.cos(theta),
      im: rRoot * Math.sin(theta),
    });
  }

  return {
    z1,
    z2,
    sum,
    diff,
    prod,
    quot,
    conj1: {re: z1.re, im: -z1.im},
    mod1,
    arg1Rad,
    arg1Deg,
    mod2,
    arg2Rad,
    arg2Deg,
    powN: nPow,
    powResult,
    rootN: nRoot,
    roots,
  };
}

export interface Quaternion {
  w: number;
  x: number;
  y: number;
  z: number;
}

export interface QuaternionResult {
  sum: Quaternion;
  prod12: Quaternion;
  prod21: Quaternion;
  norm1: number;
  conj1: Quaternion;
  inv1: Quaternion | null;
}

export function computeQuaternionAlgebra(q1: Quaternion, q2: Quaternion): QuaternionResult {
  const sum: Quaternion = {
    w: q1.w + q2.w,
    x: q1.x + q2.x,
    y: q1.y + q2.y,
    z: q1.z + q2.z,
  };
  const mul = (a: Quaternion, b: Quaternion): Quaternion => ({
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  });
  const normSq1 = q1.w * q1.w + q1.x * q1.x + q1.y * q1.y + q1.z * q1.z;
  const conj1: Quaternion = {w: q1.w, x: -q1.x, y: -q1.y, z: -q1.z};
  const inv1: Quaternion | null =
    normSq1 > 1e-12
      ? {
          w: conj1.w / normSq1,
          x: conj1.x / normSq1,
          y: conj1.y / normSq1,
          z: conj1.z / normSq1,
        }
      : null;
  return {
    sum,
    prod12: mul(q1, q2),
    prod21: mul(q2, q1),
    norm1: Math.sqrt(normSq1),
    conj1,
    inv1,
  };
}

// ============================================================================
// 2. Partial Fractions Decomposition
// ============================================================================

export interface PartialFractionTerm {
  coefLatex: string;
  denomLatex: string;
  isQuadratic?: boolean;
  bxCoefLatex?: string;
}

export interface PartialFractionResult {
  valid: boolean;
  error?: string;
  quotientPoly: number[];
  properRem: number[];
  denominator: number[];
  terms: PartialFractionTerm[];
  fullLatex: string;
  verifySample: {x: number; orig: number; recon: number} | null;
}

function solveLinearSystemRaw(mat: number[][], rhs: number[]): number[] | null {
  const n = rhs.length;
  const aug = mat.map((row, i) => [...row, rhs[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    }
    if (Math.abs(aug[pivot][col]) < 1e-10) return null;
    [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
    const pv = aug[col][col];
    for (let j = col; j <= n; j++) aug[col][j] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = aug[r][col];
      for (let j = col; j <= n; j++) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }
  return aug.map((row) => row[n]);
}

function mulPolys(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      out[i + j] += a[i] * b[j];
    }
  }
  return out;
}

export function decomposePartialFractions(
  numRaw: string,
  denRaw: string
): PartialFractionResult {
  const np = parsePolynomialInput(numRaw, true);
  const dp = parsePolynomialInput(denRaw, true);
  if (!np.valid || !dp.valid) {
    return {
      valid: false,
      error: 'Invalid polynomial syntax',
      quotientPoly: [],
      properRem: [],
      denominator: [],
      terms: [],
      fullLatex: '',
      verifySample: null,
    };
  }
  const num = trimLeadingZeros(np.coefs);
  const den = trimLeadingZeros(dp.coefs);
  if (den.length < 2 || Math.abs(den[0]) < 1e-10) {
    return {
      valid: false,
      error: 'Denominator degree must be >= 1',
      quotientPoly: [],
      properRem: [],
      denominator: [],
      terms: [],
      fullLatex: '',
      verifySample: null,
    };
  }

  const leadD = den[0];
  const normNum = num.map((c) => c / leadD);
  const normDen = den.map((c) => c / leadD);

  let qPoly: number[] = [0];
  let remPoly = normNum;
  if (normNum.length >= normDen.length) {
    const ld = polynomialLongDivision(normNum, normDen);
    qPoly = trimLeadingZeros(ld.quotient);
    remPoly = trimLeadingZeros(ld.remainder);
  }

  if (remPoly.every((c) => Math.abs(c) < 1e-9)) {
    const qLatex = polyToLatex(qPoly);
    return {
      valid: true,
      quotientPoly: qPoly,
      properRem: [0],
      denominator: normDen,
      terms: [],
      fullLatex: qLatex,
      verifySample: null,
    };
  }

  const analysis = analyzePolynomial(normDen);
  const realRoots = [...analysis.rational, ...analysis.irrational].sort((a, b) => a - b);

  // Cluster repeated roots
  const groupedRoots: {r: number; mult: number}[] = [];
  for (const r of realRoots) {
    const last = groupedRoots[groupedRoots.length - 1];
    if (last && Math.abs(last.r - r) < 1e-5) {
      last.mult++;
    } else {
      groupedRoots.push({r, mult: 1});
    }
  }

  // Group conjugate complex pairs into irreducible quadratics (x^2 - 2 Re(z) x + |z|^2)
  const usedCx = new Set<number>();
  const quadFactors: {poly: number[]; mult: number}[] = [];
  const cx = analysis.complex;
  const pairs: number[][] = [];
  for (let i = 0; i < cx.length; i++) {
    if (usedCx.has(i) || cx[i].im < 0) continue;
    for (let j = 0; j < cx.length; j++) {
      if (usedCx.has(j) || i === j) continue;
      if (Math.abs(cx[i].re - cx[j].re) < 1e-5 && Math.abs(cx[i].im + cx[j].im) < 1e-5) {
        usedCx.add(i);
        usedCx.add(j);
        const p = [1, -2 * cx[i].re, cx[i].re * cx[i].re + cx[i].im * cx[i].im];
        pairs.push(p);
        break;
      }
    }
  }
  for (const p of pairs) {
    const existing = quadFactors.find(
      (q) =>
        Math.abs(q.poly[1] - p[1]) < 1e-4 && Math.abs(q.poly[2] - p[2]) < 1e-4
    );
    if (existing) existing.mult++;
    else quadFactors.push({poly: p, mult: 1});
  }

  const degD = normDen.length - 1;

  // Build basis polynomials for unknown coefficients
  interface BasisSpec {
    poly: number[];
    kind: 'lin' | 'quad_x' | 'quad_c';
    r?: number;
    k?: number;
    qPoly?: number[];
  }
  const basis: BasisSpec[] = [];

  for (const g of groupedRoots) {
    for (let k = 1; k <= g.mult; k++) {
      // Basis poly = normDen / (x - r)^k
      let factor = [1];
      for (let m = 0; m < k; m++) factor = mulPolys(factor, [1, -g.r]);
      const div = polynomialLongDivision(normDen, factor);
      basis.push({poly: trimLeadingZeros(div.quotient), kind: 'lin', r: g.r, k});
    }
  }

  for (const qf of quadFactors) {
    for (let k = 1; k <= qf.mult; k++) {
      let factor = [1];
      for (let m = 0; m < k; m++) factor = mulPolys(factor, qf.poly);
      const div = polynomialLongDivision(normDen, factor);
      const qBasis = trimLeadingZeros(div.quotient);
      // (Ax + B) * qBasis
      basis.push({
        poly: mulPolys([1, 0], qBasis),
        kind: 'quad_x',
        k,
        qPoly: qf.poly,
      });
      basis.push({
        poly: qBasis,
        kind: 'quad_c',
        k,
        qPoly: qf.poly,
      });
    }
  }

  if (basis.length !== degD) {
    return {
      valid: false,
      error: 'Could not completely factor denominator over R',
      quotientPoly: qPoly,
      properRem: remPoly,
      denominator: normDen,
      terms: [],
      fullLatex: '',
      verifySample: null,
    };
  }

  // Assemble degD x degD coefficient matrix from highest degree (degD-1) down to constant (0)
  const mat: number[][] = Array.from({length: degD}, () => new Array(degD).fill(0));
  const rhs = new Array(degD).fill(0);

  for (let row = 0; row < degD; row++) {
    const power = degD - 1 - row;
    const remIdx = remPoly.length - 1 - power;
    rhs[row] = remIdx >= 0 ? remPoly[remIdx] : 0;
    for (let col = 0; col < degD; col++) {
      const bp = basis[col].poly;
      const bIdx = bp.length - 1 - power;
      mat[row][col] = bIdx >= 0 ? bp[bIdx] : 0;
    }
  }

  const sol = solveLinearSystemRaw(mat, rhs);
  if (!sol) {
    return {
      valid: false,
      error: 'Singular system during partial fraction solve',
      quotientPoly: qPoly,
      properRem: remPoly,
      denominator: normDen,
      terms: [],
      fullLatex: '',
      verifySample: null,
    };
  }

  const terms: PartialFractionTerm[] = [];
  const latexPieces: string[] = [];

  if (qPoly.some((c) => Math.abs(c) > 1e-8)) {
    latexPieces.push(polyToLatex(qPoly));
  }

  let idx = 0;
  for (const g of groupedRoots) {
    for (let k = 1; k <= g.mult; k++) {
      const coef = sol[idx++];
      if (Math.abs(coef) > 1e-7) {
        const rStr = toFractionLatex(Math.abs(g.r));
        const signR = Math.abs(g.r) < 1e-8 ? 'x' : g.r > 0 ? `(x - ${rStr})` : `(x + ${rStr})`;
        const denomLatex = k === 1 ? signR.replace(/^\((.*)\)$/, '$1') : `${signR}^{${k}}`;
        const cLatex = toFractionLatex(coef);
        terms.push({coefLatex: cLatex, denomLatex});
        if (coef < 0) {
          latexPieces.push(`- \\frac{${toFractionLatex(Math.abs(coef))}}{${denomLatex}}`);
        } else {
          latexPieces.push(
            `${latexPieces.length > 0 ? '+ ' : ''}\\frac{${cLatex}}{${denomLatex}}`
          );
        }
      }
    }
  }

  for (const qf of quadFactors) {
    for (let k = 1; k <= qf.mult; k++) {
      const aCoef = sol[idx++];
      const bCoef = sol[idx++];
      if (Math.abs(aCoef) > 1e-7 || Math.abs(bCoef) > 1e-7) {
        const qBase = polyToLatex(qf.poly);
        const denomLatex = k === 1 ? qBase : `(${qBase})^{${k}}`;
        const numLin = polyToLatex([aCoef, bCoef]);
        terms.push({
          coefLatex: numLin,
          denomLatex,
          isQuadratic: true,
        });
        latexPieces.push(
          `${latexPieces.length > 0 ? '+ ' : ''}\\frac{${numLin}}{${denomLatex}}`
        );
      }
    }
  }

  // Numerical spot check away from poles
  let testX = 3.7;
  while (Math.abs(evalPoly(normDen, testX)) < 0.05) testX += 0.31;
  const origVal = evalPoly(normNum, testX) / evalPoly(normDen, testX);
  let reconVal = evalPoly(qPoly, testX);
  for (let c = 0; c < sol.length; c++) {
    reconVal += (sol[c] * evalPoly(basis[c].poly, testX)) / evalPoly(normDen, testX);
  }

  return {
    valid: true,
    quotientPoly: qPoly,
    properRem: remPoly,
    denominator: normDen,
    terms,
    fullLatex: latexPieces.join(' ') || '0',
    verifySample: {x: R6(testX), orig: R6(origVal), recon: R6(reconVal)},
  };
}

// ============================================================================
// 3. Linear Algebra: Matrices, RREF, Inverse, Cramer, Faddeev-LeVerrier Eigenvalues
// ============================================================================

export interface MatrixAnalysisResult {
  size: number;
  determinant: number;
  trace: number;
  rank: number;
  transpose: number[][];
  rref: number[][];
  inverse: number[][] | null;
  systemStatus: 'unique' | 'infinite' | 'inconsistent';
  solutionVector: number[] | null;
  charPolyCoefs: number[]; // lambda^n + c_{n-1} lambda^{n-1} + ... + c_0
  eigenvaluesReal: number[];
  eigenvaluesComplex: CNum[];
  spectralRadius: number;
}

function matMul(A: number[][], B: number[][]): number[][] {
  const n = A.length;
  const m = B[0].length;
  const p = B.length;
  const out = Array.from({length: n}, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0;
      for (let k = 0; k < p; k++) s += A[i][k] * B[k][j];
      out[i][j] = s;
    }
  }
  return out;
}

function matTrace(A: number[][]): number {
  let s = 0;
  for (let i = 0; i < A.length; i++) s += A[i][i];
  return s;
}

export function analyzeMatrix(A: number[][], b: number[]): MatrixAnalysisResult {
  const n = A.length;
  const transpose = Array.from({length: n}, (_, i) =>
    Array.from({length: n}, (__, j) => A[j][i])
  );
  const trace = matTrace(A);

  // Determinant via partial-pivot Gaussian elimination
  const work = A.map((r) => [...r]);
  let det = 1;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(work[r][col]) > Math.abs(work[piv][col])) piv = r;
    }
    if (Math.abs(work[piv][col]) < 1e-10) {
      det = 0;
      break;
    }
    if (piv !== col) {
      [work[col], work[piv]] = [work[piv], work[col]];
      det = -det;
    }
    const pv = work[col][col];
    det *= pv;
    for (let r = col + 1; r < n; r++) {
      const f = work[r][col] / pv;
      for (let j = col; j < n; j++) work[r][j] -= f * work[col][j];
    }
  }

  // RREF of [A | b]
  const aug = A.map((r, i) => [...r, b[i] ?? 0]);
  let lead = 0;
  const pivotCols: number[] = [];
  for (let r = 0; r < n; r++) {
    if (lead >= n) break;
    let i = r;
    while (Math.abs(aug[i][lead]) < 1e-9) {
      i++;
      if (i === n) {
        i = r;
        lead++;
        if (lead === n) break;
      }
    }
    if (lead >= n) break;
    [aug[i], aug[r]] = [aug[r], aug[i]];
    const lv = aug[r][lead];
    for (let j = 0; j <= n; j++) aug[r][j] /= lv;
    for (let k = 0; k < n; k++) {
      if (k !== r) {
        const f = aug[k][lead];
        for (let j = 0; j <= n; j++) aug[k][j] -= f * aug[r][j];
      }
    }
    pivotCols.push(lead);
    lead++;
  }
  const rank = pivotCols.length;

  let inconsistent = false;
  for (let r = 0; r < n; r++) {
    const rowZeroA = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-8);
    if (rowZeroA && Math.abs(aug[r][n]) > 1e-8) inconsistent = true;
  }

  const systemStatus: 'unique' | 'infinite' | 'inconsistent' = inconsistent
    ? 'inconsistent'
    : rank === n
    ? 'unique'
    : 'infinite';

  const solutionVector =
    systemStatus === 'unique' ? aug.map((row) => R6(row[n])) : null;

  // Inverse via Gauss-Jordan [A | I]
  let inverse: number[][] | null = null;
  if (Math.abs(det) > 1e-9) {
    const invAug = A.map((r, i) => [
      ...r,
      ...Array.from({length: n}, (__, j) => (i === j ? 1 : 0)),
    ]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(invAug[r][col]) > Math.abs(invAug[piv][col])) piv = r;
      }
      [invAug[col], invAug[piv]] = [invAug[piv], invAug[col]];
      const pv = invAug[col][col];
      for (let j = 0; j < 2 * n; j++) invAug[col][j] /= pv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = invAug[r][col];
        for (let j = 0; j < 2 * n; j++) invAug[r][j] -= f * invAug[col][j];
      }
    }
    inverse = invAug.map((row) => row.slice(n).map(R6));
  }

  // Characteristic Polynomial det(λI - A) via Faddeev-LeVerrier
  const charPolyCoefs: number[] = [1];
  let M: number[][] = Array.from({length: n}, (_, i) =>
    Array.from({length: n}, (__, j) => (i === j ? 1 : 0))
  );
  for (let k = 1; k <= n; k++) {
    const AM = k === 1 ? A : matMul(A, M);
    const c = -matTrace(AM) / k;
    charPolyCoefs.push(R6(c));
    if (k < n) {
      M = AM.map((row, i) => row.map((v, j) => (i === j ? v + c : v)));
    }
  }

  const eigenAnalysis = analyzePolynomial(charPolyCoefs);
  const eigenvaluesReal = [...eigenAnalysis.rational, ...eigenAnalysis.irrational];
  const eigenvaluesComplex = eigenAnalysis.complex;
  const radii = [
    ...eigenvaluesReal.map((x) => Math.abs(x)),
    ...eigenvaluesComplex.map((c) => Math.hypot(c.re, c.im)),
  ];
  const spectralRadius = radii.length > 0 ? Math.max(...radii) : 0;

  return {
    size: n,
    determinant: R6(det),
    trace: R6(trace),
    rank,
    transpose: transpose.map((r) => r.map(R6)),
    rref: aug.map((r) => r.map(R6)),
    inverse,
    systemStatus,
    solutionVector,
    charPolyCoefs,
    eigenvaluesReal,
    eigenvaluesComplex,
    spectralRadius: R6(spectralRadius),
  };
}

// ============================================================================
// 4. Symbolic Limits of Rational Functions
// ============================================================================

export interface RationalLimitResult {
  valid: boolean;
  targetDisplay: string;
  initialForm: string;
  simplifiedLatex: string;
  limitLatex: string;
  explanationKind: 'direct' | 'zero_over_zero' | 'pole' | 'inf_deg_less' | 'inf_deg_eq' | 'inf_deg_gt';
  cancellations: number;
}

export function computeRationalLimit(
  numRaw: string,
  denRaw: string,
  targetRaw: string
): RationalLimitResult {
  const np = parsePolynomialInput(numRaw, true);
  const dp = parsePolynomialInput(denRaw, true);
  if (!np.valid || !dp.valid) {
    return {
      valid: false,
      targetDisplay: targetRaw,
      initialForm: '',
      simplifiedLatex: '',
      limitLatex: '',
      explanationKind: 'direct',
      cancellations: 0,
    };
  }
  let num = trimLeadingZeros(np.coefs);
  let den = trimLeadingZeros(dp.coefs);
  if (den.every((c) => Math.abs(c) < 1e-10)) {
    return {
      valid: false,
      targetDisplay: targetRaw,
      initialForm: '',
      simplifiedLatex: '',
      limitLatex: '',
      explanationKind: 'direct',
      cancellations: 0,
    };
  }

  const tgt = targetRaw.trim().toLowerCase();
  if (tgt === '+inf' || tgt === 'inf' || tgt === '∞' || tgt === '+∞' || tgt === '-inf' || tgt === '-∞') {
    const isNegInf = tgt.startsWith('-');
    const degN = num.length - 1;
    const degD = den.length - 1;
    const leadN = num[0];
    const leadD = den[0];
    const targetDisplay = isNegInf ? '-\\infty' : '+\\infty';

    if (degN < degD) {
      return {
        valid: true,
        targetDisplay,
        initialForm: '\\frac{\\infty}{\\infty}',
        simplifiedLatex: `\\frac{${polyToLatex(num)}}{${polyToLatex(den)}}`,
        limitLatex: '0',
        explanationKind: 'inf_deg_less',
        cancellations: 0,
      };
    }
    if (degN === degD) {
      return {
        valid: true,
        targetDisplay,
        initialForm: '\\frac{\\infty}{\\infty}',
        simplifiedLatex: `\\frac{${toFractionLatex(leadN)}}{${toFractionLatex(leadD)}}`,
        limitLatex: toFractionLatex(leadN / leadD),
        explanationKind: 'inf_deg_eq',
        cancellations: 0,
      };
    }
    const diffDeg = degN - degD;
    const signFactor = (leadN / leadD) * (isNegInf && diffDeg % 2 === 1 ? -1 : 1);
    return {
      valid: true,
      targetDisplay,
      initialForm: '\\frac{\\infty}{\\infty}',
      simplifiedLatex: `${toFractionLatex(leadN / leadD)} x^{${diffDeg}}`,
      limitLatex: signFactor >= 0 ? '+\\infty' : '-\\infty',
      explanationKind: 'inf_deg_gt',
      cancellations: 0,
    };
  }

  const a = Number(tgt.replace(',', '.'));
  if (!Number.isFinite(a)) {
    return {
      valid: false,
      targetDisplay: targetRaw,
      initialForm: '',
      simplifiedLatex: '',
      limitLatex: '',
      explanationKind: 'direct',
      cancellations: 0,
    };
  }

  const n0 = evalPoly(num, a);
  const d0 = evalPoly(den, a);
  const targetDisplay = toFractionLatex(a);

  if (Math.abs(d0) > 1e-8) {
    return {
      valid: true,
      targetDisplay,
      initialForm: `\\frac{${fmtNum(n0)}}{${fmtNum(d0)}}`,
      simplifiedLatex: `\\frac{${polyToLatex(num)}}{${polyToLatex(den)}}`,
      limitLatex: toFractionLatex(n0 / d0),
      explanationKind: 'direct',
      cancellations: 0,
    };
  }

  // Factor out (x - a) as many times as both vanish
  let cancellations = 0;
  while (
    num.length >= 2 &&
    den.length >= 2 &&
    Math.abs(evalPoly(num, a)) < 1e-7 &&
    Math.abs(evalPoly(den, a)) < 1e-7
  ) {
    const ldN = polynomialLongDivision(num, [1, -a]);
    const ldD = polynomialLongDivision(den, [1, -a]);
    num = trimLeadingZeros(ldN.quotient);
    den = trimLeadingZeros(ldD.quotient);
    cancellations++;
  }

  const n1 = evalPoly(num, a);
  const d1 = evalPoly(den, a);
  const simplifiedLatex =
    den.length === 1 && Math.abs(den[0] - 1) < 1e-8
      ? polyToLatex(num)
      : `\\frac{${polyToLatex(num)}}{${polyToLatex(den)}}`;

  if (Math.abs(d1) > 1e-8) {
    return {
      valid: true,
      targetDisplay,
      initialForm: '\\frac{0}{0}',
      simplifiedLatex,
      limitLatex: toFractionLatex(n1 / d1),
      explanationKind: cancellations > 0 ? 'zero_over_zero' : 'direct',
      cancellations,
    };
  }

  // Pole: evaluate left & right signs
  const eps = 1e-4;
  const leftVal = evalPoly(num, a - eps) / evalPoly(den, a - eps);
  const rightVal = evalPoly(num, a + eps) / evalPoly(den, a + eps);
  let limitLatex = '\\nexists \\; (\\text{L}\\ne\\text{R})';
  if (leftVal > 0 && rightVal > 0) limitLatex = '+\\infty';
  else if (leftVal < 0 && rightVal < 0) limitLatex = '-\\infty';
  else limitLatex = `L^- = ${leftVal < 0 ? '-\\infty' : '+\\infty'},\\; L^+ = ${rightVal < 0 ? '-\\infty' : '+\\infty'}`;

  return {
    valid: true,
    targetDisplay,
    initialForm: cancellations > 0 ? '\\frac{0}{0} \\to \\frac{k}{0}' : `\\frac{${fmtNum(n1)}}{0}`,
    simplifiedLatex,
    limitLatex,
    explanationKind: 'pole',
    cancellations,
  };
}

// ============================================================================
// 5. Function Taylor / Maclaurin Series + Transcendental Comparison
// ============================================================================

export type TaylorFnId = 'sin' | 'cos' | 'exp' | 'ln1px' | 'atan' | 'geom' | 'sinh' | 'cosh';

export interface TaylorSeriesEvalResult {
  fnId: TaylorFnId;
  order: number;
  seriesLatex: string;
  radiusText: string;
  exactVal: number;
  approxVal: number;
  absError: number;
  samples: {x: number; exact: number; approx: number}[];
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function computeTranscendentalTaylor(
  fnId: TaylorFnId,
  order: number,
  evalX: number
): TaylorSeriesEvalResult {
  const N = Math.max(1, Math.min(13, Math.round(order)));
  // Build coefficients a_k of x^k for k = 0..N
  const coefsAsc = new Array(N + 1).fill(0);
  let radiusText = 'R = \\infty';
  let exactFn: (x: number) => number = Math.sin;

  if (fnId === 'sin') {
    exactFn = Math.sin;
    for (let k = 1; k <= N; k += 2) {
      coefsAsc[k] = (((k - 1) / 2) % 2 === 0 ? 1 : -1) / factorial(k);
    }
  } else if (fnId === 'cos') {
    exactFn = Math.cos;
    for (let k = 0; k <= N; k += 2) {
      coefsAsc[k] = ((k / 2) % 2 === 0 ? 1 : -1) / factorial(k);
    }
  } else if (fnId === 'exp') {
    exactFn = Math.exp;
    for (let k = 0; k <= N; k++) {
      coefsAsc[k] = 1 / factorial(k);
    }
  } else if (fnId === 'ln1px') {
    exactFn = (x) => (1 + x > 0 ? Math.log(1 + x) : NaN);
    radiusText = '|x| < 1 \\; (-1 < x \\le 1)';
    for (let k = 1; k <= N; k++) {
      coefsAsc[k] = (k % 2 === 1 ? 1 : -1) / k;
    }
  } else if (fnId === 'atan') {
    exactFn = Math.atan;
    radiusText = '|x| \\le 1';
    for (let k = 1; k <= N; k += 2) {
      coefsAsc[k] = (((k - 1) / 2) % 2 === 0 ? 1 : -1) / k;
    }
  } else if (fnId === 'geom') {
    exactFn = (x) => (Math.abs(1 - x) > 1e-9 ? 1 / (1 - x) : NaN);
    radiusText = '|x| < 1';
    for (let k = 0; k <= N; k++) coefsAsc[k] = 1;
  } else if (fnId === 'sinh') {
    exactFn = Math.sinh;
    for (let k = 1; k <= N; k += 2) coefsAsc[k] = 1 / factorial(k);
  } else if (fnId === 'cosh') {
    exactFn = Math.cosh;
    for (let k = 0; k <= N; k += 2) coefsAsc[k] = 1 / factorial(k);
  }

  const evalSeries = (x: number) => {
    let s = 0;
    let xp = 1;
    for (let k = 0; k <= N; k++) {
      s += coefsAsc[k] * xp;
      xp *= x;
    }
    return s;
  };

  // Format clean symbolic LaTeX terms
  const pieces: string[] = [];
  for (let k = 0; k <= N; k++) {
    const c = coefsAsc[k];
    if (Math.abs(c) < 1e-12) continue;
    const sign = c < 0 ? '-' : '+';
    const absC = Math.abs(c);
    const xPow = k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`;
    let term = '';
    if (fnId === 'sin' || fnId === 'cos' || fnId === 'exp' || fnId === 'sinh' || fnId === 'cosh') {
      term = k <= 1 ? (k === 0 ? '1' : 'x') : `\\frac{${xPow}}{${k}!}`;
    } else if (fnId === 'ln1px' || fnId === 'atan') {
      term = k === 1 ? 'x' : `\\frac{${xPow}}{${k}}`;
    } else {
      term = k === 0 ? '1' : xPow;
    }
    if (pieces.length === 0) pieces.push(c < 0 ? `-${term}` : term);
    else pieces.push(`${sign} ${term}`);
    void absC;
  }

  const exactVal = exactFn(evalX);
  const approxVal = evalSeries(evalX);
  const absError = Number.isFinite(exactVal) ? Math.abs(exactVal - approxVal) : NaN;

  const span = fnId === 'ln1px' || fnId === 'geom' ? 0.9 : 3.2;
  const samples: {x: number; exact: number; approx: number}[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = -span + (2 * span * i) / 60;
    samples.push({
      x,
      exact: exactFn(x),
      approx: evalSeries(x),
    });
  }

  return {
    fnId,
    order: N,
    seriesLatex: pieces.join(' ') || '0',
    radiusText,
    exactVal: R6(exactVal),
    approxVal: R6(approxVal),
    absError: R6(absError),
    samples,
  };
}

// ============================================================================
// 6. Numerical Integration (Trapezoid, Simpson 1/3, Gauss-Legendre 5-pt) & Arc Length
// ============================================================================

export interface NumericalIntegrationResult {
  valid: boolean;
  trapezoid: number;
  midpoint: number;
  simpson: number;
  gaussLegendre5: number;
  arcLength: number;
  meanValue: number;
  samples: {x: number; y: number}[];
}

const GL5_X = [
  0,
  -0.5384693101056831,
  0.5384693101056831,
  -0.906179845938664,
  0.906179845938664,
];
const GL5_W = [
  0.5688888888888889,
  0.4786286704993665,
  0.4786286704993665,
  0.2369268850561891,
  0.2369268850561891,
];

export function computeNumericalIntegration(
  exprRaw: string,
  a: number,
  b: number,
  subintervals: number
): NumericalIntegrationResult {
  const fn = compileMathExpr(exprRaw);
  if (!fn || !Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b - a) < 1e-9) {
    return {
      valid: false,
      trapezoid: 0,
      midpoint: 0,
      simpson: 0,
      gaussLegendre5: 0,
      arcLength: 0,
      meanValue: 0,
      samples: [],
    };
  }

  let n = Math.max(2, Math.min(200, Math.round(subintervals)));
  if (n % 2 === 1) n++;
  const h = (b - a) / n;

  const f = (x: number) => fn({x, y: 0, t: x});

  let trapSum = 0.5 * (f(a) + f(b));
  let midSum = 0;
  let simpSum = f(a) + f(b);

  for (let i = 1; i < n; i++) {
    const xi = a + i * h;
    const yi = f(xi);
    trapSum += yi;
    simpSum += (i % 2 === 1 ? 4 : 2) * yi;
  }
  for (let i = 0; i < n; i++) {
    midSum += f(a + (i + 0.5) * h);
  }

  const trapezoid = trapSum * h;
  const midpoint = midSum * h;
  const simpson = (simpSum * h) / 3;

  // Composite 5-point Gauss-Legendre across 4 panels for machine precision
  const panels = 4;
  const panelW = (b - a) / panels;
  let glTotal = 0;
  let arcTotal = 0;
  const eps = 1e-5;
  for (let p = 0; p < panels; p++) {
    const pA = a + p * panelW;
    const pB = pA + panelW;
    const half = 0.5 * (pB - pA);
    const mid = 0.5 * (pA + pB);
    for (let k = 0; k < 5; k++) {
      const x = mid + half * GL5_X[k];
      glTotal += half * GL5_W[k] * f(x);
      const df = (f(x + eps) - f(x - eps)) / (2 * eps);
      arcTotal += half * GL5_W[k] * Math.hypot(1, df);
    }
  }

  if (!Number.isFinite(trapezoid) || !Number.isFinite(glTotal)) {
    return {
      valid: false,
      trapezoid: 0,
      midpoint: 0,
      simpson: 0,
      gaussLegendre5: 0,
      arcLength: 0,
      meanValue: 0,
      samples: [],
    };
  }

  const samples: {x: number; y: number}[] = [];
  for (let i = 0; i <= 50; i++) {
    const x = a + ((b - a) * i) / 50;
    samples.push({x, y: f(x)});
  }

  return {
    valid: true,
    trapezoid: R6(trapezoid),
    midpoint: R6(midpoint),
    simpson: R6(simpson),
    gaussLegendre5: R6(glTotal),
    arcLength: R6(arcTotal),
    meanValue: R6(glTotal / (b - a)),
    samples,
  };
}

// ============================================================================
// 7. Root Finding: Newton-Raphson, Halley & Secant
// ============================================================================

export interface IterativeRootRow {
  iter: number;
  x: number;
  fx: number;
  stepDiff: number;
}

export interface IterativeRootsResult {
  valid: boolean;
  newton: IterativeRootRow[];
  halley: IterativeRootRow[];
  secant: IterativeRootRow[];
}

export function solveRootIterative(
  exprRaw: string,
  x0: number,
  x1: number,
  maxIter = 12
): IterativeRootsResult {
  const fn = compileMathExpr(exprRaw);
  if (!fn || !Number.isFinite(x0) || !Number.isFinite(x1)) {
    return {valid: false, newton: [], halley: [], secant: []};
  }

  const f = (x: number) => fn({x, y: 0, t: x});
  const h = 1e-5;
  const df = (x: number) => (f(x + h) - f(x - h)) / (2 * h);
  const d2f = (x: number) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

  // Newton-Raphson
  const newton: IterativeRootRow[] = [];
  let xn = x0;
  for (let k = 0; k < maxIter; k++) {
    const fx = f(xn);
    const dfx = df(xn);
    if (!Number.isFinite(fx) || Math.abs(dfx) < 1e-12) break;
    const next = xn - fx / dfx;
    const diff = Math.abs(next - xn);
    newton.push({iter: k, x: R6(xn), fx: R6(fx), stepDiff: R6(diff)});
    xn = next;
    if (diff < 1e-9) {
      newton.push({iter: k + 1, x: R6(xn), fx: R6(f(xn)), stepDiff: 0});
      break;
    }
  }

  // Halley (cubic convergence)
  const halley: IterativeRootRow[] = [];
  let xh = x0;
  for (let k = 0; k < maxIter; k++) {
    const fx = f(xh);
    const fp = df(xh);
    const fpp = d2f(xh);
    const denom = 2 * fp * fp - fx * fpp;
    if (!Number.isFinite(fx) || Math.abs(denom) < 1e-12) break;
    const next = xh - (2 * fx * fp) / denom;
    const diff = Math.abs(next - xh);
    halley.push({iter: k, x: R6(xh), fx: R6(fx), stepDiff: R6(diff)});
    xh = next;
    if (diff < 1e-9) {
      halley.push({iter: k + 1, x: R6(xh), fx: R6(f(xh)), stepDiff: 0});
      break;
    }
  }

  // Secant
  const secant: IterativeRootRow[] = [];
  let sa = x0;
  let sb = Math.abs(x1 - x0) < 1e-6 ? x0 + 0.5 : x1;
  for (let k = 0; k < maxIter; k++) {
    const fa = f(sa);
    const fb = f(sb);
    if (!Number.isFinite(fa) || !Number.isFinite(fb) || Math.abs(fb - fa) < 1e-12) break;
    const next = sb - fb * ((sb - sa) / (fb - fa));
    const diff = Math.abs(next - sb);
    secant.push({iter: k, x: R6(sb), fx: R6(fb), stepDiff: R6(diff)});
    sa = sb;
    sb = next;
    if (diff < 1e-9) {
      secant.push({iter: k + 1, x: R6(sb), fx: R6(f(sb)), stepDiff: 0});
      break;
    }
  }

  return {valid: true, newton, halley, secant};
}

// ============================================================================
// 8. Ordinary Differential Equations (2nd-Order Linear & 1st-Order RK4)
// ============================================================================

export interface ODE2Result {
  valid: boolean;
  discriminant: number;
  regime: 'distinct_real' | 'repeated_real' | 'complex_oscillatory';
  charRootsLatex: string;
  generalSolutionLatex: string;
  particularSolutionLatex: string;
  samples: {x: number; y: number}[];
}

export function solveLinearODE2(
  a: number,
  b: number,
  c: number,
  y0: number,
  dy0: number
): ODE2Result {
  if (!Number.isFinite(a) || Math.abs(a) < 1e-10) {
    return {
      valid: false,
      discriminant: 0,
      regime: 'distinct_real',
      charRootsLatex: '',
      generalSolutionLatex: '',
      particularSolutionLatex: '',
      samples: [],
    };
  }
  const disc = b * b - 4 * a * c;
  let regime: ODE2Result['regime'] = 'distinct_real';
  let charRootsLatex = '';
  let generalSolutionLatex = '';
  let particularSolutionLatex = '';
  let evalY: (x: number) => number;

  if (disc > 1e-8) {
    const r1 = (-b + Math.sqrt(disc)) / (2 * a);
    const r2 = (-b - Math.sqrt(disc)) / (2 * a);
    regime = 'distinct_real';
    charRootsLatex = `r_1 = ${fmtNum(r1)},\\; r_2 = ${fmtNum(r2)}`;
    generalSolutionLatex = `y(x) = C_1 e^{${fmtNum(r1)}x} + C_2 e^{${fmtNum(r2)}x}`;
    const c2 = (dy0 - r1 * y0) / (r2 - r1);
    const c1 = y0 - c2;
    particularSolutionLatex = `y(x) = ${fmtNum(c1)} e^{${fmtNum(r1)}x} ${c2 >= 0 ? '+' : '-'} ${fmtNum(Math.abs(c2))} e^{${fmtNum(r2)}x}`;
    evalY = (x) => c1 * Math.exp(r1 * x) + c2 * Math.exp(r2 * x);
  } else if (Math.abs(disc) <= 1e-8) {
    const r = -b / (2 * a);
    regime = 'repeated_real';
    charRootsLatex = `r_1 = r_2 = ${fmtNum(r)}`;
    generalSolutionLatex = `y(x) = (C_1 + C_2 x) e^{${fmtNum(r)}x}`;
    const c1 = y0;
    const c2 = dy0 - r * y0;
    particularSolutionLatex = `y(x) = (${fmtNum(c1)} ${c2 >= 0 ? '+' : '-'} ${fmtNum(Math.abs(c2))}x) e^{${fmtNum(r)}x}`;
    evalY = (x) => (c1 + c2 * x) * Math.exp(r * x);
  } else {
    const alpha = -b / (2 * a);
    const beta = Math.sqrt(-disc) / (2 * a);
    regime = 'complex_oscillatory';
    charRootsLatex = `r = ${fmtNum(alpha)} \\pm ${fmtNum(beta)}i`;
    const envGen = Math.abs(alpha) < 1e-8 ? '' : `e^{${fmtNum(alpha)}x}`;
    generalSolutionLatex = `y(x) = ${envGen}(C_1\\cos(${fmtNum(beta)}x) + C_2\\sin(${fmtNum(beta)}x))`;
    const c1 = y0;
    const c2 = (dy0 - alpha * y0) / beta;
    particularSolutionLatex = `y(x) = ${envGen}(${fmtNum(c1)}\\cos(${fmtNum(beta)}x) ${c2 >= 0 ? '+' : '-'} ${fmtNum(Math.abs(c2))}\\sin(${fmtNum(beta)}x))`;
    evalY = (x) => Math.exp(alpha * x) * (c1 * Math.cos(beta * x) + c2 * Math.sin(beta * x));
  }

  const samples: {x: number; y: number}[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = (6 * i) / 60;
    samples.push({x, y: evalY(x)});
  }

  return {
    valid: true,
    discriminant: R6(disc),
    regime,
    charRootsLatex,
    generalSolutionLatex,
    particularSolutionLatex,
    samples,
  };
}

export interface RK4Row {
  step: number;
  x: number;
  yEuler: number;
  yRK4: number;
}

export function solveODE1RK4(
  rhsExpr: string,
  x0: number,
  y0: number,
  xEnd: number,
  steps: number
): {valid: boolean; rows: RK4Row[]} {
  const fn = compileMathExpr(rhsExpr);
  if (!fn || !Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(xEnd)) {
    return {valid: false, rows: []};
  }
  const n = Math.max(2, Math.min(40, Math.round(steps)));
  const h = (xEnd - x0) / n;
  const f = (x: number, y: number) => fn({x, y, t: x});

  let x = x0;
  let ye = y0;
  let yr = y0;
  const rows: RK4Row[] = [{step: 0, x: R6(x), yEuler: R6(ye), yRK4: R6(yr)}];

  for (let i = 1; i <= n; i++) {
    const k1 = f(x, yr);
    const k2 = f(x + 0.5 * h, yr + 0.5 * h * k1);
    const k3 = f(x + 0.5 * h, yr + 0.5 * h * k2);
    const k4 = f(x + h, yr + h * k3);
    yr = yr + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    ye = ye + h * f(x, ye);
    x = x0 + i * h;
    if (!Number.isFinite(yr) || !Number.isFinite(ye)) break;
    rows.push({step: i, x: R6(x), yEuler: R6(ye), yRK4: R6(yr)});
  }

  return {valid: true, rows};
}

// ============================================================================
// 9. Vector Calculus in R^3 & 2D Scalar Field Gradient / Hessian
// ============================================================================

export type Vec3 = [number, number, number];

export interface VectorR3Result {
  normU: number;
  normV: number;
  dot: number;
  cross: Vec3;
  crossNorm: number;
  angleDeg: number;
  projUonV: Vec3;
  tripleScalar: number;
  coplanar: boolean;
}

export function analyzeVectorsR3(u: Vec3, v: Vec3, w: Vec3): VectorR3Result {
  const normU = Math.hypot(u[0], u[1], u[2]);
  const normV = Math.hypot(v[0], v[1], v[2]);
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cross: Vec3 = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const crossNorm = Math.hypot(cross[0], cross[1], cross[2]);
  const cosT = normU > 1e-10 && normV > 1e-10 ? Math.max(-1, Math.min(1, dot / (normU * normV))) : 1;
  const angleDeg = (Math.acos(cosT) * 180) / Math.PI;
  const vSq = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
  const scale = vSq > 1e-10 ? dot / vSq : 0;
  const projUonV: Vec3 = [v[0] * scale, v[1] * scale, v[2] * scale];
  const tripleScalar = cross[0] * w[0] + cross[1] * w[1] + cross[2] * w[2];
  return {
    normU: R6(normU),
    normV: R6(normV),
    dot: R6(dot),
    cross: [R6(cross[0]), R6(cross[1]), R6(cross[2])],
    crossNorm: R6(crossNorm),
    angleDeg: R6(angleDeg),
    projUonV: [R6(projUonV[0]), R6(projUonV[1]), R6(projUonV[2])],
    tripleScalar: R6(tripleScalar),
    coplanar: Math.abs(tripleScalar) < 1e-7,
  };
}

export interface ScalarField2DResult {
  valid: boolean;
  value: number;
  grad: [number, number];
  gradNorm: number;
  hessian: [[number, number], [number, number]];
  hessianDet: number;
  laplacian: number;
}

export function analyzeScalarField2D(
  exprRaw: string,
  x0: number,
  y0: number
): ScalarField2DResult {
  const fn = compileMathExpr(exprRaw);
  if (!fn || !Number.isFinite(x0) || !Number.isFinite(y0)) {
    return {
      valid: false,
      value: 0,
      grad: [0, 0],
      gradNorm: 0,
      hessian: [
        [0, 0],
        [0, 0],
      ],
      hessianDet: 0,
      laplacian: 0,
    };
  }
  const f = (x: number, y: number) => fn({x, y, t: 0});
  const h = 1e-4;
  const value = f(x0, y0);
  const fx = (f(x0 + h, y0) - f(x0 - h, y0)) / (2 * h);
  const fy = (f(x0, y0 + h) - f(x0, y0 - h)) / (2 * h);
  const fxx = (f(x0 + h, y0) - 2 * value + f(x0 - h, y0)) / (h * h);
  const fyy = (f(x0, y0 + h) - 2 * value + f(x0, y0 - h)) / (h * h);
  const fxy =
    (f(x0 + h, y0 + h) - f(x0 + h, y0 - h) - f(x0 - h, y0 + h) + f(x0 - h, y0 - h)) /
    (4 * h * h);

  return {
    valid: Number.isFinite(value),
    value: R6(value),
    grad: [R6(fx), R6(fy)],
    gradNorm: R6(Math.hypot(fx, fy)),
    hessian: [
      [R6(fxx), R6(fxy)],
      [R6(fxy), R6(fyy)],
    ],
    hessianDet: R6(fxx * fyy - fxy * fxy),
    laplacian: R6(fxx + fyy),
  };
}

// ============================================================================
// 10. Number Theory, Modular Arithmetic, CRT & RSA
// ============================================================================

export function primeFactorization(nIn: number): {p: number; exp: number}[] {
  let n = Math.floor(Math.abs(nIn));
  if (n < 2) return [];
  const res: {p: number; exp: number}[] = [];
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      let exp = 0;
      while (n % d === 0) {
        n = Math.floor(n / d);
        exp++;
      }
      res.push({p: d, exp});
    }
  }
  if (n > 1) res.push({p: n, exp: 1});
  return res;
}

export function eulerTotient(nIn: number): number {
  const n = Math.floor(Math.abs(nIn));
  if (n <= 0) return 0;
  let result = n;
  for (const {p} of primeFactorization(n)) {
    result = (result / p) * (p - 1);
  }
  return Math.round(result);
}

export function modPow(base: number, exp: number, mod: number): number {
  const m = Math.floor(Math.abs(mod));
  if (m <= 1) return 0;
  let b = ((Math.floor(base) % m) + m) % m;
  let e = Math.max(0, Math.floor(exp));
  let res = 1;
  while (e > 0) {
    if (e % 2 === 1) res = (res * b) % m;
    b = (b * b) % m;
    e = Math.floor(e / 2);
  }
  return res;
}

export interface ExtendedGcdResult {
  gcd: number;
  x: number;
  y: number;
  modInverse: number | null;
}

export function extendedGcd(aIn: number, bIn: number): ExtendedGcdResult {
  let oldR = Math.floor(aIn);
  let r = Math.floor(bIn);
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;

  while (r !== 0) {
    const q = Math.trunc(oldR / r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  if (oldR < 0) {
    oldR = -oldR;
    oldS = -oldS;
    oldT = -oldT;
  }
  const modBase = Math.abs(Math.floor(bIn));
  const modInverse =
    oldR === 1 && modBase > 1 ? ((oldS % modBase) + modBase) % modBase : null;
  return {gcd: oldR, x: oldS, y: oldT, modInverse};
}

export interface CrtResult {
  valid: boolean;
  x: number;
  modulus: number;
}

export function solveCrt2(a1: number, m1: number, a2: number, m2: number): CrtResult {
  const M1 = Math.abs(Math.floor(m1));
  const M2 = Math.abs(Math.floor(m2));
  if (M1 < 2 || M2 < 2) return {valid: false, x: 0, modulus: 0};
  const eg = extendedGcd(M1, M2);
  const diff = Math.floor(a2) - Math.floor(a1);
  if (diff % eg.gcd !== 0) return {valid: false, x: 0, modulus: 0};
  const lcmM = (M1 / eg.gcd) * M2;
  const k = ((diff / eg.gcd) * eg.x) % (M2 / eg.gcd);
  const x = ((Math.floor(a1) + M1 * k) % lcmM + lcmM) % lcmM;
  return {valid: true, x, modulus: lcmM};
}

export interface RsaDemoResult {
  valid: boolean;
  error?: string;
  n: number;
  phi: number;
  e: number;
  d: number;
  cipher: number;
  decrypted: number;
}

function isSmallPrime(p: number): boolean {
  if (p < 2 || !Number.isInteger(p)) return false;
  for (let d = 2; d * d <= p; d++) if (p % d === 0) return false;
  return true;
}

export function computeRsaDemo(p: number, q: number, e: number, msg: number): RsaDemoResult {
  if (!isSmallPrime(p) || !isSmallPrime(q) || p === q) {
    return {valid: false, error: 'p & q must be distinct primes', n: 0, phi: 0, e: 0, d: 0, cipher: 0, decrypted: 0};
  }
  const n = p * q;
  if (n <= 2) {
    return {valid: false, error: 'p*q too small', n, phi: 0, e: 0, d: 0, cipher: 0, decrypted: 0};
  }
  const phi = (p - 1) * (q - 1);
  const eg = extendedGcd(e, phi);
  if (eg.gcd !== 1 || eg.modInverse === null) {
    return {valid: false, error: 'gcd(e, φ(n)) must be 1', n, phi, e, d: 0, cipher: 0, decrypted: 0};
  }
  const d = eg.modInverse;
  const mClean = ((Math.floor(msg) % n) + n) % n;
  const cipher = modPow(mClean, e, n);
  const decrypted = modPow(cipher, d, n);
  return {valid: true, n, phi, e, d, cipher, decrypted};
}

// ============================================================================
// 11. Combinatorics & Probability Distributions (Binomial, Poisson, Normal)
// ============================================================================

export function nCr(n: number, r: number): number {
  const N = Math.floor(n);
  const R = Math.floor(r);
  if (R < 0 || R > N) return 0;
  const k = Math.min(R, N - R);
  let num = 1;
  for (let i = 1; i <= k; i++) {
    num = (num * (N - k + i)) / i;
  }
  return Math.round(num);
}

export function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(x: number, mu: number, sigma: number): number {
  if (sigma <= 0) return x >= mu ? 1 : 0;
  return 0.5 * (1 + erfApprox((x - mu) / (sigma * Math.SQRT2)));
}

export function normalPdf(x: number, mu: number, sigma: number): number {
  if (sigma <= 0) return 0;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function binomialExpansionLatex(a: number, b: number, n: number): string {
  const N = Math.max(0, Math.min(8, Math.round(n)));
  const terms: string[] = [];
  for (let k = 0; k <= N; k++) {
    const c = nCr(N, k) * Math.pow(a, N - k) * Math.pow(b, k);
    if (Math.abs(c) < 1e-10) continue;
    const absC = Math.abs(c);
    const xPow = N - k;
    const yPow = k;
    const vars =
      (xPow === 0 ? '' : xPow === 1 ? 'x' : `x^{${xPow}}`) +
      (yPow === 0 ? '' : yPow === 1 ? 'y' : `y^{${yPow}}`);
    const coefStr = vars && Math.abs(absC - 1) < 1e-9 ? '' : fmtNum(absC);
    const body = `${coefStr}${vars}`;
    if (terms.length === 0) terms.push(c < 0 ? `-${body}` : body);
    else terms.push(`${c < 0 ? '-' : '+'} ${body}`);
  }
  return terms.join(' ') || '0';
}

export interface ProbStatsResult {
  binomPmf: number;
  binomCdf: number;
  poissonPmf: number;
  poissonCdf: number;
  normalPdfVal: number;
  normalCdfVal: number;
  normalZ: number;
}

export function computeProbabilityDistributions(
  nTrial: number,
  pSucc: number,
  kTarget: number,
  lambda: number,
  mu: number,
  sigma: number,
  xNorm: number
): ProbStatsResult {
  const N = Math.max(1, Math.min(50, Math.round(nTrial)));
  const p = Math.max(0, Math.min(1, pSucc));
  const K = Math.max(0, Math.min(N, Math.round(kTarget)));

  const binomPmf = nCr(N, K) * Math.pow(p, K) * Math.pow(1 - p, N - K);
  let binomCdf = 0;
  for (let i = 0; i <= K; i++) {
    binomCdf += nCr(N, i) * Math.pow(p, i) * Math.pow(1 - p, N - i);
  }

  const lam = Math.max(0.01, lambda);
  const kPois = Math.max(0, Math.min(40, Math.round(kTarget)));
  const poisAt = (k: number) => (Math.exp(-lam) * Math.pow(lam, k)) / factorial(k);
  const poissonPmf = poisAt(kPois);
  let poissonCdf = 0;
  for (let i = 0; i <= kPois; i++) poissonCdf += poisAt(i);

  const sig = Math.max(1e-6, sigma);
  return {
    binomPmf: R6(binomPmf),
    binomCdf: R6(Math.min(1, binomCdf)),
    poissonPmf: R6(poissonPmf),
    poissonCdf: R6(Math.min(1, poissonCdf)),
    normalPdfVal: R6(normalPdf(xNorm, mu, sig)),
    normalCdfVal: R6(normalCdf(xNorm, mu, sig)),
    normalZ: R6((xNorm - mu) / sig),
  };
}

// ============================================================================
// 12. Discrete Fourier Transform (DFT) & Polynomial Least-Squares Regression
// ============================================================================

export interface DftBin {
  k: number;
  re: number;
  im: number;
  magnitude: number;
  phaseDeg: number;
}

export interface DftResult {
  N: number;
  bins: DftBin[];
  dominantBin: number;
  energyTime: number;
  energyFreq: number;
}

export function computeDFT(signal: number[]): DftResult {
  const N = signal.length;
  const bins: DftBin[] = [];
  let dominantBin = 0;
  let maxMag = -1;
  let energyTime = 0;
  let energyFreq = 0;

  for (const s of signal) energyTime += s * s;

  for (let k = 0; k < N; k++) {
    let re = 0;
    let im = 0;
    for (let n = 0; n < N; n++) {
      const angle = (-2 * Math.PI * k * n) / N;
      re += signal[n] * Math.cos(angle);
      im += signal[n] * Math.sin(angle);
    }
    const mag = Math.hypot(re, im);
    const phaseDeg = mag > 1e-8 ? (Math.atan2(im, re) * 180) / Math.PI : 0;
    energyFreq += mag * mag;
    if (k > 0 && mag > maxMag) {
      maxMag = mag;
      dominantBin = k;
    }
    bins.push({
      k,
      re: R6(re),
      im: R6(im),
      magnitude: R6(mag),
      phaseDeg: R6(phaseDeg),
    });
  }

  return {
    N,
    bins,
    dominantBin,
    energyTime: R6(energyTime),
    energyFreq: R6(energyFreq / Math.max(1, N)),
  };
}

export interface PolyRegressionResult {
  valid: boolean;
  coefsDesc: number[];
  rSquared: number;
  rmse: number;
  samples: {x: number; y: number}[];
}

export function computePolyRegression(
  points: {x: number; y: number}[],
  degreeIn: number
): PolyRegressionResult {
  if (points.length < 2) {
    return {valid: false, coefsDesc: [], rSquared: 0, rmse: 0, samples: []};
  }
  const d = Math.max(1, Math.min(points.length - 1, Math.min(5, Math.round(degreeIn))));
  const m = d + 1;

  // Normal equations (V^T V) a = V^T y (ascending order a0 + a1 x + ... + ad x^d)
  const XtX: number[][] = Array.from({length: m}, () => new Array(m).fill(0));
  const Xty: number[] = new Array(m).fill(0);

  for (const pt of points) {
    const pows = new Array(2 * d + 1).fill(1);
    for (let p = 1; p < pows.length; p++) pows[p] = pows[p - 1] * pt.x;
    for (let i = 0; i < m; i++) {
      Xty[i] += pows[i] * pt.y;
      for (let j = 0; j < m; j++) {
        XtX[i][j] += pows[i + j];
      }
    }
  }

  const asc = solveLinearSystemRaw(XtX, Xty);
  if (!asc) {
    return {valid: false, coefsDesc: [], rSquared: 0, rmse: 0, samples: []};
  }
  const coefsDesc = [...asc].reverse().map(R6);

  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  let ssTot = 0;
  let ssRes = 0;
  for (const pt of points) {
    const pred = evalPoly(coefsDesc, pt.x);
    ssTot += (pt.y - meanY) * (pt.y - meanY);
    ssRes += (pt.y - pred) * (pt.y - pred);
  }
  const rSquared = ssTot > 1e-12 ? 1 - ssRes / ssTot : 1;
  const rmse = Math.sqrt(ssRes / points.length);

  const minX = Math.min(...points.map((p) => p.x));
  const maxX = Math.max(...points.map((p) => p.x));
  const pad = Math.max(0.5, (maxX - minX) * 0.12);
  const samples: {x: number; y: number}[] = [];
  for (let i = 0; i <= 50; i++) {
    const x = minX - pad + ((maxX - minX + 2 * pad) * i) / 50;
    samples.push({x, y: evalPoly(coefsDesc, x)});
  }

  return {
    valid: true,
    coefsDesc,
    rSquared: R6(rSquared),
    rmse: R6(rmse),
    samples,
  };
}

export {intGcd};
