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

export interface CommonFactorTermStep {
  origLatex: string;
  quotientLatex: string;
}

export interface CommonFactorResult {
  hasCommonFactor: boolean;
  scalarFactor: number;
  xPower: number;
  monomialLatex: string;
  monomialText: string;
  quotientCoefs: number[];
  factoredLatex: string;
  termSteps: CommonFactorTermStep[];
}

function formatMonomialLatex(coef: number, deg: number): string {
  if (Math.abs(coef) < 1e-9) return '0';
  if (deg === 0) return toFractionLatex(coef);
  const absC = Math.abs(coef);
  const sign = coef < 0 ? '-' : '';
  const coefStr = Math.abs(absC - 1) < 1e-9 ? '' : toFractionLatex(absC);
  const xStr = deg === 1 ? 'x' : `x^{${deg}}`;
  return `${sign}${coefStr}${xStr}`;
}

function formatMonomialText(coef: number, deg: number): string {
  if (Math.abs(coef) < 1e-9) return '0';
  if (deg === 0) return toFractionText(coef);
  const absC = Math.abs(coef);
  const sign = coef < 0 ? '-' : '';
  const coefStr = Math.abs(absC - 1) < 1e-9 ? '' : toFractionText(absC);
  const xStr = deg === 1 ? 'x' : `x^${deg}`;
  return `${sign}${coefStr}${xStr}`;
}

export function extractCommonFactor(coefsIn: number[]): CommonFactorResult {
  const coefs = trimLeadingZeros(coefsIn);
  if (coefs.length === 0 || coefs.every((c) => Math.abs(c) < 1e-9)) {
    return {
      hasCommonFactor: false,
      scalarFactor: 1,
      xPower: 0,
      monomialLatex: '1',
      monomialText: '1',
      quotientCoefs: coefs,
      factoredLatex: polyToLatex(coefs),
      termSteps: [],
    };
  }

  let xPower = 0;
  for (let i = coefs.length - 1; i >= 0; i--) {
    if (Math.abs(coefs[i]) < 1e-9) xPower++;
    else break;
  }

  const core = coefs.slice(0, coefs.length - xPower);
  const nonZero = core.filter((c) => Math.abs(c) > 1e-9);
  const allInt = nonZero.every((c) => Number.isInteger(c));

  let scalarGcd = 1;
  if (allInt && nonZero.length > 0) {
    scalarGcd = Math.abs(nonZero[0]);
    for (let i = 1; i < nonZero.length; i++) {
      scalarGcd = gcd(scalarGcd, Math.abs(nonZero[i]));
    }
  }
  const sign = core[0] < 0 ? -1 : 1;
  const scalarFactor = sign * (scalarGcd || 1);
  const quotientCoefs = core.map((c) => R6(c / scalarFactor));

  const hasCommonFactor = Math.abs(scalarFactor) > 1 || scalarFactor < 0 || xPower > 0;
  const monomialLatex = formatMonomialLatex(scalarFactor, xPower);
  const monomialText = formatMonomialText(scalarFactor, xPower);
  const factoredLatex = hasCommonFactor
    ? `${monomialLatex}\\left(${polyToLatex(quotientCoefs)}\\right)`
    : polyToLatex(coefs);

  const degOrig = coefs.length - 1;
  const termSteps: CommonFactorTermStep[] = [];
  for (let i = 0; i < core.length; i++) {
    if (Math.abs(core[i]) < 1e-9) continue;
    const origDeg = degOrig - i;
    const qDeg = core.length - 1 - i;
    termSteps.push({
      origLatex: formatMonomialLatex(coefs[i], origDeg),
      quotientLatex: formatMonomialLatex(quotientCoefs[i], qDeg),
    });
  }

  return {
    hasCommonFactor,
    scalarFactor,
    xPower,
    monomialLatex,
    monomialText,
    quotientCoefs,
    factoredLatex,
    termSteps,
  };
}

export type NotableIdentityKind =
  | 'square_sum'
  | 'square_diff'
  | 'diff_squares'
  | 'cube_sum'
  | 'cube_diff'
  | 'sum_cubes'
  | 'diff_cubes'
  | 'none';

export interface NotableIdentityResult {
  kind: NotableIdentityKind;
  scalarFactor: number;
  a: number | null;
  b: number | null;
  factoredLatex: string;
  formulaLatex: string;
  vertexFormLatex: string | null;
  discriminant: number | null;
}

