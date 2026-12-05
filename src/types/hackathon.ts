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
  teamCount: number;
  participantCount: number;
  myTeam?: { id: string; name: string; captain: boolean; members: string[]; inviteCode?: string; submission?: ProjectSubmission };
  entries?: { id: string; name: string; members: string[]; submission?: ProjectSubmission }[];
  results: { id: string; name: string; title: string; score: number }[];
};
