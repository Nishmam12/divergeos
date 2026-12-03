#!/usr/bin/env bash
# SessionStart: show the team's current claims from origin/main (falls back to the local copy).
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
git fetch -q origin main 2>/dev/null
echo "=== Team presence (memory/WHO_IS_WORKING.md, origin/main) ==="
echo "git user: $(git config user.name)   now: $(date -u '+%Y-%m-%d %H:%M UTC')"
(git show origin/main:memory/WHO_IS_WORKING.md 2>/dev/null || cat memory/WHO_IS_WORKING.md 2>/dev/null) \
  | sed -n '/^## Active now/,/^## Protocol/p' \
  | grep -E '^### |Status:|Task ID:|Branch:|Claimed areas|last update'
behind=$(git rev-list --count HEAD..origin/main 2>/dev/null)
[ -n "$behind" ] && [ "$behind" -gt 0 ] && echo "!! Local branch is $behind commit(s) behind origin/main: git pull before claiming."
echo "Workflow: /team-workflow start | stop | status (lead: plan | handover | review | merge | sync)"
exit 0
