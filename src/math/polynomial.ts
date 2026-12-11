export interface RuffiniStepLog {
  r: number;
  coefs: number[];
  products: (number | null)[];
  sums: number[];
  quotient: number[];
  remainder: number;
}

export interface ComplexRoot {
  re: number;
  im: number;
}

export interface GroupedRealRoot {
  v: number;
  m: number;
}

export interface GroupedComplexRoot {
  re: number;
  im: number;
  m: number;
}

export interface CriticalPoint {
  x: number;
  y: number;
  kind: 'min' | 'max' | 'inflection';
}

export interface DescartesResult {
  posChanges: number;
  negChanges: number;
  posPossible: number[];
  negPossible: number[];
}

export interface VietaResult {
  sumOfRoots: number;
  productOfRoots: number;
}

export interface PolynomialAnalysis {
  coefs: number[];
  steps: RuffiniStepLog[];
  rational: number[];
  irrational: number[];
  complex: ComplexRoot[];
  factorizationLatex: string;
  factorizationText: string;
  remainderPoly: number[];
  degree: number;
  criticalPoints: CriticalPoint[];
  firstDerivative: number[];
  secondDerivative: number[];
  integralCoefs: number[];
  descartes: DescartesResult;
  cauchyBound: number;
  vieta: VietaResult;
  parity: 'even' | 'odd' | 'neither';
  yIntercept: number;
}

export interface LongDivisionStep {
  termCoef: number;
  termDeg: number;
  workingDividend: number[];
  subtrahend: number[];
  remainderAfter: number[];
}

export interface LongDivisionResult {
  quotient: number[];
  remainder: number[];
  steps: LongDivisionStep[];
}

export interface HornerEvalStep {
  index: number;
  coef: number;
  prevAcc: number | null;
  product: number | null;
  acc: number;
}

export interface HornerEvalResult {
  value: number;
  nestedLatex: string;
  steps: HornerEvalStep[];
  multiplications: number;
}

export interface HornerDivisionResult {
  dividend: number[];
  divisor: number[];
  leadDivisor: number;
  negTail: number[];
  qLen: number;
  columnSums: number[];
  distributedRows: (number | null)[][];
  quotient: number[];
  remainder: number[];
  isExact: boolean;
}

export interface EuclideanStep {
  step: number;
  dividend: number[];
  divisor: number[];
  quotient: number[];
  remainder: number[];
}

export interface GcdLcmResult {
  gcd: number[];
  lcm: number[];
  steps: EuclideanStep[];
  coprime: boolean;
}

export interface SquareFreeResult {
  gcdDeriv: number[];
  squareFreePart: number[];
  hasRepeatedRoots: boolean;
  steps: EuclideanStep[];
}

export interface TaylorShiftPass {
  power: number;
  coefs: number[];
  products: (number | null)[];
  sums: number[];
  remainder: number;
}

export interface TaylorExpansionResult {
  center: number;
  coeffsAsc: number[];
  passes: TaylorShiftPass[];
  shiftedLatex: string;
  linearApproxLatex: string;
  quadApproxLatex: string;
}

export interface BisectionIteration {
  iter: number;
  a: number;
  b: number;
  mid: number;
  fa: number;
  fb: number;
  fmid: number;
  width: number;
}

export interface BisectionResult {
  validBracket: boolean;
  fa: number;
  fb: number;
  rootApprox: number | null;
  iterations: BisectionIteration[];
}

export const R6 = (n: number): number => Math.round(n * 1e6) / 1e6;

export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  const rounded = R6(n);
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  if (Math.abs(clean) < 1e-9) return '0';
  if (Number.isInteger(clean)) return String(clean);
  return String(Math.round(clean * 1000) / 1000);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function toFractionLatex(val: number): string {
  if (!Number.isFinite(val)) return '\\infty';
  if (Math.abs(val) < 1e-9) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-7) return String(Math.round(val));
  for (let q = 2; q <= 36; q++) {
    const p = Math.round(val * q);
    if (Math.abs(val - p / q) < 1e-7) {
      const g = gcd(p, q);
      const sp = p / g;
      const sq = q / g;
      if (sq === 1) return String(sp);
      return sp < 0 ? `-\\frac{${Math.abs(sp)}}{${sq}}` : `\\frac{${sp}}{${sq}}`;
    }
  }
  return fmtNum(val);
}

export function toFractionText(val: number): string {
  if (!Number.isFinite(val)) return '∞';
  if (Math.abs(val) < 1e-9) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-7) return String(Math.round(val));
  for (let q = 2; q <= 36; q++) {
    const p = Math.round(val * q);
    if (Math.abs(val - p / q) < 1e-7) {
      const g = gcd(p, q);
      const sp = p / g;
      const sq = q / g;
      if (sq === 1) return String(sp);
      return `${sp}/${sq}`;
    }
  }
  return fmtNum(val);
}

