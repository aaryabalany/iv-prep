'use client';

import Link from 'next/link';
import { useHydrated } from '@/lib/useHydrated';
import { ProblemMeta, CATEGORY_LABELS, CATEGORY_ORDER } from '@/lib/types';
import { getAllProgress } from '@/lib/progress';
import { DifficultyBadge } from './DifficultyBadge';
import { CheckCircle, Circle } from 'lucide-react';

interface Props {
  byCategory: Record<string, ProblemMeta[]>;
}

export function ProblemList({ byCategory }: Props) {
  const hydrated = useHydrated();
  const progress = hydrated ? getAllProgress() : {};
  const solvedIds = new Set(Object.values(byCategory).flat()
    .filter(p => progress[p.id]?.solved).map(p => p.id));

  const totalProblems = CATEGORY_ORDER.reduce((acc, cat) => acc + (byCategory[cat]?.length ?? 0), 0);

  return (
    <div className="max-w-4xl mx-auto w-full px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Java Interview Prep</h1>
        <p className="text-zinc-400 text-sm mb-4">
          14 coding problems and one JVM review. Java runs locally in Docker with Piston.
        </p>
        {solvedIds.size > 0 && (
          <div className="flex items-center gap-3">
            <div className="h-1.5 flex-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${(solvedIds.size / totalProblems) * 100}%` }}
              />
            </div>
            <span className="text-xs text-zinc-400 whitespace-nowrap">
              {solvedIds.size} / {totalProblems} solved
            </span>
          </div>
        )}
      </div>

      <div className="space-y-8">
        {CATEGORY_ORDER.map(category => {
          const problems = byCategory[category];
          if (!problems?.length) return null;

          const categorySolved = problems.filter(p => solvedIds.has(p.id)).length;

          return (
            <section key={category}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                  {CATEGORY_LABELS[category]}
                </h2>
                {categorySolved > 0 && (
                  <span className="text-xs text-green-400">
                    {categorySolved}/{problems.length}
                  </span>
                )}
              </div>
              <div className="border border-zinc-800 rounded-lg overflow-hidden divide-y divide-zinc-800">
                {problems.map(problem => {
                  const solved = solvedIds.has(problem.id);
                  return (
                    <Link
                      key={problem.id}
                      href={`/problems/${problem.id}`}
                      className="flex items-center justify-between px-4 py-3 hover:bg-zinc-900 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        {solved ? (
                          <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
                        ) : (
                          <Circle size={14} className="text-zinc-600 group-hover:text-zinc-400 transition-colors flex-shrink-0" />
                        )}
                        <span className={`text-sm font-medium ${solved ? 'text-zinc-400' : ''}`}>
                          {problem.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {problem.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="text-xs text-zinc-500 hidden sm:block">
                            {tag}
                          </span>
                        ))}
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
