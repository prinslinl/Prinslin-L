import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowUpDown,
  Download,
  FileSpreadsheet,
  Filter,
  Search,
  Upload,
} from 'lucide-react';
import { datasetToCsv } from '../data/datasets';
import { pyodideService } from '../services/pyodideService';
import { Dataset } from '../types/lab';
import { parseUploadedFile, profileDataset } from '../utils/dataStats';

interface DatasetExplorerProps {
  datasets: Dataset[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
  onAddDataset: (ds: Dataset) => void;
  onOpenInVisualizer?: () => void;
}

export const DatasetExplorer: React.FC<DatasetExplorerProps> = ({
  datasets,
  activeDatasetId,
  onSelectDataset,
  onAddDataset,
  onOpenInVisualizer,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCol, setFilterCol] = useState<string>('ALL');
  const [filterVal, setFilterVal] = useState<string>('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<'preview' | 'schema' | 'stats'>('preview');

  const pageSize = 15;

  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === activeDatasetId) || datasets[0],
    [datasets, activeDatasetId]
  );

  const profiles = useMemo(() => profileDataset(activeDataset), [activeDataset]);

  const numericProfiles = useMemo(
    () => profiles.filter((p) => p.type === 'numeric'),
    [profiles]
  );

  const totalMissing = useMemo(
    () => profiles.reduce((acc, p) => acc + p.missingCount, 0),
    [profiles]
  );

