import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FlaskConical,
  Terminal,
} from 'lucide-react';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import { ExperimentId, ExperimentProgress, NavSection } from '../types/lab';

interface HomeDashboardProps {
  studentName: string;
  completedCount: number;
  pendingCount: number;
  overallPercentage: number;
  progressByExp: Record<ExperimentId, ExperimentProgress>;
  onNavigate: (section: NavSection) => void;
  onOpenExperiment: (id: ExperimentId) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  studentName,
  completedCount,
  pendingCount,
  overallPercentage,
  progressByExp,
  onNavigate,
  onOpenExperiment,
}) => {
  const [heroError, setHeroError] = useState(false);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-center space-y-4">
            <div className="text-xs font-medium text-blue-700">
              Department of Computer Science and Engineering · II Year CSE
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight max-w-xl">
              Foundations of Data Science Virtual Laboratory
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Welcome, <span className="font-semibold text-slate-900">{studentName}</span>. Perform all four prescribed Python data science experiments directly in your browser using NumPy, SciPy, Pandas, Statsmodels, and Matplotlib—explore datasets, generate visualizations, complete assessments, and export PDF lab records.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenExperiment(1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <span>Start Experiments</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Terminal className="w-4 h-4 text-blue-700" />
                <span>Open Python Editor</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 relative min-h-[220px]">
            {!heroError ? (
              <img
                src="/src/assets/images/hero_data_science_lab_1797602293052.jpg"
                alt="Isometric scientific illustration of statistical curves, matrices, and data tables"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-blue-50 to-slate-100">
                <FlaskConical className="w-10 h-10 text-blue-700 mb-2" />
                <div className="text-sm font-semibold text-slate-800">
                  Interactive Python Data Science Workbench
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  NumPy · SciPy · Pandas · Statsmodels · Matplotlib
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Experiments</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">4</div>
          <div className="text-xs text-slate-500 mt-1">Prescribed CSE Modules</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Completed Experiments</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {completedCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Verified & finished</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Pending Experiments</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {pendingCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Remaining modules</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Overall Progress</div>
          <div className="text-2xl font-bold text-blue-700 tabular-nums mt-1">
            {overallPercentage}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-blue-700 transition-all"
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Prescribed Experiments List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Laboratory Experiments</h2>
          <button
            type="button"
            onClick={() => onNavigate('experiments')}
            className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
          >
            View All Experiments
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([1, 2, 3, 4] as ExperimentId[]).map((id) => {
            const exp = EXPERIMENTS_DATA[id];
            const prog = progressByExp[id];
            const isDone = prog.status === 'Completed';
            return (
              <div
                key={id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">
                      Experiment {exp.number}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isDone
                          ? 'text-emerald-700'
                          : prog.status === 'In Progress'
                          ? 'text-amber-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{prog.status}</span>
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 leading-snug">
                    {exp.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{exp.aim}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 tabular-nums">
                    {prog.completedActivities.length} / {exp.activities.length} activities · MCQ{' '}
                    {prog.mcqSubmitted ? `${prog.mcqScore}/10` : 'Pending'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenExperiment(id)}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    <span>Open Lab</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workbench Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('editor')}
          className="text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-blue-50/30 transition-colors space-y-1.5"
        >
          <Terminal className="w-5 h-5 text-blue-700" />
          <div className="text-sm font-semibold text-slate-900">Python Code Editor</div>
          <p className="text-xs text-slate-600">
            Write and run custom NumPy, Pandas, SciPy, and Matplotlib programs.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('datasets')}
          className="text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-blue-50/30 transition-colors space-y-1.5"
        >
          <Database className="w-5 h-5 text-blue-700" />
          <div className="text-sm font-semibold text-slate-900">Dataset Explorer</div>
          <p className="text-xs text-slate-600">
            Upload CSV or Excel sheets, inspect missing values, filter, and summarize.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('visualizations')}
          className="text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-blue-50/30 transition-colors space-y-1.5"
        >
          <BarChart3 className="w-5 h-5 text-blue-700" />
          <div className="text-sm font-semibold text-slate-900">Data Visualization</div>
          <p className="text-xs text-slate-600">
            Build interactive histograms, scatter plots, box plots, and heatmaps.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('assessment')}
          className="text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-blue-50/30 transition-colors space-y-1.5"
        >
          <ClipboardCheck className="w-5 h-5 text-blue-700" />
          <div className="text-sm font-semibold text-slate-900">Practical Assessment</div>
          <p className="text-xs text-slate-600">
            Complete 40 MCQs, 20 Python coding drills, and 20 Viva Voce questions.
          </p>
        </button>
      </div>
    </div>
  );
};
