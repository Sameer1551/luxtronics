# 05 Requirements Traceability Matrix

Generated 13 December 2026 from `Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md` by `docs/v5/build/gen_registers.py`. Do not edit by hand: change Part 2 and regenerate. **Nothing in this register is approved by the Owner.** Evidence labels are those of Part 2 §A0.3 (Confirmed, Measured, Assumption, Open, Decision).

One row per requirement of Part 2 §24.6: requirement → acceptance criterion → test → ticket → owner, size and phase. "Critical" means a failure blocks the launch gate. **Test names are the names the tests must have when written; no test exists yet** (the repository holds no backend code today), so the Test column is a specification, not evidence. The "Gap" column is computed: a missing ticket, a missing test, an unknown ticket or a ticket whose scope differs from the requirement.

**64 requirements:** 55 Launch, 9 Growth; 37 Critical. **Critical requirements with a gap: 0** .

## A. Requirement to ticket to test

| REQ | Feature | Acceptance criteria | Test (layer: name) | Ticket(s) | Ticket owner, size, phase | Scope | Critical | Gap |
|---|---|---|---|---|---|---|---|---|
| REQ-01 | Secret handling | The rotated Sunsky pair exists only in Secrets Manager; no secret in git history, logs, exceptions or the browser | CI: gitleaks full-history scan; unit: `SecretNeverLoggedTest` | LUX-010, LUX-018 | LUX-010: Tech lead, S, P0; LUX-018: Backend, M, P1 | Launch | Yes | none |
| REQ-02 | Sunsky client | Signing matches a golden MD5; empty-message and HTML envelopes classified; unsafe ZIPs rejected | Unit: `SigningGoldenTest`, `ErrorTaxonomyTest`, `SafeZipReaderTest` | LUX-018 | LUX-018: Backend, M, P1 | Launch | Yes | none |
| REQ-03 | Gateway budget | No more than 1 call per 1.5 s and 1 in flight; P0 never starved; backs off under throttling | Fault injection: `GatewayLaneTest`, `ThrottleBackoffTest` | LUX-019 | LUX-019: Backend, L, P1 | Launch | Yes | none |
| REQ-04 | Mirror completeness | For every mirrored partition and status, each count gap is explained or ticketed; a killed backfill resumes | Integration: `ReconcileReportTest`, `BackfillResumeTest` | LUX-024, LUX-026 | LUX-024: Backend, L, P2; LUX-026: Backend, S, P3 | Launch | Yes | none |
| REQ-05 | Delta sync | Replaying a page changes nothing; late arrivals are caught by the re-scan; the freshness SLI is reported daily | Integration: `MergeIdempotentTest`, `OverlapRescanTest` | LUX-025 | LUX-025: Backend, L, P2 | Launch | Yes | none |
| REQ-06 | Compliance census | The census report exists with the §21.6 figures; the launch size is derived from it | Review: census report plus consultant sign-off record | LUX-076 | LUX-076: Catalogue specialist + Compliance consultant, M, P0 | Launch | Yes | none |
| REQ-07 | Compliance gate | An `UNCLASSIFIED`, `BIS_CRS`-without-document or `RESTRICTED` product can never publish | Integration: `ComplianceGateTest` | LUX-034 | LUX-034: Backend + Compliance consultant, M, P5 | Launch | Yes | none |
| REQ-08 | Publish rules | A rule change shows a preview before it applies; the blast-radius guard stops a mass unpublish; "why not published" explains any product | Integration: `PublishPreviewTest`, `BlastRadiusTest` | LUX-035 | LUX-035: Backend, M, P4 | Launch | No | none |
| REQ-09 | Media coverage | Every published product has at least one image the Owner may use; the quota use is reported | Data check: published-without-image = 0; report | LUX-036 | LUX-036: Backend, L, P4 | Launch | Yes | none |
| REQ-10 | Search | p95 ≤ 100 ms; "iPhone 15" never matches "iPhone 16"; a rebuild reproduces results | Benchmark T-08; relevance set `SearchRelevanceTest` | LUX-037 | LUX-037: Backend, M, P4 | Launch | Yes | none |
| REQ-11 | Storefront pages | Category and product pages pass Lighthouse budgets and axe; the ETA is always a range from the engine | E2E: Playwright smoke; axe; `EtaRangeNeverSingleDateTest` | LUX-038, LUX-039 | LUX-038: Frontend, L, P4; LUX-039: Frontend, L, P4 | Launch | Yes | none |
| REQ-12 | Price propagation (internal changes) | A change to a published variant's final price made inside Luxtronics (override, rule, FX, duty or tax table) shows on the product page for the first request made 60 s after the commit, and in listings within 2 minutes; a change that leaves the price in paise unchanged emits nothing; 3,000 seeded products re-price and dispatch within the budget of §27.3. Supplier-originated changes are REQ-55 | E2E: `PriceChangeRevalidationTest`, `NoOpPriceChangeTest`; load: 3,000-product FX change | LUX-040 | LUX-040: Frontend + DevOps, M, P4 | Launch | No | none |
| REQ-13 | SEO and redirects | Sitemaps exclude `noindex`; JSON-LD validates; every old URL redirects as mapped | CI: structured-data test; redirect map test | LUX-041, LUX-064 | LUX-041: Frontend, M, P4; LUX-064: Frontend, S, P7 | Launch | No | none |
| REQ-14 | Pricing engine | The four §12.3 fixtures pass for both IGST cases; no price at or below landed cost; no import price without an allowance value | Unit: `PricingFixturesTest`, `AllowanceRequiredTest` | LUX-033 | LUX-033: Backend + CA, L, P5 | Launch | Yes | none |
| REQ-15 | Contribution floor and minimum basket | A request below the floor or the minimum basket never auto-sends | Unit: `ContributionFloorTest`; integration: `MinBasketTest` | LUX-033, LUX-077 | LUX-033: Backend + CA, L, P5; LUX-077: Backend + Frontend, L, P6 | Launch | Yes | none |
| REQ-16 | ETA engine | An import line always shows a range; seasonal closures stretch it | Unit: `EtaRangeTest` across pincodes | LUX-045 | LUX-045: Backend, M, P5 | Launch | Yes | none |
| REQ-17 | Guest cart | Changed prices are shown clearly; unpublished products leave the cart | Integration: `CartRepriceTest` | LUX-044 | LUX-044: Backend + Frontend, M, P6 | Launch | No | none |
| REQ-18 | Import request, quote and pay | No payment link for an expired or changed quote; a quote beyond tolerance never auto-sends; one submit makes one request; the quote shows expiry and "nothing is charged until you pay" | Integration: `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest` | LUX-077 | LUX-077: Backend + Frontend, L, P6 | Launch | Yes | none |
| REQ-19 | Checkout | Place-order is idempotent; totals are recomputed on the server; a double submit is safe | Integration: `PlaceOrderIdempotencyTest` | LUX-046 | LUX-046: Backend, L, P6 | Launch | Yes | none |
| REQ-20 | Payments | A bad signature returns 400 and changes nothing; a duplicate webhook is a no-op; a payment on an expired quote is refunded | Integration: `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest` | LUX-047 | LUX-047: Backend, L, P6 | Launch | Yes | none |
| REQ-21 | Tax and invoices | Invoice numbers are gap-free under 100 parallel orders; CGST/SGST versus IGST are correct; credit notes reference invoices; the CA signs samples | Integration: `InvoiceNumberingTest`; review: CA sign-off | LUX-048 | LUX-048: Backend + CA, L, P6 | Launch | Yes | none |
| REQ-22 | Notifications | OTP and order messages use approved DLT templates and respect consent | Integration: `ConsentRespectedTest`; delivery log | LUX-049 | LUX-049: Backend, M, P6 | Launch | No | none |
| REQ-23 | Privacy | Consent records exist per channel; a data request has a deadline timer; counsel signs the launch items | Integration: `DataRequestTimerTest`; review: counsel record | LUX-050 | LUX-050: Backend + Lawyer, M, P6 | Launch | Yes | none |
| REQ-24 | OTP lookup | An OTP is single-use and expires; the 4th send in 15 minutes is refused; a lookup session cannot read another order | Integration: `OtpRulesTest`, `OrderLookupIdorTest` | LUX-043 | LUX-043: Backend, S, P6 | Launch | Yes | none |
| REQ-25 | Fraud and chargebacks | Each rule in §19.2a has a test; an evidence pack can be built for one order | Integration: `VelocityRuleTest`, `EvidencePackTest` | LUX-079 | LUX-079: Backend + Owner, S, P6 | Launch | No | none |
| REQ-26 | Inventory | Concurrent orders never oversell stocked items | Integration: `NoOversellConcurrencyTest` | LUX-051 | LUX-051: Backend, M, P7 | Launch | Yes | none |
| REQ-27 | Manual supplier ordering | The daily list is built; a re-quote beyond tolerance sends a line to review; recording an order number twice for the same lines warns | Integration: `SupplierListTest`, `DuplicateRecordGuardTest` | LUX-052 | LUX-052: Backend + Operations lead, M, P7 | Launch | Yes | none |
| REQ-28 | `createOrder` never called live | The live path is absent from the Launch build, and the connector is tested only against WireMock | Architecture: `NoLiveCreateOrderTest`; production config check | LUX-052, LUX-018 | LUX-052: Backend + Operations lead, M, P7; LUX-018: Backend, M, P1 | Launch | Yes | none |
| REQ-29 | Receiving, QC, labelling | A unit cannot be packed without a label record; a quantity mismatch creates an exception | Integration: `ReceivingProcedureTest` (§13.4a) | LUX-053 | LUX-053: Operations lead + Backend, M, P7 | Launch | Yes | none |
| REQ-30 | Outbound shipping | A shipment books, tracks and updates the order timeline | Integration: sandbox shipment test | LUX-054 | LUX-054: Backend, M, P7 | Launch | No | none |
| REQ-31 | Returns and refunds | A return ends in a refund and a credit note; late-delivery and defect rights are honoured | Walkthrough: return-to-credit-note | LUX-055 | LUX-055: Backend + Operations lead, M, P7 | Launch | Yes | none |
| REQ-32 | Order management | Operations run a full mock day using only the admin; the role matrix holds | E2E: mock operating day; `RoleMatrixTest` | LUX-056 | LUX-056: Frontend + Operations lead, L, P7 | Launch | Yes | none |
| REQ-33 | Support and grievances | A grievance is acknowledged within 48 h by timer and resolved within one month | Integration: `GrievanceTimerTest` | LUX-057 | LUX-057: Operations lead, S, P7 | Launch | No | none |
| REQ-34 | Reporting | The morning email reconciles with invoices | Integration: `ReportReconcileTest` | LUX-058 | LUX-058: Backend, S, P7 | Launch | No | none |
| REQ-35 | Security | No high or critical finding open after the scoped penetration test; ZAP clean | External report; CI ZAP | LUX-059 | LUX-059: Tech lead + external tester, M, P7 | Launch | Yes | none |
| REQ-36 | Load and resilience | The Launch load target holds; Sunsky fault injection passes | k6 report; `SunskyFaultInjectionTest` | LUX-060 | LUX-060: DevOps, M, P7 | Launch | No | none |
| REQ-37 | Backup and restore | A restore is demonstrated within 4 h with at most 5 min of data loss | Timed restore record | LUX-061 | LUX-061: DevOps, M, P7 | Launch | Yes | none |
| REQ-38 | Production | Production builds from code; budgets and anomaly alerts are on; the live secrets are set | `tofu plan` clean; budget alert test | LUX-062, LUX-016 | LUX-062: DevOps, M, P7; LUX-016: DevOps, M, P1 | Launch | Yes | none |
| REQ-39 | Legal pages and insurance | The lawyer approves the policy pack; insurance is bound or declined in writing (C-39) | Review: approval record | LUX-063 | LUX-063: Lawyer + Owner, M, P7 | Launch | Yes | none |
| REQ-40 | Supplier funding route | One small top-up is completed by the route the CA approved, and the reference is stored | Review: top-up record | LUX-082 | LUX-082: Owner + CA, S, P7 | Launch | Yes | none |
| REQ-41 | Landed-cost validation | At least 2 test consignments give modelled versus actual landed cost | Review: T-23 report | LUX-080 | LUX-080: Operations lead + Customs broker, M, P5 | Launch | Yes | none |
| REQ-42 | Library compatibility | Spring Boot 4.2, JobRunr, Modulith and Spring Data JDBC build and run together, or the fallback is chosen | Spike report T-22 | LUX-078 | LUX-078: Backend, S, P0 | Launch | Yes | none |
| REQ-43 | Curation timing | Minutes per product measured on 50 products; launch size set from it | Spike report T-21 | LUX-081 | LUX-081: Catalogue specialist, S, P0 | Launch | No | none |
| REQ-44 | CI/CD and alerts | Merge deploys to staging; a P1 alert reaches a phone; the status page is public | Merge-to-deploy run; alert drill | LUX-022 | LUX-022: DevOps, M, P1 | Launch | Yes | none |
| REQ-45 | Admin access and audit | Staff reach `/admin` only through Cloudflare Access and TOTP on `admin.luxtronics.in`; every write is audited | Integration: `AdminHostOnlyTest`, `AuditLogTest` | LUX-021, LUX-056 | LUX-021: Frontend, M, P1; LUX-056: Frontend + Operations lead, L, P7 | Launch | Yes | none |
| REQ-46 | Sunsky outage | With Sunsky down the store keeps serving; import requests wait without a payment link | Fault injection: `SunskyOutageTest` | LUX-019, LUX-077 | LUX-019: Backend, L, P1; LUX-077: Backend + Frontend, L, P6 | Launch | Yes | none |
| REQ-47 | VIP spend and balance | The 180-day spend tile is right on seeded bills; the alert fires below 120% of US$2,000 projected; a low balance blocks the list | Integration: `VipSpendAlertTest` | LUX-028 | LUX-028: Backend, S, P2 | Launch | Yes | none |
| REQ-48 | Go-live | Appendix E is green or excepted in writing; UAT scripts are signed | Checklist record | LUX-065, LUX-066 | LUX-065: Owner + Operations lead, M, P7; LUX-066: Tech lead, M, P7 | Launch | Yes | none |
| REQ-49 | Phase 0 foundations | Sunsky replies are filed with dates; both branches are pushed with a storefront deploy URL; the decision list is signed; the compliance owner table is signed; the access register holds names only, never secrets | Review: dated records for each | LUX-011, LUX-012, LUX-013, LUX-014, LUX-015 | LUX-011: Owner, S, P0; LUX-012: Tech lead, M, P0; LUX-013: Owner, S, P0; LUX-014: Owner + Compliance consultant, M, P0; LUX-015: Owner, S, P0 | Launch | No | none |
| REQ-50 | Backend skeleton and data foundation | A clean build and a health check pass on staging; migrations apply to an empty database and `DATABASE_SCHEMA.md` matches the result | CI: `MigrationsApplyCleanTest`, `HealthCheckTest` | LUX-017, LUX-020 | LUX-017: Backend, M, P1; LUX-020: Backend, M, P1 | Launch | No | none |
| REQ-51 | Taxonomy and compatibility | Category counts match Sunsky; the launch category mapping has an approval log; the 20 launch devices have a compatibility coverage report | Data check: category count diff; review: mapping log and coverage report | LUX-023, LUX-027, LUX-031 | LUX-023: Backend, S, P2; LUX-027: Catalogue specialist + Backend, M, P3; LUX-031: Backend + Catalogue specialist, M, P3 | Launch | No | none |
| REQ-52 | Mirror browser and sync operations | Staff search the mirror in under 1 s; a chaos test (killed job, throttling) recovers; runbooks 1 to 3 exist and were followed once | Benchmark: mirror search; chaos-test record | LUX-029, LUX-030 | LUX-029: Frontend, S, P3; LUX-030: Backend, S, P3 | Launch | No | none |
| REQ-53 | Content pipeline | Unsafe HTML is stripped; the sanitiser suite passes; the score distribution is reported | Unit: `ContentSanitiserTest`; report | LUX-032 | LUX-032: Backend, M, P3 | Launch | No | none |
| REQ-54 | Home and info page editing | An editor changes a home block and the page revalidates without a deploy | E2E: `CmsEditRevalidateTest` | LUX-042 | LUX-042: Frontend, S, P4 | Launch | No | none |
| REQ-55 | Supplier price visibility | Under the S-34 default, an import line's product-page price is labelled indicative and every quote re-prices live; if S-34 is answered "yes", a changed `price` in a replayed delta page re-prices the variant, and the page follows within 15 minutes plus 60 s. No one-minute promise is made for supplier-originated changes | Integration: `IndicativePriceLabelTest`, `PriceHashRepriceTest` | LUX-025, LUX-039, LUX-077 | LUX-025: Backend, L, P2; LUX-039: Frontend, L, P4; LUX-077: Backend + Frontend, L, P6 | Launch | No | none |
| REQ-G1 | Cash on delivery | COD is only for all-stocked orders, OTP-confirmed, within value limits | Integration: `CodRulesTest` | LUX-087 | LUX-087: Backend + Operations lead, L, P8 | Growth | No | none |
| REQ-G2 | API supplier ordering | The §9.10 protocol holds: one call, `UNKNOWN_OUTCOME` never retried blindly | WireMock plus one supervised order | LUX-084 | LUX-084: Backend + Operations lead, L, P8 | Growth | No | none |
| REQ-G3 | Instant import checkout | The live quote fits the interactive lane (T-01); a timeout means no payment | Latency report; `LiveQuoteTimeoutTest` | LUX-085 | LUX-085: Backend, M, P8 | Growth | No | none |
| REQ-G4 | Customer accounts | Accounts pass IDOR tests; erasure works | Integration: `AccountIdorTest` | LUX-086 | LUX-086: Backend + Frontend, L, P8 | Growth | No | none |
| REQ-G5 | Enrichment | The 200-product evaluation passes its acceptance threshold | Evaluation report | LUX-083 | LUX-083: Backend + Catalogue specialist, L, P8 | Growth | No | none |
| REQ-G6 | Merchant feed and hubs | The feed is approved; hub pages pass the quality gate | Merchant diagnostics | LUX-088 | LUX-088: Frontend + Backend, M, P8 | Growth | No | none |
| REQ-G7 | WhatsApp automation | Templates are approved and opt-in is logged | Template and opt-in log | LUX-089 | LUX-089: Backend, M, P8 | Growth | No | none |
| REQ-G8 | Flag UI and tracing | Flag changes are audited; a request is traced end to end | Audit test; trace sample | LUX-090 | LUX-090: Backend + DevOps, M, P8 | Growth | No | none |
| REQ-G9 | Multi-AZ | A failover is observed under 2 min with recorded data loss | Failover record | LUX-091 | LUX-091: DevOps, S, P8 | Growth | No | none |

