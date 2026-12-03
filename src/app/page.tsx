import Link from "next/link";
import { buttonClass } from "@/components/ui";

// Placeholder landing page; DV-04 replaces it.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
      <h1 className="text-4xl font-semibold">Your team&apos;s best idea might be the one everyone stopped thinking about.</h1>
      <p className="mt-4 text-muted">
        DivergeOS helps teams understand how ideas evolve during AI-assisted collaboration, identify premature
        convergence and explore directions that would otherwise be overlooked.
      </p>
      <Link href="/app/" className={buttonClass("primary", "mt-6")}>Explore the demo</Link>
    </main>
  );
}
