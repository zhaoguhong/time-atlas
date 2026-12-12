"""Run with python3 -B scripts/test_collect_references.py. All fixtures are temporary."""
import contextlib
import errno
import gzip
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
import urllib.error
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("collector", Path(__file__).with_name("collect-references.py"))
collector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(collector)


class OfflineRefreshTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        root = Path(directory.name)
        self.enterContext(patch.multiple(collector, ROOT=root, RAW=root / "raw",
                                         INDEX=root / "index.json", HISTORY=root / "history.jsonl"))
        collector.RAW.mkdir()
        collector.HISTORY.write_text('{"action":"fetch"}\n')
        self.enterContext(patch("urllib.request.urlopen", side_effect=AssertionError("offline only")))
        self.enterContext(patch.dict(os.environ, {"PATH": "", "TIME_ATLAS_PDFTOTEXT": ""}))

    def fixture(self, data, text=b"old", media="text/html"):
        self.raw = collector.RAW / "source.html"
        self.plain = collector.RAW / "source.txt"
        self.raw.write_bytes(data)
        self.plain.write_bytes(text)
        self.entry = {
            "url": "https://example.org/selected", "retrievedAt": "2025-01-01T00:00:00Z",
            "rawPath": "raw/source.html", "textPath": "raw/source.txt", "contentType": media,
            "sha256": hashlib.sha256(data).hexdigest(), "textSha256": hashlib.sha256(text).hexdigest(),
        }
        collector.INDEX.write_text(json.dumps({"sources": [self.entry, {"url": "untouched"}]}))
        (collector.ROOT / "selected.json").write_text(json.dumps({"sources": [{"url": self.entry["url"]}]}))

    def refresh(self):
        with patch.object(sys, "argv", ["collector", "--refresh-text", "selected.json"]):
            with contextlib.redirect_stdout(io.StringIO()):
                collector.main()
        entries = json.loads(collector.INDEX.read_text())["sources"]
        self.assertEqual(entries[1], {"url": "untouched"})
        return entries[0]

    def assert_failure(self, message):
        original = [file.read_bytes() for file in (self.raw, self.plain, collector.INDEX)]
        with self.assertRaises(SystemExit) as error:
            self.refresh()
        self.assertEqual(error.exception.code, 1)
        self.assertEqual(original, [file.read_bytes() for file in (self.raw, self.plain, collector.INDEX)])
        record = json.loads(collector.HISTORY.read_text().splitlines()[-1])
        self.assertEqual(record["action"], "refresh-text-failed")
        self.assertIn(message, record["error"])

    def test_compressed_big5_keeps_original_snapshots_and_is_idempotent(self):
        data = gzip.compress('<meta content="text/html; charset=Big5"><p>山河紀</p>'.encode("big5"))
        self.fixture(data)
        updated = self.refresh()
        self.assertEqual(self.raw.read_bytes(), data)
        self.assertEqual(self.plain.read_bytes(), b"old")
        self.assertEqual(updated["retrievedAt"], self.entry["retrievedAt"])
        self.assertEqual((collector.ROOT / updated["textPath"]).read_text(), "山河紀")
        self.assertEqual(updated["textSha256"], hashlib.sha256("山河紀".encode()).hexdigest())
        self.assertEqual(self.refresh(), updated)
        initial, journal = map(json.loads, collector.HISTORY.read_text().splitlines())
        self.assertEqual(initial, {"action": "fetch"})
        self.assertEqual(journal["action"], "refresh-text")
        for key in ("textPath", "textSha256"):
            self.assertEqual(journal[key], updated[key])
            self.assertEqual(journal["previousT" + key[1:]], self.entry[key])

    def test_legacy_meta_and_bom(self):
        for name in ("GBK", "GB2312", "utf-8-sig"):
            with self.subTest(name=name):
                label = "big5" if name == "utf-8-sig" else name
                html = f"<meta charset='{label}'><p>图志</p><script>hide</script>"
                self.assertEqual(collector.extract_text(html.encode(name), "text/html")[0], "图志")

    def test_both_hashes_checked_before_extraction(self):
        for field in ("raw", "plain"):
            with self.subTest(field=field), patch.object(collector, "extract_text") as extract:
                self.fixture(b"<p>example</p>")
                getattr(self, field).write_bytes(b"changed")
                self.assert_failure("SHA256 mismatch")
                extract.assert_not_called()

    def test_octet_stream_pdf_and_failed_tools(self):
        self.fixture(b"%PDF-1.6\n", collector.PDF_PLACEHOLDER.encode(), "application/octet-stream")
        self.assert_failure("No PDF extractor")
        tool = collector.ROOT / "fallback"
        os.environ["TIME_ATLAS_PDFTOTEXT"] = str(tool)
        tool.write_text('#!/bin/sh\nprintf "\\f\\n" > "$3"\n')
        tool.chmod(0o700)
        self.assert_failure("no text")
        tool.write_text('#!/bin/sh\n[ "$1" = -layout ] && [ -s "$2" ] || exit 2\nprintf "Page 1" > "$3"\n')
        updated = self.refresh()
        self.assertEqual((collector.ROOT / updated["textPath"]).read_text(), "Page 1")
        self.assertEqual(self.plain.read_text(), collector.PDF_PLACEHOLDER)

    def test_corrupt_gzip(self):
        self.fixture(b"\x1f\x8b")
        self.assert_failure("Compressed file")

    def test_replacement_threshold_and_improvement(self):
        html = b"<meta charset=big5>" + b"a" * 300 + b"\x81"
        self.fixture(html)
        self.assert_failure("Unsafe replacement rate")
        self.fixture(b"<meta charset=GBK>xx\xff", b"\xff\xff")
        self.assert_failure("Unsafe replacement rate")
        self.fixture(html, b"\xff\xff")
        self.assertEqual(self.refresh()["textReplacementCount"], 1)

    def test_failed_tool_leaves_no_absolute_paths(self):
        self.fixture(b"%PDF-1.6")
        tool = collector.ROOT / "broken"
        os.environ["TIME_ATLAS_PDFTOTEXT"] = str(tool)
        tool.write_text('#!/bin/sh\necho "$2" >&2\nexit 1\n')
        tool.chmod(0o700)
        self.assert_failure("CalledProcessError")
        self.assertNotIn(str(collector.ROOT), collector.HISTORY.read_text())

    def test_public_fetch_failures_keep_causes_without_exception_details(self):
        source = {"url": "https://example.org/article?oldid=123"}
        private = str(collector.ROOT / "private-file")
        signed = "https://example.org/download?sig=temporary-value"
        cases = [
            (PermissionError(errno.EACCES, signed, private), "PermissionError (EACCES)"),
            (urllib.error.URLError(signed), "Network request failed"),
            (urllib.error.URLError(TimeoutError(signed)), "timed out"),
            (ValueError(private), "ValueError"),
            (urllib.error.HTTPError(signed, 403, f"{private}\n{signed}", {}, io.BytesIO(b"denied")),
             "HTTP Error 403: Forbidden"),
        ]
        for error, expected in cases:
            with self.subTest(error=type(error).__name__), patch("urllib.request.urlopen", side_effect=error):
                entry = collector.collect(source, {}, attempts=1)
                collector.save_index({source["url"]: entry})
                journal = json.loads(collector.HISTORY.read_text().splitlines()[-1])
                self.assertEqual(journal["action"], "fetch-failed")
                self.assertEqual(journal["url"], source["url"])
                self.assertIn(expected, journal["error"])
                self.assertEqual(entry["error"], journal["error"])
                for path in (collector.INDEX, collector.HISTORY):
                    self.assertNotIn(private, path.read_text())
                    self.assertNotIn("temporary-value", path.read_text())
        self.assertEqual(entry["status"], 403)
        self.assertEqual((collector.ROOT / entry["failureRawPath"]).read_bytes(), b"denied")

    def test_refresh_never_publishes_untrusted_extractor_messages(self):
        self.fixture(b"<p>example</p>")
        with patch.object(collector, "extract_text", side_effect=LookupError(str(collector.ROOT))):
            self.assert_failure("LookupError")
        self.assertNotIn(str(collector.ROOT), collector.HISTORY.read_text())

    def test_signed_redirects_and_manifest_credentials(self):
        base = "https://example.org/article"
        ordinary = base + "?title=History&oldid=123#chapter"
        self.assertEqual(collector.public_resolved_url(ordinary), ordinary)
        for url in [base + "?X-Amz-Credential=temporary-value", base + "#access_token=temporary-value",
                    base + "?code=temporary-value&state=private", "https://user:temporary-value@example.org/article"]:
            with self.subTest(url=url):
                self.assertEqual(collector.public_resolved_url(url), base)
                (collector.ROOT / "selected.json").write_text(json.dumps({"sources": [{"url": url}]}))
                stderr = io.StringIO()
                with patch.object(sys, "argv", ["collector", "selected.json"]), contextlib.redirect_stderr(stderr):
                    with self.assertRaises(SystemExit) as caught:
                        collector.main()
                self.assertEqual(caught.exception.code, 2)
                self.assertNotIn("temporary-value", stderr.getvalue())
                self.assertFalse(collector.INDEX.exists())
                self.assertEqual(collector.HISTORY.read_text(), '{"action":"fetch"}\n')


if __name__ == "__main__":
    unittest.main()
