import {DE_COPY, EN_COPY, EU_COPY, PL_COPY, ZH_COPY} from './articles/international';
import {AST_COPY, CA_COPY, ES_COPY, FR_COPY, GL_COPY, VA_COPY} from './articles/romance';
import {LocalizedArticleCopy} from './articles/types';
import {LangCode} from './translations';

export interface ArticleExample {
  id: string;
  label: string;
  problem: string;
  problemLatex?: string;
  stepsLatex: string[];
  conclusion: string;
  solverPreset?: string;
  ruffiniDemo?: {
    r: number;
    coefs: number[];
    products: (number | null)[];
    sums: number[];
  };
  hornerTableDemo?: {
    leadDivisor: number;
    negTail: number[];
    dividend: number[];
    qLen: number;
    rows: (number | null)[][];
    bottomRow: number[];
  };
}

export interface ArticleSection {
  id: string;
  number: string;
  title: string;
  lead: string;
  paragraphs: string[];
  keyFormulaLatex?: string;
  keyPoints?: string[];
  examples: ArticleExample[];
}

export interface LearnArticle {
  kicker: string;
  title: string;
  subtitle: string;
  tocTitle: string;
  tryInSolverLabel: string;
  exampleBadge: string;
  stepsTitle: string;
  conclusionTitle: string;
  sections: ArticleSection[];
}

interface ExampleBlueprint {
  id: string;
  problemLatex?: string;
  solverPreset?: string;
  ruffiniDemo?: ArticleExample['ruffiniDemo'];
  hornerTableDemo?: ArticleExample['hornerTableDemo'];
}

interface SectionBlueprint {
  id: keyof LocalizedArticleCopy['sections'];
  number: string;
  keyFormulaLatex?: string;
  examples: ExampleBlueprint[];
}

const ARTICLE_BLUEPRINT: SectionBlueprint[] = [
  {
    id: 'ruffini',
    number: '01',
    keyFormulaLatex: 'P(x) = (x - a) \\cdot Q(x) + R, \\qquad \\deg(Q) = \\deg(P) - 1',
    examples: [
      {
        id: 'ex-ruf-1',
        problemLatex: '\\frac{2x^3 - 4x^2 + 3x - 5}{x - 2}',
        solverPreset: '2x^3 - 4x^2 + 3x - 5',
        ruffiniDemo: {
          r: 2,
          coefs: [2, -4, 3, -5],
          products: [null, 4, 0, 6],
          sums: [2, 0, 3, 1],
        },
      },
      {
        id: 'ex-ruf-2',
        problemLatex: 'P(x) = 1x^4 + 0x^3 - 5x^2 + 0x + 4, \\quad a = -2',
        solverPreset: 'x^4 - 5x^2 + 4',
        ruffiniDemo: {
          r: -2,
          coefs: [1, 0, -5, 0, 4],
          products: [null, -2, 4, 2, -4],
          sums: [1, -2, -1, 2, 0],
        },
      },
      {
        id: 'ex-ruf-3',
        problemLatex: 'P(x) = 2x^3 - 3x^2 - 2x + 3, \\quad (2x - 1) = 2\\left(x - \\tfrac{1}{2}\\right)',
        solverPreset: '2x^3 - 3x^2 - 2x + 3',
      },
    ],
  },
  {
    id: 'horner',
    number: '02',
    keyFormulaLatex: 'P(x) = \\left(\\cdots((a_n x + a_{n-1})x + a_{n-2})x + \\cdots\\right)x + a_0',
    examples: [
      {
        id: 'ex-hor-1',
        problemLatex: 'P(x) = (((2x - 3)x + 5)x - 2)x + 7',
        solverPreset: '2x^4 - 3x^3 + 5x^2 - 2x + 7',
      },
      {
        id: 'ex-hor-2',
        problemLatex: 'd_0 = 1,\\quad (-d_1,-d_2) = (+2,\\; -3),\\quad m = 2',
        solverPreset: '2x^4 - 3x^3 + 5x^2 - 2x + 7',
        hornerTableDemo: {
          leadDivisor: 1,
          negTail: [2, -3],
          dividend: [2, -3, 5, -2, 7],
          qLen: 3,
          rows: [
            [null, 4, -6, null, null],
            [null, null, 2, -3, null],
            [null, null, null, 2, -3],
          ],
          bottomRow: [2, 1, 1, -3, 4],
        },
      },
      {
        id: 'ex-hor-3',
        problemLatex: 'd_0 = 2,\\quad (-d_1,-d_2) = (-1,\\; +1),\\quad m = 2',
        solverPreset: '6x^3 + 5x^2 - 2x + 1',
        hornerTableDemo: {
          leadDivisor: 2,
          negTail: [-1, 1],
          dividend: [6, 5, -2, 1],
          qLen: 2,
          rows: [
            [null, -3, 3, null],
            [null, null, -1, 1],
          ],
          bottomRow: [3, 1, 0, 2],
        },
      },
    ],
  },
  {
    id: 'remainder',
    number: '03',
    keyFormulaLatex: 'P(x) = (x - a)Q(x) + R \\implies P(a) = R',
    examples: [
      {
        id: 'ex-rem-1',
        solverPreset: 'x^4 - 3x^2 + 2x - 7',
      },
      {
        id: 'ex-rem-2',
        solverPreset: '2x^3 - x^2 - 5x + 6',
      },
    ],
  },
  {
    id: 'factor',
    number: '04',
    keyFormulaLatex: '(x - a) \\mid P(x) \\iff P(a) = 0 \\iff P(x) = (x - a)Q(x)',
    examples: [
      {
        id: 'ex-fac-1',
        solverPreset: 'x^3 - 3x + 2',
        ruffiniDemo: {
          r: 1,
          coefs: [1, 0, -3, 2],
          products: [null, 1, 1, -2],
          sums: [1, 1, -2, 0],
        },
      },
      {
        id: 'ex-fac-2',
        solverPreset: 'x^3 - 2x^2 + 4x - 8',
      },
    ],
  },
  {
    id: 'rational',
    number: '05',
    keyFormulaLatex: 'r = \\frac{p}{q} \\in \\mathbb{Q},\\; \\gcd(p,q)=1 \\implies p \\mid a_0 \\;\\land\\; q \\mid a_n',
    examples: [
      {
        id: 'ex-rat-1',
        solverPreset: '2x^3 + 3x^2 - 8x + 3',
      },
      {
        id: 'ex-rat-2',
        solverPreset: '2x^4 - 3x^3 - 12x^2 + 7x + 6',
      },
    ],
  },
  {
    id: 'vieta',
    number: '06',
    keyFormulaLatex: '\\sum_{i=1}^{n} r_i = -\\frac{a_{n-1}}{a_n}, \\qquad \\prod_{i=1}^{n} r_i = (-1)^n \\frac{a_0}{a_n}',
    examples: [
      {
        id: 'ex-via-1',
        solverPreset: 'x^3 - 6x^2 + 11x - 6',
      },
      {
        id: 'ex-via-2',
        solverPreset: '2x^2 + 1',
      },
    ],
  },
];

