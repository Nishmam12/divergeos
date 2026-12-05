"use client";

// The pre-rendered film of the three.js moss scene: the intro once, then the loop.
// While still (reduced motion, or paused by the visitor) only the poster shows.
import { useEffect, useRef } from "react";
import { useStill } from "./motion";

export function HeroFilm() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();

  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    const poster = film.querySelector("img")!;
    const [intro, loop] = film.querySelectorAll("video");
    const base = `/sylva/film/${innerWidth < 860 || innerHeight > innerWidth ? "narrow" : "desktop"}`;
    // Resumes where it left off when motion comes back.
    let current: HTMLVideoElement | null = loop.getAttribute("src") ? loop : intro.getAttribute("src") ? intro : null;
    let visible = true;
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
      if (!poster.getAttribute("src")) poster.src = `${base}-poster.webp`;
      if (document.hidden || !visible || still) return current?.pause();
      if (current) return play(current);
      intro.src = `${base}-intro.h264.mp4`;
      play(intro);
    };
    // Nothing to watch once the film has scrolled away.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    seen.observe(film);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      current?.pause();
    };
  }, [still]);

  return (
    <div ref={ref} className="hero-film" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative; the source is set only in Sylva */}
      <img alt="" decoding="async" />
      <video muted playsInline preload="none" disableRemotePlayback />
      <video muted playsInline loop preload="none" disableRemotePlayback />
    </div>
  );
}
