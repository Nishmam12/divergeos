"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { buttonClass } from "@/components/ui";

/** Runs before paint (in layout.tsx) so the page never flashes light. Dark (Sylva) unless Paper was chosen. */
export const THEME_SCRIPT = `var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light")document.documentElement.classList.add("dark")`;

const root = () => document.documentElement;
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

export function ThemeToggle({ className = "", iconOnly }: { className?: string; iconOnly?: boolean }) {
  const dark = useSyncExternalStore(subscribe, () => root().classList.contains("dark"), () => true);

  const toggle = () => {
    const next = !dark;
    root().classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" aria-pressed={dark} onClick={toggle} className={buttonClass("quiet", `max-sm:px-2 ${className}`)}>
      <Icon aria-hidden className="size-4" />
      <span className={iconOnly ? "sr-only" : "max-sm:sr-only"}>Dark mode</span>
    </button>
  );
}
