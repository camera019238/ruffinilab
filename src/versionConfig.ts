import {AppVersion, Difficulty, SolverSubTab, TabId, TheoremSubTab} from './types';

export type QuizQuestionKind = 'remainder' | 'factor' | 'deriv' | 'vieta' | 'missing';
export type QuizModeId = 'blitz' | 'survival' | 'practice';
export type DivisionMethodId = 'long' | 'horner' | 'ruffini';

export interface VersionSpec {
  id: AppVersion;
  label: string;
  esoStageKey:
    | 'ver_stage_basic'
    | 'ver_stage_v2'
    | 'ver_stage_v2p'
    | 'ver_stage_v3'
    | 'ver_stage_v3p'
    | 'ver_stage_v4'
    | 'ver_stage_v4p'
    | 'ver_stage_v5p';
  summaryKey:
    | 'ver_desc_basic'
    | 'ver_desc_v2'
    | 'ver_desc_v2p'
    | 'ver_desc_v3'
    | 'ver_desc_v3p'
    | 'ver_desc_v4'
    | 'ver_desc_v4p'
    | 'ver_desc_v5p';
  requiresPassword?: boolean;
  featureCount: number;
  tabs: TabId[];
  solverSubTabs: SolverSubTab[];
  theoremSubTabs: TheoremSubTab[];
  divisionMethods: DivisionMethodId[];
  solver: {
    irrationalRoots: boolean;
    complexRoots: boolean;
    algebraicBoundsCard: boolean;
    calculusCard: boolean;
    tangentPlot: boolean;
    exports: boolean;
    multipleRootDetector: boolean;
    advancedCriticalCard?: boolean;
  };
  division: {
    rationalFraction: boolean;
    verifyAtX: boolean;
  };
  sandbox: {
    difficulties: Difficulty[];
    missingParamMode: boolean;
  };
  quiz: {
    modes: QuizModeId[];
    kinds: QuizQuestionKind[];
  };
}

export const APP_VERSIONS: AppVersion[] = ['basic', 'v2', 'v2+', 'v3', 'v3+', 'v4', 'v4+', 'v5+'];

