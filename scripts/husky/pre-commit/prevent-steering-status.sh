#!/usr/bin/env bash

# steering 配下の status.md のコミット抑止
# status.md は確認の書き出し用で untracked のまま置く（.claude/skills/status-note/SKILL.md）
staged=$(git diff --cached --name-only --diff-filter=ACMR | grep -E '^\.claude/\.steering/(.+/)?status\.md$')

if [[ -n "$staged" ]]; then
  echo "steering の status.md はコミットしない（untracked のまま置く）:"
  echo "$staged"
  echo "外す: git restore --staged <ファイル>"
  exit 1
fi
