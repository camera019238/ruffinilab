import {LocalizedArticleCopy} from './types';

export const ES_COPY: LocalizedArticleCopy = {
  kicker: 'Guía Académica Completa · Álgebra Polinómica y Cálculo',
  title: 'Manual Completo de Ruffini, Método de Horner y Teoremas de Polinomios',
  subtitle:
    'De la división sintética clásica al esquema tabular general de Horner, demostraciones de los teoremas del resto, factor y raíces racionales, multiplicidad, Vieta, Descartes y cálculo diferencial con 14 ejemplos resueltos paso a paso.',
  tocTitle: 'Índice del artículo',
  tryInSolverLabel: 'Abrir en el Solucionador',
  exampleBadge: 'Ejemplo resuelto',
  stepsTitle: 'Desarrollo paso a paso',
  conclusionTitle: 'Conclusión',
  sections: {
    ruffini: {
      title: 'Regla de Ruffini (División Sintética por x − a)',
      lead: 'La regla de Ruffini es un algoritmo rápido para dividir cualquier polinomio P(x) entre un binomio lineal de la forma (x − a), evitando escribir potencias de x y reduciendo la división larga a sumas y multiplicaciones en dos filas.',
      paragraphs: [
        'Cuando dividimos un polinomio P(x) de grado n entre (x − a), la división euclídea garantiza la existencia de un cociente único Q(x) de grado n − 1 y un resto constante R ∈ ℝ. La tabla de Ruffini ordena los coeficientes completos de P(x) de mayor a menor grado en la fila superior.',
        'Regla de oro para evitar errores: si falta algún término intermedio (por ejemplo, no hay x² en x³ − 5x + 2), debes colocar obligatoriamente un 0 en su columna. Además, si divides entre (x + a), el número que se coloca a la izquierda es −a, porque x + a = x − (−a).',
      ],
      keyPoints: [
        'Paso 1: Ordena y completa con ceros los coeficientes de P(x) desde xⁿ hasta el término independiente.',
        'Paso 2: Coloca la raíz candidata r = a a la izquierda y baja directamente el coeficiente principal.',
        'Paso 3: Multiplica el valor recién bajado por a, escríbelo en la siguiente columna y suma verticalmente.',
        'Paso 4: El último número de la fila inferior es el resto R; los anteriores son los coeficientes de Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'División con resto no nulo entre (x − 2)',
          problem: 'Divide P(x) = 2x³ − 4x² + 3x − 5 entre (x − 2).',
          stepsLatex: [
            '\\text{Bajamos } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'El cociente es Q(x) = 2x² + 3 y el resto es R = 1. Identidad: 2x³ − 4x² + 3x − 5 = (x − 2)(2x² + 3) + 1.',
        },
        'ex-ruf-2': {
          label: 'Polinomio incompleto y divisor (x + 2)',
          problem: 'Divide P(x) = x⁴ − 5x² + 4 entre (x + 2), completando los coeficientes nulos de x³ y x.',
          stepsLatex: [
            '\\text{Coeficientes completos: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '\\text{Bajamos } 1 \\to 1(-2)=-2 \\to 0+(-2)=-2',
            '-2(-2)=4 \\to -5+4=-1 \\to -1(-2)=2 \\to 0+2=2',
            '2(-2)=-4 \\to 4+(-4)=0 \\implies R = 0',
          ],
          conclusion: 'División exacta: Q(x) = x³ − 2x² − x + 2 y R = 0. Por tanto, x = −2 es raíz de P(x).',
        },
        'ex-ruf-3': {
          label: 'Divisor con coeficiente principal distinto de 1: (2x − 1)',
          problem: 'Para usar Ruffini con (2x − 1), factoriza 2(x − 1/2), divide entre (x − 1/2) y divide Q(x) entre 2.',
          stepsLatex: [
            '\\text{Aplicamos Ruffini con } r = \\tfrac{1}{2} \\text{ sobre } [2,\\; -3,\\; -2,\\; 3]',
            '\\text{Fila de sumas: } [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q_{\\text{aux}}(x) = 2x^2 - 2x - 3, \\quad R = \\tfrac{3}{2}',
            'Q(x) = \\frac{Q_{\\text{aux}}(x)}{2} = x^2 - x - \\frac{3}{2}',
          ],
          conclusion: 'El resto NO se divide entre 2: sigue siendo R = 3/2. Solo se divide entre 2 el cociente Q(x).',
        },
      },
    },
    horner: {
      title: 'Método de Horner (Evaluación Anidada y División General)',
      lead: 'William George Horner (1819) formalizó el algoritmo que generaliza Ruffini en dos direcciones fundamentales: evaluar polinomios en O(n) operaciones multiplicativas y dividir entre cualquier polinomio D(x) de grado arbitrario m ≥ 1.',
      paragraphs: [
        'Primera aplicación — Evaluación anidada: calcular directamente 2(3)⁴ − 3(3)³ + 5(3)² − 2(3) + 7 obliga a computar potencias 3², 3³, 3⁴. Reorganizando el polinomio en paréntesis anidados, solo hacen falta n multiplicaciones y n sumas (sin potencias), reduciendo errores de redondeo.',
        'Segunda aplicación — Método General de Horner para dividir P(x) entre D(x) = d₀xᵐ + d₁xᵐ⁻¹ + … + dₘ: se colocan los coeficientes de P(x) arriba. A la izquierda va d₀ arriba sin cambiar de signo, y debajo los coeficientes restantes d₁, …, dₘ con el signo invertido (−d₁, −d₂, …). Una línea vertical separa m columnas a la derecha para el resto R(x).',
        'En cada columna del cociente se suma verticalmente, se divide entre d₀ para obtener el término del cociente y se multiplica horizontalmente por la columna de signos invertidos. Al cruzar la línea vertical hacia el resto, simplemente se suman las columnas finales sin dividir entre d₀.',
      ],
      keyPoints: [
        'Evaluación anidada: exactamente n multiplicaciones para un polinomio de grado n (óptimo demostrado).',
        'División general: funciona incluso si el divisor es cuadrático, cúbico o no mónico (d₀ ≠ 1).',
        'Ruffini es simplemente el caso particular de Horner cuando D(x) = x − a (grado m = 1 y d₀ = 1).',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Evaluación anidada de P(3)',
          problem: 'Evalúa P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 en x₀ = 3 usando forma anidada de Horner.',
          stepsLatex: [
            'b_0 = 2',
            'b_1 = 2(3) - 3 = 3',
            'b_2 = 3(3) + 5 = 14',
            'b_3 = 14(3) - 2 = 40',
            'b_4 = 40(3) + 7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Solo hicieron falta 4 multiplicaciones sencillas en lugar de calcular 3⁴ = 81 y 3³ = 27.',
        },
        'ex-hor-2': {
          label: 'Método General de Horner con divisor cuadrático mónico',
          problem: 'Divide P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 entre D(x) = x² − 2x + 3.',
          stepsLatex: [
            '\\text{Col 0: } q_2 = 2 / 1 = 2 \\to \\text{distribuye } 2\\cdot(+2, -3) = (+4, -6)',
            '\\text{Col 1: } q_1 = (-3 + 4)/1 = 1 \\to \\text{distribuye } 1\\cdot(+2, -3) = (+2, -3)',
            '\\text{Col 2: } q_0 = (5 - 6 + 2)/1 = 1 \\to \\text{distribuye } 1\\cdot(+2, -3) = (+2, -3)',
            '\\text{Resto (Cols 3 y 4): } r_1 = -2 - 3 + 2 = -3,\\quad r_0 = 7 - 3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 y R(x) = −3x + 4. Comprueba en la pestaña "Método de Horner" de Teoremas y Lab.',
        },
        'ex-hor-3': {
          label: 'Método General de Horner con divisor NO mónico (d₀ = 2)',
          problem: 'Divide P(x) = 6x³ + 5x² − 2x + 1 entre D(x) = 2x² + x − 1.',
          stepsLatex: [
            '\\text{Col 0: } 6 \\div 2 = 3 \\to \\text{distribuye } 3\\cdot(-1, +1) = (-3, +3)',
            '\\text{Col 1: } (5 - 3) \\div 2 = 1 \\to \\text{distribuye } 1\\cdot(-1, +1) = (-1, +1)',
            '\\text{Resto (sin dividir entre 2): Col 2: } -2 + 3 - 1 = 0,\\quad \\text{Col 3: } 1 + 1 = 2',
          ],
          conclusion: 'Cociente Q(x) = 3x + 1 y Resto constante R(x) = 2. Identidad: (2x² + x − 1)(3x + 1) + 2 = 6x³ + 5x² − 2x + 1.',
        },
      },
    },
    remainder: {
      title: 'Teorema del Resto y Atajos Algebraicos',
      lead: 'El Teorema del Resto establece que el valor numérico de un polinomio P(x) en x = a coincide exactamente con el resto R de dividir P(x) entre (x − a).',
      paragraphs: [
        'Demostración inmediata: por el algoritmo de la división existe Q(x) y una constante R tales que P(x) = (x − a)·Q(x) + R. Al sustituir x = a, el término (a − a)·Q(a) se anula por completo, quedando P(a) = 0·Q(a) + R = R.',
        'Atajos instantáneos muy útiles en exámenes y cálculo mental: P(0) siempre es el término independiente a₀; P(1) siempre es la suma de todos los coeficientes; y P(−1) es la suma alternada (pares menos impares).',
      ],
      keyPoints: [
        'Si x = 1: P(1) = aₙ + aₙ₋₁ + … + a₁ + a₀ (suma directa de coeficientes).',
        'Si x = −1: evalúa la paridad de cada exponente para sumar o restar coeficientes.',
        'Permite hallar parámetros desconocidos k imponiendo P(a) = R sin hacer división larga.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Comprobación directa frente a división sintética',
          problem: 'Halla el resto de dividir P(x) = x⁴ − 3x² + 2x − 7 entre (x + 1).',
          stepsLatex: [
            '\\text{Divisor } (x + 1) = (x - (-1)) \\implies a = -1',
            'P(-1) = (-1)^4 - 3(-1)^2 + 2(-1) - 7 = 1 - 3 - 2 - 7 = -11',
          ],
          conclusion: 'El resto es R = −11 sin necesidad de dividir término a término.',
        },
        'ex-rem-2': {
          label: 'Cálculo de parámetro desconocido k',
          problem: 'Determina el valor de k para que P(x) = 2x³ + kx² − 5x + 6 dé resto R = 8 al dividirlo entre (x − 2).',
          stepsLatex: [
            '\\text{Por el Teorema del Resto: } P(2) = 8',
            '2(2)^3 + k(2)^2 - 5(2) + 6 = 8',
            '16 + 4k - 10 + 6 = 8 \\implies 12 + 4k = 8',
            '4k = -4 \\implies k = -1',
          ],
          conclusion: 'Con k = −1 se verifica P(2) = 16 − 4 − 10 + 6 = 8. Practica problemas de este tipo en la pestaña Práctica.',
        },
      },
    },
    factor: {
      title: 'Teorema del Factor, Multiplicidad y Factorización Completa',
      lead: 'Corolario directo del Teorema del Resto: (x − a) divide exactamente a P(x) si y solo si a es raíz de P(x), es decir, P(a) = 0.',
      paragraphs: [
        'Una vez que encuentras una raíz a, puedes aplicar Ruffini para rebajar el grado del polinomio en una unidad: P(x) = (x − a)·Q(x). Todas las demás raíces de P(x) están dentro de Q(x).',
        'Cuando una raíz r aparece repetida m veces, tiene multiplicidad m. Las raíces de multiplicidad impar cruzan el eje X, mientras que las de multiplicidad par rebotan tangencialmente y cumplen P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Factorización completa con raíces múltiples',
          problem: 'Factoriza completamente P(x) = x³ − 3x + 2.',
          stepsLatex: [
            '\\text{Suma de coeficientes: } P(1) = 1 - 3 + 2 = 0 \\implies (x - 1) \\text{ es factor.}',
            '\\text{Ruffini con } r = 1 \\text{ sobre } [1, 0, -3, 2] \\implies Q(x) = x^2 + x - 2',
            '\\text{Probamos } r = 1 \\text{ en } Q(x): Q(1) = 1 + 1 - 2 = 0 \\implies Q(x) = (x - 1)(x + 2)',
            'P(x) = (x - 1)^2 (x + 2)',
          ],
          conclusion: 'r = 1 es raíz doble (multiplicidad 2, rebota en el eje X y P′(1) = 0) y r = −2 es raíz simple.',
        },
        'ex-fac-2': {
          label: 'Factor lineal + cuadrático irreducible sobre ℝ',
          problem: 'Factoriza P(x) = x³ − 2x² + 4x − 8 en los reales y en los complejos.',
          stepsLatex: [
            '\\text{Probamos } r = 2: P(2) = 8 - 8 + 8 - 8 = 0',
            '\\text{Ruffini con } r = 2 \\implies Q(x) = x^2 + 4',
            '\\text{En } \\mathbb{R}[x]: P(x) = (x - 2)(x^2 + 4)',
            '\\text{En } \\mathbb{C}[x]: P(x) = (x - 2)(x - 2i)(x + 2i)',
          ],
          conclusion: 'Cuando el cociente cuadrático tiene discriminante Δ < 0, no posee raíces reales sino un par conjugado a ± bi.',
        },
      },
    },
    rational: {
      title: 'Teorema de Raíces Racionales (p/q), Descartes y Cota de Cauchy',
      lead: 'Si P(x) tiene coeficientes enteros, cualquier raíz racional irreducible p/q cumple que el numerador p divide al término independiente a₀ y el denominador q divide al coeficiente principal aₙ.',
      paragraphs: [
        'Al sustituir x = p/q y multiplicar por qⁿ, se deduce que p divide a a₀qⁿ y, al ser coprimos, p divide a a₀; análogamente, q divide a aₙ.',
        'Combina tres filtros para acotar la búsqueda: (1) Regla de signos de Descartes; (2) Cota de Cauchy |r| ≤ 1 + máx|aᵢ|/|aₙ|; (3) si a₀ = 0, extrae primero factor común xᵏ.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Polinomio no mónico con raíz fraccionaria',
          problem: 'Halla todas las raíces de P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: [
            'p \\mid 3 \\implies \\pm 1,\\; \\pm 3; \\qquad q \\mid 2 \\implies \\pm 1,\\; \\pm 2',
            '\\text{Candidatos } \\pm p/q: \\pm 1,\\; \\pm 3,\\; \\pm\\tfrac{1}{2},\\; \\pm\\tfrac{3}{2}',
            'P(1) = 2 + 3 - 8 + 3 = 0 \\implies Q_1(x) = 2x^2 + 5x - 3',
            'Q_1(\\tfrac{1}{2}) = 2(\\tfrac{1}{4}) + \\tfrac{5}{2} - 3 = 0 \\implies 2x^2 + 5x - 3 = 2(x - \\tfrac{1}{2})(x + 3)',
          ],
          conclusion: 'Factorización exacta: P(x) = 2(x − 1)(x − 1/2)(x + 3) = (x − 1)(2x − 1)(x + 3).',
        },
        'ex-rat-2': {
          label: 'Grado 4 con regla de Descartes y cota de Cauchy',
          problem: 'Analiza P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: [
            '\\text{Signos de } P(x): (+, -, -, +, +) \\implies 2 \\text{ cambios (2 o 0 raíces positivas).}',
            '\\text{Cota de Cauchy: } |r| \\le 1 + \\frac{\\max(|-3|,|-12|,|7|,|6|)}{2} = 1 + 6 = 7',
            '\\text{Raíces halladas: } x \\in \\{-2,\\; -\\tfrac{1}{2},\\; 1,\\; 3\\}',
            'P(x) = (x + 2)(2x + 1)(x - 1)(x - 3)',
          ],
          conclusion: 'Efectivamente todas caen dentro de [−7, 7] y hay 2 raíces positivas (1 y 3) y 2 negativas (−2 y −1/2).',
        },
      },
    },
    vieta: {
      title: 'Fórmulas de Cardano-Vieta, Derivadas e Interpolación',
      lead: 'Los coeficientes de un polinomio codifican directamente la suma y producto global de raíces (Vieta), extremos locales mediante P′(x) = 0, y reconstrucción única a partir de puntos (Lagrange).',
      paragraphs: [
        'Por las fórmulas de Vieta, la suma total de raíces siempre vale −aₙ₋₁ / aₙ, mientras que el producto total vale (−1)ⁿ · a₀ / aₙ.',
        'Las raíces de P′(x) = 0 determinan máximos y mínimos relativos clasificados por P″(x), y la interpolación de Lagrange construye el único polinomio de grado ≤ n − 1 que pasa por n puntos dados.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Verificación de raíces con Vieta y cálculo de extremos',
          problem: 'Para P(x) = x³ − 6x² + 11x − 6, verifica Vieta y encuentra los extremos locales.',
          stepsLatex: [
            '\\text{Raíces: } 1, 2, 3 \\implies 1+2+3 = 6 = -(-6)/1,\\quad 1\\cdot 2\\cdot 3 = 6 = (-1)^3(-6)/1',
            "P'(x) = 3x^2 - 12x + 11 = 0 \\implies x = \\frac{12 \\pm \\sqrt{144 - 132}}{6} = 2 \\pm \\frac{\\sqrt{3}}{3}",
            "P''(x) = 6x - 12 \\implies x \\approx 1.423 \\text{ máximo local } (P'' < 0),\\; x \\approx 2.577 \\text{ mínimo } (P'' > 0)",
          ],
          conclusion: 'El laboratorio de la pestaña Resolver muestra automáticamente P′(x), P″(x), ∫P(x)dx, Vieta, Descartes y la recta tangente.',
        },
        'ex-via-2': {
          label: 'Interpolación polinómica por 3 puntos (Lagrange)',
          problem: 'Encuentra la parábola P(x) que pasa por (0, 1), (1, 3) y (2, 9).',
          stepsLatex: [
            'L_0(x) = \\frac{(x-1)(x-2)}{(0-1)(0-2)} = \\frac{x^2 - 3x + 2}{2}',
            'L_1(x) = \\frac{x(x-2)}{1(-1)} = -x^2 + 2x, \\qquad L_2(x) = \\frac{x(x-1)}{2(1)} = \\frac{x^2 - x}{2}',
            'P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1',
          ],
          conclusion: 'Se verifica P(0) = 1, P(1) = 3 y P(2) = 9. Prueba cualquier conjunto de puntos en Teoremas y Lab → Interpolación.',
        },
      },
    },
  },
};

