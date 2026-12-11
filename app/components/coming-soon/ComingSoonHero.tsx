import { useRef, useState } from "react";

import { DirectorsChair } from "./DirectorsChair";
import { useStageCanvas } from "./useStageCanvas";

/**
 * The coming-soon home page: one keylight from the top of the frame onto a
 * director's chair, where a small agent is asleep. Text and the CSS/SVG poster
 * render on the server and are the whole experience without JavaScript,
 * WebGL, or with reduced motion; WebGL haze and dust are layered on top. The
 * motion is slow but continuous, so it has a pause control (WCAG 2.2.2).
 */
export function ComingSoonHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useStageCanvas({ sectionRef, canvasRef, paused });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="coming-soon"
      data-paused={paused || undefined}
    >
      <div className="coming-soon-backdrop" aria-hidden="true" />
      <canvas ref={canvasRef} className="coming-soon-canvas" aria-hidden="true" />

      <div className="coming-soon-copy px-margin">
        <p className="text-stage-accent font-mono text-xs tracking-[0.14em] uppercase">
          Directing Machines
        </p>
        <h1
          id="hero-heading"
          className="font-display text-stage-ink mt-3 text-[clamp(3rem,8vw,6rem)] leading-none tracking-[-0.02em]"
        >
          Coming soon.
        </h1>
        <p className="text-stage-ink-muted mx-auto mt-5 max-w-[40ch] text-base leading-relaxed md:text-lg">
          Posting and scheduling apps for people who direct agents. The crew is resting between
          takes.
        </p>
      </div>

      <DirectorsChair />

      <button
        type="button"
        className="coming-soon-pause text-stage-ink focus-visible:outline-stage-ink min-h-11 min-w-11 rounded-full px-4 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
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
