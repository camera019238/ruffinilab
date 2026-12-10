export type LangCode = 'en' | 'es' | 'eu' | 'gl' | 'fr' | 'de' | 'pl' | 'ca' | 'va' | 'ast';

export interface TranslationPack {
  _name: string;
  _speechLocale: string;
  _guidePath: string;
  nav_solver: string;
  nav_theorems: string;
  nav_sandbox: string;
  nav_quiz: string;
  nav_learn: string;
  nav_history: string;
  sub_remainder: string;
  sub_factor: string;
  sub_rational: string;
  sub_builder: string;
  sub_longdiv: string;
  sub_operations: string;
  sub_lagrange: string;
  theme_light: string;
  theme_dark: string;
  motion_on: string;
  motion_off: string;
  install_app: string;
  offline_badge: string;
  // Cifras y Letras TV (cyl2.pages.dev) promo & references
  promo_cyl_kicker: string;
  promo_cyl_title: string;
  promo_cyl_desc: string;
  promo_cyl_cta: string;
  promo_cyl_short: string;
  promo_cyl_dismiss: string;
  // Solver
  res_title: string;
  res_hint: string;
  res_coef: string;
  res_example: string;
  res_solve: string;
  res_share: string;
  res_print: string;
  res_markdown: string;
  res_copy_latex: string;
  res_speak: string;
  res_polyprev: string;
  res_results: string;
  res_results_hint: string;
  res_copyfact: string;
  res_copyroots: string;
  res_steps: string;
  res_steps_hint: string;
  res_pass_label: string;
  res_op_label: string;
  res_graph: string;
  res_graph_hint: string;
  res_resetview: string;
  res_zoomhint: string;
  graph_show_deriv: string;
  graph_show_tangent: string;
  graph_export_png: string;
  r_mult: string;
  exp_pedagogical: string;
  exp_degree: string;
  exp_rat: string;
  exp_irr: string;
  exp_cx: string;
  exp_exact_div: string;
  exp_no_rat: string;
  // Calculus & Algebraic Analysis
  calc_title: string;
  calc_hint: string;
  calc_d1: string;
  calc_d2: string;
  calc_int: string;
  calc_vieta: string;
  calc_vieta_sum: string;
  calc_vieta_prod: string;
  calc_cauchy: string;
  calc_descartes: string;
  calc_descartes_pos: string;
  calc_descartes_neg: string;
  calc_parity: string;
  parity_even: string;
  parity_odd: string;
  parity_neither: string;
  calc_eval_label: string;
  calc_tangent_eq: string;
  // Theorems
  rem_title: string;
  rem_hint: string;
  rem_aval: string;
  rem_calc: string;
  rem_result_title: string;
  rem_result_hint: string;
  rem_step_direct: string;
  rem_step_ruffini: string;
  rem_match_yes: string;
  fac_title: string;
  fac_hint: string;
  fac_aval: string;
  fac_check: string;
  fac_result_title: string;
  fac_result_hint: string;
  fac_is_factor: string;
  fac_not_factor: string;
  fac_quotient: string;
  rat_title: string;
  rat_hint: string;
  rat_calc: string;
  rat_candidates_title: string;
  rat_candidates_hint: string;
  rat_div_p: string;
  rat_div_q: string;
  rat_cands_label: string;
  rat_zero_const: string;
  rat_nonint_err: string;
  bld_title: string;
  bld_hint: string;
  bld_roots_label: string;
  bld_lead_label: string;
  bld_build: string;
  bld_result_title: string;
  bld_result_hint: string;
  bld_send_solver: string;
  bld_send_practice: string;
  bld_err_input: string;
  // Long division
  ld_title: string;
  ld_hint: string;
  ld_dividend: string;
  ld_divisor: string;
  ld_result_title: string;
  ld_quotient: string;
  ld_remainder: string;
  ld_steps: string;
  ld_exact: string;
  ld_err_zero: string;
  // Operations
  op_title: string;
  op_hint: string;
  op_p: string;
  op_q: string;
  op_bounds: string;
  op_sum: string;
  op_diff: string;
  op_prod: string;
  op_comp: string;
  op_def_int: string;
  // Lagrange
  lag_title: string;
  lag_hint: string;
  lag_points_label: string;
  lag_add_pt: string;
  lag_result_title: string;
  lag_err_dup: string;
  // Quiz
  quiz_title: string;
  quiz_hint: string;
  quiz_mode_blitz: string;
  quiz_mode_survival: string;
  quiz_mode_practice: string;
  quiz_time: string;
  quiz_score: string;
  quiz_lives: string;
  quiz_accuracy: string;
  quiz_best: string;
  quiz_start: string;
  quiz_stop: string;
  quiz_current_title: string;
  quiz_prompt_start: string;
  quiz_time_up: string;
  quiz_game_over: string;
  quiz_question_rem: string;
  quiz_question_fac: string;
  quiz_question_deriv: string;
  quiz_question_vieta: string;
  quiz_question_missing: string;
  quiz_yes: string;
  quiz_no: string;
  quiz_correct: string;
  quiz_wrong: string;
  // Sandbox
  sb_mode_table: string;
  sb_mode_missing: string;
  sb_missing_title: string;
  sb_missing_hint: string;
  sb_missing_prompt: string;
  sb_missing_new: string;
  sb_missing_check: string;
  sb_title: string;
  sb_hint: string;
  sb_diff: string;
  diff_easy: string;
  diff_medium: string;
  diff_hard: string;
  diff_genius: string;
  sb_generate: string;
  sb_coef: string;
  sb_r: string;
  sb_chips: string;
  sb_build: string;
  sb_scoreT: string;
  sb_score_hint: string;
  sb_score: string;
  sb_streak: string;
  sb_best: string;
  sb_target: string;
  sb_table: string;
  sb_table_hint: string;
  sb_verify: string;
  sb_hint2: string;
  sb_reveal: string;
  // Learn
  ln_title: string;
  ln_open_guide: string;
  ln_s1_title: string;
  ln_s1_body: string;
  ln_s1_box: string;
  ln_s2_title: string;
  ln_s2_body: string;
  ln_s3_title: string;
  ln_s3_body: string;
  ln_s4_title: string;
  ln_s4_body1: string;
  ln_s4_body2: string;
  // History
  hist_title: string;
  hist_json: string;
  hist_csv: string;
  hist_import: string;
  hist_clear: string;
  hist_empty: string;
  footer: string;
  // Messages
  m_bad_input: string;
  m_leadzero: string;
  m_nonint: string;
  m_copied: string;
  m_sharecopied: string;
  m_cleared: string;
  m_imported: string;
  m_bad_file: string;
  r_rational: string;
  r_irrational: string;
  r_complex: string;
  r_none: string;
  r_factor: string;
  r_remainder: string;
  r_nofactor: string;
  st_bringdown: string;
  st_mul_detail: string;
  st_sum_detail: string;
  st_rem: string;
  st_divby: string;
  fb_correct: string;
  fb_correct_r: string;
  fb_wrong_cell: string;
  fb_why_prod: string;
  fb_why_sum: string;
  fb_empty: string;
  hint_first: string;
  hint_prod: string;
  hint_sum: string;
  hint_done: string;
  revealed: string;
}

