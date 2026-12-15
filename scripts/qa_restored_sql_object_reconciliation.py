#!/usr/bin/env python3
"""Compare restored public/private function bodies without exporting them."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path


FUNCTION_START = re.compile(
    r'(?is)\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+'
    r'((?:"[^"]+"|[\w$]+)\.(?:"[^"]+"|[\w$]+))\s*\('
)
BODY_TAG = re.compile(r'(?is)\bAS\s+(\$[A-Za-z0-9_]*\$)')


def canonical_body(value: str) -> str:
    return value.replace("\r\n", "\n").strip()


def whitespace_folded_body(value: str) -> str:
    """Fold formatting only; this is not a semantic SQL comparison."""
    token = re.compile(
        r"(?P<dollar>\$(?:[A-Za-z0-9_]*)\$).*?(?P=dollar)"
        r"|'(?:''|[^'])*'|\"(?:\"\"|[^\"])*\"|--[^\n]*|/\*.*?\*/|\s+",
        re.DOTALL,
    )
    folded = token.sub(lambda match: " " if match.group(0).isspace() else match.group(0), canonical_body(value))
    return folded.strip()


def source_bodies(files: list[Path]) -> dict[tuple[str, str], list[tuple[str, str]]]:
    found: dict[tuple[str, str], list[tuple[str, str]]] = defaultdict(list)
    for path in files:
        sql = path.read_text(errors="strict")
        for start in FUNCTION_START.finditer(sql):
            name = start.group(1).replace('"', "").lower().split(".", 1)
            tag_match = BODY_TAG.search(sql, start.end())
            if not tag_match:
                continue
            tag = tag_match.group(1)
            body_start = tag_match.end()
            body_end = sql.find(tag, body_start)
            if body_end < 0:
                continue
            found[(name[0], name[1])].append(
                (str(path), canonical_body(sql[body_start:body_end]))
            )
    return found


def repository_sources(
    baseline_schema: Path,
    staged_schema_dir: Path,
    migrations_dir: Path,
    release_sql_dir: Path,
) -> list[Path]:
    sources = [baseline_schema] if baseline_schema.is_file() else []
    sources.extend(sorted(staged_schema_dir.glob("*.sql")))
    sources.extend(sorted(migrations_dir.glob("*.sql")))
    sources.extend(sorted(
        path for path in release_sql_dir.glob("*.sql")
        if "DRAFT_NOT_APPLIED" not in path.name
    ))
    return sources


def reconcile(actual: list[dict], expected: dict) -> list[dict]:
    rows = []
    for function in actual:
        key = (function["schema"].lower(), function["name"].lower())
        actual_body = canonical_body(function.get("source") or "")
        digest = hashlib.sha256(actual_body.encode()).hexdigest()
        candidates = expected.get(key, [])
        matching_sources = [path for path, body in candidates if body == actual_body]
        formatting_only_sources = [
            path for path, body in candidates
            if whitespace_folded_body(body) == whitespace_folded_body(actual_body)
        ]
        if matching_sources:
            status = "BODY_MATCH"
        elif formatting_only_sources:
            status = "BODY_MATCH_WHITESPACE_NORMALIZED"
        elif candidates:
            status = "BODY_DIFFERS_FROM_REPOSITORY_SOURCE"
        else:
            status = "NO_REPOSITORY_BODY_SOURCE"
        rows.append({
            "schema": function["schema"],
            "name": function["name"],
            "identity_arguments": function.get("identity_arguments", ""),
            "security_definer": function.get("security_definer"),
            "body_sha256": digest,
            "status": status,
            "matching_source_files": sorted(set(matching_sources or formatting_only_sources)),
            "candidate_source_count": len(candidates),
        })
    return rows


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--function-snapshot", required=True, type=Path)
    parser.add_argument("--staged-schema-dir", required=True, type=Path)
    parser.add_argument("--migrations-dir", required=True, type=Path)
    parser.add_argument("--evidence-dir", required=True, type=Path)
    args = parser.parse_args()

    actual = json.loads(args.function_snapshot.read_text())
    baseline = Path("ops/production-baseline/kol-schema-20261122.sql")
    expected = source_bodies(repository_sources(
        baseline,
        args.staged_schema_dir,
        args.migrations_dir,
        Path("ops/release-sql"),
    ))
    rows = reconcile(actual, expected)

    args.evidence_dir.mkdir(parents=True, exist_ok=True)
    report = args.evidence_dir / "restored-function-body-reconciliation.tsv"
    with report.open("w") as stream:
        stream.write("schema\tname\tidentity_arguments\tsecurity_definer\tbody_sha256\tstatus\tcandidate_source_count\tmatching_source_files\n")
        for row in rows:
            stream.write("\t".join([
                str(row["schema"]),
                str(row["name"]),
                str(row["identity_arguments"]).replace("\t", " "),
                str(row["security_definer"]),
                row["body_sha256"],
                row["status"],
                str(row["candidate_source_count"]),
                ",".join(row["matching_source_files"]),
            ]) + "\n")

    counts = defaultdict(int)
    for row in rows:
        counts[row["status"]] += 1
    summary = args.evidence_dir / "restored-sql-object-reconciliation-summary.txt"
    summary.write_text(
        f"function_count={len(rows)}\n"
        f"function_body_match={counts['BODY_MATCH']}\n"
        f"function_body_match_whitespace_normalized={counts['BODY_MATCH_WHITESPACE_NORMALIZED']}\n"
        f"function_body_differs_from_repository_source={counts['BODY_DIFFERS_FROM_REPOSITORY_SOURCE']}\n"
        f"function_body_no_repository_source={counts['NO_REPOSITORY_BODY_SOURCE']}\n"
        "function_body_text_exported=false\n"
    )
    print(summary.read_text(), end="")


if __name__ == "__main__":
    main()

