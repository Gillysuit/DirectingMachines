import type { CSSProperties, ReactNode } from "react";

const INK = "var(--color-stage-ink)";
const STEEL = "var(--color-stage-steel)";
const RAISED = "var(--color-stage-raised)";
const ACCENT = "var(--color-stage-accent)";
const STAGE = "var(--color-stage)";

type Lane = { lane: string; size: string; duration: string; delay: string; rest: string };

/** Each mascot runs its own lane; `rest` is where it stands when motion is off. */
const CAST: { name: string; lane: Lane; art: ReactNode }[] = [
  {
    name: "slate",
    lane: {
      lane: "12%",
      size: "clamp(80px, 11vw, 128px)",
      duration: "14s",
      delay: "-2s",
      rest: "8cqw",
    },
    art: (
      <>
        <rect x="14" y="32" width="36" height="26" rx="6" fill={INK} />
        <rect
          x="10"
          y="16"
          width="44"
          height="18"
          rx="3"
          fill={RAISED}
          stroke={INK}
          strokeWidth="2"
        />
        <g className="mascot-clap">
          <rect x="10" y="8" width="44" height="7" rx="2" fill={INK} />
          <path d="M16 8h6l-4 7h-6zM28 8h6l-4 7h-6zM40 8h6l-4 7h-6z" fill={STAGE} />
        </g>
        <circle cx="24" cy="25" r="3" fill={ACCENT} />
        <circle cx="40" cy="25" r="3" fill={ACCENT} />
      </>
    ),
  },
  {
    name: "boom",
    lane: {
      lane: "22%",
      size: "clamp(68px, 9vw, 104px)",
      duration: "19s",
      delay: "-9s",
      rest: "34cqw",
    },
    art: (
      <>
        <path d="M44 30 62 4" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
        <rect x="56" y="0" width="8" height="12" rx="4" fill={INK} transform="rotate(34 60 6)" />
        <circle cx="32" cy="40" r="18" fill={STEEL} />
        <circle cx="32" cy="38" r="8" fill={STAGE} />
        <circle cx="34" cy="37" r="3.5" fill={ACCENT} />
        <path d="M32 22V12" stroke={INK} strokeWidth="2.5" />
        <circle cx="32" cy="10" r="3" fill={ACCENT} />
      </>
    ),
  },
  {
    name: "reel",
    lane: {
      lane: "6%",
      size: "clamp(84px, 12vw, 136px)",
      duration: "23s",
      delay: "-15s",
      rest: "62cqw",
    },
    art: (
      <>
        <rect x="18" y="36" width="28" height="22" rx="5" fill={INK} />
        <g className="mascot-spin">
          <circle cx="32" cy="22" r="16" fill={STEEL} />
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle
              key={angle}
              cx="32"
              cy="12"
              r="3.6"
              fill={STAGE}
              transform={`rotate(${angle} 32 22)`}
            />
          ))}
          <circle cx="32" cy="22" r="3" fill={ACCENT} />
        </g>
      </>
    ),
  },
  {
    name: "lux",
    lane: {
      lane: "16%",
      size: "clamp(76px, 10vw, 116px)",
      duration: "17s",
      delay: "-6s",
      rest: "89cqw",
    },
    art: (
      <>
        <path d="M52 20 80 6v34z" fill={ACCENT} opacity="0.18" />
        <path d="M14 12h26l10 8v12l-10 8H14z" fill={STEEL} />
        <circle cx="46" cy="26" r="6" fill={ACCENT} />
        <rect x="20" y="40" width="20" height="18" rx="4" fill={INK} />
        <circle cx="24" cy="24" r="2.5" fill={STAGE} />
      </>
    ),
  },
];

function Mascot({ lane, art }: { lane: Lane; art: ReactNode }) {
  const style = {
    "--lane": lane.lane,
    "--size": lane.size,
    "--duration": lane.duration,
    "--delay": lane.delay,
    "--rest": lane.rest,
  } as CSSProperties;

  return (
    <div className="mascot" style={style}>
      <svg viewBox="0 0 80 72" className="mascot-bob" overflow="visible">
        {art}
        <rect className="mascot-leg" x="22" y="56" width="7" height="14" rx="3.5" fill={INK} />
        <rect
          className="mascot-leg mascot-leg-back"
          x="35"
          y="56"
          width="7"
          height="14"
          rx="3.5"
          fill={INK}
        />
      </svg>
    </div>
  );
}

/** The set dressing and running cast. Purely decorative: hidden from assistive tech. */
export function StageSet() {
  return (
    <div className="stage-set" aria-hidden="true">
      <svg className="stage-props" viewBox="0 60 1200 290" preserveAspectRatio="xMidYMax meet">
        <g fill="none" stroke={STEEL} strokeWidth="5" strokeLinecap="round">
          <path d="M150 330 205 210M260 330 205 210M205 210v-30M170 185h70" />
          <path d="M935 330l45-120 45 120M980 210V150" />
          <path d="M1095 330V90M1070 330h50" />
        </g>
        <rect
          x="160"
          y="150"
          width="90"
          height="34"
          rx="4"
          fill={RAISED}
          stroke={STEEL}
          strokeWidth="3"
        />
        <rect
          x="925"
          y="112"
          width="120"
          height="56"
          rx="8"
          fill={RAISED}
          stroke={STEEL}
          strokeWidth="3"
        />
        <circle cx="1045" cy="140" r="20" fill={STAGE} stroke={STEEL} strokeWidth="4" />
        <circle cx="955" cy="112" r="22" fill={RAISED} stroke={STEEL} strokeWidth="3" />
        <circle cx="1005" cy="112" r="22" fill={RAISED} stroke={STEEL} strokeWidth="3" />
        <path d="M1060 70h70l-12 40h-46z" fill={STEEL} />
        <circle cx="1095" cy="92" r="9" fill={ACCENT} />
      </svg>
      <div className="stage-cast">
        {CAST.map(({ name, lane, art }) => (
          <Mascot key={name} lane={lane} art={art} />
        ))}
      </div>
    </div>
  );
}
