export type AppVersion = 'basic' | 'v2' | 'v2+' | 'v3' | 'v3+' | 'v4' | 'v4+' | 'v5+';

export type TabId = 'resolver' | 'division' | 'theorems' | 'sandbox' | 'quiz' | 'learn' | 'advanced';

export type SolverSubTab =
  | 'ruffini'
  | 'horner'
  | 'basic_div'
  | 'common_factor'
  | 'identities'
  | 'numeric_props'
  | 'equations';

export type TheoremSubTab =
  | 'horner'
  | 'gcd_lcm'
  | 'taylor'
  | 'bolzano'
  | 'remainder'
  | 'factor'
  | 'rational'
  | 'builder'
  | 'longdiv'
  | 'operations'
  | 'lagrange';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'genius';

export type ThemeMode = 'dark' | 'light';

export type HistoryEntryType = 'solve' | 'practice' | 'equation' | 'division' | 'quiz';

export interface HistoryEntry {
  id: string;
  type: HistoryEntryType;
  coefs: number[];
  poly: string;
  factor?: string;
  r?: number;
  remainder?: number;
  correct?: boolean;
  ts: number;
  // Extended registered values
  version?: AppVersion;
  subMode?: string;
  degree?: number;
  rationalRoots?: number[];
  irrationalRoots?: number[];
  complexRoots?: {re: number; im: number}[];
  derivative?: string;
  secondDerivative?: string;
  integral?: string;
  vietaSum?: number;
  vietaProd?: number;
  cauchyBound?: number;
  parity?: 'even' | 'odd' | 'neither';
  yIntercept?: number;
  pAtOne?: number;
  divisor?: string;
  quotient?: string;
  operator?: string;
  solutionText?: string;
  quizScore?: number;
  quizAttempts?: number;
  quizAccuracy?: number;
  notes?: string;
}