## B. Launch tickets that no requirement row names (0 of 64)

These tickets still have a "Done when" line in §32.3, but no REQ row of §24.6 points at them. They are either enabling work (repository, CI, migration) or a coverage gap to review.

| Ticket | Title | Size | Owner | Phase | Risk |
|---|---|---|---|---|---|

## C. Where each Critical requirement is first tested (by phase)

| Phase | Critical requirements |
|---|---|
| 0 | REQ-01, REQ-06, REQ-42 |
| 1 | REQ-02, REQ-03, REQ-28, REQ-38, REQ-44, REQ-45, REQ-46 |
| 2 | REQ-04, REQ-05, REQ-47 |
| 4 | REQ-09, REQ-10, REQ-11 |
| 5 | REQ-07, REQ-14, REQ-15, REQ-16, REQ-41 |
| 6 | REQ-18, REQ-19, REQ-20, REQ-21, REQ-23, REQ-24 |
| 7 | REQ-26, REQ-27, REQ-29, REQ-31, REQ-32, REQ-35, REQ-37, REQ-39, REQ-40, REQ-48 |

## D. Decision to ticket to requirement

A decision is traceable when a ticket's title or "Done when" cites it, or §32.3b maps it to a ticket, and a requirement row names that ticket. A decision that is policy only (a rule, not a feature) has no ticket; it is listed as such and is enforced by review, not by a test.

