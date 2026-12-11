import { useEffect, useRef, type RefObject } from "react";

import type { StageRenderer } from "./stage-shader";

type StageCanvasOptions = {
  sectionRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  paused: boolean;
};

/**
 * Progressive enhancement for the hero's lighting. The shader loads on idle,
 * only when motion is allowed, Save-Data is off, and WebGL2 works. It renders
 * only while the hero is on screen, the tab is visible, and the visitor hasn't
 * paused it; paused time stands still. It sets `data-ready` on the canvas
 * after its first frame so CSS can fade it in over the poster. Anything that
 * fails leaves the poster alone.
 */
export function useStageCanvas({ sectionRef, canvasRef, paused }: StageCanvasOptions) {
  const pausedRef = useRef(paused);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || prefersReducedData()) return;

    let renderer: StageRenderer | null = null;
    let frame = 0;
    let visible = false;
    let disposed = false;
    let clock = 0;
    let last = 0;
    const observers: { disconnect: () => void }[] = [];

    const scrollProgress = () => {
      const rect = section.getBoundingClientRect();
      return Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
    };

    const draw = () => {
      renderer?.render(clock, scrollProgress());
      canvas.dataset.ready = "true";
    };

    const loop = (now: number) => {
      clock += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!renderer) return;
      if (visible && !pausedRef.current && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      } else {
        frame = requestAnimationFrame(draw);
      }
    };
    syncRef.current = sync;

    const start = async () => {
      const { createStageRenderer } = await import("./stage-shader");
      if (disposed) return;
      renderer = createStageRenderer(canvas);
      if (!renderer) return;

      const resize = () => {
        renderer?.resize(canvas.clientWidth, canvas.clientHeight);
        if (!frame) draw();
      };
      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
        sync();
      });
      intersectionObserver.observe(section);
      observers.push(resizeObserver, intersectionObserver);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      renderer = null;
      delete canvas.dataset.ready;
    };

    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
      : window.setTimeout(() => void start(), 300);

    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      syncRef.current = () => {};
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(frame);
      for (const observer of observers) observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      renderer?.dispose();
    };
  }, [sectionRef, canvasRef]);
}

function prefersReducedData(): boolean {
  if (matchMedia("(prefers-reduced-data: reduce)").matches) return true;
  const connection: unknown = Reflect.get(navigator, "connection");
  return (
    typeof connection === "object" &&
    connection !== null &&
    Reflect.get(connection, "saveData") === true
  );
}
