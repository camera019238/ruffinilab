import {LangCode} from './translations';

export interface AdvancedTranslations {
  suite_title: string;
  suite_subtitle: string;
  cat_algebra: string;
  cat_analysis: string;
  cat_discrete: string;
  mod_complex: string;
  mod_partial: string;
  mod_matrices: string;
  mod_limits: string;
  mod_taylor: string;
  mod_quadrature: string;
  mod_newton: string;
  mod_ode: string;
  mod_vectors: string;
  mod_numtheory: string;
  mod_probability: string;
  mod_dft_reg: string;
  presets: string;
  send_solver: string;
  invalid_input: string;
  // Complex & Quaternions
  cx_title: string;
  cx_desc: string;
  cx_z1: string;
  cx_z2: string;
  cx_pow_n: string;
  cx_root_n: string;
  cx_argand: string;
  cx_ops: string;
  cx_polar: string;
  cx_roots_n: string;
  quat_title: string;
  // Partial fractions
  pf_title: string;
  pf_desc: string;
  pf_num: string;
  pf_den: string;
  pf_result: string;
  pf_verify: string;
  // Matrices
  mat_title: string;
  mat_desc: string;
  mat_size: string;
  mat_det: string;
  mat_trace: string;
  mat_rank: string;
  mat_spectral: string;
  mat_rref: string;
  mat_inv: string;
  mat_singular: string;
  mat_charpoly: string;
  mat_eigen: string;
  mat_system: string;
  mat_unique: string;
  mat_infinite: string;
  mat_inconsistent: string;
  // Limits
  lim_title: string;
  lim_desc: string;
  lim_target: string;
  lim_result: string;
  lim_indet: string;
  lim_simplified: string;
  // Taylor
  tay_title: string;
  tay_desc: string;
  tay_fn: string;
  tay_order: string;
  tay_eval_x: string;
  tay_series: string;
  tay_radius: string;
  tay_exact: string;
  tay_approx: string;
  tay_error: string;
  // Quadrature
  quad_title: string;
  quad_desc: string;
  quad_expr: string;
  quad_a: string;
  quad_b: string;
  quad_n: string;
  quad_gl5: string;
  quad_simpson: string;
  quad_trap: string;
  quad_mid: string;
  quad_arc: string;
  quad_mean: string;
  // Newton / Halley / Secant
  new_title: string;
  new_desc: string;
  new_x0: string;
  new_x1: string;
  // ODE
  ode_title: string;
  ode_desc: string;
  ode_order2: string;
  ode_order1: string;
  ode_char: string;
  ode_general: string;
  ode_particular: string;
  // Vectors & Fields
  vec_title: string;
  vec_desc: string;
  vec_dot: string;
  vec_cross: string;
  vec_angle: string;
  vec_proj: string;
  vec_triple: string;
  vec_field_title: string;
  vec_grad: string;
  vec_hessian: string;
  // Number Theory & RSA
  nt_title: string;
  nt_desc: string;
  nt_factors: string;
  nt_totient: string;
  nt_bezout: string;
  nt_modinv: string;
  nt_modpow: string;
  nt_crt: string;
  nt_rsa: string;
  // Probability
  prob_title: string;
  prob_desc: string;
  prob_binom_exp: string;
  prob_binom: string;
  prob_poisson: string;
  prob_normal: string;
  // DFT & Regression
  dft_title: string;
  dft_desc: string;
  dft_signal: string;
  dft_spectrum: string;
  reg_title: string;
  reg_points: string;
  reg_degree: string;
}

