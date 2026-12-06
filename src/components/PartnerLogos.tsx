import React from 'react';

const brands = {
  rathinam: { file: 'rathinam-group-ecosystem.png', name: 'Rathinam Group', width: 512, height: 445 },
  university: { file: 'rathinam-global-university-lockup.jpeg', name: 'Rathinam Global University', width: 1863, height: 513 },
  campus: { file: 'rathinam-technical-campus.jpg', name: 'Rathinam Technical Campus', width: 500, height: 250 },
  aic: { file: 'aic-raise-ecosystem.png', name: 'AIC RAISE', width: 512, height: 512 },
  aveeranex: { file: 'aveeranex.png', name: 'AveeraNex', width: 1024, height: 682 },
  canspirit: { file: 'canspirit.jpg', name: 'CanSpirit', width: 200, height: 200 },
  eval8: { file: 'eval8-ai.png', name: 'Eval8 AI', width: 170, height: 170 },
};

export const PARTNER_LOGOS = Object.values(brands);

function PartnerBrandImage({ brand, compact }: { brand: (typeof PARTNER_LOGOS)[number]; compact: boolean }) {
  return (
    <img src={'/hero-logos/' + brand.file} alt={brand.name} width={brand.width} height={brand.height}
      className={`w-full max-w-44 rounded-md bg-white px-2 object-contain ${compact ? 'h-10' : 'h-16'}`}
      loading="lazy" decoding="async" />
  );
}

interface LogoProps {
  compact?: boolean;
}

/**
 * Rathinam Group of Institutions — "Celebrate life"
 */
export const RathinamGroupLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <PartnerBrandImage brand={brands.rathinam} compact={compact} />
);

/**
 * AIC RAISE — Atal Incubation Centre (Rathinam Techzone)
 */
export const AicRaiseLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <PartnerBrandImage brand={brands.aic} compact={compact} />
);

/**
 * Rathinam Startup Incubator
 */
export const RathinamIncubatorLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 32 32" className={compact ? 'h-5 w-5' : 'h-6 w-6'} fill="none">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#EC4899" fillOpacity="0.16" stroke="#EC4899" strokeWidth="1.8" />
      <path d="M16 7L22 23H18L16 17L14 23H10L16 7Z" fill="#EC4899" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide text-[#EC4899]`}>
        RATHINAM
      </div>
      <div className="mt-0.5 text-[9px] font-semibold text-slate-400">
        Startup Incubator
      </div>
    </div>
  </div>
);

/**
 * Rathinam Techzone (IT Park & Innovation Hub)
 */
export const RathinamTechzoneLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 32 32" className={compact ? 'h-5 w-5' : 'h-6 w-6'} fill="none">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#06B6D4" fillOpacity="0.16" stroke="#06B6D4" strokeWidth="1.8" />
      <path d="M9 11H23M16 11V23" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide text-[#22D3EE]`}>
        RATHINAM
      </div>
      <div className="mt-0.5 text-[9px] font-semibold text-slate-400">
        Techzone
      </div>
    </div>
  </div>
);

/**
 * Rathinam Technical Campus (RTC)
 */
export const RathinamTechCampusLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <PartnerBrandImage brand={brands.campus} compact={compact} />
);

/**
 * Rathinam College of Arts & Science (RCAS)
 */
export const RathinamCollegeLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 32 32" className={compact ? 'h-5 w-5' : 'h-6 w-6'} fill="none">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="1.8" />
      <circle cx="16" cy="14" r="4.5" stroke="#34D399" strokeWidth="2" />
      <path d="M9 24C10.5 20.5 21.5 20.5 23 24" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide text-[#34D399]`}>
        RATHINAM
      </div>
      <div className="mt-0.5 text-[9px] font-semibold text-slate-400">
        Arts & Science (RCAS)
      </div>
    </div>
  </div>
);

/**
 * StartupTN Partner Mark (visible in both reference screenshots)
 */
export const StartupTnLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-1.5 select-none">
    <svg viewBox="0 0 28 28" className={compact ? 'h-5 w-5' : 'h-6 w-6'} fill="none">
      <path d="M4 22L14 6L24 22H18L14 14L10 22H4Z" fill="#F59E0B" />
      <circle cx="14" cy="19" r="2.2" fill="#EF4444" />
    </svg>
    <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-tight text-slate-900 dark:text-white`}>
      ST<span className="text-amber-400">A</span>RTUP<span className="text-[#38BDF8]">TN</span>
    </div>
  </div>
);
