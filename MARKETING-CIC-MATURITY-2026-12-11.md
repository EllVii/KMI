# Marketing, CIC and production-maturity assembly — 2026-12-11

Scope: public KMI website only. Source baseline e6b86961014e50e976aa670f771445fd8b783918. Active Cloudflare custom domains map the public site to kmi, CRM to kmi-crm and app to app-for-kmi. Existing legacy domains and email addresses remain compatibility infrastructure; no protected-system changes.

## Findings and bounded corrections
- Homepage structured data was generated only by browser JS. Include the same public Organization/WebSite/WebPage/Breadcrumb graph in initial HTML using the existing script id so the runtime updates, rather than duplicates, it. Public facts only; no new tax, credential or service claims.
- Receipts is in the public sitemap and static HTML permits indexing, but shared seoPages had no receipts entry; fallback set noindex. Explicit metadata entry preserves the intended public informational page. The network-only service-worker boundary stays unchanged; add a regression assertion for receipts.
- CIC: link the existing Connect instruction, clarify assistance review/availability and emergency limitation, and distinguish Zeffy access/receipt guidance from an unreleased KMI donor login. Preserve all href targets, forms and giving providers. Update homepage lastmod for the actual revision.

## Dependencies and blast radius
Homepage markup, shared SEO metadata, sitemap and source-level tests only. No login, tokens, cookies, D1, API, Turnstile, webhooks, route configuration, payment code, service-worker implementation or application/CRM repository change. Revert this candidate commit if needed; no data migration.

## Acceptance still held
Targeted source checks/CI are permitted during assembly. Formal integrated testing waits for approved assembly completion. Verify static and rendered schema parity, index directives, all 13 sitemap destinations, public navigation, desktop/mobile/PWA, accessibility, performance, assistance/volunteer/partner/giving/receipt journeys, privacy-preserving analytics, unchanged staff sign-in and rollback. Obtain independent signed evidence before release. The Digital360 production repair and verifier gates are not enabled. Do not claim production publication or a passed integrated test from this document.

## Organic marketing opportunities
Build on existing Las Vegas entity disambiguation, direct-answer FAQ, ministry media page and housing campaign. Use intent-based and local discovery, verified program availability and referral distinctions, dated consented impact stories, third-party partner references and aggregate non-sensitive conversion metrics. No paid advertising. Preserve legacy email senders and compatibility hosts until migration acceptance.

## Focused low-score follow-up
The first candidate PR CI completed successfully. This follow-up keeps inquiry feedback outside the hidden form so unavailable states can be announced; distinguishes assistance intake from optional general inquiry and preserves email fallback. Homepage video becomes opt-in with no preload to reduce unsolicited media downloads and motion. Static FAQ/media links and explicit official website identity support PR and retrieval. No API or auth logic changes. Source-level security configuration inspection: TLS minimum 1.2, TLS 1.3 enabled, automatic HTTPS rewrites enabled, zone Always Use HTTPS off, HSTS off, SSL mode Full. Review all legacy/new hostnames, webhook endpoints and certificate validation before any zone-wide changes. No security score increase claimed. Conversion, accessibility, performance, AI retrieval and security acceptance evidence still required.

## Legacy-domain dependency migration (2026-12-11)
Cloudflare legacy public GET/HEAD pages redirect permanently to the primary domain while APIs, assets, CRM/app hosts, email and webhooks are preserved. Both inbound domains route to the same ministry mailbox; new info address and catch-all configured. Key public contact copy and fallback links migrate in this candidate only; finish remaining content references and verify end-to-end delivery before release. New dedicated sender crm-mail.kingdommissions.international is provisioned and DNS status ready (SPF/DKIM/DMARC/bounce MX), but account Email Sending REST test returned HTTP 403 email.sending_disabled. Keep legacy senders and Worker bindings active until new sender and controlled login/receipt acceptance pass. Do not replace the CRM URL secret blindly or redirect provider webhooks. No auth or payment code modified.