const EN: TranslationPack = {
  _name: 'English',
  _speechLocale: 'en-US',
  _guidePath: '/guides/guide-english.html',
  nav_solver: 'Solver',
  nav_theorems: 'Theorems & Lab',
  nav_sandbox: 'Practice',
  nav_quiz: 'Quiz',
  nav_learn: 'Learn',
  nav_history: 'History',
  sub_remainder: 'Remainder',
  sub_factor: 'Factor',
  sub_rational: 'Rational (p/q)',
  sub_builder: 'Builder',
  sub_longdiv: 'Long Division',
  sub_operations: 'Operations & ∫',
  sub_lagrange: 'Interpolation',
  theme_light: 'Light',
  theme_dark: 'Dark',
  motion_on: 'Motion On',
  motion_off: 'Motion Off',
  install_app: 'Install App',
  offline_badge: 'Offline Mode — Ready locally',
  promo_cyl_kicker: 'Featured Mental Math Game · cyl2.pages.dev',
  promo_cyl_title: 'Train mental arithmetic & vocabulary on Cifras y Letras TV',
  promo_cyl_desc:
    'Play the web adaptation of the classic TV numbers and letters show right in your browser — target-number arithmetic challenges, 9-letter anagrams, and instant rounds.',
  promo_cyl_cta: 'Play at cyl2.pages.dev',
  promo_cyl_short: 'Cifras y Letras TV (cyl2.pages.dev)',
  promo_cyl_dismiss: 'Hide banner',
  res_title: 'Solve a polynomial',
  res_hint: 'Enter coefficients (1 -6 11 -6) or a polynomial expression (x³ - 6x² + 11x - 6).',
  res_coef: 'Polynomial or coefficients',
  res_example: 'Try: x^3 - 6x^2 + 11x - 6  or  2x^4 - 3x^3 - 12x^2 + 7x + 6',
  res_solve: 'Solve',
  res_share: 'Copy link',
  res_print: 'Print / PDF',
  res_markdown: 'Copy Markdown',
  res_copy_latex: 'Copy LaTeX',
  res_speak: 'Read Aloud',
  res_polyprev: 'Normalized Polynomial',
  res_results: 'Results',
  res_results_hint: 'Rational, irrational and complex roots with grouped multiplicity.',
  res_copyfact: 'Copy factorization',
  res_copyroots: 'Copy roots',
  res_steps: 'Step-by-step Ruffini',
  res_steps_hint: 'Interactive synthetic division playback.',
  res_pass_label: 'Pass',
  res_op_label: 'Operation',
  res_graph: 'Interactive Graph',
  res_graph_hint: 'Real roots, y-intercept, extrema, derivative & tangent overlays.',
  res_resetview: 'Reset view',
  res_zoomhint: 'Scroll or pinch to zoom · drag to pan · double-click to reset.',
  graph_show_deriv: "Show P'(x)",
  graph_show_tangent: 'Tangent line',
  graph_export_png: 'Save PNG',
  r_mult: 'multiplicity',
  exp_pedagogical: 'Summary:',
  exp_degree: 'Degree {deg} polynomial.',
  exp_rat: 'Found {n} rational root(s): {roots}.',
  exp_irr: 'Contains irrational real roots.',
  exp_cx: 'Includes complex conjugate roots.',
  exp_exact_div: 'Because the final remainder is 0, it divides cleanly into the factors above.',
  exp_no_rat: 'No rational roots exist; solved via algebraic & numeric methods.',
  calc_title: 'Calculus & Algebraic Analysis',
  calc_hint: 'Derivatives, antiderivative, root bounds, Descartes sign rule, and tangent evaluator.',
  calc_d1: "First Derivative P'(x)",
  calc_d2: "Second Derivative P''(x)",
  calc_int: 'Indefinite Integral ∫ P(x) dx',
  calc_vieta: "Vieta's Formulas",
  calc_vieta_sum: 'Sum of roots',
  calc_vieta_prod: 'Product of roots',
  calc_cauchy: 'Cauchy Root Bound',
  calc_descartes: "Descartes' Rule of Signs",
  calc_descartes_pos: 'Positive real roots',
  calc_descartes_neg: 'Negative real roots',
  calc_parity: 'Parity',
  parity_even: 'Even f(−x) = f(x)',
  parity_odd: 'Odd f(−x) = −f(x)',
  parity_neither: 'Neither even nor odd',
  calc_eval_label: 'Evaluate & Tangent at x₀',
  calc_tangent_eq: 'Tangent line',
  rem_title: 'Remainder Theorem Evaluator',
  rem_hint: 'Evaluating P(a) yields the exact remainder R when P(x) is divided by (x − a).',
  rem_aval: "Value of 'a' (for divisor x − a)",
  rem_calc: 'Evaluate P(a) & Remainder',
  rem_result_title: 'Remainder Verification',
  rem_result_hint: 'Direct substitution compared with synthetic division.',
  rem_step_direct: 'Direct Substitution',
  rem_step_ruffini: 'Synthetic Division (Ruffini)',
  rem_match_yes: 'Verified match: P({a}) = {rem} and synthetic remainder R = {rem}.',
  fac_title: 'Factor Theorem Checker',
  fac_hint: 'A binomial (x − a) is a factor of P(x) if and only if P(a) = 0.',
  fac_aval: "Candidate root 'a' (for x − a)",
  fac_check: 'Check Factor',
  fac_result_title: 'Factorization Conclusion',
  fac_result_hint: 'Exact divisibility test.',
  fac_is_factor: '(x − {a}) IS a factor of P(x) because P({a}) = 0.',
  fac_not_factor: '(x − {a}) is NOT a factor of P(x) because P({a}) = {rem} ≠ 0.',
  fac_quotient: 'Quotient Factorization',
  rat_title: 'Rational Roots Calculator (p/q)',
  rat_hint: 'Find all candidate divisors p (constant term) and q (leading coefficient).',
  rat_calc: 'Compute p/q candidates',
  rat_candidates_title: 'Candidates & Verification',
  rat_candidates_hint: 'Click any ±(p/q) candidate to evaluate P(r) instantly.',
  rat_div_p: 'Divisors of p (constant term = {a0}):',
  rat_div_q: 'Divisors of q (leading coeff = {an}):',
  rat_cands_label: 'Candidates ±(p/q) (verified roots highlighted):',
  rat_zero_const: 'Constant term is 0, so x = 0 is a direct root. Factor out x to test remaining terms.',
  rat_nonint_err: 'The Rational Root Theorem requires integer coefficients.',
  bld_title: 'Polynomial Builder',
  bld_hint: 'Specify target roots and leading coefficient to expand P(x).',
  bld_roots_label: 'Roots separated by spaces (e.g. -2 1 3 or 1/2 2)',
  bld_lead_label: 'Leading Coefficient (aₙ)',
  bld_build: 'Construct Polynomial',
  bld_result_title: 'Expanded Polynomial',
  bld_result_hint: 'Ready to send directly to the Solver or Practice table.',
  bld_send_solver: 'Send to Solver',
  bld_send_practice: 'Send to Practice',
  bld_err_input: 'Enter valid numeric roots and a non-zero leading coefficient.',
  ld_title: 'Polynomial Long Division P(x) ÷ D(x)',
  ld_hint: 'Divide by any polynomial D(x) of degree ≥ 1, not just linear binomials.',
  ld_dividend: 'Dividend P(x)',
  ld_divisor: 'Divisor D(x)',
  ld_result_title: 'Division Identity & Steps',
  ld_quotient: 'Quotient Q(x)',
  ld_remainder: 'Remainder R(x)',
  ld_steps: 'Elimination steps',
  ld_exact: 'Exact division (R(x) = 0)',
  ld_err_zero: 'Divisor cannot be zero.',
  op_title: 'Polynomial Algebra & Definite Integral',
  op_hint: 'Compute P + Q, P − Q, P · Q, composition P(Q(x)), and definite integral ∫ₐᵇ P(x) dx.',
  op_p: 'Polynomial P(x)',
  op_q: 'Polynomial Q(x)',
  op_bounds: 'Integral limits [a, b]',
  op_sum: 'Sum P(x) + Q(x)',
  op_diff: 'Difference P(x) − Q(x)',
  op_prod: 'Product P(x) · Q(x)',
  op_comp: 'Composition P(Q(x))',
  op_def_int: 'Definite Integral',
  lag_title: 'Lagrange Polynomial Interpolation',
  lag_hint: 'Enter 2 to 6 points (xᵢ, yᵢ) with distinct x coordinates to construct the unique interpolating polynomial.',
  lag_points_label: 'Points (one per line or semicolon-separated, e.g. 0,1; 1,3; 2,9)',
  lag_add_pt: 'Add sample point',
  lag_result_title: 'Interpolating Polynomial',
  lag_err_dup: 'Provide at least 2 valid points with distinct x values.',
  quiz_title: 'Ruffini & Algebra Challenge',
  quiz_hint: 'Choose Blitz (60s), Survival (3 lives), or Untimed Practice across 5 question types.',
  quiz_mode_blitz: '60s Blitz',
  quiz_mode_survival: 'Survival (3 lives)',
  quiz_mode_practice: 'Untimed',
  quiz_time: 'Time',
  quiz_score: 'Score',
  quiz_lives: 'Lives',
  quiz_accuracy: 'Accuracy',
  quiz_best: 'Best',
  quiz_start: 'Start Challenge',
  quiz_stop: 'End Session',
  quiz_current_title: 'Active Question',
  quiz_prompt_start: 'Select a mode and press Start Challenge to begin.',
  quiz_time_up: 'Time is up! Final score: {score} correct ({acc}% accuracy).',
  quiz_game_over: 'Out of lives! Final score: {score} correct ({acc}% accuracy).',
  quiz_question_rem: 'What is the remainder R when P(x) = {poly} is divided by (x {r})?',
  quiz_question_fac: 'Is (x {r}) a factor of P(x) = {poly}?',
  quiz_question_deriv: "What is the derivative P'({a}) for P(x) = {poly}?",
  quiz_question_vieta: 'By Vieta’s formulas, what is the sum of all roots of P(x) = {poly}?',
  quiz_question_missing: 'Find k so that P(x) = {poly} is divisible by (x {r}).',
  quiz_yes: 'Yes (R = 0)',
  quiz_no: 'No (R ≠ 0)',
  quiz_correct: 'Correct!',
  quiz_wrong: 'Incorrect. Answer was {ans}.',
  sb_mode_table: 'Ruffini Table Drill',
  sb_mode_missing: 'Find Missing Parameter k',
  sb_missing_title: 'Solve for Parameter k',
  sb_missing_hint: 'Determine the value of k so that dividing P(x) by (x − r) yields the target remainder.',
  sb_missing_prompt: 'Given P(x) = {poly}, find k so that P({r}) = {rem}.',
  sb_missing_new: 'New k problem',
  sb_missing_check: 'Check k',
  sb_title: 'Practice the Table',
  sb_hint: 'Pick a difficulty or set your own polynomial and divisor r, then fill in the Ruffini table.',
  sb_diff: 'Difficulty',
  diff_easy: 'Easy',
  diff_medium: 'Medium',
  diff_hard: 'Hard',
  diff_genius: 'Genius',
  sb_generate: 'Generate problem',
  sb_coef: 'Polynomial or coefficients',
  sb_r: 'Divisor r (for x − r)',
  sb_chips: 'Quick divisors',
  sb_build: 'Build table',
  sb_scoreT: 'Progress',
  sb_score_hint: 'Accurate verifications increase your streak.',
  sb_score: 'Score',
  sb_streak: 'Streak',
  sb_best: 'Best',
  sb_target: 'Fill every cell, then press Verify.',
  sb_table: 'Ruffini Table',
  sb_table_hint: 'Bring down, multiply by r, add. Press Enter or Tab to advance.',
  sb_verify: 'Verify',
  sb_hint2: 'Hint',
  sb_reveal: 'Reveal answer',
  ln_title: "How Ruffini's Rule & Polynomial Theorems Work",
  ln_open_guide: 'Open Printable Guide',
  ln_s1_title: "1. Synthetic Division (Ruffini's Rule)",
  ln_s1_body: 'Ruffini’s rule is an efficient method for dividing a polynomial P(x) by a linear binomial (x − a).',
  ln_s1_box: 'P(x) = (x - a) \\cdot Q(x) + R',
  ln_s2_title: '2. Remainder Theorem',
  ln_s2_body: 'Evaluating P(x) at x = a gives the exact remainder R of dividing P(x) by (x − a), so P(a) = R.',
  ln_s3_title: '3. Factor Theorem',
  ln_s3_body: 'A binomial (x − a) is a linear factor of P(x) if and only if P(a) = 0 (remainder R = 0).',
  ln_s4_title: '4. Rational Root Theorem (p/q)',
  ln_s4_body1: 'Numerator p divides the constant term a₀.',
  ln_s4_body2: 'Denominator q divides the leading coefficient aₙ.',
  hist_title: 'History',
  hist_json: 'Export JSON',
  hist_csv: 'Export CSV',
  hist_import: 'Import',
  hist_clear: 'Clear',
  hist_empty: 'No saved calculations yet.',
  footer: 'Ruffini Lab — Private, offline-ready math playground.',
  m_bad_input: 'Enter at least two numeric coefficients or a valid polynomial expression.',
  m_leadzero: 'Dropped leading zero coefficients; degree reduced.',
  m_nonint: 'Non-integer coefficients detected; numeric root finding is active.',
  m_copied: 'Copied to clipboard.',
  m_sharecopied: 'Share link copied.',
  m_cleared: 'History cleared.',
  m_imported: 'History imported.',
  m_bad_file: 'Invalid JSON history file.',
  r_rational: 'Rational roots',
  r_irrational: 'Irrational roots (approx.)',
  r_complex: 'Complex roots',
  r_none: 'none',
  r_factor: 'Factorization',
  r_remainder: 'Remainder',
  r_nofactor: 'No rational roots found; solved numerically.',
  st_bringdown: 'Bring down the leading coefficient: ${v}$.',
  st_mul_detail: 'Multiply root $r={r}$ by previous sum ${sum} \\to$ product ${p}$.',
  st_sum_detail: 'Add coefficient ${c} +$ product ${p} \\to$ sum ${s}$.',
  st_rem: 'Final value ${v}$ is the remainder. Zero remainder confirms $r={r}$ is a root.',
  st_divby: 'Dividing by $(x - {r})$',
  fb_correct: 'Correct! r is a root, remainder is 0. +{p} points.',
  fb_correct_r: 'Correct! Remainder is {rem}, table verified. +{p} points.',
  fb_wrong_cell: 'Cell {i} is {got} but should be {exp}. {why}',
  fb_why_prod: 'This cell is a product: previous sum × r.',
  fb_why_sum: 'This cell is a sum: top coefficient + product.',
  fb_empty: 'Fill every cell before verifying.',
  hint_first: 'Start by bringing the first coefficient straight down.',
  hint_prod: 'Next product = previous sum ({s}) × r ({r}) = {p}.',
  hint_sum: 'Next sum = coefficient ({c}) + product ({p}) = {s}.',
  hint_done: 'All cells filled — press Verify!',
  revealed: 'Answer revealed. Streak reset.',
};