| Decision | Scope | Tickets citing it | Requirements reaching it | Traceable |
|---|---|---|---|---|
| D-01 | L | LUX-013, LUX-012 | REQ-49 | yes |
| D-02 | L | LUX-024, LUX-035 | REQ-04, REQ-08 | yes |
| D-03 | L | LUX-020, LUX-031 | REQ-50, REQ-51 | yes |
| D-04 | L | LUX-017 | REQ-50 | yes |
| D-05 | L | LUX-020, LUX-061 | REQ-37, REQ-50 | yes |
| D-06 | S | LUX-016, LUX-019 | REQ-03, REQ-38, REQ-46 | yes |
| D-07 | L | LUX-016, LUX-037 | REQ-10, REQ-38 | yes |
| D-08 | L | LUX-036 | REQ-09 | yes |
| D-37 | L | LUX-036, LUX-016 | REQ-09, REQ-38 | yes |
| D-09 | L | LUX-021, LUX-038 | REQ-11, REQ-45 | yes |
| D-10 | L | LUX-021, LUX-056 | REQ-32, REQ-45 | yes |
| D-11 | L | LUX-019 | REQ-03, REQ-46 | yes |
| D-12 | L | LUX-020, LUX-024 | REQ-04, REQ-50 | yes |
| D-13 | L | LUX-025, LUX-026 | REQ-04, REQ-05, REQ-55 | yes |
| D-14 | L | LUX-020, LUX-033 | REQ-14, REQ-15, REQ-50 | yes |
| D-15 | L | LUX-045, LUX-051 | REQ-16, REQ-26 | yes |
| D-16 | L | LUX-018, LUX-052 | REQ-01, REQ-02, REQ-27, REQ-28 | yes |
| D-17 | L | LUX-047 | REQ-20 | yes |
| D-18 | L | LUX-054 | REQ-30 | yes |
| D-19 | L | LUX-049, LUX-043 | REQ-22, REQ-24 | yes |
| D-20 | L | LUX-062, LUX-016 | REQ-38 | yes |
| D-21 | L | LUX-016 | REQ-38 | yes |
| D-22 | L | LUX-062 | REQ-38 | yes |
| D-23 | L | LUX-078, LUX-017 | REQ-42, REQ-50 | yes |
| D-24 | L | LUX-032 | REQ-53 | yes |
| D-25 | L | LUX-035 | REQ-08 | yes |
| D-26 | L | LUX-041 | REQ-13 | yes |
| D-27 | L | LUX-039, LUX-063 | REQ-11, REQ-39, REQ-55 | yes |
| D-28 | L | LUX-031, LUX-038 | REQ-11, REQ-51 | yes |
| D-29 | L | LUX-078 | REQ-42 | yes |
| D-30 | L | LUX-017, LUX-021 | REQ-45, REQ-50 | yes |
| D-31 | L | LUX-043, LUX-017 | REQ-24, REQ-50 | yes |
| D-32 | G | LUX-032, LUX-083 | REQ-53, REQ-G5 | yes |
| D-33 | L | LUX-034, LUX-014 | REQ-07, REQ-49 | yes |
| D-34 | L | LUX-017, LUX-090 | REQ-50, REQ-G8 | yes |
| D-35 | L | LUX-010, LUX-016 | REQ-01, REQ-38 | yes |
| D-36 | L | LUX-017, LUX-020 | REQ-50 | yes |
| D-38 | L | LUX-013, LUX-066 | REQ-48, REQ-49 | yes |
| D-39 | L | LUX-077 | REQ-15, REQ-18, REQ-46, REQ-55 | yes |
| D-40 | L | LUX-052 | REQ-27, REQ-28 | yes |
| D-41 | L | LUX-043 | REQ-24 | yes |
| D-42 | L | LUX-017 | REQ-50 | yes |
| D-43 | L | LUX-076, LUX-081 | REQ-06, REQ-43 | yes |
| D-44 | L | LUX-013, LUX-025 | REQ-05, REQ-49, REQ-55 | yes |
| D-45 | L | LUX-080 | REQ-41 | yes |
| D-46 | L | LUX-091 | REQ-G9 | yes |

Decisions with no ticket citing them: 0 of 46: .
