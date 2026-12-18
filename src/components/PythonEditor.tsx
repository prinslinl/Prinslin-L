import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { ExecutionResult, pyodideService, RuntimeStatus } from '../services/pyodideService';

interface PythonEditorProps {
  title?: string;
  initialCode: string;
  expectedOutput?: string;
  note?: string;
  minHeight?: number;
  onRunSuccess?: (code: string, result: ExecutionResult) => void;
  onCodeChange?: (code: string) => void;
}

const PYTHON_KEYWORDS = new Set([
  'import', 'from', 'as', 'def', 'return', 'if', 'elif', 'else', 'for', 'while',
  'in', 'not', 'and', 'or', 'try', 'except', 'finally', 'with', 'class', 'pass',
  'break', 'continue', 'True', 'False', 'None', 'lambda', 'raise', 'assert', 'is',
]);

const PYTHON_BUILTINS = new Set([
  'print', 'len', 'range', 'round', 'type', 'list', 'dict', 'set', 'tuple',
  'int', 'float', 'str', 'bool', 'sum', 'min', 'max', 'abs', 'sorted', 'enumerate', 'zip',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightPythonLine(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith('!') || trimmed.startsWith('%')) {
    return `<span class="text-amber-300 italic">${escapeHtml(line)}</span>`;
  }

  let out = '';
  let i = 0;
  while (i < line.length) {
    const ch = line[i];

    // Comment
    if (ch === '#') {
      out += `<span class="text-slate-500 italic">${escapeHtml(line.slice(i))}</span>`;
      break;
    }

    // String literals
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      out += `<span class="text-emerald-300">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // Identifiers & keywords
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (PYTHON_KEYWORDS.has(word)) {
        out += `<span class="text-sky-400 font-medium">${word}</span>`;
      } else if (PYTHON_BUILTINS.has(word)) {
        out += `<span class="text-amber-200">${word}</span>`;
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9._]/.test(line[j])) j++;
      out += `<span class="text-orange-300">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    out += escapeHtml(ch);
    i++;
  }
  return out || ' ';
}

export const PythonEditor: React.FC<PythonEditorProps> = ({
  title = 'Python Cell',
  initialCode,
  expectedOutput,
  note,
  minHeight = 200,
  onRunSuccess,
  onCodeChange,
}) => {
  const [code, setCode] = useState(initialCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showExpected, setShowExpected] = useState(false);
  const [runtimeState, setRuntimeState] = useState(pyodideService.getState());

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    setCode(initialCode);
    setResult(null);
  }, [initialCode]);

  useEffect(() => {
    return pyodideService.subscribe(() => {
      setRuntimeState(pyodideService.getState());
    });
  }, []);

  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code]);

  const highlightedHtml = useMemo(() => {
    return code.split('\n').map(highlightPythonLine).join('\n');
  }, [code]);

  const syncScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleChange = (val: string) => {
    setCode(val);
    onCodeChange?.(val);
  };

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    try {
      const res = await pyodideService.runCode(code);
      setResult(res);
      if (res.success && onRunSuccess) {
        onRunSuccess(code, res);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.substring(0, start) + '    ' + code.substring(end);
      handleChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 4;
          textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleReset = () => {
    setCode(initialCode);
    setResult(null);
    onCodeChange?.(initialCode);
  };

  const handleClearOutput = () => {
    setResult(null);
  };

  const statusBadgeText: Record<RuntimeStatus, string> = {
    idle: 'Python 3.12 Runtime (Loads on Run)',
    loading: runtimeState.message,
    ready: 'Python 3.12 WASM Ready',
    error: 'Runtime Load Error',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 text-slate-100 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <Terminal className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-xs font-medium text-slate-100 truncate">{title}</span>
          <span className="hidden sm:inline text-slate-600" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
            {statusBadgeText[runtimeState.status]}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {expectedOutput && (
            <button
              type="button"
              onClick={() => setShowExpected((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {showExpected ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showExpected ? 'Hide Expected' : 'Expected Output'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            title="Reset Code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleClearOutput}
            disabled={!result}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            title="Clear Output"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {running ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{running ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {note && (
        <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 text-xs text-blue-900">
          <span className="font-semibold">Environment Note: </span>
          {note}
        </div>
      )}

      {/* Dark Code Editor Area */}
      <div className="relative flex bg-[#0F172A] text-slate-100 font-mono text-[13px] leading-[1.6]">
        {/* Line Numbers */}
        <div
          aria-hidden="true"
          className="select-none py-3.5 px-3 text-right text-slate-500 bg-[#0B1120] border-r border-slate-800/80 tabular-nums shrink-0 min-w-[44px]"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx} className="leading-[1.6]">
              {idx + 1}
            </div>
          ))}
        </div>

        {/* Highlight + Editable Textarea */}
        <div className="relative flex-1 overflow-hidden" style={{ minHeight: `${minHeight}px` }}>
          <pre
            ref={highlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 p-3.5 overflow-auto whitespace-pre font-mono text-[13px] leading-[1.6] text-slate-100"
            dangerouslySetInnerHTML={{ __html: highlightedHtml + '\n' }}
          />
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => handleChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={title}
            className="relative z-10 w-full h-full min-h-[inherit] resize-y bg-transparent p-3.5 font-mono text-[13px] leading-[1.6] text-transparent caret-sky-300 focus:outline-none whitespace-pre overflow-auto"
            style={{ minHeight: `${minHeight}px` }}
          />
        </div>
      </div>

      {/* Shortcut Footer inside Editor */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#0B1120] border-t border-slate-800 text-[11px] text-slate-400">
        <span>Editable Python 3.12 · Press Ctrl+Enter (or Cmd+Enter) to execute</span>
        <span className="tabular-nums">{lineCount} lines</span>
      </div>

      {/* Expected Output Comparison Drawer */}
      {showExpected && expectedOutput && (
        <div className="border-t border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold text-slate-700 mb-1.5">
            Expected Reference Output
          </div>
          <pre className="font-mono text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
            {expectedOutput}
          </pre>
        </div>
      )}

      {/* Runtime Error Retry Banner */}
      {runtimeState.status === 'error' && (
        <div className="border-t border-red-200 bg-red-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-red-800">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{runtimeState.message}</span>
          </div>
          <button
            type="button"
            onClick={() => pyodideService.initialize().catch(() => {})}
            className="px-3 py-1.5 rounded-md bg-red-700 text-white text-xs font-medium hover:bg-red-800 whitespace-nowrap"
          >
            Retry Runtime
          </button>
        </div>
      )}

      {/* Output Area */}
      {result && (
        <div className="border-t border-slate-200 bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {result.success ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Execution Completed</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="text-red-700">Execution Failed</span>
                </>
              )}
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="text-slate-500 font-normal tabular-nums">
                {result.executionTimeMs} ms
              </span>
            </div>
          </div>

          {result.simulatedNotes.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-1">
              {result.simulatedNotes.map((msg, idx) => (
                <div key={idx} className="text-xs text-amber-900 font-mono">
                  {msg}
                </div>
              ))}
            </div>
          )}

          {result.stdout && (
            <div>
              <div className="text-[11px] font-medium text-slate-500 mb-1">Standard Output</div>
              <pre className="font-mono text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {result.stdout}
              </pre>
            </div>
          )}

          {!result.stdout && result.success && result.images.length === 0 && (
            <div className="text-xs text-slate-500 italic">
              Program ran cleanly with no text output printed to stdout.
            </div>
          )}

          {result.stderr && (
            <div>
              <div className="text-[11px] font-medium text-amber-700 mb-1">Standard Error</div>
              <pre className="font-mono text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {result.stderr}
              </pre>
            </div>
          )}

          {result.errorMessage && (
            <div>
              <div className="text-[11px] font-medium text-red-700 mb-1">Python Error Traceback</div>
              <pre className="font-mono text-xs text-red-900 bg-red-50 border border-red-200 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {result.errorMessage}
              </pre>
            </div>
          )}

          {result.images.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-slate-500">
                Generated Matplotlib Figure{result.images.length > 1 ? 's' : ''}
              </div>
              <div className="grid grid-cols-1 gap-3">
                {result.images.map((src, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-white p-3 flex flex-col items-start gap-2"
                  >
                    <img
                      src={src}
                      alt={`Python Matplotlib Output ${idx + 1}`}
                      className="max-w-full h-auto rounded border border-slate-100"
                    />
                    <a
                      href={src}
                      download={`matplotlib_plot_${idx + 1}.png`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Plot PNG</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
