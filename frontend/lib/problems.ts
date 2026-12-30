import fs from 'fs';
import path from 'path';
import { Problem, ProblemMeta } from './types';

// The local catalog is mounted beside the frontend. Avoid bundling the whole workspace.
const PROBLEMS_DIR = path.resolve(
  /* turbopackIgnore: true */ process.cwd(),
  /* turbopackIgnore: true */ process.env.PROBLEMS_DIR || '../problems'
);

// Only the backend needs test inputs, answers and the execution harness.
function publicMeta(file: string): ProblemMeta {
  const {id, title, difficulty, category, tags, companies, template, hints, editorial, visibleTests} =
    JSON.parse(fs.readFileSync(file, 'utf-8'));
  return {id, title, difficulty, category, tags, companies, template, hints, editorial, visibleTests};
}

export function getAllProblems(): ProblemMeta[] {
  const problems: ProblemMeta[] = [];

  if (!fs.existsSync(PROBLEMS_DIR)) return problems;

  const categories = fs.readdirSync(PROBLEMS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  for (const category of categories) {
    const categoryDir = path.join(PROBLEMS_DIR, category);
    const problemDirs = fs.readdirSync(categoryDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);

    for (const problemDir of problemDirs) {
      const metaPath = path.join(categoryDir, problemDir, 'meta.json');
      if (!fs.existsSync(metaPath)) continue;
      try {
        const meta = publicMeta(metaPath);
        problems.push(meta);
      } catch {
        // skip malformed
      }
    }
  }

  return problems;
}

export function getProblem(slug: string): Problem | null {
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(PROBLEMS_DIR)) return null;

  const categories = fs.readdirSync(PROBLEMS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  for (const category of categories) {
    const problemDir = path.join(PROBLEMS_DIR, category, slug);
    const metaPath = path.join(problemDir, 'meta.json');
    const descPath = path.join(problemDir, 'description.md');

    if (!fs.existsSync(metaPath)) continue;

    try {
      const meta = publicMeta(metaPath);
      const description = fs.existsSync(descPath)
        ? fs.readFileSync(descPath, 'utf-8')
        : '';
      return { ...meta, description };
    } catch {
      return null;
    }
  }

  return null;
}

export function getProblemsByCategory(): Record<string, ProblemMeta[]> {
  const all = getAllProblems();
  const byCategory: Record<string, ProblemMeta[]> = {};

  for (const problem of all) {
    if (!byCategory[problem.category]) {
      byCategory[problem.category] = [];
    }
    byCategory[problem.category].push(problem);
  }

  return byCategory;
}

export function getAllSlugs(): string[] {
  return getAllProblems().map(p => p.id);
}
