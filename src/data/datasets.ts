import { Dataset, DatasetRow } from '../types/lab';

// Standard 150-sample Iris dataset (50 Setosa, 50 Versicolor, 50 Virginica)
// Columns: sepal_length, sepal_width, petal_length, petal_width, species
const IRIS_TUPLES: Array<[number, number, number, number, number]> = [
  // Iris-setosa (0)
  [5.1, 3.5, 1.4, 0.2, 0], [4.9, 3.0, 1.4, 0.2, 0], [4.7, 3.2, 1.3, 0.2, 0],
  [4.6, 3.1, 1.5, 0.2, 0], [5.0, 3.6, 1.4, 0.2, 0], [5.4, 3.9, 1.7, 0.4, 0],
  [4.6, 3.4, 1.4, 0.3, 0], [5.0, 3.4, 1.5, 0.2, 0], [4.4, 2.9, 1.4, 0.2, 0],
  [4.9, 3.1, 1.5, 0.1, 0], [5.4, 3.7, 1.5, 0.2, 0], [4.8, 3.4, 1.6, 0.2, 0],
  [4.8, 3.0, 1.4, 0.1, 0], [4.3, 3.0, 1.1, 0.1, 0], [5.8, 4.0, 1.2, 0.2, 0],
  [5.7, 4.4, 1.5, 0.4, 0], [5.4, 3.9, 1.3, 0.4, 0], [5.1, 3.5, 1.4, 0.3, 0],
  [5.7, 3.8, 1.7, 0.3, 0], [5.1, 3.8, 1.5, 0.3, 0], [5.4, 3.4, 1.7, 0.2, 0],
  [5.1, 3.7, 1.5, 0.4, 0], [4.6, 3.6, 1.0, 0.2, 0], [5.1, 3.3, 1.7, 0.5, 0],
  [4.8, 3.4, 1.9, 0.2, 0], [5.0, 3.0, 1.6, 0.2, 0], [5.0, 3.4, 1.6, 0.4, 0],
  [5.2, 3.5, 1.5, 0.2, 0], [5.2, 3.4, 1.4, 0.2, 0], [4.7, 3.2, 1.6, 0.2, 0],
  [4.8, 3.1, 1.6, 0.2, 0], [5.4, 3.4, 1.5, 0.4, 0], [5.2, 4.1, 1.5, 0.1, 0],
  [5.5, 4.2, 1.4, 0.2, 0], [4.9, 3.1, 1.5, 0.2, 0], [5.0, 3.2, 1.2, 0.2, 0],
  [5.5, 3.5, 1.3, 0.2, 0], [4.9, 3.6, 1.4, 0.1, 0], [4.4, 3.0, 1.3, 0.2, 0],
  [5.1, 3.4, 1.5, 0.2, 0], [5.0, 3.5, 1.3, 0.3, 0], [4.5, 2.3, 1.3, 0.3, 0],
  [4.4, 3.2, 1.3, 0.2, 0], [5.0, 3.5, 1.6, 0.6, 0], [5.1, 3.8, 1.9, 0.4, 0],
  [4.8, 3.0, 1.4, 0.3, 0], [5.1, 3.8, 1.6, 0.2, 0], [4.6, 3.2, 1.4, 0.2, 0],
  [5.3, 3.7, 1.5, 0.2, 0], [5.0, 3.3, 1.4, 0.2, 0],
  // Iris-versicolor (1)
  [7.0, 3.2, 4.7, 1.4, 1], [6.4, 3.2, 4.5, 1.5, 1], [6.9, 3.1, 4.9, 1.5, 1],
  [5.5, 2.3, 4.0, 1.3, 1], [6.5, 2.8, 4.6, 1.5, 1], [5.7, 2.8, 4.5, 1.3, 1],
  [6.3, 3.3, 4.7, 1.6, 1], [4.9, 2.4, 3.3, 1.0, 1], [6.6, 2.9, 4.6, 1.3, 1],
  [5.2, 2.7, 3.9, 1.4, 1], [5.0, 2.0, 3.5, 1.0, 1], [5.9, 3.0, 4.2, 1.5, 1],
  [6.0, 2.2, 4.0, 1.0, 1], [6.1, 2.9, 4.7, 1.4, 1], [5.6, 2.9, 3.6, 1.3, 1],
  [6.7, 3.1, 4.4, 1.4, 1], [5.6, 3.0, 4.5, 1.5, 1], [5.8, 2.7, 4.1, 1.0, 1],
  [6.2, 2.2, 4.5, 1.5, 1], [5.6, 2.5, 3.9, 1.1, 1], [5.9, 3.2, 4.8, 1.8, 1],
  [6.1, 2.8, 4.0, 1.3, 1], [6.3, 2.5, 4.9, 1.5, 1], [6.1, 2.8, 4.7, 1.2, 1],
  [6.4, 2.9, 4.3, 1.3, 1], [6.6, 3.0, 4.4, 1.4, 1], [6.8, 2.8, 4.8, 1.4, 1],
  [6.7, 3.0, 5.0, 1.7, 1], [6.0, 2.9, 4.5, 1.5, 1], [5.7, 2.6, 3.5, 1.0, 1],
  [5.5, 2.4, 3.8, 1.1, 1], [5.5, 2.4, 3.7, 1.0, 1], [5.8, 2.7, 3.9, 1.2, 1],
  [6.0, 2.7, 5.1, 1.6, 1], [5.4, 3.0, 4.5, 1.5, 1], [6.0, 3.4, 4.5, 1.6, 1],
  [6.7, 3.1, 4.7, 1.5, 1], [6.3, 2.3, 4.4, 1.3, 1], [5.6, 3.0, 4.1, 1.3, 1],
  [5.5, 2.5, 4.0, 1.3, 1], [5.5, 2.6, 4.4, 1.2, 1], [6.1, 3.0, 4.6, 1.4, 1],
  [5.8, 2.6, 4.0, 1.2, 1], [5.0, 2.3, 3.3, 1.0, 1], [5.6, 2.7, 4.2, 1.3, 1],
  [5.7, 3.0, 4.2, 1.2, 1], [5.7, 2.9, 4.2, 1.3, 1], [6.2, 2.9, 4.3, 1.3, 1],
  [5.1, 2.5, 3.0, 1.1, 1], [5.7, 2.8, 4.1, 1.3, 1],
  // Iris-virginica (2)
  [6.3, 3.3, 6.0, 2.5, 2], [5.8, 2.7, 5.1, 1.9, 2], [7.1, 3.0, 5.9, 2.1, 2],
  [6.3, 2.9, 5.6, 1.8, 2], [6.5, 3.0, 5.8, 2.2, 2], [7.6, 3.0, 6.6, 2.1, 2],
  [4.9, 2.5, 4.5, 1.7, 2], [7.3, 2.9, 6.3, 1.8, 2], [6.7, 2.5, 5.8, 1.8, 2],
  [7.2, 3.6, 6.1, 2.5, 2], [6.5, 3.2, 5.1, 2.0, 2], [6.4, 2.7, 5.3, 1.9, 2],
  [6.8, 3.0, 5.5, 2.1, 2], [5.7, 2.5, 5.0, 2.0, 2], [5.8, 2.8, 5.1, 2.4, 2],
  [6.4, 3.2, 5.3, 2.3, 2], [6.5, 3.0, 5.5, 1.8, 2], [7.7, 3.8, 6.7, 2.2, 2],
  [7.7, 2.6, 6.9, 2.3, 2], [6.0, 2.2, 5.0, 1.5, 2], [6.9, 3.2, 5.7, 2.3, 2],
  [5.6, 2.8, 4.9, 2.0, 2], [7.7, 2.8, 6.7, 2.0, 2], [6.3, 2.7, 4.9, 1.8, 2],
  [6.7, 3.3, 5.7, 2.1, 2], [7.2, 3.2, 6.0, 1.8, 2], [6.2, 2.8, 4.8, 1.8, 2],
  [6.1, 3.0, 4.9, 1.8, 2], [6.4, 2.8, 5.6, 2.1, 2], [7.2, 3.0, 5.8, 1.6, 2],
  [7.4, 2.8, 6.1, 1.9, 2], [7.9, 3.8, 6.4, 2.0, 2], [6.4, 2.8, 5.6, 2.2, 2],
  [6.3, 2.8, 5.1, 1.5, 2], [6.1, 2.6, 5.6, 1.4, 2], [7.7, 3.0, 6.1, 2.3, 2],
  [6.3, 3.4, 5.6, 2.4, 2], [6.4, 3.1, 5.5, 1.8, 2], [6.0, 3.0, 4.8, 1.8, 2],
  [6.9, 3.1, 5.4, 2.1, 2], [6.7, 3.1, 5.6, 2.4, 2], [6.9, 3.1, 5.1, 2.3, 2],
  [5.8, 2.7, 5.1, 1.9, 2], [6.8, 3.2, 5.9, 2.3, 2], [6.7, 3.3, 5.7, 2.5, 2],
  [6.7, 3.0, 5.2, 2.3, 2], [6.3, 2.5, 5.0, 1.9, 2], [6.5, 3.0, 5.2, 2.0, 2],
  [6.2, 3.4, 5.4, 2.3, 2], [5.9, 3.0, 5.1, 1.8, 2],
];

