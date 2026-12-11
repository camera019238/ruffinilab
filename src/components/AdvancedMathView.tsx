import React, {useState} from 'react';
import {Activity, Binary, Braces, Compass, Cpu, FunctionSquare, Grid, Sigma, Sparkles, TrendingUp, Waves} from 'lucide-react';
import {getAdvancedTranslations} from '../i18n/advancedTranslations';
import {LangCode} from '../i18n/translations';
import {
  ComplexAndQuaternionLab,
  MatricesEigenLab,
  PartialFractionsLab,
  VectorsAndFieldLab,
} from './advanced/AdvancedLabsAlgebra';
import {
  LimitsLab,
  NewtonHalleyLab,
  OdeLab,
  QuadratureLab,
  TaylorSeriesLab,
} from './advanced/AdvancedLabsAnalysis';
import {
  DftAndRegressionLab,
  NumberTheoryRsaLab,
  ProbabilityLab,
} from './advanced/AdvancedLabsDiscrete';

export type AdvancedModuleId =
  | 'complex'
  | 'partial'
  | 'matrices'
  | 'vectors'
  | 'limits'
  | 'taylor'
  | 'quadrature'
  | 'newton'
  | 'ode'
  | 'numtheory'
  | 'probability'
  | 'dft_reg';

interface AdvancedMathViewProps {
  lang: LangCode;
  onSendPolyToSolver: (expr: string) => void;
  onNotify: (msg: string) => void;
}

export const AdvancedMathView: React.FC<AdvancedMathViewProps> = ({
  lang,
  onSendPolyToSolver,
}) => {
  const t = getAdvancedTranslations(lang);
  const [activeMod, setActiveMod] = useState<AdvancedModuleId>('complex');

  const groups: {
    title: string;
    items: {id: AdvancedModuleId; label: string; Icon: React.FC<{className?: string}>}[];
  }[] = [
    {
      title: t.cat_algebra,
      items: [
        {id: 'complex', label: t.mod_complex, Icon: Compass},
        {id: 'matrices', label: t.mod_matrices, Icon: Grid},
        {id: 'partial', label: t.mod_partial, Icon: Braces},
        {id: 'vectors', label: t.mod_vectors, Icon: TrendingUp},
      ],
    },
    {
      title: t.cat_analysis,
      items: [
        {id: 'limits', label: t.mod_limits, Icon: FunctionSquare},
        {id: 'taylor', label: t.mod_taylor, Icon: Sigma},
        {id: 'quadrature', label: t.mod_quadrature, Icon: Activity},
        {id: 'newton', label: t.mod_newton, Icon: Cpu},
        {id: 'ode', label: t.mod_ode, Icon: Waves},
      ],
    },
    {
      title: t.cat_discrete,
      items: [
        {id: 'numtheory', label: t.mod_numtheory, Icon: Binary},
        {id: 'probability', label: t.mod_probability, Icon: Sparkles},
        {id: 'dft_reg', label: t.mod_dft_reg, Icon: Activity},
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {t.suite_title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.suite_subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          {groups.map((grp) => (
            <div key={grp.title} className="space-y-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {grp.title}
              </div>
              <div className="flex flex-col gap-1.5">
                {grp.items.map(({id, label, Icon}) => {
                  const active = activeMod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveMod(id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-500/60'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeMod === 'complex' && <ComplexAndQuaternionLab t={t} />}
      {activeMod === 'partial' && <PartialFractionsLab t={t} onSendPolyToSolver={onSendPolyToSolver} />}
      {activeMod === 'matrices' && <MatricesEigenLab t={t} />}
      {activeMod === 'vectors' && <VectorsAndFieldLab t={t} />}
      {activeMod === 'limits' && <LimitsLab t={t} />}
      {activeMod === 'taylor' && <TaylorSeriesLab t={t} />}
      {activeMod === 'quadrature' && <QuadratureLab t={t} />}
      {activeMod === 'newton' && <NewtonHalleyLab t={t} />}
      {activeMod === 'ode' && <OdeLab t={t} />}
      {activeMod === 'numtheory' && <NumberTheoryRsaLab t={t} />}
      {activeMod === 'probability' && <ProbabilityLab t={t} />}
      {activeMod === 'dft_reg' && <DftAndRegressionLab t={t} onSendPolyToSolver={onSendPolyToSolver} />}
    </div>
  );
};
