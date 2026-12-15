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
            staged.mkdir()
            migrations.mkdir()
            baseline = root / "baseline.sql"
            baseline.write_text("-- baseline\n")
            staged_file = staged / "009_example.sql"
            staged_file.write_text(
                "CREATE FUNCTION public.staged_probe() RETURNS boolean "
                "LANGUAGE sql AS $body$ SELECT true; $body$;\n"
            )
            migration_file = migrations / "20261215_example.sql"
            migration_file.write_text("-- current migration\n")

            sources = repository_sources(baseline, staged, migrations)

            self.assertEqual(sources, [baseline, staged_file, migration_file])
            self.assertEqual(
                source_bodies(sources)[("public", "staged_probe")],
                [(str(staged_file), "SELECT true;")],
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

    def test_reports_body_match_diff_and_missing_source_without_exporting_body(self):
        secret_like_source = "SELECT 'qa-only-sentinel-value';"
        expected = {("public", "qa_probe"): [("migration.sql", secret_like_source)]}
        rows = reconcile([
            {"schema": "public", "name": "qa_probe", "source": secret_like_source},
            {"schema": "public", "name": "qa_probe", "source": "SELECT false;"},
            {"schema": "public", "name": "untracked", "source": "SELECT true;"},
        ], expected)
        self.assertEqual([row["status"] for row in rows], [
            "BODY_MATCH",
            "BODY_DIFFERS_FROM_REPOSITORY_SOURCE",
            "NO_REPOSITORY_BODY_SOURCE",
        ])
        self.assertNotIn("source", rows[0])
        self.assertNotIn("qa-only-sentinel-value", repr(rows))


if __name__ == "__main__":
    unittest.main()