  const filteredAndSortedRows = useMemo(() => {
    let rows = activeDataset.rows;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      rows = rows.filter((row) =>
        activeDataset.columns.some((col) =>
          String(row[col] ?? '')
            .toLowerCase()
            .includes(q)
        )
      );
    }

    if (filterCol !== 'ALL' && filterVal.trim()) {
      const fv = filterVal.toLowerCase();
      rows = rows.filter((row) =>
        String(row[filterCol] ?? '')
          .toLowerCase()
          .includes(fv)
      );
    }

    if (sortCol) {
      rows = [...rows].sort((a, b) => {
        const va = a[sortCol];
        const vb = b[sortCol];
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        if (typeof va === 'number' && typeof vb === 'number') {
          return sortDir === 'asc' ? va - vb : vb - va;
        }
        return sortDir === 'asc'
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
    }

    return rows;
  }, [activeDataset, searchQuery, filterCol, filterVal, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredAndSortedRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const ds = await parseUploadedFile(file);
      // Sync CSV representation into Pyodide virtual FS so Python code can read it
      const csvFilename = ds.filename.replace(/\.(xlsx|xls)$/i, '.csv');
      pyodideService.syncFile(ds.filename, datasetToCsv(ds));
      if (csvFilename !== ds.filename) {
        pyodideService.syncFile(csvFilename, datasetToCsv(ds));
      }
      onAddDataset(ds);
      onSelectDataset(ds.id);
      setPage(1);
      setSortCol(null);
      setSearchQuery('');
      setFilterCol('ALL');
      setFilterVal('');
      setUploadSuccess(
        `Loaded "${ds.filename}" (${ds.rows.length} rows). Synced to Python runtime as pd.read_csv("${csvFilename}").`
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to parse file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadProcessed = () => {
    const processed: Dataset = {
      ...activeDataset,
      rows: filteredAndSortedRows,
    };
    const csv = datasetToCsv(processed);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `processed_${activeDataset.filename.replace(/\.[^.]+$/, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Upload Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900">Dataset Explorer</h2>
          <p className="text-sm text-slate-600">
            Inspect built-in datasets or upload CSV and Excel (.xlsx/.xls) files for summary analytics, filtering, and Python integration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt,.tsv,.xlsx,.xls"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>Upload CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadProcessed}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Processed CSV</span>
          </button>
          {onOpenInVisualizer && (
            <button
              type="button"
              onClick={onOpenInVisualizer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-blue-200 bg-blue-50 text-xs font-medium text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Visualize Dataset</span>
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {uploadError}
        </div>
      )}
      {uploadSuccess && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          {uploadSuccess}
        </div>
      )}

      {/* Dataset Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {datasets.map((ds) => (
          <button
            key={ds.id}
            type="button"
            onClick={() => {
              onSelectDataset(ds.id);
              setPage(1);
              setSortCol(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              ds.id === activeDataset.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{ds.name}</span>
          </button>
        ))}
      </div>

      {/* Dataset KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Rows</div>
          <div className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {activeDataset.rows.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Showing {filteredAndSortedRows.length} filtered
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Columns</div>
          <div className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {activeDataset.columns.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {numericProfiles.length} numeric features
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Missing Values</div>
          <div className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {totalMissing}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {totalMissing === 0 ? 'Complete dataset' : 'Detected null cells'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Python Filename</div>
          <div className="text-sm font-mono font-semibold text-blue-700 truncate mt-2">
            {activeDataset.filename}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {activeDataset.source === 'built-in' ? 'Preloaded in lab FS' : 'Synced to lab FS'}
          </div>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: 'preview', label: 'Data Table' },
              { id: 'schema', label: 'Columns & Missing' },
              { id: 'stats', label: 'Statistical Summary' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">{activeDataset.description}</p>
      </div>

      {/* TAB 1: DATA TABLE */}
      {activeTab === 'preview' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search across all columns..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={filterCol}
                onChange={(e) => {
                  setFilterCol(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">Filter Column: All</option>
                {activeDataset.columns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {filterCol !== 'ALL' && (
                <input
                  type="text"
                  value={filterVal}
                  onChange={(e) => {
                    setFilterVal(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Match ${filterCol}...`}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 w-36"
                />
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-2.5 px-3 w-12 text-slate-400 tabular-nums">#</th>
                  {activeDataset.columns.map((col) => (
                    <th key={col} className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort(col)}
                        className="inline-flex items-center gap-1.5 hover:text-blue-700"
                      >
                        <span>{col}</span>
                        {sortCol === col ? (
                          <ArrowDownUp className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {pagedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeDataset.columns.length + 1}
                      className="py-8 text-center text-slate-500"
                    >
                      No records match your current search or filter.
                    </td>
                  </tr>
                ) : (
                  pagedRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 text-slate-400 font-mono tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      {activeDataset.columns.map((col) => {
                        const val = row[col];
                        const isNull = val === null || val === undefined || val === '';
                        const isNum = typeof val === 'number';
                        return (
                          <td
                            key={col}
                            className={`py-2.5 px-3 whitespace-nowrap ${
                              isNull
                                ? 'text-red-600 italic'
                                : isNum
                                ? 'font-mono tabular-nums text-slate-800'
                                : 'text-slate-800'
                            }`}
                          >
                            {isNull ? 'NaN' : String(val)}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="tabular-nums">
              Page {safePage} of {totalPages} · {filteredAndSortedRows.length} matching records
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHEMA & MISSING */}
      {activeTab === 'schema' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th className="py-3 px-4">Column Name</th>
                <th className="py-3 px-4">Data Type</th>
                <th className="py-3 px-4 text-right">Non-Null</th>
                <th className="py-3 px-4 text-right">Missing</th>
                <th className="py-3 px-4 text-right">Unique</th>
                <th className="py-3 px-4">Sample Values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {profiles.map((p) => (
                <tr key={p.name} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">{p.name}</td>
                  <td className="py-3 px-4 text-slate-700">
                    {p.type === 'numeric' ? 'float64 / int64' : 'object (string)'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {p.nonNullCount}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono tabular-nums ${
                      p.missingCount > 0 ? 'text-red-700 font-semibold' : 'text-emerald-700'
                    }`}
                  >
                    {p.missingCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {p.uniqueCount}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono">
                    {p.sampleValues.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: STATISTICAL SUMMARY */}
      {activeTab === 'stats' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          {numericProfiles.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              This dataset has no numeric columns to compute descriptive statistics.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3 px-4">Feature</th>
                  <th className="py-3 px-4 text-right">Count</th>
                  <th className="py-3 px-4 text-right">Mean</th>
                  <th className="py-3 px-4 text-right">Std Dev</th>
                  <th className="py-3 px-4 text-right">Min</th>
                  <th className="py-3 px-4 text-right">25% (Q1)</th>
                  <th className="py-3 px-4 text-right">50% (Median)</th>
                  <th className="py-3 px-4 text-right">75% (Q3)</th>
                  <th className="py-3 px-4 text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-mono tabular-nums">
                {numericProfiles.map((p) => (
                  <tr key={p.name} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-sans font-semibold text-slate-900">{p.name}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.nonNullCount}</td>
                    <td className="py-3 px-4 text-right text-blue-700 font-semibold">
                      {p.mean?.toFixed(3)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.std?.toFixed(3)}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.min?.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.q25?.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-slate-900 font-semibold">
                      {p.median?.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.q75?.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{p.max?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};
