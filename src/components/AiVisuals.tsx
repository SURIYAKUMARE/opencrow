import React from 'react';

export const HeroNeuralBrain: React.FC = () => (
  <svg viewBox="0 0 260 220" className="h-44 w-52 sm:h-52 sm:w-60 select-none" fill="none">
    <defs>
      <radialGradient id="brainGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#6366F1" stopOpacity="0.55" />
        <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#070B19" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
    </defs>
    <circle cx="130" cy="108" r="95" fill="url(#brainGlow)" />
    {/* Glowing base platform */}
    <ellipse cx="130" cy="182" rx="76" ry="16" stroke="url(#ringGrad)" strokeWidth="2.5" strokeOpacity="0.85" />
    <ellipse cx="130" cy="182" rx="52" ry="10" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.6" />
    {/* Circuit traces */}
    <path d="M55 74H82L95 88" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.5" />
    <path d="M44 108H74" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1.5" />
    <path d="M56 142H84L96 130" stroke="#EC4899" strokeOpacity="0.55" strokeWidth="1.5" />
    <path d="M205 74H178L165 88" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.5" />
    <path d="M216 108H186" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1.5" />
    <path d="M204 142H176L164 130" stroke="#EC4899" strokeOpacity="0.55" strokeWidth="1.5" />
    <circle cx="53" cy="74" r="3" fill="#38BDF8" />
    <circle cx="42" cy="108" r="3" fill="#8B5CF6" />
    <circle cx="54" cy="142" r="3" fill="#EC4899" />
    <circle cx="207" cy="74" r="3" fill="#38BDF8" />
    <circle cx="218" cy="108" r="3" fill="#8B5CF6" />
    <circle cx="206" cy="142" r="3" fill="#EC4899" />
    {/* Outer neural hemisphere mesh */}
    <path
      d="M130 34C95 34 74 58 74 88C64 96 62 118 74 132C78 152 96 164 118 164H142C164 164 182 152 186 132C198 118 196 96 186 88C186 58 165 34 130 34Z"
      fill="#0F1736"
      fillOpacity="0.72"
      stroke="url(#ringGrad)"
      strokeWidth="2.4"
    />
    {/* Neural mesh lines */}
    <path d="M92 64L114 82L98 112L116 140" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1.2" />
    <path d="M168 64L146 82L162 112L144 140" stroke="#EC4899" strokeOpacity="0.5" strokeWidth="1.2" />
    <path d="M84 96L108 102M176 96L152 102" stroke="#8B5CF6" strokeOpacity="0.6" strokeWidth="1.2" />
    {/* Center AI Chip */}
    <rect x="104" y="76" width="52" height="52" rx="10" fill="#0A1026" stroke="url(#ringGrad)" strokeWidth="2.2" />
    <text x="130" y="109" textAnchor="middle" fill="#F8FAFC" fontSize="22" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
      AI
    </text>
  </svg>
);

export const ProjectThumbnail: React.FC<{ slug: string; category?: string }> = ({ slug }) => {
  if (slug.includes('medvision')) {
    return (
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-t-[8px] bg-gradient-to-br from-[#0B1E3D] via-[#0F2D57] to-[#164E63] p-3">
        <div className="flex h-20 w-36 items-center gap-2 rounded border border-cyan-400/40 bg-[#061224] p-2 shadow-inner">
          <div className="flex h-full w-16 items-center justify-center rounded bg-cyan-500/10">
            <svg viewBox="0 0 48 48" className="h-12 w-12" fill="none">
              <circle cx="24" cy="24" r="17" stroke="#38BDF8" strokeWidth="2" strokeDasharray="3 2" />
              <path d="M16 24C16 18 21 14 24 14C27 14 32 18 32 24C32 30 27 34 24 34C21 34 16 30 16 24Z" stroke="#67F5DC" strokeWidth="1.8" />
              <circle cx="24" cy="24" r="4" fill="#38BDF8" fillOpacity="0.5" />
            </svg>
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-cyan-400/50" />
            <div className="h-1.5 w-4/5 rounded bg-emerald-400/50" />
            <div className="h-1.5 w-3/5 rounded bg-sky-400/40" />
            <span className="inline-block rounded bg-emerald-500/20 px-1 py-0.5 font-mono text-[8px] text-emerald-300">
              98.4% CONF
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (slug.includes('agriassistant')) {
    return (
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-t-[8px] bg-gradient-to-br from-[#062E24] via-[#0A4A35] to-[#134E4A] p-3">
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-emerald-950/90 to-transparent" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-20 w-14 flex-col items-center justify-between rounded-lg border border-emerald-400/50 bg-[#051F19] p-1.5 shadow-lg">
            <div className="h-1 w-5 rounded bg-emerald-400/40" />
            <svg viewBox="0 0 32 32" className="h-9 w-9" fill="none">
              <path d="M16 26V12" stroke="#34D399" strokeWidth="2" />
              <path d="M16 18C11 18 8 14 8 10C12 10 16 13 16 18Z" fill="#10B981" fillOpacity="0.6" />
              <path d="M16 14C21 14 24 10 24 6C20 6 16 9 16 14Z" fill="#67F5DC" fillOpacity="0.7" />
            </svg>
            <div className="w-full rounded bg-emerald-500/30 text-center font-mono text-[7px] text-emerald-200">
              HEALTHY
            </div>
          </div>
          <div className="space-y-1 text-[10px] text-emerald-100">
            <div className="rounded bg-black/40 px-2 py-0.5 font-mono">Moisture: 68%</div>
            <div className="rounded bg-black/40 px-2 py-0.5 font-mono">Risk: Low</div>
          </div>
        </div>
      </div>
    );
  }

  if (slug.includes('edugpt')) {
    return (
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-t-[8px] bg-gradient-to-br from-[#171B4B] via-[#272063] to-[#0F1E3F] p-3">
        <svg viewBox="0 0 140 80" className="h-22 w-36" fill="none">
          <rect x="44" y="14" width="52" height="38" rx="10" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
          <circle cx="60" cy="31" r="5" fill="#38BDF8" />
          <circle cx="80" cy="31" r="5" fill="#38BDF8" />
          <path d="M62 42H78" stroke="#67F5DC" strokeWidth="2" strokeLinecap="round" />
          <path d="M70 14V6" stroke="#818CF8" strokeWidth="2" />
          <circle cx="70" cy="5" r="3" fill="#EC4899" />
          <rect x="26" y="56" width="88" height="14" rx="4" fill="#1E293B" stroke="#4F46E5" strokeWidth="1.5" />
          <circle cx="38" cy="63" r="2.5" fill="#67F5DC" />
          <rect x="46" y="61" width="56" height="4" rx="2" fill="#6366F1" fillOpacity="0.6" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-t-[8px] bg-gradient-to-br from-[#082F49] via-[#132A4A] to-[#064E3B] p-3">
      <svg viewBox="0 0 120 80" className="h-22 w-32" fill="none">
        <circle cx="60" cy="40" r="26" fill="#0F2942" stroke="#34D399" strokeWidth="2" />
        <path d="M44 35C48 26 62 24 70 30C76 35 74 49 62 52C50 55 40 44 44 35Z" fill="#10B981" fillOpacity="0.45" />
        <ellipse cx="60" cy="40" rx="38" ry="12" stroke="#38BDF8" strokeOpacity="0.6" strokeWidth="1.5" transform="rotate(-14 60 40)" />
        <circle cx="93" cy="32" r="3" fill="#67F5DC" />
      </svg>
    </div>
  );
};
