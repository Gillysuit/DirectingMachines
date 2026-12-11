import { useRef, useState } from "react";
import { Link } from "react-router";

import { StageSet } from "./StageSet";
import { useStageCanvas } from "./useStageCanvas";

export type MovieSetHeroProps = {
  /** Where the primary call to action goes. */
  to: string;
};

/**
 * The home page hero: agent mascots running around a movie set. The text and
 * the CSS/SVG poster render on the server and are the whole experience without
 * JavaScript, WebGL, or with reduced motion. WebGL lighting is layered on top.
 * Moving content has a visible pause control (WCAG 2.2.2).
 */
export function MovieSetHero({ to }: MovieSetHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useStageCanvas({ sectionRef, canvasRef, paused });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="movie-set"
      data-paused={paused || undefined}
    >
      <div className="movie-set-backdrop" aria-hidden="true" />
      <canvas ref={canvasRef} className="movie-set-canvas" aria-hidden="true" />
      <StageSet />

      <div className="movie-set-copy max-w-page px-margin mx-auto">
        <p className="text-stage-accent font-mono text-xs tracking-[0.14em] uppercase">
          Directing Machines
        </p>
        <h1
          id="hero-heading"
          className="font-display text-stage-ink mt-3 max-w-[13ch] text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.02em]"
        >
          You direct. <em className="text-stage-accent">The machines</em> post.
        </h1>
        <p className="text-stage-ink-muted mt-5 max-w-[46ch] text-base leading-relaxed md:text-lg">
          Posting and scheduling apps that let your agents run the shoot while you call the shots.
        </p>
        <Link
          to={to}
          className="bg-stage-accent text-stage-accent-ink focus-visible:outline-stage-ink rounded-button mt-8 inline-flex min-h-11 items-center px-6 text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:transition-transform motion-safe:active:scale-[0.97]"
        >
          Browse the apps
        </Link>
      </div>

      <button
        type="button"
        className="movie-set-pause text-stage-ink focus-visible:outline-stage-ink min-h-11 min-w-11 rounded-full px-4 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => setPaused((value) => !value)}
      >
        <span aria-hidden="true" className="me-2 inline-block w-3 text-center">
          {paused ? "▶" : "❚❚"}
        </span>
        {paused ? "Play" : "Pause"}
        <span className="max-md:sr-only"> animation</span>
      </button>
    </section>
  );
}