const ES_ADV: AdvancedTranslations = {
  suite_title: 'Laboratorio Matemático Avanzado v5+',
  suite_subtitle: '12 suites de cálculo superior, álgebra lineal, variable compleja, ecuaciones diferenciales, teoría de números y análisis numérico.',
  cat_algebra: 'Álgebra y Complejos',
  cat_analysis: 'Cálculo y EDOs',
  cat_discrete: 'Discreta, Datos y Cripto',
  mod_complex: 'Complejos ℂ y Cuaterniones ℍ',
  mod_partial: 'Fracciones Parciales',
  mod_matrices: 'Matrices, RREF y Autovalores',
  mod_limits: 'Límites Simbólicos',
  mod_taylor: 'Series de Taylor / Maclaurin',
  mod_quadrature: 'Cuadratura y Longitud de Arco',
  mod_newton: 'Newton-Raphson, Halley y Secante',
  mod_ode: 'EDOs 2º Orden y RK4',
  mod_vectors: 'Vectores ℝ³, Gradiente y Hessiano',
  mod_numtheory: 'Teoría de Números, CRT y RSA',
  mod_probability: 'Combinatoria y Distribuciones',
  mod_dft_reg: 'Fourier DFT y Regresión Polinómica',
  presets: 'Ejemplos rápidos',
  send_solver: 'Enviar al Solver',
  invalid_input: 'Revisa la sintaxis de la expresión o los parámetros numéricos.',
  cx_title: 'Plano Complejo ℂ, De Moivre y Cuaterniones ℍ',
  cx_desc: 'Opera en ℂ, calcula forma polar, potencias z₁ⁿ, todas las raíces n-ésimas en el plano de Argand y álgebra no conmutativa de cuaterniones.',
  cx_z1: 'Complejo z₁ = a + bi',
  cx_z2: 'Complejo z₂ = c + di',
  cx_pow_n: 'Potencia n',
  cx_root_n: 'Raíz n-ésima',
  cx_argand: 'Plano de Argand (z₁, z₂, z₁·z₂ y raíces ⁿ√z₁)',
  cx_ops: 'Operaciones aritméticas en ℂ',
  cx_polar: 'Forma polar / exponencial',
  cx_roots_n: 'Raíces n-ésimas de z₁',
  quat_title: 'Cuaterniones ℍ (producto de Hamilton q₁·q₂ ≠ q₂·q₁)',
  pf_title: 'Descomposición en Fracciones Parciales N(x) / D(x)',
  pf_desc: 'Divide polinomios impropios, factoriza D(x) con Ruffini y resuelve coeficientes para factores lineales múltiples y cuadráticos irreducibles.',
  pf_num: 'Numerador N(x)',
  pf_den: 'Denominador D(x)',
  pf_result: 'Descomposición exacta',
  pf_verify: 'Verificación numérica en x',
  mat_title: 'Álgebra Lineal: Matrices, RREF, Inversa y Autovalores',
  mat_desc: 'Calcula determinante, traza, rango, forma escalonada reducida, sistema Ax = b, polinomio característico por Faddeev–LeVerrier y autovalores complejos.',
  mat_size: 'Dimensión',
  mat_det: 'Determinante',
  mat_trace: 'Traza',
  mat_rank: 'Rango',
  mat_spectral: 'Radio espectral ρ(A)',
  mat_rref: 'Matriz ampliada escalonada RREF [A | b]',
  mat_inv: 'Matriz inversa A⁻¹',
  mat_singular: 'Matriz singular (det = 0): no existe A⁻¹.',
  mat_charpoly: 'Polinomio característico p(λ) = det(λI − A)',
  mat_eigen: 'Autovalores (espectro)',
  mat_system: 'Sistema lineal Ax = b',
  mat_unique: 'Sistema compatible determinado (solución única)',
  mat_infinite: 'Sistema compatible indeterminado (infinitas soluciones)',
  mat_inconsistent: 'Sistema incompatible (sin solución)',
  lim_title: 'Límites de Funciones Racionales y Polinómicas',
  lim_desc: 'Resuelve límites finitos (eliminando indeterminaciones 0/0 por factorización), asíntotas verticales y comportamiento en ±∞.',
  lim_target: 'x tiende a (número, +inf o -inf)',
  lim_result: 'Valor del límite',
  lim_indet: 'Forma inicial',
  lim_simplified: 'Expresión simplificada',
  tay_title: 'Series de Taylor / Maclaurin y Error de Truncamiento',
  tay_desc: 'Compara funciones trascendentes con su polinomio de Taylor hasta grado 13 y visualiza la convergencia gráfica.',
  tay_fn: 'Función f(x)',
  tay_order: 'Orden N',
  tay_eval_x: 'Evaluar en x₀',
  tay_series: 'Polinomio de Taylor Tₙ(x)',
  tay_radius: 'Intervalo / radio de convergencia',
  tay_exact: 'Valor exacto f(x₀)',
  tay_approx: 'Aproximación Tₙ(x₀)',
  tay_error: 'Error absoluto |f − Tₙ|',
  quad_title: 'Integración Numérica (Cuadratura) y Longitud de Arco',
  quad_desc: 'Evalúa integrales definidas de expresiones generales con Gauss-Legendre de 5 puntos, Simpson 1/3, Trapecios, Punto Medio y longitud de curva.',
  quad_expr: 'Integrando f(x) (ej: exp(-x^2), sin(x)/x, sqrt(1+x^2))',
  quad_a: 'Límite inferior a',
  quad_b: 'Límite superior b',
  quad_n: 'Subintervalos n',
  quad_gl5: 'Gauss-Legendre (alta precisión)',
  quad_simpson: 'Regla de Simpson 1/3',
  quad_trap: 'Regla de los Trapecios',
  quad_mid: 'Regla del Punto Medio',
  quad_arc: 'Longitud de arco ∫√(1 + f′²) dx',
  quad_mean: 'Valor medio f̄',
  new_title: 'Búsqueda Iterativa de Raíces: Newton-Raphson, Halley y Secante',
  new_desc: 'Compara convergencia cuadrática (Newton), cúbica (Halley) y superlineal (Secante) paso a paso sobre cualquier ecuación f(x) = 0.',
  new_x0: 'Semilla x₀',
  new_x1: 'Segunda semilla x₁ (Secante)',
  ode_title: 'Ecuaciones Diferenciales Ordinarias (2º Orden y RK4)',
  ode_desc: 'Resuelve simbólicamente ay″ + by′ + cy = 0 con PVI y compara Runge-Kutta 4 (RK4) frente a Euler para y′ = f(x, y).',
  ode_order2: 'EDO lineal 2º orden: ay″ + by′ + cy = 0',
  ode_order1: 'EDO 1º orden numérico (RK4 vs Euler): y′ = f(x, y)',
  ode_char: 'Raíces características',
  ode_general: 'Solución general',
  ode_particular: 'Solución particular PVI',
  vec_title: 'Cálculo Vectorial en ℝ³, Gradiente ∇f y Matriz Hessiana',
  vec_desc: 'Producto escalar, producto vectorial, ángulo, proyección, producto mixto y análisis diferencial de campos escalares f(x, y).',
  vec_dot: 'Producto escalar u · v',
  vec_cross: 'Producto vectorial u × v',
  vec_angle: 'Ángulo entre u y v',
  vec_proj: 'Proyección de u sobre v',
  vec_triple: 'Producto mixto [u, v, w]',
  vec_field_title: 'Campo escalar f(x, y): Gradiente ∇f, Hessiano H y Laplaciano Δf',
  vec_grad: 'Gradiente ∇f(x₀, y₀)',
  vec_hessian: 'Determinante Hessiano det(H)',
  nt_title: 'Teoría de Números, Bézout, Teorema Chino del Resto y RSA',
  nt_desc: 'Factorización prima, φ(n) de Euler, algoritmo extendido de Euclides, inverso modular, exponenciación rápida, CRT y demostración criptográfica RSA.',
  nt_factors: 'Factorización prima',
  nt_totient: 'Función φ(n) de Euler',
  nt_bezout: 'Identidad de Bézout ax + by = gcd(a, b)',
  nt_modinv: 'Inverso modular a⁻¹ mod b',
  nt_modpow: 'Potencia modular aᵇ mod m',
  nt_crt: 'Teorema Chino del Resto (CRT)',
  nt_rsa: 'Cifrado y descifrado RSA con primos (p, q)',
  prob_title: 'Combinatoria, Binomio de Newton y Distribuciones de Probabilidad',
  prob_desc: 'Coeficientes binomiales, expansión de (ax + by)ⁿ y cálculo exacto de distribuciones Binomial, Poisson y Normal N(μ, σ²).',
  prob_binom_exp: 'Desarrollo del Binomio de Newton (ax + by)ⁿ',
  prob_binom: 'Binomial B(n, p)',
  prob_poisson: 'Poisson Pois(λ)',
  prob_normal: 'Normal N(μ, σ²)',
  dft_title: 'Transformada Discreta de Fourier (DFT) y Regresión Polinómica',
  dft_desc: 'Descomposición espectral de señales discretas Xₖ y ajuste por mínimos cuadrados con cálculo de R² y RMSE.',
  dft_signal: 'Muestras de la señal x[n] (separadas por comas)',
  dft_spectrum: 'Espectro de magnitudes |Xₖ|',
  reg_title: 'Regresión polinómica por mínimos cuadrados',
  reg_points: 'Puntos (x, y) separados por punto y coma',
  reg_degree: 'Grado del ajuste',
};

