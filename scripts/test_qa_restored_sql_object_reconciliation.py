import tempfile
import unittest
from pathlib import Path

from scripts.qa_restored_sql_object_reconciliation import (
    reconcile, repository_sources, source_bodies, whitespace_folded_body,
)


class RestoredSqlObjectReconciliationTests(unittest.TestCase):
    def sources(self, sql):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "source.sql"
            path.write_text(sql)
            return source_bodies([path])

    def row(self, args="", security=False, body="SELECT true;"):
        return {"schema": "public", "name": "probe", "identity_arguments": args,
                "security_definer": security, "source": body}

    def test_sources_and_quoted_names(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in ("staged", "migrations", "release"):
                (root / name).mkdir()
            baseline = root / "baseline.sql"
            baseline.write_text("-- baseline")
            staged = root / "staged" / "one.sql"
            staged.write_text('CREATE FUNCTION "public"."probe"() RETURNS boolean LANGUAGE sql AS $$ SELECT true; $$;')
            (root / "release" / "DRAFT_NOT_APPLIED.sql").write_text("-- draft")
            self.assertEqual(repository_sources(baseline, root / "staged", root / "migrations", root / "release"), [baseline, staged])
            self.assertEqual(reconcile([self.row()], source_bodies([staged]))[0]["status"], "BODY_MATCH")

    def test_rejects_other_signature_and_security_mode(self):
        expected = self.sources("CREATE FUNCTION public.probe(x text) RETURNS boolean LANGUAGE sql SECURITY INVOKER AS $$ SELECT true; $$;")
        for row in (self.row("x integer"), self.row("x text", True)):
            self.assertEqual(reconcile([row], expected)[0]["status"], "SIGNATURE_OR_SECURITY_UNVERIFIED")
        self.assertEqual(reconcile([self.row("x text")], expected)[0]["status"], "BODY_MATCH")

    def test_rejects_body_from_next_statement(self):
        expected = self.sources("CREATE FUNCTION public.probe() RETURNS integer LANGUAGE sql RETURN 1; "
                                "CREATE FUNCTION public.other() RETURNS integer LANGUAGE sql AS $$ SELECT 2; $$;")
        self.assertNotIn(("public", "probe"), expected)
        self.assertEqual(reconcile([self.row(body="SELECT 2;")], expected)[0]["status"], "NO_REPOSITORY_BODY_SOURCE")

    def test_security_keywords_in_comments_and_body_do_not_count(self):
        expected = self.sources("CREATE FUNCTION public.probe() RETURNS text LANGUAGE sql /* SECURITY DEFINER */ AS $$ SELECT 'SECURITY DEFINER'; $$;")
        self.assertEqual(reconcile([self.row(security=True, body="SELECT 'SECURITY DEFINER';")], expected)[0]["status"], "NO_REPOSITORY_BODY_SOURCE")

    def test_missing_security_and_defaults_fail_closed(self):
        expected = self.sources("CREATE FUNCTION public.probe(x integer DEFAULT 1) RETURNS boolean LANGUAGE sql AS $$ SELECT true; $$;")
        self.assertEqual(reconcile([self.row("x integer")], expected)[0]["status"], "NO_REPOSITORY_BODY_SOURCE")
        expected = self.sources("CREATE FUNCTION public.probe() RETURNS boolean LANGUAGE sql AS $$ SELECT true; $$;")
        row = self.row()
        del row["security_definer"]
        self.assertEqual(reconcile([row], expected)[0]["status"], "SIGNATURE_OR_SECURITY_UNVERIFIED")

    def test_literals_and_boundaries_preserved(self):
        self.assertNotEqual(whitespace_folded_body("SELECT 'a  b';"), whitespace_folded_body("SELECT 'a b';"))
        self.assertNotEqual(whitespace_folded_body("SELECT $$a  b$$;"), whitespace_folded_body("SELECT $$a b$$;"))
        expected = self.sources("CREATE FUNCTION public.probe() RETURNS boolean LANGUAGE sql AS $$ SELECT true; $$;")
        self.assertEqual(reconcile([self.row(body="SELECT false;")], expected)[0]["status"], "BODY_DIFFERS_FROM_REPOSITORY_SOURCE")
        self.assertEqual(reconcile([self.row(body="SELECT\n true;")], expected)[0]["status"], "BODY_MATCH_WHITESPACE_NORMALIZED")


if __name__ == "__main__":
    unittest.main()