function niceSqrt(val: number): number | null {
  if (val < -1e-9) return null;
  const r = Math.sqrt(Math.max(0, val));
  const rounded = R6(r);
  if (Math.abs(rounded - Math.round(rounded)) < 1e-7) return Math.round(rounded);
  return Number.isInteger(R6(r * 12)) ? rounded : null;
}

export function detectNotableIdentity(coefsIn: number[]): NotableIdentityResult {
  const coefs = trimLeadingZeros(coefsIn);
  const deg = coefs.length - 1;

  let vertexFormLatex: string | null = null;
  let discriminant: number | null = null;

  if (deg === 2) {
    const [A, B, C] = coefs;
    discriminant = R6(B * B - 4 * A * C);
    const h = R6(B / (2 * A));
    const k = R6(C - (B * B) / (4 * A));
    const aStr =
      Math.abs(A - 1) < 1e-9 ? '' : Math.abs(A + 1) < 1e-9 ? '-' : toFractionLatex(A);
    const inner =
      Math.abs(h) < 1e-9
        ? 'x^{2}'
        : `(x ${h >= 0 ? '+' : '-'} ${toFractionLatex(Math.abs(h))})^{2}`;
    const kStr =
      Math.abs(k) < 1e-9 ? '' : ` ${k >= 0 ? '+' : '-'} ${toFractionLatex(Math.abs(k))}`;
    vertexFormLatex = `${aStr}${inner}${kStr}`;
  }

  // Factor out positive scalar GCD if integer coefficients
  let scalarFactor = 1;
  if (coefs.every((c) => Number.isInteger(c)) && coefs.length > 0) {
    let g = Math.abs(coefs[0]);
    for (let i = 1; i < coefs.length; i++) {
      if (coefs[i] !== 0) g = gcd(g, Math.abs(coefs[i]));
    }
    if (g > 1) {
      // Only pull out g if the normalized polynomial matches an identity
      const scaled = coefs.map((c) => c / g);
      const sub = detectNotableIdentityNormalized(scaled, g);
      if (sub.kind !== 'none') {
        return {...sub, vertexFormLatex, discriminant};
      }
    }
  }

  const direct = detectNotableIdentityNormalized(coefs, scalarFactor);
  return {...direct, vertexFormLatex, discriminant};
}

