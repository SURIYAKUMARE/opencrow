const partnerLogos = [
  { file: 'rathinam-group-ecosystem.png', name: 'Rathinam Group', width: 512, height: 445 },
  { file: 'rathinam-global-university-lockup.jpeg', name: 'Rathinam Global University', width: 1863, height: 513 },
  { file: 'rathinam-technical-campus.jpg', name: 'Rathinam Technical Campus', width: 500, height: 250 },
  { file: 'aic-raise-ecosystem.png', name: 'AIC RAISE', width: 512, height: 512 },
  { file: 'aveeranex.png', name: 'AveeraNex', width: 1024, height: 682 },
  { file: 'canspirit.jpg', name: 'CanSpirit', width: 200, height: 200 },
  { file: 'eval8-ai.png', name: 'Eval8 AI', width: 170, height: 170 },
];

export function PartnerLogos() {
  return (
    <ul className="oc-partner-logos">
      {partnerLogos.map(({ file, name, width, height }) => (
        <li key={file}>
          <div className="oc-partner-logo">
            <img src={'/hero-logos/' + file} alt="" width={width} height={height} loading="lazy" decoding="async" />
          </div>
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
