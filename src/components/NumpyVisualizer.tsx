import React, { useMemo, useState } from 'react';

type VisualMode = 'slicing' | 'boolean' | 'reshape' | 'transpose';

const BASE_ARRAY = [10, 20, 30, 40, 50, 60];

export const NumpyVisualizer: React.FC = () => {
  const [mode, setMode] = useState<VisualMode>('slicing');
  const [sliceStart, setSliceStart] = useState(1);
  const [sliceEnd, setSliceEnd] = useState(4);
  const [threshold, setThreshold] = useState(30);
  const [reshapeRows, setReshapeRows] = useState<2 | 3>(2);

  const outputPreview = useMemo(() => {
    if (mode === 'slicing') {
      const sliced = BASE_ARRAY.slice(sliceStart, sliceEnd);
      return {
        expression: `arr[${sliceStart}:${sliceEnd}]`,
        result: `[${sliced.join(', ')}]`,
        shape: `(${sliced.length},)`,
      };
    }
    if (mode === 'boolean') {
      const filtered = BASE_ARRAY.filter((v) => v > threshold);
      return {
        expression: `arr[arr > ${threshold}]`,
        result: `[${filtered.join(', ')}]`,
        shape: `(${filtered.length},)`,
      };
    }
    if (mode === 'reshape') {
      const cols = reshapeRows === 2 ? 3 : 2;
      return {
        expression: `arr.reshape(${reshapeRows}, ${cols})`,
        result: `Shape (${reshapeRows}, ${cols})`,
        shape: `(${reshapeRows}, ${cols})`,
      };
    }
    return {
      expression: 'arr.reshape(2, 3).transpose()',
      result: 'Swaps rows and columns: (2, 3) -> (3, 2)',
      shape: '(3, 2)',
    };
  }, [mode, sliceStart, sliceEnd, threshold, reshapeRows]);

  const matrix2x3 = [
    [10, 20, 30],
    [40, 50, 60],
  ];

  const matrix3x2 = [
    [10, 20],
    [30, 40],
    [50, 60],
  ];

  const transposed = [
    [10, 40],
    [20, 50],
    [30, 60],
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Interactive NumPy Array Visual Simulator
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Inspect how memory indices, Boolean masks, reshape(), and transpose() select or reorganize ndarray elements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'slicing', label: '1D Slicing' },
              { id: 'boolean', label: 'Boolean Mask' },
              { id: 'reshape', label: 'Reshape' },
              { id: 'transpose', label: 'Transpose' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      {mode === 'slicing' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
          <div>
            <label className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
              <span>Start Index</span>
              <span className="font-mono tabular-nums text-blue-700">{sliceStart}</span>
            </label>
            <input
              type="range"
              min={0}
              max={5}
              value={sliceStart}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSliceStart(v);
                if (v > sliceEnd) setSliceEnd(v);
              }}
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <label className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
              <span>Stop Index (Exclusive)</span>
              <span className="font-mono tabular-nums text-blue-700">{sliceEnd}</span>
            </label>
            <input
              type="range"
              min={0}
              max={6}
              value={sliceEnd}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSliceEnd(v);
                if (v < sliceStart) setSliceStart(v);
              }}
              className="w-full accent-blue-600"
            />
          </div>
        </div>
      )}

      {mode === 'boolean' && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
          <label className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
            <span>Condition Threshold (arr &gt; {threshold})</span>
            <span className="font-mono tabular-nums text-blue-700">{threshold}</span>
          </label>
          <input
            type="range"
            min={0}
            max={60}
            step={10}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      )}

      {mode === 'reshape' && (
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
          <span className="text-xs font-medium text-slate-700">Target Shape:</span>
          <button
            type="button"
            onClick={() => setReshapeRows(2)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border ${
              reshapeRows === 2
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            (2, 3)
          </button>
          <button
            type="button"
            onClick={() => setReshapeRows(3)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border ${
              reshapeRows === 3
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            (3, 2)
          </button>
        </div>
      )}

      {/* Visual Cells */}
      {(mode === 'slicing' || mode === 'boolean') && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {BASE_ARRAY.map((val, idx) => {
            const selected =
              mode === 'slicing' ? idx >= sliceStart && idx < sliceEnd : val > threshold;
            return (
              <div
                key={idx}
                className={`rounded-lg border p-3 text-center transition-colors ${
                  selected
                    ? 'bg-blue-600 border-blue-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-[11px] font-mono opacity-80">idx [{idx}]</div>
                <div className="text-lg font-mono font-semibold tabular-nums mt-0.5">{val}</div>
                <div className="text-[11px] font-medium mt-1">
                  {selected ? 'Selected' : 'Excluded'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mode === 'reshape' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">Original 1D Array (6,)</div>
            <div className="grid grid-cols-6 gap-1.5">
              {BASE_ARRAY.map((val, idx) => (
                <div
                  key={idx}
                  className="rounded border border-slate-200 bg-slate-50 py-2.5 text-center font-mono text-sm font-semibold text-slate-800 tabular-nums"
                >
                  {val}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">
              Reshaped 2D Matrix ({reshapeRows}, {reshapeRows === 2 ? 3 : 2})
            </div>
            <div className="space-y-1.5">
              {(reshapeRows === 2 ? matrix2x3 : matrix3x2).map((row, rIdx) => (
                <div
                  key={rIdx}
                  className={`grid gap-1.5 ${reshapeRows === 2 ? 'grid-cols-3' : 'grid-cols-2'}`}
                >
                  {row.map((cell, cIdx) => (
                    <div
                      key={cIdx}
                      className="rounded border border-blue-200 bg-blue-50 py-2 text-center font-mono text-sm font-semibold text-blue-900 tabular-nums"
                    >
                      {cell}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === 'transpose' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">Original Matrix (2, 3)</div>
            <div className="space-y-1.5">
              {matrix2x3.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-3 gap-1.5">
                  {row.map((cell, cIdx) => (
                    <div
                      key={cIdx}
                      className="rounded border border-slate-200 bg-slate-50 py-2 text-center font-mono text-sm font-semibold text-slate-800 tabular-nums"
                    >
                      {cell}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">Transposed Matrix (3, 2)</div>
            <div className="space-y-1.5">
              {transposed.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-2 gap-1.5">
                  {row.map((cell, cIdx) => (
                    <div
                      key={cIdx}
                      className="rounded border border-blue-200 bg-blue-50 py-2 text-center font-mono text-sm font-semibold text-blue-900 tabular-nums"
                    >
                      {cell}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-900 text-slate-100 px-4 py-2.5 text-xs font-mono">
        <span>
          <span className="text-slate-400">Expression: </span>
          <span className="text-sky-300">{outputPreview.expression}</span>
        </span>
        <span>
          <span className="text-slate-400">Output: </span>
          <span className="text-emerald-300">{outputPreview.result}</span>
          <span className="text-slate-500 mx-2">|</span>
          <span className="text-slate-400">shape={outputPreview.shape}</span>
        </span>
      </div>
    </div>
  );
};