export const GL_COPY: LocalizedArticleCopy = {
  kicker: 'Guía Académica Completa · Álxebra Polinómica e Cálculo',
  title: 'Manual Completo de Ruffini, Método de Horner e Teoremas de Polinomios',
  subtitle:
    'Da división sintética clásica ao esquema tabular xeral de Horner, demostracións dos teoremas do resto, factor e raíces racionais, multiplicidade, Vieta, Descartes e cálculo con 14 exemplos resoltos paso a paso.',
  tocTitle: 'Índice do artigo',
  tryInSolverLabel: 'Abrir no Solucionador',
  exampleBadge: 'Exemplo resolto',
  stepsTitle: 'Desenvolvemento paso a paso',
  conclusionTitle: 'Conclusión',
  sections: {
    ruffini: {
      title: 'Regra de Ruffini (División Sintética por x − a)',
      lead: 'A regra de Ruffini é un algoritmo rápido para dividir calquera polinomio P(x) entre un binomio lineal (x − a), reducindo a división longa a sumas e multiplicacións en dúas filas.',
      paragraphs: [
        'Ao dividir un polinomio P(x) de grao n entre (x − a), obtense un cociente único Q(x) de grao n − 1 e un resto constante R. A táboa de Ruffini ordena os coeficientes completos de P(x) de maior a menor grao.',
        'Regra clave: se falta algún termo intermedio (por exemplo, falta x² en x³ − 5x + 2), debes colocar un 0 na súa columna. Se divides entre (x + a), á esquerda ponse −a.',
      ],
      keyPoints: [
        'Paso 1: Ordena e completa con ceros os coeficientes de P(x) desde xⁿ ata o termo independente.',
        'Paso 2: Coloca r = a á esquerda e baixa directamente o coeficiente principal.',
        'Paso 3: Multiplica o valor baixado por a, escríbeo na seguinte columna e suma verticalmente.',
        'Paso 4: O último número é o resto R; os anteriores son os coeficientes de Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'División con resto non nulo entre (x − 2)',
          problem: 'Divide P(x) = 2x³ − 4x² + 3x − 5 entre (x − 2).',
          stepsLatex: [
            '\\text{Baixamos } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'O cociente é Q(x) = 2x² + 3 e o resto R = 1.',
        },
        'ex-ruf-2': {
          label: 'Polinomio incompleto e divisor (x + 2)',
          problem: 'Divide P(x) = x⁴ − 5x² + 4 entre (x + 2), completando x³ e x con ceros.',
          stepsLatex: [
            '\\text{Coeficientes: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to -2 \\to -2 \\to +4 \\to -1 \\to +2 \\to +2 \\to -4 \\to 0',
          ],
          conclusion: 'División exacta: Q(x) = x³ − 2x² − x + 2 e R = 0; x = −2 é raíz.',
        },
        'ex-ruf-3': {
          label: 'Divisor con coeficiente principal ≠ 1: (2x − 1)',
          problem: 'Divide primeiro entre (x − 1/2) e despois divide Q(x) entre 2.',
          stepsLatex: [
            '\\text{Ruffini con } r = \\tfrac{1}{2}:\\; [2,\\; -3,\\; -2,\\; 3] \\to [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'O resto R = 3/2 NON se divide entre 2; só se divide o cociente Q(x).',
        },
      },
    },
    horner: {
      title: 'Método de Horner (Avaliación Aniñada e División Xeral)',
      lead: 'O método de Horner xeneraliza Ruffini para avaliar P(x₀) en O(n) operacións e dividir P(x) entre calquera polinomio D(x) de grao m ≥ 1.',
      paragraphs: [
        'Avaliación aniñada: reorganizando o polinomio en parénteses aniñadas só fan falta n multiplicacións e n sumas sen calcular potencias.',
        'Esquema xeral: arriba os coeficientes de P(x); á esquerda d₀ arriba sen cambiar de signo e debaixo os demais invertidos (−d₁, −d₂, …). Unha liña vertical separa as m columnas do resto.',
      ],
      keyPoints: [
        'Exactamente n multiplicacións para un polinomio de grao n.',
        'Funciona para divisores cadráticos, cúbicos e non mónicos (d₀ ≠ 1).',
        'Ruffini é o caso particular con D(x) = x − a.',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Avaliación aniñada de P(3)',
          problem: 'Avalía P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 en x₀ = 3.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Só 4 multiplicacións sen calcular potencias.',
        },
        'ex-hor-2': {
          label: 'División de Horner con divisor cadrático',
          problem: 'Divide P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 entre D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4,-6),\\quad q_1 = 1 \\to (+2,-3),\\quad q_0 = 1 \\to (+2,-3)',
            '\\text{Resto: } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 e R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Divisor non mónico (d₀ = 2)',
          problem: 'Divide P(x) = 6x³ + 5x² − 2x + 1 entre D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3,+3),\\quad (5-3)\\div 2 = 1 \\to (-1,+1)',
            '\\text{Resto: } -2+3-1 = 0,\\quad 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 e R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Teorema do Resto e Atallos Alxébricos',
      lead: 'O valor numérico P(a) coincide exactamente co resto R de dividir P(x) entre (x − a).',
      paragraphs: [
        'Demostración: en P(x) = (x − a)Q(x) + R, ao substituír x = a anúlase o primeiro sumando e queda P(a) = R.',
        'Atallos: P(0) = a₀; P(1) é a suma de coeficientes; P(−1) a suma alternada.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Comprobación directa con (x + 1)',
          problem: 'Atopa o resto de dividir P(x) = x⁴ − 3x² + 2x − 7 entre (x + 1).',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'O resto é R = −11.',
        },
        'ex-rem-2': {
          label: 'Cálculo do parámetro k',
          problem: 'Determina k para que P(x) = 2x³ + kx² − 5x + 6 dea resto R = 8 entre (x − 2).',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'Con k = −1 verifícase P(2) = 8.',
        },
      },
    },
    factor: {
      title: 'Teorema do Factor e Multiplicidade',
      lead: '(x − a) divide exactamente a P(x) se e só se P(a) = 0.',
      paragraphs: [
        'As raíces de multiplicidade par rebotan tanxencialmente no eixe X e anulan tamén a derivada: P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Factorización con raíz múltiple',
          problem: 'Factoriza completamente P(x) = x³ − 3x + 2.',
          stepsLatex: ['P(1)=0 \\implies Q(x)=x^2+x-2=(x-1)(x+2)', 'P(x)=(x-1)^2(x+2)'],
          conclusion: 'r = 1 é raíz dobre e r = −2 raíz simple.',
        },
        'ex-fac-2': {
          label: 'Factor cuadrático irredutible sobre ℝ',
          problem: 'Factoriza P(x) = x³ − 2x² + 4x − 8 en ℝ e en ℂ.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Se Δ < 0 xorde un par complexo conxugado.',
        },
      },
    },
    rational: {
      title: 'Teorema de Raíces Racionais (p/q), Descartes e Cauchy',
      lead: 'Se P(x) ten coeficientes enteiros, en calquera raíz p/q o numerador p divide a a₀ e q divide a aₙ.',
      paragraphs: [
        'Combina a regra de signos de Descartes e a cota de Cauchy |r| ≤ 1 + máx|aᵢ|/|aₙ| para acotar os candidatos.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Polinomio non mónico con raíz fraccionaria',
          problem: 'Atopa todas as raíces de P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Raíces: x = 1, 1/2 e −3.',
        },
        'ex-rat-2': {
          label: 'Grao 4 con Descartes e cota de Cauchy',
          problem: 'Analiza P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Todas as raíces están en [−7, 7].',
        },
      },
    },
    vieta: {
      title: 'Fórmulas de Vieta, Derivadas e Interpolación',
      lead: 'Os coeficientes recollen a suma e produto de raíces (Vieta), extremos locais mediante P′(x) = 0 e interpolación de Lagrange.',
      paragraphs: [
        'Segundo Vieta, a suma vale −aₙ₋₁/aₙ e o produto (−1)ⁿa₀/aₙ.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Verificación de Vieta e extremos locais',
          problem: 'Verifica Vieta e atopa os extremos de P(x) = x³ − 6x² + 11x − 6.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'Na lapela Resolver móstranse derivadas, integral e tanxente.',
        },
        'ex-via-2': {
          label: 'Interpolación de Lagrange por 3 puntos',
          problem: 'Atopa a parábola que pasa por (0, 1), (1, 3) e (2, 9).',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'Cúmprese P(0)=1, P(1)=3 e P(2)=9.',
        },
      },
    },
  },
};

