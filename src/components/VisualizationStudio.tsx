import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { Dataset } from '../types/lab';
import { ChartRenderer, ChartType } from './Charts';

interface VisualizationStudioProps {
  datasets: Dataset[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
}

const CHART_OPTIONS: Array<{ id: ChartType; label: string }> = [
  { id: 'bar', label: 'Bar Chart' },
  { id: 'line', label: 'Line Chart' },
  { id: 'histogram', label: 'Histogram' },
  { id: 'scatter', label: 'Scatter Plot' },
  { id: 'boxplot', label: 'Box Plot' },
  { id: 'pie', label: 'Pie Chart' },
  { id: 'heatmap', label: 'Heatmap' },
];

export const VisualizationStudio: React.FC<VisualizationStudioProps> = ({
  datasets,
  activeDatasetId,
  onSelectDataset,
}) => {
  const dataset = useMemo(
    () => datasets.find((d) => d.id === activeDatasetId) || datasets[0],
    [datasets, activeDatasetId]
  );

  const numericCols = useMemo(
    () =>
      dataset.columns.filter((col) =>
        dataset.rows.some((r) => typeof r[col] === 'number')
      ),
    [dataset]
  );

  const categoricalCols = useMemo(
    () =>
      dataset.columns.filter((col) =>
        dataset.rows.some((r) => typeof r[col] === 'string')
      ),
    [dataset]
  );

  const [chartType, setChartType] = useState<ChartType>('scatter');
  const [xColumn, setXColumn] = useState<string>(dataset.columns[0] || '');
  const [yColumn, setYColumn] = useState<string>(numericCols[1] || numericCols[0] || '');
  const [groupColumn, setGroupColumn] = useState<string>(categoricalCols[0] || '');
  const [bins, setBins] = useState<number>(12);

  useEffect(() => {
    if (dataset.id === 'iris') {
      setXColumn('petal_length');
      setYColumn('petal_width');
      setGroupColumn('species');
    } else {
      setXColumn(categoricalCols[0] || dataset.columns[0] || '');
      setYColumn(numericCols[0] || dataset.columns[1] || dataset.columns[0] || '');
      setGroupColumn(categoricalCols[0] || '');
    }
  }, [dataset.id, dataset.columns, numericCols, categoricalCols]);

  const handleChartSwitch = (nextType: ChartType) => {
    setChartType(nextType);
    if (dataset.id === 'iris') {
      if (nextType === 'bar' || nextType === 'pie' || nextType === 'boxplot') {
        setXColumn('species');
        setYColumn('petal_length');
      } else if (nextType === 'histogram') {
        setXColumn('petal_length');
      } else if (nextType === 'scatter') {
        setXColumn('petal_length');
        setYColumn('petal_width');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Data Visualization Studio</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Select a dataset, axes, and chart type to dynamically generate publication-grade statistical charts and export PNG or SVG graphics.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
          <BarChart3 className="w-4 h-4 text-blue-700" />
          <span>7 Interactive Chart Engines</span>
        </div>
      </div>

      {/* Controls Deck */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
          {CHART_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChartSwitch(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                chartType === opt.id
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Dataset
            </label>
            <select
              value={dataset.id}
              onChange={(e) => onSelectDataset(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            >
              {datasets.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.name} ({ds.rows.length} rows)
                </option>
              ))}
            </select>
          </div>

          {chartType !== 'heatmap' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                {chartType === 'histogram' ? 'Target Numeric Column' : 'X-Axis Column'}
              </label>
              <select
                value={xColumn}
                onChange={(e) => setXColumn(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
              >
                {(chartType === 'histogram' ? numericCols : dataset.columns).map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          )}

          {chartType !== 'histogram' && chartType !== 'pie' && chartType !== 'heatmap' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Y-Axis Column
              </label>
              <select
                value={yColumn}
                onChange={(e) => setYColumn(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
              >
                {(numericCols.length > 0 ? numericCols : dataset.columns).map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          )}

          {chartType === 'scatter' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Color Group Column
              </label>
              <select
                value={groupColumn}
                onChange={(e) => setGroupColumn(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="">None (Single Series)</option>
                {dataset.columns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          )}

          {chartType === 'histogram' && (
            <div>
              <label className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
                <span>Bin Count</span>
                <span className="font-mono tabular-nums text-blue-700">{bins}</span>
              </label>
              <input
                type="range"
                min={5}
                max={25}
                value={bins}
                onChange={(e) => setBins(Number(e.target.value))}
                className="w-full accent-blue-700 mt-1.5"
              />
            </div>
          )}
        </div>
      </div>

      {/* Rendered Chart */}
      <ChartRenderer
        dataset={dataset}
        chartType={chartType}
        xColumn={xColumn}
        yColumn={yColumn}
        groupColumn={groupColumn || undefined}
        bins={bins}
      />
    </div>
  );
};
