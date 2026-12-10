export type TabId = 'resolver' | 'theorems' | 'sandbox' | 'quiz' | 'learn';

export type TheoremSubTab =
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
