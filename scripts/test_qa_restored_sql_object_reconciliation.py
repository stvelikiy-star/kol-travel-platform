import tempfile
import unittest
from pathlib import Path

from scripts.qa_restored_sql_object_reconciliation import (
    reconcile,
    repository_sources,
    source_bodies,
)


class RestoredSqlObjectReconciliationTests(unittest.TestCase):
    def test_repository_sources_include_staged_schema_and_current_migrations(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            staged = root / "staged"
            migrations = root / "migrations"
            release_sql = root / "release-sql"
            staged.mkdir()
            migrations.mkdir()
            release_sql.mkdir()
            baseline = root / "baseline.sql"
            baseline.write_text("-- baseline\n")
            staged_file = staged / "009_example.sql"
            staged_file.write_text(
                "CREATE FUNCTION public.staged_probe() RETURNS boolean "
                "LANGUAGE sql AS $body$ SELECT true; $body$;\n"
            )
            migration_file = migrations / "20261215_example.sql"
            migration_file.write_text("-- current migration\n")
            release_file = release_sql / "20261216_example.sql"
            release_file.write_text(
                "CREATE FUNCTION public.release_probe() RETURNS boolean "
                "LANGUAGE sql AS $body$ SELECT true; $body$;\n"
            )
            draft_file = release_sql / "20261217_DRAFT_NOT_APPLIED.sql"
            draft_file.write_text("-- do not use as a source\n")

            sources = repository_sources(baseline, staged, migrations, release_sql)

            self.assertEqual(sources, [baseline, staged_file, migration_file, release_file])
            self.assertEqual(
                source_bodies(sources)[("public", "staged_probe")],
                [(str(staged_file), "SELECT true;")],
            )
            self.assertEqual(
                source_bodies(sources)[("public", "release_probe")],
                [(str(release_file), "SELECT true;")],
            )

    def test_extracts_dollar_quoted_function_body_and_normalizes_quoted_name(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "migration.sql"
            path.write_text(
                'CREATE OR REPLACE FUNCTION "public"."qa_probe"() '
                "RETURNS boolean LANGUAGE sql AS $body$ SELECT true; $body$;\n"
            )
            self.assertEqual(
                source_bodies([path]),
                {("public", "qa_probe"): [(str(path), "SELECT true;")]},
            )

    def test_reports_exact_formatting_only_diff_and_missing_source_without_exporting_body(self):
        secret_like_source = "SELECT 'qa-only-sentinel-value';"
        expected = {("public", "qa_probe"): [("migration.sql", secret_like_source)]}
        rows = reconcile([
            {"schema": "public", "name": "qa_probe", "source": secret_like_source},
            {"schema": "public", "name": "qa_probe", "source": "SELECT\n  'qa-only-sentinel-value';"},
            {"schema": "public", "name": "qa_probe", "source": "SELECT false;"},
            {"schema": "public", "name": "untracked", "source": "SELECT true;"},
        ], expected)
        self.assertEqual([row["status"] for row in rows], [
            "BODY_MATCH",
            "BODY_MATCH_WHITESPACE_NORMALIZED",
            "BODY_DIFFERS_FROM_REPOSITORY_SOURCE",
            "NO_REPOSITORY_BODY_SOURCE",
        ])
        string_space_rows = reconcile([
            {"schema": "public", "name": "qa_probe", "source": "SELECT 'a  b';"},
        ], {("public", "qa_probe"): [("migration.sql", "SELECT 'a b';")]})
        self.assertEqual(string_space_rows[0]["status"], "BODY_DIFFERS_FROM_REPOSITORY_SOURCE")
        self.assertNotIn("source", rows[0])
        self.assertNotIn("source", rows[1])
        self.assertNotIn("qa-only-sentinel-value", repr(rows))


if __name__ == "__main__":
    unittest.main()
