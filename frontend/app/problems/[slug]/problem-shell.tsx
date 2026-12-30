'use client';

import { useState, useEffect, useCallback } from 'react';
import { Problem, ExecutionResponse } from '@/lib/types';
import { useHydrated } from '@/lib/useHydrated';
import { CodeEditor } from '@/components/CodeEditor';
import { HintPanel } from '@/components/HintPanel';
import { TestResults } from '@/components/TestResults';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  getProgress,
  recordAttempt,
  recordSolved,
  saveNotes,
  startTimer,
} from '@/lib/progress';
import { Play, BookOpen } from 'lucide-react';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8081';

interface Props {
  problem: Problem;
}

export function ProblemShell({ problem }: Props) {
  const hydrated = useHydrated();
  return hydrated ? <Workspace key={problem.id} problem={problem} /> : <p className="p-6">Loading practice…</p>;
}

function Workspace({ problem }: Props) {
  const concept = problem.category === 'jvm-gc';
  const progress = getProgress(problem.id);
  const [code, setCode] = useState(progress.lastCode || problem.template);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResponse | null>(null);
  const [editorialOpen, setEditorialOpen] = useState(false);
  const [notes, setNotes] = useState(progress.notes);
  const [tab, setTab] = useState<'description' | 'editorial'>('description');

  useEffect(() => {
    startTimer(problem.id);
  }, [problem.id]);

  const run = useCallback(async () => {
    setRunning(true);
    setResult(null);
    recordAttempt(problem.id, code);

    if (concept) {
      recordSolved(problem.id, code);
      setEditorialOpen(true);
      setTab('editorial');
      setRunning(false);
      return;
    }

    try {
      const res = await fetch(`${BACKEND}/api/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceCode: code,
          problemId: problem.id,
        }),
      });
      if (!res.ok) throw new Error('Server returned ' + res.status);
      const data: ExecutionResponse = await res.json();
      setResult(data);
      if (data.allPassed) {
        recordSolved(problem.id, code);
        setEditorialOpen(true);
      }
    } catch (err) {
      setResult({
        results: [],
        passedCount: 0,
        totalCount: 0,
        allPassed: false,
        error: 'Could not grade this submission. Check that IV Prep is running on port 8081. ' + String(err),
      });
    } finally {
      setRunning(false);
    }
  }, [code, concept, problem]);

  return (
    <div className="flex-1 flex h-[calc(100vh-49px)] overflow-hidden">
      {/* Left panel */}
      <div className="w-[42%] min-w-[320px] border-r border-zinc-800 flex flex-col overflow-hidden">
        {/* Problem header */}
        <div className="px-5 py-4 border-b border-zinc-800">
          <div className="flex items-center justify-between mb-1">
            <h1 className="font-semibold text-base">{problem.title}</h1>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {problem.tags.map(tag => (
              <span
                key={tag}
                className="text-xs bg-zinc-800 text-zinc-400 rounded px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-zinc-800">
          {(['description', 'editorial'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              disabled={t === 'editorial' && !progress.solved && !editorialOpen}
              className={`px-4 py-2 text-xs font-medium capitalize transition-colors ${
                tab === t
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-zinc-500 hover:text-zinc-300'
              } disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              {t === 'editorial' && !progress.solved && !editorialOpen
                ? '🔒 Editorial'
                : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {tab === 'description' ? (
            <>
              <div className="prose prose-invert prose-sm max-w-none">
                <Markdown remarkPlugins={[remarkGfm]}>
                  {problem.description}
                </Markdown>
              </div>

              <HintPanel
                hints={problem.hints}
                problemId={problem.id}
                initialHintsUsed={progress.hintsUsed}
              />

              {/* Notes */}
              <div>
                <p className="text-xs text-zinc-500 mb-1 flex items-center gap-1">
                  <BookOpen size={12} /> Notes
                </p>
                <textarea
                  value={notes}
                  onChange={e => {
                    setNotes(e.target.value);
                    saveNotes(problem.id, e.target.value);
                  }}
                  placeholder="Your notes…"
                  rows={4}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded text-xs p-2 text-zinc-300 placeholder:text-zinc-600 resize-none focus:outline-none focus:border-zinc-500"
                />
              </div>
            </>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <Markdown remarkPlugins={[remarkGfm]}>
                {problem.editorial}
              </Markdown>
            </div>
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Editor */}
        <div className="flex-1 min-h-0">
          {concept ? (
            <div className="p-6 text-zinc-300">
              <h2 className="font-semibold mb-2">Self-review</h2>
              <p>Write your answers in Notes, then compare them with the editorial. This exercise has no Java tests.</p>
            </div>
          ) : <CodeEditor value={code} onChange={setCode} />}
        </div>

        {/* Run bar */}
        <div className="border-t border-zinc-800 px-4 py-3 flex items-center gap-3">
          <button
            onClick={run}
            disabled={running || (concept ? !notes.trim() : !code.trim())}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 disabled:bg-green-900 disabled:text-green-600 text-white text-sm font-medium px-4 py-2 rounded transition-colors"
          >
            <Play size={14} />
            {concept ? 'Review my answers' : running ? 'Running…' : 'Run'}
          </button>
          {result && !result.error && (
            <span className={`text-xs font-medium ${result.allPassed ? 'text-green-400' : 'text-red-400'}`}>
              {result.allPassed ? '✓ All passed' : `${result.passedCount}/${result.totalCount} passed`}
            </span>
          )}
        </div>

        {/* Test results */}
        {(running || result) && (
          <div className="border-t border-zinc-800 max-h-64 overflow-y-auto">
            <TestResults result={result} loading={running} />
          </div>
        )}
      </div>
    </div>
  );
}
