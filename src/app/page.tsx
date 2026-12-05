import { ClosingCta, Features, LandingHeader, Problem, UseCases, Workflow } from "@/components/landing/Sections";
import { ThreadsHero } from "@/components/landing/ThreadsHero";

export default function Home() {
  return (
    <>
      <LandingHeader />
      <main className="flex-1">
        <ThreadsHero />
        <Problem />
        <Workflow />
        <Features />
        <UseCases />
        <ClosingCta />
      </main>
      <footer className="border-t border-line-strong px-4 py-6 text-center text-sm text-muted">
        DivergeOS · Round 1 prototype · all data on this site is illustrative
      </footer>
    </>
  );
}