const ES: TranslationPack = {
  ...EN,
  _name: 'Español',
  _speechLocale: 'es-ES',
  _guidePath: '/guides/guia-espanol.html',
  nav_solver: 'Resolver',
  nav_theorems: 'Teoremas y Lab',
  nav_sandbox: 'Práctica',
  nav_quiz: 'Quiz',
  nav_learn: 'Aprender',
  nav_history: 'Historial',
  sub_remainder: 'Teorema Resto',
  sub_factor: 'Teorema Factor',
  sub_rational: 'Raíces (p/q)',
  sub_builder: 'Constructor',
  sub_longdiv: 'División Larga',
  sub_operations: 'Operaciones y ∫',
  sub_lagrange: 'Interpolación',
  theme_light: 'Claro',
  theme_dark: 'Oscuro',
  motion_on: 'Animación Sí',
  motion_off: 'Animación No',
  install_app: 'Instalar App',
  offline_badge: 'Sin conexión — Disponible localmente',
  promo_cyl_kicker: 'Juego web recomendado · cyl2.pages.dev',
  promo_cyl_title: 'Entrena cálculo mental y vocabulario en Cifras y Letras TV',
  promo_cyl_desc:
    'Juega gratis en tu navegador a la versión web del mítico concurso de TV: retos de cálculo exacto con cifras objetivo, pruebas de letras de 9 fichas y partidas rápidas sin instalar nada.',
  promo_cyl_cta: 'Jugar en cyl2.pages.dev',
  promo_cyl_short: 'Cifras y Letras TV (cyl2.pages.dev)',
  promo_cyl_dismiss: 'Ocultar aviso',
  res_title: 'Resolver un polinomio',
  res_hint: 'Introduce coeficientes (1 -6 11 -6) o un polinomio completo (x³ - 6x² + 11x - 6).',
  res_coef: 'Polinomio o coeficientes',
  res_example: 'Prueba: x^3 - 6x^2 + 11x - 6  o  2x^4 - 3x^3 - 12x^2 + 7x + 6',
  res_solve: 'Resolver',
  res_share: 'Copiar enlace',
  res_print: 'Imprimir / PDF',
  res_markdown: 'Copiar Markdown',
  res_copy_latex: 'Copiar LaTeX',
  res_speak: 'Leer en voz alta',
  res_polyprev: 'Polinomio normalizado',
  res_results: 'Resultados',
  res_results_hint: 'Raíces racionales, irracionales y complejas con multiplicidad agrupada.',
  res_copyfact: 'Copiar factorización',
  res_copyroots: 'Copiar raíces',
  res_steps: 'Paso a paso Ruffini',
  res_steps_hint: 'Reproducción interactiva de cada división sintética.',
  res_pass_label: 'Pasada',
  res_op_label: 'Operación',
  res_graph: 'Gráfica interactiva',
  res_graph_hint: 'Raíces reales, corte en Y, extremos, derivada y recta tangente.',
  res_resetview: 'Restablecer vista',
  res_zoomhint: 'Rueda o pellizco para zoom · arrastra para mover · doble clic para restablecer.',
  graph_show_deriv: "Ver P'(x)",
  graph_show_tangent: 'Recta tangente',
  graph_export_png: 'Guardar PNG',
  r_mult: 'multiplicidad',
  exp_pedagogical: 'Resumen:',
  exp_degree: 'Polinomio de grado {deg}.',
  exp_rat: 'Se hallaron {n} raíz(ces) racional(es): {roots}.',
  exp_irr: 'Presenta raíces reales irracionales.',
  exp_cx: 'Incluye pares de raíces complejas conjugadas.',
  exp_exact_div: 'Como el resto final es 0, es divisible exactamente por los factores obtenidos.',
  exp_no_rat: 'No tiene raíces racionales; resuelto mediante métodos algebraicos y numéricos.',
  calc_title: 'Cálculo y Análisis Algebraico',
  calc_hint: 'Derivadas, primitiva, cotas de raíces, regla de signos de Descartes y recta tangente.',
  calc_d1: "Primera Derivada P'(x)",
  calc_d2: "Segunda Derivada P''(x)",
  calc_int: 'Integral Indefinida ∫ P(x) dx',
  calc_vieta: 'Fórmulas de Vieta',
  calc_vieta_sum: 'Suma de raíces',
  calc_vieta_prod: 'Producto de raíces',
  calc_cauchy: 'Cota de Cauchy (todas las raíces reales)',
  calc_descartes: 'Regla de los Signos de Descartes',
  calc_descartes_pos: 'Raíces reales positivas posibles',
  calc_descartes_neg: 'Raíces reales negativas posibles',
  calc_parity: 'Paridad',
  parity_even: 'Par f(−x) = f(x)',
  parity_odd: 'Impar f(−x) = −f(x)',
  parity_neither: 'Ni par ni impar',
  calc_eval_label: 'Evaluar P(x₀) y Tangente en x₀',
  calc_tangent_eq: 'Recta tangente',
  rem_title: 'Evaluador del Teorema del Resto',
  rem_hint: 'Calcular P(a) da exactamente el resto R de dividir P(x) entre (x − a).',
  rem_aval: "Valor de 'a' (para divisor x − a)",
  rem_calc: 'Evaluar P(a) y Resto',
  rem_result_title: 'Verificación del Resto',
  rem_result_hint: 'Sustitución directa comparada con división sintética.',
  rem_step_direct: 'Sustitución directa',
  rem_step_ruffini: 'División Sintética (Ruffini)',
  rem_match_yes: 'Coincidencia confirmada: P({a}) = {rem} y el resto sintético R = {rem}.',
  fac_title: 'Comprobador del Teorema del Factor',
  fac_hint: 'Un binomio (x − a) es factor de P(x) si y solo si P(a) = 0.',
  fac_aval: "Candidato a raíz 'a' (para x − a)",
  fac_check: 'Comprobar Factor',
  fac_result_title: 'Conclusión de Factorización',
  fac_result_hint: 'Prueba de divisibilidad exacta.',
  fac_is_factor: '(x − {a}) SÍ es un factor de P(x) porque P({a}) = 0.',
  fac_not_factor: '(x − {a}) NO es un factor de P(x) porque P({a}) = {rem} ≠ 0.',
  fac_quotient: 'Factorización con cociente',
  rat_title: 'Calculadora de Raíces Racionales (p/q)',
  rat_hint: 'Obtén los divisores p (término independiente) y q (coeficiente principal).',
  rat_calc: 'Calcular candidatos p/q',
  rat_candidates_title: 'Candidatos y Verificación',
  rat_candidates_hint: 'Haz clic en cualquier candidato ±(p/q) para evaluar P(r).',
  rat_div_p: 'Divisores de p (término const. = {a0}):',
  rat_div_q: 'Divisores de q (coef. principal = {an}):',
  rat_cands_label: 'Candidatos ±(p/q) (raíces verificadas resaltadas):',
  rat_zero_const: 'El término independiente es 0, así que x = 0 es raíz directa. Saca factor común x para analizar el resto.',
  rat_nonint_err: 'El Teorema de Raíces Racionales requiere coeficientes enteros.',
  bld_title: 'Constructor de Polinomios',
  bld_hint: 'Define las raíces y el coeficiente principal para expandir P(x).',
  bld_roots_label: 'Raíces separadas por espacio (ej. -2 1 3 o 1/2 2)',
  bld_lead_label: 'Coeficiente Principal (aₙ)',
  bld_build: 'Construir Polinomio',
  bld_result_title: 'Polinomio Expandido',
  bld_result_hint: 'Listo para enviar al Solucionador o a la tabla de Práctica.',
  bld_send_solver: 'Enviar a Resolver',
  bld_send_practice: 'Enviar a Práctica',
  bld_err_input: 'Introduce raíces válidas y un coeficiente principal distinto de cero.',
  ld_title: 'División Larga Polinómica P(x) ÷ D(x)',
  ld_hint: 'Divide entre cualquier polinomio D(x) de grado ≥ 1 (no solo binomios lineales).',
  ld_dividend: 'Dividendo P(x)',
  ld_divisor: 'Divisor D(x)',
  ld_result_title: 'Identidad de la División y Pasos',
  ld_quotient: 'Cociente Q(x)',
  ld_remainder: 'Resto R(x)',
  ld_steps: 'Pasos de eliminación',
  ld_exact: 'División exacta (R(x) = 0)',
  ld_err_zero: 'El divisor no puede ser cero.',
  op_title: 'Álgebra Polinómica e Integral Definida',
  op_hint: 'Calcula P + Q, P − Q, P · Q, composición P(Q(x)) e integral definida ∫ₐᵇ P(x) dx.',
  op_p: 'Polinomio P(x)',
  op_q: 'Polinomio Q(x)',
  op_bounds: 'Límites de integración [a, b]',
  op_sum: 'Suma P(x) + Q(x)',
  op_diff: 'Diferencia P(x) − Q(x)',
  op_prod: 'Producto P(x) · Q(x)',
  op_comp: 'Composición P(Q(x))',
  op_def_int: 'Integral Definida',
  lag_title: 'Interpolación Polinómica de Lagrange',
  lag_hint: 'Introduce de 2 a 6 puntos (xᵢ, yᵢ) con abscisas distintas para hallar el único polinomio que pasa por todos.',
  lag_points_label: 'Puntos (uno por línea o separados por punto y coma, ej. 0,1; 1,3; 2,9)',
  lag_add_pt: 'Cargar ejemplo cúbico',
  lag_result_title: 'Polinomio Interpolador',
  lag_err_dup: 'Introduce al menos 2 puntos válidos con valores x distintos.',
  quiz_title: 'Desafío Quiz de Ruffini y Álgebra',
  quiz_hint: 'Elige Contrarreloj (60s), Supervivencia (3 vidas) o Práctica libre con 5 tipos de retos.',
  quiz_mode_blitz: '60s Contrarreloj',
  quiz_mode_survival: 'Supervivencia (3 vidas)',
  quiz_mode_practice: 'Sin tiempo',
  quiz_time: 'Tiempo',
  quiz_score: 'Aciertos',
  quiz_lives: 'Vidas',
  quiz_accuracy: 'Precisión',
  quiz_best: 'Récord',
  quiz_start: 'Comenzar Desafío',
  quiz_stop: 'Finalizar',
  quiz_current_title: 'Pregunta Actual',
  quiz_prompt_start: 'Elige un modo y pulsa Comenzar Desafío.',
  quiz_time_up: '¡Tiempo agotado! Puntuación final: {score} aciertos ({acc}% precisión).',
  quiz_game_over: '¡Sin vidas! Puntuación final: {score} aciertos ({acc}% precisión).',
  quiz_question_rem: '¿Cuál es el resto R al dividir P(x) = {poly} entre (x {r})?',
  quiz_question_fac: '¿Es (x {r}) un factor de P(x) = {poly}?',
  quiz_question_deriv: "¿Cuánto vale la derivada P'({a}) para P(x) = {poly}?",
  quiz_question_vieta: 'Por las fórmulas de Vieta, ¿cuál es la suma de todas las raíces de P(x) = {poly}?',
  quiz_question_missing: 'Halla k para que P(x) = {poly} sea divisible entre (x {r}).',
  quiz_yes: 'Sí (R = 0)',
  quiz_no: 'No (R ≠ 0)',
  quiz_correct: '¡Correcto!',
  quiz_wrong: 'Incorrecto. La respuesta era {ans}.',
  sb_mode_table: 'Tabla de Ruffini',
  sb_mode_missing: 'Hallar Parámetro k',
  sb_missing_title: 'Resolver Parámetro k',
  sb_missing_hint: 'Calcula el valor de k para que al dividir P(x) entre (x − r) se obtenga el resto indicado.',
  sb_missing_prompt: 'Dado P(x) = {poly}, halla k para que P({r}) = {rem}.',
  sb_missing_new: 'Nuevo problema con k',
  sb_missing_check: 'Comprobar k',
  sb_title: 'Practica la tabla',
  sb_hint: 'Elige dificultad o define tu polinomio y divisor r para completar la tabla de Ruffini.',
  sb_diff: 'Dificultad',
  diff_easy: 'Fácil',
  diff_medium: 'Medio',
  diff_hard: 'Difícil',
  diff_genius: 'Genio',
  sb_generate: 'Generar problema',
  sb_coef: 'Polinomio o coeficientes',
  sb_r: 'Divisor r (para x − r)',
  sb_chips: 'Divisores rápidos',
  sb_build: 'Construir tabla',
  sb_scoreT: 'Tu progreso',
  sb_score_hint: 'Las verificaciones correctas aumentan tu racha.',
  sb_score: 'Puntos',
  sb_streak: 'Racha',
  sb_best: 'Mejor',
  sb_target: 'Rellena todas las celdas y pulsa Verificar.',
  sb_table: 'Tabla de Ruffini',
  sb_table_hint: 'Baja, multiplica por r, suma. Pulsa Enter o Tab para avanzar.',
  sb_verify: 'Verificar',
  sb_hint2: 'Pista',
  sb_reveal: 'Ver respuesta',
  ln_title: 'Cómo funcionan la Regla de Ruffini y sus Teoremas',
  ln_open_guide: 'Abrir Guía Imprimible',
  ln_s1_title: '1. División Sintética (Regla de Ruffini)',
  ln_s1_body: 'La regla de Ruffini permite dividir rápidamente un polinomio P(x) entre un binomio lineal (x − a).',
  ln_s1_box: 'P(x) = (x - a) \\cdot Q(x) + R',
  ln_s2_title: '2. Teorema del Resto',
  ln_s2_body: 'Evaluar P(x) en x = a coincide exactamente con el resto R de dividir P(x) entre (x − a), es decir, P(a) = R.',
  ln_s3_title: '3. Teorema del Factor',
  ln_s3_body: 'Un binomio (x − a) es factor lineal de P(x) si y solo si P(a) = 0 (resto R = 0).',
  ln_s4_title: '4. Teorema de las Raíces Racionales (p/q)',
  ln_s4_body1: 'El numerador p divide al término independiente a₀.',
  ln_s4_body2: 'El denominador q divide al coeficiente principal aₙ.',
  hist_title: 'Historial',
  hist_json: 'Exportar JSON',
  hist_csv: 'Exportar CSV',
  hist_import: 'Importar',
  hist_clear: 'Borrar',
  hist_empty: 'Aún no hay cálculos guardados.',
  footer: 'Ruffini Lab — Laboratorio matemático privado y sin conexión.',
  m_bad_input: 'Introduce al menos dos coeficientes numéricos o una expresión válida.',
  m_leadzero: 'Se eliminaron ceros iniciales; grado reducido.',
  m_nonint: 'Coeficientes no enteros detectados; búsqueda numérica activa.',
  m_copied: 'Copiado al portapapeles.',
  m_sharecopied: 'Enlace copiado.',
  m_cleared: 'Historial borrado.',
  m_imported: 'Historial importado.',
  m_bad_file: 'Archivo JSON inválido.',
  r_rational: 'Raíces racionales',
  r_irrational: 'Raíces irracionales (aprox.)',
  r_complex: 'Raíces complejas',
  r_none: 'ninguna',
  r_factor: 'Factorización',
  r_remainder: 'Resto',
  r_nofactor: 'Sin raíces racionales; resuelto numéricamente.',
  st_bringdown: 'Baja el coeficiente principal: ${v}$.',
  st_mul_detail: 'Multiplica la raíz $r={r}$ por la suma anterior ${sum} \\to$ producto ${p}$.',
  st_sum_detail: 'Suma el coeficiente ${c} +$ producto ${p} \\to$ suma ${s}$.',
  st_rem: 'El valor final ${v}$ es el resto. Resto cero confirma que $r={r}$ es raíz.',
  st_divby: 'Dividiendo entre $(x - {r})$',
  fb_correct: '¡Correcto! r es raíz, resto 0. +{p} puntos.',
  fb_correct_r: '¡Correcto! El resto es {rem}, tabla verificada. +{p} puntos.',
  fb_wrong_cell: 'La celda {i} es {got} pero debería ser {exp}. {why}',
  fb_why_prod: 'Esa celda es un producto: suma anterior × r.',
  fb_why_sum: 'Esa celda es una suma: coeficiente superior + producto.',
  fb_empty: 'Rellena todas las celdas antes de verificar.',
  hint_first: 'Empieza bajando el primer coeficiente.',
  hint_prod: 'Siguiente producto = suma anterior ({s}) × r ({r}) = {p}.',
  hint_sum: 'Siguiente suma = coeficiente ({c}) + producto ({p}) = {s}.',
  hint_done: 'Todo completo — ¡pulsa Verificar!',
  revealed: 'Respuesta revelada. Racha reiniciada.',
};