function parseSingleNumber(token: string): number {
  const cleaned = token.trim().replace(',', '.');
  if (!cleaned) return NaN;
  if (cleaned.includes('/')) {
    const parts = cleaned.split('/');
    if (parts.length !== 2) return NaN;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return NaN;
    return num / den;
  }
  return Number(cleaned);
}

const SUP_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

export interface ParsedPolynomial {
  coefs: number[];
  mode: 'coefficients' | 'expression';
  valid: boolean;
}

export function parsePolynomialInput(raw: string, allowConstant = false): ParsedPolynomial {
  const trimmed = raw.trim();
  if (!trimmed) return {coefs: [], mode: 'coefficients', valid: false};

  const normalized = trimmed
    .replace(/[−–—]/g, '-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + m.split('').map((c) => SUP_MAP[c] || c).join(''))
    .replace(/\*/g, '');

  if (/[xX]/.test(normalized)) {
    const compact = normalized.replace(/\s+/g, '').replace(/X/g, 'x');
    if (!/^[+-]?([0-9./]*x(\^[0-9]+)?|[0-9./]+)([+-]([0-9./]*x(\^[0-9]+)?|[0-9./]+))*$/.test(compact)) {
      return {coefs: [], mode: 'expression', valid: false};
    }
    const termMatches = compact.match(/[+-]?[^+-]+/g);
    if (!termMatches || termMatches.length === 0) {
      return {coefs: [], mode: 'expression', valid: false};
    }

    const degreeMap = new Map<number, number>();
    let maxDeg = 0;

    for (const term of termMatches) {
      let deg = 0;
      let coef = 0;
      if (term.includes('x')) {
        const [cPart, pPart] = term.split('x');
        if (cPart === '' || cPart === '+') coef = 1;
        else if (cPart === '-') coef = -1;
        else coef = parseSingleNumber(cPart);

        if (!pPart) deg = 1;
        else if (pPart.startsWith('^')) deg = Number(pPart.slice(1));
        else return {coefs: [], mode: 'expression', valid: false};
      } else {
        coef = parseSingleNumber(term);
        deg = 0;
      }

      if (!Number.isFinite(coef) || !Number.isInteger(deg) || deg < 0 || deg > 20) {
        return {coefs: [], mode: 'expression', valid: false};
      }
      if (deg > maxDeg) maxDeg = deg;
      degreeMap.set(deg, (degreeMap.get(deg) ?? 0) + coef);
    }

    if (!allowConstant && maxDeg < 1) {
      return {coefs: [], mode: 'expression', valid: false};
    }
    const coefs: number[] = [];
    for (let d = maxDeg; d >= 0; d--) {
      coefs.push(degreeMap.get(d) ?? 0);
    }
    return {coefs, mode: 'expression', valid: allowConstant ? coefs.length >= 1 : coefs.length >= 2};
  }

  const tokens = normalized.split(/[\s,;]+/).filter((x) => x !== '');
  const coefs = tokens.map(parseSingleNumber);
  const minLen = allowConstant ? 1 : 2;
  const valid = coefs.length >= minLen && coefs.every((n) => Number.isFinite(n));
  return {coefs: valid ? coefs : [], mode: 'coefficients', valid};
}

export function trimLeadingZeros(c: number[]): number[] {
  const out = c.slice();
  while (out.length > 1 && Math.abs(out[0]) < 1e-9) out.shift();
  return out;
}

export function polyToLatex(c: number[]): string {
  const d = c.length - 1;
  const out: string[] = [];
  c.forEach((co, i) => {
    if (Math.abs(co) < 1e-9) return;
    const p = d - i;
    const absCo = Math.abs(co);
    const numStr = Math.abs(absCo - 1) < 1e-9 && p !== 0 ? '' : toFractionLatex(absCo);
    let term = numStr;
    if (p > 1) term += `x^{${p}}`;
    else if (p === 1) term += 'x';

    const sign = co < 0 ? ' - ' : out.length ? ' + ' : '';
    if (out.length === 0 && co < 0) out.push(`-${term}`);
    else out.push(`${sign}${term}`);
  });
  return out.length ? out.join('').trim() : '0';
}

export function polyToText(c: number[]): string {
  const d = c.length - 1;
  const out: string[] = [];
  c.forEach((co, i) => {
    if (Math.abs(co) < 1e-9) return;
    const p = d - i;
    const absCo = Math.abs(co);
    const numStr = Math.abs(absCo - 1) < 1e-9 && p !== 0 ? '' : toFractionText(absCo);
    let term = numStr;
    if (p > 1) term += `x^${p}`;
    else if (p === 1) term += 'x';

    const sign = co < 0 ? ' - ' : out.length ? ' + ' : '';
    if (out.length === 0 && co < 0) out.push(`-${term}`);
    else out.push(`${sign}${term}`);
  });
  return out.length ? out.join('').trim() : '0';
}

export function ruffiniStep(coefs: number[], r: number) {
  const sums = [coefs[0]];
  const products: (number | null)[] = [null];
  for (let i = 1; i < coefs.length; i++) {
    const p = sums[i - 1] * r;
    products.push(p);
    sums.push(coefs[i] + p);
  }
  return {
    quotient: sums.slice(0, -1),
    remainder: sums[sums.length - 1],
    products,
    sums,
  };
}

export function evalPoly(c: number[], x: number): number {
  let y = 0;
  for (const co of c) y = y * x + co;
  return y;
}

export function derivative(c: number[]): number[] {
  if (c.length <= 1) return [0];
  const d = c.length - 1;
  return c.slice(0, -1).map((co, i) => R6(co * (d - i)));
}

export function integratePolynomial(c: number[]): number[] {
  const d = c.length - 1;
  const out = c.map((co, i) => R6(co / (d - i + 1)));
  out.push(0); // integration constant placeholder C = 0
  return out;
}

export function definiteIntegral(c: number[], a: number, b: number): number {
  const antideriv = integratePolynomial(c);
  return R6(evalPoly(antideriv, b) - evalPoly(antideriv, a));
}

export function addPolynomials(a: number[], b: number[]): number[] {
  const len = Math.max(a.length, b.length);
  const pa = [...new Array(len - a.length).fill(0), ...a];
  const pb = [...new Array(len - b.length).fill(0), ...b];
  return trimLeadingZeros(pa.map((v, i) => R6(v + pb[i])));
}

export function subPolynomials(a: number[], b: number[]): number[] {
  const len = Math.max(a.length, b.length);
  const pa = [...new Array(len - a.length).fill(0), ...a];
  const pb = [...new Array(len - b.length).fill(0), ...b];
  return trimLeadingZeros(pa.map((v, i) => R6(v - pb[i])));
}

export function mulPolynomials(a: number[], b: number[]): number[] {
  const res = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      res[i + j] += a[i] * b[j];
    }
  }
  return trimLeadingZeros(res.map(R6));
}