function detectNotableIdentityNormalized(
  coefs: number[],
  scalarFactor: number
): Omit<NotableIdentityResult, 'vertexFormLatex' | 'discriminant'> {
  const deg = coefs.length - 1;
  const prefix = scalarFactor > 1 ? `${toFractionLatex(scalarFactor)}` : '';
  const fmtAx = (a: number) =>
    Math.abs(a - 1) < 1e-9 ? 'x' : `${toFractionLatex(a)}x`;

  if (deg === 2) {
    const [A, B, C] = coefs;
    const a = niceSqrt(A);
    if (a !== null && a > 0) {
      // Difference of squares: a^2 x^2 - b^2
      if (Math.abs(B) < 1e-9 && C < -1e-9) {
        const b = niceSqrt(-C);
        if (b !== null && b > 0) {
          const ax = fmtAx(a);
          const bs = toFractionLatex(b);
          return {
            kind: 'diff_squares',
            scalarFactor,
            a,
            b,
            factoredLatex: `${prefix}(${ax} + ${bs})(${ax} - ${bs})`,
            formulaLatex: '(A + B)(A - B) = A^{2} - B^{2}',
          };
        }
      }
      // Square of sum / difference: a^2 x^2 +/- 2ab x + b^2
      if (C > 1e-9) {
        const b = niceSqrt(C);
        if (b !== null && b > 0) {
          if (Math.abs(B - 2 * a * b) < 1e-7) {
            const ax = fmtAx(a);
            const bs = toFractionLatex(b);
            return {
              kind: 'square_sum',
              scalarFactor,
              a,
              b,
              factoredLatex: `${prefix}(${ax} + ${bs})^{2}`,
              formulaLatex: '(A + B)^{2} = A^{2} + 2AB + B^{2}',
            };
          }
          if (Math.abs(B + 2 * a * b) < 1e-7) {
            const ax = fmtAx(a);
            const bs = toFractionLatex(b);
            return {
              kind: 'square_diff',
              scalarFactor,
              a,
              b,
              factoredLatex: `${prefix}(${ax} - ${bs})^{2}`,
              formulaLatex: '(A - B)^{2} = A^{2} - 2AB + B^{2}',
            };
          }
        }
      }
    }
  }

  if (deg === 3) {
    const [A, B, C, D] = coefs;
    const a = R6(Math.cbrt(A));
    const bAbs = R6(Math.cbrt(Math.abs(D)));
    const aClean = Math.abs(a - Math.round(a)) < 1e-7 ? Math.round(a) : null;
    const bClean = Math.abs(bAbs - Math.round(bAbs)) < 1e-7 ? Math.round(bAbs) : null;

    if (aClean !== null && aClean > 0 && bClean !== null && bClean > 0) {
      const ax = fmtAx(aClean);
      const bs = toFractionLatex(bClean);
      // (ax + b)^3
      if (
        D > 0 &&
        Math.abs(B - 3 * aClean * aClean * bClean) < 1e-7 &&
        Math.abs(C - 3 * aClean * bClean * bClean) < 1e-7
      ) {
        return {
          kind: 'cube_sum',
          scalarFactor,
          a: aClean,
          b: bClean,
          factoredLatex: `${prefix}(${ax} + ${bs})^{3}`,
          formulaLatex: '(A + B)^{3} = A^{3} + 3A^{2}B + 3AB^{2} + B^{3}',
        };
      }
      // (ax - b)^3
      if (
        D < 0 &&
        Math.abs(B + 3 * aClean * aClean * bClean) < 1e-7 &&
        Math.abs(C - 3 * aClean * bClean * bClean) < 1e-7
      ) {
        return {
          kind: 'cube_diff',
          scalarFactor,
          a: aClean,
          b: bClean,
          factoredLatex: `${prefix}(${ax} - ${bs})^{3}`,
          formulaLatex: '(A - B)^{3} = A^{3} - 3A^{2}B + 3AB^{2} - B^{3}',
        };
      }
      // Sum of cubes: a^3 x^3 + b^3
      if (Math.abs(B) < 1e-9 && Math.abs(C) < 1e-9 && D > 0) {
        const a2 = aClean * aClean === 1 ? '' : String(aClean * aClean);
        const ab = aClean * bClean === 1 ? '' : String(aClean * bClean);
        return {
          kind: 'sum_cubes',
          scalarFactor,
          a: aClean,
          b: bClean,
          factoredLatex: `${prefix}(${ax} + ${bs})(${a2}x^{2} - ${ab}x + ${bClean * bClean})`,
          formulaLatex: 'A^{3} + B^{3} = (A + B)(A^{2} - AB + B^{2})',
        };
      }
      // Difference of cubes: a^3 x^3 - b^3
      if (Math.abs(B) < 1e-9 && Math.abs(C) < 1e-9 && D < 0) {
        const a2 = aClean * aClean === 1 ? '' : String(aClean * aClean);
        const ab = aClean * bClean === 1 ? '' : String(aClean * bClean);
        return {
          kind: 'diff_cubes',
          scalarFactor,
          a: aClean,
          b: bClean,
          factoredLatex: `${prefix}(${ax} - ${bs})(${a2}x^{2} + ${ab}x + ${bClean * bClean})`,
          formulaLatex: 'A^{3} - B^{3} = (A - B)(A^{2} + AB + B^{2})',
        };
      }
    }
  }

  return {
    kind: 'none',
    scalarFactor: 1,
    a: null,
    b: null,
    factoredLatex: polyToLatex(coefs),
    formulaLatex: '',
  };
}

export interface NumericPropertiesResult {
  degree: number;
  leadCoef: number;
  constantTerm: number;
  nonZeroTerms: number;
  pAt0: number;
  pAt1: number;
  pAtNeg1: number;
  valueTable: {x: number; y: number}[];
  constDivisors: number[];
  leadDivisors: number[];
  parity: 'even' | 'odd' | 'neither';
}

export function computeNumericProperties(coefsIn: number[]): NumericPropertiesResult {
  const coefs = trimLeadingZeros(coefsIn);
  const degree = Math.max(0, coefs.length - 1);
  const leadCoef = coefs[0] ?? 0;
  const constantTerm = coefs[coefs.length - 1] ?? 0;
  const nonZeroTerms = coefs.filter((c) => Math.abs(c) > 1e-9).length;
  const pAt0 = R6(evalPoly(coefs, 0));
  const pAt1 = R6(evalPoly(coefs, 1));
  const pAtNeg1 = R6(evalPoly(coefs, -1));
  const valueTable = [-3, -2, -1, 0, 1, 2, 3].map((x) => ({
    x,
    y: R6(evalPoly(coefs, x)),
  }));
  const constDivisors =
    Number.isInteger(constantTerm) && constantTerm !== 0 ? divisors(constantTerm) : [];
  const leadDivisors =
    Number.isInteger(leadCoef) && leadCoef !== 0 ? divisors(leadCoef) : [];
  const parity = parityOfPolynomial(coefs);

  return {
    degree,
    leadCoef,
    constantTerm,
    nonZeroTerms,
    pAt0,
    pAt1,
    pAtNeg1,
    valueTable,
    constDivisors,
    leadDivisors,
    parity,
  };
}

