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

export interface HistoryEntry {
  id: string;
  type: 'solve' | 'practice';
  coefs: number[];
  poly: string;
  factor?: string;
  r?: number;
  remainder?: number;
  correct?: boolean;
  ts: number;
}
