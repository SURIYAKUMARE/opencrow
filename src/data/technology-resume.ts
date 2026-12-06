import { LEARNING_ACTIVITIES } from '../types/learning-path';
import type { LearningActivity, TechnologyActivity } from '../types/learning-path';

export const technologyActivityLabels: Record<LearningActivity, string> = {
  reading: 'Reading',
  video: 'Video',
  quiz: 'Quiz',
  task: 'Practice task',
};

export function nextTechnologyActivity(activities?: TechnologyActivity) {
  return LEARNING_ACTIVITIES.find((activity) => !activities?.[activity]);
}

export function technologyResumeHref(slug: string, activity?: LearningActivity) {
  return '/technologies/' + slug + (activity ? '#technology-' + activity : '#technology-lesson');
}
