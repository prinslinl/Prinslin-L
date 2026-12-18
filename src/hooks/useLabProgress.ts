import { useCallback, useEffect, useState } from 'react';
import { EXPERIMENTS_DATA } from '../data/experimentsData';
import {
  ExperimentId,
  ExperimentProgress,
  ExperimentStatus,
  LabProgressState,
  StudentProfile,
} from '../types/lab';

const STORAGE_KEY = 'fds_virtual_lab_progress_v1';

function createDefaultExperimentProgress(id: ExperimentId): ExperimentProgress {
  const exp = EXPERIMENTS_DATA[id];
  return {
    status: 'Not Started',
    completedActivities: [],
    mcqAnswers: {},
    mcqSubmitted: false,
    mcqScore: 0,
    completedExercises: [],
    lastProgram: exp.defaultReportProgram,
    lastOutput: exp.defaultReportOutput,
    lastUpdated: null,
  };
}

function createDefaultState(): LabProgressState {
  return {
    profile: {
      name: 'II Year CSE Student',
      registerNumber: '2026CSE001',
      department: 'Computer Science and Engineering',
      semester: 'III Semester / II Year',
    },
    experiments: {
      1: createDefaultExperimentProgress(1),
      2: createDefaultExperimentProgress(2),
      3: createDefaultExperimentProgress(3),
      4: createDefaultExperimentProgress(4),
    },
    sandboxRuns: 0,
  };
}

function loadInitialState(): LabProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<LabProgressState>;
    const defaults = createDefaultState();
    return {
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      experiments: {
        1: { ...defaults.experiments[1], ...(parsed.experiments?.[1] || {}) },
        2: { ...defaults.experiments[2], ...(parsed.experiments?.[2] || {}) },
        3: { ...defaults.experiments[3], ...(parsed.experiments?.[3] || {}) },
        4: { ...defaults.experiments[4], ...(parsed.experiments?.[4] || {}) },
      },
      sandboxRuns: typeof parsed.sandboxRuns === 'number' ? parsed.sandboxRuns : 0,
    };
  } catch {
    return createDefaultState();
  }
}

function computeStatus(expId: ExperimentId, progress: ExperimentProgress): ExperimentStatus {
  const totalActivities = EXPERIMENTS_DATA[expId].activities.length;
  const doneActivities = progress.completedActivities.length;
  const hasAnyWork =
    doneActivities > 0 ||
    progress.mcqSubmitted ||
    progress.completedExercises.length > 0 ||
    progress.status === 'In Progress' ||
    progress.status === 'Completed';

  if (progress.status === 'Completed') return 'Completed';
  if (doneActivities >= totalActivities && progress.mcqSubmitted) {
    return 'Completed';
  }
  if (hasAnyWork) return 'In Progress';
  return 'Not Started';
}

export function useLabProgress() {
  const [progress, setProgress] = useState<LabProgressState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setProgress((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const markActivityComplete = useCallback(
    (expId: ExperimentId, activityId: string, code: string, output: string) => {
      setProgress((prev) => {
        const current = prev.experiments[expId];
        const nextCompleted = current.completedActivities.includes(activityId)
          ? current.completedActivities
          : [...current.completedActivities, activityId];

        const draft: ExperimentProgress = {
          ...current,
          completedActivities: nextCompleted,
          lastProgram: code || current.lastProgram,
          lastOutput: output || current.lastOutput,
          lastUpdated: new Date().toISOString(),
        };
        draft.status = computeStatus(expId, draft);
        return {
          ...prev,
          experiments: { ...prev.experiments, [expId]: draft },
        };
      });
    },
    []
  );

  const setExperimentStatus = useCallback((expId: ExperimentId, status: ExperimentStatus) => {
    setProgress((prev) => {
      const current = prev.experiments[expId];
      return {
        ...prev,
        experiments: {
          ...prev.experiments,
          [expId]: {
            ...current,
            status,
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const saveMcqSubmission = useCallback(
    (expId: ExperimentId, answers: Record<string, number>, score: number) => {
      setProgress((prev) => {
        const current = prev.experiments[expId];
        const draft: ExperimentProgress = {
          ...current,
          mcqAnswers: answers,
          mcqSubmitted: true,
          mcqScore: score,
          lastUpdated: new Date().toISOString(),
        };
        draft.status = computeStatus(expId, draft);
        return {
          ...prev,
          experiments: { ...prev.experiments, [expId]: draft },
        };
      });
    },
    []
  );

  const resetMcq = useCallback((expId: ExperimentId) => {
    setProgress((prev) => {
      const current = prev.experiments[expId];
      return {
        ...prev,
        experiments: {
          ...prev.experiments,
          [expId]: {
            ...current,
            mcqAnswers: {},
            mcqSubmitted: false,
            mcqScore: 0,
          },
        },
      };
    });
  }, []);

  const markExerciseComplete = useCallback((expId: ExperimentId, exerciseId: string) => {
    setProgress((prev) => {
      const current = prev.experiments[expId];
      const nextExercises = current.completedExercises.includes(exerciseId)
        ? current.completedExercises
        : [...current.completedExercises, exerciseId];
      const draft: ExperimentProgress = {
        ...current,
        completedExercises: nextExercises,
        lastUpdated: new Date().toISOString(),
      };
      draft.status = computeStatus(expId, draft);
      return {
        ...prev,
        experiments: { ...prev.experiments, [expId]: draft },
      };
    });
  }, []);

  const incrementSandboxRuns = useCallback(() => {
    setProgress((prev) => ({ ...prev, sandboxRuns: prev.sandboxRuns + 1 }));
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createDefaultState();
    setProgress(fresh);
  }, []);

  const completedCount = ([1, 2, 3, 4] as ExperimentId[]).filter(
    (id) => progress.experiments[id].status === 'Completed'
  ).length;

  const overallPercentage = Math.round(
    (([1, 2, 3, 4] as ExperimentId[]).reduce((acc, id) => {
      const exp = progress.experiments[id];
      const totalActs = EXPERIMENTS_DATA[id].activities.length;
      const actRatio = Math.min(1, exp.completedActivities.length / totalActs);
      const mcqRatio = exp.mcqSubmitted ? 1 : 0;
      const exRatio = Math.min(1, exp.completedExercises.length / 5);
      const expScore = exp.status === 'Completed' ? 1 : actRatio * 0.5 + mcqRatio * 0.25 + exRatio * 0.25;
      return acc + expScore;
    }, 0) /
      4) *
      100
  );

  return {
    progress,
    completedCount,
    pendingCount: 4 - completedCount,
    overallPercentage,
    updateProfile,
    markActivityComplete,
    setExperimentStatus,
    saveMcqSubmission,
    resetMcq,
    markExerciseComplete,
    incrementSandboxRuns,
    resetAllProgress,
  };
}
