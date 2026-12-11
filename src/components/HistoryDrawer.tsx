import React, {useMemo, useRef, useState} from 'react';
import {Download, Search, Trash2, Upload, X} from 'lucide-react';
import {LangCode, TranslationPack} from '../i18n/translations';
import {fmtNum, toFractionText} from '../math/polynomial';
import {HistoryEntry, HistoryEntryType} from '../types';

interface HistoryDrawerProps {
  open: boolean;
  history: HistoryEntry[];
  onClose: () => void;
  onSelectEntry: (entry: HistoryEntry) => void;
  onClear: () => void;
  onImport: (entries: HistoryEntry[]) => void;
  onNotify: (msg: string) => void;
  lang?: LangCode;
  t: TranslationPack;
}

const FILTER_ALL_LABEL: Record<LangCode, string> = {
  en: 'All',
  es: 'Todo',
  eu: 'Guztiak',
  gl: 'Todo',
  fr: 'Tout',
  de: 'Alle',
  pl: 'Wszystkie',
  ca: 'Tot',
  va: 'Tot',
  ast: 'Too',
  zh: '全部',
};

const SEARCH_PLACEHOLDER: Record<LangCode, string> = {
  en: 'Search polynomial, root, derivative, solution…',
  es: 'Buscar polinomio, raíz, derivada, solución…',
  eu: 'Bilatu polinomioa, erroa, deribatua…',
  gl: 'Buscar polinomio, raíz, derivada, solución…',
  fr: 'Rechercher polynôme, racine, dérivée…',
  de: 'Polynom, Wurzel, Ableitung suchen…',
  pl: 'Szukaj wielomianu, pierwiastka, pochodnej…',
  ca: 'Cerca polinomi, arrel, derivada, solució…',
  va: 'Busca polinomi, arrel, derivada, solució…',
  ast: 'Guetar polinomiu, raíz, derivada, solución…',
  zh: '搜索多项式、根、导数或解…',
};

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  history,
  onClose,
  onSelectEntry,
  onClear,
  onImport,
  onNotify,
  lang = 'en',
  t,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [filterType, setFilterType] = useState<'all' | HistoryEntryType>('all');
  const [search, setSearch] = useState('');

  const typeCounts = useMemo(() => {
    const counts: Record<'all' | HistoryEntryType, number> = {
      all: history.length,
      solve: 0,
      equation: 0,
      division: 0,
      practice: 0,
      quiz: 0,
    };
    history.forEach((e) => {
      if (e.type in counts) counts[e.type] += 1;
    });
    return counts;
  }, [history]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((e) => {
      if (filterType !== 'all' && e.type !== filterType) return false;
      if (!q) return true;
      const haystack = [
        e.poly,
        e.factor,
        e.divisor,
        e.quotient,
        e.solutionText,
        e.derivative,
        e.secondDerivative,
        e.integral,
        e.subMode,
        e.version,
        e.notes,
        ...(e.rationalRoots ?? []).map(toFractionText),
        ...(e.irrationalRoots ?? []).map(fmtNum),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [history, filterType, search]);

  const downloadFile = (name: string, content: string, type: string) => {
    const blob = new Blob([content], {type});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    downloadFile('ruffini-history.json', JSON.stringify(history, null, 2), 'application/json');
  };

  const exportCSV = () => {
    const rows = [
      [
        'type',
        'version',
        'subMode',
        'polynomial',
        'degree',
        'r',
        'remainder',
        'factorization',
        'rationalRoots',
        'irrationalRoots',
        'complexRoots',
        'derivative',
        'secondDerivative',
        'integral',
        'vietaSum',
        'vietaProd',
        'cauchyBound',
        'parity',
        'yIntercept',
        'pAtOne',
        'divisor',
        'quotient',
        'operator',
        'solutionText',
        'quizScore',
        'quizAttempts',
        'quizAccuracy',
        'correct',
        'notes',
        'timestamp',
      ],
    ];
    history.forEach((e) => {
      rows.push([
        e.type,
        e.version ?? '',
        e.subMode ?? '',
        e.poly,
        e.degree !== undefined ? String(e.degree) : '',
        e.r !== undefined ? String(e.r) : '',
        e.remainder !== undefined ? String(e.remainder) : '',
        (e.factor || '').replaceAll(',', ' '),
        (e.rationalRoots ?? []).map(toFractionText).join(' ; '),
        (e.irrationalRoots ?? []).map(fmtNum).join(' ; '),
        (e.complexRoots ?? [])
          .map((c) => `${fmtNum(c.re)} ${c.im >= 0 ? '+' : '-'} ${fmtNum(Math.abs(c.im))}i`)
          .join(' ; '),
        e.derivative ?? '',
        e.secondDerivative ?? '',
        e.integral ?? '',
        e.vietaSum !== undefined ? String(e.vietaSum) : '',
        e.vietaProd !== undefined ? String(e.vietaProd) : '',
        e.cauchyBound !== undefined ? String(e.cauchyBound) : '',
        e.parity ?? '',
        e.yIntercept !== undefined ? String(e.yIntercept) : '',
        e.pAtOne !== undefined ? String(e.pAtOne) : '',
        e.divisor ?? '',
        e.quotient ?? '',
        e.operator ?? '',
        e.solutionText ?? '',
        e.quizScore !== undefined ? String(e.quizScore) : '',
        e.quizAttempts !== undefined ? String(e.quizAttempts) : '',
        e.quizAccuracy !== undefined ? String(e.quizAccuracy) : '',
        e.correct !== undefined ? String(e.correct) : '',
        e.notes ?? '',
        new Date(e.ts).toISOString(),
      ]);
    });
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    downloadFile('ruffini-history.csv', csv, 'text/csv');
  };

  const handleFileChange = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImport(parsed);
          onNotify(t.m_imported);
        } else {
          onNotify(t.m_bad_file);
        }
      } catch {
        onNotify(t.m_bad_file);
      }
    };
    reader.readAsText(file);
  };

  if (!open) return null;

  const getTypeLabel = (type: HistoryEntryType): string => {
    if (type === 'solve') return t.nav_solver;
    if (type === 'equation') return t.sol_sub_equations;
    if (type === 'division') return t.nav_division;
    if (type === 'practice') return t.nav_sandbox;
    return t.nav_quiz;
  };

  const getParityLabel = (parity?: 'even' | 'odd' | 'neither'): string | null => {
    if (parity === 'even') return t.parity_even;
    if (parity === 'odd') return t.parity_odd;
    if (parity === 'neither') return t.parity_neither;
    return null;
  };

  const filterTabs: {id: 'all' | HistoryEntryType; label: string}[] = [
    {id: 'all', label: FILTER_ALL_LABEL[lang] ?? 'All'},
    {id: 'solve', label: t.nav_solver},
    {id: 'equation', label: t.sol_sub_equations},
    {id: 'division', label: t.nav_division},
    {id: 'practice', label: t.nav_sandbox},
    {id: 'quiz', label: t.nav_quiz},
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.hist_title}
        className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.hist_title}
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {filtered.length}/{history.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Actions toolbar */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportJSON}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500"
          >
            <Download className="w-3.5 h-3.5" />
            {t.hist_json}
          </button>
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500"
          >
            <Download className="w-3.5 h-3.5" />
            {t.hist_csv}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500"
          >
            <Upload className="w-3.5 h-3.5" />
            {t.hist_import}
          </button>
          <button
            type="button"
            onClick={() => {
              onClear();
              onNotify(t.m_cleared);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-rose-600 dark:text-rose-400 hover:border-rose-500 ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.hist_clear}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </div>

        {/* Search & Type Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={SEARCH_PLACEHOLDER[lang] ?? SEARCH_PLACEHOLDER.en}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {filterTabs.map((tab) => {
              const cnt = typeCounts[tab.id];
              const active = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors tabular-nums ${
                    active
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-500'
                  }`}
                >
                  {tab.label} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              {t.hist_empty}
            </div>
          ) : (
            filtered.map((entry) => {
              const parityLabel = getParityLabel(entry.parity);
              const dateStr = new Date(entry.ts).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const hasRoots =
                (entry.rationalRoots && entry.rationalRoots.length > 0) ||
                (entry.irrationalRoots && entry.irrationalRoots.length > 0) ||
                (entry.complexRoots && entry.complexRoots.length > 0);

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    onSelectEntry(entry);
                    onClose();
                  }}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 hover:border-emerald-500 transition-colors space-y-2.5"
                >
                  {/* Header: Expression + Meta */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 break-words">
                      {entry.poly}
                    </div>
                    <div className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums text-right">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {getTypeLabel(entry.type)}
                      </span>
                      {entry.subMode ? ` · ${entry.subMode}` : ''}
                      {entry.version ? ` · ${entry.version}` : ''}
                      {` · ${dateStr}`}
                    </div>
                  </div>

                  {/* Rich Registered Values */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 border-t border-slate-200/70 dark:border-slate-800/70 pt-2">
                    {entry.degree !== undefined && (
                      <div>
                        <span className="text-slate-400">{t.exp_degree}:</span> {entry.degree}
                        {entry.yIntercept !== undefined && (
                          <span> · P(0) = {fmtNum(entry.yIntercept)}</span>
                        )}
                        {entry.pAtOne !== undefined && (
                          <span> · P(1) = {fmtNum(entry.pAtOne)}</span>
                        )}
                      </div>
                    )}

                    {entry.type === 'quiz' && entry.quizScore !== undefined && (
                      <div className="sm:col-span-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                        {t.quiz_score}: {entry.quizScore}/{entry.quizAttempts ?? 0} ·{' '}
                        {t.quiz_accuracy}: {entry.quizAccuracy ?? 0}%
                      </div>
                    )}

                    {entry.type === 'equation' && entry.solutionText && (
                      <div className="sm:col-span-2 text-emerald-700 dark:text-emerald-400 break-words">
                        <span className="text-slate-400">{t.eq_solutions}:</span>{' '}
                        {entry.solutionText}
                      </div>
                    )}

                    {entry.type === 'division' && (
                      <>
                        {entry.divisor && (
                          <div className="truncate">
                            <span className="text-slate-400">D(x):</span> {entry.divisor}
                          </div>
                        )}
                        {entry.quotient && (
                          <div className="truncate text-emerald-700 dark:text-emerald-400">
                            <span className="text-slate-400">Q(x):</span> {entry.quotient}
                          </div>
                        )}
                        {(entry.factor !== undefined || entry.remainder !== undefined) && (
                          <div className="truncate text-amber-700 dark:text-amber-300">
                            <span className="text-slate-400">R(x):</span>{' '}
                            {entry.factor ?? fmtNum(entry.remainder ?? 0)}
                          </div>
                        )}
                      </>
                    )}

                    {entry.factor && entry.type !== 'division' && (
                      <div className="sm:col-span-2 truncate text-emerald-700 dark:text-emerald-400">
                        <span className="text-slate-400">{t.r_factor}:</span> {entry.factor}
                      </div>
                    )}

                    {hasRoots && (
                      <div className="sm:col-span-2 flex flex-wrap gap-x-3 gap-y-0.5">
                        {entry.rationalRoots && entry.rationalRoots.length > 0 && (
                          <span>
                            <span className="text-slate-400">ℚ:</span>{' '}
                            {entry.rationalRoots.map(toFractionText).join(', ')}
                          </span>
                        )}
                        {entry.irrationalRoots && entry.irrationalRoots.length > 0 && (
                          <span>
                            <span className="text-slate-400">ℝ\ℚ:</span>{' '}
                            {entry.irrationalRoots.map(fmtNum).join(', ')}
                          </span>
                        )}
                        {entry.complexRoots && entry.complexRoots.length > 0 && (
                          <span className="text-sky-700 dark:text-sky-400">
                            <span className="text-slate-400">ℂ:</span>{' '}
                            {entry.complexRoots
                              .map(
                                (c) =>
                                  `${fmtNum(c.re)}${c.im >= 0 ? '+' : '−'}${fmtNum(Math.abs(c.im))}i`
                              )
                              .join(', ')}
                          </span>
                        )}
                      </div>
                    )}

                    {entry.r !== undefined && entry.type !== 'division' && (
                      <div>
                        <span className="text-slate-400">r:</span> {toFractionText(entry.r)}
                        {entry.remainder !== undefined && (
                          <span>
                            {' '}
                            · {t.r_remainder}: {fmtNum(entry.remainder)}
                          </span>
                        )}
                      </div>
                    )}

                    {entry.derivative && (
                      <div className="truncate">
                        <span className="text-slate-400">P&apos;(x):</span> {entry.derivative}
                      </div>
                    )}

                    {entry.secondDerivative && (
                      <div className="truncate">
                        <span className="text-slate-400">P&apos;&apos;(x):</span>{' '}
                        {entry.secondDerivative}
                      </div>
                    )}

                    {entry.integral && (
                      <div className="sm:col-span-2 truncate">
                        <span className="text-slate-400">∫P(x)dx:</span> {entry.integral}
                      </div>
                    )}

                    {(entry.vietaSum !== undefined || entry.vietaProd !== undefined) && (
                      <div>
                        <span className="text-slate-400">Vieta:</span>{' '}
                        {entry.vietaSum !== undefined && `∑=${fmtNum(entry.vietaSum)}`}
                        {entry.vietaSum !== undefined && entry.vietaProd !== undefined && ' · '}
                        {entry.vietaProd !== undefined && `∏=${fmtNum(entry.vietaProd)}`}
                      </div>
                    )}

                    {(entry.cauchyBound !== undefined || parityLabel) && (
                      <div>
                        {entry.cauchyBound !== undefined && (
                          <span>|r| ≤ {fmtNum(entry.cauchyBound)}</span>
                        )}
                        {entry.cauchyBound !== undefined && parityLabel && ' · '}
                        {parityLabel && <span>{parityLabel}</span>}
                      </div>
                    )}

                    {entry.notes && (
                      <div className="sm:col-span-2 text-slate-500 dark:text-slate-400">
                        {entry.notes}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
