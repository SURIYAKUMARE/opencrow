export type LearningCertificate = {
  kind: 'learning-path';
  name: string;
  hubs: string[];
  issuedAt: string;
};

export type PublishedLearningCertificate = LearningCertificate & { code: string };

export type HackathonCertificate = {
  kind: 'hackathon';
  name: string;
  event: string;
  issuedAt: string;
};

export type PublishedHackathonCertificate = HackathonCertificate & { code: string };
export type PublishedCertificate = PublishedLearningCertificate | PublishedHackathonCertificate;

export type LearningCertificateState = {
  eligible: boolean;
  currentCode: string | null;
  issued: PublishedLearningCertificate[];
};

export type LearningCertificateChange = { operation: 'publish' } | { operation: 'revoke'; code: string };
