import React, { useState } from 'react';
import { FileDown, X } from 'lucide-react';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import { ExperimentId, ExperimentProgress, StudentProfile } from '../types/lab';
import { generateLabReportPdf } from '../utils/labReportPdf';

interface LabReportModalProps {
  expId: ExperimentId;
  profile: StudentProfile;
  expProgress: ExperimentProgress;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onClose: () => void;
}

export const LabReportModal: React.FC<LabReportModalProps> = ({
  expId,
  profile,
  expProgress,
  onUpdateProfile,
  onClose,
}) => {
  const exp = EXPERIMENTS_DATA[expId];
  const [dateOfExp, setDateOfExp] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [program, setProgram] = useState(
    expProgress.lastProgram || exp.defaultReportProgram
  );
  const [output, setOutput] = useState(
    expProgress.lastOutput || exp.defaultReportOutput
  );
  const [resultText, setResultText] = useState(exp.defaultReportResult);

  const handleDownload = (e: React.FormEvent) => {
    e.preventDefault();
    generateLabReportPdf({
      profile,
      experimentNumber: exp.number,
      experimentTitle: exp.title,
      aim: exp.aim,
      program,
      output,
      result: resultText,
      dateOfExperiment: dateOfExp,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-report-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 id="lab-report-modal-title" className="text-base font-semibold text-slate-900">
              Generate Practical Lab Report (PDF)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Experiment {exp.number} · {exp.shortTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleDownload} className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Student Name
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Register Number
              </label>
              <input
                type="text"
                required
                value={profile.registerNumber}
                onChange={(e) => onUpdateProfile({ registerNumber: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                required
                value={profile.department}
                onChange={(e) => onUpdateProfile({ department: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Date of Experiment
              </label>
              <input
                type="date"
                required
                value={dateOfExp}
                onChange={(e) => setDateOfExp(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Program Code Included in Report
            </label>
            <textarea
              rows={5}
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Captured Output
            </label>
            <textarea
              rows={4}
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Result / Conclusion
            </label>
            <textarea
              rows={2}
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
            >
              <FileDown className="w-4 h-4" />
              <span>Download PDF Lab Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
