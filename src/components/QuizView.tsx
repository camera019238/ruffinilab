import React, {useEffect, useRef, useState} from 'react';
import {Heart, Play, Square} from 'lucide-react';
import {formatMsg, TranslationPack} from '../i18n/translations';
import {
  buildPolynomialFromRoots,
  derivative,
  evalPoly,
  polyToLatex,
  ruffiniStep,
} from '../math/polynomial';
import {HistoryEntry} from '../types';
import {QuizModeId, QuizQuestionKind, VersionSpec} from '../versionConfig';
import {CifrasLetrasPromo} from './CifrasLetrasPromo';
import {MathDisplay} from './MathDisplay';

interface QuizViewProps {
  onNotify: (msg: string) => void;
  onSaveHistory?: (entry: Omit<HistoryEntry, 'id' | 'ts'>) => void;
  versionSpec: VersionSpec;
  t: TranslationPack;
}

type QuizMode = QuizModeId;

interface QuizQuestion {
  kind: 'remainder' | 'factor' | 'deriv' | 'vieta' | 'missing';
  polyLatex: string;
  rLatex: string;
  aVal?: number;
  options: {label: string; value: string}[];
  answer: string;
}

const QUIZ_BEST_KEY = 'ruffini.quizBest';

function makeIntOptions(correct: number): {label: string; value: string}[] {
  const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
  const opts = new Set<number>([correct]);
  let guard = 0;
  while (opts.size < 4 && guard++ < 40) {
    const delta = rnd(-7, 7);
    if (delta !== 0) opts.add(correct + delta);
  }
  return [...opts]
    .sort(() => Math.random() - 0.5)
    .map((val) => ({label: String(val), value: String(val)}));
}

