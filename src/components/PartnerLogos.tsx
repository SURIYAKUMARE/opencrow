import { ArrowUpRight } from 'lucide-react';

const partnerLogos = [
  { file: 'rathinam-group-ecosystem.png', name: 'Rathinam Group', website: 'https://rathinam.global/', width: 512, height: 445 },
  { file: 'rathinam-global-university-lockup.jpeg', name: 'Rathinam Global University', website: 'https://rathinamglobal.edu.in/', width: 1863, height: 513 },
  { file: 'rathinam-technical-campus.jpg', name: 'Rathinam Technical Campus', website: 'https://rtc.ac.in/', width: 500, height: 250 },
  { file: 'aic-raise-ecosystem.png', name: 'AIC RAISE', website: 'https://aicraise.com/', width: 512, height: 512 },
  { file: 'aveeranex.png', name: 'AveeraNex', website: 'https://www.aveeranex.com/', width: 1024, height: 682 },
  { file: 'canspirit.jpg', name: 'CanSpirit', website: 'https://www.canspirit.ai/', width: 200, height: 200 },
  { file: 'eval8-ai.png', name: 'Eval8 AI', website: 'https://www.eval8.ai/', width: 170, height: 170 },
];

export function PartnerLogoStrip() {
  return (
    <div className="oc-partner-strip" aria-hidden="true">
      <div className="oc-partner-strip-window">
        <div className="oc-partner-strip-track">
          {[false, true].map((repeat) => (
            <div className="oc-partner-strip-group" key={String(repeat)} data-repeat={repeat}>
              {partnerLogos.map(({ file, width, height }) => (
                <div className="oc-partner-strip-tile" key={file}>
                  <img src={'/hero-logos/' + file} alt="" width={width} height={height} decoding="async" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PartnerLogos() {
  return (
    <ul className="oc-partner-logos">
      {partnerLogos.map(({ file, name, website, width, height }) => (
        <li key={file}>
          <a className="oc-partner-link" href={website} target="_blank" rel="noopener noreferrer"
            aria-label={`${name} official website (opens in a new tab)`}>
            <div className="oc-partner-logo">
              <img src={'/hero-logos/' + file} alt="" width={width} height={height} loading="lazy" decoding="async" />
            </div>
            <span>{name}<ArrowUpRight size={14} aria-hidden="true" /></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
