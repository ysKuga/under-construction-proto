"""issue の本文の `## PR` の一覧へ、PR を先頭に足す

使い方: python3 -I -B .claude/scripts/add-pr-to-issue.py <issue番号> <PR番号> [--dry-run]

- 既に載っている PR は足さない
- `## PR` の見出しが無ければ、本文の末尾へ見出しごと足す
- 本文の取得に失敗した場合、issue を更新せずに止まる
- `--dry-run`: 更新後の本文を表示するのみ
"""

import argparse
import json
import re
import subprocess


def gh(*args: str, stdin: str | None = None) -> str:
    return subprocess.run(
        ["gh", *args], input=stdin, stdout=subprocess.PIPE, text=True, check=True
    ).stdout


def add_pr(body: str, pr: int) -> str:
    """PR を足した本文を返す。既に載っていれば、そのまま返す"""
    body = body.replace("\r\n", "\n")  # GitHub の画面で編集した本文は CRLF になる
    heading = re.search(r"^## PR[ \t]*$", body, re.M)
    if not heading:
        return f"{body.rstrip()}\n\n## PR\n\n- #{pr}\n".lstrip()

    following = re.search(r"^## ", body[heading.end() :], re.M)
    end = heading.end() + following.start() if following else len(body)
    section = body[heading.end() : end]
    if re.search(rf"^- #{pr}\b", section, re.M):
        return body

    rest = section.lstrip("\n") + body[end:]
    separator = "\n" if rest.startswith("- ") or not rest else "\n\n"
    return f"{body[: heading.end()]}\n\n- #{pr}{separator}{rest}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("issue", type=int)
    parser.add_argument("pr", type=int)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    current = json.loads(gh("issue", "view", str(args.issue), "--json", "body"))["body"]
    updated = add_pr(current, args.pr)

    if updated == current.replace("\r\n", "\n"):
        print(f"#{args.pr} は #{args.issue} の一覧に既にある(更新なし)")
    elif args.dry_run:
        print(updated)
    else:
        gh("issue", "edit", str(args.issue), "--body-file", "-", stdin=updated)
        print(f"#{args.issue} の一覧へ #{args.pr} を足した")


if __name__ == "__main__":
    main()
