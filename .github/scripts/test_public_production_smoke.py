"""Isolated regression tests for the read-only production access monitor."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch, MagicMock
from urllib.error import HTTPError

spec = importlib.util.spec_from_file_location("smoke", Path(__file__).with_name("public-production-smoke.py"))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

class AccessBoundaryTests(unittest.TestCase):
    def test_monitor_covers_both_app_hosts_and_four_protected_routes(self):
        with patch.object(smoke, "require_anonymous_denied") as probe:
            smoke.app_access_boundaries()
        expected = {host + path for host in (
            "https://app.kingdommissions.international",
            "https://app.kingdommissionsglobal.org",
        ) for path in (
            "/api/cpanel/session", "/api/cpanel/summary",
            "/api/cpanel/intakes", "/api/cpanel/crm",
        )}
        self.assertEqual({c.args[0] for c in probe.call_args_list}, expected)
        self.assertEqual(probe.call_count, 8)

    def test_401_is_accepted_without_reading_body(self):
        opener = MagicMock()
        response = HTTPError("https://example.invalid/private", 401, "Unauthorized", {}, None)
        with patch.object(response, "read") as read, patch.object(smoke, "build_opener", return_value=opener):
            opener.open.side_effect = response
            smoke.require_anonymous_denied("https://example.invalid/private")
            read.assert_not_called()
        request = opener.open.call_args.args[0]
        self.assertEqual(request.get_method(), "GET")
        self.assertIsNone(request.get_header("Authorization"))

    def test_success_is_a_failure_and_body_is_never_read(self):
        opener = MagicMock()
        response = opener.open.return_value.__enter__.return_value
        response.status = 200
        with patch.object(smoke, "build_opener", return_value=opener):
            with self.assertRaisesRegex(ValueError, "expected HTTP 401"):
                smoke.require_anonymous_denied("https://example.invalid/private")
        response.read.assert_not_called()

    def test_other_http_statuses_fail_closed(self):
        for status in (302, 403, 404, 429, 500):
            with self.subTest(status=status), patch.object(smoke, "build_opener") as build:
                build.return_value.open.side_effect = HTTPError("https://example.invalid/private", status, "Unexpected", {}, None)
                with self.assertRaisesRegex(ValueError, "expected HTTP 401"):
                    smoke.require_anonymous_denied("https://example.invalid/private")

    def test_redirects_are_never_followed(self):
        handler = smoke.NoAccessRedirect()
        self.assertIsNone(handler.redirect_request(None, None, 302, "Found", {}, "https://example.invalid/elsewhere"))

if __name__ == "__main__":
    unittest.main()
