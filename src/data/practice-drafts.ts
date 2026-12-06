import type { PracticeMode } from './practice-activity';

export type PracticeDraft = {
  mode: Exclude<PracticeMode, 'quiz'>;
  exercise: string;
  title: string;
  language: string;
  source: string;
};

function storageKey(userId: string) {
  return 'opencrow-practice-drafts:' + userId;
}

export function readPracticeDrafts(userId?: string): PracticeDraft[] {
  if (!userId) return [];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((item): item is PracticeDraft => item && (item.mode === 'code' || item.mode === 'sql')
      && typeof item.exercise === 'string' && typeof item.title === 'string'
      && typeof item.language === 'string' && typeof item.source === 'string' && item.source.length <= 10000);
  } catch {
    return [];
  }
}

export function writePracticeDrafts(userId: string | undefined, drafts: PracticeDraft[]) {
  if (!userId) return false;
  try {
    if (drafts.length) localStorage.setItem(storageKey(userId), JSON.stringify(drafts));
    else localStorage.removeItem(storageKey(userId));
    return true;
  } catch {
    return false;
  }
}
