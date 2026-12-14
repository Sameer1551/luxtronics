# 06 Implementation Roadmap

Generated 13 December 2026 from `Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md` by `docs/v5/build/gen_registers.py`. Do not edit by hand: change Part 2 and regenerate. **Nothing in this register is approved by the Owner.** Evidence labels are those of Part 2 §A0.3 (Confirmed, Measured, Assumption, Open, Decision).

Launch (phases 0–7) is separated from Growth and Scale. Effort is the sum of ticket size bands (S 1–2, M 3–5, L 6–10, XL 11–20 person-days) [Assumption, D-44]; it is not a forecast. The older 45–94 working-day figure is withdrawn. Re-base after Phase 2 from measured velocity.

**Launch:** 64 tickets, 192–326 person-days (midpoint about 259). **Growth:** 15 tickets, 64–107. **Scale:** 3 tickets, 20–35.

**Calendar [Estimate, no evidence yet]:** one full-time developer with AI help about 38–65 weeks; a team of 3–4 with about 30% coordination overhead about 14–24 weeks. Add the 20% contingency of Part 2 §33.1 for budgeting.

## A. Phases and gates (Launch)

| Phase | Name | Tickets | Person-days | Gate | Gate proves |
|---|---|---|---|---|---|
| 0 | Repository and decision baseline | 9 | 15–27 | G0 | P0 questions answered or defaulted; secret rotated; census T-20 delivered; library spike T-22 passed |
| 1 | Local platform foundation | 7 | 24–40 | Phase 1 checkpoint | Reproducible local stack; no credential in any repository |
| 2 | Sunsky connector and pilot importer | 4 | 14–24 | G1 | Soak test T-01; S-13, S-14, S-15 answered |
| 3 | Catalogue and family model | 6 | 12–21 | G1 | Mirror checks; pilot grouping signed |
| 4 | Images, search, storefront | 8 | 31–52 | G2 | Search benchmark T-08; image plan T-17 |
| 5 | Price, availability, eligibility | 4 | 15–25 | G3 | Freight table T-10; duty and GST confirmed; compliance classes signed |
| 6 | Cart, import requests, payment, orders (test mode) | 9 | 35–59 | G4 | Payment test mode passed; request and checkout rules signed (C-37) |
| 7 | Operations, security, launch | 17 | 46–78 | G5/G6 | Manual supplier-order routine tested with one real small order (G5); public launch (G6) |

## B. Launch tickets in phase order

