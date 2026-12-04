import React from "react";
import {
  AbsoluteFill, Series, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { Video } from "@remotion/media";
import n from "../../../../docs/video/narration.json";

const C = {
  ink: "#16181A", dg: "#2E4A40", coral: "#E8693A", lcoral: "#F4A27E",
  wash: "#F2F3F5", blue: "#2F7BDB", green: "#1FAF7A", purple: "#4B3BAA",
  muted: "#5F636A", white: "#fff",
};
const FONT = "Inter, Arial, Helvetica, sans-serif";
type Scene = (typeof n.scenes)[number];
const scene = (id: string) => n.scenes.find((s) => s.id === id)!;

// seconds since composition start, within a scene
const useT = (s: Scene) => s.start + useCurrentFrame() / n.fps;

// fade+slide in starting at absolute second `at`
const useIn = (s: Scene, at: number, dist = 24) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - Math.round((at - s.start) * fps), fps, durationInFrames: 18, config: { damping: 200 } });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` } as React.CSSProperties;
};

const Caption: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const t = s.start + f / n.fps;
  const idx = s.lines.reduce((a, l, i) => (l.at <= t ? i : a), 0);
  const line = s.lines[idx];
  const op = interpolate(f - Math.round((line.at - s.start) * n.fps), [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, zIndex: 4, background: "rgba(22,24,26,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 80px", boxSizing: "border-box" }}>
      <div style={{ color: C.white, fontSize: 34, lineHeight: 1.25, textAlign: "center", opacity: op, maxHeight: 86, overflow: "hidden" }}>{line.text}</div>
    </div>
  );
};

const Label: React.FC<{ s: Scene; dark?: boolean }> = ({ s, dark }) => (
  <div style={{ position: "absolute", top: 28, left: 40, fontSize: 28, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: dark ? C.lcoral : C.coral, zIndex: 5 }}>{s.section}</div>
);

const Frame: React.FC<{ s: Scene; bg: string; dark?: boolean; children: React.ReactNode }> = ({ s, bg, dark, children }) => (
  <AbsoluteFill style={{ background: bg, fontFamily: FONT, color: dark ? C.white : C.ink }}>
    {children}
    <Label s={s} dark={dark} />
    <Caption s={s} />
  </AbsoluteFill>
);

const Title: React.FC = () => {
  const s = scene("title");
  return (
    <Frame s={s} bg={C.ink} dark>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", paddingBottom: 100 }}>
        <div style={{ fontSize: 210, fontWeight: 800, ...useIn(s, 0.2) }}>DivergeOS</div>
        <div style={{ fontSize: 64, color: C.coral, fontWeight: 600, marginTop: 10, ...useIn(s, 0.7) }}>Think together. Don't think alike.</div>
        <div style={{ fontSize: 38, marginTop: 60, ...useIn(s, 1.4) }}>Team DivergeOS · Nabil Ishmam · Quazi Unjurn Daniel · Afnan Mojumder</div>
        <div style={{ fontSize: 36, color: C.lcoral, marginTop: 16, ...useIn(s, 1.9) }}>Aethermind 2026 · Edtech · SDG Target 4.7</div>
      </AbsoluteFill>
    </Frame>
  );
};

const Card: React.FC<{ s: Scene; at: number; big: string; small: string; color: string; bg?: string; fg?: string }> = ({ s, at, big, small, color, bg = C.white, fg = C.ink }) => (
  <div style={{ flex: 1, background: bg, borderRadius: 24, borderTop: `12px solid ${color}`, padding: "48px 30px", boxShadow: "0 8px 30px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", justifyContent: "center", color: fg, ...useIn(s, at) }}>
    <div style={{ fontSize: big.length > 14 ? 64 : 70, whiteSpace: big.length > 14 ? "normal" : "nowrap", fontWeight: 800, color: bg === C.white ? color : fg, lineHeight: 1.05 }}>{big}</div>
    <div style={{ fontSize: 40, marginTop: 20, color: bg === C.white ? C.muted : fg }}>{small}</div>
  </div>
);

const Problem: React.FC = () => {
  const s = scene("problem");
  return (
    <Frame s={s} bg={C.wash}>
      <div style={{ position: "absolute", top: 110, left: 80, right: 80, height: 620, display: "flex", gap: 40 }}>
        <Card s={s} at={8.3} big="4.82 million" small="university-level students in Bangladesh (2023)" color={C.blue} />
        <Card s={s} at={10.5} big="906,000" small="unemployed graduates (2023)" color={C.coral} />
        <Card s={s} at={21} big="AI pulls a team's ideas together" small="and nobody records what disappeared" color={C.dg} bg={C.dg} fg={C.white} />
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 134, fontSize: 22, color: C.muted, ...useIn(s, 8.5, 0) }}>
        Sources: UGC via Prothom Alo; BBS Labour Force Survey 2023 via Dhaka Tribune; Meincke et al. 2025; Kumar et al. 2025
      </div>
    </Frame>
  );
};

const Demo: React.FC = () => {
  const s = scene("demo");
  return (
    <Frame s={s} bg={C.wash}>
      <div style={{ position: "absolute", top: 72, left: 180, width: 1560, height: 877, borderRadius: 18, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.25)", background: "#000" }}>
        <Video src={staticFile("divergeos-demo-dv11.mp4")} muted style={{ width: 1560, height: 877 }} objectFit="contain" />
      </div>
      <div style={{ position: "absolute", top: 24, right: 40, zIndex: 5, background: C.coral, color: C.white, fontSize: 26, fontWeight: 700, padding: "8px 20px", borderRadius: 999 }}>Illustrative demo data</div>
    </Frame>
  );
};

const boxes = [
  { t: "Web app", d: "Next.js · TypeScript · Tailwind — live today", c: C.blue, at: 114.5 },
  { t: "Data and accounts", d: "Supabase · Postgres + pgvector · auth", c: C.green, at: 121.5 },
  { t: "Analysis service", d: "Python · CPU sentence embeddings · agglomerative clustering", c: C.coral, at: 129 },
  { t: "Language models", d: "AI default zone sampling · explanations · divergent rewrites", c: C.purple, at: 131.5 },
];
const Arch: React.FC = () => {
  const s = scene("architecture");
  return (
    <Frame s={s} bg={C.wash}>
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 44, fontWeight: 700, color: C.dg, ...useIn(s, 114.2) }}>Round 1: static prototype → 10-day build phase</div>
      <div style={{ position: "absolute", top: 230, left: 60, right: 60, height: 460, display: "flex", alignItems: "stretch" }}>
        {boxes.map((b, i) => (
          <React.Fragment key={b.t}>
            {i > 0 && <Arrow s={s} at={b.at} />}
            <div style={{ flex: 1, background: C.white, borderRadius: 20, borderTop: `14px solid ${b.c}`, padding: "36px 28px", boxShadow: "0 8px 30px rgba(0,0,0,0.08)", ...useIn(s, b.at) }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: b.c }}>{b.t}</div>
              <div style={{ fontSize: 34, marginTop: 20, color: C.ink, lineHeight: 1.3 }}>{b.d}</div>
            </div>
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", top: 740, left: 200, right: 200, background: C.ink, color: C.white, borderRadius: 16, padding: "28px 20px", textAlign: "center", fontSize: 42, fontWeight: 600, ...useIn(s, 137.5) }}>
        Numbers are deterministic. Models only write words.
      </div>
    </Frame>
  );
};
const Arrow: React.FC<{ s: Scene; at: number }> = ({ s, at }) => (
  <div style={{ width: 60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, color: C.muted, ...useIn(s, at, 0) }}>→</div>
);

const Sdg: React.FC = () => {
  const s = scene("sdg");
  const ind = [["Directions kept", 153], ["Ideas in the AI default zone", 156], ["Lost directions revisited", 159]] as const;
  return (
    <Frame s={s} bg={C.dg} dark>
      <div style={{ position: "absolute", left: 90, top: 190, width: 900, ...useIn(s, 145.2) }}>
        <div style={{ fontSize: 110, fontWeight: 800, color: C.lcoral, lineHeight: 1 }}>SDG Target 4.7</div>
        <div style={{ fontSize: 38, fontStyle: "italic", lineHeight: 1.4, marginTop: 40 }}>
          "By 2030, ensure that all learners acquire the knowledge and skills needed to promote sustainable development … including appreciation of cultural diversity"
        </div>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 190, width: 740 }}>
        {ind.map(([t, at]) => (
          <div key={t} style={{ borderLeft: `10px solid ${C.lcoral}`, background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: "26px 32px", marginBottom: 28, fontSize: 44, fontWeight: 700, ...useIn(s, at) }}>{t}</div>
        ))}
        <div style={{ fontSize: 36, color: C.lcoral, ...useIn(s, 159.5, 0) }}>reported per course</div>
      </div>
    </Frame>
  );
};

const Future: React.FC = () => {
  const s = scene("future");
  const t = useT(s);
  const fade = interpolate(t, [176, 176.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps = [["2027: free pilots in 3 courses", 169.5], ["Private universities in Dhaka", 171.5], ["Across Bangladesh", 173.5]] as const;
  return (
    <Frame s={s} bg={C.wash}>
      <div style={{ position: "absolute", left: 80, top: 230, width: 760, ...useIn(s, 165.2) }}>
        <div style={{ fontSize: 80, fontWeight: 800, color: C.green, lineHeight: 1.05 }}>Free for students</div>
        <div style={{ fontSize: 42, marginTop: 36, lineHeight: 1.35 }}>Universities pay per course (Tk 6,000/term) or department (Tk 150,000/year)</div>
      </div>
      <div style={{ position: "absolute", left: 900, right: 50, top: 230, height: 380, display: "flex", alignItems: "stretch" }}>
        {steps.map(([x, at], i) => (
          <React.Fragment key={x}>
            {i > 0 && <div style={{ width: 44, alignSelf: "center", fontSize: 48, color: C.muted, ...useIn(s, at, 0) }}>→</div>}
            <div style={{ flex: 1, background: C.white, borderRadius: 18, borderTop: `12px solid ${C.coral}`, padding: "36px 22px", fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", boxShadow: "0 8px 30px rgba(0,0,0,0.08)", ...useIn(s, at) }}>{x}</div>
          </React.Fragment>
        ))}
      </div>
      <AbsoluteFill style={{ background: C.ink, opacity: fade, justifyContent: "center", alignItems: "center", textAlign: "center", paddingBottom: 120, zIndex: 3 }}>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.white, opacity: fade }}>Think together. Don't think alike.</div>
        <div style={{ fontSize: 52, color: C.coral, marginTop: 30, opacity: fade }}>divergeos.vercel.app</div>
      </AbsoluteFill>
    </Frame>
  );
};

const fr = (id: string) => Math.round((scene(id).end - scene(id).start) * n.fps);
export const Pitch: React.FC = () => (
  <Series>
    <Series.Sequence name="Title" durationInFrames={fr("title")}><Title /></Series.Sequence>
    <Series.Sequence name="Problem" durationInFrames={fr("problem")}><Problem /></Series.Sequence>
    <Series.Sequence name="Demo" durationInFrames={fr("demo")}><Demo /></Series.Sequence>
    <Series.Sequence name="Architecture" durationInFrames={fr("architecture")}><Arch /></Series.Sequence>
    <Series.Sequence name="SDG" durationInFrames={fr("sdg")}><Sdg /></Series.Sequence>
    <Series.Sequence name="Future" durationInFrames={fr("future")}><Future /></Series.Sequence>
  </Series>
);
