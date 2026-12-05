import { randomBytes, randomUUID } from 'node:crypto';
import { githubRepository, strongestOverlap } from './repository-evaluation.mjs';

function visibleEvaluation(teams, team, resultsPublished, admin) {
  const evaluation = team.submission.evaluation;
  if (!evaluation) return undefined;
  const { fingerprints, execution, ai, ...summary } = evaluation;
  if (!admin) return { ...summary, ...(resultsPublished && { execution }) };
  const comparable = teams.filter((entry) => entry.id !== team.id && entry.submission?.evaluation?.fingerprints?.length);
  return {
    ...summary, execution, ai,
    ...(fingerprints && { overlap: { ...strongestOverlap(fingerprints, comparable.map((entry) => entry.submission.evaluation.fingerprints)), comparedTeams: comparable.length } }),
  };
}

function evaluationRequest(event, team, full) {
  const submission = team.submission;
  const requestId = randomUUID();
  submission.evaluationRequest = requestId;
  submission.evaluationRequestedAt = Date.now();
  const existing = submission.evaluation;
  if (!existing?.staticReport) submission.evaluation = { status: 'pending' };
  return {
    evaluation: {
      eventId: event.id, teamId: team.id, requestId, full, brief: event.description,
      repository: githubRepository(submission.repository), pinnedCommit: existing?.commit, existing,
    },
  };
}

export function hackathonSnapshot(store, account) {
  const admin = account.role === 'admin';
  const names = new Map(store.accounts.map(({ id, name }) => [id, name]));
  return store.hackathons.filter((event) => admin || event.published).map(({ teams, ...event }) => {
    const myTeam = teams.find((team) => team.members.includes(account.id));
    const results = event.resultsPublished ? teams.filter((team) => team.submission?.score != null).map((team) => ({
      id: team.id, name: team.name, title: team.submission.title, score: team.submission.score,
    })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)) : [];
    return {
      ...event, teamCount: teams.length, participantCount: teams.reduce((sum, team) => sum + team.members.length, 0), results,
      ...(myTeam ? {
        myTeam: {
          id: myTeam.id, name: myTeam.name, captain: myTeam.captainId === account.id,
          members: myTeam.members.map((id) => names.get(id) ?? 'Member'),
          ...(myTeam.captainId === account.id && { inviteCode: myTeam.inviteCode }),
          submission: myTeam.submission && {
            title: myTeam.submission.title, summary: myTeam.submission.summary, url: myTeam.submission.url,
            repository: myTeam.submission.repository, evaluation: visibleEvaluation(teams, myTeam, event.resultsPublished, false),
            ...(event.resultsPublished && { score: myTeam.submission.score, feedback: myTeam.submission.feedback }),
          },
        },
      } : {}),
      ...(admin && { entries: teams.map((team) => ({
        id: team.id, name: team.name, members: team.members.map((id) => names.get(id) ?? 'Member'),
        submission: team.submission && {
          title: team.submission.title, summary: team.submission.summary, url: team.submission.url, repository: team.submission.repository,
          score: team.submission.score, feedback: team.submission.feedback, evaluation: visibleEvaluation(teams, team, event.resultsPublished, true),
        },
      })) }),
    };
  });
}