export function composePolynomials(p: number[], q: number[]): number[] {
  let acc = [0];
  for (const coef of p) {
    acc = addPolynomials(mulPolynomials(acc, q), [coef]);
  }
  return trimLeadingZeros(acc);
}

export function polynomialLongDivision(dividendIn: number[], divisorIn: number[]): LongDivisionResult {
  const dividend = trimLeadingZeros(dividendIn);
  const divisor = trimLeadingZeros(divisorIn);
  if (divisor.length === 0 || Math.abs(divisor[0]) < 1e-9) {
    return {quotient: [0], remainder: dividend, steps: []};
  }
  if (dividend.length < divisor.length) {
    return {quotient: [0], remainder: dividend, steps: []};
  }

  const degDiff = dividend.length - divisor.length;
  const quotient = new Array(degDiff + 1).fill(0);
  const work = dividend.slice();
  const steps: LongDivisionStep[] = [];

  for (let i = 0; i <= degDiff; i++) {
    const lead = work[i];
    const qCoef = R6(lead / divisor[0]);
    quotient[i] = qCoef;
    if (Math.abs(qCoef) < 1e-9) continue;

    const workingDividend = trimLeadingZeros(work.slice(i));
    const subtrahend = new Array(work.length).fill(0);
    for (let j = 0; j < divisor.length; j++) {
      subtrahend[i + j] = R6(qCoef * divisor[j]);
      work[i + j] = R6(work[i + j] - subtrahend[i + j]);
    }
    steps.push({
      termCoef: qCoef,
      termDeg: degDiff - i,
      workingDividend,
      subtrahend: subtrahend.slice(i),
      remainderAfter: trimLeadingZeros(work.slice(i + 1)),
    });
  }

  return {
    quotient: trimLeadingZeros(quotient),
    remainder: trimLeadingZeros(work),
    steps,
  };
}