const EN_ADV: AdvancedTranslations = {
  suite_title: 'v5+ Advanced Mathematics Laboratory',
  suite_subtitle: '12 university-grade engines for complex analysis, linear algebra, limits, Taylor series, quadrature, ODEs, vector calculus, number theory & DFT.',
  cat_algebra: 'Algebra & Complex',
  cat_analysis: 'Calculus & ODEs',
  cat_discrete: 'Discrete, Data & Crypto',
  mod_complex: 'Complex ℂ & Quaternions ℍ',
  mod_partial: 'Partial Fractions',
  mod_matrices: 'Matrices, RREF & Eigenvalues',
  mod_limits: 'Symbolic Limits',
  mod_taylor: 'Taylor / Maclaurin Series',
  mod_quadrature: 'Quadrature & Arc Length',
  mod_newton: 'Newton-Raphson, Halley & Secant',
  mod_ode: '2nd-Order ODEs & RK4',
  mod_vectors: 'ℝ³ Vectors, Gradient & Hessian',
  mod_numtheory: 'Number Theory, CRT & RSA',
  mod_probability: 'Combinatorics & Distributions',
  mod_dft_reg: 'Fourier DFT & Regression',
  presets: 'Quick presets',
  send_solver: 'Send to Solver',
  invalid_input: 'Check expression syntax or numeric parameters.',
  cx_title: 'Complex Plane ℂ, De Moivre & Quaternions ℍ',
  cx_desc: 'Complex arithmetic, polar/exponential form, powers z₁ⁿ, all n-th roots on the Argand plane, and non-commutative quaternion algebra.',
  cx_z1: 'Complex z₁ = a + bi',
  cx_z2: 'Complex z₂ = c + di',
  cx_pow_n: 'Power n',
  cx_root_n: 'n-th Root',
  cx_argand: 'Argand Plane (z₁, z₂, z₁·z₂ and ⁿ√z₁ roots)',
  cx_ops: 'Arithmetic operations in ℂ',
  cx_polar: 'Polar / exponential form',
  cx_roots_n: 'All n-th roots of z₁',
  quat_title: 'Quaternions ℍ (Hamilton product q₁·q₂ ≠ q₂·q₁)',
  pf_title: 'Partial Fraction Decomposition N(x) / D(x)',
  pf_desc: 'Performs polynomial long division if improper, factors D(x) via Ruffini, and solves linear/quadratic partial fraction coefficients.',
  pf_num: 'Numerator N(x)',
  pf_den: 'Denominator D(x)',
  pf_result: 'Exact decomposition',
  pf_verify: 'Numerical verification at x',
  mat_title: 'Linear Algebra: Matrices, RREF, Inverse & Eigenvalues',
  mat_desc: 'Computes determinant, trace, rank, RREF, Ax = b solution, characteristic polynomial via Faddeev–LeVerrier, and real/complex eigenvalues.',
  mat_size: 'Dimension',
  mat_det: 'Determinant',
  mat_trace: 'Trace',
  mat_rank: 'Rank',
  mat_spectral: 'Spectral radius ρ(A)',
  mat_rref: 'Augmented RREF [A | b]',
  mat_inv: 'Inverse matrix A⁻¹',
  mat_singular: 'Singular matrix (det = 0): A⁻¹ does not exist.',
  mat_charpoly: 'Characteristic polynomial p(λ) = det(λI − A)',
  mat_eigen: 'Eigenvalues (spectrum)',
  mat_system: 'Linear system Ax = b',
  mat_unique: 'Consistent system (unique solution)',
  mat_infinite: 'Consistent system (infinitely many solutions)',
  mat_inconsistent: 'Inconsistent system (no solution)',
  lim_title: 'Rational & Polynomial Symbolic Limits',
  lim_desc: 'Resolves finite limits (cancelling 0/0 indeterminate factors), vertical poles, and behavior at ±∞.',
  lim_target: 'x approaches (number, +inf or -inf)',
  lim_result: 'Limit value',
  lim_indet: 'Initial form',
  lim_simplified: 'Simplified expression',
  tay_title: 'Taylor / Maclaurin Series & Truncation Error',
  tay_desc: 'Compares transcendental functions with Taylor polynomials up to degree 13 with live convergence curve.',
  tay_fn: 'Function f(x)',
  tay_order: 'Order N',
  tay_eval_x: 'Evaluate at x₀',
  tay_series: 'Taylor polynomial Tₙ(x)',
  tay_radius: 'Radius / interval of convergence',
  tay_exact: 'Exact value f(x₀)',
  tay_approx: 'Approximation Tₙ(x₀)',
  tay_error: 'Absolute error |f − Tₙ|',
  quad_title: 'Numerical Integration (Quadrature) & Arc Length',
  quad_desc: 'Evaluates definite integrals of arbitrary expressions via 5-point Gauss-Legendre, Simpson 1/3, Trapezoidal, Midpoint & arc length.',
  quad_expr: 'Integrand f(x) (e.g. exp(-x^2), sin(x)/x, sqrt(1+x^2))',
  quad_a: 'Lower bound a',
  quad_b: 'Upper bound b',
  quad_n: 'Subintervals n',
  quad_gl5: 'Gauss-Legendre (high precision)',
  quad_simpson: 'Simpson 1/3 Rule',
  quad_trap: 'Trapezoidal Rule',
  quad_mid: 'Midpoint Rule',
  quad_arc: 'Arc length ∫√(1 + f′²) dx',
  quad_mean: 'Mean value f̄',
  new_title: 'Iterative Root Finding: Newton-Raphson, Halley & Secant',
  new_desc: 'Compares quadratic (Newton), cubic (Halley), and superlinear (Secant) convergence step-by-step on any f(x) = 0.',
  new_x0: 'Initial guess x₀',
  new_x1: 'Second guess x₁ (Secant)',
  ode_title: 'Ordinary Differential Equations (2nd-Order & RK4)',
  ode_desc: 'Solves ay″ + by′ + cy = 0 symbolically with IVP and compares 4th-order Runge-Kutta (RK4) vs Euler for y′ = f(x, y).',
  ode_order2: '2nd-order linear ODE: ay″ + by′ + cy = 0',
  ode_order1: '1st-order numerical ODE (RK4 vs Euler): y′ = f(x, y)',
  ode_char: 'Characteristic roots',
  ode_general: 'General solution',
  ode_particular: 'Particular IVP solution',
  vec_title: 'Vector Calculus in ℝ³, Gradient ∇f & Hessian Matrix',
  vec_desc: 'Dot product, cross product, angle, projection, scalar triple product, and 2D scalar field gradient & Hessian.',
  vec_dot: 'Dot product u · v',
  vec_cross: 'Cross product u × v',
  vec_angle: 'Angle between u and v',
  vec_proj: 'Projection of u onto v',
  vec_triple: 'Scalar triple product [u, v, w]',
  vec_field_title: 'Scalar field f(x, y): Gradient ∇f, Hessian H & Laplacian Δf',
  vec_grad: 'Gradient ∇f(x₀, y₀)',
  vec_hessian: 'Hessian determinant det(H)',
  nt_title: 'Number Theory, Bézout, Chinese Remainder Theorem & RSA',
  nt_desc: 'Prime factorization, Euler totient φ(n), Extended Euclidean algorithm, modular inverse, fast modular power, CRT, and RSA demo.',
  nt_factors: 'Prime factorization',
  nt_totient: 'Euler totient φ(n)',
  nt_bezout: 'Bézout identity ax + by = gcd(a, b)',
  nt_modinv: 'Modular inverse a⁻¹ mod b',
  nt_modpow: 'Modular power aᵇ mod m',
  nt_crt: 'Chinese Remainder Theorem (CRT)',
  nt_rsa: 'RSA encryption & decryption with primes (p, q)',
  prob_title: 'Combinatorics, Binomial Expansion & Probability Distributions',
  prob_desc: 'Binomial coefficients, (ax + by)ⁿ expansion, and exact Binomial, Poisson & Normal N(μ, σ²) probabilities.',
  prob_binom_exp: 'Binomial Theorem expansion (ax + by)ⁿ',
  prob_binom: 'Binomial B(n, p)',
  prob_poisson: 'Poisson Pois(λ)',
  prob_normal: 'Normal N(μ, σ²)',
  dft_title: 'Discrete Fourier Transform (DFT) & Polynomial Regression',
  dft_desc: 'Discrete spectral decomposition Xₖ and least-squares polynomial fitting with R² and RMSE.',
  dft_signal: 'Signal samples x[n] (comma-separated)',
  dft_spectrum: 'Magnitude spectrum |Xₖ|',
  reg_title: 'Least-squares polynomial regression',
  reg_points: 'Points (x, y) separated by semicolons',
  reg_degree: 'Fit degree',
};