| Phase | Ticket | Title | Size | Owner | Risk | Evidence | Depends on |
|---|---|---|---|---|---|---|---|
| 0 | LUX-010 | Rotate the Sunsky secret | S | Tech lead | M | Sunsky's written confirmation; clean full-history gitleaks report | — |
| 0 | LUX-011 | Get answers from Sunsky | S | Owner | H | `docs/sunsky/answers.md` with dated replies | — |
| 0 | LUX-012 | Restructure the repository | M | Tech lead | M | Both branches pushed; storefront deploy URL | — |
| 0 | LUX-013 | Client decision workshop | S | Owner | M | Signed decision list (§31.3) | — |
| 0 | LUX-014 | Compliance kick-off | M | Owner + Compliance consultant | H | §21 owner table; signed classes | LUX-013 |
| 0 | LUX-015 | Accounts and access | S | Owner | L | Access register (names only) | — |
| 0 | LUX-076 | Compliance census of the candidate catalogue (T-20) | M | Catalogue specialist + Compliance consultant | H | Census report: share of launch-candidate SKUs by compliance class (§21.6) | LUX-014 |
| 0 | LUX-078 | Library compatibility spike (T-22) | S | Backend | M | Spike report: Spring Boot 4.2, JobRunr, Modulith, Spring Data JDBC build and run together | — |
| 0 | LUX-081 | Curation timing test (T-21) | S | Catalogue specialist | M | Minutes per product measured on 50 products; launch catalogue size set from it | LUX-076 |
| 1 | LUX-016 | Minimal infrastructure as code | M | DevOps | M | `tofu plan` clean from nothing on staging | LUX-015 |
| 1 | LUX-017 | Backend skeleton | M | Backend | L | Green build and health check on staging | LUX-016 |
| 1 | LUX-018 | `sunsky-client` library | M | Backend | M | Golden signing test; secret-leak test | — |
| 1 | LUX-019 | `SunskyGateway` | L | Backend | H | Fault-injection report; metrics dashboard | LUX-017, LUX-018 |
| 1 | LUX-020 | Data foundation | M | Backend | L | Migrations and `DATABASE_SCHEMA.md` | LUX-017 |
| 1 | LUX-021 | Frontend foundation | M | Frontend | L | Storefront renders the menu from the staging API | LUX-012, LUX-017 |
| 1 | LUX-022 | CI/CD and observability baseline | M | DevOps | L | Merge-to-deploy run; alert reaching a phone | LUX-016, LUX-017 |
| 2 | LUX-023 | Category sync (J1) | S | Backend | L | Category counts match; admin flags | LUX-019, LUX-020 |
| 2 | LUX-024 | Backfill of the launch partitions (J2) | L | Backend | H | `reconcile()` report with explained gaps for each mirrored partition | LUX-023 |
| 2 | LUX-025 | Delta sync and overlap re-scan (J3, J4) | L | Backend | H | SLI report; replay test | LUX-024 |
| 2 | LUX-028 | Commercial signals (J8, J9 hot items, J10, J11, J13, J14) | S | Backend | M | Dashboard with the signals Launch needs | LUX-019 |
| 3 | LUX-026 | Reconcile and mirror data quality (J5) | S | Backend | M | Weekly drift report; injected-drift test | LUX-025 |
| 3 | LUX-027 | Store taxonomy and mapping (launch categories) | M | Catalogue specialist + Backend | M | Mapping approval log | LUX-023, LUX-014 |
| 3 | LUX-029 | Mirror browser (admin) | S | Frontend | L | Search-in-under-1-s test | LUX-024, LUX-021 |
| 3 | LUX-030 | Sync monitor and runbooks | S | Backend | M | Chaos-test record; runbooks 1–3 | LUX-025 |
| 3 | LUX-031 | Product modelling and devices (top 20 devices) | M | Backend + Catalogue specialist | H | Compatibility coverage report for the 20 launch devices | LUX-025, LUX-027 |
| 3 | LUX-032 | Content pipeline | M | Backend | M | Sanitiser test suite; score distribution | LUX-031 |
| 4 | LUX-035 | Publish rules and publication | M | Backend | M | Preview of a rule change; "why not published" panel | LUX-032, LUX-033, LUX-034 |
| 4 | LUX-036 | Media pipeline | L | Backend | H | Coverage report; quota usage report | LUX-019, LUX-011 (quota answer) |
| 4 | LUX-037 | Search (PostgreSQL, behind `SearchPort`) | M | Backend | M | Benchmark T-08 result; relevance tests | LUX-035 |
| 4 | LUX-038 | Storefront navigation and listings | L | Frontend | M | Lighthouse report; URL-driven facets | LUX-037, LUX-021 |
| 4 | LUX-039 | Product page | L | Frontend | M | Axe and Rich Results reports | LUX-035, LUX-036 |
| 4 | LUX-040 | Caching, performance and clean-up | M | Frontend + DevOps | M | Internal price-change test (60 s); CWV report | LUX-038, LUX-039 |
| 4 | LUX-041 | SEO foundation | M | Frontend | L | Sitemap and structured-data CI run | LUX-039 |
| 4 | LUX-042 | CMS for home and info pages | S | Frontend | L | Editor changes a home block; page revalidates | LUX-035 |
| 5 | LUX-033 | Pricing engine v1 | L | Backend + CA | H | Passing fixtures (§12.3); CA review note | LUX-028, LUX-027 |
| 5 | LUX-034 | Compliance gate | M | Backend + Compliance consultant | H | Gate tests; signed class list | LUX-027, LUX-014 |
| 5 | LUX-045 | Availability and ETA engine | M | Backend | M | ETA range tests across pincodes | LUX-028, LUX-039 |
| 5 | LUX-080 | Landed-cost validation consignments (T-23) | M | Operations lead + Customs broker | H | Report: modelled versus actual landed cost on at least 2 test consignments | LUX-033, LUX-014 |
| 6 | LUX-043 | Order lookup by one-time code (no passwords) | S | Backend | M | OTP-limit and IDOR tests | LUX-021, LUX-015 |
| 6 | LUX-044 | Cart (guest) | M | Backend + Frontend | L | Price-change and stale-cart tests | LUX-039 |
| 6 | LUX-046 | Checkout and orders | L | Backend | H | Idempotency and double-submit tests | LUX-044, LUX-045 |
| 6 | LUX-047 | Payments (hosted checkout and payment links) | L | Backend | H | Test-mode runs; duplicate-webhook test | LUX-046 |
| 6 | LUX-048 | Tax and invoicing | L | Backend + CA | H | CA-signed sample invoices | LUX-046, LUX-014 |
| 6 | LUX-049 | Notifications (email and SMS) | M | Backend | L | Template approvals; delivery log | LUX-046 |
| 6 | LUX-050 | Privacy and consent | M | Backend + Lawyer | M | Counsel sign-off record | LUX-043 |
| 6 | LUX-077 | Import request and quote flow | L | Backend + Frontend | H | Request-to-paid-order walkthrough on staging; quote expiry and refund-on-supplier-failure tests | LUX-044, LUX-045, LUX-047, LUX-033 |
| 6 | LUX-079 | Fraud, chargeback and abuse rules | S | Backend + Owner | M | Rule set signed; test cases for velocity and mismatch rules | LUX-046 |
| 7 | LUX-051 | Inventory and allocation | M | Backend | H | Concurrency test: no oversell | LUX-046 |
| 7 | LUX-052 | Manual supplier-order console (`createOrder` stays WireMock-only) | M | Backend + Operations lead | M | Daily list built and recorded; WireMock contract tests; flag OFF in production config | LUX-051, LUX-019 |
| 7 | LUX-053 | Inbound and receiving | M | Operations lead + Backend | M | A received inbound shipment with landed cost | LUX-052 |
| 7 | LUX-054 | Outbound shipping | M | Backend | M | Sandbox shipment with tracking updates | LUX-051 |
| 7 | LUX-055 | Returns and refunds | M | Backend + Operations lead | M | Return-to-credit-note walkthrough | LUX-054, LUX-047, LUX-048 |
| 7 | LUX-056 | Order management (admin) | L | Frontend + Operations lead | M | Mock operating day record | LUX-052, LUX-054 |
| 7 | LUX-057 | Support and grievances | S | Operations lead | L | Grievance tracker with timers | LUX-056 |
| 7 | LUX-058 | Reporting (owner dashboard email) | S | Backend | L | Dashboard email; reconciliation with invoices | LUX-048, LUX-056 |
| 7 | LUX-059 | Security hardening (scoped penetration test) | M | Tech lead + external tester | M | Pen-test report with no open high or critical | Phases 4–5 |
| 7 | LUX-060 | Load and resilience | M | DevOps | M | k6 report; restore timing | LUX-062 |
| 7 | LUX-061 | Backups and disaster recovery | M | DevOps | M | Timed restore record against the RTO | LUX-062 |
| 7 | LUX-062 | Production environment | M | DevOps | M | Production plan and apply; budgets active | LUX-016 |
| 7 | LUX-063 | Content and policies | M | Lawyer + Owner | M | Approved policy pack | LUX-014 |
| 7 | LUX-064 | SEO migration (redirects) | S | Frontend | M | 100%-tested redirect map | LUX-041 |
| 7 | LUX-065 | UAT and training | M | Owner + Operations lead | M | Signed UAT scripts | LUX-056 |
| 7 | LUX-066 | Go-live and hypercare | M | Tech lead | H | Appendix E all green or excepted | All above |
| 7 | LUX-082 | Supplier funding route test (top-up of the Sunsky balance) | S | Owner + CA | M | One small top-up completed by the route the CA approved | LUX-015, LUX-014 |

