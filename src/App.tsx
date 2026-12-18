import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  ClipboardCheck,
  Database,
  FlaskConical,
  Home,
  Menu,
  Terminal,
  X,
} from 'lucide-react';
import { AssessmentModule } from './components/AssessmentModule';
import { DatasetExplorer } from './components/DatasetExplorer';
import { ExperimentWorkspace } from './components/ExperimentWorkspace';
import { HomeDashboard } from './components/HomeDashboard';
import { ProgressDashboard } from './components/ProgressDashboard';
import { PythonSandboxPage } from './components/PythonSandboxPage';
import { VisualizationStudio } from './components/VisualizationStudio';
import { BUILT_IN_DATASETS } from './data/datasets';
import { EXPERIMENTS_DATA } from './data/experimentsData';
import { useLabProgress } from './hooks/useLabProgress';
import { pyodideService } from './services/pyodideService';
import { Dataset, ExperimentId, NavSection } from './types/lab';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'experiments', label: 'List of Experiments', icon: FlaskConical },
  { id: 'editor', label: 'Python Code Editor', icon: Terminal },
  { id: 'datasets', label: 'Dataset Explorer', icon: Database },
  { id: 'visualizations', label: 'Data Visualization', icon: BarChart3 },
  { id: 'assessment', label: 'Practical Assessment', icon: ClipboardCheck },
  { id: 'progress', label: 'Student Progress', icon: Award },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [selectedExpId, setSelectedExpId] = useState<ExperimentId>(1);
  const [assessmentExpId, setAssessmentExpId] = useState<ExperimentId>(1);
  const [datasets, setDatasets] = useState<Dataset[]>(BUILT_IN_DATASETS);
  const [activeDatasetId, setActiveDatasetId] = useState<string>('iris');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emblemError, setEmblemError] = useState(false);
  const [runtimeState, setRuntimeState] = useState(pyodideService.getState());

  const {
    progress,
    completedCount,
    pendingCount,
    overallPercentage,
    updateProfile,
    markActivityComplete,
    setExperimentStatus,
    saveMcqSubmission,
    resetMcq,
    markExerciseComplete,
    incrementSandboxRuns,
    resetAllProgress,
  } = useLabProgress();

  useEffect(() => {
    const unsub = pyodideService.subscribe(() => {
      setRuntimeState(pyodideService.getState());
    });
    // Start warming up Pyodide in background so first code run is fast
    pyodideService.initialize().catch(() => {});
    return unsub;
  }, []);

  const handleOpenExperiment = (id: ExperimentId) => {
    setSelectedExpId(id);
    setActiveNav('experiments');
    setMobileMenuOpen(false);
  };

  const handleNavClick = (nav: NavSection) => {
    setActiveNav(nav);
    setMobileMenuOpen(false);
  };

  const handleAddDataset = (ds: Dataset) => {
    setDatasets((prev) => [...prev, ds]);
  };

  const sectionTitles: Record<NavSection, string> = {
    home: 'Home Dashboard',
    experiments: `Experiment ${EXPERIMENTS_DATA[selectedExpId].number} · ${EXPERIMENTS_DATA[selectedExpId].shortTitle}`,
    editor: 'Python Code Editor',
    datasets: 'Dataset Explorer',
    visualizations: 'Data Visualization Studio',
    assessment: 'Practical Assessment',
    progress: 'Student Progress',
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        {/* Brand Block */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
          {!emblemError ? (
            <img
              src="/src/assets/images/lab_emblem_cse_1797602291713.jpg"
              alt="CSE Data Science Lab Emblem"
              referrerPolicy="no-referrer"
              onError={() => setEmblemError(true)}
              className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 truncate font-display">
              FDS Virtual Lab
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              Dept. of CSE · II Year
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Laboratory Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Quick Experiment Links */}
          <div className="pt-5 px-3">
            <div className="text-[11px] font-semibold text-slate-400 mb-2">
              Experiments
            </div>
            <div className="space-y-1">
              {([1, 2, 3, 4] as ExperimentId[]).map((id) => {
                const exp = EXPERIMENTS_DATA[id];
                const prog = progress.experiments[id];
                const isSelected = activeNav === 'experiments' && selectedExpId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleOpenExperiment(id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-blue-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">
                      {exp.number}. {exp.shortTitle}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {prog.status === 'Completed' ? 'Done' : `${prog.completedActivities.length}/${exp.activities.length}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Footer Progress Snapshot */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">Lab Completion</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">
              {overallPercentage}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 transition-all"
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {runtimeState.status === 'ready'
              ? 'Python 3.12 Runtime Ready'
              : runtimeState.status === 'loading'
              ? 'Loading Python WASM...'
              : runtimeState.status === 'error'
              ? 'Python Runtime Offline'
              : 'Python Runtime Idle'}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="text-sm font-bold text-slate-900 font-display">
                FDS Virtual Lab
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium ${
                      active
                        ? 'bg-blue-700 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[264px] flex flex-col min-w-0">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-semibold text-slate-900 truncate">
              {sectionTitles[activeNav]}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleNavClick('experiments')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Experiments
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('datasets')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Datasets
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('visualizations')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Visualize
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('assessment')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Assessments
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('editor')}
            className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Python Sandbox
          </button>
        </header>

        {/* Active Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeNav === 'home' && (
            <HomeDashboard
              studentName={progress.profile.name}
              completedCount={completedCount}
              pendingCount={pendingCount}
              overallPercentage={overallPercentage}
              progressByExp={progress.experiments}
              onNavigate={handleNavClick}
              onOpenExperiment={handleOpenExperiment}
            />
          )}

          {activeNav === 'experiments' && (
            <ExperimentWorkspace
              expId={selectedExpId}
              onSelectExpId={setSelectedExpId}
              profile={progress.profile}
              progressByExp={progress.experiments}
              onUpdateProfile={updateProfile}
              onMarkActivityComplete={markActivityComplete}
              onToggleComplete={(id, done) =>
                setExperimentStatus(id, done ? 'Completed' : 'In Progress')
              }
              onSubmitMcq={saveMcqSubmission}
              onResetMcq={resetMcq}
              onCompleteExercise={markExerciseComplete}
              onNavigateDatasetExplorer={() => handleNavClick('datasets')}
            />
          )}

          {activeNav === 'editor' && (
            <PythonSandboxPage
              datasets={datasets}
              sandboxRuns={progress.sandboxRuns}
              onRunComplete={incrementSandboxRuns}
            />
          )}

          {activeNav === 'datasets' && (
            <DatasetExplorer
              datasets={datasets}
              activeDatasetId={activeDatasetId}
              onSelectDataset={setActiveDatasetId}
              onAddDataset={handleAddDataset}
              onOpenInVisualizer={() => handleNavClick('visualizations')}
            />
          )}

          {activeNav === 'visualizations' && (
            <VisualizationStudio
              datasets={datasets}
              activeDatasetId={activeDatasetId}
              onSelectDataset={setActiveDatasetId}
            />
          )}

          {activeNav === 'assessment' && (
            <AssessmentModule
              selectedExpId={assessmentExpId}
              onSelectExpId={setAssessmentExpId}
              progressByExp={progress.experiments}
              onSubmitMcq={saveMcqSubmission}
              onResetMcq={resetMcq}
              onCompleteExercise={markExerciseComplete}
            />
          )}

          {activeNav === 'progress' && (
            <ProgressDashboard
              progress={progress}
              completedCount={completedCount}
              overallPercentage={overallPercentage}
              onUpdateProfile={updateProfile}
              onOpenExperiment={handleOpenExperiment}
              onResetAll={resetAllProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}