const EU: TranslationPack = {
  ...EN,
  _name: 'Euskara',
  _speechLocale: 'eu-ES',
  _guidePath: '/guides/gida-euskara.html',
  nav_solver: 'Ebatzi',
  nav_theorems: 'Teoremak',
  nav_sandbox: 'Praktikatu',
  nav_quiz: 'Galdetegia',
  nav_learn: 'Ikasi',
  nav_history: 'Historia',
  promo_cyl_title: 'Praktikatu kalkulu mentala Cifras y Letras TV-n',
  promo_cyl_cta: 'Jolastu cyl2.pages.dev-en',
  res_title: 'Ebatzi polinomio bat',
  res_solve: 'Ebatzi',
  res_results: 'Emaitzak',
  res_steps: 'Pausoz pauso',
  res_graph: 'Grafikoa',
  ln_open_guide: 'Ireki Gida Inprimagarria',
};

const GL: TranslationPack = {
  ...ES,
  _name: 'Galego',
  _speechLocale: 'gl-ES',
  _guidePath: '/guides/guia-galego.html',
  nav_solver: 'Resolver',
  nav_theorems: 'Teoremas e Lab',
  nav_sandbox: 'Práctica',
  nav_quiz: 'Quiz',
  nav_learn: 'Aprender',
  nav_history: 'Historial',
  promo_cyl_title: 'Adestra o cálculo mental e vocabulario en Cifras y Letras TV',
  promo_cyl_cta: 'Xogar en cyl2.pages.dev',
  ln_open_guide: 'Abrir Guía Imprimible',
};

