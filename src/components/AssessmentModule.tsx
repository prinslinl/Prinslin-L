import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ASSESSMENTS_DATA } from '../data/assessmentsData';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import { ExecutionResult } from '../services/pyodideService';
import { ExperimentId, ExperimentProgress } from '../types/lab';
import { PythonEditor } from './PythonEditor';

interface AssessmentModuleProps {
  selectedExpId: ExperimentId;
  onSelectExpId?: (id: ExperimentId) => void;
  showExpSelector?: boolean;
  progressByExp: Record<ExperimentId, ExperimentProgress>;
  onSubmitMcq: (expId: ExperimentId, answers: Record<string, number>, score: number) => void;
  onResetMcq: (expId: ExperimentId) => void;
  onCompleteExercise: (expId: ExperimentId, exerciseId: string) => void;
}

export const AssessmentModule: React.FC<AssessmentModuleProps> = ({
  selectedExpId,
  onSelectExpId,
  showExpSelector = true,
  progressByExp,
  onSubmitMcq,
  onResetMcq,
  onCompleteExercise,
}) => {
  const bank = ASSESSMENTS_DATA[selectedExpId];
  const expMeta = EXPERIMENTS_DATA[selectedExpId];
  const expProg = progressByExp[selectedExpId];

  const [section, setSection] = useState<'mcq' | 'coding' | 'viva' | 'result'>('mcq');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, number>>(expProg.mcqAnswers);
  const [openViva, setOpenViva] = useState<Record<string, boolean>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<string, { passed: boolean; msg: string }>>({});

  // Sync draftAnswers when switching experiment
  React.useEffect(() => {
    setDraftAnswers(progressByExp[selectedExpId].mcqAnswers);
  }, [selectedExpId, progressByExp]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (expProg.mcqSubmitted) return;
    setDraftAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleGradeMcq = () => {
    let score = 0;
    for (const q of bank.mcqs) {
      if (draftAnswers[q.id] === q.correctIndex) {
        score++;
      }
    }
    onSubmitMcq(selectedExpId, draftAnswers, score);
  };

  const handleExerciseRun = (exerciseId: string, patterns: string[], res: ExecutionResult) => {
    const output = (res.stdout || '').trim();
    const matched = patterns.every((p) => output.toLowerCase().includes(p.toLowerCase()));
    if (matched) {
      onCompleteExercise(selectedExpId, exerciseId);
      setExerciseFeedback((prev) => ({
        ...prev,
        [exerciseId]: {
          passed: true,
          passedMsg: undefined,
          msg: 'Output verified! Exercise marked as completed.',
        } as { passed: boolean; msg: string },
      }));
    } else {
      setExerciseFeedback((prev) => ({
        ...prev,
        [exerciseId]: {
          passed: false,
          msg: `Code ran, but expected output containing: ${patterns.join(', ')}. Review the hint and try again.`,
        },
      }));
    }
  };

  const mcqPercentage = Math.round((expProg.mcqScore / bank.mcqs.length) * 100);

  return (
    <div className="space-y-6">
      {showExpSelector && onSelectExpId && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Practical Assessment Center</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Evaluate conceptual mastery, write and verify live Python solutions, and practice Viva Voce questions.
              </p>
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              10 MCQs · 5 Coding Exercises · 5 Viva Q&A per experiment
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {([1, 2, 3, 4] as ExperimentId[]).map((id) => {
              const exp = EXPERIMENTS_DATA[id];
              const prog = progressByExp[id];
              const active = id === selectedExpId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectExpId(id)}
                  className={`text-left rounded-lg border p-3 transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-medium text-blue-700">
                    Experiment {exp.number}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-0.5 truncate">
                    {exp.shortTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    MCQ: {prog.mcqSubmitted ? `${prog.mcqScore}/10` : 'Pending'} · Code:{' '}
                    {prog.completedExercises.length}/5
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Assessment Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: 'mcq', label: 'A. Multiple Choice (10)' },
              { id: 'coding', label: 'B. Programming Exercises (5)' },
              { id: 'viva', label: 'C. Viva Voce (5)' },
              { id: 'result', label: 'D. Result Summary' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                section === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-600">
          Active Module: <span className="font-semibold text-slate-900">Exp {expMeta.number} — {expMeta.shortTitle}</span>
        </div>
      </div>

      {/* SECTION A: 10 MCQs */}
      {section === 'mcq' && (
        <div className="space-y-4">
          {expProg.mcqSubmitted && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-blue-950 tabular-nums">
                  Assessment Score: {expProg.mcqScore} / {bank.mcqs.length} ({mcqPercentage}%)
                </div>
                <p className="text-xs text-blue-800 mt-0.5">
                  Review correct answers and detailed explanations below, or retake the quiz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftAnswers({});
                  onResetMcq(selectedExpId);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-blue-200 text-xs font-semibold text-blue-800 hover:bg-blue-100 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
            </div>
          )}

          <div className="space-y-4">
            {bank.mcqs.map((q, qIdx) => {
              const selectedOpt = draftAnswers[q.id];
              const isCorrect = selectedOpt === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {qIdx + 1}. {q.question}
                    </h4>
                    {expProg.mcqSubmitted && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>Incorrect</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selectedOpt === oIdx;
                      const showRight = expProg.mcqSubmitted && oIdx === q.correctIndex;
                      const showWrong = expProg.mcqSubmitted && chosen && oIdx !== q.correctIndex;

                      let cls =
                        'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                      if (showRight) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (showWrong) {
                        cls = 'border-red-400 bg-red-50 text-red-900';
                      } else if (chosen) {
                        cls = 'border-blue-600 bg-blue-50 text-blue-950 font-medium';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={expProg.mcqSubmitted}
                          onClick={() => handleSelectOption(q.id, oIdx)}
                          className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors flex items-center gap-2.5 ${cls}`}
                        >
                          <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[11px] font-mono shrink-0">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {expProg.mcqSubmitted && (
                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Explanation: </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!expProg.mcqSubmitted && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-600 tabular-nums">
                Answered {Object.keys(draftAnswers).length} of {bank.mcqs.length} questions
              </span>
              <button
                type="button"
                onClick={handleGradeMcq}
                className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors"
              >
                Submit Assessment
              </button>
            </div>
          )}
        </div>
      )}

      {/* SECTION B: 5 PROGRAMMING EXERCISES */}
      {section === 'coding' && (
        <div className="space-y-6">
          {bank.exercises.map((ex, idx) => {
            const isCompleted = expProg.completedExercises.includes(ex.id);
            const feedback = exerciseFeedback[ex.id];
            return (
              <div
                key={ex.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Code2 className="w-3.5 h-3.5 text-blue-700" />
                      <span>Exercise {idx + 1} of {bank.exercises.length}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isCompleted ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                        {isCompleted ? 'Verified & Completed' : 'Pending Verification'}
                      </span>
                    </div>
                    <h4 className="text-base font-semibold text-slate-900">{ex.title}</h4>
                    <p className="text-sm text-slate-600">{ex.prompt}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setShowHint((p) => ({ ...p, [ex.id]: !p[ex.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      <span>{showHint[ex.id] ? 'Hide Hint' : 'Hint'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShowSolution((p) => ({ ...p, [ex.id]: !p[ex.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <span>{showSolution[ex.id] ? 'Hide Solution' : 'Show Solution'}</span>
                    </button>
                  </div>
                </div>

                {showHint[ex.id] && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                    <span className="font-semibold">Hint: </span>
                    {ex.expectedHints.join(' ')}
                  </div>
                )}

                {showSolution[ex.id] && (
                  <div className="rounded-lg bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto">
                    <div className="text-[11px] text-slate-400 mb-1.5">Reference Solution</div>
                    <pre className="whitespace-pre-wrap">{ex.solutionCode}</pre>
                  </div>
                )}

                <PythonEditor
                  title={`Exercise ${idx + 1}: ${ex.title}`}
                  initialCode={ex.starterCode}
                  minHeight={150}
                  onRunSuccess={(_code, res) =>
                    handleExerciseRun(ex.id, ex.validationPatterns, res)
                  }
                />

                {feedback && (
                  <div
                    className={`rounded-lg border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                      feedback.passed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {feedback.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                      <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    )}
                    <span>{feedback.msg}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION C: VIVA VOCE */}
      {section === 'viva' && (
        <div className="space-y-3">
          {bank.viva.map((v, idx) => {
            const open = !!openViva[v.id];
            return (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenViva((p) => ({ ...p, [v.id]: !open }))}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-900">
                    Q{idx + 1}. {v.question}
                  </span>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {open && (
                  <div className="px-5 pb-4 pt-1 border-t border-slate-100 text-sm text-slate-700 leading-relaxed bg-slate-50/50">
                    {v.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION D: RESULT SUMMARY */}
      {section === 'result' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-blue-700" />
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Experiment {expMeta.number} Assessment Result
              </h3>
              <p className="text-xs text-slate-500">{expMeta.title}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">MCQ Score</div>
              <div className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {expProg.mcqSubmitted ? `${expProg.mcqScore} / ${bank.mcqs.length}` : 'Not Submitted'}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {expProg.mcqSubmitted ? `${mcqPercentage}% accuracy` : 'Complete Section A'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Coding Exercises Verified</div>
              <div className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {expProg.completedExercises.length} / {bank.exercises.length}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Verified via live Python execution
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Experiment Status</div>
              <div className="text-xl font-semibold text-blue-700 mt-1">
                {expProg.status}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Activities: {expProg.completedActivities.length} / {expMeta.activities.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
