import importlib.util
import tempfile
import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
spec = importlib.util.spec_from_file_location("ledger", Path(__file__).with_name("qa-compare-migration-ledger.py"))
ledger = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ledger)


class LedgerTests(unittest.TestCase):
    def test_names_do_not_prove_sql(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            (path / "123_probe.sql").write_text("SELECT 1;")
            entry = {"version": "456", "name": "probe", "statements": ["SELECT 2"]}
            self.assertEqual(ledger.compare([entry], path)[0]["status"], "SQL_TEXT_DIFFERS")
            entry["statements"] = ["SELECT 1"]
            self.assertEqual(ledger.compare([entry], path)[0]["status"], "SQL_TEXT_MATCH")
            entry["statements"] = None
            self.assertEqual(ledger.compare([entry], path)[0]["status"], "NO_STORED_SQL")
            self.assertEqual(ledger.compare([entry, entry], path)[0]["status"], "AMBIGUOUS_NAME")

    def test_literals_remain_distinct(self):
        self.assertNotEqual(ledger.normalized("SELECT 'a  b';"), ledger.normalized("SELECT 'a b';"))


if __name__ == "__main__":
    unittest.main()