const FR: TranslationPack = {
  ...EN,
  _name: 'Français',
  _speechLocale: 'fr-FR',
  _guidePath: '/guides/guide-francais.html',
  nav_solver: 'Solveur',
  nav_theorems: 'Théorèmes & Lab',
  nav_sandbox: 'Pratique',
  nav_quiz: 'Quiz',
  nav_learn: 'Apprendre',
  nav_history: 'Historique',
  promo_cyl_title: 'Entraînez votre calcul mental sur Cifras y Letras TV',
  promo_cyl_cta: 'Jouer sur cyl2.pages.dev',
  res_title: 'Résoudre un polynôme',
  res_solve: 'Résoudre',
  res_results: 'Résultats',
  res_steps: 'Ruffini étape par étape',
  res_graph: 'Graphique interactif',
  ln_open_guide: 'Ouvrir le Guide Imprimable',
};

const DE: TranslationPack = {
  ...EN,
  _name: 'Deutsch',
  _speechLocale: 'de-DE',
  _guidePath: '/guides/leitfaden-deutsch.html',
  nav_solver: 'Löser',
  nav_theorems: 'Sätze & Labor',
  nav_sandbox: 'Übung',
  nav_quiz: 'Quiz',
  nav_learn: 'Lernen',
  nav_history: 'Verlauf',
  promo_cyl_title: 'Kopfrechnen trainieren auf Cifras y Letras TV',
  promo_cyl_cta: 'Spielen auf cyl2.pages.dev',
  res_title: 'Polynom lösen',
  res_solve: 'Lösen',
  res_results: 'Ergebnisse',
  res_steps: 'Ruffini Schritt-für-Schritt',
  res_graph: 'Interaktiver Graph',
  ln_open_guide: 'Druckbaren Leitfaden öffnen',
};