const SPECIES_NAMES = ['Setosa', 'Versicolor', 'Virginica'] as const;

export const IRIS_ROWS: DatasetRow[] = IRIS_TUPLES.map(([sl, sw, pl, pw, sp]) => ({
  sepal_length: sl,
  sepal_width: sw,
  petal_length: pl,
  petal_width: pw,
  species: SPECIES_NAMES[sp],
}));

export const SAMPLE_STUDENT_ROWS: DatasetRow[] = [
  { RollNo: 101, Name: 'Arun Kumar', Age: 20, Marks: 85, Attendance: 92, Department: 'CSE' },
  { RollNo: 102, Name: 'Bala Murugan', Age: 21, Marks: 90, Attendance: 96, Department: 'CSE' },
  { RollNo: 103, Name: 'Chitra Devi', Age: 20, Marks: 78, Attendance: 88, Department: 'CSE' },
  { RollNo: 104, Name: 'Divya Priya', Age: 22, Marks: 95, Attendance: 98, Department: 'CSE' },
  { RollNo: 105, Name: 'Eswar Raj', Age: 20, Marks: 82, Attendance: 85, Department: 'CSE' },
  { RollNo: 106, Name: 'Fathima Begum', Age: 21, Marks: 88, Attendance: 91, Department: 'CSE' },
  { RollNo: 107, Name: 'Gokul Nath', Age: 20, Marks: 74, Attendance: 80, Department: 'CSE' },
  { RollNo: 108, Name: 'Harini Sri', Age: 21, Marks: 91, Attendance: 95, Department: 'CSE' },
];

