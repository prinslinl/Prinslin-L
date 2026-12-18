import { ExperimentId, ExperimentModuleData } from '../types/lab';

export const EXPERIMENTS_DATA: Record<ExperimentId, ExperimentModuleData> = {
  1: {
    id: 1,
    number: '01',
    title: 'Installation and Exploration of Python Data Science Packages',
    shortTitle: 'Python Data Science Stack',
    aim: 'To download, install, verify, and explore the core features of NumPy, SciPy, Pandas, Jupyter Notebook, and Statsmodels packages for scientific computing and data analysis in Python.',
    softwareRequirements: [
      'Python 3.10+ (WebAssembly Python 3.12 Runtime in Browser)',
      'NumPy (Numerical Python for n-dimensional arrays)',
      'SciPy (Scientific Python for optimization, linear algebra & statistics)',
      'Pandas (Panel Data structures: Series and DataFrames)',
      'Statsmodels (Statistical modeling, OLS regression, hypothesis testing)',
      'Jupyter Notebook Concepts (Interactive cell-based execution)',
    ],
    introduction:
      'Modern data science workflows rely on a layered Python ecosystem rather than built-in Python lists alone. NumPy supplies contiguous C-backed arrays; SciPy builds numerical algorithms on top of NumPy; Pandas provides labeled tabular DataFrames; Statsmodels delivers econometric and regression inference; and Jupyter Notebooks integrate narrative documentation, live code cells, and inline visualizations.',
    theory: [
      {
        heading: 'Package Management with pip',
        points: [
          'pip is Python’s standard package installer that fetches distributions from PyPI (Python Package Index).',
          'Inside notebook environments like Jupyter or Google Colab, shell commands are prefixed with an exclamation mark (e.g., !pip install numpy).',
          'In this browser-based WebAssembly (Pyodide) laboratory, !pip install commands are transparently simulated and mapped to pre-compiled WASM scientific wheels where supported.',
        ],
      },
      {
        heading: 'Roles of Core Libraries',
        points: [
          'NumPy: Vectorized n-dimensional arrays (ndarray) that avoid slow Python loops.',
          'SciPy: Modules such as scipy.stats, scipy.optimize, scipy.linalg, and scipy.integrate.',
          'Pandas: Tabular manipulation, missing-value handling, CSV/Excel I/O, and group aggregations.',
          'Statsmodels: Formula-based statistical models (OLS, GLM, ANOVA) with full p-value and R-squared summaries.',
        ],
      },
    ],
    installCommands: [
      '!pip install numpy',
      '!pip install scipy',
      '!pip install pandas',
      '!pip install jupyter',
      '!pip install statsmodels',
    ],
    activities: [
      {
        id: 'exp1_act1',
        number: 1,
        packageTag: 'Environment & Versions',
        title: 'Verify Installed Package Versions',
        description:
          'Run simulated pip installation directives alongside real Python import statements to inspect the exact versions of NumPy, SciPy, Pandas, and Statsmodels loaded in the runtime.',
        code: `!pip install numpy
!pip install scipy
!pip install pandas
!pip install jupyter
!pip install statsmodels

import numpy as np
import scipy
import pandas as pd
import statsmodels

print("NumPy:", np.__version__)
print("SciPy:", scipy.__version__)
print("Pandas:", pd.__version__)
print("Statsmodels:", statsmodels.__version__)`,
        expectedOutput: `NumPy: <version>
SciPy: <version>
Pandas: <version>
Statsmodels: <version>`,
        note: 'Simulated pip directives map supported scientific libraries to browser Pyodide WASM packages; Jupyter is a host notebook interface.',
      },
      {
        id: 'exp1_act2',
        number: 2,
        packageTag: 'NumPy',
        title: 'Explore NumPy Array Creation & Vectorized Math',
        description:
          'Create a 1D array and a 2x3 matrix, then compute element-wise arithmetic, dot product, mean, and standard deviation without writing loops.',
        code: `import numpy as np

scores = np.array([78, 85, 92, 88, 95])
bonus = scores + 5
matrix = np.array([[1, 2, 3], [4, 5, 6]])

print("Original Scores:", scores)
print("With +5 Bonus:", bonus)
print("Mean:", np.mean(scores), "Std Dev:", round(np.std(scores), 3))
print("Matrix shape:", matrix.shape)
print("Matrix transpose:\\n", matrix.T)`,
        expectedOutput: `Original Scores: [78 85 92 88 95]
With +5 Bonus: [ 83  90  97  93 100]
Mean: 87.6 Std Dev: 5.886
Matrix shape: (2, 3)
Matrix transpose:
 [[1 4]
  [2 5]
  [3 6]]`,
      },
      {
        id: 'exp1_act3',
        number: 3,
        packageTag: 'SciPy',
        title: 'Explore SciPy Statistical & Scientific Functions',
        description:
          'Use scipy.stats to evaluate normal distribution probabilities and perform a one-sample t-test, plus scipy.linalg to compute a matrix determinant.',
        code: `import numpy as np
from scipy import stats, linalg

sample = np.array([68, 72, 75, 71, 74, 70, 73])
t_stat, p_val = stats.ttest_1samp(sample, popmean=70)

print("Sample Mean:", np.mean(sample))
print("One-sample t-statistic:", round(t_stat, 4))
print("p-value:", round(p_val, 4))
print("Normal CDF at z=1.96:", round(stats.norm.cdf(1.96), 4))

A = np.array([[4, 2], [1, 3]])
print("Determinant of A:", round(linalg.det(A), 2))`,
        expectedOutput: `Sample Mean: 71.85714285714286
One-sample t-statistic: 2.0272
p-value: 0.089
Normal CDF at z=1.96: 0.975
Determinant of A: 10.0`,
      },
      {
        id: 'exp1_act4',
        number: 4,
        packageTag: 'Pandas',
        title: 'Explore Pandas DataFrame Creation & Summary',
        description:
          'Construct a labeled DataFrame of CSE lab students, compute summary statistics, and filter high scorers.',
        code: `import pandas as pd

students = pd.DataFrame({
    'Name': ['Ananya', 'Karthik', 'Meera', 'Vikram'],
    'Lab1': [88, 92, 79, 95],
    'Lab2': [91, 87, 84, 96]
})

students['Average'] = (students['Lab1'] + students['Lab2']) / 2
print(students)
print("\\nTop Performers (Average >= 90):")
print(students[students['Average'] >= 90][['Name', 'Average']])`,
        expectedOutput: `      Name  Lab1  Lab2  Average
0   Ananya    88    91     89.5
1  Karthik    92    87     89.5
2    Meera    79    84     82.0
3   Vikram    95    96     95.5

Top Performers (Average >= 90):
     Name  Average
3  Vikram     95.5`,
      },
      {
        id: 'exp1_act5',
        number: 5,
        packageTag: 'Statsmodels',
        title: 'Explore Statsmodels Ordinary Least Squares (OLS)',
        description:
          'Fit a simple linear regression model predicting exam marks from study hours using statsmodels.api.OLS and inspect coefficients and R-squared.',
        code: `import numpy as np
import statsmodels.api as sm

hours = np.array([2, 3, 4, 5, 6, 7, 8])
marks = np.array([52, 58, 65, 71, 78, 84, 91])

X = sm.add_constant(hours)
model = sm.OLS(marks, X).fit()

print("Intercept & Slope:", np.round(model.params, 4))
print("R-squared:", round(model.rsquared, 4))
print("Predicted mark for 6.5 hours:", round(model.predict([1, 6.5])[0], 2))`,
        expectedOutput: `Intercept & Slope: [39.1071  6.4643]
R-squared: 0.9993
Predicted mark for 6.5 hours: 81.12`,
      },
      {
        id: 'exp1_act6',
        number: 6,
        packageTag: 'Jupyter Concepts',
        title: 'Jupyter Notebook Cell & Execution Concepts',
        description:
          'Jupyter organizes work into Code Cells, Markdown Cells, and Kernel state where variables persist across cell runs. Run this demonstration to inspect execution order and formatted output.',
        code: `# Simulating a Jupyter Notebook workflow cell
notebook_cells = [
    {"cell": 1, "type": "Markdown", "purpose": "Problem Statement & Theory"},
    {"cell": 2, "type": "Code", "purpose": "Import NumPy & Pandas"},
    {"cell": 3, "type": "Code", "purpose": "Load Dataset & Inspect .head()"},
    {"cell": 4, "type": "Code", "purpose": "Plot Exploratory Charts"}
]

for item in notebook_cells:
    print(f"In [{item['cell']}]: ({item['type']}) -> {item['purpose']}")`,
        expectedOutput: `In [1]: (Markdown) -> Problem Statement & Theory
In [2]: (Code) -> Import NumPy & Pandas
In [3]: (Code) -> Load Dataset & Inspect .head()
In [4]: (Code) -> Plot Exploratory Charts`,
        note: 'Jupyter Notebook itself runs as a local/cloud web server (jupyter notebook). This Virtual Lab emulates its interactive cell execution directly in the browser.',
      },
    ],
    learningOutcomes: [
      'Understand how pip manages Python data science dependencies and virtual environments.',
      'Differentiate the responsibilities of NumPy, SciPy, Pandas, Statsmodels, and Jupyter.',
      'Import scientific packages and inspect runtime version metadata.',
      'Execute basic array computations, hypothesis tests, DataFrame queries, and OLS regression.',
    ],
    defaultReportProgram: `import numpy as np
import scipy
import pandas as pd
import statsmodels
import statsmodels.api as sm

print("NumPy:", np.__version__)
print("SciPy:", scipy.__version__)
print("Pandas:", pd.__version__)
print("Statsmodels:", statsmodels.__version__)

arr = np.array([10, 20, 30, 40, 50])
print("Array Mean:", np.mean(arr))

df = pd.DataFrame({'X': [1, 2, 3, 4], 'Y': [2.1, 4.0, 6.2, 8.1]})
model = sm.OLS(df['Y'], sm.add_constant(df['X'])).fit()
print("OLS R-squared:", round(model.rsquared, 4))`,
    defaultReportOutput: `NumPy: 2.x
SciPy: 1.x
Pandas: 2.x
Statsmodels: 0.14.x
Array Mean: 30.0
OLS R-squared: 0.9994`,
    defaultReportResult:
      'Successfully verified package availability, inspected version metadata, and executed exploratory tasks across NumPy, SciPy, Pandas, and Statsmodels.',
  },

  2: {
    id: 2,
    number: '02',
    title: 'Working with NumPy Arrays',
    shortTitle: 'NumPy Arrays & Operations',
    aim: 'To create, index, slice, reshape, manipulate, and perform vectorized mathematical and statistical operations on one-dimensional and multi-dimensional NumPy arrays.',
    softwareRequirements: [
      'Python 3.12 WebAssembly Runtime',
      'NumPy Library',
      'Interactive NumPy Grid Simulator',
    ],
    introduction:
      'The ndarray (N-dimensional array) is the foundational data structure of scientific Python. Unlike standard Python lists, NumPy arrays store homogeneous typed elements in contiguous memory blocks, enabling hardware-accelerated vectorized operations, broadcasting, fancy indexing, and fast linear algebra.',
    theory: [
      {
        heading: 'Array Attributes & Memory Layout',
        points: [
          'ndim returns the number of axes (dimensions); shape returns a tuple of integers indicating size along each axis; size gives total element count.',
          'Vectorized operations apply arithmetic element-by-element without Python for-loops.',
        ],
      },
      {
        heading: 'Indexing, Masking & Reshaping',
        points: [
          'Basic slicing (arr[start:stop:step]) returns a view without copying memory.',
          'Fancy indexing (arr[[0, 2, 4]]) and Boolean masking (arr[arr > 25]) return filtered copies.',
          'reshape(), flatten(), and transpose (.T) alter array geometry while preserving elements.',
        ],
      },
    ],
    activities: [
      {
        id: 'exp2_act1',
        number: 1,
        title: 'Activity 1: Creating 1D Arrays',
        description:
          'Create a one-dimensional NumPy array from a Python list and inspect its type and elements.',
        code: `import numpy as np

arr = np.array([10, 20, 30, 40, 50])
print("Array:", arr)
print("Type:", type(arr))
print("Data Type:", arr.dtype)
print("Arange 0 to 10 step 2:", np.arange(0, 10, 2))`,
        expectedOutput: `Array: [10 20 30 40 50]
Type: <class 'numpy.ndarray'>
Data Type: int64 (or int32)
Arange 0 to 10 step 2: [0 2 4 6 8]`,
      },
      {
        id: 'exp2_act2',
        number: 2,
        title: 'Activity 2: Multidimensional Arrays',
        description:
          'Create a 2D array (matrix) and inspect ndim, shape, and total element size.',
        code: `import numpy as np

arr = np.array([[10, 20, 30],
                [40, 50, 60]])

print(arr)
print("Dimensions:", arr.ndim)
print("Shape:", arr.shape)
print("Size:", arr.size)`,
        expectedOutput: `[[10 20 30]
 [40 50 60]]
Dimensions: 2
Shape: (2, 3)
Size: 6`,
      },
      {
        id: 'exp2_act3',
        number: 3,
        title: 'Activity 3: Array Indexing and Slicing',
        description:
          'Access individual elements and sub-ranges in both 1D and 2D arrays using positive/negative indices and slice ranges.',
        code: `import numpy as np

arr1d = np.array([10, 20, 30, 40, 50, 60])
print("First element:", arr1d[0])
print("Last element:", arr1d[-1])
print("Slice [1:4]:", arr1d[1:4])
print("Every 2nd element:", arr1d[::2])

mat = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print("Element at row 1, col 2:", mat[1, 2])
print("Submatrix rows 0:2, cols 1:3:\\n", mat[0:2, 1:3])`,
        expectedOutput: `First element: 10
Last element: 60
Slice [1:4]: [20 30 40]
Every 2nd element: [10 30 50]
Element at row 1, col 2: 6
Submatrix rows 0:2, cols 1:3:
 [[2 3]
  [5 6]]`,
      },
      {
        id: 'exp2_act4',
        number: 4,
        title: 'Activity 4: Fancy Indexing',
        description:
          'Select non-contiguous elements by passing a list or array of integer index positions.',
        code: `import numpy as np

arr = np.array([100, 200, 300, 400, 500, 600])
indices = [0, 2, 5]
print("Selected elements at [0, 2, 5]:", arr[indices])

mat = np.array([[11, 12], [21, 22], [31, 32]])
print("Rows 0 and 2:\\n", mat[[0, 2]])
print("Specific pairs (0,1) and (2,0):", mat[[0, 2], [1, 0]])`,
        expectedOutput: `Selected elements at [0, 2, 5]: [100 300 600]
Rows 0 and 2:
 [[11 12]
  [31 32]]
Specific pairs (0,1) and (2,0): [12 31]`,
      },
      {
        id: 'exp2_act5',
        number: 5,
        title: 'Activity 5: Boolean Masking',
        description:
          'Filter array elements dynamically using relational and logical condition masks.',
        code: `import numpy as np

marks = np.array([45, 78, 92, 55, 84, 39, 96])
pass_mask = marks >= 50
distinction_mask = (marks >= 80) & (marks <= 100)

print("Boolean Pass Mask:", pass_mask)
print("Passed Marks:", marks[pass_mask])
print("Distinction Marks:", marks[distinction_mask])
print("Count of Passed Students:", np.sum(pass_mask))`,
        expectedOutput: `Boolean Pass Mask: [False  True  True  True  True False  True]
Passed Marks: [78 92 55 84 96]
Distinction Marks: [92 84 96]
Count of Passed Students: 5`,
      },
      {
        id: 'exp2_act6',
        number: 6,
        title: 'Activity 6: Array Reshaping',
        description:
          'Transform array dimensions using reshape(), flatten(), and transpose().',
        code: `import numpy as np

arr = np.arange(1, 7)
reshaped = arr.reshape(2, 3)
transposed = reshaped.transpose()
flattened = reshaped.flatten()

print("Original 1D:", arr)
print("Reshaped (2x3):\\n", reshaped)
print("Transposed (3x2):\\n", transposed)
print("Flattened back to 1D:", flattened)`,
        expectedOutput: `Original 1D: [1 2 3 4 5 6]
Reshaped (2x3):
 [[1 2 3]
  [4 5 6]]
Transposed (3x2):
 [[1 4]
  [2 5]
  [3 6]]
Flattened back to 1D: [1 2 3 4 5 6]`,
      },
      {
        id: 'exp2_act7',
        number: 7,
        title: 'Activity 7: Mathematical & Statistical Operations',
        description:
          'Perform element-wise arithmetic and compute mean, median, standard deviation, minimum, and maximum.',
        code: `import numpy as np

a = np.array([10, 20, 30, 40])
b = np.array([2, 4, 5, 8])

print("Addition:", a + b)
print("Subtraction:", a - b)
print("Multiplication:", a * b)
print("Division:", a / b)
print("Mean of a:", np.mean(a))
print("Median of a:", np.median(a))
print("Std Dev of a:", round(np.std(a), 4))
print("Min:", np.min(a), "Max:", np.max(a))`,
        expectedOutput: `Addition: [12 24 35 48]
Subtraction: [ 8 16 25 32]
Multiplication: [ 20  80 150 320]
Division: [5. 5. 6. 5.]
Mean of a: 25.0
Median of a: 25.0
Std Dev of a: 11.1803
Min: 10 Max: 40`,
      },
      {
        id: 'exp2_act8',
        number: 8,
        title: 'Activity 8: Array Manipulation',
        description:
          'Combine, split, sort, and deduplicate arrays using concatenate(), split(), sort(), and unique().',
        code: `import numpy as np

x = np.array([30, 10, 20])
y = np.array([50, 20, 40])

combined = np.concatenate((x, y))
print("Concatenated:", combined)
print("Sorted:", np.sort(combined))
print("Unique values:", np.unique(combined))

parts = np.split(combined, 3)
print("Split into 3 parts:", [p.tolist() for p in parts])`,
        expectedOutput: `Concatenated: [30 10 20 50 20 40]
Sorted: [10 20 20 30 40 50]
Unique values: [10 20 30 40 50]
Split into 3 parts: [[30, 10], [20, 50], [20, 40]]`,
      },
    ],
    learningOutcomes: [
      'Construct 1D and 2D NumPy ndarrays and inspect ndim, shape, and size.',
      'Extract subsets accurately using slicing, fancy indexing, and Boolean conditions.',
      'Transform array shapes using reshape, flatten, and transpose.',
      'Compute vectorized arithmetic, descriptive statistics, and array combinations.',
    ],
    defaultReportProgram: `import numpy as np

arr = np.array([[10, 20, 30], [40, 50, 60]])
print("Shape:", arr.shape, "Dimensions:", arr.ndim)
print("Filtered (>25):", arr[arr > 25])
print("Reshaped (3x2):\\n", arr.reshape(3, 2))
print("Mean:", np.mean(arr), "Std:", round(np.std(arr), 3))`,
    defaultReportOutput: `Shape: (2, 3) Dimensions: 2
Filtered (>25): [30 40 50 60]
Reshaped (3x2):
 [[10 20]
  [30 40]
  [50 60]]
Mean: 35.0 Std: 17.078`,
    defaultReportResult:
      'Successfully created 1D and 2D NumPy arrays and executed indexing, boolean masking, reshaping, statistical functions, and array manipulation.',
  },

  3: {
    id: 3,
    number: '03',
    title: 'Working with Pandas DataFrames',
    shortTitle: 'Pandas DataFrames',
    aim: 'To create, explore, select, filter, clean, sort, group, manipulate, and combine structured tabular datasets using Pandas DataFrames.',
    softwareRequirements: [
      'Python 3.12 WebAssembly Runtime',
      'Pandas & NumPy Libraries',
      'Sample & User-Uploaded CSV Datasets',
    ],
    introduction:
      'Pandas is Python’s primary toolkit for labeled tabular data manipulation. Its two core structures—Series (1D labeled array) and DataFrame (2D labeled table with heterogeneous columns)—streamline exploratory analysis, cleaning missing records, relational joins, and split-apply-combine aggregations.',
    theory: [
      {
        heading: 'Label-Based vs Position-Based Selection',
        points: [
          'df.loc[row_label, col_label] selects data strictly by index and column labels (inclusive slicing).',
          'df.iloc[row_pos, col_pos] selects data strictly by integer position (exclusive end slicing).',
        ],
      },
      {
        heading: 'Data Cleaning & Aggregation',
        points: [
          'Missing values (NaN / None) are detected via isnull() / notnull() and resolved via dropna() or fillna().',
          'groupby() splits data into groups, applies aggregation functions (mean, sum, count), and combines results.',
          'pd.concat() stacks DataFrames vertically/horizontally; pd.merge() performs SQL-style joins on key columns.',
        ],
      },
    ],
    activities: [
      {
        id: 'exp3_act1',
        number: 1,
        title: 'Activity 1: Creating a DataFrame',
        description:
          'Create a Pandas DataFrame from a Python dictionary and display its formatted table.',
        code: `import pandas as pd

data = {
    'Name': ['Arun', 'Bala', 'Chitra', 'Divya'],
    'Age': [20, 21, 20, 22],
    'Marks': [85, 90, 78, 95]
}

df = pd.DataFrame(data)
print(df)`,
        expectedOutput: `     Name  Age  Marks
0    Arun   20     85
1    Bala   21     90
2  Chitra   20     78
3   Divya   22     95`,
      },
      {
        id: 'exp3_act2',
        number: 2,
        title: 'Activity 2: Exploring DataFrames',
        description:
          'Inspect head(), tail(), info(), describe(), shape, columns, and dtypes on the preloaded sample.csv dataset.',
        code: `import pandas as pd

df = pd.read_csv("sample.csv")
print("Head (3 rows):\\n", df.head(3))
print("\\nTail (2 rows):\\n", df.tail(2))
print("\\nShape:", df.shape)
print("Columns:", list(df.columns))
print("\\nData Types:\\n", df.dtypes)
print("\\nInfo:")
df.info()
print("\\nDescribe:\\n", df.describe())`,
        expectedOutput: `Displays first 3 rows, last 2 rows, shape (8, 6), column names, data types, non-null info, and statistical summary.`,
      },
      {
        id: 'exp3_act3',
        number: 3,
        title: 'Activity 3: Selecting Rows and Columns (loc & iloc)',
        description:
          'Use label-based loc[] and integer-position iloc[] indexing to slice rows and specific columns.',
        code: `import pandas as pd

df = pd.DataFrame({
    'Name': ['Arun', 'Bala', 'Chitra', 'Divya'],
    'Age': [20, 21, 20, 22],
    'Marks': [85, 90, 78, 95]
}, index=['S1', 'S2', 'S3', 'S4'])

print("Using loc['S2', 'Marks']:", df.loc['S2', 'Marks'])
print("Using loc['S1':'S3', ['Name', 'Marks']]:\\n", df.loc['S1':'S3', ['Name', 'Marks']])
print("\\nUsing iloc[1:3, 0:2]:\\n", df.iloc[1:3, 0:2])`,
        expectedOutput: `Using loc['S2', 'Marks']: 90
Using loc['S1':'S3', ['Name', 'Marks']]:
      Name  Marks
S1    Arun     85
S2    Bala     90
S3  Chitra     78

Using iloc[1:3, 0:2]:
      Name  Age
S2    Bala   21
S3  Chitra   20`,
      },
      {
        id: 'exp3_act4',
        number: 4,
        title: 'Activity 4: Filtering Data with Conditions',
        description:
          'Filter student records using single and compound Boolean conditions.',
        code: `import pandas as pd

df = pd.read_csv("sample.csv")
high_marks = df[df['Marks'] >= 88]
young_toppers = df[(df['Age'] <= 21) & (df['Attendance'] >= 90)]

print("Students with Marks >= 88:\\n", high_marks[['Name', 'Marks']])
print("\\nAge <= 21 and Attendance >= 90:\\n", young_toppers[['Name', 'Age', 'Attendance']])`,
        expectedOutput: `Students with Marks >= 88:
             Name  Marks
1    Bala Murugan     90
3     Divya Priya     95
5   Fathima Begum     88
7      Harini Sri     91`,
      },
      {
        id: 'exp3_act5',
        number: 5,
        title: 'Activity 5: Handling Missing Values',
        description:
          'Detect missing values with isnull() / notnull(), drop incomplete records with dropna(), and impute missing scores with fillna().',
        code: `import pandas as pd

df = pd.read_csv("students_missing.csv")
print("Original DataFrame:\\n", df)
print("\\nMissing count per column:\\n", df.isnull().sum())
print("\\nRows where Python is notnull:\\n", df[df['Python'].notnull()][['Name', 'Python']])
print("\\nAfter dropna():\\n", df.dropna())

filled = df.copy()
filled['Python'] = filled['Python'].fillna(filled['Python'].mean())
filled['Statistics'] = filled['Statistics'].fillna(filled['Statistics'].median())
filled['Grade'] = filled['Grade'].fillna('B')
print("\\nAfter fillna() with mean/median:\\n", filled)`,
        expectedOutput: `Displays null counts (Python: 2, Statistics: 1, Grade: 1), dropna() keeping 2 complete rows, and fillna() imputing mean/median.`,
      },
      {
        id: 'exp3_act6',
        number: 6,
        title: 'Activity 6: Sorting and Grouping',
        description:
          'Sort records by numeric columns, count category frequencies with value_counts(), and compute group aggregations with groupby().',
        code: `import pandas as pd

df = pd.DataFrame({
    'Name': ['Arun', 'Bala', 'Chitra', 'Divya', 'Eswar', 'Fathima'],
    'Batch': ['A', 'B', 'A', 'B', 'A', 'B'],
    'Marks': [85, 90, 78, 95, 82, 88]
})

print("Sorted by Marks descending:\\n", df.sort_values(by='Marks', ascending=False))
print("\\nBatch Counts:\\n", df['Batch'].value_counts())
print("\\nGroupby Batch (mean, min, max):\\n", df.groupby('Batch')['Marks'].agg(['mean', 'min', 'max']))`,
        expectedOutput: `Sorted DataFrame, Batch value_counts (A: 3, B: 3), and Batch-wise mean/min/max Marks.`,
      },
      {
        id: 'exp3_act7',
        number: 7,
        title: 'Activity 7: Data Manipulation (Add, Update, Delete)',
        description:
          'Add computed columns, update specific cells, and drop unwanted columns or rows.',
        code: `import pandas as pd

df = pd.DataFrame({
    'Name': ['Arun', 'Bala', 'Chitra', 'Divya'],
    'Marks': [85, 90, 78, 95]
})

df['Grade'] = ['A' if m >= 90 else 'B' for m in df['Marks']]
df.loc[df['Name'] == 'Chitra', 'Marks'] = 81
print("After adding Grade & updating Chitra:\\n", df)

df_dropped = df.drop(columns=['Grade']).drop(index=[0])
print("\\nAfter dropping Grade column and row 0:\\n", df_dropped)`,
        expectedOutput: `Adds Grade column, updates Chitra's Marks to 81, and drops Grade and row 0.`,
      },
      {
        id: 'exp3_act8',
        number: 8,
        title: 'Activity 8: Combining DataFrames (concat & merge)',
        description:
          'Combine datasets vertically using pd.concat() and join relational tables by a shared key using pd.merge().',
        code: `import pandas as pd

batch1 = pd.DataFrame({'ID': [1, 2], 'Name': ['Arun', 'Bala']})
batch2 = pd.DataFrame({'ID': [3, 4], 'Name': ['Chitra', 'Divya']})
all_students = pd.concat([batch1, batch2], ignore_index=True)
print("Concatenated Students:\\n", all_students)

scores = pd.DataFrame({'ID': [1, 2, 3, 4], 'Score': [88, 92, 81, 95]})
merged = pd.merge(all_students, scores, on='ID', how='inner')
print("\\nMerged with Scores:\\n", merged)`,
        expectedOutput: `Concatenated 4-row student table and inner-merged table matching ID with Score.`,
      },
    ],
    learningOutcomes: [
      'Construct and inspect Pandas DataFrames using summary and metadata methods.',
      'Select subsets accurately using loc[] and iloc[] and filter via compound predicates.',
      'Identify and resolve missing values using isnull(), dropna(), and fillna().',
      'Perform grouping, sorting, column updates, and relational joins with concat() and merge().',
    ],
    defaultReportProgram: `import pandas as pd

df = pd.read_csv("students_missing.csv")
print("Missing counts:\\n", df.isnull().sum())
clean = df.fillna({'Python': df['Python'].mean(), 'Statistics': df['Statistics'].median(), 'Grade': 'B'})
print("\\nCleaned DataFrame:\\n", clean)
print("\\nAverage Python by Grade:\\n", clean.groupby('Grade')['Python'].mean())`,
    defaultReportOutput: `Missing counts:
StudentID     0
Name          0
Python        2
Statistics    1
Grade         1
Cleaned DataFrame and Grade-wise Python mean displayed.`,
    defaultReportResult:
      'Successfully created, explored, filtered, cleaned, grouped, and merged Pandas DataFrames.',
  },

  4: {
    id: 4,
    number: '04',
    title: 'Reading Data from Text Files, Excel, and the Web & Descriptive Analytics on Iris Dataset',
    shortTitle: 'Data Ingestion & Iris Analytics',
    aim: 'To read structured data from CSV, TXT, Excel, and web sources using Pandas and perform comprehensive descriptive analytics, visualizations, and species-wise interpretation on the 150-sample Iris dataset.',
    softwareRequirements: [
      'Python 3.12 WebAssembly Runtime',
      'Pandas, NumPy, Matplotlib, Scikit-Learn',
      'Bundled 150-Sample Iris Dataset (iris.csv), sample.csv, sample.txt, sample.xlsx',
    ],
    introduction:
      'Data science pipelines begin by ingesting external data from flat text files, delimited spreadsheets, Excel workbooks, or remote HTTP endpoints. Once loaded, descriptive analytics summarizes central tendency, dispersion, shape, and subgroup patterns before predictive modeling.',
    theory: [
      {
        heading: 'Data Ingestion Formats',
        points: [
          'pd.read_csv() reads comma- or delimiter-separated text files (.csv, .txt with sep="\\t").',
          'pd.read_excel() reads .xlsx workbooks (requires openpyxl in standard Python environments).',
          'Remote URLs (e.g., GitHub raw CSVs) depend on network availability, CORS policies in browser sandboxes, and stable upstream endpoints.',
        ],
      },
      {
        heading: 'Descriptive Statistics on the Iris Dataset',
        points: [
          'Ronald Fisher’s Iris dataset contains 150 observations across 3 species (Setosa, Versicolor, Virginica) and 4 measurements: sepal length, sepal width, petal length, and petal width (in cm).',
          'Measures of central tendency (mean, median) and dispersion (std, min, max, IQR) reveal how petal dimensions strongly separate the species.',
        ],
      },
    ],
    activities: [
      {
        id: 'exp4_act1',
        number: 1,
        title: 'Activity 1: Reading CSV and TXT Files',
        description:
          'Load both comma-separated (sample.csv) and tab-delimited text (sample.txt) files from the virtual lab filesystem.',
        code: `import pandas as pd

df_csv = pd.read_csv("sample.csv")
print("CSV File (sample.csv):")
print(df_csv.head())

df_txt = pd.read_csv("sample.txt", sep="\\t")
print("\\nTab-Delimited Text File (sample.txt):")
print(df_txt.head())`,
        expectedOutput: `Displays top 5 rows of sample.csv and tab-delimited sample.txt.`,
      },
      {
        id: 'exp4_act2',
        number: 2,
        title: 'Activity 2: Reading Excel Files (.xlsx)',
        description:
          'Demonstrate loading sample.xlsx with pd.read_excel(). If openpyxl is unavailable offline in browser WASM, inspect the Dataset Explorer or fall back cleanly.',
        code: `import pandas as pd

try:
    df_xlsx = pd.read_excel("sample.xlsx")
    print("Loaded sample.xlsx via openpyxl:")
    print(df_xlsx.head())
except ImportError as err:
    print("Browser WASM Limitation:", err)
    print("Fallback: Reading equivalent CSV or use Dataset Explorer Excel uploader.")
    print(pd.read_csv("sample.csv").head())`,
        expectedOutput: `Loads sample.xlsx when openpyxl wheel is available, or transparently reports the browser limitation and loads the CSV fallback.`,
        note: 'In desktop Python, install openpyxl (`pip install openpyxl`) to enable pd.read_excel(). Our Dataset Explorer also parses .xlsx files natively in the browser via SheetJS.',
      },
      {
        id: 'exp4_act3',
        number: 3,
        title: 'Activity 3: Reading Data from the Web (URL)',
        description:
          'Attempt loading a public Iris CSV URL via Pyodide HTTP / urllib with graceful error handling explaining internet connectivity, CORS, and data source availability.',
        code: `import pandas as pd
from pyodide.http import open_url

url = "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/iris.csv"
try:
    df_web = pd.read_csv(open_url(url))
    print("Successfully fetched remote CSV! Shape:", df_web.shape)
    print(df_web.head(3))
except Exception as e:
    print("Remote fetch failed (offline / CORS / endpoint unavailable):", e)
    print("Using bundled local iris.csv instead:")
    print(pd.read_csv("iris.csv").head(3))`,
        expectedOutput: `Fetches remote CSV if network & CORS allow, otherwise transparently explains the connectivity failure and falls back to iris.csv.`,
        note: 'Reading from web URLs requires active internet connectivity, an available server endpoint, and browser CORS headers.',
      },
      {
        id: 'exp4_act4',
        number: 4,
        title: 'Activity 4: Loading the 150-Sample Iris Dataset',
        description:
          'Load the standard 150-sample Iris dataset from scikit-learn (or iris.csv) and inspect species distribution.',
        code: `import pandas as pd
from sklearn.datasets import load_iris

iris = load_iris()
df = pd.DataFrame(iris.data, columns=['sepal_length', 'sepal_width', 'petal_length', 'petal_width'])
df['species'] = [iris.target_names[i].capitalize() for i in iris.target]

print("Dataset Shape:", df.shape)
print("\\nSpecies Counts:\\n", df['species'].value_counts())
print("\\nFirst 5 Rows:\\n", df.head())`,
        expectedOutput: `Dataset Shape: (150, 5)
Species Counts: 50 Setosa, 50 Versicolor, 50 Virginica.`,
      },
      {
        id: 'exp4_act5',
        number: 5,
        title: 'Activity 5: Descriptive Analytics on Iris',
        description:
          'Execute head(), tail(), shape, info(), describe(), mean(), median(), std(), min(), and max() on the Iris dataset.',
        code: `import pandas as pd

df = pd.read_csv("iris.csv")
print("Shape:", df.shape)
print("\\n--- info() ---")
df.info()
print("\\n--- describe() ---")
print(df.describe().round(3))
print("\\n--- Mean ---")
print(df.mean(numeric_only=True).round(3))
print("\\n--- Median ---")
print(df.median(numeric_only=True).round(3))
print("\\n--- Standard Deviation ---")
print(df.std(numeric_only=True).round(3))
print("\\n--- Min & Max ---")
print("Min:\\n", df.min(numeric_only=True))
print("Max:\\n", df.max(numeric_only=True))`,
        expectedOutput: `Exact statistics: sepal_length mean=5.843, std=0.828; petal_length mean=3.758, std=1.765 (highest dispersion).`,
      },
      {
        id: 'exp4_act6',
        number: 6,
        title: 'Activity 6: Matplotlib Visualizations on Iris',
        description:
          'Generate Histogram, Scatter Plot, Box Plot, Species Bar Chart, and Correlation Heatmap right inside the browser output panel.',
        code: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

df = pd.read_csv("iris.csv")
fig, axes = plt.subplots(2, 2, figsize=(10, 8))

# 1. Histogram of Petal Length
axes[0, 0].hist(df['petal_length'], bins=15, color='#2563EB', edgecolor='white')
axes[0, 0].set_title('Petal Length Histogram')
axes[0, 0].set_xlabel('Petal Length (cm)')

# 2. Scatter Plot (Petal Length vs Petal Width)
colors = {'Setosa': '#2563EB', 'Versicolor': '#059669', 'Virginica': '#D97706'}
for sp, grp in df.groupby('species'):
    axes[0, 1].scatter(grp['petal_length'], grp['petal_width'], label=sp, color=colors[sp], alpha=0.8)
axes[0, 1].set_title('Petal Length vs Width')
axes[0, 1].legend()

# 3. Box Plot of Numerical Features
df[['sepal_length', 'sepal_width', 'petal_length', 'petal_width']].boxplot(ax=axes[1, 0])
axes[1, 0].set_title('Feature Box Plot')
axes[1, 0].tick_params(axis='x', rotation=15)

# 4. Correlation Heatmap
corr = df.corr(numeric_only=True)
im = axes[1, 1].imshow(corr, cmap='Blues', vmin=-1, vmax=1)
axes[1, 1].set_xticks(range(4))
axes[1, 1].set_yticks(range(4))
axes[1, 1].set_xticklabels(['SL', 'SW', 'PL', 'PW'])
axes[1, 1].set_yticklabels(['SL', 'SW', 'PL', 'PW'])
axes[1, 1].set_title('Correlation Heatmap')
for i in range(4):
    for j in range(4):
        axes[1, 1].text(j, i, f"{corr.iloc[i, j]:.2f}", ha='center', va='center', color='black', fontsize=9)

plt.tight_layout()
print("Generated 4-panel Iris exploratory figure.")`,
        expectedOutput: `Renders a 2x2 Matplotlib PNG figure containing Histogram, Scatter Plot, Box Plot, and Correlation Heatmap.`,
      },
      {
        id: 'exp4_act7',
        number: 7,
        title: 'Activity 7: Group-wise Species Analysis',
        description:
          'Calculate the mean, minimum, and maximum values of every feature grouped by Iris species.',
        code: `import pandas as pd

df = pd.read_csv("iris.csv")
summary = df.groupby('species').agg(['mean', 'min', 'max']).round(2)
print("Species-wise Mean, Min, and Max:")
print(summary.to_string())`,
        expectedOutput: `Shows Setosa (petal_length mean 1.46), Versicolor (4.26), and Virginica (5.55) across all 4 features.`,
      },
    ],
    learningOutcomes: [
      'Ingest CSV, tab-delimited TXT, Excel workbooks, and remote web datasets with Pandas.',
      'Compute and interpret central tendency and dispersion metrics across 150 Iris samples.',
      'Generate histograms, scatter plots, box plots, bar charts, and correlation heatmaps.',
      'Formulate data-driven interpretations using group-wise species statistics.',
    ],
    defaultReportProgram: `import pandas as pd

df = pd.read_csv("iris.csv")
print("Iris Shape:", df.shape)
print("\\nDescriptive Statistics:\\n", df.describe().round(3))
print("\\nGroup-wise Means:\\n", df.groupby('species').mean(numeric_only=True).round(3))
print("\\nCorrelation Matrix:\\n", df.corr(numeric_only=True).round(3))`,
    defaultReportOutput: `Iris Shape: (150, 5)
Mean Petal Length: Setosa=1.462, Versicolor=4.260, Virginica=5.552
Highest Std Dev: petal_length (1.765 cm)
Strongest Correlation: petal_length & petal_width (r = 0.963)`,
    defaultReportResult:
      'Successfully read datasets from CSV, TXT, Excel, and Web formats and performed full descriptive analytics and species-wise statistical interpretation on the Iris dataset.',
  },
};
