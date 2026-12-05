"use client";

// The pre-rendered film of the three.js moss scene: the intro once, then the loop.
// Nothing is downloaded in Paper; under reduced motion only the still poster loads.
import { useEffect, useRef } from "react";

export function HeroFilm() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    const poster = film.querySelector("img")!;
    const [intro, loop] = film.querySelectorAll("video");
    const base = `/sylva/film/${innerWidth < 860 || innerHeight > innerWidth ? "narrow" : "desktop"}`;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current: HTMLVideoElement | null = null;
    // Autoplay can be refused (battery saver): the poster then simply stays.
    const play = (video: HTMLVideoElement) => {
      current = video;
      if (!document.hidden) video.play().catch(() => {});
    };
    const startLoop = () => {
      loop.src = `${base}-loop.h264.mp4`;
      play(loop);
    };
    intro.onplaying = () => intro.classList.add("is-live");
    intro.onended = startLoop;
    intro.onerror = startLoop;
    loop.onplaying = () => {
      loop.classList.add("is-live");
      intro.classList.remove("is-live");
    };

    const sync = () => {
      const on = document.documentElement.classList.contains("dark");
      if (!on || document.hidden) return current?.pause();
      if (!poster.getAttribute("src")) poster.src = `${base}-poster.webp`;
      if (calm) return;
      if (current) return play(current);
      intro.src = `${base}-intro.h264.mp4`;
      play(intro);
    };
    const theme = new MutationObserver(sync);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      current?.pause();
    };
  }, []);

  return (
    <div ref={ref} className="hero-film" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative; the source is set only in Sylva */}
      <img alt="" decoding="async" />
      <video muted playsInline preload="none" disableRemotePlayback />
      <video muted playsInline loop preload="none" disableRemotePlayback />
    </div>
  );
}
