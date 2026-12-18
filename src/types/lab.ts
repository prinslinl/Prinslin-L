export type NavSection =
  | 'home'
  | 'experiments'
  | 'editor'
  | 'datasets'
  | 'visualizations'
  | 'assessment'
  | 'progress';

export type ExperimentId = 1 | 2 | 3 | 4;

export type ExperimentStatus = 'Not Started' | 'In Progress' | 'Completed';

export type DatasetValue = string | number | boolean | null;

export interface DatasetRow {
  [key: string]: DatasetValue;
}

export interface Dataset {
  id: string;
  name: string;
  filename: string;
  description: string;
  source: 'built-in' | 'uploaded';
  columns: string[];
  rows: DatasetRow[];
}

export interface ColumnProfile {
  name: string;
  type: 'numeric' | 'categorical' | 'boolean';
  nonNullCount: number;
  missingCount: number;
  uniqueCount: number;
  mean?: number;
  std?: number;
  min?: number;
  q25?: number;
  median?: number;
  q75?: number;
  max?: number;
  sampleValues: string[];
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface CodingExercise {
  id: string;
  title: string;
  prompt: string;
  starterCode: string;
  solutionCode: string;
  expectedHints: string[];
  validationPatterns: string[];
}

export interface VivaQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface ExperimentActivity {
  id: string;
  number: number;
  title: string;
  description: string;
  code: string;
  expectedOutput: string;
  packageTag?: string;
  note?: string;
}

export interface ExperimentModuleData {
  id: ExperimentId;
  number: string;
  title: string;
  shortTitle: string;
  aim: string;
  softwareRequirements: string[];
  introduction: string;
  theory: {
    heading: string;
    points: string[];
  }[];
  installCommands?: string[];
  activities: ExperimentActivity[];
  learningOutcomes: string[];
  defaultReportProgram: string;
  defaultReportOutput: string;
  defaultReportResult: string;
}

export interface ExperimentProgress {
  status: ExperimentStatus;
  completedActivities: string[];
  mcqAnswers: Record<string, number>;
  mcqSubmitted: boolean;
  mcqScore: number;
  completedExercises: string[];
  lastProgram: string;
  lastOutput: string;
  lastUpdated: string | null;
}

export interface StudentProfile {
  name: string;
  registerNumber: string;
  department: string;
  semester: string;
}

export interface LabProgressState {
  profile: StudentProfile;
  experiments: Record<ExperimentId, ExperimentProgress>;
  sandboxRuns: number;
}
