#!/usr/bin/env bash
# Scaffold the team workflow into a repo without overwriting anything.
# Usage: bash ~/.claude/skills/team-workflow/scripts/init.sh <repo-root>
set -euo pipefail
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO="${1:?usage: init.sh <repo-root>}"
[ -d "$REPO" ] || { echo "No such directory: $REPO" >&2; exit 1; }
cd "$REPO"; REPO="$(pwd)"
cd "$SKILL_DIR/templates"
created=(); skipped=()
while IFS= read -r -d '' f; do
  rel="${f#./}"
  if [ -e "$REPO/$rel" ]; then skipped+=("$rel"); else
    mkdir -p "$REPO/$(dirname "$rel")"; cp "$f" "$REPO/$rel"; created+=("$rel"); fi
done < <(find . -type f -print0)
# Vendor the skill into the repo so teammates get it on git pull (always refreshed; it is not project data).
dest="$REPO/.claude/skills/team-workflow"
mkdir -p "$dest"
( cd "$SKILL_DIR" && tar --exclude='./templates' -cf - . ) | ( cd "$dest" && tar -xf - )
cp -r "$SKILL_DIR/templates" "$dest/"
chmod +x "$REPO/.claude/hooks/show-presence.sh" 2>/dev/null || true
grep -qxF '.env' "$REPO/.gitignore" 2>/dev/null || { echo '.env' >> "$REPO/.gitignore"; created+=(".gitignore (+ .env)"); }
echo "== Created (${#created[@]}):"; printf '  %s\n' "${created[@]}"
echo "== Skipped, already exist — merge team sections in by hand (${#skipped[@]}):"; printf '  %s\n' "${skipped[@]:-none}"
echo "== Vendored skill: .claude/skills/team-workflow/"
echo "== Unfilled slots:"; grep -rln '{{' "$REPO/AGENTS.md" "$REPO/CLAUDE.md" "$REPO/ONBOARDING.md" "$REPO/memory" 2>/dev/null | sed "s|$REPO/|  |" || echo "  none"