export function hornerEvaluate(coefsIn: number[], x0: number): HornerEvalResult {
  const coefs = trimLeadingZeros(coefsIn);
  const steps: HornerEvalStep[] = [];
  if (coefs.length === 0) {
    return {value: 0, nestedLatex: '0', steps: [], multiplications: 0};
  }

  let acc = coefs[0];
  steps.push({index: 0, coef: coefs[0], prevAcc: null, product: null, acc: R6(acc)});

  for (let i = 1; i < coefs.length; i++) {
    const prevAcc = R6(acc);
    const product = R6(prevAcc * x0);
    acc = R6(product + coefs[i]);
    steps.push({index: i, coef: coefs[i], prevAcc, product, acc});
  }

  // Build nested algebraic form: ((a_n x + a_{n-1})x + a_{n-2})x + ... + a_0
  let nestedLatex = toFractionLatex(coefs[0]);
  for (let i = 1; i < coefs.length; i++) {
    const c = coefs[i];
    const op = c >= 0 ? `+ ${toFractionLatex(c)}` : `- ${toFractionLatex(Math.abs(c))}`;
    if (i === 1) {
      const lead = Math.abs(coefs[0] - 1) < 1e-9 ? '' : Math.abs(coefs[0] + 1) < 1e-9 ? '-' : toFractionLatex(coefs[0]);
      nestedLatex = `${lead}x ${op}`;
    } else {
      nestedLatex = `(${nestedLatex})x ${op}`;
    }
  }

  return {
    value: R6(acc),
    nestedLatex,
    steps,
    multiplications: Math.max(0, coefs.length - 1),
  };
}

export function hornerGeneralDivision(dividendIn: number[], divisorIn: number[]): HornerDivisionResult {
  const dividend = trimLeadingZeros(dividendIn);
  const divisor = trimLeadingZeros(divisorIn);
  const leadDivisor = divisor[0] || 1;
  const negTail = divisor.slice(1).map((c) => R6(-c));

  if (divisor.length === 0 || Math.abs(divisor[0]) < 1e-9 || dividend.length < divisor.length) {
    return {
      dividend,
      divisor,
      leadDivisor,
      negTail,
      qLen: 0,
      columnSums: dividend.slice(),
      distributedRows: [],
      quotient: [0],
      remainder: dividend,
      isExact: dividend.every((c) => Math.abs(c) < 1e-8),
    };
  }

  const n = dividend.length;
  const m = divisor.length - 1; // degree of divisor
  const qLen = n - m; // number of quotient terms
  const distributedRows: (number | null)[][] = Array.from({length: qLen}, () =>
    new Array(n).fill(null)
  );
  const columnSums: number[] = new Array(n).fill(0);
  const rawQuotient: number[] = new Array(qLen).fill(0);

  for (let col = 0; col < qLen; col++) {
    let sum = dividend[col];
    for (let r = 0; r < col; r++) {
      const v = distributedRows[r][col];
      if (v !== null) sum += v;
    }
    sum = R6(sum);
    columnSums[col] = sum;
    const qVal = R6(sum / leadDivisor);
    rawQuotient[col] = qVal;

    for (let k = 0; k < negTail.length; k++) {
      const targetCol = col + 1 + k;
      if (targetCol < n) {
        distributedRows[col][targetCol] = R6(qVal * negTail[k]);
      }
    }
  }

  const rawRemainder: number[] = [];
  for (let col = qLen; col < n; col++) {
    let sum = dividend[col];
    for (let r = 0; r < qLen; r++) {
      const v = distributedRows[r][col];
      if (v !== null) sum += v;
    }
    sum = R6(sum);
    columnSums[col] = sum;
    rawRemainder.push(sum);
  }

  const quotient = trimLeadingZeros(rawQuotient);
  const remainder = rawRemainder.length > 0 ? trimLeadingZeros(rawRemainder) : [0];
  const isExact = remainder.every((c) => Math.abs(c) < 1e-8);

  return {
    dividend,
    divisor,
    leadDivisor,
    negTail,
    qLen,
    columnSums,
    distributedRows,
    quotient,
    remainder,
    isExact,
  };
}

export function descartesSignRule(c: number[]): DescartesResult {
  const countChanges = (arr: number[]) => {
    const nonZero = arr.filter((v) => Math.abs(v) > 1e-9);
    let changes = 0;
    for (let i = 1; i < nonZero.length; i++) {
      if (nonZero[i] * nonZero[i - 1] < 0) changes++;
    }
    return changes;
  };

  const posChanges = countChanges(c);
  const d = c.length - 1;
  const negCoefs = c.map((co, i) => ((d - i) % 2 === 1 ? -co : co));
  const negChanges = countChanges(negCoefs);

  const possibleList = (n: number) => {
    const res: number[] = [];
    for (let k = n; k >= 0; k -= 2) res.push(k);
    return res;
  };

  return {
    posChanges,
    negChanges,
    posPossible: possibleList(posChanges),
    negPossible: possibleList(negChanges),
  };
}

export function cauchyBound(c: number[]): number {
  const an = Math.abs(c[0]);
  if (an < 1e-9) return 1;
  const maxOther = Math.max(...c.slice(1).map(Math.abs), 0);
  return R6(1 + maxOther / an);
}

export function vietasFormulas(c: number[]): VietaResult {
  const d = c.length - 1;
  const an = c[0];
  const sumOfRoots = R6(-c[1] / an);
  const productOfRoots = R6((d % 2 === 0 ? 1 : -1) * (c[c.length - 1] / an));
  return {sumOfRoots, productOfRoots};
}

