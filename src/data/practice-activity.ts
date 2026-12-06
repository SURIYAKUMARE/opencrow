import { useSyncExternalStore } from 'react';
import { COMPANY_QUESTIONS, companyQuestionPath } from './company-prep';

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

export function practicePath(mode: PracticeMode, exercise: string) {
  const company = COMPANY_QUESTIONS.find((question) => question.id === exercise && question.type === mode);
  if (company) return companyQuestionPath(company);
  const id = encodeURIComponent(exercise);
  if (mode === 'quiz') return '/challenges#' + id;
  return '/practice/' + (mode === 'code' ? 'coding' : 'sql') + '?exercise=' + id;
}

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

function validAttempts(items: unknown): PracticeAttempt[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item): item is PracticeAttempt => item && Object.prototype.hasOwnProperty.call(PRACTICE_MODES, item.mode)
      && typeof item.exercise === 'string' && typeof item.title === 'string'
      && typeof item.at === 'string' && Number.isFinite(Date.parse(item.at))
      && Number.isInteger(item.score) && Number.isInteger(item.total)
      && item.score >= 0 && item.total > 0 && item.score <= item.total);
}

function bestAttempts(items: PracticeAttempt[]) {
  const best = new Map<string, PracticeAttempt>();
  for (const item of items) {
    const key = item.mode + ':' + item.exercise;
    const existing = best.get(key);
    if (!existing || item.score * existing.total > existing.score * item.total) best.set(key, item);
  }
  return [...best.values()];
}

function parseActivity(value: string) {
  try {
    const saved = JSON.parse(value);
    const attempts = validAttempts(Array.isArray(saved) ? saved : saved?.attempts);
    return { attempts, best: bestAttempts([...attempts, ...validAttempts(saved?.best)]) };
  } catch {
    return { attempts: [], best: [] };
  }
}

export function usePracticeActivity(userId?: string) {
  const key = userId ? 'opencrow-practice:' + userId : '';
  const stored = useSyncExternalStore(subscribe, () => snapshot(key), () => '');
  return {
    ...parseActivity(stored),
    recordAttempt(attempt: Omit<PracticeAttempt, 'at'>) {
      if (!key) return;
      const current = parseActivity(snapshot(key));
      const entry = { ...attempt, at: new Date().toISOString() };
      const next = JSON.stringify({
        attempts: [entry, ...current.attempts].slice(0, 100),
        best: bestAttempts([entry, ...current.best]),
      });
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
