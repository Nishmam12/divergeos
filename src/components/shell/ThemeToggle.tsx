"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { buttonClass } from "@/components/ui";

/** Runs before paint (in layout.tsx) so a dark-mode page never flashes white. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

const root = () => document.documentElement;
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, () => root().classList.contains("dark"), () => false);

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
      <span className="max-sm:sr-only">Dark mode</span>
    </button>
  );
}
