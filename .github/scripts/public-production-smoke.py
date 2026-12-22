"""Read-only public KMI production smoke. No payments, login, forms or private data."""
import json
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
from xml.etree import ElementTree
import sys
import time

PRIMARY = "https://kingdommissions.international"
LEGACY = "https://kingdommissionsglobal.org"
APP = "https://app.kingdommissions.international"
Zeffy = "https://www.zeffy.com/donation-form/a-safe-haven-of-hope-housing-for-seniors-and-homeless-veterans"
REQUIRED = {"/", "/about", "/resources", "/edu", "/outreach", "/fellowship", "/ministry-areas", "/give", "/faq", "/connect", "/media", "/privacy", "/receipts"}
MAX_BYTES = 2_000_000

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.canonical = []
        self.meta = {}
        self.links = []
        self.frames = []
        self.embed = False
        self.title = ""
        self.in_title = False
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonical.append(a.get("href"))
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta[key.lower()] = a.get("content") or ""
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "iframe":
            self.frames.append(a.get("src") or a.get("data-zeffy-embed-src") or "")
        if "data-zeffy-embed" in a:
            self.embed = True
        if tag == "title":
            self.in_title = True
    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
    def handle_data(self, data):
        if self.in_title:
            self.title += data

def get(url):
    # GET only. Standard HTTPS certificate verification. Do not log response bodies.
    for attempt in range(2):
        try:
            with urlopen(Request(url, headers={"User-Agent": "KMI-public-smoke/1.0"}), timeout=10) as r:
                data = r.read(MAX_BYTES + 1)
                if r.status != 200 or len(data) > MAX_BYTES:
                    raise ValueError("HTTP status or response size")
                return r.geturl(), data.decode("utf-8"), r.headers
        except Exception:
            if attempt:
                raise
            time.sleep(1)

def require(value, message):
    if not value:
        raise ValueError(message)

def check_page(path, origin=PRIMARY):
    final, body, headers = get(origin + path)
    page = Page(body)
    expected = PRIMARY + path
    require(final == origin + path or final == expected, "unexpected redirect")
    require(page.canonical == [expected], "canonical mismatch")
    require(page.title.strip() and page.meta.get("description", "").strip(), "missing title or description")
    require(page.meta.get("og:title", "").strip() and page.meta.get("og:url") == expected, "social metadata mismatch")
    require("noindex" not in (page.meta.get("robots", "") + headers.get("X-Robots-Tag", "")).lower(), "public page noindexed")
    if path == "/give":
        links = [urljoin(final, a) for a in page.links]
        require(Zeffy in links and page.embed, "missing Zeffy direct or embedded donation path")
        require(any("https://www.zeffy.com/embed/thermometer/" in x for x in page.frames), "missing Zeffy goal")
        require(not any((urlparse(x).hostname or "").lower().endswith(("givebutter.com", "zellepay.com")) for x in links), "retired checkout linked")
        require(any(urlparse(x).path == "/receipts" for x in links), "missing receipt help link")

def sitemap():
    final, body, _ = get(PRIMARY + "/sitemap.xml")
    require(final == PRIMARY + "/sitemap.xml", "sitemap redirect")
    root = ElementTree.fromstring(body)
    urls = [x.text or "" for x in root.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    require(0 < len(urls) <= 100 and len(urls) == len(set(urls)), "invalid sitemap size or duplicates")
    require(all(urlparse(x).scheme == "https" and urlparse(x).netloc == urlparse(PRIMARY).netloc for x in urls), "unexpected sitemap origin")
    require(REQUIRED.issubset({urlparse(x).path for x in urls}), "missing required sitemap URL")
    _, robots, _ = get(PRIMARY + "/robots.txt")
    require("Sitemap: " + PRIMARY + "/sitemap.xml" in robots, "robots sitemap mismatch")
    return sorted({urlparse(x).path for x in urls})

def app_health():
    final, body, _ = get(APP + "/api/cpanel/status")
    d = json.loads(body)
    require(final == APP + "/api/cpanel/status" and d.get("ok") is True and d.get("worker_target") == "app-for-kmi", "wrong app runtime")
    require(d.get("database_configured") is True and d.get("email_delivery_configured") is True and d.get("auth_mode") == "email_verification", "app readiness failure")
    final, body, headers = get(APP + "/staff")
    page = Page(body)
    require(final.startswith(APP + "/") and "noindex" in (page.meta.get("robots", "") + headers.get("X-Robots-Tag", "")).lower(), "staff index protection missing")

class NoAccessRedirect(HTTPRedirectHandler):
    """An access check must see the original response, not a redirected login."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def require_anonymous_denied(url):
    # Never follow redirects, send credentials, or read a potentially private body.
    opener = build_opener(NoAccessRedirect())
    request = Request(url, headers={"User-Agent": "KMI-public-smoke/1.0"}, method="GET")
    try:
        with opener.open(request, timeout=10) as response:
            status = response.status
    except HTTPError as error:
        status = error.code
        error.close()
    require(status == 401, "expected HTTP 401 from protected staff API")

def app_access_boundaries():
    failures = []
    for host in (APP, "https://app.kingdommissionsglobal.org"):
        for path in ("/api/cpanel/session", "/api/cpanel/summary",
                     "/api/cpanel/intakes", "/api/cpanel/crm"):
            try:
                require_anonymous_denied(host + path)
                print("PASS anonymous denial", host + path)
            except Exception:
                # Never print server content, exception URLs, or response headers.
                print("FAIL anonymous denial", host + path)
                failures.append(host + path)
    require(not failures, "expected HTTP 401 from all eight protected staff API routes")

def main():
    failed = []
    def run(label, fn):
        try:
            result = fn()
            print("PASS", label)
            return result
        except Exception as e:
            # Report only fixed assertion messages or exception types, never bodies.
            print("FAIL", label, str(e) if type(e) is ValueError else type(e).__name__)
            failed.append(label)
            return None
    paths = run("primary sitemap and robots", sitemap) or sorted(REQUIRED)
    for path in paths:
        run("public " + path, lambda path=path: check_page(path))
    run("legacy donation compatibility", lambda: check_page("/give", LEGACY))
    run("app runtime and staff noindex", app_health)
    run("both app hostnames deny anonymous staff API access", app_access_boundaries)
    if failed:
        sys.exit(1)

if __name__ == "__main__":
    main()
