import {LocalizedArticleCopy} from './types';

export const EN_COPY: LocalizedArticleCopy = {
  kicker: 'Complete Academic Guide · Polynomial Algebra & Calculus',
  title: "Comprehensive Manual: Ruffini's Rule, Horner's Method & Polynomial Theorems",
  subtitle:
    'From classical synthetic division to Horner’s nested evaluation and general tabular division, proofs of Remainder, Factor, and Rational Root theorems, multiplicity, Vieta, Descartes, and calculus with 14 worked step-by-step examples.',
  tocTitle: 'Article Contents',
  tryInSolverLabel: 'Open in Solver',
  exampleBadge: 'Worked Example',
  stepsTitle: 'Step-by-step derivation',
  conclusionTitle: 'Conclusion',
  sections: {
    ruffini: {
      title: "Ruffini's Rule (Synthetic Division by x − a)",
      lead: 'Ruffini’s rule is a streamlined synthetic division algorithm for dividing any polynomial P(x) by a linear binomial (x − a), reducing long polynomial division to rapid additions and multiplications across two rows.',
      paragraphs: [
        'By Euclidean division over polynomials, dividing a degree-n polynomial P(x) by (x − a) guarantees a unique quotient Q(x) of degree n − 1 and a constant remainder R ∈ ℝ. Ruffini’s grid arranges all coefficients of P(x) from highest to lowest degree along the top row.',
        'Golden rule to avoid mistakes: any missing intermediate power (such as a missing x² term in x³ − 5x + 2) must be padded with a 0 placeholder. Moreover, when dividing by (x + a), place −a on the left side because x + a = x − (−a).',
      ],
      keyPoints: [
        'Step 1: Arrange P(x) in descending powers and insert 0 for every missing degree term.',
        'Step 2: Write r = a on the left and bring down the leading coefficient directly into the bottom row.',
        'Step 3: Multiply the latest bottom value by a, write the product in the next column, and add vertically.',
        'Step 4: The rightmost bottom cell is the remainder R; all preceding values form the coefficients of Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Division by (x − 2) with non-zero remainder',
          problem: 'Divide P(x) = 2x³ − 4x² + 3x − 5 by (x − 2).',
          stepsLatex: [
            '\\text{Bring down } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'Quotient Q(x) = 2x² + 3 and remainder R = 1. Identity: 2x³ − 4x² + 3x − 5 = (x − 2)(2x² + 3) + 1.',
        },
        'ex-ruf-2': {
          label: 'Incomplete polynomial divided by (x + 2)',
          problem: 'Divide P(x) = x⁴ − 5x² + 4 by (x + 2), inserting zero placeholders for x³ and x.',
          stepsLatex: [
            '\\text{Full coefficients: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '\\text{Bring down } 1 \\to 1(-2)=-2 \\to 0+(-2)=-2',
            '-2(-2)=4 \\to -5+4=-1 \\to -1(-2)=2 \\to 0+2=2',
            '2(-2)=-4 \\to 4+(-4)=0 \\implies R = 0',
          ],
          conclusion: 'Exact division: Q(x) = x³ − 2x² − x + 2 and R = 0. Hence x = −2 is a root of P(x).',
        },
        'ex-ruf-3': {
          label: 'Linear divisor with leading coefficient ≠ 1: (2x − 1)',
          problem: 'To apply Ruffini with (2x − 1), factor 2(x − 1/2), divide by (x − 1/2), and then divide Q(x) by 2.',
          stepsLatex: [
            '\\text{Apply Ruffini with } r = \\tfrac{1}{2} \\text{ on } [2,\\; -3,\\; -2,\\; 3]',
            '\\text{Bottom sums: } [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q_{\\text{aux}}(x) = 2x^2 - 2x - 3, \\quad R = \\tfrac{3}{2}',
            'Q(x) = \\frac{Q_{\\text{aux}}(x)}{2} = x^2 - x - \\frac{3}{2}',
          ],
          conclusion: 'Important: the remainder R = 3/2 is NOT divided by 2; only the quotient Q(x) is scaled by 1/2.',
        },
      },
    },
    horner: {
      title: "Horner's Method (Nested Evaluation & General Tabular Division)",
      lead: 'William George Horner (1819) formalized the algorithm that generalizes synthetic division in two powerful ways: evaluating P(x₀) in optimal O(n) multiplications via nested brackets, and dividing P(x) by any polynomial D(x) of arbitrary degree m ≥ 1.',
      paragraphs: [
        'Nested Evaluation: computing 2(3)⁴ − 3(3)³ + 5(3)² − 2(3) + 7 directly requires calculating powers 3², 3³, and 3⁴. Rewriting P(x) in nested parentheses requires strictly n multiplications and n additions with zero power operations, minimizing floating-point rounding error and speeding up mental math.',
        'General Horner Division for P(x) ÷ (d₀xᵐ + d₁xᵐ⁻¹ + … + dₘ): place all dividend coefficients along the top row. In the left column, write d₀ at the top unchanged, followed below by the remaining divisor coefficients with negated signs (−d₁, −d₂, …). A vertical divider splits the rightmost m columns (Remainder R(x)) from the leftmost columns (Quotient Q(x)).',
        'In every quotient column, sum vertically, divide by d₀ to obtain the next quotient term, and multiply across horizontally by the negated divisor tail. Once past the vertical divider into the remainder zone, simply add columns vertically without dividing by d₀.',
      ],
      keyPoints: [
        'Nested evaluation uses exactly n multiplications for a degree-n polynomial (provably optimal).',
        'General Horner division handles quadratic, cubic, and non-monic divisors (d₀ ≠ 1) in a single compact table.',
        'Ruffini’s rule is simply the special case of Horner where D(x) = x − a (degree m = 1 and d₀ = 1).',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Nested evaluation of P(3)',
          problem: 'Evaluate P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 at x₀ = 3 using Horner’s nested form.',
          stepsLatex: [
            'b_0 = 2',
            'b_1 = 2(3) - 3 = 3',
            'b_2 = 3(3) + 5 = 14',
            'b_3 = 14(3) - 2 = 40',
            'b_4 = 40(3) + 7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Only 4 simple multiplications were needed instead of computing 3⁴ = 81 and 3³ = 27.',
        },
        'ex-hor-2': {
          label: 'General Horner division by monic quadratic divisor',
          problem: 'Divide P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 by D(x) = x² − 2x + 3.',
          stepsLatex: [
            '\\text{Col 0: } q_2 = 2 / 1 = 2 \\to \\text{distribute } 2\\cdot(+2, -3) = (+4, -6)',
            '\\text{Col 1: } q_1 = (-3 + 4)/1 = 1 \\to \\text{distribute } 1\\cdot(+2, -3) = (+2, -3)',
            '\\text{Col 2: } q_0 = (5 - 6 + 2)/1 = 1 \\to \\text{distribute } 1\\cdot(+2, -3) = (+2, -3)',
            '\\text{Remainder (Cols 3–4): } r_1 = -2 - 3 + 2 = -3,\\quad r_0 = 7 - 3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 and R(x) = −3x + 4. Test interactive Horner tables under Theorems & Lab → Horner’s Method.',
        },
        'ex-hor-3': {
          label: 'General Horner division with NON-monic divisor (d₀ = 2)',
          problem: 'Divide P(x) = 6x³ + 5x² − 2x + 1 by D(x) = 2x² + x − 1.',
          stepsLatex: [
            '\\text{Col 0: } 6 \\div 2 = 3 \\to \\text{distribute } 3\\cdot(-1, +1) = (-3, +3)',
            '\\text{Col 1: } (5 - 3) \\div 2 = 1 \\to \\text{distribute } 1\\cdot(-1, +1) = (-1, +1)',
            '\\text{Remainder (do not divide by 2): Col 2: } -2 + 3 - 1 = 0,\\quad \\text{Col 3: } 1 + 1 = 2',
          ],
          conclusion: 'Quotient Q(x) = 3x + 1 and constant remainder R(x) = 2. Check: (2x² + x − 1)(3x + 1) + 2 = 6x³ + 5x² − 2x + 1.',
        },
      },
    },
    remainder: {
      title: 'Remainder Theorem & Mental Shortcuts',
      lead: 'The Remainder Theorem states that the numerical value P(a) equals the exact remainder R obtained when P(x) is divided by (x − a).',
      paragraphs: [
        'Immediate proof: by polynomial division, P(x) = (x − a)·Q(x) + R. Substituting x = a makes (a − a)·Q(a) vanish identically, leaving P(a) = 0·Q(a) + R = R.',
        'Instant algebraic shortcuts: P(0) is always the constant term a₀; P(1) equals the sum of all coefficients; and P(−1) equals the alternating sum (even-degree coefficients minus odd-degree coefficients).',
      ],
      keyPoints: [
        'At x = 1: P(1) = aₙ + aₙ₋₁ + … + a₁ + a₀ (direct coefficient sum).',
        'At x = −1: group even and odd exponents to evaluate signs mentally.',
        'Ideal for solving unknown parameter problems by setting P(a) = R directly.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Direct evaluation vs. synthetic division',
          problem: 'Find the remainder when P(x) = x⁴ − 3x² + 2x − 7 is divided by (x + 1).',
          stepsLatex: [
            '\\text{Divisor } (x + 1) = (x - (-1)) \\implies a = -1',
            'P(-1) = (-1)^4 - 3(-1)^2 + 2(-1) - 7 = 1 - 3 - 2 - 7 = -11',
          ],
          conclusion: 'The remainder is R = −11 without performing term-by-term division.',
        },
        'ex-rem-2': {
          label: 'Solving for unknown parameter k',
          problem: 'Find k such that P(x) = 2x³ + kx² − 5x + 6 leaves remainder R = 8 when divided by (x − 2).',
          stepsLatex: [
            '\\text{By the Remainder Theorem: } P(2) = 8',
            '2(2)^3 + k(2)^2 - 5(2) + 6 = 8',
            '16 + 4k - 10 + 6 = 8 \\implies 12 + 4k = 8',
            '4k = -4 \\implies k = -1',
          ],
          conclusion: 'With k = −1 we get P(2) = 16 − 4 − 10 + 6 = 8. Practice randomized k-drills in the Practice tab.',
        },
      },
    },
    factor: {
      title: 'Factor Theorem, Root Multiplicity & Complete Factorization',
      lead: 'Direct corollary of the Remainder Theorem: (x − a) divides P(x) evenly if and only if a is a root of P(x), i.e., P(a) = 0.',
      paragraphs: [
        'Each time you discover a root a, Ruffini deflates the polynomial by one degree: P(x) = (x − a)·Q(x). All remaining roots lie inside Q(x), allowing successive deflation down to a quadratic factor.',
        'If a root r appears m times in the factorization, it has multiplicity m. Odd multiplicity crosses the x-axis, while even multiplicity (m = 2, 4, …) touches the x-axis tangentially without changing sign—satisfying both P(r) = 0 and P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Complete factorization with repeated root',
          problem: 'Factor P(x) = x³ − 3x + 2 completely.',
          stepsLatex: [
            '\\text{Coefficient sum: } P(1) = 1 - 3 + 2 = 0 \\implies (x - 1) \\text{ is a factor.}',
            '\\text{Ruffini with } r = 1 \\text{ on } [1, 0, -3, 2] \\implies Q(x) = x^2 + x - 2',
            '\\text{Test } r = 1 \\text{ again in } Q(x): Q(1) = 1 + 1 - 2 = 0 \\implies Q(x) = (x - 1)(x + 2)',
            'P(x) = (x - 1)^2 (x + 2)',
          ],
          conclusion: 'r = 1 is a double root (multiplicity 2, tangent bounce and P′(1) = 0), while r = −2 is a simple root.',
        },
        'ex-fac-2': {
          label: 'Linear factor + irreducible quadratic over ℝ',
          problem: 'Factor P(x) = x³ − 2x² + 4x − 8 over ℝ and over ℂ.',
          stepsLatex: [
            '\\text{Test } r = 2: P(2) = 8 - 8 + 8 - 8 = 0',
            '\\text{Ruffini with } r = 2 \\implies Q(x) = x^2 + 4',
            '\\text{Over } \\mathbb{R}[x]: P(x) = (x - 2)(x^2 + 4)',
            '\\text{Over } \\mathbb{C}[x]: P(x) = (x - 2)(x - 2i)(x + 2i)',
          ],
          conclusion: 'When the quadratic quotient has discriminant Δ < 0, it yields a complex conjugate pair a ± bi.',
        },
      },
    },
    rational: {
      title: "Rational Root Theorem (p/q), Descartes' Rule & Cauchy Bound",
      lead: 'For integer-coefficient polynomials, any rational root p/q in lowest terms must have numerator p dividing the constant term a₀ and denominator q dividing the leading coefficient aₙ.',
      paragraphs: [
        'Why is this true? Substituting x = p/q into aₙxⁿ + … + a₁x + a₀ = 0 and multiplying by qⁿ yields aₙpⁿ + q(…) + a₀qⁿ = 0. Since gcd(p, q) = 1, p must divide a₀ and q must divide aₙ.',
        'To avoid blind guesswork, combine three filters: (1) Descartes’ Rule of Signs bounds positive real roots by coefficient sign changes; (2) Cauchy’s Bound guarantees |r| ≤ 1 + max|aᵢ|/|aₙ|; (3) if a₀ = 0, factor out xᵏ first.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Non-monic cubic with fractional root',
          problem: 'Find all roots of P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: [
            'p \\mid 3 \\implies \\pm 1,\\; \\pm 3; \\qquad q \\mid 2 \\implies \\pm 1,\\; \\pm 2',
            '\\text{Candidates } \\pm p/q: \\pm 1,\\; \\pm 3,\\; \\pm\\tfrac{1}{2},\\; \\pm\\tfrac{3}{2}',
            'P(1) = 2 + 3 - 8 + 3 = 0 \\implies Q_1(x) = 2x^2 + 5x - 3',
            'Q_1(\\tfrac{1}{2}) = 2(\\tfrac{1}{4}) + \\tfrac{5}{2} - 3 = 0 \\implies 2x^2 + 5x - 3 = 2(x - \\tfrac{1}{2})(x + 3)',
          ],
          conclusion: 'Exact factorization: P(x) = 2(x − 1)(x − 1/2)(x + 3) = (x − 1)(2x − 1)(x + 3).',
        },
        'ex-rat-2': {
          label: 'Degree-4 analysis with Descartes & Cauchy Bound',
          problem: 'Analyze P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: [
            '\\text{Signs of } P(x): (+, -, -, +, +) \\implies 2 \\text{ changes (2 or 0 positive roots).}',
            '\\text{Cauchy Bound: } |r| \\le 1 + \\frac{\\max(|-3|,|-12|,|7|,|6|)}{2} = 1 + 6 = 7',
            '\\text{Roots found: } x \\in \\{-2,\\; -\\tfrac{1}{2},\\; 1,\\; 3\\}',
            'P(x) = (x + 2)(2x + 1)(x - 1)(x - 3)',
          ],
          conclusion: 'All four roots lie inside [−7, 7], matching 2 positive roots (1, 3) and 2 negative roots (−2, −1/2).',
        },
      },
    },
    vieta: {
      title: "Vieta's Formulas, Derivatives & Lagrange Interpolation",
      lead: 'Polynomial coefficients directly encode global root sums and products (Vieta), local extrema via P′(x) = 0, and unique curve reconstruction through data points (Lagrange).',
      paragraphs: [
        'By Vieta’s formulas, for any degree-n polynomial with roots r₁, …, rₙ (counting multiplicity and complex roots), the sum of roots equals −aₙ₋₁ / aₙ and their product equals (−1)ⁿ · a₀ / aₙ—an instant sanity check on any solution.',
        'In differential calculus, roots of P′(x) = 0 locate local maxima, minima, and horizontal inflection points, classified by the sign of P″(x). Meanwhile, Lagrange interpolation constructs the unique polynomial of degree ≤ n − 1 passing through n given points (xᵢ, yᵢ).',
      ],
      examples: {
        'ex-via-1': {
          label: 'Vieta root verification & local extrema',
          problem: 'For P(x) = x³ − 6x² + 11x − 6, verify Vieta’s identities and locate local extrema.',
          stepsLatex: [
            '\\text{Roots: } 1, 2, 3 \\implies 1+2+3 = 6 = -(-6)/1,\\quad 1\\cdot 2\\cdot 3 = 6 = (-1)^3(-6)/1',
            "P'(x) = 3x^2 - 12x + 11 = 0 \\implies x = \\frac{12 \\pm \\sqrt{144 - 132}}{6} = 2 \\pm \\frac{\\sqrt{3}}{3}",
            "P''(x) = 6x - 12 \\implies x \\approx 1.423 \\text{ local max } (P'' < 0),\\; x \\approx 2.577 \\text{ local min } (P'' > 0)",
          ],
          conclusion: 'The Solver tab automatically computes P′(x), P″(x), ∫P(x)dx, Vieta, Descartes, and tangent lines.',
        },
        'ex-via-2': {
          label: 'Quadratic Lagrange interpolation through 3 points',
          problem: 'Find the parabola P(x) passing through (0, 1), (1, 3), and (2, 9).',
          stepsLatex: [
            'L_0(x) = \\frac{(x-1)(x-2)}{(0-1)(0-2)} = \\frac{x^2 - 3x + 2}{2}',
            'L_1(x) = \\frac{x(x-2)}{1(-1)} = -x^2 + 2x, \\qquad L_2(x) = \\frac{x(x-1)}{2(1)} = \\frac{x^2 - x}{2}',
            'P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1',
          ],
          conclusion: 'Checking values: P(0) = 1, P(1) = 3, and P(2) = 9. Try custom point sets in Theorems & Lab → Interpolation.',
        },
      },
    },
  },
};