const COPIES: Record<LangCode, LocalizedArticleCopy> = {
  en: EN_COPY,
  es: ES_COPY,
  eu: EU_COPY,
  gl: GL_COPY,
  fr: FR_COPY,
  de: DE_COPY,
  pl: PL_COPY,
  ca: CA_COPY,
  va: VA_COPY,
  ast: AST_COPY,
  zh: ZH_COPY,
};

function buildArticle(copy: LocalizedArticleCopy): LearnArticle {
  return {
    kicker: copy.kicker,
    title: copy.title,
    subtitle: copy.subtitle,
    tocTitle: copy.tocTitle,
    tryInSolverLabel: copy.tryInSolverLabel,
    exampleBadge: copy.exampleBadge,
    stepsTitle: copy.stepsTitle,
    conclusionTitle: copy.conclusionTitle,
    sections: ARTICLE_BLUEPRINT.map((secBp) => {
      const secCopy = copy.sections[secBp.id];
      return {
        id: secBp.id,
        number: secBp.number,
        title: secCopy.title,
        lead: secCopy.lead,
        paragraphs: secCopy.paragraphs,
        keyFormulaLatex: secBp.keyFormulaLatex,
        keyPoints: secCopy.keyPoints,
        examples: secBp.examples.map((exBp) => {
          const exCopy = secCopy.examples[exBp.id];
          return {
            id: exBp.id,
            label: exCopy.label,
            problem: exCopy.problem,
            problemLatex: exBp.problemLatex,
            stepsLatex: exCopy.stepsLatex,
            conclusion: exCopy.conclusion,
            solverPreset: exBp.solverPreset,
            ruffiniDemo: exBp.ruffiniDemo,
            hornerTableDemo: exBp.hornerTableDemo,
          };
        }),
      };
    }),
  };
}

export function getLearnArticle(lang: LangCode): LearnArticle {
  return buildArticle(COPIES[lang] ?? EN_COPY);
}