export const MISSING_VALUES_ROWS: DatasetRow[] = [
  { StudentID: 'S01', Name: 'Kavya', Python: 88, Statistics: 92, Grade: 'A' },
  { StudentID: 'S02', Name: 'Lakshmi', Python: null, Statistics: 84, Grade: 'B' },
  { StudentID: 'S03', Name: 'Manoj', Python: 76, Statistics: null, Grade: 'B' },
  { StudentID: 'S04', Name: 'Nithya', Python: 94, Statistics: 91, Grade: 'A' },
  { StudentID: 'S05', Name: 'Praveen', Python: null, Statistics: 79, Grade: null },
  { StudentID: 'S06', Name: 'Ramesh', Python: 81, Statistics: 85, Grade: 'B' },
];

export const BUILT_IN_DATASETS: Dataset[] = [
  {
    id: 'iris',
    name: 'Iris Flower Dataset (150 Samples)',
    filename: 'iris.csv',
    description:
      'Classic 150-sample botanical dataset with 4 numerical measurements (Sepal Length, Sepal Width, Petal Length, Petal Width) across 3 Iris species.',
    source: 'built-in',
    columns: ['sepal_length', 'sepal_width', 'petal_length', 'petal_width', 'species'],
    rows: IRIS_ROWS,
  },
  {
    id: 'students',
    name: 'CSE Student Academic Records',
    filename: 'sample.csv',
    description:
      'Sample II Year CSE student records containing RollNo, Name, Age, Marks, Attendance, and Department.',
    source: 'built-in',
    columns: ['RollNo', 'Name', 'Age', 'Marks', 'Attendance', 'Department'],
    rows: SAMPLE_STUDENT_ROWS,
  },
  {
    id: 'missing',
    name: 'Student Marks with Missing Values',
    filename: 'students_missing.csv',
    description:
      'Sample dataset containing intentional null values to practice isnull(), dropna(), and fillna() in Pandas.',
    source: 'built-in',
    columns: ['StudentID', 'Name', 'Python', 'Statistics', 'Grade'],
    rows: MISSING_VALUES_ROWS,
  },
];

export function datasetToCsv(dataset: Dataset): string {
  const escapeCell = (val: unknown) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = dataset.columns.map(escapeCell).join(',');
  const lines = dataset.rows.map((row) =>
    dataset.columns.map((col) => escapeCell(row[col])).join(',')
  );
  return [header, ...lines].join('\n');
}

export const SAMPLE_TXT_CONTENT = `Name\tAge\tMarks\tLabBatch
Arun\t20\t85\tB1
Bala\t21\t90\tB1
Chitra\t20\t78\tB2
Divya\t22\t95\tB2
Eswar\t20\t82\tB1`;
