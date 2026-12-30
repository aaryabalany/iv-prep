export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Category =
  | 'arrays-strings'
  | 'two-pointers'
  | 'sliding-window'
  | 'linked-lists'
  | 'stacks-queues'
  | 'trees'
  | 'graphs'
  | 'heap'
  | 'binary-search'
  | 'dynamic-programming'
  | 'backtracking'
  | 'concurrency'
  | 'oop-design'
  | 'collections-internals'
  | 'jvm-gc';

export const CATEGORY_LABELS: Record<Category, string> = {
  'arrays-strings': 'Arrays & Strings',
  'two-pointers': 'Two Pointers',
  'sliding-window': 'Sliding Window',
  'linked-lists': 'Linked Lists',
  'stacks-queues': 'Stacks & Queues',
  'trees': 'Trees',
  'graphs': 'Graphs',
  'heap': 'Heap / Priority Queue',
  'binary-search': 'Binary Search',
  'dynamic-programming': 'Dynamic Programming',
  'backtracking': 'Backtracking',
  'concurrency': 'Concurrency',
  'oop-design': 'OOP Design',
  'collections-internals': 'Collections Internals',
  'jvm-gc': 'JVM & GC',
};

export const CATEGORY_ORDER: Category[] = [
  'arrays-strings',
  'two-pointers',
  'sliding-window',
  'linked-lists',
  'stacks-queues',
  'trees',
  'graphs',
  'heap',
  'binary-search',
  'dynamic-programming',
  'backtracking',
  'concurrency',
  'oop-design',
  'collections-internals',
  'jvm-gc',
];

export interface TestCase {
  stdin: string;
  expectedOutput: string;
  label?: string;
  hidden?: boolean;
}

export interface ProblemMeta {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: Category;
  tags: string[];
  companies: string[];
  template: string;
  hints: [string, string, string];
  editorial: string;
  visibleTests: TestCase[];
}

export interface Problem extends ProblemMeta {
  description: string;
}

export interface ProblemProgress {
  solved: boolean;
  attempts: number;
  lastCode: string;
  timeToSolveMs: number | null;
  hintsUsed: number;
  notes: string;
  solvedAt: string | null;
}

export interface TestResult {
  label: string;
  passed: boolean;
  stdout: string;
  expectedOutput: string;
  stderr: string;
  compileOutput: string;
  status: string;
  hidden: boolean;
}

export interface ExecutionResponse {
  results: TestResult[];
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  error?: string;
}
