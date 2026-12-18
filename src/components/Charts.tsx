import React, { useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { Dataset, DatasetRow } from '../types/lab';
import { computeCorrelationMatrix, quantile } from '../utils/dataStats';

export type ChartType =
  | 'bar'
  | 'line'
  | 'histogram'
  | 'scatter'
  | 'boxplot'
  | 'pie'
  | 'heatmap';

interface ChartRendererProps {
  dataset: Dataset;
  chartType: ChartType;
  xColumn: string;
  yColumn: string;
  groupColumn?: string;
  bins?: number;
  title?: string;
}

const PALETTE = [
  '#1D4ED8', // Academic Blue
  '#059669', // Emerald
  '#D97706', // Amber
  '#DC2626', // Crimson
  '#0284C7', // Sky
  '#4F46E5', // Indigo
  '#0D9488', // Teal
  '#64748B', // Slate
];

function exportSvgAsPng(svgEl: SVGSVGElement | null, filename: string) {
  if (!svgEl) return;
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgEl);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const width = svgEl.viewBox.baseVal.width || 720;
    const height = svgEl.viewBox.baseVal.height || 400;
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0, width, height);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${filename}.png`;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function exportSvgFile(svgEl: SVGSVGElement | null, filename: string) {
  if (!svgEl) return;
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgEl);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export const ChartRenderer: React.FC<ChartRendererProps> = ({
  dataset,
  chartType,
  xColumn,
  yColumn,
  groupColumn,
  bins = 12,
  title,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);

  const numericColumns = useMemo(
    () =>
      dataset.columns.filter((col) =>
        dataset.rows.some((r) => typeof r[col] === 'number')
      ),
    [dataset]
  );

  const W = 720;
  const H = 390;
  const pad = { top: 28, right: 28, bottom: 54, left: 64 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Aggregated data for Bar / Pie / Line
  const barOrPieData = useMemo(() => {
    const groups = new Map<string, number[]>();
    for (const row of dataset.rows) {
      const key = row[xColumn] !== null && row[xColumn] !== undefined ? String(row[xColumn]) : 'Missing';
      const yVal = typeof row[yColumn] === 'number' ? (row[yColumn] as number) : 1;
      const arr = groups.get(key) || [];
      arr.push(yVal);
      groups.set(key, arr);
    }
    const items = Array.from(groups.entries()).map(([label, vals]) => {
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      return {
        label,
        value: Number(avg.toFixed(3)),
        count: vals.length,
      };
    });
    return items.slice(0, 16);
  }, [dataset.rows, xColumn, yColumn]);

  // Histogram bins
  const histData = useMemo(() => {
    const vals = dataset.rows
      .map((r) => r[xColumn])
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (vals.length === 0) return { bins: [], min: 0, max: 0 };
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const binSize = span / bins;
    const counts = Array.from({ length: bins }, (_, i) => ({
      x0: min + i * binSize,
      x1: min + (i + 1) * binSize,
      count: 0,
    }));
    for (const v of vals) {
      const idx = Math.min(bins - 1, Math.floor((v - min) / binSize));
      counts[idx].count++;
    }
    return { bins: counts, min, max };
  }, [dataset.rows, xColumn, bins]);

  // Scatter points
  const scatterData = useMemo(() => {
    const pts: Array<{ x: number; y: number; group: string }> = [];
    for (const row of dataset.rows) {
      const x = row[xColumn];
      const y = row[yColumn];
      if (typeof x === 'number' && typeof y === 'number') {
        const grp =
          groupColumn && row[groupColumn] !== null && row[groupColumn] !== undefined
            ? String(row[groupColumn])
            : 'All';
        pts.push({ x, y, group: grp });
      }
    }
    const groups = Array.from(new Set(pts.map((p) => p.group)));
    return { pts, groups };
  }, [dataset.rows, xColumn, yColumn, groupColumn]);

  // Line series (sorted or row index)
  const lineData = useMemo(() => {
    const pts: Array<{ idx: number; xLabel: string; y: number }> = [];
    dataset.rows.slice(0, 150).forEach((row: DatasetRow, idx) => {
      const y = row[yColumn];
      if (typeof y === 'number') {
        pts.push({
          idx,
          xLabel: row[xColumn] !== null ? String(row[xColumn]) : String(idx + 1),
          y,
        });
      }
    });
    return pts;
  }, [dataset.rows, xColumn, yColumn]);

  // Boxplot statistics (grouped by xColumn if categorical, else all numeric columns)
  const boxData = useMemo(() => {
    const xIsNumeric = dataset.rows.every(
      (r) => r[xColumn] === null || typeof r[xColumn] === 'number'
    );
    if (!xIsNumeric && numericColumns.includes(yColumn)) {
      const groups = new Map<string, number[]>();
      for (const row of dataset.rows) {
        const key = row[xColumn] !== null ? String(row[xColumn]) : 'Missing';
        const val = row[yColumn];
        if (typeof val === 'number') {
          const arr = groups.get(key) || [];
          arr.push(val);
          groups.set(key, arr);
        }
      }
      return Array.from(groups.entries())
        .slice(0, 8)
        .map(([label, vals]) => {
          const sorted = [...vals].sort((a, b) => a - b);
          const q1 = quantile(sorted, 0.25);
          const med = quantile(sorted, 0.5);
          const q3 = quantile(sorted, 0.75);
          const iqr = q3 - q1;
          const lowFence = q1 - 1.5 * iqr;
          const highFence = q3 + 1.5 * iqr;
          const inliers = sorted.filter((v) => v >= lowFence && v <= highFence);
          const outliers = sorted.filter((v) => v < lowFence || v > highFence);
          return {
            label,
            q1,
            med,
            q3,
            min: inliers[0] ?? sorted[0],
            max: inliers[inliers.length - 1] ?? sorted[sorted.length - 1],
            outliers,
          };
        });
    }

    return numericColumns.slice(0, 6).map((col) => {
      const sorted = dataset.rows
        .map((r) => r[col])
        .filter((v): v is number => typeof v === 'number')
        .sort((a, b) => a - b);
      const q1 = quantile(sorted, 0.25);
      const med = quantile(sorted, 0.5);
      const q3 = quantile(sorted, 0.75);
      const iqr = q3 - q1;
      const lowFence = q1 - 1.5 * iqr;
      const highFence = q3 + 1.5 * iqr;
      const inliers = sorted.filter((v) => v >= lowFence && v <= highFence);
      const outliers = sorted.filter((v) => v < lowFence || v > highFence);
      return {
        label: col,
        q1,
        med,
        q3,
        min: inliers[0] ?? sorted[0] ?? 0,
        max: inliers[inliers.length - 1] ?? sorted[sorted.length - 1] ?? 0,
        outliers,
      };
    });
  }, [dataset.rows, xColumn, yColumn, numericColumns]);

  // Correlation heatmap
  const heatmapData = useMemo(() => {
    const cols = numericColumns.slice(0, 8);
    const matrix = computeCorrelationMatrix(dataset.rows, cols);
    return { cols, matrix };
  }, [dataset.rows, numericColumns]);

  const chartTitle =
    title ||
    (chartType === 'heatmap'
      ? `Pearson Correlation Heatmap (${dataset.name})`
      : chartType === 'histogram'
      ? `Histogram of ${xColumn}`
      : chartType === 'boxplot'
      ? `Box Plot Distribution`
      : `${yColumn} vs ${xColumn}`);

  const fileSlug = `${dataset.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${chartType}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{chartTitle}</h4>
          <p className="text-xs text-slate-500">
            {dataset.rows.length} observations · Interactive SVG visualization
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportSvgAsPng(svgRef.current, fileSlug)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={() => exportSvgFile(svgRef.current, fileSlug)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-[420px] select-none"
          role="img"
          aria-label={chartTitle}
        >
          <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />

          {/* BAR CHART */}
          {chartType === 'bar' && (() => {
            if (barOrPieData.length === 0) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  No data available for selected columns.
                </text>
              );
            }
            const maxVal = Math.max(...barOrPieData.map((d) => d.value), 1);
            const barW = Math.min(48, (plotW / barOrPieData.length) * 0.65);
            const step = plotW / barOrPieData.length;

            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = pad.top + plotH * (1 - t);
                  const tickVal = (maxVal * t).toFixed(1);
                  return (
                    <g key={t}>
                      <line x1={pad.left} y1={yPos} x2={W - pad.right} y2={yPos} stroke="#E2E8F0" strokeDasharray="3,3" />
                      <text x={pad.left - 8} y={yPos + 4} textAnchor="end" fontSize={10.5} fill="#64748B">
                        {tickVal}
                      </text>
                    </g>
                  );
                })}
                <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#94A3B8" />
                {barOrPieData.map((d, idx) => {
                  const bh = (d.value / maxVal) * plotH;
                  const bx = pad.left + idx * step + (step - barW) / 2;
                  const by = pad.top + plotH - bh;
                  return (
                    <g
                      key={d.label}
                      onMouseEnter={() =>
                        setTooltip({
                          x: bx + barW / 2,
                          y: by - 8,
                          text: `${d.label}: ${d.value} (n=${d.count})`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={bx}
                        y={by}
                        width={barW}
                        height={Math.max(1, bh)}
                        rx={4}
                        fill={PALETTE[idx % PALETTE.length]}
                        opacity={0.9}
                      />
                      <text
                        x={bx + barW / 2}
                        y={pad.top + plotH + 16}
                        textAnchor="middle"
                        fontSize={10.5}
                        fill="#334155"
                      >
                        {d.label.length > 10 ? d.label.slice(0, 9) + '…' : d.label}
                      </text>
                    </g>
                  );
                })}
                <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  {xColumn}
                </text>
                <text
                  x={16}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#334155"
                  transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
                >
                  Mean {yColumn}
                </text>
              </g>
            );
          })()}

          {/* HISTOGRAM */}
          {chartType === 'histogram' && (() => {
            if (histData.bins.length === 0) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  Select a numeric column for Histogram.
                </text>
              );
            }
            const maxC = Math.max(...histData.bins.map((b) => b.count), 1);
            const bw = plotW / histData.bins.length;
            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = pad.top + plotH * (1 - t);
                  return (
                    <g key={t}>
                      <line x1={pad.left} y1={yPos} x2={W - pad.right} y2={yPos} stroke="#E2E8F0" strokeDasharray="3,3" />
                      <text x={pad.left - 8} y={yPos + 4} textAnchor="end" fontSize={10.5} fill="#64748B">
                        {Math.round(maxC * t)}
                      </text>
                    </g>
                  );
                })}
                <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#94A3B8" />
                {histData.bins.map((b, idx) => {
                  const bh = (b.count / maxC) * plotH;
                  const bx = pad.left + idx * bw;
                  const by = pad.top + plotH - bh;
                  return (
                    <g
                      key={idx}
                      onMouseEnter={() =>
                        setTooltip({
                          x: bx + bw / 2,
                          y: by - 8,
                          text: `[${b.x0.toFixed(2)}, ${b.x1.toFixed(2)}): ${b.count} rows`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                    >
                      <rect
                        x={bx + 1}
                        y={by}
                        width={Math.max(2, bw - 2)}
                        height={Math.max(0, bh)}
                        fill="#1D4ED8"
                        opacity={0.85}
                      />
                      {idx % Math.max(1, Math.floor(histData.bins.length / 6)) === 0 && (
                        <text
                          x={bx + bw / 2}
                          y={pad.top + plotH + 16}
                          textAnchor="middle"
                          fontSize={10}
                          fill="#475569"
                        >
                          {b.x0.toFixed(1)}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  {xColumn}
                </text>
                <text
                  x={16}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#334155"
                  transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
                >
                  Frequency
                </text>
              </g>
            );
          })()}

          {/* LINE CHART */}
          {chartType === 'line' && (() => {
            if (lineData.length < 2) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  Select a numeric Y-axis column with at least 2 observations.
                </text>
              );
            }
            const minY = Math.min(...lineData.map((p) => p.y));
            const maxY = Math.max(...lineData.map((p) => p.y));
            const ySpan = maxY - minY || 1;
            const pathD = lineData
              .map((p, i) => {
                const px = pad.left + (i / (lineData.length - 1)) * plotW;
                const py = pad.top + plotH - ((p.y - minY) / ySpan) * plotH;
                return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
              })
              .join(' ');

            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = pad.top + plotH * (1 - t);
                  const val = (minY + ySpan * t).toFixed(2);
                  return (
                    <g key={t}>
                      <line x1={pad.left} y1={yPos} x2={W - pad.right} y2={yPos} stroke="#E2E8F0" strokeDasharray="3,3" />
                      <text x={pad.left - 8} y={yPos + 4} textAnchor="end" fontSize={10.5} fill="#64748B">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <path d={pathD} fill="none" stroke="#1D4ED8" strokeWidth={2.2} />
                {lineData.map((p, i) => {
                  const px = pad.left + (i / (lineData.length - 1)) * plotW;
                  const py = pad.top + plotH - ((p.y - minY) / ySpan) * plotH;
                  return (
                    <circle
                      key={i}
                      cx={px}
                      cy={py}
                      r={lineData.length > 40 ? 2.4 : 4}
                      fill="#1D4ED8"
                      onMouseEnter={() =>
                        setTooltip({ x: px, y: py - 10, text: `${p.xLabel}: ${p.y}` })
                      }
                      onMouseLeave={() => setTooltip(null)}
                      className="cursor-pointer"
                    />
                  );
                })}
                <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  Observation Index ({xColumn})
                </text>
                <text
                  x={16}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#334155"
                  transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
                >
                  {yColumn}
                </text>
              </g>
            );
          })()}

          {/* SCATTER PLOT */}
          {chartType === 'scatter' && (() => {
            if (scatterData.pts.length === 0) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  Select two numeric columns for X and Y axes.
                </text>
              );
            }
            const minX = Math.min(...scatterData.pts.map((p) => p.x));
            const maxX = Math.max(...scatterData.pts.map((p) => p.x));
            const minY = Math.min(...scatterData.pts.map((p) => p.y));
            const maxY = Math.max(...scatterData.pts.map((p) => p.y));
            const xSpan = maxX - minX || 1;
            const ySpan = maxY - minY || 1;

            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = pad.top + plotH * (1 - t);
                  const xPos = pad.left + plotW * t;
                  return (
                    <g key={t}>
                      <line x1={pad.left} y1={yPos} x2={W - pad.right} y2={yPos} stroke="#E2E8F0" strokeDasharray="3,3" />
                      <text x={pad.left - 8} y={yPos + 4} textAnchor="end" fontSize={10.5} fill="#64748B">
                        {(minY + ySpan * t).toFixed(1)}
                      </text>
                      <text x={xPos} y={pad.top + plotH + 16} textAnchor="middle" fontSize={10.5} fill="#64748B">
                        {(minX + xSpan * t).toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                <line x1={pad.left} y1={pad.top + plotH} x2={W - pad.right} y2={pad.top + plotH} stroke="#94A3B8" />
                <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#94A3B8" />

                {scatterData.pts.map((p, idx) => {
                  const gIdx = scatterData.groups.indexOf(p.group);
                  const px = pad.left + ((p.x - minX) / xSpan) * plotW;
                  const py = pad.top + plotH - ((p.y - minY) / ySpan) * plotH;
                  return (
                    <circle
                      key={idx}
                      cx={px}
                      cy={py}
                      r={4.5}
                      fill={PALETTE[gIdx % PALETTE.length]}
                      opacity={0.82}
                      stroke="#FFFFFF"
                      strokeWidth={0.8}
                      onMouseEnter={() =>
                        setTooltip({
                          x: px,
                          y: py - 10,
                          text: `${p.group !== 'All' ? p.group + ' · ' : ''}(${p.x}, ${p.y})`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                      className="cursor-pointer"
                    />
                  );
                })}

                {/* Legend */}
                {scatterData.groups.length > 1 &&
                  scatterData.groups.slice(0, 5).map((grp, gIdx) => (
                    <g key={grp} transform={`translate(${pad.left + gIdx * 110}, 12)`}>
                      <circle cx={6} cy={0} r={4.5} fill={PALETTE[gIdx % PALETTE.length]} />
                      <text x={15} y={4} fontSize={11} fill="#334155">
                        {grp}
                      </text>
                    </g>
                  ))}

                <text x={pad.left + plotW / 2} y={H - 12} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  {xColumn}
                </text>
                <text
                  x={16}
                  y={pad.top + plotH / 2}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#334155"
                  transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
                >
                  {yColumn}
                </text>
              </g>
            );
          })()}

          {/* BOX PLOT */}
          {chartType === 'boxplot' && (() => {
            if (boxData.length === 0) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  No numeric data available for Box Plot.
                </text>
              );
            }
            const globalMin = Math.min(...boxData.map((b) => Math.min(b.min, ...b.outliers)));
            const globalMax = Math.max(...boxData.map((b) => Math.max(b.max, ...b.outliers)));
            const span = globalMax - globalMin || 1;
            const yScale = (v: number) => pad.top + plotH - ((v - globalMin) / span) * plotH;
            const step = plotW / boxData.length;
            const boxW = Math.min(46, step * 0.45);

            return (
              <g>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = pad.top + plotH * (1 - t);
                  return (
                    <g key={t}>
                      <line x1={pad.left} y1={yPos} x2={W - pad.right} y2={yPos} stroke="#E2E8F0" strokeDasharray="3,3" />
                      <text x={pad.left - 8} y={yPos + 4} textAnchor="end" fontSize={10.5} fill="#64748B">
                        {(globalMin + span * t).toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                {boxData.map((b, i) => {
                  const cx = pad.left + i * step + step / 2;
                  const color = PALETTE[i % PALETTE.length];
                  return (
                    <g
                      key={b.label}
                      onMouseEnter={() =>
                        setTooltip({
                          x: cx,
                          y: yScale(b.q3) - 10,
                          text: `${b.label} · Q1=${b.q1.toFixed(2)}, Med=${b.med.toFixed(2)}, Q3=${b.q3.toFixed(2)}`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                    >
                      {/* Whiskers */}
                      <line x1={cx} y1={yScale(b.min)} x2={cx} y2={yScale(b.max)} stroke={color} strokeWidth={1.6} />
                      <line x1={cx - 10} y1={yScale(b.min)} x2={cx + 10} y2={yScale(b.min)} stroke={color} strokeWidth={1.6} />
                      <line x1={cx - 10} y1={yScale(b.max)} x2={cx + 10} y2={yScale(b.max)} stroke={color} strokeWidth={1.6} />
                      {/* IQR Box */}
                      <rect
                        x={cx - boxW / 2}
                        y={yScale(b.q3)}
                        width={boxW}
                        height={Math.max(2, yScale(b.q1) - yScale(b.q3))}
                        fill={color}
                        fillOpacity={0.22}
                        stroke={color}
                        strokeWidth={1.8}
                        rx={3}
                      />
                      {/* Median line */}
                      <line
                        x1={cx - boxW / 2}
                        y1={yScale(b.med)}
                        x2={cx + boxW / 2}
                        y2={yScale(b.med)}
                        stroke="#0F172A"
                        strokeWidth={2.2}
                      />
                      {/* Outliers */}
                      {b.outliers.map((out, oIdx) => (
                        <circle
                          key={oIdx}
                          cx={cx}
                          cy={yScale(out)}
                          r={3.5}
                          fill="#DC2626"
                          stroke="#FFFFFF"
                          strokeWidth={1}
                        />
                      ))}
                      <text x={cx} y={pad.top + plotH + 18} textAnchor="middle" fontSize={10.5} fill="#334155">
                        {b.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* PIE CHART */}
          {chartType === 'pie' && (() => {
            if (barOrPieData.length === 0) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  No categorical data available for Pie Chart.
                </text>
              );
            }
            const total = barOrPieData.reduce((s, d) => s + Math.abs(d.count), 0) || 1;
            const cx = 250;
            const cy = H / 2;
            const r = 132;
            let angle = -Math.PI / 2;

            return (
              <g>
                {barOrPieData.map((d, idx) => {
                  const frac = d.count / total;
                  const sliceAngle = frac * Math.PI * 2;
                  const x1 = cx + r * Math.cos(angle);
                  const y1 = cy + r * Math.sin(angle);
                  const endAngle = angle + sliceAngle;
                  const x2 = cx + r * Math.cos(endAngle);
                  const y2 = cy + r * Math.sin(endAngle);
                  const largeArc = sliceAngle > Math.PI ? 1 : 0;
                  const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                  angle = endAngle;
                  const color = PALETTE[idx % PALETTE.length];
                  return (
                    <g key={d.label}>
                      <path
                        d={path}
                        fill={color}
                        stroke="#FFFFFF"
                        strokeWidth={1.8}
                        onMouseEnter={() =>
                          setTooltip({
                            x: cx,
                            y: cy,
                            text: `${d.label}: ${d.count} (${(frac * 100).toFixed(1)}%)`,
                          })
                        }
                        onMouseLeave={() => setTooltip(null)}
                        className="cursor-pointer"
                      />
                      <g transform={`translate(440, ${60 + idx * 24})`}>
                        <rect width={12} height={12} rx={2} fill={color} />
                        <text x={20} y={10} fontSize={12} fill="#1E293B">
                          {d.label} — {d.count} ({(frac * 100).toFixed(1)}%)
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* CORRELATION HEATMAP */}
          {chartType === 'heatmap' && (() => {
            const { cols, matrix } = heatmapData;
            if (cols.length < 2) {
              return (
                <text x={W / 2} y={H / 2} textAnchor="middle" fill="#64748B" fontSize={13}>
                  At least 2 numeric columns are needed for a Correlation Heatmap.
                </text>
              );
            }
            const gridSize = Math.min(280, plotH);
            const cell = gridSize / cols.length;
            const startX = (W - gridSize) / 2 + 25;
            const startY = 36;

            return (
              <g>
                {cols.map((rowCol, i) => (
                  <g key={rowCol}>
                    <text
                      x={startX - 8}
                      y={startY + i * cell + cell / 2 + 4}
                      textAnchor="end"
                      fontSize={10.5}
                      fill="#334155"
                    >
                      {rowCol.length > 14 ? rowCol.slice(0, 12) + '…' : rowCol}
                    </text>
                    <text
                      x={startX + i * cell + cell / 2}
                      y={startY + gridSize + 18}
                      textAnchor="middle"
                      fontSize={10.5}
                      fill="#334155"
                    >
                      {rowCol.length > 10 ? rowCol.slice(0, 9) + '…' : rowCol}
                    </text>
                    {cols.map((colCol, j) => {
                      const val = matrix[i][j];
                      const intensity = Math.min(1, Math.abs(val));
                      const bg =
                        val >= 0
                          ? `rgba(29, 78, 216, ${0.1 + intensity * 0.85})`
                          : `rgba(220, 38, 38, ${0.1 + intensity * 0.8})`;
                      const textColor = intensity > 0.55 ? '#FFFFFF' : '#0F172A';
                      return (
                        <g
                          key={`${i}-${j}`}
                          onMouseEnter={() =>
                            setTooltip({
                              x: startX + j * cell + cell / 2,
                              y: startY + i * cell,
                              text: `${rowCol} × ${colCol}: r = ${val.toFixed(3)}`,
                            })
                          }
                          onMouseLeave={() => setTooltip(null)}
                        >
                          <rect
                            x={startX + j * cell + 1}
                            y={startY + i * cell + 1}
                            width={cell - 2}
                            height={cell - 2}
                            rx={3}
                            fill={bg}
                          />
                          <text
                            x={startX + j * cell + cell / 2}
                            y={startY + i * cell + cell / 2 + 4}
                            textAnchor="middle"
                            fontSize={11}
                            fontWeight={600}
                            fill={textColor}
                          >
                            {val.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>
            );
          })()}
        </svg>

        {tooltip && (
          <div className="pointer-events-none absolute top-2 right-2 rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-mono shadow-sm">
            {tooltip.text}
          </div>
        )}
      </div>
    </div>
  );
};
