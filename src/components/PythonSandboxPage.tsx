import React, { useState } from 'react';
import { FileSpreadsheet, Terminal } from 'lucide-react';
import { Dataset } from '../types/lab';
import { PythonEditor } from './PythonEditor';

interface PythonSandboxPageProps {
  datasets: Dataset[];
  sandboxRuns: number;
  onRunComplete: () => void;
}

const TEMPLATES: Array<{ id: string; label: string; code: string }> = [
  {
    id: 'iris_eda',
    label: 'Iris Analytics & Plot',
    code: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("iris.csv")
print("Dataset Shape:", df.shape)
print("\\nSpecies Averages:\\n", df.groupby("species").mean(numeric_only=True).round(2))

fig, ax = plt.subplots(figsize=(6.5, 4))
for sp, grp in df.groupby("species"):
    ax.scatter(grp["petal_length"], grp["petal_width"], label=sp, alpha=0.8)
ax.set_title("Iris Petal Length vs Width")
ax.set_xlabel("Petal Length (cm)")
ax.set_ylabel("Petal Width (cm)")
ax.legend()
plt.tight_layout()`,
  },
  {
    id: 'numpy_ops',
    label: 'NumPy Matrix Ops',
    code: `import numpy as np

A = np.array([[2, 4, 6], [1, 3, 5]])
print("Matrix A:\\n", A)
print("Shape:", A.shape, "Sum:", np.sum(A), "Mean:", np.mean(A))
print("Elements > 3:", A[A > 3])
print("Reshaped (3x2):\\n", A.reshape(3, 2))`,
  },
  {
    id: 'scipy_statsmodels',
    label: 'SciPy & Statsmodels OLS',
    code: `import numpy as np
from scipy import stats
import statsmodels.api as sm

x = np.array([1, 2, 3, 4, 5, 6])
y = np.array([2.4, 4.1, 6.3, 8.0, 10.2, 12.1])

r, p_val = stats.pearsonr(x, y)
print(f"Pearson r = {r:.4f}, p-value = {p_val:.6f}")

model = sm.OLS(y, sm.add_constant(x)).fit()
print("OLS Params (Intercept, Slope):", np.round(model.params, 4))
print("R-squared:", round(model.rsquared, 4))`,
  },
  {
    id: 'pandas_clean',
    label: 'Pandas Missing Values',
    code: `import pandas as pd

df = pd.read_csv("students_missing.csv")
print("Missing Values:\\n", df.isnull().sum())
df["Python"] = df["Python"].fillna(df["Python"].mean())
df["Statistics"] = df["Statistics"].fillna(df["Statistics"].median())
df["Grade"] = df["Grade"].fillna("B")
print("\\nCleaned Data:\\n", df)`,
  },
];

export const PythonSandboxPage: React.FC<PythonSandboxPageProps> = ({
  datasets,
  sandboxRuns,
  onRunComplete,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Interactive Python Code Editor
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Browser-based Python 3.12 WebAssembly environment with NumPy, Pandas, SciPy, Statsmodels, and Matplotlib support.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums shrink-0">
          <Terminal className="w-4 h-4 text-blue-700" />
          <span>{sandboxRuns} executions recorded</span>
        </div>
      </div>

      {/* Starter Template Selector & Filesystem Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedTemplate.id === tpl.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <PythonEditor
            title={`Python Sandbox · ${selectedTemplate.label}`}
            initialCode={selectedTemplate.code}
            minHeight={290}
            onRunSuccess={() => onRunComplete()}
          />
        </div>

        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <FileSpreadsheet className="w-4 h-4 text-blue-700" />
            <span>Available Files in Working Directory</span>
          </div>
          <p className="text-xs text-slate-600">
            Load any file below directly using <code className="font-mono text-blue-700">pd.read_csv(...)</code>:
          </p>
          <ul className="space-y-1.5 text-xs font-mono text-slate-700">
            {datasets.map((ds) => {
              const csvName = ds.filename.replace(/\.(xlsx|xls)$/i, '.csv');
              return (
                <li
                  key={ds.id}
                  className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200 truncate"
                  title={csvName}
                >
                  {csvName}
                </li>
              );
            })}
            <li className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200">
              sample.txt (tab-delimited)
            </li>
            <li className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200">
              sample.xlsx
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