const PL: TranslationPack = {
  ...EN,
  _name: 'Polski',
  _speechLocale: 'pl-PL',
  _guidePath: '/guides/przewodnik-polski.html',
  nav_solver: 'Rozwiąż',
  nav_theorems: 'Twierdzenia',
  nav_sandbox: 'Ćwiczenia',
  nav_quiz: 'Quiz',
  nav_learn: 'Nauka',
  nav_history: 'Historia',
  promo_cyl_title: 'Trenuj liczenie w pamięci na Cifras y Letras TV',
  promo_cyl_cta: 'Zagraj na cyl2.pages.dev',
  res_title: 'Rozwiąż wielomian',
  res_solve: 'Rozwiąż',
  res_results: 'Wyniki',
  res_steps: 'Schemat krok po kroku',
  res_graph: 'Wykres interaktywny',
  ln_open_guide: 'Otwórz Przewodnik do Druku',
};

const CA: TranslationPack = {
  ...ES,
  _name: 'Català',
  _speechLocale: 'ca-ES',
  _guidePath: '/guides/guia-catala.html',
  nav_solver: 'Resoldre',
  nav_theorems: 'Teoremes i Lab',
  nav_sandbox: 'Pràctica',
  nav_quiz: 'Quiz',
  nav_learn: 'Aprendre',
  nav_history: 'Historial',
  promo_cyl_title: 'Entrena el càlcul mental i vocabulari a Cifras y Letras TV',
  promo_cyl_cta: 'Jugar a cyl2.pages.dev',
  ln_open_guide: 'Obrir Guia Imprimible',
};

