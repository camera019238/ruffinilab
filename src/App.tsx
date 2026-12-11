import React, {useEffect, useState} from 'react';
import {Download, ExternalLink, Layers, Moon, Sparkles, Sun, WifiOff} from 'lucide-react';
import {CifrasLetrasPromo} from './components/CifrasLetrasPromo';
import {DivisionView} from './components/DivisionView';
import {HistoryDrawer} from './components/HistoryDrawer';
import {LearnView} from './components/LearnView';
import {QuizView} from './components/QuizView';
import {ResolverView} from './components/ResolverView';
import {SandboxView} from './components/SandboxView';
import {TheoremsView} from './components/TheoremsView';
import {TopBar} from './components/TopBar';
import {VersionSelectorPanel} from './components/VersionSelectorPanel';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {formatMsg, LangCode, TRANSLATIONS} from './i18n/translations';
import {AppVersion, HistoryEntry, TabId, ThemeMode} from './types';
import {APP_VERSIONS, isValidAppVersion, VERSION_CONFIGS} from './versionConfig';

const LS = {
  lang: 'ruffini.lang',
  theme: 'ruffini.theme',
  motion: 'ruffini.motion',
  version: 'ruffini.version',
  hist: 'ruffini.hist',
  score: 'ruffini.score',
  streak: 'ruffini.streak',
  best: 'ruffini.best',
};

function getInitialLang(): LangCode {
  const saved = localStorage.getItem(LS.lang) as LangCode | null;
  if (saved && TRANSLATIONS[saved]) return saved;
  const nav = (navigator.language || 'en').slice(0, 2) as LangCode;
  return TRANSLATIONS[nav] ? nav : 'en';
}

function getInitialHashInput(): string {
  const m = /p=([^&]+)/.exec(window.location.hash);
  if (m) {
    try {
      return decodeURIComponent(m[1]).replace(/,/g, ' ');
    } catch {
      return 'x^3 - 6x^2 + 11x - 6';
    }
  }
  return 'x^3 - 6x^2 + 11x - 6';
}

const VALID_TABS: TabId[] = ['resolver', 'division', 'theorems', 'sandbox', 'quiz', 'learn'];

