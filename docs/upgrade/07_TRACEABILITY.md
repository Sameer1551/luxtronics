# 07 Traceability matrices and registers

Part of the Luxtronics plan upgrade (Phase 7). Source files: `Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md` (Part 2 v4), `Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md` (Part 1 v2), `02_FORENSIC_AUDIT.md`, `04_MASTER_QUESTION_REGISTER.md`.

This file is **generated** by `rebuild/build_traceability.py`. The F, D and R links are written by hand in that script (the tickets do not cite those IDs), and the script refuses to run if any cited ticket, spike or question does not exist. Nothing here is approved by the Owner. It shows what is linked to what, and what is not.

## Totals (computed)

| Item | Count |
|---|---|
| Sunsky facts (F1–F32) | 32 |
| Decisions (D-01…) | 37 |
| Risks (R-01…) | 32 |
| Tickets, all LUX IDs found in §32 | 69 |
| Spikes and tests (T-01…) | 19 |
| Register questions | 120 (C 36, S 33, P 23, T 19, X 9) |
| Register priorities | P0 38, P1 56, P2 26 |
| Audit findings | 89 (Critical 4, High 28, Medium 51, Low 6) |

## 1. Sunsky facts → plan section → test or measurement → ticket

| Fact | What it says (short) | Plan section | Verification | Ticket |
|---|---|---|---|---|
| F1 | Protocol | §9.1 | Signing golden test; WireMock contract test | LUX-018 |
| F2 | Signing | §9.1 | Signing golden test (known vectors) | LUX-018 |
| F3 | Envelope | §9.1, §9.2 | Envelope parsing test (HTTP 200 with error body) | LUX-018 |
| F4 | Empty 404s | §9.2 | Empty-404 test (images: nothing to download; orders: unknown) | LUX-018, LUX-036 |
| F5 | Errors | §9.2 | Error taxonomy test (empty message = throttle or invalid) | LUX-018, LUX-019 |
| F6 | Rate | §9.3, R-27 | T-01 soak test (6 h at 1.5 s, then 1.2 s and 2.0 s) | LUX-019 |
| F7 | Latency (p50) | §9.3 | T-05 latency from AWS Mumbai | LUX-019, LUX-024 |
| F8 | Pagination cap | §9.5 | Pagination-cap test; partitioned walk | LUX-024 |
| F9 | Paging | §9.5, §9.6 | Ascending-order test (§24.2); no sort parameter assumed | LUX-024, LUX-025 |
| F10 | Changes | §9.6 | Delta sync test including deletions and stock-outs | LUX-025 |
| F11 | Batch publishing | §9.6, §A3 | T-18 freshness SLI; nightly overlap re-scan test | LUX-025, LUX-026 |
| F12 | Timestamps | §A3, §9.6 | Both-zones test; T-02 inclusive-start probe | LUX-025 |
| F13 | Bulk touch | §9.5, §9.6 | T-14 mass re-stamp replay | LUX-024, LUX-025 |
| F14 | Search payload | §9.7 | MERGE idempotency test | LUX-024, LUX-025 |
| F15 | Content fields | §11.5 | Sanitiser test suite (OWASP) | LUX-032 |
| F16 | Variants | §11.1, §11.2 | T-06 review of 200 groups | LUX-031 |
| F17 | Price tiers | §12.1 | Pricing fixtures (§12.3) | LUX-033 |
| F18 | Images | §16 | Media pipeline coverage report | LUX-018, LUX-036 |
| F19 | Image quota | §A8, R-01 | S-13 written answer; quota usage report | LUX-011, LUX-036 |
| F20 | Account price | §12.1, R-28 | T-11 500-quote sample | LUX-033 |
| F21 | Freight to India (1 unit, example) | §12.1, §13.3 | T-10 freight sample (baskets of 1, 3, 10, 30) | LUX-033, LUX-045 |
| F22 | Stock | §13.2 | S-15 written answer on `leadTimeLevel`; availability mapping test | LUX-045 |
| F23 | Warehouse | §7.2 | Warehouse rule test (publish `warehouse=CN` only) | LUX-035 |
| F24 | Countries | §9.4 | Weekly constant-sync test | LUX-023 |
| F25 | Orders | §9.10, R-23 | WireMock-only order connector tests; flag OFF in production config | LUX-052 |
| F26 | After-sales | §13.7, §A6 | After-sales manual-process test (§24.2) | LUX-055 |
| F27 | Callbacks | §9.9, R-21 | Callback-as-hint test (§24.2) | LUX-052 |
| F28 | Hot items | §7.5 | T-19 usefulness of `getHotItems` | LUX-028 |
| F29 | Access | §A9, §33.5, R-02 | VIP spend alert test (§24.2) | LUX-011, LUX-058 |
| F30 | Website | §9.1 | Policy: API only, no scraping (no test) | LUX-018 |
| F31 | Versioning | §9.3, R-03 | Schema-drift test (§24.2); `SCHEMA_DRIFT` alarm | LUX-018, LUX-030 |
| F32 | Category counts | §7.1, T-07 | T-07 multi-category probe | LUX-023, LUX-027 |

