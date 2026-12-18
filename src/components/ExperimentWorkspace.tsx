import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  FlaskConical,
  Terminal,
} from 'lucide-react';
import { BUILT_IN_DATASETS } from '../data/datasets';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import { ExecutionResult } from '../services/pyodideService';
import { ExperimentId, ExperimentProgress, StudentProfile } from '../types/lab';
import { profileDataset } from '../utils/dataStats';
import { AssessmentModule } from './AssessmentModule';
import { ChartRenderer, ChartType } from './Charts';
import { LabReportModal } from './LabReportModal';
import { NumpyVisualizer } from './NumpyVisualizer';
import { PythonEditor } from './PythonEditor';

interface ExperimentWorkspaceProps {
  expId: ExperimentId;
  onSelectExpId: (id: ExperimentId) => void;
  profile: StudentProfile;
  progressByExp: Record<ExperimentId, ExperimentProgress>;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onMarkActivityComplete: (
    expId: ExperimentId,
    activityId: string,
    code: string,
    output: string
  ) => void;
  onToggleComplete: (expId: ExperimentId, completed: boolean) => void;
  onSubmitMcq: (expId: ExperimentId, answers: Record<string, number>, score: number) => void;
  onResetMcq: (expId: ExperimentId) => void;
  onCompleteExercise: (expId: ExperimentId, exerciseId: string) => void;
  onNavigateDatasetExplorer: () => void;
}

