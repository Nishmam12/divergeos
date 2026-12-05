// Builds the 7-page pitch deck. Run from scripts/deck: npm ci && npm run build
// Then convert to PDF: soffice --headless --convert-to pdf --outdir ../../docs/deck ../../docs/deck/DivergeOS-pitch.pptx
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const L = require("lucide-react");
const CLAIMS = require("./claims.json");

const IMG = __dirname + "/images/";
const OUT = process.argv[2] || "DivergeOS-pitch.pptx";
const HEX = { ground: "383B34", scene: "4A4D44", header: "2A2F26", panel: "282D24", surface: "3F423B", line: "55584F", cream: "F2F3EF", creamInk: "23261F", creamLabel: "666B61", creamRule: "DFE2D8", ink: "E3E4E3", bright: "FFFFFF", prose: "C7C8C6", dim: "B3B5B2", lichen: "C9D3A8", mist: "A9C9C2", heather: "BDBBD8", clay: "E3A58A", fern: "9FD1A4" };
const THEME = { headFontFace: "Lexend Light", bodyFontFace: "Lexend" };
const LIGHT = "Lexend Light", BODY = "Lexend";

async function icon(name, color) {
  const svg = renderToStaticMarkup(React.createElement(L[name], { color: "#" + color, size: 256, strokeWidth: 2 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  // Cover backdrop: the site's forest poster with a dark olive gradient so text stays readable.
  const coverBg = IMG + "cover-bg.jpg";
  await sharp(__dirname + "/../../public/sylva/film/desktop-poster.webp")
    .resize(2400, 1350, { fit: "cover", position: "south" })
    .composite([{ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1350"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#282d24" stop-opacity="0.96"/><stop offset="0.55" stop-color="#282d24" stop-opacity="0.82"/><stop offset="1" stop-color="#282d24" stop-opacity="0.55"/></linearGradient></defs><rect width="2400" height="1350" fill="url(#g)"/></svg>') }])
    .jpeg({ quality: 88 }).toFile(coverBg);

  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.title = "DivergeOS: Think together. Don't think alike.";
  pres.author = "Team men-in-the-middle";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const W = 13.333, M = 0.6;
  const FOOT = { fontFace: BODY, fontSize: 10, color: HEX.dim };

  pres.defineSlideMaster({
    title: "Dark", background: { path: coverBg },
    objects: [{ placeholder: { options: { name: "title", type: "title", x: M, y: 1.7, w: 7.4, h: 2.0, fontFace: LIGHT, fontSize: 60, color: HEX.bright, valign: "bottom", align: "left", margin: 0 }, text: "" } }],
  });
  pres.defineSlideMaster({
    title: "Content", background: { color: HEX.ground },
    objects: [
      { rect: { x: M, y: 0.42, w: 0.5, h: 0.05, fill: { color: HEX.lichen }, line: { type: "none" } } },
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.58, w: W - 2 * M, h: 0.75, fontFace: LIGHT, fontSize: 28, color: HEX.bright, valign: "top", align: "left", margin: 0 }, text: "" } },
      { text: { text: "DivergeOS · Team men-in-the-middle · Aethermind 2026 · Edtech · SDG Target 4.4", options: Object.assign({ x: M, y: 7.02, w: 8, h: 0.3, margin: 0 }, FOOT) } },
    ],
    slideNumber: Object.assign({ x: W - M - 0.5, y: 7.02, w: 0.5, h: 0.3, align: "right" }, FOOT),
  });

  const demoTag = (s, y = 6.55, x = M, w = 6.6) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.34, rectRadius: 0.17, fill: { color: HEX.header }, line: { color: HEX.line, width: 0.75 }, objectName: "demo-label-pill" });
    s.addText("Illustrative demo data: a fictional team, hand-labelled. Not research findings.", { x: x + 0.2, y, w: w - 0.4, h: 0.34, fontFace: BODY, fontSize: 10, color: HEX.ink, margin: 0, valign: "middle", isTextBox: true, objectName: "demo-label" });
  };
  const frame = (s, file, x, y, w, h, name) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.1, y: y - 0.1, w: w + 0.2, h: h + 0.2, rectRadius: 0.2, fill: { color: HEX.panel }, line: { color: HEX.line, width: 0.75 }, shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 12, offset: 3, angle: 90 }, objectName: name + "-frame" });
    s.addImage({ path: IMG + file, x, y, w, h, rounding: false, objectName: name, altText: name });
  };
  const fit = (pw, ph, maxW, maxH) => { const r = Math.min(maxW / pw, maxH / ph); return { w: pw * r, h: ph * r }; };

  // ---------- 7-slide Round 1 deck (rulebook 3.2: max 7 pages; problem, use, business model) ----------
  // kinds: panel (dark rounded panel, thin border), cream (the one light card), surface (tile)
  const card = (sl, x, y, w, h, kind, name) => {
    const k = kind === true ? "panel" : kind === false ? "surface" : kind;
    const o = { panel: { fill: HEX.panel, line: { color: HEX.line, width: 0.75 } }, surface: { fill: HEX.surface, line: { color: HEX.line, width: 0.75 } }, cream: { fill: HEX.cream, line: { type: "none" }, shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 14, offset: 4, angle: 90 } } }[k];
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.3, fill: { color: o.fill }, objectName: name }, { line: o.line, shadow: o.shadow }));
  };
  const txt = (sl, t, o) => sl.addText(t, Object.assign({ margin: 0, isTextBox: true, valign: "top", color: HEX.ink, fontFace: BODY }, o));
  const bullets = (items, o = {}) => items.map((it, j) => ({ text: it, options: Object.assign({ bullet: { indent: 14 }, breakLine: j < items.length - 1 }, o) }));
  const src = (sl, t, y = 6.62) => txt(sl, t, { x: M, y, w: W - 2 * M - 0.8, h: 0.4, fontSize: 9.5, color: HEX.dim });
  const label = (sl, t, o) => txt(sl, t.toUpperCase(), Object.assign({ fontSize: 10, color: HEX.lichen, charSpacing: 2, bold: true }, o));

  // 1. Cover
  pres.addSection({ title: "Opening" });
  let s = pres.addSlide({ masterName: "Dark", sectionTitle: "Opening" });
  s.addText("DivergeOS", { placeholder: "title" });
  txt(s, "Think together. Don't think alike.", { x: M, y: 3.9, w: 7.2, h: 0.6, fontFace: LIGHT, fontSize: 26, color: HEX.lichen });
  txt(s, "A collaboration layer for university group projects. It keeps the ideas each student had on their own, tracks how AI-assisted teamwork changes them, and shows the team what disappeared and how to go back to it.", { x: M, y: 4.65, w: 6.4, h: 1.3, fontSize: 14, color: HEX.prose });
  txt(s, [
    { text: "Category: Education (Edtech)  ·  UN SDG Target 4.4", options: { bold: true, color: HEX.lichen, breakLine: true } },
    { text: "Team men-in-the-middle:  Nabil Ishmam  ·  Quazi Unjurn Daniel  ·  Afnan Mojumder", options: { color: HEX.dim, breakLine: true } },
    { text: "Live prototype: divergeos.vercel.app", options: { color: HEX.bright, hyperlink: { url: "https://divergeos.vercel.app" } } },
  ], { x: M, y: 6.05, w: 7.6, h: 1.0, fontSize: 12, paraSpaceAfter: 2 });
  { const d = fit(2368, 1760, 4.9, 4.2); const x = W - M - d.w; frame(s, "threads.png", x, 1.3, d.w, d.h, "threads-preview");
    demoTag(s, 1.3 + d.h + 0.3, x - 0.8, d.w + 0.8); }
  s.addNotes("DivergeOS: an Edtech product for university group projects in Bangladesh, aligned with SDG Target 4.4. Presented by team men-in-the-middle.");

  // 2. Problem in Bangladesh
  pres.addSection({ title: "Problem" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Problem" });
  s.addText("In Bangladesh, AI-assisted group work narrows ideas", { placeholder: "title" });
  const probs = [
    ["GraduationCap", "Group projects are where problem-solving is taught", "Capstone and group projects run through engineering and business degrees. The engineering accreditation body, BAETE, favours a final-year capstone to show students can solve complex problems."],
    ["Wand", "AI pulls a team's ideas together", "Studies find AI-assisted brainstorming gives a narrower, more similar set of ideas. Each rewrite looks harmless, and nobody records the directions that quietly disappear."],
    ["EyeOff", "Teachers see only the final report", "Universities have no shared way to see whether a team explored widely or copied one AI answer. UGC's chair has called for institutional AI guidelines (2026)."],
  ];
  for (let i = 0; i < probs.length; i++) {
    const y = 1.5 + i * 1.62;
    s.addShape(pres.shapes.OVAL, { x: M, y, w: 0.8, h: 0.8, fill: { color: HEX.panel }, line: { color: HEX.line, width: 0.75 }, objectName: "icon-bg-" + i });
    s.addImage({ data: await icon(probs[i][0], HEX.lichen), x: M + 0.18, y: y + 0.18, w: 0.44, h: 0.44, objectName: "icon-" + i });
    txt(s, probs[i][1], { x: M + 1.1, y: y - 0.05, w: 6.7, h: 0.45, fontSize: 17, bold: true, color: HEX.bright });
    txt(s, probs[i][2], { x: M + 1.1, y: y + 0.45, w: 6.7, h: 1.15, fontSize: 12.5, color: HEX.prose });
  }
  card(s, 8.55, 1.5, 4.18, 4.85, "panel", "stat-card");
  txt(s, [
    { text: "4.82 million", options: { fontFace: LIGHT, fontSize: 34, color: HEX.bright, breakLine: true } },
    { text: "university-level students (2023)", options: { fontSize: 12.5, color: HEX.prose, breakLine: true } },
    { text: " ", options: { fontSize: 10, breakLine: true } },
    { text: "906,000", options: { fontFace: LIGHT, fontSize: 34, color: HEX.bright, breakLine: true } },
    { text: "unemployed graduates (2023), up from 799,000 in 2022", options: { fontSize: 12.5, color: HEX.prose, breakLine: true } },
    { text: " ", options: { fontSize: 10, breakLine: true } },
    { text: "67th of 81", options: { fontFace: LIGHT, fontSize: 34, color: HEX.clay, breakLine: true } },
    { text: "QS Future Skills Index 2025, employer alignment", options: { fontSize: 12.5, color: HEX.prose } },
  ], { x: 8.95, y: 1.8, w: 3.4, h: 4.4 });
  src(s, "Sources: UGC annual report via Prothom Alo (students, incl. affiliated colleges); BBS Labour Force Survey 2023 and QS via Dhaka Tribune; BAETE Manual v2.1; Meincke et al., Nature Human Behaviour 2025; Kumar et al., CHI 2025. Links: docs/claims.md.");
  s.addNotes("The problem is specific: millions of Bangladeshi students, a graduate skills gap, AI now in every group project, and no record of what the team gave up.");

  // 3. How users use it
  pres.addSection({ title: "Product" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Product" });
  s.addText("How a student team and its teacher use it", { placeholder: "title" });
  const steps = [
    ["Users", "Think alone first", "Each student writes ideas privately. They stay hidden until the step ends, so nobody anchors on the first suggestion."],
    ["GitBranch", "Collaborate on record", "Merge, edit and rewrite, with or without AI. Every change is tagged: human edit, AI rewrite, merge or discussion."],
    ["ScanSearch", "See what changed", "Directions kept and lost, ideas drifting into the AI default zone, and which kind of change moved them."],
    ["Undo2", "Go back on purpose", "Interventions reopen a lost direction, or the team records why it chose to converge."],
  ];
  const sw = (W - 2 * M - 3 * 0.35) / 4;
  const stepCol = [HEX.mist, HEX.clay, HEX.fern, HEX.heather];
  for (let i = 0; i < steps.length; i++) {
    const x = M + i * (sw + 0.35);
    s.addShape(pres.shapes.OVAL, { x, y: 1.5, w: 0.9, h: 0.9, fill: { color: stepCol[i] }, line: { type: "none" }, objectName: "step-circle-" + i });
    s.addImage({ data: await icon(steps[i][0], HEX.creamInk), x: x + 0.22, y: 1.72, w: 0.46, h: 0.46, objectName: "step-icon-" + i });
    if (i < 3) s.addImage({ data: await icon("ArrowRight", HEX.dim), x: x + sw - 0.15, y: 1.72, w: 0.42, h: 0.42, objectName: "step-arrow-" + i });
    txt(s, `${i + 1}. ${steps[i][1]}`, { x, y: 2.6, w: sw, h: 0.5, fontSize: 15, bold: true, color: HEX.bright });
    txt(s, steps[i][2], { x, y: 3.05, w: sw, h: 1.3, fontSize: 11.5, color: HEX.prose });
  }
  const shots = [["threads.png", 2368, 1760, "Each starting idea is a thread"], ["map.png", 2368, 1544, "The AI default zone"], ["intervention.png", 2368, 498, "A lost direction, revisited"]];
  const shW = (W - 2 * M - 2 * 0.3) / 3;
  shots.forEach(([f, pw, ph, cap], i) => {
    const d = fit(pw, ph, shW - 0.3, 2.2), x = M + i * (shW + 0.3) + (shW - d.w) / 2;
    frame(s, f, x, 4.15 + (2.2 - d.h) / 2, d.w, d.h, "shot-" + i);
    txt(s, cap, { x: M + i * (shW + 0.3), y: 6.42, w: shW, h: 0.3, fontSize: 11.5, bold: true, align: "center", color: HEX.bright });
  });
  demoTag(s, 6.68, (W - 6.6) / 2);
  s.addNotes("Students run the four steps in one session. The teacher gets the team-level report: directions kept, lost and revisited. Screens are from the live prototype.");

  // 4. Market
  pres.addSection({ title: "Market" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Market" });
  s.addText("Who pays: universities, for their group-project courses", { placeholder: "title" });
  const mk = [
    ["About 165 universities", "53 public and about 110 private (UGC, 2023). Beachhead: private universities in Dhaka with capstone courses."],
    ["~800 departments", "Our estimate: about 5 departments per university with capstone or group-project courses."],
    ["Tk 120M a year (~$1M)", "Serviceable market: ~800 departments × Tk 150,000 department licence. Year-2 target: 20 departments (Tk 3M)."],
  ];
  mk.forEach(([h, b], i) => {
    const y = 1.5 + i * 1.6, w = 6.0 - i * 0.5, x = M + i * 0.25;
    const cream = i === 2;
    card(s, x, y, w, 1.4, cream ? "cream" : "panel", "market-" + i);
    txt(s, h, { x: x + 0.35, y: y + 0.2, w: w - 0.7, h: 0.45, fontSize: 17, bold: true, color: cream ? HEX.creamInk : HEX.bright });
    txt(s, b, { x: x + 0.35, y: y + 0.65, w: w - 0.7, h: 0.7, fontSize: 11, color: cream ? HEX.creamLabel : HEX.prose });
  });
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lichen, fill: { color: HEX.header }, fontFace: BODY } });
  const cell = (t) => ({ text: t, options: { fill: { color: HEX.surface }, color: HEX.ink, fontFace: BODY } });
  s.addTable([
    [hdr("Today's alternative"), hdr("What it misses")],
    ["Miro AI, FigJam AI (clustering)", "Groups sticky notes, but does not follow each idea or record what changed it"],
    ["Padlet for Schools (from $1,000/yr)", "A shared board. No baseline, no record of lost directions"],
    ["Brainwriting, Nominal Group Technique", "Paper methods. Independent ideas are lost after the first round"],
    ["ChatGPT on its own", "Speeds up writing, and pulls ideas toward the common answer"],
  ].map((r, ri) => (ri === 0 ? r : r.map(cell))), { x: 7.2, y: 1.5, w: W - M - 7.2, colW: [2.2, W - M - 7.2 - 2.2], fontSize: 11.5, valign: "middle", border: { type: "solid", pt: 0.75, color: HEX.line }, rowH: [0.5, 0.8, 0.8, 0.8, 0.8], margin: 0.1 });
  txt(s, "Users: student teams (free). Buyers: department heads and course coordinators.", { x: 7.2, y: 5.7, w: W - M - 7.2, h: 0.6, fontSize: 12.5, bold: true, color: HEX.clay });
  src(s, "Sources: UGC data via Prothom Alo and Ittefaq (university counts); padlet.com/site/education (price). Department count and market size are our estimates, not measured.");
  s.addNotes("Students use it free; universities pay. Department estimate and market size are our assumptions, shown with their formula.");

  // 5. Business model
  pres.addSection({ title: "Business" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Business" });
  s.addText("Business model: free for students, paid by universities", { placeholder: "title" });
  const tiers = [
    ["Student teams", "Free", ["Unlimited sessions for a team", "Report to download and share", "Brings DivergeOS into classrooms"]],
    ["Course licence", "Tk 6,000 / course-term", ["One course, all its teams", "Teacher dashboard across teams", "Fits a single teacher's budget"]],
    ["Department licence", "Tk 150,000 / year", ["Every course in a department", "Term reports for accreditation evidence", "Priority support and training"]],
  ];
  const tw = (W - 2 * M - 2 * 0.3) / 3;
  tiers.forEach(([n, p, items], i) => {
    const x = M + i * (tw + 0.3), cream = i === 2;
    card(s, x, 1.5, tw, 2.75, cream ? "cream" : "panel", "tier-" + i);
    txt(s, n, { x: x + 0.35, y: 1.7, w: tw - 0.7, h: 0.4, fontSize: 16, bold: true, color: cream ? HEX.creamInk : HEX.bright });
    txt(s, p, { x: x + 0.35, y: 2.1, w: tw - 0.7, h: 0.5, fontFace: LIGHT, fontSize: 19, color: cream ? HEX.creamInk : HEX.lichen });
    txt(s, bullets(items), { x: x + 0.35, y: 2.75, w: tw - 0.7, h: 1.4, fontSize: 12, color: cream ? HEX.creamLabel : HEX.prose, paraSpaceAfter: 4 });
  });
  card(s, M, 4.45, 6.0, 2.05, "panel", "unit-econ");
  label(s, "Unit economics (estimates)", { x: M + 0.35, y: 4.62, w: 5.3, h: 0.3 });
  txt(s, bullets([
    "A course: ~10 teams × 4 sessions = 40 sessions a semester",
    "Model and hosting cost under Tk 10 a session: small CPU embedding models, language models only for wording",
    "Cost ~Tk 400 against Tk 6,000 revenue: about 90% gross margin",
  ]), { x: M + 0.35, y: 5.0, w: 5.3, h: 1.45, fontSize: 11.5, color: HEX.prose, paraSpaceAfter: 3 });
  card(s, M + 6.3, 4.45, W - 2 * M - 6.3, 2.05, "panel", "scale");
  label(s, "Path to scale across Bangladesh", { x: M + 6.65, y: 4.62, w: 5.3, h: 0.3 });
  txt(s, [
    { text: "1. 2027 spring: free pilots in 3 courses; publish the results", options: { breakLine: true } },
    { text: "2. Course licences at private universities in Dhaka", options: { breakLine: true } },
    { text: "3. Department licences; public universities and affiliated colleges", options: { breakLine: true } },
    { text: "4. Later: corporate innovation and product teams", options: {} },
  ], { x: M + 6.65, y: 5.0, w: 5.2, h: 1.45, fontSize: 11.5, color: HEX.prose, paraSpaceAfter: 3 });
  src(s, "Planned prices and costs are assumptions to test in the pilot. Tk 150,000 ≈ $1,220 at about Tk 123/$ (Sept 2026). Comparable: Padlet for Schools from $1,000 a year.");
  s.addNotes("Freemium for students, paid by universities. Costs stay low because numbers are computed with small CPU models; language models only write explanations.");

  // 6. Architecture
  pres.addSection({ title: "Tech" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Tech" });
  s.addText("Architecture: buildable in the 10-day build phase", { placeholder: "title" });
  const boxes = [
    ["Web app", "Next.js, TypeScript, Tailwind. Built and live today (Round 1, static).", HEX.mist, 0],
    ["Data and accounts", "Supabase: Postgres with pgvector, authentication, sessions shared across devices.", HEX.fern, 1],
    ["Analysis service", "Python. Small sentence-embedding models on CPU; agglomerative clustering with a distance threshold.", HEX.clay, 2],
    ["Language models", "AI default zone sampled from several models. Explanations, divergent rewrites and intervention wording only.", HEX.heather, 3],
  ];
  const bw = (W - 2 * M - 3 * 0.45) / 4;
  for (const [h, b, col, i] of boxes) {
    const x = M + i * (bw + 0.45);
    card(s, x, 1.55, bw, 2.5, "panel", "arch-" + i);
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.85, w: 0.16, h: 0.16, fill: { color: col }, line: { type: "none" }, objectName: "arch-dot-" + i });
    txt(s, h, { x: x + 0.3, y: 2.15, w: bw - 0.5, h: 0.45, fontSize: 14.5, bold: true, color: HEX.bright });
    txt(s, b, { x: x + 0.3, y: 2.65, w: bw - 0.6, h: 1.3, fontSize: 11.5, color: HEX.prose });
    if (i < 3) s.addImage({ data: await icon("ArrowRight", HEX.dim), x: x + bw + 0.06, y: 2.65, w: 0.33, h: 0.33, objectName: "arch-arrow-" + i });
  }
  card(s, M, 4.3, 6.0, 2.2, "panel", "principles");
  label(s, "Design rules", { x: M + 0.35, y: 4.5, w: 5.3, h: 0.3 });
  txt(s, bullets([
    "Numbers are deterministic arithmetic; language models never produce a metric",
    "Team level only: no per-person scores, rankings or leaderboards",
    "Suggested idea lineage is confirmed by people before it counts",
  ]), { x: M + 0.35, y: 4.9, w: 5.3, h: 1.5, fontSize: 11.5, color: HEX.prose, paraSpaceAfter: 3 });
  card(s, M + 6.3, 4.3, W - 2 * M - 6.3, 2.2, "panel", "status");
  label(s, "Built so far (Round 1)", { x: M + 6.65, y: 4.5, w: 5.3, h: 0.3 });
  txt(s, bullets([
    "Full user flow as a static prototype on hand-labelled demo data",
    "150+ unit tests and 69 browser tests check every number and the judge path",
    "Build phase replaces hand labels with embeddings; no backend or AI code before Dec 11",
  ]), { x: M + 6.65, y: 4.9, w: 5.2, h: 1.5, fontSize: 11.5, color: HEX.prose, paraSpaceAfter: 3 });
  s.addNotes("The build phase adds three services behind the existing web app. Models are chosen after measuring latency, cost and quality.");

  // 7. SDG 4.4 + impact
  pres.addSection({ title: "Impact" });
  s = pres.addSlide({ masterName: "Content", sectionTitle: "Impact" });
  s.addText("SDG Target 4.4: the skills graduates need for work", { placeholder: "title" });
  card(s, M, 1.5, 5.6, 4.85, "cream", "sdg-card");
  txt(s, [
    { text: "TARGET 4.4", options: { fontSize: 10, bold: true, color: HEX.creamLabel, charSpacing: 2, breakLine: true } },
    { text: "“By 2030, substantially increase the number of youth and adults who have relevant skills, including technical and vocational skills, for employment, decent jobs and entrepreneurship”", options: { fontFace: LIGHT, fontSize: 17, color: HEX.creamInk, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "How DivergeOS contributes", options: { fontSize: 14, bold: true, color: HEX.creamInk, breakLine: true } },
    { text: "Employers want graduates who solve problems in teams and use AI well. DivergeOS trains both: students use AI without collapsing onto one answer, and see which options their team dropped. Indicator 4.4.1 counts ICT skills; we add evidence on how students use AI in teamwork.", options: { fontSize: 13.5, color: HEX.creamLabel } },
  ], { x: M + 0.4, y: 1.85, w: 4.8, h: 4.3, paraSpaceAfter: 4 });
  txt(s, "Indicators we report, per course and term", { x: 6.6, y: 1.5, w: W - M - 6.6, h: 0.45, fontSize: 17, bold: true, color: HEX.bright });
  const ind = [
    ["Directions kept", "Share of each team's starting directions still represented in its final ideas"],
    ["AI default zone", "Share of final ideas that sit inside the generic AI answer, before and after interventions"],
    ["Directions revisited", "Lost directions a team brought back, or set aside with a recorded reason"],
    ["Reach", "Students and courses using DivergeOS; pilot target 3 courses in 2027"],
  ];
  const indCol = [HEX.fern, HEX.heather, HEX.clay, HEX.mist];
  ind.forEach(([h, b], i) => {
    const y = 2.15 + i * 1.03;
    s.addShape(pres.shapes.OVAL, { x: 6.6, y: y + 0.07, w: 0.2, h: 0.2, fill: { color: indCol[i] }, line: { type: "none" }, objectName: "ind-dot-" + i });
    txt(s, h, { x: 7.05, y, w: W - M - 7.05, h: 0.4, fontSize: 15, bold: true, color: HEX.bright });
    txt(s, b, { x: 7.05, y: y + 0.4, w: W - M - 7.05, h: 0.55, fontSize: 12, color: HEX.prose });
  });
  src(s, "Target wording: UN Statistics Division SDG metadata, indicator 4.4.1 (custodian ITU, updated March 2025). Indicator 4.4.1 is measured nationally through household surveys; we report course-level evidence toward the target.");
  s.addNotes("SDG 4.4: relevant skills for employment. Our indicators are team-level, measured in every session, and summed per course for universities.");
  await pres.writeFile({ fileName: OUT });
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
