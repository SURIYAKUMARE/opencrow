import React from 'react';

interface LogoProps {
  compact?: boolean;
}

/**
 * Rathinam Group of Institutions — "Celebrate life"
 */
export const RathinamGroupLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 38 30" className={compact ? 'h-5 w-6' : 'h-6 w-8'} fill="none">
      <defs>
        <linearGradient id="rathGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EC4899" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path d="M4 26L19 3L34 26H26.5L19 14L11.5 26H4Z" fill="url(#rathGrad)" />
      <circle cx="19" cy="22" r="3" fill="#F43F5E" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide`}>
        <span className="text-[#EC4899]">R</span>
        <span className="text-[#D946EF]">A</span>
        <span className="text-[#A855F7]">T</span>
        <span className="text-[#8B5CF6]">H</span>
        <span className="text-[#6366F1]">I</span>
        <span className="text-[#3B82F6]">N</span>
        <span className="text-[#06B6D4]">A</span>
        <span className="text-[#10B981]">M</span>
      </div>
      <div className="mt-0.5 text-[9px] font-medium tracking-wider text-slate-600 dark:text-slate-400">
        Celebrate life
      </div>
    </div>
  </div>
);

/**
 * AIC RAISE — Atal Incubation Centre (Rathinam Techzone)
 */
export const AicRaiseLogo: React.FC<LogoProps> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 34 32" className={compact ? 'h-6 w-6' : 'h-7 w-7'} fill="none">
      <defs>
        <linearGradient id="aicGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M17 2L31 28H23L17 16L11 28H3L17 2Z" fill="url(#aicGrad)" />
      <path d="M12 22H22L19.5 27H14.5L12 22Z" fill="#67F5DC" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide text-slate-900 dark:text-white`}>
        AIC <span className="text-[#38BDF8]">RAISE</span>
      </div>
      <div className="mt-0.5 text-[8.5px] font-medium text-slate-400">
        Atal Incubation Centre
      </div>
    </div>
  </div>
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
  <div className="inline-flex items-center gap-2 select-none">
    <svg viewBox="0 0 32 32" className={compact ? 'h-5 w-5' : 'h-6 w-6'} fill="none">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#8B5CF6" fillOpacity="0.18" stroke="#8B5CF6" strokeWidth="1.8" />
      <path d="M10 22V10H17C19.5 10 21 11.5 21 13.8C21 16 19.5 17.5 17 17.5H10M16 17.5L21 22" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div className="leading-none">
      <div className={`${compact ? 'text-[11px]' : 'text-xs'} font-extrabold tracking-wide text-[#A78BFA]`}>
        RATHINAM
      </div>
      <div className="mt-0.5 text-[9px] font-semibold text-slate-400">
        Technical Campus
      </div>
    </div>
  </div>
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
