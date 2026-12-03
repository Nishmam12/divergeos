#!/usr/bin/env node
// Round 1 competition rule gate: static frontend only. Exits 1 on any violation.
// Usage: node scripts/rule-gate.mjs [repo-root]
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// fix-export.mjs is the lead's build helper; this file names the patterns it looks for.
const SKIP = new Set(["scripts/fix-export.mjs", "scripts/rule-gate.mjs", "scripts/rule-gate.test.mjs"]);
const SKIP_DIRS = new Set(["node_modules", ".next", "out", ".git", "tests", "memory", "docs", ".claude"]);
const CODE = /\.(m?[jt]sx?|cjs)$/;

const SERVER_FILES = /^(route|middleware|proxy)\.[mc]?[jt]sx?$/;
const CODE_RULES = [
  [/["']use server["']/, '"use server"'],
  [/\bfetch\s*\(\s*["'`]https?:\/\//, "fetch to an external URL"],
  [/\bnew\s+(XMLHttpRequest|WebSocket|EventSource)\b/, "network client"],
  [/\bsendBeacon\s*\(/, "navigator.sendBeacon"],
];
const PACKAGES =
  /supabase|openai|anthropic|^ai$|@ai-sdk|langchain|llamaindex|cohere|mistral|groq|replicate|huggingface|@xenova|transformers|embedding|pinecone|weaviate|chromadb|qdrant|@google\/(generative-ai|genai)|ollama|prisma|drizzle|mongoose|firebase/i;

function* files(dir, root) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* files(join(dir, entry.name), root);
    } else {
      const path = join(dir, entry.name);
      if (!SKIP.has(relative(root, path).split("\\").join("/"))) yield path;
    }
  }
}

export function scan(root) {
  const problems = [];
  for (const path of files(root, root)) {
    const rel = relative(root, path).split("\\").join("/");
    if (SERVER_FILES.test(basename(path))) problems.push(`${rel}: server file (${basename(path)})`);
    if (rel.startsWith("src/app/api/")) problems.push(`${rel}: API route folder`);
    if (!CODE.test(path)) continue;
    readFileSync(path, "utf8").split("\n").forEach((line, i) => {
      for (const [pattern, name] of CODE_RULES) if (pattern.test(line)) problems.push(`${rel}:${i + 1}: ${name}`);
    });
  }
  const pkgPath = join(root, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (PACKAGES.test(name)) problems.push(`package.json: forbidden package ${name}`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] ?? join(fileURLToPath(new URL(".", import.meta.url)), "..");
  const problems = scan(root);
  if (problems.length) {
    console.error(`Rule gate: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log("Rule gate: OK (no server code, external calls or AI/database packages)");
}
