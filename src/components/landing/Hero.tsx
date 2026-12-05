// The landing stage, laid out on a 1600 x 880 grid (see sylva.css).
import { Activity, ArrowRight, ArrowUpRight, LayoutGrid, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/shell/BrandMark";
import { HeroFilm } from "@/components/sylva/HeroFilm";
import { MotionToggle } from "@/components/sylva/motion";
import { demoSession } from "@/data/demo";
import { analyze } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";

export function Hero() {
  const start = analyze(demoSession, "baseline");
  const end = analyze(demoSession, demoSession.snapshotStage).directions;

  return (
    <>
      <section className="hero" aria-label="Introduction">
        <HeroFilm />
        <div className="hero-stage">
          <i className="hero-guide" />
          <i className="hero-guide" />
          <i className="hero-guide" />
          <div className="hero-ghost" aria-hidden="true">DIVERGE</div>
          <div className="hero-dock">
            <nav className="hero-nav" aria-label="Site">
              <Link href="/" className="hero-mark" aria-label="DivergeOS home"><BrandMark /></Link>
              <a href="#problem"><Sparkles aria-hidden /><span>Problem</span></a>
              <a href="#method"><Activity aria-hidden /><span>Method</span></a>
              <Link href="/app/"><LayoutGrid aria-hidden /><span>Sessions</span></Link>
              <Link href={sessionHref(demoSession)}><ArrowRight aria-hidden /><span>Demo</span></Link>
            </nav>
          </div>
          <h1 className="hero-headline">
            Think together.
            <br />
            Don’t think alike.
          </h1>
          <p className="hero-lede">
            DivergeOS keeps the ideas people had on their own, and shows which ones a team lost on the way.
          </p>
          <Link href={sessionHref(demoSession)} className="hero-cta">
            <ArrowRight aria-hidden />
            Open the demo
          </Link>
          <Link href={sessionHref(demoSession, "analysis")} className="hero-play" aria-label="Open the demo analysis">
            <span><Play aria-hidden /></span>
          </Link>
          <dl className="hero-stat hero-stat-a">
            <Sparkles aria-hidden />
            <div><dt>Starting ideas</dt><dd>{start.activeCount}</dd></div>
          </dl>
          {end && (
            <dl className="hero-stat hero-stat-b">
              <Activity aria-hidden />
              <div><dt>Directions kept</dt><dd>{end.represented} of {end.total}</dd></div>
            </dl>
          )}
          <p className="hero-sample">Sample session · illustrative demo data</p>
          <article className="hero-card hero-card-a">
            <div className="hero-figure">
              <svg viewBox="0 0 300 122" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path d="M40 92 C110 30 180 40 250 62 M70 40 C140 100 200 90 250 62 M120 100 C170 70 210 66 250 62" fill="none" stroke="#e4ecb2" strokeOpacity=".38" strokeWidth="1.4" />
                <circle cx="40" cy="92" r="7" fill="#94c4ee" />
                <circle cx="70" cy="40" r="7" fill="#e8915a" />
                <circle cx="120" cy="100" r="7" fill="#e4ecb2" />
                <circle cx="250" cy="62" r="9" fill="none" stroke="#f2f3ef" strokeWidth="1.6" />
              </svg>
            </div>
            <p>Our method</p>
            <h2>Keep what people thought alone.</h2>
            <a className="hero-knob" href="#method" aria-label="Read the method"><ArrowUpRight aria-hidden /></a>
          </article>
          <article className="hero-card hero-card-b">
            <p>Analysis</p>
            <h2>See what disappeared</h2>
            <div className="hero-figure">
              <svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <ellipse cx="120" cy="74" rx="70" ry="44" fill="none" stroke="#a3a69e" strokeDasharray="4 5" />
                <circle cx="100" cy="66" r="7" fill="#94c4ee" />
                <circle cx="130" cy="84" r="7" fill="#94c4ee" />
                <circle cx="146" cy="60" r="7" fill="#94c4ee" />
                <circle cx="232" cy="104" r="7" fill="#e4ecb2" />
                <circle cx="236" cy="40" r="11" fill="none" stroke="#e3a58a" strokeWidth="1.5" />
                <circle cx="60" cy="120" r="11" fill="none" stroke="#e3a58a" strokeWidth="1.5" />
              </svg>
            </div>
            <Link className="hero-knob" href={sessionHref(demoSession, "analysis")} aria-label="Open the analysis"><ArrowUpRight aria-hidden /></Link>
          </article>
          <a className="hero-scroll" href="#problem">Discover <i /></a>
          <MotionToggle />
        </div>
      </section>
      <div className="understory" aria-hidden="true" />
    </>
  );
}
