import technologies from '../src/data/technologies.json' with { type: 'json' };
import lessons from '../src/data/technology-lessons.json' with { type: 'json' };
import answers from './technology-lesson-answers.json' with { type: 'json' };
import roadmaps from '../src/data/technology-roadmaps.json' with { type: 'json' };

const knownHubs = new Set(technologies.map(({ slug }) => slug));
const activityTypes = ['reading', 'video', 'quiz', 'task'];

function readSavedSteps(preferences) {
  const stored = preferences?.technologyPath;
  if (!Array.isArray(stored)) return [];
  const steps = new Map();
  for (const step of stored) {
    if (knownHubs.has(step?.slug) && !steps.has(step.slug)) {
      steps.set(step.slug, { slug: step.slug, completed: step.completed === true });
    }
  }
  return [...steps.values()];
}

export function readTechnologyActivity(preferences) {
  return Object.fromEntries(Object.entries(preferences?.technologyActivity ?? {}).flatMap(([slug, state]) => {
    if (!knownHubs.has(slug) || !state || typeof state !== 'object') return [];
    const flags = activityTypes.filter((activity) => state[activity] === true).map((activity) => [activity, true]);
    return flags.length ? [[slug, Object.fromEntries(flags)]] : [];
  }));
}

export function readLearningPath(preferences, activity = readTechnologyActivity(preferences)) {
  return readSavedSteps(preferences).map(({ slug, completed: manuallyCompleted }) => {
    const activitiesDone = Object.keys(activity[slug] ?? {}).length;
    return { slug, manuallyCompleted, activitiesDone, completed: manuallyCompleted || activitiesDone === activityTypes.length };
  });
}

export function completedLearningPath(preferences, activity = readTechnologyActivity(preferences)) {
  const steps = readSavedSteps(preferences);
  if (!steps.length || !steps.every(({ slug }) => activityTypes.every((type) => activity[slug]?.[type]))) return [];
  return steps.map(({ slug }) => slug);
}

export function writeTechnologyActivity(preferences, input, fail) {
  const { slug, activity } = input;
  if (!knownHubs.has(slug) || !Object.hasOwn(lessons, slug) || !activityTypes.includes(activity)) {
    fail(400, 'Choose a valid technology activity.');
  }
  let feedback = [];
  if (activity === 'quiz' || activity === 'task') {
    const questions = activity === 'quiz' ? lessons[slug].quiz : [lessons[slug].task];
    const grading = activity === 'quiz' ? answers[slug].quiz : [answers[slug].task];
    if (!Array.isArray(input.answers) || input.answers.length !== questions.length || questions.some(({ options }, i) =>
      !Number.isInteger(input.answers[i]) || input.answers[i] < 0 || input.answers[i] >= options.length)) {
      fail(400, 'Answer each question before submitting.');
    }
    feedback = grading.map(({ option, explanation }, i) => ({ correct: option === input.answers[i], explanation }));
  }
  const passed = feedback.every(({ correct }) => correct);
  if (passed) {
    const saved = readTechnologyActivity(preferences);
    saved[slug] = { ...saved[slug], [activity]: true };
    preferences.technologyActivity = saved;
  }
  return { passed, feedback };
}

export function writeLearningPath(preferences, { operation, roadmapId, slug, completed, relativeTo, placement }, fail) {
  const steps = readSavedSteps(preferences);
  if (operation === 'add-roadmap') {
    const roadmap = roadmaps.find(({ id }) => id === roadmapId);
    if (!roadmap) fail(400, 'Choose a roadmap from the technology directory.');
    const saved = new Set(steps.map((step) => step.slug));
    const missing = roadmap.hubs.filter((hub) => !saved.has(hub));
    preferences.technologyPath = [...steps, ...missing.map((hub) => ({ slug: hub, completed: false }))];
    return null;
  }
  if (!knownHubs.has(slug)) fail(400, 'Choose a technology hub from the directory.');
  const existing = steps.find((step) => step.slug === slug);
  switch (operation) {
    case 'save':
      preferences.technologyPath = existing ? steps : [...steps, { slug, completed: false }];
      break;
    case 'remove':
      preferences.technologyPath = steps.filter((step) => step.slug !== slug);
      break;
    case 'complete':
      if (typeof completed !== 'boolean') fail(400, 'Choose a valid completion status.');
      if (!existing) fail(409, 'Save this hub to your path first.');
      existing.completed = completed;
      preferences.technologyPath = steps;
      break;
    case 'move': {
      if (!knownHubs.has(relativeTo) || relativeTo === slug || !['before', 'after'].includes(placement)) {
        fail(400, 'Choose a valid position in your learning path.');
      }
      const others = steps.filter((step) => step.slug !== slug);
      const anchor = others.findIndex((step) => step.slug === relativeTo);
      if (!existing || anchor < 0) fail(409, 'The learning path changed. Refresh and try again.');
      others.splice(anchor + (placement === 'after' ? 1 : 0), 0, existing);
      preferences.technologyPath = others;
      break;
    }
    default:
      fail(400, 'Choose a learning path action.');
  }
  return null;
}
