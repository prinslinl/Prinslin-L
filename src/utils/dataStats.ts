import * as XLSX from 'xlsx';
import { ColumnProfile, Dataset, DatasetRow, DatasetValue } from '../types/lab';

export function parseValue(raw: unknown): DatasetValue {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'boolean') return raw;
  const trimmed = String(raw).trim();
  if (trimmed === '' || trimmed.toLowerCase() === 'na' || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'nan') {
    return null;
  }
  const num = Number(trimmed);
  if (!Number.isNaN(num) && trimmed !== '') {
    return num;
  }
  return trimmed;
}

export function parseDelimitedText(text: string, filename: string): Dataset {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    throw new Error('The uploaded text/CSV file is empty.');
  }

  // Detect delimiter (tab vs comma vs semicolon)
  const firstLine = lines[0];
  const delimiter =
    firstLine.includes('\t') && !firstLine.includes(',')
      ? '\t'
      : firstLine.includes(';') && !firstLine.includes(',')
      ? ';'
      : ',';

  const splitRow = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const columns = splitRow(lines[0]).map((c, idx) => c || `Column_${idx + 1}`);
  const rows: DatasetRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitRow(lines[i]);
    const row: DatasetRow = {};
    columns.forEach((col, cIdx) => {
      row[col] = parseValue(values[cIdx]);
    });
    rows.push(row);
  }

  return {
    id: `upload_${Date.now()}`,
    name: filename.replace(/\.[^.]+$/, ''),
    filename,
    description: `Uploaded dataset (${rows.length} rows × ${columns.length} columns)`,
    source: 'uploaded',
    columns,
    rows,
  };
}

export async function parseUploadedFile(file: File): Promise<Dataset> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const buf = await file.arrayBuffer();
    const workbook = XLSX.read(buf, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('The Excel workbook contains no sheets.');
    }
    const sheet = workbook.Sheets[firstSheetName];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: null,
    });
    if (jsonRows.length === 0) {
      throw new Error('The first sheet of the Excel file has no data rows.');
    }
    const columns = Object.keys(jsonRows[0]);
    const rows: DatasetRow[] = jsonRows.map((rawRow) => {
      const row: DatasetRow = {};
      for (const col of columns) {
        row[col] = parseValue(rawRow[col]);
      }
      return row;
    });
    return {
      id: `upload_${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, ''),
      filename: file.name,
      description: `Uploaded Excel workbook sheet "${firstSheetName}" (${rows.length} rows × ${columns.length} columns)`,
      source: 'uploaded',
      columns,
      rows,
    };
  }

  const text = await file.text();
  return parseDelimitedText(text, file.name);
}

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function profileDataset(dataset: Dataset): ColumnProfile[] {
  return dataset.columns.map((col) => {
    const values = dataset.rows.map((r) => r[col]);
    const nonNull = values.filter((v) => v !== null && v !== undefined && v !== '');
    const missingCount = values.length - nonNull.length;
    const numericValues = nonNull
      .filter((v) => typeof v === 'number' && Number.isFinite(v))
      .map((v) => v as number);

    const isNumeric = nonNull.length > 0 && numericValues.length === nonNull.length;
    const uniqueCount = new Set(nonNull.map((v) => String(v))).size;
    const sampleValues = nonNull.slice(0, 4).map((v) => String(v));

    if (isNumeric) {
      const sorted = [...numericValues].sort((a, b) => a - b);
      const mean = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
      const variance =
        numericValues.length > 1
          ? numericValues.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (numericValues.length - 1)
          : 0;
      return {
        name: col,
        type: 'numeric',
        nonNullCount: nonNull.length,
        missingCount,
        uniqueCount,
        mean,
        std: Math.sqrt(variance),
        min: sorted[0],
        q25: quantile(sorted, 0.25),
        median: quantile(sorted, 0.5),
        q75: quantile(sorted, 0.75),
        max: sorted[sorted.length - 1],
        sampleValues,
      };
    }

    return {
      name: col,
      type: 'categorical',
      nonNullCount: nonNull.length,
      missingCount,
      uniqueCount,
      sampleValues,
    };
  });
}

export function computeCorrelationMatrix(
  rows: DatasetRow[],
  numericCols: string[]
): number[][] {
  const n = numericCols.length;
  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        matrix[i][j] = 1;
        continue;
      }
      const pairs: Array<[number, number]> = [];
      for (const row of rows) {
        const x = row[numericCols[i]];
        const y = row[numericCols[j]];
        if (typeof x === 'number' && typeof y === 'number') {
          pairs.push([x, y]);
        }
      }
      if (pairs.length < 2) {
        matrix[i][j] = 0;
        continue;
      }
      const meanX = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
      const meanY = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
      let num = 0;
      let denX = 0;
      let denY = 0;
      for (const [x, y] of pairs) {
        const dx = x - meanX;
        const dy = y - meanY;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
      }
      const denom = Math.sqrt(denX * denY);
      matrix[i][j] = denom === 0 ? 0 : num / denom;
    }
  }
  return matrix;
}
