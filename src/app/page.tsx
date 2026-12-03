import { AnalysisPreview } from "@/components/landing/AnalysisPreview";
import { ClosingCta, Features, Hero, LandingHeader, Problem, UseCases, Workflow } from "@/components/landing/Sections";

export default function Home() {
  return (
    <>
      <LandingHeader />
      <main className="flex-1">
        <Hero />
        <AnalysisPreview />
        <Problem />
        <Workflow />
        <Features />
        <UseCases />
        <ClosingCta />
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        DivergeOS · Round 1 prototype · all data on this site is illustrative
      </footer>
    </>
  );
}
