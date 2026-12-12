"""Keep reference responses, text, timestamps and hashes locally; never publish article bodies."""
import argparse
import errno
import fcntl
import gzip
import os
import tempfile
import zlib
import concurrent.futures
import datetime as dt
import hashlib
import http.client
import json
import re
from html.parser import HTMLParser
from pathlib import Path
import time
import subprocess
import shutil
import threading
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw/research"
INDEX = ROOT / "data/research/fetches.json"
HISTORY = ROOT / "data/research/fetch-history.jsonl"
HISTORY_LOCK = threading.Lock()


def record_request(entry):
    with HISTORY_LOCK, HISTORY.open("a", encoding="utf-8") as journal:
        journal.write(json.dumps(entry, ensure_ascii=False) + "\n")


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        if tag in ("p", "div", "br", "h1", "h2", "h3", "li"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()


def public_resolved_url(url):
    parts = urllib.parse.urlsplit(url)
    keys = {key.casefold().replace("-", "_") for query in (parts.query, parts.fragment)
            for key, _ in urllib.parse.parse_qsl(query, keep_blank_values=True)}
    signed = keys.intersection({"signature", "sig", "token", "access_token", "api_key", "apikey",
                                "key_pair_id", "x_amz_signature", "x_goog_signature", "x_amz_credential",
                                "x_goog_credential", "x_amz_security_token", "id_token", "refresh_token",
                                "client_secret", "password"}) or ("code" in keys and "state" in keys)
    if signed or parts.username is not None:
        return urllib.parse.urlunsplit((parts.scheme, parts.netloc.rsplit("@", 1)[-1], parts.path, "", ""))
    return url


def read_response(response, deadline):
    # urllib's timeout is per socket operation. A slowly streamed body can
    # keep a single read() alive indefinitely.
    expected = getattr(response, "length", None)
    chunks = bytearray()
    while time.monotonic() < deadline:
        try:
            chunk = response.read1(65536)
        except http.client.IncompleteRead as error:
            raise http.client.IncompleteRead(bytes(chunks) + error.partial, error.expected) from error
        if not chunk:
            if expected is not None and len(chunks) < expected:
                raise http.client.IncompleteRead(bytes(chunks), expected - len(chunks))
            if time.monotonic() < deadline:
                return bytes(chunks)
            break
        chunks.extend(chunk)
    raise TimeoutError("Reference response exceeded the request timeout")


PDF_PLACEHOLDER = "Original PDF preserved."


class ReferenceValidationError(ValueError):
    """Only locally authored messages with public metadata may use this exception."""


class PDFTextUnavailable(ReferenceValidationError):
    pass


def public_error(error):
    # The journal and index are public. A server's reason phrase, an exception
    # message or a filename can contain credentials or private machine paths.
    if isinstance(error, ReferenceValidationError):
        return str(error)
    if isinstance(error, urllib.error.HTTPError):
        return f"HTTP Error {error.code}: {http.client.responses.get(error.code, 'Unknown status')}"
    if isinstance(error, urllib.error.URLError):
        reason = error.reason
        return "Network request failed" + (f" ({public_error(reason)})" if isinstance(reason, OSError) else "")
    if isinstance(error, TimeoutError):
        return "Reference request timed out"
    if isinstance(error, (gzip.BadGzipFile, EOFError, zlib.error)):
        return "Compressed file is invalid or incomplete"
    if isinstance(error, OSError) and error.errno in errno.errorcode:
        return f"{type(error).__name__} ({errno.errorcode[error.errno]})"
    return type(error).__name__


def pdf_text(data):
    tool = shutil.which("pdftotext") or shutil.which(os.environ.get("TIME_ATLAS_PDFTOTEXT", ""))
    if not tool:
        raise PDFTextUnavailable("No PDF extractor. Install pdftotext or set TIME_ATLAS_PDFTOTEXT.")
    with tempfile.TemporaryDirectory() as directory:
        source = Path(directory) / "source.pdf"
        target = Path(directory) / "text.txt"
        source.write_bytes(data)
        try:
            subprocess.run([tool, "-layout", str(source), str(target)], check=True, timeout=120,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            text = target.read_text(encoding="utf-8-sig") if target.exists() else ""
        except (OSError, subprocess.SubprocessError, UnicodeError) as exc:
            raise PDFTextUnavailable(f"PDF extraction failed: {type(exc).__name__}") from exc
        if not text.strip() or text.lstrip().startswith(PDF_PLACEHOLDER):
            raise PDFTextUnavailable("PDF extractor returned no text. The pages may require OCR.")
        return text


def extract_text(raw, content_type, charset=None):
    data = gzip.decompress(raw) if raw.startswith(b"\x1f\x8b") else raw
    if b"%PDF-" in data[:1024] or content_type.split(";")[0].strip().lower() == "application/pdf":
        return pdf_text(data), None, True

    declaration = re.search(rb"""<meta\b[^>]*?\bcharset\s*=\s*["']?\s*([\w.-]+)""", data[:16384], re.I)
    encoding = (declaration.group(1).decode("ascii") if declaration else charset or "utf-8").lower()
    if data.startswith(b"\xef\xbb\xbf"):
        encoding = "utf-8-sig"
    elif encoding in ("gbk", "gb2312", "gb_2312-80", "x-gbk"):
        encoding = "gb18030"
    elif encoding in ("big5", "big-5"):
        encoding = "cp950"
    decoded = data.decode(encoding, errors="replace")
    parser = TextExtractor()
    parser.feed(decoded)
    parser.close()
    text = "\n".join(line.strip() for line in "".join(parser.parts).splitlines() if line.strip())
    revision = re.search(r'oldid[=\\\"]+(\d+)', decoded)
    return text, int(revision.group(1)) if revision else None, False


def checked_bytes(entry, path_key, hash_key):
    path = (ROOT / entry[path_key]).resolve()
    if not path.is_relative_to(RAW.resolve()):
        raise ReferenceValidationError(f"Unexpected cache path: {path_key}")
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != entry[hash_key]:
        raise ReferenceValidationError(f"SHA256 mismatch: {path_key}")
    return data


def save_index(output):
    content = {"updatedAt": now(), "sources": sorted(output.values(), key=lambda s: s["url"])}
    staging = INDEX.with_suffix(".json.tmp")
    staging.write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    staging.replace(INDEX)


def refresh_text(sources, previous):
    """Offline only. The manifest selects URLs, never cache filenames or expected hashes."""
    failures = 0
    output = dict(previous)
    for url in dict.fromkeys(source["url"] for source in sources):
        old = previous.get(url, {})
        history = {"url": url, "retrievedAt": old.get("retrievedAt"),
                   "rawPath": old.get("rawPath"), "sha256": old.get("sha256"),
                   "previousTextPath": old.get("textPath"), "previousTextSha256": old.get("textSha256")}
        try:
            raw = checked_bytes(old, "rawPath", "sha256")
            previous_text = checked_bytes(old, "textPath", "textSha256").decode("utf-8", errors="replace")
            text, _, _ = extract_text(raw, old.get("contentType") or "")
            if not text.strip():
                raise ReferenceValidationError("No readable text extracted")
            data = text.encode("utf-8")
            digest = hashlib.sha256(data).hexdigest()
            if digest == old["textSha256"]:
                print("UNCHANGED", url, flush=True)
                continue
            replacements = text.count("\ufffd")
            previous_count = previous_text.count("\ufffd")
            if replacements:
                ratio = replacements / len(text)
                if ratio > 0.005 or ratio >= previous_count / max(1, len(previous_text)):
                    raise ReferenceValidationError(f"Unsafe replacement rate: {replacements}/{len(text)}")
            target = RAW / f"{Path(old['rawPath']).stem}-text-{digest[:16]}.txt"
            if target.exists():
                if target.read_bytes() != data:
                    raise ReferenceValidationError("Existing text snapshot differs from expected content")
            else:
                with tempfile.TemporaryDirectory(dir=RAW) as directory:
                    staged = Path(directory) / "text.txt"
                    staged.write_bytes(data)
                    os.link(staged, target)
            fields = {"textPath": str(target.relative_to(ROOT)), "textSha256": digest,
                      "textRefreshedAt": now(), "textReplacementCount": replacements}
            history["previousTextReplacementCount"] = previous_count
            record_request({"action": "refresh-text", **history, **fields})
            output[url] = {**old, **fields}
            print("REFRESHED", url, f"replacements={replacements}", flush=True)
        except (OSError, ValueError, LookupError, EOFError, zlib.error) as error:
            failures += 1
            message = public_error(error)
            record_request({"action": "refresh-text-failed", **history,
                            "attemptedAt": now(), "error": message})
            print("FAILED", url, message, flush=True)
    if output != previous:
        save_index(output)
    if failures:
        raise SystemExit(1)


def collect(source, previous, attempts=3, timeout=35):
    url = source["url"]
    key = hashlib.sha256(url.encode()).hexdigest()[:24]
    old = previous.get(url)
    path = ROOT / old['rawPath'] if old and old.get('rawPath') else RAW / f"{key}.html"
    if old and path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == old.get("sha256"):
        text_path = ROOT / old['textPath'] if old.get('textPath') else path.with_suffix('.txt')
        revision_match = re.search(rb'oldid=(\d+)', path.read_bytes())
        checked_at = now()
        record_request({"action": "cache-check", "url": url, "checkedAt": checked_at,
                        "retrievedAt": old.get("retrievedAt"), "sha256": old["sha256"]})
        return {**old, "references": source.get("references", []), "lastCacheCheckAt": checked_at,
                "revisionId": int(revision_match.group(1)) if revision_match else old.get('revisionId'),
                "textSha256": hashlib.sha256(text_path.read_bytes()).hexdigest() if text_path.exists() else None}
    encoded = urllib.parse.quote(url, safe=":/?&=%#@+;")
    for attempt in range(attempts):
        started_at = now()
        deadline = time.monotonic() + timeout
        try:
            request = urllib.request.Request(encoded, headers={"User-Agent": "TimeAtlas/0.1 (local educational reference audit)"})
            with urllib.request.urlopen(request, timeout=timeout) as response:
                charset = response.headers.get_content_charset() or "utf-8"
                content_type = response.headers.get_content_type()
                resolved = public_resolved_url(response.url)
                status = response.status
                data = read_response(response, deadline)
            try:
                text, revision, is_pdf = extract_text(data, content_type, charset)
            except PDFTextUnavailable as error:
                text, revision, is_pdf = f"{PDF_PLACEHOLDER} {error}\n", None, True
            if is_pdf:
                path = path.with_suffix('.pdf')
            path.write_bytes(data)
            plain = path.with_suffix(".txt")
            plain.write_text(text, encoding="utf-8")
            retrieved_at = now()
            record_request({"action": "fetch", "url": url, "startedAt": started_at,
                            "retrievedAt": retrieved_at, "attempt": attempt + 1,
                            "resolvedUrl": resolved, "status": status,
                            "rawPath": str(path.relative_to(ROOT)), "sha256": hashlib.sha256(data).hexdigest()})
            return {"url": url, "resolvedUrl": resolved, "title": source.get("title"), "retrievedAt": retrieved_at, "status": status,
                    "rawPath": str(path.relative_to(ROOT)), "textPath": str(plain.relative_to(ROOT)),
                    "sha256": hashlib.sha256(data).hexdigest(), "textSha256": hashlib.sha256(plain.read_bytes()).hexdigest(), "bytes": len(data), "contentType": content_type, "revisionId": revision, "references": source.get("references", []),
                    "usage": "Local verification only; website contains project-authored summaries and links."}
        except (urllib.error.URLError, TimeoutError, OSError, http.client.HTTPException,
                ValueError, LookupError, EOFError, zlib.error) as error:
            attempted_at = now()
            failure = {"error": public_error(error)}
            if isinstance(error, http.client.IncompleteRead) and error.partial:
                partial_hash = hashlib.sha256(error.partial).hexdigest()
                partial_path = RAW / f"{key}-incomplete-{partial_hash[:12]}.bin"
                partial_path.write_bytes(error.partial)
                failure.update({"partialRawPath": str(partial_path.relative_to(ROOT)),
                                "partialSha256": partial_hash,
                                "partialBytes": len(error.partial)})
            if isinstance(error, urllib.error.HTTPError):
                failure["status"] = error.code
                try:
                    body = read_response(error, deadline)
                    if body:
                        body_hash = hashlib.sha256(body).hexdigest()
                        failure_path = RAW / f"{key}-error-{error.code}-{body_hash[:12]}.html"
                        failure_path.write_bytes(body)
                        failure.update({"failureRawPath": str(failure_path.relative_to(ROOT)),
                                        "failureSha256": body_hash})
                except (OSError, http.client.HTTPException):
                    pass
            record_request({"action": "fetch-failed", "url": url, "startedAt": started_at,
                            "attemptedAt": attempted_at, "attempt": attempt + 1, **failure})
            if attempt == attempts - 1:
                return {"url": url, "title": source.get("title"), "attemptedAt": attempted_at, **failure,
                        "references": source.get("references", [])}
            time.sleep(2 * (attempt + 1))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", nargs="?", default="data/research/references.json")
    parser.add_argument("--refresh-text", action="store_true",
                        help="Only re-extract verified local responses selected by the manifest. No requests.")
    parser.add_argument("--attempts", type=int, choices=range(1, 4), default=3,
                        help="Maximum attempts per new request; every failure is retained.")
    parser.add_argument("--timeout", type=int, default=35,
                        help="Network timeout in seconds (2-120); does not change cache verification.")
    args = parser.parse_args()
    if not 2 <= args.timeout <= 120:
        parser.error("--timeout must be between 2 and 120 seconds")
    sources = json.loads((ROOT / args.manifest).read_text())["sources"]
    if any(public_resolved_url(source["url"]) != source["url"] for source in sources):
        parser.error("Use stable public reference URLs without credentials or temporary signatures.")
    RAW.mkdir(parents=True, exist_ok=True)
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    old = json.loads(INDEX.read_text()) if INDEX.exists() else {"sources": []}
    previous = {source["url"]: source for source in old["sources"]}
    if args.refresh_text:
        return refresh_text(sources, previous)
    output = dict(previous)
    # Modest concurrency. Every response is retained, including redirects and failures.
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        futures = [executor.submit(collect, source, previous, args.attempts, args.timeout) for source in sources]
        for future in concurrent.futures.as_completed(futures):
            source = future.result()
            output[source["url"]] = source
            save_index(output)
            print(("FAILED " if "error" in source else "SAVED ") + source["url"], flush=True)


if __name__ == "__main__":
    # A second collector must not overwrite a newer index with an old snapshot.
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    with (INDEX.parent / ".fetch.lock").open("w") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit("Another reference collection is running. Wait for it to finish.")
        main()