const ZH_ADV: AdvancedTranslations = {
  suite_title: 'v5+ 高阶数学综合实验室',
  suite_subtitle: '集成 12 个大学级数学计算引擎：复变函数与四元数、线性代数与特征值、部分分式、极限、泰勒级数、数值积分、微分方程、牛顿法、向量微积分、数论与 RSA、概率分布及傅里叶 DFT。',
  cat_algebra: '代数与复数',
  cat_analysis: '微积分与微分方程',
  cat_discrete: '离散数学与数据',
  mod_complex: '复数 ℂ 与四元数 ℍ',
  mod_partial: '部分分式分解',
  mod_matrices: '矩阵、RREF 与特征值',
  mod_limits: '有理函数极限',
  mod_taylor: 'Taylor / Maclaurin 级数',
  mod_quadrature: '数值积分与弧长',
  mod_newton: 'Newton、Halley 与割线法',
  mod_ode: '二阶常微分方程与 RK4',
  mod_vectors: 'ℝ³ 向量、梯度与 Hessian',
  mod_numtheory: '数论、中国剩余定理与 RSA',
  mod_probability: '组合数学与概率分布',
  mod_dft_reg: '傅里叶 DFT 与多项式回归',
  presets: '快速示例',
  send_solver: '发送到求解器',
  invalid_input: '请检查表达式语法或数值参数。',
  cx_title: '复平面 ℂ、De Moivre 定理与四元数 ℍ',
  cx_desc: '复数四则运算、极坐标与指数形式、幂次 z₁ⁿ、Argand 平面上的 n 次单位根以及非交换四元数乘法。',
  cx_z1: '复数 z₁ = a + bi',
  cx_z2: '复数 z₂ = c + di',
  cx_pow_n: '幂次 n',
  cx_root_n: 'n 次方根',
  cx_argand: 'Argand 复平面（z₁, z₂, z₁·z₂ 与 ⁿ√z₁）',
  cx_ops: 'ℂ 中的算术运算',
  cx_polar: '极坐标 / 指数形式',
  cx_roots_n: 'z₁ 的全部 n 次方根',
  quat_title: '四元数 ℍ（Hamilton 乘积 q₁·q₂ ≠ q₂·q₁）',
  pf_title: '部分分式分解 N(x) / D(x)',
  pf_desc: '对假分式先做多项式长除，再用 Ruffini 分解 D(x) 并求解重根及不可约二次因式的待定系数。',
  pf_num: '分子 N(x)',
  pf_den: '分母 D(x)',
  pf_result: '精确分解结果',
  pf_verify: '在 x 处数值检验',
  mat_title: '线性代数：矩阵、行最简形 RREF、逆矩阵与特征值',
  mat_desc: '计算行列式、迹、秩、增广矩阵行最简形、线性方程组 Ax = b、Faddeev–LeVerrier 特征多项式及复特征值。',
  mat_size: '矩阵阶数',
  mat_det: '行列式 det(A)',
  mat_trace: '迹 tr(A)',
  mat_rank: '秩 rank(A)',
  mat_spectral: '谱半径 ρ(A)',
  mat_rref: '增广矩阵行最简形 RREF [A | b]',
  mat_inv: '逆矩阵 A⁻¹',
  mat_singular: '奇异矩阵 (det = 0)：逆矩阵 A⁻¹ 不存在。',
  mat_charpoly: '特征多项式 p(λ) = det(λI − A)',
  mat_eigen: '特征值（谱）',
  mat_system: '线性方程组 Ax = b',
  mat_unique: '相容方程组（唯一解）',
  mat_infinite: '相容方程组（无穷多解）',
  mat_inconsistent: '不相容方程组（无解）',
  lim_title: '有理函数与多项式极限',
  lim_desc: '通过因式分解消去 0/0 未定式、检测无穷大极点并分析 x → ±∞ 极限行为。',
  lim_target: 'x 趋近于（数值、+inf 或 -inf）',
  lim_result: '极限值',
  lim_indet: '初始形式',
  lim_simplified: '化简后表达式',
  tay_title: 'Taylor / Maclaurin 展开与截断误差',
  tay_desc: '对比初等超越函数与其最高 13 次泰勒展开多项式，并实时绘制逼近曲线。',
  tay_fn: '函数 f(x)',
  tay_order: '展开阶数 N',
  tay_eval_x: '求值点 x₀',
  tay_series: '泰勒多项式 Tₙ(x)',
  tay_radius: '收敛半径 / 区间',
  tay_exact: '精确值 f(x₀)',
  tay_approx: '近似值 Tₙ(x₀)',
  tay_error: '绝对误差 |f − Tₙ|',
  quad_title: '数值积分（求积公式）与曲线弧长',
  quad_desc: '使用 5 点 Gauss-Legendre、Simpson 1/3、梯形法和中点法计算任意函数定积分与弧长。',
  quad_expr: '被积函数 f(x)（例如 exp(-x^2), sin(x)/x, sqrt(1+x^2)）',
  quad_a: '下限 a',
  quad_b: '上限 b',
  quad_n: '分段数 n',
  quad_gl5: '5 点 Gauss-Legendre（高精度）',
  quad_simpson: 'Simpson 1/3 法则',
  quad_trap: '复化梯形公式',
  quad_mid: '中点公式',
  quad_arc: '曲线弧长 ∫√(1 + f′²) dx',
  quad_mean: '区间平均值 f̄',
  new_title: '迭代求根：Newton-Raphson、Halley 与割线法',
  new_desc: '逐步对比任意方程 f(x) = 0 的二阶收敛 (Newton)、三阶收敛 (Halley) 与超线性收敛 (割线法)。',
  new_x0: '初值 x₀',
  new_x1: '第二初值 x₁（割线法）',
  ode_title: '常微分方程（二阶解析解与 RK4 数值解）',
  ode_desc: '符号求解常系数二阶齐次方程 ay″ + by′ + cy = 0 初值问题，并对比四阶 Runge-Kutta (RK4) 与 Euler 法。',
  ode_order2: '二阶常系数线性 ODE：ay″ + by′ + cy = 0',
  ode_order1: '一阶 ODE 数值解 (RK4 vs Euler)：y′ = f(x, y)',
  ode_char: '特征根',
  ode_general: '通解',
  ode_particular: '初值特解',
  vec_title: 'ℝ³ 向量微积分、梯度 ∇f 与 Hessian 矩阵',
  vec_desc: '向量点积、叉积、夹角、投影、混合积，以及二元标量场 f(x, y) 的梯度与二阶 Hessian 矩阵。',
  vec_dot: '点积 u · v',
  vec_cross: '叉积 u × v',
  vec_angle: '夹角 θ',
  vec_proj: 'u 在 v 上的投影',
  vec_triple: '混合积 [u, v, w]',
  vec_field_title: '二元标量场 f(x, y)：梯度 ∇f、Hessian 矩阵与拉普拉斯算子 Δf',
  vec_grad: '梯度 ∇f(x₀, y₀)',
  vec_hessian: 'Hessian 行列式 det(H)',
  nt_title: '数论、Bézout 等式、中国剩余定理与 RSA 加密',
  nt_desc: '质因数分解、欧拉函数 φ(n)、扩展欧几里得算法、模逆元、快速模幂、中国剩余定理及 RSA 加解密演示。',
  nt_factors: '质因数分解',
  nt_totient: '欧拉函数 φ(n)',
  nt_bezout: 'Bézout 等式 ax + by = gcd(a, b)',
  nt_modinv: '模逆元 a⁻¹ mod b',
  nt_modpow: '模幂运算 aᵇ mod m',
  nt_crt: '中国剩余定理 (CRT)',
  nt_rsa: '素数 (p, q) RSA 加解密演示',
  prob_title: '组合数学、二项式展开与概率分布',
  prob_desc: '组合数、二项式定理 (ax + by)ⁿ 展开以及二项分布、泊松分布与正态分布 N(μ, σ²) 精确计算。',
  prob_binom_exp: '牛顿二项式展开 (ax + by)ⁿ',
  prob_binom: '二项分布 B(n, p)',
  prob_poisson: '泊松分布 Pois(λ)',
  prob_normal: '正态分布 N(μ, σ²)',
  dft_title: '离散傅里叶变换 (DFT) 与多项式回归拟合',
  dft_desc: '计算离散信号的复数频谱 Xₖ 与最小二乘多项式拟合（含 R² 与 RMSE）。',
  dft_signal: '信号采样序列 x[n]（逗号分隔）',
  dft_spectrum: '幅值频谱 |Xₖ|',
  reg_title: '最小二乘多项式回归',
  reg_points: '数据点 (x, y)（分号分隔）',
  reg_degree: '拟合次数',
};

