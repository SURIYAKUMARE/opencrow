import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toDataURL } from 'qrcode';
import { CertificateDownload } from '../components/CertificateDownload';
import { certificateVerificationUrl } from '../data/certificate-links';
import type { HackathonCertificate, LearningCertificate } from '../types/certificate';

type Certificate = LearningCertificate | HackathonCertificate | Omit<HackathonCertificate, 'kind'> & { kind?: undefined };

function VerificationQr({ code }: { code: string }) {
  const [image, setImage] = useState('');
  const [failed, setFailed] = useState(false);
  const url = certificateVerificationUrl(code);
  useEffect(() => {
    let active = true;
    toDataURL(url, { width: 192, margin: 4, errorCorrectionLevel: 'M' })
      .then((value) => { if (active) setImage(value); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [url]);
  return <figure className="mt-5 inline-grid justify-items-center gap-2">
    {image && <img src={image} alt="QR code for this OpenCrow certificate verification page" width={192} height={192} />}
    <figcaption className="max-w-sm break-all text-sm cc-muted">
      {image ? 'Scan to verify this certificate' : failed ? 'Verify this certificate at' : 'Preparing verification QR code'}
      <a className="mt-1 block underline" href={url}>{url}</a>
    </figcaption>
  </figure>;
}

export function CertificatePage() {
  const { code } = useParams();
  const [result, setResult] = useState<Certificate | null>();
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setResult(undefined);
    setUnavailable(false);
    if (!code || !/^[a-f0-9]{48}$/.test(code)) { setResult(null); return; }
    fetch('/api/certificate-verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-OpenCrow-Request': '1' },
      body: JSON.stringify({ code }), signal: controller.signal,
    }).then(async (response) => {
      if (response.status === 404) { setResult(null); return; }
      if (!response.ok) throw new Error('Verification unavailable');
      setResult(await response.json() as Certificate);
    }).catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    return () => controller.abort();
  }, [code]);
  return <main id="main-content" tabIndex={-1} className="oc-workspace-page oc-workspace-page-narrow mx-auto">
    <div className="oc-panel p-7 text-center">
      <Award size={35} className="mx-auto mb-4 text-[var(--oc-accent)]" aria-hidden="true" />
      {result ? <>
        <h1 className="oc-page-title">{result.kind === 'learning-path' ? 'Verified certificate of completion' : 'Verified certificate of participation'}</h1>
        <p className="mt-4 text-xl font-semibold">{result.name}</p>
        {result.kind === 'learning-path' ? <>
          <p className="mt-1">Technology learning path</p>
          <ul aria-label="Completed technology hubs" className="mt-3 flex flex-wrap justify-center gap-2">
            {result.hubs.map((hub) => <li className="oc-category-tag" key={hub}>{hub}</li>)}
          </ul>
        </> : <p className="mt-1">{result.event}</p>}
        <p className="mt-2 text-sm cc-muted">Issued by OpenCrow on {new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(result.issuedAt))}</p>
        {code && <VerificationQr key={code} code={code} />}
      </> : <p role="status">{unavailable ? 'Verification is temporarily unavailable.' : result === null ? 'Certificate not found or no longer public.' : 'Verifying certificate…'}</p>}
      <div className="mt-5 flex flex-wrap justify-center gap-2 print:hidden">
        {code && result && <CertificateDownload certificate={result.kind === 'learning-path'
          ? { ...result, code } : { ...result, kind: 'hackathon', code }} />}
        {result && <button type="button" className="oc-dashboard-primary" onClick={() => window.print()}>Print certificate</button>}
        <Link className="oc-secondary-button" to="/">OpenCrow home</Link>
      </div>
    </div>
  </main>;
}