## C. Decisions and answers needed by each gate

Each item has an owner and a default (see registers 02 and 03). Gates come from the A11 gate table, from a gate stated in the row, or from the phase of the ticket it feeds, in that order. Items with none of these are listed last as "not stated".

| Gate | Items |
|---|---|
| G0 | C-01 (Owner); C-02 (Owner + Catalogue specialist); C-08 (Owner); C-09 (Owner); C-18 (Owner); C-23 (Owner); C-24 (Owner); C-25 (Owner + Lawyer); C-26 (Owner); C-27 (Owner + CA); C-29 (Owner); C-34 (Owner); C-35 (Owner + Tech lead); C-36 (Owner); C-42 (Owner); C-43 (Owner); P-01 (CA); P-05 (Customs broker); P-25 (Compliance consultant); S-03 (Sunsky); T-12 (Tech lead); T-20 (Catalogue specialist + Compliance consultant); T-21 (Catalogue specialist); T-22 (Tech lead); T-24 (Tech lead + Owner) |
| G1 | C-07 (Owner + Lawyer); C-11 (Owner); C-21 (Owner + Tech lead); C-22 (Owner); C-28 (Owner + Operations lead); P-22 (Lawyer); S-05 (Sunsky); S-06 (Sunsky); S-07 (Sunsky); S-08 (Sunsky); S-09 (Sunsky); S-10 (Sunsky); S-11 (Sunsky); S-12 (Sunsky); S-13 (Sunsky); S-14 (Sunsky); S-15 (Sunsky); S-29 (Sunsky); S-32 (Sunsky); S-34 (Sunsky); T-01 (Tech lead); T-02 (Tech lead); T-03 (Tech lead); T-04 (Tech lead); T-05 (Tech lead); T-06 (Catalogue specialist); T-07 (Tech lead); T-09 (Tech lead); T-14 (Tech lead); T-15 (Tech lead); T-18 (Tech lead) |
| G2 | P-08 (Lawyer); P-11 (Lawyer); P-12 (Lawyer); S-24 (Sunsky); T-08 (Tech lead); T-13 (Tech lead); T-17 (Tech lead); T-19 (Catalogue specialist) |
| G3 | C-03 (Owner + CA); C-06 (Owner); C-16 (Owner); C-31 (Owner); C-44 (Owner + CA + Operations lead); P-06 (Customs broker); P-07 (Customs broker); P-15 (Compliance consultant); P-17 (Lawyer); P-18 (Compliance consultant); P-21 (CA); S-16 (Sunsky); S-23 (Sunsky); S-25 (Sunsky); S-26 (Sunsky); S-33 (Sunsky); T-10 (Tech lead); T-11 (Tech lead + CA); T-16 (Tech lead + Customs broker); T-23 (Operations lead + Customs broker) |
| G4 | C-05 (Owner + Lawyer); C-10 (Owner); C-12 (Owner); C-13 (Owner + CA); C-30 (Owner); C-32 (Owner); C-37 (Owner + Operations lead); C-38 (Owner + CA); C-41 (Owner); P-02 (CA); P-03 (CA); P-04 (CA); P-10 (Lawyer); P-13 (Lawyer); P-19 (Lawyer); P-24 (CA + authorised-dealer bank) |
| G5/G6 | P-09 (Lawyer); S-04 (Sunsky); S-18 (Sunsky); S-30 (Sunsky); S-31 (Sunsky); S-35 (Sunsky); S-36 (Sunsky) |
| G5 | P-14 (EPR consultant); P-23 (Compliance consultant) |
| G6 | C-15 (Owner); C-19 (Owner); C-39 (Owner); P-26 (Insurance broker) |
| G7 | C-04 (Owner); C-14 (Owner); C-17 (Owner); C-20 (Owner); C-33 (Owner); C-40 (Owner); P-16 (Compliance consultant); P-20 (Lawyer); S-17 (Sunsky); S-19 (Sunsky); S-20 (Sunsky); S-21 (Sunsky); S-22 (Sunsky); S-27 (Sunsky); S-28 (Sunsky) |
| Phase 1 checkpoint | S-01 (Sunsky); S-02 (Sunsky) |

