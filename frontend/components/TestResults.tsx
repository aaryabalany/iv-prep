'use client';

import { ExecutionResponse } from '@/lib/types';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

interface Props {
  result: ExecutionResponse | null;
  loading: boolean;
}

export function TestResults({ result, loading }: Props) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-zinc-400">
        <Loader size={14} className="animate-spin" />
        Running Java tests in Piston…
      </div>
    );
  }

  if (!result) return null;
  if (result.error) {
    return <p role="alert" className="p-4 text-sm text-red-400">{result.error}</p>;
  }

  const visibleResults = result.results.filter(r => !r.hidden);
  const hiddenResults = result.results.filter(r => r.hidden);
  const hiddenPassed = hiddenResults.filter(r => r.passed).length;

  const compileError = result.results[0]?.compileOutput;

  return (
    <div className="space-y-3 p-4 text-sm">
      <div className="flex items-center gap-2 font-medium">
        {result.allPassed ? (
          <><CheckCircle size={16} className="text-green-400" />
          <span className="text-green-400">{result.passedCount}/{result.totalCount} passed</span></>
        ) : (
          <><XCircle size={16} className="text-red-400" />
          <span className="text-red-400">{result.passedCount}/{result.totalCount} passed</span></>
        )}
      </div>

      {compileError && (
        <div className="bg-red-950 border border-red-800 rounded p-3">
          <p className="text-red-400 font-mono text-xs whitespace-pre-wrap">{compileError}</p>
        </div>
      )}

      {visibleResults.map((r, i) => (
        <div
          key={i}
          className={`rounded border p-3 space-y-1 ${
            r.passed
              ? 'border-green-800 bg-green-950/30'
              : 'border-red-800 bg-red-950/30'
          }`}
        >
          <div className="flex items-center gap-2">
            {r.passed
              ? <CheckCircle size={12} className="text-green-400" />
              : <XCircle size={12} className="text-red-400" />}
            <span className="text-zinc-300 text-xs font-medium">{r.label}</span>
            <span className="text-zinc-500 text-xs ml-auto">{r.status}</span>
          </div>
          {!r.passed && (
            <div className="text-xs space-y-1 font-mono pl-4">
              <div><span className="text-zinc-500">Expected: </span><span className="text-green-400">{r.expectedOutput}</span></div>
              <div><span className="text-zinc-500">Got:      </span><span className="text-red-400">{r.stdout || '(empty)'}</span></div>
              {r.stderr && <div className="text-red-500 whitespace-pre-wrap">{r.stderr}</div>}
            </div>
          )}
        </div>
      ))}

      {hiddenResults.length > 0 && (
        <div className="text-zinc-500 text-xs">
          Hidden tests: {hiddenPassed}/{hiddenResults.length} passed
        </div>
      )}
    </div>
  );
}
