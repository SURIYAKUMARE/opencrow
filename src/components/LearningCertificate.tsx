import { useState } from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { CertificateDownload } from './CertificateDownload';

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
    <Link className="oc-secondary-button min-h-11 justify-self-start" to="/my-certificates">My Certificates</Link>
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
          <CertificateDownload certificate={certificate} />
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
