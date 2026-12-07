// Soft, illustrated padel court used in the welcome header.
// Colors come from CSS variables (--hero-*) so it adapts to light and dark mode.
export default function HeroCourt({ className = '' }) {
  return (
    <svg className={`hero-court ${className}`} viewBox="0 0 420 260" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hc-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--hero-sky-1)" />
          <stop offset="1" stopColor="var(--hero-sky-2)" />
        </linearGradient>
        <linearGradient id="hc-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--hero-floor-1)" />
          <stop offset="1" stopColor="var(--hero-floor-2)" />
        </linearGradient>
        <radialGradient id="hc-bush" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="var(--hero-bush-1)" />
          <stop offset="1" stopColor="var(--hero-bush-2)" />
        </radialGradient>
        <linearGradient id="hc-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--hero-glass)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--hero-glass)" stopOpacity="0.25" />
        </linearGradient>
        <pattern id="hc-mesh" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0 L7 7 M7 0 L0 7" stroke="var(--hero-frame)" strokeWidth="0.6" opacity="0.55" />
        </pattern>
        <pattern id="hc-net" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0 H5 M0 0 V5" stroke="var(--hero-net)" strokeWidth="0.7" opacity="0.8" />
        </pattern>
      </defs>

      <rect width="420" height="260" fill="url(#hc-sky)" />

      {/* Bushes behind the back wall */}
      <g fill="url(#hc-bush)">
        <circle cx="38" cy="112" r="30" />
        <circle cx="74" cy="104" r="34" />
        <circle cx="112" cy="116" r="24" />
        <circle cx="300" cy="126" r="20" />
        <circle cx="326" cy="120" r="24" />
        <circle cx="356" cy="128" r="17" />
      </g>

      {/* Back wall: glass bottom, mesh top */}
      <rect x="0" y="62" width="420" height="58" fill="url(#hc-mesh)" />
      <rect x="0" y="120" width="420" height="42" fill="url(#hc-glass)" />
      <g stroke="var(--hero-frame)" strokeWidth="3" strokeLinecap="round">
        <line x1="0" y1="62" x2="420" y2="62" />
        <line x1="0" y1="120" x2="420" y2="120" opacity="0.7" />
        <line x1="150" y1="62" x2="150" y2="162" />
        <line x1="250" y1="62" x2="250" y2="162" />
        <line x1="350" y1="62" x2="350" y2="162" />
      </g>

      {/* Court floor in perspective */}
      <polygon points="0,162 420,162 420,260 0,260" fill="url(#hc-floor)" />
      <g stroke="var(--hero-line)" strokeLinecap="round" fill="none">
        <line x1="0" y1="164" x2="420" y2="164" strokeWidth="2" />
        <line x1="300" y1="164" x2="360" y2="260" strokeWidth="3" />
        <line x1="60" y1="208" x2="420" y2="208" strokeWidth="2.5" opacity="0.9" />
      </g>

      {/* Side glass wall coming toward the viewer */}
      <polygon points="0,30 118,62 118,166 0,206" fill="url(#hc-glass)" />
      <polygon points="0,30 118,62 118,112 0,120" fill="url(#hc-mesh)" />
      <g stroke="var(--hero-frame)" strokeWidth="4" strokeLinecap="round">
        <line x1="118" y1="62" x2="118" y2="166" />
        <line x1="62" y1="47" x2="62" y2="186" />
        <line x1="8" y1="32" x2="8" y2="203" />
        <line x1="0" y1="30" x2="118" y2="62" />
        <line x1="0" y1="120" x2="118" y2="112" strokeWidth="2.5" opacity="0.8" />
      </g>

      {/* Net */}
      <polygon points="118,150 420,146 420,176 118,170" fill="url(#hc-net)" />
      <line x1="118" y1="150" x2="420" y2="146" stroke="var(--hero-line)" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="118" y1="140" x2="118" y2="172" stroke="var(--hero-frame)" strokeWidth="5" strokeLinecap="round" />

      {/* Ball */}
      <circle cx="236" cy="222" r="9" fill="var(--hero-ball)" />
      <path d="M229 216 Q236 222 230 229 M242 215 Q236 222 243 228" stroke="#ffffff" strokeWidth="1.4" fill="none" opacity="0.8" />
      <ellipse cx="238" cy="236" rx="10" ry="2.5" fill="#000" opacity="0.12" />
    </svg>
  );
}
