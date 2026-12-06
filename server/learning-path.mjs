import technologies from '../src/data/technologies.json' with { type: 'json' };

const knownHubs = new Set(technologies.map(({ slug }) => slug));

export function readLearningPath(preferences) {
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

export function writeLearningPath(preferences, { operation, slug, completed, relativeTo, placement }, fail) {
  if (!knownHubs.has(slug)) fail(400, 'Choose a technology hub from the directory.');
  const steps = readLearningPath(preferences);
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