F-facts that have **no automated test** by design: F30 (policy). F-facts whose only verification is a **written answer from Sunsky** (not yet obtained): F19 (S-13), F22 (S-15). Both stay open until the answer is in `docs/`.

## 2. Decisions → tickets → verification

| Decision | Title | Tickets | Verification |
|---|---|---|---|
| D-01 | Custom headless commerce (Approach A, §6.1) | LUX-017, LUX-020 | T-18 (cost of the custom build is revisited at gate G7 via scale triggers) |
| D-02 | Two-layer catalogue: full mirror plus a curated publication | LUX-023, LUX-024, LUX-027 | T-15, T-17 |
| D-03 | Product = Sunsky variant group (`groupItemNo`). Variant = `itemNo`. | LUX-031 | T-06, T-07 |
| D-04 | Java 25 LTS, the latest Spring Boot 4.2 patch, Spring Modulith modular monolith. One artifact with two roles, `api` and `worker`. | LUX-017 | CI build on Java 25 and Boot 4.2; support-calendar review (R-25) |
| D-05 | PostgreSQL 18, managed. Single-AZ with point-in-time backups in the lean tier; Multi-AZ from the launch gate (§A4). | LUX-016, LUX-061 | T-09; restore drill (§22.8) |
| D-06 | Valkey (Redis-compatible), **only at the Scale tier**, for cache and sessions. Until then the rate-limit state lives in PostgreSQL and sessions are server-side rows in PostgreSQL (Spring Session JDBC), so a session can be revoked. When adopted, use 9.1 or 8.1, not 8.0. | LUX-074 | Scale triggers (§23.5); rate-limit state in PostgreSQL until then |
| D-07 | Storefront search behind a `SearchPort` interface. Start on PostgreSQL full-text search and `pg_trgm`; add **one** Meilisearch Community instance only if benchmark T-08 shows PostgreSQL misses the latency target at the stage's document count. | LUX-037 | T-08 search benchmark; T-13 bulk-change throughput |
| D-08 | Images: ZIP → originals in object storage → imgproxy → Cloudflare CDN. **Object storage is R2 by default, with S3 as a supported option** (D-37). | LUX-036 | T-17 image plan |
| D-37 | **Object storage behind one `ObjectStoragePort`, using the S3 API.** Cloudflare R2 and Amazon S3 both work, chosen with `MEDIA_STORAGE_PROVIDER`. R2 is the default until the client decides (C-21). | LUX-036 | Media storage contract test against both providers |
| D-09 | Next.js 16 storefront. Port the Vite prototype's UI into it, subject to ADR-005 after the repository audit (T-12). | LUX-012, LUX-021, LUX-038 | T-12 repository audit; ADR-005 |
| D-10 | Separate admin app behind Cloudflare Access and TOTP | LUX-056, LUX-059 | Admin access test (Cloudflare Access plus TOTP) |
| D-11 | One `SunskyGateway`, with a distributed token bucket (1 call per 1.5 s) and priority lanes P0–P4 | LUX-019 | T-01; T-05; gateway lane tests (§24.2) |
| D-12 | Store `raw_json` for every supplier record | LUX-024, LUX-025 | MERGE idempotency test; schema-drift test |
| D-13 | Delta sync by `gmtModified` cursor, plus a nightly overlap re-scan and a weekly reconcile | LUX-025, LUX-026 | T-02, T-04, T-14, T-18 |
| D-14 | Base currency INR. Prices include GST. Money stored as integer paise. | LUX-033, LUX-048 | Pricing fixtures; money-as-paise test |
| D-15 | Hybrid fulfilment: stocked plus import-on-order | LUX-045, LUX-051, LUX-072 | C-01, C-25 and C-26 answers (G0) |
| D-16 | `createOrder` always needs human approval, and is never retried automatically when the outcome is unknown | LUX-052 | WireMock tests; flag-OFF check; reconcile against `getOrderDetails` |
| D-17 | Razorpay as primary payment gateway, Cashfree or PayU on standby. Hosted checkout. | LUX-047 | Payment test mode (gate G4); webhook signature test |
| D-18 | Shiprocket for domestic shipping | LUX-054 | Shiprocket sandbox run |
| D-19 | MSG91 for OTP and SMS, a WhatsApp Business provider, Amazon SES for email | LUX-049 | DLT approval; delivery test per channel |
| D-20 | AWS Mumbai for the backend and data. Cloudflare edge. Storefront on Vercel (Mumbai region) at first. | LUX-016, LUX-062 | T-05; cost forecast (§33.7) |
| D-21 | Infrastructure as code with OpenTofu (Terraform-compatible) | LUX-016 | Plan-and-apply run in staging |
| D-22 | OpenTelemetry → Grafana (Cloud or self-hosted), Sentry, uptime checks | LUX-022, LUX-030 | Alert reaching a phone (LUX-022 acceptance) |
| D-23 | JobRunr (PostgreSQL storage) for durable jobs, ShedLock for singleton schedulers | LUX-017, LUX-024 | Job retry and singleton tests |
| D-24 | Sanitise supplier HTML with the OWASP Java HTML Sanitizer | LUX-032 | Sanitiser test suite |
| D-25 | Publish rules are versioned data, previewed and approved, with a blast-radius guard | LUX-035 | Blast-radius guard simulation (LUX-035) |
| D-26 | Index only quality-gated pages. Segmented sitemaps. `noindex` for search and thin facets. | LUX-041, LUX-064 | Sitemap and noindex tests; quality-score distribution |
| D-27 | No fake scarcity, reviews or MRP. Reviews only from verified purchases. | LUX-039, LUX-068 | A12 rules review (G6) |
| D-28 | Device-first navigation ("My Device") | LUX-031, LUX-038 | Device-compatibility coverage (§11.4) |
| D-29 | Monorepo: pnpm and Turborepo for JavaScript, Maven multi-module for Java | LUX-012, LUX-017, LUX-021 | CI build of both toolchains |
| D-30 | REST and OpenAPI 3.1 (springdoc) → generated TypeScript client. RFC 9457 errors. Idempotency keys. | LUX-017, LUX-021 | OpenAPI diff in CI; generated client builds |
| D-31 | HttpOnly session cookies backed by Spring Session: the JDBC (PostgreSQL) store at the Lean and Launch tiers, Valkey at the Scale tier (D-06). No tokens in `localStorage`. | LUX-043 | Session and CSRF tests |
| D-32 | AI enrichment is optional, batch, human-reviewed, never invents facts. Claude via the Anthropic Java SDK and the Message Batches API. | LUX-042 | Human review sample; batch cost cap |
| D-33 | Every store category has a `compliance_class`. Only cleared classes can publish. | LUX-014, LUX-034 | Gate tests; signed class list |
| D-34 | Feature flags stored in the database, with an admin UI, behind an OpenFeature-style interface | LUX-017, LUX-022 | Kill-switch drill (§22.7) |
| D-35 | Secrets only in AWS Secrets Manager. The Sunsky secret is rotated before any build. | LUX-010 | gitleaks and full-history scan; secret rotation evidence |
| D-36 | Persistence with **Spring Data JDBC** for aggregates and **`JdbcClient`** for bulk SQL (`MERGE`, reports). No JPA or Hibernate. | LUX-020 | Bulk MERGE performance test (T-09) |

