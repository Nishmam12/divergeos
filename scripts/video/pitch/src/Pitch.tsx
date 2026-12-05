import React from "react";
import {
  AbsoluteFill, Easing, Freeze, Img, Sequence, Series, continueRender, delayRender, interpolate, staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import n from "../../../../docs/video/narration.json";

// Sylva palette (docs/design/sylva/tokens.json). Cluster colours are for small data marks only, never behind text.
const C = {
  ground: "#383b34", scene: "#4a4d44", header: "#2a2f26", panel: "#282d24", border: "rgba(255,255,255,0.11)",
  surface: "rgba(255,255,255,0.04)",
  ink: "#e3e4e3", bright: "#fff", prose: "#c7c8c6", dim: "#b3b5b2",
  card: "#f2f3ef", cardInk: "#23261f", cardLabel: "#666b61",
  lichen: "#c9d3a8", mist: "#a9c9c2", heather: "#bdbbd8", clay: "#e3a58a", fern: "#9fd1a4",
  c1: "#94c4ee", c2: "#e8915a", c3: "#e4ecb2", c4: "#9a8ae2",
};
const FONT = "Lexend, Arial, Helvetica, sans-serif";
const CARD_SHADOW = "0 30px 70px rgba(16,21,13,0.3)";

// Lexend variable font (weights 100-900), held until loaded so no frame renders in a fallback face.
if (typeof document !== "undefined") {
  const h = delayRender("Loading Lexend");
  new FontFace("Lexend", `url(${staticFile("lexend-latin.woff2")})`, { weight: "100 900" })
    .load()
    .then((f) => { document.fonts.add(f); continueRender(h); })
    .catch((e) => { console.error(e); continueRender(h); });
}

type Scene = (typeof n.scenes)[number];
const scene = (id: string) => n.scenes.find((s) => s.id === id)!;
const useT = (s: Scene) => s.start + useCurrentFrame() / n.fps;

// Calm reveal from absolute second `at`: 28px rise, cubic-bezier(0.16,1,0.3,1), no overshoot.
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const useIn = (s: Scene, at: number, dist = 28) => {
  const f = useCurrentFrame();
  const p = interpolate(f - Math.round((at - s.start) * n.fps), [0, 24], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` } as React.CSSProperties;
};

const Kicker: React.FC<{ s: Scene; left?: number; top?: number }> = ({ s, left = 80, top = 40 }) => (
  <div style={{ position: "absolute", top, left, fontSize: 24, fontWeight: 400, letterSpacing: "0.2em", textTransform: "uppercase", color: C.lichen, zIndex: 5 }}>{s.section}</div>
);

const Frame: React.FC<{ s: Scene; bg?: string; kicker?: boolean; children: React.ReactNode }> = ({ s, bg, kicker = true, children }) => (
  <AbsoluteFill style={{ background: bg ?? `radial-gradient(120% 90% at 50% 0%, ${C.scene} 0%, ${C.ground} 70%)`, fontFamily: FONT, color: C.ink }}>
    {children}
    {kicker && <Kicker s={s} />}
  </AbsoluteFill>
);

// Full-bleed forest still with a dark gradient for legibility; slow drift, nothing bouncy.
const Poster: React.FC<{ s: Scene; shade: string }> = ({ s, shade }) => {
  const f = useCurrentFrame();
  const len = (s.end - s.start) * n.fps;
  const k = 1.02 + 0.04 * (f / len);
  return (
    <AbsoluteFill>
      <Img src={staticFile("sylva-poster.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${k})` }} />
      <AbsoluteFill style={{ background: shade }} />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "inline-block", background: C.card, color: C.cardInk, fontSize: 34, fontWeight: 400, padding: "14px 34px", borderRadius: 999, ...style }}>{children}</div>
);

