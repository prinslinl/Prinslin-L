import { CodingExercise, ExperimentId, MCQQuestion, VivaQuestion } from '../types/lab';

export interface ExperimentAssessmentBank {
  mcqs: MCQQuestion[];
  exercises: CodingExercise[];
  viva: VivaQuestion[];
}

export const ASSESSMENTS_DATA: Record<ExperimentId, ExperimentAssessmentBank> = {
  1: {
    mcqs: [
      {
        id: 'e1_q1',
        question: 'Which command is used inside a Jupyter Notebook cell to install a Python package via pip?',
        options: ['pip install package', '!pip install package', '#pip install package', 'import pip package'],
        correctIndex: 1,
        explanation: 'Prefixing with ! executes the line as a shell command inside Jupyter/Colab notebooks.',
      },
      {
        id: 'e1_q2',
        question: 'Which attribute prints the installed version string of NumPy or Pandas?',
        options: ['np.version()', 'np.__version__', 'np.get_version()', 'np.ver'],
        correctIndex: 1,
        explanation: 'Python scientific packages expose their version string via the dunder attribute __version__.',
      },
      {
        id: 'e1_q3',
        question: 'Which library provides the foundational ndarray object for vectorized numerical computing?',
        options: ['Pandas', 'Statsmodels', 'NumPy', 'Matplotlib'],
        correctIndex: 2,
        explanation: 'NumPy introduces the homogeneous n-dimensional array (ndarray) used by SciPy, Pandas, and Scikit-learn.',
      },
      {
        id: 'e1_q4',
        question: 'Which SciPy submodule is primarily used for probability distributions and hypothesis tests?',
        options: ['scipy.linalg', 'scipy.stats', 'scipy.io', 'scipy.sparse'],
        correctIndex: 1,
        explanation: 'scipy.stats contains distributions (norm, t, binom) and statistical tests (ttest_1samp, chi2_contingency).',
      },
      {
        id: 'e1_q5',
        question: 'What is the primary 2D labeled tabular data structure provided by Pandas?',
        options: ['ndarray', 'DataFrame', 'Series', 'Tuple'],
        correctIndex: 1,
        explanation: 'A Pandas DataFrame represents a 2D labeled table with heterogeneous column types.',
      },
      {
        id: 'e1_q6',
        question: 'Which package is specifically designed for statistical regression models such as OLS with detailed p-values?',
        options: ['Statsmodels', 'Jupyter', 'Pillow', 'Urllib'],
        correctIndex: 0,
        explanation: 'Statsmodels specializes in statistical estimation (OLS, GLM, time series) and inference tables.',
      },
      {
        id: 'e1_q7',
        question: 'In statsmodels.api.OLS(y, X), why is sm.add_constant(X) commonly called?',
        options: [
          'To normalize feature values',
          'To append an intercept column of ones to X',
          'To remove missing rows',
          'To convert X into a Pandas DataFrame',
        ],
        correctIndex: 1,
        explanation: 'statsmodels OLS does not include a y-intercept automatically unless a column of 1s is added via add_constant().',
      },
      {
        id: 'e1_q8',
        question: 'What are the two main cell types in a Jupyter Notebook?',
        options: ['Header and Footer', 'Code and Markdown', 'Script and Binary', 'HTML and SQL'],
        correctIndex: 1,
        explanation: 'Jupyter Notebooks combine executable Code cells with formatted Markdown documentation cells.',
      },
      {
        id: 'e1_q9',
        question: 'Why does browser-based Pyodide simulate !pip install for packages like jupyter?',
        options: [
          'Jupyter has no Python syntax',
          'Jupyter is a host server/UI environment rather than an in-browser WASM math library',
          'Pyodide only supports strings',
          'pip does not exist in Python 3',
        ],
        correctIndex: 1,
        explanation: 'Jupyter runs a host kernel and web interface; inside browser WASM, the lab UI provides the cell interface directly.',
      },
      {
        id: 'e1_q10',
        question: 'Which statement correctly imports Pandas with its conventional alias?',
        options: ['import pandas as pn', 'import pandas as pd', 'from pandas import pd', 'include pandas as pd'],
        correctIndex: 1,
        explanation: 'The universal Python data science convention is `import pandas as pd` and `import numpy as np`.',
      },
    ],
    exercises: [
      {
        id: 'e1_ex1',
        title: 'Inspect Library Versions',
        prompt: 'Import numpy and pandas, then print their __version__ strings clearly.',
        starterCode: `import numpy as np
import pandas as pd

# Print versions below
`,
        solutionCode: `import numpy as np
import pandas as pd

print("NumPy:", np.__version__)
print("Pandas:", pd.__version__)`,
        expectedHints: ['Use np.__version__ and pd.__version__ inside print().'],
        validationPatterns: ['NumPy', 'Pandas'],
      },
      {
        id: 'e1_ex2',
        title: 'NumPy Array Mean & Sum',
        prompt: 'Create a NumPy array [5, 10, 15, 20, 25] and print both its sum and mean.',
        starterCode: `import numpy as np

# Create array and print Sum and Mean
`,
        solutionCode: `import numpy as np

nums = np.array([5, 10, 15, 20, 25])
print("Sum:", np.sum(nums))
print("Mean:", np.mean(nums))`,
        expectedHints: ['Use np.sum() and np.mean() on np.array([5, 10, 15, 20, 25]).'],
        validationPatterns: ['75', '15'],
      },
      {
        id: 'e1_ex3',
        title: 'SciPy Normal Distribution PPF',
        prompt: 'Use scipy.stats.norm.ppf(0.975) to print the critical z-value (approx 1.96) rounded to 2 decimal places.',
        starterCode: `from scipy import stats

# Compute critical z-score for 0.975
`,
        solutionCode: `from scipy import stats

z = stats.norm.ppf(0.975)
print("Z-critical:", round(z, 2))`,
        expectedHints: ['Call stats.norm.ppf(0.975) and round(..., 2).'],
        validationPatterns: ['1.96'],
      },
      {
        id: 'e1_ex4',
        title: 'Pandas Quick Table',
        prompt: 'Create a Pandas DataFrame with columns Course=["FDS", "DBMS"] and Credits=[4, 3], then print it.',
        starterCode: `import pandas as pd

# Create DataFrame and print
`,
        solutionCode: `import pandas as pd

df = pd.DataFrame({'Course': ['FDS', 'DBMS'], 'Credits': [4, 3]})
print(df)`,
        expectedHints: ['Pass a dict with Course and Credits lists to pd.DataFrame().'],
        validationPatterns: ['FDS', 'DBMS'],
      },
      {
        id: 'e1_ex5',
        title: 'Statsmodels Linear Fit',
        prompt: 'Fit OLS on x=[1, 2, 3, 4] and y=[3, 5, 7, 9] with sm.add_constant(x), and print R-squared.',
        starterCode: `import numpy as np
import statsmodels.api as sm

x = np.array([1, 2, 3, 4])
y = np.array([3, 5, 7, 9])
# Fit OLS and print model.rsquared
`,
        solutionCode: `import numpy as np
import statsmodels.api as sm

x = np.array([1, 2, 3, 4])
y = np.array([3, 5, 7, 9])
model = sm.OLS(y, sm.add_constant(x)).fit()
print("R2:", round(model.rsquared, 2))`,
        expectedHints: ['Use sm.OLS(y, sm.add_constant(x)).fit() and print model.rsquared.'],
        validationPatterns: ['1.0'],
      },
    ],
    viva: [
      {
        id: 'e1_v1',
        question: 'What is the difference between Python lists and NumPy arrays?',
        answer:
          'Python lists can hold heterogeneous objects and store pointers non-contiguously, whereas NumPy arrays store homogeneous typed data in contiguous memory, making vectorized math orders of magnitude faster.',
      },
      {
        id: 'e1_v2',
        question: 'How do SciPy and NumPy complement each other?',
        answer:
          'NumPy defines the core ndarray type and basic element-wise operations, while SciPy builds specialized scientific algorithms (statistics, optimization, signal processing, integration) on top of NumPy.',
      },
      {
        id: 'e1_v3',
        question: 'Why do data scientists use Jupyter Notebooks during exploratory analysis?',
        answer:
          'Jupyter lets analysts mix live executable code cells, rich Markdown explanations, equations, and inline charts in one reproducible document while preserving variable state in memory.',
      },
      {
        id: 'e1_v4',
        question: 'When would you choose Statsmodels over Scikit-learn?',
        answer:
          'Statsmodels focuses on statistical inference (confidence intervals, p-values, t-statistics, diagnostics), whereas Scikit-learn focuses on predictive machine learning pipelines and out-of-sample accuracy.',
      },
      {
        id: 'e1_v5',
        question: 'What does `pip` stand for and what repository does it install from?',
        answer:
          '`pip` stands for "Pip Installs Packages" and installs Python libraries primarily from the Python Package Index (PyPI).',
      },
    ],
  },

  2: {
    mcqs: [
      {
        id: 'e2_q1',
        question: 'Which NumPy attribute returns a tuple representing the size along each axis of an array?',
        options: ['arr.ndim', 'arr.shape', 'arr.size', 'arr.dtype'],
        correctIndex: 1,
        explanation: 'arr.shape returns a tuple like (2, 3) for a 2-row, 3-column array.',
      },
      {
        id: 'e2_q2',
        question: 'For arr = np.array([[10, 20, 30], [40, 50, 60]]), what is arr.size?',
        options: ['2', '3', '5', '6'],
        correctIndex: 3,
        explanation: 'arr.size returns the total number of elements in the array (2 x 3 = 6).',
      },
      {
        id: 'e2_q3',
        question: 'What does arr[1:4] return for arr = np.array([10, 20, 30, 40, 50])?',
        options: ['[10, 20, 30]', '[20, 30, 40]', '[20, 30, 40, 50]', '[10, 20, 30, 40]'],
        correctIndex: 1,
        explanation: 'Python/NumPy slices include the start index (1 -> 20) and exclude the stop index (4 -> 50).',
      },
      {
        id: 'e2_q4',
        question: 'Which technique selects elements using an explicit list of index positions like arr[[0, 3, 4]]?',
        options: ['Boolean Masking', 'Fancy Indexing', 'Broadcasting', 'Vectorization'],
        correctIndex: 1,
        explanation: 'Passing an array or list of integer indices is known as Fancy Indexing.',
      },
      {
        id: 'e2_q5',
        question: 'What does arr[arr > 25] perform on a NumPy array?',
        options: ['Sorts the array', 'Boolean Masking', 'Reshapes to 2D', 'Throws a TypeError'],
        correctIndex: 1,
        explanation: 'arr > 25 evaluates to a Boolean array mask used to filter matching elements.',
      },
      {
        id: 'e2_q6',
        question: 'Which method converts a 2D array into a 1D copy?',
        options: ['arr.transpose()', 'arr.flatten()', 'arr.ndim()', 'arr.split()'],
        correctIndex: 1,
        explanation: 'arr.flatten() collapses a multidimensional array into a 1D copy.',
      },
      {
        id: 'e2_q7',
        question: 'If a 2x3 matrix is transposed using .transpose(), what is its new shape?',
        options: ['(2, 3)', '(3, 2)', '(6, 1)', '(1, 6)'],
        correctIndex: 1,
        explanation: 'Transposing swaps rows and columns, turning (2, 3) into (3, 2).',
      },
      {
        id: 'e2_q8',
        question: 'Which NumPy function returns sorted distinct elements with duplicates removed?',
        options: ['np.sort()', 'np.split()', 'np.unique()', 'np.concatenate()'],
        correctIndex: 2,
        explanation: 'np.unique() returns the sorted unique values of an array.',
      },
      {
        id: 'e2_q9',
        question: 'How do you combine two 1D arrays a and b end-to-end into a single 1D array?',
        options: ['np.concatenate((a, b))', 'np.split(a, b)', 'a.reshape(b)', 'np.unique(a, b)'],
        correctIndex: 0,
        explanation: 'np.concatenate((a, b)) joins a sequence of arrays along an existing axis.',
      },
      {
        id: 'e2_q10',
        question: 'What is the median of np.array([10, 20, 30, 40])?',
        options: ['20.0', '25.0', '30.0', '22.5'],
        correctIndex: 1,
        explanation: 'For an even number of sorted values, the median is the average of the two middle values: (20 + 30)/2 = 25.0.',
      },
    ],
    exercises: [
      {
        id: 'e2_ex1',
        title: 'Create & Inspect 3x2 Matrix',
        prompt: 'Create a 2D array with values 1 to 6 in shape (3, 2) and print its shape and ndim.',
        starterCode: `import numpy as np

# Use np.arange(1, 7).reshape(3, 2)
`,
        solutionCode: `import numpy as np

mat = np.arange(1, 7).reshape(3, 2)
print(mat)
print("Shape:", mat.shape, "ndim:", mat.ndim)`,
        expectedHints: ['Use np.arange(1, 7).reshape(3, 2).'],
        validationPatterns: ['(3, 2)', '2'],
      },
      {
        id: 'e2_ex2',
        title: 'Extract Even Numbers via Boolean Mask',
        prompt: 'Given arr = np.array([11, 14, 19, 22, 27, 30]), filter and print only even numbers.',
        starterCode: `import numpy as np

arr = np.array([11, 14, 19, 22, 27, 30])
# Print even numbers using boolean mask
`,
        solutionCode: `import numpy as np

arr = np.array([11, 14, 19, 22, 27, 30])
print("Evens:", arr[arr % 2 == 0])`,
        expectedHints: ['Use arr[arr % 2 == 0].'],
        validationPatterns: ['14', '22', '30'],
      },
      {
        id: 'e2_ex3',
        title: 'Fancy Indexing Selection',
        prompt: 'From arr = np.array([5, 15, 25, 35, 45]), select and print indices 1 and 4 using fancy indexing.',
        starterCode: `import numpy as np

arr = np.array([5, 15, 25, 35, 45])
# Select indices 1 and 4
`,
        solutionCode: `import numpy as np

arr = np.array([5, 15, 25, 35, 45])
print("Selected:", arr[[1, 4]])`,
        expectedHints: ['Use arr[[1, 4]].'],
        validationPatterns: ['15', '45'],
      },
      {
        id: 'e2_ex4',
        title: 'Vectorized Stats Calculation',
        prompt: 'For data = np.array([12, 15, 18, 21, 24]), print the mean, min, and max.',
        starterCode: `import numpy as np

data = np.array([12, 15, 18, 21, 24])
# Compute mean, min, max
`,
        solutionCode: `import numpy as np

data = np.array([12, 15, 18, 21, 24])
print("Mean:", np.mean(data), "Min:", np.min(data), "Max:", np.max(data))`,
        expectedHints: ['Call np.mean(data), np.min(data), np.max(data).'],
        validationPatterns: ['18', '12', '24'],
      },
      {
        id: 'e2_ex5',
        title: 'Concatenate and Deduplicate',
        prompt: 'Concatenate [3, 1, 2] and [2, 4, 1], then print the unique sorted elements.',
        starterCode: `import numpy as np

a = np.array([3, 1, 2])
b = np.array([2, 4, 1])
# Concatenate and find unique values
`,
        solutionCode: `import numpy as np

a = np.array([3, 1, 2])
b = np.array([2, 4, 1])
print("Unique:", np.unique(np.concatenate((a, b))))`,
        expectedHints: ['Combine with np.concatenate((a, b)) then pass to np.unique().'],
        validationPatterns: ['[1 2 3 4]'],
      },
    ],
    viva: [
      {
        id: 'e2_v1',
        question: 'What is the difference between a NumPy view (slicing) and a copy (fancy indexing)?',
        answer:
          'Basic slicing returns a view sharing the original array memory buffer, so modifying it mutates the original array. Fancy indexing and Boolean masking return new independent copies.',
      },
      {
        id: 'e2_v2',
        question: 'What is Broadcasting in NumPy?',
        answer:
          'Broadcasting allows NumPy to perform arithmetic on arrays of different shapes by automatically stretching the smaller dimension when shapes are compatible (e.g., adding a scalar or 1D row vector to a 2D matrix).',
      },
      {
        id: 'e2_v3',
        question: 'How does `flatten()` differ from `ravel()`?',
        answer:
          '`flatten()` always returns a new 1D copy of the array, whereas `ravel()` returns a flattened view whenever possible to avoid extra memory allocation.',
      },
      {
        id: 'e2_v4',
        question: 'Why must the product of dimensions match when calling `reshape()`?',
        answer:
          'Reshaping only changes the stride and shape metadata of the existing elements without adding or deleting values, so total element count (arr.size) must remain constant.',
      },
      {
        id: 'e2_v5',
        question: 'When combining Boolean conditions in NumPy, why do we use `&` and `|` instead of `and` and `or`?',
        answer:
          'Python’s `and`/`or` evaluate a single scalar truth value, which fails on multi-element arrays; bitwise `&` and `|` perform element-wise logical combinations on Boolean ndarrays.',
      },
    ],
  },

  3: {
    mcqs: [
      {
        id: 'e3_q1',
        question: 'Which Pandas method returns the first n rows of a DataFrame (default 5)?',
        options: ['df.top()', 'df.head()', 'df.first()', 'df.start()'],
        correctIndex: 1,
        explanation: 'df.head(n) returns the first n rows of a DataFrame.',
      },
      {
        id: 'e3_q2',
        question: 'Which indexing property selects DataFrame rows and columns strictly by integer positions?',
        options: ['df.loc[]', 'df.iloc[]', 'df.at[]', 'df.select[]'],
        correctIndex: 1,
        explanation: 'iloc stands for integer-location indexing (0-based positions).',
      },
      {
        id: 'e3_q3',
        question: 'What does df.isnull().sum() compute?',
        options: [
          'Total number of rows in the DataFrame',
          'Count of missing (NaN) values in each column',
          'Sum of all numeric values',
          'Number of duplicate rows',
        ],
        correctIndex: 1,
        explanation: 'df.isnull() produces a Boolean DataFrame of nulls, and .sum() counts True values per column.',
      },
      {
        id: 'e3_q4',
        question: 'Which method replaces missing NaN entries with a specified constant or computed statistic?',
        options: ['df.dropna()', 'df.replace_na()', 'df.fillna()', 'df.notnull()'],
        correctIndex: 2,
        explanation: 'df.fillna(value) imputes missing entries with the provided scalar, dictionary, or statistic.',
      },
      {
        id: 'e3_q5',
        question: 'Which Pandas method computes summary statistics (count, mean, std, min, quartiles, max) for numeric columns?',
        options: ['df.info()', 'df.describe()', 'df.dtypes', 'df.shape'],
        correctIndex: 1,
        explanation: 'df.describe() outputs count, mean, std, min, 25%, 50%, 75%, and max.',
      },
      {
        id: 'e3_q6',
        question: 'How do you sort a DataFrame df by Marks from highest to lowest?',
        options: [
          "df.sort_values('Marks', ascending=False)",
          "df.order_by('Marks', desc=True)",
          "df.sort('Marks', reverse=True)",
          "df.groupby('Marks')",
        ],
        correctIndex: 0,
        explanation: 'sort_values(by=..., ascending=False) sorts rows in descending order.',
      },
      {
        id: 'e3_q7',
        question: 'What does df["Department"].value_counts() return?',
        options: [
          'Number of columns',
          'Frequency count of each unique category in Department',
          'Mean of Department',
          'Boolean mask of nulls',
        ],
        correctIndex: 1,
        explanation: 'value_counts() returns a Series containing counts of unique values in descending order.',
      },
      {
        id: 'e3_q8',
        question: 'Which function performs an SQL-style join between two DataFrames on a shared key column?',
        options: ['pd.concat()', 'pd.merge()', 'df.groupby()', 'df.append_col()'],
        correctIndex: 1,
        explanation: 'pd.merge(left, right, on="key", how="inner") performs relational joins.',
      },
      {
        id: 'e3_q9',
        question: 'With df.loc["S1":"S3"], how is the stop label "S3" treated?',
        options: ['Excluded', 'Included', 'Causes KeyError', 'Converted to integer'],
        correctIndex: 1,
        explanation: 'Unlike Python position slicing, label slicing with .loc[] is inclusive of both endpoints.',
      },
      {
        id: 'e3_q10',
        question: 'Which attribute returns a tuple (num_rows, num_columns) without parentheses?',
        options: ['df.shape', 'df.size()', 'df.info', 'df.columns()'],
        correctIndex: 0,
        explanation: 'df.shape is a property returning (rows, columns).',
      },
    ],
    exercises: [
      {
        id: 'e3_ex1',
        title: 'Build & Inspect DataFrame',
        prompt: 'Create a DataFrame with Name=["Asha", "Ravi", "Kiran"] and Score=[88, 76, 94], then print its shape.',
        starterCode: `import pandas as pd

# Create DataFrame and print df.shape
`,
        solutionCode: `import pandas as pd

df = pd.DataFrame({'Name': ['Asha', 'Ravi', 'Kiran'], 'Score': [88, 76, 94]})
print(df)
print("Shape:", df.shape)`,
        expectedHints: ['Use pd.DataFrame({...}) and print df.shape.'],
        validationPatterns: ['(3, 2)', 'Kiran'],
      },
      {
        id: 'e3_ex2',
        title: 'Filter Records in sample.csv',
        prompt: 'Read "sample.csv" and print the Names of students whose Marks are strictly greater than 88.',
        starterCode: `import pandas as pd

df = pd.read_csv("sample.csv")
# Filter Marks > 88 and print Name
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("sample.csv")
print(df[df['Marks'] > 88]['Name'].tolist())`,
        expectedHints: ["Use df[df['Marks'] > 88]['Name']."],
        validationPatterns: ['Bala Murugan', 'Divya Priya', 'Harini Sri'],
      },
      {
        id: 'e3_ex3',
        title: 'Impute Missing Values',
        prompt: 'Read "students_missing.csv", fill missing Python marks with 80, and print the count of remaining nulls in Python.',
        starterCode: `import pandas as pd

df = pd.read_csv("students_missing.csv")
# Fill Python missing values with 80 and verify isnull().sum()
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("students_missing.csv")
df['Python'] = df['Python'].fillna(80)
print("Nulls in Python:", df['Python'].isnull().sum())`,
        expectedHints: ["Use df['Python'].fillna(80) then .isnull().sum()."],
        validationPatterns: ['Nulls in Python: 0'],
      },
      {
        id: 'e3_ex4',
        title: 'GroupBy Mean Calculation',
        prompt: 'Read "students_missing.csv", drop rows with missing Grade, and print mean Statistics score per Grade.',
        starterCode: `import pandas as pd

df = pd.read_csv("students_missing.csv").dropna(subset=['Grade'])
# Group by Grade and compute mean of Statistics
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("students_missing.csv").dropna(subset=['Grade'])
print(df.groupby('Grade')['Statistics'].mean().round(2))`,
        expectedHints: ["Use df.groupby('Grade')['Statistics'].mean()."],
        validationPatterns: ['91.5', '84.5'],
      },
      {
        id: 'e3_ex5',
        title: 'Merge Two DataFrames',
        prompt: 'Merge df1(ID=[1,2], Name=["A","B"]) and df2(ID=[1,2], Dept=["CSE","IT"]) on ID and print the result.',
        starterCode: `import pandas as pd

df1 = pd.DataFrame({'ID': [1, 2], 'Name': ['A', 'B']})
df2 = pd.DataFrame({'ID': [1, 2], 'Dept': ['CSE', 'IT']})
# Merge on ID
`,
        solutionCode: `import pandas as pd

df1 = pd.DataFrame({'ID': [1, 2], 'Name': ['A', 'B']})
df2 = pd.DataFrame({'ID': [1, 2], 'Dept': ['CSE', 'IT']})
print(pd.merge(df1, df2, on='ID'))`,
        expectedHints: ["Call pd.merge(df1, df2, on='ID')."],
        validationPatterns: ['CSE', 'IT'],
      },
    ],
    viva: [
      {
        id: 'e3_v1',
        question: 'Explain the difference between `loc` and `iloc` in Pandas.',
        answer:
          '`loc` accesses rows and columns by explicit index/column labels (and includes the stop label in slices), whereas `iloc` accesses by 0-based integer positions (excluding the stop index).',
      },
      {
        id: 'e3_v2',
        question: 'When should you use `fillna()` instead of `dropna()`?',
        answer:
          'Use `dropna()` when missing rows are few and random; use `fillna()` (with mean, median, mode, or domain defaults) when dropping rows would discard too much valuable training or analysis data.',
      },
      {
        id: 'e3_v3',
        question: 'What is the split-apply-combine pattern in `groupby()`?',
        answer:
          'Pandas splits the DataFrame into subsets by key values, applies an aggregation or transformation to each subset independently, and combines the results into a new summary object.',
      },
      {
        id: 'e3_v4',
        question: 'How does `pd.concat()` differ from `pd.merge()`?',
        answer:
          '`pd.concat()` stacks DataFrames along rows or columns by axis/index alignment, whereas `pd.merge()` joins two tables based on matching values in one or more shared key columns (like SQL JOIN).',
      },
      {
        id: 'e3_v5',
        question: 'What information does `df.info()` display that `df.describe()` does not?',
        answer:
          '`df.info()` reports column data types (dtypes), non-null counts per column, index range, and memory footprint, whereas `df.describe()` outputs statistical quantiles and dispersion.',
      },
    ],
  },

  4: {
    mcqs: [
      {
        id: 'e4_q1',
        question: 'Which parameter in pd.read_csv() reads a tab-separated text file?',
        options: ['delimiter="comma"', 'sep="\\t"', 'format="txt"', 'tab=True'],
        correctIndex: 1,
        explanation: 'Passing sep="\\t" instructs Pandas to split columns on tab characters.',
      },
      {
        id: 'e4_q2',
        question: 'How many total flower observations and numerical features are in the standard Iris dataset?',
        options: ['100 samples, 3 features', '150 samples, 4 features', '200 samples, 5 features', '150 samples, 2 features'],
        correctIndex: 1,
        explanation: 'The Iris dataset contains 150 samples (50 per species) and 4 numerical features plus 1 species target.',
      },
      {
        id: 'e4_q3',
        question: 'Which Iris species has the highest average petal length?',
        options: ['Setosa', 'Versicolor', 'Virginica', 'All are equal'],
        correctIndex: 2,
        explanation: 'Iris Virginica has the highest average petal length (~5.55 cm), compared to Versicolor (~4.26 cm) and Setosa (~1.46 cm).',
      },
      {
        id: 'e4_q4',
        question: 'Which numerical feature in the Iris dataset exhibits the highest standard deviation?',
        options: ['sepal_width', 'petal_width', 'sepal_length', 'petal_length'],
        correctIndex: 3,
        explanation: 'petal_length has the widest spread across species, with std ≈ 1.765 cm.',
      },
      {
        id: 'e4_q5',
        question: 'What is the approximate Pearson correlation between petal_length and petal_width in the Iris dataset?',
        options: ['0.12 (Weak)', '-0.42 (Negative)', '0.96 (Very Strong Positive)', '0.00 (No Correlation)'],
        correctIndex: 2,
        explanation: 'petal_length and petal_width have a very strong positive linear correlation of r ≈ 0.963.',
      },
      {
        id: 'e4_q6',
        question: 'Which optional engine library does Pandas typically require to read modern .xlsx Excel files?',
        options: ['openpyxl', 'matplotlib', 'statsmodels', 'scipy'],
        correctIndex: 0,
        explanation: 'Pandas delegates .xlsx parsing to openpyxl (or xlrd for legacy .xls files).',
      },
      {
        id: 'e4_q7',
        question: 'Which chart type best visualizes quartiles, median, and potential outliers in a numeric column?',
        options: ['Pie Chart', 'Box Plot', 'Bar Chart', 'Line Chart'],
        correctIndex: 1,
        explanation: 'A Box Plot displays Q1, median, Q3, whiskers (1.5×IQR), and individual outlier points.',
      },
      {
        id: 'e4_q8',
        question: 'Which Iris species is linearly separable from the other two primarily by its small petal dimensions?',
        options: ['Virginica', 'Versicolor', 'Setosa', 'None'],
        correctIndex: 2,
        explanation: 'Iris Setosa has petal lengths between 1.0–1.9 cm, completely separated from Versicolor (3.0–5.1 cm) and Virginica (4.5–6.9 cm).',
      },
      {
        id: 'e4_q9',
        question: 'Why might loading a CSV directly from a web URL fail in a browser or lab script?',
        options: [
          'Pandas cannot read URLs',
          'Network offline, removed endpoint, or browser CORS restrictions',
          'CSV files cannot be hosted on HTTP',
          'Numbers cannot be parsed over HTTP',
        ],
        correctIndex: 1,
        explanation: 'Web ingestion relies on active network connectivity, endpoint availability, and CORS permissions in browser sandboxes.',
      },
      {
        id: 'e4_q10',
        question: 'In Pandas, why is numeric_only=True passed to df.mean(numeric_only=True)?',
        options: [
          'To speed up string concatenation',
          'To prevent TypeError when the DataFrame contains non-numeric text columns like species',
          'To convert integers to booleans',
          'To drop null rows automatically',
        ],
        correctIndex: 1,
        explanation: 'Pandas 2.x requires numeric_only=True so categorical string columns (e.g., species) are excluded from mean/std.',
      },
    ],
    exercises: [
      {
        id: 'e4_ex1',
        title: 'Read Tab-Delimited TXT File',
        prompt: 'Read "sample.txt" using pd.read_csv with sep="\\t" and print the number of rows.',
        starterCode: `import pandas as pd

# Read sample.txt with tab separator and print len(df)
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("sample.txt", sep="\\t")
print("Rows:", len(df))`,
        expectedHints: ['Pass sep="\\t" to pd.read_csv("sample.txt", sep="\\t").'],
        validationPatterns: ['Rows: 5'],
      },
      {
        id: 'e4_ex2',
        title: 'Iris Feature Standard Deviation',
        prompt: 'Read "iris.csv" and print the name of the numerical column with the highest standard deviation.',
        starterCode: `import pandas as pd

df = pd.read_csv("iris.csv")
# Find column with max std
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("iris.csv")
stds = df.std(numeric_only=True)
print("Highest std feature:", stds.idxmax(), round(stds.max(), 3))`,
        expectedHints: ['Compute df.std(numeric_only=True) and call .idxmax().'],
        validationPatterns: ['petal_length'],
      },
      {
        id: 'e4_ex3',
        title: 'Species-wise Mean Petal Length',
        prompt: 'Group "iris.csv" by species and print the mean petal_length rounded to 2 decimal places.',
        starterCode: `import pandas as pd

df = pd.read_csv("iris.csv")
# Group by species and compute mean petal_length
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("iris.csv")
print(df.groupby('species')['petal_length'].mean().round(2))`,
        expectedHints: ["Use df.groupby('species')['petal_length'].mean().round(2)."],
        validationPatterns: ['1.46', '4.26', '5.55'],
      },
      {
        id: 'e4_ex4',
        title: 'Petal Correlation Value',
        prompt: 'Compute and print the Pearson correlation between petal_length and petal_width in "iris.csv" rounded to 3 decimals.',
        starterCode: `import pandas as pd

df = pd.read_csv("iris.csv")
# Compute correlation
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("iris.csv")
r = df['petal_length'].corr(df['petal_width'])
print("Correlation:", round(r, 3))`,
        expectedHints: ["Use df['petal_length'].corr(df['petal_width'])."],
        validationPatterns: ['0.963'],
      },
      {
        id: 'e4_ex5',
        title: 'Detect Sepal Width Outliers (IQR)',
        prompt: 'Using Q1, Q3, and IQR = Q3 - Q1 on sepal_width in "iris.csv", print how many rows fall outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR].',
        starterCode: `import pandas as pd

df = pd.read_csv("iris.csv")
s = df['sepal_width']
# Compute Q1, Q3, IQR and count outliers
`,
        solutionCode: `import pandas as pd

df = pd.read_csv("iris.csv")
s = df['sepal_width']
q1, q3 = s.quantile(0.25), s.quantile(0.75)
iqr = q3 - q1
outliers = s[(s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)]
print("Outliers count:", len(outliers))`,
        expectedHints: ['Use s.quantile(0.25) and s.quantile(0.75) to compute IQR.'],
        validationPatterns: ['Outliers count: 4'],
      },
    ],
    viva: [
      {
        id: 'e4_v1',
        question: 'Which features best distinguish the three Iris species and why?',
        answer:
          'Petal length and petal width provide the sharpest separation: Setosa is completely isolated with small petals (mean 1.46 cm × 0.25 cm), while Versicolor (4.26 cm) and Virginica (5.55 cm) show distinct ranges with minimal overlap.',
      },
      {
        id: 'e4_v2',
        question: 'Are there any outliers in the Iris dataset?',
        answer:
          'Yes. Using the 1.5×IQR rule on `sepal_width`, 4 observations (one low value at 2.0 cm and three high values at 4.1, 4.2, and 4.4 cm) lie outside the interquartile whiskers.',
      },
      {
        id: 'e4_v3',
        question: 'What is the difference between mean and median, and when do they diverge?',
        answer:
          'The mean is the arithmetic average sensitive to extreme values; the median is the 50th percentile middle value. They diverge when a distribution is skewed or contains outliers.',
      },
      {
        id: 'e4_v4',
        question: 'Why must web-hosted datasets be handled with exception blocks?',
        answer:
          'Remote CSV URLs can fail due to DNS/internet outages, HTTP 404/500 errors, rate limits, or browser CORS restrictions; try/except handling keeps data pipelines resilient.',
      },
      {
        id: 'e4_v5',
        question: 'What does a correlation coefficient close to +1.0 indicate?',
        answer:
          'It indicates a strong positive linear relationship: as one variable increases, the other variable increases proportionally (e.g., petal length and petal width with r ≈ 0.963).',
      },
    ],
  },
};