export const VERSION_CONFIGS: Record<AppVersion, VersionSpec> = {
  basic: {
    id: 'basic',
    label: 'basic',
    esoStageKey: 'ver_stage_basic',
    summaryKey: 'ver_desc_basic',
    featureCount: 4,
    tabs: ['resolver', 'sandbox', 'learn'],
    solverSubTabs: ['ruffini', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: [],
    divisionMethods: [],
    solver: {
      irrationalRoots: false,
      complexRoots: false,
      algebraicBoundsCard: false,
      calculusCard: false,
      tangentPlot: false,
      exports: false,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: false,
      verifyAtX: false,
    },
    sandbox: {
      difficulties: ['easy', 'medium'],
      missingParamMode: false,
    },
    quiz: {
      modes: ['practice'],
      kinds: ['remainder', 'factor'],
    },
  },
  v2: {
    id: 'v2',
    label: 'v2',
    esoStageKey: 'ver_stage_v2',
    summaryKey: 'ver_desc_v2',
    featureCount: 7,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: ['remainder', 'factor', 'longdiv'],
    divisionMethods: ['long', 'ruffini'],
    solver: {
      irrationalRoots: false,
      complexRoots: false,
      algebraicBoundsCard: false,
      calculusCard: false,
      tangentPlot: false,
      exports: false,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: false,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium'],
      missingParamMode: false,
    },
    quiz: {
      modes: ['practice', 'survival'],
      kinds: ['remainder', 'factor'],
    },
  },
  'v2+': {
    id: 'v2+',
    label: 'v2+',
    esoStageKey: 'ver_stage_v2p',
    summaryKey: 'ver_desc_v2p',
    featureCount: 11,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: ['remainder', 'factor', 'rational', 'builder', 'longdiv', 'operations'],
    divisionMethods: ['long', 'ruffini'],
    solver: {
      irrationalRoots: false,
      complexRoots: false,
      algebraicBoundsCard: false,
      calculusCard: false,
      tangentPlot: false,
      exports: true,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'missing'],
    },
  },
  v3: {
    id: 'v3',
    label: 'v3',
    esoStageKey: 'ver_stage_v3',
    summaryKey: 'ver_desc_v3',
    featureCount: 15,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'horner', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: ['horner', 'remainder', 'factor', 'rational', 'builder', 'longdiv', 'operations'],
    divisionMethods: ['long', 'horner', 'ruffini'],
    solver: {
      irrationalRoots: true,
      complexRoots: false,
      algebraicBoundsCard: true,
      calculusCard: false,
      tangentPlot: false,
      exports: true,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'vieta', 'missing'],
    },
  },
  'v3+': {
    id: 'v3+',
    label: 'v3+',
    esoStageKey: 'ver_stage_v3p',
    summaryKey: 'ver_desc_v3p',
    featureCount: 18,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'horner', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: [
      'horner',
      'gcd_lcm',
      'remainder',
      'factor',
      'rational',
      'builder',
      'longdiv',
      'operations',
      'lagrange',
    ],
    divisionMethods: ['long', 'horner', 'ruffini'],
    solver: {
      irrationalRoots: true,
      complexRoots: true,
      algebraicBoundsCard: true,
      calculusCard: false,
      tangentPlot: false,
      exports: true,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard', 'genius'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'vieta', 'missing'],
    },
  },
  v4: {
    id: 'v4',
    label: 'v4',
    esoStageKey: 'ver_stage_v4',
    summaryKey: 'ver_desc_v4',
    featureCount: 21,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'horner', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: [
      'horner',
      'gcd_lcm',
      'bolzano',
      'remainder',
      'factor',
      'rational',
      'builder',
      'longdiv',
      'operations',
      'lagrange',
    ],
    divisionMethods: ['long', 'horner', 'ruffini'],
    solver: {
      irrationalRoots: true,
      complexRoots: true,
      algebraicBoundsCard: true,
      calculusCard: true,
      tangentPlot: true,
      exports: true,
      multipleRootDetector: false,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard', 'genius'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'deriv', 'vieta', 'missing'],
    },
  },
  'v4+': {
    id: 'v4+',
    label: 'v4+',
    esoStageKey: 'ver_stage_v4p',
    summaryKey: 'ver_desc_v4p',
    featureCount: 23,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'],
    solverSubTabs: ['ruffini', 'horner', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: [
      'horner',
      'gcd_lcm',
      'taylor',
      'bolzano',
      'remainder',
      'factor',
      'rational',
      'builder',
      'longdiv',
      'operations',
      'lagrange',
    ],
    divisionMethods: ['long', 'horner', 'ruffini'],
    solver: {
      irrationalRoots: true,
      complexRoots: true,
      algebraicBoundsCard: true,
      calculusCard: true,
      tangentPlot: true,
      exports: true,
      multipleRootDetector: true,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard', 'genius'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'deriv', 'vieta', 'missing'],
    },
  },
  'v5+': {
    id: 'v5+',
    label: 'v5+',
    esoStageKey: 'ver_stage_v5p',
    summaryKey: 'ver_desc_v5p',
    requiresPassword: true,
    featureCount: 36,
    tabs: ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn', 'advanced'],
    solverSubTabs: ['ruffini', 'horner', 'basic_div', 'common_factor', 'identities', 'numeric_props', 'equations'],
    theoremSubTabs: [
      'horner',
      'gcd_lcm',
      'taylor',
      'bolzano',
      'remainder',
      'factor',
      'rational',
      'builder',
      'longdiv',
      'operations',
      'lagrange',
    ],
    divisionMethods: ['long', 'horner', 'ruffini'],
    solver: {
      irrationalRoots: true,
      complexRoots: true,
      algebraicBoundsCard: true,
      calculusCard: true,
      tangentPlot: true,
      exports: true,
      multipleRootDetector: true,
      advancedCriticalCard: true,
    },
    division: {
      rationalFraction: true,
      verifyAtX: true,
    },
    sandbox: {
      difficulties: ['easy', 'medium', 'hard', 'genius'],
      missingParamMode: true,
    },
    quiz: {
      modes: ['blitz', 'survival', 'practice'],
      kinds: ['remainder', 'factor', 'deriv', 'vieta', 'missing'],
    },
  },
};

export function isValidAppVersion(val: string | null): val is AppVersion {
  return val !== null && APP_VERSIONS.includes(val as AppVersion);
}
