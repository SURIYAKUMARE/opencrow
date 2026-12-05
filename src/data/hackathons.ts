import type { Hackathon } from '../types/hackathon';

export function eventPhase(event: Hackathon) {
  if (event.resultsPublished) return 'Results published';
  if (!event.published) return 'Draft';
  if (Date.now() < Date.parse(event.registrationEnds)) return 'Registration open';
  if (Date.now() < Date.parse(event.submissionEnds)) return 'Submissions open';
  return 'Judging';
}

export function eventDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
