import { randomUUID } from 'node:crypto';

const kinds = ['registration', 'missing', 'finalist'];
const emailPattern = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/;
const maxBatch = 100;

function config() {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.OPENCROW_EMAIL_FROM?.trim();
  return key && from ? { key, from } : null;
}

function candidates(store, event, kind) {
  const now = Date.now();
  if (!event.published || (kind === 'missing' && (event.resultsPublished || now >= Date.parse(event.submissionEnds)))) return [];
  const teams = event.teams.filter((team) => kind === 'registration'
    || (kind === 'missing' && !team.submission) || (kind === 'finalist' && team.finalist && team.submission));
  const membership = new Map(teams.flatMap((team) => team.members.map((id) => [id, team])));
  return store.accounts.flatMap((account) => {
    const team = membership.get(account.id);
    if (!team || account.disabled) return [];
    const address = account.username.trim().toLowerCase();
    return emailPattern.test(address) ? [{ id: account.id, address, team }] : [];
  });
}

export function mailSummary(store, event) {
  const groups = Object.fromEntries(kinds.map((kind) => {
    const delivered = new Set(event.mail?.sent?.[kind] ?? []);
    const eligible = candidates(store, event, kind);
    const batches = Object.values(event.mail?.batches ?? {}).filter((batch) => batch.kind === kind);
    return [kind, {
      sent: delivered.size, remaining: eligible.filter((item) => !delivered.has(item.id)).length,
      status: batches.some((batch) => batch.lease > Date.now()) ? 'sending' : batches.length ? 'uncertain' : 'idle',
    }];
  }));
  return { configured: Boolean(config()), groups };
}

function message(event, kind, recipient, from) {
  const title = event.title.replace(/[\r\n]+/g, ' ');
  const url = 'https://opencrow-ai.vercel.app/hackathons/' + encodeURIComponent(event.id);
  const deadlines = 'Submission deadline: ' + new Intl.DateTimeFormat('en', {
    dateStyle: 'full', timeStyle: 'long', timeZone: 'UTC',
  }).format(new Date(event.submissionEnds)) + '.';
  const details = {
    registration: ['Registration confirmed', 'You’re registered for ' + title + ' with team ' + recipient.team.name + '.', deadlines],
    missing: ['Project submission reminder', 'OpenCrow has not received a project submission for your team, ' + recipient.team.name + '.', deadlines],
    finalist: ['Your team is a finalist', 'Congratulations! Team ' + recipient.team.name + ' has been shortlisted for ' + title + '.', 'Open the event for updates.'],
  }[kind];
  return { from, to: [recipient.address], subject: details[0] + ' · ' + title, text: [...details.slice(1), '', url].join('\n') };
}

export function reserveHackathonEmail(store, event, kind, { fail, automaticId } = {}) {
  if (!kinds.includes(kind)) fail(400, 'Choose a notification type.');
  const settings = config();
  if (!settings) {
    if (automaticId) return null;
    fail(503, 'Email delivery is not configured.');
  }
  const mail = event.mail ??= { sent: {}, batches: {} };
  const eligible = candidates(store, event, kind);
  const sent = new Set(mail.sent[kind] ?? []);
  const now = Date.now();
  const retry = !automaticId && Object.keys(mail.batches).find((key) => mail.batches[key].kind === kind && mail.batches[key].lease <= now);
  const batchKey = retry || (automaticId ? kind + ':' + automaticId : kind);
  let batch = mail.batches[batchKey];
  if (batch?.lease > now) {
    if (automaticId) return null;
    fail(409, 'A batch is already sending. Try again shortly.');
  }
  if (automaticId && batch) return null;
  if (batch) {
    const eligibleIds = new Set(eligible.map((item) => item.id));
    if (!batch.recipientIds.every((id) => eligibleIds.has(id))) {
      if (batch.status === 'uncertain') fail(409, 'The audience changed after an interrupted delivery. Review the batch before retrying.');
      delete mail.batches[batchKey];
      batch = undefined;
    }
  }
  if (!batch) {
    const reserved = new Set(Object.values(mail.batches).filter((item) => item.kind === kind).flatMap((item) => item.recipientIds));
    const recipients = eligible.filter(({ id }) => !sent.has(id) && !reserved.has(id) && (!automaticId || id === automaticId)).slice(0, maxBatch);
    if (!recipients.length) {
      if (automaticId) return null;
      fail(409, 'There are no unsent emails for this audience.');
    }
    batch = mail.batches[batchKey] = {
      id: randomUUID(), kind, recipientIds: recipients.map(({ id }) => id),
      payload: recipients.map((recipient) => message(event, kind, recipient, settings.from)),
      createdAt: now, status: 'queued',
    };
  }
  if (batch.status === 'uncertain' && now - batch.createdAt >= 23 * 60 * 60 * 1000) {
    fail(409, 'The delivery retry window expired. Check the email provider before sending again.');
  }
  batch.attemptId = randomUUID();
  batch.lease = now + 30000;
  batch.status = 'uncertain';
  return { eventId: event.id, kind, batchKey, id: batch.id, attemptId: batch.attemptId, payload: batch.payload };
}

export async function deliverHackathonEmail(batch, fetcher = fetch) {
  try {
    const response = await fetcher('https://api.resend.com/emails/batch', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6500),
      headers: { Authorization: 'Bearer ' + config()?.key, 'Content-Type': 'application/json', 'Idempotency-Key': batch.id },
      body: JSON.stringify(batch.payload),
    });
    if (!response.ok) return response.status === 409 || response.status >= 500 ? 'uncertain' : 'rejected';
    const result = await response.json();
    return Array.isArray(result.data) && result.data.length === batch.payload.length ? 'accepted' : 'uncertain';
  } catch { return 'uncertain'; }
}

export function finishHackathonEmail(store, batch, outcome) {
  const mail = store.hackathons.find((event) => event.id === batch.eventId)?.mail;
  const current = mail?.batches[batch.batchKey];
  if (current?.id !== batch.id || current.attemptId !== batch.attemptId) return;
  if (outcome === 'accepted') {
    mail.sent[batch.kind] = [...new Set([...(mail.sent[batch.kind] ?? []), ...current.recipientIds])];
    delete mail.batches[batch.batchKey];
  } else {
    current.status = outcome;
    current.lease = 0;
    if (outcome === 'rejected') delete mail.batches[batch.batchKey];
  }
}