Decision D-37 is listed after D-08 in the plan because it refines it.

## 3. Risks → tickets → tests or spikes

| Risk | Title | Tickets | Tests, spikes or checks |
|---|---|---|---|
| R-01 | Image quota or rights block publishing at scale. API image downloads may count against the VIP allowance of 1,000 products a month (F19). | LUX-011, LUX-036 | S-13, T-17 |
| R-02 | VIP access lapses because purchases fall below US$2,000 in 180 days | LUX-011, LUX-058 | VIP spend alert test (§24.2) |
| R-03 | Sunsky changes the API without notice. There is no versioning. | LUX-018, LUX-030 | Schema-drift test |
| R-04 | Rate limits tighten or throttling grows | LUX-019 | T-01; gateway back-off test |
| R-05 | Sunsky is unavailable for hours or days | LUX-030, LUX-062 | Kill-switch drill (§22.7); runbook §9.12 |
| R-06 | Compliance blocks key categories (BIS, WPC, EPR) | LUX-014, LUX-034 | Gate tests |
| R-07 | Customs delays, duty changes or anti-dumping duties | LUX-033 | P-06 broker duty table; pricing fixtures |
| R-08 | Cheap items are unprofitable or uncompetitive | LUX-033, LUX-058 | Margin report |
| R-09 | Long import delivery hurts the brand and causes cancellations | LUX-045, LUX-049 | ETA engine tests; UAT (LUX-065) |
| R-10 | SEO problems on a huge catalogue: thin or duplicate content, wasted crawl budget | LUX-035, LUX-041, LUX-064 | Quality-score distribution; crawl stats |
| R-11 | Trademark or counterfeit complaint | LUX-035 | Denylist test; takedown drill |
| R-12 | Data breach or account takeover | LUX-059 | Penetration test; GuardDuty and WAF alarms |
| R-13 | Fraud and RTO on cash on delivery | LUX-046, LUX-056 | COD rule tests; RTO report |
| R-14 | Key-person dependency (one developer knows everything) | LUX-012, LUX-015 | Access register review; second on-call |
| R-15 | Scope creep delays launch | LUX-013 | Gate sign-offs (A11) |
| R-16 | Cloud cost overrun | LUX-022, LUX-074 | Monthly forecast (§33.7) |
| R-17 | A wrong or duplicate `createOrder`. It is a real purchase, and there is no cancel API. | LUX-052 | WireMock tests; reconcile test |
| R-18 | FX swings make prices stale | LUX-033 | FX reprice test |
| R-19 | Regulatory change (DPDP phases, e-commerce rules, GST rates, BIS lists) | LUX-050, LUX-063 | Quarterly review (§30) |
| R-20 | Repository state. The uncommitted Vite prototype deletes the committed Next.js app. | LUX-012 | T-12 |
| R-21 | Spoofed Sunsky callbacks. Callbacks are unsigned. | LUX-052 | Callback-as-hint test |
| R-22 | Search scaling limits at millions of documents | LUX-037, LUX-074 | T-08; scale triggers (§23.5) |
| R-23 | A live `createOrder` is made by mistake or for a test. It creates a real, paid order and Sunsky has no cancel API (audit L-01). | LUX-052 | WireMock tests; flag-OFF check in production config |
| R-24 | The Sunsky secret is still in use after exposure. It was shared in a chat. | LUX-010 | Rotation evidence; gitleaks |
| R-25 | Spring Boot 4.0 and 4.1 lose open-source support within the first year of life. | LUX-017 | Support-calendar review (quarterly) |
| R-26 | Search is a single point of failure. Meilisearch Community Edition has no replication. High availability needs the Enterprise Edition (not free for production) or another engine. | LUX-037, LUX-061 | T-08; restore drill |
| R-27 | Rate-limit behaviour over hours is unknown. Short tests gave errors after about 10 minutes at 0.6–1 s but none at 1.5 s. | LUX-019 | T-01 |
| R-28 | Landed cost is understated because freight, duty or IGST are wrong, so prices lose money. | LUX-033 | T-10, T-11; pricing fixtures |
| R-29 | Honesty claims that Sunsky-sourced goods cannot support ("genuine", "brand-sealed", "2–4 day delivery", COD for import items) create consumer-protection exposure (audit E-02, P-17). | LUX-039, LUX-063 | A12 rules review |
| R-30 | Compliance classification is wrong or missing for some of the 3,416 categories. | LUX-034 | Default-deny test; classifier sign-off |
| R-31 | The freshness promise cannot be measured or kept because the time zone, the publication delay or the late-product behaviour are unknown (audit D-01). | LUX-025, LUX-030 | T-18 |
| R-32 | A legal or tax item marked [Open] is acted on as if confirmed (`06_EXTERNAL_FACT_VERIFICATION.md`). | LUX-013, LUX-065 | Written professional sign-off before each affected feature |

