import tempfile
import unittest
from pathlib import Path

from scripts.qa_restored_sql_object_reconciliation import reconcile, source_bodies


class RestoredSqlObjectReconciliationTests(unittest.TestCase):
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
