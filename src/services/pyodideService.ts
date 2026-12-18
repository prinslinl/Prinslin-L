import * as XLSX from 'xlsx';
import { BUILT_IN_DATASETS, datasetToCsv, SAMPLE_TXT_CONTENT } from '../data/datasets';

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  images: string[];
  simulatedNotes: string[];
  executionTimeMs: number;
  errorMessage?: string;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackage: (packages: string | string[]) => Promise<void>;
  FS: {
    writeFile: (path: string, data: string | Uint8Array) => void;
    readdir: (path: string) => string[];
  };
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_VERSION = '0.27.2';
const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const PYODIDE_SCRIPT_URL = `${PYODIDE_INDEX_URL}pyodide.js`;

const SUPPORTED_PYODIDE_PACKAGES: Record<string, string> = {
  numpy: 'numpy',
  scipy: 'scipy',
  pandas: 'pandas',
  statsmodels: 'statsmodels',
  matplotlib: 'matplotlib',
  seaborn: 'seaborn',
  'scikit-learn': 'scikit-learn',
  sklearn: 'scikit-learn',
};

class PyodideRuntimeService {
  private pyodide: PyodideInstance | null = null;
  private status: RuntimeStatus = 'idle';
  private statusMessage = 'Python runtime not initialized yet';
  private initPromise: Promise<PyodideInstance> | null = null;
  private listeners = new Set<() => void>();
  private loadedPackages = new Set<string>();
  private extraFiles = new Map<string, string | Uint8Array>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  getState(): { status: RuntimeStatus; message: string; loadedPackages: string[] } {
    return {
      status: this.status,
      message: this.statusMessage,
      loadedPackages: Array.from(this.loadedPackages),
    };
  }

