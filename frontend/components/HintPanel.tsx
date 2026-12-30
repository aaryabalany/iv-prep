'use client';

import { useState } from 'react';
import { ChevronDown, Lightbulb, Lock } from 'lucide-react';
import { recordHintUsed } from '@/lib/progress';

interface Props {
  hints: [string, string, string];
  problemId: string;
  initialHintsUsed?: number;
}

export function HintPanel({ hints, problemId, initialHintsUsed = 0 }: Props) {
  const [revealed, setRevealed] = useState(initialHintsUsed);
  const [open, setOpen] = useState(false);

  function revealNext() {
    if (revealed < 3) {
      recordHintUsed(problemId);
      setRevealed(r => r + 1);
    }
  }

  return (
    <div className="border border-zinc-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-zinc-800 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Lightbulb size={14} className="text-yellow-400" />
          Hints ({revealed}/3 revealed)
        </span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3">
          {hints.map((hint, i) => (
            <div key={i} className="text-sm">
              <span className="text-zinc-500 text-xs mr-2">Hint {i + 1}</span>
              {i < revealed ? (
                <p className="text-zinc-300 mt-1">{hint}</p>
              ) : (
                <div className="flex items-center gap-2 text-zinc-600 mt-1">
                  <Lock size={12} />
                  <span>Hidden</span>
                </div>
              )}
            </div>
          ))}
          {revealed < 3 && (
            <button
              onClick={revealNext}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              Reveal Hint {revealed + 1}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
