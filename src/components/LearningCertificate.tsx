import { useState } from 'react';
import { Award, Download, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import type { PublishedLearningCertificate } from '../types/certificate';

export function LearningCertificateDownload({ certificate }: { certificate: PublishedLearningCertificate }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <div>
    <button className="oc-secondary-button min-h-11" type="button" disabled={busy} onClick={async () => {
      setBusy(true);
      setError('');
      try {
        const { downloadLearningCertificate } = await import('../data/certificate-pdf');
        await downloadLearningCertificate(certificate);
      } catch {
        setError('The PDF could not be downloaded. Open the verification page to print it.');
      } finally {
        setBusy(false);
      }
    }}>
      <Download size={17} aria-hidden="true" /> {busy ? 'Preparing PDF…' : 'Download PDF'}
    </button>
    {error && <p role="alert" className="mt-2 text-sm cc-muted">{error}</p>}
  </div>;
}

export function LearningCertificates() {
  const { learningCertificates: { eligible, currentCode, issued }, technologyPath, updateLearningCertificate } = usePortal();
  const [pending, setPending] = useState(false);
  if (!technologyPath.length && !issued.length) return null;
  const completed = technologyPath.filter((step) => step.activitiesDone === 4).length;
  return <div className="oc-learning-certificates">
    <div className="oc-learning-certificates-heading">
      <Award size={24} aria-hidden="true" />
      <div>
        <h3 className="cc-heading font-bold">Learning path certificate</h3>
        <p className="cc-muted mt-1 text-sm" role="status">
          {eligible ? 'You finished your technology learning path.'
            : technologyPath.length ? `Complete all four activities in each saved hub to qualify. ${completed} of ${technologyPath.length} hubs qualify.`
            : 'Your published certificates are available below.'}
        </p>
      </div>
    </div>
    {eligible && !currentCode && <div className="grid justify-items-start gap-2">
      <p className="text-sm cc-muted">Publishing creates a public verification link showing the name on your profile, completed hubs, and issue date.</p>
      <button className="oc-dashboard-primary" type="button" disabled={pending} onClick={async () => {
        setPending(true);
        try { await updateLearningCertificate({ operation: 'publish' }); }
        finally { setPending(false); }
      }}>{pending ? 'Publishing…' : 'Publish certificate'}</button>
    </div>}
    {!!issued.length && <ul className="space-y-3" aria-label="Published learning certificates">
      {issued.map((certificate) => <li className="oc-learning-credential" key={certificate.code}>
        <h4 className="cc-heading font-semibold">{certificate.hubs.length} {certificate.hubs.length === 1 ? 'hub' : 'hubs'} completed</h4>
        <p className="cc-muted mt-1 text-sm">{certificate.hubs.join(' · ')}</p>
        <div className="mt-3 flex flex-wrap items-start gap-2">
          <LearningCertificateDownload certificate={certificate} />
          <Link className="oc-secondary-button min-h-11" to={'/verify/' + certificate.code}>
            Verify certificate <ExternalLink size={16} aria-hidden="true" />
          </Link>
          <button className="oc-secondary-button min-h-11" type="button" disabled={pending} onClick={async () => {
            setPending(true);
            try { await updateLearningCertificate({ operation: 'revoke', code: certificate.code }); }
            finally { setPending(false); }
          }}>Unpublish</button>
        </div>
      </li>)}
    </ul>}
  </div>;
}
