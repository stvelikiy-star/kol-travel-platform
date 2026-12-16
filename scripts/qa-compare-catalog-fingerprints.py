#!/usr/bin/env python3
"""Compare read-only catalog snapshots. Differences require review, never auto-apply."""
import argparse
import json
from collections import Counter
from pathlib import Path


def indexed(snapshot):
    result = {}
    for item in snapshot["objects"]:
        key = tuple(item[k] for k in ("kind", "schema", "name", "identity"))
        if key in result:
            raise ValueError("Duplicate catalog identity")
        result[key] = item
    if not result:
        raise ValueError("Empty catalog snapshot")
    return result


def compare(expected, restored):
    left, right = indexed(expected), indexed(restored)
    rows = []
    for key in sorted(left.keys() | right.keys()):
        a, b = left.get(key), right.get(key)
        if a is None:
            status = "RESTORED_ONLY"
        elif b is None:
            status = "MISSING_RESTORED"
        elif a["hash"] != b["hash"]:
            status = "DEFINITION_DIFFERS"
        elif a["flags"] != b["flags"]:
            status = "PRIVILEGES_OR_STATE_DIFFER"
        else:
            status = "MATCH"
        rows.append({"identity": list(key), "status": status,
                     "expected_hash": a and a["hash"], "restored_hash": b and b["hash"],
                     "expected_flags": a and a["flags"], "restored_flags": b and b["flags"]})
    return rows


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--expected", type=Path, required=True)
    p.add_argument("--restored", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    a = p.parse_args()
    rows = compare(json.loads(a.expected.read_text()), json.loads(a.restored.read_text()))
    counts = dict(Counter(row["status"] for row in rows))
    a.output.write_text(json.dumps({"status": "MATCH" if all(r["status"] == "MATCH" for r in rows) else "UNVERIFIED",
                                    "counts": counts, "objects": rows}, indent=2) + "\n")
    by_kind = {}
    for row in rows:
        kind = row["identity"][0]
        by_kind.setdefault(kind, Counter())[row["status"]] += 1
    role_differences = Counter()
    for row in rows:
        if row["status"] == "PRIVILEGES_OR_STATE_DIFFER":
            for key in (row["expected_flags"] or {}).keys() | (row["restored_flags"] or {}).keys():
                if (row["expected_flags"] or {}).get(key) != (row["restored_flags"] or {}).get(key):
                    role_differences[key] += 1
    print(json.dumps({"counts": counts, "by_kind": by_kind, "flag_differences": role_differences}))


if __name__ == "__main__":
    main()