const Title: React.FC = () => {
  const s = scene("title");
  return (
    <Frame s={s} bg={C.ground} kicker={false}>
      <Poster s={s} shade="linear-gradient(90deg, rgba(34,38,30,0.82) 0%, rgba(34,38,30,0.5) 55%, rgba(34,38,30,0.15) 100%), linear-gradient(0deg, rgba(34,38,30,0.75) 0%, rgba(34,38,30,0) 40%)" />
      <div style={{ position: "absolute", left: 110, top: 118, ...useIn(s, 0) }}>
        <Pill style={{ fontSize: 40, fontWeight: 500 }}>DivergeOS</Pill>
      </div>
      <div style={{ position: "absolute", left: 100, top: 270, fontSize: 176, fontWeight: 300, letterSpacing: "-0.035em", lineHeight: 0.98, color: C.bright }}>
        <div style={useIn(s, 0.05)}>Think together.</div>
        <div style={useIn(s, 0.35)}>Don't think alike.</div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 700, ...useIn(s, 1.4) }}>
        <div style={{ fontSize: 38, fontWeight: 300, color: C.ink }}>Team men-in-the-middle · Nabil Ishmam · Quazi Unjurn Daniel · Afnan Mojumder</div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 790, ...useIn(s, 1.9) }}>
        <Pill style={{ fontSize: 30 }}>Aethermind 2026 · Edtech · SDG Target 4.4</Pill>
      </div>
    </Frame>
  );
};

const Dot: React.FC<{ c: string; size?: number }> = ({ c, size = 18 }) => (
  <div style={{ width: size, height: size, borderRadius: 999, background: c, flex: "none" }} />
);

const Stat: React.FC<{ s: Scene; at: number; big: string; small: string; dot: string }> = ({ s, at, big, small, dot }) => (
  <div style={{ flex: 1, background: C.card, color: C.cardInk, borderRadius: 44, padding: "56px 44px", boxShadow: CARD_SHADOW, display: "flex", flexDirection: "column", justifyContent: "center", ...useIn(s, at) }}>
    <Dot c={dot} />
    <div style={{ fontSize: 88, fontWeight: 300, letterSpacing: "-0.035em", lineHeight: 1, marginTop: 36, whiteSpace: "nowrap" }}>{big}</div>
    <div style={{ fontSize: 38, fontWeight: 300, marginTop: 22, color: C.cardLabel, lineHeight: 1.25 }}>{small}</div>
  </div>
);

const Problem: React.FC = () => {
  const s = scene("problem");
  return (
    <Frame s={s}>
      <div style={{ position: "absolute", top: 120, left: 80, right: 80, height: 620, display: "flex", gap: 40 }}>
        <Stat s={s} at={6.9} big="4.82 million" small="university-level students in Bangladesh (2023)" dot={C.c1} />
        <Stat s={s} at={10.1} big="906,000" small="unemployed graduates (2023)" dot={C.c2} />
        <div style={{ flex: 1, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 44, padding: "56px 44px", display: "flex", flexDirection: "column", justifyContent: "center", ...useIn(s, 20.5) }}>
          <Dot c={C.heather} />
          <div style={{ fontSize: 58, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1.05, marginTop: 36, color: C.bright }}>AI pulls a team's ideas together</div>
          <div style={{ fontSize: 38, fontWeight: 300, marginTop: 24, color: C.clay, lineHeight: 1.25 }}>and nobody records what disappeared</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, bottom: 40, fontSize: 22, fontWeight: 300, color: C.dim, ...useIn(s, 7, 0) }}>
        Sources: UGC via Prothom Alo; BBS Labour Force Survey 2023 via Dhaka Tribune; Meincke et al. 2025; Kumar et al. 2025
      </div>
    </Frame>
  );
};

// Re-time the demo take to the voiceover: between beats it plays at 0.8-2x, and holds its last frame if it runs short.
const demoSegments = (s: Scene) =>
  s.beats!.slice(1).map(([take, at], i) => {
    const [take0, at0] = s.beats![i];
    const rate = Math.min(2, Math.max(0.8, (take - take0) / (at - at0)));
    const from = Math.round((at0 - s.start) * n.fps);
    const len = Math.round((at - s.start) * n.fps) - from;
    return { from, len, rate, trim: Math.round(take0 * n.fps), play: Math.min(len, Math.floor(((take - take0) / rate) * n.fps)) };
  });

