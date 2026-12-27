export function CrownEmblem({ className = 'h-32 w-32' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldMain" x1="20" y1="15" x2="160" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE28A" />
          <stop offset="48%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#9A5B06" />
        </linearGradient>
        <linearGradient id="goldDeep" x1="0" y1="0" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5A623" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Subtle radial crest halo */}
      <circle cx="90" cy="82" r="64" fill="url(#goldDeep)" />
      <circle cx="90" cy="82" r="56" stroke="url(#goldMain)" strokeWidth="1.2" strokeOpacity="0.35" strokeDasharray="4 6" />

      {/* Shield crest silhouette */}
      <path
        d="M90 144L42 116V58L90 36L138 58V116L90 144Z"
        fill="#0A0A0D"
        stroke="url(#goldMain)"
        strokeWidth="2.5"
        strokeOpacity="0.8"
      />
      <path
        d="M90 132L52 109V64L90 47L128 64V109L90 132Z"
        fill="#111014"
        stroke="url(#goldMain)"
        strokeWidth="1"
        strokeOpacity="0.35"
      />

      {/* Crown sitting across the crest */}
      <path
        d="M46 66L58 34L77 52L90 22L103 52L122 34L134 66H46Z"
        fill="url(#goldMain)"
        stroke="#070708"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="46" y="66" width="88" height="8" rx="2" fill="url(#goldMain)" stroke="#070708" strokeWidth="1.5" />

      {/* Crown jewels */}
      <circle cx="58" cy="31" r="4" fill="#FFE28A" />
      <circle cx="90" cy="19" r="5" fill="#FFE28A" />
      <circle cx="122" cy="31" r="4" fill="#FFE28A" />

      {/* Inner forged diamond emblem */}
      <path
        d="M90 78L108 96L90 118L72 96L90 78Z"
        fill="url(#goldMain)"
        fillOpacity="0.18"
        stroke="url(#goldMain)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M90 87L99 96L90 107L81 96L90 87Z"
        fill="url(#goldMain)"
      />
    </svg>
  );
}
