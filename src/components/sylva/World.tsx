"use client";

// The world behind every page: scene colour and light, three guides, the forest floor and drifting pollen.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function World() {
  // The workspace stays still, so nothing moves behind the cards being dragged.
  const still = /^\/app\/session\/[^/]+\/?$/.test(usePathname() ?? "");
  return (
    <div className="world" aria-hidden="true">
      <i className="world-guide" />
      <i className="world-guide" />
      <i className="world-guide" />
      <div className="world-floor" />
      {!still && <Motes />}
    </div>
  );
}

/** A few dozen motes on a canvas, about 30 frames a second. Sylva only; off under reduced motion. */
function Motes() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    const seed = (y = Math.random() * height) => ({
      x: Math.random() * width,
      y,
      r: 0.6 + Math.random() * 1.5,
      rise: 4 + Math.random() * 10,
      sway: 6 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      glow: 0.25 + Math.random() * 0.5,
    });
    let motes: ReturnType<typeof seed>[] = [];
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      width = innerWidth;
      height = innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: Math.min(48, Math.round(((width * height) / 1e6) * 26) + 8) }, () => seed());
    };
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 1000 / 30) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (!document.documentElement.classList.contains("dark")) return;
      const t = now / 1000;
      motes.forEach((old, i) => {
        let m = old;
        m.y -= m.rise * dt;
        if (m.y < -8) m = motes[i] = seed(height + 8);
        ctx.globalAlpha = m.glow * (0.55 + 0.45 * Math.sin(t * 0.9 + m.phase * 3));
        ctx.fillStyle = "#eef2e3";
        ctx.beginPath();
        ctx.arc(m.x + Math.sin(t * 0.35 + m.phase) * m.sway, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    size();
    visibility();
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return <canvas ref={ref} className="world-motes" />;
}