## 4. Audit findings → where resolved

Status codes: R = Resolved; RQ = Resolved; answer still needed; P = Partly resolved; A = Accepted, no change; D = Deferred.

| Finding | Severity | Status | Where resolved in v4 | Companion | Register questions |
|---|---|---|---|---|---|
| A-01 | Critical | Resolved | §A0.2, §B rewritten in place (patches 01–11); Part 1 §22 generated from this text | P1v2 §22 | C-36 |
| A-02 | High | Resolved | §A0.4 numbering map | P1v2 §22–§24 renumbered, cross-references checked |  |
| A-03 | High | Resolved | §A0.2 (one precedence table), §C1; ADR folder `docs/architecture/adr/` | P1v2 §0 |  |
| A-04 | High | Resolved | §31.4 (one AGENTS.md text, rule 4 aligned with §A6) | P1v2 §20.1 uses the same text |  |
| A-05 | High | Resolved | §A0.3 labels; F6, F7, F11, F12, F20, F25, F29 re-labelled in §4 | 03_SUNSKY_VERIFICATION_MATRIX |  |
| A-06 | Medium | Resolved | §A0.1, Appendix F change log, §E title | P1v2 version line |  |
| A-07 | Medium | Resolved | §A0.4, Appendix F stable-numbering rule, Appendix G |  | C-36 |
| A-08 | Medium | Resolved | §A4.1, §38; PostgreSQL 19 claim removed | 06_EXTERNAL_FACT_VERIFICATION §1 | X-01 |
| B-01 | High | Resolved | §A2, §A3, §9.5, §9.8 |  |  |
| B-02 | High | Resolved | §9.5 `reconcile()` lists gaps; no 0.995 assertion | P1v2 §5.4 |  |
| B-03 | Medium | Resolved | §9.5 `BACKFILL_T0 = 01/01/2000`; spike T-04 |  | S-32, T-04 |
| B-04 | Medium | Resolved | §9.5 partition choice tied to spike T-03 |  | S-07, S-08, S-09, T-03 |
| B-05 | Medium | Resolved | §A2 (status 4 quarantined); S-29 |  | S-29 |
| B-06 | Medium | Resolved; answer still needed | T-07, S-10; schema keeps a many-to-many product-category table |  | S-10, T-07 |
| B-07 | High | Resolved | §A1 (1,286,462 base), §1.2 (page counts on both bases); §7.4 stage sizes are published-SKU counts that fit inside the base |  | C-02, C-11, S-15 |
| B-08 | High | Resolved; answer still needed | C-24 (positioning), §7.5 Stage A selection tied to it | 05 §3 | C-02, C-24 |
| B-09 | Medium | Resolved; answer still needed | T-06 (200-group review); §11.1 split rule if defects exceed 2% |  | T-06 |
| C-01 | High | Resolved | §9.3 (start at 1.5 s, back off), T-01 soak test, R-27 |  | S-01, T-01 |
| C-02 | Medium | Resolved; answer still needed | T-05 |  | T-05 |
| C-03 | Medium | Resolved | §B conventions, S-06, §24.2 tests both time zones |  | S-06 |
| C-04 | Medium | Partly resolved | Facts F-labelled in §4 and Appendix A; the nine unused facts are folded into the connector spec as it is built (LUX-018) | 03 matrix §3 | S-12 |
| D-01 | High | Resolved | §A3, T-18, §3.4 KPI row |  | T-18 |
| D-02 | Medium | Resolved; answer still needed | T-15 |  | T-15 |
| D-03 | Medium | Resolved | §9.6 fallback to partitioned re-walk, T-14 |  | S-11, T-14 |
| D-04 | Medium | Resolved | §A3 labels the window as a proposal |  | S-11 |
| D-05 | Low | Accepted, no change | Low risk; the two-page hash check stays, with partitions kept under the cap |  |  |
| D-06 | Medium | Resolved | §9.5 `pageSize=1` for counts only |  |  |
| E-01 | High | Resolved; answer still needed | §A5, C-35, T-12, ADR-005 | 05 §6 | C-22, C-35, T-12 |
| E-02 | High | Resolved; answer still needed | §A12, §A6, C-25, P-17, R-29 |  | C-04, C-06, C-19, C-25, P-09, P-13, P-17 |
| E-03 | Medium | Resolved; answer still needed | C-24 |  | C-10, C-22, C-24 |
| E-04 | Low | Accepted, no change | Accepted: launch has no social proof; §14 and Phase 8 unchanged |  |  |
| F-01 | High | Resolved | §12.1 freight by basket band, §12.3 scenarios A–D, T-10 | pricing_scenarios.py | S-26, T-10 |
| F-02 | Medium | Resolved | §12.3 scenarios and sensitivity |  | C-03, C-06 |
| F-03 | Medium | Resolved | §A7, §12.1 (margin on net price, markup shown) |  | C-03 |
| F-04 | Low | Resolved | §12.2 payment fee on gross |  |  |
| F-05 | Medium | Resolved | §12.1, §12.2 chargeable weight |  |  |
| F-06 | Medium | Resolved | §12.1: no price is published until J8 quotes are seeded; T-11 |  | S-16, S-33, T-11 |
| F-07 | High | Resolved | §24.2 named pricing fixtures; LUX-033 |  |  |
| F-08 | Medium | Resolved; answer still needed | §A7, P-04, P-06, P-21, R-28 | 06 §3 | S-23, S-30, P-01, P-04, P-06, P-21, X-07, X-08 |
| F-09 | Low | Resolved; answer still needed | T-16 |  | P-06, T-16 |
| G-01 | High | Resolved; answer still needed | §13.0 decision tree, §A6, §1.5 |  | C-01, C-08, C-25 |
| G-02 | High | Resolved; answer still needed | §A10, C-29, P-05 |  | C-01, C-08, C-18, C-26, C-29, P-05, P-23 |
| G-03 | High | Resolved | §13.3 (12–27 days; 15–30 with YanWen), §1.5, C-31 |  | C-16, C-31, P-13 |
| G-04 | Medium | Resolved; answer still needed | S-26, T-10 |  | S-26 |
| G-05 | Medium | Resolved; answer still needed | §13.7, C-05, S-31 |  | C-05, S-18, S-31 |
| G-06 | Medium | Resolved | F23 (CN only), §9.10 re-quote step |  |  |
| H-01 | Critical | Resolved; answer still needed | LUX-010, R-24, §A6 (rotation is the first ticket; the Owner must confirm it) |  | S-03 |
| H-02 | Medium | Resolved | §9.9 (path tokens redacted in logs), R-21 |  | S-21, S-22 |
| H-03 | Medium | Resolved; answer still needed | §22.10 (Launch tier marked [Open], log drain priced per GB), §33.2 | 06 §5 | X-06, X-09 |
| H-04 | Medium | Resolved; answer still needed | C-33, P-20 |  | C-33, S-20, P-10, P-20 |
| H-05 | Low | Resolved | §31.4 rule 12 |  |  |
| I-01 | High | Resolved; answer still needed | §21 row 8, P-08, X-04 | 06 §2 | S-25, P-08, X-03, X-04 |
| I-02 | Medium | Resolved; answer still needed | §21 row 12, P-14 |  | P-14, X-05 |
| I-03 | Medium | Resolved; answer still needed | §21 row 13, P-14 |  | P-14, X-05 |
| I-04 | High | Partly resolved | `06_EXTERNAL_FACT_VERIFICATION` labels P, S or OPEN; OPEN items need a professional (R-32) | 06 | C-15, P-02, P-07, P-11, P-22, X-03, X-04, X-06 |
| I-05 | Medium | Resolved | §38 |  |  |
| I-06 | Medium | Resolved; answer still needed | §21 row 25 (default-deny), P-18, R-30 |  | C-07, S-24, P-15, P-18 |
| I-07 | Medium | Resolved | §A8, §21 row 18 (Phase 0 blocker) |  | S-13, S-14, P-12 |
| J-01 | Critical | Resolved | §A4 (three tiers), §22.2, §22.2a, §22.10 | 05 |  |
| J-02 | High | Partly resolved | Architecture alternatives scored in `05`; platform count at Lean tier reduced (no Valkey, one search node); people-time not costed | 05 | C-21 |
| J-03 | Medium | Resolved; answer still needed | §A4, §15.5, R-26, T-08, ADR-002 | 06 §1 | T-08, X-02 |
| J-04 | Medium | Resolved | §20.4 step 5 is conditional; S-04 asks first |  | S-04 |
| K-01 | Medium | Resolved; answer still needed | T-09 |  | T-09 |
| K-02 | High | Partly resolved | T-13 measures it; the exception rule for bulk changes is set after the measurement |  | T-13 |
| K-03 | Medium | Resolved | LUX-035 acceptance: guard simulated on a realistic rule-change sequence |  | T-08 |
| K-04 | Medium | Resolved | §A1 stage sizes use the 1,286,462 base; search sizes recomputed after curation (T-19) |  |  |
| L-01 | Critical | Resolved; answer still needed | §A6, §9.10, R-23, C-23, S-17, S-18, App. E |  | C-23, S-17, S-18 |
| L-02 | High | Resolved | §13.2, §A6 (no charge when unverifiable), C-32 |  | C-32 |
| L-03 | Medium | Resolved | §13.2 "refund initiated within 24 h", P-19 |  | P-19 |
| L-04 | High | Resolved; answer still needed | §13.9, C-27 |  | C-27, P-04 |
| L-05 | High | Resolved | §A6 connector labelled [Documented, never observed], S-28 |  | C-23, S-28 |
| L-06 | Medium | Resolved | §9.10 manual check step |  | S-19 |
| L-07 | Medium | Resolved | §9.10 step 3 tolerance, S-27, §12.3 stress scenario D |  | S-27 |
| L-08 | Medium | Partly resolved | §33.3 lists COD payouts as an [Open] cost; onboarding and fees not verified |  | C-12, S-31 |
| M-01 | Medium | Resolved | `07_TRACEABILITY.md` matrices | 07 |  |
| M-02 | Medium | Resolved | Same as L-05; §24.2 |  |  |
| M-03 | Medium | Resolved | §24.2 both time zones and the mass re-stamp test |  | S-06 |
| M-04 | Medium | Resolved | §23.1 note: re-base on pilot data |  |  |
| M-05 | Low | Resolved | Part 1 §15 points to §24 as the single source | P1v2 §15 |  |
| N-01 | High | Resolved | §1.6, §32.1, §33.1 (one phase table, three calendar bases) |  | C-09, C-34 |
| N-02 | High | Resolved | §A11, §32.1, Appendix E, §E |  |  |
| N-03 | Medium | Resolved | §32.3a owner, size, risk, evidence for every ticket |  |  |
| N-04 | Medium | Resolved | §32.5 critical path and long-lead items |  | C-26 |
| N-05 | Medium | Resolved; answer still needed | C-34, §31.1 |  | C-34 |
| O-01 | High | Resolved | §22.10 tier table, §33.2 |  | C-21, X-09 |
| O-02 | High | Resolved | §33.1 effort × rate and the per-₹10,000 table |  | C-09, C-34 |
| O-03 | Medium | Resolved | §33.5 purchase schedule |  | C-27, C-28, S-05 |
| O-04 | Medium | Resolved | §33.4 one-off total |  | C-17, X-09 |
| O-05 | Medium | Resolved | §12.3, §33.2 sensitivity |  |  |