function generateQuestion(t: TranslationPack, allowedKinds: QuizQuestionKind[]): QuizQuestion {
  const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
  const kinds = allowedKinds.length > 0 ? allowedKinds : (['remainder', 'factor'] as QuizQuestionKind[]);
  const picked = kinds[Math.floor(Math.random() * kinds.length)];

  // 1. Factor check
  if (picked === 'factor') {
    const r = rnd(-4, 4) || 1;
    const root1 = Math.random() < 0.55 ? r : r + 1;
    const root2 = rnd(-3, 3);
    const coefs = buildPolynomialFromRoots([root1, root2], 1);
    const rf = ruffiniStep(coefs, r);
    const rExpr = r >= 0 ? `- ${r}` : `+ ${Math.abs(r)}`;
    return {
      kind: 'factor',
      polyLatex: polyToLatex(coefs),
      rLatex: rExpr,
      options: [
        {label: t.quiz_yes, value: 'yes'},
        {label: t.quiz_no, value: 'no'},
      ],
      answer: Math.abs(rf.remainder) < 1e-9 ? 'yes' : 'no',
    };
  }

  // 2. Derivative P'(a)
  if (picked === 'deriv') {
    const coefs = [rnd(1, 2), rnd(-4, 4), rnd(-5, 5), rnd(-6, 6)];
    const a = rnd(-2, 2);
    const ans = Math.round(evalPoly(derivative(coefs), a));
    return {
      kind: 'deriv',
      polyLatex: polyToLatex(coefs),
      rLatex: '',
      aVal: a,
      options: makeIntOptions(ans),
      answer: String(ans),
    };
  }

  // 3. Vieta sum of roots
  if (picked === 'vieta') {
    const lead = rnd(1, 3);
    const sumInt = rnd(-6, 6);
    const coefs = [lead, -lead * sumInt, rnd(-8, 8), rnd(-9, 9) || 2];
    return {
      kind: 'vieta',
      polyLatex: polyToLatex(coefs),
      rLatex: '',
      options: makeIntOptions(sumInt),
      answer: String(sumInt),
    };
  }

  // 4. Missing parameter k for divisibility
  if (picked === 'missing') {
    const r = rnd(-3, 3) || 1;
    const a = 1;
    const b = rnd(-4, 4);
    const kTrue = rnd(-7, 7) || 2;
    const c = -(a * r * r * r + b * r * r + kTrue * r);
    const rExpr = r >= 0 ? `- ${r}` : `+ ${Math.abs(r)}`;
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b === 1 ? '' : b}x^2` : ` - ${Math.abs(b) === 1 ? '' : Math.abs(b)}x^2`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
    return {
      kind: 'missing',
      polyLatex: `x^3${bStr} + kx${cStr}`,
      rLatex: rExpr,
      options: makeIntOptions(kTrue),
      answer: String(kTrue),
    };
  }

  // 5. Remainder theorem (~20%)
  const r = rnd(-4, 4) || 1;
  const coefs = buildPolynomialFromRoots([rnd(-3, 3), rnd(-3, 3)], 1);
  coefs[coefs.length - 1] += rnd(-5, 5);
  const rf = ruffiniStep(coefs, r);
  const rExpr = r >= 0 ? `- ${r}` : `+ ${Math.abs(r)}`;
  return {
    kind: 'remainder',
    polyLatex: polyToLatex(coefs),
    rLatex: rExpr,
    options: makeIntOptions(rf.remainder),
    answer: String(rf.remainder),
  };
}

export const QuizView: React.FC<QuizViewProps> = ({onNotify, onSaveHistory, versionSpec, t}) => {
  const [mode, setMode] = useState<QuizMode>(versionSpec.quiz.modes[0] ?? 'blitz');
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => Number(localStorage.getItem(QUIZ_BEST_KEY)) || 0);
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [finishReason, setFinishReason] = useState<'time' | 'lives' | null>(null);

  const timerRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  const attemptsRef = useRef(0);
  const modeRef = useRef<QuizMode>(mode);
  const loggedRoundRef = useRef(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!versionSpec.quiz.modes.includes(mode)) {
      setMode(versionSpec.quiz.modes[0] ?? 'practice');
    }
  }, [versionSpec, mode]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const recordQuizRound = () => {
    if (loggedRoundRef.current || attemptsRef.current <= 0 || !onSaveHistory) return;
    loggedRoundRef.current = true;
    const sc = scoreRef.current;
    const att = attemptsRef.current;
    const acc = Math.round((sc / att) * 100);
    onSaveHistory({
      type: 'quiz',
      subMode: modeRef.current,
      coefs: [],
      poly: `Quiz · ${modeRef.current.toUpperCase()}`,
      quizScore: sc,
      quizAttempts: att,
      quizAccuracy: acc,
      correct: sc > 0,
    });
  };

  useEffect(() => {
    if (finishReason !== null) {
      recordQuizRound();
    }
  }, [finishReason]);

  const stopSession = (reason: 'time' | 'lives' | null = null) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recordQuizRound();
    setRunning(false);
    setFinishReason(reason);
  };

  const startQuiz = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (running) recordQuizRound();
    loggedRoundRef.current = false;
    scoreRef.current = 0;
    attemptsRef.current = 0;
    setScore(0);
    setAttempts(0);
    setTimeLeft(60);
    setLives(3);
    setFinishReason(null);
    setRunning(true);
    setQuestion(generateQuestion(t, versionSpec.quiz.kinds));

    if (mode === 'blitz') {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) window.clearInterval(timerRef.current);
            setRunning(false);
            setFinishReason('time');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleAnswer = (val: string) => {
    if (!running || !question) return;
    attemptsRef.current += 1;
    setAttempts(attemptsRef.current);
    if (val === question.answer) {
      const nextScore = scoreRef.current + 1;
      scoreRef.current = nextScore;
      setScore(nextScore);
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        localStorage.setItem(QUIZ_BEST_KEY, String(nextScore));
      }
      onNotify(t.quiz_correct);
      setQuestion(generateQuestion(t, versionSpec.quiz.kinds));
    } else {
      const ansLabel =
        question.kind === 'factor'
          ? question.answer === 'yes'
            ? t.quiz_yes
            : t.quiz_no
          : question.answer;
      onNotify(formatMsg(t.quiz_wrong, {ans: ansLabel}));

      if (mode === 'survival') {
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          stopSession('lives');
          return;
        }
      }
      setQuestion(generateQuestion(t, versionSpec.quiz.kinds));
    }
  };

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 100;

  const renderQuestionPrompt = (q: QuizQuestion) => {
    if (q.kind === 'remainder') {
      const [p0, rest] = t.quiz_question_rem.split('{poly}');
      const [p1, p2] = (rest || '').split('{r}');
      return (
        <span>
          {p0}
          <MathDisplay latex={`P(x) = ${q.polyLatex}`} />
          {p1}
          <MathDisplay latex={`(x ${q.rLatex})`} />
          {p2}
        </span>
      );
    }
    if (q.kind === 'factor') {
      const [p0, rest] = t.quiz_question_fac.split('{r}');
      const [p1, p2] = (rest || '').split('{poly}');
      return (
        <span>
          {p0}
          <MathDisplay latex={`(x ${q.rLatex})`} />
          {p1}
          <MathDisplay latex={`P(x) = ${q.polyLatex}`} />
          {p2}
        </span>
      );
    }
    if (q.kind === 'deriv') {
      const aStr = String(q.aVal ?? 0);
      const replaced = t.quiz_question_deriv.replace('{a}', aStr);
      const [p0, p1] = replaced.split('{poly}');
      return (
        <span>
          {p0}
          <MathDisplay latex={`P(x) = ${q.polyLatex}`} />
          {p1}
        </span>
      );
    }
    if (q.kind === 'vieta') {
      const [p0, p1] = t.quiz_question_vieta.split('{poly}');
      return (
        <span>
          {p0}
          <MathDisplay latex={`P(x) = ${q.polyLatex}`} />
          {p1}
        </span>
      );
    }
    const [p0, rest] = t.quiz_question_missing.split('{poly}');
    const [p1, p2] = (rest || '').split('{r}');
    return (
      <span>
        {p0}
        <MathDisplay latex={`P(x) = ${q.polyLatex}`} />
        {p1}
        <MathDisplay latex={`(x ${q.rLatex})`} />
        {p2}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.quiz_title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.quiz_hint}</p>

            {/* Mode selector */}
            <div className="mt-4 inline-flex flex-wrap gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
              {(
                [
                  {id: 'blitz', label: t.quiz_mode_blitz},
                  {id: 'survival', label: t.quiz_mode_survival},
                  {id: 'practice', label: t.quiz_mode_practice},
                ] as const
              )
                .filter((m) => versionSpec.quiz.modes.includes(m.id))
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={running}
                    onClick={() => setMode(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 ${
                      mode === m.id
                        ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-center">
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {mode === 'blitz' ? (
                    `${timeLeft}s`
                  ) : mode === 'survival' ? (
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                      <Heart className="w-4 h-4 fill-current" />
                      {lives}
                    </span>
                  ) : (
                    '∞'
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'survival' ? t.quiz_lives : t.quiz_time}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-center">
                <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {score}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.quiz_score}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-center">
                <div className="text-xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                  {accuracy}%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.quiz_accuracy}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-center">
                <div className="text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {bestScore}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.quiz_best}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-emerald-500 transition-colors"
            >
              <Play className="w-4 h-4" />
              {t.quiz_start}
            </button>
            {running && (
              <button
                type="button"
                onClick={() => stopSession(null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-rose-500 transition-colors"
              >
                <Square className="w-3.5 h-3.5" />
                {t.quiz_stop}
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.quiz_current_title}
          </h2>

          {!running && !finishReason && (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{t.quiz_prompt_start}</p>
          )}

          {finishReason && (
            <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              {formatMsg(finishReason === 'lives' ? t.quiz_game_over : t.quiz_time_up, {
                score,
                acc: accuracy,
              })}
            </div>
          )}

          {running && question && (
            <div className="mt-6 space-y-6">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-base leading-relaxed text-slate-900 dark:text-slate-100">
                {renderQuestionPrompt(question)}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {question.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleAnswer(opt.value)}
                    className="px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <CifrasLetrasPromo variant="card" t={t} />
    </div>
  );
};