export const CA_COPY: LocalizedArticleCopy = {
  kicker: 'Guia Acadèmica Completa · Àlgebra Polinòmica i Càlcul',
  title: 'Manual Complet de Ruffini, Mètode de Horner i Teoremes de Polinomis',
  subtitle:
    'De la divisió sintètica clàssica a l’esquema tabular general de Horner, demostracions dels teoremes del residu, factor i arrels racionals, multiplicitat, Vieta, Descartes i càlcul diferencial amb 14 exemples resolts pas a pas.',
  tocTitle: "Índex de l'article",
  tryInSolverLabel: 'Obrir al Solucionador',
  exampleBadge: 'Exemple resolt',
  stepsTitle: 'Desenvolupament pas a pas',
  conclusionTitle: 'Conclusió',
  sections: {
    ruffini: {
      title: 'Regla de Ruffini (Divisió Sintètica per x − a)',
      lead: 'La regla de Ruffini és un algorisme ràpid per dividir qualsevol polinomi P(x) entre un binomi lineal (x − a), reduint la divisió llarga a sumes i multiplicacions en dues files.',
      paragraphs: [
        'En dividir P(x) de grau n entre (x − a), obtenim un quocient únic Q(x) de grau n − 1 i un residu constant R. La taula ordena tots els coeficients de P(x) de major a menor grau.',
        'Regla d’or: si falta algun terme intermedi (com x² a x³ − 5x + 2), cal posar obligatòriament un 0. Si es divideix entre (x + a), a l’esquerra s’hi posa −a.',
      ],
      keyPoints: [
        'Pas 1: Ordena i completa amb zeros els coeficients des de xⁿ fins al terme independent.',
        'Pas 2: Posa r = a a l’esquerra i baixa directament el coeficient principal.',
        'Pas 3: Multiplica el valor baixat per a, escriu-lo a la columna següent i suma verticalment.',
        'Pas 4: L’últim nombre és el residu R; els anteriors formen Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Divisió amb residu no nul entre (x − 2)',
          problem: 'Divideix P(x) = 2x³ − 4x² + 3x − 5 entre (x − 2).',
          stepsLatex: [
            '\\text{Baixem } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'El quocient és Q(x) = 2x² + 3 i el residu R = 1.',
        },
        'ex-ruf-2': {
          label: 'Polinomi incomplet i divisor (x + 2)',
          problem: 'Divideix P(x) = x⁴ − 5x² + 4 entre (x + 2), completant x³ i x amb zeros.',
          stepsLatex: [
            '\\text{Coeficients: } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to -2 \\to -2 \\to +4 \\to -1 \\to +2 \\to +2 \\to -4 \\to 0',
          ],
          conclusion: 'Divisió exacta: Q(x) = x³ − 2x² − x + 2 i R = 0; x = −2 és arrel.',
        },
        'ex-ruf-3': {
          label: 'Divisor amb coeficient principal ≠ 1: (2x − 1)',
          problem: 'Divideix primer entre (x − 1/2) i després divideix Q(x) entre 2.',
          stepsLatex: [
            '\\text{Ruffini amb } r = \\tfrac{1}{2}:\\; [2,\\; -3,\\; -2,\\; 3] \\to [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'El residu R = 3/2 NO es divideix entre 2; només el quocient Q(x).',
        },
      },
    },
    horner: {
      title: 'Mètode de Horner (Avaluació Imbricada i Divisió General)',
      lead: 'El mètode de Horner generalitza Ruffini per avaluar P(x₀) en O(n) operacions i dividir P(x) entre qualsevol polinomi D(x) de grau m ≥ 1.',
      paragraphs: [
        'Avaluació imbricada: agrupant en parèntesis niats només calen n multiplicacions i n sumes sense calcular potències.',
        'Divisió general: a dalt hi van els coeficients de P(x); a l’esquerra d₀ a dalt i a sota −d₁, −d₂, … canviats de signe. Una línia vertical separa les m columnes de la dreta per al residu R(x).',
      ],
      keyPoints: [
        'Només n multiplicacions per a un polinomi de grau n.',
        'Funciona amb divisors quadràtics, cúbics i no mònics (d₀ ≠ 1).',
        'Ruffini és el cas particular amb D(x) = x − a.',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Avaluació imbricada de P(3)',
          problem: 'Avalua P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 a x₀ = 3.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Només han calgut 4 multiplicacions senzilles.',
        },
        'ex-hor-2': {
          label: 'Divisió de Horner amb divisor quadràtic',
          problem: 'Divideix P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 entre D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4,-6),\\quad q_1 = 1 \\to (+2,-3),\\quad q_0 = 1 \\to (+2,-3)',
            '\\text{Residu: } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 i R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Divisor no mònic (d₀ = 2)',
          problem: 'Divideix P(x) = 6x³ + 5x² − 2x + 1 entre D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3,+3),\\quad (5-3)\\div 2 = 1 \\to (-1,+1)',
            '\\text{Residu: } -2+3-1 = 0,\\quad 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 i R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Teorema del Residu i Dreceres Algebraiques',
      lead: 'El valor numèric P(a) coincideix exactament amb el residu R de dividir P(x) entre (x − a).',
      paragraphs: [
        'Demostració: a P(x) = (x − a)Q(x) + R, substituint x = a queda P(a) = R.',
        'Dreceres: P(0) = a₀; P(1) és la suma de coeficients; P(−1) la suma alternada.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Comprovació directa amb (x + 1)',
          problem: 'Troba el residu de dividir P(x) = x⁴ − 3x² + 2x − 7 entre (x + 1).',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'El residu és R = −11.',
        },
        'ex-rem-2': {
          label: 'Càlcul del paràmetre k',
          problem: 'Troba k perquè P(x) = 2x³ + kx² − 5x + 6 doni residu R = 8 entre (x − 2).',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'Amb k = −1 es compleix P(2) = 8.',
        },
      },
    },
    factor: {
      title: 'Teorema del Factor i Multiplicitat',
      lead: '(x − a) divideix exactament P(x) si i només si P(a) = 0.',
      paragraphs: [
        'Les arrels de multiplicitat parell reboten tangentment sobre l’eix X i anul·len la derivada: P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Factorització amb arrel múltiple',
          problem: 'Factoritza completament P(x) = x³ − 3x + 2.',
          stepsLatex: ['P(1)=0 \\implies Q(x)=x^2+x-2=(x-1)(x+2)', 'P(x)=(x-1)^2(x+2)'],
          conclusion: 'r = 1 és arrel doble i r = −2 arrel simple.',
        },
        'ex-fac-2': {
          label: 'Factor quadràtic irreductible sobre ℝ',
          problem: 'Factoritza P(x) = x³ − 2x² + 4x − 8 sobre ℝ i ℂ.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Quan Δ < 0 apareixen arrels complexes conjugades.',
        },
      },
    },
    rational: {
      title: "Teorema d'Arrels Racionals (p/q), Descartes i Cauchy",
      lead: 'Amb coeficients enters, en tota arrel racional p/q el numerador p divideix a₀ i q divideix aₙ.',
      paragraphs: [
        'La regla de Descartes i la fita de Cauchy |r| ≤ 1 + màx|aᵢ|/|aₙ| redueixen dràsticament els candidats.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Polinomi no mònic amb arrel fraccionària',
          problem: 'Troba totes les arrels de P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Arrels: x = 1, 1/2 i −3.',
        },
        'ex-rat-2': {
          label: 'Grau 4 amb Descartes i fita de Cauchy',
          problem: 'Analitza P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Totes les arrels cauen dins de [−7, 7].',
        },
      },
    },
    vieta: {
      title: 'Fórmules de Vieta, Derivades i Interpolació',
      lead: 'Els coeficients codifiquen suma i producte d’arrels (Vieta), extrems locals (P′(x) = 0) i interpolació de Lagrange.',
      paragraphs: [
        'Segons Vieta, la suma val −aₙ₋₁/aₙ i el producte (−1)ⁿa₀/aₙ.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Comprovació de Vieta i extrems locals',
          problem: 'Verifica Vieta i troba els extrems de P(x) = x³ − 6x² + 11x − 6.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'A la pestanya Resoldre tens derivades, integral i tangent automàtiques.',
        },
        'ex-via-2': {
          label: 'Interpolació de Lagrange per 3 punts',
          problem: 'Troba la paràbola que passa per (0, 1), (1, 3) i (2, 9).',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'Es verifica P(0)=1, P(1)=3 i P(2)=9.',
        },
      },
    },
  },
};

