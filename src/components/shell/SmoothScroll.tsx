"use client";

// Wheel glide for the whole site. Touch, keyboard and scrollbar stay native.
// Never started under reduced motion.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    // Lenis's own anchor option lets the browser jump first, which flashes the target before the glide.
    const glide = (event: MouseEvent) => {
      if (!lenis || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a");
      if (!link?.hash || link.target || link.origin !== location.origin || link.pathname !== location.pathname) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      if (link.hash !== location.hash) history.pushState(null, "", link.hash);
      target.dataset.glideTarget = "";
      // Keyboard users carry on from the section, as they would after a jump.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      // Measure from where the page really is, not from an interrupted glide.
      lenis.reset();
      lenis.scrollTo(target);
    };
    // A key press (Home, Page Down, arrows) takes over from a glide that is still running.
    const interrupt = () => lenis?.reset();
    const sync = () => {
      lenis?.destroy();
      lenis = calm.matches
        ? null
        : new Lenis({
            autoRaf: true,
            // Anything that scrolls on its own keeps doing so, dialogs and drawers included.
            allowNestedScroll: true,
            prevent: (node) => node.tagName === "DIALOG",
            // A page change must not inherit the previous page's momentum.
            stopInertiaOnNavigate: true,
          });
    };
    sync();
    calm.addEventListener("change", sync);
    document.addEventListener("click", glide);
    document.addEventListener("keydown", interrupt);
    return () => {
      document.removeEventListener("click", glide);
      document.removeEventListener("keydown", interrupt);
      calm.removeEventListener("change", sync);
      lenis?.destroy();
    };
  }, []);

  return null;
}