Status totals: Resolved 56, Resolved; answer still needed 26, Partly resolved 5, Accepted, no change 2.

## 5. Register by gate and priority

| Gate | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| G0 | 14 | 3 | 0 | 17 |
| G1 | 6 | 20 | 6 | 32 |
| G2 | 1 | 1 | 2 | 4 |
| G3 | 8 | 11 | 4 | 23 |
| G4 | 0 | 7 | 6 | 13 |
| G5 | 4 | 5 | 2 | 11 |
| G6 | 0 | 5 | 0 | 5 |
| G7 | 0 | 0 | 6 | 6 |
| no gate | 5 | 4 | 0 | 9 |
| **All** | 38 | 56 | 26 | **120** |

Each question is counted under the first gate it names. "No gate" is the nine X cross-checks, which feed audit findings and have no gate of their own.

## 6. Old ID → new ID map

| Old (v3.1 or Part 1 v1) | New (v4 / Part 1 v2) | Note |
|---|---|---|
| §32 ticket groups (old "Phase" labels) | Work packages W0–W7 (§32.1) | One phase table at §A11; Phases 0–8, gates G0–G7 |
| Part 1 §17 phase list | Same Phases 0–8 and gates | p1_patch01 |
| `docs/adr/` | `docs/architecture/adr/` | ADR-001…006 proposed in `05_ARCHITECTURE_CHALLENGE.md` |
| Risks R-01…R-22 | Unchanged; R-23…R-32 added | Never reused |
| Questions C-01…C-22 | Unchanged; C-23…C-36 added | Same IDs as register 04 |
| Questions S-…, P-… | S-26…S-33, P-17…P-23 added |  |
| (none) | T-01…T-19 spikes (§35.5), X-01…X-09 cross-checks (§35.6) | New in v4 |
| Part 1 §22 hand-copied text | Generated from Part 2 §8–§30 and §32 | `build_part1.py`, `verify_sync.py` |
| Deadline column in §35 | "Gate (priority)" |  |