export const ExperimentWorkspace: React.FC<ExperimentWorkspaceProps> = ({
  expId,
  onSelectExpId,
  profile,
  progressByExp,
  onUpdateProfile,
  onMarkActivityComplete,
  onToggleComplete,
  onSubmitMcq,
  onResetMcq,
  onCompleteExercise,
  onNavigateDatasetExplorer,
}) => {
  const exp = EXPERIMENTS_DATA[expId];
  const expProg = progressByExp[expId];

  const [subTab, setSubTab] = useState<'theory' | 'activities' | 'assessment'>('activities');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [irisChartType, setIrisChartType] = useState<ChartType>('scatter');

  const irisDataset = useMemo(
    () => BUILT_IN_DATASETS.find((d) => d.id === 'iris')!,
    []
  );

  // Real calculated Iris analytics for Experiment 4 Activity 7 & 8
  const irisSummary = useMemo(() => {
    const profiles = profileDataset(irisDataset).filter((p) => p.type === 'numeric');
    const speciesList = ['Setosa', 'Versicolor', 'Virginica'] as const;
    const features = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width'] as const;

    const bySpecies = speciesList.map((sp) => {
      const rows = irisDataset.rows.filter((r) => r.species === sp);
      const stats: Record<string, { mean: number; min: number; max: number }> = {};
      for (const f of features) {
        const vals = rows.map((r) => Number(r[f]));
        stats[f] = {
          mean: vals.reduce((a, b) => a + b, 0) / vals.length,
          min: Math.min(...vals),
          max: Math.max(...vals),
        };
      }
      return { species: sp, count: rows.length, stats };
    });

    return { profiles, bySpecies };
  }, [irisDataset]);

  const handleRunActivity = (activityId: string, code: string, res: ExecutionResult) => {
    const output = [res.stdout, res.stderr].filter(Boolean).join('\n');
    onMarkActivityComplete(expId, activityId, code, output || 'Executed successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Experiment Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {([1, 2, 3, 4] as ExperimentId[]).map((id) => {
          const item = EXPERIMENTS_DATA[id];
          const prog = progressByExp[id];
          const active = id === expId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectExpId(id)}
              className={`text-left rounded-xl border p-3.5 transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={active ? 'text-sky-300 font-medium' : 'text-blue-700 font-medium'}>
                  Experiment {item.number}
                </span>
                <span className={active ? 'text-slate-300' : 'text-slate-500'}>
                  {prog.status}
                </span>
              </div>
              <div className="text-xs font-semibold mt-1 truncate">{item.shortTitle}</div>
            </button>
          );
        })}
      </div>

      {/* Experiment Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-medium text-blue-700">
              Experiment {exp.number} · {exp.activities.length} Guided Activities · {expProg.status}
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 leading-snug">
              {exp.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800">Aim: </span>
              {exp.aim}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleComplete(expId, expProg.status !== 'Completed')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                expProg.status === 'Completed'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {expProg.status === 'Completed' ? 'Completed' : 'Mark Completed'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Generate Lab Report (PDF)</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('theory')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'theory'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Theory & Aim</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('activities')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'activities'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Interactive Lab ({exp.activities.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('assessment')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'assessment'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Assessment & Viva</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Activities executed: {expProg.completedActivities.length} / {exp.activities.length}
          </div>
        </div>
      </div>

      {/* TAB 1: THEORY & PRELAB */}
      {subTab === 'theory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">Introduction</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{exp.introduction}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <h3 className="text-base font-semibold text-slate-900">Core Theory</h3>
              {exp.theory.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h4 className="text-sm font-semibold text-blue-800">{sec.heading}</h4>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {sec.points.map((pt, pIdx) => (
                      <li key={pIdx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {exp.installCommands && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Installation Commands (Notebook / Terminal)
                </h3>
                <p className="text-xs text-slate-600">
                  In local Jupyter environments, run these commands to install the packages. In this browser lab, execute Activity 1 to observe simulated pip resolution alongside real WASM imports.
                </p>
                <div className="rounded-lg bg-slate-900 text-slate-100 p-4 font-mono text-xs space-y-1">
                  {exp.installCommands.map((cmd) => (
                    <div key={cmd}>{cmd}</div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Software Requirements</h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {exp.softwareRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <FlaskConical className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Learning Outcomes</h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {exp.learningOutcomes.map((lo, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{lo}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE LAB ACTIVITIES */}
      {subTab === 'activities' && (
        <div className="space-y-6">
          {/* Experiment 2: Interactive Array Visual Simulator */}
          {expId === 2 && <NumpyVisualizer />}

          {/* Experiment 3: CSV Upload Quick Action */}
          {expId === 3 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-blue-950">
                <span className="font-semibold">Use Your Own CSV/Excel Dataset: </span>
                Upload any CSV or Excel file in the Dataset Explorer—it automatically syncs into the Python runtime so you can query it with <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-blue-200">pd.read_csv("filename.csv")</code>.
              </div>
              <button
                type="button"
                onClick={onNavigateDatasetExplorer}
                className="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap"
              >
                Open Dataset Explorer
              </button>
            </div>
          )}

          {/* Activities Loop */}
          {exp.activities.map((act) => {
            const done = expProg.completedActivities.includes(act.id);
            return (
              <div
                key={act.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>Activity {act.number}</span>
                      {act.packageTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-blue-700 font-medium">{act.packageTag}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className={done ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                        {done ? 'Executed' : 'Pending'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{act.title}</h3>
                    <p className="text-sm text-slate-600">{act.description}</p>
                  </div>

                  {done && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>

                <PythonEditor
                  title={`Exp ${exp.number} · ${act.title}`}
                  initialCode={act.code}
                  expectedOutput={act.expectedOutput}
                  note={act.note}
                  minHeight={170}
                  onRunSuccess={(code, res) => handleRunActivity(act.id, code, res)}
                />
              </div>
            );
          })}

          {/* Experiment 4: Live Interactive Iris Analytics & Data Interpretation */}
          {expId === 4 && (
            <div className="space-y-6">
              {/* Group-wise Analysis Table */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Activity 7 Live Output: Species-Wise Mean, Min, and Max (150 Iris Samples)
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Calculated directly from the bundled 150-row Iris dataset.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="py-2.5 px-3">Species (n)</th>
                        <th className="py-2.5 px-3 text-right">Sepal Length (Mean / Min–Max)</th>
                        <th className="py-2.5 px-3 text-right">Sepal Width (Mean / Min–Max)</th>
                        <th className="py-2.5 px-3 text-right">Petal Length (Mean / Min–Max)</th>
                        <th className="py-2.5 px-3 text-right">Petal Width (Mean / Min–Max)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {irisSummary.bySpecies.map((row) => (
                        <tr key={row.species} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">
                            {row.species} ({row.count})
                          </td>
                          {(['sepal_length', 'sepal_width', 'petal_length', 'petal_width'] as const).map(
                            (f) => (
                              <td key={f} className="py-2.5 px-3 text-right text-slate-700">
                                <span className="font-semibold text-blue-700">
                                  {row.stats[f].mean.toFixed(2)}
                                </span>{' '}
                                <span className="text-slate-400">
                                  ({row.stats[f].min.toFixed(1)}–{row.stats[f].max.toFixed(1)})
                                </span>
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic Iris Chart Explorer */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    Interactive Iris Visualization Explorer
                  </h3>
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                    {(
                      [
                        { id: 'histogram', label: 'Histogram' },
                        { id: 'scatter', label: 'Scatter Plot' },
                        { id: 'boxplot', label: 'Box Plot' },
                        { id: 'bar', label: 'Bar Chart' },
                        { id: 'heatmap', label: 'Correlation Heatmap' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setIrisChartType(c.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          irisChartType === c.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ChartRenderer
                  dataset={irisDataset}
                  chartType={irisChartType}
                  xColumn={
                    irisChartType === 'bar'
                      ? 'species'
                      : 'petal_length'
                  }
                  yColumn={
                    irisChartType === 'bar' ? 'petal_length' : 'petal_width'
                  }
                  groupColumn="species"
                  bins={14}
                />
              </div>

              {/* Activity 8: Data Interpretation Q&A */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <h3 className="text-base font-semibold text-slate-900">
                  Activity 8: Data Interpretation Insights (Iris Dataset)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      1. Which Iris species has the highest average petal length?
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>Iris Virginica</strong> has the highest average petal length at{' '}
                      <span className="font-mono font-semibold text-blue-700">5.55 cm</span> (compared to Versicolor at 4.26 cm and Setosa at 1.46 cm).
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      2. Which feature has the highest standard deviation?
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>petal_length</strong> has the largest standard deviation at{' '}
                      <span className="font-mono font-semibold text-blue-700">1.765 cm</span>, reflecting wide variation between Setosa and Virginica.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      3. What is the relationship between petal length and petal width?
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      They share a very strong positive linear correlation of{' '}
                      <span className="font-mono font-semibold text-blue-700">r = 0.963</span>: flowers with longer petals almost always have wider petals.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      4. Are there any outliers in the dataset?
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Yes—using the 1.5×IQR rule on <strong>sepal_width</strong>, 4 observations (2.0 cm, 4.1 cm, 4.2 cm, 4.4 cm) appear as box plot outliers.
                    </p>
                  </div>
                  <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      5. Which features best help distinguish the three species?
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>Petal length</strong> and <strong>petal width</strong> cleanly separate Setosa (petal length 1.0–1.9 cm) from Versicolor (3.0–5.1 cm) and Virginica (4.5–6.9 cm), whereas sepal measurements overlap heavily across species.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EMBEDDED ASSESSMENT */}
      {subTab === 'assessment' && (
        <AssessmentModule
          selectedExpId={expId}
          showExpSelector={false}
          progressByExp={progressByExp}
          onSubmitMcq={onSubmitMcq}
          onResetMcq={onResetMcq}
          onCompleteExercise={onCompleteExercise}
        />
      )}

      {reportModalOpen && (
        <LabReportModal
          expId={expId}
          profile={profile}
          expProgress={expProg}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
};
