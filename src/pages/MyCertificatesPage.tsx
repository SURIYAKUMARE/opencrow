import { useState } from 'react';
import { Award, Copy, ExternalLink, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CertificateDownload } from '../components/CertificateDownload';
import { EmptyState } from '../components/EmptyState';
import { learningPathHref } from '../components/LearningPath';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { certificatePath, certificateVerificationUrl, linkedInCertificateShareUrl } from '../data/certificate-links';
import type { PublishedCertificate } from '../types/certificate';

const issuedDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' });
const labels = { 'learning-path': 'Learning path', hackathon: 'Hackathon' } as const;
type Filter = 'all' | PublishedCertificate['kind'];

export function MyCertificatesPage() {
  const { user, learningCertificates, hackathons } = usePortal();
  const [filter, setFilter] = useState<Filter>('all');
  const certificates: PublishedCertificate[] = [
    ...learningCertificates.issued,
    ...hackathons.flatMap(({ certificate }) => certificate ? [certificate] : []),
  ];
  const visible = certificates.filter(({ kind }) => filter === 'all' || kind === filter)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt) || a.code.localeCompare(b.code));
  const path = learningPathHref(user?.role);

  return <div className="oc-workspace-page">
    <PageHeading title="My Certificates" description="Download your OpenCrow certificates or share their public verification links.">
      <Link className="oc-secondary-button min-h-11" to={path}>Learning path</Link>
      <Link className="oc-secondary-button min-h-11" to="/hackathons">Hackathons</Link>
    </PageHeading>
    <section className="oc-panel" aria-labelledby="my-certificates-heading">
      <header className="oc-panel-header">
        <div>
          <h2 id="my-certificates-heading">Published certificates</h2>
          <p role="status">{visible.length} {visible.length === 1 ? 'certificate' : 'certificates'}</p>
        </div>
        {!!certificates.length && <label className="grid gap-1 text-sm font-semibold cc-heading">
          Certificate type
          <select className="oc-practice-field" value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
            <option value="all">All certificates</option>
            {Object.entries(labels).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}
          </select>
        </label>}
      </header>
      {visible.length ? <ul className="oc-certificate-list">
        {visible.map((certificate) => <CertificateCard key={certificate.code} certificate={certificate} />)}
      </ul> : <EmptyState icon={Award}
        title={filter === 'all' ? 'No published certificates yet' : 'No certificates of this type'}
        description={filter === 'all' ? 'Publish a certificate from your completed learning path or from an eligible hackathon.' : undefined}>
        {filter !== 'all' && <button className="oc-secondary-button" type="button" onClick={() => setFilter('all')}>Show all certificates</button>}
      </EmptyState>}
    </section>
  </div>;
}

function CertificateCard({ certificate }: { certificate: PublishedCertificate }) {
  const [copyResult, setCopyResult] = useState('');
  const learning = certificate.kind === 'learning-path';
  return <li className="oc-learning-credential">
    <div className="oc-learning-certificates-heading">
      <Award size={24} aria-hidden="true" />
      <div className="min-w-0">
        <span className="oc-category-tag">{labels[certificate.kind]}</span>
        <h3 className="cc-heading mt-2 break-words font-bold">{learning ? 'Technology learning path' : certificate.event}</h3>
        <p className="mt-1 text-sm cc-muted">{learning ? 'Certificate of completion' : 'Certificate of participation'}
          {' · '}<time dateTime={certificate.issuedAt}>{issuedDate.format(new Date(certificate.issuedAt))}</time>
        </p>
        {learning && <p className="mt-1 break-words text-sm cc-muted">{certificate.hubs.join(' · ')}</p>}
      </div>
    </div>
    <div className="mt-4 flex flex-wrap items-start gap-2">
      <CertificateDownload certificate={certificate} />
      <Link className="oc-secondary-button min-h-11" to={certificatePath(certificate.code)}>
        Verify certificate <ExternalLink size={16} aria-hidden="true" />
      </Link>
      <a className="oc-secondary-button min-h-11" href={linkedInCertificateShareUrl(certificate.code)}
        target="_blank" rel="noopener noreferrer">
        <Linkedin size={17} aria-hidden="true" /> Share on LinkedIn <span className="sr-only">(opens in a new tab)</span>
      </a>
      <button className="oc-secondary-button min-h-11" type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(certificateVerificationUrl(certificate.code));
          setCopyResult('Verification link copied.');
        } catch {
          setCopyResult('Open the verification page to copy its address.');
        }
      }}><Copy size={16} aria-hidden="true" /> Copy link</button>
    </div>
    {copyResult && <p role="status" className="mt-2 text-sm cc-muted">{copyResult}</p>}
  </li>;
}
