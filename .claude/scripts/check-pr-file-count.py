"""PR の作成・draft 解除の前に、変更ファイル数を数えて上限超えなら確認を求める

- PreToolUse(Bash) の hook。`gh pr create` / `gh pr ready` のみ対象
- 数えない: 削除(D)・中身を変えない移動(R100)・steering(.claude/.steering/ 配下)
- 上限超えでも止めない。`ask` でユーザーへ理由の確認を求める(.claude/rules/pr.md「粒度」)
"""

import json
import re
import subprocess
import sys

LIMIT = 10
STEERING = ".claude/.steering/"


def run(*args: str) -> str:
    return subprocess.run(args, capture_output=True, text=True, check=True).stdout


def resolve_base(command: str, sub: str) -> str:
    if sub == "create":
        found = re.search(r"(?:--base|-B)[ =](\S+)", command)
        return found.group(1).strip("'\"") if found else "main"
    number = re.search(r"\bready\s+(\d+)", command)
    view = ["gh", "pr", "view", *([number.group(1)] if number else [])]
    return run(*view, "--json", "baseRefName", "-q", ".baseRefName").strip()


def count_files(base: str) -> int:
    remote = f"origin/{base}"
    exists = subprocess.run(
        ["git", "rev-parse", "-q", "--verify", remote], capture_output=True
    )
    ref = remote if exists.returncode == 0 else base
    status = run("git", "diff", "--name-status", "-M", f"{ref}...HEAD")
    return sum(
        1
        for line in status.splitlines()
        if line
        and not (line.startswith("D") or line.startswith("R100"))
        and not line.split("\t")[-1].startswith(STEERING)
    )


def main() -> None:
    command = json.load(sys.stdin).get("tool_input", {}).get("command", "")
    matched = re.search(r"\bgh\s+pr\s+(create|ready)\b", command)
    if not matched:
        return
    try:
        base = resolve_base(command, matched.group(1))
        count = count_files(base)
    except (subprocess.CalledProcessError, FileNotFoundError):
        return  # 数えられない時は止めない
    if count <= LIMIT:
        return
    reason = (
        f"変更ファイル {count} 件(上限 {LIMIT}、削除・移動のみ・steering は除く、base: {base})。"
        "分割できないか検討し、超える理由を PR 本文の「補足」へ書いた上で承認する"
    )
    print(
        json.dumps(
            {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "ask",
                    "permissionDecisionReason": reason,
                }
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