export function writeHackathon(store, account, input, { fail, field, httpsUrl }) {
  const { operation } = input;
  const isOrganizerAction = ['save', 'score', 'publish-results', 'evaluate'].includes(operation);
  if (isOrganizerAction && account.role !== 'admin') fail(403, 'Only administrators can organize hackathons.');
  if (operation === 'save') {
    const existing = input.id && store.hackathons.find((event) => event.id === input.id);
    if (input.id && !existing) fail(404, 'Hackathon not found.');
    if (existing?.resultsPublished) fail(409, 'A hackathon with published results is closed.');
    const registrationEnds = Date.parse(field(input, 'registrationEnds', 32));
    const submissionEnds = Date.parse(field(input, 'submissionEnds', 32));
    if (!Number.isFinite(registrationEnds) || !Number.isFinite(submissionEnds) || submissionEnds <= registrationEnds) {
      fail(400, 'Set a submission deadline after the registration deadline.');
    }
    if (!['Online', 'In person', 'Hybrid'].includes(input.format) || typeof input.published !== 'boolean') fail(400, 'Choose a format and visibility.');
    if (!Number.isInteger(input.teamLimit) || input.teamLimit < 1 || input.teamLimit > 10) fail(400, 'Choose a team size from 1 to 10.');
    if (existing?.teams.some((team) => team.members.length > input.teamLimit)) fail(409, 'A registered team exceeds this size.');
    if (existing?.teams.length && !input.published) fail(409, 'Keep events with registrations visible to participants.');
    const record = {
      title: field(input, 'title', 120), description: field(input, 'description', 4000),
      format: input.format, teamLimit: input.teamLimit, published: input.published,
      registrationEnds: new Date(registrationEnds).toISOString(), submissionEnds: new Date(submissionEnds).toISOString(),
    };
    if (existing) Object.assign(existing, record);
    else store.hackathons.unshift({ ...record, id: randomUUID(), teams: [], resultsPublished: false });
    return null;
  }

  const event = store.hackathons.find((record) => record.id === input.id);
  if (!event || !event.published) fail(404, 'Hackathon not found.');
  if (event.resultsPublished) fail(409, 'This hackathon is closed.');
  const now = Date.now();
  const myTeam = event.teams.find((team) => team.members.includes(account.id));
  if (operation === 'create-team' || operation === 'join-team') {
    if (now >= Date.parse(event.registrationEnds)) fail(409, 'Registration is closed.');
    if (myTeam) fail(409, 'You already belong to a team in this hackathon.');
    if (operation === 'join-team') {
      const code = field(input, 'inviteCode', 16).toLowerCase();
      const team = event.teams.find((entry) => entry.inviteCode === code);
      if (!team) fail(404, 'Invite code not found.');
      if (team.members.length >= event.teamLimit) fail(409, 'This team is full.');
      team.members.push(account.id);
    } else {
      const name = field(input, 'name', 80);
      if (event.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) fail(409, 'That team name is already in use.');
      event.teams.push({ id: randomUUID(), name, captainId: account.id, members: [account.id], inviteCode: randomBytes(8).toString('hex') });
    }
    return null;
  }
  if (operation === 'submit') {
    if (now >= Date.parse(event.submissionEnds)) fail(409, 'Submissions are closed.');
    if (myTeam?.captainId !== account.id) fail(403, 'The team captain submits the project.');
    const repositoryUrl = field(input, 'repository', 250, false);
    const url = httpsUrl(field(input, 'url', 2000), 'project');
    const repository = githubRepository(repositoryUrl || url);
    if (repositoryUrl && !repository) fail(400, 'Enter a public GitHub repository link in owner/repository format.');
    if ((myTeam.submission?.evaluationRequestedAt ?? 0) + 30000 > now) fail(429, 'Wait 30 seconds between repository checks.');
    myTeam.submission = {
      title: field(input, 'title', 160), summary: field(input, 'summary', 3000),
      url, ...(repository && { repository: repository.url }),
    };
    return repository ? evaluationRequest(event, myTeam, false) : null;
  }
  if (operation === 'evaluate') {
    const team = event.teams.find((entry) => entry.id === input.teamId && entry.submission);
    if (!team) fail(404, 'Submission not found.');
    const repository = githubRepository(team.submission.repository || team.submission.url);
    if (!repository) fail(400, 'This submission needs a public GitHub repository link.');
    if ((team.submission.evaluationRequestedAt ?? 0) + 20000 > now) fail(429, 'A repository check was just requested. Try again shortly.');
    team.submission.repository = repository.url;
    return evaluationRequest(event, team, true);
  }
  if (operation === 'score' || operation === 'publish-results') {
    if (now < Date.parse(event.submissionEnds)) fail(409, 'Judging opens after submissions close.');
    const submitted = event.teams.filter((team) => team.submission);
    if (operation === 'publish-results') {
      if (!submitted.length || submitted.some((team) => team.submission.score == null)) fail(409, 'Score every submission before publishing results.');
      event.resultsPublished = true;
    } else {
      const team = submitted.find((entry) => entry.id === input.teamId);
      if (!team) fail(404, 'Submission not found.');
      if (!Number.isInteger(input.score) || input.score < 0 || input.score > 100) fail(400, 'Enter a score from 0 to 100.');
      team.submission.score = input.score;
      team.submission.feedback = field(input, 'feedback', 2000, false);
    }
    return null;
  }
  fail(400, 'Choose a hackathon action.');
}