export function parityOfPolynomial(c: number[]): 'even' | 'odd' | 'neither' {
  const d = c.length - 1;
  let hasEven = false;
  let hasOdd = false;
  c.forEach((co, i) => {
    if (Math.abs(co) < 1e-9) return;
    const p = d - i;
    if (p % 2 === 0) hasEven = true;
    else hasOdd = true;
  });
  if (hasEven && !hasOdd) return 'even';
  if (hasOdd && !hasEven) return 'odd';
  return 'neither';
}

export function makeMonic(cIn: number[]): number[] {
  const c = trimLeadingZeros(cIn);
  if (c.length === 0 || Math.abs(c[0]) < 1e-9) return [0];
  const lead = c[0];
  return c.map((v) => R6(v / lead));
}

export function polynomialGcdLcm(pIn: number[], qIn: number[]): GcdLcmResult {
  let a = trimLeadingZeros(pIn);
  let b = trimLeadingZeros(qIn);
  const steps: EuclideanStep[] = [];

  if (a.every((v) => Math.abs(v) < 1e-9) && b.every((v) => Math.abs(v) < 1e-9)) {
    return {gcd: [0], lcm: [0], steps: [], coprime: false};
  }
  if (b.every((v) => Math.abs(v) < 1e-9)) {
    const g = makeMonic(a);
    return {gcd: g, lcm: [0], steps: [], coprime: g.length === 1};
  }

  let iter = 0;
  while (!b.every((v) => Math.abs(v) < 1e-6) && iter++ < 20) {
    const div = polynomialLongDivision(a, b);
    const cleanRem = div.remainder.every((v) => Math.abs(v) < 1e-6) ? [0] : trimLeadingZeros(div.remainder);
    steps.push({
      step: iter,
      dividend: a,
      divisor: b,
      quotient: div.quotient,
      remainder: cleanRem,
    });
    a = b;
    b = cleanRem;
  }

  const gcdPoly = makeMonic(a);
  const prod = mulPolynomials(trimLeadingZeros(pIn), trimLeadingZeros(qIn));
  const lcmRaw = gcdPoly.length === 1 ? prod : polynomialLongDivision(prod, gcdPoly).quotient;
  const lcmPoly = makeMonic(lcmRaw);

  return {
    gcd: gcdPoly,
    lcm: lcmPoly,
    steps,
    coprime: gcdPoly.length === 1,
  };
}

export function squareFreeTest(pIn: number[]): SquareFreeResult {
  const p = trimLeadingZeros(pIn);
  const dp = derivative(p);
  const res = polynomialGcdLcm(p, dp);
  const sqFree =
    res.gcd.length === 1
      ? makeMonic(p)
      : makeMonic(polynomialLongDivision(p, res.gcd).quotient);
  return {
    gcdDeriv: res.gcd,
    squareFreePart: sqFree,
    hasRepeatedRoots: res.gcd.length > 1,
    steps: res.steps,
  };
}

function formatShiftedBasisLatex(a: number, power: number): string {
  if (power === 0) return '';
  if (Math.abs(a) < 1e-9) return power === 1 ? 'x' : `x^{${power}}`;
  const inner = a > 0 ? `(x - ${toFractionLatex(a)})` : `(x + ${toFractionLatex(Math.abs(a))})`;
  return power === 1 ? inner : `${inner}^{${power}}`;
}

function formatShiftedPolyLatex(coeffsAsc: number[], a: number): string {
  const parts: string[] = [];
  for (let k = coeffsAsc.length - 1; k >= 0; k--) {
    const ck = coeffsAsc[k];
    if (Math.abs(ck) < 1e-8) continue;
    const absCk = Math.abs(ck);
    const basis = formatShiftedBasisLatex(a, k);
    const mag = k > 0 && Math.abs(absCk - 1) < 1e-8 ? '' : toFractionLatex(absCk);
    const term = `${mag}${basis}`;
    if (parts.length === 0) {
      parts.push(ck < 0 ? `-${term}` : term);
    } else {
      parts.push(ck < 0 ? ` - ${term}` : ` + ${term}`);
    }
  }
  return parts.length ? parts.join('') : '0';
}