const Demo: React.FC = () => {
  const s = scene("demo");
  return (
    <Frame s={s} kicker={false}>
      <Kicker s={s} left={160} top={14} />
      <div style={{ position: "absolute", top: 52, left: 160, width: 1600, height: 900, borderRadius: 18, overflow: "hidden", border: `1px solid ${C.border}`, boxShadow: CARD_SHADOW, background: C.header }}>
        {demoSegments(s).map((g) => (
          <Sequence key={g.from} from={g.from} durationInFrames={g.len} layout="none">
            <Freeze frame={g.play - 1} active={(f) => f >= g.play}>
              <Video src={staticFile("divergeos-demo-dv11.mp4")} muted trimBefore={g.trim} playbackRate={g.rate} style={{ width: 1600, height: 900 }} objectFit="contain" />
            </Freeze>
          </Sequence>
        ))}
      </div>
      <div style={{ position: "absolute", top: 8, right: 160, zIndex: 5, background: C.clay, color: C.header, fontSize: 24, fontWeight: 500, padding: "6px 22px", borderRadius: 999 }}>Illustrative demo data</div>
    </Frame>
  );
};

const boxes = [
  { t: "Web app", d: "Next.js · TypeScript · Tailwind — live today", c: C.c1, at: 107.9 },
  { t: "Data and accounts", d: "Supabase · Postgres + pgvector · auth", c: C.c3, at: 118.9 },
  { t: "Analysis service", d: "Python · CPU sentence embeddings · agglomerative clustering", c: C.c2, at: 130.2 },
  { t: "Language models", d: "AI default zone sampling · explanations · divergent rewrites", c: C.c4, at: 135.7 },
];
const Arrow: React.FC<{ s: Scene; at: number }> = ({ s, at }) => (
  <div style={{ width: 56, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 300, color: C.dim, ...useIn(s, at, 0) }}>→</div>
);
const Box: React.FC<{ s: Scene; b: (typeof boxes)[number] }> = ({ s, b }) => (
  <div style={{ flex: 1, background: C.card, color: C.cardInk, borderRadius: 40, padding: "44px 34px", boxShadow: CARD_SHADOW, ...useIn(s, b.at) }}>
    <Dot c={b.c} />
    <div style={{ fontSize: 46, fontWeight: 400, letterSpacing: "-0.02em", marginTop: 28, lineHeight: 1.05 }}>{b.t}</div>
    <div style={{ fontSize: 31, fontWeight: 300, marginTop: 20, color: C.cardLabel, lineHeight: 1.3 }}>{b.d}</div>
  </div>
);
const Arch: React.FC = () => {
  const s = scene("architecture");
  return (
    <Frame s={s}>
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontSize: 52, fontWeight: 300, letterSpacing: "-0.03em", color: C.bright, ...useIn(s, 107.7) }}>Round 1: static prototype → 10-day build phase</div>
      <div style={{ position: "absolute", top: 250, left: 60, right: 60, height: 440, display: "flex", alignItems: "stretch" }}>
        {boxes.map((b, i) => (
          <React.Fragment key={b.t}>
            {i > 0 && <Arrow s={s} at={b.at} />}
            <Box s={s} b={b} />
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", top: 760, left: 200, right: 200, background: C.header, border: `1px solid ${C.border}`, borderRadius: 999, padding: "30px 20px", textAlign: "center", fontSize: 42, fontWeight: 300, color: C.bright, ...useIn(s, 140.9) }}>
        Numbers are deterministic. <span style={{ color: C.heather }}>Models only write words.</span>
      </div>
    </Frame>
  );
};

const Ind: React.FC<{ s: Scene; t: string; at: number; c: string }> = ({ s, t, at, c }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 24, background: C.card, color: C.cardInk, borderRadius: 40, padding: "30px 38px", marginBottom: 26, fontSize: 40, fontWeight: 400, boxShadow: CARD_SHADOW, ...useIn(s, at) }}>
    <Dot c={c} size={22} />{t}
  </div>
);
const Sdg: React.FC = () => {
  const s = scene("sdg");
  const ind = [["Directions kept", 165, C.fern], ["Ideas in the AI default zone", 166.7, C.heather], ["Lost directions revisited", 169.1, C.clay]] as const;
  return (
    <Frame s={s}>
      <div style={{ position: "absolute", left: 90, top: 180, width: 900, ...useIn(s, 147.5) }}>
        <div style={{ fontSize: 120, fontWeight: 300, letterSpacing: "-0.035em", color: C.bright, lineHeight: 1 }}>SDG Target 4.4</div>
        <div style={{ fontSize: 38, fontWeight: 300, lineHeight: 1.45, marginTop: 44, color: C.prose }}>
          "By 2030, substantially increase the number of youth and adults who have relevant skills … for employment, decent jobs and entrepreneurship"
        </div>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 180, width: 740 }}>
        {ind.map(([t, at, c]) => (
          <Ind key={t} s={s} t={t} at={at} c={c} />
        ))}
        <div style={{ fontSize: 34, fontWeight: 300, color: C.dim, paddingLeft: 12, ...useIn(s, 169.6, 0) }}>reported per course</div>
      </div>
    </Frame>
  );
};

