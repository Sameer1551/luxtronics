# LUXTRONICS — DEVELOPER IMPLEMENTATION HANDBOOK
## Part 1 of 2 · Developer-only execution document
**Version 3.1 · 13 December 2026 · Targeted consistency correction of v3.0, matching Master Project Plan v5.1 (Launch-scope edition; v3.0 and v5.0 are kept unchanged; supersedes Handbook v2.0 and v1.0, which are kept unchanged)**

> **Audience:** The developer responsible for designing, implementing, testing, deploying and operating Luxtronics.
>
> **Purpose:** This is the practical engineering companion to Part 2. Part 2 defines the complete product and business requirements. This document explains how to turn those requirements into working software, in a safe sequence, with explicit implementation outputs and verification gates.
>
> **Authority rule:** Precedence between documents is set in one place only: Part 2 §A0.2. This handbook is rank 5. It may be stricter than Part 2, but it may not change a business decision or contradict ranks 1–4. A conflict is a defect: fix Part 2 first, then regenerate §22 below. Never silently change scope: record material changes in an Architecture Decision Record (ADR).
>
> **Generated section:** §22 is generated from Part 2 §8–§30 and §32 by `docs/v5/build/build_part1_v5.py`, and `docs/v5/build/verify_sync_v5.py` checks that the copy is exact. Do not edit §22 by hand. Every other section is edited here.
>
> **Scope.** One architecture, three scopes (Part 2 D-38, §A13). **Launch** (phases 0–7, gate G6) is what this handbook tells you to build first: 500–3,000 hand-picked products, prepaid orders, guest checkout with OTP order lookup, import items bought by request then fresh quote then payment, supplier orders placed by a person, PostgreSQL search, single-AZ database with a timed restore. **Growth** items (accounts, COD, `createOrder`, enrichment, Merchant feed, WhatsApp, flag UI, tracing, Multi-AZ, reviews, B2B, Hindi) start only after gate G7. **Scale** items (Valkey, a search engine, the full mirror, Stage B and above) start only when a measured trigger fires. Where a section below describes a Growth or Scale item it says so.
>
> **Effort.** Launch is 64 tickets and 192–326 person-days (midpoint about 259), summed from the ticket size bands in Part 2 §32.3a (D-44). The older "45–94 working days" figure is withdrawn.

---

# 0. Developer operating rules

## 0.1 Non-negotiable engineering principles

1. **Do not start by importing the entire supplier catalogue.** Prove the complete data path on a controlled 2,000–5,000 SKU pilot first.
2. **Do not make the storefront depend on Sunsky availability.** Customer-facing reads come from Luxtronics-owned storage and indexes.
3. **Do not confuse supplier SKU, product family, product page, discoverability, purchasability or SEO indexability.** These are separate concepts and states.
4. **Do not take payment for an import line until the customer has asked for it and accepted a fresh quote.** At Launch the flow is request, then a fresh Sunsky quote, then a payment link valid for about 24 h (Part 2 D-39, §13.0). A cart that mixes stocked and import lines is split. Stocked lines depend on our own stock, not on a supplier call. If the supplier later cannot supply a paid line, a refund is initiated within 24 h (Part 2 §13.2).
5. **Do not automatically retry an uncertain supplier order-creation request.** An unknown response may mean the supplier created the order. Reconcile manually before any retry.
6. **Do not treat supplier lead-time status as an exact stock count.** Sunsky does not provide an exact quantity in the audited feed.
7. **Do not download all images at once.** Image rights, quota, storage, bandwidth and processing capacity must be confirmed and measured.
8. **Do not upgrade the infrastructure stack before a measurement shows a need.** Start on the Lean tier of Part 2 §A4: a modular monolith, one single-AZ PostgreSQL with point-in-time recovery and a timed restore, one worker role, and PostgreSQL search (D-07). A search engine only if benchmark T-08 fails; Multi-AZ at the Growth gate or at the written order threshold (C-42); Valkey, a replica or a search cluster at the Scale tier, each only when its trigger fires.
9. **Do not keep two competing storefront implementations.** Inspect the actual repository and choose one primary frontend. Preserve useful work; do not delete based on an old plan.
10. **Every import, price calculation, supplier order and payment transition must be observable and auditable.**
11. **Never call or test `order!createOrder.do` live.** It creates a real, paid supplier order and Sunsky has no cancel API. Use WireMock. The Launch build contains no live call at all: a person places each supplier order on Sunsky's website and records the number (D-40). A live call is Growth work (LUX-084) and needs an Owner decision (C-23) and Sunsky's written test and cancel procedures (S-17, S-18, S-19) (Part 2 §A6).
12. **Never place a Sunsky key or secret in a document, code, test, fixture, log, frontend or committed env file.** The pair that was shared in chat must be rotated first (LUX-010). The only home for the new pair is the backend secrets `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`.
13. **Make no claim a test has not earned.** Any rate, price, date or count without its sample size, window and method is an Estimate, not a measurement (§0.2).
14. **Do not build a Growth or Scale item while a Launch item is unfinished.** A Growth item starts only after gate G7, and a Scale item only when its trigger is recorded (Part 2 §A13).
15. **Every Launch requirement has an acceptance criterion, a ticket and a test.** They are the REQ rows of Part 2 §24.6. Put the REQ id in the ticket, and write the test first for money, tax, signing, publishing, permissions and OTP.

## 0.2 Evidence labels

Use these labels in tickets, code comments and decision records:

These are the labels of Part 2 §A0.3. Use exactly these.

- **[Confirmed]:** stated in an official document or shown in a recorded test with the call, the date and the response kept. Confirmed only for the conditions tested (rate, window, sample size).
- **[Measured]:** our own measurement, with the sample size `n`, the time window and the method written next to it. Without `n` and window it is an Estimate.
- **[Assumption]:** treated as true until someone confirms it. It has a matching row in the register. **[Estimate]**, **[Proposal]** and **[Calc]** are Assumptions: an Estimate is calculated from measured numbers and could be off by a factor of two; a Proposal is a value the Owner must approve; a Calc is plain arithmetic on stated inputs.
- **[Decision]:** a choice made in the plan, with reasons and alternatives (Part 2 §5, `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`). It is a plan default, not an Owner approval. It becomes binding only when the Owner approves it or Part 2 §A lists it as an engineering rule. No decision is Owner-approved today.
- **[Open]:** needs an answer from the Owner, Sunsky, a professional or a test before dependent work starts.
- **[Verified-P] / [Verified-S]:** an external fact checked on a primary source / only on a secondary source.

Never convert an assumption into a confirmed fact merely because the code has been written around it.

## 0.3 Required engineering documents

The repository layout, including `docs/`, is Part 2 §25.5. These are the documents this handbook expects to exist there:

```text
docs/
  newplan.md  ARCHITECTURE.md  API_CONTRACT.md  DATABASE_SCHEMA.md  TESTING.md
  architecture/
    adr/        ADR-001-architecture-and-tiers.md, ADR-002-search-engine.md,
                ADR-003-high-availability.md, ADR-004-supplier-ordering.md,
                ADR-005-frontend-baseline.md, ADR-006-pricing-and-fees.md, then any later ADRs
    (C4 diagrams, data flow, threat model)
  sunsky/       API contract, field mapping, rate-limit evidence, ordering runbook,
                written answers from Sunsky
  runbooks/     deployment, backup and restore, incident response, catalogue sync
  operations/   routines, disaster-recovery drills, on-call
  migration/    repository baseline, existing-site audit, redirect map
  design/ · compliance/ · api/ · archive/   as in Part 2 §25.5
```

Each ADR must include: context, problem, options, decision, reasons, consequences, risks, date, owner and status. ADR-001 to ADR-006 are proposed in `docs/upgrade/05_ARCHITECTURE_CHALLENGE.md`; they are accepted, changed or rejected by the Owner. Decisions are in Part 2 §5 and `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`. Open questions (139 items, each with an owner, the work or gate it blocks and a default to use meanwhile) are in Part 2 §35, `docs/v5/02_CLIENT_DECISION_REGISTER.md` and `docs/v5/03_SUNSKY_VERIFICATION_REGISTER.md`. Risks are in `docs/v5/04_RISK_REGISTER.md`; requirement-to-ticket-to-test traceability is in `docs/v5/05_REQUIREMENTS_TRACEABILITY_MATRIX.md`.

---

# 1. Project baseline and repository discovery

## 1.1 Do not assume the repository still matches the old audit

The original plan described a committed Next.js application in Git history and a current Vite prototype. That was a point-in-time observation. Before changing anything, inspect the current working tree and remote state.

This is spike T-12 and ticket LUX-012 (Part 2 §25.7). The uncommitted prototype must be preserved on a branch and pushed before anything is restructured (Part 2 R-20).

Run and save the output:

```bash
git status --short --branch
git log --oneline --decorate -20
git remote -v
git branch -a
find . -maxdepth 3 -type f | sort
```

Inspect:
- package manifests and lockfiles;
- frontend entry points and route structure;
- backend build files and Java version;
- database migrations;
- environment variable names (never print secret values);
- API clients and existing Sunsky integration;
- tests and CI workflows;
- deployment configuration;
- uncommitted changes and ignored files.

Create `docs/migration/repository-baseline.md` with:
- commit hash;
- active branch;
- frontend framework and version;
- backend framework and version;
- Java runtime;
- database and migration tool;
- existing implemented features;
- incomplete features;
- tests that currently pass;
- known defects;
- files that must not be deleted;
- proposed keep/rework/replace decision for each major area.

## 1.2 Frontend selection gate

Choose exactly one production storefront. Evaluate the current Vite prototype and any Next.js implementation against:
- existing code quality and completeness;
- SEO and server-rendering needs;
- route and product-page requirements;
- team familiarity;
- build and deployment complexity;
- cost of migration;
- accessibility and performance;
- existing visual design work.

Do not choose Next.js merely because SEO is important; do not keep Vite merely because it already exists. Record the choice in an ADR. If Vite is retained, document the SEO rendering strategy and validate it with real crawlers. If Next.js is retained, avoid a second independent storefront. Until ADR-005 is approved, the plan's target is Next.js 16 (Part 2 D-09, §A5).

## 1.3 Baseline quality gate

Before feature development:
- the project builds from a clean checkout;
- unit tests run;
- integration tests can start against a disposable database;
- lint and formatting pass;
- secrets are absent from tracked files;
- `.env.example` lists variable names and safe placeholders only;
- CI is reproducible;
- local setup instructions work on a second machine or clean environment.

**Deliverable:** a verified repository baseline, not a speculative rewrite.

---

# 2. Recommended starting architecture

## 2.1 Logical architecture

Start with a modular monolith and separately controlled background jobs:

```text
Customer browser
      |
      v
Storefront application
      |
      v
Luxtronics API (Spring Boot modular monolith)
      |             |              |
      v             v              v
PostgreSQL       Search index    Object storage
      ^             ^              ^
      |             |              |
      +-------- Import / media workers
                    |
                    v
               Sunsky API

Admin user ---> Admin area ---> Luxtronics API
Payment provider ---> Verified payment webhook ---> Order/payment module
```

The frontend must not call Sunsky directly. Sunsky credentials remain server-side. Search, product pages and category browsing use Luxtronics data.

## 2.2 Start with these deployable units

For the first release:
1. one storefront;
2. one Spring Boot API;
3. one PostgreSQL database;
4. the worker role of the same backend artifact (`app.jar` with the `worker` profile, Part 2 §8.4), with strict concurrency control;
5. PostgreSQL full-text and trigram search behind `SearchPort` (D-07); a search engine is added only if benchmark T-08 fails;
6. one object-storage bucket for processed product media;
7. the admin console: the `(admin)` route group of the same storefront app, answering only on `admin.luxtronics.in` behind Cloudflare Access and TOTP, while `www` returns 404 for `/admin` (Part 2 D-10). It is not a second application.

Do not add Redis/Valkey, a separate search service, multiple independently deployed microservices, multiple worker pools, a service mesh, or a complex event platform. Valkey and a search engine are Scale-scope items with measured triggers (Part 2 §23.5).

## 2.3 Suggested technology baseline

The versions and libraries are pinned in Part 2 §A4.1 and §8.2: Java 25, Spring Boot 4.2 with Spring Modulith, PostgreSQL 18 with Flyway, Spring Data JDBC and `JdbcClient` (no JPA, D-36), JobRunr and ShedLock for jobs (D-23), Next.js 16 for the storefront subject to ADR-005 (D-09), PostgreSQL search first and Meilisearch only if benchmark T-08 requires it (D-07), S3-compatible object storage with imgproxy (D-37), and minimal OpenTofu (database, bucket and secrets only) at Launch (D-21). Boot 4.2 reached general availability weeks before this plan, so the library list is checked in the one-day compatibility spike T-22 before Phase 1 (R-34). Re-check the versions at G0. Do not target a database major version that is only in a managed-provider preview. Change a pinned version only through an ADR.

---

# 3. Monorepo and project structure

The target layout is Part 2 §25.2 to §25.5 (generated into §22 below as "Part 2 §25"). In short:
- one repository with two toolchains: pnpm workspaces and Turborepo for TypeScript (`apps/storefront`, which holds the `(admin)` route group; `packages/ui`, `packages/api-client`, `packages/config`, `packages/utils`), and a Maven multi-module build for Java (`backend/sunsky-client`, `backend/app`);
- Java package root `in.luxtronics`. One artifact, `app.jar`, runs as the `api` or the `worker` role (Part 2 §8.4). There is no separate importer program;
- `infra/` (Docker, OpenTofu, k6, scripts), `e2e/` (Playwright) and `docs/` (§0.3);
- the repository you inspect in §1 may look different today (a `frontend/` folder, the Vite prototype). Part 2 §25.7 gives the moving steps. Adapt names to the repository rather than moving files mechanically.

### Module boundaries

The module list is Part 2 §8.3: **seven modules plus `shared`** (D-42). The 21 responsibilities of the earlier plan are kept as **areas**, sub-packages that each keep their own database schema and facade. Names used elsewhere in this handbook map to them as follows.

| This handbook says | Part 2 module and area (schema) |
|---|---|
| supplier | `supplier` |
| catalogue | `catalog` (area `catalog`) |
| pricing | `pricing` (area `pricing`) |
| availability | `fulfillment` (area `inventory`: own stock and the delivery-ETA engine) and `catalog.variant.availability` |
| media | `catalog` (area `media`) |
| search | `catalog` (area `search`) |
| cart, checkout, import requests | `commerce` (areas `cart`, `checkout`) |
| orders | `commerce` (area `order`, schema `sales`) |
| payments | `commerce` (area `payment`) |
| customers, order-lookup OTP, consents | `customer` (area `customer`) |
| compliance | `catalog` (`compliance_doc` and the publish gate, Part 2 §7.2) |
| analytics | `ops` (area `reporting`) |
| admin | `ops` (area `admin`) |
| tax and invoices | `pricing` (area `tax`) |
| fulfilment, receiving, shipping | `fulfillment` (area `fulfillment`) |
| notification | `customer` (area `notification`) |
| content, seo | `catalog` (areas `content`, `seo`) |
| enrichment, marketing, review | Growth: `catalog.enrichment`, `commerce.marketing`, `commerce.review` |

Cross-module calls go through a facade or an event. Cross-area calls inside a module go through the area's facade too. ArchUnit enforces the area-slice rule and Spring Modulith `verify()` enforces the module rule.

- `supplier` holds Sunsky transport, authentication, throttling, raw response capture and the supplier-order adapter. It must not contain storefront-specific business rules.
- `media` handles ZIP acquisition, safe extraction, image validation and metadata.
- `checkout` validates and orchestrates; it does not call the payment provider or Sunsky directly.

No module reaches into another module's internals or tables, and no area reaches into another area's tables. Others use only the facade, the DTO records and the events. `ApplicationModules.verify()` and the ArchUnit area rule fail the build if one does (Part 2 §8.3).

---

# 4. Domain model and database implementation

## 4.1 Identity model

Use three different identities:
- **Supplier SKU:** one Sunsky `itemNo`, often one model/colour/variant.
- **Product family:** related SKUs grouped using supplier grouping fields such as `groupItemNo`, subject to validation.
- **Storefront product:** the Luxtronics-managed product page. It may group supplier SKUs, may have manually curated content and can remain even if one supplier SKU is retired.

Never use supplier display name as a unique identifier.

## 4.2 Core tables

The authoritative tables, columns and constraints are Part 2 §10. The table below is this handbook's logical view, mapped to them. Final column types and indexes are confirmed against actual Sunsky payloads and query patterns.

| Logical table | Purpose | Part 2 table |
|---|---|---|
| `supplier_item` | Latest normalised supplier SKU state | `supplier.product` |
| `supplier_item_snapshot` | Historical supplier changes | `supplier.product_change` (90 days) |
| `supplier_category` | Original supplier categories | `supplier.category` |
| `store_category`, `category_mapping` | Luxtronics taxonomy and the mapping to it | `catalog.store_category`, `catalog.category_mapping` |
| `product_family`, `product_variant` | Storefront product and its SKUs | `catalog.product`, `catalog.variant`, `catalog.variant_device` |
| `product_content` | Customer-facing content | Columns on `catalog.product` (title, description, highlights, specs, `content_version`); no separate locale table until Hindi (Growth, LUX-073) |
| `product_media` | Images and derivatives | `media.asset`, `media.product_asset`, `media.fetch_queue` |
| `price_rule`, `price_quote` | Versioned pricing inputs and the computed price | `pricing.fx_rate`, `duty_rate`, `freight_rate`, `cost_profile`, `margin_profile`; `pricing.variant_price`, `pricing.price_history`; the checkout quote lives in `checkout.session`; an import request and its quote live in `sales.import_request`, `import_request_line` and `quote` (Part 2 §10.2) |
| `availability_snapshot` | Availability evidence | No snapshot table: `supplier.product` (status, `lead_time_level`), `catalog.variant.availability`, `inventory.stock_level` |
| `compliance_review` | Compliance evidence | `catalog.compliance_doc`, with the publication state `BLOCKED_COMPLIANCE` |
| `sync_job`, `sync_checkpoint`, `sync_error` | Import jobs, resume points, failures | JobRunr tables, `supplier.sync_cursor`, `supplier.dead_letter` |
| `customer` | Contact and consent. No password at Launch (D-41) | `customer.otp_challenge`, `consent`, `data_request`; accounts and `credential` are Growth (LUX-086) |
| `cart` / `cart_item` | Cart | `cart.cart`, `cart.cart_item` |
| `customer_order`, `order_line` | Orders | `sales.customer_order`, `sales.order_line` |
| `supplier_order` | External order attempt | `fulfillment.supplier_order`, `supplier_order_line` |
| `payment_transaction` | Payment lifecycle | `payment.payment`, `payment.webhook_inbox` |
| `audit_event` | Sensitive and admin actions | `admin.audit_log` |

## 4.3 Database rules

- Use migrations only; never manually patch production schema.
- Store rupees as integer paise (`_paise`), supplier dollars as `numeric(12,4)` (`_usd`) and percentages as basis points (Part 2 §10.1). Never use binary floating point for money.
- Store timestamps in UTC; render to the configured business timezone.
- Keep original supplier payloads in restricted raw storage when retention is justified; do not expose them to the storefront.
- Use `payload_hash` to avoid rewriting unchanged rows.
- Use unique constraints for supplier + item number.
- Add indexes only for measured query patterns.
- Use soft retirement/tombstones for supplier-deleted records so historical orders remain interpretable.
- Keep supplier raw status and Luxtronics sellability decision in separate fields.
- Keep price calculation inputs and formula version for every customer quote/order.
- Keep immutable order-line snapshots: product title, selected variant, SKU, unit price, taxes, shipping and discounts at purchase time.

## 4.4 Import transaction design

Do not keep one database transaction open while making a slow supplier API request.

For each page:
1. request page from Sunsky;
2. validate HTTP status and payload schema;
3. persist raw response or an auditable reference;
4. transform each record;
5. upsert in a bounded transaction;
6. write page-level counts and errors;
7. advance checkpoint only after the page is safely persisted;
8. emit metrics.

A crash before checkpoint advancement must safely replay the page. Upserts and deduplication must make replay idempotent. Part 2 §9.5 and §9.7 give the staging-table and `MERGE` design.

---

# 5. Sunsky connector and catalogue ingestion

## 5.1 Connector responsibilities

Implement a dedicated `SunskyClient` behind an interface. It owns:
- authentication and secret injection;
- request signing/headers as required by the supplier contract;
- request timeout;
- retry classification;
- rate limiter;
- correlation IDs;
- response parsing;
- schema validation;
- raw response metadata;
- supplier error mapping.

Do not spread Sunsky-specific request formats across catalogue services. The library is `backend/sunsky-client` (Part 2 §9.1). Every call is a form-encoded POST signed with MD5 over the sorted parameter values (F1, F2), so the golden signing test comes first.

## 5.2 Rate limiting and concurrency

The audit measured a safe tested interval of approximately 1 request per 1.5 seconds in its test conditions. This is not a guaranteed contractual limit. Until Sunsky confirms a limit:
- configure one in-flight request;
- enforce a global minimum interval;
- use conservative connect/read timeouts;
- use bounded retries only for safe read operations;
- apply exponential backoff with jitter for transient errors;
- pause on repeated errors. Sunsky reports errors as HTTP 200 with an error envelope, and throttling and invalid parameters both return an empty message (F3, F5), so count envelope errors and not only HTTP codes;
- expose current request rate, latency, error rate and backoff state.

Do not let multiple app instances bypass the global rate limit. If the importer becomes distributed, use a single-owner lease or central limiter. The gateway is Part 2 §9.3 (token bucket, lanes P0 to P4), and the soak test T-01 sets the real rate.

## 5.3 Initial ingestion sequence

These are ingestion steps, not project phases. The only phase numbers are those of §17.

**Step 1 — contract validation** (project Phases 0–2; spikes T-01 to T-05)
- confirm API credentials and account permissions;
- verify exact endpoint parameters;
- test page size, ordering, filters and timestamp semantics;
- verify how status values map to valid, out-of-stock and deleted;
- verify whether `leadTimeLevel=1` means out of stock for every category;
- verify pagination repetition behaviour and partition strategy;
- establish written rate/concurrency guidance.

**Step 2 — controlled pilot** (project Phase 2)
- select representative categories;
- ingest 2,000–5,000 SKUs;
- store raw payload and normalized fields;
- verify pagination and duplicates;
- compare local record count to supplier results;
- test resume after forced crash;
- test out-of-stock and deleted records;
- test product grouping and variant mapping.

**Step 3 — partitioned backfill** (Launch mirrors the chosen category partitions and their ancestors only; the whole catalogue is a Growth option, Part 2 D-02)
- split catalogue into supplier-supported category/status partitions;
- persist one checkpoint per partition;
- record min/max item key and supplier timestamp;
- detect repeated pages and cursor loops;
- deduplicate by supplier item number;
- record unresolved gaps;
- reconcile partition totals.

**Step 4 — incremental updates**
- use the supplier's documented update-time filter if reliable;
- apply an overlap window to avoid missing boundary updates;
- deduplicate by item number + supplier update version/hash;
- periodically reconcile partitions with full scans;
- track update lag and stale SKU count.

**Step 5 — controlled scale**
- increase volume only after request throughput, DB write rate, image throughput and reconciliation are measured;
- do not promise a two-hour freshness SLA until a representative sustained benchmark proves it.

## 5.4 Handling the observed pagination ceiling

The audit observed silent repetition after roughly one million records in a query. Treat this as a hard risk until supplier confirms otherwise.

Implement:
- category partitioning where available;
- status partitioning where valid;
- stable item-number ranges if supported;
- no sort parameter exists; with `gmtModifiedStart` results arrive in ascending order (F9), so test that order rather than assume it;
- page fingerprinting;
- repeated-page detection;
- duplicate-rate alerts;
- per-partition totals;
- a reconciliation report showing expected, received, unique, duplicate, rejected and unresolved counts.

A `99.5% complete` threshold must not hide unexplained gaps. Every missing range or count discrepancy must have an explicit explanation, supplier ticket or retry action.

## 5.5 Status handling

Do not silently discard records merely because they are not currently purchasable.

Recommended policy, pending supplier confirmation:
- supplier status representing valid/active: import;
- supplier status representing out-of-stock: import and retain, but do not automatically sell;
- supplier status representing deleted: retain as a tombstone/retired record for history and reconciliation;
- unknown status, including documented status 4 ("Hidden, too old"): quarantine and alert; do not infer (Part 2 §A2).

The supplier status mapping must be tested against actual records and documented.

## 5.6 Retry safety

| Operation | Automatic retry? | Rule |
|---|---|---|
| Product/category read | Yes, bounded | Only transient failures; respect rate limiter |
| Image ZIP read | Yes, bounded | Retry only after checking partial-file integrity |
| Price/freight quote | Usually yes, bounded | Recompute and record quote time |
| Supplier order create | **No blind retry** | Unknown outcome requires reconciliation |
| Payment create/capture | Provider idempotency only | Use provider idempotency key and webhook reconciliation |
| Refund | Controlled workflow | Idempotent provider reference and audit trail |

---

# 6. Product grouping, category mapping and content

## 6.1 Grouping pipeline

1. ingest SKU records;
2. identify candidate family using `groupItemNo`;
3. verify family consistency (brand, model, product type);
4. identify variant dimensions (colour, capacity, size, plug type, etc.);
5. detect duplicate or malformed grouping;
6. create/update product family;
7. link variants;
8. flag ambiguous families for manual review;
9. publish only when content and eligibility rules pass.

Never merge products solely because their titles look similar. Never group across materially different models just to reduce page count.

## 6.2 Category mapping

Create a Luxtronics taxonomy designed around customer shopping behaviour, not the supplier's raw category tree.

Mapping workflow:
- import supplier category tree;
- map source category to destination category;
- store mapping confidence and provenance;
- review low-confidence mappings;
- support multiple source categories mapping to one store category;
- prevent circular parent relationships;
- maintain redirects when category slugs change.

## 6.3 Product content

Separate supplier attributes from Luxtronics editorial content. Do not overwrite manual copy during supplier sync.

Product content states:
- machine-imported;
- needs review;
- approved;
- rejected;
- archived.

AI-generated descriptions must be treated as drafts, checked against source attributes, and reviewed before being used for regulated/safety-sensitive claims.

---

# 7. Product eligibility: discoverable, purchasable and indexable

Use independent state dimensions. In Part 2 they are stored as: discoverable = `catalog.publication.state` (`PUBLISHED`, or `SUPPRESSED` shown as unavailable); purchasable = `catalog.variant.availability` plus, for import lines, a fresh quote that has not expired (the request, quote and payment-link process of Part 2 §13.0a; a live quote inside checkout is Growth scope, LUX-085); indexable = `catalog.product.is_indexable` (quality score at or above the index threshold, Part 2 §17.1).

## 7.1 Discoverability

A product can appear in search/browse when:
- supplier record is valid enough to display;
- minimum title/category data exists;
- the record is not deleted;
- the product family is valid;
- the display policy permits it.

A discoverable item may be marked “currently unavailable”, “contact us” or “not yet available for online order”, depending on the approved customer policy.

## 7.2 Purchasability

A SKU can be purchased only when all required checks pass:
- supplier record is active;
- for import lines, current supplier availability is verified by the fresh quote taken after the customer's request and still unexpired when the customer pays (Part 2 §13.0a, D-39); a live quote inside checkout is Growth scope (LUX-085). For stocked lines, own stock covers it;
- current price/freight quote is valid;
- shipping route to customer destination is supported;
- compliance review is approved;
- image/content rules are satisfied where required;
- local inventory or supplier fulfilment route is confirmed;
- checkout policy permits the fulfilment method.

If a fresh quote cannot be obtained (supplier error, timeout, or the quote has expired), no payment link is sent and none is accepted. The request stays open or goes to staff review; the customer is not charged. At Launch no shopper waits on a supplier call, so there is no checkout timeout to handle; the 3 s timeout of Part 2 §13.2 belongs to Growth instant checkout.

## 7.3 Search-engine indexability

A page is indexable only when it provides real customer value:
- complete and accurate content;
- unique title/description;
- canonical family URL;
- meaningful imagery or sufficient product information;
- valid availability messaging;
- no thin or duplicate content;
- compliance and selling policy approved.

Noindex internal search pages, filter combinations and low-value supplier-generated pages unless there is a deliberate SEO strategy.

---

# 8. Pricing engine

## 8.1 Separate raw cost from customer price

Store every component separately:
- supplier product price;
- supplier currency;
- FX rate and source;
- freight estimate/quote;
- customs and import cost assumptions;
- GST/tax treatment;
- payment processing cost;
- packaging and local delivery;
- return/RTO allowance;
- marketing or channel cost where applicable;
- target contribution margin;
- rounding and promotional adjustment.

## 8.2 Formula design

Use a versioned pricing formula. Do not hard-code a single percentage discount or universal markup.

A generic model:

```text
landed_cost =
    supplier_cost_in_INR
  + international_freight
  + customs_and_import_cost
  + handling_and_clearance
  + local_fulfilment_cost
  + payment_cost
  + expected_return_allowance

selling_price =
    price_required_to_cover_landed_cost_and_target_margin
```

The actual formula, tax base, customs method and margin policy must be approved by the client and qualified finance/customs professionals. **This sketch is not the implementation spec.** The formula to implement is Part 2 §12.2: the payment fee is charged on the gross amount, margin is a share of the net price, the account discount (F20) and the freight table (T-10) are inputs, and import IGST is shown both ways.

## 8.3 Quote lifecycle

- price quote has `quoted_at`, `expires_at`, source and formula version;
- cart stores a quote snapshot;
- checkout revalidates the price of stocked lines (import lines are not in the checkout; they are paid through a payment link bound to a quote);
- if price changes, show the customer the new total and ask for confirmation;
- order stores immutable unit price and cost breakdown;
- analytics tracks realised contribution margin.

**Import requests (Part 2 §13.0, D-39).** The quote above is taken **after** the customer's request, not at add-to-cart:
- the request is submitted with a verified contact; nothing is charged;
- the system takes a fresh Sunsky quote (job J15, lane P2, off the checkout path), prices it with the formula version in force and freezes `quote_snapshot`;
- a quote valid for about 24 h is sent automatically when it is within ±3% of the indicative price, above the margin floor, above the per-order contribution floor and above the minimum basket (D-45, C-44); otherwise staff review it and send, adjust or decline;
- the payment link is bound to the snapshot, and payment is accepted only before `quote_valid_until`; a late payment is refunded, not fulfilled;
- the guards above are Proposals until the Owner supplies the numbers (C-44).

---

# 9. Availability, delivery and fulfilment

## 9.1 Availability model

Never display an exact quantity unless the source actually provides it.

Possible customer-facing states:
- available for immediate local dispatch (only if local inventory proves it);
- supplier availability confirmed, dispatch estimate pending;
- supplier lead time indicated;
- currently unavailable;
- availability check required;
- unavailable for the delivery postcode.

Use clear language and avoid false precision. Part 2 §13.2 gives the exact values (`IN_STOCK`, `IMPORT_ON_ORDER`, `ON_REQUEST`, `UNAVAILABLE`) and what the storefront shows for each.

## 9.2 Fulfilment strategy is a client decision

Do not implement a presumed Noida warehouse or import-on-order model until the client confirms:
- importer of record;
- IEC and GST setup;
- warehouse location and operator;
- customs broker;
- product inspection and returns process;
- customer delivery SLA;
- who bears damage/loss risk;
- working capital and supplier payment method.

Direct supplier dropship, bulk import to warehouse and hybrid fulfilment are distinct operating models. Their feasibility must be checked with Sunsky and qualified professionals. The plan default, pending C-01, C-08 and C-37, is **stocked items plus import-on-request** with Luxtronics as importer of record.

## 9.3 Order state machine

Keep three state machines separate: customer order lines, supplier orders and payments. The authoritative diagrams are Part 2 §13.6.

Customer order lines: `PENDING_PAYMENT → CONFIRMED →` then either `ALLOCATED_STOCK` (stocked) or `AWAITING_SUPPLIER → SUPPLIER_ORDERED → IN_TRANSIT_INTL → IN_CUSTOMS → RECEIVED` (import), then `PACKED → SHIPPED → DELIVERED`. Exits: `CANCELLED`, `RTO`, `RETURN_REQUESTED`, `RETURNED`, `REFUNDED`. The order's status is rolled up from its lines.

Import requests (Launch): `REQUESTED → QUOTING → (REVIEW) → QUOTED → PAID`, or `EXPIRED`, `DECLINED`, `WITHDRAWN`. A paid request becomes a customer order whose import lines then follow the line states above.

Supplier orders: `DRAFT → REVIEW → APPROVED → SUBMITTED → PAID → SHIPPED`. **At Launch** `APPROVED → SUBMITTED` is a person placing the order on Sunsky's website and recording the order number in the console (D-40). `SUBMITTING`, `FAILED` and `UNKNOWN_OUTCOME` exist only for the Growth `createOrder` path (LUX-084). `CANCELLED` follows a procedure that is pending S-18, because there is no cancel API.

Never assume a customer payment guarantees a supplier order.

---

# 10. Images and media pipeline

## 10.1 Pipeline

```text
Sunsky image ZIP
   -> download to temporary storage
   -> verify HTTP result and ZIP integrity
   -> scan archive entries
   -> reject path traversal / unsafe files
   -> extract to isolated workspace
   -> validate MIME type and image decoder
   -> inspect dimensions and file size
   -> compute checksum
   -> create normalized derivatives
   -> upload originals/derivatives to object storage
   -> persist media metadata
   -> publish media only after success
```

## 10.2 Security and quality

- reject `../` and absolute archive paths;
- enforce maximum ZIP size and extracted-size limits;
- prevent ZIP bombs;
- allow only approved image formats;
- decode and re-encode images where practical;
- strip unnecessary metadata;
- validate image dimensions;
- deduplicate by checksum;
- keep temporary files outside public web roots;
- use random or content-addressed object keys;
- never trust supplier file names as storage paths.

## 10.3 Progressive image acquisition

Prioritise:
1. products in the launch catalogue;
2. products with meaningful customer traffic;
3. products selected by merchandising;
4. the remainder only after quota and storage economics are known.

Record per-SKU image state: `NOT_REQUESTED`, `QUEUED`, `DOWNLOADING`, `VALIDATING`, `READY`, `FAILED`, `RETRY_WAIT`, `RIGHTS_BLOCKED`. This is the minimum. The real queue is `media.fetch_queue` (Part 2 §10.2, §16); keep these states or map them to its states.

The estimate of 1–2 TB for the entire catalogue is not a purchase instruction. Measure the pilot and obtain written image quota/rights clarification.

---

# 11. Search and storefront implementation

## 11.1 Search requirements

Support:
- product name and model search;
- SKU search for support/admin;
- brand and category filters;
- price range;
- availability state;
- sort by relevance, price and recently updated;
- typo tolerance where supported;
- synonyms and common spelling variants;
- pagination/cursor navigation;
- empty and no-result states.

The search design is Part 2 §15: behind a `SearchPort`, PostgreSQL full-text first (D-07). Do not claim bestseller ranking without sales data. Do not sort by fabricated popularity.

## 11.2 Storefront pages

Required page families:
- home;
- category landing;
- category listing;
- search results;
- product family detail;
- cart;
- checkout;
- import request page (`/request/[requestNo]`: status, quote, pay);
- order lookup (`/track`: order number plus a one-time code; no account at Launch, D-41);
- privacy request (`/privacy-request`);
- help/contact/shipping/returns/privacy/terms pages;
- Growth: sign-in, account, order history, device hubs, brand pages, collections and guides (LUX-086, LUX-088). Launch has the category and product pages and one sitemap.

The URL map is Part 2 §14.1.

Product detail page should include:
- product title and brand/model;
- gallery with fallbacks;
- variant selector;
- clear price and tax/shipping messaging;
- availability/delivery statement;
- specification table;
- warranty/returns information approved by the client;
- the legal declarations block: importer, country of origin, net quantity, MRP where applicable and customer care (Part 2 §14.2);
- add-to-cart for stocked lines, or "request this item" for import lines;
- related products only when relationship is real.

## 11.3 Frontend engineering standards

- typed API response models;
- central API client with timeout and error normalization;
- loading, empty, error and retry states for every async page;
- client-side validation for usability and server-side validation for security;
- accessible keyboard navigation and labels;
- responsive layouts;
- image lazy loading and responsive derivatives;
- no supplier API key or privileged endpoint in browser bundles;
- avoid duplicating business logic in frontend;
- analytics events must not contain secrets or sensitive payment data.

---

# 12. API contract and backend workflow

The contract is Part 2 §26 (conventions, endpoints, errors, idempotency). The OpenAPI file generated from the backend is the source of truth for clients (Part 2 §25.1). Base paths: `/api/v1` (storefront), `/admin/api/v1` (staff, Part 2 §26.3) and `/webhooks/{provider}`. The endpoints a developer meets first:

```text
GET    /api/v1/categories/{path}
GET    /api/v1/products/{id}
GET    /api/v1/search
POST   /api/v1/availability/check
POST   /api/v1/import-requests                          (idempotent; nothing is charged)
POST   /api/v1/lookup/otp/send  and  /verify           (order lookup, no account)
GET    /api/v1/lookup/orders/{orderNo}                 (lookup session only)
POST   /api/v1/checkout/sessions
POST   /api/v1/checkout/sessions/{id}/place-order      (idempotent)
POST   /api/v1/payments/razorpay/verify
POST   /api/v1/privacy-requests
```

API rules:
- use DTO records, never database rows or aggregates directly (there is no JPA, D-36);
- validate every request;
- enforce authorization on every admin endpoint;
- paginate large collections;
- use consistent error codes and correlation IDs;
- rate-limit sensitive endpoints;
- never expose supplier raw payloads or internal exception traces;
- add idempotency keys to checkout/order-creation operations;
- document request/response examples in OpenAPI;
- return errors as RFC 9457 `application/problem+json` with a stable `code` (Part 2 §26.1).

---

# 13. Payments and supplier-order safety

## 13.1 Payment integration

Implement payment only after provider, merchant account, settlement, refund and webhook requirements are approved. Razorpay is the primary gateway (Part 2 D-17); the flow is Part 2 §19.2.

- create the payment order or payment link on the server (for an import request, only for an unexpired `QUOTED` request, Part 2 §19.2);
- use provider idempotency keys;
- verify webhook signatures;
- store raw webhook event ID and processing state;
- reject duplicate webhook processing;
- reconcile delayed, missing and out-of-order events;
- never trust frontend “payment successful” state;
- do not store card numbers or CVV;
- maintain refund state independently from order state.

## 13.2 Supplier order creation

**At Launch none of this is built as a live path** (D-40, LUX-052): the order connector exists only against WireMock, and a person orders on Sunsky's website. The rest of this section is the specification for the Growth path (LUX-084) and the rule that keeps the Launch build safe.

The supplier order-creation API (`order!createOrder.do`) has never been observed to succeed or fail. The audit made one empty-parameter call that created nothing. That is not a precedent. A real call creates a paid order, Sunsky has no cancel API, and nobody knows the response shape.

**The rule (Part 2 §A6, §9.10).** No live call is made by anyone until all four are on file: an Owner decision (C-23), Sunsky's written test or sandbox procedure (S-17), Sunsky's written cancel procedure (S-18), and confirmation of whether Sunsky stores our own order reference (S-19). Until then:

1. build the order connector against WireMock stubs written from the documentation only, and tag every such test `@Documented` so nobody mistakes it for a contract test;
2. keep `SUNSKY_CREATE_ORDER_ENABLED=false` in every environment, production included;
3. require explicit human approval for every order once live ordering is allowed, with a daily cap and a second approver above a limit;
4. re-quote every line immediately before submission and stop if a price rose past the tolerance or a line became unavailable;
5. document how to query and reconcile an order (`getOrderList`, `getOrderDetails`).

If a request times out after submission, set `UNKNOWN_OUTCOME`, block automatic retry, and reconcile by a person using proof of absence from the Sunsky order list.

---

# 14. Security and privacy implementation

- secrets stored in managed secret storage or environment injection;
- rotate supplier credentials if exposed;
- HTTPS everywhere;
- no customer password is stored at Launch (D-41): guest checkout with one-time codes (6 digits, 5 minutes, 5 tries, 3 sends per phone per 15 minutes, a Turnstile check after the second send, the same response whether or not an order exists). Argon2id applies only if Growth accounts are built (LUX-086);
- secure, HttpOnly, SameSite cookies with server-side sessions on PostgreSQL (Spring Session JDBC, Part 2 D-31); a lookup session lasts 30 minutes and is bound to one order;
- CSRF protection for cookie-authenticated state-changing requests;
- strict CORS allowlist;
- admin sign-in only on `admin.luxtronics.in`, through Cloudflare Access plus TOTP; the same routes return 404 on `www` (Part 2 D-10);
- role-based access control;
- least-privilege database accounts;
- parameterized queries;
- output encoding and content sanitization;
- upload validation;
- dependency and container scanning;
- audit logs for admin, price, compliance and order actions;
- retention and deletion policy for personal data;
- no payment card data in logs;
- backup encryption and access control.

Part 2 §20 and §21 add what this list lacks: DPDP rights handling, the CERT-In 6-hour incident report and 180-day India log retention (§20.6), and the compliance checklist.

Create a threat model covering account takeover, admin compromise, supplier key exposure, malicious ZIP files, price tampering, webhook spoofing, order duplication, SQL injection, XSS, CSRF, data leakage and denial of service.

---

# 15. Testing strategy and release gates

> **Single source.** The authoritative test list is Part 2 §24 (generated into §22 below as "Part 2 §24"), with the spike tests T-01 to T-24 in Part 2 §35.5 and the requirement-to-test map in Part 2 §24.6 (REQ-01 to REQ-48 for Launch, REQ-G1 to REQ-G9 for Growth). This section is the developer's short orientation. If the two differ, Part 2 §24 wins, and this section is corrected.

## 15.1 Test layers

**Unit tests**
- supplier field mapping;
- status mapping;
- family grouping;
- price formula;
- publish/purchasable/indexable rules;
- retry classification;
- state transitions.

**Integration tests**
- PostgreSQL migrations;
- repository upserts;
- import checkpoint resume;
- media pipeline;
- search indexing;
- cart and checkout;
- payment webhook idempotency.

**Contract tests**
- recorded Sunsky response fixtures;
- API schema drift;
- error response handling;
- supplier order request validation.

**End-to-end tests**
- browse → search → product → variant → cart;
- import request, quote, payment and order lookup;
- checkout of a stocked line;
- payment success/failure;
- admin review and publish;
- manual supplier-order list and number recording.

**Performance tests**
- product page read;
- category pagination;
- search query and facets;
- import DB write throughput;
- image processing throughput;
- concurrency and rate limiter;
- recovery after importer restart.

## 15.2 Required test cases

- duplicate supplier page;
- page repeats after the observed ceiling;
- malformed JSON;
- empty HTTP 404 body (F4);
- a new or missing response field (schema drift, F31);
- missing item number;
- unknown supplier status;
- deleted supplier SKU;
- out-of-stock item;
- lead-time ambiguity;
- supplier timeout;
- throttling shown as an HTTP 200 envelope with an empty error message (F3, F5), and a 429 if Sunsky ever sends one;
- 5xx response;
- invalid credentials;
- price change between cart and checkout;
- freight quote expiry;
- unsupported destination;
- failed image ZIP;
- ZIP path traversal;
- corrupt image;
- duplicate image;
- payment webhook replay;
- payment succeeded but browser closed;
- supplier order timeout with unknown outcome;
- customer cancellation/refund;
- admin without permission;
- an OTP cannot be used twice or after expiry, the fourth send in 15 minutes is refused, and a lookup session cannot read another order (IDOR);
- an expired quote cannot be paid, and a late payment is refunded;
- a mixed cart is split into one stocked order and one import request;
- a quote outside the ±3% tolerance, below the margin or contribution floor, or below the minimum basket goes to staff review;
- the same supplier-order number cannot be recorded twice;
- `/admin` returns 404 on the public host;
- no live `createOrder` call exists in the Launch build (a static check fails the build if one is added).

## 15.3 Release gates

These are the gates of Part 2 §A11 (G0 to G7) in developer terms. Part 2 Appendix E is the launch checklist.

Do not progress to the next scale stage until:
- data counts reconcile;
- no unexplained page gaps remain;
- checkpoint/replay works;
- importer is within confirmed supplier limits;
- product grouping quality is acceptable;
- pricing outputs have been reviewed;
- image rights and quotas are confirmed;
- product states are enforced server-side;
- backups have been restored successfully in a test;
- monitoring and alerts are active;
- security review is complete for the exposed surface.

---

# 16. Observability and operations

Track at minimum:

**Sunsky connector**
- requests/minute;
- latency p50/p95;
- HTTP status counts, and error-envelope counts by message (an empty message means throttling or invalid parameters, F5);
- retries and backoff duration;
- auth failures;
- last successful request;
- schema-drift count (F31);
- the rolling 180-day purchase total against the US$2,000 VIP line (F29, R-02).

**Catalogue sync**
- records received/upserted/unchanged/rejected;
- unique SKUs;
- duplicates;
- partition completion;
- checkpoint age;
- oldest unprocessed update;
- sync lag;
- unresolved discrepancy count.

**Media**
- ZIP downloads;
- failures;
- bytes downloaded;
- extracted bytes;
- validation failures;
- storage growth;
- image-ready percentage by launch cohort.

**Commerce**
- import requests by state, request age, quote expiry and request-to-paid conversion;
- the manual supplier-order list: lines waiting past the 14:00 cut-off;
- the Sunsky balance against upcoming orders (S-35);
- OTP sends and failures;
- return, defect and chargeback rates against the Owner's ceilings (C-41);
- price changes;
- payment success/failure;
- supplier order confirmed/rejected/unknown;
- refund pending age;
- orders requiring manual review.

**Infrastructure**
- API latency and error rate;
- database connections and slow queries;
- storage growth;
- CPU/memory;
- search latency;
- backup success;
- uptime.

Dashboards and thresholds are Part 2 §22.9 and §9.11. Create alerts for stale sync, repeated supplier errors, credential failure, unexplained record gaps, storage threshold, failed backups, stuck payments, import requests stuck in `QUOTING`, a low Sunsky balance, and (Growth) supplier orders in unknown state. Launch has Sentry, structured logs, uptime checks and a status page; tracing is Growth (LUX-090).

---

# 17. Implementation roadmap — developer work sequence

The following is the recommended engineering sequence. Durations are planning ranges, not contractual promises. Dependencies and client response time can change them.

**These are the phase numbers and gates of Part 2 §A11 and §32.1. They are the only phase numbers in either document.**

| Phase | Tickets | Effort (person-days) | Gate | What the gate proves |
|---|---|---|---|---|
| 0 Repository and decision baseline | 9 | 15–27 | G0 | The P0 questions are answered or defaulted in writing; the secret is rotated; the compliance census T-20 is delivered; the library spike T-22 passed |
| 1 Local platform foundation | 7 | 24–40 | Checkpoint (no gate ID, as in Part 2 §A11) | A reproducible local stack; no real credential in any repository |
| 2 Sunsky connector and pilot importer | 4 | 14–24 | G1 | Soak test T-01 done; image quota, content rights and `leadTimeLevel` answered (S-13, S-14, S-15) |
| 3 Catalogue and family model | 6 | 12–21 | G1 closed | Mirror checks visible; the catalogue specialist signs the pilot grouping |
| 4 Images, search, storefront | 8 | 31–52 | G2 | Search benchmark T-08 and the image plan T-17 |
| 5 Price, availability, eligibility | 4 | 15–25 | G3 | Freight table T-10; duty and GST confirmed by the broker and CA; compliance classes signed |
| 6 Cart, import requests, payment, orders (test mode) | 9 | 35–59 | G4 | Payment test mode passed; request and checkout rules signed (C-37) |
| 7 Operations, security, launch | 17 | 46–78 | G5, G6 | The manual supplier-order routine is tested with one real small order (G5); public launch (G6) |
| 8 Growth and scale | 18 | Growth 64–107; Scale 20–35 (separately) | G7 | Growth entry criteria written by the Owner, then a measured trigger per step |
| **Total, phases 0–7 (Launch scope)** | **64** | **192–326** (midpoint about 259) | | |

Effort is the sum of the ticket size bands in Part 2 §32.3a (S = 1–2, M = 3–5, L = 6–10, XL = 11–20 person-days) [Assumption, D-44]. The earlier 45–94 working-day figure is withdrawn. The calendar is stated once, in Part 2 §1.6: about 38–65 weeks for one full-time developer with AI help, or about 14–24 weeks for a team of 3–4 with about 30% coordination overhead. Neither has evidence behind it. Re-base after Phase 2.

## Phase 0 — repository and decision baseline (15–27 person-days, 9 tickets)

Tasks:
- inspect repository and deployment;
- capture current baseline;
- identify existing frontend/backend work;
- verify environment and build;
- create ADRs for frontend, backend structure, database and search;
- confirm supplier API access;
- list open client and Sunsky questions;
- start the compliance census T-20 (a document review of the categories against the notified lists, which sizes the launch range, D-43);
- run the library-compatibility spike T-22 (one day, on the real library list).

Exit criteria (gate G0):
- clean build and test baseline;
- the untracked prototype is backed up before any cleanup, and one ADR records which frontend is the production baseline (ADR-005, register row T-12);
- no destructive rewrite decision without evidence;
- accepted architecture tier and scope;
- the exposed Sunsky secret is rotated and a full-history secret scan is clean (LUX-010);
- the P0 register rows are answered or have a written default; blockers are assigned;
- the compliance census T-20 is delivered and the Launch catalogue size is set from it (D-43), not from a number chosen in advance.

## Phase 1 — local platform foundation (24–40 person-days, 7 tickets)

Tasks:
- establish local environment;
- configure PostgreSQL and migrations;
- add health/readiness endpoints;
- configure structured logs and correlation IDs;
- create module skeletons;
- add CI for lint, tests and build;
- configure safe secret handling;
- create seed data for local development.

Exit criteria:
- clean setup instructions work;
- migration from empty DB succeeds;
- CI passes;
- no secrets tracked.

## Phase 2 — Sunsky connector and pilot importer (14–24 person-days, 4 tickets)

Tasks:
- implement client interface;
- implement authentication and rate limiter;
- add schema fixtures;
- implement pagination and checkpointing;
- import 2k–5k pilot records;
- persist raw/normalized data;
- implement duplicate and page-repeat detection;
- build reconciliation report;
- test forced crash and resume.

Exit criteria (gate G1):
- the reconcile report lists every gap by partition and status with a cause or "unexplained"; there is no percentage target;
- no silent page loop;
- restart is safe;
- the soak test T-01 (one call per 1.5 s for at least 6 hours, then 1.2 s and 2.0 s) is recorded, with the error rate by minute;
- the freshness SLI (time from a change appearing in the Sunsky list to being visible in our database) has a pilot baseline, and targets are set from it (T-18);
- measured API and DB throughput documented.

## Phase 3 — catalogue and family model (12–21 person-days, 6 tickets)

Tasks:
- implement SKU/family identity;
- validate grouping;
- build category mapping;
- add manual review queue;
- add discoverability state;
- build category and product read APIs;
- seed customer-facing catalogue.

Exit criteria:
- product-family pages show correct variants;
- ambiguous groups are quarantined;
- supplier sync cannot overwrite curated copy.

## Phase 4 — images, search and storefront (31–52 person-days, 8 tickets)

Tasks:
- ZIP pipeline and security;
- image derivatives and object storage;
- search indexing and query APIs;
- home/category/search/product pages;
- responsive and accessibility pass;
- SEO/canonical/noindex rules;
- analytics events.

Exit criteria (gate G2):
- search benchmark T-08 meets p95 ≤ 100 ms at the stage's size, and the image plan T-17 is decided;
- customer journey works on mobile and desktop;
- no broken or unvalidated image path;
- search relevance reviewed against a test query set;
- product pages render without supplier API calls.

## Phase 5 — price, availability and eligibility (15–25 person-days, 4 tickets)

Tasks:
- implement quote model;
- implement pricing formula versioning;
- integrate supplier price/freight quote;
- implement availability state mapping;
- implement compliance review gates;
- implement destination eligibility;
- implement checkout revalidation.

Exit criteria (gate G3):
- named pricing fixtures pass, with import IGST shown both ways (Part 2 §12.3);
- the freight table T-10 and the account-discount sample T-11 are in; duty and GST come from the customs broker and CA;
- every published category has a compliance class from a named qualified person; unclassified categories cannot publish;
- every purchasable SKU has traceable current quote and eligibility evidence;
- supplier timeout cannot result in charged checkout;
- customer messaging is approved.

## Phase 6 — cart, import requests, payment and orders (35–59 person-days, 9 tickets)

Tasks:
- OTP verification and the guest order lookup (no accounts, D-41);
- cart persistence and the split of mixed carts;
- import requests, the fresh quote, the review queue and the payment link (D-39);
- order snapshot;
- payment integration and webhooks;
- reconciliation;
- admin order queue;
- the manual supplier-order list and number recorder (D-40); the order connector against WireMock only (LUX-052);
- cancellation/refund handling.

Exit criteria (gate G4, test mode):
- duplicate webhook cannot duplicate payment state;
- an expired quote cannot be paid, and a late payment is refunded;
- the order connector passes its WireMock contract tests and the Launch build contains no live path (§13.2); no live supplier order is made;
- refund/cancellation path tested;
- checkout honesty tests pass (no false urgency, no late fees, delivery shown as a range).

## Phase 7 — operations, security and launch (46–78 person-days, 17 tickets)

Tasks:
- production infrastructure;
- backup and restore test;
- monitoring/alerts;
- load and soak tests;
- security review;
- runbooks;
- staff training;
- staged release;
- rollback test.

Exit criteria (gates G5 and G6):
- the manual supplier-order routine (the 14:00 list, ordering on Sunsky's website, recording the number) is tested with one real small order, and the funding route for the Sunsky balance works (C-38, P-24) (G5). That test is also how S-36 is confirmed: ordering on Sunsky's website is an Assumption (D-40) until Sunsky answers S-36 and the first order shows the same balance, price and order record. S-18, S-30 and S-31 are answered in writing for Launch (S-35 at G4). A live API order is not part of Launch; it needs C-23, S-17, S-18 and S-19 in writing and the Owner's approval, and is Growth work (LUX-084, together with S-20, S-21, S-22, S-27 and S-28);
- the timed restore passed within the RTO and RPO (single-AZ, D-46);
- the stop criteria and fraud rules are signed (C-41), and a second technical person has done a restore (C-43);
- production go/no-go checklist (Part 2 Appendix E) signed (G6);
- recovery tested;
- client accepts fulfilment and support operations;
- no unresolved critical risk.

## Phase 8 — scale catalogue progressively

**Growth** starts only when the entry gate G7 passes (Part 2 §A13): at least 50 paid orders delivered, contribution per order at or above the floor on a 30-day average, return and chargeback rates inside the Owner's ceilings, no stop criterion hit, and the Owner's written go. Growth items: COD, customer accounts, instant checkout for import lines, the `createOrder` path, enrichment, the Merchant feed and hubs, WhatsApp automation, the flag UI and tracing, Multi-AZ and a replica, reviews, recommendations, B2B, marketing, Hindi (LUX-068 to LUX-073, LUX-083 to LUX-091).

**Scale** items start only when a measured trigger fires (Part 2 §23.5): Valkey, a search engine, the full mirror, Stage B and above (LUX-067, LUX-074, LUX-075). The stage sizes below are Proposals:
- Launch (Stage 0): 500–3,000 hand-picked products, sized after the census (T-20) and the curation timing (T-21);
- Stage A: 25k–50k; next stage: about 250k;
- later: about 1,000,000 (Stage C of Part 2 §7.4); Stage D only if the long tail earns it;
- the full valid supplier catalogue, up to the audited 2,167,019 valid SKU records, subject to supplier access, quota, data reconciliation, storage economics and business value.

At each step, measure import duration, update lag, database growth, search index growth, image storage, media processing rate and customer conversion.

---

# 18. First 14 working days — daily execution checklist

| Day | Main focus | Concrete output |
|---|---|---|
| 1 | Repository audit and secret rotation request | Baseline report, current build/test status; Sunsky asked in writing to rotate the exposed secret (LUX-010) |
| 2 | Architecture decisions | ADRs and updated project structure; the library-compatibility spike T-22; the compliance census T-20 started |
| 3 | Local environment | Reproducible local DB and app startup |
| 4 | DB foundation | Initial migrations and core entities |
| 5 | Sunsky contract | Recorded fixtures, request/response contract |
| 6 | Connector | Auth, timeout, rate limiter, error mapping; the soak test T-01 scheduled (read-only calls at 1.5 s) |
| 7 | Pagination | Page iteration, page fingerprint and duplicate detection |
| 8 | Checkpointing | Restart-safe importer |
| 9 | Pilot import | First controlled 2k–5k import |
| 10 | Reconciliation | Counts, missing records and error report |
| 11 | Product grouping | Family/variant grouping and review queue |
| 12 | Catalogue API | Category and product read endpoints |
| 13 | Basic storefront | Product list and product detail using local DB |
| 14 | Review gate | Demo, defects, benchmark, go/no-go for next phase |

This list is a sequence of first actions, not a schedule for Phases 0–2, which together are 53–91 person-days (§17). Days 11–14 assume gate G1 is closed: the soak test T-01 is recorded and S-13, S-14 and S-15 are answered. If not, spend those days on the blockers instead.

Do not force the schedule if supplier access or an unresolved business decision blocks a dependent task. Record the blocker rather than faking completion.

---

# 19. Definition of done — global engineering standard

A feature is not done because it compiles. It is done when:
- requirements and acceptance criteria are met;
- code is reviewed;
- unit and integration tests pass;
- failure states are handled;
- logs and metrics exist for operationally important paths;
- security and authorization are checked;
- migrations are included;
- documentation is updated;
- the feature works in a clean environment;
- no unresolved high-severity defect remains;
- a demo or evidence is attached to the ticket.

Every ticket must state:
- problem and user outcome;
- in-scope and out-of-scope;
- dependencies;
- data/API changes;
- acceptance criteria;
- test cases;
- security/privacy impact;
- rollback/recovery approach;
- evidence required for completion.

Part 2 §24.5 is the full Definition of Done. It adds accessibility, dark-pattern and expand-and-contract migration checks. Where the two differ, Part 2 wins.

---

# 20. Working with AI coding agents

## 20.1 Root `AGENTS.md` instructions

This is the only text of the project-level instruction file. Its numbered project rules are copied from Part 2 §31.4 by `build_part1_v5.py`, so the two documents cannot drift. Use the following as the project-level instruction file:

```text
You are contributing to Luxtronics, a production-oriented Indian ecommerce
platform integrated with the Sunsky supplier catalogue.

Before editing:
1. Read the relevant section of the master plan (docs/newplan.md) and the ticket.
2. Read the relevant architecture decision records.
3. Inspect the actual repository and current git status.
4. Identify the smallest safe scope for this task.
5. Do not assume old plan details match the current code.

Project rules (the single list; identical to Part 2 section 31.4):
# BEGIN GENERATED from Part 2 section 31.4
1. Read the relevant section of `docs/newplan.md` and the ticket before writing code.
2. Respect module boundaries:
   - seven modules plus `shared`, each with areas (§8.3, D-42);
   - only facades and `shared.events` across modules;
   - never another module's or another area's internals or tables.
3. Never put a secret in code, tests, fixtures, logs, docs or commit messages. Use the names in Appendix C.
4. Never call Sunsky `createOrder`. In tests and local runs always use WireMock. At Launch the live call does not exist in the build at all (supplier orders are placed by a person on Sunsky's website, D-40); the connector exists only for tests until a Growth ticket (LUX-084) and the Owner's recorded approval (§A6).
5. Write the tests first for money, tax, signing, publishing and permissions.
6. For Next.js, read `node_modules/next/dist/docs/` first. Version 16 differs from older examples.
7. Don't edit generated files (`packages/api-client/src/schema.d.ts`). Regenerate them.
8. Database changes only through new Flyway migrations, following expand and contract.
9. No fake reviews, scarcity or urgency in UI or seed data (§21, row 10).
10. Ask before destructive git operations or data migrations.
11. Update `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE_SCHEMA.md` or the runbooks when your change affects them.
12. Never copy customer, order or bill data (names, addresses, phone numbers) from a Sunsky or any other live response into the repository, a fixture or a log. Use synthetic data.
13. Launch has guest checkout and OTP order lookup only: no passwords, no customer accounts, no COD (D-41, §A13). Do not build Growth or Scale items before the Launch items in §A13 are complete.
14. The staff console is the `(admin)` route group, reachable only on `admin.luxtronics.in` (D-10). Never add an admin route to a public host.
15. Every ticket names the REQ rows in §24.6 it satisfies, and its tests carry those names. Add a REQ row before adding a feature.
16. Never state a supplier or provider capability as fact without an evidence label (§A0.3). If a behaviour is unverified, write it as Open and design for the unknown.
# END GENERATED

Engineering conduct:
- Preserve existing working behaviour unless the task explicitly changes it.
- Do not perform broad rewrites without an approved ADR.
- Keep supplier integration server-side.
- Do not expose secrets, raw supplier payloads or internal errors.
- Use database migrations for schema changes.
- Use DTOs, validation and explicit error handling.
- Make imports idempotent and checkpointed.
- Never blindly retry supplier order creation, and never call the live order endpoint (project rule 4).
- Never take payment for an import line before the customer has accepted a fresh quote (Part 2 §A6, §13.0, D-39).
- Do not build a Growth or Scale item while a Launch item is unfinished, and put the REQ id of Part 2 §24.6 in every ticket.
- Do not invent stock quantities, ratings, reviews, delivery dates or product claims.
- Keep supplier SKU, product family and storefront product identities distinct.
- Keep discoverability, purchasability and SEO indexability independent.
- Add tests for success, failure, retry and boundary conditions.
- Update docs and tests with every behaviour change.

Before finishing:
1. Run relevant tests.
2. Run lint/build checks.
3. Review git diff for unrelated changes and secrets.
4. Report files changed, behaviour changed, tests run and results.
5. List unresolved assumptions and risks.
6. Do not claim tests passed unless they were actually run.
```

## 20.2 Task prompt template

```text
Task ID:
Task title:

Read:
- the relevant section of the master plan (docs/newplan.md) and the ticket
- relevant ADRs
- relevant module documentation

Goal:
[One specific outcome]

Scope:
[Exact files/modules or behaviour]

Out of scope:
[What must not change]

Acceptance criteria:
1.
2.
3.

Required tests:
- success:
- failure:
- edge cases:
- regression:

Constraints:
- preserve current architecture;
- no unrelated refactor;
- no secrets in output;
- no unsupported supplier assumptions.

Before coding:
- inspect the current implementation;
- report the proposed change in 5–10 bullets;
- identify risks and questions.

After coding:
- run tests/build/lint;
- inspect diff;
- report exact files changed and test evidence;
- list anything not completed.
```

## 20.3 Agent role separation

- **Implementation agent:** makes a bounded change and supplies test evidence.
- **Review agent:** independently checks correctness, security, edge cases and plan compliance; it should not rewrite the implementation unless asked.
- **Research agent:** verifies supplier/API/framework/legal facts and provides sources; it does not invent missing facts.
- **Developer (you):** owns architecture decisions, merges, production access, supplier orders and release approval.

Do not allow multiple agents to edit the same files concurrently without an explicit coordination plan.

---

# 21. Developer release checklist

Before every production release:
- [ ] scope and acceptance criteria approved;
- [ ] code review completed;
- [ ] CI green;
- [ ] migrations tested;
- [ ] secrets/configuration verified without exposing values;
- [ ] feature flags and rollback path ready;
- [ ] backups current and restore procedure tested;
- [ ] monitoring and alerts active;
- [ ] supplier rate limits respected;
- [ ] no live supplier-order call exists in the build, and `SUNSKY_CREATE_ORDER_ENABLED` is false in every environment;
- [ ] no import line is charged before an accepted, unexpired quote;
- [ ] admin permissions tested, and `/admin` returns 404 on the public host;
- [ ] logs exclude personal/payment secrets;
- [ ] client sign-off obtained for customer-visible changes.

---

# 22. Master plan technical reference (generated from Part 2)

This section is **generated**. It is a copy of Part 2 §8 to §30 and §32, written by `docs/v5/build/build_part1_v5.py`. Do not edit it by hand: change Part 2 and run the script. `verify_sync_v5.py` checks that the copy is exact.

**How to read the numbers.**
- Inside this section every `§` number is a **Part 2** number. The headings are written "Part 2 §8", "Part 2 §9.3" and so on, so they never collide with this handbook's own sections 8 to 21.
- A reference to Part 2 §1 to §7, §31, §33 to §38, §A, §C to §E or an Appendix points to Part 2 itself, which is not copied here.
- If this section disagrees with sections 0 to 21 or 23 of this handbook, the stricter text applies and the disagreement is a defect to report (Part 2 §A0.2).

<!-- BEGIN GENERATED FROM PART 2 -->

## Part 2 §8. System architecture

> 💡 **In plain words:** The store has a public website, a private admin website, and one backend "brain".
> - The brain runs in two modes: one answers shoppers and staff, the other does the heavy work in the background (syncing with Sunsky, processing images, sending messages).
> - Shoppers never wait for Sunsky. Everything they see comes from our own database, search engine and image cache.

### Part 2 §8.1 Context

```
            Shoppers (mobile-first, India)                    Luxtronics staff
                     │ HTTPS                                        │ HTTPS + Cloudflare Access + TOTP
           ┌─────────▼──────────────────────────────────────────────▼─────────┐
           │ Cloudflare: DNS · WAF · CDN · bot management · Turnstile · R2     │
           └──────┬──────────────────────┬────────────────────────────┬───────┘
   www.luxtronics.in              img.luxtronics.in            admin.luxtronics.in
           │                              │                             │
   ┌───────▼────────┐            ┌────────▼───────┐            ┌────────▼───────┐
   │ Storefront     │            │ imgproxy       │            │ Admin console  │
   │ Next.js 16     │            │ (resize, AVIF) │            │ Next.js 16     │
   └───────┬────────┘            └────────┬───────┘            └────────┬───────┘
           │ REST /api/v1                 │ S3 API                      │ REST /admin/api/v1
   ┌───────▼──────────────────────────────┼─────────────────────────────▼───────┐
   │ api.luxtronics.in · Spring Boot · role "api" (stateless, 2+ tasks)         │
   └───────┬───────────────┬──────────────┼──────────────┬──────────────────────┘
           │               │              │              │
   ┌───────▼──────┐ ┌──────▼─────┐ ┌──────▼──────┐ ┌─────▼────────────┐
   │ PostgreSQL 18│ │ Valkey 8   │ │ Cloudflare  │ │ Meilisearch ×1   │
   │ RDS Multi-AZ │ │ cache,     │ │ R2 (image   │ │ (published       │
   │              │ │ sessions,  │ │ originals)  │ │ catalogue only)  │
   └───────▲──────┘ │ limiter    │ └──────▲──────┘ └─────▲────────────┘
           │        └──────▲─────┘        │              │
   ┌───────┴───────────────┴──────────────┴──────────────┴──────────────────────┐
   │ Spring Boot · role "worker": Sunsky sync · media · indexer · pricing ·      │
   │ publishing · notifications · reports · scheduled jobs (JobRunr, ShedLock)   │
   └───────┬──────────────┬──────────────┬─────────────┬─────────────┬──────────┘
           │              │              │             │             │
     Sunsky Open API   Razorpay      Shiprocket   MSG91 · WhatsApp  FX rates ·
     (+ callbacks)    (+ webhooks)  (+ webhooks)  provider · SES    Claude API
```

**This diagram is the Scale-tier reference (§A4, §22.2a).** The Lean pilot runs one API-plus-worker deployment, a single-AZ PostgreSQL, no Valkey (rate-limit state, sessions and cache live in PostgreSQL), and a search instance only if benchmark T-08 requires one. The Launch tier adds Multi-AZ, WAF, monitoring and a restore drill. Each component is added only when a measured trigger asks for it (§23.5).

### Part 2 §8.2 Components

| Component | Technology | Responsibility | Scaling |
|---|---|---|---|
| Storefront | Next.js 16, React 19, Tailwind 4 | Server-rendered pages, cached by tag, plus client islands (cart, pincode check) | Vercel (or ECS) autoscaling, CDN |
| Admin console | The `/admin` route group of the storefront app at Launch (D-10); a separate Next.js 16 app is a Growth option. shadcn/ui, TanStack Table and Query | Staff tools (§18) | Same deployment as the storefront at Launch |
| API role | Spring Boot 4.2, Java 25 | Public, admin and webhook REST endpoints. Synchronous use cases. | 2+ ECS tasks, scaling on CPU and latency |
| Worker role | The same jar, `worker` profile | Schedulers, background jobs, heavy event handling | 1–3 tasks. Singletons via ShedLock. Media and indexing run in parallel. |
| PostgreSQL 18 | RDS: single-AZ with PITR at Lean and Launch; Multi-AZ at Growth (D-05, C-42) | System of record: mirror, catalogue, commerce, and Launch-scope search | Vertical first, then read replica (§23.4) |
| Valkey | ElastiCache, **only when adopted** (§A4.1; 9.1 or 8.1) | Cache-aside, sessions, rate-limit buckets, short locks | Primary and replica |
| Meilisearch (**only if T-08 requires it**, D-07) | Community Edition, one instance on EC2 | Storefront search over published products, if PostgreSQL search is not enough at the stage's size | One node. No replication in Community Edition; rebuilt from PostgreSQL (§15.5, R-26) |
| Object storage (Cloudflare R2 or Amazon S3, §6.4) | S3 API | Original images, invoice PDFs, exports | Managed |
| imgproxy | Container on ECS | On-the-fly resize, format and crop with signed URLs | 1–2 tasks behind the CDN |
| Cloudflare | Edge | DNS, TLS, WAF, CDN, bot protection, Turnstile, Access | Managed |

### Part 2 §8.3 Backend modules (Spring Modulith)

**Seven modules plus `shared` (D-42).** The twenty-one responsibilities of the earlier plan are kept as **areas**: sub-packages inside a module that each still own their PostgreSQL schema.
- **Between modules**, other code calls a module only through its **public API**: the facade and DTO records in the module's root package. It may also react to the module's **events**. Event records live in `in.luxtronics.shared.events.<module>` and carry only IDs and simple values, so two-way event flows (commerce ⇄ fulfillment, catalog ⇄ pricing) never create a dependency cycle (§25.4). Everything in sub-packages is internal. `ApplicationModules.verify()` fails the build if another module reaches in.
- **Between areas of one module**, an area calls another area only through that area's package-level facade, and **never reads another area's tables**: each area owns its schema. An ArchUnit slice rule (§24.3) enforces both rules, so a module can be split into services later along its areas without rewriting queries.

| Module | Areas (schema) | Responsibility | Publishes (examples) | Listens to (examples) |
|---|---|---|---|---|
| `shared` | none | Money, IDs, clocks (IST and Sunsky time), problem errors, security helpers | — | — |
| `supplier` | `supplier` (`supplier`) | `SunskyGateway`, sync jobs, mirror, supplier categories, quotes, supplier-order API calls, callbacks | `SupplierBatchApplied`, `SupplierImagesChanged`, `SupplierOrderStatusChanged`, `QuoteReceived` | `SupplierOrderApproved`, `QuoteRequested` |
| `catalog` | `catalog` (`catalog`): products, variants, store taxonomy, mapping, devices, attributes, overrides, publish rules and publication<br>`media` (`media`): ZIP download, de-duplication, object storage, alt text<br>`search` (`search`): search index and query API, synonyms, query logs (PostgreSQL full-text at Launch; Meilisearch only if T-08 requires it)<br>`content` (`content`): CMS pages, blocks, guides, home merchandising<br>`seo` (`seo`): redirects, sitemaps, canonical rules<br>`enrichment` (`enrichment`): AI suggestions and review queue, **Growth, built later (§28)** | The product catalogue from supplier data to a published page | `ProductPublished`, `ProductUpdated`, `ProductUnpublished`, `ProductRetired`, `CategoryChanged`, `MediaReady`, `MediaFailed`, `ContentPublished`, `EnrichmentApproved` | `SupplierBatchApplied`, `SupplierImagesChanged`, `PriceChanged`, `AvailabilityChanged`, `ProductReadyForEnrichment` |
| `pricing` | `pricing` (`pricing`): FX, cost model, duty table, price calculation, history, guardrails, simulator, return and defect allowance<br>`tax` (`tax`): HSN → GST rates, place of supply, invoice numbering, invoice and credit-note documents | Prices and invoices | `PriceChanged`, `PriceGuardrailTripped`, `InvoiceIssued` | `SupplierBatchApplied`, `FxRateUpdated`, `ShipmentDispatched`, `RefundProcessed` |
| `commerce` | `cart` (`cart`): carts and items<br>`checkout` (`checkout`): sessions, final quote, place-order orchestration, **import requests and quotes**<br>`payment` (`payment`): Razorpay orders, payment links, payments, refunds, webhooks, settlement reconciliation<br>`order` (`sales`, not `order`, a reserved SQL word): orders and lines, state machine, cancellations, `sales.import_request`<br>`marketing` (`marketing`): coupons, Merchant feed, back-in-stock alerts, **Growth**<br>`review` (`review`): verified reviews and Q&A, **Growth** | Everything between a shopper's intent and a paid order | `CheckoutCompleted`, `QuoteRequested`, `PaymentCaptured`, `PaymentFailed`, `RefundProcessed`, `OrderPlaced`, `OrderPaid`, `OrderCancelled`, `OrderLineStatusChanged`, `RefundRequested` | `PriceChanged`, `ProductUnpublished`, `QuoteReceived`, `ShipmentStatusChanged`, `SupplierOrderStatusChanged`, `RefundRequested` |
| `fulfillment` | `fulfillment` (`fulfillment`): allocation (stocked or import), the daily supplier-order list and recording, inbound receiving, outbound shipments (Shiprocket), returns logistics<br>`inventory` (`inventory`): own stock, reservations, warehouses, delivery-ETA engine | Getting goods from stock or Sunsky to the customer | `SupplierOrderApproved`, `GoodsReceived`, `ShipmentDispatched`, `ShipmentStatusChanged`, `ReturnReceived`, `StockChanged`, `AvailabilityChanged` | `OrderPaid`, `OrderCancelled`, `SupplierOrderStatusChanged`, `OrderPlaced` |
| `customer` | `customer` (`customer`): order-lookup OTP, consents; at Growth also accounts, addresses, wishlist, saved devices<br>`notification` (`notification`): templates, email, SMS and WhatsApp channels, preferences, delivery logs | Who the shopper is, what they agreed to, and what they are told | `CustomerRegistered` (Growth), `ConsentChanged`, `ErasureRequested` | Most customer-facing events |
| `ops` | `admin` (`admin`): staff users, roles, TOTP, audit log, settings, feature flags<br>`reporting` (`reporting`): read models, exports (GSTR-1, margin), scheduled reports | Running the business | — | Most events (read-only) |

**Splitting a module later.** If a module needs independent scaling or a second team, it is extracted along its areas; its schemas already separate its tables. No extraction is planned.

### Part 2 §8.4 Runtime roles

| Role | Spring profile | What runs | Notes |
|---|---|---|---|
| `api` | `api` | REST controllers: `/api/v1`, `/admin/api/v1`, `/webhooks/*` | Event listeners in this role **only enqueue JobRunr jobs**. They never call slow outside services. |
| `worker` | `worker` | Schedulers (ShedLock), JobRunr background servers, heavy listeners | Sync jobs are singletons. Media, indexing and notification jobs run in parallel workers. |

Both roles come from the same artifact, `app.jar`. Rolling deploys update the two roles separately. Database migrations run once per deploy (§22.5).

### Part 2 §8.5 Events and the outbox

- Modules publish domain events with Spring's `ApplicationEventPublisher`. Spring Modulith's **event publication registry** (JDBC on PostgreSQL) writes each event in the **same transaction** as the business change. This is a transactional outbox.
- `@ApplicationModuleListener` handlers run asynchronously after commit. Unfinished publications are retried on restart and by a scheduled resubmission job, so nothing is lost when a process dies.
- **Volume control.** Supplier sync does **not** publish one event per SKU. It publishes `SupplierBatchApplied(batchId, itemNos ≤ 1,000, changedGroups)`, which keeps the registry small at 50,000–70,000 changes a day.
- Completed publications are purged after 7 days.
- Events are only externalised to SQS or Kafka if a second deployable service ever appears.

### Part 2 §8.6 Key flows

**(a) A supplier change reaches the shopper.** Target: under 2 h after Sunsky publishes it, usually under 30 min **[Assumption, valid only if S-34 is answered "yes"]**. Under the S-34 default (a price or availability change may not bump `gmtModified`) the delta job cannot be relied on to see supplier price changes at all; the binding price of an import line is then the fresh quote (§13.0a), and the product-page price is labelled indicative (REQ-55). The one-minute rule of REQ-12 does **not** apply to supplier-originated changes.

1. The delta job (worker) reads changed SKUs and upserts the mirror (§9.7). If the field-group hashes are unchanged, it stops there.
2. It emits `SupplierBatchApplied`.
3. Downstream modules react:
   - `catalog` rebuilds the affected groups and re-evaluates publication;
   - `pricing` re-prices;
   - `media` queues an image refresh if image data changed.
4. Real changes emit `ProductUpdated`, `PriceChanged`, `ProductUnpublished` or `AvailabilityChanged`.
5. The search area refreshes its index (PostgreSQL full-text at Launch; batched upserts to Meilisearch, every 10 s or every 1,000 documents, if T-08 required it).
6. The revalidation dispatcher batches cache tags (`product:{id}`, `category:{id}`). Every 2 s it calls the storefront's HMAC-protected `/api/revalidate` route (§27.3).
7. Changed sitemap segments are regenerated hourly, and the Merchant feed is updated (§17).

**(b) A shopper opens a product page.**
1. Cloudflare passes the request to the storefront.
   - On a cached page (Cache Components, tagged `product:{id}`), the page is served immediately.
   - On a miss, the server fetches `GET /api/v1/products/{id}`. The API reads PostgreSQL (through a Valkey cache only at the Scale tier, §A4).
2. Images come from `img.luxtronics.in`: imgproxy → object storage, cached at the edge.
3. The browser then asks for:
   - the delivery estimate for the shopper's pincode, `GET /api/v1/delivery-estimate`;
   - the cart count.
4. **No step calls Sunsky.**

**(c) Checkout and payment** (prepaid).

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant S as Storefront
    participant A as API
    participant Q as Pricing + Inventory
    participant R as Razorpay
    participant W as Worker
    C->>S: Place order (address, payment method)
    S->>A: POST /api/v1/checkout/{id}/place (Idempotency-Key)
    A->>Q: Re-price, check availability and serviceability
    Q-->>A: Final quote (prices, shipping, GST)
    A->>A: Create order PENDING_PAYMENT, reserve stocked lines
    A->>R: Create Razorpay order (amount in paise, receipt = order number)
    R-->>A: razorpay_order_id
    A-->>S: Checkout parameters
    S->>R: Open Razorpay Checkout
    C->>R: Pay (UPI / card / net banking)
    R-->>S: payment_id + signature
    S->>A: POST /api/v1/payments/verify
    A->>A: Verify signature, mark PAID (idempotent)
    R-->>A: Webhook payment.captured (HMAC), the source of truth
    A->>W: OrderPaid → allocate, notify, queue supplier batch
```

The diagram is the **stocked-line path**: a stocked line is bought at once, prepaid. **Cash on delivery is a Growth item (LUX-087, §13.8)**: when built, the Razorpay steps are skipped, the order becomes `CONFIRMED_COD` after phone verification, and allocation proceeds the same way.

**(c2) Import-line purchase at Launch (request, quote, pay; D-39, C-37).**

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant S as Storefront
    participant A as API
    participant W as Worker
    participant G as SunskyGateway
    participant R as Razorpay
    C->>S: Request this item (quantity, pincode, phone or email)
    S->>A: POST /api/v1/import-requests (Idempotency-Key)
    A->>A: Create sales.import_request REQUESTED; send OTP to the contact
    A->>W: QuoteRequested
    W->>G: getPricesAndFreights (lane P2, background)
    G-->>W: Supplier price, freight, availability
    W->>A: Price it (§12) and apply the tolerance and margin floor
    A->>A: QUOTED (auto-send) or REVIEW (staff approve)
    A-->>C: Message: price, delivery range, expiry (about 24 h), "nothing is charged until you pay"
    C->>S: Open the pay link before expiry
    S->>A: Re-check that the quote is unexpired and unchanged
    A->>R: Create Razorpay order from the quote (prepaid)
    R-->>A: Webhook payment.captured
    A->>W: OrderPaid (import line) → daily supplier list
```

If the quote has expired, a new quote is requested; the price shown never silently changes after payment starts. A paid line that the supplier then cannot supply is refunded within 24 h (§13.2).

**(d) Import-on-order fulfilment** (details in §13.4):
1. `OrderPaid` → each line is allocated to `IMPORT`.
2. At the daily cut-off, all import lines go into one Sunsky wholesale order **list**, re-quoted live.
3. Operations approves the list. **At Launch a person places the order on Sunsky's website and records the Sunsky order number** (D-40). At Growth (LUX-084) the approved list may instead be submitted with `createOrder`, called once.
4. Polling (`getOrderList`) and, if present, callbacks track the order.
5. Customs → goods received and QC'd in Noida → labelled → shipped by Shiprocket → delivered.

---

## Part 2 §9. Sunsky integration and sync engine

> 💡 **In plain words:** This is the machinery that copies Sunsky's catalogue and keeps it fresh without upsetting Sunsky's servers.
> - It works like a careful librarian: it asks politely (one question every 1.5 seconds), notes exactly where it stopped, never asks the same thing twice without reason, and puts urgent questions (a customer waiting) ahead of routine ones.
> - If Sunsky goes offline, the store keeps running on the last good copy.

### Part 2 §9.1 `sunsky-client` library

| Aspect | Specification |
|---|---|
| Form | A plain Java 25 library with no Spring dependency, in `backend/sunsky-client`. Uses the JDK `HttpClient` and Jackson. |
| Surface | One method per endpoint (14). Typed request records with **local validation**: `pageSize` 1–100, date format, enum values. Typed responses with `raw` JSON attached. |
| Signing | `Signer.sign(params, secret)` implements F2. Tested with golden vectors generated by an independent reference implementation documented in the test. |
| Envelope | `result`, `data` and `messages` parsing. Non-JSON or Cloudflare HTML is classified as `UPSTREAM_BLOCKED`. |
| Timeouts | Connect 5 s. Read timeouts: detail 10 s, search 45 s (a 24 s maximum was observed), image ZIP 90 s. |
| ZIP handling | Streamed to a temporary file, never held in memory. Zip-bomb limits: 50 MB download, 100 entries, 200 MB uncompressed, no `..` paths, only `.jpg`, `.jpeg` and `.png`. File names classified as main, numbered or group-shared (F18). |
| Time | `SunskyTime.parse("12/11/2026 21:27:59", zone)` returns both the raw string and an `Instant`. The zone comes from config (`SUNSKY_TIMEZONE`, default `Asia/Shanghai`, [Assumption]). |
| Logging | Endpoint, parameters **without** `key` and `signature`, latency, result class and bytes. Never secrets. |
| Fixtures | Sanitised real responses from the audit in `src/test/resources/fixtures/sunsky/`. WireMock contract tests run against them. |
| Safety | `createOrder` throws unless `sunsky.orders.enabled=true`, which is only set in production (D-16). |

### Part 2 §9.2 Error taxonomy

| Condition | Class | Gateway action |
|---|---|---|
| `result=error` with an empty message, on a request that passed local validation | `THROTTLED` | Back off 3, 6, 12, 24, 48 s plus jitter. Slow the limiter by 25% for 10 min. |
| `NO_PERMISSION_DUE_TO_SIGNATURE` or another auth message | `AUTH` | **Stop all lanes**, page the owner, check the key rotation and VIP status |
| Any other error message | `INVALID` | No retry. Send to the dead-letter queue with the payload. Fix the data or code. |
| HTTP 404 with an empty body | `NOT_FOUND` | For images, mark "no images". For orders, verify the number. |
| HTTP 5xx, timeout, connection reset | `TRANSIENT` | Up to 5 retries with backoff. The circuit opens for 5 min after 10 consecutive failures. |
| Non-JSON body or Cloudflare challenge | `UPSTREAM_BLOCKED` | Circuit opens and an alert is raised |
| Unknown or missing fields | `SCHEMA_DRIFT` | Store `raw_json` and continue. Alert if more than 1% of a run is affected. |
| Same page content as the previous page | `CLAMPED` | Stop the partition, split it, raise an alert |

`createOrder` is **never** retried automatically, whatever the class (§9.10).

### Part 2 §9.3 `SunskyGateway`: one door, one budget

- **Every** call, from either role, goes through the gateway. It uses a **distributed token bucket** (Bucket4j; its state lives in PostgreSQL on the Lean tier and in Valkey once Valkey is adopted, §A4): 1 token every 1,500 ms, burst 1.
- **Adaptive limiting.**
  - If more than 2% of calls are `THROTTLED` over 5 min, the interval grows by 25%, up to 3 s.
  - After 60 min with no throttling, it shrinks by 5%.
  - It never drops below the configured floor, 1.5 s, until Sunsky publishes a higher limit.
- **Concurrency.** At most 1 call in flight. Because latency (about 4 s per search page) dominates, **real capacity is limited by latency, not by the token bucket**. With Sunsky's agreement, a supervised test of 2 in flight could roughly double throughput [Open].
- **Priority lanes** use a weighted fair queue, with P0 served first:

| Lane | Purpose | Guaranteed share | Examples |
|---|---|---|---|
| P0 Interactive | Someone is waiting | Strict priority, capped at 5% | Admin "refresh this SKU now"; **Growth:** the live quote of instant checkout (3 s timeout; on a timeout the line cannot be bought, §13.2), and API `createOrder` |
| P1 Freshness | Catalogue correctness | ≥ 15% | Delta sync, overlap re-scan |
| P2 Operations | Money and orders | ≥ 5% | **Import-request quotes (J15; background, no shopper waits on the call)**, supplier order status, balance, bills, categories, countries, coupons, hot items, price and freight sampling |
| P3 Media | Images | Up to 60% of what is left | Image ZIPs by priority, image change list |
| P4 Bulk | Background completeness | The rest | Backfill, weekly reconcile, re-walks |

Daily time budget, sequential [Estimate]:

| Work | Calls a day | API time a day |
|---|---|---|
| Delta sync (47,000–71,000 changes) | 470–710 | 35–50 min |
| Overlap re-scan (24–48 h window) | 470–1,420 | 35–100 min |
| Category tree (1 + 20 + 489 parent calls) | about 510 | 5–10 min |
| Operations (orders, balance, bills, hot items, coupons) | about 300 | about 5 min |
| Import-request quotes (J15) | 1 per request line; at 50 requests a day, 50 | about 4 min at the 4 s search latency, quote latency unmeasured |
| Price and freight sampling | about 1,000 | 15–20 min |
| Image change list | about 24 | 2 min |
| **Left over for images, backfill and reconcile** | — | **about 20–21 h**, which is 15,000–19,000 image ZIPs a day once the backfill is finished |

### Part 2 §9.4 Jobs

| Job | Schedule | Lane | Calls | Purpose |
|---|---|---|---|---|
| J1 Category sync | Daily, after the nightly batch | P2 | about 510 | Supplier category tree. Flag new, renamed and removed categories, and unmapped ones. |
| J2 Backfill | Once, then on demand | P4 | about 21,700 (valid) + about 9,100 (out of stock) | Build the mirror (§9.5) |
| J3 Delta sync | Every 15 min | P1 | 470–710 a day | Apply changes (§9.6) |
| J4 Overlap re-scan | Nightly, after 04:00 Sunsky time | P1 | 470–1,420 | Catch late arrivals. Start with a 48 h window and shrink to 24 h if the data allows. |
| J5 Reconcile | Weekly | P4 | About 2,907 count probes plus targeted re-walks | Detect drift (§9.8) |
| J6 Image change list | Hourly | P3 | about 24 | Mark products whose images changed |
| J7 Image fetch | Continuous | P3 | Up to about 19,000 a day | Download ZIPs by priority (§16.2) |
| J8 Price and freight sampler | Daily | P2 | about 1,000 | Learn the account discount by category and tier. Freight to India by weight band and method. |
| J9 Hot items | Daily | P2 | 1 per target country | Demand signal |
| J10 Countries | Weekly | P2 | 1 | Country ids |
| J11 Balance and bills | Hourly / daily | P2 | about 30 | Prepaid balance, bills, **VIP rolling spend** |
| J12 Supplier order status | Hourly, plus on callback | P2 | One per open order | Track supplier orders |
| J13 Supplier coupons | Daily | P2 | 1 | Cost savings |
| J14 FX rates | Daily, 10:00 IST (not a Sunsky call) | — | — | USD→INR rate for pricing |
| J15 Import-request quote | On `QuoteRequested`, one per request line | P2 | 1 per line; quote latency unmeasured (T-01) | Get a fresh supplier price, freight and availability for a customer's request (§13.0). Target to measure: quote sent within 2 operating hours. |

### Part 2 §9.5 Backfill: partitioned time-cursor walk

**Why partition?** On 10/14/2026 the whole catalogue was re-stamped (F13), so a global walk would meet hundreds of thousands of SKUs sharing a few timestamps. That would mean very deep, slow pages, and possibly the 1M cap (F8).

How the backfill works:
- **Partition by second-level category.** There are 489 of them, and the largest holds 233,364 SKUs, well under the cap.
  - The Phase 1 spike must confirm that a second-level `categoryId` includes its third-level children. If it doesn't, partition by third-level category instead (2,907) [Open].
- Walk each partition with the cursor algorithm below: first with `status=1`, then a second pass with `status=3`. Deleted SKUs are never backfilled; they are tombstoned when the delta sync sees them (§A2). Documented status 4 ("Hidden, too old") returns 0 rows today; a probe of status 4 runs with the weekly reconcile, and any row it returns is quarantined.
- Read each partition's `total` first (`pageSize=1`), for progress and the completeness check. `pageSize=1` is used for **counts only**: the audit saw a deep-page `pageSize=1` row mismatch, so rows are never read that way.
- **Do launch categories first**, so Stage A data is complete early.
- Expected run time [Estimate]:
  - about 27–33 h for `status=1`;
  - about 11–13 h for `status=3`;
  - roughly half of each if 2 calls in flight are allowed.
  - These assume 1.5 s per call holds for many hours, which was tested only for minutes (F6). **A soak test (T-01) comes first**, and the lane schedule (T-15) must show that backfill, image fetch and samplers fit together.

```
for partition in partitions ordered by launch priority:
    state = checkpoint.load(partition) or {t0: "01/01/2000 00:00:00", page: 1, lastHash: null}   # BACKFILL_T0: the earliest VALID stamp is 10/14/2026 09:29:28, but out-of-stock rows may be older (T-04)
    total = search(categoryId=partition, status=1, pageSize=1).total          # progress only
    loop:
        res = search(categoryId=partition, status=1, gmtModifiedStart=state.t0,
                     pageSize=100, page=state.page)
        if res.items is empty: mark partition complete; break
        h = sha256(sorted(itemNo of res.items))
        if state.page > 1 and h == state.lastHash: raise Clamped(partition)   # split + alert
        mirror.upsertBatch(res.items)                                         # idempotent (§9.7)
        maxT = max(gmtModified of res.items)
        if maxT > state.t0: state = {t0: maxT, page: 1, lastHash: h}
        else:               state = {t0: state.t0, page: state.page + 1, lastHash: h}
        checkpoint.save(partition, state)                                     # after every page
    report = reconcile(partition, status=1, sunskyTotal=total)                # lists every itemNo gap
    require report.gaps == [] or all(g.explained_or_ticketed for g in report.gaps)   # never a percentage pass mark
```

This assumes `gmtModifiedStart` is **inclusive**, as the audit observed. Spike T-02 re-tests it; if it is exclusive, use `t0 = maxT − 1 s`. Partitioning by second-level category also assumes a second-level `categoryId` includes its children (T-03); the audit's own recommended method differs, and the spike decides between them with evidence.

### Part 2 §9.6 Delta sync

- **One global cursor**, with `status=-1` and no category filter.
  - Its first `t0` is the backfill start time minus 1 h, so changes made during the backfill are caught.
- It runs every **15 minutes**, until it is caught up (an empty page) or its 10-minute run budget is used.
  - The nightly batch (00:00–03:00 Sunsky time) arrives as a burst of a few hundred pages. Expect a morning spike.
- It uses the same cursor algorithm as the backfill. On top of that, the upsert **applies a record only if its incoming `gmtModified` is not older than the stored one**. That way overlapping reads never overwrite newer data.
- The **overlap re-scan** (J4) runs every night. It uses a separate cursor that starts 48 h back and walks to now. It also measures **late arrivals**: SKUs whose `gmtModified` is older than the cursor position at the moment we first saw them. If late arrivals beyond 24 h stay at zero for 30 days, the window shrinks to 24 h.
- Deletions arrive as `status=2`. They move the catalogue product to `RETIRED` (§7.6).
- **Mass re-stamp fallback.** The whole catalogue was re-stamped once (F13). If a delta run finds more than 500,000 changes, or approaches the 1M-result cap (F8), it stops the global cursor and switches to the partitioned re-walk of §9.5 for the affected statuses, then resumes. The WireMock replay test T-14 covers this.
- The 24–48 h re-scan window rests on 5 observed late products (F11) and is a proposal [Estimate]; it is not shrunk to 24 h on the 30-day rule until the late-arrival counter has real data.

### Part 2 §9.7 Upsert and change detection

- Each page of up to 100 records is batch-inserted into `supplier.product_staging` (an `UNLOGGED` table), then applied with one `MERGE … RETURNING merge_action()` into `supplier.product`.
- Records are compared by **field-group hashes** (SHA-256 of canonical JSON):

| Hash | Fields | Change → event |
|---|---|---|
| `price_hash` | `price`, `priceList`, `orgPrice`, `priceExpired`, `clearance` | Re-price |
| `status_hash` | `status`, `leadTimeLevel`, `leadTime`, `warehouse`, `moq` | Re-evaluate availability and publication |
| `content_hash` | `name`, `description`, `paramsTable`, `params`, `brands`, `modelLabel`, `modelList`, `optionList`, `categoryId`, `brandName`, dimensions and weights, `containsBattery`, `packInclude` | Rebuild content, re-index |
| `media_hash` | `picCount`, `baseImgCount`, `videoUrl` | Queue an image refresh |

- A Sunsky "touch" that changes nothing we use emits **no events**, which avoids pointless re-indexing.
- `raw_json` (`jsonb`) keeps the latest payload.
- `supplier.product_change` is partitioned by month and records `itemNo`, the changed groups, old and new price, and old and new status. It is kept for 90 days. Price history is kept for 2 years in the `pricing` module.

### Part 2 §9.8 Reconcile and data quality

- **Weekly.** For each third-level category, compare Sunsky's `total` (`pageSize=1`, `status=1`) with the mirror count. Any gap triggers a targeted re-walk; a gap that survives it is ticketed with the missing `itemNo`s listed. The `max(5, 0.5%)` figure is an **alert threshold only**, never a pass mark.
- **After every run, SQL assertions check that:**
  - no valid SKU is without a category;
  - every price is above zero;
  - every member of a group exists;
  - no timestamp failed to parse;
  - there are no unknown top-level keys in `raw_json` (the schema-drift alarm).
- **Metrics:** mirror size by status, changes a day, late arrivals, throttle ratio, clamp events, dead-letter queue size.

### Part 2 §9.9 Callbacks (webhooks from Sunsky)

- Endpoints:
  - `POST /webhooks/sunsky/{token}/order/shipped`
  - `POST /webhooks/sunsky/{token}/order/cancelled`
  - `POST /webhooks/sunsky/{token}/order/tracking`
- The callbacks have no signature, so they are protected by:
  - a long random path token, rotated with Sunsky;
  - an IP allowlist, if Sunsky publishes its addresses [Open];
  - rate and size limits;
  - the path token is redacted from every log line and trace.

  The raw payload is stored, and the endpoint answers `200` immediately, because Sunsky retries every 5 minutes.
- **A callback is only a hint.** It queues `RefreshSupplierOrder(orderNo)`, which re-reads the order with `getOrderDetails` (and `getOrderList` as a fallback). The state changes based on the **API response**, never the callback body.
- Duplicates are dropped, keyed on `orderNo + event type + payload hash`.

### Part 2 §9.10 Supplier ordering at Launch, and the safety protocol for `createOrder`

**Launch scope (D-40): a person places the order on Sunsky's website.**
1. After the daily cut-off the console builds the **supplier list**: every paid import line not yet ordered, grouped as one wholesale order, each line re-quoted on lane P2.
2. If a line's price rose more than the tolerance (default 3%) or the line became unavailable, it goes back to `REVIEW` and a person decides: re-quote the customer, wait, or refund (§13.2).
3. Staff check the prepaid balance (`getBalance`, J11) against the list total, top it up by the approved route (C-38) if needed, place the order on Sunsky's website, and **record the Sunsky order number and the placed time** in the console. The console never places an order itself.
4. The status job (J12) reads `getOrderList` to confirm the order exists and track it. A line with no matching Sunsky order after a day is flagged.
5. Because a person typed the order, the console shows the list as a single copyable table and warns on a second recording for the same lines (duplicate guard).

**Growth scope (LUX-084): the same list may be submitted with `createOrder`. The protocol below then applies and has not been exercised.**

1. Every supplier order has our own `client_ref` (a UUID) and a state machine (§13.6).
2. Only `APPROVED` orders can be submitted. Approval is done by a person in the admin console, who sees the lines, the totals and the live quote.
3. **Re-quote before submitting.** Run `getPricesAndFreights` for every line. If any line's price rose more than the tolerance (default 3%), or any line is unavailable, the order goes back to `REVIEW`.
4. Commit `SUBMITTING` to the database, then call `createOrder` **once** on the P0 lane.
5. What happens next depends on the outcome:
   - **Success:** store Sunsky's order number and move to `SUBMITTED`.
   - **An error with a message:** move to `FAILED`. Nothing was charged, and a person decides what to do.
   - **A timeout or unknown outcome:** move to `UNKNOWN_OUTCOME`. A reconcile job reads `getOrderList` for the recent window and matches the order. If `createOrder` accepts a remark or reference field [Open], it matches by `client_ref`; otherwise by lines, amount and time. **A person may resubmit only after the order is proven absent.**
6. **Payment.** Check the prepaid balance (`getBalance`) before submitting, and alert when it is too low. Use `useBalanceOnly` as agreed with Sunsky.
7. **There is no live test order.** Sunsky has no cancel API, a real order is a paid commitment, and the response shape has never been observed. A live call becomes possible only when §A6's four conditions are on file (C-23, S-17, S-18, S-19). Until then the connector is labelled **[Documented, never observed]** and its WireMock stubs are built from documentation only, so the order-path tests prove our logic, not Sunsky's behaviour.
8. `createOrder` is disabled in every non-production environment and in every test. Tests use WireMock only. The production flag is OFF by default and cannot be switched on by a developer alone; it needs the Owner's recorded decision.
9. **Never charge when the price or availability cannot be verified.** At Launch scope that check is the quote of the request flow (§13.0): the customer pays only against an unexpired quote. The re-quote in step 3 (and in the Launch list above) is a second check made after the customer has paid. If it times out, or a line's price rose past the tolerance or the line became unavailable, the order is not placed and goes to `REVIEW`. The customer has already paid, so a person decides, and a refund for a line that cannot be supplied is initiated within 24 h (§13.2). Nothing is submitted blind.

### Part 2 §9.11 Observing the sync

Metrics:
- `sunsky_calls_total{endpoint,result_class}` and a latency histogram;
- throttle ratio;
- queue depth per lane;
- **cursor lag**: our wall clock converted to Sunsky time, minus the cursor `t0`;
- SKUs applied and changed per run;
- late arrivals, clamp events;
- dead-letter queue size;
- image queue depth and ZIP bytes.

These feed the "Supplier sync" dashboard and its alerts (§22.7). The admin console's sync monitor shows the same data (§18).

### Part 2 §9.12 When Sunsky is down or access is lost

- **The store keeps serving from the mirror.** Nothing shopper-facing depends on Sunsky being up.
- **Freshness guard.** An import-on-order SKU whose last successful sync is more than 24 h old can still be browsed. A request for it needs a successful quote before any payment link is sent; while quotes fail, new requests wait in `REQUESTED` and the shopper is told the quote will follow. Stocked items are unaffected.
- **An `AUTH` failure** (key revoked or VIP lapsed):
  - all Sunsky calls stop;
  - the owner is paged;
  - an admin banner appears;
  - supplier ordering pauses;
  - the storefront stays up.

  Runbook: `docs/runbooks/sunsky-outage.md`.

---

## Part 2 §10. Data model

> 💡 **In plain words:** This is how the information is organised inside the database.
> - Each part of the system keeps its own set of tables, like separate filing cabinets.
> - Supplier data is never mixed with our own edited data.
> - Orders and invoices are never deleted. Personal data can be erased when a customer asks, except what the law says we must keep.

### Part 2 §10.1 Conventions

- **Database layout.** One PostgreSQL database, `luxtronics`, with **one schema per area** (§8.3). The seven modules group the areas; the schemas are unchanged by the grouping.
- **Migrations.** Flyway, with timestamped versions so parallel branches don't collide: `V202612150930__catalog_create_product.sql`.
- **Primary keys.** `bigint generated always as identity`, except the supplier mirror, which uses the supplier's `itemNo`.
- **Public identifiers:**
  - Product URLs use the numeric id: `/p/{slug}-{id}`.
  - Orders use `order_no`: `LX` + `yyMMdd` + 5 random Crockford-base32 characters, so the number doesn't reveal sales volume.
  - Customers are referenced by a UUID in the API.
- **Money.** Rupees are `bigint` paise in columns ending `_paise`. Supplier dollars are `numeric(12,4)` in columns ending `_usd`. Percentages are stored as basis points (`1800` = 18%).
- **Time.** `timestamptz`, in UTC. Sunsky timestamps also keep their raw string in a column ending `_raw`.
- **Enums.** `text` columns with `CHECK` constraints, which are easier to migrate than PostgreSQL enum types.
- **Common columns.**
  - Every table has `created_at` and `updated_at`.
  - Mutable aggregates (cart, order, override) carry a `version` column for optimistic locking.
- **No hard deletes.**
  - Supplier and catalogue rows change `status`.
  - Commerce rows are never deleted. Personal fields are anonymised when the law allows (§20.5).
- **Extensions:** `pg_trgm`, `unaccent`, `citext` (emails), `ltree` (category paths).
- **Infrastructure tables** live alongside the module schemas: `event_publication` (Spring Modulith), `jobrunr_*`, `shedlock`, `flyway_schema_history` and, at the Lean and Launch tiers, `spring_session` and `spring_session_attributes` (Spring Session JDBC).

### Part 2 §10.2 Table inventory

| Schema | Table | Purpose | Rows [Estimate] |
|---|---|---|---|
| supplier | `product` | One row per `itemNo`, all statuses: normalised columns, hashes, `raw_json` | about 3.4M |
| supplier | `product_staging` (unlogged) | Page buffer for `MERGE` | Transient |
| supplier | `product_category` | A SKU in more than one Sunsky category (F32). Its size depends on T-07: about 2.2M if it holds every valid SKU's links, a few thousand if it holds only the extra links | [Open] |
| supplier | `product_change` (monthly partitions) | Field-group changes, 90 days | about 2M a month |
| supplier | `category` | Sunsky category tree | 3,416 |
| supplier | `sync_cursor` | Delta, overlap and backfill partition cursors | about 1k |
| supplier | `gateway_bucket` | Token-bucket and lane state for `SunskyGateway` at the Lean tier (moves to Valkey at Scale, D-06) | Under 10 |
| supplier | `api_call_log` (daily partitions) | Every gateway call (no secrets), 30 days | about 25k a day |
| supplier | `price_quote`, `freight_quote` | Samples from `getPricesAndFreights` | about 30k a month |
| supplier | `hot_item`, `country`, `coupon` | Reference data | Small |
| supplier | `balance_snapshot`, `bill` | Balance and bills, the VIP rolling-spend input | Small |
| supplier | `callback_inbox`, `dead_letter` | Raw callbacks, failed items | Small |
| catalog | `store_category` | Luxtronics taxonomy (`ltree` path, compliance class, HSN default, profiles, quotas, facet config) | about 300 |
| catalog | `category_mapping` | Supplier category → store category (confidence, method, approver, keyword splits) | about 3.4k |
| catalog | `product` | One per group, or per own product | about 0.85M |
| catalog | `variant` | One per `itemNo` or own SKU | about 2.2M |
| catalog | `device_brand`, `device_series`, `device_model`, `device_alias` | Device taxonomy | about 5–10k |
| catalog | `variant_device` | Compatibility links | about 3–5M |
| catalog | `attribute_def` | Facet definitions per category | about 100 |
| catalog | `publish_rule`, `publish_rule_version` | Rules as data (§7.2) | about 100 |
| catalog | `publication` | Decision per product, with reasons | about 0.85M |
| catalog | `override`, `blocklist` | Manual overrides and blocks | Small |
| catalog | `compliance_doc` | Certificates and registrations (BIS R-number, WPC ETA, EPR numbers, brand authorisations) with scope, validity and the file in private R2 (§21.3) | Small |
| media | `asset` | One per unique image (SHA-256), with its R2 key, size and format | about 8–12M at the full catalogue; Stage A is a small fraction |
| media | `product_asset` | Product or variant ↔ asset, role, position, alt text | about 10–14M at the full catalogue |
| media | `fetch_queue` | Priority queue of ZIPs to fetch | about 2M |
| pricing | `fx_rate`, `duty_rate`, `freight_rate`, `cost_profile`, `margin_profile`, `discount_estimate`, `allowance_profile` | Pricing inputs. `freight_rate` holds freight by weight band and method, from the J8 quotes and spike T-10 (§12.1). `allowance_profile` holds the return and defect allowance per category (§12.5). | Small |
| pricing | `variant_price` | Current price and full breakdown | about 2.2M |
| pricing | `price_history` (monthly partitions) | 2 years | about 1–3M a month |
| pricing | `guardrail_event` | Held or suppressed price changes | Small |
| tax | `hsn`, `business_profile`, `invoice_series`, `invoice`, `invoice_line`, `credit_note` | GST invoicing | Grows with orders |
| inventory | `warehouse`, `stock_level`, `stock_movement`, `eta_rule`, `pincode` | Own stock, ETA rules, serviceability cache (about 19k pincodes) | Small |
| search | `synonym`, `query_log` (monthly), `index_state`, `document` | Search operations. `document` holds the PostgreSQL full-text and trigram index source at Launch. | — |
| cart | `cart`, `cart_item`, `saved_item` | Server-side carts | — |
| checkout | `session` | Checkout state, quote snapshot, idempotency key | — |
| sales | `customer_order`, `order_line`, `order_event`, `cancellation`, `return_request`, `return_line` | Customer orders. `customer_order.placed_via` is `STOCKED_CHECKOUT` or `IMPORT_REQUEST`. | — |
| sales | `import_request`, `import_request_line`, `quote` | **Launch.** A shopper's request for import items, the fresh quote taken for it, its expiry and outcome (§13.0). A paid request becomes a `customer_order`. | about 10–100 a day [Assumption] |
| payment | `payment`, `refund`, `webhook_inbox`, `settlement` | Razorpay | — |
| fulfillment | `allocation`, `supplier_order`, `supplier_order_line`, `inbound_shipment`, `receipt_line`, `shipment`, `shipment_event`, `return_shipment` | Supply chain | — |
| customer | `otp_challenge`, `consent`, `data_request` | **Launch:** order-lookup codes, consent records and privacy requests. No passwords (D-41). | — |
| customer | `customer`, `credential`, `identity`, `address`, `wishlist_item`, `saved_device` | **Growth (LUX-086):** accounts, sign-in, addresses, wishlist, saved devices. The migrations are written when the ticket starts. | — |
| review | `review`, `question`, `answer`, `moderation_event` | Growth (LUX-068). Not created at Launch. | — |
| content | `page`, `block`, `guide`, `home_layout` (versioned) | CMS | — |
| marketing | `coupon`, `coupon_redemption`, `promotion`, `alert_subscription`, `feed_run` | Growth (LUX-071, LUX-088, LUX-089). Not created at Launch. | — |
| notification | `template`, `message` (monthly partitions), `preference` | Messaging | — |
| seo | `redirect`, `sitemap_segment` | Redirects and sitemaps | — |
| admin | `staff_user`, `role`, `permission`, `staff_role`, `totp_secret` (encrypted), `audit_log` (monthly, append-only), `setting`, `feature_flag` | Staff and governance. Flags are read from configuration and this table; the UI is Growth (LUX-090). | — |
| reporting | Materialised views (daily sales, margin, supplier spend, RTO) | Refreshed nightly | — |

### Part 2 §10.3 Core table sketches

These sketches show columns and intent. The real migrations add `created_at`, `updated_at`, `version` and the remaining constraints.

```sql
-- Layer 1: exact supplier copy. No foreign keys, so bulk MERGE stays fast.
create table supplier.product (
  item_no            text primary key,
  sunsky_id          bigint,
  group_item_no      text,
  category_id        bigint      not null,          -- Sunsky leaf category
  status             smallint    not null,          -- 1 valid · 2 deleted · 3 out of stock. Any other value is
                                                    -- quarantined (§A2), so this table has no CHECK on it.
  name               text        not null,
  brand_name         text,
  price_usd          numeric(12,4),
  org_price_usd      numeric(12,4),                 -- Sunsky's `orgPrice` field, NOT our account price (F20, §12.6)
  price_list         jsonb,                         -- quantity tiers
  moq                integer,
  lead_time_level    smallint,
  lead_time          text,
  warehouse          text,
  with_logo          boolean,
  contains_battery   boolean,
  pic_count          smallint,
  barcode            text,
  pack_weight_g      integer,
  gmt_modified_raw   text        not null,          -- 'MM/dd/yyyy HH:mm:ss' as received
  gmt_modified       timestamptz not null,          -- parsed with SUNSKY_TIMEZONE
  gmt_listed         timestamptz,
  price_hash bytea not null, status_hash bytea not null,
  content_hash bytea not null, media_hash bytea not null,
  raw_json           jsonb       not null,
  first_seen_at      timestamptz not null default now(),
  last_synced_at     timestamptz not null default now()
);
alter table supplier.product alter column raw_json set compression lz4;
create index on supplier.product (group_item_no);
create index on supplier.product (category_id, status);
create index on supplier.product (gmt_modified);
create index supplier_product_name_trgm on supplier.product using gin (name gin_trgm_ops);

-- Layer 2: our product (one per variant group) and its variants.
create table catalog.product (
  id                 bigint generated always as identity primary key,
  source             text not null check (source in ('SUNSKY','OWN')),
  supplier_group_key text unique,                   -- groupItemNo, or itemNo for single-SKU groups
  slug               text not null,
  title              text not null,
  brand              text,                          -- shopper-facing brand, often none
  store_category_id  bigint not null references catalog.store_category(id),
  description_html   text,                          -- sanitised (D-24)
  highlights         text[],
  specs              jsonb,                         -- [{group, name, value, unit}]
  attributes         jsonb,                         -- facet values
  country_of_origin  text not null,
  hsn_code           text,
  quality_score      smallint not null default 0,
  lifecycle_state    text not null,                 -- §7.6
  is_indexable       boolean not null default false,
  content_version    integer not null default 1
);

create table catalog.variant (
  id                 bigint generated always as identity primary key,
  product_id         bigint not null references catalog.product(id),
  sku                text not null unique,          -- 'LX-' || itemNo for Sunsky; own codes otherwise
  supplier_item_no   text unique,                   -- null for OWN
  option_name        text,                          -- Colour | Model | Size | Capacity | Option
  option_value       text,
  colour_family      text,
  gtin               text,                          -- only when the check digit is valid
  weight_g           integer,
  length_mm integer, width_mm integer, height_mm integer,
  moq                integer not null default 1,
  fulfilment_type    text not null check (fulfilment_type in ('STOCKED','IMPORT')),
  availability       text not null,                 -- IN_STOCK | IMPORT_ON_ORDER | ON_REQUEST | UNAVAILABLE
  position           smallint,
  is_default         boolean not null default false
);

create table catalog.publication (
  product_id         bigint primary key references catalog.product(id),
  state              text not null,                 -- PUBLISHED | EXCLUDED | PENDING_REVIEW |
                                                    -- BLOCKED_COMPLIANCE | SUPPRESSED | RETIRED
                                                    -- This is the rules decision. `product.lifecycle_state` (§7.6) follows it:
                                                    -- PUBLISHED, SUPPRESSED and RETIRED map one to one; EXCLUDED and
                                                    -- BLOCKED_COMPLIANCE stay DISCOVERED; PENDING_REVIEW is READY.
  reasons            jsonb not null,                -- [{rule_id, rule_version, field, value}]
  rule_set_version   integer not null,
  stage              char(1),                       -- A..D when published
  decided_at         timestamptz not null,
  published_at       timestamptz
);

create table pricing.variant_price (
  variant_id           bigint primary key,
  selling_price_paise  bigint  not null,            -- GST-inclusive
  mrp_paise            bigint,                      -- only when a real label MRP exists (§12.6)
  gst_rate_bp          integer not null,            -- 1800 = 18%
  landed_cost_paise    bigint  not null,
  breakdown            jsonb   not null,            -- every input and intermediate value
  inputs_hash          bytea   not null,
  locked_until         timestamptz,                 -- manual lock (campaigns)
  computed_at          timestamptz not null
);

create table fulfillment.supplier_order (
  id                 bigint generated always as identity primary key,
  client_ref         uuid not null unique,          -- our idempotency reference (§9.10)
  state              text not null,                 -- §13.6
  sunsky_order_no    text unique,
  shipment_type      text not null check (shipment_type in ('wholesale','drop')),
  shipping_method    text,
  quoted_total_usd   numeric(12,4),
  approved_by        bigint,
  approved_at        timestamptz,
  submitted_at       timestamptz,
  raw_request        jsonb,                         -- without key/signature
  raw_response       jsonb
);
```

```sql
-- Launch: a shopper's request for import items, before any payment (D-39, §13.0).
create table sales.import_request (
  id                 bigint generated always as identity primary key,
  request_no         text not null unique,            -- like order_no, not guessable
  state              text not null check (state in
                       ('REQUESTED','QUOTING','REVIEW','QUOTED','PAID','EXPIRED','DECLINED','WITHDRAWN')),
  contact_phone      text,                            -- at least one contact, verified by OTP
  contact_email      citext,
  pincode            text not null,
  consent_version    text not null,
  quote_valid_until  timestamptz,                     -- about 24 h after the quote
  quoted_total_paise bigint,                          -- frozen when QUOTED
  quote_snapshot     jsonb,                           -- supplier price, freight, FX, duty, GST, allowance
  tolerance_bp       int,                             -- the auto-send tolerance used (default 300)
  reviewed_by        bigint,                          -- staff id when state went through REVIEW
  order_id           bigint,                          -- set when PAID and converted
  idempotency_key    text not null unique
);
```

`import_request_line` holds the variant, the quantity and the per-line quote. A request that is `QUOTED` has a unique payment link bound to `quote_snapshot`; payment is accepted only while `now() < quote_valid_until` and the snapshot is unchanged.

### Part 2 §10.4 Indexes and partitioning

- **Monthly partitions:**
  - `supplier.product_change`
  - `pricing.price_history`
  - `search.query_log`
  - `admin.audit_log`
  - `notification.message`
  - `fulfillment.shipment_event`

  `supplier.api_call_log` gets **daily** partitions. A scheduled job creates partitions ahead of time and drops expired ones (§10.6).
- **Indexes:**
  - GIN trigram indexes on `supplier.product.name` and `catalog.product.title`, for admin search.
  - BRIN indexes on time columns of append-only tables.
  - Partial indexes for hot queues, for example `media.fetch_queue where state = 'PENDING'`.
- **Bulk operations:**
  - Use JDBC batch inserts into staging plus `MERGE`.
  - Keep foreign keys off the mirror.
  - Tune autovacuum on `supplier.product`, which is updated heavily.

### Part 2 §10.5 Sizing [Estimate]

| Area | Size |
|---|---|
| `supplier.product`, with `raw_json` compressed (lz4) | 10–15 GB |
| Catalogue (products, variants, device links, publication) | 3–5 GB |
| Media metadata | 2–3 GB |
| Change and history tables, within retention | 3–6 GB |
| Commerce, first year | under 2 GB |
| **Total** | **20–30 GB plus indexes.** Provision 100 GB of gp3 storage with autoscaling. |

### Part 2 §10.6 Data retention

| Data | Kept for | Reason |
|---|---|---|
| Orders, invoices, payments, credit notes | 8 years | GST (72 months after the annual return due date) and the Companies Act. Confirm with the CA. |
| Customer account data | Until erasure is requested, minus legally required records | DPDP Act |
| Consent records | Life of the consent plus 3 years [Open: the lawyer confirms the period] | Evidence of consent |
| Security and access logs | 180 days, stored in India | CERT-In directions |
| Sunsky API call log | 30 days | Debugging |
| Supplier change log | 90 days | Debugging and analytics |
| Price history | 2 years | Price-change audit and disputes |
| Search query log | 90 days, without personal identifiers | Search tuning |
| Guest carts / logged-in carts | 30 / 90 days | Housekeeping |
| Images of retired products | 180 days after retirement | Storage cost |

---

## Part 2 §11. Product modelling, taxonomy and content

> 💡 **In plain words:** Sunsky's product data is written for wholesalers. This section turns it into something a shopper in India understands:
> - one page per product, with a colour or model picker;
> - our own simple categories instead of Sunsky's 3,416;
> - a "My Device" picker so people only see what fits their phone;
> - clean titles and descriptions with Sunsky's branding and contact details removed.

### Part 2 §11.1 Building products from Sunsky SKUs

- **Group key.** Use `groupItemNo` when it is present. Otherwise the `itemNo` itself becomes a single-SKU group.
- **Members.**
  - Every SKU sharing the key, in any status.
  - Each variant has its own availability.
  - The product is available if any member is.
- **Lead SKU.** This supplies the shared title, description and specs. It is the SKU whose `itemNo` equals the `groupItemNo`; otherwise, the valid member with the most images.
- **Sanity checks** (flagged for review, not silently fixed):
  - members that map to different store categories (the group is split by category);
  - a price spread of more than 3× inside a group;
  - more than 36 members;
  - a `modelList` that disagrees with the mirror.
- **Own-catalogue products** skip the group builder. They are entered in the admin console or by CSV (§11.7).

### Part 2 §11.2 Variant labels

**What the audit measured.** In the 3,699-product sample, the variant **label names** (`modelLabel`) are free text: `Color` (2,579 products), `SKU` (86), `Specification` (56), `Color:` (31), and also `Style`, `color`, `Length` and `Product color`. These label names are inconsistent (audit §10), and the shop must show a clean heading such as "Colour".

**What has not been measured yet.** The variant **values** inside `modelList` (the text of each choice) have not been profiled, so the rules below are a design to be tested against real data [Open]. The first job in LUX-031 is to list every distinct value and its count, so the dictionaries are built from real data and not from guesses.

**What the demo expects.** The demo (§27.6) shows each variant as one label with an optional colour swatch (`ProductVariant.label`, `swatchHex`) and assumes the label is already clean. The backend therefore does the clean-up.

A normaliser handles it:

0. **Normalise the label name.** Trim it, remove a trailing colon, ignore case, and map `Color`, `color`, `Color:` and `Product color` to "Colour". Map `Specification` and `SKU` to "Option" until a person decides otherwise.
1. **Detect the dimension:**
   - **Colour**: the value matches the colour dictionary.
   - **Model**: it matches the device dictionary.
   - **Size** or **Capacity**: numbers with units (mm, m, mAh, W).
   - Otherwise **Option**.
2. **Normalise the value.** Trim it, convert to title case, and map colour synonyms to a `colour_family` (Black, White, Grey, Blue, Red, Green, Pink, Purple, Gold, Silver, Brown, Transparent, Multicolour).
3. **De-duplicate labels within a group.** If two labels collide, add the next distinguishing word.
4. **Let admins correct labels.** Corrections survive later syncs as overrides.

Each group has only one dimension (F16). When labels mix colour and model, the dimension is called "Option".

### Part 2 §11.3 Store taxonomy and category mapping

- **Our own taxonomy.**
  - At most 3 levels, with about 150–300 leaf categories by Stage B.
  - It follows the existing site's navigation and the words Indian shoppers use, for example "Mobile Covers" with "Phone Cases" as a synonym.
- **Proposed top level** (finalised in the client workshop):
  - Rugged Phones and Phones (own catalogue)
  - Cases and Protection
  - Chargers and Power
  - Cables and Adapters
  - Audio
  - Wearables and Straps
  - Computer and Gaming Accessories
  - Camera and Creator Gear
  - Car Accessories
  - Smart Gadgets
- **Fields on each store category:**
  - name, slug, `ltree` path;
  - SEO description;
  - `compliance_class` (§21);
  - default HSN;
  - cost and margin profiles;
  - publish quota per stage;
  - facet configuration;
  - navigation image.
- **Mapping workflow** (in the admin mapping tool):
  1. **Rule suggestions:** text similarity between the Sunsky path and our category, plus keyword rules.
  2. **Optional AI suggestions** with a confidence score (§28).
  3. **A person approves**, in bulk where possible.
  4. **Keyword splits** let one supplier category feed several store categories. For example, Sunsky "Data Cables" goes to "USB-C Cables" when the title contains "Type-C".
  5. **Unmapped categories are never published.**
- **New Sunsky categories** found by job J1 land in an "Unmapped" queue and raise an alert.

### Part 2 §11.4 Devices and "My Device"

- **Sources:**
  - the `brands` field (on 65% of SKUs);
  - phrases in titles such as "for iPhone 15 Pro".
- **Device model:**
  - brand → series → model, for example Apple → iPhone 15 → iPhone 15 Pro Max;
  - aliases such as "IP15PM";
  - an India popularity rank.
- **Normaliser.**
  - A dictionary plus regular expressions.
  - Unknown strings go to an admin queue to map or merge.
- **Shopper features:**
  - A "My Device" picker in the header, saved in the browser and on the account.
  - A `device` filter on listings and search.
  - Device hub pages at `/d/{brand}/{model}`.
  - A "Fits your iPhone 15 Pro ✓" badge on product pages.
  - A full compatibility list on each product page.
- **SEO.** A device hub page is indexable only when it has at least 12 published products.

### Part 2 §11.5 Content cleaning

| Element | Rules |
|---|---|
| Title | Pattern: "{Product type} for {Device} – {key feature}, {Colour}". At most 120 characters. The raw supplier title is kept separately.<br>Remove:<br>- supplier codes and item numbers;<br>- "Hot Sale" and "2026 New";<br>- emoji;<br>- repeated words;<br>- other companies' brand names, except in "for {Device}" compatibility phrases (§21, trademarks).<br>Convert all-caps to title case. |
| Description | Sanitise with the OWASP Java HTML Sanitizer:<br>- Allow only `p`, `ul`, `ol`, `li`, `strong`, `em`, `br` and simple tables.<br>- Remove scripts, styles, event handlers, external images and links.<br>- Remove supplier contact details, Sunsky branding and "wholesale" language.<br>Restructure into Overview, Features, and What's in the box. |
| Specs | Parse the `paramsTable` HTML into `{name, value, unit}`. Normalise names ("Materials:" becomes "Material") and units (mAh, W, mm, g). Use the structured `params` where present. |
| What's in the box | From `packInclude` |
| Size and weight | From the unit and pack dimensions, shown in metric units |
| GTIN | Keep `barcode` only if its EAN-13 or UPC-A check digit is valid |
| Country of origin | "China" for Sunsky items unless known otherwise. Display is required (§21). |
| Banned claims | No "original" or "genuine" on generic items, no medical claims, no waterproof claims without an IP rating, no "fastest" or "best" superlatives. |
| Language | Indian English, consistent across the site (colour, centre) |

### Part 2 §11.6 Attributes and facets

- **Facets** are configured per store category. The menu:
  - colour family;
  - compatible device;
  - material;
  - connector (USB-C, Lightning, Micro-USB);
  - wattage band;
  - cable length band;
  - capacity band (mAh);
  - wireless (yes or no);
  - price band;
  - **delivery speed** (Fast delivery = stocked, or Imported);
  - rating (later).
- **Where values come from.** Rules over the parsed specs and titles. Enrichment (§28) can fill gaps, but only with a person's approval.
- **Storage.** Values are kept in `catalog.product.attributes` and flattened into the search document (§15.1).

### Part 2 §11.7 Own catalogue and "promote to stocked"

- **Own products.**
  - Created in the admin console or by CSV import.
  - The CSV template holds: SKU, title, category, specs, images, price, the real MRP, HSN, stock per warehouse, and compliance numbers (BIS registration, WPC ETA).
  - Source `OWN`, always `STOCKED`. Sunsky sync never touches them.
- **Promote to stocked.** A Sunsky bestseller can be bought in bulk (usually by cheaper sea or consolidated freight) and **linked** to its Sunsky SKU:
  - the variant switches to `STOCKED` with fast delivery (and COD once Growth builds it);
  - its cost becomes the actual landed cost from the receipt;
  - the supplier link stays, for reordering.

  This is how the long tail feeds the fast-ship range.

---

## Part 2 §12. Pricing engine and unit economics

> 💡 **In plain words:**
> - **How a price is made.** Every price starts with Sunsky's dollar price. Then we add exchange rate, shipping to India, import duty, packaging, payment fees, marketing, our margin and GST, and round to a price point such as ₹859.
> - **What it means for cheap items.** A $2.77 phone case ends up between about ₹859 and ₹1,499 when imported one at a time, depending on the freight rate (§12.3). Very cheap items only work in bundles, or when bought in bulk and stocked.
> - **The simulator.** The admin console has a pricing simulator, so the client can try margins before anything goes live.

### Part 2 §12.1 Inputs

| Input | Source | Refresh |
|---|---|---|
| List price, tier 1 (USD) | `supplier.product.price_usd` | Every sync |
| Account discount % | Learned from J8 quotes by category and price band (median). The 5% default rests on 13 quotes [Measured], so **no price is published until J8 has at least 500 quotes** (T-11). | Daily |
| FX USD→INR | FX provider (RBI reference rate or a commercial API), plus a buffer (default 2%) | Daily |
| International freight | J8 freight table by **basket weight band**, or the client's consolidated forwarder rate. Uses chargeable weight (the larger of actual and volumetric weight) and the carrier's minimum charge. The audit's single-item quotes (US$3.13 for 0.12 kg, about US$26/kg) and its 100-unit quotes (about US$6.6–7.9/kg) differ by 3–4×, so the table is filled by spike T-10 before any price is published. | Weekly or per contract |
| Pack weight | Sunsky pack weight, or a category default when missing | Every sync |
| Customs duty (BCD %, SWS = 10% of BCD) | Duty table per HSN, maintained with the customs broker | When rates change |
| IGST on import | A cash-flow cost in every case. Whether it can be claimed back is for the CA (P-04); the default configuration treats it as a **cost** (not creditable) until confirmed | When the CA confirms |
| GST on sale | HSN table, from the CA (P-01). The 18% in the examples is an Assumption [Open]. | When rates change |
| Packaging, labelling, handling | Cost profile per category | Monthly |
| Payment fee | Razorpay contract rate plus GST on the fee, **charged on the gross (GST-inclusive) amount**. Public standard rate: 2% + GST (about 2.36%) for domestic cards, UPI, netbanking and wallets; up to 3% + GST for premium methods and international cards [Verified-P, vendor pages disagree on UPI; re-check at G4]. | Contract |
| RTO allowance (and COD allowance once COD is live, Growth) | % per category, from actual RTO data | Monthly |
| **Return and defect allowance** | % per category in `pricing.allowance_profile`. **No value is assumed in this plan.** The Owner supplies marketplace return and defect history (C-44) and test consignments T-23 add evidence; until a value (which may be an explicit 0 with a written reason) is set for a category, the engine refuses to publish import prices in it. | Monthly |
| Free-shipping allowance | % that funds free shipping above ₹999 | Monthly |
| Marketing allowance | % per category | Monthly |
| Target margin, floor and ceiling | Margin profile per category, set by the client. **Margin is a share of the selling price net of GST** (`(net price − landed cost − variable fees) ÷ net price`). The simulator also shows markup on landed cost. | Set by the client |
| Price points | For example ending in 9: ₹859, ₹1,299 | Config |

### Part 2 §12.2 Formula

```
supplier_cost_usd = list_price_usd × (1 − account_discount)
goods_inr         = supplier_cost_usd × fx × (1 + fx_buffer)
freight_inr       = freight_usd(chargeable_weight, basket_band) × fx × (1 + fx_buffer)   # from the T-10 table, never a constant
assessable_inr    = goods_inr + freight_inr (+ insurance if charged)
duty_inr          = assessable_inr × (bcd + bcd × 0.10)                 # SWS = 10% of BCD
igst_cost_inr     = (assessable_inr + duty_inr) × igst_rate   if import IGST is treated as not creditable, else 0
landed_inr        = assessable_inr + duty_inr + igst_cost_inr + packaging_inr + handling_inr
# the payment fee is charged on the GROSS amount, so it scales with (1 + gst):
pct_costs         = payment_fee_on_gross × (1 + gst_rate) + cod_rto + return_defect_allowance + shipping_allowance + marketing + target_margin
net_price_inr     = landed_inr ÷ (1 − pct_costs)
gross_price_inr   = net_price_inr × (1 + gst_rate)
selling_price     = round_to_price_point(gross_price_inr), then apply floor/ceiling rules
```

For stocked items, the formula is the same, except that freight and duty are the **actual** amounts from the bill of entry, spread over the units received. This gives a weighted-average landed cost.

### Part 2 §12.3 Worked scenarios [Estimate, every input illustrative]

No single number is a pricing oracle. The four scenarios below use the plan's own inputs (FX ₹90 plus 2% buffer, 5% account discount, duty 22% = BCD 20% plus SWS, packaging ₹15, payment 2.36% of gross, COD/RTO 3%, **return and defect allowance 0% so the fixtures stay comparable with earlier versions**, shipping allowance 7%, marketing 10%, margin 25% of net price, GST 18%) and are computed by `docs/upgrade/rebuild/pricing_scenarios.py`. Prices are rounded up to a price point ending in 9.

| Scenario | Inputs | Landed (IGST creditable) | Price | Landed (IGST not creditable) | Price |
|---|---|---|---|---|---|
| A. Cheap case, consolidated freight | US$2.77, 0.06 kg, freight US$10/kg | ₹376.92 | **₹859** | ₹442.06 | **₹1,009** |
| B. Same case, single-item freight quote | US$2.77, freight US$3.13 for the item | ₹660.26 | **₹1,499** | ₹776.41 | **₹1,759** |
| C. Mid-price item | US$20, 0.25 kg, US$10/kg | ₹2,422.91 | **₹5,479** | ₹2,856.34 | **₹6,459** |
| D. Higher-ticket item | US$45, 0.40 kg, US$7.9/kg (100-unit band) | ₹5,156.74 | **₹11,659** | ₹6,082.25 | **₹13,749** |

Reading the table:

- **The freight placeholder dominates cheap items.** Scenario A uses US$10/kg; with Sunsky's single-item quote (scenario B) the same case costs **₹1,499** instead of ₹859. The payment fee is always charged on the gross amount and freight always comes from the T-10 table, never from a constant.
- **The plan's percentages make every import-on-order price about 3× the supplier's list price.** Goods ₹1,744 (scenario C) becomes ₹5,479. That is a result of the 48% of price set aside for payment, COD/RTO, shipping, marketing and margin plus duty, not a market price. The Owner sets those percentages (C-03); the simulator shows the effect.
- **Margin versus markup.** A 25% margin on the net price is a markup of about 92% on landed cost in every scenario above. State both when asking the Owner for a number.
- **Sensitivity, scenario C (IGST creditable):**

| Change | Price |
|---|---|
| Duty 0% / 11% / 22% / 33% | ₹4,499 / ₹4,989 / ₹5,479 / ₹5,969 |
| FX ₹85 / ₹90 / ₹95 | ₹5,179 / ₹5,479 / ₹5,779 |
| Freight US$5 / US$10 / US$26 per kg | ₹5,169 / ₹5,479 / ₹6,489 |

- **Stress, scenario D:** FX ₹94.5 and duty 33% together give ₹13,339 (IGST creditable) or ₹15,729 (not creditable).
- **A supplier price rise of 3% after the customer has paid** (the tolerance in §9.10) comes straight out of margin because the customer's price is locked. In scenario A it lowers the margin from 25% to about 23.5%. Every price profile shows this effect.

The BCD rate depends on the HSN code and must come from the customs broker (P-06). The freight table comes from spike T-10. The FX rate is illustrative. **Battery, wireless and other compliance-class items are not priced here** until their classes are signed off (§21.2).

### Part 2 §12.4 What the example tells us

- **Cheap items carry heavy fixed costs.** A US$2.77 item ends at ₹859 to ₹1,499 depending on freight (§12.3), against generic cases that often sell for ₹199–499 on Indian marketplaces [Assumption, to be checked against the client's own marketplace data]. About 73% of the valid catalogue is phone, Apple and Samsung accessories, mostly cases, so a store built only on this stock does not match the premium "Electronics Edit" positioning (C-24). The Owner decides the range architecture before Stage A.
- **Low-price items can't compete as single imports.** Ways round it:
  - a **minimum price band** rule;
  - **bundles and multi-packs**;
  - **promote to stocked**: bulk-buy proven sellers by cheaper freight (§11.7).
- **The client controls the levers.** Margin, marketing and shipping allowance are set per category. The **pricing simulator** in the admin console shows the effect on every product in a category before publishing.
- **The ceiling rule.** If the computed price is above the category ceiling (for example ₹599 for basic cases), the product is not published. This avoids looking overpriced.
- **Higher-ticket items fare better.** Items at US$15–60 absorb the fixed costs, so they are favoured in Stage A.
- **The numbers must be validated with real inputs:**
  - the forwarder's rate per kg by basket band (T-10);
  - the broker's duty table;
  - the actual Razorpay rate (re-check at G4);
  - real RTO rates from the client's marketplace history.

### Part 2 §12.5 Guardrails, allowance, contribution floor and minimum basket

- **Recompute on any input change.** The full breakdown and history are stored.
- **Large changes are held:**
  - a change of more than ±15% from the current price keeps the old price and goes to approval;
  - more than ±40% suppresses the product until a person reviews it.
- **Margin floor.** If the floor can't be met under the ceiling, the product can't be published.
- **FX moves.** If FX moves more than 2% in a day, every import price is recalculated in batches.
- **Price locks.** Manual locks for campaigns, with an end date.
- **Orders are price-locked.** A quote is locked for its validity (about 24 h) and an order from the moment it is paid. If the supplier cost rises beyond tolerance before the supplier order is placed, operations either absorbs it or cancels the order with a full refund and a message to the customer.
- **Return and defect allowance (D-45).** Part of every import price, from `allowance_profile` (see the inputs table). The measured return and defect rate replaces it after the first 100 delivered orders.
- **Per-order contribution floor (C-44).** For each order, contribution = net price − landed cost − payment fee − packaging − outbound shipping − allowance. An import request whose contribution is below the Owner's floor is not quoted as asked: the quote adds a handling charge, asks for a larger basket, or is declined with an explanation. **The floor is the Owner's number; none is proposed until T-23 gives landed-cost evidence.**
- **Minimum basket for import requests.** A rupee minimum, set by the Owner with the floor. The cart and request screens show the gap ("Add ₹X to request this item"). Stocked orders are not affected.
- **Carts are re-priced at checkout.** The customer sees a clear notice if a price changed.

### Part 2 §12.6 Displaying prices legally

- **Prices include all taxes.** The site says "Inclusive of all taxes".
- **MRP.**
  - MRP is the price printed on the package. For imported goods, Luxtronics as the importer declares it on its own label.
  - The site shows "MRP ₹X" and a discount **only if** that MRP really is on the label and is not inflated (CCPA dark-pattern guidelines; Legal Metrology).
  - By default, import-on-order items show only the selling price.
- **Full price breakup before payment:**
  - items;
  - shipping;
  - COD fee, if any;
  - discount;
  - total.

  No charge may appear at the last step (that would be "drip pricing").
- **Currency.** Transactions are in INR only. An optional approximate conversion can be shown, with a disclaimer.

### Part 2 §12.7 Quantity and B2B pricing (Growth, LUX-070)

- Sunsky's `priceList` tiers allow "Buy 5+, save x%" and a B2B account type.
- B2B invoices carry the buyer's GSTIN so the buyer can claim input tax credit.

---

## Part 2 §13. Availability, delivery promise and fulfilment

> 💡 **In plain words:** This section covers how an order could reach the customer, and what the website may promise. **No fulfilment model is approved yet.** What the website may say depends on which model the Owner approves (§13.0). Stocked items could arrive in 2–4 days, if the Owner confirms stock and a warehouse (cash on delivery is a later Growth item). Imported items are bought by **request, quote, then payment**, take about 12–27 days by the plan's own formula and must be paid online. The website always shows a date range, and never promises more than can be delivered.

### Part 2 §13.0 The fulfilment decision tree (Owner decisions C-01, C-08, C-25, C-26, P-05)

```mermaid
flowchart TD
  Q0{Does the Owner hold or buy stock<br>and confirm a place to keep it?}
  Q0 -- No --> N1[No stocked items.<br>No 2-4 day or 7-day replacement promises.]
  Q0 -- Yes --> S1[Stocked items may use today's site promises<br>only after C-25 approves them per product.<br>COD is a Growth item.]
  S1 --> Q1
  N1 --> Q1
  Q1{Will import-on-order lines be sold?}
  Q1 -- No --> OWN[Launch with own stock only, C-26.<br>No importer, QC or supplier orders needed.]
  Q1 -- Yes --> Q2{Importer of record, IEC, customs broker,<br>receiving and QC, GST registration confirmed?}
  Q2 -- No --> WAIT[Import lines stay unpublished or enquiry-only.<br>Phase 7 gate G5 does not open.]
  Q2 -- Yes --> Q3{Request-quote-pay flow agreed (C-37)<br>and the route for paying Sunsky tested (C-38)?}
  Q3 -- No --> ENQ[Import lines are enquiry-only.<br>No payment is taken on them.]
  Q3 -- Yes --> IMP[Import-on-order by request, fresh quote, then pay.<br>Prepaid only. A person places the Sunsky order.]
  IMP --> Q5{Later: API ordering wanted?}
  Q5 -- Yes --> Q6{C-23, S-17, S-18, S-19 on file?}
  Q6 -- No --> IMP
  Q6 -- Yes --> API[Growth: createOrder behind a flag with human approval, LUX-084]
  Q5 -- No --> IMP
  IMP --> Q4{Dropship ever wanted?}
  Q4 -- Yes --> LEGAL[Separate legal decision, C-33, P-20]
  Q4 -- No --> DONE[Consolidated import only]
```

Rules that hold on every branch: no charge when price or availability cannot be verified, which at Launch means a payment link exists only for an unexpired quote (§A6); delivery is always a range; "genuine", "brand-sealed" and "manufacturer stock" are not used for supplier-sourced goods unless P-17 allows it; every promise on a product page matches the fulfilment type of that product.

### Part 2 §13.0a Import request, quote and pay (Launch scope; D-39, decision C-37 open)

> This is the plan default. It becomes binding on the business only when the Owner answers C-37. The alternative, instant checkout with a live quote, is Growth scope (LUX-085) and needs T-01 to show that the interactive lane can carry it.

**The flow** (sequence in §8.6 c2). The request has its own states: `REQUESTED → QUOTING → (REVIEW) → QUOTED → PAID`, or `EXPIRED`, `DECLINED`, `WITHDRAWN`.

1. **Request.** On an import product page the button is "Request this item" (not "Add to cart"). The shopper gives quantity, pincode and a phone or email. The contact is verified by a one-time code (D-41). Limits: 3 open requests per contact, 10 a day per IP, Turnstile on the form.
2. **Quote.** A background job (J15, lane P2) calls `getPricesAndFreights`, prices the line with the §12 engine, and applies the checks below. No shopper waits on the call.
3. **Auto-send or review.**
   - **Auto-send** when the supplier price is within **±3%** of the price on which the listing was based, the line is available, the contribution is at or above the floor (§12.5) and the basket is at or above the minimum.
   - **Staff review** (`REVIEW`) otherwise. Staff may send, adjust within the margin rules, or decline.
4. **Quote message.** The message states the price (all taxes included), the delivery range (§13.3), the **expiry (about 24 h)** and "nothing is charged until you pay". The pay link is unique to the quote.
5. **Pay.** Payment is accepted only while the quote is unexpired and unchanged. After expiry the shopper may ask for a fresh quote; the price may differ.
6. **Mixed carts.** A cart with stocked and import lines is split: the stocked lines are paid at once as an order; the import lines become a request. The shopper is told this before paying.
7. **After payment.** The paid request becomes a `customer_order` (`placed_via = IMPORT_REQUEST`) and its lines enter the daily supplier list (§9.10, §13.4). If the supplier then cannot supply a line, a refund for that line is initiated within 24 h (§13.2); this is rare by design but a quote is not a reservation.

**Acceptance criteria** (also in §24.6): a payment link cannot be created for an expired or changed quote; a quote above tolerance never auto-sends; a request below the contribution floor or minimum basket never auto-sends; an unverified contact cannot receive a quote; a duplicate request submit creates one request; the quote message always shows expiry and "nothing is charged until you pay".

### Part 2 §13.1 Fulfilment models

| | **Stocked, fast-ship** | **Import-on-order (consolidated)** | Direct dropship (cross-border) |
|---|---|---|---|
| How | Stock bought in bulk and held in Noida. Shiprocket delivers it. | One Sunsky wholesale order a day to our Indian address, placed by a person at Launch. Customs-cleared, checked, labelled, then shipped. | Sunsky posts each order directly to the customer (`shipment=drop`) |
| Delivery | 2–4 days, **only if the Owner confirms stock and a warehouse** (today's site promise) | 12–27 days from the ETA formula (15–30 with the cheapest freight method), shown as a range | Not estimated: no basis in the audit |
| Payment | Prepaid at Launch; COD is a Growth item (LUX-087) | Prepaid only, after a valid quote | Prepaid only |
| Returns | 7-day replacement (today's site promise, if approved for own stock) | Replace or refund if damaged or defective, **at our cost with limited supplier recourse** (Sunsky has no return API). Change-of-mind returns per Owner policy, decided before launch (C-05). | Practically impossible |
| Pros | Brand promise, COD, best conversion | Huge range with no inventory risk. Quality checks and compliant labels before the customer sees it. | No handling |
| Cons | Capital tied up in stock, risk of unsold stock | Long wait, customs handled per batch | Customs for each parcel, no quality checks, no importer label, no COD, harder GST position, poor brand experience |
| Use | Bestsellers and own catalogue | The long tail | **Not at launch.** Possible later for specific items after legal review. |

### Part 2 §13.2 Availability mapping

| Source state | Our availability | Storefront shows | Buyable |
|---|---|---|---|
| Own stock available (on hand minus reserved > 0) | `IN_STOCK` | "In stock · Delivery by {date}" (plus a COD badge once COD is live) | Yes |
| Own stock is 0, and the SKU is linked to a valid Sunsky SKU | Falls back to `IMPORT_ON_ORDER` | The longer delivery range | By request and quote, prepaid |
| Sunsky `status=1`, `leadTimeLevel` 2–5 | `IMPORT_ON_ORDER` | "Imported to order · Delivery {from}–{to}" · "Request this item" | By request and quote, prepaid |
| Sunsky `status=1`, `leadTimeLevel=1` | `ON_REQUEST` | **Default: not published** (rule in §7.2). If the client chooses, "Available on request: we confirm within 24 h" is shown, as an enquiry with no payment taken. | Configurable [Open] |
| Sunsky `status=3` | `UNAVAILABLE` | "Currently unavailable" plus "Notify me". `noindex` after 30 days. | No |
| Sunsky `status=2` | `RETIRED` | 301 to a replacement, or 410 | No |

- `leadTimeLevel` 2–5 map to supplier processing days through a config table (`inventory.eta_rule`). That table is filled from Sunsky's documented meanings (audit §11) and calibrated against real dispatch times.
- **Quote check (import lines, Launch).** Before any payment link exists, the request flow (§13.0a) takes a fresh quote:
  - **Unavailable, or the price moved beyond tolerance:** the request goes to staff review or is declined with a clear message. No payment is taken.
  - **The quote call times out or fails:** the request waits in `REQUESTED` and the shopper is told the quote will follow. **No payment link is sent** (§A6). An order never goes ahead on an unverified line.
- **Live check at checkout (Growth, LUX-085).** If instant checkout is built, a best-effort live quote runs on the P0 lane with a 3 s timeout. On a timeout the line cannot be bought and no payment is taken.
- **The supplier later can't supply** (after the quote was confirmed and the customer paid): a refund for that line is **initiated within 24 h**, with an apology message. The customer is told when to expect the money in their account: banks usually take about 5–7 working days after a refund is initiated [Assumption; wording to be approved by the lawyer, P-19].

### Part 2 §13.3 The ETA engine

```
import line, calendar days =
    supplier_processing(leadTimeLevel)        e.g. 1–3
  + wait_for_next_batch_cutoff                0–1
  + international_transit(method)             e.g. 7–12 consolidated air (Sunsky's cheapest method, YanWen, is 10–15)
  + customs_clearance_buffer                  e.g. 2–4
  + warehouse_processing                      1  (QC + labelling)
  + domestic_transit(pincode zone)            1–6 (Shiprocket serviceability)
  + calendar adjustments                      Chinese holidays, Indian national holidays, Sundays

stocked line = warehouse_processing (same day before 14:00) + domestic_transit
```

- **Always shown as a range**, for example "Delivery between Tue 23 Dec and Fri 2 Jan". Import items never get a single date.
- **What the formula gives with the plan's own example ranges** [Calc]: 1–3 + 0–1 + 7–12 + 2–4 + 1 + 1–6 = **12–27 days**; with YanWen transit of 10–15 days it is **15–30 days**. Calendar adjustments add to both.
- **Calibrated monthly** from real data: the percentiles of each leg. Target: 95% of orders delivered by the promised latest date.
- **Seasonal closures.** Around Chinese New Year (early February 2027), Sunsky and freight slow down. ETAs stretch automatically from the holiday calendar, and a site banner explains why.

### Part 2 §13.4 Supplier ordering, step by step

1. **Cut-off** at 14:00 IST daily (configurable). Every paid import line not yet on a list goes to the list builder.
2. **The list builder:**
   - aggregates the lines by `itemNo`;
   - checks MOQs;
   - can add replenishment lines for stocked items (a purchase order in the same shipment);
   - creates a `DRAFT` supplier order (`shipment=wholesale`, delivered to the Noida warehouse).
3. **Live re-quote** with `getPricesAndFreights` on lane P2. Choose the shipping method by rule: the cheapest that keeps the promised ETA, and battery-capable if needed. Any exception moves the order to `REVIEW`.
4. **Operations approves** in the admin console. The screen shows:
   - the lines and the linked customer orders;
   - totals;
   - margin impact;
   - the prepaid balance.
5. **Place the order.** **At Launch a person places it on Sunsky's website and records the Sunsky order number** (§9.10, D-40). At Growth the approved order may be submitted with `createOrder` following the safety protocol (§9.10, LUX-084).
6. **Sunsky ships.** Polling (and callbacks, if they arrive) move the order to `SHIPPED` with a tracking number.
   - An `inbound_shipment` is created.
   - Customer lines move to `IN_TRANSIT_INTL`.
   - The customer gets "Your order has left our supplier".
7. **Customs.** The broker clears the goods. Operations records the status in the admin console (`ARRIVED`, `IN_CUSTOMS`, `CLEARED`) with the bill of entry number and the duty paid. Actual landed costs are updated.
8. **Receiving and QC** by the procedure in §13.4a.
9. **Pick and pack per customer order.** An order waits until all its import lines have arrived. If the parts arrive more than 5 days apart, the order is split into separate parcels and the customer is told.
10. **Ship with Shiprocket** (§13.5) through to delivery.

### Part 2 §13.4a Receiving, QC and labelling procedure (Launch)

The steps existed in the earlier plan; the procedure below turns them into something staff can follow and a tester can check. Who does it is an Owner decision (C-29); the procedure is the same for any staffing.

| Step | Rule | Evidence recorded |
|---|---|---|
| 1. Count | Count every carton and unit by `itemNo` against the packing list and the supplier order | Counted quantity per line, in the console |
| 2. Inspect | For each `itemNo`: a physical and function check on a sample (all units up to 5, otherwise 5 or 10%, whichever is larger; every unit for battery, charger and wireless items) | Pass or fail, a photo of any failure |
| 3. Exceptions | Missing, damaged or failed units become exceptions with a reason code; a claim is raised with Sunsky through the sales manager (window and remedy unknown, S-31) | Exception record; claim reference |
| 4. Label | Print the importer label for each saleable unit (fields from P-08) and apply it before the unit is allocated | Label print log per unit or batch |
| 5. Allocate | Received good units are matched to the oldest paid import lines first | Allocation record |
| 6. Cost | Actual freight and duty are spread over the units received to update landed cost | Landed-cost record |

**Acceptance criteria:** a unit cannot move to `PACKED` without a label record; a received quantity that differs from the ordered quantity creates an exception automatically; a failed-unit exception reduces the allocatable quantity; the daily list and the receiving screen agree on quantities (a test with a short delivery).

### Part 2 §13.5 Outbound shipping (Shiprocket)

- **Serviceability** by pincode: prepaid, COD, courier options and transit days. Cached daily for about 19,000 pincodes, with a live check at checkout.
- **Courier selection** by rule: SLA first, then cost, then Shiprocket's courier rating.
- **Booking:** create the order, assign the AWB, generate the label and manifest, schedule pickup.
- **Tracking:** webhooks become shipment events, which trigger customer messages.
- **NDR** (failed delivery attempt): ask the customer by WhatsApp or SMS to reschedule or correct the address. Unresolved cases go to an operations queue.
- **RTO** (returned to us):
  - restock after inspection;
  - refund prepaid orders under the policy;
  - flag the customer's COD risk.
- **COD remittance.** Shiprocket pays COD collections on a cycle, and these are reconciled against orders (`payment.settlement`).

### Part 2 §13.6 State machines

Customer order **lines**. The order's status is rolled up from its lines: Processing, Partially shipped, Shipped, Delivered, Cancelled, Refunded.

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> CONFIRMED: paid or COD confirmed
    PENDING_PAYMENT --> CANCELLED: payment failed or 30 min timeout
    CONFIRMED --> ALLOCATED_STOCK: stocked
    CONFIRMED --> AWAITING_SUPPLIER: import
    CONFIRMED --> CANCELLED: cancelled before cut-off
    AWAITING_SUPPLIER --> SUPPLIER_ORDERED: supplier order submitted
    AWAITING_SUPPLIER --> CANCELLED: supplier cannot supply
    SUPPLIER_ORDERED --> IN_TRANSIT_INTL: supplier shipped (the order number was recorded by a person at Launch)
    SUPPLIER_ORDERED --> CANCELLED: supplier cancelled
    IN_TRANSIT_INTL --> IN_CUSTOMS
    IN_CUSTOMS --> RECEIVED: cleared, received, QC passed
    ALLOCATED_STOCK --> PACKED
    RECEIVED --> PACKED
    PACKED --> SHIPPED: AWB assigned and picked up
    SHIPPED --> DELIVERED
    SHIPPED --> RTO: not delivered
    DELIVERED --> RETURN_REQUESTED
    RETURN_REQUESTED --> RETURNED
    RETURNED --> REFUNDED
    RTO --> REFUNDED: prepaid orders
    CANCELLED --> REFUNDED: if money was taken
```

Supplier orders:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> REVIEW: exceptions found
    DRAFT --> APPROVED: operations approves
    REVIEW --> APPROVED
    APPROVED --> SUBMITTED: Launch: a person placed it on Sunsky's website and recorded the order number
    APPROVED --> SUBMITTING: Growth: createOrder (LUX-084)
    SUBMITTING --> SUBMITTED: Sunsky order number received
    SUBMITTING --> FAILED: error message returned
    SUBMITTING --> UNKNOWN_OUTCOME: timeout
    UNKNOWN_OUTCOME --> SUBMITTED: found in getOrderList
    UNKNOWN_OUTCOME --> FAILED: proven absent
    SUBMITTED --> PAID
    SUBMITTED --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists
    PAID --> SHIPPED: callback or polling
    PAID --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists
    SHIPPED --> RECEIVED
    SHIPPED --> PARTIALLY_RECEIVED
    PARTIALLY_RECEIVED --> CLOSED: claims settled
    RECEIVED --> CLOSED
```

### Part 2 §13.7 Cancellations, returns and refunds (proposal, the client decides)

| Situation | Stocked | Import-on-order |
|---|---|---|
| Customer cancels before dispatch | Free, full refund | Free before the daily cut-off. After it: not cancellable, as stated before purchase [client decides]. |
| Refused at the door | RTO, refund under the policy | The same |
| Damaged, defective or wrong item | 7-day replacement or refund | Refund, or replacement if stock exists |
| Change of mind | Client decides (for example 7 days, unused, customer pays return shipping) | Client decides. It **must** be stated clearly on the product page and at checkout. |
| Supplier can't supply | — | Refund initiated within 24 h, plus a notification that states the bank timing |
| Refund method | Prepaid: back to the source via Razorpay (banks usually take about 5–7 working days after initiation). COD: to the customer's UPI or bank account, by RazorpayX payout or manual transfer (cost and onboarding to be budgeted, §33). | The same |

The Consumer Protection (E-Commerce) Rules 2020 require that:
- return, refund, exchange, warranty and cancellation terms are shown clearly;
- no cancellation charge is imposed unless Luxtronics bears a similar charge when it cancels unilaterally (§21).

### Part 2 §13.8 Cash on delivery (Growth scope, LUX-087; not a launch requirement)

The rules below are specified so the feature can be built without redesign. It is built only after the Growth entry gate G7 and, as a further COD-only condition, 100 prepaid orders delivered, and only if the Owner decides yes (C-04).

- **Stocked items only.** Any import line makes the whole order prepaid.
- **Value range** ₹299–₹10,000 [proposal]. Any COD fee (₹0–49) is shown upfront, never added at the end.
- **Serviceability.** The pincode must be COD-serviceable.
- **Confirmation.** COD orders are confirmed by phone OTP or WhatsApp. Unconfirmed COD orders cancel automatically after 24 h.
- **Risk rules:**
  - a customer with 2 or more RTOs gets prepaid only;
  - flagged addresses go to review;
  - large first orders may need a part payment upfront (later).
- **Prepaid incentive.** A transparent one is allowed, for example free shipping on prepaid orders.

### Part 2 §13.9 Order-to-cash and working capital (import-on-order)

An import line ties up money for a long time. Timeline for one line, using the §13.3 ranges:

| Day | Event | Cash effect |
|---|---|---|
| T | Customer pays online | + customer price (Razorpay settles on its own cycle; fee about 2.36% of gross) |
| T to T+1 | Next 14:00 IST cut-off; the supplier order is placed by a person on Sunsky's website (§9.10) | − supplier price and freight, from the Sunsky prepaid balance, which is **0 and topped up manually** (F25) |
| about T+10 to T+25 | Goods reach customs | − duty and IGST (cash-flow cost; creditability is P-04), broker fees |
| about T+12 to T+27 | Goods received, QC, packed, shipped | − packaging, outbound shipping |
| about T+14 to T+30 | Delivered | no further cash |
| after delivery | Returns or damage claims | − refunds; supplier recourse unconfirmed (S-31) |

Rules:
- The Sunsky balance is topped up **before** the batch is approved; a low balance blocks the batch and alerts the owner.
- The plan holds a **working-capital figure** per stage in §33.6 (supplier balance, duty in transit, stock). The Owner's approved limit (C-27) caps the daily batch value.
- Cash-flow scenarios for stocked and import-on-order lines are produced in the pilot (per-order cash table in the pricing simulator) and reviewed at gate G3.
- Keeping API access requires purchases of at least US$2,000 in 180 days (§A9). A pilot with few orders may fall short; the purchase schedule is the Owner's (C-28).

---

## Part 2 §14. Storefront experience

> 💡 **In plain words:** This is what shoppers see: the pages, what each one must do, and the messages customers receive. The look follows the current demo in `frontend/`: a warm off-white page with violet and lime accents (§14.3, §27.6). Only honest promises appear, so "2–4 day delivery" shows only on items that really ship that fast.

### Part 2 §14.1 URL map

| Page | URL | Indexed | Notes |
|---|---|---|---|
| Home | `/` | Yes | Merchandised from the CMS |
| Category | `/c/{l1}/{l2}/{l3}` | Yes, if it has 12 or more products | Single-facet URLs are `noindex,follow` with a self-canonical. Multi-select, sort and price-range parameters are blocked in `robots.txt`. One signal per URL (§17.1) |
| Product | `/p/{slug}-{id}` | Yes, if quality is at or above the index threshold (60 by default, §17.1) | Variant via `?v={sku}`. The canonical URL has no parameter. |
| Device hub | `/d/{brand}`, `/d/{brand}/{model}` | Yes, if it has 12 or more products | "My Device" landing |
| Device × category | `/d/{brand}/{model}/{category}` | Yes, if it has 12 or more products | Strong long-tail searches, such as "iphone 15 pro cases" |
| Brand | `/b/{brand}` | Yes (real brands only) | |
| Collection | `/collections/{slug}` | Yes | Curated in the CMS |
| Guide | `/guides/{slug}` | Yes | Editorial |
| Search | `/search?q=` | No. Blocked in `robots.txt` (§17.1) | |
| Cart and checkout | `/cart`, `/checkout/*` | `noindex` | |
| Account | `/account/*` | `noindex` | **Growth (LUX-086).** Not built at Launch. |
| Request status | `/request/{request_no}` | `noindex` | **Launch.** Opened from the quote message after an OTP; shows the quote, its expiry and the pay link. |
| Order tracking and lookup | `/track` | `noindex` | **Launch.** Order number plus a one-time code sent to the order's phone or email (D-41). No password. |
| Policies and info | `/shipping`, `/returns`, `/privacy`, `/terms`, `/grievance`, `/about`, `/contact` | Yes | From the CMS |
| Marketplaces | `/marketplaces/{channel}` | Yes | Kept from the current app |
| Old URLs | Current luxtronics.in and committed-app routes (`/products/{slug}`, `/shop`, `/{slug}`) | — | 301 map (§17.5) |

### Part 2 §14.2 Page requirements

**Home**
- A hero (rugged phones), the "My Device" picker, and shop by category.
- Rails for trending (real data only), new arrivals and fast-delivery picks.
- A trust strip (true claims only), marketplace badges, and guides.
- Everything is ordered from the CMS.

**Category listing (PLP)**
- Breadcrumb, H1, and a short intro for SEO.
- Facets: a sidebar on desktop, a bottom sheet on mobile.
- Sort: relevance, price up or down, newest, popularity.
- Cards: image, title, price, delivery badge ("Fast delivery" or "Imported · 12–27 days", where the range always comes from the ETA engine, §13.3, never typed by hand), swatch count, compatibility hint.
- Numbered pagination (crawlable), with "load more" for people (history-aware).
- A "My Device" filter chip, and useful empty states.

**Product page (PDP)**
- Gallery with zoom and swipe, plus video if allowed.
- Title, and the GST-inclusive price.
- Variant picker: swatches or a dropdown.
- Compatibility checker.
- Delivery range by pincode (remembered) and a fulfilment badge with its explanation. COD eligibility is shown only once COD is live (Growth).
- **Stocked items:** quantity, "Add to cart", "Buy now". **Import items:** quantity and "Request this item" (§13.0a), with the line "We confirm the price and delivery date first. Nothing is charged until you pay." "Ask on WhatsApp" on both.
- Highlights, specs table, what's in the box, and description.
- **Legal declarations block:**
  - importer name and address;
  - country of origin;
  - net quantity;
  - MRP where applicable;
  - customer care.

  For import-on-order items the month of import is not known before import. Legal advice decides what to show ([Open], §35.3).
- A shipping and returns summary.
- Related products (same device or category). "Frequently bought together" and "Recently viewed" are Growth (LUX-069).
- Reviews, real only and hidden until any exist (Growth, LUX-068). Q&A later.
- Structured data (§17.2).

**Search**
- Instant suggestions: products, categories, devices (PostgreSQL at Launch, §15).
- Typo tolerance from trigram matching and synonyms; a stronger engine only if T-08 requires it.
- Results in the PLP layout with facets.
- Zero-result recovery: suggested categories, the device picker, and "Ask us on WhatsApp".

**Cart**
- Lines with their variant, and a notice when a price has changed.
- Delivery ranges per parcel group (fast vs imported).
- A free-shipping progress bar (only if the real threshold exists).
- Coupon field and "Save for later" are Growth items.
- A note when the order will arrive in two parcels, and when a mixed cart is split into a purchase and a request (§13.0a).

**Checkout** (3 steps at most)
1. **Guest checkout** with a phone or email verified by a one-time code (no account, no password, D-41).
2. Address. The pincode auto-fills city and state, then the delivery range is shown.
3. Payment: Razorpay hosted checkout (UPI, cards, net banking, wallets). Cash on delivery is Growth. Then the order review, with:
   - the full price breakup;
   - the terms acceptance;
   - an **unticked** marketing consent box;
   - "Place order".

**Order confirmation**
- Order number, delivery range per parcel, and payment status.
- Next steps, and a WhatsApp opt-in.

**Account (Growth, LUX-086; not built at Launch)**
- Profile and orders, including:
  - a timeline;
  - invoice download;
  - tracking;
  - cancel or return requests.
- Addresses, wishlist, My Devices, and notification preferences.
- **Privacy centre:** download my data, delete my account, withdraw consents.
- A grievance link.

**Order lookup (Launch)**
- Order number plus a one-time code, then the order timeline, invoice download, tracking, and cancel or return request forms.
- **Privacy requests** (download or delete my data, withdraw consent) go through a form and the `data_request` workflow (§20.5), not an account page.

**Other pages**
- Guest tracking.
- Contact: WhatsApp, phone, email, a form protected by Turnstile, and a map.
- Error pages:
  - 404 with search and categories;
  - 410 for retired products, with alternatives;
  - a friendly 500.

### Part 2 §14.3 Trust and brand

- **Keep the demo's identity** (from `frontend/src/index.css` and `SiteHeader.tsx`):
  - **Page and text:** background `#FAF8F5`, text `#171419`, secondary text `#6B6470`, borders `#E5DFD6`.
  - **Accents:** violet `#6547FF` (brand scale 50–900) for actions and links, lime `#D7F864` for highlights on the dark top strip, ember `#E0533C` for warning icons and large text (it is only 3.6:1 on the page colour, so warning **text** uses the darker `#B8391F`, 5.4:1), rose and periwinkle for soft tags.
  - **Fonts:** Bricolage Grotesque for headings and Inter for text.
  - **Logo:** a lightning-bolt icon on a violet gradient tile, with the "LUXTRONICS" wordmark.
  - **The older app** used a dark palette (`#09090B`, `#C8A96A` gold), PT Serif and a circuit emblem. It stays in git history. Returning to it, or adding a dark theme, is a client decision (C-22).
- **Promises appear only where true:**
  - "2–4 day delivery", "COD" (once COD exists) and "7-day replacement" only on items that qualify;
  - "Genuine stock" only on own or branded stocked items;
  - "GST invoice" on everything;
  - "Free shipping over ₹999" if that policy stays.
- **The footer** carries:
  - the Noida address, phone (+91 92664 33722) and WhatsApp (+91 81304 68816);
  - the grievance officer;
  - marketplace badges.

### Part 2 §14.4 Customer messages

| Event | Email | SMS | WhatsApp |
|---|---|---|---|
| OTP | — | ✓ (DLT template) | Optional |
| **Import request received** | ✓ | ✓ | Optional |
| **Quote ready (price, delivery range, expiry)** | ✓ | ✓ | Optional |
| **Quote expiring in 4 h, or expired** | ✓ | ✓ | Optional |
| Order placed | ✓ | ✓ | ✓ |
| Payment failed or pending | ✓ | — | ✓ |
| COD confirmation request (Growth) | — | ✓ | ✓ |
| Left the supplier (import) | ✓ | — | ✓ |
| Arrived in India, customs cleared | ✓ | — | ✓ |
| Shipped (AWB) | ✓ | ✓ | ✓ |
| Out for delivery | — | ✓ | ✓ |
| Delivered, plus review invite later | ✓ | — | ✓ |
| Delivery failed, action needed (NDR) | — | ✓ | ✓ |
| Cancelled or refunded | ✓ | ✓ | ✓ |
| Return updates | ✓ | — | ✓ |
| Import running late (outside the range we stated) | ✓ | — | ✓ |
| Grievance received (acknowledged within 48 h, §21 row 9) | ✓ | — | ✓ |
| Back in stock or price drop (opt-in; Growth, LUX-089) | ✓ | — | ✓ (marketing template) |
| Abandoned cart (opt-in only; Growth) | ✓ | — | ✓ |
| Security (new staff login; customer password changes are Growth) | ✓ | — | — |
| Invoice | ✓ (PDF link) | — | — |

SMS needs DLT registration of the entity, sender IDs and templates. WhatsApp needs pre-approved templates and user opt-in, and Meta prices utility and marketing templates differently.

### Part 2 §14.5 Accessibility and performance budgets

- **WCAG 2.2 AA:**
  - full keyboard use and visible focus;
  - contrast of at least 4.5:1 for text and 3:1 for large text and icons. Measured on the current palette: text on page 17.2:1, secondary text on page 5.4:1, violet on page 5.1:1, white on violet 5.4:1, lime on the dark strip 15.2:1. Secondary text on the border tone `#E5DFD6` is 4.3:1, so it is not used there. If the older dark theme returns (C-22), re-measure it;
  - alt text;
  - labelled form errors;
  - targets of at least 24×24 px;
  - `prefers-reduced-motion` respected (Framer Motion).
- **Performance budget per route:**
  - initial JavaScript ≤ 170 KB gzipped;
  - the LCP image preloaded;
  - subset fonts with `font-display: swap`;
  - fixed image aspect ratios (no layout shift);
  - third-party scripts deferred and consent-gated;
  - the web-vitals targets (LCP, INP, CLS) and the first-load budget per template are in §23.2.

### Part 2 §14.6 Language, currency, location and theme

- **Language.** English at launch, with strings kept in message catalogues so the site is i18n-ready. The demo has no language selector, and Hindi is a Growth item (LUX-073) decided from data.
- **Currency.** INR only. The demo has no currency switcher (the older app had one), so none is built unless the client asks (C-10).
- **Location.** The demo already has a **"Deliver to" pincode selector** in the header and on the product page. In production it drives delivery ranges (and COD eligibility once COD is live).
- **Theme.** The demo is light only. A dark theme is optional (C-22). If it is added, contrast must pass in both themes.

---

## Part 2 §15. Search

> 💡 **In plain words:** Search has to be instant, forgive typos, and understand Indian shopping words such as "mobile cover", "type c" and "earbuds". It only searches the products we publish, never the hidden supplier mirror. Staff can add synonyms and see which searches found nothing.

### Part 2 §15.0 Launch implementation: PostgreSQL behind `SearchPort` (D-07)

At Launch (500–3,000 published products) search runs in PostgreSQL. The Meilisearch design in §15.1–§15.6 is the **option** that is built only if benchmark T-08 shows PostgreSQL cannot meet the targets at the stage's size.

| Need | Launch implementation |
|---|---|
| Index source | `search.document`: one row per published product with a weighted `tsvector` (title A, device names B, category C, keywords and highlights D), refreshed from `ProductPublished`, `ProductUpdated`, `PriceChanged` and `AvailabilityChanged` events |
| Typo tolerance | `pg_trgm` similarity on title, device names and keywords. **Numbers match exactly**, so "iPhone 15" never matches "iPhone 16". |
| Synonyms | `search.synonym` rows expanded at query time; seeded as in §15.2 and edited in the admin |
| Facets | SQL counts over the filtered set (at most a few thousand rows at Launch) |
| Autocomplete | Trigram prefix match over products, categories and devices |
| Ranking | text rank, then `quality_score`, then `popularity` |
| Safety | Allow-listed parameters only; no raw filter strings from the client (§15.4) |
| Port | `SearchPort` has a PostgreSQL adapter at Launch and may gain a Meilisearch adapter later without any caller changing |

**Acceptance criteria:** p95 ≤ 100 ms server time on the Launch catalogue and measured also at 10k and 100k documents to show headroom (T-08); a 200-query relevance set (including "iPhone 15" versus "iPhone 16", "type c" and "mobile cover") passes; a rebuild from the database reproduces the same results; the `SearchPort` contract tests run against the PostgreSQL adapter.

### Part 2 §15.1 Index design (Meilisearch option, only if T-08 requires it)

There is one Meilisearch index, `products_v{n}`. A new version is swapped in atomically when it is rebuilt. It holds **one document per published product (group)**:

```json
{
  "id": 123456,
  "slug": "magsafe-silicone-case-iphone-15-pro",
  "title": "MagSafe-compatible Silicone Case for iPhone 15 Pro",
  "highlights": ["Built-in magnets", "Microfibre lining"],
  "category_ids": [12, 120, 1204],
  "category_lvl0": "Cases and Protection",
  "category_lvl1": "Cases and Protection > Phone Cases",
  "category_lvl2": "Cases and Protection > Phone Cases > Silicone Cases",
  "devices": ["apple-iphone-15-pro"],
  "device_names": ["iPhone 15 Pro"],
  "brand": null,
  "colour_family": ["Black", "Blue", "Pink"],
  "attributes": {"material": "Silicone", "magsafe": "Yes"},
  "price_inr": 849,
  "price_min_inr": 849,
  "price_max_inr": 899,
  "fulfilment": ["IMPORT"],
  "fast_delivery": false,
  "cod_available": false,
  "eta_days_max": 18,
  "variant_count": 6,
  "image": "ab/ab12…f9.jpg",
  "quality_score": 74,
  "popularity": 0.31,
  "published_at": 1797638400,
  "keywords": ["mobile cover", "back cover", "magsafe"]
}
```

### Part 2 §15.2 Settings

| Setting | Value |
|---|---|
| `searchableAttributes` (in order) | `title`, `device_names`, `category_lvl2`, `brand`, `colour_family`, `keywords`, `highlights`, `attributes` |
| `filterableAttributes` | Categories (all levels), `devices`, `brand`, `colour_family`, attribute facets, `price_inr`, `fulfilment`, `fast_delivery`, `cod_available` |
| `sortableAttributes` | `price_inr`, `published_at`, `popularity` (and `rating` later) |
| `rankingRules` | `words`, `typo`, `proximity`, `attribute`, `sort`, `exactness`, `quality_score:desc`, `popularity:desc` |
| Typo tolerance | On. `minWordSizeForTypos` 5 / 9. **Typos disabled on numbers** (so "iPhone 15" never matches "iPhone 16") via `typoTolerance.disableOnNumbers` if the deployed version supports it, otherwise a numeric-token guard in the query builder. |
| Synonyms | Edited in the admin console. Seeded with:<br>- mobile cover ↔ phone case ↔ back cover;<br>- charger ↔ adapter;<br>- earbuds ↔ TWS ↔ earphones;<br>- type c ↔ usb-c;<br>- powerbank ↔ power bank. |
| Stop words | Minimal: `for`, `with`, `the` |
| `pagination.maxTotalHits` | 10,000 |
| `faceting.maxValuesPerFacet` | 200 |
| Extra indexes | `categories` and `devices`, for autocomplete through multi-search |

### Part 2 §15.3 Indexing pipeline

- **Incremental updates.**
  - Events buffer in the indexer and flush every 10 s or every 1,000 documents.
  - Flushes use `addOrUpdateDocuments`, partial updates for price and availability, and `deleteDocuments`.
  - Meilisearch tasks are asynchronous. The indexer polls task status, retries failures, and records `search.index_state` per product.
- **Full rebuild.**
  - Stream from PostgreSQL in batches of 1,000 into `products_v{n+1}`, compare counts, then `swap-indexes`.
  - The old index is deleted after 24 h.
  - Runs weekly, and after any settings change.
- **The single instance** receives all writes. If it falls behind or is lost it is rebuilt from the database.

### Part 2 §15.4 Query features

- **Autocomplete:** a multi-search over the top 6 products, categories and devices, plus recent searches (stored locally) and popular searches (from the logs).
- **Device awareness.** When "My Device" is set, compatible products get a boost, and a "Only show items for my device" toggle is available.
- **Facets and price.** Facet counts, and a price slider using facet statistics.
- **Safe queries.** The API endpoint `GET /api/v1/search` builds the Meilisearch query from **allow-listed** parameters. Raw filter strings from the client are never passed through.
- **Search analytics.** Each search logs:
  - the normalised query;
  - the number of hits;
  - the clicked position;
  - whether the session went on to buy.

  These feed the zero-result report and the synonyms backlog.

### Part 2 §15.5 High availability and sizing

- **High availability.**
  - Meilisearch Community Edition (MIT) has no replication or sharding. Those need the Enterprise Edition (BUSL-1.1, v1.37 or later), which is not free for production use [Verified-P].
  - So the Lean and Launch tiers run **one instance**, rebuilt from PostgreSQL. If it is down, the storefront falls back to PostgreSQL full-text search (slower, same results rules), behind a health check.
  - A second Community node would only be an independent copy with no consistency guarantee; it is not used as high availability.
  - Real high availability for search is a Scale-tier decision under an ADR: a commercial Enterprise licence, Meilisearch Cloud, or another engine, costed at the time.
- **Sizing** [Estimate]:

  | Stage | SKUs | Product documents | Node size |
  |---|---|---|---|
  | 0 (Launch) | 500–3,000 | 200–1,200 | None: PostgreSQL |
  | A | 25,000–50,000 | 10,000–20,000 | Small |
  | B | 250,000 | about 100,000 | 8 GB RAM |
  | Everything | — | about 850,000 | 16–32 GB RAM and 100 GB disk |

  A full rebuild of 850,000 documents is expected to take under 1 hour [Estimate; no benchmark is cited, benchmark T-08 replaces it]. Sizing assumes 2.55 SKUs per product group from one sample of 3,699 SKUs; recompute after curation (§7.5).
- **Scale path,** decided by an ADR:
  - Meilisearch Enterprise (sharding and replication);
  - Meilisearch Cloud;
  - OpenSearch through `SearchPort`.

### Part 2 §15.6 Search quality loop (weekly)

- Top zero-result queries become synonyms or catalogue gaps.
- High-volume, low-click queries lead to ranking fixes.
- Device-name problems go to the device alias queue.
- The admin console has a report of all of this.

---

## Part 2 §16. Images and media pipeline

> 💡 **In plain words:** Sunsky gives us photos only as ZIP files, one per product. We download them, store each photo once, and serve fast, resized copies from our own image address.
>
> The big unknown is whether Sunsky limits how many products' photos we may download each month. **We must ask Sunsky now**, because photos may decide how fast the store can grow.

### Part 2 §16.1 Pipeline

1. **Trigger.** Any one of these starts it:
   - a product becomes `CANDIDATE` and needs images;
   - job J6 reports an image change;
   - an admin clicks "Refresh images".
2. **Queue** in `media.fetch_queue`, with a priority (§16.2).
3. **Download.** The worker calls `getImages` (`itemNo`, `size=1600`, no watermark unless the policy says otherwise) on lane P3 and streams the ZIP to a temporary file.
4. **Validate** the ZIP against the limits in §9.1. Classify each file as main (`{itemNo}.jpg`), gallery (`{itemNo}_n.jpg`) or group-shared (`{groupItemNo}_Bn.jpg`).
5. **Process each image.**
   - Decode it to prove it really is an image, and strip EXIF data.
   - Compute its **SHA-256**.
   - If that hash already exists, reuse the asset. This removes duplicates across the variants of a group and across re-downloads.
6. **Store** the original in the private media bucket (R2 or S3, §6.4) at `originals/{sha[0:2]}/{sha}.jpg`. The key is the content hash, so it is the same on either provider.
7. **Record** `media.asset` (dimensions, bytes) and `media.product_asset`, in this order: main first, then numbered images, then group-shared images.
8. **Quality checks.**
   - Shortest side at least 800 px.
   - Flag text-heavy or watermarked images for review (later).
9. **Alt text**: "{title}, {colour}, view {n}", which enrichment can improve (§28).
10. **Publish.** Emit `MediaReady`, and the catalogue re-evaluates publication. Clean up temporary files and record metrics.

**Serving**
- `https://img.luxtronics.in/…` is an imgproxy URL **signed** with a key and salt, so nobody can request arbitrary sizes and overload the server.
- Its options set size, quality and format, and the source is the R2 object.
- **Preset widths:** 96, 240, 400, 800, 1200 and 1600 px.
- **Format.**
  - WebP for everyone first: browser support is universal today.
  - AVIF later, through a cache key that varies by `Accept`.
- **Caching.** Originals are content-addressed (named by their hash), so derived URLs never change. They are cached at Cloudflare for a year with `immutable`.
- **Image sitemaps** list product images (§17.3).

### Part 2 §16.2 Priority and throughput

- **Priority order:**
  1. Launch (Stage 0) categories;
  2. published products still missing images, which should never happen;
  3. demand (hot items, views);
  4. quality score;
  5. age.
- **Throughput** [Estimate]. At about 2.5 s per ZIP, with lane P3 using about 60% of the free time, we can fetch **15,000–19,000 ZIPs a day.** Each variant needs its own ZIP because colours differ.

  | Stage | ZIPs | Time |
  |---|---|---|
  | A | about 50,000 | about 3 days |
  | B | 250,000 | 2–3 weeks |
  | Every valid SKU | 2.17M | 4–5 months |

  **All of this holds only if the quota allows it** (F19).
- **Storage** [Estimate]: about 0.6–0.9 MB of originals per SKU after de-duplication.

  | Stage | Storage | R2 (about US$0.015/GB-month) | S3 Standard, Mumbai (about US$0.025/GB-month) |
  |---|---|---|---|
  | A | about 40 GB | Under US$1 a month | About US$1 a month |
  | B | about 200 GB | About US$3 a month | About US$5 a month |
  | Everything | 1.5–2 TB | US$25–30 a month | US$40–50 a month |

  Prices are estimates; check both vendors' pages before choosing (§6.4).

  Derived images are cached at the edge, not stored.

### Part 2 §16.3 The quota and rights blocker

**Get these in writing from Sunsky:**
1. Do API image downloads count toward the non-watermark quota?
2. What is the API allowance?
3. May we store, resize and show Sunsky images on luxtronics.in and in Google Shopping?
4. May we hotlink or proxy `img.diylooks.com`?

If the answer is "1,000 products a month", these are the fallbacks:

| Option | Effect | Trade-off |
|---|---|---|
| a. Upgrade the Sunsky tier (Gold or Diamond are unlimited) | Removes the limit | Needs more purchase volume. A business decision. |
| b. Permission to proxy Sunsky's image CDN through imgproxy | No ZIPs needed. Cloudflare caches the images. | Depends on Sunsky's terms and uptime |
| c. Watermarked images for the long tail | Unlimited | Not premium. Only acceptable for unindexed pages, if at all. |
| d. Own photography for stocked bestsellers | Best-looking images | Cost and time. Fits the "promote to stocked" path. |
| e. Publish only what has images | Growth limited to about 1,000 groups a month | Slow |

**Gate:** Stage B can't start without (a), (b), or a confirmed generous API allowance.

### Part 2 §16.4 Video and own uploads

- **Video.**
  - `videoUrl` exists on 42.6% of SKUs.
  - Embed it only if the host is allow-listed and the rights are confirmed. Otherwise leave it out.
  - Lazy-load it, with no autoplay with sound.
- **Own-catalogue uploads** use the same pipeline: hash, R2, imgproxy.
  - Limit uploads to 20 MB.
  - Every upload must decode as an image.

---

## Part 2 §17. SEO and discoverability

> 💡 **In plain words:** Google rewards useful pages and punishes masses of thin copies. So Google only sees our good pages: products with real photos, cleaned-up text and enough detail.
> - Pages that move or disappear redirect properly.
> - Search-engine traffic from the current luxtronics.in is carried over with redirects.

### Part 2 §17.1 Indexing policy

| Page | Index when | Canonical | In sitemap |
|---|---|---|---|
| Product | `PUBLISHED`, quality score ≥ 60 (launch default [Assumption]; the pilot report confirms it), at least 3 stored images, cleaned title and a description of 300+ characters | Itself, without parameters | Yes, if indexable |
| Product with `?v=` | Never on its own | The product | No |
| Category | 12 or more products | Itself. Page 2 and later have self-canonicals. | Page 1 |
| Facet combination | Single facet: `noindex,follow`. Multi-select, sort and price-range parameters: blocked in `robots.txt`. Indexable only when a person promotes it to a curated collection with its own URL. | Itself (a self-canonical; never a canonical to another page, which would contradict `noindex`) | No |
| Device hub, device × category | 12 or more products | Itself | Yes |
| Search | Never. `/search` is blocked in `robots.txt` to save crawl budget. That block is the control relied on, because a blocked page's `noindex` is never read. | — | No |
| Suppressed for more than 30 days | `noindex` (still HTTP 200) | Itself | Removed |
| Retired product | — | 301 to a close replacement, otherwise 410 with alternatives | Removed |
| Staging | Never: `X-Robots-Tag: noindex` plus basic auth | — | — |

`robots.txt` disallows `/search`, `/cart`, `/checkout`, `/account` and `/api/`, and lists the sitemap index. `robots.txt` also blocks the multi-select, sort and price-range parameters, and their links use `rel="nofollow"` to avoid crawl traps. **One signal per URL.** Google treats `noindex` with a canonical to a different page, or `noindex` on a URL blocked in `robots.txt`, as mixed signals [Verified-S: Google Search Central faceted-navigation guidance and Google statements, via search, 13 Dec 2026]. Re-test the behaviour in Search Console at LUX-041.

### Part 2 §17.2 Structured data (JSON-LD)

- **`Product`** with:
  - `name`, `image[]`, `description`, `sku`;
  - for a product with variants, a `ProductGroup` (`productGroupID`, `variesBy`, `hasVariant`) holding one `Product` per variant, as Google's variants markup describes [Verified-S: Google Search Central, Product variant structured data, via search; read the live page and its required fields at LUX-039];
  - `gtin13`, only when valid;
  - `brand`, real brands only;
  - an `offers` → `Offer` block:
    - `price`, `priceCurrency: INR`, `availability`, `itemCondition: NewCondition`;
    - `seller` (Organization);
    - `availability` follows the lifecycle (§7.6): a `SUPPRESSED` product shows `OutOfStock`, and it leaves the Merchant feed;
    - `shippingDetails`: `OfferShippingDetails` with handling and transit times and a destination of IN;
    - `hasMerchantReturnPolicy`: country IN, category, days, method and fees.
  - For import-on-order items, the choice between `InStock` (with honest long `shippingDetails`) and `BackOrder` is confirmed against Google's current Merchant policy ([Open], §35.1).
- **`AggregateRating` and `Review`** only when real reviews exist.
- **`BreadcrumbList`** on category and product pages.
- **`Organization`** with logo, `sameAs` (marketplace and social profiles) and `contactPoint`.
- **Open Graph and Twitter Card tags** on every indexable page, with the primary product image through imgproxy.
- **Validation.** Templates are checked in CI with structured-data tests. Search Console Enhancements are monitored.

### Part 2 §17.3 Sitemaps

- **Structure.** `sitemap_index.xml` points to segments:
  - products, with at most **40,000 URLs per file** (the limit is 50,000 URLs or 50 MB);
  - categories, devices, collections, guides and static pages;
  - product images through the image sitemap extension.
- **How many product files:**
  - Stage B, about 100,000 product pages: 3 files.
  - Everything, about 850,000: about 22 files.
  - These are upper bounds. Only indexable pages are listed (§17.1), and the base is smaller if `leadTimeLevel=1` stays hidden (§A1).
- **`lastmod`** changes only on a meaningful change (content or price), not on every Sunsky touch.
- **Generation.** The `seo` module regenerates changed segments hourly and stores them in R2. A storefront route serves them.
- **Submission.** Submit the sitemap index in Search Console and reference it in `robots.txt`. Google no longer accepts sitemap "pings". IndexNow for Bing is optional.

### Part 2 §17.4 Removed and changed products

- **Retired products:**
  - 301 to the group's successor or a truly similar product;
  - otherwise **410** with a helpful page of alternatives. A 301 to an unrelated page counts as a soft 404.
- **Slug changes.** `/p/{anything}-{id}` resolves by id and 301s to the current slug.
- **A variant gone** leaves the product live, with that option disabled.

### Part 2 §17.5 Migrating the current luxtronics.in

1. Crawl the current site, and export its top pages and backlinks from Search Console.
2. Build the redirect map in `seo.redirect`. Before cutover, **test 100% of old URLs** with a script.
3. Keep titles and H1s of the top pages close to today's wording.
4. At cutover:
   - lower the DNS TTL 48 h ahead;
   - deploy;
   - verify the redirects;
   - submit the sitemaps;
   - watch 404s and coverage daily for 4 weeks.
5. Keep analytics continuous: the same GA4 property if the current site has one, with events mapped and Consent Mode v2 applied (§20).

### Part 2 §17.6 Content and internal links

- **Unique intros.** Written for the top 100 categories and the device hubs, by people or AI-assisted and then reviewed.
- **Buying guides,** for example:
  - "Choosing a fast charger for your phone in India";
  - "MagSafe explained";
  - "Rugged phones: what IP68 and MIL-STD really mean".

  Each guide links into categories.
- **Navigation links:**
  - breadcrumbs;
  - related categories;
  - "Accessories for your device" blocks;
  - a footer limited to the top categories, not hundreds of links.
- **Duplicate content.** Supplier descriptions also appear on many other sites worldwide. Indexable pages need cleaned or enriched text; the rest stay `noindex` until they have it (the quality gate).

### Part 2 §17.7 Google Merchant Center and free listings (Growth, LUX-088)

The Merchant feed, brand pages and guide hubs are **Growth items**. At Launch the site has structured data and sitemaps (§17.2, §17.3) but no feed. The design below is kept so it can be built without a redesign.

- **Feed contents.**
  - Every published, buyable product: INR prices including GST, shipping and return settings, and GTIN when valid (otherwise `identifier_exists = no`).
  - Availability, price and delivery must match the landing page.
- **Delivery mechanism.**
  - Start with a **scheduled feed file** stored in R2, registered as a file data source in Merchant Center.
  - Move to the **Merchant API** for faster updates. The Content API for Shopping was shut down on 18 Aug 2026, so no new work uses it [Verified-S: Google's deprecation page, via search, 13 Dec 2026].
  - Variants share an `item_group_id`, and the feed carries the handling time that matches the import-on-order range (§13.3).
- **Order of work.** Free listings first. Shopping ads only once there is a marketing budget.

### Part 2 §17.8 Monitoring

- **Search Console:** coverage, Core Web Vitals and enhancements.
- **A weekly crawl** of staging and production for broken links and for canonical and `noindex` mistakes.
- **Crawl analysis** by site section, from the logs.
- **An alert** if the number of indexable pages drops more than 10% in a week.

---

## Part 2 §18. Admin and operations console

> 💡 **In plain words:** This is the private website the Luxtronics team uses every day. It controls the catalogue, prices, orders, supplier purchases, deliveries and returns. Everyone sees only what their role allows, and every change is logged with who made it.

### Part 2 §18.1 Areas

**Launch areas** (built under `/admin`, D-10): Dashboard, Mirror browser, Products, Taxonomy, Mapping, Devices, Publish rules (preview and audit; a second approver is kept for rule changes), Pricing, Media, Search (synonyms and zero-result report), Orders, **Import requests**, Supplier orders (the daily list and recording), Inventory, Shipments, Returns and refunds, Customers (privacy requests and consents only), Content (CMS), SEO (redirects), Sync monitor, Reports (owner's morning email and GSTR-1 export), Settings. **Growth areas** are marked in the table and have no launch ticket: Enrichment review, Reviews and Q&A, Coupons and promotions, the feature-flag editor, and the account parts of Customers.

| Area | Key features | Roles |
|---|---|---|
| **Dashboard** | - Sales today and over 7 days; orders by state; exception counts.<br>- Sync lag; API budget used; image coverage; published count by stage.<br>- **VIP rolling 180-day spend vs US$2,000**, with a projection and alert.<br>- Sunsky balance; today's FX rate. | All |
| Mirror browser | - Trigram search with filters: status, category, price, warehouse, lead time, logo, publish state.<br>- Raw JSON viewer and change history.<br>- "Refresh now" (P0 lane, rate-limited per user).<br>- Image ZIP preview. | Catalogue |
| Products | - Product and variant editor (title, highlights, description).<br>- Field locks (overrides), image order, compatibility.<br>- **"Why (not) published?"** panel.<br>- Preview link. | Catalogue |
| Taxonomy | Store category tree (drag and drop), compliance class, profiles, quotas, facet configuration | Catalogue lead |
| Mapping | Supplier → store category suggestions, bulk approval, keyword splits, unmapped queue | Catalogue |
| Devices | Device taxonomy, alias merge queue, popularity | Catalogue |
| Publish rules | Rule editor, **preview of the effect**, second approver, version history, rollback, stages and quotas | Catalogue lead (plus a second approver) |
| Enrichment review (**Growth**, LUX-083) | AI suggestions shown side by side with the original. Approve, edit or reject. Bulk approval with sampling. | Catalogue |
| Pricing | Profiles, FX, duty table, discount estimates, **simulator**, guardrail queue, price locks | Pricing |
| Media | Fetch queue, coverage by category, failures, re-fetch, uploads | Catalogue |
| Search | Synonyms, zero-result and top queries, index health, guarded reindex | Catalogue |
| Orders (OMS) | - List with saved filters.<br>- Order detail: timeline, payments, shipments, notes.<br>- Cancel and refund (by permission), resend messages.<br>- **Exception queues:** payment pending, supplier unavailable, late against ETA, NDR, RTO (and COD unconfirmed once COD is live). | Operations, Support |
| **Import requests** | - Requests by state (`REQUESTED`, `QUOTING`, `REVIEW`, `QUOTED`, `PAID`, `EXPIRED`).<br>- The review queue: quotes outside tolerance, below the contribution floor or minimum basket. Send, adjust or decline.<br>- Resend a quote; see expiry and the quote snapshot. | Operations, Support (view) |
| Supplier orders | The daily supplier list, approve, **record the Sunsky order number placed by hand**, status, inbound shipments, customs status, receiving and QC (§13.4a), claims. The API submit button is Growth and stays hidden while the flag is OFF. | Operations lead |
| Inventory | Stock levels, movements, adjustments with reason codes, receiving, stock-take | Operations |
| Shipments | Shiprocket status, labels and manifests, NDR actions | Operations |
| Returns and refunds | Return requests, approval, reverse pickup, inspection, refunds (two-step above a limit) | Operations, Finance |
| Customers | Order contacts, consents, **data requests with deadline timers**. Addresses, accounts and COD risk flags are Growth. | Support (masked), Admin |
| Reviews and Q&A (**Growth**, LUX-068) | Moderation queue | Support |
| Coupons and promotions (**Growth**, LUX-071) | Create, schedule, usage statistics | Marketing |
| Content (CMS) | Pages, blocks (TipTap editor), home layout, guides, banners, preview, scheduling | Marketing |
| SEO | Redirects (bulk import), sitemap status, indexability report | Marketing |
| Sync monitor | Cursors, lag, throttling, lanes, job dashboard (JobRunr), **dead-letter queue with replay**, schema-drift alerts, API call log search | Tech |
| Reports | Sales, margin by category, **GSTR-1 export**, supplier spend, RTO, refunds, delivery SLA, search. CSV and XLSX export, scheduled emails. | Finance, Owner |
| Settings | Staff users, roles, TOTP enforcement, integration health, business profile (GSTIN), notification templates, **audit log viewer**. Feature flags are read-only here at Launch; the editor is Growth (LUX-090). | Admin |

### Part 2 §18.2 Roles

| Role | Can | Cannot |
|---|---|---|
| Owner | Everything, including final approvals | — |
| Admin (tech) | Settings, sync, flags, users | Refunds above the limit without Finance |
| Catalogue manager | Products, mapping, devices, media, enrichment, synonyms | Change publish rules without a second approver. Change prices. |
| Pricing manager | Profiles, simulator, guardrails, locks | — |
| Operations | Orders, preparing supplier lists, inventory, shipments, returns | Approve or record supplier orders |
| Operations lead | Approve supplier lists and record the placed order (and, at Growth, submit supplier orders) | — |
| Support | View orders (personal data masked), notes, resend messages, open returns | Refunds, exports |
| Finance | Refunds, reports, settlements, invoices and credit notes | Catalogue changes |
| Marketing | CMS, coupons, SEO, feeds | Prices |
| Read-only | Dashboards | Anything else |

- **Audit.** Every write goes to `admin.audit_log` (who, what, before and after, IP, time). Exports containing personal data are logged and rate-limited.
- **Sign-in.** Cloudflare Access (Google Workspace or one-time PIN), then the app login with **TOTP**.
  - Sessions last at most 8 h, with a 30-minute idle timeout.
- **UX rules:**
  - saved filters;
  - bulk actions with a preview and a confirmation;
  - destructive actions are reversible or double-confirmed;
  - long jobs show progress.

---

## Part 2 §19. Payments, tax and invoicing

> 💡 **In plain words:** Customers pay through Razorpay (UPI, cards, netbanking, wallets), either at checkout (stocked items) or from a payment link sent with a quote (import items). Cash on delivery is a later Growth item for stocked items only. Every shipment gets a proper GST invoice, and every refund after invoicing gets a credit note. The finance team gets ready-made exports for the accountant.
>
> **None of this is tax advice:** a chartered accountant (CA) signs off the rules in this section before launch.

### Part 2 §19.1 Payment methods

| Method | Where | Notes |
|---|---|---|
| UPI (intent and QR), cards, netbanking, wallets | All orders | Through Razorpay hosted checkout, or a payment link bound to a quote. Card data never touches our servers (§20.3). |
| Cash on delivery | **Growth (LUX-087).** Only orders whose lines are **all** stocked | Rules in §13.8: OTP-confirmed, order value limits, pincode risk |
| EMI and pay later | Growth | Razorpay options. Turn on when order values justify it. |
| Prepaid incentive | Optional, only once COD exists | For example ₹20 off prepaid orders, to reduce COD. The client decides. |

### Part 2 §19.2 Payment flow

1. **Create the order.** Checkout freezes the quote in `checkout.session`, with an idempotency key. The backend creates a **Razorpay Order**:
   - `amount` in paise and `currency` INR;
   - `receipt` set to our order number;
   - `notes` holding the session id.
2. **Pay.** The browser opens Razorpay Checkout with the `order_id`. Only the public `key_id` is ever in the browser.
3. **Confirm in the browser.** On success, the browser posts `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature` to our API. The API verifies the signature: HMAC-SHA256 of `order_id|payment_id` with the key secret.
4. **Confirm by webhook.** The `payment.captured` and `order.paid` webhooks arrive at `/webhooks/razorpay`.
   - We verify `X-Razorpay-Signature`, an HMAC-SHA256 of the **raw** body with the webhook secret.
   - We store the event in `payment.webhook_inbox`, keyed by the event id, so duplicates do nothing.
5. **Whichever confirmation arrives first wins.** It publishes `PaymentCaptured`, and the order becomes `PAID`. The second one does nothing.
6. **Payments are captured automatically**, configured in the Razorpay dashboard. A reconcile job runs every 15 minutes. It fetches Razorpay orders that have been pending for more than 15 minutes, which catches closed tabs and lost callbacks.
7. **Unpaid sessions expire after 30 minutes.** Reservations are released and the cart is kept.
8. **Payment links for quotes (import requests).** A link is created only for an unexpired `QUOTED` request and carries the request number and the quote's amount; it expires with the quote. The webhook for a link payment is matched to the request, which becomes a paid order exactly once. A late payment on an expired quote is **refunded in full** and the shopper is offered a fresh quote; it never becomes an order at an old price. **Acceptance criteria:** duplicate webhooks create one order; a paid expired-quote link is refunded automatically; an amount that differs from the quote is rejected.

### Part 2 §19.2a Fraud, chargeback and abuse rules (Launch; LUX-079)

The rules are the Owner's to approve (C-41) and are deliberately simple. No fraud-detection vendor or Razorpay risk feature is assumed [Open: which tools Razorpay offers on this account].

- **Velocity.** More than 3 failed payments in an hour from one phone, email or IP blocks that contact for 24 hours and raises an alert. More than 3 open import requests per contact or 10 per IP a day are refused (§13.0a).
- **Review triggers.** A first order above an Owner-set value, a delivery pincode far from the billing details, or a phone number reused across unrelated names goes to staff review before supplier ordering or dispatch.
- **Chargebacks.** The evidence pack is assembled from stored records: the order, the quote snapshot, the invoice, the AWB and proof of delivery, the customer's messages and the OTP log. The response window and process are taken from Razorpay's merchant terms before go-live [Open].
- **Abuse of quotes.** Quotes are free to the customer but cost API calls; the limits above and Turnstile protect them. A repeated pattern of requests that expire unpaid raises an alert.

**Acceptance criteria:** each rule has a test case (the velocity block, the review trigger, the evidence pack for one order); the alert for a blocked contact reaches the Owner.

### Part 2 §19.2b Paying the supplier: the funding route (LUX-082, C-38, P-24, S-35)

Sunsky orders are paid from a prepaid balance that is **0 and topped up manually** (F25). **How money lawfully and practically reaches Sunsky is not decided.** Which top-up channels Sunsky accepts is [Open] (S-35). Whether the Owner's bank can send the payment, under which category of import payment, and what the CA needs recorded is [Open] (P-24). No channel is assumed here.

**Launch requirement:** before launch the Owner and the CA choose a route in writing, one small top-up is completed by that route (LUX-082), and the balance, the FX rate used and the bank reference are recorded against the first supplier list. **Acceptance criteria:** a top-up reference is stored and shown in the console; the J11 balance snapshot reflects it; the working-capital figure (§13.9, §33.6) uses the route's actual cost and delay.

### Part 2 §19.3 Refunds

- **Full and partial refunds** go through the Razorpay Refunds API. Our refund id goes in `notes`, so that one request means exactly one refund, even if the call is retried.
- **Automatic refunds** are triggered by:
  - a cancellation before dispatch;
  - the supplier being unable to supply (within 24 h, §13.2);
  - a prepaid order returned to us undelivered (RTO);
  - an approved return after inspection.
- **Approval.** Refunds above a threshold (₹5,000 by default) need a second person from Finance (§18.2).
- **Refunds for COD orders (Growth)** go to the customer's UPI ID or bank account, collected with consent and verified with a penny-drop check, through RazorpayX payouts or a manual bank transfer. Store credit is an option the client can choose [Open].
- **Customer messages** at each step show the expected timeline: usually 5–7 working days for normal refunds, which is Razorpay's standard speed.

### Part 2 §19.4 Settlement and reconciliation

| Flow | Source | Match on | Result |
|---|---|---|---|
| Razorpay settlements | Settlements API, imported daily | payment id ↔ order | Fees and GST on fees are booked as expenses. Unmatched items go to the Finance queue. |
| COD remittance (Growth) | Shiprocket remittance report (verify the cycle) | AWB ↔ order | COD received vs delivered. Ageing of what is outstanding. |
| Sunsky payments | J11 bills and balance | Supplier order | Cost of goods. VIP rolling spend (§4). |
| Customs | Bill of Entry from the customs broker | Inbound shipment | Landed cost (§19.9) |

A **daily reconciliation report** compares orders paid, payments captured and settlements. Anything that doesn't match is a Finance task with an owner.

### Part 2 §19.5 GST rules the system follows [Verify with CA]

- **Registration.**
  - The GSTIN is registered in Uttar Pradesh (state code 09) at the Noida address.
  - The warehouse is added as a place of business if it is at a different address.
  - The legal name, address and GSTIN live in `tax.business_profile`.
- **Place of supply for goods sent to a customer** is where delivery ends, which is the shipping address.
  - **Shipping within UP:** CGST + SGST, split equally.
  - **Shipping to any other state:** IGST.
- **Rates come from HSN codes.**
  - Each store category has a default HSN, and a product can override it. Rates live in `tax.hsn` with effective dates, so a rate change on any date is just a new row.
  - Typical headings (to be confirmed per item):

    | HSN | Goods |
    |---|---|
    | 8504 40 | Chargers and adapters |
    | 8507 60 | Lithium-ion batteries and power banks |
    | 8518 30 | Headphones and earphones |
    | 8518 22 | Speakers |
    | 8544 42 | Cables with connectors |
    | 3926 90 or 4202 32 | Cases, by material |
    | 8473 30 | Computer parts |

  - Most of these fall in the 18% slab. **The CA confirms each heading and rate before launch.**
- **Prices shown to customers include GST.** The invoice shows the taxable value and the tax split.
- **Shipping charged to the customer** is treated as part of a composite supply, at the main item's rate. A discount shown on the invoice reduces the taxable value.
- **Rounding.** Tax is calculated per line, rounded half-up to the paisa. The invoice total is rounded to the rupee, and the rounding is shown on its own line.

### Part 2 §19.6 Invoices and credit notes

- **When.**
  - The tax invoice is issued **per shipment, at dispatch.** One order can ship in parts, for example stocked items now and imported items later. Cancellations before dispatch then need no credit note.
  - At payment, the customer receives an order confirmation, which is not a tax invoice. **[Verify with CA:** the time of supply on advance payments for goods.]
- **Numbering.**
  - A separate series per financial year and per GSTIN: at most 16 characters, unique and consecutive.
  - Format: `LX/26-27/000123` for invoices and `LXC/26-27/00012` for credit notes, both 15 characters.
  - Numbers come from a counter row in `tax.invoice_series`, locked with `SELECT … FOR UPDATE` in the same transaction as the invoice. Database sequences are not used, because a rolled-back transaction would leave a gap.
- **Contents** (Rule 46 of the CGST Rules):
  - supplier's name, address and GSTIN; invoice number and date;
  - recipient's name, and the shipping and billing addresses;
  - recipient's GSTIN for business buyers;
  - place of supply (state name and code);
  - HSN (we always print **at least 6 digits**), description, quantity and unit;
  - taxable value, tax rates and amounts;
  - whether reverse charge applies (no);
  - signature: digital or authorised.
- **The PDF** is rendered on the server from an HTML template with OpenHTMLtoPDF. It is stored in the private R2 bucket. Customers download it from their account or order-tracking page through a short-lived signed link.
- **Credit notes.**
  - Issued for returns, partial refunds after invoicing, and price corrections. Each one references its original invoice.
  - They must be reported by **30 November after the end of the financial year** (section 34 time limit), and the system warns as that date approaches.
- **Business (B2B) buyers.**
  - A GSTIN field at checkout, checked for format and checksum. Optionally, a live lookup through a GST Suvidha Provider (GSP) API.
  - The invoice carries the buyer's GSTIN, and GSTR-1 reports it in the B2B section, so the buyer can claim input tax credit.
- **E-invoicing (IRN and QR code)** becomes mandatory for B2B invoices once aggregate turnover passes **₹5 crore** in any financial year.
  - The schema already has `irn`, `ack_no` and `signed_qr` columns.
  - The integration with an e-invoice registration portal, through a GSP, is built **before** the threshold is reached (LUX-070).
- **E-way bills** are needed for goods moved with a consignment value above ₹50,000. In practice, that means inbound bulk imports from the port and large B2B dispatches. The customs broker or Shiprocket generates them [Verify the UP threshold].

### Part 2 §19.7 Returns, filing and books

| Output | Frequency | Produced by | Filed by |
|---|---|---|---|
| GSTR-1 data: B2B, B2C large, B2C small summary by state and rate, credit and debit notes, HSN summary (split B2B and B2C), documents issued | Monthly, or quarterly under QRMP with IFF if eligible | `reporting` export (JSON for the GST portal's offline tool or a GSP, plus Excel) | CA |
| GSTR-3B summary | Monthly | Report | CA |
| Input tax credit on imports | Monthly | IGST paid on Bills of Entry flows into GSTR-2B from ICEGATE. Reconciled against receipts. | CA |
| Accounting journal | Daily | Tally XML or the Zoho Books API [Open: which one] | Finance |
| TDS and TCS | — | **Not collected on sales on our own website.** If the client also sells on Amazon or Flipkart, the marketplace deducts GST TCS (s.52) and income-tax TDS (s.194-O). Those credits are reconciled in the marketplace report. | CA |

Invoices, credit notes and ledgers are kept for **at least 72 months** from the due date of the annual return (s.36 of the CGST Act).

### Part 2 §19.8 Payment security

- Razorpay secrets live only in AWS Secrets Manager. The browser receives only `key_id`.
- Webhook endpoints accept only signed bodies, and are rate-limited.
- The **amount is always recomputed on the server** from the frozen quote. A client-sent amount is never trusted.
- An order can be paid at most once. A second capture on the same order triggers an automatic refund and an alert.

### Part 2 §19.9 Import cost accounting

For each inbound shipment (Bill of Entry) we record:
- the assessable value: CIF in INR at the **customs exchange rate notified by CBIC**;
- Basic Customs Duty (BCD);
- the Social Welfare Surcharge (10% of BCD);
- IGST, which is **creditable**;
- customs broker fees, freight, insurance and port charges.

The landed cost is spread across the receipt lines by value (or by weight for freight). It feeds:
- margin reports;
- `pricing.duty_rate`: actual duty compared with the pricing estimate, flagged if more than 2 percentage points apart;
- `pricing.discount_estimate`.

---

## Part 2 §20. Accounts, security and privacy

> 💡 **In plain words:**
> - **Customers.** At launch they buy as guests and look up an order with a one-time code. No passwords. Accounts (phone OTP, email, Google) come later (§20.1).
> - **Staff.** They sign in through two locks: Cloudflare Access, then a one-time code app.
> - **Data and secrets.** Card numbers never touch our systems. The Sunsky key never leaves the server.
> - **Privacy.** We collect only what we need, ask before marketing, delete on request, and report breaches quickly, as the new Indian privacy law requires.

### Part 2 §20.1 Customer identity: guest checkout and OTP lookup at Launch; accounts at Growth

**Launch scope (D-41, LUX-043).**
- **Guest checkout and import requests** need a verified contact: a phone number (for delivery and OTP) and an email (for invoices), at least one of them verified by a one-time code before an order, a request or a lookup is accepted. There is no account, no password and no saved address.
- **Order lookup** (`/track`): order number plus a one-time code sent to the phone or email on the order. A successful lookup opens a short session (30 minutes, bound to that order only) that shows the order, its invoice and tracking, and the cancel and return forms. It never lists other orders.
- **OTP rules** (the same everywhere): 6 digits, valid for 5 minutes, 5 tries; at most 3 sends per phone per 15 minutes, plus limits per IP; a Turnstile check after the 2nd send; the same response whether or not an order exists, so attackers cannot use it to discover orders. OTPs go by MSG91 SMS with a DLT-registered sender ID and templates, and by email (SES).
- **Sessions** are Spring Session JDBC rows (D-31). Staff sessions are in §20.2.
- **Acceptance criteria:** an OTP cannot be used twice or after expiry; the 4th send in 15 minutes is refused; a lookup session cannot read another order (IDOR test); the response is identical for a non-existent order number; no customer password column exists at Launch.

**Growth scope (LUX-086).** The design below is kept for when accounts are built; none of it is a launch requirement.

#### Growth design: customer accounts

- **Guest checkout** needs a phone number (for OTP, delivery and COD confirmation) and an email (for invoices). After the order, the customer is offered "Save your details: create an account" with a one-tap OTP.
- **Sign-in methods:**
  1. **Phone OTP** through MSG91, using a DLT-registered sender ID and templates (TRAI rules). An OTP template on the WhatsApp BSP can be added as a second channel.
  2. **Email and password**, hashed with **Argon2id** (Spring Security `Argon2PasswordEncoder`). Breached passwords are checked with the k-anonymity range API, which never sends the full password hash.
  3. **Google sign-in** (OpenID Connect).
  4. Accounts are linked through a verified phone or email.
- **OTP rules:**
  - 6 digits, valid for 5 minutes, 5 tries;
  - at most 3 sends per phone per 15 minutes, plus limits per IP address;
  - a Turnstile check after the 2nd send;
  - the same response whether or not an account exists, so attackers can't use it to find accounts.
- **Sessions.**
  - Spring Session, stored in PostgreSQL (JDBC) at the Lean and Launch tiers and in Valkey at the Scale tier (D-31, D-06). Server-side storage is what lets us revoke a session and enforce the idle timeout.
  - Cookie `SESSION`: `HttpOnly; Secure; SameSite=Lax; Domain=.luxtronics.in`. The domain-wide cookie lets Next.js server components forward it to the API for personalised server-side pages.
  - Sessions last 30 days and roll forward with use.
  - Changing the phone, email or password, or deleting the account, needs a fresh OTP.
- **CSRF protection.** Spring Security's cookie-to-header token (`XSRF-TOKEN` → `X-XSRF-TOKEN`) on every request that changes state. CORS allows only the www and admin origins, with credentials.
- **Self-service in the account area:**
  - addresses, saved devices, wishlist (Growth);
  - communication preferences (per channel and purpose);
  - **download my data** and **delete my account**. Orders and invoices are kept for the legal retention period (§10.6), with personal details minimised.

### Part 2 §20.2 Staff access

- **Two locks:**
  1. **Cloudflare Access** (Google Workspace or one-time PIN) in front of `admin.luxtronics.in`, the only host that serves the `/admin` route group (D-10), and of the `/admin/api/*` paths.
  2. **App login with TOTP.** Secrets are encrypted with a KMS key, and 10 one-time recovery codes are issued.
- **The staff session cookie** is host-only on the API domain, with `Path=/admin/api`, `SameSite=Strict`, `HttpOnly` and `Secure`.
  - 8 hours absolute, 30 minutes idle.
  - Signing in from a new device sends an email alert.
- **Least privilege** by role (§18.2), with a quarterly access review. An offboarding checklist removes Access, app, AWS, Vercel, GitHub, Razorpay, Shiprocket and Sunsky access within 24 h.
- **Production database access** is break-glass only:
  - through SSM Session Manager, with no bastion host and no public database endpoint;
  - read-only by default;
  - every session logged.

### Part 2 §20.3 Application security baseline

| Area | Control |
|---|---|
| Standard | OWASP ASVS **Level 2** (latest release) as the checklist. OWASP Top 10 mapped to tests. |
| Payments | Razorpay hosted checkout, so **PCI DSS SAQ-A** scope. No card data stored. Saved cards only as Razorpay network tokens (RBI card-on-file tokenisation). |
| Transport | TLS 1.2+ everywhere. HSTS (preload once stable). TLS between all services. The database has no public endpoint. |
| Headers | - **CSP** with nonces (Next.js supports them). `script-src` allows ourselves, `checkout.razorpay.com`, Turnstile and GA (after consent). `frame-src` allows Razorpay.<br>- `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`.<br>- `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`. |
| Input and output | - Bean Validation on every DTO. React escaping.<br>- Supplier HTML passes through the **OWASP Java HTML Sanitizer** (allow-list policy).<br>- Uploads are checked by magic number and size, and re-encoded. |
| SSRF | - The server never fetches a URL a user supplied.<br>- imgproxy reads only from the media bucket (`IMGPROXY_ALLOWED_SOURCES`).<br>- The Sunsky client calls only the fixed base URL. |
| Abuse | - Cloudflare WAF managed rules and rate-limiting rules, plus Bucket4j limits per IP and per account in the app (login, OTP, search, checkout, reviews).<br>- **Turnstile** on OTP sends, sign-up, contact forms and risky checkouts.<br>- Verified bots, such as Googlebot, are allowed. |
| Secrets | - **AWS Secrets Manager** for the backend, rotated on a schedule.<br>- GitHub Actions reaches AWS through **OIDC**, with no long-lived keys.<br>- Vercel environment variables hold only public values plus `REVALIDATE_HMAC_SECRET`.<br>- **gitleaks** runs in pre-commit and CI. |
| Dependencies | - Dependabot or Renovate.<br>- `./mvnw dependency-check` (OWASP) or Trivy, plus `npm audit` in CI, which fails on high or critical issues.<br>- **Trivy** scans container images. |
| Static analysis | Semgrep CE rules, plus SpotBugs with FindSecBugs. CodeQL if GitHub Code Security is bought. |
| Logging | - Structured JSON with a request id.<br>- **No personal data in logs** beyond internal IDs. Phone numbers and emails are masked. Secrets are never logged (a filter strips `key`, `signature`, `password`, `otp` and `token`). |
| Data at rest | - RDS and backups encrypted with KMS.<br>- R2 encrypted by default.<br>- Field-level encryption for TOTP secrets and bank details for COD refunds (Growth). |
| Testing | - **OWASP ZAP** baseline scan in CI against staging.<br>- **External penetration test** before launch and every year after, by a CERT-In-empanelled auditor (recommended).<br>- A responsible disclosure page with `security.txt`. |

### Part 2 §20.4 Sunsky credentials

1. **Rotate now** (LUX-010). The current key and secret were shared in a chat, so treat them as exposed. Ask Sunsky whether you can regenerate them yourself; if not, request a new pair.
2. **Store them only** in AWS Secrets Manager as `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`.
   - Only the `worker` role, and the `api` role for P0 live checks, can read them, enforced by IAM policy.
   - **Never** in frontend code, browser requests, Vercel, GitHub (code, issues or Actions logs) or `.env` files that are committed.
3. **The gateway signs requests in memory.** `supplier.api_call_log` stores parameter names, a fingerprint of the values and the response metadata, but **never** the key or signature.
4. **Detection.** A gitleaks rule matches `SUNSKY_API_(KEY|SECRET)\s*[=:]`. Any match blocks the commit.
5. **If Sunsky supports IP allow-listing,** register the NAT gateway's Elastic IP (§35.2).
6. **A rotation runbook** in `docs/runbooks/` covers rotating with no downtime: the secret is versioned, and the worker reloads it when it receives a 401 or a "sign" error.

### Part 2 §20.5 Privacy: DPDP Act 2023 and DPDP Rules 2025 [Verify with counsel]

The DPDP Rules were notified in November 2025 and phase in over **18 months**, with most duties applying from about **May 2027**. The store launches in 2027, so **we build to the full standard from day one.**

| Duty | What we build |
|---|---|
| **Notice** | - A short, itemised notice wherever data is collected (checkout, import request, contact): what data, why, how to withdraw, how to use your rights, how to complain to the Data Protection Board.<br>- In English at launch; Hindi is a Growth item (LUX-073). |
| **Consent** | - Fulfilling orders relies on **legitimate use**: the customer gave the data for that purpose.<br>- **Marketing needs separate, opt-in consent for each channel** (email, SMS, WhatsApp), never pre-ticked. Withdrawing is as easy as giving: one click and a preferences page.<br>- Consents are stored in `customer.consent` with the time, the notice version and the source. |
| **Children** | - Terms require buyers to be 18 or older, confirmed by a self-declaration at checkout.<br>- No targeted advertising or behavioural tracking aimed at children.<br>- [Verify:] whether checking the age declaration is enough. |
| **Rights** | Access (a summary of data and processing), correction, erasure, nomination and grievance, all handled through `customer.data_request`. We aim to answer **within 7 days**. The admin console shows a timer against the legal deadline. |
| **Security** | §20.3 controls. Access logs kept for **at least 1 year**, which also covers CERT-In's 180 days. |
| **Breach** | - Tell affected customers and the Board **without delay**.<br>- Send the Board a **detailed report within 72 hours**.<br>- The incident runbook (§30) has the templates. |
| **Retention** | - Personal data is erased once its purpose is over.<br>- Order and tax records are kept for the legal period, then minimised.<br>- An inactivity purge exists but is switched off: it is required only for very large platforms. |
| **Processors** | Data processing agreements with Razorpay, Shiprocket, MSG91, the WhatsApp BSP, AWS, Cloudflare, Vercel, Sentry and Google (GA4). **AI enrichment sends product data only, never personal data** (§28). |
| **Location** | - Primary data stays in AWS Mumbai (ap-south-1).<br>- Transfers abroad (Sentry, GA4, Vercel logs) are kept to the minimum and scrubbed of personal data.<br>- We watch the government's restricted-country list. |
| **Contact** | A Grievance Officer, the same person as under the E-Commerce Rules, named on `/grievance`, with an email and a phone number. |

**Cookies.** Cookies we need to run the store (session, cart, CSRF, consent) are set without asking. Analytics and marketing tags (GA4, Meta pixel) load only after opt-in, using Google Consent Mode v2 with everything denied by default.

### Part 2 §20.6 CERT-In directions (2022) [Verify]

- **Report incidents to CERT-In within 6 hours** of noticing them, for the types it lists. A named point of contact is registered with CERT-In.
- **Keep logs of all ICT systems for a rolling 180 days, in India.**
  - CloudWatch Logs and S3 in ap-south-1.
  - **Vercel logs go to an India sink** through a Vercel Log Drain into Firehose and then S3 in ap-south-1.
  - Sentry is not the record of truth.
- **Clock sync.** Servers sync to NTP sources traceable to NIC or NPL; Amazon Time Sync, with the traceability documented, or the NPL/NIC NTP servers.
- An incident register and a yearly tabletop exercise.

### Part 2 §20.7 Fraud and abuse

- **Launch rules** are in §19.2a (velocity, review triggers, chargebacks, quote abuse).
- **COD risk score (Growth, with COD)** from:
  - pincode RTO history and courier failure rate;
  - order value, and whether the account is new;
  - earlier refused deliveries, and address quality.

  A high score means prepaid only. A medium score means an IVR or WhatsApp confirmation.
- **Coupon limits** per account, phone, device and address hash.
- **Card-testing defence:** Razorpay's risk engine, Turnstile, and limits on payment attempts per session.
- **Account takeover defence:** OTP limits, alerts for new devices, and a fresh OTP before sensitive changes.
- **Reviews (Growth, LUX-068):** verified purchases only, with moderation. Follows BIS IS 19000:2022 on online consumer reviews (voluntary).

---

## Part 2 §21. Compliance and legal checklist

> 💡 **In plain words:** Selling imported electronics in India needs more than a website. Some products need government certification before they can even be imported. Labels must carry specific details. Recycling registrations apply to anything with a battery or circuit board.
>
> The system has a **compliance class** on every category. Anything that needs a certificate we don't hold **cannot be published**, however attractive it looks.
>
> **Every row below must be confirmed by the right professional:** a CA, a customs broker, a compliance or EPR consultant, or a lawyer. External facts were checked in `docs/upgrade/06_EXTERNAL_FACT_VERIFICATION.md`. Where that file marks an item OPEN, this table says so; no OPEN item is stated here as a rule.

### Part 2 §21.1 Checklist

| # | Area | What it requires | When | Owner | Gate |
|---|---|---|---|---|---|
| 1 | Business setup | Legal entity, PAN and TAN, current account, **Shops and Establishments** registration, warehouse lease | Before launch | Client | Launch |
| 2 | GST | Registration in UP, with the warehouse as an extra place of business. HSN rates confirmed (§19.5). Invoice format signed off. | Before launch | CA | Launch |
| 3 | Import licence | **IEC** from DGFT. **ICEGATE** registration. AD code registration at the port if the customs broker needs it. | Before the first import | Client and customs broker | First import |
| 4 | Customs | Customs broker appointed. Import route (air cargo or courier) and Bill of Entry process agreed. Duty and HSN classification confirmed for the launch categories. | Before the first import | Customs broker | First import |
| 5 | **BIS CRS** | Products under the Compulsory Registration Scheme can't be imported or sold without a BIS registration (R-number) for that **manufacturer, brand and model**, and the Standard Mark. Relevant examples: **power adapters and chargers, power banks, lithium-ion cells and batteries, smart watches, wireless headphones and earphones.** TWS charging cases may need their own registration. The product list comes from the **current** MeitY/BIS schedule under the Electronics and IT Goods (Compulsory Registration) Order, 2021 **[Verified-S]**; a 2026 amendment exists whose content is **[Open]** (X-03). | Always | Compliance consultant | **Publish gate**: `compliance_class = BIS_CRS` is blocked unless a verified R-number is on file |
| 6 | **WPC ETA** | Wireless equipment (Bluetooth, Wi-Fi) needs an Equipment Type Approval. For licence-exempt devices DoT grants ETA on **self-declaration** (DoT office memorandum, 9 Sep 2024), by the importer or its authorised Indian representative; radar, jammers, drones and satellite equipment are excluded **[Verified-P]**. RF test reports are usually kept as evidence **[Verified-S]**. The customs broker confirms the filing route. | Always | Compliance consultant | Publish gate: `WIRELESS_ETA` |
| 7 | TEC MTCTE | Telecom equipment needs mandatory testing and certification, in phases. Which categories are in scope (smartwatches and handsets in particular) conflicts between sources **[Open]**; the default is block until the compliance consultant confirms the category (P-15). | Always | Compliance consultant | Publish gate: `TEC_MTCTE` |
| 8 | **Legal Metrology** (Packaged Commodities Rules, 2011, as amended) | - E-commerce entities must show the mandatory declarations on the product page **[Verified-S]**. Imported goods must show the country of origin **[Verified-S]**; MRP is inclusive of all taxes **[Verified-S]**.<br>- **The exact field list is fixed by the lawyer from the current consolidated rules (P-08).** The candidate list is: importer name and address, generic name, net quantity, MRP, country of origin, customer care. Whether a "month and year of import" field is still required is **[Open]**: one source lists it as omitted from 1 Oct 2022 and this was not confirmed.<br>- Sunsky's API supplies no MRP and no country of origin, so these come from the Owner or the product label.<br>- Imported packages carry an importer sticker **before sale**. Our receiving step applies it (§13.4). | Before launch | Lawyer | Launch. A PDP template, a field source for every field, and a receiving SOP. |
| 9 | **Consumer Protection (E-Commerce) Rules 2020** | **We are an inventory e-commerce entity.** We must:<br>- show our legal name, address and customer care;<br>- name a **Grievance Officer**: acknowledge complaints within **48 hours**, resolve them within **one month**;<br>- show return, refund, exchange, warranty, delivery and payment terms;<br>- **charge no cancellation fee** unless we bear a similar charge when we cancel;<br>- **not refuse returns or refunds for goods that are defective, not as described, or delivered late against the stated schedule.** This is why ETAs must be honest. | Before launch | Lawyer | Launch |
| 10 | **CCPA dark patterns guidelines 2023** (Central Consumer Protection Authority, notified 30 Nov 2023 **[Verified-S]**) | None of the 13 listed dark patterns, among them false urgency, basket sneaking, confirm-shaming, drip pricing, forced action, nagging and subscription traps. **Fees are shown upfront** and stock and urgency messages are true. Legal force is debated in commentary, so the guidelines are applied as design rules and checkout acceptance tests regardless. Self-audit every year. | Always | Product owner | Design review, Definition of Done |
| 11 | **E-waste EPR** (E-Waste Rules 2022) | An importer of listed electrical and electronic equipment counts as a "producer" and registers on the CPCB EPR portal; customs may ask for the registration certificate or the registered producer's authorisation letter **[Verified-S]**. Who is the producer depends on the importer of record (C-18, P-05). Whether an online seller of imported goods needs its own registration is **[Open]** (P-14). | **Before the first listed item is imported or published.** "At scale" is not used until the consultant defines it (P-14). | EPR consultant | First import of the class |
| 12 | **Battery EPR** (Battery Waste Rules 2022) | Importers of batteries, **including batteries inside devices** (power banks, earbuds, watches), are "producers" and register with CPCB, meet collection targets and label products **[Verified-S]**. Current targets and dates come from the consolidated text (X-05). | **Before the first battery item is imported or published** (this matches the `BATTERY` class rule in §21.2) | EPR consultant | First import of the class |
| 13 | Plastic packaging EPR | Registration as an importer or brand owner (PIBO) for plastic packaging, depending on thresholds **[Open: not verified]** | Defined by the consultant (P-14) | EPR consultant | Set by P-14 |
| 14 | **DPDP** | §20.5 | From launch | Lawyer and tech | Launch |
| 15 | **CERT-In** | §20.6 | From launch | Tech | Launch |
| 16 | Payments and RBI | Razorpay is the licensed payment aggregator. We store no cards (tokenisation). Refund timelines honoured. | From launch | Tech and Finance | Launch |
| 17 | **Trademarks** | - Register **"Luxtronics"** (classes 9 and 35).<br>- Sell **no counterfeit or unauthorised branded goods**: `withLogo=1` and brand-named items are excluded.<br>- Compatibility wording ("for iPhone 15") only as allowed by **s.30(2)(d) of the Trade Marks Act**: descriptive, no logos, no suggestion of endorsement.<br>- Use "MagSafe-compatible", not "MagSafe". | Always | Lawyer | Publish rules and title cleaning (§11) |
| 18 | Image and content rights | Written permission from Sunsky to store, resize and show images and text, including in Google Shopping (§16.3), and written confirmation of the non-watermark download quota (S-13, S-14, P-12). **If refused, the Stage A plan fails**, so this is a Phase 0 blocker. | Phase 0 (before any image download beyond a test) | Client | G1 |
| 19 | Restricted goods | **Never list:**<br>- signal jammers (illegal);<br>- hidden or spy cameras and audio bugs;<br>- high-power lasers;<br>- **drones** (imports restricted since 2022);<br>- radar detectors;<br>- items making medical claims;<br>- weapons-like items, adult items;<br>- anything else the customs broker flags. | Always | Catalogue lead | `compliance_class = RESTRICTED` is a hard block |
| 20 | Dangerous goods in transit | Lithium batteries ship by surface or battery-approved services. Courier rules come from Shiprocket's configuration. | Always | Operations | Shipping rules |
| 21 | Product claims | No unverified claims ("military grade", "certified" or "waterproof" without a rating). Battery and magnet warnings. | Always | Catalogue | Content rules (§11) |
| 22 | Published policies | Terms of use, privacy notice, cookie notice, shipping, returns, refunds and cancellation, warranty, grievance redressal, and an import-on-order disclosure | Before launch | Lawyer | Launch |
| 23 | Accessibility | Aim for WCAG 2.2 AA (§14.5). Reflects the spirit of the RPwD Act 2016. | Always | Tech | Definition of Done |
| 24 | Reviews | Only real reviews (Growth). Follows IS 19000:2022 (voluntary). | When reviews are built (LUX-068) | Product owner | Growth |
| 25 | **Compliance classification process** | Every Sunsky category (3,416) gets a compliance class from a **named qualified person** with the evidence kept. Classification is **default-deny**: an unclassified category cannot publish. The categories that the census (§21.6) puts on the launch list are classified before Stage 0 goes live; the rest stay `UNCLASSIFIED`. | Before Stage 0 | Compliance consultant (P-18) | G3 |
| 26 | **Product liability insurance** | Whether a policy is needed or advisable for imported electronics (batteries and chargers carry fire and injury risk), what it would cover and cost, and who is the insured. See §21.4. | Before launch | Owner and an insurance broker (P-26) | Launch (bound or declined in writing, C-39) |
| 27 | **Payment route to the supplier** | The lawful bank route and documentation for paying a foreign supplier, and how the Sunsky balance is funded. See §21.5 and §19.2b. | Before the first supplier order | Owner, bank and CA (P-24) | G5 and Launch (C-38) |

### Part 2 §21.2 Compliance classes (on `catalog.store_category`, overridable per product)

| Class | Examples | Publish rule |
|---|---|---|
| `NONE` | Cases, screen guards, stands, mounts, cleaning kits, plain cables without electronics | Publishable |
| `BATTERY` | Anything containing a cell | Publishable only once **battery EPR** is registered. Shipping by surface. |
| `EEE` | Listed electrical and electronic equipment | Publishable only once **e-waste EPR** is registered |
| `BIS_CRS` | Chargers, adapters, power banks, Li-ion packs, smart watches, wireless audio | **Blocked** unless a verified R-number for that model is on file and the product carries the label |
| `WIRELESS_ETA` | Bluetooth and Wi-Fi devices | **Blocked** unless an ETA is on file |
| `TEC_MTCTE` | Cellular watches, routers, modems | **Blocked** unless a certificate is on file |
| `BRANDED` | `withLogo=1`, brand-name goods | **Blocked** unless authorisation is documented |
| `RESTRICTED` | Row 19 above | **Never** |
| `UNCLASSIFIED` | Any category with no signed classification | **Blocked** (default-deny) |

Classes combine: a power bank is `BATTERY` + `EEE` + `BIS_CRS`. **The strictest class wins.**

**The effect on Stage 0** (§7.4): the launch selection leans on `NONE` categories (cases, protection, stands, mounts and non-electronic accessories). Those are also the lowest-price items (§12.4), so the compliance-safe range and the premium "Electronics Edit" positioning pull in opposite directions; the Owner decides the range architecture (C-24). Certified electronics follow as certificates arrive, often through the "promote to stocked" path with a compliant brand.

### Part 2 §21.3 Evidence store

Certificates are stored in `catalog.compliance_doc`: R-numbers, ETA certificates, EPR registration numbers and authorisation letters.
- Each has its scope (model, brand or category), validity dates and the uploaded file in private R2.
- Publication checks it.
- An alert fires 30 days before a certificate expires.

### Part 2 §21.4 Product liability insurance (C-39, P-26)

**Status: [Open].** The earlier plan did not mention insurance. Nothing here is advice and no cover is assumed.
- The Owner asks a broker (P-26) whether product liability, and any cover for imported goods in transit, is available for the launch categories, at what premium, and with what exclusions (battery and wireless items are the likely exclusions).
- **Launch requirement:** the Owner either binds a policy or declines it **in writing** (A10, item 10). Declining is allowed; not deciding is not.
- Categories the insurer excludes stay unpublished until the Owner decides otherwise.

### Part 2 §21.5 Paying the supplier: the lawful route (C-38, P-24)

**Status: [Open].** Paying a Shenzhen supplier from India is a foreign-exchange payment. The plan states no route because none is confirmed. The bank (an authorised dealer) and the CA tell the Owner which import-payment category applies, which documents they need per payment, and what the importer-of-record position means for the invoice. §19.2b makes a tested top-up a Launch requirement. This row is why the first supplier order is a gate (G5) and not a formality.

### Part 2 §21.6 Compliance census (T-20, LUX-076)

**Why.** Registration rules apply to whole categories (rows 5–12). The earlier plan sized the catalogue (25,000 to 1,000,000) without knowing how much of it may lawfully be sold. The census measures that before any size is chosen (D-43).

**Method.**
1. Take the 3,416 Sunsky categories and the candidate SKU counts per category from the mirror or from category counts.
2. Assign each category a **provisional** compliance class (§21.2) by a written rule set (keywords and category names), then count SKUs per class, per price band and per `leadTimeLevel`.
3. Report: SKUs and share of 1,286,462 per class; the **sellable-now** count (classes `NONE`, plus any class for which documents are on file, initially none); the count that becomes sellable per certificate the Owner could obtain; price-band mix of the sellable-now set.
4. The compliance consultant validates the provisional classes on a random sample (P-25; the sample size is set with them, for example 200 SKUs) and signs the class list for the launch categories.

**Honest limits.** A keyword rule is not a legal classification; the consultant's signature is. Sunsky data does not say whether a product is certified (it carries no BIS or WPC data). The census counts what *could* be sold, not what *will*.

**Acceptance criteria:** the report exists with the figures above; every launch category has a signed class; the launch size (C-02) is derived from the sellable-now count and the curation timing (T-21), not chosen first; an `UNCLASSIFIED` category cannot publish (test in LUX-034).

---

## Part 2 §22. Infrastructure and DevOps

> 💡 **In plain words:**
> - **Where it runs.** The shop runs on Amazon Web Services in Mumbai, so it is close to customers and meets the Indian rules on log storage. The two websites run on Vercel. Cloudflare protects everything and serves the images.
> - **How it is managed.** Everything is defined as code, so it can be rebuilt from scratch. Every change is tested and deployed automatically.
> - **Backups.** Point-in-time backups from the first environment; copies to a second Indian region (Hyderabad) from the Scale tier. The tiers in §A4 decide what is built when; this section describes the **Scale tier** as the reference and says what the Lean and Launch tiers leave out.

### Part 2 §22.1 Environments

| Environment | Purpose | Data | Addresses |
|---|---|---|---|
| Local | Development | Docker Compose: PostgreSQL, imgproxy, MinIO (stands in for R2 or S3), **WireMock Sunsky**, Mailpit. Valkey and Meilisearch are in the Compose file under profiles and started only when adopted (§A4, D-07). | `localhost` |
| Preview | A preview per pull request for the storefront and admin | Uses the staging API | `*.vercel.app` (always `noindex`) |
| Staging | Production-like, smaller | Synthetic customers and orders, a **slice** of the real mirror | `staging.luxtronics.in`, `api.staging…`, `admin.staging…` |
| Production | Live | Real | `www`, `api`, `admin` and `img` on `luxtronics.in` |

**Staging and the Sunsky budget.**
- Staging uses WireMock recordings by default. Its real-API gateway is capped at **5% of the daily call budget**, and it is switched off during production's nightly window.
- We ask Sunsky for a second key for staging (§35.2).
- Staging never calls `createOrder`: the client refuses it unless the environment is `prod` **and** a feature flag is on (§9.10).

### Part 2 §22.2 Production architecture by tier (AWS ap-south-1)

| Component | Lean (pilot) | Launch (first paying customer) | Scale (reference below) |
|---|---|---|---|
| Backend | One `api` task, one `worker` task, same image | 2 `api` tasks, 1 `worker` | `api` ×2–10, `worker` ×1–3 |
| Database | PostgreSQL, single-AZ, PITR | **Single-AZ, PITR, a timed restore drill passed** (Multi-AZ is a Growth item, C-42) | Multi-AZ (from the Growth gate) plus read replica if T-09 shows need |
| Search | PostgreSQL full-text and trigram | Same (Meilisearch only if T-08 requires) | One instance rebuilt from PostgreSQL if adopted; HA only under a commercial licence |
| Cache and sessions | None (database rate-limit state, Spring Session JDBC) | None unless measured | Valkey 9.1 or 8.1 |
| Images | Object storage plus CDN | Same | Plus imgproxy tasks |
| Backups | PITR, daily snapshot | Plus a **timed, tested restore** | Plus cross-region copy |
| DR gates | None; a restore test once | A restore within RTO 4 h and RPO 5 min is a **Launch** gate. An RDS failover under 2 min is a **Growth** gate (it needs Multi-AZ). | Quarterly drill |

The diagram and sizing table below are the **Scale tier reference**, not the starting build.

### Part 2 §22.2a Scale-tier reference (two Availability Zones)

```
                    Cloudflare (DNS, WAF, rate limits, Access, CDN, R2)
                         │                      │                 │
        www/admin ──► Vercel (bom1)   api ──► ALB (public)   img ──► ALB host rule
                         │                      │                 │
                         └──── HTTPS ───────────┤                 │
                                                ▼                 ▼
                     ┌──────────────── VPC (private subnets, 2 AZ) ──────────────┐
                     │  ECS Fargate: api ×2–10   worker ×1–3   imgproxy ×2       │
                     │  RDS PostgreSQL (Multi-AZ)   ElastiCache Valkey           │
                     │  EC2 Meilisearch ×1 (Community, rebuildable from PostgreSQL)│
                     └───────────── NAT ─► Sunsky, Razorpay, Shiprocket, MSG91 ──┘
                     S3 (backups, logs, exports)  ─ replicated ─►  S3 ap-south-2
```

| Component | Size at Stage B [Estimate] | Notes |
|---|---|---|
| RDS PostgreSQL 18 | `db.r7g.large` (2 vCPU, 16 GB), Multi-AZ, gp3 300 GB | Performance Insights. PITR 14 days. Raise IOPS temporarily for the backfill. |
| ECS Fargate `api` | 2 tasks × 1 vCPU / 2 GB, autoscaling to 10 | Scales on CPU and requests per target |
| ECS Fargate `worker` | 1–3 tasks × 2 vCPU / 4 GB | Sync is a single instance (ShedLock). Media and indexing scale out. |
| imgproxy | 2 tasks × 1 vCPU / 2 GB | Behind Cloudflare, which caches almost everything |
| ElastiCache for Valkey | Serverless, or 2 × `cache.t4g.small` (primary and replica) | Sessions (D-31), rate-limit buckets, cache |
| Meilisearch | 1 × EC2 (`r7g.medium`, 8 GB) + gp3 50 GB | Grows to `r7g.xlarge` (32 GB) for the full catalogue. Community Edition has no replication; a second node is only an independent copy [Verified-P]. |
| ALB | 1 | Host rules for `api` and `img` |
| NAT | 1 gateway (or fck-nat on an instance to cut cost) | About 0.5 TB a month of ZIP downloads in Stage B |
| S3 | Backups, log archive, exports | Object Lock on backup buckets. Replication to ap-south-2. |
| Cloudflare R2 (default) or a second S3 bucket set (§6.4) | Image originals, invoices, feeds | R2: no egress fees. S3: no NAT cost for imgproxy reads inside AWS. |

### Part 2 §22.3 Domains, DNS and email

| Host | Points to | Cloudflare proxy |
|---|---|---|
| `luxtronics.in` (apex) | 301 to `www` | Yes |
| `www.luxtronics.in` | Vercel | **No:** Vercel advises against a proxy in front of it, and its own firewall applies |
| `admin.luxtronics.in` | Vercel (the same project as `www`; middleware serves `/admin` only on this host), behind **Cloudflare Access** | Yes, Access in front. Vercel advises against a proxy; it is accepted here because admin traffic is small, and the Growth option of a separate admin deployment removes the question. |
| `api.luxtronics.in` | ALB | Yes (WAF, rate limits). `/admin/api/*` also behind Access. |
| `img.luxtronics.in` | ALB → imgproxy | Yes, with a cache rule: cache everything, keyed on the signed path |
| `staging.*` | The same pattern | Basic auth plus `noindex` |

**Email.**
- Amazon SES sends from `mail.luxtronics.in` with SPF, DKIM and **DMARC**: `p=none` → `quarantine` → `reject` over 6 weeks.
- Bounce and complaint handling suppresses addresses that fail.
- Google Workspace (or the client's existing provider) handles staff mail.

### Part 2 §22.4 Infrastructure as code

- **OpenTofu** files live in `infra/terraform/`:
  - **Launch modules (LUX-016):** `network`, `rds`, `ecs-service`, `alb`, `s3`, `iam-github-oidc`, `secrets` and `cloudflare` (DNS, WAF, Access, R2). The Vercel project and its environment variables are set by hand and recorded in the access register until LUX-090.
  - **Added when adopted:** `valkey`, `meilisearch`, `observability` (dashboards and alarms beyond the minimum) and `vercel`;
  - environment roots: `envs/staging` and `envs/prod`.
- **State** is kept in S3 with native lock files, one state per environment.
- **Changes:** a pull request runs `tofu fmt`, `validate` and `plan`, and posts the plan as a comment. Merging applies to staging. **Production needs a manual approval**, using a GitHub Environment with required reviewers.
- **No manual console changes.** Drift detection runs `tofu plan` weekly and alerts if it finds changes.

### Part 2 §22.5 CI/CD (GitHub Actions)

| Workflow | Trigger | Steps |
|---|---|---|
| `ci-backend.yml` | PR touching `backend/**` | - `./mvnw -B verify`: unit tests, Testcontainers ITs, Modulith verification, ArchUnit, SpotBugs, JaCoCo.<br>- Build the image, Trivy scan. |
| `ci-frontend.yml` | PR touching `apps/**` or `packages/**` | `pnpm install --frozen-lockfile`, lint, typecheck, Vitest, `next build` for the storefront (which includes the admin route group) |
| `e2e-pr.yml` | Vercel preview ready | Playwright **smoke** tests (home, category, PDP, cart, checkout in Razorpay test mode) |
| `deploy-backend.yml` | Merge to `main` | 1. Build and push to ECR (tag = git SHA).<br>2. **Flyway migrate** as a one-off ECS task.<br>3. Rolling deploy of `api` then `worker` to **staging**.<br>4. Smoke tests.<br>5. **Manual approval.**<br>6. The same image goes to **production**, with automatic rollback on failed health checks. |
| Vercel Git integration | PR and `main` | A preview per PR. Production on `main`. Monorepo "ignored build step" so only changed apps build. |
| `nightly.yml` | 02:00 IST | Full Playwright suite, axe, Lighthouse CI budgets, ZAP baseline, data-quality checks summary |
| `security.yml` | PR and weekly | gitleaks, dependency review, Semgrep, `npm audit`, OWASP dependency-check |
| `infra.yml` | PR touching `infra/**` | `tofu plan` comment. Apply on merge (staging), approval (prod). |
| `k6.yml` | Manual or before events | Load tests against staging (§23.6) |

**Branch rules.**
- `main` is protected: required checks must pass, no direct pushes, and history is linear (squash merges).
- Releases are tagged `vYYYY.MM.DD.n` and the changelog is generated from Conventional Commits.

### Part 2 §22.6 Database migrations

- **Flyway** scripts live in `backend/app/src/main/resources/db/migration/`, one folder per module schema.
  - Versions are timestamps (`V202701151030__catalog_add_quality_score.sql`), so parallel branches never clash.
- **Expand and contract.** Every change is backward-compatible with the running version:
  1. add a nullable column or new table;
  2. backfill in batches (a JobRunr job);
  3. switch the code;
  4. drop the old column in a **later** release.
- **Large indexes** use `CREATE INDEX CONCURRENTLY`, in a non-transactional migration (`executeInTransaction=false`). Migrations set `lock_timeout = '5s'`.
- **Partitions** are created ahead (3 months) by a scheduled job or `pg_partman`. Old partitions are **detached and dropped**, never bulk-deleted.

### Part 2 §22.7 Feature flags and kill switches

Flags live in `admin.feature_flag`, with a 30-second cache. **At Launch** their defaults come from environment configuration and a row a developer changes through a reviewed migration or an audited SQL change; **the admin editor with an audit entry is a Growth item (LUX-090).**

| Flag | Effect |
|---|---|
| `sunsky.sync.enabled`, `sunsky.lane.{p0..p4}.enabled` | Pause all sync, or one lane |
| `sunsky.orders.enabled` | Allow `createOrder` (Growth, LUX-084; production only, off by default, **absent from the Launch build**) |
| `import.requests.enabled` | Accept new import requests (switch off during a customs or funding problem) |
| `catalog.publication.frozen` | Freeze all publish and unpublish changes (incident mode) |
| `catalog.stage` | 0, A, B, C or D quotas (§7.4) |
| `media.fetch.enabled` | Pause ZIP downloads (quota emergency) |
| `checkout.enabled`; Growth: `checkout.cod.enabled` | Maintenance mode. Switch COD off once COD exists. |
| `enrichment.enabled` (Growth) | Stop AI jobs |
| `storefront.import_on_order.visible` | Hide all import-on-order items (for example, during a customs disruption) |

### Part 2 §22.8 Backups and disaster recovery

| Asset | Backup | Retention | Restore target |
|---|---|---|---|
| PostgreSQL | RDS automated backups and **point-in-time recovery**. Daily snapshots; **the copy to ap-south-2 starts at Growth** (Launch scope has one verified restore, LUX-061). | 14 days PITR, 35 days of snapshots | **RPO 5 min, RTO 4 h** |
| Critical schemas (`sales`, `payment`, `tax`, `customer`, `admin`) | Monthly `pg_dump` to S3 with **Object Lock** (WORM) | 1 year (longer for tax, per §19.7) | Defence against ransomware |
| Image originals | **If on R2:** weekly `rclone` sync to S3 Glacier Deep Archive (ap-south-1). **If on S3:** versioning plus replication to ap-south-2, and a Glacier lifecycle rule. Re-fetching from Sunsky costs quota (§16.3). | Indefinite | 24–48 h |
| Invoices and compliance documents | **If on R2:** daily sync to a versioned S3 bucket. **If on S3:** versioning plus Object Lock, which already meets the retention need. | 8 years | — |
| Meilisearch (if adopted) | None needed: rebuilt from PostgreSQL (§15.3) | — | under 1 h |
| Valkey | None. Cache and rate-limit data rebuild themselves. Sessions are lost, so customers sign in again; the replica makes this rare. | — | Minutes |
| Infrastructure | OpenTofu in Git | — | Rebuild an environment in under 4 h |

- **Drills:** at the Lean tier, one restore to a scratch environment before launch. From the Launch tier, a drill every quarter, timed, with the result recorded in `docs/operations/dr-drills.md`. The RTO 4 h and RPO 5 min targets are **Launch-tier gates** (§A4), not Lean-tier gates.
- **Losing the region:** rebuild in ap-south-2 from IaC and the replicated backups, with a target of 24 h. Cloudflare and Vercel keep serving cached pages, with checkout switched off by flag.

### Part 2 §22.9 Observability

- **Logs:** JSON → CloudWatch Logs (India), with 180 days hot and 1 year in S3. Vercel logs reach the same sink through a Log Drain (§20.6).
- **Metrics:** Micrometer → CloudWatch at Launch. **Distributed tracing (OpenTelemetry → CloudWatch Application Signals, with the trace id carried from Next.js to Spring) is a Growth item (LUX-090).** Code uses the vendor-neutral API from the start so tracing can be switched on later.
- **Errors:** Sentry for frontend and backend, with personal data scrubbed and a release linked to each deploy.
- **Uptime and status:** external checks every minute from 2 regions on `/`, a PDP, `/api/v1/health` and checkout start, and a **public status page** (Launch).
- **Launch dashboards:** Business, Sync, Infrastructure and Fulfilment (the rest are Growth).
- **Dashboards:**

  | Dashboard | Shows |
  |---|---|
  | Business | Orders, revenue, conversion, AOV, payment success by method |
  | Sync | Lag, calls by lane, throttle rate, backlog, VIP spend |
  | Catalogue | Published by stage, blocked by reason, image coverage |
  | Search | p95, zero-result rate |
  | Infrastructure | CPU and memory, DB connections, slow queries, disk |
  | Fulfilment | Supplier batch status, overdue against ETA, NDR and RTO |

| Alert | Condition | Severity |
|---|---|---|
| Site or API down | Uptime fails twice from 2 regions | **P1** (phone call) |
| API 5xx | Above 2% for 5 minutes | **P1** |
| Payment success | Below 80% over 30 minutes, or 15 points below the baseline | **P1** |
| Razorpay webhook backlog | More than 10 unprocessed for 10 minutes | **P1** |
| Sunsky authentication or signature error | Any | **P1** |
| Backup failed | Any | **P1** |
| Delta sync lag | Cursor more than 2 h behind | P2 |
| Sunsky throttle rate | More than 10% of calls in 1 h | P2 |
| Blast-radius guard tripped | Any | P2 |
| Search index lag | More than 10 minutes | P2 |
| Import requests waiting for review | Any older than 4 business hours | P2 (business) |
| Supplier list not recorded | Open at 18:00 IST on an operating day | P2 (business) |
| Quote expired unpaid | More than 70% of quotes in a week (conversion signal) | P3 (business) |
| DB CPU above 80% for 15 minutes, or storage below 20% free | — | P2 |
| VIP 180-day spend projected below US$2,000 | Daily check | P2 (business) |
| Sunsky balance below threshold | Hourly | P2 |
| Image fetch failures | Above 5% in 1 h | P3 |
| Certificate or document expiry | 30 days | P3 |

P1 alerts go to a phone call and WhatsApp through the paging tool. P2 alerts go to Slack or WhatsApp in business hours. P3 alerts go into the daily digest.

### Part 2 §22.10 Running cost by tier (monthly) [Estimate; AWS prices not re-verified, see `06_EXTERNAL_FACT_VERIFICATION.md` §5]

| Item | US$ a month |
|---|---|
| RDS `db.r7g.large` Multi-AZ + 300 GB gp3 + backups | 400–480 |
| ECS Fargate (`api` ×2, `worker` ×1–2, imgproxy ×2) | 180–260 |
| ElastiCache Valkey | 30–60 |
| Meilisearch EC2 ×1 + EBS (one node: the plan's two-node figure halved, an assumption) | 50–70 |
| ALB | 25–40 |
| NAT (gateway + data) | 45–80 |
| CloudWatch (logs, metrics, alarms) | 40–80 |
| S3, cross-region copies, Glacier | 10–25 |
| Secrets Manager, KMS, ECR | 10–20 |
| **AWS subtotal** (with one search node: the plan's 840–1,185 less 50–70) | **about 790–1,115** |
| Vercel Pro (2 seats + usage) | 40–100 |
| Cloudflare Pro + R2 (200 GB) | 25–35 |
| Sentry Team | 26–50 |
| Uptime and paging | 0–30 |
| **Total, Scale tier** | **about 880–1,330** |

**The three tiers, scope stated side by side** (one cost model; every other cost figure in this document points here):

| Tier | Scope | US$ a month | Basis |
|---|---|---|---|
| Lean pilot | Infrastructure and tooling only: single-AZ `db.t4g.medium`, one `api` + `worker`, object storage and CDN, fck-nat, error tracking. No customers. | about 200–300 | Plan estimate, unchanged |
| Launch | Lean plus a timed restore drill (single-AZ database with PITR; Multi-AZ is the Growth upgrade, C-42), WAF, monitoring and paging, a status page, **180-day India log retention including the Vercel log drain** (US$0.50 per GB, nothing included **[Verified-P]**; volume unknown) | **[Open]**: to be priced in the AWS calculator and from log volume at G0 | Not stated until priced |
| Scale (Stage B reference) | The table above | about 880–1,330 | Plan estimate with one search node |

Software and services (payment fees, SMS, WhatsApp, email, AI enrichment) are listed per order or per use in §33.3, not here. The trade-off at the Lean and Launch tiers is no automatic database failover: recovery is a restore within the 4 h RTO. Multi-AZ is bought at the Growth entry gate, or earlier if the Owner will not accept the Launch SLO of 99.5% (C-42, D-46).

---

## Part 2 §23. Performance and scalability

> 💡 **In plain words:**
> - **Speed.** Pages must open fast on an ordinary phone on 4G.
> - **Load.** The site must survive a sale day, and Google crawling hundreds of thousands of pages.
> - **How.** Most pages are served ready-made from a cache close to the customer. The backend does real work only for search, cart and checkout.
> - **Growth.** As traffic grows, we add capacity in planned steps.

### Part 2 §23.1 Traffic model [Estimate]

| Period | Sessions a day | Peak API requests per second | Notes |
|---|---|---|---|
| Launch, Stage A | 2,000–10,000 | 10–30 | Mostly organic, plus WhatsApp and Instagram |
| Year 1, Stage B | 10,000–50,000 | 50–150 | Sale days are 5–10× normal |
| Ambition, Stage C/D | 100,000–500,000 | 300–1,000 | The scale-up path in §23.5 |
| Crawlers | 50,000–200,000 page fetches a day once indexed | Absorbed by the cache | Googlebot is a major load source on a big catalogue |

Every row is an Estimate. Re-base the table, and the 3× load-test target (§23.6), on measured pilot traffic before the Launch tier is sized.

### Part 2 §23.2 Performance budgets

| Measure | Budget |
|---|---|
| LCP (p75, mobile, 4G) | ≤ 2.5 s |
| INP (p75) | ≤ 200 ms |
| CLS (p75) | ≤ 0.1 |
| First-load JS on a PDP | ≤ 170 KB gzipped |
| TTFB for cached pages in India | ≤ 200 ms |
| API p95: product read | ≤ 80 ms (≤ 15 ms on a cache hit) |
| API p95: search (server side) | ≤ 100 ms (the SLO in §3.4) |
| API p95: add to cart | ≤ 150 ms |
| API p95: place order (excluding the Razorpay call) | ≤ 500 ms |
| Error rate | Below 0.5% of requests |

Lighthouse CI fails the build when the storefront goes over these budgets.

### Part 2 §23.3 Caching layers

1. **Browser.** Hashed Next.js assets and images are cached `immutable` for a year.
2. **CDN.**
   - Vercel's edge serves pages. Cloudflare serves `img.*`.
   - Public API GETs (category tree, menus) carry `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.
3. **Next.js Cache Components.**
   - Product, category and device pages are cached with **tags**: `product:{id}`, `category:{id}`, `device:{id}`, `menu`.
   - The backend calls the signed `/api/revalidate` route **when data changes**, so the product page shows an internal price change within 1 minute (REQ-12, §27.3). A supplier-originated change is only as fresh as the sync that detects it (§9.6, S-34, REQ-55).
4. **Backend cache.**
   - Valkey holds hot read models (product detail DTO, category tree, facet configuration). They are invalidated by domain events.
   - Caffeine keeps flags and settings in memory.
5. **Database.**
   - Covering and partial indexes on hot paths, for example published products by category ordered by rank.
   - A read replica when needed (§23.5).

**Never cached:** carts, checkout, account pages, prices **at checkout** (always recomputed), and anything personal.

### Part 2 §23.4 Database tuning

- **Connections.** HikariCP pools: `api` 20 per task, `worker` 30, the total kept below `max_connections`. Add RDS Proxy if the task count grows.
- **High-churn tables** such as `supplier.product`: `fillfactor=90` to allow HOT updates, and autovacuum tuned per table (`autovacuum_vacuum_scale_factor=0.02`).
- **TOAST compression** `lz4` for `raw_json`. Only the changed field groups are rewritten (§9.7).
- **Sync writes.** `MERGE` from an unlogged staging table, one page (100 rows) per transaction. No long transactions.
- **Partitions** for logs, history and changes. Retention works by dropping partitions.
- **Slow queries.** `pg_stat_statements` and `auto_explain` (above 200 ms) feed a weekly review of the top 10.
- **Search pages read through `SearchPort`.** At Launch that is PostgreSQL full-text and trigram search over the published tables (D-07); with Meilisearch adopted, listing pages read the index instead. The PDP reads a cached read model.

### Part 2 §23.5 Scale triggers

| Signal | Action |
|---|---|
| `api` CPU above 60% sustained | Autoscale tasks (2 → 10). Check cache hit rates. |
| DB CPU above 60% or read IOPS saturated | Add a **read replica**. Storefront reads (`@Transactional(readOnly = true)`) go to it through a routing datasource. |
| DB storage above 70% | Archive old `raw_json` versions and change history to S3 (Parquet). Review retention. |
| Search p95 above 100 ms or RAM above 70% | Larger nodes. Then Meilisearch Enterprise sharding, Meilisearch Cloud, or OpenSearch through `SearchPort` (ADR). |
| Worker backlog growing | More media and indexing workers. Sync stays a single instance per lane. |
| Checkout above 50 orders a minute | Review reservation locking (`FOR UPDATE SKIP LOCKED`). Move side effects fully into jobs. |
| More than 2M published products, or more than 1M visits a day | Split out a `catalog-read` service. Spring Modulith boundaries make this a mechanical change. Move from the outbox to CDC (Debezium) for events. |

### Part 2 §23.6 Load testing (k6)

- **Scenarios:**
  - browse: home → category → PDP;
  - search-as-you-type;
  - add to cart → checkout (Razorpay test mode, stubbed);
  - a crawler walking the sitemap;
  - admin bulk actions during traffic.
- **Target:** **3× the expected peak.** The test passes when the p95s and error rate in §23.2 hold.
- **When:** before launch, before each sale event, and after major changes. Staging is temporarily scaled to production size for the test.

---

## Part 2 §24. Testing and quality

> 💡 **In plain words:** Every part of the system has automatic tests. Some check the money maths, the GST and the Sunsky signature exactly. Others replay real Sunsky responses, including its odd errors. Browser robots click through the shop like a customer would.
>
> Nothing reaches customers unless all of them pass.

### Part 2 §24.1 Test pyramid

| Layer | Tools | Scope | Runs |
|---|---|---|---|
| Unit | JUnit 5, AssertJ (Mockito sparingly), Vitest and Testing Library | Pure logic: pricing, signing, hashing, ETA, publish rules, GST, invoice numbering | Every commit |
| Module integration | Spring Boot tests + **Testcontainers** (PostgreSQL 18; Valkey and Meilisearch only once adopted). Spring Modulith `@ApplicationModuleTest` and `Scenario` for events. | One module with its schemas and events | Every PR |
| Contract | **WireMock** recordings of Sunsky (sanitised), Razorpay, Shiprocket and MSG91. OpenAPI diff check (springdoc). Generated TypeScript client compiled in CI. | System boundaries | Every PR |
| Architecture | `ApplicationModules.verify()` for the seven modules. ArchUnit: no access to `..internal..` across modules; **slice rule: one area never reads another area's tables or reaches into its internals (§8.3)**; controllers never touch repositories; no field injection. | Structure | Every PR |
| End to end | **Playwright** for the storefront and admin, against preview or staging with seeded data | Critical journeys | PR (smoke), nightly (full) |
| Accessibility | `@axe-core/playwright`. A manual screen-reader pass (NVDA, TalkBack) per release. | WCAG 2.2 AA | Nightly and before release |
| Performance | Lighthouse CI budgets, k6 | §23.2 | Nightly and before events |
| Security | ZAP baseline, dependency scans, Semgrep, gitleaks | §20.3 | PR and nightly |
| Data quality | SQL assertions job (§24.4) | Mirror, catalogue, search, SEO | Daily (production) |
| Faults | WireMock fault injection for Sunsky (below). Toxiproxy latency on the database (and on Valkey once adopted). | Resilience | Weekly on staging |

### Part 2 §24.2 Tests that must exist

**Sunsky client**
- **Signing golden test:** fixed parameters and a **dummy** secret give a known MD5. Never use the real secret in tests.
- Empty-message errors are classified as throttling → backoff → the lane pauses after 3 in a row.
- HTML error pages, `text/html` content types, slow responses (20 s) and truncated ZIPs are handled by type (§9.2).
- **The pagination cap:** a clamped page that repeats is detected, and the partition is split (§9.5).
- Timestamps in `MM/dd/yyyy HH:mm:ss` are parsed in the configured zone. The window just inside and just outside the boundary is checked, **for both candidate zones** (`Asia/Shanghai` and UTC−5, F12) and for a mass re-stamp of more than 500,000 changes (§9.6).
- **Order connector (documented, never observed).** The `createOrder` WireMock stubs are built from documentation only. Tests of the order path prove our state machine (including `UNKNOWN_OUTCOME` and no blind retry), not Sunsky's real behaviour. Each such test is tagged `@Documented` so a reader cannot mistake it for a contract test.
- **Checkout honesty tests.** A checkout acceptance list derived from the dark-pattern guidelines (no false urgency, no late fees, no pre-ticked extras, cancellation as easy as ordering, delivery shown as a range).

**Sync and catalogue**
- **Schema drift (F31).** A response with an unknown or missing field is stored in `raw_json`, the run continues, and `SCHEMA_DRIFT` is raised.
- **Empty 404 (F4).** `getImages` with an empty 404 means "nothing to download"; `getOrderDetails` with an empty 404 raises an order-number check.
- **Warehouse rule (F23).** A SKU whose `warehouse` is not `CN` is never published for India.
- **Ascending order (F9).** A fixture page set in the wrong order fails the cursor test, so a change in Sunsky's ordering is caught.
- **`MERGE` is idempotent.** The same page applied twice changes nothing. A field-group change emits exactly one event.
- The blast-radius guard stops a batch that would unpublish more than the limit.
- A product in a `BIS_CRS` class with no certificate is `BLOCKED_COMPLIANCE`. A `RESTRICTED` product is never published.

**Supplier operations**
- **Callbacks are hints (F27).** A callback with no matching order changes nothing; a callback for a known order only queues a re-read, and state changes from the API response (§9.9).
- **VIP spend alert (F29, R-02).** With seeded bills, the rolling 180-day spend tile is correct and the alert fires when the projection falls below 120% of US$2,000.
- **After-sales is manual (F26).** A cancellation or return request creates a tracked task for the Sunsky sales manager, and the admin shows its status.
- **Account level and access (F29).** If the API reports an access error, the gateway stops all non-P0 lanes and the storefront keeps serving from the mirror (§9.12).

**Money and tax**
- **Pricing:** the formula is tested with **named fixtures** (the four §12.3 scenarios from `pricing_scenarios.py`, both IGST cases, boundary values for floor, ceiling and price points), not against one headline price. Payment fee is checked on the gross amount. Guardrails hold large drops. Price endings round correctly.
- **GST:** an order within UP splits into CGST + SGST; other states get IGST. Credit notes reference their invoices.
- **Invoice numbers have no gaps when created in parallel:** 100 at once.

**Checkout and payments**
- Placing an order is idempotent. The amount is recomputed on the server. A double webhook is a no-op.
- A bad Razorpay signature returns 400 and changes nothing.
- A payment captured after the session expired leads to an automatic refund or acceptance, by rule.

**Security**
- **IDOR:** customer A can't read customer B's order, address or invoice.
- The admin role matrix is tested: every endpoint × every role.

**SEO and accessibility**
- A retired product returns 410, or 301 when there is a successor.
- Sitemaps exclude `noindex` pages. JSON-LD validates.
- PDP, category, cart and checkout pages have **no serious or critical axe violations**.

### Part 2 §24.3 Test data

- **Sunsky fixtures.**
  - About 200 recorded responses with the key and signature removed.
  - They cover every category level, statuses 1, 2 and 3, multi-variant groups, odd HTML and missing fields.
  - They are stored in `backend/sunsky-client/src/test/resources/fixtures/`.
- **Seed data** for local and staging:
  - 2,000 products built from the fixtures;
  - synthetic customers and orders (Indian-locale fakers).
  - **Never production personal data.**
- **Golden files** for invoice PDFs (visual diff), JSON-LD and sitemaps.

### Part 2 §24.4 Daily data-quality checks (results in the admin console)

| Area | Check | Expected |
|---|---|---|
| Mirror | Per partition and status: our rows against Sunsky's `total` (a `pageSize=1` probe, counts only) | Every gap explained or ticketed; no percentage pass mark |
| Mirror | Required fields null, future timestamps, duplicate `itemNo` | 0 |
| Catalogue | Published products without images | **0** |
| Catalogue | Published price at or below landed cost | **0** |
| Catalogue | Published products without an HSN or with a failed compliance check | **0** |
| Catalogue | Orphan variants (no product) | 0 |
| Search | Index document count vs published count | Within ±0.1% |
| SEO | Indexable pages vs sitemap URLs | Equal |
| Orders | Paid orders with no supplier allocation after 24 h | 0 (or alert) |

### Part 2 §24.5 Definition of Done

- [ ] Code reviewed, or self-reviewed against the checklist when working solo. CI is green.
- [ ] Tests added or updated at the right layer, covering the acceptance criteria.
- [ ] Shown working on staging.
- [ ] Observability: logs and metrics for the new flow, and an alert if it can fail silently.
- [ ] Security: authorisation checks, input validation, no secrets, personal data reviewed.
- [ ] Accessibility: works with a keyboard, has accessible names, no axe violations.
- [ ] UI changes contain none of the CCPA dark patterns. Prices and ETAs are honest.
- [ ] Database changes follow expand and contract. Risky changes are behind a flag.
- [ ] Docs updated: API contract, ADR (if a decision was made), runbook (if operational), and `ARCHITECTURE.md` if module boundaries changed.

### Part 2 §24.6 Feature acceptance criteria and requirement-to-test map

**This table is the plan's list of critical requirements.** Each `REQ` row says what must be true, how it is tested, which ticket delivers it and whether it is a Launch (L) or Growth (G) item. A ticket is done only when the test named here passes and the evidence in §32.3a exists. `docs/v5/05_REQUIREMENTS_TRACEABILITY_MATRIX.md` is generated from this table, the tickets (§32.3a) and the question registers (§35); a **Critical** row with no ticket or no test fails the build of that matrix.

| REQ | Feature | Acceptance criteria | Test (layer: name) | Ticket | Scope | Critical |
|---|---|---|---|---|---|---|
| REQ-01 | Secret handling | The rotated Sunsky pair exists only in Secrets Manager; no secret in git history, logs, exceptions or the browser | CI: gitleaks full-history scan; unit: `SecretNeverLoggedTest` | LUX-010, LUX-018 | L | Yes |
| REQ-02 | Sunsky client | Signing matches a golden MD5; empty-message and HTML envelopes classified; unsafe ZIPs rejected | Unit: `SigningGoldenTest`, `ErrorTaxonomyTest`, `SafeZipReaderTest` | LUX-018 | L | Yes |
| REQ-03 | Gateway budget | No more than 1 call per 1.5 s and 1 in flight; P0 never starved; backs off under throttling | Fault injection: `GatewayLaneTest`, `ThrottleBackoffTest` | LUX-019 | L | Yes |
| REQ-04 | Mirror completeness | For every mirrored partition and status, each count gap is explained or ticketed; a killed backfill resumes | Integration: `ReconcileReportTest`, `BackfillResumeTest` | LUX-024, LUX-026 | L | Yes |
| REQ-05 | Delta sync | Replaying a page changes nothing; late arrivals are caught by the re-scan; the freshness SLI is reported daily | Integration: `MergeIdempotentTest`, `OverlapRescanTest` | LUX-025 | L | Yes |
| REQ-06 | Compliance census | The census report exists with the §21.6 figures; the launch size is derived from it | Review: census report plus consultant sign-off record | LUX-076 | L | Yes |
| REQ-07 | Compliance gate | An `UNCLASSIFIED`, `BIS_CRS`-without-document or `RESTRICTED` product can never publish | Integration: `ComplianceGateTest` | LUX-034 | L | Yes |
| REQ-08 | Publish rules | A rule change shows a preview before it applies; the blast-radius guard stops a mass unpublish; "why not published" explains any product | Integration: `PublishPreviewTest`, `BlastRadiusTest` | LUX-035 | L | No |
| REQ-09 | Media coverage | Every published product has at least one image the Owner may use; the quota use is reported | Data check: published-without-image = 0; report | LUX-036 | L | Yes |
| REQ-10 | Search | p95 ≤ 100 ms; "iPhone 15" never matches "iPhone 16"; a rebuild reproduces results | Benchmark T-08; relevance set `SearchRelevanceTest` | LUX-037 | L | Yes |
| REQ-11 | Storefront pages | Category and product pages pass Lighthouse budgets and axe; the ETA is always a range from the engine | E2E: Playwright smoke; axe; `EtaRangeNeverSingleDateTest` | LUX-038, LUX-039 | L | Yes |
| REQ-12 | Price propagation (internal changes) | A change to a published variant's final price made inside Luxtronics (override, rule, FX, duty or tax table) shows on the product page for the first request made 60 s after the commit, and in listings within 2 minutes; a change that leaves the price in paise unchanged emits nothing; 3,000 seeded products re-price and dispatch within the budget of §27.3. Supplier-originated changes are REQ-55 | E2E: `PriceChangeRevalidationTest`, `NoOpPriceChangeTest`; load: 3,000-product FX change | LUX-040 | L | No |
| REQ-13 | SEO and redirects | Sitemaps exclude `noindex`; JSON-LD validates; every old URL redirects as mapped | CI: structured-data test; redirect map test | LUX-041, LUX-064 | L | No |
| REQ-14 | Pricing engine | The four §12.3 fixtures pass for both IGST cases; no price at or below landed cost; no import price without an allowance value | Unit: `PricingFixturesTest`, `AllowanceRequiredTest` | LUX-033 | L | Yes |
| REQ-15 | Contribution floor and minimum basket | A request below the floor or the minimum basket never auto-sends | Unit: `ContributionFloorTest`; integration: `MinBasketTest` | LUX-033, LUX-077 | L | Yes |
| REQ-16 | ETA engine | An import line always shows a range; seasonal closures stretch it | Unit: `EtaRangeTest` across pincodes | LUX-045 | L | Yes |
| REQ-17 | Guest cart | Changed prices are shown clearly; unpublished products leave the cart | Integration: `CartRepriceTest` | LUX-044 | L | No |
| REQ-18 | Import request, quote and pay | No payment link for an expired or changed quote; a quote beyond tolerance never auto-sends; one submit makes one request; the quote shows expiry and "nothing is charged until you pay" | Integration: `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest` | LUX-077 | L | Yes |
| REQ-19 | Checkout | Place-order is idempotent; totals are recomputed on the server; a double submit is safe | Integration: `PlaceOrderIdempotencyTest` | LUX-046 | L | Yes |
| REQ-20 | Payments | A bad signature returns 400 and changes nothing; a duplicate webhook is a no-op; a payment on an expired quote is refunded | Integration: `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest` | LUX-047 | L | Yes |
| REQ-21 | Tax and invoices | Invoice numbers are gap-free under 100 parallel orders; CGST/SGST versus IGST are correct; credit notes reference invoices; the CA signs samples | Integration: `InvoiceNumberingTest`; review: CA sign-off | LUX-048 | L | Yes |
| REQ-22 | Notifications | OTP and order messages use approved DLT templates and respect consent | Integration: `ConsentRespectedTest`; delivery log | LUX-049 | L | No |
| REQ-23 | Privacy | Consent records exist per channel; a data request has a deadline timer; counsel signs the launch items | Integration: `DataRequestTimerTest`; review: counsel record | LUX-050 | L | Yes |
| REQ-24 | OTP lookup | An OTP is single-use and expires; the 4th send in 15 minutes is refused; a lookup session cannot read another order | Integration: `OtpRulesTest`, `OrderLookupIdorTest` | LUX-043 | L | Yes |
| REQ-25 | Fraud and chargebacks | Each rule in §19.2a has a test; an evidence pack can be built for one order | Integration: `VelocityRuleTest`, `EvidencePackTest` | LUX-079 | L | No |
| REQ-26 | Inventory | Concurrent orders never oversell stocked items | Integration: `NoOversellConcurrencyTest` | LUX-051 | L | Yes |
| REQ-27 | Manual supplier ordering | The daily list is built; a re-quote beyond tolerance sends a line to review; recording an order number twice for the same lines warns | Integration: `SupplierListTest`, `DuplicateRecordGuardTest` | LUX-052 | L | Yes |
| REQ-28 | `createOrder` never called live | The live path is absent from the Launch build, and the connector is tested only against WireMock | Architecture: `NoLiveCreateOrderTest`; production config check | LUX-052, LUX-018 | L | Yes |
| REQ-29 | Receiving, QC, labelling | A unit cannot be packed without a label record; a quantity mismatch creates an exception | Integration: `ReceivingProcedureTest` (§13.4a) | LUX-053 | L | Yes |
| REQ-30 | Outbound shipping | A shipment books, tracks and updates the order timeline | Integration: sandbox shipment test | LUX-054 | L | No |
| REQ-31 | Returns and refunds | A return ends in a refund and a credit note; late-delivery and defect rights are honoured | Walkthrough: return-to-credit-note | LUX-055 | L | Yes |
| REQ-32 | Order management | Operations run a full mock day using only the admin; the role matrix holds | E2E: mock operating day; `RoleMatrixTest` | LUX-056 | L | Yes |
| REQ-33 | Support and grievances | A grievance is acknowledged within 48 h by timer and resolved within one month | Integration: `GrievanceTimerTest` | LUX-057 | L | No |
| REQ-34 | Reporting | The morning email reconciles with invoices | Integration: `ReportReconcileTest` | LUX-058 | L | No |
| REQ-35 | Security | No high or critical finding open after the scoped penetration test; ZAP clean | External report; CI ZAP | LUX-059 | L | Yes |
| REQ-36 | Load and resilience | The Launch load target holds; Sunsky fault injection passes | k6 report; `SunskyFaultInjectionTest` | LUX-060 | L | No |
| REQ-37 | Backup and restore | A restore is demonstrated within 4 h with at most 5 min of data loss | Timed restore record | LUX-061 | L | Yes |
| REQ-38 | Production | Production builds from code; budgets and anomaly alerts are on; the live secrets are set | `tofu plan` clean; budget alert test | LUX-062, LUX-016 | L | Yes |
| REQ-39 | Legal pages and insurance | The lawyer approves the policy pack; insurance is bound or declined in writing (C-39) | Review: approval record | LUX-063 | L | Yes |
| REQ-40 | Supplier funding route | One small top-up is completed by the route the CA approved, and the reference is stored | Review: top-up record | LUX-082 | L | Yes |
| REQ-41 | Landed-cost validation | At least 2 test consignments give modelled versus actual landed cost | Review: T-23 report | LUX-080 | L | Yes |
| REQ-42 | Library compatibility | Spring Boot 4.2, JobRunr, Modulith and Spring Data JDBC build and run together, or the fallback is chosen | Spike report T-22 | LUX-078 | L | Yes |
| REQ-43 | Curation timing | Minutes per product measured on 50 products; launch size set from it | Spike report T-21 | LUX-081 | L | No |
| REQ-44 | CI/CD and alerts | Merge deploys to staging; a P1 alert reaches a phone; the status page is public | Merge-to-deploy run; alert drill | LUX-022 | L | Yes |
| REQ-45 | Admin access and audit | Staff reach `/admin` only through Cloudflare Access and TOTP on `admin.luxtronics.in`; every write is audited | Integration: `AdminHostOnlyTest`, `AuditLogTest` | LUX-021, LUX-056 | L | Yes |
| REQ-46 | Sunsky outage | With Sunsky down the store keeps serving; import requests wait without a payment link | Fault injection: `SunskyOutageTest` | LUX-019, LUX-077 | L | Yes |
| REQ-47 | VIP spend and balance | The 180-day spend tile is right on seeded bills; the alert fires below 120% of US$2,000 projected; a low balance blocks the list | Integration: `VipSpendAlertTest` | LUX-028 | L | Yes |
| REQ-48 | Go-live | Appendix E is green or excepted in writing; UAT scripts are signed | Checklist record | LUX-065, LUX-066 | L | Yes |
| REQ-49 | Phase 0 foundations | Sunsky replies are filed with dates; both branches are pushed with a storefront deploy URL; the decision list is signed; the compliance owner table is signed; the access register holds names only, never secrets | Review: dated records for each | LUX-011, LUX-012, LUX-013, LUX-014, LUX-015 | L | No |
| REQ-50 | Backend skeleton and data foundation | A clean build and a health check pass on staging; migrations apply to an empty database and `DATABASE_SCHEMA.md` matches the result | CI: `MigrationsApplyCleanTest`, `HealthCheckTest` | LUX-017, LUX-020 | L | No |
| REQ-51 | Taxonomy and compatibility | Category counts match Sunsky; the launch category mapping has an approval log; the 20 launch devices have a compatibility coverage report | Data check: category count diff; review: mapping log and coverage report | LUX-023, LUX-027, LUX-031 | L | No |
| REQ-52 | Mirror browser and sync operations | Staff search the mirror in under 1 s; a chaos test (killed job, throttling) recovers; runbooks 1 to 3 exist and were followed once | Benchmark: mirror search; chaos-test record | LUX-029, LUX-030 | L | No |
| REQ-53 | Content pipeline | Unsafe HTML is stripped; the sanitiser suite passes; the score distribution is reported | Unit: `ContentSanitiserTest`; report | LUX-032 | L | No |
| REQ-54 | Home and info page editing | An editor changes a home block and the page revalidates without a deploy | E2E: `CmsEditRevalidateTest` | LUX-042 | L | No |
| REQ-55 | Supplier price visibility | Under the S-34 default, an import line's product-page price is labelled indicative and every quote re-prices live; if S-34 is answered "yes", a changed `price` in a replayed delta page re-prices the variant, and the page follows within 15 minutes plus 60 s. No one-minute promise is made for supplier-originated changes | Integration: `IndicativePriceLabelTest`, `PriceHashRepriceTest` | LUX-025, LUX-039, LUX-077 | L | No |
| REQ-G1 | Cash on delivery | COD is only for all-stocked orders, OTP-confirmed, within value limits | Integration: `CodRulesTest` | LUX-087 | G | No |
| REQ-G2 | API supplier ordering | The §9.10 protocol holds: one call, `UNKNOWN_OUTCOME` never retried blindly | WireMock plus one supervised order | LUX-084 | G | No |
| REQ-G3 | Instant import checkout | The live quote fits the interactive lane (T-01); a timeout means no payment | Latency report; `LiveQuoteTimeoutTest` | LUX-085 | G | No |
| REQ-G4 | Customer accounts | Accounts pass IDOR tests; erasure works | Integration: `AccountIdorTest` | LUX-086 | G | No |
| REQ-G5 | Enrichment | The 200-product evaluation passes its acceptance threshold | Evaluation report | LUX-083 | G | No |
| REQ-G6 | Merchant feed and hubs | The feed is approved; hub pages pass the quality gate | Merchant diagnostics | LUX-088 | G | No |
| REQ-G7 | WhatsApp automation | Templates are approved and opt-in is logged | Template and opt-in log | LUX-089 | G | No |
| REQ-G8 | Flag UI and tracing | Flag changes are audited; a request is traced end to end | Audit test; trace sample | LUX-090 | G | No |
| REQ-G9 | Multi-AZ | A failover is observed under 2 min with recorded data loss | Failover record | LUX-091 | G | No |

**How to use it.** A Growth `REQ` is not a launch requirement. When a Growth item is started, its row becomes the ticket's "done when". New features added later must add a row here before code is written.

---

## Part 2 §25. Project structure

> 💡 **In plain words:** All the code lives in one repository with a clear place for everything:
> - the website app (shop, plus the staff console as an `/admin` route group) in `apps/`;
> - shared building blocks in `packages/`;
> - the Java backend in `backend/`;
> - servers-as-code in `infra/`;
> - browser tests in `e2e/`;
> - all documents in `docs/`.
>
> A new developer can find anything in minutes and run the whole system with one command.

### Part 2 §25.1 Principles

1. **One repository, two toolchains.** pnpm workspaces and Turborepo for TypeScript. A Maven multi-module build for Java (D-29). **One deployable web app** (D-10): the staff console is a route group inside it, reachable only on `admin.luxtronics.in`.
2. **The API contract is generated, never hand-written.**
   - springdoc exports `openapi.json` during the backend build, and it is committed to `packages/api-client/`.
   - The TypeScript client is generated from it.
   - **CI fails if the snapshot is out of date** or the generated client doesn't compile.
3. **Module boundaries are enforced by the build:** Spring Modulith `verify()` plus ArchUnit (§24.1).
4. **Docs live next to the code.** Every lasting decision is an ADR, and every operational task is a runbook.
5. **One command to run everything locally:** `pnpm dev:all` starts Docker Compose, the backend (`api` and `worker`) and the storefront app, which includes the admin route group (Appendix D).
6. **Secrets never enter the repository.** Only `.env.example` files listing names (Appendix C), enforced by gitleaks.

### Part 2 §25.2 Top-level layout

```text
luxtronics/                                  # repository root
├── .github/
│   ├── workflows/                           # §22.5
│   │   ├── ci-backend.yml
│   │   ├── ci-frontend.yml
│   │   ├── e2e-pr.yml
│   │   ├── deploy-backend.yml
│   │   ├── nightly.yml
│   │   ├── security.yml
│   │   ├── infra.yml
│   │   └── k6.yml
│   ├── ISSUE_TEMPLATE/
│   │   ├── ticket.yml                       # LUX-xxx: goal, acceptance criteria, DoD checklist
│   │   └── bug.yml
│   ├── pull_request_template.md             # what, why, how tested, screenshots, DoD
│   ├── CODEOWNERS
│   └── dependabot.yml                       # or renovate.json at the root
├── apps/
│   └── storefront/                          # Next.js 16 → www.luxtronics.in; its (admin) route group is served only on
│                                            # admin.luxtronics.in (D-10, §25.3). A second app is split out only if §23.5 says so.
├── packages/
│   ├── ui/                                  # shared React components and design tokens
│   ├── api-client/                          # OpenAPI snapshot + generated TypeScript client
│   ├── config/                              # ESLint, TypeScript and Tailwind presets
│   └── utils/                               # INR and IST formatting, GSTIN, pincode and phone checks, Zod schemas
├── backend/                                 # Java 25, Spring Boot 4.2, Maven (§25.4)
│   ├── pom.xml
│   ├── mvnw · mvnw.cmd · .mvn/
│   ├── sunsky-client/
│   └── app/
├── infra/                                   # §25.5
│   ├── docker/
│   ├── terraform/                           # OpenTofu: minimal at Launch (D-22), grows with the tier
│   ├── k6/
│   └── scripts/
├── e2e/                                     # Playwright (storefront + admin route group)
├── docs/                                    # §25.5
├── .editorconfig
├── .gitattributes                           # LF line endings, binary file rules
├── .gitignore
├── .gitleaks.toml                           # includes the SUNSKY_API_* rule (§20.4)
├── .node-version                            # pinned Node.js LTS
├── .sdkmanrc                                # java=25 (Temurin)
├── AGENTS.md                                # rules for AI coding assistants (§31.4); CLAUDE.md points here
├── README.md                                # what it is, how to run, where things are
├── package.json                             # workspace root: dev, build, lint, test, gen:api scripts
├── pnpm-workspace.yaml                      # apps/*, packages/*, e2e
└── turbo.json                               # task graph and caching
```

### Part 2 §25.3 Frontend apps and shared packages

**Storefront (`apps/storefront`)**

```text
apps/storefront/
├── next.config.ts                  # cacheComponents, cacheLife profiles, image loader, typed routes
├── package.json · tsconfig.json · eslint.config.mjs · postcss.config.mjs · vitest.config.ts
├── public/
│   ├── brand/                      # logo, emblem, favicons, OG fallback
│   └── flags/                      # only if a currency switcher is kept (C-10)
└── src/
    ├── proxy.ts                    # Next 16 "proxy" (was middleware): CSP nonce, staging guard, device/currency cookies
    ├── instrumentation.ts          # Sentry (server); OpenTelemetry is added at Growth (LUX-090)
    ├── instrumentation-client.ts   # Sentry (browser), web-vitals → analytics
    ├── app/
    │   ├── layout.tsx              # html shell, fonts, header, footer, consent banner
    │   ├── page.tsx                # home (CMS-merchandised)
    │   ├── not-found.tsx · error.tsx · global-error.tsx
    │   ├── robots.ts · manifest.ts · opengraph-image.tsx
    │   ├── (shop)/
    │   │   ├── c/[...path]/page.tsx                 # /c/{l1}/{l2}/{l3}
    │   │   ├── p/[slug]/page.tsx                    # /p/{slug}-{id}, variant via ?v=
    │   │   ├── d/[brand]/page.tsx
    │   │   ├── d/[brand]/[model]/page.tsx
    │   │   ├── d/[brand]/[model]/[category]/page.tsx
    │   │   ├── b/[brand]/page.tsx
    │   │   ├── collections/[slug]/page.tsx
    │   │   ├── guides/page.tsx · guides/[slug]/page.tsx
    │   │   ├── search/page.tsx
    │   │   └── marketplaces/[channel]/page.tsx
    │   ├── (checkout)/
    │   │   ├── cart/page.tsx
    │   │   ├── request/                             # LAUNCH: import request, quote, pay (§13.0a, LUX-077)
    │   │   │   ├── page.tsx                         # review the request (items, pincode, contact)
    │   │   │   └── [requestNo]/page.tsx             # status, quote, expiry, pay link (OTP-gated)
    │   │   └── checkout/
    │   │       ├── page.tsx                         # guest: contact → address → delivery → pay (stocked lines, quoted lines)
    │   │       └── success/[orderNo]/page.tsx
    │   ├── track/page.tsx                           # LAUNCH: OTP order lookup, no password (D-41, §20.1)
    │   ├── privacy-request/page.tsx                 # LAUNCH: data access/erasure request form (§20.5)
    │   ├── account/                                 # GROWTH (LUX-086), not built at Launch
    │   │   ├── layout.tsx                           # needs a session
    │   │   ├── page.tsx
    │   │   ├── orders/page.tsx · orders/[orderNo]/page.tsx
    │   │   ├── addresses/page.tsx · devices/page.tsx · wishlist/page.tsx
    │   │   ├── preferences/page.tsx                 # consents per channel
    │   │   └── privacy/page.tsx                     # download or delete my data
    │   ├── login/page.tsx                           # GROWTH: phone OTP, email, Google
    │   ├── (info)/[page]/page.tsx                   # shipping, returns, privacy, terms, grievance, about, contact
    │   ├── sitemap_index.xml/route.ts               # streams the index from R2
    │   ├── sitemaps/[file]/route.ts                 # streams segment files from R2
    │   ├── (admin)/                                 # staff console route group (next section); 404 on any host but admin.*
    │   └── api/
    │       ├── revalidate/route.ts                  # HMAC-verified tag revalidation (§27.3)
    │       └── health/route.ts
    ├── components/
    │   ├── layout/        # Header, TwoTierNav, MegaMenu, Footer, DevicePicker, CurrencySwitcher, ThemeToggle
    │   ├── product/       # Gallery, VariantPicker, PriceBlock, DeliveryPromise, PincodeCheck,
    │   │                  # Compatibility, Specs, LegalInfo (Legal Metrology), AddToCart
    │   ├── listing/       # ProductCard, ProductGrid, Carousel, FacetPanel, ActiveFilters, SortBar, Pagination
    │   ├── search/        # SearchBox, Autocomplete
    │   ├── cart/          # CartLine, CartSummary
    │   ├── request/       # RequestForm, QuoteCard (expiry countdown), RequestStatus, OtpLookup
    │   ├── checkout/      # AddressForm, DeliveryOptions, PaymentStep (Razorpay), OrderSummary
    │   ├── account/       # Growth
    │   ├── content/       # CMS block renderers
    │   └── seo/           # JsonLd, Breadcrumbs
    ├── lib/
    │   ├── api.ts         # server fetchers over @lux/api-client, with cacheTag/cacheLife
    │   ├── cache.ts       # tag builders and cacheLife profile names
    │   ├── session.ts     # forwards the guest-lookup or staff session cookie from server components
    │   ├── images.ts      # picks backend-signed imgproxy URLs from DTOs (no signing key here)
    │   ├── razorpay.ts    # loads checkout.js, opens it with order_id
    │   ├── consent.ts · analytics.ts   # Consent Mode v2, GA4 events (§29)
    │   ├── currency.ts    # display-only conversion; customers are always charged in INR
    │   └── i18n/          # en (hi later)
    ├── hooks/
    └── styles/globals.css # Tailwind 4 @theme tokens, taken from the demo's index.css (dark theme optional, C-22)
```

**Admin: the `(admin)` route group inside `apps/storefront`** (D-10; no separate app at Launch)

```text
apps/storefront/src/
├── proxy.ts                        # host rule: /admin/** and (admin)/** answer 404 unless Host = admin.luxtronics.in;
│                                   # on admin.*, no staff session → /admin/login; admin CSP (stricter, no third-party scripts)
├── app/(admin)/admin/
│   ├── layout.tsx                  # shell; sidebar filtered by role
│   ├── login/page.tsx              # TOTP step (after Cloudflare Access)
│   ├── page.tsx                    # dashboard (§18.1)
│   ├── mirror/                     # list + [itemNo] detail (raw JSON, history, refresh)
│   ├── products/                   # list + [id] editor ("why (not) published?")
│   ├── taxonomy/ · mapping/ · devices/ · publish-rules/ · compliance/     # compliance = census and evidence (§21.6)
│   ├── pricing/ · media/ · search/
│   ├── requests/                   # LAUNCH: import requests, quotes, review queue (§13.0a)
│   ├── orders/ · supplier-orders/  # supplier-orders = the manual order console (§13.4, LUX-052)
│   ├── receiving/                  # LAUNCH: receiving, QC, labelling (§13.4a, LUX-053)
│   ├── inventory/ · shipments/ · returns/ · fraud/    # fraud = rule hits and evidence packs (§19.2a)
│   ├── customers/ · coupons/ · content/ · seo/        # reviews/ and enrichment/ are added at Growth
│   ├── sync/                       # cursors, lanes, jobs, dead letters, API call log
│   ├── reports/
│   └── settings/                   # users, roles, flags (read-only list at Launch), integrations, business, templates, audit
├── components/admin/
│   ├── ui/                         # shadcn/ui components (generated here)
│   └── …                           # DataTable (TanStack Table), FilterBar, BulkActionDialog, DiffView,
│                                   # JsonViewer, Timeline, RoleGate, ConfirmDialog
└── lib/admin/                      # api.ts (fetch with credentials + XSRF header), permissions.ts, query-client.ts
```

**Why one app (D-10).**
- One deployable, one build and one set of shared components for a single developer.
- The cost: an admin bug can fail the storefront build, and the admin code ships in the same bundle graph.
- Mitigation: admin routes are dynamic and never prerendered, the `(admin)` group imports nothing from `(shop)` except `packages/ui`, and CI fails if a storefront page imports from `components/admin`.
- Revisit-if: the admin bundle size or build time hurts storefront delivery (§23.5), or a second person needs separate deploy rights. Splitting is then a mechanical move of the route group.

**Shared packages**

```text
packages/
├── ui/                             # @lux/ui: Button, Input, Select, Dialog, Sheet, Tabs, Toast, Badge,
│   └── src/                        # Skeleton, Price, Rating (Radix primitives); tokens.css shared by both apps
├── api-client/                     # @lux/api-client
│   ├── openapi.json                # snapshot exported by the backend build (checked in CI)
│   └── src/
│       ├── schema.d.ts             # generated by openapi-typescript
│       └── index.ts                # typed client (openapi-fetch), RFC 9457 problem type
├── config/                         # @lux/config
│   ├── eslint/                     # flat-config presets
│   ├── tsconfig/                   # base.json, nextjs.json
│   └── tailwind/                   # shared @theme CSS
└── utils/                          # @lux/utils
    └── src/                        # money.ts (paise ↔ ₹), ist.ts, slug.ts, gstin.ts, pincode.ts, phone.ts,
                                    # schemas/ (Zod: address, checkout, contact)
```

### Part 2 §25.4 Backend

```text
backend/
├── pom.xml                         # parent: Java 25, Spring Boot 4.2.x parent, BOMs (Spring Modulith, Testcontainers),
│                                   # plugins (Spotless, SpotBugs + FindSecBugs, JaCoCo, Flyway)
├── mvnw · mvnw.cmd · .mvn/wrapper/
├── sunsky-client/                  # plain Java library: no Spring, reusable, easy to unit-test
│   ├── pom.xml
│   └── src/
│       ├── main/java/in/luxtronics/sunsky/
│       │   ├── SunskyClient.java              # one method per endpoint we use (§9.1)
│       │   ├── HttpSunskyClient.java          # java.net.http.HttpClient, form-encoded POST
│       │   ├── SunskyCredentials.java         # key + secret given by the caller; toString() redacted
│       │   ├── Signer.java                    # MD5(values sorted by name + "@" + secret)
│       │   ├── ResponseParser.java            # envelope parsing; tolerates text/html content type
│       │   ├── SunskyException.java           # sealed: Throttled, InvalidInput, AuthFailed, Upstream, Transport, Malformed
│       │   ├── SunskyTime.java                # "MM/dd/yyyy HH:mm:ss" in a configurable ZoneId
│       │   ├── model/                         # records: ProductSummary, ProductDetail, CategoryNode, PriceFreight,
│       │   │                                  # Country, HotItem, Coupon, Balance, Bill, OrderDraft, OrderStatus, Callback
│       │   └── images/SafeZipReader.java      # entry, size and ratio limits; no path traversal
│       └── test/
│           ├── java/in/luxtronics/sunsky/     # SignerGoldenTest, ResponseParserTest, SafeZipReaderTest, …
│           └── resources/fixtures/            # sanitised recordings (§24.3)
└── app/                            # the Spring Modulith application (roles: api, worker)
    ├── pom.xml
    ├── Dockerfile                  # or spring-boot:build-image; small non-root runtime image
    └── src/
        ├── main/java/in/luxtronics/
        │   ├── LuxtronicsApplication.java     # @SpringBootApplication, @Modulithic(sharedModules = "shared")
        │   ├── shared/             # Money, Ids, IstClock, SunskyClock, problem types, cursors, security helpers (the 8th, shared, module)
        │   │   ├── events/         # cross-module event records, one sub-package per publishing area (§25.6)
        │   │   └── config/         # SecurityConfig, WebConfig (CORS), JobRunr, ShedLock, observability, OpenAPI, flags
        │   ├── supplier/           # MODULE 1 (§9): SunskyGateway, jobs J1–J13/J15, mirror, supplier orders, callbacks
        │   ├── catalog/            # MODULE 2. Areas (sub-packages, each with its own DB schema, D-42):
        │   │   ├── catalog/        #   §7, §11: products, taxonomy, mapping, devices, publication, overrides, compliance docs
        │   │   ├── media/          #   §16
        │   │   ├── search/         #   §15: SearchPort + PostgreSQL adapter (Launch); Meilisearch adapter only if T-08 requires it
        │   │   ├── content/ · seo/ #   pages, guides, redirects, sitemaps
        │   │   └── enrichment/     #   GROWTH (§28, LUX-083): Claude batch jobs, review queue
        │   ├── pricing/            # MODULE 3. Areas: pricing (§12, J14, allowance profiles) and tax (§19)
        │   ├── commerce/           # MODULE 4. Areas: cart, checkout (incl. import request and quote, §13.0a), payment,
        │   │                       #   order (schema `sales`); marketing and review are GROWTH
        │   ├── fulfillment/        # MODULE 5. Areas: fulfillment (receiving, QC, labelling, shipping, returns) and
        │   │                       #   inventory (stock, reservations, ETA engine, pincodes), §13
        │   ├── customer/           # MODULE 6. Areas: customer (guest contact, OTP lookup, consents, data requests;
        │   │                       #   accounts at GROWTH) and notification
        │   └── ops/                # MODULE 7. Areas: admin (staff, roles, TOTP, audit, settings, flags) and reporting
        ├── main/resources/
        │   ├── application.yml                     # shared defaults
        │   ├── application-api.yml · application-worker.yml
        │   ├── application-local.yml · application-staging.yml · application-prod.yml
        │   ├── db/migration/<area>/V<yyyyMMddHHmm>__<area>_<change>.sql   # one folder per area = per DB schema
        │   ├── templates/invoice/ · templates/email/   # Thymeleaf: invoice PDF, transactional emails
        │   └── prompts/enrichment/v1/                  # GROWTH: versioned prompts and JSON schemas (§28)
        └── test/
            ├── java/in/luxtronics/
            │   ├── ModularityTests.java       # ApplicationModules.verify() + Documenter → docs/architecture/
            │   ├── ArchitectureTests.java     # ArchUnit rules, including the area-slice rule (§24.1)
            │   └── <module>/…                 # @ApplicationModuleTest per module, *IT.java with Testcontainers
            └── resources/
                ├── application-test.yml
                └── wiremock/{sunsky,razorpay,shiprocket,msg91}/
```

**Layout inside a module** (example: the `commerce` module with its `order` area)

```text
in/luxtronics/commerce/
├── package-info.java          # @ApplicationModule(displayName = "Commerce", allowedDependencies = {...})
├── CommerceFacade.java        # PUBLIC: the only entry point other MODULES may call
├── OrderSummary.java · ...    # PUBLIC: DTO records used by the facade
├── order/                     # an AREA: its own tables (schema `sales`), its own migrations, never read by other areas
│   ├── domain/                # aggregates, value objects, state machine; no Spring annotations
│   ├── app/                   # use-case services, event listeners, JobRunr jobs
│   ├── persistence/           # Spring Data JDBC repositories, JdbcClient queries (D-36)
│   ├── web/
│   │   ├── store/             # /api/v1/... controllers
│   │   └── admin/             # /admin/api/v1/... controllers (@PreAuthorize by permission)
│   └── config/                # @ConfigurationProperties (lux.commerce.order.*) and area-local beans
├── cart/ · checkout/ · payment/   # the other areas, same inner layout
```

**Area rules (D-42).**
- Areas inside one module talk through that area's small package-private interface, never by reading another area's tables.
- The module's facade is the only thing other modules may call. ArchUnit enforces both (§24.1).
- Keeping the 21 original names as areas preserves every table, schema, job and ticket reference in this plan, while Modulith only has seven boundaries to police.

**The events placement rule.**
- **Event records** (for example `OrderPaid`) live in `shared/events/order/` (one folder per publishing area), not inside the module.
- Their fields are only IDs and simple values (Money, enums, timestamps), never another module's types.
- This keeps two-way event flows legal (order ⇄ fulfillment, catalog ⇄ pricing) while `verify()` still forbids dependency cycles between modules.
- Facade calls must form an acyclic graph between the seven modules, declared in `allowedDependencies`.

### Part 2 §25.5 Infrastructure, tests and docs

```text
infra/
├── docker/
│   ├── compose.yml                 # Launch profile: postgres:18, imgproxy, minio, wiremock, mailpit.
│   │                               # Profiles `valkey` and `meilisearch` exist but are off until adopted (§A4, D-07)
│   ├── compose.observability.yml   # optional local Grafana stack (not needed at Launch: Sentry, logs, uptime checks)
│   └── postgres/init/              # local roles, schemas, extensions
├── terraform/                      # OpenTofu (§22.4)
│   ├── modules/                    # Launch: network, rds (single-AZ + PITR), ecs-service, alb, s3, iam-github-oidc, secrets, cloudflare, vercel
│   │                               # Growth/Scale: observability (tracing), valkey, meilisearch, rds replica and Multi-AZ
│   └── envs/
│       ├── staging/                # main.tf, variables.tf, backend.tf, staging.tfvars (no secrets)
│       └── prod/
├── k6/                             # browse.js, search.js, checkout.js, crawler.js, lib/
└── scripts/
    ├── export-openapi.sh           # refresh packages/api-client/openapi.json
    ├── seed-local.sh               # fixtures + synthetic data into local databases
    ├── sanitize-fixtures.ts        # strips key/signature from Sunsky recordings
    └── build-redirect-map.ts       # old-site crawl → seo.redirect CSV (§17.5)

e2e/
├── playwright.config.ts
├── fixtures/                       # test users, addresses, Razorpay test methods
├── storefront/                     # home, category, product, search, cart, request-quote-pay, checkout-prepaid,
│                                   # track-otp, seo .spec.ts (Growth: checkout-cod, account)
├── admin/                          # login-totp, host-only-admin, publish-rules, pricing-simulator, requests, orders,
│                                   # supplier-order-console, receiving, refunds, roles .spec.ts
└── a11y/                           # axe checks on key templates

docs/
├── newplan.md                      # THIS master plan
├── ARCHITECTURE.md                 # living overview: modules, flows, diagrams
├── API_CONTRACT.md                 # conventions (§26) + link to OpenAPI
├── DATABASE_SCHEMA.md              # schemas, ER diagrams, conventions (§10)
├── TESTING.md                      # §24 in practice: how to run, where fixtures live
├── architecture/                   # C4 diagrams, Modulith-generated module docs
│   └── adr/                        # ADR-NNN-title.md, one per significant decision in §5 (the register is docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md)
├── api/                            # openapi.json per release, webhook payload specs
├── runbooks/                       # §30.4
├── compliance/                     # checklist status, certificate register (metadata only), policy drafts
├── operations/                     # routines, DR drills, on-call
├── design/                         # tokens, page specs, component inventory
├── migration/                      # EXISTING_SITE_AUDIT.md, redirect map, cutover log
├── sunsky/                         # SUNSKY_API_COMPLETE_AUDIT.md, endpoint notes, answers from Sunsky
└── archive/                        # plan.md (superseded), chat transcripts
```

### Part 2 §25.6 Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Java packages | `in.luxtronics.<module>.<area>`. Internal sub-packages: `domain`, `app`, `persistence`, `web.store`, `web.admin`, `config`. | `in.luxtronics.commerce.order.domain` |
| Facades | `<Module>Facade` (one per module, not per area) | `CatalogFacade` |
| Events | Past-tense records in `shared.events.<area>` | `shared.events.order.OrderPaid` |
| Jobs | `<Verb><Noun>Job` | `DeltaSyncJob` |
| Config properties | `lux.<module>.<area>.<name>` (kebab-case); the supplier module has no area level | `lux.supplier.gateway.min-interval=1500ms` |
| REST paths | `/api/v1/<plural-noun>`, kebab-case. JSON in camelCase. | `/api/v1/products/{id}` |
| Admin REST | `/admin/api/v1/<plural-noun>` | `/admin/api/v1/publish-rules` |
| Database | snake_case. One schema per **area** (D-42). Singular table names. | `sales.customer_order` |
| Migrations | `V<yyyyMMddHHmm>__<area>_<change>.sql` | `V202701151030__catalog_add_quality_score.sql` |
| Environment variables | UPPER_SNAKE. `NEXT_PUBLIC_*` only for values safe to publish. | `SUNSKY_API_SECRET` (backend only) |
| Cache tags | `<entity>:<id>` | `product:123` |
| Feature flags | `<area>.<feature>.enabled`. At Launch set by environment config; a database-backed flag UI is Growth (LUX-090). | `checkout.cod.enabled` (Growth) |
| React components | PascalCase, one component per file | `ProductCard.tsx` |
| Tests | `*Test.java` unit, `*IT.java` integration, `*.test.ts` Vitest, `*.spec.ts` Playwright. Test names follow the REQ table (§24.6). | `PricingCalculatorTest` |
| Branches | `feat/`, `fix/`, `chore/` + ticket + slug | `feat/LUX-038-plp-facets` |
| Commits | Conventional Commits with the ticket id | `feat(catalog): publish rules engine (LUX-035)` |

### Part 2 §25.7 Moving the repository from today's state

Today:
- `HEAD` (`e19fe62`) has the committed Next.js 16 app in `frontend/`.
- The working tree deletes it and adds an uncommitted Vite prototype.
- `backend/` is empty.

**Do this once, when nobody else has uncommitted work:**

1. **Save the prototype on its own branch:**
   ```bash
   git switch -c prototype/vite-frontend3
   git add -A frontend
   git commit -m "chore: snapshot Vite prototype (reference only, not for production)"
   git push -u origin prototype/vite-frontend3
   ```
2. **Return to `main`**: `git switch main`. The committed Next.js app is back in `frontend/`.
3. **Restructure on a branch** (LUX-012):
   - `git switch -c chore/LUX-012-monorepo`
   - `git mv frontend apps/storefront`
   - add `pnpm-workspace.yaml`, `turbo.json` and the root `package.json`;
   - `pnpm import` converts `package-lock.json`, then remove the npm lockfile;
   - create `packages/`, `backend/`, `infra/` and `e2e/`;
   - move the docs as in §25.5.
4. **Check:**
   - `pnpm --filter storefront build` passes;
   - the Vercel project's root directory is changed to `apps/storefront`;
   - preview deploys work;
   - `admin.luxtronics.in` is attached to the same Vercel project and the host rule in `proxy.ts` is tested (REQ-45).
5. **Merge, then port the prototype's UI** into `apps/storefront` screen by screen (§27.6), reading it from the prototype branch.
6. **Remove the demo data** (§27.7) before any public deploy.

---

## Part 2 §26. API design

> 💡 **In plain words:** The backend talks to both websites through one well-documented interface. Every endpoint is described in a machine-readable contract, so the websites get type-checked code and mistakes show up during the build instead of in front of customers.

### Part 2 §26.1 Conventions

| Topic | Rule |
|---|---|
| Base paths | `/api/v1` (storefront: public and customer), `/admin/api/v1` (staff), `/webhooks/{provider}` (machines) |
| Format | JSON in UTF-8 with camelCase fields. Lists are wrapped: `{ "items": [...], "nextCursor": "..." }`. |
| Money | `{ "amountPaise": 85900, "currency": "INR", "display": "₹859" }`. Integer paise, so there are no floating-point errors. `display` is formatted on the server with `en-IN` digit grouping. |
| Time | ISO 8601 UTC timestamps (`2027-01-15T04:30:00Z`). Delivery dates are plain `YYYY-MM-DD` dates in IST. |
| Errors | **RFC 9457** `application/problem+json`: `type`, `title`, `status`, `detail`, `instance`. Plus a stable `code` (for example `CART_ITEM_UNAVAILABLE`) and `errors[]` for field validation. |
| Idempotency | An `Idempotency-Key` header is **required** on POSTs that create something: place order, refunds, coupon creation, admin bulk actions. Responses are stored for 24 h. The same key with a different body returns 422. |
| Pagination | Cursor-based (`?cursor=&limit=`, at most 100). Search uses pages, capped by `maxTotalHits` (§15.2). |
| Filtering | Allow-listed query parameters only, never raw filter expressions (§15.4) |
| Versioning | The major version is in the URL. Only additive changes within `v1`. Removals are announced with `Deprecation` and `Sunset` headers at least 90 days ahead. |
| Authentication | - Storefront at Launch: an HttpOnly guest `cart_id` cookie, and a short-lived **lookup session** cookie issued after an OTP check (§20.1). No passwords (D-41). The `SESSION` account cookie is Growth (LUX-086). All state-changing calls carry the CSRF header.<br>- Admin: the staff cookie on `admin.luxtronics.in` only, plus a permission check on every endpoint (`@PreAuthorize`).<br>- Webhooks: provider signatures.<br>- Backend → storefront: HMAC (§27.3). |
| Caching | Public GETs carry `Cache-Control` and `ETag`. Anything personal is `private, no-store`. |
| Rate limits | `429` with `Retry-After`. `RateLimit-*` headers. |
| Tracing | `X-Request-Id` is echoed back. W3C `traceparent` is propagated to logs and traces. |
| Contract | OpenAPI 3.1 from springdoc, exported at build time (§25.1). The live `/v3/api-docs` is off in production. |
| CORS | Origins `https://www.luxtronics.in` and `https://admin.luxtronics.in` (plus staging), with credentials. `/admin/api/v1` accepts only the admin origin. |

### Part 2 §26.2 Storefront endpoints

| Method | Path | Purpose | Auth | Cache |
|---|---|---|---|---|
| GET | `/api/v1/menu` | Mega-menu tree, featured devices | Public | 5 min, `menu` tag |
| GET | `/api/v1/categories/{path}` | Category details, facet configuration, SEO text | Public | Tag `category:{id}` |
| GET | `/api/v1/products/{id}` | Product, variants, price, availability, images, compatibility, legal info, JSON-LD data | Public | Tag `product:{id}` |
| GET | `/api/v1/products/{id}/related` | Related items and accessories | Public | Short |
| GET | `/api/v1/search` | `q`, `category`, `device`, `brand`, `colour`, `priceMin`, `priceMax`, `fulfilment`, `sort`, `page` → hits and facets | Public | 30–60 s |
| GET | `/api/v1/search/suggest` | Autocomplete (products, categories, devices) | Public | 30 s |
| GET | `/api/v1/devices`, `/api/v1/devices/{brand}/{model}` | Device taxonomy and hub data | Public | Tag `device:{id}` |
| POST | `/api/v1/availability/check` | Pincode + lines → ETA range, shipping fee (COD eligibility is added at Growth, LUX-087) | Public | No |
| GET, POST, PATCH, DELETE | `/api/v1/cart`, `/cart/items`, `/cart/items/{id}` | Cart. Guests are identified by an HttpOnly `cart_id` cookie (merged at sign-in once accounts exist, Growth). Stocked and import lines are held separately (§13.0a). | Guest (Growth: or session) | No |
| POST, DELETE | `/api/v1/cart/coupon` | Apply or remove a coupon | Session or guest | No |
| POST | `/api/v1/import-requests` | **Launch.** Submit the import lines of a cart as a request (contact, pincode). **Idempotent.** Creates `sales.import_request`; nothing is charged. | Guest, Turnstile | No |
| GET | `/api/v1/import-requests/{requestNo}` | Status, quote (price, expiry, ETA range). Needs the lookup session. | Lookup session | No |
| POST | `/api/v1/import-requests/{requestNo}/accept` | Accept a live quote: creates the payment link order. Refused for an expired or changed quote (`QUOTE_EXPIRED`). **Idempotent.** | Lookup session | No |
| POST | `/api/v1/checkout/sessions` | Start checkout: freezes the quote (§19.2) | Guest (Growth: or session) | No |
| PATCH | `/api/v1/checkout/sessions/{id}` | Contact, address, delivery option, GSTIN | Same guest session | No |
| POST | `/api/v1/checkout/sessions/{id}/place-order` | **Idempotent.** Creates the order. Returns the Razorpay `order_id` (prepaid). COD confirmation is Growth. | Same guest session | No |
| POST | `/api/v1/payments/razorpay/verify` | Checks the signature sent back by Checkout. The webhook, not this call, is the source of truth (§19.2). | Same guest session | No |
| POST | `/api/v1/lookup/otp/send`, `/lookup/otp/verify` | **Launch.** Order or request lookup by order number plus phone or email: send a one-time code, verify it, receive a lookup session. Single-use codes, 10-minute expiry, at most 3 sends per 15 minutes per contact and per IP (REQ-24). | Turnstile, rate-limited | No |
| GET | `/api/v1/lookup/orders/{orderNo}` | **Launch.** Order and timeline for the verified contact only (no enumeration: the same response for a wrong number). | Lookup session | No |
| POST | `/api/v1/lookup/orders/{orderNo}/cancel` | **Launch.** Cancel before dispatch | Lookup session | No |
| POST | `/api/v1/lookup/orders/{orderNo}/returns` | **Launch.** Return request (photos uploaded through a pre-signed URL) | Lookup session | No |
| GET | `/api/v1/lookup/orders/{orderNo}/invoices/{invoiceNo}` | **Launch.** Redirects to a short-lived signed PDF link | Lookup session | No |
| POST | `/api/v1/privacy-requests` | **Launch.** Access or erasure request; needs a fresh OTP; starts the statutory timer (§20.5) | Turnstile + OTP | No |
| GET | `/api/v1/orders`, `/api/v1/orders/{orderNo}` and the cancel, returns and invoices paths below it | **Growth (LUX-086).** The signed-in customer's orders | Session | No |
| POST | `/api/v1/auth/otp/send`, `/auth/otp/verify`, `/auth/login`, `/auth/google`, `/auth/logout` | **Growth.** Sign-in | Public, rate-limited | No |
| GET, PATCH | `/api/v1/me`, `/me/addresses`, `/me/devices`, `/me/wishlist`, `/me/preferences` | **Growth.** Account | Session | No |
| POST | `/api/v1/me/data-requests` | **Growth.** The signed-in form of the privacy request | Session | No |
| POST | `/api/v1/alerts` | Back-in-stock or price-drop alert (with consent). **Growth.** | Guest | No |
| POST | `/api/v1/contact` | Contact and B2B enquiry | Turnstile | No |
| GET | `/api/v1/content/home`, `/api/v1/content/pages/{slug}`, `/api/v1/content/guides/{slug}` | CMS content | Public | Tag `content:{slug}` |
| GET | `/api/v1/health` | Liveness and readiness (no internals exposed) | Public | No |

### Part 2 §26.3 Admin endpoints (grouped)

All of these sit under `/admin/api/v1`, with one permission per action (§18.2):

| Group | Endpoints |
|---|---|
| Overview | `dashboard`, `me` (roles → permissions for the UI) |
| Supplier mirror and sync | - `mirror`, `mirror/{itemNo}`, `mirror/{itemNo}/refresh`<br>- `sync/cursors`, `sync/lanes`, `sync/jobs`, `sync/dead-letters/{id}/replay`, `sync/api-calls` |
| Catalogue | - `products`, `products/{id}`, `products/{id}/publication`, `products/{id}/overrides`<br>- `categories`, `mappings`, `devices`, `attributes`, `compliance-docs`<br>- `compliance/census`, `compliance/census/{id}/decision` (T-20, §21.6) |
| Publishing | `publish-rules`, `publish-rules/{id}/preview`, `publish-rules/{id}/approve`, `stages` |
| Enrichment (Growth, LUX-083) | `enrichment/batches`, `enrichment/suggestions`, `enrichment/suggestions/{id}/decision` |
| Pricing | `pricing/profiles`, `pricing/fx`, `pricing/duties`, `pricing/simulate`, `pricing/guardrails`, `pricing/locks` |
| Media and search | `media/queue`, `media/assets`, `media/{productId}/refetch`, `search/synonyms`, `search/queries`, `search/reindex` |
| Requests and orders | - `import-requests`, `import-requests/{id}`, `import-requests/{id}/quote` (staff re-quote), `import-requests/{id}/approve-quote`, `import-requests/{id}/decline`<br>- `orders`, `orders/{orderNo}`, `orders/{orderNo}/cancel`, `orders/{orderNo}/notes`<br>- `fraud/hits`, `fraud/hits/{id}/decision`, `fraud/orders/{orderNo}/evidence-pack` (§19.2a) |
| Supplier ordering and fulfilment | - **Launch (manual, D-40):** `supplier-orders/lists` (the daily list), `supplier-orders/lists/{id}/approve`, `supplier-orders/lists/{id}/record-number` (the number typed in after ordering on Sunsky's website), `supplier-orders/{id}/status-check` (read-only status call)<br>- **Growth (LUX-084), absent from the Launch build:** `supplier-orders/batches/{id}/submit` (the API `createOrder` path, §9.10)<br>- `inventory`, `inventory/adjustments`, `receipts`, `receiving/{id}/qc`, `receiving/{id}/labels`<br>- `shipments`, `shipments/{id}/ndr-action`<br>- `returns`, `returns/{id}/decision` |
| Money | `refunds`, `refunds/{id}/approve`, `settlements`, `invoices`, `credit-notes`, `supplier-funding/topups` (§19.2b) |
| Customers | `customers`, `customers/{id}` (masked by role), `data-requests`, `data-requests/{id}/complete` |
| Content and marketing | `content/pages`, `content/home`, `guides`, `coupons`, `promotions`, `feeds`, `seo/redirects` (bulk import) |
| Reports | `reports/sales`, `reports/margin`, `reports/gstr1?period=`, `reports/supplier-spend`, `reports/rto`, `exports/{id}` |
| Settings | `settings/users`, `settings/roles`, `settings/flags`, `settings/integrations`, `settings/business-profile`, `settings/templates`, `audit` |

### Part 2 §26.4 Webhooks and internal calls

| Endpoint | Caller | Verification | Processing |
|---|---|---|---|
| `POST /webhooks/razorpay` | Razorpay | HMAC-SHA256 of the raw body (`X-Razorpay-Signature`) | Inbox table → idempotent handlers (§19.2). Handles payment-link events too; a payment that arrives after the quote expired is refunded, not fulfilled (REQ-20). |
| `POST /webhooks/shiprocket` | Shiprocket | Shared-secret header, plus the provider's IP list where published | Status updates → `ShipmentStatusChanged` |
| `POST /webhooks/sunsky` | Sunsky | **None available (unsigned)**: treated only as a hint | Re-fetch the order status through the API before acting (§9.9) |
| `POST /webhooks/whatsapp` | WhatsApp BSP | BSP signature | **Growth (LUX-089).** Delivery receipts, opt-outs ("STOP") → consent change |
| `POST /webhooks/msg91` | MSG91 | Shared secret | Delivery reports |
| `POST https://www.luxtronics.in/api/revalidate` | Our backend | HMAC with a timestamp (§27.3) | `revalidateTag` |

### Part 2 §26.5 Example payloads

**Product (abridged)**: `GET /api/v1/products/123456`

```json
{
  "id": 123456,
  "slug": "magsafe-silicone-case-iphone-15-pro",
  "title": "MagSafe-compatible Silicone Case for iPhone 15 Pro",
  "highlights": ["Built-in magnets", "Microfibre lining", "Raised camera lip"],
  "category": { "id": 1204, "path": ["Cases and Protection", "Phone Cases", "Silicone Cases"] },
  "devices": [{ "id": "apple-iphone-15-pro", "name": "iPhone 15 Pro" }],
  "variants": [
    {
      "sku": "LX-S-123456-BLK",
      "options": { "colour": "Black" },
      "price": { "amountPaise": 85900, "currency": "INR", "display": "₹859" },
      "availability": { "status": "IMPORT_ON_ORDER", "action": "REQUEST_QUOTE", "etaFrom": "2027-01-27", "etaTo": "2027-02-04", "cod": false },
      "images": [{ "alt": "Silicone case, black, view 1", "srcset": { "240": "https://img.luxtronics.in/…", "800": "https://img.luxtronics.in/…" } }]
    }
  ],
  "legal": { "importer": "Luxtronics …, Noida, UP", "countryOfOrigin": "China", "mrpInclusiveOfTaxes": true, "customerCare": "…" },
  "seo": { "indexable": true, "canonical": "https://www.luxtronics.in/p/magsafe-silicone-case-iphone-15-pro-123456" }
}
```

**Error**: `POST /api/v1/checkout/sessions/{id}/place-order`

```json
{
  "type": "https://www.luxtronics.in/problems/item-unavailable",
  "title": "An item is no longer available",
  "status": 409,
  "code": "CART_ITEM_UNAVAILABLE",
  "detail": "The Blue variant sold out at our supplier. It has been removed; your total is updated.",
  "instance": "/api/v1/checkout/sessions/9f2c…/place-order",
  "errors": [{ "field": "lines[1]", "code": "UNAVAILABLE" }]
}
```

**Import request (Launch)**: `POST /api/v1/import-requests`, then `GET /api/v1/import-requests/{requestNo}`

```json
{
  "requestNo": "RQ-2027-000123",
  "status": "QUOTED",
  "lines": [{ "sku": "LX-S-123456-BLK", "qty": 2, "unitPrice": { "amountPaise": 85900, "currency": "INR", "display": "₹859" } }],
  "total": { "amountPaise": 171800, "currency": "INR", "display": "₹1,718" },
  "quote": { "validUntil": "2027-01-16T04:30:00Z", "autoSent": true },
  "eta": { "etaFrom": "2027-01-27", "etaTo": "2027-02-04" },
  "notice": "Nothing is charged until you pay. The price is held until the time shown.",
  "payUrl": "https://www.luxtronics.in/request/RQ-2027-000123?pay=1"
}
```

An expired quote returns `409` with `code: QUOTE_EXPIRED` and a link to ask for a fresh quote. Staff-reviewed requests return `status: IN_REVIEW` and no `payUrl`.

---

## Part 2 §27. Frontend architecture

> 💡 **In plain words:** The shop's pages are built on the server and stored ready-made close to customers, so they open fast and Google can read them. Only the interactive parts run in the browser: adding to the cart, choosing a colour, checking delivery to a pincode.
>
> When a price or product changes, the backend tells the website to rebuild just that page.

**Before writing Next.js code, read the version-matched docs in `node_modules/next/dist/docs/`.** Next.js 16 changed several APIs:
- `proxy.ts` replaces `middleware.ts`;
- Cache Components and `"use cache"`;
- `revalidateTag` now needs a cache-life profile.

The existing `AGENTS.md` rule stays.

### Part 2 §27.1 Rendering by route

| Route | How it is rendered | Cache tag | Refreshed when |
|---|---|---|---|
| Home | Cached components (`"use cache"`) with Suspense holes for personal bits | `home`, `menu` | CMS publish, menu change |
| Category `/c/...` | Cached shell and SEO text. The product grid comes from search, cached briefly per filter combination. | `category:{id}` | Category or mapping change. Grid TTL 60 s. |
| Product `/p/...` | Cached page per product. Pincode ETA and cart are client islands. | `product:{id}` | `ProductUpdated`, `PriceChanged`, `AvailabilityChanged`, `ProductUnpublished` |
| Device hubs `/d/...` | Cached | `device:{id}` | Compatibility changes |
| Search `/search` | Rendered per request (`noindex`) | — | — |
| Cart, import request, checkout, order lookup (`/track`), admin | Rendered per request, private, never cached. Account pages exist only at Growth. | — | — |
| Guides and info pages | Cached for a long time | `content:{slug}` | CMS publish |
| Sitemaps | Streamed from R2 | — | Hourly regeneration (§17.3) |

**Next.js 16 specifics:**
- `cacheComponents: true` in `next.config.ts`.
- Data functions in `lib/api.ts` use `"use cache"` with `cacheTag(...)` and `cacheLife(...)`.
- Custom profiles are defined in `next.config.ts`:

  | Profile | Revalidate | Expire |
  |---|---|---|
  | `product` | 1 h | 1 day |
  | `category` | 15 min | 1 day |
  | `content` | 1 day | 7 days |

  Webhook revalidation is the main path. These timers are the safety net.
- Calls to `cookies()`, `headers()` or `searchParams` sit inside `<Suspense>` boundaries, so the static shell still streams instantly.
- The busiest products' pages are generated at build time (the top 1,000 from `generateStaticParams`). The rest are built on first request, then cached.

### Part 2 §27.2 Data fetching and state

- **Server components** call the backend through `@lux/api-client` (typed from OpenAPI).
  - Vercel's Mumbai region talks to AWS Mumbai, so latency is a few milliseconds.
  - Personal server-side pages (request status, order lookup) forward the lookup-session cookie (`lib/session.ts`). The domain-wide `SESSION` account cookie is Growth.
- **Client islands** use TanStack Query: cart, pincode check, search suggestions, wishlist toggles. Mutations are optimistic where safe and roll back on error.
- **The URL is the state** for listings: filters, sort and page live in query parameters. They are shareable and follow the crawl rules in §17.1.
- **Forms** use React Hook Form with Zod schemas from `@lux/utils`. The backend's Bean Validation stays the authority, and its problem `errors[]` map back onto form fields.
- **No global store library.** A small context for the cart count and theme is enough.

### Part 2 §27.3 Caching and revalidation

1. **Collect.** A small publisher in the backend's `seo` module listens to:
   - `ProductPublished`, `ProductUpdated`, `ProductUnpublished`, `ProductRetired`;
   - `PriceChanged`, `AvailabilityChanged`;
   - `CategoryChanged`, `ContentPublished`.

   It collects the affected tags (`product:123`, `category:45`, `device:apple-iphone-15-pro`, `home`).
2. **Send.** Every 2 seconds it POSTs up to 500 tags to `https://www.luxtronics.in/api/revalidate`.
   - The body is `{ "tags": [...] }`.
   - Headers: `X-Lux-Timestamp`, and `X-Lux-Signature` = HMAC-SHA256 of `timestamp + "." + body`, keyed with `REVALIDATE_HMAC_SECRET`.
3. **Apply.** The route handler checks the signature in constant time, rejects requests more than 5 minutes old, and calls `revalidateTag(tag, "max")` for each tag. The next visitor gets fresh content while the stale page is served once (stale-while-revalidate).
4. **Fallbacks.**
   - Failed calls are retried with backoff and alert after 10 minutes.
   - The `cacheLife` timers make sure no page stays stale for longer than its profile.
5. **What "a price change" means, and what the one-minute rule covers (REQ-12, LUX-040).**
   - A **price change** is a change in the *final customer price in paise* of a published variant, as computed by the pricing engine. A change to an input that leaves the final price unchanged (a supplier "touch", a rounding that lands on the same paisa) emits **no** `PriceChanged` event and no tag.
   - **Internal changes (REQ-12, 1 minute):** a staff price override, a margin or rule change, the daily FX update (J14), a duty or tax table change. The clock starts when the change is committed. The budget is: pricing recomputes and emits `PriceChanged` (target under 10 s), the dispatcher sends within 2 s (above), and the product page serves the new price on the **first request made 60 s after the commit**. Price tags use immediate expiry, not stale-while-revalidate, so that the first request after the dispatcher call fetches the fresh price; whether the framework's immediate-expiry option behaves so is **[Assumption]** and is checked in the LUX-040 test. If it does not, the criterion becomes "the second request" and REQ-12 is re-worded, not silently relaxed. Category and search listings show the new price within 2 minutes (60 s grid TTL plus one dispatch).
   - **Volume.** The Launch ceiling is about 3,000 products. A catalogue-wide change such as an FX update is 3,000 tags, which is 6 batches of 500 every 2 s, about 12 s of dispatch [Calc]. The pricing recompute time for 3,000 variants is unmeasured; LUX-040 measures it with 3,000 seeded products.
   - **Supplier-originated changes (REQ-55, no 1-minute promise):** they depend on the sync (§9.6). Under the S-34 default the delta job may miss them; the import-line product page shows the price as indicative, and every quote re-prices live (§13.0a, §9.6). If S-34 is answered "yes", a `price_hash` change found by delta (15-minute cycle) is on the page within 15 minutes plus 60 s.
   - **At checkout and in the cart** the price is always recomputed on the server (next item), so a stale page can never be charged.
6. **Prices are always recomputed on the server at checkout.** A stale page price can never be charged. If the price moved, the cart says so plainly before payment (no drip pricing).

### Part 2 §27.4 Interactive islands

| Island | Behaviour |
|---|---|
| `AddToCart` | Optimistic count update. Shows the honest delivery estimate for the chosen pincode. |
| `VariantPicker` | Updates `?v=` without a full reload. Unavailable options are disabled, not hidden. |
| `PincodeCheck` | Saves the pincode in a cookie. Calls `/availability/check`. Shows the ETA range (and COD eligibility once COD exists, Growth). |
| `RequestQuote` | Launch. Submits the import lines as a request, polls the status gently, shows the quote with a live expiry countdown and the line "Nothing is charged until you pay". Never shows a pay button for an expired or changed quote (REQ-18). |
| `OtpLookup` | Launch. Order number plus phone or email, then a one-time code. Shows the same message for a wrong number, so orders cannot be enumerated (REQ-24). |
| `Gallery` | Swipe and zoom, with keyboard support. Only the first image loads eagerly. |
| `SearchBox` | Debounced suggestions (150 ms), recent searches kept on the device |
| `FacetPanel` | Updates the URL. On mobile it opens as a drawer. |
| `PaymentStep` | Loads Razorpay `checkout.js` only on this step. Confirmation goes to the backend (§19.2). |
| `ConsentBanner` | Choices are stored and sent to Consent Mode v2. Analytics stays off until accepted. |

### Part 2 §27.5 Images, styling, theme, language and currency

- **Images.** The backend sends **pre-signed imgproxy URLs** for each preset width. The storefront never holds the signing key.
  - A custom `next/image` loader picks the nearest preset.
  - `sizes` is set per layout.
  - The LCP image is preloaded. The rest are lazy-loaded.
- **Styling.** Tailwind 4 with CSS-first `@theme` tokens from `@lux/config/tailwind`.
  - The demo's light look (§14.3) is the default. Its tokens (`--color-brand-*`, `--color-neutral-*`, `lime`, `ember`) move over unchanged.
  - If a dark theme is added (C-22), the choice is stored in a cookie so the page never flashes the wrong one, and `prefers-color-scheme` is respected.
- **Fonts.** Bricolage Grotesque for headings and Inter for text, as in the demo. The demo loads them from Google Fonts. The storefront self-hosts both through `next/font`, so there is no layout shift and no third-party request.
- **Language.** English at launch. The dictionaries are set up so Hindi can be added. Numbers use `en-IN` grouping (₹1,00,000).
- **Currency.** **Customers are always charged in INR.** The demo has no switcher. If the client wants one, it is a *display-only* approximation, clearly labelled "approx.", using the daily FX rate [Open: C-10].

### Part 2 §27.6 The existing demo and how it is ported

> 💡 **In plain words:** `frontend/` already holds a working demo of the shop: the pages, the look and the whole shopping journey from home page to order confirmation, all running on fake data. We keep it as the **design and behaviour reference**. The real storefront is built in Next.js (so Google can read every page), and each demo screen is moved over one at a time, with real data from the backend replacing the fake data.

#### 27.6.1 What the demo contains [Confirmed by reading `frontend/`]

| Area | What is there |
|---|---|
| **Stack** | Vite 6, React 19, Tailwind CSS 4 and TypeScript. No other runtime dependencies. A small hand-written router (`router/Router.tsx`) with routes and a `useSearchParams` hook. Package name `luxtronics-frontend3`. No tests and no lint setup. `npm run build` runs `tsc -b && vite build`. |
| **Look** | Light, warm off-white pages. Violet brand colour, lime and ember accents. Bricolage Grotesque and Inter fonts (§14.3). Icons are Feather-style SVGs in `components/icons.tsx`. A dark announcement strip sits above the header. |
| **Routes in use** | `/`, `/category/:slug`, `/search`, `/products/:slug`, `/cart`, `/checkout`, `/order-confirmed/:id`, `/account`, `/login`, `/register`, `/wishlist`, `/orders`, `/orders/:id`, `/contact`, `/about`, `/help`, `/privacy`, `/terms`, and a "Page not found" screen |
| **Header and footer** | Announcement strip ("Free shipping over ₹999", "Cash on delivery across India" (only once COD is live, Growth; not shown at Launch), "7-day replacement", Track order, Bulk purchase, Help). Logo, a **"Deliver to" pincode button**, search with a suggestions dropdown (waits a moment after typing), wishlist, bag and account. A category bar: All products, Rugged Phones, Audio Devices, Smart Wearables, Charging Gear, Today's deals, Bulk orders. A mobile menu. A footer with shop, account and company links. |
| **Home page** | A hero banner with slides, a "Today's deals" block, and carousels: Best Sellers, New Arrivals, Trending Now, Recommended for You and Recently Viewed. |
| **Listing pages** | Category and search pages with filters (brand, price presets, rating, in-stock only), sorting, numbered pages, loading skeletons, and empty and error states. Filter, sort and page live in the URL. |
| **Product page** | Image gallery, title, brand, price with MRP and discount, variant picker with colour swatches, delivery estimate with the pincode check, Cash on Delivery note, highlights and features, a specifications table, manufacturer and importer details, "Frequently bought together" with a bundle total, related and similar products, a **comparison table**, **customer questions and answers**, and reviews with a review form. |
| **Cart and checkout** | A slide-out bag, a cart page, and a one-page checkout: address form, then a choice of UPI, card, net banking or Cash on Delivery. Shipping is ₹0 from ₹999 and ₹79 below that. The order is **simulated**: `placeSimulatedOrder` saves it in the browser and every order carries `isFrontendSimulation: true`. |
| **Account** | A demo sign-in (any name and email), saved addresses, order list and order detail, and a wishlist. |
| **Other** | A bulk-quote request form (modal). Recently viewed items. Toast messages. All of it is kept in the browser's `localStorage` (key `luxtronics_store_v2`). |
| **Data layer** | `services/productRepository.ts` defines a `ProductRepository` interface (`queryProducts`, `getProductBySlug`, related and similar products, comparable products, categories, brands, deals, hero slides). `MockProductRepository` implements it on `mocks/products.ts`: **14 products**, 4 categories and 6 brands (8849, Ulefone, Doogee, HOTWAV, Luxtronics Audio and Apple). The file's own comment says production swaps in an `HttpProductRepository` that calls Spring Boot and Meilisearch, which is exactly the plan. |
| **Types** | `types/product.ts` and `types/commerce.ts` define `Product`, `ProductVariant`, `CartItem`, `Order` and others. `Product.supplierProductId` is already documented as "Maps to Sunsky `itemNo`". |
| **Unused code** | Seven large page files are not imported anywhere: `HomeMarketplace`, `Product8849TankX`, `ProductAuraStudioHeadphones`, `CategoryRuggedPhones`, `Bag`, `Checkout` and `OrderConfirmed`. They total about 7,500 lines and look like earlier exports from a design tool. |
| **Assets** | Nine product photos (about 3.9 MB) in `public/images/`, with hash-like file names. A `dist/` build output. |

**What the demo does not have:** a theme toggle, a currency switcher, a language selector, a mega menu, server rendering, SEO tags, real payments or any backend call. (The older committed app had a theme toggle and a currency switcher, which is why they appeared in earlier drafts of this plan.)

#### 27.6.2 Porting table

| Demo element | Target in `apps/storefront` | Notes |
|---|---|---|
| `Layout`, `SiteHeader`, `SiteFooter` | `components/layout/*` | Server components. Search, pincode, bag and wishlist stay as small client islands. |
| Category bar (4 fixed categories) | Menu from `/api/v1/menu` (§14.1) | The demo's four categories are demo data. The real categories come from `catalog.store_category` (§11.3). |
| `ProductSearch` | Search island calling `/api/v1/search/suggest` | The delay-after-typing behaviour carries over. Add keyboard support and the results page link. |
| `HomePage` | `app/page.tsx` plus the `content.home_layout` blocks | Hero slides and carousels become admin-managed blocks (§18). **The "% claimed" deal bars are removed** (§27.6.3). |
| `ProductCarousel` | `components/listing/Carousel` | CSS scroll-snap with arrow buttons. No autoplay. |
| `CatalogPage`, `ProductFilters`, `ProductGrid`, `ProductCard` | `app/c/[...path]/page.tsx`, `app/search/page.tsx` and `components/listing/*` | Filters, sort and page already live in the URL, which is what we want. Facet counts come from Meilisearch. Facet pages are `noindex` (§17.1). |
| `ProductDetailPage`, `ProductDetail`, `ProductGallery` | `app/p/[slug]/page.tsx` plus `components/product/*` | Real data, the Legal Metrology box, an honest ETA, and signed imgproxy images. |
| `ProductComparison`, "Frequently bought together", related and similar | Same components, fed by `/api/v1/products/{id}/related` | Rules first (same device, same category), not random picks (§14.2). |
| `ProductReviews` and Q&A | Growth (LUX-068, `review` area) | **Hidden until real verified reviews exist** (D-27). |
| `CartPage` and the bag drawer | Cart island on the server cart API (§26) | Server-side cart, totals and availability checks. |
| `CheckoutPage` | `app/checkout/page.tsx` | One page. Razorpay hosted checkout. **COD is Growth (LUX-087) and is then shown only when every line is stocked** (§13.8). |
| `OrderConfirmedPage`, `OrdersPage`, `OrderDetailPage` | `app/orders/*`, `app/track/*` | Real order numbers, tracking and invoices. |
| `AccountPages`, `AuthPages` | `app/account/*` | Phone or email OTP sign-in, not the demo's fake sign-in (§20.1). |
| `InfoPages` | CMS pages (`content.page`) | Terms, privacy, help, about and contact come from the policy pack (§21). |
| Bulk-quote modal | `POST /api/v1/contact` (B2B enquiry), with Turnstile | Matches the endpoint in §26. |
| `StoreContext` (cart, wishlist, recently viewed, user, orders in `localStorage`) | Server-side cart and session. Wishlist and recently viewed stay client-side and sync after sign-in. | The demo's persisted orders and reviews are deleted. |
| `ProductRepository` and `MockProductRepository` | `packages/api-client` (generated from OpenAPI) | The interface is the seam: the real client implements it, and the mock is deleted. |
| `router/Router.tsx` | Next.js App Router | The URL map in §14.1. Demo paths such as `/products/:slug` and `/category/:slug` get 301s to the final URLs (§17.5). |
| `types/*` | Generated DTOs | Mapping table in §27.6.4. |
| `index.css` tokens | `styles/globals.css` | Moved over unchanged (§27.5). |

#### 27.6.3 What must change before production

| In the demo | Why it must change | Plan reference |
|---|---|---|
| Deal bars such as "72% claimed" and an urgent red state | Invented scarcity is a banned dark pattern | D-27, §21 row 10 |
| MRP and "15% off" labels on every product | An MRP is shown only when a real label MRP exists. A crossed-out invented price is misleading. | §12.6 |
| Reviews, star ratings, review counts and Q&A in the mock data | Only real, verified reviews are allowed | D-27, Growth (LUX-068) |
| `stockQuantity` and `low_stock` | Sunsky gives no stock quantities. Availability comes from the policy and the ETA engine. | §13.2, F22 |
| Hard-coded `deliveryEstimate` text | Delivery promises come from the ETA engine, per line and per pincode | §13.3 |
| COD offered for every order | No COD at Launch; at Growth it is for fully stocked orders only | §13.8 |
| Prices as plain rupee numbers | Money is stored and sent as integer paise | D-14 |
| Third-party brands in `MOCK_BRANDS` (Apple, Ulefone, Doogee, HOTWAV, 8849) | Brand and trademark rules, and the own-catalogue route for the rugged phones | C-07, R-11, §11.7 |
| Fake sign-in and orders saved in the browser | Real OTP sign-in and real orders | §20.1 |
| About 7,500 lines of unused page files | Dead code with hard-coded content | §27.7 |
| Google Fonts loaded from the browser | Privacy and speed: self-host | §27.5 |
| No tests, no lint | The Definition of Done requires them | §24.5 |
| The page title "Luxtronics — UI Preview" | Real page titles, descriptions and structured data per page | §17.2 |

#### 27.6.4 Mapping the demo's `Product` to the real model

| Demo field | Real field |
|---|---|
| `id`, `slug` | `catalog.product.id`, `slug` |
| `supplierProductId` | `catalog.variant.supplier_item_no` (the lead variant) |
| `sku` | `catalog.variant.sku` (`LX-` + `itemNo`) |
| `title`, `shortTitle` | `catalog.product.title` (the cleaned title, §11.5) |
| `brand` | `catalog.product.brand`, shown only when authorised (C-07) |
| `categorySlug`, `categoryName` | `catalog.store_category` |
| `description`, `highlights`, `features` | `description_html` (sanitised), `highlights[]` |
| `specifications` | `catalog.product.specs`, grouped by `group` |
| `images[]` | `media.product_asset`, with signed imgproxy URLs |
| `variants[]` (`label`, `sku`, `swatchHex`, `stockStatus`) | `catalog.variant` (`option_name`, `option_value`, `colour_family`, `availability`). The swatch colour is derived from `colour_family`. |
| `sellingPrice`, `mrpPrice`, `discountPercent` | `pricing.variant_price.selling_price_paise` and `mrp_paise` (only when real). No invented discount. |
| `supplierPriceUsd` | Never sent to the browser. It is internal to pricing (§12). |
| `stockStatus`, `stockQuantity`, `deliveryEstimate` | `availability` and the ETA from `POST /api/v1/availability/check` |
| `rating`, `reviewCount`, `qna` | Hidden until Growth reviews (LUX-068) exist |
| `manufacturer` (importer, country of origin, warranty, model number) | The Legal Metrology fields (§14.2, §21 row 8) |
| `relatedIds`, `frequentlyBoughtWithIds`, `comparableIds` | Rules computed by the backend (§14.2) |
| `badge`, `isBestSeller`, `isNewArrival`, `isTrending`, `isFeatured` | Computed from sales and merchandising signals (§29), not typed in by hand |

**Method.** Port one screen at a time. Compare it side by side with the demo, add a Playwright test, then remove the demo's version of that screen. The demo stays untouched in git (on its own branch, §25.7) until every screen is ported.

### Part 2 §27.7 Clean-up before the site goes public

- **Delete demo content:**
  - **from the Vite demo:** `MOCK_PRODUCTS`, `MOCK_DEALS`, `MOCK_HERO_SLIDES`, `data/homeData.ts`, the nine photos in `public/images/`, the seven unused page files (§27.6.1), and the simulated orders, reviews and sign-in in `StoreContext`;
  - **from the older committed app, if anything is taken from it:** `ALL_DEMO_PRODUCTS` and the demo images under `public/images/products/`;
  - **all demo reviews, hard-coded ratings and "claimed" bars.** Fake reviews and invented scarcity are not allowed (§21, rows 10 and 24).
- Remove the scaffold leftovers (`next.svg`, `vercel.svg`, `globe.svg` and similar) from the older app.
- Replace the older app's "quotation bag" with the real cart (the demo already has a full cart and checkout flow, §27.6). Keep "Enquire on WhatsApp" on product pages for bulk and B2B enquiries, next to the demo's bulk-quote form.
- Map every committed route to the new URL map, or give it a 301:
  - `/[slug]` and `/products/{slug}` → `/p/...`
  - `/connect/{platform}` → `/marketplaces/{channel}`
  - `/shop` → `/c/...`
- Make sure previews and staging send `noindex` (§17.1).

### Part 2 §27.8 Admin route-group specifics

- **Served only on `admin.luxtronics.in`** (D-10): the `(admin)` route group is part of the storefront app, and `proxy.ts` answers 404 for it on any other host. Behind Cloudflare Access and TOTP (§20.2).
- **Rendered in the browser** (no SEO needed). Admin routes are `dynamic`, never prerendered, `noindex`, and not in any sitemap.
- **Data:** TanStack Query and TanStack Table, with server-side cursor pagination. Long tables are virtualised.
- **The interface follows permissions** from `/admin/api/v1/me`. The server enforces them again.
- **Destructive or bulk actions** always show:
  - a preview of how many items are affected;
  - a confirmation, with a second approver where §18.2 requires one.
- **Queue screens have keyboard shortcuts:** `j`/`k` to move, `a` to approve, `r` to reject.
- shadcn/ui components, using the same design tokens as the storefront.
- **Launch screens that must work without the API console:** import-request review queue, manual supplier-order list with number recording, receiving and labelling, refund approval, compliance census review. Each is covered by REQ rows in §24.6.

---

## Part 2 §28. AI-assisted enrichment (Growth scope, LUX-083; not a launch requirement)

> **Scope (D-38).** At Launch the 500–3,000 products are curated by hand, and the minutes per product are measured first (T-21, LUX-081). This section is built only after Launch, and only if the 200-product evaluation in §28.4 passes. Nothing in the Launch gates depends on it. The cost lines below are Estimates and are not in the launch budget.

> 💡 **In plain words:** Supplier titles and descriptions are often clumsy machine English ("Para iPhone 15 Pro Case TPU Shockproof Cover 2024 New"). We use Claude, Anthropic's AI model, to rewrite them into clear, honest product text and to pull out structured details such as material, wattage and cable length.
>
> **People approve the results before anything goes live.** The AI is never allowed to invent facts. It works overnight in cheap bulk batches, and it only ever sees product data, never customer data.

### Part 2 §28.1 What it does

| Task | Input | Output | Reviewed? |
|---|---|---|---|
| Title clean-up | Supplier title, category, attributes, compatible devices | A title of at most 80 characters in our style ("{Product type} for {Device} – {Key feature}, {Colour}") | Yes, sampled in bulk |
| Highlights | Title, description, attributes | 3–5 factual bullets | Yes |
| Description | Supplier description (sanitised text), attributes | 120–250 words of plain Indian English, with no claims beyond the source | Yes |
| Attribute extraction | All of the above | JSON: material, connector, wattage, capacity (mAh), length, water rating, compatible models… | Validated automatically, then sampled |
| Category mapping suggestions | Supplier category path + sample titles | Store category id + confidence + reason | **Always** (§11) |
| Alt text | Title, colour, image position | Short alt text | Automatic |

### Part 2 §28.2 How it runs

- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), through the **Anthropic Java SDK** (`com.anthropic:anthropic-java`, client `AnthropicOkHttpClient`).
- **Batching:** the **Message Batches API** (`com.anthropic.models.messages.batches`), which costs **50% less** than normal calls and returns results within 24 hours (usually much sooner).
  - Each request has a `custom_id` of the form `enrich-{productId}-{promptVersion}`.
  - A JobRunr job creates batches from the priority queue, polls until they finish, then stores the results.
- **Structured output** through `output_config.format` with a JSON schema, so every answer parses. The schema is versioned with the prompt in `resources/prompts/enrichment/v{n}/`.
- **Effort:** `output_config.effort` is set explicitly (start at `low`, raise only if the evaluation in §28.4 shows a gain). Opus 5.5 always thinks adaptively, and effort controls how much.
- **Prompt caching:** the long shared part (style guide, rules, glossary, examples) comes first and is marked cacheable. Only the product data changes per request.
- **Order of work:** the published launch catalogue first, then by the publish priority (§7.4). A product is re-run only when its supplier text changes materially (the field-group hash, §9.7) or a new prompt version is approved.
- **Credentials:** `ANTHROPIC_API_KEY` lives in AWS Secrets Manager. It is used by the `worker` role only and never reaches a frontend.

### Part 2 §28.3 Guardrails

1. **The prompt allows only the facts in the input.** Uncertain values are output as `null` with a `needsHuman` flag. Certifications, warranties, brand names and specifications must never be invented.
2. **Fact guard after generation.** Every number with a unit in the output (W, mAh, mm, m, V, Hz, IP rating) must also appear in the source text or attributes. Otherwise the suggestion is flagged.
3. **Banned claims list:** "best", "No.1", "military grade", "FDA", "certified", "original", "genuine Apple" and so on. Trademark wording follows §21 (row 17): "compatible with", no logos.
4. **Schema and length checks.** Anything that fails goes to human review, never to the store.
5. **Refusals.** The Batches API doesn't offer automatic model fallback. A result with `stop_reason: "refusal"` is marked **needs human review**. A `max_tokens` stop is retried once with a higher limit.
6. **No personal data in any prompt.** Customer reviews and questions are not sent to the model.
7. **Every suggestion is logged** with the model, prompt version, token usage and cost, so results can be audited and repeated.

### Part 2 §28.4 Review workflow

- The admin enrichment queue (§18.1) shows the original and the suggestion side by side, with the flags highlighted.
- Reviewers can **approve**, **edit then approve**, or **reject with a reason**. Rejection reasons feed back into the prompt.
- **Bulk approval by sampling.** For one category and prompt version, review a random 5% sample (at least 20 items). If **95% or more** are accepted, the rest of that batch can be approved in one action. Otherwise everything goes to individual review.
- **Approved text** is stored as a catalogue override, so later supplier syncs never overwrite it. If the supplier text changes, the product is flagged for re-enrichment.
- **First evaluation before any scale.** Run about **200 products** across 10 categories and measure the acceptance rate, edit distance, flags and cost per item. This sets the effort level and the sampling thresholds.

### Part 2 §28.5 Cost [Estimate: verify against current pricing]

Assume per product:
- about 1,000 product-specific input tokens;
- a cached shared prefix of about 3,000 tokens;
- about 600 output tokens.

On Opus 5.5 batch pricing (half of $4 per million input tokens and $20 per million output tokens):

| | Tokens | Cost per product |
|---|---|---|
| Product-specific input | 1,000 × $2/M | ≈ $0.0020 |
| Cached prefix read | 3,000 × about $0.10/M | ≈ $0.0003 |
| Output | 600 × $10/M | ≈ $0.0060 |
| **Total** | | **≈ $0.008** |

| Volume | Cost |
|---|---|
| 3,000 products (the largest Launch catalogue) | **about US$24** |
| 25,000 products (Growth, Stage A) | **about US$200** |
| 250,000 products | **about US$2,000** |
| Re-runs on changed products | Small: changes to text are rare compared with price and stock changes |

**Lower-cost option (the client's decision).** Smaller Claude models (Sonnet 5.5, Haiku 5.5) cost a fraction of this. We would offer one only after the 200-product evaluation shows the same acceptance rate. **We do not switch models to save money without the client's explicit decision.**

### Part 2 §28.6 Later

- Hindi translations of approved text (reviewed by a native speaker).
- Image checks (text-heavy or watermarked images, wrong-device photos) using Claude's vision, as a separate, reviewed queue.
- Answering product questions from the approved product data, with a human hand-off.

---

## Part 2 §29. Analytics and reporting

> 💡 **In plain words:** We measure what customers do on the site, with their permission, and what the business earns. The owner gets one clear dashboard each morning. The finance, operations and catalogue teams each get their own reports.

### Part 2 §29.1 Event plan

**GA4 standard e-commerce events.** These are sent from the browser only after the customer consents, using Consent Mode v2:
- `view_item_list`, `select_item`, `view_item`;
- `add_to_cart`, `remove_from_cart`, `view_cart`;
- `begin_checkout`, `add_shipping_info`, `add_payment_info`;
- `search`, `view_promotion`, `select_promotion`;
- Growth only: `add_to_wishlist`, `login`, `sign_up` (accounts and wishlists do not exist at Launch).

**Our own events:**

| Event | Key parameters |
|---|---|
| `pincode_check` | Result (serviceable), ETA range (COD eligible, Growth) |
| `import_request_submitted` | Line count, total, review or auto-quote |
| `quote_viewed` | Request id, seconds to expiry |
| `quote_paid` / `quote_expired` | Request id, hours from quote to outcome |
| `otp_lookup_completed` | Result (success or failed), purpose (order, request, privacy) |
| `device_selected` | Device id, source (menu, search, PDP) |
| `filter_applied` | Facet, value, number of results |
| `zero_results_search` | Normalised query |
| `enquire_whatsapp` | Product id |
| `notify_me` | Product id, type (stock or price) |
| `price_updated_notice_shown` | Line count, total change |

**Item fields.** Every item carries `item_id` (SKU), `item_name`, `item_category` to `item_category5`, `item_variant`, `price`, `quantity`, and a custom `fulfilment` field (`STOCKED` or `IMPORT`).

**Server-side purchases.** `purchase` and `refund` are sent **from the backend** through the GA4 Measurement Protocol, when `OrderPaid` and `RefundProcessed` fire. Ad blockers can't drop them. They are de-duplicated on `transaction_id` and send the client id captured at checkout. Consent still decides whether they are sent.

**Marketing pixels** (Meta pixel and Conversions API, Google Ads conversions through GA4) load **only after marketing consent.** They receive hashed identifiers only, as allowed by consent and §20.5.

### Part 2 §29.2 Business intelligence

- **Metabase** (open source) runs as a small ECS task on a read-only role.
  - It reads the `reporting` schema and **masked views**, such as `reporting.v_orders_masked` with no names or phone numbers.
  - It reads from the read replica once one exists.
- **Reports and dashboards:**

| Report | For | Frequency |
|---|---|---|
| Owner's morning dashboard: orders, revenue, margin, conversion, AOV, top products, issues | Owner | Daily, 08:00 email |
| Sales and margin by category, fulfilment type and channel | Owner, Finance | Daily, weekly |
| Funnel: sessions → PDP → cart → checkout → paid, by device and source | Owner, Marketing | Weekly |
| Search: top queries, zero results, low click-through | Catalogue | Weekly |
| Catalogue coverage: mirror, candidates, published, blocked by reason, images, enrichment | Catalogue lead | Daily |
| **ETA accuracy:** promised vs actual delivery, by fulfilment type and lane | Operations | Weekly |
| **Import request funnel:** requests, auto-quoted, reviewed, quote viewed, paid, expired; conversion (R-39) | Owner, Operations | Weekly |
| **Contribution per order** against the floor (§12.5), return and defect rate against the allowance (D-45) | Owner, Finance | Weekly |
| Chargeback and fraud-rule hits (§19.2a) | Owner, Operations | Weekly |
| RTO and NDR by pincode and courier (and COD, once COD exists) | Operations | Weekly |
| Returns and refunds by reason and category | Operations, Finance | Weekly |
| **Supplier spend vs the VIP threshold** (rolling 180 days), Sunsky balance | Owner, Finance | Daily |
| Payments: success rate by method, settlement reconciliation | Finance | Daily |
| GST: GSTR-1 data, HSN summary, credit notes | Finance, CA | Monthly |
| Customer cohorts: repeat rate, 90-day value | Owner | Monthly |
| Cost: infrastructure, SaaS (AI enrichment per item, once it exists) | Owner, Tech | Monthly |

### Part 2 §29.3 KPI review

The KPIs and SLOs in §3.4 are reviewed **weekly** (operations) and **monthly** (with the client). Each miss gets an owner and an action, tracked as a ticket.

---

## Part 2 §30. Operations runbook and daily routine

> 💡 **In plain words:** This is the checklist the team follows every day, week and month to keep the shop healthy: what to check, when, and what to do when something goes wrong. The most important daily step at Launch is the **14:00 supplier order list**: a person orders the paid import lines on Sunsky's website and types the supplier order numbers back in (D-40).

### Part 2 §30.1 Daily routine (IST)

| Time | Task | Who |
|---|---|---|
| 09:30 | **Overnight sync check:**<br>- the Sunsky nightly batch was applied (size within the normal 47–71k changes);<br>- no blast-radius trips;<br>- no failed jobs;<br>- delta lag under 2 h. | Tech / operations |
| 10:00 | FX rate applied (J14). Price guardrail queue cleared. | Pricing |
| 10:15 | **Import request queue:** requests in review, quotes expiring in the next 6 hours, quotes that were paid after expiry (refund them, REQ-20) | Operations |
| 10:30 | New orders and exception queues (payment pending, supplier unavailable, late against ETA, fraud-rule hits §19.2a) | Operations |
| 12:00 | Shipments: NDR actions, RTO decisions, courier escalations | Operations |
| **14:00** | **Supplier order list (manual, §13.4, LUX-052):**<br>- open the day's list of paid import lines;<br>- re-check each line's price against its quote; a rise beyond tolerance sends the line to review, not to the supplier;<br>- check the Sunsky balance covers the list (the balance is topped up by hand, §19.2b);<br>- place the order on Sunsky's website, then **type each supplier order number into the list** (a duplicate for the same lines warns);<br>- never use the order API at Launch. | **Operations lead** |
| 15:00 | Receiving and labelling of anything that arrived (§13.4a); quantity or quality mismatches become exceptions | Operations |
| 16:00 | Support queue. **Grievances acknowledged within 48 h** (§21, row 9). | Support |
| 17:30 | Returns inspected. Refund approvals (two-step above the limit). | Operations, Finance |
| End of day | Reconciliation report reviewed (payments ↔ orders ↔ settlements) | Finance |

### Part 2 §30.2 Weekly

- **Catalogue:**
  - review new candidates and the compliance census queue (§21.6);
  - adjust publish rules, always previewing the effect first;
  - check the curation backlog against the measured minutes per product (T-21);
  - (Growth) review enrichment acceptance rates.
- **Search quality loop** (§15.6): add synonyms, fix zero-result queries.
- **Supplier performance:**
  - actual dispatch times compared with `eta_rule`, adjusting the rules;
  - partial supplies and failures.
- **Logistics:** RTO and NDR by pincode and courier (Growth: tune the COD risk thresholds).
- **Money:** contribution per order against the floor, the return and defect allowance against actuals, chargebacks and refunds by cause. Anything outside a ceiling is checked against the stop criteria (C-41, §A13).
- **Security:** dependency alerts, WAF events, failed staff logins.
- **Content:** at least 2 new guides or category introductions.
- **KPI review** (§29.3).

### Part 2 §30.3 Monthly, quarterly and yearly

| When | Task |
|---|---|
| Monthly (by the 3rd) | GST data export to the CA (GSTR-1 is due by the 11th, or quarterly under QRMP). Accounting journal check. |
| Monthly | **VIP spend projection and stock purchase plan** (stay above US$2,000 per rolling 180 days). **Sunsky balance and funding top-ups reconciled against bank references** (§19.2b). Cost review (AWS, SaaS). Restore spot-check of a backup. |
| Quarterly | **Disaster-recovery drill** (§22.8). Staff access review. Certificate and registration expiry review (§21.3). Supplier relationship review with the Sunsky account manager. |
| Yearly | External **penetration test**. **DPDP** privacy review. **Dark-pattern self-audit** (CCPA). Policy refresh (terms, privacy, returns). CERT-In tabletop exercise. |

### Part 2 §30.4 Runbooks (`docs/runbooks/`)

Each runbook has the same parts:
- symptoms and the alerts that trigger it;
- the first 15 minutes;
- diagnosis;
- the fix;
- customer communication;
- follow-up.

1. **Sunsky API down or throttling heavily.** Pause lanes P3 and P4 and lengthen the intervals. Quote requests wait with a plain message and **no payment link is ever issued while a fresh quote cannot be obtained** (REQ-46). If the outage lasts more than 24 h, switch import items to "temporarily unavailable".
2. **Sunsky credential rotation**, with no downtime (§20.4).
3. **Nightly batch anomaly or blast-radius trip.** Inspect the batch, then replay it, or freeze publication (`catalog.publication.frozen`).
4. **FX shock or mass price change.** Work through the guardrail queue. Freeze prices if needed.
5. **Image quota exhausted.** Pause fetching, re-prioritise, and follow up with Sunsky.
6. **Razorpay outage.** Show a checkout maintenance notice and pause payment links. (COD is not offered at Launch, so there is no fallback payment method.) Reconcile once service is restored.
7. **Webhook backlog or duplicate captures.** Drain the inbox, auto-refund duplicates, and check reconciliation.
8. **Customs hold or a delayed import batch.**
   - Update the ETAs and tell affected customers.
   - **Offer cancellation with a full refund** (a late-delivery right under §21, row 9).
9. **Courier outage or NDR spike.** Switch couriers in Shiprocket rules and tell affected customers.
10. **Database outage, instance failure or point-in-time restore.** Launch runs a single-AZ database (D-46), so an instance failure is recovered by restore: target 4 h and at most 5 minutes of data loss, proved by the timed restore (REQ-37). A status-page notice goes out first.
11. **Search is degraded, or a full reindex is needed.** Search is a PostgreSQL index at Launch (§15.0), so recovery is a rebuild from the catalogue tables; no separate node exists to fail.
12. **Stale pages** because revalidation failed (§27.3).
13. **Security incident.**
    - Containment.
    - **CERT-In report within 6 h.**
    - **DPDP Board report within 72 h** and notices to affected customers. Templates are included.
14. **A data-subject request** (access, erasure, correction).
15. **Deploy rollback.** The previous image, plus database compatibility under expand and contract.
16. **Supplier can't supply, or supplies partially.** Automatic refunds and customer messages.
17. **Sale-day preparation:**
    - load test;
    - scale-up;
    - freeze non-urgent deploys;
    - check coupon limits;
    - staff the support rota.
18. **Daily manual supplier order** (the 14:00 routine above): what to do when a line's price moved, the balance is short, Sunsky's site rejects the order, or the wrong number was typed (correct it with a note; never delete).
19. **A payment on an expired or changed quote.** The system refunds it; the runbook covers the customer message and the stock-or-quote re-offer.
20. **A chargeback or a fraud-rule hit.** Build the evidence pack from the order (§19.2a), respond inside the card network's deadline, and record the outcome against the ceilings in C-41.
21. **Funding the Sunsky balance.** The approved route only (§19.2b, C-38, P-24); record the reference; stop and ask if the route is blocked.
22. **An OTP abuse spike or a lookup enumeration attempt** (rate limits, Turnstile, temporary block).

### Part 2 §30.5 Incidents

- **Severity.**
  - **P1:** customers can't browse or pay, or data is at risk.
  - **P2:** a feature or a team is degraded.
  - **P3:** minor.
- **People.** For a P1, one person leads the incident and another handles communication.
- **Communication.**
  - Banners on the site.
  - WhatsApp or email to affected customers using templates.
  - Owner updates every 30 minutes.
- **Review.** A blameless review within 5 working days for every P1 and P2. Actions become tickets.

### Part 2 §30.6 Customer support

- **Channels:**
  - WhatsApp Business (through the BSP);
  - email;
  - phone (business hours);
  - contact form.

  A helpdesk tool (for example Freshdesk or Zoho Desk) [Open].
- **Prepared replies for common questions:**
  - "Where is my order?" (with the import timeline explained);
  - compatibility questions;
  - request, quote and payment-link questions ("why did my quote expire?");
  - returns, refunds and invoices.
  - (Growth) COD.
- **Targets.**
  - First response within **4 business hours**.
  - Grievances acknowledged within **48 h** and resolved within **1 month** at most, aiming for 7 days.
- **Feedback loop.** The top 10 contact reasons each month lead to site fixes, such as clearer ETAs and compatibility notes.

---

## Part 2 §32. Roadmap, phases and tickets

> 💡 **In plain words:** The work runs in nine phases (0 to 8). Each one ends with something the client can see and approve.
> - **Phases 0–7** take the shop to a public launch with a carefully chosen catalogue (**Launch scope**, §A13). The effort is **64 tickets and 192–326 person-days (midpoint about 259)**, summed from the ticket sizes in §32.3a (D-44). The earlier 45–94 working-day figure is withdrawn. How many calendar weeks that is depends on who builds, so §1.6 shows it at three staffing levels.
> - **Phase 8** holds the Growth items (15 tickets, 64–107 person-days) and the Scale items (3 tickets, 20–35 person-days). Each starts only when its trigger has fired (§A13, §23.5).
>
> The tickets (LUX-010 onwards) are grouped into eight **work packages** (W0 to W7). Each work package sits inside one or more of the phases, as the table in §32.1 shows. Every ticket has an owner, a size, a risk, a "done when" test and, for critical ones, a `REQ` row in §24.6.

### Part 2 §32.1 Phases, work packages and gates

**The phase numbers are the ones in §A11 and in Part 1 §17.** They are the only phase numbers in this plan. A work package is a bundle of tickets. It is not a phase.

| Phase | Name | Effort (person-days, low–high) | Tickets | Work packages | Exit gate (G, from the question register) | Client sign-off |
|---|---|---|---|---|---|---|
| 0 | Repository and decision baseline | 15–27 | 9 | W0 | G0: the P0 questions of §A11 answered or defaulted in writing; census T-20 delivered; library spike T-22 passed | Decisions recorded. Secret rotated. Repository audited. Census and spike reports accepted. |
| 1 | Local platform foundation | 24–40 | 7 | W1 | G1 (part): reproducible local stack, no real credential in any repo | Staging or local stack builds from nothing. |
| 2 | Sunsky connector and pilot importer | 14–24 | 4 | W2 (part) | G1: soak test T-01 done, S-13, S-14 and S-15 answered | A pilot import of the launch partitions, replayable, within the measured call budget |
| 3 | Catalogue and family model | 12–21 | 6 | W2 (rest), W3 (part) | G1 closed. Mirror checks (§24.4) visible. | The catalogue specialist signs off the mapping and the grouping of the pilot |
| 4 | Images, search, storefront | 31–52 | 8 | W3 (rest) | G2: search benchmark T-08 and image plan T-17 | The client browses the pilot catalogue on staging and approves content and prices |
| 5 | Price, availability, eligibility | 15–25 | 4 | W4 (part: pricing, ETA, compliance gate, T-23) | G3: freight table T-10; duty and GST from the broker and CA; compliance classes signed; landed-cost consignments T-23 reported | The CA and the compliance consultant sign the price rules and the classes |
| 6 | Cart, request-to-order, payment, orders (test mode) | 35–59 | 9 | W4 (rest) | G4: payment test mode passed; checkout and request-to-order rules signed (C-37) | Test requests and orders paid and invoiced end to end. The CA approves the invoices. |
| 7 | Operations, security, launch | 46–78 | 17 | W5, W6 | G5 (first supplier order placed by a person on Sunsky's website, which needs S-36, S-18, S-30, S-31 and S-35 answered; C-23 governs only a later live `createOrder`, which is Growth) and G6 (public launch) | A mock operating day. Appendix E all green or excepted in writing. |
| | **Total, Launch scope (phases 0–7)** | **192–326** (midpoint about 259) | **64** | | | |
| 8 | Growth and scale | Growth 64–107; Scale 20–35 | 18 | W7 | G7: Growth entry criteria (§A13), then measured triggers only (§A4, §23.5) | Per step: the KPIs hold for 4 weeks |

**Reading the effort column.** Each figure is the sum of ticket size bands (S 1–2, M 3–5, L 6–10, XL 11–20 person-days) from §32.3a. The bands are planning estimates **[Estimate]**, not measurements. Low–high is the sum of band minimums and maximums, so the true range is wider than it looks. Re-base after Phase 2, when the pilot gives the first real velocity (§1.6).

**Work packages and where they sit [Estimate].**

| Work package | Tickets | Phase(s) | What it covers |
|---|---|---|---|
| W0 Decisions and access | LUX-010 to LUX-015, LUX-076, LUX-078, LUX-081 | 0 | Secret rotation, Sunsky answers, repository restructure, client workshop, compliance kick-off, accounts, **compliance census (T-20), library spike (T-22), curation timing (T-21)** |
| W1 Foundation | LUX-016 to LUX-022 | 1 | Minimal infrastructure as code, backend skeleton, `sunsky-client`, gateway, data foundation, frontend foundation (with the admin route group), CI and observability |
| W2 Mirror and sync | LUX-023 to LUX-030 | 2, 3 | Categories, backfill of the launch partitions, delta sync, reconcile, taxonomy, commercial signals, mirror browser, sync monitor |
| W3 Catalogue to storefront | LUX-031 to LUX-042 | 3, 4 | Product modelling, content, publish rules, media, PostgreSQL search, storefront, SEO, CMS basics |
| W4 Commerce core | LUX-033, LUX-034, LUX-043 to LUX-050, LUX-077, LUX-079, LUX-080 | 5, 6 | Pricing engine, compliance gate, ETA, landed-cost consignments, OTP order lookup, guest cart, import request and quote, checkout, payments, tax and invoicing, notifications, privacy, fraud rules |
| W5 Fulfilment and operations | LUX-051 to LUX-058 | 7 | Inventory, manual supplier-order console (WireMock only for `createOrder`), receiving and labelling, shipping, returns, order management, support, reporting |
| W6 Hardening and launch | LUX-059 to LUX-066, LUX-082 | 7 | Security, load and resilience, backups, production, content and policies, SEO migration, funding route test, UAT, go-live |
| W7 Growth and scale | LUX-067 to LUX-075, LUX-083 to LUX-091 | 8 | Reviews, recommendations, B2B, marketing, stocked-range growth, Hindi, enrichment, `createOrder` path, instant checkout, accounts, COD, feeds, WhatsApp, flag UI and tracing, Multi-AZ, Stage B and scale steps |

**Timeline [Estimate].** The calendar is the staffing table in §1.6, not a Gantt chart: solo full-time is about 38–65 weeks and a team of 3–4 about 14–24 weeks (192/5 to 326/5 weeks, and the team figure with about 30% coordination cost). None of this has measured velocity behind it (§1.6). Re-base after Phase 2, when the pilot gives the first real velocity. External waits (Sunsky answers, IEC, GST, certificates, EPR, customs broker, DLT, KYC) sit on a separate critical path (§32.5) and can extend any basis.

The work packages overlap on purpose. Frontend work in W3 starts while sync in W2 is being finished.

### Part 2 §32.2 How the earlier tickets map

| Earlier ticket | What it was | Now covered by |
|---|---|---|
| LUX-006A | Data architecture: dynamic categories, mapping, attributes, product service layer | LUX-020, LUX-027, LUX-031 |
| LUX-006B | Category shopping experience: filters, sorting, pagination, mobile drawer | LUX-038 |
| LUX-006C | Product detail improvements: gallery, video, related accessories | LUX-039 |
| LUX-006D | Search and scale preparation: search service, indexing, supplier sync | LUX-024 to LUX-026, LUX-037 |
| LUX-006E | Testing and optimisation | LUX-040, LUX-060 |
| LUX-007 | Backend foundation: Spring Boot, PostgreSQL, product and category APIs, cart and quote, supplier preparation, connecting Next.js | LUX-017 to LUX-021, LUX-044 |
| LUX-008 | Responsive design and performance | LUX-040 |
| LUX-009 | Testing, deployment and presentation | LUX-022, LUX-059 to LUX-066 |

### Part 2 §32.3 Tickets

Every ticket also meets the Definition of Done (§24.5).

**W0 (Phase 0): Decisions and access**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-010 | Rotate the Sunsky secret and set up secret handling | - Sunsky confirms the old pair is revoked. The new pair is only in AWS Secrets Manager (`SUNSKY_API_KEY`, `SUNSKY_API_SECRET`).<br>- gitleaks with the Sunsky rule runs in pre-commit and CI.<br>- A full-history scan of every branch is clean, or any leak is purged before the repository is pushed anywhere new.<br>- The rotation runbook is written. | — |
| LUX-011 | Get answers from Sunsky | - Written answers to §35.2 are in `docs/sunsky/answers.md`.<br>- The image quota (F19) and the time zone are resolved or escalated.<br>- The plan version is bumped. | — |
| LUX-012 | Restructure the repository | - The §25.7 steps are done and the prototype branch is pushed.<br>- `apps/storefront` builds and deploys on Vercel. The workspace scripts work.<br>- Docs are moved as in §25.5. | — |
| LUX-013 | Client decision workshop | §35.1 answered and signed: fulfilment model, launch categories and size (from the census), contribution floor and minimum basket (C-44), returns policy, stop criteria (C-41), budget, target date, brand rules. COD is recorded as a Growth decision (C-04). | — |
| LUX-014 | Compliance kick-off | - CA, customs broker, lawyer and EPR consultant are engaged, and each §21 row has an owner.<br>- The compliance classes of the launch categories are confirmed.<br>- HSN and GST rates are confirmed in writing. | LUX-013 |
| LUX-015 | Accounts and access | - Client-owned accounts with MFA: AWS (with billing alerts), Cloudflare, Vercel, GitHub, Razorpay (test), Shiprocket, MSG91 (DLT registration started), SES domain, Google Workspace, Search Console.<br>- An access register lists names only. | — |
| LUX-076 | Compliance census of the candidate catalogue (T-20) | - The §21.6 report exists: SKUs and share per compliance class, the sellable-now count, price-band mix.<br>- The consultant validates a sample and signs the launch-category classes (P-25).<br>- The launch size (C-02) is derived from the report and T-21. | LUX-014 |
| LUX-078 | Library compatibility spike (T-22) | - Spring Boot 4.2, JobRunr, Spring Modulith and Spring Data JDBC build and run together on Java 25, with a sample job, event and repository.<br>- If any pair fails, the fallback in D-29 is chosen and recorded before LUX-017 starts. | — |
| LUX-081 | Curation timing test (T-21) | - 50 products are curated end to end by the catalogue specialist and the minutes per product are recorded.<br>- The launch catalogue size (500–3,000) is set from the minutes and the available weeks. | LUX-076 |

**W1 (Phase 1): Foundation**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-016 | Minimal infrastructure as code (staging) | - OpenTofu builds staging from nothing: network, single-AZ RDS with point-in-time recovery, ECS, S3, GitHub OIDC, Cloudflare DNS, R2. Valkey, Meilisearch and Multi-AZ are not built (§A4, D-06, D-07).<br>- Plan and apply run through CI. The drift check is clean. | LUX-015 |
| LUX-017 | Backend skeleton | - A Maven multi-module build (Java 25, Spring Boot 4.2) with the seven §8.3 modules and their areas declared, using the T-22 outcome.<br>- Flyway, the `api` and `worker` profiles, JobRunr and ShedLock, and the OpenAPI export are in place.<br>- Modularity and architecture tests pass.<br>- `/api/v1/health` is green on staging. | LUX-016 |
| LUX-018 | `sunsky-client` library | - The signing golden test passes.<br>- The parser handles `text/html` envelopes and empty-message errors, with sealed error types.<br>- `SafeZipReader` enforces its limits.<br>- Fixture tests cover every endpoint we use.<br>- A test proves the secret never appears in logs or exceptions. | — |
| LUX-019 | `SunskyGateway` | - Lanes P0–P4 with priorities and shares. Bucket4j, with its state in PostgreSQL (D-06); Valkey only if a Scale trigger fires.<br>- The adaptive interval backs off under throttling and recovers slowly.<br>- The daily budget is accounted for. `api_call_log` holds no secrets.<br>- Metrics and alerts exist, and the fault-injection tests pass. | LUX-017, LUX-018 |
| LUX-020 | Data foundation | Schemas and core tables for `supplier` and `catalog` follow §10.1. The first `DATABASE_SCHEMA.md` is written. | LUX-017 |
| LUX-021 | Frontend foundation | - pnpm and Turborepo, with `@lux/ui`, `@lux/api-client` (generated), `@lux/config` and `@lux/utils`.<br>- The storefront renders the menu from the staging API.<br>- The `(admin)` route group answers 404 on every host but `admin.luxtronics.in` and sits behind Cloudflare Access, with a staff login stub (REQ-45). | LUX-012, LUX-017 |
| LUX-022 | CI/CD and observability baseline | - The §22.5 workflows are active. Merging to `main` deploys to staging.<br>- Sentry, CloudWatch logs and uptime checks are running. The first dashboards exist.<br>- A P1 alert reaches a phone. | LUX-016, LUX-017 |

**W2 (Phases 2–3): Mirror and sync**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-023 | Category sync (J1) | 3,416 categories mirrored. New, renamed and removed categories are flagged in the admin. Runs daily after the nightly batch. | LUX-019, LUX-020 |
| LUX-024 | Backfill of the launch partitions (J2) | - Partitioned by L2 with a time cursor. Hitting the pagination cap splits the partition.<br>- `MERGE` with field-group hashes. Resumes after being killed.<br>- `reconcile()` lists every category, status and time window where our count differs from Sunsky's, with the cause or "unexplained". There is no percentage target. A partition is accepted when its gap is zero or explained (§9.5). The backfill finishes inside the call budget measured in T-01 and T-15. | LUX-023 |
| LUX-025 | Delta sync and overlap re-scan (J3, J4) | - A replayed page with a changed `price` re-prices the variant (REQ-55, `PriceHashRepriceTest`); whether real price changes bump `gmtModified` is measured against S-34.<br>- The freshness SLI of §A3 is measured and reported daily. Targets are set after the pilot baseline (T-18). There is no pre-set "95% within 2 h".<br>- Replaying a page changes nothing. One change event per field group.<br>- Tests show the re-scan catches late arrivals. | LUX-024 |
| LUX-026 | Reconcile and mirror data quality (J5) | A weekly drift report. Injected drift is detected on staging. The mirror checks (§24.4) are visible in the admin. | LUX-025 |
| LUX-027 | Store taxonomy and mapping | - The store category tree has compliance class, HSN default, profiles and facets.<br>- The mapping UI has bulk approval and keyword splits.<br>- **All supplier categories in the launch partitions are mapped and approved** (the census classes of LUX-076 are carried onto them). | LUX-023, LUX-014 |
| LUX-028 | Commercial signals (J8, J9 hot items, J10, J11, J13, J14) | The dashboard shows:<br>- discount estimates by category;<br>- freight bands to India;<br>- the daily FX rate and hot items;<br>- balance and bills;<br>- **VIP rolling spend with a projection** (REQ-47). | LUX-019 |
| LUX-029 | Mirror browser (admin) | - Search by `itemNo`, title or category in under 1 s.<br>- Raw JSON and change history.<br>- "Refresh now" uses lane P0, with a limit per user. | LUX-024, LUX-021 |
| LUX-030 | Sync monitor and runbooks | - Cursors, lanes, jobs and a dead-letter queue with replay.<br>- A chaos test proves the P1 and P2 sync alerts.<br>- Runbooks 1–3 (§30.4) are written. | LUX-025 |

**W3 (Phases 3–4): Catalogue to storefront**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-031 | Product modelling and devices | - Groups become products and variants, with options (colour, model) extracted.<br>- A device taxonomy with aliases.<br>- The top 20 launch devices are mapped by hand with aliases; compatibility is extracted for at least 90% of device-specific launch items; the rest are queued for review. | LUX-025, LUX-027 |
| LUX-032 | Content pipeline | - The OWASP sanitiser removes script, iframe and event handlers (tested).<br>- A title cleaner and an attribute normaliser.<br>- A quality score for every candidate. | LUX-031 |
| LUX-033 | Pricing engine v1 | - The §12 formula with profiles and rounding. **The named fixtures of §12.3 (A ₹859, B ₹1,499, C ₹5,479, D ₹11,659 with import IGST creditable) pass.** The IGST-not-creditable values are tested in the same suite.<br>- Guardrails hold large changes.<br>- A simulator and price history in the admin. | LUX-028, LUX-027 |
| LUX-034 | Compliance gate | - `compliance_doc` storage and a gate in the publish pipeline.<br>- Tests: `BIS_CRS` without a document is blocked. `RESTRICTED` never publishes. | LUX-027, LUX-014 |
| LUX-035 | Publish rules and publication | - Rules stored as data, with versions, a preview of their effect and a second approver.<br>- The blast-radius guard is simulated on a realistic rule-change sequence before it is trusted.<br>- Stages and quotas, and the blast-radius guard.<br>- The "why (not) published?" panel. | LUX-032, LUX-033, LUX-034 |
| LUX-036 | Media pipeline | - A priority fetch queue: ZIP → validate → SHA-256 de-duplication → R2.<br>- Signed imgproxy URLs and a coverage report.<br>- **Every published product has at least one image.** | LUX-019, LUX-011 (quota answer) |
| LUX-037 | Search (PostgreSQL, behind `SearchPort`) | - §15.0: full-text and trigram search, with facets and autocomplete, behind `SearchPort` (D-07). A rebuild from the catalogue tables reproduces the results.<br>- p95 ≤ 100 ms at the launch catalogue size (T-08, REQ-10). "iPhone 15" never matches "iPhone 16".<br>- A Meilisearch adapter is built only if T-08 fails. | LUX-035 |
| LUX-038 | Storefront navigation and listings | - Menu, category and device pages, with facets, sort and pagination driven by the URL.<br>- Single-facet pages are `noindex,follow`; multi-select, sort and price parameters are blocked in `robots.txt` (§17.1).<br>- The prototype UI is ported (§27.6). Lighthouse budgets pass. | LUX-037, LUX-021 |
| LUX-039 | Product page | - Everything in §14.2: gallery, variants, price, honest ETA, pincode check, compatibility, specifications, legal information, related accessories, JSON-LD.<br>- An import line's price is labelled indicative ("confirmed in your quote") unless S-34 shows the delta sync tracks price (REQ-55).<br>- No axe violations. The Rich Results test passes. | LUX-035, LUX-036 |
| LUX-040 | Caching, performance and clean-up | - The revalidation pipeline (§27.3) shows **an internal price change on the PDP for the first request 60 s after the commit** (REQ-12; definitions in §27.3 item 5). A supplier price change is outside this ticket (REQ-55).<br>- A seeded 3,000-product FX change re-prices and dispatches within the budget; the result is recorded.<br>- The immediate-expiry assumption of §27.3 is confirmed or REQ-12 is re-worded.<br>- Core Web Vitals budgets are met on a mid-range Android phone.<br>- Demo data is removed (§27.7). | LUX-038, LUX-039 |
| LUX-041 | SEO foundation | - Segmented sitemaps regenerated hourly, robots, canonicals, 301 and 410 handling, the redirects table.<br>- Search Console is set up. Structured-data tests run in CI. | LUX-039 |
| LUX-042 | CMS for home and info pages | - Editors change a home block and an info page; the page revalidates.<br>- Enrichment is **not** part of this ticket (LUX-083, Growth). | LUX-035 |

**Optional milestone at the end of Phase 4:** go live with browsing, search and a WhatsApp click-to-chat link (§1.6), only if the Owner approves it (C-26).

**W4 (Phases 5–6): Commerce core**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-043 | Order lookup by one-time code (no passwords) | - Phone or email OTP (DLT templates for SMS) lets a customer look up an order or request, cancel, or start a return.<br>- Codes are single-use and expire; the 4th send in 15 minutes is refused; a lookup session cannot read another order; a wrong order number gets the same response as a right one (REQ-24).<br>- No password, Google sign-in or account page exists (D-41). | LUX-021, LUX-015 |
| LUX-044 | Cart (guest) | - Guest cart by an HttpOnly cookie; stocked and import lines held separately.<br>- Prices and availability refresh when the cart is viewed, and changed prices are shown clearly.<br>- Coupons are not a Launch feature. | LUX-039 |
| LUX-045 | Availability and ETA engine | - A pincode serviceability cache.<br>- An ETA range (never one date) for any pincode and fulfilment type (REQ-16).<br>- COD eligibility is not built at Launch (§13.8, LUX-087). | LUX-028, LUX-039 |
| LUX-046 | Checkout and orders | - Guest checkout sessions with a frozen quote, and an idempotent place-order (stocked lines, and quoted import lines through the payment link of LUX-077).<br>- GSTIN capture and the order state machine.<br>- A double submit is safe, and totals are recomputed on the server. | LUX-044, LUX-045 |
| LUX-047 | Payments (hosted checkout and payment links) | - Razorpay orders and payment links, signature checks, the webhook inbox, the 15-minute reconcile job and the refunds API.<br>- Test mode works end to end with UPI and cards. Duplicate webhooks do nothing. A payment arriving after a quote expired is refunded (REQ-20). | LUX-046 |
| LUX-048 | Tax and invoicing | - HSN rates, place of supply, gap-free numbering, invoice PDFs, credit notes and the GSTR-1 export.<br>- **The CA signs off sample invoices.** | LUX-046, LUX-014 |
| LUX-049 | Notifications (email and SMS) | - SES email and MSG91 SMS (DLT-approved templates), respecting consent. WhatsApp templates and automation are Growth (LUX-089).<br>- Messages for order placed, dispatched, delayed and delivered. | LUX-046 |
| LUX-050 | Privacy and consent | - Notices, consent records, a cookie banner with Consent Mode v2, the `/privacy-request` flow with statutory timers (§20.5), and retention jobs.<br>- **Counsel signs off the launch items in §20.5.** | LUX-043 |
| LUX-077 | Import request and quote flow | - §13.0a end to end: request, fresh quote, auto-send within ±3% above the margin floor and minimum basket, otherwise staff review; mixed carts split; quote expiry shown; payment link only for a live quote.<br>- Refund-on-supplier-failure and payment-after-expiry tests pass (REQ-15, REQ-18).<br>- The Owner's C-37 decision is recorded (default: request-then-pay). | LUX-044, LUX-045, LUX-047, LUX-033 |
| LUX-079 | Fraud, chargeback and abuse rules | - The §19.2a rule set is signed by the Owner (C-41); velocity, mismatch and high-value rules have test cases.<br>- An evidence pack can be assembled for one order (REQ-25). | LUX-046 |
| LUX-080 | Landed-cost validation consignments (T-23) | - At least 2 small real consignments through the planned route; the modelled and actual landed cost per unit are compared and the allowance profile (D-45) is corrected if the gap exceeds 10%.<br>- A live order is placed only with the Owner's recorded approval of the consignment. | LUX-033, LUX-014 |

**W5 (Phase 7): Fulfilment and operations**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-051 | Inventory and allocation | - Allocation between stocked and import.<br>- Reservations, and stock movements with reason codes.<br>- **No overselling under a concurrency test.** | LUX-046 |
| LUX-052 | Manual supplier-order console (`createOrder` stays WireMock-only) | - The daily list builder (paid import lines, re-checked against the quote, balance check) and an approval screen.<br>- The operator orders on Sunsky's website and records each supplier order number; a duplicate for the same lines warns (REQ-27); status is read through the read-only status call (J12); callbacks are treated as hints.<br>- The `createOrder` connector exists only for tests against WireMock; **the live call is absent from the Launch build** (REQ-28). The Growth path (§9.10, LUX-084) needs C-23, S-17 and Sunsky's written agreement. | LUX-051, LUX-019 |
| LUX-053 | Inbound, receiving, QC and labelling | - The §13.4a procedure: inbound shipments, Bill of Entry capture and landed-cost allocation, a count and QC record per unit, quantity mismatch exceptions.<br>- The Legal Metrology importer label is printed at receiving, and a unit cannot be packed without a label record (REQ-29). | LUX-052 |
| LUX-054 | Outbound shipping | - Shiprocket shipments, labels, manifests, tracking webhooks and NDR actions.<br>- The order timeline updates from tracking. | LUX-051 |
| LUX-055 | Returns and refunds | - Return requests, approval, reverse pickup, inspection, refunds and credit notes.<br>- Late-delivery and defect rights are honoured (§21, row 9). | LUX-054, LUX-047, LUX-048 |
| LUX-056 | Order management (admin) | - Order lists with saved filters, exception queues, notes and a masked customer view.<br>- **The operations team runs a full mock day using only the admin.** | LUX-052, LUX-054 |
| LUX-057 | Support and grievances | - The helpdesk is connected.<br>- A grievance page and tracker with 48 h and 1-month timers.<br>- Prepared replies. | LUX-056 |
| LUX-058 | Reporting | - Metabase on masked views.<br>- The owner's morning dashboard email.<br>- Finance exports reconcile with the invoices. | LUX-048, LUX-056 |

**W6 (Phase 7): Hardening and launch**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-059 | Security hardening (scoped penetration test) | - The ASVS L2 checklist is complete for authentication, checkout, payment links, OTP lookup and the admin host. CSP, WAF rules and Turnstile are in place, and ZAP is clean.<br>- **A scoped external penetration test (those areas) leaves no high or critical findings open** (REQ-35). | Phases 4–5 |
| LUX-060 | Load and resilience | - k6 at 3× the Launch peak meets §23.2, and Sunsky fault injection passes (REQ-36, REQ-46).<br>- On the single-AZ Launch tier a restore from backup is timed (§22.8). A failover test belongs to Growth (LUX-091). | LUX-062 |
| LUX-061 | Backups and disaster recovery | - PITR restore is verified, the R2 backup is running, and a cross-region copy exists if the Owner's C-42 answer requires it.<br>- **A restore within the 4 h RTO is demonstrated.** | LUX-062 |
| LUX-062 | Production environment | - Production is built from OpenTofu (minimal at Launch, D-22), with AWS Budgets and anomaly alerts.<br>- Production secrets are set: the rotated Sunsky pair and the live Razorpay keys. | LUX-016 |
| LUX-063 | Content and policies | - The lawyer approves the legal pages, and a grievance officer is named.<br>- About, contact, launch guides and the launch category introductions are written. Product liability insurance is bound or declined in writing (C-39, §21.4). | LUX-014 |
| LUX-064 | SEO migration and feeds | - The old site is crawled and the redirect map is 100% tested.<br>- The Merchant Center feed is approved, and Search Console is ready for cutover. | LUX-041 |
| LUX-065 | UAT and training | - The client signs the UAT scripts.<br>- Staff are trained on runbooks and roles, and a mock operating day is completed. | LUX-056 |
| LUX-082 | Supplier funding route test (top-up of the Sunsky balance) | - One small top-up completed by the route the CA approved (C-38, P-24, §19.2b); the bank reference and the Sunsky balance change are recorded (REQ-40).<br>- If no lawful route exists, the Launch scope is re-planned before G6. | LUX-015, LUX-014 |
| LUX-066 | Go-live and hypercare | - Appendix E is all green, and cutover follows the plan.<br>- A 72-hour war-room, then 2 weeks of hypercare with daily reviews. | All above |

**W7 (Phase 8): Growth and scale (after launch; each starts only when its trigger has fired, §A13)**

| ID | Ticket | Done when | Depends on |
|---|---|---|---|
| LUX-083 | Enrichment v1 (AI) with review queue | - §28: the Claude batch pipeline and review queue.<br>- **The 200-product evaluation report** (acceptance, flags, cost per item) meets the thresholds in §28.4 before any bulk run. | G7, LUX-035 |
| LUX-084 | Supplier ordering through `createOrder` | - The §9.10 protocol: one call, `UNKNOWN_OUTCOME` never retried blindly, status reconciliation.<br>- A written Sunsky test procedure or sandbox (S-17, S-18, S-19); WireMock contract tests, then **one supervised real order** approved by the Owner (C-23). | G7, LUX-052 |
| LUX-085 | Instant checkout for import lines | - A live quote inside checkout, only if T-01 shows the interactive lane sustains it (REQ-G3).<br>- A timeout means no payment; the request flow remains the fallback. | LUX-077, T-01 |
| LUX-086 | Customer accounts with addresses and history | - Phone OTP, email and Google sign-in; saved addresses and order history; Argon2id for any password; IDOR tests (REQ-G4).<br>- Guest lookup keeps working. | G7, LUX-043 |
| LUX-087 | Cash on delivery for stocked items | - §13.8 rules: stocked items only, OTP-confirmed, within value limits; COD risk thresholds tuned from RTO data (REQ-G1). | C-04, 100 prepaid orders delivered |
| LUX-088 | Merchant feed, brand and guide pages | - §17.7 feed approved in Merchant Center; brand, collection and guide pages pass the quality gate (REQ-G6). | G7, LUX-041 |
| LUX-089 | WhatsApp automation and back-in-stock alerts | - Templates approved by the BSP; opt-in and opt-out logged; alerts respect consent (REQ-G7). | G7 |
| LUX-090 | Feature-flag admin UI and tracing | - A database-backed flag UI with an audit trail; OpenTelemetry tracing with one traced request end to end (REQ-G8). | A second operator, or a defect that needs traces |
| LUX-091 | Multi-AZ database and read replica | - Multi-AZ switched on; a failover is observed under 2 minutes with data loss recorded (REQ-G9). The SLO moves from 99.5% to 99.9% (D-46). | G7 or C-42 or a §23.5 trigger |
| LUX-067 | Stage B (about 250,000 SKUs) | - Starts only once image rights or quota (§16.3) and EPR registrations (§21) are in place.<br>- Quality and margin KPIs hold for 4 weeks after each step. | G7 |
| LUX-068 | Reviews and Q&A | Verified-purchase reviews with moderation, following IS 19000:2022. Review invitations go out after delivery. | G7 |
| LUX-069 | Recommendations | "Accessories for your device", "Bought together" and "Recently viewed", with a measured lift in add-to-cart. | G7 |
| LUX-070 | B2B and e-invoicing | - Business accounts, bulk quotes and GST invoices for businesses.<br>- **E-invoicing (IRN) is live before turnover reaches ₹5 crore.** | G7 |
| LUX-071 | Marketing integrations and promotions | The Merchant API, a Meta catalogue, consented email and WhatsApp campaigns, and promotions engine v2 | G7 |
| LUX-072 | Grow the stocked range | "Promote to stocked" analytics, purchase planning, VIP spend planning, and certified brands for `BIS_CRS` categories | G7 |
| LUX-073 | Hindi | A Hindi interface and reviewed translations of the top content, with `hreflang` | G7 |
| LUX-074 | Scale steps (replica routing, CDC) | A read replica with a routing datasource. Ready to split out `catalog-read` and move to CDC when the §23.5 triggers fire. | A fired §23.5 trigger |
| LUX-075 | Stage C/D and the search scale decision | The full catalogue, if image rights allow. An ADR choosing Meilisearch Enterprise, Meilisearch Cloud or OpenSearch. | LUX-067 |

### Part 2 §32.3a Ticket metadata: owner, size, risk, evidence (the source of the effort figures)

**How to read it.** Size is a person-day band for the work itself, not calendar time: **S** = 1–2 days, **M** = 3–5, **L** = 6–10, **XL** = 11–20. Risk is the chance that the ticket takes longer than its band or fails its test (H, M or L). Evidence is the one artefact a reviewer opens to confirm the ticket is done. Bands are planning estimates **[Estimate]** with no measured velocity behind them; they are re-based after Phase 2 (§1.6). **The effort totals in this plan are the sums of this table (D-44).** The table is generated from `docs/v5/build/ticketdata.py`; edit the data, not the table.

| Ticket | Scope | Phase | Owner role | Size | Risk | Evidence of done |
|---|---|---|---|---|---|---|
| LUX-010 | Launch | 0 | Tech lead | S | M | Sunsky's written confirmation; clean full-history gitleaks report |
| LUX-011 | Launch | 0 | Owner | S | H | `docs/sunsky/answers.md` with dated replies |
| LUX-012 | Launch | 0 | Tech lead | M | M | Both branches pushed; storefront deploy URL |
| LUX-013 | Launch | 0 | Owner | S | M | Signed decision list (§31.3) |
| LUX-014 | Launch | 0 | Owner + Compliance consultant | M | H | §21 owner table; signed classes |
| LUX-015 | Launch | 0 | Owner | S | L | Access register (names only) |
| LUX-016 | Launch | 1 | DevOps | M | M | `tofu plan` clean from nothing on staging |
| LUX-017 | Launch | 1 | Backend | M | L | Green build and health check on staging |
| LUX-018 | Launch | 1 | Backend | M | M | Golden signing test; secret-leak test |
| LUX-019 | Launch | 1 | Backend | L | H | Fault-injection report; metrics dashboard |
| LUX-020 | Launch | 1 | Backend | M | L | Migrations and `DATABASE_SCHEMA.md` |
| LUX-021 | Launch | 1 | Frontend | M | L | Storefront renders the menu from the staging API |
| LUX-022 | Launch | 1 | DevOps | M | L | Merge-to-deploy run; alert reaching a phone |
| LUX-023 | Launch | 2 | Backend | S | L | Category counts match; admin flags |
| LUX-024 | Launch | 2 | Backend | L | H | `reconcile()` report with explained gaps for each mirrored partition |
| LUX-025 | Launch | 2 | Backend | L | H | SLI report; replay test |
| LUX-026 | Launch | 3 | Backend | S | M | Weekly drift report; injected-drift test |
| LUX-027 | Launch | 3 | Catalogue specialist + Backend | M | M | Mapping approval log |
| LUX-028 | Launch | 2 | Backend | S | M | Dashboard with the signals Launch needs |
| LUX-029 | Launch | 3 | Frontend | S | L | Search-in-under-1-s test |
| LUX-030 | Launch | 3 | Backend | S | M | Chaos-test record; runbooks 1–3 |
| LUX-031 | Launch | 3 | Backend + Catalogue specialist | M | H | Compatibility coverage report for the 20 launch devices |
| LUX-032 | Launch | 3 | Backend | M | M | Sanitiser test suite; score distribution |
| LUX-033 | Launch | 5 | Backend + CA | L | H | Passing fixtures (§12.3); CA review note |
| LUX-034 | Launch | 5 | Backend + Compliance consultant | M | H | Gate tests; signed class list |
| LUX-035 | Launch | 4 | Backend | M | M | Preview of a rule change; "why not published" panel |
| LUX-036 | Launch | 4 | Backend | L | H | Coverage report; quota usage report |
| LUX-037 | Launch | 4 | Backend | M | M | Benchmark T-08 result; relevance tests |
| LUX-038 | Launch | 4 | Frontend | L | M | Lighthouse report; URL-driven facets |
| LUX-039 | Launch | 4 | Frontend | L | M | Axe and Rich Results reports |
| LUX-040 | Launch | 4 | Frontend + DevOps | M | M | Internal price-change test (60 s); CWV report |
| LUX-041 | Launch | 4 | Frontend | M | L | Sitemap and structured-data CI run |
| LUX-042 | Launch | 4 | Frontend | S | L | Editor changes a home block; page revalidates |
| LUX-043 | Launch | 6 | Backend | S | M | OTP-limit and IDOR tests |
| LUX-044 | Launch | 6 | Backend + Frontend | M | L | Price-change and stale-cart tests |
| LUX-045 | Launch | 5 | Backend | M | M | ETA range tests across pincodes |
| LUX-046 | Launch | 6 | Backend | L | H | Idempotency and double-submit tests |
| LUX-047 | Launch | 6 | Backend | L | H | Test-mode runs; duplicate-webhook test |
| LUX-048 | Launch | 6 | Backend + CA | L | H | CA-signed sample invoices |
| LUX-049 | Launch | 6 | Backend | M | L | Template approvals; delivery log |
| LUX-050 | Launch | 6 | Backend + Lawyer | M | M | Counsel sign-off record |
| LUX-051 | Launch | 7 | Backend | M | H | Concurrency test: no oversell |
| LUX-052 | Launch | 7 | Backend + Operations lead | M | M | Daily list built and recorded; WireMock contract tests; flag OFF in production config |
| LUX-053 | Launch | 7 | Operations lead + Backend | M | M | A received inbound shipment with landed cost |
| LUX-054 | Launch | 7 | Backend | M | M | Sandbox shipment with tracking updates |
| LUX-055 | Launch | 7 | Backend + Operations lead | M | M | Return-to-credit-note walkthrough |
| LUX-056 | Launch | 7 | Frontend + Operations lead | L | M | Mock operating day record |
| LUX-057 | Launch | 7 | Operations lead | S | L | Grievance tracker with timers |
| LUX-058 | Launch | 7 | Backend | S | L | Dashboard email; reconciliation with invoices |
| LUX-059 | Launch | 7 | Tech lead + external tester | M | M | Pen-test report with no open high or critical |
| LUX-060 | Launch | 7 | DevOps | M | M | k6 report; restore timing |
| LUX-061 | Launch | 7 | DevOps | M | M | Timed restore record against the RTO |
| LUX-062 | Launch | 7 | DevOps | M | M | Production plan and apply; budgets active |
| LUX-063 | Launch | 7 | Lawyer + Owner | M | M | Approved policy pack |
| LUX-064 | Launch | 7 | Frontend | S | M | 100%-tested redirect map |
| LUX-065 | Launch | 7 | Owner + Operations lead | M | M | Signed UAT scripts |
| LUX-066 | Launch | 7 | Tech lead | M | H | Appendix E all green or excepted |
| LUX-067 | Scale | 8 | Per step | XL | M | KPI hold report per step |
| LUX-068 | Growth | 8 | Backend + Frontend | L | M | Moderation tests; IS 19000:2022 checklist |
| LUX-069 | Growth | 8 | Backend | M | L | Measured add-to-cart lift |
| LUX-070 | Growth | 8 | Backend + CA | L | M | IRN live before the ₹5 crore threshold |
| LUX-071 | Growth | 8 | Backend | L | L | Consent log; campaign report |
| LUX-072 | Growth | 8 | Owner + Backend | M | M | Promote-to-stocked report |
| LUX-073 | Growth | 8 | Frontend | M | L | hreflang test |
| LUX-074 | Scale | 8 | DevOps | M | M | Trigger evidence per step |
| LUX-075 | Scale | 8 | Tech lead | L | M | ADR for the search engine |
| LUX-076 | Launch | 0 | Catalogue specialist + Compliance consultant | M | H | Census report: share of launch-candidate SKUs by compliance class (§21.6) |
| LUX-077 | Launch | 6 | Backend + Frontend | L | H | Request-to-paid-order walkthrough on staging; quote expiry and refund-on-supplier-failure tests |
| LUX-078 | Launch | 0 | Backend | S | M | Spike report: Spring Boot 4.2, JobRunr, Modulith, Spring Data JDBC build and run together |
| LUX-079 | Launch | 6 | Backend + Owner | S | M | Rule set signed; test cases for velocity and mismatch rules |
| LUX-080 | Launch | 5 | Operations lead + Customs broker | M | H | Report: modelled versus actual landed cost on at least 2 test consignments |
| LUX-081 | Launch | 0 | Catalogue specialist | S | M | Minutes per product measured on 50 products; launch catalogue size set from it |
| LUX-082 | Launch | 7 | Owner + CA | S | M | One small top-up completed by the route the CA approved |
| LUX-083 | Growth | 8 | Backend + Catalogue specialist | L | M | 200-product evaluation report |
| LUX-084 | Growth | 8 | Backend + Operations lead | L | H | Sandbox or written Sunsky test procedure; WireMock plus one supervised order |
| LUX-085 | Growth | 8 | Backend | M | H | Live-quote latency and error report (T-01); checkout test |
| LUX-086 | Growth | 8 | Backend + Frontend | L | M | Account tests; IDOR tests |
| LUX-087 | Growth | 8 | Backend + Operations lead | L | H | COD rules tests; RTO report |
| LUX-088 | Growth | 8 | Frontend + Backend | M | M | Feed approved; indexed-page report |
| LUX-089 | Growth | 8 | Backend | M | M | Template approvals; opt-in log |
| LUX-090 | Growth | 8 | Backend + DevOps | M | L | Flag audit trail; a traced request |
| LUX-091 | Growth | 8 | DevOps | S | M | Observed failover time and data loss |

**Totals computed from the table above.**

| Scope | Phase | Tickets | Person-days low | Person-days high | Midpoint |
|---|---|---|---|---|---|
| Launch | 0 | 9 | 15 | 27 | 21 |
| Launch | 1 | 7 | 24 | 40 | 32 |
| Launch | 2 | 4 | 14 | 24 | 19 |
| Launch | 3 | 6 | 12 | 21 | 16.5 |
| Launch | 4 | 8 | 31 | 52 | 41.5 |
| Launch | 5 | 4 | 15 | 25 | 20 |
| Launch | 6 | 9 | 35 | 59 | 47 |
| Launch | 7 | 17 | 46 | 78 | 62 |
| **Launch** | **0–7** | **64** | **192** | **326** | **259** |
| Growth | 8 | 15 | 64 | 107 | 85.5 |
| Scale | 8 | 3 | 20 | 35 | 27.5 |

**Re-estimation rule.** After Phase 2, replace each remaining band by the measured days per ticket of the same size, and publish the new totals in the next status note. A re-estimate that moves the Launch midpoint by more than 20% is raised to the Owner as a scope or date decision, not absorbed.

Tickets that only the Owner or a professional can finish (LUX-011, LUX-013, LUX-014, LUX-063, LUX-076, LUX-080, LUX-082) are on the external critical path (§32.5), whatever their size.

### Part 2 §32.3b Decision to ticket map

Every decision names the ticket that implements or proves it and the check that shows it holds. Decisions that a ticket's own text already cites (D-06, D-07, D-22, D-29, D-41, D-45, D-46) are not repeated; this table lists the rest so that no decision is left without a ticket. `docs/v5/05_REQUIREMENTS_TRACEABILITY_MATRIX.md` reads it.

| Decision | Ticket(s) | What the ticket does for it | Check |
|---|---|---|---|
| D-01 | LUX-013, LUX-012 | The decision workshop signs the build-or-buy outcome of the T-24 desk check; the repository restructure follows it | Review |
| D-02 | LUX-024, LUX-035 | Backfill loads only the chosen partitions; publication rules decide what is visible | Integration |
| D-03 | LUX-020, LUX-031 | Schema keys products on `groupItemNo` and variants on `itemNo`; modelling groups them | Integration |
| D-04 | LUX-017 | Backend skeleton on Java 25, Spring Boot 4.2 and Modulith, with the `api` and `worker` roles | Architecture test |
| D-05 | LUX-020, LUX-061 | Migrations create the schema; the timed restore proves point-in-time recovery | Timed restore |
| D-08 | LUX-036 | ZIP to originals to imgproxy to CDN | Data check |
| D-37 | LUX-036, LUX-016 | `ObjectStoragePort` and `MEDIA_STORAGE_PROVIDER`; the buckets come from the infrastructure code | Integration |
| D-09 | LUX-021, LUX-038 | Next.js 16 foundation and the ported listing pages | E2E |
| D-10 | LUX-021, LUX-056 | The `(admin)` route group, host rule and Cloudflare Access; the role matrix | `AdminHostOnlyTest` |
| D-11 | LUX-019 | The gateway with token bucket and lanes | `GatewayLaneTest` |
| D-12 | LUX-020, LUX-024 | `raw_json` column; the backfill stores it | Data check |
| D-13 | LUX-025, LUX-026 | Cursor delta, overlap re-scan, weekly reconcile | `OverlapRescanTest` |
| D-14 | LUX-020, LUX-033 | Money as integer paise in the schema and the pricing engine | `PricingFixturesTest` |
| D-15 | LUX-045, LUX-051 | Fulfilment type drives the ETA and the allocation | `EtaRangeTest` |
| D-16 | LUX-018, LUX-052 | No live `createOrder` path; the console records orders placed by hand | `NoLiveCreateOrderTest` |
| D-17 | LUX-047 | Hosted checkout and webhook verification | `RazorpayWebhookTest` |
| D-18 | LUX-054 | Shiprocket booking and tracking | Sandbox shipment test |
| D-19 | LUX-049, LUX-043 | OTP and order messages through MSG91 and SES | `ConsentRespectedTest` |
| D-20 | LUX-062, LUX-016 | Production on AWS Mumbai and Vercel, with the portability rule checked | `tofu plan` clean |
| D-21 | LUX-016 | Minimal infrastructure as code | `tofu plan` clean |
| D-23 | LUX-078, LUX-017 | The T-22 spike proves JobRunr; the skeleton wires it | Spike report T-22 |
| D-24 | LUX-032 | Sanitiser in the content pipeline | `ContentSanitiserTest` |
| D-25 | LUX-035 | Versioned rules, preview and blast-radius guard | `BlastRadiusTest` |
| D-26 | LUX-041 | Sitemaps and `noindex` rules | Structured-data test |
| D-27 | LUX-039, LUX-063 | Product page shows no fake scarcity or MRP; the policy pack states the review rule | Review: honesty checklist (§A12) |
| D-28 | LUX-031, LUX-038 | Top-20 device model and device-first navigation | Coverage report |
| D-30 | LUX-017, LUX-021 | OpenAPI contract and the generated client | CI: client generation |
| D-31 | LUX-043, LUX-017 | Order-lookup session and staff sessions in PostgreSQL | `OrderLookupIdorTest` |
| D-32 | LUX-032, LUX-083 | Staff-written content at Launch; Growth enrichment with a review queue | Evaluation report (Growth) |
| D-33 | LUX-034, LUX-014 | Compliance classes signed, then enforced by the gate | `ComplianceGateTest` |
| D-34 | LUX-017, LUX-090 | Flags from configuration at Launch; the admin UI is Growth | Config test |
| D-35 | LUX-010, LUX-016 | Secrets rotated and held in Secrets Manager | Gitleaks scan |
| D-36 | LUX-017, LUX-020 | Spring Data JDBC and `JdbcClient` in the skeleton and data foundation | Architecture test |
| D-38 | LUX-013, LUX-066 | The decision workshop signs the three scopes; the go-live review confirms nothing outside Launch scope is switched on | Review: Appendix E |
| D-39 | LUX-077 | Request, quote, tolerance, expiry and payment link | `QuoteExpiryTest` |
| D-40 | LUX-052 | Daily supplier list and manual order recording (depends on S-36) | `SupplierListTest` |
| D-42 | LUX-017 | Module skeleton and Modulith verification | `ModularityTest` |
| D-43 | LUX-076, LUX-081 | Census and curation timing set the catalogue size | Reports T-20, T-21 |
| D-44 | LUX-013, LUX-025 | Effort is signed at the baseline and re-based after Phase 2 (the first sync and mirror tickets finish) | Review: re-base note at G1 |

### Part 2 §32.4 The first 10 working days

| Day | Actions |
|---|---|
| 1 | - Ask Sunsky to rotate the key and secret (LUX-010).<br>- Send the §35.2 questions (LUX-011).<br>- Book the client workshop (LUX-013). |
| 2 | Save the prototype on its branch and restructure the repository (LUX-012) |
| 3 | - Set up accounts and access (LUX-015).<br>- Contact the CA, customs broker, lawyer and EPR consultant (LUX-014), and ask an insurance broker for a product-liability quote (P-26).<br>- **Start the DLT registration**, which can take weeks.<br>- Start the compliance census (LUX-076, T-20) with the consultant. |
| 4–5 | **Library compatibility spike (LUX-078, T-22)**, then the backend skeleton with Docker Compose (LUX-017). Signing and fixtures in `sunsky-client`, with WireMock (LUX-018). |
| 6 | Client workshop. Record the decisions (including C-37, C-38, C-41, C-44) and update this plan (the next minor version, for example 5.1). Curation timing test on 50 products (LUX-081, T-21). |
| 7–8 | Staging infrastructure as code (LUX-016) and CI pipelines (LUX-022) |
| 9 | First version of the gateway against WireMock (LUX-019). Data foundation migrations (LUX-020). |
| 10 | - **Demo:** staging is healthy, and one signed Sunsky call goes through the gateway using the rotated key from Secrets Manager.<br>- Review the open answers and plan the next iteration. |

### Part 2 §32.5 Critical path and long-lead items

- **Technical critical path:**
  0. census and curation timing set the launch size (LUX-076, LUX-081);
  1. Sunsky answers on images and the time zone (LUX-011);
  2. backfill of the launch partitions (LUX-024);
  3. product modelling and publication (LUX-031, LUX-035);
  4. images (LUX-036);
  5. PDP (LUX-039);
  6. checkout and payments (LUX-046, LUX-047);
  7. import request and quote flow (LUX-077) with payment links (LUX-047);
  8. manual supplier-order console and receiving (LUX-052, LUX-053); the `createOrder` connector stays WireMock-only;
  9. penetration test (LUX-059);
  10. go-live (LUX-066).
- **Long-lead items. Start them in week 0:**

  | Item | Lead time [Estimate] |
  |---|---|
  | Compliance answers and registrations (EPR, any certificates); the census sign-off | Weeks to months |
  | Funding route for the Sunsky balance approved by the CA (C-38, P-24) | Weeks |
  | Product-liability insurance quote and binding (C-39, P-26) | Weeks |
  | DLT registration for SMS | Days to weeks |
  | Razorpay live activation (KYC) | Days |
  | Shiprocket KYC | Days |
  | Merchant Center review | Days to weeks |
  | Trademark filing | Filing is immediate; registration takes months |
  | The penetration-test booking | 2–4 weeks ahead |

### Part 2 §32.6 Launch readiness

The go/no-go checklist is **Appendix E**. Launch happens only when every item is green or has a written, owner-approved exception.

<!-- END GENERATED FROM PART 2 -->

---

# 23. Developer correction register — decisions that override older wording

1. **Catalogue scale:** 2,167,019 is the audited count of valid supplier SKU records, not a guaranteed count of sellable products or storefront pages. The estimate of approximately 850,000 grouped product pages must be validated by actual import/grouping.
2. **Supplier status:** import valid and out-of-stock records; preserve deleted records as tombstones/history where useful. Unknown statuses are quarantined. Confirm exact status semantics with Sunsky.
3. **Lead time:** `leadTimeLevel=1` requires written clarification before it is used to determine checkout eligibility.
4. **Freshness:** the observed 47k–71k daily changes do not prove that a 15-minute or two-hour update SLA is achievable. Benchmark the complete pipeline and publish a measured service target.
5. **Completeness:** do not accept unexplained catalogue gaps under a percentage threshold. Reconcile all known partitions and record every unresolved discrepancy.
6. **Infrastructure:** do not start with a complex multi-service/high-availability stack. Launch is single-AZ with point-in-time recovery and a timed restore (SLO 99.5%, D-46); Multi-AZ (99.9%) is a Growth item or follows a written order threshold (C-42).
7. **Database version:** use a stable, generally available managed database release supported by the selected provider. Do not use preview-only database versions in production.
8. **Frontend:** repository inspection decides whether the current Vite or Next.js work is retained. Keep one production storefront.
9. **Fulfilment:** warehouse, dropship, import-on-order, importer-of-record and returns are client decisions requiring supplier/professional confirmation.
10. **Pricing:** any example margin, discount or rupee price is illustrative until the client and finance/customs professionals approve the complete cost model.
11. **Checkout:** if live price/availability cannot be verified, do not charge. For import lines the flow is request, fresh quote, then a payment link (Part 2 §13.0, D-39); stocked lines depend on own stock. The earlier "live quote at checkout, pay, then verify" flow is retired.
12. **Supplier order creation:** the endpoint has never been observed and is never called live in testing. The Launch build has no live call; a person orders on Sunsky's website and records the number (D-40). Live ordering is Growth work and needs an Owner decision (C-23) and Sunsky's written test and cancel procedures (S-17, S-18, S-19). Unknown outcome means manual reconciliation, not automatic retry.
13. **Image rights/quota:** full-catalogue image download is blocked on written confirmation of permitted use, API quota and storage economics.
14. **Compliance:** category-specific requirements must be confirmed by qualified professionals; do not hard-code broad legal conclusions from a generic category label.
15. **Budget and timeline:** estimates must be reworked using actual pilot benchmarks and chosen fulfilment model. Separate engineering labour, infrastructure, supplier spend, logistics, compliance, marketing and payment/order costs.
16. **Supplier VIP threshold:** treat the reported US$2,000 rolling 180-day purchase threshold as a supplier-programme eligibility condition to confirm, not as a fixed monthly software subscription. Plan purchases at about US$400 a month so the alert line (120%) holds (Part 2 §33.5).
17. **Catalogue base:** `leadTimeLevel=1` is on 880,557 valid SKUs. If they stay hidden, 1,286,462 valid SKUs remain and every stage size is computed on that base (Part 2 §A1).
18. **Phases and gates:** there is one phase table (this handbook §17 and Part 2 §A11). The ticket groups of Part 2 §32 are work packages W0 to W7 and sit inside those phases.
19. **Pricing:** the payment fee is charged on the gross amount, margin is a share of the net price, and import IGST is shown both ways (creditable and not). The default configuration treats IGST as a cost until the CA decides. Tests use named fixtures, never a headline number (Part 2 §12.3, §24.2).
20. **Delivery promise:** the ETA is a range from the formula (12–27 days for import-on-order, 15–30 with Sunsky's cheapest method), never a single date and never "10–20 days". Cash on delivery is Growth (LUX-087) and applies to own-stock items only. 2–4 day delivery and 7-day replacement apply to own-stock items only until the Owner approves more (Part 2 §A12).
21. **Compliance:** classification is default-deny. A category that is not clearly `NONE` and signed by a qualified person cannot publish (Part 2 §21 row 25).
22. **Search:** Meilisearch Community Edition is one instance with no replication. High availability needs the Enterprise Edition (not free for production), Meilisearch Cloud or another engine. The index is always rebuildable from PostgreSQL (Part 2 §A4, §15.5).
23. **Platform versions:** Java 25, Spring Boot 4.2 (not 4.0 or 4.1), PostgreSQL 18, Next.js 16. There is no PostgreSQL 19 claim. Re-check at G0 (Part 2 §A4.1).
24. **Legal and tax items:** an item labelled [Open] or [Verified-S] needs a professional's written answer before the feature that depends on it ships (Part 2 §35.6, R-32).
25. **Layout, modules and tables:** the repository layout, the module names and the table names are Part 2 §25, §8.3 and §10. Sections 3 and 4 of this handbook map their older names to them.
26. **Sessions:** Spring Session on PostgreSQL (JDBC) at the Lean and Launch tiers, on Valkey only at the Scale tier (Part 2 D-06, D-31). At Launch there are only short order-lookup sessions and staff sessions.
27. **Search and facet pages:** one indexing signal per URL. Single facets are `noindex,follow`; multi-select, sort and `/search` are blocked in `robots.txt` (Part 2 §17.1).
28. **Scopes (D-38):** Launch, Growth and Scale. A ticket has exactly one scope (Part 2 §32.3a). Do not build a Growth or Scale item while a Launch item is unfinished.
29. **Effort (D-44):** Launch effort is the sum of ticket size bands, 192–326 person-days. The 45–94 working-day figure is withdrawn.
30. **Modules (D-42):** seven modules plus `shared`; the old 21 modules are areas that keep their own schemas.
31. **Identity (D-41):** no customer password at Launch. Guest checkout with OTP order lookup. Accounts are Growth.
32. **Admin (D-10):** the `(admin)` route group of the storefront app, served only on `admin.luxtronics.in`; `www` returns 404 for `/admin`. There is no `apps/admin`.
33. **Catalogue size (D-43):** 500–3,000 products at Launch, sized after the compliance census T-20 and the curation timing T-21. Stage A (25,000–50,000) is Scale scope.
34. **Money guards (D-45):** the return and defect allowance, the per-order contribution floor and the minimum basket are inputs the Owner must supply (C-44). Until then pricing uses conservative defaults and no price is published without a measured landed cost.

---

# 24. How to use Part 1 with Part 2

1. Read Part 2 to understand the full project and decisions. Precedence is set only by Part 2 §A0.2.
2. Read this handbook to determine the implementation sequence. Section 22 is generated from Part 2; never edit it by hand.
3. Resolve all `OPEN` decisions before coding dependent functionality. Each has an owner, a blocked task and a default in the registers under `docs/v5/`.
4. Work one phase and one bounded ticket at a time.
5. Demonstrate evidence at every phase gate.
6. Update the ADRs, runbooks and both plan documents when a decision changes.

**The first engineering actions are repository discovery, the compliance census and a 2,000–5,000 SKU pilot — not a full-catalogue import, not a cloud upgrade, not payment automation and not a live supplier order.**