export function polynomialTaylorShift(coefsIn: number[], a: number): TaylorExpansionResult {
  let work = trimLeadingZeros(coefsIn);
  const coeffsAsc: number[] = [];
  const passes: TaylorShiftPass[] = [];
  let power = 0;

  while (work.length > 1) {
    const rf = ruffiniStep(work, a);
    const rem = R6(rf.remainder);
    coeffsAsc.push(rem);
    passes.push({
      power,
      coefs: work.slice(),
      products: rf.products,
      sums: rf.sums.map(R6),
      remainder: rem,
    });
    work = rf.quotient.map(R6);
    power++;
  }
  if (work.length === 1) {
    coeffsAsc.push(R6(work[0]));
  }

  return {
    center: a,
    coeffsAsc,
    passes,
    shiftedLatex: formatShiftedPolyLatex(coeffsAsc, a),
    linearApproxLatex: formatShiftedPolyLatex(coeffsAsc.slice(0, 2), a),
    quadApproxLatex: formatShiftedPolyLatex(coeffsAsc.slice(0, 3), a),
  };
}

export function bolzanoBisection(
  coefsIn: number[],
  aIn: number,
  bIn: number,
  maxIter = 14
): BisectionResult {
  const coefs = trimLeadingZeros(coefsIn);
  let a = Math.min(aIn, bIn);
  let b = Math.max(aIn, bIn);
  let fa = R6(evalPoly(coefs, a));
  let fb = R6(evalPoly(coefs, b));

  if (Math.abs(fa) < 1e-9) {
    return {validBracket: true, fa, fb, rootApprox: R6(a), iterations: []};
  }
  if (Math.abs(fb) < 1e-9) {
    return {validBracket: true, fa, fb, rootApprox: R6(b), iterations: []};
  }
  if (fa * fb > 0) {
    return {validBracket: false, fa, fb, rootApprox: null, iterations: []};
  }

  const iterations: BisectionIteration[] = [];
  let mid = (a + b) / 2;
  for (let i = 1; i <= maxIter; i++) {
    mid = (a + b) / 2;
    const fmid = R6(evalPoly(coefs, mid));
    const width = R6(b - a);
    iterations.push({
      iter: i,
      a: R6(a),
      b: R6(b),
      mid: R6(mid),
      fa: R6(fa),
      fb: R6(fb),
      fmid,
      width,
    });
    if (Math.abs(fmid) < 1e-8) break;
    if (fa * fmid < 0) {
      b = mid;
      fb = fmid;
    } else {
      a = mid;
      fa = fmid;
    }
  }

  return {
    validBracket: true,
    fa: R6(evalPoly(coefs, Math.min(aIn, bIn))),
    fb: R6(evalPoly(coefs, Math.max(aIn, bIn))),
    rootApprox: R6(mid),
    iterations,
  };
}

export function lagrangeInterpolation(points: {x: number; y: number}[]): number[] | null {
  if (points.length < 2) return null;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (Math.abs(points[i].x - points[j].x) < 1e-9) return null;
    }
  }
  let total = [0];
  for (let i = 0; i < points.length; i++) {
    let basis = [points[i].y];
    let denom = 1;
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      basis = mulPolynomials(basis, [1, -points[j].x]);
      denom *= points[i].x - points[j].x;
    }
    const scaled = basis.map((v) => v / denom);
    total = addPolynomials(total, scaled);
  }
  return total.map(R6);
}

export function divisors(n: number): number[] {
  const val = Math.abs(Math.round(n));
  if (val === 0) return [1];
  const small: number[] = [];
  const large: number[] = [];
  const limit = Math.floor(Math.sqrt(val));
  for (let i = 1; i <= limit; i++) {
    if (val % i === 0) {
      small.push(i);
      if (i !== val / i) large.unshift(val / i);
    }
  }
  return [...small, ...large];
}

export function groupRealRoots(arr: number[]): GroupedRealRoot[] {
  const out: GroupedRealRoot[] = [];
  arr.forEach((v) => {
    const g = out.find((o) => Math.abs(o.v - v) < 1e-4);
    if (g) g.m++;
    else out.push({v, m: 1});
  });
  return out;
}

export function groupComplexRoots(arr: ComplexRoot[]): GroupedComplexRoot[] {
  const out: GroupedComplexRoot[] = [];
  arr.forEach((c) => {
    const g = out.find((o) => Math.abs(o.re - c.re) < 1e-4 && Math.abs(o.im - c.im) < 1e-4);
    if (g) g.m++;
    else out.push({re: c.re, im: c.im, m: 1});
  });
  return out;
}

function findRealRootNumeric(c: number[]): number | null {
  const d = derivative(c);
  for (let x = -60; x <= 60; x += 0.25) {
    const y1 = evalPoly(c, x);
    if (Math.abs(y1) < 1e-9) return x;
    const y2 = evalPoly(c, x + 0.25);
    if (y1 * y2 < 0) {
      let lo = x;
      let hi = x + 0.25;
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        const ym = evalPoly(c, mid);
        if (evalPoly(c, lo) * ym <= 0) hi = mid;
        else lo = mid;
      }
      let root = (lo + hi) / 2;
      for (let i = 0; i < 20; i++) {
        const dv = evalPoly(d, root);
        if (Math.abs(dv) < 1e-10) break;
        const nx = root - evalPoly(c, root) / dv;
        if (Math.abs(nx - root) < 1e-12) {
          root = nx;
          break;
        }
        root = nx;
      }
      return root;
    }
  }
  return null;
}