const FR_ADV: AdvancedTranslations = {
  ...EN_ADV,
  suite_title: 'Laboratoire de Mathématiques Avancées v5+',
  suite_subtitle: '12 ateliers universitaires : nombres complexes, matrices et valeurs propres, fractions partielles, limites, Taylor, quadrature, EDO, Newton, vecteurs, RSA et DFT.',
  cat_algebra: 'Algèbre & Complexes',
  cat_analysis: 'Analyse & EDO',
  cat_discrete: 'Discrète, Données & Crypto',
  mod_complex: 'Complexes ℂ & Quaternions ℍ',
  mod_partial: 'Fractions Partielles',
  mod_matrices: 'Matrices, RREF & Valeurs propres',
  mod_limits: 'Limites Symboliques',
  mod_taylor: 'Séries de Taylor / Maclaurin',
  mod_quadrature: 'Quadrature & Longueur d’arc',
  mod_newton: 'Newton-Raphson, Halley & Sécante',
  mod_ode: 'EDO 2nd Ordre & RK4',
  mod_vectors: 'Vecteurs ℝ³, Gradient & Hessienne',
  mod_numtheory: 'Arithmétique, CRT & RSA',
  mod_probability: 'Combinatoire & Probabilités',
  mod_dft_reg: 'Fourier DFT & Régression',
  presets: 'Exemples rapides',
  send_solver: 'Envoyer au Solveur',
};