export const VA_COPY: LocalizedArticleCopy = {
  ...CA_COPY,
  subtitle:
    'De la divisió sintètica clàssica a l’esquema tabular general de Horner, demostracions dels teoremes de la resta, factor i arrels racionals, multiplicitat, Vieta, Descartes i càlcul diferencial amb 14 exemples resolts pas a pas.',
  sections: {
    ...CA_COPY.sections,
    remainder: {
      ...CA_COPY.sections.remainder,
      title: 'Teorema de la Resta i Dreceres Algebraiques',
      lead: 'El valor numèric P(a) coincidix exactament amb la resta R de dividir P(x) entre (x − a).',
      examples: {
        'ex-rem-1': {
          ...CA_COPY.sections.remainder.examples['ex-rem-1'],
          problem: 'Troba la resta de dividir P(x) = x⁴ − 3x² + 2x − 7 entre (x + 1).',
          conclusion: 'La resta és R = −11.',
        },
        'ex-rem-2': {
          ...CA_COPY.sections.remainder.examples['ex-rem-2'],
          problem: 'Troba k perquè P(x) = 2x³ + kx² − 5x + 6 done resta R = 8 entre (x − 2).',
        },
      },
    },
  },
};

export const AST_COPY: LocalizedArticleCopy = {
  ...ES_COPY,
  kicker: 'Guía Académica Completa · Álxebra Polinómica y Cálculu',
  title: 'Manual Completu de Ruffini, Métodu de Horner y Teoremes de Polinomios',
  subtitle:
    'De la división sintética clásica al esquema tabular xeneral de Horner, demostraciones de los teoremes del restu, factor y raízos racionales, multiplicidá, Vieta, Descartes y cálculu con 14 exemplos resueltos pasu a pasu.',
  tocTitle: 'Índiz del artículu',
  tryInSolverLabel: 'Abrir nel Solucionador',
  exampleBadge: 'Exemplu resueltu',
  stepsTitle: 'Desarrollu pasu a pasu',
  conclusionTitle: 'Conclusión',
};