const VA: TranslationPack = {
  ...CA,
  _name: 'Valencià',
  _speechLocale: 'ca-ES',
  _guidePath: '/guides/guia-valencia.html',
};

const AST: TranslationPack = {
  ...ES,
  _name: 'Asturianu',
  _speechLocale: 'es-ES',
  _guidePath: '/guides/guia-asturianu.html',
  nav_solver: 'Resolver',
  nav_theorems: 'Teoremes y Lab',
  nav_sandbox: 'Práutica',
  nav_quiz: 'Quiz',
  nav_learn: 'Deprender',
  nav_history: 'Historial',
  promo_cyl_title: 'Entrena cálculu mental y vocabulariu en Cifras y Letras TV',
  promo_cyl_cta: 'Xugar en cyl2.pages.dev',
  ln_open_guide: 'Abrir Guía Imprentable',
};

export const TRANSLATIONS: Record<LangCode, TranslationPack> = {
  en: EN,
  es: ES,
  eu: EU,
  gl: GL,
  fr: FR,
  de: DE,
  pl: PL,
  ca: CA,
  va: VA,
  ast: AST,
};

export function formatMsg(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  let out = template;
  for (const key of Object.keys(vars)) {
    out = out.replaceAll(`{${key}}`, String(vars[key]));
  }
  return out;
}
