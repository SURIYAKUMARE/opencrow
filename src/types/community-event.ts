export type CommunityEvent = {
  id: string;
  title: string;
  kind: 'Event' | 'Workshop';
  organizer: string;
  description: string;
  format: 'Online' | 'In person' | 'Hybrid';
  location: string;
  startsAt: string;
  endsAt: string;
  registrationUrl: string;
  allDay: boolean;
  published: boolean;
  registered: boolean;
  registrationCount: number;
  participants?: string[];
};
