export type LearningCertificate = {
  kind: 'learning-path';
  name: string;
  hubs: string[];
  issuedAt: string;
};

export type PublishedLearningCertificate = LearningCertificate & { code: string };

export type LearningCertificateState = {
  eligible: boolean;
  currentCode: string | null;
  issued: PublishedLearningCertificate[];
};

export type LearningCertificateChange = { operation: 'publish' } | { operation: 'revoke'; code: string };