## 7. Remaining gaps (honest list)

1. **Ticket-level links were authored once, by hand.** They are checked against the plan text by the script, but a later edit to a ticket title or ID in §32 will not update them. Re-run the script after any change to §32.
2. **Tickets not cited by any F, D or R row** (they carry their own acceptance criteria and may be fine): LUX-029, LUX-040, LUX-044, LUX-053, LUX-057, LUX-060, LUX-066, LUX-067, LUX-069.
3. Part 2 §10 (data model), §14 (storefront) and §17 (SEO) were re-audited after the first rebuild: 22 findings RA-01…RA-22 in `09_REAUDIT_10_14_17.md`, fixed in v4.1. That pass was a read-through and cross-check, not a test of running code. Part 1 §0–§21, §23 and §24 were re-audited afterwards: 31 findings P1-01…P1-28 and P2-01…P2-03 in `10_REAUDIT_PART1.md`.
4. **Part 1 §1–§21** received targeted edits only (principles, ADR names, phases and gates, AGENTS.md, §15 pointer). Part 1 §22 is generated.
5. **Not priced:** the Launch infrastructure tier. AWS Mumbai prices were not re-verified.
6. **Legal and tax items** tagged [Open] stay open until a qualified professional signs (R-32).
7. **External fact verification** used search summaries, not full primary pages, for several items (`06_EXTERNAL_FACT_VERIFICATION.md`).
8. **No Sunsky call was made** at any point, so every F-fact is as good as the audit that measured it. S-13, S-15 and T-01 are the evidence that matters most.
9. **Nothing is approved.** The recommended architecture (ADR-001 to ADR-006), the fulfilment model, the budget and every legal position need the Owner or the named professional.