const DE_ADV: AdvancedTranslations = {
  ...EN_ADV,
  suite_title: 'v5+ Erweitertes Mathematik-Labor',
  suite_subtitle: '12 Module für komplexe Zahlen, Matrizen & Eigenwerte, Partialbruchzerlegung, Grenzwerte, Taylorreihen, Quadratur, DGLs, Newton, Vektoren, RSA & DFT.',
  cat_algebra: 'Algebra & Komplexe ℂ',
  cat_analysis: 'Analysis & DGLs',
  cat_discrete: 'Diskrete Math. & Krypto',
  mod_complex: 'Komplexe ℂ & Quaternionen ℍ',
  mod_partial: 'Partialbruchzerlegung',
  mod_matrices: 'Matrizen, RREF & Eigenwerte',
  mod_limits: 'Symbolische Grenzwerte',
  mod_taylor: 'Taylor- / Maclaurin-Reihen',
  mod_quadrature: 'Quadratur & Bogenlänge',
  mod_newton: 'Newton, Halley & Sekante',
  mod_ode: 'DGL 2. Ordnung & RK4',
  mod_vectors: 'ℝ³-Vektoren, Gradient & Hesse',
  mod_numtheory: 'Zahlentheorie, CRT & RSA',
  mod_probability: 'Kombinatorik & Verteilungen',
  mod_dft_reg: 'Fourier-DFT & Regression',
  presets: 'Schnellbeispiele',
  send_solver: 'An Löser senden',
};

