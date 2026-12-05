import type { CommunityEvent } from '../types/community-event';

export function sessionDate(event: CommunityEvent) {
  if (!event.startsAt) return 'Choose a date with the organizer';
  if (!event.allDay) {
    const display = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    const start = display.format(new Date(event.startsAt));
    return event.endsAt ? start + ' – ' + display.format(new Date(event.endsAt)) : start;
  }
  const display = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
  const start = new Date(event.startsAt.slice(0, 10));
  const end = new Date(event.endsAt.slice(0, 10));
  return +start === +end ? display.format(start) : display.format(start) + ' – ' + display.format(end);
}
