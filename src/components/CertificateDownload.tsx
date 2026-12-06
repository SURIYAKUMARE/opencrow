import { useState } from 'react';
import { Download } from 'lucide-react';
import type { PublishedCertificate } from '../types/certificate';

export function CertificateDownload({ certificate }: { certificate: PublishedCertificate }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <div>
    <button className="oc-secondary-button min-h-11" type="button" disabled={busy} onClick={async () => {
      setBusy(true);
      setError('');
      try {
        const { downloadCertificate } = await import('../data/certificate-pdf');
        await downloadCertificate(certificate);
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
