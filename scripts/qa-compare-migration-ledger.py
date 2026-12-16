#!/usr/bin/env python3
"""Compare stored migration SQL to files without exposing SQL or rewriting the ledger."""
import argparse
import hashlib
import json
import re
from pathlib import Path

from qa_restored_sql_object_reconciliation import statements


def normalized(sql):
    # Only normalize line endings, surrounding whitespace and a final terminator.
    # Comments and internal whitespace are significant here.
    return sql.replace("\r\n", "\n").strip().removesuffix(";").strip()


def digest(parts):
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()


def compare(ledger, directory):
    rows = []
    for path in sorted(directory.glob("*.sql")):
        match = re.fullmatch(r"(\d+)_([^/]+)\.sql", path.name)
        if not match:
            raise ValueError("Invalid migration filename")
        version, name = match.groups()
        source = [normalized(s) for s in statements(path.read_text()) if normalized(s)]
        candidates = [entry for entry in ledger if entry.get("name") == name]
        if len(candidates) != 1:
            status = "NO_NAME_CANDIDATE" if not candidates else "AMBIGUOUS_NAME"
            rows.append({"version": version, "name": name, "status": status})
            continue
        entry = candidates[0]
        stored = entry.get("statements")
        if not isinstance(stored, list) or not stored or not all(isinstance(s, str) for s in stored):
            status = "NO_STORED_SQL"
            stored_parts = []
        else:
            stored_parts = [normalized(s) for s in stored if normalized(s)]
            status = "SQL_TEXT_MATCH" if stored_parts == source else "SQL_TEXT_DIFFERS"
        rows.append({"version": version, "name": name, "ledger_version": entry.get("version"),
                     "status": status, "repository_sha256": digest(source),
                     "ledger_sha256": digest(stored_parts) if stored_parts else None})
    if not rows:
        raise ValueError("No repository migrations")
    return rows


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--ledger", type=Path, required=True)
    p.add_argument("--migrations", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    a = p.parse_args()
    rows = compare(json.loads(a.ledger.read_text()), a.migrations)
    a.output.write_text(json.dumps(rows, indent=2) + "\n")
    print("Migration SQL identities:", json.dumps([{k: r[k] for k in ("version", "name", "status")} for r in rows]))
    print("Migration SQL comparison:", {s: sum(r["status"] == s for r in rows) for s in sorted({r["status"] for r in rows})})


if __name__ == "__main__":
    main()
