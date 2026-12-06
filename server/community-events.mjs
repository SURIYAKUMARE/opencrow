import { isAdministrator } from './account-roles.mjs';

const officialEvents = [
  {
    id: 'pytorch-day-japan-2026', title: 'PyTorch Day Japan 2026', kind: 'Event',
    organizer: 'PyTorch Foundation', format: 'In person', location: 'Tokyo, Japan',
    description: 'A community event for PyTorch developers and researchers. Check the organizer for the program and registration availability.',
    startsAt: '2026-12-10T00:00:00+09:00', endsAt: '2026-12-10T23:59:00+09:00',
    registrationUrl: 'https://events.linuxfoundation.org/pytorch-day-japan/', allDay: true,
  },
  {
    id: 'nvidia-gtc-2027', title: 'NVIDIA GTC 2027 Conference', kind: 'Event',
    organizer: 'NVIDIA', format: 'In person', location: 'San Jose, California',
    description: 'NVIDIA’s AI and accelerated computing conference. See the organizer for session and registration updates.',
    startsAt: '2027-03-15T00:00:00-07:00', endsAt: '2027-03-18T23:59:00-07:00',
    registrationUrl: 'https://www.nvidia.com/gtc/', allDay: true,
  },
  {
    id: 'nvidia-dli-workshops', title: 'NVIDIA instructor-led AI workshops', kind: 'Workshop',
    organizer: 'NVIDIA Deep Learning Institute', format: 'Online', location: '',
    description: 'Find hands-on workshops in deep learning, generative AI, and accelerated computing. Choose a session on the official training site.',
    startsAt: '', endsAt: '', registrationUrl: 'https://www.nvidia.com/en-us/training/instructor-led-workshops/', allDay: false,
  },
].map((event) => ({ ...event, published: true, attendees: [] }));

function records(store) {
  return [...store.communityEvents, ...officialEvents.filter((event) => !store.communityEvents.some((item) => item.id === event.id))];
}

export function communityEventSnapshot(store, account) {
  const admin = isAdministrator(account.role);
  const names = new Map(store.accounts.map(({ id, name }) => [id, name]));
  return records(store).filter((event) => admin || event.published).map(({ attendees, ...event }) => ({
    ...event, registered: attendees.includes(account.id), registrationCount: attendees.length,
    ...(admin && { participants: attendees.map((id) => names.get(id) ?? 'Member') }),
  }));
}

export function writeCommunityEvent(store, account, input, { fail, field, httpsUrl, newId }) {
  const event = records(store).find((item) => item.id === input.id);
  if (input.operation === 'save' || input.operation === 'visibility') {
    if (!isAdministrator(account.role)) fail(403, 'Only administrators can manage events.');
    if (input.id && !event) fail(404, 'Event not found.');
    if (typeof input.published !== 'boolean') fail(400, 'Choose a visibility status.');
    let next;
    if (input.operation === 'visibility') {
      if (!event) fail(404, 'Event not found.');
      next = { ...event, published: input.published };
    } else {
      if (!['Event', 'Workshop'].includes(input.kind) || !['Online', 'In person', 'Hybrid'].includes(input.format)) fail(400, 'Choose an activity type and format.');
      const rawLink = field(input, 'registrationUrl', 2000, false);
      const startsAt = field(input, 'startsAt', 32, false);
      const endsAt = field(input, 'endsAt', 32, false);
      const startTime = Date.parse(startsAt);
      const endTime = Date.parse(endsAt);
      if ((!startsAt && (!rawLink || endsAt)) || (startsAt && !Number.isFinite(startTime))
        || (endsAt && (!Number.isFinite(endTime) || endTime <= startTime))) {
        fail(400, 'Enter valid dates, with the end after the start. A listing without dates needs an organizer link.');
      }
      if (rawLink && event?.attendees.length) fail(409, 'Keep existing OpenCrow RSVPs on this event by leaving the external registration link blank.');
      next = {
        id: event?.id ?? newId(), title: field(input, 'title', 120), organizer: field(input, 'organizer', 120),
        description: field(input, 'description', 4000), location: field(input, 'location', 160, input.format !== 'Online'),
        kind: input.kind, format: input.format, published: input.published,
        startsAt: event?.allDay && Date.parse(event.startsAt) === startTime ? event.startsAt : startsAt,
        endsAt: event?.allDay && Date.parse(event.endsAt) === endTime ? event.endsAt : endsAt,
        allDay: Boolean(event?.allDay && Date.parse(event.startsAt) === startTime && Date.parse(event.endsAt) === endTime),
        registrationUrl: rawLink ? httpsUrl(rawLink, 'registration') : '', attendees: event?.attendees ?? [],
      };
    }
    const index = store.communityEvents.findIndex((item) => item.id === next.id);
    if (index === -1) store.communityEvents.push(next);
    else store.communityEvents[index] = next;
    return null;
  }
  if (input.operation !== 'rsvp') fail(400, 'Choose an event action.');
  if (!event?.published) fail(404, 'Event not found.');
  if (event.registrationUrl) fail(400, 'Register on the organizer’s site.');
  if (typeof input.registered !== 'boolean') fail(400, 'Choose a registration status.');
  if (Date.now() >= Date.parse(event.startsAt) && input.registered) fail(409, 'Registration for this session has closed.');
  const attendees = event.attendees.filter((id) => id !== account.id);
  if (input.registered) attendees.push(account.id);
  // OpenCrow-managed sessions already have a stored record.
  store.communityEvents.find((item) => item.id === event.id).attendees = attendees;
  return null;
}
