const INK = "var(--color-stage-ink)";
const STEEL = "var(--color-stage-steel)";
const ACCENT = "var(--color-stage-accent)";
const STAGE = "var(--color-stage)";

/**
 * A director's chair under the keylight, with a small triangular agent asleep
 * in the seat. Decorative, so hidden from assistive tech. The breathing and
 * the drifting z's only run when motion is allowed (see coming-soon.css).
 */
export function DirectorsChair() {
  return (
    <svg className="directors-chair" viewBox="0 0 240 230" aria-hidden="true">
      <ellipse cx="120" cy="214" rx="96" ry="9" fill={STAGE} opacity="0.6" />

      <g stroke={STEEL} strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M58 18v104M182 18v104" />
        <path d="M64 126 176 210M176 126 64 210" />
        <path d="M60 126v84M180 126v84M48 210h28M164 210h28" />
        <path d="M40 92h36M164 92h36" />
      </g>
      <rect x="52" y="22" width="136" height="40" rx="4" fill={ACCENT} />
      <rect x="52" y="114" width="136" height="12" rx="3" fill={ACCENT} />

      <g className="sleeper">
        <path
          d="M120 60 148 112H92z"
          fill={INK}
          stroke={INK}
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path d="M120 58V46" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
        <circle cx="120" cy="43" r="3.5" fill={ACCENT} />
        <path
          d="M107 96q4 4 8 0M125 96q4 4 8 0"
          stroke={STAGE}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      <g className="sleeper-zs" fill={INK} fontFamily="var(--font-display)">
        <text x="196" y="44" fontSize="13">
          z
        </text>
        <text x="206" y="28" fontSize="17">
          z
        </text>
        <text x="218" y="10" fontSize="21">
          z
        </text>
      </g>
    </svg>
  );
}
