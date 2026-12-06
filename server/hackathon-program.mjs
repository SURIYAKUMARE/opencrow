import { randomUUID } from 'node:crypto';
import { isAdministrator } from './account-roles.mjs';

const themes = ['Indigo', 'Crimson', 'Forest'];
const linkKinds = ['Resource', 'Webinar', 'Community', 'Sponsor'];
const audiences = ['All registered teams', 'Teams without a submission', 'Teams with a submission', 'Finalists'];

export function cleanProgram(input, existing, submissionEnds, { fail, field, httpsUrl }) {
  if (input === undefined) return existing;
  if (!input || typeof input !== 'object' || Array.isArray(input) || !themes.includes(input.theme)) fail(400, 'Choose a valid event theme.');
  const banner = field(input, 'banner', 2000, false);
  function rows(key, max) {
    const value = input[key];
    if (!Array.isArray(value) || value.length > max || value.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
      fail(400, 'Check the ' + key + ' list.');
    }
    return value;
  }
  const linkList = rows('links', 12).map((item) => {
    if (!linkKinds.includes(item.kind)) fail(400, 'Choose a valid link category.');
    return { kind: item.kind, title: field(item, 'title', 100), url: httpsUrl(field(item, 'url', 2000), 'program link') };
  });
  const questions = rows('questions', 6).map((item) => field(item, 'label', 120));
  if (new Set(questions).size !== questions.length) fail(400, 'Use a different label for each registration question.');
  const milestones = rows('milestones', 6).map((item) => {
    const prior = item.id && existing?.milestones.find((row) => row.id === item.id);
    const due = Date.parse(field(item, 'due', 32));
    if (item.id && !prior) fail(400, 'Checkpoint not found.');
    if (!Number.isFinite(due) || due > submissionEnds) fail(400, 'Set checkpoint deadlines on or before final submission.');
    return { id: prior?.id ?? randomUUID(), title: field(item, 'title', 100), due: new Date(due).toISOString() };
  });
  if (new Set(milestones.map((item) => item.id)).size !== milestones.length) fail(400, 'Use each checkpoint once.');
  return { theme: input.theme, banner: banner ? httpsUrl(banner, 'banner') : '', links: linkList, questions, milestones };
}

export function registrationAnswers(program, input, { fail, field }) {
  const questions = program?.questions ?? [];
  if (!questions.length) return [];
  if (!Array.isArray(input) || input.length !== questions.length) fail(400, 'Answer each registration question.');
  return questions.map((label, index) => {
    if (input[index]?.label !== label) fail(409, 'The registration form changed. Refresh the event to see the latest questions.');
    return { label, answer: field(input[index], 'answer', 500) };
  });
}

export function programUpdates(event, team, account) {
  const messages = event.updates ?? [];
  const admin = isAdministrator(account.role);
  return messages.filter((item) => admin || item.teamIds.includes(team?.id))
    .map(({ teamIds, ...item }) => admin ? { ...item, recipients: teamIds.length } : item);
}

export function writeProgramAction(event, team, account, input, validators) {
  const { fail, field, httpsUrl } = validators;
  if (input.operation === 'broadcast') {
    if (!audiences.includes(input.audience)) fail(400, 'Choose an announcement audience.');
    const teamIds = event.teams.filter((entry) => {
      if (input.audience === 'Finalists') return entry.finalist;
      if (input.audience === 'Teams without a submission') return !entry.submission;
      if (input.audience === 'Teams with a submission') return Boolean(entry.submission);
      return true;
    }).map((entry) => entry.id);
    if (!teamIds.length) fail(409, 'No registered teams match this audience.');
    (event.updates ??= []).unshift({
      id: randomUUID(), audience: input.audience, title: field(input, 'title', 120),
      body: field(input, 'body', 4000), sentAt: new Date().toISOString(), teamIds,
    });
    return null;
  }
  if (input.operation === 'finalist') {
    const entry = event.teams.find((item) => item.id === input.teamId && item.submission);
    if (!entry) fail(404, 'A finalist must have a submission.');
    if (typeof input.finalist !== 'boolean') fail(400, 'Choose a finalist status.');
    entry.finalist = input.finalist;
    return null;
  }
  const milestone = event.program?.milestones.find((item) => item.id === input.milestoneId);
  if (!milestone) fail(404, 'Checkpoint not found.');
  if (input.operation === 'checkpoint-submit') {
    if (team?.captainId !== account.id) fail(403, 'Only the team captain can submit a checkpoint.');
    if (Date.now() >= Date.parse(milestone.due)) fail(409, 'This checkpoint is closed.');
    (team.checkpoints ??= {})[milestone.id] = {
      url: httpsUrl(field(input, 'url', 2000), 'checkpoint'), submittedAt: new Date().toISOString(), status: 'Submitted',
    };
  } else {
    const entry = event.teams.find((item) => item.id === input.teamId);
    const checkpoint = entry?.checkpoints?.[milestone.id];
    if (!checkpoint) fail(404, 'Checkpoint submission not found.');
    if (!['Accepted', 'Needs changes'].includes(input.status)) fail(400, 'Choose a checkpoint outcome.');
    checkpoint.status = input.status;
    checkpoint.feedback = field(input, 'feedback', 1000, false);
  }
  return null;
}
