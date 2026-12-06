export const LEARNING_ACTIVITIES = ['reading', 'video', 'quiz', 'task'] as const;
export type LearningActivity = typeof LEARNING_ACTIVITIES[number];
export type TechnologyActivity = Partial<Record<LearningActivity, true>>;
export type TechnologyActivityMap = Record<string, TechnologyActivity>;
export type LearningPathStep = { slug: string; completed: boolean; activitiesDone: number; manuallyCompleted: boolean };

export type TechnologyActivityChange =
  | { slug: string; activity: 'reading' | 'video' }
  | { slug: string; activity: 'quiz' | 'task'; answers: number[] };

export type ActivityResult = { passed: boolean; feedback: { correct: boolean; explanation: string }[] };

export type LearningPathChange =
  | { operation: 'add-roadmap'; roadmapId: string }
  | { operation: 'save' | 'remove'; slug: string }
  | { operation: 'complete'; slug: string; completed: boolean }
  | { operation: 'move'; slug: string; relativeTo: string; placement: 'before' | 'after' };
