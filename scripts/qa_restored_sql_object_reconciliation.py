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
    r'(?is)^\s*CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+'
    r'((?:"(?:[^"]|"")+"|[\w$]+)\.(?:"(?:[^"]|"")+"|[\w$]+))\s*\('
)
BODY_TAG = re.compile(r'(?is)\bAS\s+(\$[A-Za-z0-9_]*\$)')
# Treat quoted strings, dollar bodies and comments as indivisible tokens.
SQL_TOKEN = re.compile(
    r"(?P<dollar>\$(?:[A-Za-z_][A-Za-z_0-9]*)?\$).*?(?P=dollar)"
    r"|(?:[eE]'(?:\\.|''|[^'\\])*')|'(?:''|[^'])*'"
    r'|"(?:""|[^"])*"|--[^\n]*(?:\n|$)|/\*.*?\*/|.',
    re.DOTALL,
)


def statements(sql: str):
    start = 0
    for token in SQL_TOKEN.finditer(sql):
        if token.group() == ";":
            yield sql[start:token.end()]
            start = token.end()
    if sql[start:].strip():
        yield sql[start:]


def strip_leading_comments(sql: str) -> str:
    return re.sub(r"(?s)\A(?:\s+|--[^\n]*(?:\n|$)|/\*.*?\*/)*", "", sql)


def identity(value: str) -> str:
    # Preserve token separation and quoted identifiers. Differences in
    # PostgreSQL type spelling remain unverified.
    parts = re.split(r'("(?:[^"]|"")*")', value.strip())
    return "".join(part if part.startswith('"') else
                   re.sub(r"\s+", " ", part.lower()) for part in parts)

def canonical_body(value: str) -> str:
    return value.replace("\r\n", "\n").strip()


def whitespace_folded_body(value: str) -> str:
    """Fold formatting only; this is not a semantic SQL comparison."""
    return "".join(" " if token.group().isspace() else token.group()
                   for token in re.finditer(
                       r"(?P<dollar>\$(?:[A-Za-z_][A-Za-z_0-9]*)?\$).*?(?P=dollar)"
                       r"|(?:[eE]'(?:\\.|''|[^'\\])*')|'(?:''|[^'])*'"
                       r'|"(?:""|[^"])*"|--[^\n]*|/\*.*?\*/|\s+|.',
                       canonical_body(value), re.DOTALL)).strip()


def source_bodies(files: list[Path]) -> dict:
    found = defaultdict(list)
    for path in files:
        for statement in statements(path.read_text(errors="strict")):
            statement = strip_leading_comments(statement)
            start = FUNCTION_START.match(statement)
            if not start:
                continue
            # Find the matching argument-list delimiter within this statement.
            depth = 1
            end = None
            for token in SQL_TOKEN.finditer(statement, start.end()):
                if token.group() == "(":
                    depth += 1
                elif token.group() == ")":
                    depth -= 1
                    if depth == 0:
                        end = token.start()
                        break
            if end is None:
                continue
            args = statement[start.end():end]
            if re.search(r"\bDEFAULT\b|=", args, re.I):
                continue
            rest = statement[end + 1:]
            tag_match = BODY_TAG.search(rest)
            if not tag_match:
                continue
            tag = tag_match.group(1)
            tag_start = tag_match.start(1)
            tokens = list(SQL_TOKEN.finditer(rest))
            if not any(t.start() == tag_start and t.group().startswith(tag) for t in tokens):
                continue
            prefix = rest[:tag_match.start()]
            visible_prefix = "".join(" " if t.group().startswith(("'", '"', "--", "/*", "$"))
                                     else t.group() for t in SQL_TOKEN.finditer(prefix))
            if visible_prefix != prefix:
                # A quoted return type or comment makes this parser uncertain.
                # Keep the body unverified until reviewed.
                continue
            body_end = rest.find(tag, tag_match.end())
            if body_end < 0:
                continue
            # Ignore literals and comments when determining SECURITY mode.
            attributes = rest[:tag_match.start()] + rest[body_end + len(tag):]
            visible = "".join(" " if token.group().startswith(("'", '"', "--", "/*", "$"))
                              else token.group() for token in SQL_TOKEN.finditer(attributes))
            modes = re.findall(r"\bSECURITY\s+(DEFINER|INVOKER)\b", visible, re.I)
            if len(modes) > 1:
                continue
            definer = bool(modes and modes[0].lower() == "definer")
            # Quoted mixed-case names are case-sensitive. Do not fold them.
            name = [part[1:-1].replace('""', '"') if part.startswith('"') else part.lower()
                    for part in re.findall(r'"(?:[^"]|"")*"|[\w$]+', start.group(1))]
            if len(name) != 2:
                continue
            found[(name[0], name[1])].append({
                "path": str(path), "arguments": identity(args),
                "security_definer": definer,
                "body": canonical_body(rest[tag_match.end():body_end])
            })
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
        compatible = [
            candidate for candidate in candidates
            if candidate["arguments"] == identity(function.get("identity_arguments") or "")
            and isinstance(function.get("security_definer"), bool)
            and candidate["security_definer"] == function["security_definer"]
        ]
        matching_sources = [c["path"] for c in compatible if c["body"] == actual_body]
        formatting_only_sources = [
            c["path"] for c in compatible
            if whitespace_folded_body(c["body"]) == whitespace_folded_body(actual_body)
        ]
        if matching_sources:
            status = "BODY_MATCH"
        elif formatting_only_sources:
            status = "BODY_MATCH_WHITESPACE_NORMALIZED"
        elif candidates and not compatible:
            status = "SIGNATURE_OR_SECURITY_UNVERIFIED"
        elif compatible:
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
        f"function_signature_or_security_unverified={counts['SIGNATURE_OR_SECURITY_UNVERIFIED']}\n"
        f"function_body_no_repository_source={counts['NO_REPOSITORY_BODY_SOURCE']}\n"
        "function_body_text_exported=false\n"
    )
    print(summary.read_text(), end="")


if __name__ == "__main__":
    main()