export const FR_COPY: LocalizedArticleCopy = {
  kicker: 'Guide Académique Complet · Algèbre Polynomiale & Calcul',
  title: 'Manuel Complet : Règle de Ruffini, Méthode de Horner & Théorèmes Polynomiaux',
  subtitle:
    'De la division synthétique classique au tableau général de Horner, preuves des théorèmes du reste, du facteur et des racines rationnelles, multiplicité, Viète, Descartes et analyse avec 14 exemples résolus étape par étape.',
  tocTitle: "Sommaire de l'article",
  tryInSolverLabel: 'Ouvrir dans le Solveur',
  exampleBadge: 'Exemple résolu',
  stepsTitle: 'Développement étape par étape',
  conclusionTitle: 'Conclusion',
  sections: {
    ruffini: {
      title: 'Règle de Ruffini (Division Synthétique par x − a)',
      lead: 'La règle de Ruffini est un algorithme rapide pour diviser tout polynôme P(x) par un binôme linéaire (x − a), ramenant la division euclidienne à de simples additions et multiplications sur deux lignes.',
      paragraphs: [
        'En divisant un polynôme P(x) de degré n par (x − a), la division euclidienne garantit un quotient unique Q(x) de degré n − 1 et un reste constant R ∈ ℝ.',
        'Règle d’or : chaque puissance manquante (par exemple x² manquant dans x³ − 5x + 2) doit être complétée par un 0. Pour diviser par (x + a), on place −a à gauche car x + a = x − (−a).',
      ],
      keyPoints: [
        'Étape 1 : Ordonner les puissances décroissantes et insérer 0 pour chaque terme absent.',
        'Étape 2 : Écrire r = a à gauche et abaisser directement le coefficient dominant.',
        'Étape 3 : Multiplier le résultat du bas par a, l’écrire dans la colonne suivante et additionner.',
        'Étape 4 : La dernière case en bas donne le reste R ; les précédentes forment Q(x).',
      ],
      examples: {
        'ex-ruf-1': {
          label: 'Division par (x − 2) avec reste non nul',
          problem: 'Divisez P(x) = 2x³ − 4x² + 3x − 5 par (x − 2).',
          stepsLatex: [
            '\\text{On abaisse } 2 \\implies q_2 = 2',
            '2 \\cdot 2 = 4;\\quad -4 + 4 = 0 \\implies q_1 = 0',
            '0 \\cdot 2 = 0;\\quad 3 + 0 = 3 \\implies q_0 = 3',
            '3 \\cdot 2 = 6;\\quad -5 + 6 = 1 \\implies R = 1',
          ],
          conclusion: 'Quotient Q(x) = 2x² + 3 et reste R = 1.',
        },
        'ex-ruf-2': {
          label: 'Polynôme incomplet divisé par (x + 2)',
          problem: 'Divisez P(x) = x⁴ − 5x² + 4 par (x + 2) en insérant des zéros pour x³ et x.',
          stepsLatex: [
            '\\text{Coefficients complets : } [1,\\; 0,\\; -5,\\; 0,\\; 4]',
            '1 \\to -2 \\to -2 \\to +4 \\to -1 \\to +2 \\to +2 \\to -4 \\to 0',
          ],
          conclusion: 'Division exacte : Q(x) = x³ − 2x² − x + 2 et R = 0 ; x = −2 est racine.',
        },
        'ex-ruf-3': {
          label: 'Diviseur à coefficient dominant ≠ 1 : (2x − 1)',
          problem: 'Divisez d’abord par (x − 1/2), puis divisez le quotient Q(x) par 2.',
          stepsLatex: [
            '\\text{Ruffini avec } r = \\tfrac{1}{2}:\\; [2,\\; -3,\\; -2,\\; 3] \\to [2,\\; -2,\\; -3,\\; \\tfrac{3}{2}]',
            'Q(x) = \\frac{2x^2 - 2x - 3}{2} = x^2 - x - \\frac{3}{2}, \\quad R = \\tfrac{3}{2}',
          ],
          conclusion: 'Le reste R = 3/2 ne se divise PAS par 2 — seul le quotient Q(x) est divisé par 2.',
        },
      },
    },
    horner: {
      title: 'Méthode de Horner (Évaluation Imbriquée & Division Générale)',
      lead: 'La méthode de Horner généralise Ruffini selon deux axes : évaluer P(x₀) en O(n) multiplications optimales et diviser P(x) par tout polynôme D(x) de degré m ≥ 1.',
      paragraphs: [
        'Évaluation imbriquée : en factorisant x de façon répétée, il ne faut que n multiplications et n additions sans jamais calculer de puissances x², x³, …',
        'Division générale de Horner : on écrit P(x) en haut ; à gauche d₀ en haut inchangé puis −d₁, −d₂, … avec signes inversés. Une barre verticale sépare les m colonnes de droite (Reste) des colonnes de gauche (Quotient, divisées par d₀).',
      ],
      keyPoints: [
        'Strictement n multiplications pour un polynôme de degré n (optimal prouvé).',
        'Fonctionne pour diviseurs quadratiques, cubiques et non unitaires (d₀ ≠ 1).',
        'Ruffini correspond simplement au cas particulier D(x) = x − a.',
      ],
      examples: {
        'ex-hor-1': {
          label: 'Évaluation imbriquée de P(3)',
          problem: 'Évaluez P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 en x₀ = 3.',
          stepsLatex: [
            'b_0 = 2,\\quad b_1 = 2(3)-3 = 3,\\quad b_2 = 3(3)+5 = 14',
            'b_3 = 14(3)-2 = 40,\\quad b_4 = 40(3)+7 = 127 \\implies P(3) = 127',
          ],
          conclusion: 'Seulement 4 multiplications simples sans calculer 3⁴ = 81.',
        },
        'ex-hor-2': {
          label: 'Division de Horner par un diviseur quadratique',
          problem: 'Divisez P(x) = 2x⁴ − 3x³ + 5x² − 2x + 7 par D(x) = x² − 2x + 3.',
          stepsLatex: [
            'q_2 = 2 \\to (+4,-6),\\quad q_1 = 1 \\to (+2,-3),\\quad q_0 = 1 \\to (+2,-3)',
            '\\text{Reste : } r_1 = -2-3+2 = -3,\\quad r_0 = 7-3 = 4',
          ],
          conclusion: 'Q(x) = 2x² + x + 1 et R(x) = −3x + 4.',
        },
        'ex-hor-3': {
          label: 'Diviseur non unitaire (d₀ = 2)',
          problem: 'Divisez P(x) = 6x³ + 5x² − 2x + 1 par D(x) = 2x² + x − 1.',
          stepsLatex: [
            '6 \\div 2 = 3 \\to (-3,+3),\\quad (5-3)\\div 2 = 1 \\to (-1,+1)',
            '\\text{Reste : } -2+3-1 = 0,\\quad 1+1 = 2',
          ],
          conclusion: 'Q(x) = 3x + 1 et R(x) = 2.',
        },
      },
    },
    remainder: {
      title: 'Théorème du Reste & Astuces de Calcul',
      lead: 'La valeur numérique P(a) est exactement égale au reste R de la division de P(x) par (x − a).',
      paragraphs: [
        'Preuve immédiate : dans P(x) = (x − a)Q(x) + R, poser x = a annule (a − a)Q(a) et donne P(a) = R.',
        'Raccourcis utiles : P(0) = a₀ ; P(1) est la somme des coefficients ; P(−1) la somme alternée.',
      ],
      examples: {
        'ex-rem-1': {
          label: 'Vérification directe avec (x + 1)',
          problem: 'Trouvez le reste de P(x) = x⁴ − 3x² + 2x − 7 divisé par (x + 1).',
          stepsLatex: ['P(-1) = 1 - 3 - 2 - 7 = -11'],
          conclusion: 'Le reste vaut R = −11 sans effectuer la division complète.',
        },
        'ex-rem-2': {
          label: 'Déterminer un paramètre inconnu k',
          problem: 'Trouvez k tel que P(x) = 2x³ + kx² − 5x + 6 donne un reste R = 8 par (x − 2).',
          stepsLatex: ['P(2) = 16 + 4k - 10 + 6 = 8 \\implies 4k = -4 \\implies k = -1'],
          conclusion: 'Avec k = −1, on obtient bien P(2) = 8.',
        },
      },
    },
    factor: {
      title: 'Théorème du Facteur & Multiplicité des Racines',
      lead: '(x − a) divise exactement P(x) si et seulement si P(a) = 0.',
      paragraphs: [
        'Une racine de multiplicité paire rebondit tangentiellement sur l’axe X sans changer de signe, vérifiant P(r) = P′(r) = 0.',
      ],
      examples: {
        'ex-fac-1': {
          label: 'Factorisation avec racine double',
          problem: 'Factorisez complètement P(x) = x³ − 3x + 2.',
          stepsLatex: ['P(1)=0 \\implies Q(x)=x^2+x-2=(x-1)(x+2)', 'P(x)=(x-1)^2(x+2)'],
          conclusion: 'r = 1 est racine double et r = −2 racine simple.',
        },
        'ex-fac-2': {
          label: 'Facteur quadratique irréductible sur ℝ',
          problem: 'Factorisez P(x) = x³ − 2x² + 4x − 8 dans ℝ puis dans ℂ.',
          stepsLatex: ['P(2)=0 \\implies P(x) = (x-2)(x^2+4) = (x-2)(x-2i)(x+2i)'],
          conclusion: 'Un discriminant Δ < 0 fournit une paire complexe conjuguée.',
        },
      },
    },
    rational: {
      title: 'Théorème des Racines Rationnelles (p/q), Descartes & Cauchy',
      lead: 'Pour des coefficients entiers, toute racine rationnelle irréductible p/q vérifie p ∣ a₀ et q ∣ aₙ.',
      paragraphs: [
        'La règle des signes de Descartes et la borne de Cauchy |r| ≤ 1 + max|aᵢ|/|aₙ| restreignent efficacement la recherche.',
      ],
      examples: {
        'ex-rat-1': {
          label: 'Cubique non unitaire à racine fractionnaire',
          problem: 'Trouvez toutes les racines de P(x) = 2x³ + 3x² − 8x + 3.',
          stepsLatex: ['p \\mid 3,\\; q \\mid 2 \\implies P(1)=0,\\; Q_1(\\tfrac{1}{2})=0', 'P(x) = (x-1)(2x-1)(x+3)'],
          conclusion: 'Racines : x = 1, 1/2 et −3.',
        },
        'ex-rat-2': {
          label: 'Degré 4 avec Descartes et Cauchy',
          problem: 'Analysez P(x) = 2x⁴ − 3x³ − 12x² + 7x + 6.',
          stepsLatex: ['|r| \\le 1 + 12/2 = 7', 'P(x) = (x+2)(2x+1)(x-1)(x-3)'],
          conclusion: 'Toutes les racines appartiennent à [−7, 7].',
        },
      },
    },
    vieta: {
      title: 'Relations de Viète, Dérivées & Interpolation de Lagrange',
      lead: 'Les coefficients encodent somme et produit des racines (Viète), extremums via P′(x) = 0, et reconstruction polynomiale (Lagrange).',
      paragraphs: [
        'D’après Viète, la somme des racines vaut −aₙ₋₁/aₙ et le produit (−1)ⁿa₀/aₙ.',
      ],
      examples: {
        'ex-via-1': {
          label: 'Vérification de Viète & extremums locaux',
          problem: 'Vérifiez Viète et trouvez les extremums de P(x) = x³ − 6x² + 11x − 6.',
          stepsLatex: ['1+2+3=6,\\quad 1\\cdot 2\\cdot 3=6', "P'(x)=3x^2-12x+11=0 \\implies x = 2 \\pm \\tfrac{\\sqrt{3}}{3}"],
          conclusion: 'L’onglet Solveur calcule automatiquement P′(x), P″(x), ∫P(x)dx et la tangente.',
        },
        'ex-via-2': {
          label: 'Interpolation de Lagrange par 3 points',
          problem: 'Trouvez la parabole passant par (0, 1), (1, 3) et (2, 9).',
          stepsLatex: ['P(x) = 1\\cdot L_0(x) + 3\\cdot L_1(x) + 9\\cdot L_2(x) = 2x^2 + 1'],
          conclusion: 'On vérifie bien P(0)=1, P(1)=3 et P(2)=9.',
        },
      },
    },
  },
};