function formatLinearFactorLatex(r: number, m: number): string {
  if (Math.abs(r) < 1e-9) return m > 1 ? `x^{${m}}` : 'x';
  const sign = r > 0 ? '-' : '+';
  const val = toFractionLatex(Math.abs(r));
  const base = `(x ${sign} ${val})`;
  return m > 1 ? `${base}^{${m}}` : base;
}

function formatLinearFactorText(r: number, m: number): string {
  if (Math.abs(r) < 1e-9) return m > 1 ? `x^${m}` : 'x';
  const sign = r > 0 ? '-' : '+';
  const val = toFractionText(Math.abs(r));
  const base = `(x ${sign} ${val})`;
  return m > 1 ? `${base}^${m}` : base;
}

export function findCriticalPoints(coefs: number[]): CriticalPoint[] {
  if (coefs.length < 3) return [];
  const d1 = derivative(coefs);
  const d2 = derivative(d1);
  const pts: CriticalPoint[] = [];

  let work = d1.slice();
  let guard = 0;
  while (work.length > 1 && guard++ < 12) {
    let root: number | null = null;
    if (work.length === 2) {
      root = -work[1] / work[0];
    } else if (work.length === 3) {
      const [a, b, c] = work;
      const disc = b * b - 4 * a * c;
      if (disc < 0) break;
      root = (-b + Math.sqrt(disc)) / (2 * a);
    } else {
      root = findRealRootNumeric(work);
    }
    if (root === null || !Number.isFinite(root)) break;
    if (!pts.some((p) => Math.abs(p.x - root!) < 1e-4)) {
      const secondDeriv = evalPoly(d2, root);
      const kind: CriticalPoint['kind'] =
        secondDeriv > 1e-6 ? 'min' : secondDeriv < -1e-6 ? 'max' : 'inflection';
      pts.push({x: R6(root), y: R6(evalPoly(coefs, root)), kind});
    }
    work = ruffiniStep(work, root).quotient;
  }
  return pts.sort((a, b) => a.x - b.x);
}

