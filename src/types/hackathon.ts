import type { PublishedHackathonCertificate } from './certificate';

export type ProjectSubmission = {
  title: string;
  summary: string;
  url: string;
  repository?: string;
  evaluation?: RepositoryEvaluation;
  score?: number;
  feedback?: string;
};

type EvaluationStage = { status: 'pending' | 'complete' | 'unconfigured' | 'failed' };
export type RepositoryEvaluation = {
  status: 'pending' | 'complete' | 'failed';
  checkedAt?: string;
  reason?: string;
  commit?: string;
  staticReport?: {
    readme: boolean; manifests: string[]; docker: boolean; tests: boolean;
    dependencies: string[]; sourceFiles: number; truncated: boolean; fork: boolean;
    commitsSampled: number | null; commitDays: number;
    filesScanned: number; suspectedSecretFiles: number;
  };
  overlap?: { shared: number; percent: number; comparedTeams: number };
  execution?: EvaluationStage & { build?: string; tests?: string; integration?: string };
  ai?: EvaluationStage & { note?: string };
};

export type Hackathon = {
  id: string;
  title: string;
  description: string;
  format: 'Online' | 'In person' | 'Hybrid';
  teamLimit: number;
  registrationEnds: string;
  submissionEnds: string;
  published: boolean;
  resultsPublished: boolean;
  certificateCode?: string;
  certificate?: PublishedHackathonCertificate;
  emailStatus?: {
    configured: boolean;
    groups: Record<'registration' | 'missing' | 'finalist', { sent: number; remaining: number; status: 'idle' | 'sending' | 'uncertain' }>;
  };
  teamCount: number;
  participantCount: number;
  program?: HackathonProgram;
  updates?: { id: string; audience: string; title: string; body: string; sentAt: string; recipients?: number }[];
  recruitingTeams?: { id: string; name: string; size: number }[];
  joinRequest?: { status: 'Pending' | 'Declined'; teamName?: string };
  myTeam?: { id: string; name: string; captain: boolean; members: string[]; inviteCode?: string; submission?: ProjectSubmission; checkpoints?: Record<string, Checkpoint>; finalist?: boolean;
    recruiting?: boolean; requests?: { id: string; name: string }[] };
  entries?: { id: string; name: string; members: string[]; submission?: ProjectSubmission; checkpoints?: Record<string, Checkpoint>; finalist?: boolean;
    answers?: { name: string; values: { label: string; answer: string }[] }[] }[];
  results: { id: string; name: string; title: string; score: number }[];
};

type Checkpoint = { url: string; submittedAt: string; status: 'Submitted' | 'Accepted' | 'Needs changes'; feedback?: string };
export type HackathonProgram = {
  theme: 'Indigo' | 'Crimson' | 'Forest';
  banner: string;
  links: { title: string; url: string; kind: 'Resource' | 'Webinar' | 'Community' | 'Sponsor' }[];
  questions: string[];
  milestones: { id: string; title: string; due: string }[];
};
