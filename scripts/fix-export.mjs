// Next 16.5 on Windows writes static-export prefetch files as `__next.app/__PAGE__.txt`,
// but the browser asks for `__next.app.__PAGE__.txt`. Flatten them. Does nothing elsewhere.
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

function flatten(parent, name) {
  const root = join(parent, name);
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    renameSync(file, join(parent, [name, ...relative(root, file).split(sep)].join(".")));
  }
  rmSync(root, { recursive: true });
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) flatten(dir, entry.name);
    else walk(join(dir, entry.name));
  }
}

walk("out");
