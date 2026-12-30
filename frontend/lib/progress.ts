'use client';

import { ProblemProgress } from './types';

const KEY = (id: string) => `iv_progress_${id}`;
const START_KEY = (id: string) => `iv_start_${id}`;

export function getProgress(id: string): ProblemProgress {
  if (typeof window === 'undefined') return defaultProgress();
  const raw = localStorage.getItem(KEY(id));
  if (!raw) return defaultProgress();
  try {
    return JSON.parse(raw) as ProblemProgress;
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(id: string, progress: ProblemProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY(id), JSON.stringify(progress));
}

export function recordAttempt(id: string, code: string): void {
  const p = getProgress(id);
  saveProgress(id, { ...p, attempts: p.attempts + 1, lastCode: code });
}

export function recordSolved(id: string, code: string): void {
  const p = getProgress(id);
  const startTime = Number(sessionStorage.getItem(START_KEY(id)) || 0);
  const timeToSolveMs = startTime ? Date.now() - startTime : null;
  saveProgress(id, {
    ...p,
    solved: true,
    lastCode: code,
    timeToSolveMs,
    solvedAt: new Date().toISOString(),
  });
}

export function recordHintUsed(id: string): void {
  const p = getProgress(id);
  saveProgress(id, { ...p, hintsUsed: p.hintsUsed + 1 });
}

export function saveNotes(id: string, notes: string): void {
  const p = getProgress(id);
  saveProgress(id, { ...p, notes });
}

export function startTimer(id: string): void {
  if (typeof window === 'undefined') return;
  if (!sessionStorage.getItem(START_KEY(id))) {
    sessionStorage.setItem(START_KEY(id), String(Date.now()));
  }
}

export function getAllProgress(): Record<string, ProblemProgress> {
  if (typeof window === 'undefined') return {};
  const result: Record<string, ProblemProgress> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('iv_progress_')) {
      const id = key.replace('iv_progress_', '');
      result[id] = getProgress(id);
    }
  }
  return result;
}

function defaultProgress(): ProblemProgress {
  return {
    solved: false,
    attempts: 0,
    lastCode: '',
    timeToSolveMs: null,
    hintsUsed: 0,
    notes: '',
    solvedAt: null,
  };
}