export const EU_COPY: LocalizedArticleCopy = {
  kicker: 'Gida Akademiko Osoa · Aljebra Polinomikoa eta Kalkulua',
  title: 'Ruffini Erregela, Horner Metodoa eta Polinomioen Teoremen Eskuliburu Osoa',
  subtitle:
    'Zatiketa sintetiko klasikotik Hornerren ebaluazio habiaratura eta taula orokorrera: Hondarraren, Faktorearen eta Erro Arrazionalen teoremak, anizkoiztasuna, Vieta, Descartes eta kalkulua 14 adibide ebatzirekin.',
  tocTitle: 'Artikuluaren aurkibidea',
  tryInSolverLabel: 'Ireki Ebazlean',
  exampleBadge: 'Adibide ebatzia',
  stepsTitle: 'Pausoz pausoko garapena',
  conclusionTitle: 'Ondorioa',
  sections: {
    ruffini: {
      title: 'Ruffini erregela (Zatiketa sintetikoa x − a binomioarekin)',
      lead: 'Ruffini erregela edozein P(x) polinomio (x − a) binomio linealaz zatitzeko algoritmo azkarra da, zatiketa luzea bi errenkadatako batuketa eta biderketetara murrizten duena.',
      paragraphs: [
        'n. mailako P(x) polinomioa (x − a)-rekin zatitzean, Q(x) zatidura bakarra (n − 1 mailakoa) eta R hondar konstantea lortzen dira. Goiko errenkadan P(x)-ren koefiziente guztiak ordenatzen dira maila handienetik txikienera.',
        'Urrezko araua: falta den edozein tarteko berreturaren lekuan (adibidez x² falta bada x³ − 5x + 2 polinomioan) derrigorrez 0 jarri behar da. Gainera, (x + a)-rekin zatitzean, ezkerrean −a ipintzen da, x + a = x − (−a) delako.',
      ],
      keyPoints: [
        '1. pausoa: Ordenatu P(x) eta bete zeroekin falta diren maila guztiak.',
        '2. pausoa: Jarri r = a ezkerrean eta jaitsi zuzenean koefiziente nagusia.',
        '3. pausoa: Biderkatu jaitsitako balioa a-rekin, idatzi hurrengo zutabean eta batu bertikalki.',
        '4. pausoa: Azken balioa R hondarra da; aurrekoak Q(x) zatiduraren koefizienteak dira.',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Zero ez den hondarreko zatiketa (x − 2)-rekin',
          problem: 'Zatitu P(x) = 2x³ − 4x² + 3x − 5 polinomioa (x − 2) binomioarekin.',
          stepsLatex: [
            '\\text{Jaitsi } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'Zatidura Q(x) = 2x² + 3 da eta hondarra R = 1.',
        },
        'ex-ruf-2': {
          label: 'Polinomio osatugabea eta (x + 2) zatitzailea',
          problem: 'Zatitu P(x) = x⁴ − 5x² + 4 zati (x + 2), x³ eta x-ren lekuetan 0 jarrita.',
          stepsLatex: [
            '\\text{Koefiziente osoak: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to 1(-2)=-2 \\to 0-2=-2 \\to -2(-2)=4 \\to -5+4=-1',
            '-1(-2)=2 \\to 0+2=2 \\to 2(-2)=-4 \\to 4-4=0 \\implies R = 0',
          ],
          conclusion: 'Zatiketa zehatza: Q(x) = x³ − 2x² − x + 2 eta R = 0; x = −2 erroa da.',
        },
        'ex-ruf-3': {
          label: 'Koefiziente nagusia ≠ 1 duen zatitzailea: (2x − 1)',
          problem: 'Ruffini erabiltzeko (2x − 1)-ekin, zatitu (x − 1/2)-rekin eta gero zatitu Q(x) 2z.',
          stepsLatex: [
            '\\text{Ruffini } r = \\tfrac{1}{2} \\text{ balioarekin: } [2,\\; -3,\\; -2,\\; 3]',
            '\\text{Beheko baturak: } [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'Hondarra R = 3/2 EZ da 2z zatitzen; soilik Q(x) zatitzen da 2z.',
        },
      },
    },
    horner: {
      title: 'Horner metodoa (Ebaluazio Habiaratua eta Zatiketa Orokorra)',
      lead: 'Horner metodoak bi aplikazio nagusi ditu: P(x₀) ebaluatzea O(n) biderketatan eta P(x) edozein m ≥ 1 mailako D(x) polinomioaz zatitzea taula bakar batean.',
      paragraphs: [
        'Ebaluazio habiaratua: x², x³, … berreketak kalkulatu beharrean, parentesi habiaratuen bidez n biderketa eta n batuketa bakarrik behar dira.',
        'Horner zatiketa orokorra: goian zatikizuna jartzen da; ezkerrean d₀ goian bere zeinuarekin eta azpian −d₁, −d₂, … zeinua aldatuta. Marra bertikalak eskuineko m zutabeak (Hondarra) eta ezkerrekoak (Zatidura) bereizten ditu.',
      ],
      keyPoints: [
        'n. mailako polinomio bat ebaluatzeko n biderketa besterik ez ditu behar.',
        'Zatitzaile koadratiko, kubiko eta ez-monikoekin (d₀ ≠ 1) funtzionatzen du.',
        'Ruffini erregela D(x) = x − a kasu berezia besterik ez da.',
      ],
      examples: {
        'ex-hor-1': {
          label: 'P(3)-ren ebaluazio habiaratua',
          problem: 'Kalkulatu P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 balioa x₀ = 3 puntuan.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3)=127',
          ],
          conclusion: '4 biderketa sinple bakarrik behar izan dira.',
        },
        'ex-hor-2': {
          label: 'Horner zatiketa orokorra zatitzaile koadratikoarekin',
          problem: 'Zatitu P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 zati D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4, -6),\\quad q_1 = 1 \\to (+2, -3),\\quad q_0 = 1 \\to (+2, -3)',
            '\\text{Hondarra: } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 eta R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Horner zatiketa zatitzaile ez-monikoarekin (d₀ = 2)',
          problem: 'Zatitu P(x) = 6x³ + 5x² − 2x + 1 zati D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3, +3),\\quad (5-3)\\div 2 = 1 \\to (-1, +1)',
            '\\text{Hondarra: } -2+3-1 = 0,\\quad 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 eta R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Hondarraren Teorema eta Kalkulu Azkarrak',
      lead: 'P(x) polinomioa (x − a)-rekin zatitzean lortzen den R hondarra P(a) balioa da zehazki.',
      paragraphs: [
        'Froga: P(x) = (x − a)Q(x) + R berdintzan x = a ordezkatzean (a − a)Q(a) = 0 egiten da, beraz P(a) = R.',
        'Lasterbideak: P(0) = a₀ gai askea da; P(1) koefiziente guztien batura da; P(−1) batura alternatua da.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Ordezpen zuzena (x + 1)-ekin',
          problem: 'Aurkitu P(x) = x⁴ − 3x² + 2x − 7 zati (x + 1) egitean lortzen den hondarra.',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'Hondarra R = −11 da zatiketarik egin gabe.',
        },
        'ex-rem-2': {
          label: 'k parametro ezezaguna aurkitzea',
          problem: 'Kalkulatu k, P(x) = 2x³ + kx² − 5x + 6 zati (x − 2) egitean R = 8 emateko.',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'k = −1 balioarekin P(2) = 8 betetzen da.',
        },
      },
    },
    factor: {
      title: 'Faktorearen Teorema eta Anizkoiztasuna',
      lead: '(x − a) P(x)-ren faktorea da baldin eta soilik baldin P(a) = 0.',
      paragraphs: [
        'Erro bat aurkitzean, Ruffinik polinomioaren maila bat jaisten du: P(x) = (x − a)Q(x).',
        'Erro bikoiti anizkoiztasunekoek (m = 2, 4…) X ardatza ukitzen dute gurutzatu gabe, eta P(r) = P′(r) = 0 betetzen dute.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Erro anizkoitzeko faktorizazioa',
          problem: 'Faktorizatu P(x) = x³ − 3x + 2.',
          stepsLatex: ['P(1) = 0 \\implies Q(x) = x^2 + x - 2 = (x-1)(x+2)', 'P(x) = (x-1)^2(x+2)'],
          conclusion: 'r = 1 erro bikoitza da eta r = −2 erro bakuna.',
        },
        'ex-fac-2': {
          label: 'Faktore irreduziblea ℝ-n eta erro konplexuak ℂ-n',
          problem: 'Faktorizatu P(x) = x³ − 2x² + 4x − 8.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Δ < 0 denean erro konplexu konjokatuak agertzen dira.',
        },
      },
    },
    rational: {
      title: 'Erro Arrazionalen Teorema (p/q), Descartes eta Cauchy',
      lead: 'Koefiziente osoak dituen P(x)-n, p/q erro arrazional orotan p-k a₀ zatitzen du eta q-k aₙ.',
      paragraphs: [
        'Descartesen zeinu-arauak erro positibo eta negatiboen kopuru maximoa mugatzen du, eta Cauchyren mugak |r| ≤ 1 + max|aᵢ|/|aₙ| tartea bermatzen du.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Erro zatikidun kubiko ez-monikoa',
          problem: 'Aurkitu P(x) = 2x³ + 3x² − 8x + 3 polinomioaren erroak.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Erroak x = 1, 1/2 eta −3 dira.',
        },
        'ex-rat-2': {
          label: '4. mailako azterketa Descartes eta Cauchyrekin',
          problem: 'Aztertu P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Erro guztiak [−7, 7] tartean daude.',
        },
      },
    },
    vieta: {
      title: 'Vietaren Formulak, Deribatuak eta Interpolazioa',
      lead: 'Koefizienteek erroen batura eta biderkadura (Vieta), mutur lokalak (P′(x) = 0) eta Lagrangeren interpolazioa gordetzen dituzte.',
      paragraphs: [
        'Erroen batura −aₙ₋₁/aₙ da eta biderkadura (−1)ⁿa₀/aₙ. P′(x) = 0 ekuazioak maximo eta minimo lokalak ematen ditu.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Vieta egiaztapena eta mutur lokalak',
          problem: 'Egiaztatu P(x) = x³ − 6x² + 11x − 6-ren Vietaren formulak eta muturrak.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'Ebatzi fitxan deribatuak, integrala eta ukitzailea ikus ditzakezu.',
        },
        'ex-via-2': {
          label: 'Lagrangeren interpolazioa 3 puntutik',
          problem: 'Aurkitu (0, 1), (1, 3) eta (2, 9) puntuetatik igarotzen den parabola.',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'P(0)=1, P(1)=3 eta P(2)=9 betetzen dira.',
        },
      },
    },
  },
};