const CA_ADV: AdvancedTranslations = {
  ...ES_ADV,
  suite_title: 'Laboratori Matemàtic Avançat v5+',
  suite_subtitle: '12 suites de càlcul superior, àlgebra lineal, variable complexa, equacions diferencials, teoria de nombres i anàlisi numèrica.',
  cat_algebra: 'Àlgebra i Complexos',
  cat_analysis: 'Càlcul i EDOs',
  cat_discrete: 'Discreta, Dades i Cripto',
  mod_complex: 'Complexos ℂ i Quaternions ℍ',
  mod_partial: 'Fraccions Parcials',
  mod_matrices: 'Matrius, RREF i Valors propis',
  mod_limits: 'Límits Simbòlics',
  mod_taylor: 'Sèries de Taylor / Maclaurin',
  mod_quadrature: 'Quadratura i Longitud d’arc',
  mod_ode: 'EDOs 2n Ordre i RK4',
  mod_vectors: 'Vectors ℝ³, Gradient i Hessià',
  mod_numtheory: 'Teoria de Nombres, CRT i RSA',
  mod_probability: 'Combinatòria i Distribucions',
  mod_dft_reg: 'Fourier DFT i Regressió',
  presets: 'Exemples ràpids',
  send_solver: 'Enviar al Solucionador',
};

