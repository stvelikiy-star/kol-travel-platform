import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
spec = importlib.util.spec_from_file_location("replay", Path(__file__).with_name("qa-replay-restored-migrations.py"))
replay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(replay)


class ReplayTests(unittest.TestCase):
    def test_transaction_wrappers_are_replaced_and_body_preserved(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d)
            (path / "123_probe.sql").write_text("-- wrapper\nBEGIN; CREATE FUNCTION public.f() RETURNS text LANGUAGE sql AS $$ SELECT 'COMMIT;'; $$; COMMIT;")
            sql = replay.prepare(path)
            self.assertEqual(sql.count("\nBEGIN;"), 1)
            self.assertEqual(sql.count("\nROLLBACK;"), 1)
            self.assertIn("SELECT 'COMMIT;'", sql)

    def test_rejects_psql_commands_and_rollback(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d)
            f = path / "123_probe.sql"
            for sql in ("ROLLBACK;", "\\connect remote\nSELECT 1;"):
                f.write_text(sql)
                with self.assertRaises(ValueError):
                    replay.prepare(path)


if __name__ == "__main__":
    unittest.main()
