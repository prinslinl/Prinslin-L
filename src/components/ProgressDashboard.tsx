import React, { useState } from 'react';
import { CheckCircle2, FileDown, RotateCcw, UserCheck } from 'lucide-react';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import { ExperimentId, LabProgressState, StudentProfile } from '../types/lab';
import { LabReportModal } from './LabReportModal';

interface ProgressDashboardProps {
  progress: LabProgressState;
  completedCount: number;
  overallPercentage: number;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onOpenExperiment: (id: ExperimentId) => void;
  onResetAll: () => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  progress,
  completedCount,
  overallPercentage,
  onUpdateProfile,
  onOpenExperiment,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [reportExpId, setReportExpId] = useState<ExperimentId | null>(null);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Student Progress & Lab Records</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Track experiment completion, assessment scores, and generate formatted PDF practical lab reports. Progress persists automatically in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Student Profile Details */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <UserCheck className="w-4 h-4 text-blue-700" />
          <span>Student Academic Details (Used in PDF Lab Reports)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Student Name
            </label>
            <input
              type="text"
              value={progress.profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Register Number
            </label>
            <input
              type="text"
              value={progress.profile.registerNumber}
              onChange={(e) => onUpdateProfile({ registerNumber: e.target.value })}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Department
            </label>
            <input
              type="text"
              value={progress.profile.department}
              onChange={(e) => onUpdateProfile({ department: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Year / Semester
            </label>
            <input
              type="text"
              value={progress.profile.semester}
              onChange={(e) => onUpdateProfile({ semester: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Overall Summary Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-900">
            Overall Laboratory Completion
          </div>
          <div className="text-sm font-bold text-blue-700 tabular-nums">
            {overallPercentage}% ({completedCount} of 4 Experiments Completed)
          </div>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700 transition-all"
            style={{ width: `${overallPercentage}%` }}
          />
        </div>
      </div>

      {/* Experiment-wise Breakdown Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
              <th className="py-3 px-4">Experiment</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Activities</th>
              <th className="py-3 px-4 text-right">MCQ Score</th>
              <th className="py-3 px-4 text-right">Coding Exercises</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {([1, 2, 3, 4] as ExperimentId[]).map((id) => {
              const exp = EXPERIMENTS_DATA[id];
              const prog = progress.experiments[id];
              return (
                <tr key={id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">
                      Exp {exp.number}: {exp.shortTitle}
                    </div>
                    <div className="text-slate-500 mt-0.5 max-w-md truncate">{exp.title}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        prog.status === 'Completed'
                          ? 'text-emerald-700'
                          : prog.status === 'In Progress'
                          ? 'text-amber-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {prog.status === 'Completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{prog.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {prog.completedActivities.length} / {exp.activities.length}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {prog.mcqSubmitted ? `${prog.mcqScore} / 10 (${prog.mcqScore * 10}%)` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {prog.completedExercises.length} / 5
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenExperiment(id)}
                        className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportExpId(id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-blue-700 text-white hover:bg-blue-800 font-medium"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {reportExpId && (
        <LabReportModal
          expId={reportExpId}
          profile={progress.profile}
          expProgress={progress.experiments[reportExpId]}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setReportExpId(null)}
        />
      )}
    </div>
  );
};
