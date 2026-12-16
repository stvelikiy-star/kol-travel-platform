#!/usr/bin/env python3
"""Attempt all current migrations on the reviewed disposable DB in a rollback-only transaction."""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path
from urllib.parse import urlparse

from qa_restored_sql_object_reconciliation import SQL_TOKEN, statements, strip_leading_comments


def prepare(directory):
    files = sorted(directory.glob("*.sql"))
    if not files:
        raise ValueError("No migrations")
    chunks = ["\\set ON_ERROR_STOP on", "\\set VERBOSITY verbose", "BEGIN;"]
    for path in files:
        if not re.fullmatch(r"\d+_[a-zA-Z0-9_]+\.sql", path.name):
            raise ValueError("Unexpected migration name")
        chunks.append("\\echo KOL_REPLAY_STEP " + path.name)
        for statement in statements(path.read_text()):
            visible = strip_leading_comments(statement).strip()
            if not visible:
                continue
            if re.fullmatch(r"(?:BEGIN|COMMIT)\s*;", visible, re.I):
                continue
            if re.match(r"(?i)^(?:START\s+TRANSACTION|ROLLBACK|SAVEPOINT|RELEASE|END|PREPARE\s+TRANSACTION|COMMIT|BEGIN)\b", visible):
                raise ValueError("Unsupported transaction control")
            if any(t.group() == "\\" for t in SQL_TOKEN.finditer(statement)):
                raise ValueError("psql commands are forbidden in migrations")
            chunks.append(statement)
    chunks.extend(["ROLLBACK;", "\\echo KOL_REPLAY_ROLLBACK_COMPLETE"])
    return "\n".join(chunks) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--migrations", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    url = os.environ.get("KOL_DISPOSABLE_REPLAY_DB_URL", "")
    parsed = urlparse(url)
    if (os.environ.get("KOL_CONFIRMED_EPHEMERAL_RESTORED_DB") != "true"
        or parsed.scheme not in ("postgres", "postgresql") or parsed.hostname != "127.0.0.1"
        or parsed.port != 54322 or parsed.path != "/postgres" or parsed.query or parsed.fragment):
        raise SystemExit("Refusing non-disposable replay target")
    sql = prepare(args.migrations)
    proc = subprocess.run(["psql", "-X", "-q", url], input=sql, text=True,
                          capture_output=True, timeout=300)
    steps = re.findall(r"^KOL_REPLAY_STEP ([a-zA-Z0-9_.]+)$", proc.stdout, re.M)
    rollback = "KOL_REPLAY_ROLLBACK_COMPLETE" in proc.stdout
    state = re.search(r"(?:ERROR|FATAL):\s*([0-9A-Z]{5})", proc.stderr)
    duplicate = re.search(r'ERROR:\s*42710:\s*(policy|trigger|constraint|type) "([A-Za-z0-9_ ]{1,100})"[^\n]*already exists', proc.stderr, re.I)
    passed = proc.returncode == 0 and rollback
    report = {"status": "PASS" if passed else "FAIL", "last_started": steps[-1] if steps else None,
              "steps_started": len(steps), "rollback_completed": rollback,
              "sqlstate": state.group(1) if state else None,
              "duplicate_object": {"kind": duplicate.group(1), "name": duplicate.group(2)} if duplicate else None,
              "hosted_mutation": False}
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print("Disposable full replay:", json.dumps(report))
    if not passed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
