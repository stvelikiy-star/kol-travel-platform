import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("catalog", Path(__file__).with_name("qa-compare-catalog-fingerprints.py"))
catalog = importlib.util.module_from_spec(spec)
spec.loader.exec_module(catalog)


class CatalogTests(unittest.TestCase):
    def test_definition_privilege_and_missing_are_distinct(self):
        item = {"kind": "function", "schema": "public", "name": "f", "identity": "x uuid",
                "hash": "a", "flags": {"anon": False}}
        def status(other):
            return catalog.compare({"objects": [item]}, {"objects": [other]})[0]["status"]
        self.assertEqual(status(item), "MATCH")
        self.assertEqual(status({**item, "hash": "b"}), "DEFINITION_DIFFERS")
        self.assertEqual(status({**item, "flags": {"anon": True}}), "PRIVILEGES_OR_STATE_DIFFER")
        self.assertEqual({r["status"] for r in catalog.compare({"objects": [item]}, {"objects": [{**item, "identity": "x text"}]})},
                         {"MISSING_RESTORED", "RESTORED_ONLY"})

    def test_empty_and_duplicate_rejected(self):
        with self.assertRaises(ValueError):
            catalog.indexed({"objects": []})
        item = {"kind": "index", "schema": "public", "name": "t", "identity": "i"}
        with self.assertRaises(ValueError):
            catalog.indexed({"objects": [item, item]})


if __name__ == "__main__":
    unittest.main()
