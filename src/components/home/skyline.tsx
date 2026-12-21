/** Silhouette stylisée de ville du Golfe (décor des bandeaux bleu marine). */
export function Skyline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 220"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      fill="currentColor"
    >
      {/* Arrière-plan */}
      <g opacity="0.45">
        <rect x="20" y="120" width="60" height="100" />
        <rect x="95" y="90" width="45" height="130" />
        <rect x="260" y="105" width="55" height="115" />
        <rect x="470" y="80" width="50" height="140" />
        <rect x="700" y="100" width="70" height="120" />
        <rect x="905" y="70" width="48" height="150" />
        <rect x="1090" y="110" width="80" height="110" />
      </g>
      {/* Premier plan */}
      <rect x="0" y="160" width="1200" height="60" />
      <rect x="60" y="140" width="50" height="80" />
      <rect x="150" y="70" width="40" height="150" />
      <path d="M170 20 L178 70 L162 70 Z" />
      {/* Dôme et minaret */}
      <path d="M215 220 V150 a45 45 0 0 1 90 0 V220 Z" />
      <rect x="318" y="60" width="14" height="160" />
      <path d="M325 30 L334 60 H316 Z" />
      <rect x="360" y="110" width="65" height="110" />
      {/* Tour effilée */}
      <path d="M545 220 L555 60 L560 0 L565 60 L575 220 Z" />
      <rect x="600" y="120" width="55" height="100" />
      <path d="M680 220 V90 Q710 40 740 90 V220 Z" />
      <rect x="790" y="135" width="60" height="85" />
      {/* Tours jumelles */}
      <rect x="870" y="50" width="22" height="170" />
      <rect x="910" y="50" width="22" height="170" />
      <rect x="880" y="95" width="40" height="8" />
      <rect x="970" y="100" width="45" height="120" />
      <path d="M1030 220 V130 a35 35 0 0 1 70 0 V220 Z" />
      <rect x="1115" y="85" width="40" height="135" />
      <rect x="1160" y="140" width="40" height="80" />
    </svg>
  );
}