const GL_ADV: AdvancedTranslations = {
  ...ES_ADV,
  suite_title: 'Laboratorio Matemático Avanzado v5+',
  cat_algebra: 'Álxebra e Complexos',
  cat_analysis: 'Cálculo e EDOs',
  cat_discrete: 'Discreta, Datos e Cripto',
  mod_complex: 'Complexos ℂ e Cuaternións ℍ',
  mod_partial: 'Fraccións Parciais',
  mod_matrices: 'Matrices, RREF e Autovalores',
  presets: 'Exemplos rápidos',
  send_solver: 'Enviar ao Solucionador',
};

const EU_ADV: AdvancedTranslations = {
  ...EN_ADV,
  suite_title: 'v5+ Matematika Laborategi Aurreratua',
  cat_algebra: 'Aljebra eta Konplexuak',
  cat_analysis: 'Kalkulua eta EDOak',
  cat_discrete: 'Diskretua, Datuak eta Kripto',
  mod_complex: 'Konplexuak ℂ eta Kuaternioiak ℍ',
  mod_partial: 'Zatiki Partzialak',
  mod_matrices: 'Matrizeak, RREF eta Autobalioak',
  mod_limits: 'Limite Sinbolikoak',
  mod_taylor: 'Taylor / Maclaurin Serieak',
  mod_quadrature: 'Koadratura eta Arku-luzera',
  mod_newton: 'Newton, Halley eta Sekantea',
  mod_ode: '2. Ordenako EDOak eta RK4',
  mod_vectors: 'ℝ³ Bektoreak, Gradientea eta Hessiarra',
  mod_numtheory: 'Zenbakien Teoria, CRT eta RSA',
  mod_probability: 'Konbinatoria eta Banaketak',
  mod_dft_reg: 'Fourier DFT eta Erregresioa',
  presets: 'Adibide azkarrak',
  send_solver: 'Bidali Ebazlera',
};

const PL_ADV: AdvancedTranslations = {
  ...EN_ADV,
  suite_title: 'Zaawansowane Laboratorium Matematyczne v5+',
  cat_algebra: 'Algebra i Zespolone',
  cat_analysis: 'Analiza i Równania Różniczkowe',
  cat_discrete: 'Dyskretna, Dane i Krypto',
  mod_complex: 'Zespolone ℂ i Kwaterniony ℍ',
  mod_partial: 'Ułamki Proste',
  mod_matrices: 'Macierze, RREF i Wartości własne',
  presets: 'Szybkie przykłady',
  send_solver: 'Wyślij do Solwera',
};

export function getAdvancedTranslations(lang: LangCode): AdvancedTranslations {
  switch (lang) {
    case 'es':
    case 'ast':
      return ES_ADV;
    case 'ca':
    case 'va':
      return CA_ADV;
    case 'gl':
      return GL_ADV;
    case 'eu':
      return EU_ADV;
    case 'fr':
      return FR_ADV;
    case 'de':
      return DE_ADV;
    case 'pl':
      return PL_ADV;
    case 'zh':
      return ZH_ADV;
    case 'en':
    default:
      return EN_ADV;
  }
}