function getInitialTab(): TabId {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase().trim();
  const hashClean = hash.split('?')[0].split('&')[0];
  if (VALID_TABS.includes(hashClean as TabId)) return hashClean as TabId;

  const path = window.location.pathname.replace(/^\//, '').toLowerCase().trim().split('/')[0];
  if (VALID_TABS.includes(path as TabId)) return path as TabId;

  return 'resolver';
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(() =>
    localStorage.getItem(LS.theme) === 'light' ? 'light' : 'dark'
  );
  const [reduceMotion, setReduceMotion] = useState<boolean>(
    () => localStorage.getItem(LS.motion) === 'off'
  );
  const [appVersion, setAppVersion] = useState<AppVersion>(() => {
    const saved = localStorage.getItem(LS.version);
    return isValidAppVersion(saved) ? saved : 'v4+';
  });
  const [showVersionPanel, setShowVersionPanel] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab);
  const [solverInput, setSolverInput] = useState<string>(getInitialHashInput);
  const [practicePoly, setPracticePoly] = useState<string | undefined>(undefined);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showCylBanner, setShowCylBanner] = useState<boolean>(
    () => sessionStorage.getItem('ruffini.cylDismissed') !== '1'
  );

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS.hist) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [score, setScore] = useState<number>(() => Number(localStorage.getItem(LS.score)) || 0);
  const [streak, setStreak] = useState<number>(() => Number(localStorage.getItem(LS.streak)) || 0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(LS.best)) || 0);

  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  const t = TRANSLATIONS[lang];
  const versionSpec = VERSION_CONFIGS[appVersion];

  useEffect(() => {
    localStorage.setItem(LS.version, appVersion);
    if (!VERSION_CONFIGS[appVersion].tabs.includes(activeTab)) {
      setActiveTab('resolver');
      window.history.replaceState(null, '', '#resolver');
    }
  }, [appVersion, activeTab]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LS.lang, lang);
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(LS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (reduceMotion) document.body.classList.add('reduce-motion');
    else document.body.classList.remove('reduce-motion');
    localStorage.setItem(LS.motion, reduceMotion ? 'off' : 'on');
  }, [reduceMotion]);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    if (tab === 'resolver') {
      if (!window.location.hash.startsWith('#p=')) {
        window.history.replaceState(null, '', '#resolver');
      }
    } else {
      window.history.replaceState(null, '', '#' + tab);
    }
  };

  useEffect(() => {
    const onHashOrPop = () => {
      const tab = getInitialTab();
      setActiveTab(tab);
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const tabs = VERSION_CONFIGS[appVersion].tabs;
        const target = tabs[Number(e.key) - 1];
        if (target) handleSelectTab(target);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appVersion]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const pushHistory = (entry: Omit<HistoryEntry, 'id'>) => {
    const item: HistoryEntry = {...entry, id: `${Date.now()}-${Math.random()}`};
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 200);
      localStorage.setItem(LS.hist, JSON.stringify(next));
      return next;
    });
  };

  const handleAddScore = (pts: number) => {
    const nextScore = score + pts;
    const nextStreak = streak + 1;
    const nextBest = Math.max(best, nextStreak);
    setScore(nextScore);
    setStreak(nextStreak);
    setBest(nextBest);
    localStorage.setItem(LS.score, String(nextScore));
    localStorage.setItem(LS.streak, String(nextStreak));
    localStorage.setItem(LS.best, String(nextBest));
  };

  const handleBreakStreak = () => {
    setStreak(0);
    localStorage.setItem(LS.streak, '0');
  };

  const handleVersionChange = (next: AppVersion) => {
    setAppVersion(next);
    const spec = VERSION_CONFIGS[next];
    notify(formatMsg(t.ver_switched, {ver: spec.label, stage: t[spec.esoStageKey]}));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeTab={activeTab}
        activeVersion={appVersion}
        onSelectTab={handleSelectTab}
        onOpenHistory={() => setDrawerOpen(true)}
        t={t}
      />

      {/* Workspace utility toolbar (below top bar) */}
      <div className="noprint border-b border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={t.ver_label}
              value={appVersion}
              onChange={(e) => handleVersionChange(e.target.value as AppVersion)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {APP_VERSIONS.map((ver) => {
                const spec = VERSION_CONFIGS[ver];
                return (
                  <option key={ver} value={ver}>
                    {spec.label} · {t[spec.esoStageKey]} ({spec.featureCount})
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => setShowVersionPanel((open) => !open)}
              aria-expanded={showVersionPanel}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showVersionPanel
                  ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.ver_stages_btn}</span>
            </button>

            <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {formatMsg(t.ver_features_count, {n: versionSpec.featureCount})}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {(Object.keys(TRANSLATIONS) as LangCode[]).map((code) => (
                <option key={code} value={code}>
                  {TRANSLATIONS[code]._name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? t.theme_light : t.theme_dark}</span>
            </button>

            <button
              type="button"
              onClick={() => setReduceMotion((m) => !m)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{reduceMotion ? t.motion_off : t.motion_on}</span>
            </button>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-emerald-500 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.install_app}</span>
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.install_app}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <VersionSelectorPanel
          open={showVersionPanel}
          activeVersion={appVersion}
          onSelectVersion={(ver) => {
            handleVersionChange(ver);
            setShowVersionPanel(false);
          }}
          onClose={() => setShowVersionPanel(false)}
          t={t}
        />

        {showCylBanner && (
          <CifrasLetrasPromo
            variant="banner"
            onDismiss={() => {
              setShowCylBanner(false);
              sessionStorage.setItem('ruffini.cylDismissed', '1');
            }}
            t={t}
          />
        )}

        {activeTab === 'resolver' && (
          <ResolverView
            inputValue={solverInput}
            onChangeInput={setSolverInput}
            onSaveHistory={(coefs, poly, factor) =>
              pushHistory({type: 'solve', coefs, poly, factor, ts: Date.now()})
            }
            onNotify={notify}
            theme={theme}
            versionSpec={versionSpec}
            t={t}
          />
        )}

        {activeTab === 'division' && versionSpec.tabs.includes('division') && (
          <DivisionView
            onSendToSolver={(expr) => {
              setSolverInput(expr);
              handleSelectTab('resolver');
            }}
            versionSpec={versionSpec}
            t={t}
          />
        )}

        {activeTab === 'theorems' && versionSpec.tabs.includes('theorems') && (
          <TheoremsView
            onSendToSolver={(expr) => {
              setSolverInput(expr);
              handleSelectTab('resolver');
            }}
            onSendToPractice={(expr) => {
              setPracticePoly(expr);
              handleSelectTab('sandbox');
            }}
            onNotify={notify}
            versionSpec={versionSpec}
            t={t}
          />
        )}

        {activeTab === 'sandbox' && (
          <SandboxView
            externalPoly={practicePoly}
            score={score}
            streak={streak}
            best={best}
            onAddScore={handleAddScore}
            onBreakStreak={handleBreakStreak}
            onSavePractice={(coefs, poly, r, remainder) =>
              pushHistory({
                type: 'practice',
                coefs,
                poly,
                r,
                remainder,
                correct: true,
                ts: Date.now(),
              })
            }
            versionSpec={versionSpec}
            t={t}
          />
        )}

        {activeTab === 'quiz' && versionSpec.tabs.includes('quiz') && (
          <QuizView onNotify={notify} versionSpec={versionSpec} t={t} />
        )}

        {activeTab === 'learn' && (
          <LearnView
            lang={lang}
            t={t}
            onTryInSolver={(expr) => {
              setSolverInput(expr);
              handleSelectTab('resolver');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <span>{t.footer}</span>
          <a
            href="https://cyl4.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400 hover:underline"
          >
            <span>{t.promo_cyl_short}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>

      <HistoryDrawer
        open={drawerOpen}
        history={history}
        onClose={() => setDrawerOpen(false)}
        onSelectEntry={(entry) => {
          const expr = entry.coefs.join(' ');
          if (entry.type === 'solve') {
            setSolverInput(expr);
            handleSelectTab('resolver');
          } else {
            setPracticePoly(expr);
            handleSelectTab('sandbox');
          }
        }}
        onClear={() => {
          setHistory([]);
          localStorage.setItem(LS.hist, '[]');
        }}
        onImport={(entries) => {
          const clean = entries.slice(0, 200);
          setHistory(clean);
          localStorage.setItem(LS.hist, JSON.stringify(clean));
        }}
        onNotify={notify}
        t={t}
      />

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.offline_badge}</span>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-xl border border-emerald-500/40 bg-slate-900 dark:bg-slate-800 text-white px-4 py-2.5 text-xs font-medium shadow-xl"
        >
          {toastMsg}
        </div>
      )}

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.install_app}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              1. Tap Share in Safari.
              <br />
              2. Tap Add to Home Screen.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full rounded-xl bg-slate-100 dark:bg-slate-800 py-2 text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
