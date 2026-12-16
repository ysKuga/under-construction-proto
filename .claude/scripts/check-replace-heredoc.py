"""replace-in-files.py を引用符なしのヒアドキュメントで呼んだら止める

- PreToolUse(Bash) の hook。python で `replace-in-files.py` を呼ぶコマンドのみ対象
- 引用符なし(`<<EOF`)だと、JSON 中のバッククォート・`$` がシェルに展開される(CLAUDE.md「複数ファイルの一括置換」)
- `<<'EOF'`・`<<"EOF"`・`<<\EOF` は通す(どれも展開されない)
"""

import json
import re
import sys

# here-string(`<<<`)は除く
HEREDOC = re.compile(r"(?<!<)<<-?(?!<)\s*(\S+)")
# python での呼出しのみ(commit メッセージ等の文中の言及は除く)
INVOCATION = re.compile(r"python3?\s[^\n;&|]*replace-in-files\.py")


def has_unquoted_heredoc(command: str) -> bool:
    """replace-in-files.py より後の最初のヒアドキュメントが引用符なしか(前の別コマンドのヒアドキュメントは見ない)"""
    invocation = INVOCATION.search(command)
    if not invocation:
        return False
    found = HEREDOC.search(command, invocation.end())
    return bool(found) and not found.group(1).startswith(("'", '"', "\\"))


def main() -> None:
    command = json.load(sys.stdin).get("tool_input", {}).get("command", "")
    if not has_unquoted_heredoc(command):
        return
    print(
        json.dumps(
            {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": (
                        "replace-in-files.py のヒアドキュメントは <<'EOF' で書く。"
                        "シェル変数を使わず、パスは JSON へ直接書く(CLAUDE.md「複数ファイルの一括置換」)"
                    ),
                }
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
