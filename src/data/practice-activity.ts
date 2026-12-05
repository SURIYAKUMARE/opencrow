import { useSyncExternalStore } from 'react';

export const PRACTICE_MODES = { quiz: 'MCQ', code: 'Coding', sql: 'SQL' } as const;
export type PracticeMode = keyof typeof PRACTICE_MODES;
export type PracticeAttempt = {
  mode: PracticeMode;
  exercise: string;
  title: string;
  score: number;
  total: number;
  at: string;
};

const eventName = 'opencrow:practice-activity';
const memory = new Map<string, string>();

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener(eventName, notify);
  };
}

function snapshot(key: string) {
  if (!key) return '';
  if (memory.has(key)) return memory.get(key) ?? '';
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function parseAttempts(value: string): PracticeAttempt[] {
  try {
    const items: unknown = JSON.parse(value);
    if (!Array.isArray(items)) return [];
    return items.filter((item): item is PracticeAttempt => item && Object.prototype.hasOwnProperty.call(PRACTICE_MODES, item.mode)
      && typeof item.exercise === 'string' && typeof item.title === 'string'
      && typeof item.at === 'string' && Number.isFinite(Date.parse(item.at))
      && Number.isInteger(item.score) && Number.isInteger(item.total)
      && item.score >= 0 && item.total > 0 && item.score <= item.total);
  } catch {
    return [];
  }
}

export function usePracticeActivity(userId?: string) {
  const key = userId ? 'opencrow-practice:' + userId : '';
  const stored = useSyncExternalStore(subscribe, () => snapshot(key), () => '');
  return {
    attempts: parseAttempts(stored),
    recordAttempt(attempt: Omit<PracticeAttempt, 'at'>) {
      if (!key) return;
      const next = JSON.stringify([{ ...attempt, at: new Date().toISOString() }, ...parseAttempts(snapshot(key))].slice(0, 100));
      try {
        localStorage.setItem(key, next);
        memory.delete(key);
      } catch {
        memory.set(key, next);
      }
      window.dispatchEvent(new Event(eventName));
    },
  };
}
