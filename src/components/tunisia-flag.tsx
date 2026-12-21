/**
 * Drapeau de la Tunisie (proportions officielles 3:2), en SVG :
 * net à toutes les tailles, contrairement aux drapeaux emoji
 * qui s'affichent en simples lettres « TN » sous Windows.
 */
export function TunisiaFlag({ className = "", title, width = 18 }: { className?: string; title?: string; width?: number }) {
  return (
    <svg
      viewBox="-60 -40 120 80"
      width={width}
      height={(width * 2) / 3}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path fill="#E70013" d="M-60-40H60V40H-60z" />
      <circle fill="#fff" r="20" />
      <circle fill="#E70013" r="15" />
      <circle fill="#fff" cx="4" r="12" />
      <path fill="#E70013" d="M-5 0l16.281-5.29L1.22 8.56V-8.56L11.28 5.29z" />
    </svg>
  );
}