export function analyzePolynomial(coefsIn: number[]): PolynomialAnalysis {
  const coefs = coefsIn.slice();
  const steps: RuffiniStepLog[] = [];
  const rational: number[] = [];
  let work = coefs.slice();
  const allInt = coefs.every((n) => Number.isInteger(n));

  let guard = 0;
  while (work.length > 1 && guard++ < 50) {
    const a0 = work[work.length - 1];

    if (Math.abs(a0) < 1e-9) {
      rational.push(0);
      const rf = ruffiniStep(work, 0);
      steps.push({r: 0, coefs: work.slice(), ...rf});
      work = rf.quotient;
      continue;
    }

    let found: number | null = null;
    if (allInt || work.every((v) => Math.abs(v - Math.round(v)) < 1e-6)) {
      const intWork = work.map((v) => Math.round(v));
      const ps = divisors(intWork[intWork.length - 1]);
      const qs = divisors(intWork[0]);
      const cands: number[] = [];
      for (const p of ps) {
        for (const q of qs) {
          cands.push(p / q, -p / q);
        }
      }
      cands.sort((a, b) => {
        const aInt = Number.isInteger(a) ? 0 : 1;
        const bInt = Number.isInteger(b) ? 0 : 1;
        if (aInt !== bInt) return aInt - bInt;
        return Math.abs(a) - Math.abs(b);
      });
      for (const c of cands) {
        if (Math.abs(evalPoly(work, c)) < 1e-7) {
          found = c;
          break;
        }
      }
    }

    if (found === null) {
      for (let c = -25; c <= 25; c++) {
        if (Math.abs(evalPoly(work, c)) < 1e-7) {
          found = c;
          break;
        }
      }
    }

    if (found === null) break;
    rational.push(found);
    const rf = ruffiniStep(work, found);
    steps.push({r: found, coefs: work.slice(), ...rf});
    work = rf.quotient;
  }

  const irrational: number[] = [];
  const complex: ComplexRoot[] = [];
  const quadIrrFactorsLatex: string[] = [];
  const quadIrrFactorsText: string[] = [];

  const handleQuad = (q: number[]) => {
    const [a, b, c] = q;
    const disc = b * b - 4 * a * c;
    if (disc >= -1e-9) {
      const safeDisc = Math.max(0, disc);
      const s = Math.sqrt(safeDisc);
      const r1 = (-b + s) / (2 * a);
      const r2 = (-b - s) / (2 * a);
      const isR1IntOrFrac = toFractionText(r1).includes('/') || Number.isInteger(R6(r1));
      if (allInt && Math.abs(Math.sqrt(safeDisc) - Math.round(Math.sqrt(safeDisc))) < 1e-7 && isR1IntOrFrac) {
        rational.push(r1, r2);
      } else {
        irrational.push(R6(r1), R6(r2));
      }
    } else {
      const re = R6(-b / (2 * a));
      const im = R6(Math.sqrt(-disc) / (2 * a));
      complex.push({re, im: Math.abs(im)}, {re, im: -Math.abs(im)});
      const bb = b / a;
      const cc = c / a;
      let fLatex = '(x^{2}';
      let fText = '(x^2';
      if (Math.abs(bb) > 1e-7) {
        const sgn = bb > 0 ? ' + ' : ' - ';
        const mag = Math.abs(Math.abs(bb) - 1) < 1e-7 ? '' : toFractionLatex(Math.abs(bb));
        const magTxt = Math.abs(Math.abs(bb) - 1) < 1e-7 ? '' : toFractionText(Math.abs(bb));
        fLatex += `${sgn}${mag}x`;
        fText += `${sgn}${magTxt}x`;
      }
      if (Math.abs(cc) > 1e-7) {
        const sgn = cc > 0 ? ' + ' : ' - ';
        fLatex += `${sgn}${toFractionLatex(Math.abs(cc))}`;
        fText += `${sgn}${toFractionText(Math.abs(cc))}`;
      }
      quadIrrFactorsLatex.push(`${fLatex})`);
      quadIrrFactorsText.push(`${fText})`);
    }
  };

  let leftover = work.slice();
  if (leftover.length === 3) {
    handleQuad(leftover);
    leftover = [leftover[0]];
  } else if (leftover.length > 3) {
    let poly = leftover.slice();
    let g2 = 0;
    while (poly.length > 3 && g2++ < 40) {
      const root = findRealRootNumeric(poly);
      if (root === null) break;
      irrational.push(R6(root));
      poly = ruffiniStep(poly, root).quotient;
    }
    if (poly.length === 3) {
      handleQuad(poly);
      poly = [poly[0]];
    } else if (poly.length === 2) {
      const rr = -poly[1] / poly[0];
      irrational.push(R6(rr));
      poly = [poly[0]];
    }
    leftover = poly;
  } else if (leftover.length === 2) {
    const rr = -leftover[1] / leftover[0];
    if (allInt || Math.abs(rr - Math.round(rr)) < 1e-7) rational.push(rr);
    else irrational.push(R6(rr));
    leftover = [leftover[0]];
  }

  const lead = leftover[0] ?? coefs[0];
  const realGroups = groupRealRoots([...rational, ...irrational]);
  const latexParts = realGroups.map((g) => formatLinearFactorLatex(g.v, g.m));
  const textParts = realGroups.map((g) => formatLinearFactorText(g.v, g.m));
  latexParts.push(...quadIrrFactorsLatex);
  textParts.push(...quadIrrFactorsText);

  let leadPrefixLatex = '';
  let leadPrefixText = '';
  if (Math.abs(lead - 1) > 1e-7) {
    if (Math.abs(lead + 1) < 1e-7) {
      leadPrefixLatex = '-';
      leadPrefixText = '-';
    } else {
      leadPrefixLatex = toFractionLatex(lead);
      leadPrefixText = toFractionText(lead);
    }
  }

  const factorizationLatex = latexParts.length
    ? `${leadPrefixLatex}${latexParts.join('')}`
    : polyToLatex(coefs);
  const factorizationText = textParts.length
    ? `${leadPrefixText}${textParts.join('')}`
    : polyToText(coefs);

  return {
    coefs,
    steps,
    rational: rational.map((r) => R6(r)),
    irrational: irrational.map((r) => R6(r)),
    complex,
    factorizationLatex,
    factorizationText,
    remainderPoly: leftover,
    degree: coefs.length - 1,
    criticalPoints: findCriticalPoints(coefs),
    firstDerivative: derivative(coefs),
    secondDerivative: derivative(derivative(coefs)),
    integralCoefs: integratePolynomial(coefs),
    descartes: descartesSignRule(coefs),
    cauchyBound: cauchyBound(coefs),
    vieta: vietasFormulas(coefs),
    parity: parityOfPolynomial(coefs),
    yIntercept: coefs[coefs.length - 1],
  };
}

export function buildPolynomialFromRoots(roots: number[], lead: number): number[] {
  let c = [lead];
  for (const r of roots) {
    const next = new Array(c.length + 1).fill(0);
    for (let i = 0; i < c.length; i++) {
      next[i] += c[i];
      next[i + 1] -= c[i] * r;
    }
    c = next;
  }
  return c.map(R6);
}