export type RelationOperator = '=' | '<' | '<=' | '>' | '>=';

export interface SignIntervalEntry {
  from: number | null;
  to: number | null;
  testX: number;
  val: number;
  sign: '+' | '-' | '0';
  satisfied: boolean;
}

export interface SolutionInterval {
  from: number | null;
  to: number | null;
  fromClosed: boolean;
  toClosed: boolean;
  isPoint: boolean;
}

export interface EquationInequalityResult {
  lhsCoefs: number[];
  rhsCoefs: number[];
  diffCoefs: number[];
  op: RelationOperator;
  analysis: PolynomialAnalysis | null;
  sortedRealRoots: GroupedRealRoot[];
  signTable: SignIntervalEntry[];
  intervals: SolutionInterval[];
  intervalsLatex: string;
  intervalsText: string;
  allReal: boolean;
  empty: boolean;
}

function pickCleanTestPoint(from: number | null, to: number | null): number {
  if (from === null && to === null) return 0;
  if (from === null && to !== null) {
    const cand = Math.floor(to - 1e-6);
    return cand < to ? cand : R6(to - 1);
  }
  if (from !== null && to === null) {
    const cand = Math.ceil(from + 1e-6);
    return cand > from ? cand : R6(from + 1);
  }
  if (from !== null && to !== null) {
    // Prefer an integer strictly inside (from, to) near the midpoint
    const mid = (from + to) / 2;
    const minInt = Math.floor(from) + 1;
    const maxInt = Math.ceil(to) - 1;
    if (minInt <= maxInt) {
      let bestInt = minInt;
      let bestDist = Math.abs(minInt - mid);
      for (let k = minInt + 1; k <= maxInt; k++) {
        const d = Math.abs(k - mid);
        if (d < bestDist || (d === bestDist && Math.abs(k) < Math.abs(bestInt))) {
          bestInt = k;
          bestDist = d;
        }
      }
      return bestInt;
    }
    return R6(mid);
  }
  return 0;
}

function evalSignCondition(val: number, op: RelationOperator): boolean {
  if (op === '=') return Math.abs(val) < 1e-7;
  if (op === '>') return val > 1e-9;
  if (op === '>=') return val >= -1e-9;
  if (op === '<') return val < -1e-9;
  return val <= 1e-9;
}

function formatIntervalsOutput(intervals: SolutionInterval[]): {latex: string; text: string} {
  if (intervals.length === 0) {
    return {latex: '\\varnothing', text: '∅'};
  }
  if (
    intervals.length === 1 &&
    intervals[0].from === null &&
    intervals[0].to === null
  ) {
    return {latex: '\\mathbb{R} = (-\\infty, +\\infty)', text: '(-∞, +∞)'};
  }

  const latexParts: string[] = [];
  const textParts: string[] = [];

  for (const iv of intervals) {
    if (iv.isPoint && iv.from !== null) {
      latexParts.push(`\\{${toFractionLatex(iv.from)}\\}`);
      textParts.push(`{${toFractionText(iv.from)}}`);
      continue;
    }
    const lb = iv.from === null ? '(' : iv.fromClosed ? '[' : '(';
    const rb = iv.to === null ? ')' : iv.toClosed ? ']' : ')';
    const leftL = iv.from === null ? '-\\infty' : toFractionLatex(iv.from);
    const rightL = iv.to === null ? '+\\infty' : toFractionLatex(iv.to);
    const leftT = iv.from === null ? '-∞' : toFractionText(iv.from);
    const rightT = iv.to === null ? '+∞' : toFractionText(iv.to);
    latexParts.push(`${lb}${leftL},\\,${rightL}${rb}`);
    textParts.push(`${lb}${leftT}, ${rightT}${rb}`);
  }

  return {
    latex: latexParts.join(' \\cup '),
    text: textParts.join(' ∪ '),
  };
}

