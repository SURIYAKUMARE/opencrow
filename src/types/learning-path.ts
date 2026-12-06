export type LearningPathStep = { slug: string; completed: boolean };

export type LearningPathChange =
  | { operation: 'save' | 'remove'; slug: string }
  | { operation: 'complete'; slug: string; completed: boolean }
  | { operation: 'move'; slug: string; relativeTo: string; placement: 'before' | 'after' };