export const DE_COPY: LocalizedArticleCopy = {
  kicker: 'Vollständiges Fachhandbuch · Polynomalgebra & Analysis',
  title: 'Umfassendes Handbuch: Ruffini-Regel, Horner-Schema & Polynomsätze',
  subtitle:
    'Von der synthetischen Division über das verschachtelte Horner-Verfahren bis zur allgemeinen Horner-Tabellendivision, Rest- und Faktorsatz, rationale Nullstellen, Vieta, Descartes und Differentialrechnung mit 14 Schritt-für-Schritt-Beispielen.',
  tocTitle: 'Inhaltsverzeichnis',
  tryInSolverLabel: 'Im Löser öffnen',
  exampleBadge: 'Durchgerechnetes Beispiel',
  stepsTitle: 'Schrittweise Herleitung',
  conclusionTitle: 'Ergebnis',
  sections: {
    ruffini: {
      title: 'Ruffini-Regel (Synthetische Division durch x − a)',
      lead: 'Die Ruffini-Regel ist ein schnelles Verfahren zur Division eines Polynoms P(x) durch einen Linearfaktor (x − a), das die schriftliche Polynomdivision auf Additionen und Multiplikationen in zwei Zeilen reduziert.',
      paragraphs: [
        'Bei der Division von P(x) vom Grad n durch (x − a) entstehen ein eindeutiger Quotient Q(x) vom Grad n − 1 und ein konstanter Rest R. In der oberen Zeile stehen alle Koeffizienten von P(x) in absteigender Reihenfolge.',
        'Wichtige Regel: Fehlende Zwischenpotenzen (z. B. fehlendes x² bei x³ − 5x + 2) müssen zwingend mit 0 aufgefüllt werden. Bei Teilung durch (x + a) steht links −a, da x + a = x − (−a).',
      ],
      keyPoints: [
        'Schritt 1: Polynom absteigend ordnen und fehlende Glieder mit 0 ergänzen.',
        'Schritt 2: r = a links notieren und den Leitkoeffizienten direkt nach unten ziehen.',
        'Schritt 3: Unteren Wert mit a multiplizieren, in die nächste Spalte schreiben und addieren.',
        'Schritt 4: Der letzte Wert ist der Rest R; die Werte davor bilden den Quotienten Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Division durch (x − 2) mit Rest ≠ 0',
          problem: 'Dividiere P(x) = 2x³ − 4x² + 3x − 5 durch (x − 2).',
          stepsLatex: [
            '2 \\text{ herunterziehen} \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'Quotient Q(x) = 2x² + 3 und Rest R = 1.',
        },
        'ex-ruf-2': {
          label: 'Unvollständiges Polynom geteilt durch (x + 2)',
          problem: 'Dividiere P(x) = x⁴ − 5x² + 4 durch (x + 2) mit Nullstellenhaltern für x³ und x.',
          stepsLatex: [
            '\\text{Koeffizienten: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to -2 \\to -2 \\to +4 \\to -1 \\to +2 \\to +2 \\to -4 \\to 0',
          ],
          conclusion: 'Exakte Division: Q(x) = x³ − 2x² − x + 2 und R = 0; x = −2 ist Nullstelle.',
        },
        'ex-ruf-3': {
          label: 'Nicht-normierter Linearfaktor: (2x − 1)',
          problem: 'Teile erst durch (x − 1/2) und anschließend Q(x) durch 2.',
          stepsLatex: [
            '\\text{Ruffini mit } r = \\tfrac{1}{2} \\text{ auf } [2,\\; -3,\\; -2,\\; 3] \\implies [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'Der Rest R = 3/2 wird NICHT durch 2 geteilt — nur der Quotient Q(x).',
        },
      },
    },
    horner: {
      title: 'Horner-Schema (Verschachtelte Auswertung & Allgemeine Division)',
      lead: 'Das Horner-Schema verallgemeinert die synthetische Division in zwei Richtungen: Auswertung von P(x₀) in optimalen O(n)-Schritten und Division durch jedes Polynom D(x) vom Grad m ≥ 1.',
      paragraphs: [
        'Verschachtelte Auswertung: Statt Potenzen x², x³, … einzeln zu berechnen, genügen genau n Multiplikationen und n Additionen.',
        'Allgemeine Horner-Division: Oben stehen die Koeffizienten von P(x), links oben d₀ unverändert und darunter −d₁, −d₂, … mit umgekehrten Vorzeichen. Eine vertikale Linie trennt rechts m Spalten für den Rest R(x) ab; in den Quotientenspalten wird die Spaltensumme durch d₀ geteilt.',
      ],
      keyPoints: [
        'Nur n Multiplikationen für ein Polynom vom Grad n (beweisbar optimal).',
        'Funktioniert für quadratische, kubische und nicht-normierte Teiler (d₀ ≠ 1).',
        'Ruffini ist der Spezialfall mit D(x) = x − a (Grad 1, d₀ = 1).',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Auswertung von P(3) mit dem Horner-Schema',
          problem: 'Berechne P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 an x₀ = 3.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Nur 4 Multiplikationen ohne Berechnung von 3⁴ = 81.',
        },
        'ex-hor-2': {
          label: 'Horner-Division durch quadratischen Divisor',
          problem: 'Teile P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 durch D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4,-6),\\quad q_1 = 1 \\to (+2,-3),\\quad q_0 = 1 \\to (+2,-3)',
            '\\text{Rest: } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 und R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Nicht-normierter Divisor (d₀ = 2)',
          problem: 'Teile P(x) = 6x³ + 5x² − 2x + 1 durch D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3,+3),\\quad (5-3)\\div 2 = 1 \\to (-1,+1)',
            '\\text{Rest (ohne } \\div 2\\text{): } -2+3-1 = 0,\\; 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 und R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Restsatz & Rechentricks',
      lead: 'Der Funktionswert P(a) stimmt exakt mit dem Rest R der Polynomdivision P(x) ÷ (x − a) überein.',
      paragraphs: [
        'Beweis: Aus P(x) = (x − a)Q(x) + R folgt für x = a sofort P(a) = 0·Q(a) + R = R.',
        'Schnelltests: P(0) = a₀; P(1) ist die Summe aller Koeffizienten; P(−1) die alternierende Summe.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Rest bei Teilung durch (x + 1)',
          problem: 'Bestimme den Rest von P(x) = x⁴ − 3x² + 2x − 7 geteilt durch (x + 1).',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'Der Rest ist R = −11.',
        },
        'ex-rem-2': {
          label: 'Unbekannten Parameter k bestimmen',
          problem: 'Bestimme k so, dass P(x) = 2x³ + kx² − 5x + 6 bei Teilung durch (x − 2) den Rest R = 8 lässt.',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'Mit k = −1 gilt P(2) = 8.',
        },
      },
    },
    factor: {
      title: 'Faktorsatz & Vielfachheit von Nullstellen',
      lead: '(x − a) ist genau dann ein Linearfaktor von P(x), wenn P(a) = 0 gilt.',
      paragraphs: [
        'Bei gerader Vielfachheit m (z. B. m = 2) berührt der Graph die x-Achse tangential ohne Vorzeichenwechsel: P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Mehrfache Nullstelle faktorisieren',
          problem: 'Faktorisiere P(x) = x³ − 3x + 2 vollständig.',
          stepsLatex: ['P(1)=0 \\implies Q(x)=x^2+x-2=(x-1)(x+2)', 'P(x)=(x-1)^2(x+2)'],
          conclusion: 'r = 1 hat Vielfachheit 2, r = −2 ist einfache Nullstelle.',
        },
        'ex-fac-2': {
          label: 'Irreduzibler quadratischer Faktor über ℝ',
          problem: 'Faktorisiere P(x) = x³ − 2x² + 4x − 8 in ℝ und ℂ.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Diskriminante Δ < 0 liefert konjugiert komplexe Nullstellen.',
        },
      },
    },
    rational: {
      title: 'Satz über rationale Nullstellen (p/q), Descartes & Cauchy',
      lead: 'Bei ganzzahligen Koeffizienten teilt jeder Zähler p einer rationalen Nullstelle p/q das Absolutglied a₀ und q den Leitkoeffizienten aₙ.',
      paragraphs: [
        'Die Descartessche Vorzeichenregel und die Cauchy-Schranke |r| ≤ 1 + max|aᵢ|/|aₙ| grenzen mögliche Nullstellen stark ein.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Nicht-normiertes kubisches Polynom',
          problem: 'Finde alle Nullstellen von P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Nullstellen: x = 1, 1/2 und −3.',
        },
        'ex-rat-2': {
          label: 'Grad 4 mit Descartes & Cauchy',
          problem: 'Untersuche P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Alle Nullstellen liegen in [−7, 7].',
        },
      },
    },
    vieta: {
      title: 'Satz von Vieta, Ableitungen & Lagrange-Interpolation',
      lead: 'Koeffizienten kodieren Summe und Produkt der Nullstellen (Vieta), Extremwerte über P′(x) = 0 sowie das eindeutige Interpolationspolynom.',
      paragraphs: [
        'Nach Vieta gilt ∑rᵢ = −aₙ₋₁/aₙ und ∏rᵢ = (−1)ⁿa₀/aₙ. P′(x) = 0 liefert lokale Extrema.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Vieta-Probe & lokale Extrema',
          problem: 'Überprüfe Vieta und berechne Extrema für P(x) = x³ − 6x² + 11x − 6.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'Im Tab Löser werden P′(x), P″(x), Integral und Tangente automatisch berechnet.',
        },
        'ex-via-2': {
          label: 'Lagrange-Interpolation durch 3 Punkte',
          problem: 'Finde die Parabel durch (0, 1), (1, 3) und (2, 9).',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'P(0)=1, P(1)=3 und P(2)=9 sind erfüllt.',
        },
      },
    },
  },
};