export function solveEquationOrInequality(
  lhsIn: number[],
  rhsIn: number[],
  op: RelationOperator
): EquationInequalityResult {
  const lhsCoefs = trimLeadingZeros(lhsIn);
  const rhsCoefs = trimLeadingZeros(rhsIn);
  const diffCoefs = trimLeadingZeros(subPolynomials(lhsCoefs, rhsCoefs));

  // Constant polynomial F(x) = c
  if (diffCoefs.length <= 1) {
    const c = diffCoefs[0] ?? 0;
    const holds = evalSignCondition(c, op);
    const sign: '+' | '-' | '0' = Math.abs(c) < 1e-9 ? '0' : c > 0 ? '+' : '-';
    const intervals: SolutionInterval[] = holds
      ? [{from: null, to: null, fromClosed: false, toClosed: false, isPoint: false}]
      : [];
    const formatted = formatIntervalsOutput(intervals);
    return {
      lhsCoefs,
      rhsCoefs,
      diffCoefs,
      op,
      analysis: null,
      sortedRealRoots: [],
      signTable: [
        {
          from: null,
          to: null,
          testX: 0,
          val: R6(c),
          sign,
          satisfied: holds,
        },
      ],
      intervals,
      intervalsLatex: formatted.latex,
      intervalsText: formatted.text,
      allReal: holds,
      empty: !holds,
    };
  }

  const analysis = analyzePolynomial(diffCoefs);
  const sortedRealRoots = groupRealRoots([...analysis.rational, ...analysis.irrational]).sort(
    (a, b) => a.v - b.v
  );

  if (op === '=') {
    const intervals: SolutionInterval[] = sortedRealRoots.map((r) => ({
      from: r.v,
      to: r.v,
      fromClosed: true,
      toClosed: true,
      isPoint: true,
    }));
    const latex =
      sortedRealRoots.length > 0
        ? `x \\in \\{${sortedRealRoots.map((r) => toFractionLatex(r.v)).join(',\\,')}\\}`
        : '\\varnothing';
    const text =
      sortedRealRoots.length > 0
        ? `{${sortedRealRoots.map((r) => toFractionText(r.v)).join(', ')}}`
        : '∅';
    return {
      lhsCoefs,
      rhsCoefs,
      diffCoefs,
      op,
      analysis,
      sortedRealRoots,
      signTable: [],
      intervals,
      intervalsLatex: latex,
      intervalsText: text,
      allReal: false,
      empty: sortedRealRoots.length === 0,
    };
  }

  // Inequality: partition R using sorted real roots
  const boundaries: (number | null)[] = [
    null,
    ...sortedRealRoots.map((r) => r.v),
    null,
  ];
  const signTable: SignIntervalEntry[] = [];
  for (let i = 0; i < boundaries.length - 1; i++) {
    const from = boundaries[i];
    const to = boundaries[i + 1];
    const testX = pickCleanTestPoint(from, to);
    const val = R6(evalPoly(diffCoefs, testX));
    const sign: '+' | '-' | '0' = Math.abs(val) < 1e-9 ? '0' : val > 0 ? '+' : '-';
    const satisfied =
      op === '>' || op === '>=' ? val > 1e-9 : val < -1e-9;
    signTable.push({from, to, testX, val, sign, satisfied});
  }

  const inclusive = op === '<=' || op === '>=';
  const merged: SolutionInterval[] = [];

  for (let i = 0; i < signTable.length; i++) {
    const seg = signTable[i];
    if (seg.satisfied) {
      const prev = merged[merged.length - 1];
      if (inclusive && prev && !prev.isPoint && prev.to !== null && seg.from !== null && Math.abs(prev.to - seg.from) < 1e-7) {
        // Merge across included root
        prev.to = seg.to;
        prev.toClosed = seg.to !== null ? inclusive : false;
      } else {
        merged.push({
          from: seg.from,
          to: seg.to,
          fromClosed: seg.from !== null ? inclusive : false,
          toClosed: seg.to !== null ? inclusive : false,
          isPoint: false,
        });
      }
    } else if (inclusive && i < sortedRealRoots.length) {
      // Check whether the right boundary root r_i is an isolated solution point
      const rVal = sortedRealRoots[i].v;
      const nextSatisfied = signTable[i + 1]?.satisfied ?? false;
      if (!nextSatisfied) {
        merged.push({
          from: rVal,
          to: rVal,
          fromClosed: true,
          toClosed: true,
          isPoint: true,
        });
      }
    }
  }

  const allReal =
    merged.length === 1 && merged[0].from === null && merged[0].to === null;
  const empty = merged.length === 0;
  const formatted = formatIntervalsOutput(merged);

  return {
    lhsCoefs,
    rhsCoefs,
    diffCoefs,
    op,
    analysis,
    sortedRealRoots,
    signTable,
    intervals: merged,
    intervalsLatex: formatted.latex,
    intervalsText: formatted.text,
    allReal,
    empty,
  };
}

