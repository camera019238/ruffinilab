import React, {useRef} from 'react';
import {Download, Trash2, Upload, X} from 'lucide-react';
import {TranslationPack} from '../i18n/translations';
import {fmtNum} from '../math/polynomial';
import {HistoryEntry} from '../types';

interface HistoryDrawerProps {
  open: boolean;
  history: HistoryEntry[];
  onClose: () => void;
  onSelectEntry: (entry: HistoryEntry) => void;
  onClear: () => void;
  onImport: (entries: HistoryEntry[]) => void;
  onNotify: (msg: string) => void;
  t: TranslationPack;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  history,
  onClose,
  onSelectEntry,
  onClear,
  onImport,
  onNotify,
  t,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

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
    const rows = [['type', 'polynomial', 'r', 'remainder', 'factorization', 'correct', 'timestamp']];
    history.forEach((e) => {
      rows.push([
        e.type,
        e.poly,
        e.r !== undefined ? String(e.r) : '',
        e.remainder !== undefined ? String(e.remainder) : '',
        (e.factor || '').replaceAll(',', ' '),
        e.correct !== undefined ? String(e.correct) : '',
        new Date(e.ts).toISOString(),
      ]);
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n');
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
        className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.hist_title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {history.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              {t.hist_empty}
            </div>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectEntry(entry);
                  onClose();
                }}
                className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 hover:border-emerald-500 transition-colors"
              >
                <div className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 break-words">
                  {entry.poly}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate font-mono">
                    {entry.type === 'solve'
                      ? entry.factor || ''
                      : `r = ${fmtNum(entry.r ?? 0)} · ${t.r_remainder} = ${fmtNum(entry.remainder ?? 0)}`}
                  </span>
                  <span className="shrink-0">
                    {entry.type === 'solve' ? 'SOLVE' : 'PRACTICE'} ·{' '}
                    {new Date(entry.ts).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