export const PL_COPY: LocalizedArticleCopy = {
  kicker: 'Kompletny Przewodnik Akademicki · Algebra Wielomianów i Analiza',
  title: 'Podręcznik: Schemat Ruffiniego, Metoda Hornera i Twierdzenia o Wielomianach',
  subtitle:
    'Od dzielenia syntetycznego po zagnieżdżone obliczanie i tabelę ogólną Hornera, twierdzenie o reszcie, Bézouta, pierwiastki wymierne p/q, wzory Viète’a, regułę Kartezjusza i rachunek różniczkowy na 14 przykładach.',
  tocTitle: 'Spis treści artykułu',
  tryInSolverLabel: 'Otwórz w Rozwiązywaczu',
  exampleBadge: 'Rozwiązany przykład',
  stepsTitle: 'Rozwiązanie krok po kroku',
  conclusionTitle: 'Wniosek',
  sections: {
    ruffini: {
      title: 'Schemat Ruffiniego (Dzielenie syntetyczne przez x − a)',
      lead: 'Schemat Ruffiniego to szybki algorytm dzielenia wielomianu P(x) przez dwumian (x − a), sprowadzający dzielenie pisemne do prostych mnożeń i dodań w dwóch wierszach.',
      paragraphs: [
        'Dzieląc wielomian stopnia n przez (x − a), otrzymujemy iloraz Q(x) stopnia n − 1 oraz stałą resztę R. W górnym wierszu zapisujemy wszystkie współczynniki od najwyższej potęgi.',
        'Złota zasada: brakujące wyrazy pośrednie (np. brak x² w x³ − 5x + 2) należy bezwzględnie uzupełnić zerem. Przy dzieleniu przez (x + a) po lewej wpisujemy −a.',
      ],
      keyPoints: [
        'Krok 1: Uporządkuj wyrazy malejąco i wstaw 0 dla każdej brakującej potęgi.',
        'Krok 2: Wpisz r = a po lewej i przepisz współczynnik wiodący do dolnego wiersza.',
        'Krok 3: Pomnóż ostatni dolny wynik przez a, wpisz w kolejnej kolumnie i dodaj w pionie.',
        'Krok 4: Ostatnia liczba na dole to reszta R; wcześniejsze tworzą iloraz Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Dzielenie przez (x − 2) z niezerową resztą',
          problem: 'Podziel P(x) = 2x³ − 4x² + 3x − 5 przez (x − 2).',
          stepsLatex: [
            '\\text{Przepisujemy } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'Iloraz Q(x) = 2x² + 3 oraz reszta R = 1.',
        },
        'ex-ruf-2': {
          label: 'Wielomian niepełny dzielony przez (x + 2)',
          problem: 'Podziel P(x) = x⁴ − 5x² + 4 przez (x + 2), wpisując zera dla x³ i x.',
          stepsLatex: [
            '\\text{Współczynniki: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to -2 \\to -2 \\to +4 \\to -1 \\to +2 \\to +2 \\to -4 \\to 0',
          ],
          conclusion: 'Dzielenie bez reszty: Q(x) = x³ − 2x² − x + 2 oraz R = 0; x = −2 jest pierwiastkiem.',
        },
        'ex-ruf-3': {
          label: 'Dzielnik o współczynniku wiodącym ≠ 1: (2x − 1)',
          problem: 'Podziel najpierw przez (x − 1/2), a następnie podziel Q(x) przez 2.',
          stepsLatex: [
            '\\text{Schemat dla } r = \\tfrac{1}{2}:\\; [2,\\; -3,\\; -2,\\; 3] \\to [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'Reszty R = 3/2 NIE dzielimy przez 2 — dzielimy tylko iloraz Q(x).',
        },
      },
    },
    horner: {
      title: 'Schemat Hornera (Postać Zagnieżdżona i Dzielenie Ogólne)',
      lead: 'Metoda Hornera uogólnia schemat syntetyczny na dwa sposoby: obliczanie P(x₀) w czasie liniowym O(n) oraz dzielenie P(x) przez dowolny wielomian D(x) stopnia m ≥ 1.',
      paragraphs: [
        'Postać zagnieżdżona: zamiast obliczać x², x³, … wystarczy dokładnie n mnożeń i n dodawań.',
        'Ogólna tabela Hornera: u góry współczynniki P(x), w lewej kolumnie d₀ u góry bez zmiany znaku, a poniżej −d₁, −d₂, … ze znakami przeciwnymi. Pionowa linia oddziela m prawych kolumn reszty od kolumn ilorazu.',
      ],
      keyPoints: [
        'Tylko n mnożeń dla wielomianu stopnia n (optymalne obliczeniowo).',
        'Działa także dla dzielników kwadratowych, sześciennych i niemonicznych (d₀ ≠ 1).',
        'Schemat Ruffiniego jest szczególnym przypadkiem Hornera dla D(x) = x − a.',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Obliczanie P(3) schematem Hornera',
          problem: 'Oblicz wartość P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 w punkcie x₀ = 3.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Wystarczyły 4 proste mnożenia zamiast obliczania potęg 3⁴ i 3³.',
        },
        'ex-hor-2': {
          label: 'Ogólny schemat Hornera z dzielnikiem kwadratowym',
          problem: 'Podziel P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 przez D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4,-6),\\quad q_1 = 1 \\to (+2,-3),\\quad q_0 = 1 \\to (+2,-3)',
            '\\text{Reszta: } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 oraz R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Dzielnik niemoniczny (d₀ = 2)',
          problem: 'Podziel P(x) = 6x³ + 5x² − 2x + 1 przez D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3,+3),\\quad (5-3)\\div 2 = 1 \\to (-1,+1)',
            '\\text{Reszta: } -2+3-1 = 0,\\quad 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 oraz R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Twierdzenie o Reszcie i Skróty Obliczeniowe',
      lead: 'Wartość P(a) jest równa dokładnie reszcie R z dzielenia P(x) przez (x − a).',
      paragraphs: [
        'Dowód: w tożsamości P(x) = (x − a)Q(x) + R po podstawieniu x = a dostajemy P(a) = R.',
        'Skróty: P(0) = a₀; P(1) to suma wszystkich współczynników; P(−1) to suma naprzemienna.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Reszta z dzielenia przez (x + 1)',
          problem: 'Znajdź resztę z dzielenia P(x) = x⁴ − 3x² + 2x − 7 przez (x + 1).',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'Reszta wynosi R = −11.',
        },
        'ex-rem-2': {
          label: 'Wyznaczanie nieznanego parametru k',
          problem: 'Znajdź k, aby dzielenie P(x) = 2x³ + kx² − 5x + 6 przez (x − 2) dało resztę R = 8.',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'Dla k = −1 zachodzi P(2) = 8.',
        },
      },
    },
    factor: {
      title: 'Twierdzenie Bézouta i Krotność Pierwiastków',
      lead: 'Dwumian (x − a) dzieli wielomian P(x) wtedy i tylko wtedy, gdy P(a) = 0.',
      paragraphs: [
        'Przy parzystej krotności m wykres styka się z osią X bez zmiany znaku oraz P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Rozkład z pierwiastkiem wielokrotnym',
          problem: 'Rozłóż na czynniki P(x) = x³ − 3x + 2.',
          stepsLatex: ['P(1)=0 \\implies Q(x)=x^2+x-2=(x-1)(x+2)', 'P(x)=(x-1)^2(x+2)'],
          conclusion: 'r = 1 jest pierwiastkiem podwójnym, a r = −2 pojedynczym.',
        },
        'ex-fac-2': {
          label: 'Czynnik nierozkładalny w ℝ',
          problem: 'Rozłóż P(x) = x³ − 2x² + 4x − 8 w ℝ oraz ℂ.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Ujemny wyróżnik Δ < 0 daje parę sprzężonych pierwiastków zespolonych.',
        },
      },
    },
    rational: {
      title: 'Pierwiastki Wymierne (p/q), Reguła Kartezjusza i Cauchy',
      lead: 'Dla współczynników całkowitych w nieskracalnym pierwiastku p/q licznik p dzieli wyraz wolny a₀, a mianownik q dzieli współczynnik wiodący aₙ.',
      paragraphs: [
        'Reguła znaków Kartezjusza i ograniczenie Cauchy’ego |r| ≤ 1 + max|aᵢ|/|aₙ| pozwalają błyskawicznie zawęzić listę kandydatów.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Wielomian niemoniczny z pierwiastkiem ułamkowym',
          problem: 'Znajdź wszystkie pierwiastki P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Pierwiastki: x = 1, 1/2 oraz −3.',
        },
        'ex-rat-2': {
          label: 'Stopień 4 z regułą Kartezjusza i Cauchy’ego',
          problem: 'Zbadaj P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Wszystkie pierwiastki leżą w przedziale [−7, 7].',
        },
      },
    },
    vieta: {
      title: 'Wzory Viète’a, Pochodne i Interpolacja Lagrange’a',
      lead: 'Współczynniki kodują sumę i iloczyn pierwiastków (Viète), ekstrema lokalne przez P′(x) = 0 oraz jednoznaczną interpolację wielomianową.',
      paragraphs: [
        'Według wzorów Viète’a suma pierwiastków wynosi −aₙ₋₁/aₙ, a iloczyn (−1)ⁿa₀/aₙ.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Sprawdzenie Viète’a i ekstrema lokalne',
          problem: 'Zweryfikuj wzory Viète’a i znajdź ekstrema P(x) = x³ − 6x² + 11x − 6.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'Zakładka Rozwiąż automatycznie wyznacza P′(x), P″(x), całkę i styczną.',
        },
        'ex-via-2': {
          label: 'Interpolacja Lagrange’a przez 3 punkty',
          problem: 'Znajdź parabolę przechodzącą przez (0, 1), (1, 3) oraz (2, 9).',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'Wartości P(0)=1, P(1)=3 i P(2)=9 są spełnione dokładnie.',
        },
      },
    },
  },
};