  private loadScript(): Promise<void> {
    if (window.loadPyodide) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${PYODIDE_SCRIPT_URL}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () =>
          reject(new Error('Failed to load Pyodide runtime script from CDN.'))
        );
        return;
      }
      const script = document.createElement('script');
      script.src = PYODIDE_SCRIPT_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () =>
        reject(
          new Error(
            'Unable to download Pyodide WebAssembly runtime. Please check internet connectivity and retry.'
          )
        );
      document.head.appendChild(script);
    });
  }

  private seedVirtualFiles(instance: PyodideInstance) {
    for (const ds of BUILT_IN_DATASETS) {
      const csv = datasetToCsv(ds);
      instance.FS.writeFile(`/home/pyodide/${ds.filename}`, csv);
    }
    instance.FS.writeFile('/home/pyodide/sample.txt', SAMPLE_TXT_CONTENT);

    // Generate genuine sample.xlsx using SheetJS
    try {
      const studentsDs = BUILT_IN_DATASETS.find((d) => d.id === 'students');
      if (studentsDs) {
        const ws = XLSX.utils.json_to_sheet(studentsDs.rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students');
        const xlsxBuffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
        instance.FS.writeFile('/home/pyodide/sample.xlsx', new Uint8Array(xlsxBuffer));
      }
    } catch {
      // Non-fatal if XLSX write fails
    }

    for (const [name, content] of this.extraFiles.entries()) {
      instance.FS.writeFile(`/home/pyodide/${name}`, content);
    }
  }

  syncFile(filename: string, content: string | Uint8Array) {
    this.extraFiles.set(filename, content);
    if (this.pyodide) {
      try {
        this.pyodide.FS.writeFile(`/home/pyodide/${filename}`, content);
      } catch {
        // ignore write errors before FS ready
      }
    }
  }

  async initialize(): Promise<PyodideInstance> {
    if (this.pyodide) return this.pyodide;
    if (this.initPromise) return this.initPromise;

    this.status = 'loading';
    this.statusMessage = 'Loading Python 3.12 WebAssembly core...';
    this.notify();

    this.initPromise = (async () => {
      try {
        await this.loadScript();
        if (!window.loadPyodide) {
          throw new Error('Pyodide loader did not attach to window.');
        }

        const instance = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });

        this.statusMessage = 'Loading NumPy, Pandas, SciPy, Matplotlib & Statsmodels...';
        this.notify();

        const corePackages = ['numpy', 'pandas', 'scipy', 'matplotlib', 'statsmodels', 'scikit-learn'];
        await instance.loadPackage(corePackages);
        corePackages.forEach((p) => this.loadedPackages.add(p));

        // Attempt optional micropip openpyxl for native pd.read_excel support
        try {
          await instance.loadPackage(['micropip']);
          await instance.runPythonAsync(`
import micropip
try:
    await micropip.install('openpyxl')
except Exception:
    pass
`);
          this.loadedPackages.add('openpyxl');
        } catch {
          // Optional: handled gracefully if offline
        }

        // Configure headless Matplotlib backend
        await instance.runPythonAsync(`
import matplotlib
matplotlib.use('Agg')
import warnings
warnings.filterwarnings('ignore')
`);

        this.seedVirtualFiles(instance);
        this.pyodide = instance;
        this.status = 'ready';
        this.statusMessage = 'Python 3.12 WASM Ready (NumPy, Pandas, SciPy, Matplotlib, Statsmodels)';
        this.notify();
        return instance;
      } catch (err) {
        this.status = 'error';
        this.statusMessage = err instanceof Error ? err.message : 'Failed to initialize Python runtime.';
        this.initPromise = null;
        this.notify();
        throw err;
      }
    })();

    return this.initPromise;
  }

  async runCode(rawCode: string): Promise<ExecutionResult> {
    const start = performance.now();
    const simulatedNotes: string[] = [];

    let instance: PyodideInstance;
    try {
      instance = await this.initialize();
    } catch (err) {
      return {
        success: false,
        stdout: '',
        stderr: '',
        images: [],
        simulatedNotes: [],
        executionTimeMs: Math.round(performance.now() - start),
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Python runtime failed to initialize. Please retry.',
      };
    }

    // Intercept Jupyter shell/pip commands cleanly so users see transparent distinction
    const lines = rawCode.split('\n');
    const pythonLines: string[] = [];
    const packagesToLoad: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('!pip install') || trimmed.startsWith('pip install')) {
        const pkgPart = trimmed.replace(/^!?pip\s+install\s+/, '').trim();
        const pkgs = pkgPart.split(/\s+/).filter((t) => t && !t.startsWith('-'));
        for (const pkg of pkgs) {
          const normalized = pkg.toLowerCase().split('==')[0].split('>=')[0];
          if (normalized === 'jupyter' || normalized === 'notebook') {
            simulatedNotes.push(
              `[Simulated Command] '!pip install ${pkg}' -> Jupyter Notebook is a host notebook interface and cannot be installed inside WebAssembly Python. Use this browser-based cell editor for interactive execution.`
            );
          } else if (SUPPORTED_PYODIDE_PACKAGES[normalized]) {
            packagesToLoad.push(SUPPORTED_PYODIDE_PACKAGES[normalized]);
            simulatedNotes.push(
              `[Simulated Pip / Real WASM Load] '!pip install ${pkg}' -> Resolved using Pyodide package '${SUPPORTED_PYODIDE_PACKAGES[normalized]}' in browser WebAssembly.`
            );
          } else {
            simulatedNotes.push(
              `[Simulated Pip] '!pip install ${pkg}' -> Package '${pkg}' is not bundled in the standard Pyodide core. If pure-Python, you can install via micropip.`
            );
          }
        }
        pythonLines.push(`# ${line}`);
      } else if (trimmed.startsWith('!') || trimmed.startsWith('%')) {
        simulatedNotes.push(
          `[Notebook Magic] Skipped host shell/magic directive '${trimmed}' in browser runtime.`
        );
        pythonLines.push(`# ${line}`);
      } else {
        pythonLines.push(line);
      }
    }

    if (packagesToLoad.length > 0) {
      const uniquePkgs = Array.from(new Set(packagesToLoad)).filter(
        (p) => !this.loadedPackages.has(p)
      );
      if (uniquePkgs.length > 0) {
        try {
          await instance.loadPackage(uniquePkgs);
          uniquePkgs.forEach((p) => this.loadedPackages.add(p));
        } catch {
          // Handled in Python execution if import fails
        }
      }
    }

    const stdoutChunks: string[] = [];
    const stderrChunks: string[] = [];

    instance.setStdout({
      batched: (msg: string) => stdoutChunks.push(msg),
    });
    instance.setStderr({
      batched: (msg: string) => stderrChunks.push(msg),
    });

    const cleanedCode = pythonLines.join('\n');

    try {
      // Clear any previous matplotlib figures
      await instance.runPythonAsync(`
try:
    import matplotlib.pyplot as plt
    plt.close('all')
except Exception:
    pass
`);

      // Execute user code
      await instance.runPythonAsync(cleanedCode);

      // Capture any Matplotlib figures created during execution
      const imagesRaw = await instance.runPythonAsync(`
import json
_lab_captured_imgs = []
try:
    import matplotlib.pyplot as plt
    import io, base64
    for fig_num in plt.get_fignums():
        fig = plt.figure(fig_num)
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=140, bbox_inches='tight', facecolor='white')
        buf.seek(0)
        b64 = base64.b64encode(buf.read()).decode('utf-8')
        _lab_captured_imgs.append('data:image/png;base64,' + b64)
    plt.close('all')
except Exception:
    pass
json.dumps(_lab_captured_imgs)
`);

      const images =
        typeof imagesRaw === 'string' ? (JSON.parse(imagesRaw) as string[]) : [];

      return {
        success: true,
        stdout: stdoutChunks.join('\n'),
        stderr: stderrChunks.join('\n'),
        images,
        simulatedNotes,
        executionTimeMs: Math.round(performance.now() - start),
      };
    } catch (err) {
      let msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('openpyxl')) {
        msg +=
          '\n\n[Lab Tip] Reading .xlsx directly in browser Python requires openpyxl. You can use the Dataset Explorer to upload/convert Excel files, or run pd.read_csv("sample.csv").';
      }
      return {
        success: false,
        stdout: stdoutChunks.join('\n'),
        stderr: stderrChunks.join('\n'),
        images: [],
        simulatedNotes,
        executionTimeMs: Math.round(performance.now() - start),
        errorMessage: msg,
      };
    }
  }
}

export const pyodideService = new PyodideRuntimeService();
