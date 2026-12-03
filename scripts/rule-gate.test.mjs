// Run: node --test scripts/
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { scan } from "./rule-gate.mjs";

function repo(files) {
  const root = mkdtempSync(join(tmpdir(), "gate-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

test("a clean static repo passes", () => {
  const root = repo({
    "package.json": JSON.stringify({ dependencies: { next: "16", zustand: "5" } }),
    "src/app/page.tsx": 'export default function P() { return fetch("/local.json"); }',
  });
  assert.deepEqual(scan(root), []);
  rmSync(root, { recursive: true });
});

test("each forbidden thing is reported", () => {
  const root = repo({
    "package.json": JSON.stringify({ dependencies: { "@supabase/supabase-js": "2" }, devDependencies: { openai: "4" } }),
    "src/app/api/x/route.ts": "export const GET = () => {};",
    "src/actions.ts": '"use server";',
    "src/lib/call.ts": 'fetch("https://example.com/v1")',
    "src/proxy.ts": "export function proxy() {}",
    "scripts/fix-export.mjs": '"use server"', // skipped on purpose
  });
  const problems = scan(root).join("\n");
  for (const expected of ["@supabase/supabase-js", "openai", "route.ts", "API route folder", '"use server"', "external URL", "proxy.ts"]) {
    assert.ok(problems.includes(expected), `missing: ${expected}\n${problems}`);
  }
  assert.ok(!problems.includes("fix-export"), "fix-export.mjs must be skipped");
  rmSync(root, { recursive: true });
});
