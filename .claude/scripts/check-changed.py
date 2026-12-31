"""変更したファイルの型チェック・lint・テストを並列で行い、1 つでも失敗したら非 0 で終わる

- 使い方: `check-changed.py [--base <ref>] [vitest の引数...]`
  - `--base`: 比べる相手(既定 `HEAD`)。PR 全体を見る時はベースブランチを渡す
  - vitest の引数を省略した時、テストは行わない
- ESLint は変更したファイルのみ。変更前からの違反は失敗にしない
- 整形(oxfmt)はしない。変更外の箇所へ差分が出る場合があるため
"""

import json
import os
import subprocess
import sys
from argparse import ArgumentParser
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

TIMEOUT_SEC = 200


def run(args: list[str], stdin: str | None = None) -> tuple[int, str]:
    env = {"NEXT_PUBLIC_API_URL": "http://localhost:3000", **os.environ}
    try:
        done = subprocess.run(
            args, input=stdin, capture_output=True, text=True, env=env, timeout=TIMEOUT_SEC
        )
    except subprocess.TimeoutExpired:
        return 124, f"{TIMEOUT_SEC} 秒で終わらず打ち切った"
    return done.returncode, done.stdout + done.stderr


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def changed_files(base: str) -> list[str]:
    names = git("diff", "--name-only", "--relative", "--diff-filter=d", base).splitlines()
    names += git("ls-files", "--others", "--exclude-standard").splitlines()
    return sorted({name for name in names if name.endswith((".ts", ".tsx"))})


def eslint_errors(args: list[str], stdin: str | None = None) -> dict[str, list[dict]]:
    """ファイルごとの違反(error のみ)を返す。ESLint 自体の失敗は例外にする"""
    code, output = run(["npx", "eslint", "--format", "json", *args], stdin)
    start = output.find("[{")
    if code not in (0, 1) or start < 0:
        raise RuntimeError(output)
    results, _ = json.JSONDecoder().raw_decode(output[start:])
    return {
        result["filePath"]: [m for m in result["messages"] if m["severity"] == 2]
        for result in results
    }


def new_errors(base: str, path: str, errors: list[dict]) -> list[str]:
    """変更前より増えた規則の違反を返す

    shortcut: 規則ごとの件数で比べる。同じ規則の違反を直して別の箇所へ足すと見逃す
    """
    before = subprocess.run(["git", "show", f"{base}:./{path}"], capture_output=True, text=True)
    known: Counter = Counter()
    if before.returncode == 0:
        found = eslint_errors(["--stdin", "--stdin-filename", path], before.stdout)
        known = Counter(m["ruleId"] for messages in found.values() for m in messages)
    counts = Counter(m["ruleId"] for m in errors)
    return [
        f"{path}:{m.get('line', 0)} {m['ruleId']} {m['message'].splitlines()[0]}"
        for m in errors
        if counts[m["ruleId"]] > known[m["ruleId"]]
    ]


def check_eslint(base: str, files: list[str]) -> tuple[int, str]:
    try:
        added = [
            line
            for path, errors in eslint_errors(files).items()
            if errors
            for line in new_errors(base, os.path.relpath(path), errors)
        ]
    except (RuntimeError, ValueError) as error:
        return 2, str(error)
    return (1 if added else 0), "\n".join(added)


def main() -> int:
    parser = ArgumentParser()
    parser.add_argument("--base", default="HEAD")
    options, vitest_args = parser.parse_known_args()
    # ブランチを渡した時、ベース側だけの変更を含めない
    base = git("merge-base", options.base, "HEAD").strip()
    files = changed_files(base)

    jobs = {
        "types": lambda: run(["npx", "tsc", "--noEmit", "-p", "."]),
        "lint": lambda: run(["yarn", "-s", "lint"]),
    }
    if files:
        jobs["eslint"] = lambda: check_eslint(base, files)
    if vitest_args:
        jobs["vitest"] = lambda: run(["npx", "vitest", "run", *vitest_args])

    failed = False
    with ThreadPoolExecutor() as pool:
        futures = {name: pool.submit(job) for name, job in jobs.items()}
        for name, future in futures.items():
            code, output = future.result()
            print(f"{name}: {'OK' if code == 0 else f'NG ({code})'}")
            if code != 0:
                failed = True
                print(output)
    for name in ("eslint", "vitest"):
        if name not in jobs:
            print(f"{name}: 対象なし")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