export const ZH_COPY: LocalizedArticleCopy = {
  kicker: '完整学术指南 · 多项式代数与微积分',
  title: '综合手册：Ruffini 法则、Horner 算法与多项式定理',
  subtitle:
    '从经典的综合除法到 Horner 嵌套求值与一般表格除法，涵盖余数定理、因式定理、有理根定理、重根、韦达定理、笛卡尔符号法则及微积分，并附带分步实例详解。',
  tocTitle: '文章目录',
  tryInSolverLabel: '在求解器中打开',
  exampleBadge: '分步例题',
  stepsTitle: '分步推导过程',
  conclusionTitle: '结论',
  sections: {
    ruffini: {
      title: 'Ruffini 法则（除以 x − a 的综合除法）',
      lead: 'Ruffini 法则是一种高效的综合除法，用于将任意多项式 P(x) 除以线性二项式 (x − a)，将繁琐的长除法简化为两行快速的乘法与加法运算。',
      paragraphs: [
        '根据多项式带余除法定理，n 次多项式 P(x) 除以 (x − a) 存在唯一的 n − 1 次商式 Q(x) 与常数余数 R ∈ ℝ。Ruffini 表格按降幂顺序在首行排列全部系数。',
        '重要规则：缺失的幂次（例如 x³ − 5x + 2 中缺失的 x² 项）必须用 0 补位。此外，当除以 (x + a) 时，左侧写入 −a，因为 x + a = x − (−a)。',
      ],
      keyPoints: [
        '步骤 1：按降幂排列 P(x) 的系数，缺项补 0。',
        '步骤 2：左侧写下 r = a，将首项系数直接落入最底行。',
        '步骤 3：将底行最新数字乘以 a 填入下一列中行，随后与顶部系数纵向相加。',
        '步骤 4：底行最右侧数字即为余数 R，其余左侧数字构成商式 Q(x) 的系数。',
      ],
      examples: {
        'ex-ruf-1': {
          label: '除以 (x − 2) 且余数非零',
          problem: '计算 P(x) = 2x³ − 4x² + 3x − 5 除以 (x − 2)。',
          stepsLatex: [
            '\\text{首项落下 } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: '商式 Q(x) = 2x² + 3，余数 R = 1。恒等式：2x³ − 4x² + 3x − 5 = (x − 2)(2x² + 3) + 1。',
        },
        'ex-ruf-2': {
          label: '缺项多项式除以 (x + 2)',
          problem: '计算 P(x) = x⁴ − 5x² + 4 除以 (x + 2)，x³ 与 x 项补 0。',
          stepsLatex: [
            '\\text{完整系数: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to 1(-2)=-2 \\to 0+(-2)=-2',
            '-2(-2)=4 \\to -5+4=-1 \\to -1(-2)=2 \\to 0+2=2',
            '2(-2)=-4 \\to 4+(-4)=0 \\implies R = 0',
          ],
          conclusion: '整除：Q(x) = x³ − 2x² − x + 2，余数 R = 0。因此 x = −2 是 P(x) 的根。',
        },
        'ex-ruf-3': {
          label: '首项系数不为 1 的一次除式 (2x − 1)',
          problem: '将 (2x − 1) 写作 2(x − 1/2)，先以 r = 1/2 做 Ruffini 除法，再将商式系数除以 2。',
          stepsLatex: [
            '\\text{对 } [2,\\; -3,\\; -2,\\; 3] \\text{ 取 } r = \\tfrac{1}{2}',
            '\\text{底行结果: } [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q_{\\text{aux}}(x) = 2x^2 - 2x - 3, \\quad R = \\tfrac{3}{2}',
            'Q(x) = \\frac{Q_{\\text{aux}}(x)}{2} = x^2 - x - \\frac{3}{2}',
          ],
          conclusion: '注意：余数 R = 3/2 不除以 2，只需缩放商式 Q(x)。',
        },
      },
    },
    horner: {
      title: 'Horner 算法（嵌套求值与一般多项式除法）',
      lead: 'Horner 算法将 Ruffini 思想推广至两个方向：以 O(n) 线性复杂度求多项式值 P(x₀)，以及除以任意次数 m ≥ 1 的一般多项式 D(x)。',
      paragraphs: [
        '嵌套求值形式通过持续提取公因式 x 来减少乘法次数，避免了单独计算 x²、x³ 等高次幂。',
        '一般除法中，除式首项系数 d₀ 置于左上角，其余尾项取反 (-d₁, …, -dₘ) 放在左侧列；按列累加并除以 d₀ 后向右侧斜向分配乘积，最终自动划分为左侧商式区与右侧余式区。',
      ],
      keyPoints: [
        'n 次多项式求值仅需 n 次乘法与 n 次加法。',
        '除式首项系数为 d₀，除式其余系数取相反数参与表格分发。',
        '分界线左侧共 n − m + 1 列为商式，右侧 m 列直接相加得到余式 R(x)。',
      ],
      examples: {
        'ex-hor-1': {
          label: 'O(n) 嵌套形式求值 P(3)',
          problem: '用 Horner 嵌套形式计算 P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 在 x₀ = 3 处的值。',
          stepsLatex: [
            'P(x) = (((2x - 3)x + 5)x - 2)x + 7',
            'b_4 = 2 \\to b_3 = 2(3)-3 = 3 \\to b_2 = 3(3)+5 = 14',
            'b_1 = 14(3)-2 = 40 \\to b_0 = 40(3)+7 = 127',
          ],
          conclusion: '只需 4 次乘法即得 P(3) = 127（直接展开计算需 10 次乘法）。',
        },
        'ex-hor-2': {
          label: '首一二次除式的 Horner 表格除法',
          problem: '用 Horner 方案计算 (2x⁴ − 3x³ + 5x² − 2x + 7) ÷ (x² − 2x + 3)。',
          stepsLatex: [
            'd_0 = 1,\\quad (-d_1,-d_2) = (2,\\; -3)',
            'q_2 = 2/1 = 2 \\implies (4,\\; -6)',
            'q_1 = (-3+4)/1 = 1 \\implies (2,\\; -3);\\quad q_0 = (5-6+2)/1 = 1 \\implies (2,\\; -3)',
            'R(x):\\; (-2-3+2)x + (7-3) = -3x + 4',
          ],
          conclusion: '商式 Q(x) = 2x² + x + 1，余式 R(x) = −3x + 4。',
        },
        'ex-hor-3': {
          label: '非首一二次除式 (d₀ = 2) 的 Horner 除法',
          problem: '计算 (6x³ + 5x² − 2x + 1) ÷ (2x² + x − 1)。',
          stepsLatex: [
            'd_0 = 2,\\quad (-d_1,-d_2) = (-1,\\; 1)',
            'q_1 = 6/2 = 3 \\implies (-3,\\; 3);\\quad q_0 = (5-3)/2 = 1 \\implies (-1,\\; 1)',
            'R(x):\\; (-2+3-1)x + (1+1) = 2',
          ],
          conclusion: '商式 Q(x) = 3x + 1，常数余数 R(x) = 2。',
        },
      },
    },
    remainder: {
      title: '余数定理',
      lead: '多项式 P(x) 除以 (x − a) 所得的余数 R 恒等于 P(a)。',
      paragraphs: [
        '在恒等式 P(x) = (x − a)·Q(x) + R 中令 x = a，可得 P(a) = (a − a)·Q(a) + R = R。',
      ],
      examples: {
        'ex-rem-1': {
          label: '不经长除法直接求余数',
          problem: '求 P(x) = x⁴ − 3x² + 2x − 7 除以 (x − 2) 的余数。',
          stepsLatex: ['R = P(2) = 2^4 - 3(2)^2 + 2(2) - 7 = 16 - 12 + 4 - 7 = 1'],
          conclusion: '余数 R = 1，与 Ruffini 表格结果完全一致。',
        },
        'ex-rem-2': {
          label: '对 (x + 1) 即 a = −1 检验余数',
          problem: '计算 P(x) = 2x³ − x² − 5x + 6 除以 (x + 1) 的余数。',
          stepsLatex: ['R = P(-1) = 2(-1)^3 - (-1)^2 - 5(-1) + 6 = -2 - 1 + 5 + 6 = 8'],
          conclusion: '余数为 R = 8。',
        },
      },
    },
    factor: {
      title: '因式定理与重根',
      lead: '一次二项式 (x − a) 是 P(x) 的因式，当且仅当 P(a) = 0（即 x = a 为根）。',
      paragraphs: [
        '每当利用 Ruffini 法则得到 R = 0 时，多项式次数降 1，可继续对降次商式分解。若 (x − a)ᵐ 整除 P(x)，则称 a 为 m 重根。',
      ],
      examples: {
        'ex-fac-1': {
          label: '连续降次分解与重根判断',
          problem: '利用连续 Ruffini 除法对 P(x) = x³ − 3x + 2 进行因式分解。',
          stepsLatex: ['P(1) = 1 - 3 + 2 = 0 \\implies Q(x) = x^2 + x - 2', 'Q(1) = 1 + 1 - 2 = 0 \\implies x + 2'],
          conclusion: '完整分解式：P(x) = (x − 1)²(x + 2)。',
        },
        'ex-fac-2': {
          label: '实不可约二次因式',
          problem: '在实数与复数域分解 P(x) = x³ − 2x² + 4x − 8。',
          stepsLatex: ['P(2) = 8 - 8 + 8 - 8 = 0 \\implies P(x) = (x - 2)(x^2 + 4)'],
          conclusion: '在实数域分解为 (x − 2)(x² + 4)，共轭虚根为 x = ±2i。',
        },
      },
    },
    rational: {
      title: '有理根定理 (p/q) 与系数界',
      lead: '对于整系数多项式，任意最简有理根 p/q 必满足 p 整除常数项 a₀ 且 q 整除首项系数 aₙ。',
      paragraphs: [
        '列出 a₀ 与 aₙ 的全部因数构成有限候选集 ±(p/q)，依次检验。再结合笛卡尔符号法则与柯西界可迅速缩小搜索范围。',
      ],
      examples: {
        'ex-rat-1': {
          label: '非首一三次多项式全部候选筛选',
          problem: '求 P(x) = 2x³ + 3x² − 8x + 3 的全部有理根。',
          stepsLatex: ['p \\mid 3 \\in \\{1,3\\},\\quad q \\mid 2 \\in \\{1,2\\}', 'P(1)=0,\\quad P(\\tfrac{1}{2})=0,\\quad P(-3)=0'],
          conclusion: '分解式为 P(x) = 2(x − 1)(x − 1/2)(x + 3) = (x − 1)(2x − 1)(x + 3)。',
        },
        'ex-rat-2': {
          label: '四次多项式分步降次',
          problem: '用 p/q 候选法与 Ruffini 分解 P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6。',
          stepsLatex: ['P(1) = 0,\\; P(-2) = 0,\\; P(3) = 0,\\; P(-\\tfrac{1}{2}) = 0'],
          conclusion: '完整分解式：P(x) = 2(x − 1)(x + 2)(x − 3)(x + 1/2)。',
        },
      },
    },
    vieta: {
      title: '韦达定理、微积分与 Lagrange 插值',
      lead: '韦达定理直接建立根与系数的关系，而求导、积分与插值则连接代数与解析几何。',
      paragraphs: [
        '由韦达定理可得：所有根之和为 −aₙ₋₁/aₙ，所有根之积为 (−1)ⁿa₀/aₙ。',
      ],
      examples: {
        'ex-via-1': {
          label: '韦达定理验证与极值点',
          problem: '验证 P(x) = x³ − 6x² + 11x − 6 的韦达关系并求驻点。',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: '在求解器中可自动获得 P′(x)、P″(x)、不定积分与切线方程。',
        },
        'ex-via-2': {
          label: '三点 Lagrange 插值多项式',
          problem: '求经过点 (0, 1)、(1, 3) 与 (2, 9) 的二次多项式。',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: '满足 P(0)=1、P(1)=3、P(2)=9。',
        },
      },
    },
  },
};