const Step: React.FC<{ s: Scene; x: string; at: number }> = ({ s, x, at }) => (
  <div style={{ flex: 1, background: C.card, color: C.cardInk, borderRadius: 36, padding: "36px 24px", fontSize: 38, fontWeight: 400, lineHeight: 1.15, display: "flex", alignItems: "center", boxShadow: CARD_SHADOW, ...useIn(s, at) }}>{x}</div>
);
const Future: React.FC = () => {
  const s = scene("future");
  const t = useT(s);
  const fade = interpolate(t, [187.1, 187.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps = [["2027: free pilots in 3 courses", 180.1], ["Private universities in Dhaka", 183.4], ["Across Bangladesh", 185.6]] as const;
  return (
    <Frame s={s}>
      <div style={{ position: "absolute", left: 80, top: 230, width: 760, ...useIn(s, 172.7) }}>
        <div style={{ fontSize: 92, fontWeight: 300, letterSpacing: "-0.035em", color: C.fern, lineHeight: 1 }}>Free for students</div>
        <div style={{ fontSize: 42, fontWeight: 300, marginTop: 40, lineHeight: 1.35, color: C.prose }}>Universities pay per course (Tk 6,000/term) or department (Tk 150,000/year)</div>
      </div>
      <div style={{ position: "absolute", left: 900, right: 50, top: 230, height: 380, display: "flex", alignItems: "stretch" }}>
        {steps.map(([x, at], i) => (
          <React.Fragment key={x}>
            {i > 0 && <Arrow s={s} at={at} />}
            <Step s={s} x={x} at={at} />
          </React.Fragment>
        ))}
      </div>
      <AbsoluteFill style={{ opacity: fade, zIndex: 3 }}>
        <Poster s={s} shade="linear-gradient(90deg, rgba(34,38,30,0.82) 0%, rgba(34,38,30,0.5) 55%, rgba(34,38,30,0.15) 100%), linear-gradient(0deg, rgba(34,38,30,0.75) 0%, rgba(34,38,30,0) 40%)" />
        <div style={{ position: "absolute", left: 100, top: 300, fontSize: 150, fontWeight: 300, letterSpacing: "-0.035em", lineHeight: 0.98, color: C.bright }}>
          <div>Think together.</div>
          <div>Don't think alike.</div>
        </div>
        <div style={{ position: "absolute", left: 110, top: 700 }}>
          <Pill style={{ fontSize: 40 }}>divergeos.vercel.app</Pill>
        </div>
      </AbsoluteFill>
    </Frame>
  );
};

const fr = (id: string) => Math.round((scene(id).end - scene(id).start) * n.fps);
export const Pitch: React.FC = () => (
  <>
  <Audio src={staticFile(n.audio)} />
  <Series>
    <Series.Sequence name="Title" durationInFrames={fr("title")}><Title /></Series.Sequence>
    <Series.Sequence name="Problem" durationInFrames={fr("problem")}><Problem /></Series.Sequence>
    <Series.Sequence name="Demo" durationInFrames={fr("demo")}><Demo /></Series.Sequence>
    <Series.Sequence name="Architecture" durationInFrames={fr("architecture")}><Arch /></Series.Sequence>
    <Series.Sequence name="SDG" durationInFrames={fr("sdg")}><Sdg /></Series.Sequence>
    <Series.Sequence name="Future" durationInFrames={fr("future")}><Future /></Series.Sequence>
  </Series>
  </>
);