## D. Growth (after gate G7)

Entry gate G7: at least 50 paid orders delivered; contribution at or above the Owner's floor on a 30-day average; return and chargeback rates inside the Owner's ceilings; no stop criterion hit; the Owner's written go (Part 2 §A13, C-41).

| Ticket | Title | Size | Owner | Depends on |
|---|---|---|---|---|
| LUX-083 | Enrichment v1 (AI) with review queue | L | Backend + Catalogue specialist | G7, LUX-035 |
| LUX-084 | Supplier ordering through `createOrder` | L | Backend + Operations lead | G7, LUX-052 |
| LUX-085 | Instant checkout for import lines | M | Backend | LUX-077, T-01 |
| LUX-086 | Customer accounts with addresses and history | L | Backend + Frontend | G7, LUX-043 |
| LUX-087 | Cash on delivery for stocked items | L | Backend + Operations lead | C-04, 100 prepaid orders delivered |
| LUX-088 | Merchant feed, brand and guide pages | M | Frontend + Backend | G7, LUX-041 |
| LUX-089 | WhatsApp automation and back-in-stock alerts | M | Backend | G7 |
| LUX-090 | Feature-flag admin UI and tracing | M | Backend + DevOps | A second operator, or a defect that needs traces |
| LUX-091 | Multi-AZ database and read replica | S | DevOps | G7 or C-42 or a §23.5 trigger |
| LUX-068 | Reviews and Q&A | L | Backend + Frontend | G7 |
| LUX-069 | Recommendations | M | Backend | G7 |
| LUX-070 | B2B and e-invoicing | L | Backend + CA | G7 |
| LUX-071 | Marketing integrations and promotions | L | Backend | G7 |
| LUX-072 | Grow the stocked range | M | Owner + Backend | G7 |
| LUX-073 | Hindi | M | Frontend | G7 |

## E. Scale (only when a measured trigger fires, Part 2 §23.5)

| Ticket | Title | Size | Owner | Depends on |
|---|---|---|---|---|
| LUX-067 | Stage B (about 250,000 SKUs) | XL | Per step | G7 |
| LUX-074 | Scale steps (replica routing, CDC) | M | DevOps | A fired §23.5 trigger |
| LUX-075 | Stage C/D and the search scale decision | L | Tech lead | LUX-067 |

## F. One-developer discipline

- Build in the phase order above; do not start a Growth or Scale ticket while a Launch ticket is open (AGENTS rule, Part 2 §31.4).
- Every ticket carries its REQ id (register 05) and a "Done when" with a number, a dataset, a tool and a signer.
- Long-lead items run in parallel with Phase 1: the compliance census T-20, the importer, broker and bank answers (C-25, C-38, P-24), insurance (P-26) and the Sunsky answers (S-13 to S-15).
- Re-estimate after Phase 2 from measured velocity; the bands are an Assumption.
