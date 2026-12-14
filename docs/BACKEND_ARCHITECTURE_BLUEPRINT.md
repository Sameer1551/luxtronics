# Luxtronics Backend Architecture Blueprint

| | |
|---|---|
| **Document** | `docs/BACKEND_ARCHITECTURE_BLUEPRINT.md` |
| **Pair** | `docs/FRONTEND_ARCHITECTURE_BLUEPRINT.md` (same architecture, same API names, same module ownership) |
| **Basis** | The repository at branch `chore/LUX-012-monorepo` (staged, uncommitted), Master Plan v5.1 (`docs/Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md`, called "the Plan"), Developer Handbook v3.1 (called "the Handbook"), and `AGENTS.md` |
| **Status** | Proposal for Owner review. Nothing in this file changes a decision. Items marked `[Proposal]` are this blueprint's own design. |
| **Audience** | Developers and AI coding agents who will build the Luxtronics backend |
| **Scope** | Launch is specified in full. Growth and Scale items are listed and reserved, not specified in build detail (AGENTS.md rule 13) |

> **How to read this document.** Every statement carries a label (see "Labels" in the shared canon, section 2). `EXISTS` means the file is on disk today. `NEW` means proposed. If you only read one part, read section 1 (ground rules) and Part A.

---

## Table of contents

1. Ground rules and what was verified
2. Shared canon (labels, modules, routes, API index, cache tags)
3. Part A: Architecture (modular monolith, layers, facades, events, roles)
4. Part B: Maven and Java package tree
5. Part C: Database
6. Part D: Sunsky integration (20 points)
7. Part E: Product and catalogue
8. Part F: Pricing engine
9. Part G: Commerce and orders
10. Part H: API architecture
11. Part I: Jobs and events
12. Part J: Security and reliability
13. Part K: Testing
14. Shared architecture diagrams and contract examples
15. Repository reality check and conflict register
16. Requirements traceability
17. Implementation roadmap
18. Final validation, open decisions and Owner approvals
19. Deep-dive addendum: evidence closure, corrections, new conflicts X-29 to X-37
20. Catalogue of existing files (backend, infrastructure, CI, packages)
21. Call chains, module graph, database ownership, job and event graph
22. Redis / Valkey and cache evaluation per use case
23. Threat register
24. Failure-scenario matrix
25. Technology decision register, CI gates, architectural decision register
26. Launch / Growth / Scale / Optional / Open / Not-recommended classification
27. Additional diagrams (deployment, Sunsky integration)
28. Cross-Application Integration Architecture (shared with the frontend blueprint)
29. Quality review tied to files

---

# 1. Ground rules and what was verified

## 1.1 Rules from the request that this blueprint obeys

| # | Rule | How this document obeys it |
|---|---|---|
| R1 | The storefront never calls Sunsky. All supplier traffic is backend. | Only `supplier` calls Sunsky, only through `SunskyGateway` (Part D). CI fails if `SUNSKY_` appears under `apps/` or `packages/` (Plan App. C). |
| R2 | Never call Sunsky's live `createOrder`. Launch supplier ordering is manual. | No endpoint, job, class or flag in the Launch build submits a supplier order. A person orders on Sunsky's website and records the number (Part G.6). `NoLiveCreateOrderTest` (REQ-28) enforces it. |
| R3 | No microservices, Redis, Kafka or other extra infrastructure without a documented requirement and an approved ADR. | One Spring Boot jar, two roles. PostgreSQL carries queues, locks, sessions, rate-limit state, search and the outbox. Valkey, Meilisearch and a second service are listed as Scale options with their measured triggers only (Plan §23.5, D-07). |
| R4 | Do not modify application source code, existing configuration, the database or the current frontend. | This task created two documents and nothing else. Every file in the trees below is labelled **EXISTS** or **NEW**. |
| R5 | Label facts as confirmed, assumption, proposal or open. Never invent Sunsky capabilities. | The label legend is in section 2. Sunsky behaviour is quoted from Plan §4 (F1–F32) with the Plan's own evidence label. Anything unverified is `[Open]` and the design works for either answer (AGENTS.md rule 16). |
| R6 | Never silently change a decision. | Every disagreement between the README, the Handbook, the Plan and the code is a row in section 15. This document follows the stated source and says why. |

## 1.2 Stack `[Decision]` (Plan §A, D-xx) and its verification state

| Item | Value | State |
|---|---|---|
| Language | Java 25 | `[Assumption]`. Only Java 21 was verified on this machine; REQ-42 / T-22 prove that the stack runs on 25 (conflict X-13). |
| Framework | Spring Boot 4.2, Spring Modulith | `[Decision]`. The skeleton uses Spring Boot starters and `spring-modulith-starter-core` (`backend/app/pom.xml`, **EXISTS**). |
| Build | Maven multi-module: `backend/pom.xml` with `app` and `sunsky-client` | `[Confirmed]` |
| Database | PostgreSQL 18, Flyway | `[Decision]`. No migration exists yet (`db/migration/` is empty). |
| Data access | Spring Data JDBC with `JdbcClient` for queries; no JPA | `[Decision]` (Plan §8.2). |
| Jobs | JobRunr (jobs) + ShedLock (cron singletons) | `[Decision]`. Not yet in `pom.xml`. |
| Roles | `api` and `worker` from the same jar | `[Decision]` (Plan §8.4). |

## 1.3 Evidence base and its limits (read this before trusting any number)

The Plan and Handbook together are about 1 MB. They were **not all read**. What was read in full or in the relevant part is listed here so that a reviewer can tell what to double-check.

| Source | Read | Not read (or only skimmed) |
|---|---|---|
| Plan v5.1 | §4 Sunsky facts, §5 decision log, §7 catalogue strategy, §8 architecture, §9 integration incl. J1–J15, §10 data model, §11.1–11.7, §12 pricing, §13 fulfilment, §15.0 search, §16 images, §19 payments, tax and invoicing, §20 identity, security and privacy, §24.2–24.6, §25.6–25.7, §26.1–26.3, §31.5, §32.1–32.3a, Appendix C | §11 beyond 11.7, §14, §17, §18, §21, §22, §24.1, §27 (except the revalidation summary in the shared canon), §28–§31, §33–§38, appendices other than C |
| Repository | `backend/` tree and `app/pom.xml`; `apps/storefront` config and file listing | Test sources (the directories are empty), `docs/v5/*`, `docs/upgrade/*` beyond `pricing_scenarios.py` existing |
| Handbook v3.1 and the Sunsky audit | Referenced through the Plan | Not read directly |

Consequence: wherever this blueprint cites "Plan §x" for a behaviour, that section was read. Wherever a subsection of the Plan is not in the "Read" column (for example payments in §19 and tax in §19.5), this document follows the table rows and REQ rows that were read and marks the detail `[Open]` or `[Assumption]`.

---


---

# 2. Shared canon

The shared canon (labels, ownership table, module map, event list, canonical route map, canonical API index, webhook index, admin groups, cache tags, Owner items) is printed in full below. **It is identical in the frontend blueprint.** It is placed here so that this file is self-contained. Detail of each endpoint is in Part H of this file and in section 7 (Part E) of the frontend blueprint.

## Shared canon (identical in both blueprints)

Both blueprints describe one architecture. This section is the contract between them. If the two documents ever disagree, this section wins, and then Plan §26.2–§26.4.

### Labels used in every table

| Label | Meaning |
|---|---|
| `[Confirmed]` | Read directly from the repository or from a Plan row marked confirmed |
| `[Decision]` | A decision recorded in the Plan's decision log (D-nn) but not yet ratified by an Owner ADR |
| `[Assumption]` | Believed true, not verified. A test or a question (S-nn, T-nn, C-nn) will settle it |
| `[Proposal]` | This blueprint's own design, consistent with the Plan, not stated in it |
| `[Open]` | Unknown. The design works for either answer |
| **EXISTS** | The file or directory is on disk today |
| **NEW** | Proposed. Not on disk |
| **L / G / S** | Launch / Growth / Scale scope (Plan §A13) |

### The platform in one picture of ownership

| Concern | Owner | Never |
|---|---|---|
| Money, tax, availability, ETA, publication decisions | Backend (`pricing`, `tax`, `inventory`, `catalog`) | Storefront computes none of these |
| Supplier (Sunsky) calls, signing, secret | Backend `supplier` module through `SunskyGateway` only | Storefront or browser never calls Sunsky |
| Presentation, routing, SEO markup, forms, accessibility | Storefront (`apps/storefront`) | Backend returns no HTML except sanitised `descriptionHtml` |
| Staff tools | `(admin)` route group of the storefront app on `admin.luxtronics.in`, calling `/admin/api/v1` | No admin route on a public host |
| Supplier ordering at Launch | A person on Sunsky's website, recorded in the console (D-40) | `createOrder` is absent from the Launch build (REQ-28) |

### Module and area map (Plan §8.3)

Seven modules plus `shared`. Areas are sub-packages that each own one PostgreSQL schema. Event records live in `in.luxtronics.shared.events.<module>`.

| Module | Areas → schema | Responsibility | Scope |
|---|---|---|---|
| `shared` | none | Money, IDs, clocks (IST, Sunsky time), problem errors, security helpers | L |
| `supplier` | `supplier` → `supplier` | `SunskyGateway`, sync jobs, mirror, supplier categories, quotes, callbacks, supplier-order API calls | L (ordering call: G) |
| `catalog` | `catalog`, `media`, `search`, `content`, `seo`, `enrichment` → same-named schemas | Products, variants, taxonomy, devices, publish rules, images, search, CMS, redirects/sitemaps; enrichment is G | L (enrichment G) |
| `pricing` | `pricing`, `tax` → same-named schemas | FX, cost model, price calculation, guardrails; GST, invoices, credit notes | L |
| `commerce` | `cart`, `checkout`, `payment`, `order` (schema `sales`), `marketing`, `review` | Cart, checkout, import requests and quotes, payments, orders; marketing and reviews are G | L (marketing, review G) |
| `fulfillment` | `fulfillment`, `inventory` | Allocation, supplier-order list and recording, receiving, shipments, returns logistics; stock and ETA | L |
| `customer` | `customer`, `notification` | Order-lookup OTP, consents, privacy requests; templates and channels; accounts are G | L (accounts G) |
| `ops` | `admin`, `reporting` | Staff, roles, TOTP, audit, settings, flags; read models and exports | L |

### Domain events (Plan §8.3, §8.5)

`SupplierBatchApplied`, `SupplierImagesChanged`, `SupplierOrderStatusChanged`, `QuoteRequested`, `QuoteReceived`, `SupplierOrderApproved` (supplier/fulfillment); `ProductPublished`, `ProductUpdated`, `ProductUnpublished`, `ProductRetired`, `CategoryChanged`, `MediaReady`, `MediaFailed`, `ContentPublished` (catalog); `PriceChanged`, `PriceGuardrailTripped`, `FxRateUpdated`, `InvoiceIssued` (pricing); `CheckoutCompleted`, `PaymentCaptured`, `PaymentFailed`, `RefundRequested`, `RefundProcessed`, `OrderPlaced`, `OrderPaid`, `OrderCancelled`, `OrderLineStatusChanged` (commerce); `GoodsReceived`, `ShipmentDispatched`, `ShipmentStatusChanged`, `ReturnReceived`, `StockChanged`, `AvailabilityChanged` (fulfillment); `ConsentChanged`, `ErasureRequested` (customer). Growth only: `EnrichmentApproved`, `ProductReadyForEnrichment`, `CustomerRegistered`.

### Canonical route map (storefront, customer-facing)

Plan §14.1 and §25.3. "Render" is the strategy in §27.1. "Idx" is indexability (§17.1). All routes below are **NEW** unless a different status is written. The demo's equivalents are mapped in the frontend blueprint §D.

| Route | Purpose | Render | Idx | Backend calls | Scope |
|---|---|---|---|---|---|
| `/` | Home | Cached, tag `home` | Yes | SF-30, SF-01 | L |
| `/c/{l1}[/{l2}[/{l3}]]` | Category listing | Cached shell + URL-driven facets, tag `category:{id}` | Yes if ≥12 published products; single-facet `noindex,follow` | SF-02, SF-05 | L |
| `/p/{slug}-{id}` (`?v={variantId}`) | Product page | Cached, tag `product:{id}`; price/ETA islands | Yes if quality ≥60 and ≥3 images | SF-03, SF-04, SF-09 | L |
| `/d/{brand}[/{model}[/{category}]]` | Device hub | Cached, tag `device:{id}` | Yes if ≥12 published products | SF-07, SF-08, SF-05 | L |
| `/b/{brand}` | Brand page | Cached | Quality gate | SF-05 | G (route reserved) |
| `/collections/{slug}` | Curated collection | Cached, tag `content:{slug}` | Quality gate | SF-32 | G (route reserved) |
| `/guides/{slug}` | Guide | Cached, tag `content:{slug}` | Yes | SF-32 | L (launch guides) |
| `/search` | Search results | Per request, private | `noindex`, blocked in `robots.txt` | SF-05, SF-06 | L |
| `/cart` | Cart | Per request, private | `noindex` | SF-10..13, SF-09 | L |
| `/request` | Import request form | Per request, private | `noindex` | SF-15 | L |
| `/request/{requestNo}` | Request status, quote, pay link | Per request, private | `noindex` | SF-22/23, SF-16, SF-17 | L |
| `/checkout` | Checkout (stocked lines) | Per request, private | `noindex` | SF-18..21 | L |
| `/checkout/success/{orderNo}` | Confirmation | Per request, private | `noindex` | SF-24 | L |
| `/track` | Order or request lookup by OTP | Per request, private | `noindex` | SF-22..27 | L |
| `/privacy-request` | Access or erasure request | Per request | `noindex` | SF-22/23, SF-28 | L |
| `/shipping`, `/returns`, `/privacy`, `/terms`, `/grievance`, `/about`, `/contact` | Policy and info pages | Cached, tag `content:{slug}` | Yes (`/contact` form: SF-29) | SF-31, SF-29 | L |
| `/marketplaces/{channel}` | Marketplace trust pages | Cached | Yes | SF-31 | L |
| `/sitemap_index.xml`, `/sitemaps/[file]` | Sitemaps | Generated hourly | n/a | Proposal P-SEO-1 (below) | L |
| `/api/revalidate` | Backend → storefront cache invalidation | Route handler, HMAC | n/a | called by backend | L |
| `/api/health` | Storefront liveness | Route handler | n/a | none | L |
| `/admin/**` | Staff console | Per request, private | `noindex`, 404 on non-admin hosts | `/admin/api/v1/*` | L |
| `/account/**`, `/login`, `/orders/**`, `/wishlist` | Customer accounts | — | — | SF-G1..G3 | **G (LUX-086). Not built at Launch** |

### Canonical storefront API index

`/api/v1`, JSON, camelCase, RFC 9457 problems, cursor pagination (Plan §26.1). The detail of each call is in the frontend blueprint §E and the backend blueprint §H. Where §8.6 and §26.2 differ, §26.2 is used (conflicts X-04 and X-05).

| ID | Method | Path | Owner module.area | Scope | Auth |
|---|---|---|---|---|---|
| SF-01 | GET | `/menu` | catalog.catalog | L | Public |
| SF-02 | GET | `/categories/{path}` | catalog.catalog | L | Public |
| SF-03 | GET | `/products/{id}` | catalog.catalog + pricing + inventory (composed by catalog facade) | L | Public |
| SF-04 | GET | `/products/{id}/related` | catalog.catalog | L | Public |
| SF-05 | GET | `/search` | catalog.search | L | Public |
| SF-06 | GET | `/search/suggest` | catalog.search | L | Public |
| SF-07 | GET | `/devices` | catalog.catalog | L | Public |
| SF-08 | GET | `/devices/{brand}/{model}` | catalog.catalog | L | Public |
| SF-09 | POST | `/availability/check` | fulfillment.inventory | L | Public |
| SF-10 | GET | `/cart` | commerce.cart | L | Guest cookie |
| SF-11 | POST | `/cart/items` | commerce.cart | L | Guest cookie |
| SF-12 | PATCH | `/cart/items/{id}` | commerce.cart | L | Guest cookie |
| SF-13 | DELETE | `/cart/items/{id}` | commerce.cart | L | Guest cookie |
| SF-14 | POST, DELETE | `/cart/coupon` | commerce.cart | **G** (coupons are not Launch) | Guest |
| SF-15 | POST | `/import-requests` | commerce.checkout | L | Guest + Turnstile + `Idempotency-Key` |
| SF-16 | GET | `/import-requests/{requestNo}` | commerce.checkout | L | Lookup session |
| SF-17 | POST | `/import-requests/{requestNo}/accept` | commerce.checkout + payment | L | Lookup session + `Idempotency-Key` |
| SF-18 | POST | `/checkout/sessions` | commerce.checkout | L | Guest cookie |
| SF-19 | PATCH | `/checkout/sessions/{id}` | commerce.checkout | L | Same guest session |
| SF-20 | POST | `/checkout/sessions/{id}/place-order` | commerce.checkout | L | Same guest session + `Idempotency-Key` |
| SF-21 | POST | `/payments/razorpay/verify` | commerce.payment | L | Same guest session |
| SF-22 | POST | `/lookup/otp/send` | customer.customer | L | Turnstile, rate-limited |
| SF-23 | POST | `/lookup/otp/verify` | customer.customer | L | Rate-limited |
| SF-24 | GET | `/lookup/orders/{orderNo}` | commerce.order | L | Lookup session |
| SF-25 | POST | `/lookup/orders/{orderNo}/cancel` | commerce.order | L | Lookup session |
| SF-26 | POST | `/lookup/orders/{orderNo}/returns` | commerce.order + fulfillment | L | Lookup session |
| SF-27 | GET | `/lookup/orders/{orderNo}/invoices/{invoiceNo}` | pricing.tax | L | Lookup session |
| SF-28 | POST | `/privacy-requests` | customer.customer | L | Turnstile + fresh OTP |
| SF-29 | POST | `/contact` | customer.notification | L | Turnstile |
| SF-30 | GET | `/content/home` | catalog.content | L | Public |
| SF-31 | GET | `/content/pages/{slug}` | catalog.content | L | Public |
| SF-32 | GET | `/content/guides/{slug}` | catalog.content | L | Public |
| SF-33 | GET | `/health` | shared / ops | L | Public |
| SF-G1 | GET, POST | `/orders`, `/orders/{orderNo}` (+ cancel, returns, invoices) | commerce.order | G (LUX-086) | Session |
| SF-G2 | POST | `/auth/otp/send`, `/auth/otp/verify`, `/auth/login`, `/auth/google`, `/auth/logout` | customer.customer | G | Public |
| SF-G3 | GET, PATCH | `/me`, `/me/addresses`, `/me/devices`, `/me/wishlist`, `/me/preferences`, `/me/data-requests` | customer.customer | G | Session |
| SF-G4 | POST | `/alerts` | commerce.marketing | G | Guest |

**Gaps found in the Plan's endpoint list (both blueprints treat these as `[Proposal]` and flag them):**

| Id | Gap | Proposal | Why |
|---|---|---|---|
| P-SEO-1 | The Plan says the `seo` area owns `sitemap_segment` and redirects, but §26.2 has no endpoint the storefront can call to render sitemaps or apply redirects | `GET /api/v1/seo/sitemaps/{file}` (returns URL entries with `lastModified`) and `GET /api/v1/seo/redirects?cursor=` (consumed at build or by `proxy.ts` cache) | Sitemaps and redirects must come from the backend because indexability is decided there (§17.1) |
| P-RET-1 | §26.2 says return photos use a pre-signed URL but lists no endpoint for it | `POST /api/v1/lookup/orders/{orderNo}/returns/uploads` → `{uploadUrl, objectKey, expiresAt}` | Photos must not pass through the API |
| P-CFG-1 | The storefront needs the public Razorpay key id and Turnstile site key at runtime | Razorpay key id is returned inside the SF-20 and SF-17 responses; Turnstile site key is `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public by design) | No secret is involved |
| P-EDGE-1 | Pincode serviceability for the header "Deliver to" control | Same endpoint as SF-09 with `lines: []` returns `serviceable` and a generic range | Avoids a new endpoint |

### Webhook API index (`/webhooks/{provider}`, machines only)

| ID | Path | Auth | Owner | Scope |
|---|---|---|---|---|
| WH-01 | `POST /webhooks/razorpay` | HMAC-SHA256 of raw body, inbox table, idempotent | commerce.payment | L |
| WH-02 | `POST /webhooks/shiprocket` | Shared secret header | fulfillment.fulfillment | L |
| WH-03 | `POST /webhooks/sunsky/{token}/order/{shipped\|cancelled\|tracking}` | **Unsigned.** Path token, rate and size limits. A hint only: queues `RefreshSupplierOrder` | supplier | L |
| WH-04 | `POST /webhooks/msg91` | Provider secret | customer.notification | L |
| WH-05 | `POST /webhooks/whatsapp` | Provider signature | customer.notification | G |

### Admin API groups (`/admin/api/v1`, Plan §26.3)

AD-01 Overview (`dashboard`, `me`) · AD-02 Supplier mirror and sync (`mirror`, `sync/*`) · AD-03 Catalogue (`products`, `categories`, `mappings`, `devices`, `attributes`, `compliance-docs`, `compliance/census`) · AD-04 Publishing (`publish-rules`, `stages`) · AD-05 Enrichment (G) · AD-06 Pricing (`pricing/*`) · AD-07 Media and search (`media/*`, `search/*`) · AD-08 Requests and orders (`import-requests*`, `orders*`, `fraud/*`) · AD-09 Supplier ordering and fulfilment (`supplier-orders/lists*`, `inventory*`, `receipts`, `receiving/*`, `shipments*`, `returns*`; `supplier-orders/batches/{id}/submit` is **G and absent at Launch**) · AD-10 Money (`refunds*`, `settlements`, `invoices`, `credit-notes`, `supplier-funding/topups`) · AD-11 Customers (`customers*`, `data-requests*`) · AD-12 Content and marketing (`content/*`, `guides`, `coupons`, `promotions`, `feeds`, `seo/redirects`) · AD-13 Reports (`reports/*`) · AD-14 Settings and audit (`settings`, `audit-log`, `staff`, `roles`). Rows AD-13 and AD-14 are named from the Plan §18/§26.3 prose; their exact paths are `[Open]` until §26.3's tail is generated into OpenAPI.

### Cache tags and revalidation (Plan §27.3)

Tags: `product:{id}`, `category:{id}`, `device:{id}`, `home`, `menu`, `content:{slug}`. The backend batches up to 500 tags every 2 s and calls `POST /api/revalidate` with `X-Lux-Timestamp` and `X-Lux-Signature` (HMAC-SHA256 of `timestamp + "." + body`, secret `REVALIDATE_HMAC_SECRET`). The route rejects a timestamp older than 5 minutes and calls `revalidateTag(tag, profile)`. **Profile per tag class (conflict X-22):** `{ expire: 0 }` for `product:{id}` and `category:{id}` when the change is a price, availability or publication change (the next request must block on fresh data, REQ-12); `"max"` (stale-while-revalidate) for `home`, `menu`, `content:{slug}` and image-only changes. The signed payload therefore carries `{ tag, profile }` pairs `[Proposal]`. `cacheLife` profiles: product 1 h / 1 d, category 15 min / 1 d, content 1 d / 7 d. REQ-12: an internal price change is visible on the first PDP request 60 s after commit `[Assumption]` (the bundled Next docs state that `{ expire: 0 }` never serves stale content; LUX-040 proves it end to end). Supplier-originated price changes are **indicative** (REQ-55) and carry no one-minute promise.

### Decisions that this blueprint does not make (Owner items)

These come from the Plan's question register. Both documents design for either answer. They are collected for the Owner in the last section of each blueprint.

C-02 launch catalogue size · C-04 COD (Growth) · C-10 INR-only display currency · C-22 dark theme · C-23 live `createOrder` · C-26 early browse-only launch · C-37 request-then-pay vs instant checkout · C-38 supplier funding route · C-39 insurance · C-41 fraud rule set and stop criteria · C-42 Multi-AZ · C-44 contribution floor and minimum basket · S-05, S-06, S-13, S-14, S-17, S-18, S-19, S-34, S-36 (Sunsky answers). The Owner's decisions D-xx remain "Plan decision, no ADR" until an ADR is signed.


---


# 3. Part A: Architecture

## A.1 Shape of the system `[Decision]` (Plan §8.2–§8.4)

One deployable: a Spring Boot **modular monolith** built from one jar. The jar starts in one of two **roles**, chosen by a Spring profile. There is no second service, no message broker and no cache server at Launch (request R3).

```
                     +-----------------------------------------------+
  browser / Next.js  |  luxtronics.jar  (profile "api")              |   public API  /api/v1
  staff console  --> |    web layer, auth, rate limits, facades      | -- admin API  /admin/api/v1
  Razorpay, Shiprocket|                                               |   webhooks    /webhooks/{provider}
  MSG91, Sunsky hint |                                               |
                     +----------------------+------------------------+
                                            | same PostgreSQL 18
                     +----------------------+------------------------+
                     |  luxtronics.jar  (profile "worker")           | -- Sunsky (only here and P0 checks)
                     |    JobRunr server, ShedLock, sync, media,     | -- object storage (R2 or S3)
                     |    price recompute, notifications, reports    | -- FX provider, SES, MSG91
                     +-----------------------------------------------+
```

| Question | Answer | Label |
|---|---|---|
| How many databases | One PostgreSQL 18 instance, one schema per area, no cross-schema foreign keys (A.4) | `[Decision]` |
| How is background work queued | JobRunr, with its tables in the same PostgreSQL | `[Decision]` |
| How are cron singletons kept single | ShedLock (table `shedlock`) for `@Scheduled` methods; JobRunr's own server election for recurring jobs | `[Decision]` |
| How do modules talk | Facade method calls (synchronous, in-process) or domain events (after commit, at-least-once) | `[Decision]` |
| Where do rate-limit state, sessions, OTP state and the search index live | PostgreSQL (`gateway_bucket`, `spring_session*`, `customer.otp_challenge`, `search.document`). Valkey and Meilisearch are Scale options with measured triggers (Plan §23.5, D-06, D-07) | `[Decision]` |
| How does the storefront reach the backend | Server components call `API_BASE_URL` server to server; browser islands call `NEXT_PUBLIC_API_BASE_URL` with CORS and credentials (X-02, Plan App. C) | `[Confirmed]` in the Plan |
| Where is the live Sunsky secret readable | `worker` always; `api` only for P0 interactive checks (Plan §20.4) | `[Decision]` |

## A.2 Current state on disk `[Confirmed]`

| Item | State |
|---|---|
| `backend/pom.xml` | **EXISTS**. Parent `spring-boot-starter-parent` 4.2.0, `java.version` 25, `spring-modulith.version` 2.2.0, modules `sunsky-client` and `app`. Quality plugins are deferred to LUX-017 after spike T-22 |
| `backend/app` | **EXISTS**. `LuxtronicsApplication` with `@Modulithic(sharedModules = "shared")`; `package-info.java` for `catalog`, `commerce`, `customer`, `fulfillment`, `ops`, `pricing`, `shared`, `supplier`; empty directories `catalog/{catalog,content,enrichment,media,search,seo}` and `shared/{config,events}` |
| `backend/app` resources | **EXISTS**. `application.yml` (only `spring.application.name`), and `application-{api,worker,local,staging,prod}.yml` that are intentionally empty; empty `db/migration/`, `prompts/enrichment/`, `templates/{email,invoice}` |
| `backend/app` tests | **EXISTS**. `ModularityTests` (runs `ApplicationModules.verify()`); `application-test.yml` (empty); empty `wiremock/{sunsky,razorpay,shiprocket,msg91}` |
| `backend/sunsky-client` | **EXISTS**. A pom with no dependencies; empty packages `in.luxtronics.sunsky.{images,model}`; empty `fixtures/` |
| Dependencies in `app/pom.xml` | Only `sunsky-client`, `spring-boot-starter`, `spring-modulith-starter-core` and test starters. **No** web, JDBC, Flyway, JobRunr, ShedLock, Security, springdoc, Testcontainers or ArchUnit |
| Dockerfile, CI workflow for the backend | None found. `target/` directories are committed (conflict X-16) |

Everything below this line that is not in this table is **NEW**.

## A.3 Modules, areas and ownership `[Decision]` (Plan §8.3, D-42)

The module and area map is in section 2 and is not repeated. Three rules turn it into code:

1. **A module is a top-level package** `in.luxtronics.<module>` (the Spring Modulith unit). Its **root package** is its public surface: the facade interface(s) and DTO records. Everything in sub-packages is internal to the module (Modulith verifies this; `ModularityTests` **EXISTS** and fails the build on a violation).
2. **An area is a sub-package** `in.luxtronics.<module>.<area>` that owns exactly one PostgreSQL schema. Modulith does not check area boundaries inside one module, so they are enforced by an ArchUnit test (`AreaBoundaryTest`, `[Proposal]`): code in one area may call another area of the same module only through that area's `*Facade` type, and never touches its repository, entity or table.
3. **Cross-module calls** use the other module's root-package facade, or a domain event. A module never reads another module's tables. Reads that need data from several modules (the product page) are composed by one facade (`catalog`'s `ProductPageFacade`) that calls the others' facades (SF-03).

Ownership rule of thumb (shared canon): **money, tax, availability, ETA and publication decisions are made only in the backend.** The storefront never computes them.

### Facades `[Proposal: names]`

A facade is a small public interface in the module's root package, implemented by a package-private class in the owning area. A facade method is the unit of transaction and the unit of authorisation (A.6). It accepts and returns records, never entities.

| Facade (root package) | Implemented in | Used by | Examples of methods |
|---|---|---|---|
| `supplier.SupplierFacade` | `supplier` | `catalog`, `pricing`, `commerce`, `fulfillment` | `requestQuote(QuoteLine[])`, `currentSupplierView(itemNo)`, `balanceSnapshot()` |
| `catalog.CatalogFacade` | `catalog.catalog` | `commerce`, `pricing`, `ops` | `product(id)`, `variantSnapshot(variantId)`, `isPurchasable(variantId)` |
| `catalog.ProductPageFacade` | `catalog.catalog` | the web layer | `page(id, variantId?, pincode?)` |
| `catalog.MediaFacade`, `catalog.SearchFacade`, `catalog.ContentFacade`, `catalog.SeoFacade` | the matching area | web layer, `ops` | `urls(assetIds)`, `search(query)`, `page(slug)`, `sitemap(file)` |
| `pricing.PricingFacade` | `pricing.pricing` | `catalog`, `commerce`, `fulfillment` | `priceOf(variantId)`, `priceImportLine(quoteInput)`, `recomputeBatch(variantIds)` |
| `pricing.TaxFacade` | `pricing.tax` | `commerce`, `fulfillment` | `taxFor(line, shipTo)`, `issueInvoice(shipmentId)`, `issueCreditNote(refundId)` |
| `commerce.CartFacade`, `commerce.CheckoutFacade`, `commerce.OrderFacade`, `commerce.PaymentFacade` | the matching area | web layer, `fulfillment`, `ops` | `addItem`, `placeOrder`, `order(orderNo)`, `refund(paymentId, amount)` |
| `fulfillment.InventoryFacade`, `fulfillment.FulfillmentFacade` | the matching area | `catalog`, `commerce`, `ops` | `availability(lines, pincode)`, `reserve`, `recordSupplierOrder`, `receive` |
| `customer.LookupFacade`, `customer.ConsentFacade`, `customer.NotificationFacade` | the matching area | web layer, `commerce` | `sendOtp`, `verifyOtp`, `record(consent)`, `send(template, to, vars)` |
| `ops.AuditFacade`, `ops.SettingsFacade`, `ops.StaffFacade` | `ops.admin` | all modules | `audit(action, entity, before, after)`, `flag(name)`, `can(staff, permission)` |

`[Proposal]`: facade names and method names are indicative. The rule is fixed (A.3); the exact signatures come from the tickets.

## A.4 Layers inside an area `[Proposal]`

Keep it small. An area has at most these sub-packages, and an area that does not need one does not create it:

| Sub-package | Holds | Depends on | Role |
|---|---|---|---|
| `web` | `@RestController` classes, request and response records, Bean Validation, problem mapping | `app` | `api` only (`@Profile("api")`) |
| `app` | Application services: one public method per use case, `@Transactional`, authorisation checks, publishing events | `domain`, `store`, other areas' and modules' facades | both |
| `domain` | Aggregates, value objects, state machines, pure calculations (price formula, ETA, state transitions). No Spring web, no SQL | JDK, `shared` | both |
| `store` | Spring Data JDBC repositories for aggregates; `JdbcClient` query classes for reads, bulk upserts and reports | `domain` | both |
| `job` | JobRunr job classes, `@Recurring` registrations | `app` | `worker` only (`@Profile("worker")`) |
| `listener` | `@ApplicationModuleListener` methods that react to other modules' events | `app` | both |
| area root | The area's own `*Facade` implementation (package-private) | `app` | both |

Rules:
- A controller never calls a repository. A repository never calls a facade.
- Entities never leave `app`. The web layer and other modules see only records.
- **No HTTP call and no object-storage upload inside a database transaction** (Part J.5). Write the intent, commit, then call out (the outbox pattern, A.5).
- Money is `long` paise in domain code; supplier USD is `BigDecimal` with scale 4 (Part F).
- Time comes from an injected `Clock` (`shared`), never `Instant.now()` in a domain class (REQ: tests control time). Sunsky timestamps use a separate converter (Part D.5).

## A.5 Events and the outbox `[Decision]` (Plan §8.5)

- **Mechanism.** Spring Modulith's event publication registry, JDBC flavour (`spring-modulith-starter-jdbc`). Table `event_publication` is created by a Flyway migration. A publisher calls `ApplicationEventPublisher.publishEvent(record)` **inside** the business transaction; the registry stores the publication in the same transaction. A listener annotated `@ApplicationModuleListener` runs after commit in its own transaction. A failed listener leaves the publication incomplete and it is resubmitted (on start-up and by a recurring job).
- **Delivery is at-least-once.** Every listener is idempotent (it records the event id it handled, or its effect is naturally repeatable).
- **Event types** are records in `in.luxtronics.shared.events.<module>` (the only code other modules may import from another module's domain, section 2). The Launch event list is in section 2.
- **Granularity.** Sync emits one `SupplierBatchApplied(batchId, itemNos ≤ 1000)` per applied batch, never one event per SKU (Plan §8.5). Listeners read the changed rows by `batchId`.
- **Heavy work becomes a job.** A listener never does slow work itself. For example `PriceChanged` listeners enqueue a revalidation batch; `SupplierImagesChanged` enqueues image fetches. This keeps the `api` role free of long tasks even when the event was published there.
- **No event externalisation** (no Kafka, SNS or SQS) at Launch (request R3).
- **Retention.** Completed publications are purged after 14 days `[Proposal]`; incomplete ones raise an alert after 15 minutes.

## A.6 Roles and profiles `[Decision]` (Plan §8.4, §25.4)

| Profile | Purpose | Notes |
|---|---|---|
| `api` | Serves `/api/v1`, `/admin/api/v1`, `/webhooks/*`, `/actuator/health`. Enqueues jobs. May call Sunsky for P0 lane checks only | `application-api.yml` **EXISTS** (empty) |
| `worker` | Runs the JobRunr background server, recurring jobs, ShedLock-guarded schedulers, the Sunsky gateway for all lanes, media processing, reports | `application-worker.yml` **EXISTS** (empty) |
| `local`, `staging`, `prod` | Environment values only (URLs, pool sizes, flags). No secrets | **EXIST** (empty) |
| `test` | Test configuration | **EXISTS** (empty) |

A process starts with one role profile and one environment profile, for example `SPRING_PROFILES_ACTIVE=prod,api` (Plan App. C). A laptop runs `local,api` and `local,worker` as two processes, with WireMock in place of every provider.

**What runs where** `[Proposal]` (implemented by `@Profile` on the bean, never by `if` in code):

| Component | `api` | `worker` |
|---|---|---|
| Controllers, security filter chain, CORS, rate-limit filter | yes | no |
| JobRunr `BackgroundJobServer`, recurring job registration | no (enqueue only) | yes |
| JobRunr dashboard | no | yes, bound to localhost, reached through SSM port forward (never public) `[Proposal]` |
| `SunskyGateway` P0 lane | yes | yes |
| `SunskyGateway` P1..P4 lanes | no | yes |
| Modulith listeners | yes | yes |
| `@Scheduled` housekeeping (ShedLock) | no | yes |

Because both roles contain the P0 lane, the gateway's budget (Part D.3) is **shared through PostgreSQL**, not kept in memory.

## A.7 Transactions and consistency rules `[Proposal]`

1. One facade call is one transaction. Calls between modules join the caller's transaction only when they are **reads**; a **write** to another module goes through its facade in its own transaction, or through an event.
2. Isolation: `READ COMMITTED` by default. `SELECT … FOR UPDATE` for counters and allocations (invoice numbers, stock, supplier-list lines). `SERIALIZABLE` is not used at Launch.
3. Idempotency is stored in the database, not in memory (H.8). A repeat returns the first result.
4. State changes use **compare-and-set** (`UPDATE … SET status = :new WHERE id = :id AND status = :old`) so two workers cannot both advance a state. The number of rows updated decides the winner.
5. Optimistic locking (`@Version`) on aggregates that staff and the system both edit (price overrides, publish rules).
6. Nothing deletes business rows. A row ends in a terminal status or is soft-retired (Plan §10.1).

## A.8 Configuration and secrets `[Decision]`

- Properties use `lux.<module>.<area>.<name>` (Plan §26.1), bound to `@ConfigurationProperties` records, validated at start-up (the application refuses to start on a missing required value).
- Secret names are the Plan Appendix C names (for example `SUNSKY_API_KEY`, `RAZORPAY_KEY_SECRET`). Values come from AWS Secrets Manager into the task environment. They are never in a profile YAML, a test, a fixture or a log (AGENTS.md rule 3).
- **`SUNSKY_CREATE_ORDER_ENABLED`** appears in Appendix C ("false in EVERY environment"). `[Proposal]`: in the Launch build the setting is **not read by any code**; a CI check (`NoLiveCreateOrderTest`, REQ-28) fails if the production config sets it to anything but false or absent, and fails if the Launch build contains a `createOrder` call path outside `src/test`. The flag is introduced by ticket LUX-084 (Growth) and not before.
- Feature flags at Launch are environment settings `FEATURE_<NAME>` (D-34), changed by redeploy. The `ops.admin` `feature_flag` table and a flag UI are Growth (REQ-G8).

---

# 4. Part B: Maven and Java package tree

## B.1 Maven layout

```
backend/                                    EXISTS  parent pom, mvnw, .mvn/wrapper
├── pom.xml                                 EXISTS  packaging pom; modules sunsky-client, app; imports spring-modulith-bom
├── sunsky-client/                          EXISTS  plain Java library, no Spring (Plan §25.4)
└── app/                                    EXISTS  the Spring Boot modular monolith
```

`[Proposal]` Do **not** split `app` into one Maven module per business module at Launch. The Plan and the skeleton use one `app` module with Spring Modulith boundaries; separate Maven modules would add build cost and no extra protection beyond `ModularityTests`. Revisit only when a module needs independent deployment (a Scale decision, ADR required).

### Dependencies to add to `backend/app/pom.xml` (all `NEW`; versions are chosen by the T-22 spike, REQ-42, and managed by the Spring Boot and Modulith BOMs where they exist)

| Need | Dependency (artifact family) | Phase |
|---|---|---|
| HTTP API | `spring-boot-starter-web`, `spring-boot-starter-validation`, `spring-boot-starter-actuator` | LUX-017 |
| Database | `spring-boot-starter-data-jdbc`, `postgresql`, `flyway-core`, `flyway-database-postgresql` | LUX-017, LUX-020 |
| Events | `spring-modulith-starter-jdbc` (event publication registry), `spring-modulith-starter-test` (**test**) | LUX-017 |
| Jobs | `jobrunr-spring-boot-starter`, `shedlock-spring`, `shedlock-provider-jdbc-template` | LUX-017, LUX-019 |
| Security and sessions | `spring-boot-starter-security`, `spring-session-jdbc` | LUX-021, LUX-043 |
| Rate limiting | `bucket4j` core with a PostgreSQL-backed proxy manager (JDBC) | LUX-019 |
| OpenAPI | `springdoc-openapi-starter-webmvc-api` (JSON only; no UI in prod) | LUX-017 |
| Content | OWASP Java HTML Sanitizer; Jsoup (parsing supplier HTML) | LUX-032 |
| Media | AWS SDK v2 S3 client (works for R2 through `STORAGE_ENDPOINT`), a metadata and image-dimension reader | LUX-036 |
| PDF | OpenHTMLtoPDF | LUX-048 |
| Quality | Spotless, SpotBugs + FindSecBugs, JaCoCo (parent pom, as its own header comment says) | LUX-017 |
| Tests | Testcontainers (PostgreSQL), WireMock, ArchUnit, JUnit 5, AssertJ | LUX-017 |

`sunsky-client` takes **no Spring dependency**. It needs only the JDK `HttpClient`, a JSON library (Jackson) and a test stack (JUnit, WireMock).

## B.2 Java package tree (`in.luxtronics`)

Legend: **EXISTS** on disk, **NEW** proposed. Scope L/G/S. "Owner" is the module that owns the package.

```
backend/sunsky-client/src/main/java/in/luxtronics/sunsky/
├── SunskyClient.java                 NEW  L  one typed method per Sunsky endpoint; no retry, no throttling (the gateway owns both)
├── Signer.java                       NEW  L  MD5 of parameter values sorted by name, then "@" + secret (F-fact, Plan §4)
├── Envelope.java / ErrorClass.java   NEW  L  parses {result: success|error}; maps empty/HTML replies to the error taxonomy (D.8)
├── Endpoints.java                    NEW  L  endpoint names and parameter names as constants
├── SunskyTimestamps.java             NEW  L  MM/dd/yyyy HH:mm:ss parsing with the configured zone (S-06 open)
├── model/                            EXISTS (empty)  records for list, detail, category, price+freight, bill, balance, order status
└── images/                           EXISTS (empty)  SafeZipReader (limits in D.12), ImageEntry

backend/app/src/main/java/in/luxtronics/
├── LuxtronicsApplication.java        EXISTS  @Modulithic(sharedModules="shared")
├── shared/                           EXISTS  package-info.java present. NOT a business module; usable by all
│   ├── config/                       EXISTS (empty)  @ConfigurationProperties records, Clock bean, profile helpers
│   ├── events/                       EXISTS (empty)  one sub-package per module: supplier, catalog, pricing, commerce, fulfillment, customer
│   ├── money/                        NEW  L  Paise (long), Money record {amountPaise,currency,display}, Usd (BigDecimal scale 4), Bps
│   ├── id/                           NEW  L  order and request number generator (`LX` or `RQ` + yyMMdd + 5 Crockford base32), record numbers
│   ├── time/                         NEW  L  IstClock, SunskyTime
│   ├── problem/                      NEW  L  Problem record (RFC 9457), ProblemException, code catalogue
│   ├── web/                          NEW  L  request-id filter, cursor codec, idempotency interceptor hooks
│   └── security/                     NEW  L  HMAC helpers, constant-time compare, masking, token generators
├── supplier/                         EXISTS  package-info.java; module root holds SupplierFacade + DTOs (NEW)
│   └── supplier/                     NEW  area
│       ├── gateway/                  NEW  L  SunskyGateway, lanes, Bucket4j state, adaptive interval, circuit breaker, api_call_log writer
│       ├── sync/                     NEW  L  list/detail fetch, staging, merge, checkpoints, reconcile
│       ├── quote/                    NEW  L  price and freight quote service (J8, J15)
│       ├── image/                    NEW  L  change-list, fetch queue handoff to media
│       ├── callback/                 NEW  L  WH-03 controller (api), inbox, RefreshSupplierOrder job
│       ├── account/                  NEW  L  balance, bills, VIP spend (J11), coupons (J13), countries (J10)
│       ├── order/                    NEW  G  createOrder connector: tests only until LUX-084. ABSENT from the Launch build path
│       └── job/                      NEW  L  J1–J13, J15 job classes
├── catalog/                          EXISTS  package-info.java
│   ├── catalog/                      EXISTS (empty)  taxonomy, product, variant, devices, publish rules, publication, overrides, blocklist, compliance
│   ├── media/                        EXISTS (empty)  assets, fetch queue, derivatives, imgproxy URL signing
│   ├── search/                       EXISTS (empty)  document builder, query, suggest, synonyms
│   ├── content/                      EXISTS (empty)  HTML cleaner, description scoring, CMS pages, guides, home blocks
│   ├── seo/                          EXISTS (empty)  indexability, redirects, sitemap segments, JSON-LD facts
│   └── enrichment/                   EXISTS (empty)  G (LUX-083). Do not build before the Launch items are done
├── pricing/                          EXISTS  package-info.java
│   ├── pricing/                      NEW  L  FX, duty, freight table, allowance, price calculation, guardrails
│   └── tax/                          NEW  L  HSN, GST split, invoice series, invoice PDF, credit notes
├── commerce/                         EXISTS  package-info.java
│   ├── cart/                         NEW  L
│   ├── checkout/                     NEW  L  sessions, import requests, quotes (schema checkout and sales)
│   ├── payment/                      NEW  L  Razorpay orders, verify, webhook inbox, refunds, settlement import
│   ├── order/                        NEW  L  customer_order, order_line, state machine, cancellations, returns (schema sales)
│   ├── marketing/                    NEW  G
│   └── review/                       NEW  G
├── fulfillment/                      EXISTS  package-info.java
│   ├── fulfillment/                  NEW  L  allocation, supplier-order list and recording, inbound shipment, receiving, shipment, return shipment
│   └── inventory/                    NEW  L  warehouse, stock level and movement, ETA rules, pincodes
├── customer/                         EXISTS  package-info.java
│   ├── customer/                     NEW  L  OTP challenge, lookup session, consent, data request (accounts are G)
│   └── notification/                 NEW  L  templates, channel adapters (MSG91, SES), delivery log, contact form
└── ops/                              EXISTS  package-info.java
    ├── admin/                        NEW  L  staff, roles, permissions, TOTP, audit log, settings, dashboard API
    └── reporting/                    NEW  L  read models, exports, morning email
```

Each `NEW` area follows A.4 (`web`, `app`, `domain`, `store`, `job`, `listener`). Example for one area:

```
in/luxtronics/pricing/                        module root: PricingFacade, PriceView, ImportQuoteInput, ImportQuoteResult (records)
in/luxtronics/pricing/pricing/PricingFacadeImpl.java      package-private
in/luxtronics/pricing/pricing/app/PriceCalculationService.java
in/luxtronics/pricing/pricing/domain/PriceFormula.java    pure Java, no Spring (the §12.2 formula)
in/luxtronics/pricing/pricing/domain/Guardrail.java
in/luxtronics/pricing/pricing/store/VariantPriceRepository.java
in/luxtronics/pricing/pricing/job/RecomputeBatchJob.java  @Profile("worker")
in/luxtronics/pricing/pricing/web/AdminPricingController.java  @Profile("api")
```

## B.3 Resources and tests tree

```
backend/app/src/main/resources/
├── application.yml, application-{api,worker,local,staging,prod}.yml   EXISTS (nearly empty)
├── db/migration/                    EXISTS (empty)  V<yyyyMMddHHmm>__<area>_<change>.sql (C.8)
├── prompts/enrichment/v1/           EXISTS  G (LUX-083)
└── templates/{email,invoice}/       EXISTS (empty)  email bodies, invoice HTML for OpenHTMLtoPDF

backend/app/src/test/
├── java/in/luxtronics/ModularityTests.java            EXISTS
├── java/in/luxtronics/architecture/                   NEW  AreaBoundaryTest, NoLiveCreateOrderTest, NoSecretInLogsTest, NoHttpInTransactionTest
├── java/in/luxtronics/<module>/<area>/...             NEW  unit and integration tests, named as the REQ table says (K.2)
└── resources/wiremock/{sunsky,razorpay,shiprocket,msg91}/   EXISTS (empty)  synthetic stubs only (AGENTS.md rule 12)

backend/sunsky-client/src/test/resources/fixtures/     EXISTS (empty)  recorded-shape fixtures with synthetic data
```

## B.4 Package naming and dependency direction

```
web ──> app ──> domain
          │
          ├──> store ──> domain
          └──> other area/module facades (root-package interfaces only)
job, listener ──> app
```

`domain` imports nothing from Spring web or SQL. `shared` imports from no module. No module imports another module's sub-packages (checked by `ModularityTests`).

---


---


# 5. Part C: Database

## C.1 Conventions `[Decision]` (Plan §10.1) and what this blueprint adds

| Convention | Rule | Label |
|---|---|---|
| Database | One PostgreSQL 18 database `luxtronics`; **one schema per area** (section 2) | `[Decision]` |
| Identifiers | snake_case, singular table names. PK is `bigint generated always as identity`, except the supplier mirror, whose PK is Sunsky's `itemNo` | `[Decision]` |
| Public ids | Product URL uses the numeric id; orders use `order_no` = `LX` + `yyMMdd` + 5 Crockford-base32 characters; import requests use `request_no` (`RQ` + `yyMMdd` + 5 Crockford-base32 + checksum `[Proposal]` pattern, example in EX-06); customers (Growth) use a UUID | `[Decision]` / `[Proposal]` for `RQ` |
| Money | `_paise bigint` (INR, GST-inclusive unless the name says otherwise); `_usd numeric(12,4)` (supplier dollars); percentages in basis points `_bp integer` | `[Decision]` |
| Time | `timestamptz` in UTC. A Sunsky timestamp keeps its raw string in a `_raw` column | `[Decision]` |
| Enums | `text` plus a `CHECK` constraint, never a PostgreSQL enum type | `[Decision]` |
| Common columns | `created_at`, `updated_at` on every table; `version` on mutable aggregates (cart, order, override, publish rule) | `[Decision]` |
| Deletion | No hard deletes. Supplier and catalogue rows change `status`; commerce rows are never deleted and are anonymised when the law allows | `[Decision]` |
| Extensions | `pg_trgm`, `unaccent`, `citext`, `ltree` (first migration) | `[Decision]` |
| Foreign keys | **Inside** a schema: yes. **Across** schemas: no. A cross-schema reference is a plain `bigint` column plus an index, and the owning facade is the only validator `[Proposal]`. The supplier mirror has no foreign keys at all, so bulk `MERGE` stays fast (Plan §10.4) | `[Proposal]`, consistent with Plan §10.4 |
| Data access | Spring Data JDBC aggregates (`@Table(schema = "catalog", value = "product")`), `JdbcClient` for reads and bulk work. `jsonb` columns map through explicit converters. No JPA, no lazy loading | `[Decision]` |
| Time zones in SQL | Never `now()` in business logic that tests must control: the application passes its `Clock` value as a parameter | `[Proposal]` |

## C.2 Schemas, owners and scope

| Schema | Owner (module.area) | Writers | Readers (via facade only) | Scope |
|---|---|---|---|---|
| `supplier` | supplier.supplier | supplier jobs only | `catalog`, `pricing`, `fulfillment`, `commerce` through `SupplierFacade` | L |
| `catalog` | catalog.catalog | catalog + admin API | `commerce`, `pricing`, `fulfillment`, search builder | L |
| `media` | catalog.media | media jobs, admin | catalog, web layer | L |
| `search` | catalog.search | search builder job | web layer | L |
| `content` | catalog.content | admin API, cleaner job | web layer | L |
| `seo` | catalog.seo | seo jobs, admin | web layer | L |
| `enrichment` | catalog.enrichment | enrichment worker | admin | **G** |
| `pricing` | pricing.pricing | pricing jobs, admin | catalog, commerce, fulfillment | L |
| `tax` | pricing.tax | commerce events, fulfillment events | commerce (invoice download) | L |
| `cart` | commerce.cart | web (guest) | commerce | L |
| `checkout` | commerce.checkout | web (guest) | commerce | L |
| `sales` (area `order`) | commerce.order | commerce, staff | fulfillment, customer lookup, reporting | L |
| `payment` | commerce.payment | webhooks, jobs | commerce, finance | L |
| `marketing`, `review` | commerce | — | — | **G** |
| `fulfillment` | fulfillment.fulfillment | staff console, Shiprocket webhook | commerce, reporting | L |
| `inventory` | fulfillment.inventory | staff console, receiving | catalog, commerce | L |
| `customer` | customer.customer | web (OTP), staff | commerce | L (accounts G) |
| `notification` | customer.notification | all modules through `NotificationFacade` | ops | L |
| `admin` | ops.admin | staff console | all (audit) | L |
| `reporting` | ops.reporting | reporting jobs | staff console | L |

Infrastructure tables (no module owns them; created by migrations tied to the library): `event_publication` (Modulith), `jobrunr_*`, `shedlock`, `flyway_schema_history`, `spring_session`, `spring_session_attributes` (Plan §10.1). `[Proposal]` four more, all in schema `infra` (owned by no module; written only through `shared` helpers): `infra.idempotency_record` (24 h, H.8), `infra.rate_limit_bucket` (Bucket4j JDBC state for the app's rate limits, H.9; the gateway's bucket lives in `supplier.gateway_bucket`), `infra.revalidation_queue` (tags waiting to be sent to the storefront, H.6, I.2 HK-01) and `infra.job_run_note` (small free-text notes a job leaves for the console; optional).

## C.3 Table catalogue

The Plan gives full column sketches for eight tables (marked **Plan DDL**). For the rest, the Plan gives the table name and purpose; the columns below are this blueprint's `[Proposal]`, derived from the flows in Parts D–G and the examples in section 14. Real columns come from the migrations and `DATABASE_SCHEMA.md` (AGENTS.md rule 11).

### `supplier` (mirror of Sunsky; layer 1)

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `product` | Exact copy of Sunsky's product. **Plan DDL** | PK `item_no`; `group_item_no`; `category_id`; `status smallint` (1 valid, 2 deleted, 3 out of stock; other values are quarantined, no CHECK); `price_usd`, `org_price_usd`, `price_list jsonb`, `moq`, `lead_time_level`, `warehouse`, `contains_battery`, `pic_count`; `gmt_modified_raw`, `gmt_modified`; four hashes `price_hash`, `status_hash`, `content_hash`, `media_hash`; `raw_json jsonb` (lz4); indexes on `group_item_no`, `(category_id,status)`, `gmt_modified`, trigram on `name` |
| `product_staging` | One batch of fetched rows before merge | `UNLOGGED` `[Proposal]`; PK `(batch_id, item_no)`; same columns as `product`; truncated after merge |
| `product_category` | Item to Sunsky category links | PK `(item_no, category_id)` |
| `product_change` | What changed and when (monthly partitions, 90 days) | `item_no`, `batch_id`, `kind` (`PRICE`,`STATUS`,`CONTENT`,`MEDIA`,`NEW`), `old_hash`, `new_hash`, `seen_at`; BRIN on `seen_at` |
| `category` | Sunsky category tree (about 3,416 nodes) | PK `id`; `parent_id`; `name`; `level`; `path ltree`; `product_count`; `synced_at` |
| `sync_cursor` | Checkpoint per job and partition | PK `(job, partition_key)`; `status_filter`; `page`; `high_water_gmt_modified`; `state` (`IDLE`,`RUNNING`,`DONE`,`FAILED`); `lease_until`; `updated_at` |
| `gateway_bucket` | Bucket4j state and adaptive interval | PK `bucket_key` (`GLOBAL` and one per lane); `state bytea`; `interval_ms`; `throttled_5m`, `calls_5m`; `updated_at` |
| `api_call_log` | One row per Sunsky call (**daily** partitions, 30 days) | `id`, `called_at`, `lane`, `endpoint`, `param_names text[]`, `param_fingerprint bytea`, `http_status`, `result_class`, `latency_ms`, `response_bytes`, `trace_id`. **Never** the key, signature or secret |
| `price_quote` | Price and freight observed for an item and quantity | `item_no`, `qty`, `country`, `method`, `list_price_usd`, `account_price_usd`, `observed_at`, `source` (`SAMPLER`,`QUOTE`,`LIST_BUILDER`) |
| `freight_quote` | Freight lines for the same call | `price_quote_id`, `method`, `freight_usd`, `eta_days_low/high` if Sunsky states them `[Open]` |
| `hot_item`, `country`, `coupon`, `balance_snapshot`, `bill` | J9, J10, J13, J11 outputs | Append-only snapshots with `observed_at`; `bill` keyed by Sunsky bill id |
| `gateway_ticket` `[Proposal]` | Queue of waiting gateway callers by lane (D.3) | `id`, `lane` (`P0`..`P4`), `requested_at`, `endpoint`, `deadline_at`, `state` (`WAITING`,`GRANTED`,`EXPIRED`), `granted_at`; short-lived, purged daily |
| `gateway_bucket` `[Proposal]` | Bucket4j state for Sunsky calls | `key`, `state bytea`, `updated_at`; one row per bucket (the global 1 token / 1,500 ms and the daily budget) |
| `callback_inbox` | Raw unsigned callbacks (hints only) | `id`, `received_at`, `path_kind`, `payload jsonb`, `processed_at`; rate and size limited upstream |
| `dead_letter` | Jobs that failed permanently | `id`, `job`, `payload jsonb`, `error_class`, `attempts`, `first_failed_at`, `resolved_at`, `resolved_by` |

### `catalog`, `media`, `search`, `content`, `seo`

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `catalog.store_category` | Our taxonomy (about 30 L1 and L2 at Launch) | `id`, `parent_id`, `path ltree`, `slug`, `name`, `default_hsn`, `allowance_profile_id`, `is_active`; unique `(parent_id, slug)` |
| `catalog.category_mapping` | Sunsky category to store category | `supplier_category_id` unique, `store_category_id`, `approved_by`, `approved_at`, `version` |
| `catalog.product` | Our product, one per variant group. **Plan DDL** | `supplier_group_key unique`; `slug`; `title`; `store_category_id references store_category`; `description_html` (sanitised); `specs jsonb`; `attributes jsonb`; `country_of_origin not null`; `hsn_code`; `quality_score`; `lifecycle_state`; `is_indexable`; `content_version` |
| `catalog.variant` | Purchasable unit. **Plan DDL** | `product_id references product`; `sku unique` (`LX-<itemNo>`); `supplier_item_no unique`; `option_name/value`; `gtin` only with a valid check digit; dimensions; `moq`; `fulfilment_type` in (`STOCKED`,`IMPORT`); `availability` in (`IN_STOCK`,`IMPORT_ON_ORDER`,`ON_REQUEST`,`UNAVAILABLE`) |
| `catalog.device_brand`, `device_model`, `variant_device` | "My Device" compatibility | `variant_device(variant_id, device_model_id, source, confidence)`; `source` in (`SUPPLIER_MODEL_LIST`,`TITLE_PARSE`,`MANUAL`) |
| `catalog.attribute_def` | Facet definitions per category | `category_id`, `code`, `label`, `kind`, `unit`, `position` |
| `catalog.publish_rule`, `publish_rule_version` | Publishing rules with versions | Rule row points to the active version; a version is immutable |
| `catalog.publication` | Rules decision per product. **Plan DDL** | PK `product_id`; `state` in (`PUBLISHED`,`EXCLUDED`,`PENDING_REVIEW`,`BLOCKED_COMPLIANCE`,`SUPPRESSED`,`RETIRED`); `reasons jsonb`; `rule_set_version`; `stage` A..D; `decided_at`; `published_at` |
| `catalog.override` | Staff overrides (title, category, price floor, exclusion) | `entity`, `entity_id`, `field`, `value jsonb`, `reason`, `by_staff`, `version` |
| `catalog.blocklist` | Brand, keyword and itemNo blocks | `kind`, `value`, `reason`, `active` |
| `catalog.compliance_doc` | BIS, WPC and similar documents | `product_id` or `category_id`, `kind`, `object_key` (private bucket), `valid_from/to`, `approved_by` |
| `media.asset` | An image stored once | `id`, `sha256 unique`, `object_key`, `mime`, `width`, `height`, `bytes`, `source_item_no`, `state` (`FETCHED`,`APPROVED`,`REJECTED`) |
| `media.product_asset` | Image placement | `(product_id, variant_id?, asset_id, role, position)` |
| `media.fetch_queue` | Images to fetch | `item_no`, `state` (`PENDING`,`FETCHING`,`DONE`,`FAILED`), `attempts`, `next_attempt_at`; partial index `where state = 'PENDING'` |
| `search.document` | Search document per published product | `product_id`, `tsv tsvector`, `title_norm`, `facets jsonb`, `rank_boost`, `updated_at`; GIN on `tsv`, trigram on `title_norm` |
| `search.synonym`, `query_log`, `index_state` | Tuning and bookkeeping | `query_log` monthly partitions, 90 days, no personal identifiers |
| `content.page`, `guide`, `home_block` | CMS | `slug unique`, `title`, `body_html` (sanitised), `status`, `version`, `published_at`; `content_revision` keeps history `[Proposal]` |
| `seo.redirect`, `seo.sitemap_segment` | Redirects and sitemap pieces | `redirect(from_path unique, to_path, status 301/302/410)`; `sitemap_segment(file, entries jsonb, built_at)` |

### `pricing`, `tax`, `inventory`

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `pricing.fx_rate` | USD/INR daily (J14) | `as_of date`, `rate numeric(12,6)`, `provider`, unique `(as_of, provider)` |
| `pricing.duty_rate` | BCD and surcharge by HSN with effective dates | `hsn`, `bcd_bp`, `swc_bp`, `igst_bp`, `effective_from` |
| `pricing.freight_rate` | The T-10 table (never a constant) | `method`, `weight_band_g`, `usd_per_kg`, `usd_fixed`, `effective_from` |
| `pricing.allowance_profile` | Per-category return, defect, shipping, marketing allowances (D-45) | `code`, the percentage fields in bp; **required** for every import category |
| `pricing.cost_profile`, `margin_profile`, `discount_estimate` | Packaging, handling, target margin, learned account discount (J8) | Versioned by `effective_from` |
| `pricing.variant_price` | Current price. **Plan DDL** | PK `variant_id` (no FK across schemas); `selling_price_paise`; `mrp_paise` only if a label MRP exists; `gst_rate_bp`; `landed_cost_paise`; `breakdown jsonb`; `inputs_hash`; `locked_until`; `computed_at` |
| `pricing.price_history` | Every price change (monthly, 2 years) | `variant_id`, `old_paise`, `new_paise`, `reason`, `inputs_hash`, `at` |
| `pricing.guardrail_event` | A held or suppressed change | `variant_id`, `kind` (`HOLD_15`,`SUPPRESS_40`,`FX_BATCH`), `proposed_paise`, `resolved_by` |
| `tax.hsn`, `tax.business_profile` | GST rates with dates; legal name, GSTIN (state 09), address | `hsn.code`, `gst_bp`, `effective_from` |
| `tax.invoice_series` | Gap-free counters | `(gstin, fy, kind)` PK; `last_no`; locked with `SELECT … FOR UPDATE` in the invoice transaction (Plan §19.6) |
| `tax.invoice`, `invoice_line` | Tax invoice per shipment | `invoice_no unique` (`LX/26-27/000123`, 15 characters); `order_id`, `shipment_id`, `buyer_gstin`, `place_of_supply`, totals in paise, `rounding_paise`, `pdf_key`, `irn`, `ack_no`, `signed_qr` (columns exist now, used at the ₹5 crore threshold, LUX-070); **immutable after issue** (C.10) |
| `tax.credit_note` | Credit note referencing an invoice | `credit_note_no unique` (`LXC/26-27/00012`), `invoice_id`, `refund_id`, `reason`, totals |
| `inventory.warehouse`, `stock_level`, `stock_movement` | Own stock (stocked lines) | `stock_level(variant_id, warehouse_id, on_hand, reserved)` with `CHECK (reserved <= on_hand)`; `stock_movement` append-only (`kind`,`qty`,`ref_type`,`ref_id`) |
| `inventory.eta_rule`, `pincode` | `leadTimeLevel` → processing days; domestic zones | Rule rows versioned; `pincode(pin, state, zone, serviceable_prepaid, serviceable_cod, transit_days)` refreshed daily from Shiprocket (about 19,000 rows) |

### `cart`, `checkout`, `sales`, `payment`

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `cart.cart`, `cart_item` | Guest cart | `cart(id uuid, token_hash, expires_at, version)`; `cart_item(cart_id, variant_id, qty, price_seen_paise)`; guest carts kept 30 days |
| `checkout.session` | Frozen quote for stocked checkout (30-minute life) | `id uuid`, `cart_snapshot jsonb`, `totals jsonb`, `contact_*` (phone, email), `ship_to jsonb`, `gstin`, `idempotency_key unique`, `razorpay_order_id`, `state`, `expires_at` |
| `sales.customer_order` | Order (**immutable snapshot**, C.10) | `order_no unique`, `placed_via` in (`CHECKOUT`,`IMPORT_REQUEST`), `state` (rolled up from lines), contact phone/email (`citext`), `ship_to jsonb`, `bill_to jsonb`, `totals jsonb`, `consent_version`, `policy_versions jsonb`, `version` |
| `sales.order_line` | Line snapshot | `order_id`, `variant_id`, `sku`, `title`, `hsn`, `qty`, `unit_price_paise`, `price_breakdown jsonb`, `tax jsonb`, `fulfilment_type`, `eta_low`, `eta_high`, `line_state` (§13.6), `quote_id?` |
| `sales.order_event` | Append-only timeline | `order_id`, `order_line_id?`, `kind`, `from_state`, `to_state`, `actor`, `at`, `data jsonb` |
| `sales.cancellation`, `return_request`, `return_line` | Cancel and return | `return_request(order_id, reason, state, requested_at)`; `return_line(return_id, order_line_id, qty, evidence_keys text[])` |
| `sales.import_request` | Request before payment. **Plan DDL** | `request_no unique`; `state` in (`REQUESTED`,`QUOTING`,`REVIEW`,`QUOTED`,`PAID`,`EXPIRED`,`DECLINED`,`WITHDRAWN`); contact; `pincode`; `consent_version`; `quote_valid_until`; `quoted_total_paise`; `quote_snapshot jsonb`; `tolerance_bp`; `reviewed_by`; `order_id`; `idempotency_key unique` |
| `sales.import_request_line` | Line and per-line quote | `request_id`, `variant_id`, `qty`, `supplier_price_usd`, `freight_usd`, `price_paise`, `status` |
| `sales.quote` | Immutable quote record `[Proposal]` | `id`, `request_id`, `snapshot jsonb`, `total_paise`, `valid_until`, `superseded_by`; a fresh quote is a **new row**, never an update |
| `payment.payment` | A Razorpay payment | `order_id?`, `request_id?`, `razorpay_order_id unique`, `razorpay_payment_id unique`, `amount_paise`, `state`, `captured_at`, `method` |
| `payment.refund` | Refund | `payment_id`, `amount_paise`, `reason` (`CANCEL`,`SUPPLIER_UNABLE`,`RTO`,`RETURN`,`EXPIRED_QUOTE`,`DUPLICATE_CAPTURE`), `state`, `razorpay_refund_id unique`, `requested_by`, `second_approver`, `initiated_at` (the 24 h clock) |
| `payment.webhook_inbox` | Webhook store | `event_id unique`, `provider`, `signature_ok`, `payload jsonb`, `received_at`, `processed_at` |
| `payment.settlement` | Daily Razorpay settlements | `settlement_id unique`, `payment_id`, `fee_paise`, `gst_on_fee_paise`, `matched` |

### `fulfillment`, `customer`, `notification`, `admin`, `reporting`

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `fulfillment.allocation` | Order line to stock or supplier line | `order_line_id`, `kind` (`STOCK`,`SUPPLIER`), `variant_id`, `qty`, `supplier_order_line_id?`, `state` |
| `fulfillment.supplier_order` | The daily list and the Sunsky order. **Plan DDL** | `client_ref uuid unique`; `state` (§13.6); `sunsky_order_no unique`; `shipment_type` in (`wholesale`,`drop`); `approved_by/at`; `submitted_at`. `[Proposal]` extra columns: `recorded_by`, `recorded_at` (the person who placed it on Sunsky's website), `balance_before_usd`, `topup_ref`. `raw_request/raw_response` stay empty at Launch (no API call) |
| `fulfillment.supplier_order_line` | Aggregated line by `itemNo` | `supplier_order_id`, `item_no`, `qty`, `quoted_unit_usd`, `requoted_unit_usd`, `variance_bp`, `state` (`OK`,`REVIEW`) |
| `fulfillment.inbound_shipment` | Sunsky parcel and customs | `supplier_order_id`, `tracking_no`, `customs_state` (`ARRIVED`,`IN_CUSTOMS`,`CLEARED`), `bill_of_entry_no`, `duty_paid_paise`, `broker_fee_paise` |
| `fulfillment.receipt_line` | Receiving and QC | `inbound_shipment_id`, `item_no`, `expected_qty`, `counted_qty`, `passed_qty`, `exception_code`, `photo_keys text[]`, `label_printed_at` |
| `fulfillment.shipment`, `shipment_event` | Outbound parcel (Shiprocket) | `shipment(order_id, awb unique, courier, state, label_key, booked_at)`; `shipment_line(shipment_id, order_line_id, qty)` `[Proposal]`; `shipment_event` monthly partitions |
| `fulfillment.webhook_inbox` `[Proposal]` | Shiprocket webhook store (WH-02) | `awb`, `status`, `event_at`, `payload jsonb`, `signature_ok`, `received_at`, `processed_at`; unique `(awb, status, event_at)` |
| `fulfillment.return_shipment` | Return logistics | `return_request_id`, `awb`, `state`, `received_at`, `inspection` |
| `customer.otp_challenge` | OTP state (single use) | `id`, `purpose` (`LOOKUP`,`PRIVACY`,`REQUEST_VERIFY`), `contact_hash`, `code_hash`, `expires_at`, `tries`, `sends_in_window`, `consumed_at` |
| `customer.consent`, `data_request` | DPDP records | `consent(contact_hash, channel, purpose, granted, notice_version, source, at)`; `data_request(kind, state, due_at, closed_at)` |
| `customer.grievance` `[Proposal]` | Grievance timers (REQ-33) | `ack_due_at` (48 h), `resolve_due_at` (one month), `state` |
| `notification.webhook_inbox` `[Proposal]` | MSG91 (WH-04) and WhatsApp (WH-05, G) delivery reports | `provider`, `event_id unique`, `payload jsonb`, `received_at`, `processed_at` |
| `notification.template`, `message` | DLT templates; sent messages | `message` monthly partitions; `status`, `provider_ref`, `consent_ok boolean` |
| `admin.staff_user`, `role`, `permission`, `staff_role`, `totp_secret` | Staff access | `totp_secret.encrypted` (KMS envelope); recovery codes hashed |
| `admin.audit_log` | Append-only audit (monthly) | `at`, `actor_staff_id`, `action`, `entity`, `entity_id`, `before jsonb`, `after jsonb`, `ip`, `request_id`; `REVOKE UPDATE, DELETE` from the application role |
| `admin.setting`, `feature_flag` | Settings; Growth flag UI | Settings versioned; flags are environment variables at Launch |
| `reporting.*` | Read models and exports | Views and materialised views only (C.11) |

## C.4 Entity-relationship diagram (Launch)

Solid lines are real foreign keys inside a schema. Dotted lines are **logical** references across schemas (a `bigint` column, no foreign key). Entity names use `schema_table`.

```mermaid
erDiagram
  supplier_product ||--o{ supplier_product_change : "changes"
  supplier_category ||--o{ supplier_product_category : "classifies"
  supplier_product ||--o{ supplier_product_category : "in"
  supplier_product ||--o{ supplier_price_quote : "quoted"
  supplier_price_quote ||--o{ supplier_freight_quote : "freight"

  supplier_product ||..o| catalog_variant : "item_no (logical)"
  catalog_store_category ||--o{ catalog_product : "contains"
  catalog_store_category ||--o{ catalog_category_mapping : "mapped from"
  catalog_product ||--o{ catalog_variant : "has"
  catalog_product ||--|| catalog_publication : "decided by"
  catalog_variant ||--o{ catalog_variant_device : "fits"
  catalog_device_model ||--o{ catalog_variant_device : "supported by"
  catalog_product ||--o{ catalog_compliance_doc : "evidence"
  catalog_product ||..o{ media_product_asset : "images (logical)"
  media_asset ||--o{ media_product_asset : "placed as"
  catalog_product ||..o| search_document : "indexed as (logical)"

  catalog_variant ||..o| pricing_variant_price : "variant_id (logical)"
  pricing_variant_price ||..o{ pricing_price_history : "history (logical)"
  pricing_allowance_profile ||..o{ catalog_store_category : "applies (logical)"

  catalog_variant ||..o{ cart_cart_item : "variant_id (logical)"
  cart_cart ||--o{ cart_cart_item : "holds"
  checkout_session ||..o| cart_cart : "froze (logical)"

  sales_import_request ||--o{ sales_import_request_line : "lines"
  sales_import_request ||--o{ sales_quote : "quotes"
  sales_import_request ||..o| sales_customer_order : "converted to (logical)"
  checkout_session ||..o| sales_customer_order : "placed as (logical)"
  sales_customer_order ||--o{ sales_order_line : "lines"
  sales_customer_order ||--o{ sales_order_event : "timeline"
  sales_customer_order ||--o{ sales_return_request : "returns"
  sales_return_request ||--o{ sales_return_line : "lines"
  sales_order_line ||..o{ sales_return_line : "returned (logical)"

  sales_customer_order ||..o{ payment_payment : "paid by (logical)"
  sales_import_request ||..o{ payment_payment : "paid by (logical)"
  payment_payment ||--o{ payment_refund : "refunded by"
  payment_payment ||--o{ payment_settlement : "settled in"

  sales_order_line ||..o{ fulfillment_allocation : "allocated (logical)"
  fulfillment_supplier_order ||--o{ fulfillment_supplier_order_line : "lists"
  fulfillment_supplier_order_line ||--o{ fulfillment_allocation : "covers"
  fulfillment_supplier_order ||--o{ fulfillment_inbound_shipment : "arrives as"
  fulfillment_inbound_shipment ||--o{ fulfillment_receipt_line : "counted as"
  sales_customer_order ||..o{ fulfillment_shipment : "shipped as (logical)"
  fulfillment_shipment ||--o{ fulfillment_shipment_line : "contains"
  fulfillment_shipment ||--o{ fulfillment_shipment_event : "tracked by"
  fulfillment_shipment ||..o{ tax_invoice : "invoiced at dispatch (logical)"

  tax_invoice ||--o{ tax_invoice_line : "lines"
  tax_invoice ||--o{ tax_credit_note : "corrected by"
  tax_invoice_series ||..o{ tax_invoice : "numbers (logical)"

  customer_otp_challenge ||..o{ sales_customer_order : "unlocks lookup (logical)"
  admin_staff_user ||--o{ admin_staff_role : "has"
  admin_role ||--o{ admin_staff_role : "grants"
  admin_staff_user ||..o{ admin_audit_log : "acts (logical)"

  supplier_product {
    text item_no PK
    text group_item_no
    smallint status
    numeric price_usd
    timestamptz gmt_modified
    bytea price_hash
    jsonb raw_json
  }
  catalog_product {
    bigint id PK
    text supplier_group_key UK
    text slug
    text lifecycle_state
    boolean is_indexable
    bigint store_category_id FK
  }
  catalog_variant {
    bigint id PK
    bigint product_id FK
    text sku UK
    text supplier_item_no UK
    text fulfilment_type
    text availability
  }
  catalog_publication {
    bigint product_id PK
    text state
    jsonb reasons
    integer rule_set_version
  }
  pricing_variant_price {
    bigint variant_id PK
    bigint selling_price_paise
    bigint landed_cost_paise
    integer gst_rate_bp
    jsonb breakdown
    bytea inputs_hash
  }
  sales_import_request {
    bigint id PK
    text request_no UK
    text state
    timestamptz quote_valid_until
    bigint quoted_total_paise
    jsonb quote_snapshot
    text idempotency_key UK
  }
  sales_customer_order {
    bigint id PK
    text order_no UK
    text placed_via
    jsonb ship_to
    jsonb totals
  }
  sales_order_line {
    bigint id PK
    bigint order_id FK
    bigint variant_id
    bigint unit_price_paise
    jsonb price_breakdown
    text line_state
  }
  payment_payment {
    bigint id PK
    text razorpay_order_id UK
    text razorpay_payment_id UK
    bigint amount_paise
    text state
  }
  fulfillment_supplier_order {
    bigint id PK
    uuid client_ref UK
    text state
    text sunsky_order_no UK
    text shipment_type
  }
  tax_invoice {
    bigint id PK
    text invoice_no UK
    bigint shipment_id
    bigint total_paise
  }
```

`[Proposal]` The diagram covers Launch tables that carry the money and the order. Supporting tables (`notification`, `search.query_log`, `content.*`, `seo.*`, `reporting.*`) have no relationships beyond a logical id and are listed in C.3.

## C.5 Keys, uniqueness and indexes that carry correctness

These are the constraints that make failures safe. Each one is the reason a named REQ test can pass.

| Constraint | Why | REQ |
|---|---|---|
| `sales.import_request.idempotency_key unique` | A duplicate submit creates one request | REQ-18 |
| `checkout.session.idempotency_key unique`; `payment.payment.razorpay_order_id unique` | Place-order is idempotent; one Razorpay order per session | REQ-19 |
| `payment.webhook_inbox.event_id unique` | A duplicate webhook is a no-op | REQ-20 |
| `payment.payment.razorpay_payment_id unique`, plus compare-and-set on `order.state` | An order is paid at most once; a second capture triggers an automatic refund | REQ-20 |
| `payment.refund.razorpay_refund_id unique`, our refund id in Razorpay `notes` | One request is one refund, even when the call is retried | Plan §19.3 |
| `tax.invoice.invoice_no unique`, counter row locked `FOR UPDATE` in the invoice transaction | Gap-free invoice numbers under 100 parallel orders | REQ-21 |
| `supplier.product.item_no` primary key and `MERGE` on it | Replaying a page changes nothing | REQ-05 |
| `fulfillment.supplier_order.client_ref unique`, `sunsky_order_no unique` | One list is one order; the same Sunsky number cannot be recorded twice | REQ-27 |
| Partial unique index on `fulfillment.supplier_order_line (item_no) where state in ('OK','REVIEW') and supplier_order is open` `[Proposal]` | A line is on one open list only | REQ-27 |
| `inventory.stock_level CHECK (reserved <= on_hand)`; `UPDATE … WHERE on_hand - reserved >= :qty` | No oversell under concurrency | REQ-26 |
| `catalog.variant.sku unique`, `supplier_item_no unique` | Supplier SKU, product family and storefront identity stay distinct (AGENTS conduct) | REQ-04 |
| Partial index `media.fetch_queue (next_attempt_at) where state = 'PENDING'` | Fast queue pop | REQ-09 |
| Trigram and GIN indexes (`supplier.product.name`, `catalog.product.title`, `search.document.tsv`) | Admin mirror search under 1 s; storefront search p95 ≤ 100 ms | REQ-52, REQ-10 |
| `customer.otp_challenge`: unique active challenge per `(contact_hash, purpose)` | Single-use codes; send limits | REQ-24 |

## C.6 Partitioning and retention

Monthly partitions: `supplier.product_change`, `pricing.price_history`, `search.query_log`, `admin.audit_log`, `notification.message`, `fulfillment.shipment_event`. **Daily** partitions: `supplier.api_call_log`. A scheduled job creates partitions ahead and drops expired ones (Plan §10.4). `[Open]` whether `pg_partman` is available on the chosen RDS flavour; the job is the plan of record.

| Data | Kept | Source |
|---|---|---|
| Orders, invoices, payments, credit notes | 8 years | Plan §10.6 (CA confirms) |
| Customer data | Until erasure, minus legally required records | DPDP |
| Consent records | Life of consent plus 3 years `[Open]` (lawyer) | Plan §10.6 |
| Security and access logs | 180 days, stored in India | CERT-In |
| Sunsky API call log | 30 days | Plan §10.6 |
| Supplier change log | 90 days | Plan §10.6 |
| Price history | 2 years | Plan §10.6 |
| Search query log | 90 days, no personal identifiers | Plan §10.6 |
| Guest carts | 30 days | Plan §10.6 |
| Images of retired products | 180 days after retirement | Plan §10.6 |
| Completed event publications | 14 days `[Proposal]` | A.5 |
| Idempotency records | 24 hours (Plan §26.1) | H.8 |

Sizing `[Estimate]` (Plan §10.5): 20–30 GB plus indexes; provision 100 GB gp3 with autoscaling.

## C.7 Audit `[Decision]` (Plan §18, §20.2; REQ-45)

- Every state-changing admin API call writes one `admin.audit_log` row **in the same transaction** as the change: actor, action, entity, before and after (secrets and personal fields masked), IP, request id.
- Business state changes also write `sales.order_event` (timeline) or the table's own history (`price_history`, `publication.reasons`).
- The application database role has `INSERT` and `SELECT` only on `admin.audit_log`; `UPDATE` and `DELETE` are revoked. `AuditLogTest` (REQ-45) proves every admin endpoint writes a row and that an update is refused.
- Customer lookups, OTP sends and refunds are logged to the audit trail or to `notification.message` with masked contact values (Plan §20.3 logging rule).

## C.8 Flyway and migrations `[Decision]` (Plan §10.1, AGENTS.md rule 8)

- Location `backend/app/src/main/resources/db/migration/` (**EXISTS**, empty). Name `V<yyyyMMddHHmm>__<area>_<change>.sql`, for example `V202612150930__catalog_create_product.sql`.
- **Expand and contract.** A change that removes or renames a column is split across two releases: add the new thing and dual-write; later, remove the old thing. A data migration or a destructive change needs the Owner's written approval (AGENTS.md rule 10).
- **No migration edits after merge.** A mistake is fixed by a new migration.
- **Who runs them.** The `api` role runs Flyway at start-up on staging; in production a one-off migration task runs before the new tasks start `[Proposal]`. The `worker` never migrates. The migration role (`lux_migrator`) owns the schemas; the runtime role (`lux_app`) has DML only; a read-only role (`lux_readonly`) serves break-glass access (Plan §20.2) `[Proposal: names]`.
- **First migrations** (order `[Proposal]`, tickets from Plan §32.3): (1) extensions and schemas; (2) infrastructure tables (`event_publication`, JobRunr, ShedLock, sessions, idempotency); (3) `admin` (staff, audit); (4) `supplier` mirror; (5) `catalog` and `media`; (6) `pricing` and `tax`; (7) `inventory`; (8) `cart`, `checkout`, `sales`, `payment`; (9) `fulfillment`; (10) `customer`, `notification`; (11) `search`, `content`, `seo`; (12) partition maintenance function; (13) seed data: `tax.hsn`, role and permission rows, `inventory.eta_rule` defaults. Seed data contains no secrets and no personal data.
- **Tests.** `MigrationsApplyCleanTest` (REQ-50) applies all migrations to an empty PostgreSQL 18 container and then compares the schema with `DATABASE_SCHEMA.md`.
- **Docs.** A migration pull request updates `DATABASE_SCHEMA.md` (AGENTS.md rule 11).

## C.9 Concurrency and transactions at table level

| Case | Mechanism |
|---|---|
| Invoice numbering | One transaction: lock the `invoice_series` row, increment, insert the invoice. A rollback releases the number, so there is no gap. Database sequences are not used (Plan §19.6) |
| Stock reservation | `UPDATE inventory.stock_level SET reserved = reserved + :q WHERE variant_id = :v AND on_hand - reserved >= :q`; zero rows updated means no stock |
| Supplier list building | The list builder takes an advisory lock `pg_advisory_xact_lock(hashtext('supplier-list'))` so two runs cannot both build a list `[Proposal]` |
| Sync partitions | `sync_cursor.lease_until` renewed by the running job; an expired lease lets another worker resume from the checkpoint |
| State changes | Compare-and-set `UPDATE … WHERE status = :old` (A.7) |
| Counters (OTP sends) | A single `UPDATE … RETURNING` that checks the window and increments atomically |

## C.10 Immutable snapshots `[Decision]` + `[Proposal]`

A price, a tax split or an address must not change after the customer agreed to it.

| Snapshot | Where | Rule |
|---|---|---|
| Quote | `sales.quote.snapshot`, copied to `sales.import_request.quote_snapshot` | A new quote is a new row. Payment is accepted only while `now() < quote_valid_until` and the snapshot hash matches (REQ-18) |
| Checkout totals | `checkout.session.totals` | Frozen when the session is created; `place-order` recomputes on the server and rejects a client-sent amount (Plan §19.8) |
| Order and lines | `sales.customer_order`, `sales.order_line` | Title, SKU, HSN, unit price, full `price_breakdown`, tax split, address, consent and policy versions are **copied** at order time. A later catalogue or price change never rewrites them |
| Invoice | `tax.invoice`, `invoice_line` | After `issued_at` is set, a trigger rejects any `UPDATE` except setting `pdf_key` once and the e-invoice fields once `[Proposal]`. A correction is a credit note |
| Supplier order | `fulfillment.supplier_order` | After `APPROVED`, line quantities and quoted totals are immutable; a change is a new draft |
| Audit log | `admin.audit_log` | Append-only (C.7) |

## C.11 Cross-module reads for reporting `[Open]`

Plan §10.2 lists `reporting` views, and AGENTS.md rule 2 forbids reading another module's tables. `[Proposal]` to reconcile them: each owning area publishes read-only views named `rm_<name>` in its own schema (for example `sales.rm_order_daily`); the `lux_reporting` database role may `SELECT` only on `rm_*` views; `ops.reporting` builds its own views on top of those. A CI test greps migrations for `reporting` views that select from a table which is not an `rm_*` view. Decision recorded as open question Q-C2 (C.12 and section 18).

## C.12 Unresolved database decisions

| ID | Question | Default used here | Needs |
|---|---|---|---|
| Q-C1 | Where do generic idempotency records live? | Infra table `idempotency_record` (24 h) | Tech lead |
| Q-C2 | Cross-module reporting reads (C.11) | `rm_*` views | Tech lead |
| Q-C3 | Is `pg_partman` available? | A scheduled job manages partitions | Infra decision (T-xx) |
| Q-C4 | `SUNSKY_TIMEZONE` (S-06) | `Asia/Shanghai` `[Assumption]` | Sunsky answer |
| Q-C5 | Consent retention period | Life of consent plus 3 years | Lawyer |
| Q-C6 | Field-level encryption of contact data | RDS encryption only; field-level for TOTP secrets and bank details (Plan §20.3) | Counsel |
| Q-C7 | Own-stock (OWN) catalogue data entry | Admin console or CSV (Plan §11.7); tables above suffice | Owner (C-26) |
| Q-C8 | Order number collision handling | Retry on unique violation, up to 5 times | none |

---


---


# 6. Part D: Sunsky integration

> **Scope and honesty.** Every Sunsky behaviour below is quoted from Plan §4 (facts **F1–F32**, each with the Plan's own evidence label) or from §9. Where the Plan says [Open], this part says `[Open]` and designs for both answers. Nothing here asserts a Sunsky capability that the Plan does not. Endpoint names the Plan does not print (categories, bills, hot items, countries, coupons, product detail) are written as "per the audit" and must be copied from `docs/SUNSKY_API_COMPLETE_AUDIT.md` when LUX-018 starts; this blueprint did not read the audit directly.

The supplier module is the **only** code that talks to Sunsky (rule R1). The storefront, the browser and the staff console never do. The supplier module has three layers:

| Layer | Package | Knows about | Does not know about |
|---|---|---|---|
| Transport | `sunsky-client` (**EXISTS**, empty) | Signing, HTTP, envelope, timeouts, ZIP safety, parsing | Rate limits, retries, databases, Spring |
| Door | `supplier.gateway` (NEW) | Lanes, the token bucket, adaptive interval, retry, circuit breaker, call log | Business meaning of a call |
| Jobs and services | `supplier.sync`, `quote`, `image`, `account`, `callback`, `job` (NEW) | Cursors, merge, quotes, balance | HTTP, signing |

## D.0 Endpoint inventory (what the platform may call)

| Purpose | Endpoint (Plan name) | Used by | Lane | Launch? |
|---|---|---|---|---|
| Product search, list, delta (`status`, `gmtModifiedStart`, `categoryId`, `pageSize` ≤ 100) | `product!search.do` (F10) | J2, J3, J4, J5 | P4, P1, P1, P4 | L |
| Product detail | per the audit (F7: 303 ms) | P0 "refresh this SKU", spot checks | P0 | L |
| Category tree | per the audit | J1 | P2 | L |
| Account price and freight quote | `getPricesAndFreights` (F20, F21) | J8, J15, list re-quote | P2 | L |
| Images ZIP | `getImages` (F18) | J7 | P3 | L |
| Image change list | `getImageChangeList` (F18) | J6 | P3 | L |
| Balance, bills (VIP spend) | `getBalance`, bills per the audit | J11 | P2 | L |
| Order list, order details | `getOrderList`, `getOrderDetails` | J12, `RefreshSupplierOrder` | P2 | L (read only) |
| Hot items, countries, coupons | per the audit | J9, J10, J13 | P2 | L |
| **Create order** | `createOrder` (F25) | none at Launch | P0 (Growth) | **No. Absent from the Launch build** (D.2, REQ-28) |

## D.1 Client library (`sunsky-client`) `[Decision]` (Plan §9.1)

| Aspect | Design |
|---|---|
| Form | Plain Java 25, no Spring. JDK `HttpClient` plus Jackson. **EXISTS** as an empty module |
| Surface | One method per endpoint that the Launch build may call (the table above, **without** `createOrder`). Typed request records validate locally: `pageSize` 1–100, date format `MM/dd/yyyy HH:mm:ss`, enum values (because an invalid request and a throttled request look the same, F5) |
| Responses | Typed record plus the raw JSON string, so the caller can keep `raw_json` (D-12) |
| Timeouts | Connect 5 s; detail 10 s; search 45 s (24 s was the maximum observed); image ZIP 90 s |
| No retry, no throttle | The client makes exactly one attempt per call. The gateway owns waiting and retrying |
| Thread safety | One `HttpClient` instance, stateless methods |
| Fixtures | Synthetic fixtures under `sunsky-client/src/test/resources/fixtures/sunsky/` (**directory EXISTS**). Fixtures are derived in shape from the audit but contain **no customer, order or bill data** (AGENTS.md rule 12) and no key or secret |
| `createOrder` | `[Proposal]` **The request and response records, the stub and the test for `createOrder` live under `src/test` only** until ticket LUX-084 (Growth) adds a production class behind the Owner's recorded approval. This is stricter than Plan §9.1, which lists 14 endpoints and a `sunsky.orders.enabled` switch; AGENTS.md rule 4 and REQ-28 say the live call "does not exist in the build at all", and the stricter rule is followed here (conflict X-24) |

## D.2 Request signing `[Confirmed]` (F1, F2)

- Every call is `POST https://open.sunsky-online.com/openapi/{endpoint}` (the URL comes from `SUNSKY_BASE_URL`; WireMock in tests and locally), form-encoded, with parameters `key` and `signature`.
- `signature` = lower-case hex MD5 of the **values** of every parameter (`key` included, `signature` excluded), sorted by parameter name, concatenated with no separator, then `@` and the secret appended.
- `Signer.sign(Map<String,String>, secret)` is pure and has no logging. It is tested against golden vectors produced by an independent reference implementation documented in the test (`SigningGoldenTest`, REQ-02). Test vectors use made-up keys and secrets.
- The key and secret are read from `SUNSKY_API_KEY` and `SUNSKY_API_SECRET` (Secrets Manager) at start-up and again on a signature error, so a rotation needs no downtime (Plan §20.4). They are held in a `char[]`-backed holder whose `toString()` is `***` `[Proposal]`.
- **Logging rule.** The call log stores parameter **names**, a fingerprint of the values, the endpoint, status, latency and size. Never the key, the signature, the secret or the callback path token. `SecretNeverLoggedTest` (REQ-01) scans captured logs of a full test run.
- Replay and idempotency: Sunsky offers no idempotency key (F25 context). The gateway therefore never retries a non-read call (D.4).

## D.3 Throttling and the gateway `[Decision]` (D-11, Plan §9.3)

**One door.** Every call from either role goes through `SunskyGateway.call(Lane, Request)`. There is no other bean that can reach the client (an ArchUnit rule forbids `sunsky-client` types outside `supplier.gateway`).

| Mechanism | Design |
|---|---|
| Budget | Token bucket (Bucket4j): 1 token every 1,500 ms, burst 1. State in PostgreSQL (`supplier.gateway_bucket`) so that both roles share one budget. Valkey only if a measurement later proves PostgreSQL cannot carry it (D-06) |
| Concurrency | At most **1 call in flight** globally. Capacity is limited by latency (about 4 s per search page), not by tokens. Two in flight is an experiment needing Sunsky's agreement `[Open]` |
| Adaptive interval | If more than 2% of calls were `THROTTLED` over 5 minutes, interval × 1.25, up to 3 s. After 60 minutes with no throttling, interval × 0.95, never below 1.5 s |
| Lanes | A weighted fair queue. P0 interactive (strict priority, capped at 5%); P1 freshness (≥ 15%); P2 operations (≥ 5%); P3 media (up to 60% of what remains); P4 bulk (the rest) |
| Cross-process fairness | The queue is in PostgreSQL (a small `supplier.gateway_ticket` table `[Proposal]`: lane, enqueued_at, owner node). The worker holds the in-flight lease; `api` P0 calls enqueue a ticket and wait up to their timeout (3 s for interactive checks) |
| Starvation guard | P0 is capped so it cannot starve P1–P4; P2 has a floor so quotes (J15) and order status (J12) are never blocked behind media |
| Daily budget `[Estimate]` | Delta 470–710 calls; overlap re-scan 470–1,420; categories about 510; operations about 300; quotes 1 per request line; sampler about 1,000; image change list about 24. About 20–21 h of API time remain for images, backfill and reconcile (Plan §9.3) |
| Soak first | A multi-hour soak test (T-01) comes before the backfill, because F6 was measured only for minutes |

Gateway call path:

```mermaid
sequenceDiagram
  autonumber
  participant J as Job or service
  participant G as SunskyGateway
  participant B as Bucket and lane queue (PostgreSQL)
  participant C as sunsky-client
  participant S as Sunsky
  participant L as api_call_log
  J->>G: call(lane, request)
  G->>B: take ticket for lane
  B-->>G: granted (1 in flight, interval elapsed)
  G->>C: execute(request)
  C->>C: validate, sign (MD5), POST form
  C->>S: POST /openapi/endpoint
  S-->>C: HTTP 200 envelope, or 404, or HTML, or timeout
  C-->>G: parsed envelope + raw
  G->>G: classify (THROTTLED, AUTH, INVALID, NOT_FOUND, TRANSIENT, BLOCKED, DRIFT, CLAMPED)
  G->>L: insert row (names, fingerprint, class, latency)
  alt THROTTLED or TRANSIENT
    G->>B: release, back off, adapt interval
    G->>G: retry per D.4 (reads only)
  else AUTH
    G->>B: stop all lanes, raise P1 alert
  end
  G-->>J: result or classified failure
```

## D.4 Retries and circuit breaker `[Decision]` (Plan §9.2)

| Class | Retry | After retries |
|---|---|---|
| `THROTTLED` | 3, 6, 12, 24, 48 s plus jitter (5 tries); also slow the limiter by 25% for 10 minutes | Surface `THROTTLED` to the job; the job reschedules itself |
| `TRANSIENT` (5xx, timeout, reset) | Up to 5 retries with backoff | Circuit opens for 5 minutes after 10 consecutive failures |
| `UPSTREAM_BLOCKED` (non-JSON, Cloudflare challenge) | None | Circuit opens; alert |
| `AUTH` | None | **Stop all lanes**; page the owner; admin banner; supplier ordering pauses; the storefront stays up (Plan §9.12) |
| `INVALID` | None | Dead letter (D.19) |
| `NOT_FOUND` | None | Image: "no images". Order: verify the number |
| `SCHEMA_DRIFT` | Not applicable | Keep `raw_json`, continue, alert above 1% of a run |
| `CLAMPED` | Not applicable | Stop the partition, split it, alert |

Rules that hold for every class:
1. **Reads only are retried.** The retry layer takes a `Retryable` flag from the endpoint definition; a non-read endpoint (`createOrder`, Growth) is `NOT_RETRYABLE` by construction (REQ-G2, Plan §9.10).
2. **A retry is a new token.** It goes back through the bucket; it never bypasses the budget.
3. **A job never loops on a failing call.** After the gateway returns a failure the job records progress and ends or reschedules (JobRunr retry with exponential delay, capped at 10 attempts, then dead letter).
4. The circuit state is in PostgreSQL (`gateway_bucket` row `CIRCUIT`) so both roles see it.

## D.5 Response parsing `[Confirmed]` (F3, F4, F12, F15, F31)

- **Never trust HTTP status.** Success and error both return HTTP 200 with `{"result":"success","data":…}` or `{"result":"error","messages":[…]}`; responses are labelled `text/html`. The parser reads the body as JSON and classifies by `result`.
- An empty 404 for `getImages` or `getOrderDetails` is `NOT_FOUND` (F4).
- An empty error message after local validation passed is `THROTTLED` (F5).
- **Timestamps.** `SunskyTimestamps.parse("12/11/2026 21:27:59", zone)` returns the raw string and an `Instant`. The zone comes from `SUNSKY_TIMEZONE` (default `Asia/Shanghai`, `[Assumption]`, S-06 open; the audit saw conflicting signals). Tests run both candidate zones (M-03). The cursor stores both the raw and the parsed value.
- **Unknown fields.** The parser maps known fields to the record and keeps the full body as `raw`. A key not in the known set increments `schema_drift_total` and is alerted when more than 1% of a run is affected (F31: no API versioning).
- **Numbers.** Prices are USD with 4 decimals (F20). They are parsed to `BigDecimal` from the JSON text, never through `double`.
- **HTML fields** (`description`, `paramsTable`) are raw strings at this layer; sanitising happens in `catalog.content` (E.3), never in the mirror.

## D.6 Normalisation into the mirror `[Decision]` (Plan §9.7)

Layer 1 (`supplier.product`) is an exact copy plus parsed helper columns. Normalisation here means **only** making comparison and merge reliable:

1. **Batch insert** of up to 100 records into `supplier.product_staging` (`UNLOGGED`), keyed by `(batch_id, item_no)`.
2. **Canonical JSON** per field group, then SHA-256: keys sorted; numeric text normalised to a fixed scale; missing and null treated as equal; arrays kept in the order Sunsky sent unless the field is a set.
3. **Four hashes** (Plan §9.7): `price_hash` (`price`, `priceList`, `orgPrice`, `priceExpired`, `clearance`), `status_hash` (`status`, `leadTimeLevel`, `leadTime`, `warehouse`, `moq`), `content_hash` (name, description, params, brands, `modelLabel`, `modelList`, `optionList`, `categoryId`, dimensions, `containsBattery`, `packInclude`), `media_hash` (`picCount`, `baseImgCount`, `videoUrl`).
4. **One `MERGE … RETURNING merge_action()`** from staging into `supplier.product`. A row is updated only when the incoming `gmt_modified` is **not older** than the stored value (so overlapping reads never overwrite newer data) and at least one hash differs.
5. **A "touch" that changes nothing** we use emits no event (no re-index, no re-price).
6. **Status quarantine.** `status` other than 1, 2, 3 is stored and flagged; the table has no `CHECK` on it so an unknown value cannot abort a batch (Plan §10.3).
7. **Emit one `SupplierBatchApplied(batchId, itemNos ≤ 1000)`** after commit, plus change rows into `supplier.product_change` (monthly partitions, 90 days).

The merge, the change rows and the checkpoint (D.17) commit in one transaction. The event goes into the Modulith publication registry in that same transaction.

## D.7 Catalogue sync: the backfill (J2) `[Decision]` (Plan §9.5)

- **Why partition.** On 10/14/2026 the whole catalogue was re-stamped (F13), so a global walk meets huge groups of identical timestamps and deep pages, and may hit the clamp at about 1,000,000 results (F8).
- **Partition by second-level category** (489 partitions; the largest has 233,364 SKUs) `[Open]` until T-03 confirms a second-level `categoryId` includes its children; otherwise partition by third-level (2,907).
- **Order.** Launch-category partitions first (so Stage A data exists early), then the rest.
- **Two passes per partition:** `status=1`, then `status=3`. Deleted SKUs (`status=2`) are not backfilled; they are tombstoned when delta sees them. A weekly probe of documented `status=4` quarantines any row it returns.
- **Count probe.** `pageSize=1` is used only to read `total` for progress and reconciliation; rows are never read that way (the audit saw a deep-page mismatch, Plan §9.5).
- **Algorithm** (from the Plan): for each partition load the checkpoint `{t0, page, lastHash}`; call search with `gmtModifiedStart = t0`, `pageSize = 100`; if the page's `itemNo` set hash equals the previous page's hash, raise `CLAMPED` (split and alert); upsert the batch; advance `t0` to the page's maximum `gmtModified` (page 1) or the page number (same `t0`); save the checkpoint **after every page**. `BACKFILL_T0` is `01/01/2000 00:00:00` because out-of-stock rows may be older than the earliest valid stamp (T-04).
- `gmtModifiedStart` is assumed **inclusive** (the audit observed it); spike T-02 re-tests it. If it is exclusive, `t0 = maxT − 1 s`.
- **Duration `[Estimate]`:** about 27–33 h for `status=1`, 11–13 h for `status=3` at 1.5 s per call, which was tested only for minutes. A soak test and the lane schedule (T-15) must show that backfill, image fetch and samplers fit together.
- **Completion test.** Per partition, `reconcile(partition, status, sunskyTotal)` lists every gap `itemNo`; the partition passes only when the gap list is empty or each gap is explained or ticketed (never a percentage pass mark, REQ-04).

## D.8 Category sync (J1) and taxonomy mapping `[Decision]`

- **J1** runs daily on P2 after the nightly batch (about 510 calls: 1 + 20 + 489 parent calls). It upserts `supplier.category` (id, parent, name, level, `ltree` path, product count) and flags **new, renamed, removed and unmapped** categories on the admin dashboard.
- **Mapping to our taxonomy** (`catalog.category_mapping`, Plan §11) is a human decision: staff approve each mapping, each approval logged and versioned (REQ-51). An unmapped Sunsky category produces **no published product**. A new unmapped category raises a task, not an error.
- Counts: the 20 top-level counts exceed the global total by 988 (F32, `[Open]`); the model allows a SKU in more than one category via `supplier.product_category`.
- Compatibility with devices is parsed from `brands` and `modelList` (65% of SKUs have `brands`, F15) in `catalog` (E.4), not here.

## D.9 SKU and family grouping `[Decision]` (D-03, Plan §11.1)

Owned by `catalog.catalog`, triggered by `SupplierBatchApplied`.

| Concept | Rule |
|---|---|
| Product (our page) | One per Sunsky **variant group**: `groupItemNo` when present, otherwise the `itemNo` itself (single-SKU group). Stored as `catalog.product.supplier_group_key` |
| Variant | One per `itemNo` (`catalog.variant.supplier_item_no`, SKU `LX-<itemNo>`) |
| Members | Every SKU sharing the key, in any status; each variant has its own availability; the product is available if any member is |
| Lead SKU | The SKU whose `itemNo` equals `groupItemNo`; otherwise the valid member with the most images. It supplies shared title, description, specs |
| Sanity checks (flag, never silently fix) | Members mapping to different store categories (split by category); price spread above 3× in a group; more than 36 members; `modelList` disagreeing with the mirror |
| Identities kept distinct | **Supplier SKU** (`supplier.product.item_no`), **product family** (`group_item_no`), **storefront product** (`catalog.product.id`) are three separate identifiers (AGENTS.md conduct) |

Variant labels (`modelLabel`) are free text (`Color`, `SKU`, `Specification`, `Color:` …); a normaliser maps them to a clean heading (Plan §11.2). The distinct **values** have not been profiled `[Open]`; the first task of LUX-031 is to list every distinct value and count.

## D.10 Availability `[Decision]` (Plan §13.2; F22, F23)

Sunsky publishes **no stock quantity** (F22). Availability is derived, never invented.

| Source | Our `availability` | Buyable |
|---|---|---|
| Own stock available (on hand − reserved > 0) | `IN_STOCK` | Yes (stocked line, prepaid) |
| Own stock 0 and a valid linked Sunsky SKU | falls back to `IMPORT_ON_ORDER` | By request and quote |
| Sunsky `status=1`, `leadTimeLevel` 2–5 | `IMPORT_ON_ORDER` | By request and quote |
| Sunsky `status=1`, `leadTimeLevel=1` (40.6% of valid SKUs) | `ON_REQUEST` | **Default: not published**; configurable `[Open]`; an enquiry only, no payment |
| Sunsky `status=3` | `UNAVAILABLE` | No ("Notify me"; `noindex` after 30 days) |
| Sunsky `status=2` | `RETIRED` | No (301 to a replacement, or 410) |

- Only `warehouse=CN` items are published (97.3% of the sample, F23).
- `leadTimeLevel` 2–5 map to supplier processing days through `inventory.eta_rule`, filled from Sunsky's documented meanings and calibrated against real dispatch times.
- The product-page availability is returned by `POST /api/v1/availability/check` (SF-09, EX-04) with an ETA range from the ETA engine (G.4). It is never a single date for an import line (REQ-16).

## D.11 Pricing and freight quotes (J8, J15) `[Decision]`

| Job | Purpose | Cadence and lane | Result |
|---|---|---|---|
| **J8 sampler** | Learn the account discount by category and tier, and freight to India by weight band and method | Daily, P2, about 1,000 calls | `supplier.price_quote`, `freight_quote`; feeds `pricing.discount_estimate` and `pricing.freight_rate` |
| **J15 quote** | A fresh supplier price, freight and availability for one customer request line | On `QuoteRequested`, P2, one call per line | `QuoteReceived` event with price, freight and availability; written to `supplier.price_quote` (`source = QUOTE`) |
| **List re-quote** | Re-quote every line of the daily supplier list | At list build, P2 | Variance against the quoted price; > 3% or unavailable → `REVIEW` |

Rules:
- `getPricesAndFreights` is the **only** way to see the account price (3–10.7% below list, F20). **At least 500 quotes** must exist before any price is published (F20, REQ-14 setup). Until then, import lines are enquiry-only.
- Freight comes from the quote response or the `pricing.freight_rate` table; **never a constant** (Plan §12.2). Example freight methods (F21): YanWen US$3.13 (10–15 days), POST NL, DHL, UPS.
- **No shopper waits on a quote call.** The request page polls the request state (SF-16). Quote latency is unmeasured (T-01).
- A quote that times out or fails leaves the request in `REQUESTED`, and **no payment link is created** (REQ-46, Plan §13.2).
- A price visible in the catalogue for an import line is **indicative** (REQ-55, S-34): every quote re-prices live.
- `supplier.price_quote` rows keep the Sunsky-side price (USD, 4 decimals) and the freight; the INR price is computed only by `pricing` (Part F).

## D.12 Image ZIP download (J6, J7) `[Decision]` (F18, F19; Plan §9.1, §16)

- Sunsky serves images **only as a ZIP** (`getImages`, `size` up to 1600, optional `watermark`), average 891 KB and 7.3 JPEGs; file names are `{itemNo}.jpg`, `{itemNo}_n.jpg`, `{groupItemNo}_Bn.jpg`. `getImageChangeList` lists changes.
- **J6** (hourly, P3, about 24 calls) reads the change list and marks `media.fetch_queue` rows. A `media_hash` change also marks one.
- **J7** (continuous, P3, up to about 19,000 a day after the backfill) pops the queue in the Plan's **priority order** (§16.2): (1) Launch (Stage 0) categories, (2) published products still missing images (should never happen), (3) demand (hot items, views), (4) quality score, (5) age.
- **Streaming.** The ZIP is streamed to a temporary file, never held in memory. Timeout 90 s.
- **Group-shared images** (`{groupItemNo}_Bn.jpg`) are stored once and linked to every member (de-duplication by SHA-256, E.5).
- **Two blockers that are `[Open]`:** the monthly image quota (S-13: the website allows VIP accounts 1,000 non-watermarked products a month; whether the API counts is unknown) and image rights (S-14). **Design for both answers:** the fetch rate is a configuration (`lux.supplier.image.max-per-day`), a quota error is a classified result not a crash, and an asset enters state `PENDING_RIGHTS` until the Owner records the basis on which images may be shown (REQ-09: "an image the Owner may use"). No image is exposed to the storefront while its state is not `APPROVED`.

## D.13 Safe extraction `[Decision]` (Plan §9.1, REQ-02)

`SafeZipReader` (in `sunsky-client/.../images`, **EXISTS** as an empty package) enforces, before any byte reaches storage:

| Limit | Value |
|---|---|
| Download size | ≤ 50 MB |
| Entries | ≤ 100 |
| Expanded size (sum of declared and actually read bytes) | ≤ 200 MB |
| Path | No `..`, no absolute path, no drive letter, no symlink, no duplicate names after normalisation |
| Type | Only `.jpg`, `.jpeg`, `.png` by name **and** by magic number (`FF D8 FF`, `89 50 4E 47`) |
| Ratio | Compression ratio guard: abort if bytes read exceed the declared size or the ratio exceeds a configured maximum `[Proposal: 100:1]` |
| Names | Classified main, numbered or group-shared (F18); anything else is ignored and counted |

Extraction writes to a fresh temporary directory that is deleted in a `finally` block. A violation fails the **asset**, not the batch: the queue row goes to `FAILED` with a reason and is visible in the admin (`SafeZipReaderTest` covers zip-bomb, traversal, oversize, wrong magic, nested archive).

## D.14 Image processing `[Decision]` (Plan §16.1)

1. **Request.** `getImages` with `itemNo`, `size=1600`, and no watermark unless the policy says otherwise, on lane P3; stream to a temporary file; validate against D.13.
2. **Decode** each image to prove it is an image, and **strip EXIF** data.
3. **Hash.** Compute SHA-256. If an asset with that hash exists, reuse it (this removes duplicates across the variants of a group and across re-downloads).
4. **Store** the original at `originals/{sha[0:2]}/{sha}.jpg` (D.15). We never serve the original directly; derivatives are made on demand by imgproxy (D-08), so one original is stored, not every size.
5. **Record** `media.asset` (hash, mime, width, height, bytes, source item number, state) and `media.product_asset` in this order: main first, then numbered images, then group-shared images.
6. **Quality check.** Shortest side at least **800 px**; flag text-heavy or watermarked images for review (later).
7. **Alt text** is `"{title}, {colour}, view {n}"` (Plan §16.1), which enrichment can improve (Growth); it is never taken from Sunsky and never invented; it can be edited in the console.
8. **Publish.** Emit `MediaReady` (or `MediaFailed`); `MediaReady` re-evaluates publication, refreshes the search document and revalidates cache tag `product:{id}`. Clean up temporary files and record metrics.
9. **Watermarks.** The request mode is a configuration (`lux.supplier.image.watermark`), set only after S-13 and S-14 are answered. A watermarked image never becomes `APPROVED` unless the Owner decides so.

## D.15 Object storage `[Decision]` (D-08, D-37, Plan §6.4)

- One `ObjectStoragePort` (in `catalog.media`) using the S3 API. Cloudflare R2 and Amazon S3 both work; `MEDIA_STORAGE_PROVIDER` is `r2` (default until C-21) or `s3`.
- **Keys are content hashes**: `originals/{sha[0:2]}/{sha}.jpg`. The database stores **keys, never provider URLs**, so a provider switch is a configuration change plus a one-off copy.
- **Two buckets** by purpose: `STORAGE_BUCKET_MEDIA` (originals) and `STORAGE_BUCKET_PRIVATE` (invoices, compliance documents, return photos), with no public ACL on the private one. Private objects are served by short-lived signed links (invoice download SF-27, P-RET-1 upload URL).
- **Serving.** imgproxy (`IMGPROXY_BASE_URL`) reads only from the media bucket; the backend signs image URLs with `IMGPROXY_KEY` and `IMGPROXY_SALT` (secrets) so nobody can request arbitrary sizes. Preset widths 96, 240, 400, 800, 1200, 1600 px; WebP first (AVIF later); originals are content-addressed so derived URLs never change and are cached at Cloudflare for a year with `immutable`. Host `img.luxtronics.in`.
- **Upload is never inside a database transaction** (A.4). The order is: write the object, verify, then insert the row; an orphan object left by a crash is found by a weekly reconcile (list objects, compare with `media.asset`) and removed after a grace period.
- **Retention.** Images of retired products are deleted 180 days after retirement (Plan §10.6).
- **S3 uses the ECS task role; R2 uses `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`** (secrets) (Plan App. C).

## D.16 Incremental sync (J3, J4) `[Decision]` (Plan §9.6)

- **J3 delta:** one global cursor with `status=-1` and no category filter. First `t0` = backfill start − 1 h, so changes made during the backfill are caught. Runs every **15 minutes** until it reaches an empty page or its 10-minute run budget. Expect a morning spike (about 71% of changes are stamped 00:00–03:00 Sunsky time, F11).
- The merge applies a record only if its `gmtModified` is not older than the stored one (D.6).
- **J4 overlap re-scan:** nightly after 04:00 Sunsky time, a separate cursor starting 48 h back. It also measures **late arrivals** (a SKU whose `gmtModified` is older than the cursor position when first seen). The window shrinks to 24 h only after 30 days with zero late arrivals beyond 24 h (that rule rests on 5 observed late products, F11, `[Estimate]`).
- **Deletions** arrive as `status=2` and move the catalogue product to `RETIRED` through events (E.7).
- **Mass re-stamp fallback** (F13): if one delta run finds more than 500,000 changes or nears the 1M cap, the global cursor stops and the partitioned re-walk of D.7 runs for the affected statuses, then delta resumes. Test T-14 replays this against WireMock.
- **Price changes from supplier** (S-34, REQ-55): under the default, a changed `price` in a replayed delta page does **not** re-price a published variant (the product-page price is labelled indicative and every quote re-prices live); if S-34 is answered "yes", `price_hash` change triggers `PriceHashRepriceTest` behaviour and the page follows within 15 minutes plus 60 s.

## D.17 Checkpoints and resumability `[Decision]` (Plan §9.5)

| Rule | Detail |
|---|---|
| Granularity | A checkpoint after **every page** |
| Atomicity | The page merge, its change rows and the checkpoint save are **one transaction**. A crash between merge and checkpoint is impossible; a replay of a page is also harmless because the merge is idempotent |
| Leases | `sync_cursor.lease_until` is renewed every minute by the running job; another worker may take a partition only after the lease expires |
| Resume | A killed backfill resumes from `{t0, page, lastHash}` (`BackfillResumeTest`, REQ-04) |
| Visibility | Cursor lag = our clock converted to Sunsky time − cursor `t0`; shown in the console and exported as a metric |
| Reset | A cursor reset is a staff action with a reason, audited (AD-02) |

## D.18 Error handling by job `[Proposal]`

| Class from the gateway | J1/J3/J4 (sync) | J7 (images) | J15 (quote) | J11/J12 (account, orders) |
|---|---|---|---|---|
| `THROTTLED` | Reschedule with the gateway's delay; keep the checkpoint | Requeue the item | Keep `REQUESTED`, retry later | Skip this run |
| `AUTH` | Stop; alert; do not advance | Stop | Request stays `REQUESTED`, no pay link | Stop; supplier ordering paused; banner |
| `INVALID` | Dead letter the page request; stop the partition if systematic | Dead letter the item | Request to staff `REVIEW` | Dead letter |
| `NOT_FOUND` | Not applicable | Mark "no images" | Treat as unavailable | Verify the order number |
| `TRANSIENT`, `UPSTREAM_BLOCKED` | Circuit open; retry after the window | Pause lane P3 | Keep `REQUESTED` | Skip |
| `SCHEMA_DRIFT` | Continue; alert above 1% | Continue | Continue; flag for review | Continue |
| `CLAMPED` | Split the partition; alert | n/a | n/a | n/a |

**Sunsky down (Plan §9.12):** the store keeps serving from the mirror; an import SKU last synced more than 24 h ago can still be browsed, but a request needs a successful quote before any payment link (`SunskyOutageTest`, REQ-46).

## D.19 Dead letters `[Decision]` (Plan §9.2)

- `supplier.dead_letter` holds `INVALID` results and jobs that exhausted retries: job name, payload (no key or signature), error class, attempts, first-failed time.
- Staff see them in the console (AD-02 `sync/dead-letters`): **retry** (allowed for reads only), **resolve with note**, or **ignore with reason**. Each action is audited.
- Alert when the dead-letter count is above 0 for more than 24 hours or grows by more than 10 in an hour `[Proposal thresholds]`.
- **No order-creating call is ever dead-lettered for automatic retry.** (At Launch no such call exists.)
- Dead letters are kept 90 days after resolution, then purged.

## D.20 Reconciliation and monitoring `[Decision]` (Plan §9.8, §9.11)

**Reconcile (J5, weekly, P4).** For each third-level category, compare Sunsky's `total` (`pageSize=1`, `status=1`) with the mirror count. A gap triggers a targeted re-walk; a gap that survives it is ticketed with the missing `itemNo`s. The `max(5, 0.5%)` figure is an **alert threshold only**, never a pass mark. Add a weekly probe of `status=4`.

**After every run, SQL assertions** (`DataQualityChecksJob`, REQ-04):
- no valid SKU without a category; every price above zero; every group member exists; no unparsed timestamp; no unknown top-level key in `raw_json` (the schema-drift alarm); no future `gmt_modified`; no duplicate `item_no`.

**Metrics** (Micrometer, exported to CloudWatch or the chosen sink `[Open: Plan §22 not read]`):

| Metric | Meaning |
|---|---|
| `sunsky_calls_total{endpoint,result_class}` | Calls by outcome |
| `sunsky_call_latency_seconds{endpoint}` | Histogram |
| `sunsky_throttle_ratio` | Throttled share over 5 minutes |
| `sunsky_queue_depth{lane}` | Waiting tickets |
| `sunsky_cursor_lag_seconds{cursor}` | Freshness SLI |
| `sunsky_late_arrivals_total`, `sunsky_clamp_events_total`, `sunsky_schema_drift_total` | Data quality |
| `sunsky_dead_letter_size` | Backlog |
| `media_fetch_queue_depth`, `media_zip_bytes_total` | Image pipeline |
| `sunsky_vip_spend_180d_usd`, `sunsky_balance_usd` | Account health (J11, REQ-47) |

**Alerts (examples).** `AUTH` class seen (P1 page); circuit open more than 15 minutes; cursor lag above 60 minutes for J3; dead letters; VIP spend projected below 120% of US$2,000 (REQ-47); low balance blocks the list; image queue stalled; schema drift above 1%.

**VIP access.** API access requires at least US$2,000 of purchases in 180 days (F29). What counts as a purchase and when the level is re-checked is `[Open]` (S-05). J11 stores bills and computes the rolling spend; the console shows a tile and an alert (`VipSpendAlertTest`).

## D.21 Architecture and data-flow diagrams

The system, catalogue, supplier-sync and image diagrams are printed in section 14 (shared **Diagrams 1, 2, 7 and 8**) and are identical in the frontend blueprint. The gateway call path is the sequence diagram in D.3. The callback and order-status flow is below.

```mermaid
sequenceDiagram
  autonumber
  participant S as Sunsky
  participant W as POST /webhooks/sunsky/{token}/order/...
  participant I as supplier.callback_inbox
  participant J as JobRunr (worker)
  participant G as SunskyGateway (P2)
  participant F as fulfillment (facade)
  S->>W: callback (unsigned, retried every 5 min)
  W->>W: check path token, rate and size limits, redact token in logs
  W->>I: store raw payload, dedupe (orderNo + event + payload hash)
  W-->>S: 200 immediately
  W->>J: enqueue RefreshSupplierOrder(orderNo)
  J->>G: getOrderDetails (fallback getOrderList)
  G-->>J: order state from the API
  J->>F: SupplierOrderStatusChanged (state from API, never from the callback body)
  F->>F: advance supplier-order and line states (compare-and-set)
```

## D.22 What is unknown and how the design copes

| ID | Unknown (Plan label) | Design response |
|---|---|---|
| S-05 | What counts as a purchase for the US$2,000 VIP rule; when it is re-checked | Spend tracker with a 120% alert; manual purchase schedule is the Owner's (C-28) |
| S-06 | Timestamp zone | Config `SUNSKY_TIMEZONE`; store the raw string; test both zones |
| S-13, S-14 | Image quota and image rights | Rate config, `PENDING_RIGHTS`, fetch only launch candidates first |
| S-17, S-18, S-19 | `createOrder` sandbox, cancellation, idempotency | `createOrder` absent from Launch; manual ordering |
| S-34 | Whether a price change in a delta page may re-price | Default: indicative price, quote re-prices live |
| S-35, P-24 | How money reaches Sunsky lawfully | Owner and CA choose a route; the console records the reference (REQ-40) |
| S-36 | Whether staff may order on the website | `[Assumption]` (D-40); if no, import lines stay enquiry-only |
| T-01 | Hours-long call behaviour; quote latency | Soak test before backfill; request page polls |
| T-02, T-03 | `gmtModifiedStart` inclusive; category children | Both variants coded behind config; tests decide |

---


---


# 7. Part E: Product and catalogue

Owner: module `catalog` (areas `catalog`, `media`, `search`, `content`, `seo`; `enrichment` is Growth). The storefront never reads these tables; it calls SF-01..SF-08 and SF-30..SF-32 (section 2).

## E.1 Three layers `[Decision]` (Plan §7.1)

| Layer | Schema | What it is | Who may write |
|---|---|---|---|
| 1 Supplier mirror | `supplier` | An exact copy of Sunsky, every SKU, every status, `raw_json`, change history (Part D) | Sync jobs only; never edited by people |
| 2 Canonical catalogue | `catalog` (+ `media`, `content`) | Our products (one per variant group) and variants, our categories, devices, content, overrides, quality score. Own-catalogue products live here too (`source = 'OWN'`) | Catalogue services and staff through the admin API |
| 3 Published store | `catalog.publication`, `search`, `seo` | What shoppers can see and buy: the rules decision, the search document, the sitemap segment | Publish engine and search builder |

Rule: a product is **discoverable**, **purchasable** and **indexable** independently (AGENTS.md conduct). `publication.state` decides discoverability; `variant.availability` plus pricing decides purchasability; `product.is_indexable` decides SEO indexability. None implies another.

## E.2 From supplier SKU to published product (the pipeline)

```mermaid
flowchart LR
  A[SupplierBatchApplied<br/>batchId, itemNos] --> B[Group builder<br/>catalog.catalog]
  B --> C[Category mapping<br/>approved mappings only]
  C --> D[Content cleaning<br/>catalog.content]
  D --> E[Device compatibility<br/>from brands and modelList]
  E --> F[Quality score]
  F --> G{Compliance gate<br/>and publish rules}
  G -- blocked or excluded --> H[publication.state recorded with reasons]
  G -- passes --> I[Needs price and image?]
  I -- price: PricingFacade --> J[variant_price]
  I -- image: MediaReady --> K[media.product_asset]
  J --> L[READY]
  K --> L
  L --> M{Stage capacity}
  M -- in quota --> N[PUBLISHED]
  N --> O[ProductPublished event]
  O --> P[search.document, seo sitemap segment, revalidate tags]
```

Each box is idempotent and re-runnable from the mirror, so a rule change or a bug fix can re-derive Layer 2 and Layer 3 without calling Sunsky again (D-12 keeps `raw_json`).

| Step | Trigger | Output | Owner area |
|---|---|---|---|
| Group builder | `SupplierBatchApplied` listener (reads rows by `batchId`) | `catalog.product`, `catalog.variant` created or updated; `ProductUpdated` | catalog.catalog |
| Category mapping | Same | `store_category_id`; unmapped → no product leaves `DISCOVERED` | catalog.catalog |
| Content cleaning | `content_hash` change | `description_html`, `specs`, `highlights`, clean title, `quality_score` | catalog.content |
| Compatibility | `content_hash` change | `variant_device` rows | catalog.catalog |
| Publication | Any of the above, `MediaReady`, `PriceChanged`, rule change | `catalog.publication` row with reasons | catalog.catalog |
| Search document | `ProductPublished`, `ProductUpdated`, `PriceChanged`, `AvailabilityChanged` | `search.document` | catalog.search |

## E.3 Content cleaning and sanitising `[Decision]` (D-24, Plan §11.5, REQ-53)

- **Remove Sunsky branding and contact details** from titles and descriptions (company names, email, phone, website text, "contact us" fragments) with a versioned deny-list; every removal is logged in the product's `content_version`.
- **Sanitise HTML** with the OWASP Java HTML Sanitizer allow-list policy. Output never contains script, event handlers, inline `style` with `url()`, iframes, forms, `javascript:` or `data:` links, or remote images. The policy is in one class (`ContentSanitiser`) with a test per rule (`ContentSanitiserTest`, REQ-53).
- **The backend is the only sanitiser of record.** The storefront renders `descriptionHtml` through its own allow-list renderer as defence in depth (frontend blueprint, PDP decomposition) and never trusts a string because it came from the API.
- **Specs.** `paramsTable` (HTML) and the structured `params` (only 2.9% of SKUs have them, F15) are parsed into `specs` as `[{group, name, value, unit}]`. Values that cannot be parsed stay in the description; nothing is invented.
- **Titles.** Trim, collapse whitespace, remove supplier codes, cap at 120 characters; no brand names unless the brand is on the approved-brand list (third-party brand text is an Owner question, D-OWN-2).
- **No fabricated claims.** A claim such as "genuine", "brand-sealed", "manufacturer stock" or a certification is never generated. It appears only if a `compliance_doc` or Owner approval backs it (Plan §13.0 rules, AGENTS.md conduct).
- **Quality score** (0–100, Plan §7.3): images 30 (1 = 10, 3 = 20, 5+ = 30); title cleaned 10; description ≥ 300 characters after sanitising 10; ≥ 5 spec attributes 10; device compatibility known 10; category mapping confidence ≥ 0.9 or approved 5; `leadTimeLevel` ≥ 3 5; video 5; demand signal 10; valid GTIN 5. It decides the publish threshold (launch default **60**, `[Assumption]`), the search tie-break, the `noindex` decision and image priority.

## E.4 Taxonomy, devices and attributes `[Decision]` (Plan §11.3, §11.4, §11.6)

- **Store taxonomy** (`catalog.store_category`, `ltree` path) is ours, about 30 L1/L2 categories at Launch, not Sunsky's 3,416. Each category has a **compliance class** (D-33), a default HSN, an allowance profile and a margin profile.
- **Category mapping** is data, approved by a person, versioned, and logged (REQ-51). Mapping confidence below 0.9 needs a human.
- **Devices ("My Device").** About 73% of the valid catalogue is device-specific (D-28). `device_brand`, `device_model` and `variant_device` link variants to models; Launch scope is the **top 20 devices**, mapped by hand (LUX-031), with a coverage report. **Android coverage in `brands` is unmeasured `[Open]`**, so the UI must not promise "every device" (Plan §7.5).
- **Attributes and facets** (`attribute_def`) per category drive the filter UI; a facet value shown in the storefront exists in at least one published product.
- **Variant labels** are normalised (D.9) so the picker shows "Colour", "Model", "Size", "Capacity" or "Option".

## E.5 Media on the catalogue side `[Decision]`

`media.product_asset` places images (main, numbered, group-shared). Rules enforced by the publish engine: `Has images` requires `picCount ≥ 3` **and** at least one stored image that is `APPROVED` (rights, D.12). Published products without images must be **0** (REQ-09). The API returns image URLs signed for imgproxy with the preset widths (96, 240, 400, 800, 1200, 1600), `alt` text, `width` and `height` so the storefront can reserve layout space (no layout shift).

## E.6 Compliance gate `[Decision]` (D-33, D-43, REQ-06, REQ-07)

- Every store category has a compliance class (for example `NONE`, `BIS_CRS`, `WPC`, `RESTRICTED`; the full list is Plan §21.2, **not read**, `[Open]`). A product inherits its category's class unless a product override sets another.
- **`RESTRICTED` is never satisfied. `BIS_CRS` needs a document in `catalog.compliance_doc`. `UNCLASSIFIED` never publishes.** The gate is step 1 of the evaluation order and cannot be bypassed by a rule or an override (`ComplianceGateTest`, REQ-07).
- The **compliance census** (T-20, REQ-06) counts how many SKUs fall in each class and sets the launch catalogue size (D-43). No catalogue size is committed before it reports (C-02).
- Compliance documents live in the **private** bucket; the console shows validity dates and warns before expiry.

## E.7 Publish rules, stages and lifecycle `[Decision]` (Plan §7.2, §7.4, §7.6; REQ-08)

**Evaluation order per product (first decisive step wins; every reason is stored in `publication.reasons`):**

1. Compliance gate → `BLOCKED_COMPLIANCE`.
2. Manual override (force-hide beats force-show; both beat every rule; logged with user and reason).
3. `EXCLUDE` rules → `EXCLUDED` (with the rule id).
4. `REQUIRE` rules (all must pass) → otherwise `EXCLUDED`.
5. `REVIEW` rules → `PENDING_REVIEW` (human queue).
6. Quality score ≥ the stage threshold.
7. Stage capacity: within each store category, the top N by quality score are published (N = the category quota for the stage).

**Launch rule examples** (client approves the final values): valid only (`status = 1`); exclude `leadTimeLevel = 1`; require `warehouse = 'CN'` and an India freight method; exclude `withLogo`, brand deny-list, keyword deny-list (`replica`, `1:1`, `copy`, brand-logo terms); require `picCount ≥ 3` and a stored image; list price between US$1.50 and US$150 `[Assumption]`; `moq = 1`; battery items need a battery-capable method; mapped with confidence ≥ 0.9; margin and price ceiling from Part F; manual blocklist.

**Safety.** A rule change shows a **preview** (how many SKUs would be published or unpublished, per category). A change that unpublishes more than 2% of published SKUs or more than 5,000 SKUs needs a **second approver** (`BlastRadiusTest`). Changes apply in batches of at most 20,000 SKUs every 10 minutes. Every rule version can be rolled back. "Why is this (not) published?" shows each rule evaluated, the values used and the time.

**Stages** (Plan §7.4): Stage 0 Launch 500–3,000 hand-picked products (size from the census); A Growth 25,000–50,000; B Scale about 250,000; C about 1,000,000; D everything eligible. **Only Stage 0 is built at Launch.**

**Lifecycle** `[Decision]` (Plan §7.6): `DISCOVERED → CANDIDATE → READY → PUBLISHED`, with `SUPPRESSED` (temporarily unavailable, visible, not buyable, indexed for up to 30 days then `noindex`) and `RETIRED` (deleted at Sunsky or excluded forever: 301 to a replacement, otherwise 410, dropped from the sitemap). The mapping to `publication.state` is in the Plan's DDL comment: `PUBLISHED`, `SUPPRESSED`, `RETIRED` map one to one; `EXCLUDED` and `BLOCKED_COMPLIANCE` stay `DISCOVERED`; `PENDING_REVIEW` is `READY`.

```mermaid
stateDiagram-v2
  [*] --> DISCOVERED
  DISCOVERED --> CANDIDATE: passes hard rules
  CANDIDATE --> READY: images, price, content complete
  READY --> PUBLISHED: stage capacity and score
  PUBLISHED --> SUPPRESSED: out of stock, price guardrail, supplier issue
  SUPPRESSED --> PUBLISHED: condition cleared
  PUBLISHED --> RETIRED: deleted at Sunsky or excluded
  SUPPRESSED --> RETIRED
  CANDIDATE --> DISCOVERED: rule change excludes
  READY --> DISCOVERED: rule change excludes
```

## E.8 Search `[Decision]` (D-07, Plan §15.0, REQ-10)

At Launch, search runs in PostgreSQL behind a `SearchPort`; Meilisearch is built only if benchmark T-08 fails.

| Need | Implementation |
|---|---|
| Index | `search.document`: one row per published product, weighted `tsvector` (title A, device names B, category C, keywords and highlights D), refreshed from `ProductPublished`, `ProductUpdated`, `PriceChanged`, `AvailabilityChanged` |
| Typo tolerance | `pg_trgm` similarity on title, device names, keywords. **Numbers match exactly**: "iPhone 15" never matches "iPhone 16" |
| Synonyms | `search.synonym` rows expanded at query time, edited in the console |
| Facets | SQL counts over the filtered set |
| Autocomplete | Trigram prefix match over products, categories and devices (SF-06) |
| Ranking | Text rank, then `quality_score`, then popularity |
| Safety | Allow-listed query parameters only; no raw filter strings from the client; `q` length and `pageSize` capped |
| Never searches | The supplier mirror. Search sees only published products |

Acceptance (REQ-10): p95 ≤ 100 ms server time on the Launch catalogue, measured also at 10k and 100k documents for headroom; a 200-query relevance set (including "iPhone 15" vs "iPhone 16", "type c", "mobile cover") passes (`SearchRelevanceTest`); a rebuild from the database reproduces the results. Index count versus published count is within ±0.1% (Plan §24.4).

## E.9 SEO and indexability `[Decision]` (Plan §17.1, D-26; REQ-13)

The backend decides; the storefront renders the decision.

| Page type | Indexable when |
|---|---|
| Product | Quality score ≥ 60 and ≥ 3 images; `PUBLISHED` (or `SUPPRESSED` for up to 30 days) |
| Category and device hub | ≥ 12 published products; a single-facet page is `noindex,follow` |
| Search, cart, checkout, request, track, admin | Never (`noindex`; search is also blocked in `robots.txt`) |
| Retired | 301 to a replacement or 410; removed from sitemaps |

- `catalog.product.is_indexable` is computed, not typed. The API returns `seo { indexable, canonicalUrl, title, description, jsonLd facts }` with every product, category and device response (EX-02).
- **Sitemaps** are segments built by a job into `seo.sitemap_segment` and served through **P-SEO-1** `GET /api/v1/seo/sitemaps/{file}`. They exclude `noindex` pages, so "indexable pages equal sitemap URLs" (Plan §24.4).
- **Redirects** (`seo.redirect`) come from the old-site map and from retirements, served through `GET /api/v1/seo/redirects?cursor=` (P-SEO-1). P-SEO-1 is a `[Proposal]` because Plan §26.2 lists no such endpoint (gap noted in section 2).
- **JSON-LD facts** (name, brand if approved, GTIN only if valid, price in INR with currency, availability, image URLs) come from the API; the storefront escapes `<` as `<` when serialising. **No `aggregateRating`, review or offer-count unless a real verified review exists** (AGENTS.md rule 9). **No `priceValidUntil` invented.**

## E.10 The product page contract (SF-03) `[Proposal: composition]`

`ProductPageFacade.page(id, variantId?)` composes one response from several facades so the storefront needs **one call** for a product page (EX-02):

| Block | Source facade |
|---|---|
| Identity, title, breadcrumbs, specs, `descriptionHtml`, device compatibility | `CatalogFacade` |
| Images (signed URLs, alt, size) | `MediaFacade` |
| Per variant: price `{amountPaise, currency, display}`, `mrp` (only if a real label MRP exists), `priceBasis` (`FIRM` for stocked, `INDICATIVE` for import, REQ-55) | `PricingFacade` |
| Per variant: `availability`, `fulfilmentType`, `etaRange` (null for import lines until a pincode is known), `buyMode` (`ADD_TO_CART` or `REQUEST`) | `InventoryFacade` |
| SEO block | `SeoFacade` |

Cache tag for the response: `product:{id}` (frontend revalidation). The pincode-specific ETA is **not** in this response (it would make the page uncacheable); it comes from SF-09 on demand (EX-04). Related products: SF-04.

## E.11 Content management `[Decision]` (REQ-54)

`content.page`, `content.guide` and `content.home_block` are edited in the admin console, sanitised on save, versioned, and published. Publishing emits `ContentPublished`, which revalidates tag `content:{slug}` (or `home`) without a deploy (`CmsEditRevalidateTest`). Legal and policy pages carry lawyer-approved text (REQ-39) and are never generated.

## E.12 Own catalogue and "promote to stocked" `[Decision]` (Plan §11.7)

Own-stock products (`source = 'OWN'`, for example rugged phones, Owner decision C-26) skip the group builder and are entered in the console or by CSV. "Promote to stocked" links a proven import variant to bulk-bought stock: `fulfilment_type` becomes `STOCKED`, `inventory.stock_level` is created, price becomes **firm**, and the promise changes only after C-25 approves a delivery claim for that product.

## E.13 Endpoints owned by this part

Public: SF-01 `/menu`, SF-02 `/categories/{path}`, SF-03 `/products/{id}`, SF-04 `/products/{id}/related`, SF-05 `/search`, SF-06 `/search/suggest`, SF-07 `/devices`, SF-08 `/devices/{brand}/{model}`, SF-30..SF-32 content, P-SEO-1. Admin groups: AD-03 Catalogue, AD-04 Publishing, AD-07 Media and search, AD-12 Content and marketing. Details and examples are in Part H and section 14.

---


---


# 8. Part F: Pricing engine

Owner: module `pricing` (areas `pricing` and `tax`). **Only the backend computes money, tax and prices** (section 2). The storefront displays the numbers it is given.

## F.1 Principles `[Decision]` (D-14, D-45, Plan §12)

1. **INR is the only transaction currency.** An optional approximate conversion may be displayed with a disclaimer (D-OWN-4 in the frontend blueprint); it is never a price.
2. **Money is stored and computed as integer paise** (`long`). Supplier money is USD with 4 decimals (`BigDecimal`, scale 4). Percentages are basis points (`int`). No `double` or `float` appears in any money path (an ArchUnit rule forbids them in `pricing` and `commerce` packages).
3. **Prices include GST** and the site says "Inclusive of all taxes". Every breakdown is stored (`variant_price.breakdown`).
4. **No price at or below landed cost is ever published** (Plan §24.4 data check = 0; REQ-14).
5. **No import price without an allowance value** for its category (D-45): the engine refuses to publish import prices in a category until `pricing.allowance_profile` has a value (which may be an explicit 0 with a written reason).
6. **No price is published until J8 has at least 500 quotes** (F20, T-11).
7. **Honest display.** MRP and a discount appear only when a real label MRP exists (Plan §12.6, AGENTS.md rule 9). Import lines show an **indicative** price until a quote (REQ-55).
8. **A price in an order or a quote is a snapshot** that no later calculation changes (C.10).

## F.2 Numeric types and rounding `[Proposal]` (fixtures decide)

| Quantity | Type | Rule |
|---|---|---|
| Supplier price, freight | `Usd` = `BigDecimal`, scale 4 | Parsed from JSON text, never `double` |
| FX rate | `BigDecimal`, scale 6 | From `pricing.fx_rate` (J14) |
| Intermediate INR | `BigDecimal`, scale 8, `HALF_UP` at each division | Kept as exact decimals through the formula; converted to paise once per line |
| Paise | `long` | `HALF_UP` to the paisa |
| Percentages | basis points `int` | `1800` = 18% |
| GST on a line | `long` paise | Per line, `HALF_UP` to the paisa (Plan §19.5) |
| Invoice total | rupee | Rounded to the rupee; the rounding is its own line on the invoice (Plan §19.5) |
| Price point | rupees | **Round up** to the next integer rupee amount that ends in 9 (Plan §12.3 examples: ₹859, ₹1,299, ₹5,479) `[Assumption: pattern is a config; Owner approves, C-03]` |

The four worked scenarios of Plan §12.3 are the **golden fixtures**. If the intermediate scale or rounding point above changes any of the eight published numbers, the rounding rule is wrong, not the fixtures (`PricingFixturesTest`).

## F.3 Inputs, owners and approval

| Input | Source table or job | Refresh | Needs Owner or professional approval |
|---|---|---|---|
| List price tier 1 (USD) | `supplier.product.price_usd` | Every sync | — |
| Account discount % | Learned by J8, median by category and price band (`pricing.discount_estimate`). The 5% default rests on 13 quotes `[Measured]` | Daily | — (**500 quotes before any price**, T-11) |
| FX USD→INR plus buffer (default 2%) | `pricing.fx_rate`, J14 daily 10:00 IST (RBI reference or a commercial API, `FX_PROVIDER_URL`) | Daily | **Owner:** buffer value |
| International freight | `pricing.freight_rate` (T-10 table: basket weight band, chargeable weight = max(actual, volumetric), carrier minimum) | Weekly or per contract | **Owner/forwarder:** the table (T-10) |
| Pack weight | `supplier.product.pack_weight_g` or a category default | Every sync | — |
| Customs duty (BCD %, SWS = 10% of BCD) | `pricing.duty_rate` per HSN | When rates change | **Customs broker (P-06)** |
| IGST on import | `duty_rate.igst_bp`; configuration says **cost (not creditable)** until confirmed | When the CA confirms | **CA (P-04)** |
| GST on sale | `tax.hsn` (default 18% is an `[Open]` assumption) | When rates change | **CA (P-01)** |
| Packaging, labelling, handling | `pricing.cost_profile` | Monthly | Owner |
| Payment fee | Razorpay contract rate plus GST on the fee, **charged on the gross amount**; standard 2% + GST (about 2.36%), up to 3% + GST for premium methods `[Verified-P; re-check at G4]` | Contract | Owner |
| RTO allowance | `allowance_profile` per category | Monthly | Owner |
| **Return and defect allowance** | `allowance_profile` per category. **No value is assumed** | Monthly | **Owner (C-44)**; replaced by measured rates after the first 100 delivered orders |
| Free-shipping allowance (funds free shipping above ₹999) | `allowance_profile` | Monthly | Owner |
| Marketing allowance | `allowance_profile` | Monthly | Owner |
| Target margin, floor, ceiling | `pricing.margin_profile` per category. Margin is a share of the selling price **net of GST** | Set by Owner | **Owner (C-03)** |
| Price points | Config | — | Owner |

## F.4 The formula (Plan §12.2) as a pure function

`PriceFormula.compute(PriceInputs) → PriceBreakdown` lives in `pricing.pricing.domain`, has no Spring and no SQL, and is the **only** implementation of the formula.

```
supplier_cost_usd = list_price_usd × (1 − account_discount)
goods_inr         = supplier_cost_usd × fx × (1 + fx_buffer)
freight_inr       = freight_usd(chargeable_weight, basket_band) × fx × (1 + fx_buffer)   # from the T-10 table, never a constant
assessable_inr    = goods_inr + freight_inr (+ insurance if charged)
duty_inr          = assessable_inr × (bcd + bcd × 0.10)                                  # SWS = 10% of BCD
igst_cost_inr     = (assessable_inr + duty_inr) × igst_rate   if import IGST is not creditable, else 0
landed_inr        = assessable_inr + duty_inr + igst_cost_inr + packaging_inr + handling_inr
pct_costs         = payment_fee_on_gross × (1 + gst_rate) + cod_rto + return_defect_allowance
                    + shipping_allowance + marketing + target_margin
net_price_inr     = landed_inr ÷ (1 − pct_costs)
gross_price_inr   = net_price_inr × (1 + gst_rate)
selling_price     = round_to_price_point(gross_price_inr), then apply floor and ceiling rules
```

- **Stocked items:** the same formula, except freight and duty are the **actual** amounts from the Bill of Entry spread over the units received (a weighted-average landed cost, Plan §19.9).
- **Quotes use the quoted account price**, not the learned discount: a quote line supplies the supplier's actual price and freight, which replace `list × (1 − discount)` and `freight_usd(...)` (F.8).
- `PriceBreakdown` records every input and every intermediate value, so a customer-service question "why this price?" is answerable from `variant_price.breakdown` or the quote snapshot.
- **Fixtures** (Plan §12.3, FX ₹90 + 2% buffer, 5% discount, duty 22% = BCD 20% + SWS, packaging ₹15, payment 2.36% of gross, COD/RTO 3%, return/defect 0%, shipping 7%, marketing 10%, margin 25% of net, GST 18%):

| Scenario | IGST creditable | IGST not creditable |
|---|---|---|
| A. US$2.77, 0.06 kg, US$10/kg | ₹859 (landed ₹376.92) | ₹1,009 (₹442.06) |
| B. US$2.77, single-item freight US$3.13 | ₹1,499 (₹660.26) | ₹1,759 (₹776.41) |
| C. US$20, 0.25 kg, US$10/kg | ₹5,479 (₹2,422.91) | ₹6,459 (₹2,856.34) |
| D. US$45, 0.40 kg, US$7.9/kg | ₹11,659 (₹5,156.74) | ₹13,749 (₹6,082.25) |

  These come from `docs/upgrade/rebuild/pricing_scenarios.py` (**EXISTS**). The test loads the same inputs and asserts the eight prices. Fixtures are illustrative inputs, not market prices.

## F.5 Floors, ceilings and the contribution rule `[Decision]` (Plan §12.5, D-45; REQ-14, REQ-15)

| Rule | Behaviour | Owner item |
|---|---|---|
| Margin floor | If the floor cannot be met under the category ceiling, the product cannot be published | C-03 |
| Price ceiling | Computed price above the ceiling (for example ₹599 for basic cases) means "not published" | C-03, C-24 |
| **Per-order contribution floor** | contribution = net price − landed cost − payment fee − packaging − outbound shipping − allowance. A request below the floor is **not auto-sent**: the quote adds a handling charge, asks for a larger basket, or is declined | **C-44, no number proposed until T-23** |
| **Minimum basket for import requests** | A rupee minimum; the cart and request screens show the gap ("Add ₹X to request this item"). Stocked orders are unaffected | **C-44** |
| Guardrails | A change beyond **±15%** keeps the old price and goes to approval; beyond **±40%** suppresses the product until a person reviews it; an FX move above **2%** in a day recomputes every import price in batches | Owner approves the percentages |
| Price locks | Manual lock with an end date (`variant_price.locked_until`) for campaigns | — |
| Carts re-price at checkout | A clear notice is shown when a price changed (`CartRepriceTest`, REQ-17) | — |

Tests: `ContributionFloorTest`, `MinBasketTest` (REQ-15), `AllowanceRequiredTest` (REQ-14), `GuardrailHoldTest`, `FxBatchRecomputeTest`.

## F.6 Recompute and propagation `[Decision]` (Plan §12.5, §27.3; REQ-12)

```mermaid
flowchart LR
  T1[Trigger: FxRateUpdated, duty or freight table change,<br/>allowance or margin change, override, supplier price change under S-34] --> R[RecomputeBatchJob<br/>batches of variantIds]
  R --> F[PriceFormula.compute]
  F --> C{inputs_hash or<br/>selling_price_paise changed?}
  C -- no --> N[No write, no event]
  C -- yes --> G{Guardrail}
  G -- within 15 percent --> W[write variant_price + price_history]
  G -- 15 to 40 percent --> H[hold old price, guardrail_event, approval queue]
  G -- over 40 percent --> S[suppress product, guardrail_event]
  W --> E[PriceChanged event]
  E --> X1[search.document refresh]
  E --> X2[revalidate tags product and category with profile expire 0]
  E --> X3[carts re-priced on next read]
```

- **No-op suppression.** If `inputs_hash` and the paise price are unchanged nothing is written and nothing is emitted (`NoOpPriceChangeTest`).
- **Internal price change** (override, rule, FX, duty or tax table) is visible on the first product-page request 60 seconds after commit and in listings within 2 minutes; 3,000 seeded products must re-price and dispatch within the budget in Plan §27.3 (`PriceChangeRevalidationTest`, REQ-12). The `{ expire: 0 }` tag profile is what makes the first request fetch fresh data (conflict X-22).
- **Supplier-originated price change** is **indicative** and carries no one-minute promise (REQ-55, S-34).
- **Batch size and ordering.** Batches of 500 variants, by category, with the sort key `variant_id` so reruns are deterministic. The job is idempotent: re-running it produces no second event.
- **`PriceChanged`** carries `variantId`, `productId`, old and new paise, reason. It is the only way other modules learn about a price.

## F.7 Quote pricing for import lines `[Decision]` (Plan §13.0a, §12)

Input to `PricingFacade.priceImportLine(QuoteInput)`: supplier unit price (USD, 4 decimals, the account price from `getPricesAndFreights`), freight (USD, from the same call), availability, quantity, pincode, FX at the time, HSN rates.

1. Compute the price with the formula, replacing the learned discount and table freight with the quoted values.
2. Compute the contribution (F.5). Compare with the floor and the minimum basket.
3. **Auto-send** only if: the quoted supplier price is within **±3%** of the price on which the listing was based, the line is available, the contribution is at or above the floor and the basket is at or above the minimum. Otherwise the request goes to staff `REVIEW`.
4. Freeze the result in `sales.quote.snapshot` (supplier price, freight, FX, duty, GST, allowance, contribution, tolerance used, valid until) and `sales.import_request.quoted_total_paise`.
5. The customer sees one GST-inclusive price, a delivery **range**, the expiry (about 24 hours) and "nothing is charged until you pay".

`QuoteToleranceTest`, `ContributionFloorTest`, `MinBasketTest`. A 3% supplier price rise **after** payment comes straight out of margin because the customer's price is locked (Plan §12.3): the list builder's re-quote (G.6) is the control.

## F.8 Tax calculation `[Decision]` (Plan §19.5; CA to verify) (REQ-21)

- **Seller:** GSTIN registered in Uttar Pradesh (state code 09), Noida address, in `tax.business_profile`.
- **Place of supply** is where delivery ends. Ship-to in **UP**: CGST + SGST split equally. Any other state: **IGST**.
- **Rate** from `tax.hsn` by HSN with effective dates (a rate change on any date is a new row). Default HSN per store category; a product may override. Typical headings (**CA confirms each**): 8504 40 chargers; 8507 60 lithium batteries and power banks; 8518 30 headphones; 8518 22 speakers; 8544 42 cables; 3926 90 or 4202 32 cases; 8473 30 computer parts.
- **Prices include GST**; the invoice shows taxable value and the split. Shipping charged to a customer is part of a composite supply at the main item's rate. A discount shown on the invoice reduces taxable value.
- **Per-line tax** is rounded half-up to the paisa; the invoice total is rounded to the rupee with the rounding on its own line.
- **B2B buyers:** GSTIN field at checkout checked for format and checksum; the invoice shows it.
- **Invoice per shipment, at dispatch** (not at payment). Order confirmation at payment is not a tax invoice (`[Verify with CA]` the time of supply on advance payments). Numbering `LX/26-27/000123` (invoice) and `LXC/26-27/00012` (credit note), one series per financial year and per GSTIN, gap-free via a locked counter row in the same transaction (C.9). PDFs rendered with OpenHTMLtoPDF from `templates/invoice/` (**EXISTS**), stored in the private bucket, downloaded by a short-lived signed link (SF-27).
- **Credit notes** reference the original invoice; the system warns approaching 30 November after the end of the financial year (Plan §19.6). Retention 72 months after the annual return due date.
- **E-invoicing (IRN, QR)** is required for B2B above ₹5 crore turnover; the columns exist now; the integration is LUX-070 (Growth). **E-way bills** (consignment above ₹50,000) are produced by the customs broker or Shiprocket `[Verify the UP threshold]`.
- `InvoiceNumberingTest` (100 parallel orders, no gaps), `GstSplitTest`, `CreditNoteReferenceTest`, plus CA sign-off on samples (REQ-21).

## F.9 Owner and professional approvals this part needs

| Item | Who | Blocks |
|---|---|---|
| Margin, floor, ceiling per category (C-03) | Owner | Any import price |
| Contribution floor and minimum basket (C-44) | Owner, after T-23 | Auto-send of import quotes |
| Return and defect allowance per category (C-44, D-45) | Owner | Any import price in that category |
| FX buffer and price-point pattern | Owner | Price publication |
| Guardrail percentages (15, 40, FX 2%) | Owner | Price publication |
| Duty table and HSN codes (P-06) | Customs broker | Import prices |
| IGST creditability (P-04) | CA | Import prices |
| GST rates per HSN (P-01) | CA | Any price (tax split) |
| T-10 freight table | Owner and forwarder | Import prices |
| MRP policy (display only with a real label MRP) | Owner and lawyer | Any strike-through price |

---


---


# 9. Part G: Commerce and orders

Owner: module `commerce` (areas `cart`, `checkout`, `payment`, `order`), with `fulfillment` for allocation, supplier ordering, receiving and shipping, and `customer` for OTP. Launch is **100% prepaid** (no COD, D-41, rule 13), **guest checkout and OTP order lookup only** (no passwords, no accounts).

## G.1 Two ways to buy, one order model `[Decision]` (D-15, D-39, Plan §13.0, §13.0a)

| Fulfilment type | How the shopper buys | Money taken | Supplier involvement |
|---|---|---|---|
| **STOCKED** (own stock, fast ship) | Add to cart → checkout → Razorpay | At checkout, against a frozen quote | None |
| **IMPORT** (import-on-order, consolidated) | **Request** → OTP-verified contact → fresh quote → accept → pay link | Only against an **unexpired, unchanged quote** (≈ 24 h) | A person orders on Sunsky's website after the daily cut-off (G.6) |

- **Stocked lines exist only if the Owner confirms stock and a warehouse (C-25, C-26).** If not, no variant has `fulfilment_type = STOCKED`, and the whole store is import-only or browse-only.
- **A mixed cart is split**: the stocked lines are paid at once as an order; the import lines become a request. The shopper is told before paying (EX-05 shows the `split` hint).
- `customer_order.placed_via` records `CHECKOUT` or `IMPORT_REQUEST`.

## G.2 Cart `[Decision]` (Plan §10.3, REQ-17; SF-10..SF-13)

| Rule | Detail |
|---|---|
| Identity | A guest cart is identified by an `HttpOnly`, `Secure` cookie holding a random token; only `token_hash` is stored. No account |
| Content | `cart_item(variant_id, qty, price_seen_paise)` for **stocked** variants only. An import variant is never added to the cart; the PDP shows "Request this item" (SF-15) |
| Re-pricing | Every read recomputes the current price. If it changed, the response flags `priceChanged` with old and new paise and the UI shows it (REQ-17). The cart never shows a stale price as current |
| Unpublished products | A line whose product is no longer purchasable is returned with `unavailable: true` and removed from totals; `CartRepriceTest` |
| Limits | Max quantity per line and max lines per cart are settings (defaults `[Proposal]` 10 and 20); anti-hoarding does **not** use fake urgency (rule 9) |
| Retention | Guest carts are kept 30 days |
| Coupons | `POST /cart/coupon` (SF-14) is **Growth** |
| Concurrency | The cart row has a `version`; an update uses optimistic locking and returns 409 on conflict |
| No payment data | The cart stores no personal data beyond the token hash |

## G.3 Stocked checkout and payment `[Decision]` (Plan §19.2, REQ-19, REQ-20; SF-18..SF-21, WH-01)

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant API as api (commerce)
  participant DB as PostgreSQL
  participant RZ as Razorpay
  B->>API: POST /checkout/sessions (cart token)
  API->>DB: freeze quote in checkout.session (totals, tax split, ETA), reserve stock, 30-min expiry
  API-->>B: session {id, totals}
  B->>API: PATCH /checkout/sessions/{id} (contact, ship-to, GSTIN, consent)
  B->>API: POST /checkout/sessions/{id}/place-order  (Idempotency-Key)
  API->>API: recompute totals on the server, ignore client amounts
  API->>RZ: create Razorpay Order (amount in paise, receipt = order no, notes = session id)
  API->>DB: insert customer_order (PENDING_PAYMENT), payment row, publish CheckoutCompleted
  API-->>B: {orderNo, razorpay: {keyId, orderId, amountPaise}}
  B->>RZ: Razorpay Checkout (hosted, card data never touches us)
  RZ-->>B: razorpay_order_id, payment_id, signature
  B->>API: POST /payments/razorpay/verify
  API->>API: HMAC-SHA256(order_id|payment_id, key secret) matches
  API->>DB: compare-and-set order PENDING_PAYMENT to CONFIRMED, publish PaymentCaptured, OrderPaid
  RZ->>API: POST /webhooks/razorpay payment.captured / order.paid (signed, raw body)
  API->>DB: webhook_inbox (event_id unique), if already paid: no-op
```

**Rules:**
1. **Totals are always recomputed on the server** from the frozen session; a client-sent amount is ignored (REQ-19, Plan §19.8).
2. **`place-order` is idempotent:** the same `Idempotency-Key` returns the same order and the same Razorpay order; the same key with a different body returns 422 (H.8). A double click is safe (`PlaceOrderIdempotencyTest`).
3. **Two confirmations, first wins.** The browser verify call and the webhook both try the same compare-and-set; the loser is a no-op (`RazorpayWebhookTest`).
4. **Webhook trust.** `X-Razorpay-Signature` is the HMAC-SHA256 of the **raw body** with the webhook secret; a bad signature returns 400 and changes nothing. Events are stored in `payment.webhook_inbox` keyed by event id.
5. **Capture is automatic** (dashboard setting). A **reconcile job runs every 15 minutes** and fetches Razorpay orders pending for more than 15 minutes to catch closed tabs and lost callbacks.
6. **Unpaid sessions expire after 30 minutes**: reservations are released, the order moves to `CANCELLED`, the cart stays.
7. **An order is paid at most once.** A second capture on the same order triggers an automatic refund and an alert (`DUPLICATE_CAPTURE`).
8. **Card data never reaches our servers** (hosted checkout, PCI SAQ-A). The browser holds only the public `key_id`.
9. **Fraud rules (Launch, REQ-25, Owner C-41):** more than 3 failed payments in an hour from one phone, email or IP blocks that contact for 24 hours and alerts; first order above an Owner-set value, far-away pincode, or reused phone across unrelated names goes to review before supplier ordering or dispatch; a chargeback evidence pack is assembled from stored records.

## G.4 Import request, quote and pay `[Decision]` (Plan §13.0a, §19.2 step 8; REQ-18, REQ-46, REQ-55; SF-15..SF-17)

**Request states** (Plan §13.0a): `REQUESTED → QUOTING → (REVIEW) → QUOTED → PAID`, or `EXPIRED`, `DECLINED`, `WITHDRAWN`.

```mermaid
stateDiagram-v2
  [*] --> REQUESTED: shopper submits (contact verified by OTP)
  REQUESTED --> QUOTING: J15 picks up QuoteRequested
  REQUESTED --> WITHDRAWN: shopper withdraws
  QUOTING --> QUOTED: auto-send (within 3 percent, above floor and minimum basket, available)
  QUOTING --> REVIEW: beyond tolerance, unavailable, below floor or minimum
  REVIEW --> QUOTED: staff send or adjust within margin rules
  REVIEW --> DECLINED: staff decline with reason
  QUOTING --> REQUESTED: quote call failed or timed out (no pay link)
  QUOTED --> PAID: payment while unexpired and unchanged
  QUOTED --> EXPIRED: valid-until passed
  QUOTED --> WITHDRAWN: shopper withdraws
  EXPIRED --> QUOTING: shopper asks for a fresh quote (new quote row)
  PAID --> [*]: converted to customer_order (IMPORT_REQUEST)
  DECLINED --> [*]
  WITHDRAWN --> [*]
```

`[Proposal]` the arrow `EXPIRED → QUOTING` models "the shopper may ask for a fresh quote; the price may differ" (Plan §13.0a step 5); `QUOTING → REQUESTED` models "the request waits in `REQUESTED` and the shopper is told the quote will follow" (§13.2).

| Step | What happens | Rule |
|---|---|---|
| 1 Request | Form: quantity, pincode, phone or email, consent version. **Contact verified by OTP** (D-41). Turnstile. | **3 open requests per contact, 10 a day per IP**; `Idempotency-Key` makes a duplicate submit create one request |
| 2 Quote | `QuoteRequested` → J15 (P2) calls `getPricesAndFreights` per line → `QuoteReceived` → `PricingFacade.priceImportLine` | No shopper waits on the call; the request page polls SF-16 |
| 3 Decide | Auto-send or `REVIEW` (F.7) | **A quote above tolerance never auto-sends; a request below the floor or the minimum basket never auto-sends** |
| 4 Message | Price (all taxes included), delivery range (G.5), **expiry (≈ 24 h)** and "nothing is charged until you pay"; a link unique to the quote | An unverified contact **cannot receive a quote** |
| 5 Pay | `POST /import-requests/{no}/accept` creates a Razorpay payment link bound to the quote's amount and snapshot | **No link for an expired or changed quote** (`QuoteExpiryTest`) |
| 6 Convert | Webhook for the link payment is matched to the request, which becomes a paid `customer_order` exactly once | Duplicate webhooks create one order |
| 7 After | Lines enter the daily supplier list (G.6) | A quote is not a reservation |

**Failure paths:**
- **Sunsky down, throttled or slow:** the request stays `REQUESTED`; **no payment link is ever sent**; the shopper sees "your quote will follow" (`SunskyOutageTest`, REQ-46).
- **Payment on an expired quote** (the shopper paid a link that expired in transit): the payment is **refunded in full automatically** and the shopper is offered a fresh quote; it never becomes an order at an old price (`ExpiredQuotePaymentRefundTest`). An amount that differs from the quote is rejected and treated the same way `[Proposal]`.
- **Staff review:** the console shows the supplier price, freight, FX, duty, contribution and the tolerance used; staff may send, adjust within margin rules, or decline with a reason (audited).

## G.5 ETA engine `[Decision]` (Plan §13.3, REQ-16)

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

- **Always a range** ("between Tue 23 Dec and Fri 2 Jan"). An import line **never** gets a single date (`EtaRangeTest`, `EtaRangeNeverSingleDateTest`). With the Plan's example legs the engine gives **12–27 days** (15–30 days with YanWen). Both are `[Calc]` from illustrative legs, not promises.
- Legs come from `inventory.eta_rule` (`leadTimeLevel` → processing days), `pricing.freight_rate`/shipping method transit, and `inventory.pincode` (Shiprocket zones, refreshed daily for about 19,000 pincodes, with a live check at checkout).
- **Calibrated monthly** from real percentiles; target 95% of orders delivered by the promised latest date.
- **Seasonal closures** (for example Chinese New Year, early February 2027) stretch ETAs automatically from the holiday calendar; the storefront shows a banner from a CMS block.
- If the pincode is unknown the response carries `etaRange: null` and the UI says "we will confirm in your quote".

## G.6 Order and line state machines `[Decision]` (Plan §13.6)

The **order's status is rolled up from its lines**: Processing, Partially shipped, Shipped, Delivered, Cancelled, Refunded.

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> CONFIRMED: paid
    PENDING_PAYMENT --> CANCELLED: payment failed or 30 min timeout
    CONFIRMED --> ALLOCATED_STOCK: stocked
    CONFIRMED --> AWAITING_SUPPLIER: import
    CONFIRMED --> CANCELLED: cancelled before cut-off
    AWAITING_SUPPLIER --> SUPPLIER_ORDERED: order number recorded by a person
    AWAITING_SUPPLIER --> CANCELLED: supplier cannot supply
    SUPPLIER_ORDERED --> IN_TRANSIT_INTL: supplier shipped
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

(This is the Plan's order-line machine. At Launch the transition `AWAITING_SUPPLIER → SUPPLIER_ORDERED` is caused by a person recording the Sunsky order number, not by an API call.)

**Enforcement.** One `OrderLineStateMachine` class in `commerce.order.domain` holds the allowed transitions as data; every transition is a compare-and-set (`UPDATE … WHERE line_state = :old`), appends a `sales.order_event`, and publishes `OrderLineStatusChanged`. An illegal transition throws and is covered by a table-driven test of every pair (`OrderStateMachineTest`). Cancel and refund are described in G.10.

**Supplier-order machine** (Plan §13.6). At Launch only the left-hand path is used; **`SUBMITTING`, `UNKNOWN_OUTCOME` and the API arrow are Growth (LUX-084)** and are not in the Launch code:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> REVIEW: exceptions found
    DRAFT --> APPROVED: operations approves
    REVIEW --> APPROVED
    APPROVED --> SUBMITTED: Launch: a person placed it on Sunsky's website and recorded the order number
    SUBMITTED --> PAID
    SUBMITTED --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists
    PAID --> SHIPPED: callback or polling
    PAID --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists
    SHIPPED --> RECEIVED
    SHIPPED --> PARTIALLY_RECEIVED
    PARTIALLY_RECEIVED --> CLOSED: claims settled
    RECEIVED --> CLOSED
```

Growth additions (not built at Launch): `APPROVED → SUBMITTING → SUBMITTED | FAILED | UNKNOWN_OUTCOME`, with `UNKNOWN_OUTCOME → SUBMITTED` only if found in `getOrderList`, and `→ FAILED` only if proven absent; never auto-retried (Plan §9.10, REQ-G2).

## G.7 Manual supplier ordering at Launch `[Decision]` (D-40, Plan §9.10, §13.4; REQ-27, REQ-28)

An **Assumption** until S-36 is answered: staff may order on Sunsky's website (Sunsky's website blocks automated access, F30; this is about a person using it).

```mermaid
sequenceDiagram
  autonumber
  participant J as Cut-off job (14:00 IST, configurable)
  participant LB as List builder (fulfillment)
  participant SF as SupplierFacade / gateway (P2)
  participant ST as Staff in the admin console
  participant SW as Sunsky website (a person)
  participant DB as PostgreSQL
  J->>LB: build list
  LB->>DB: take paid import lines not on a list, aggregate by itemNo, check MOQ
  LB->>DB: create supplier_order DRAFT (wholesale, to the Noida warehouse)
  LB->>SF: re-quote each line (getPricesAndFreights)
  SF-->>LB: unit price, freight, availability
  LB->>DB: variance per line, above 3 percent or unavailable: line REVIEW
  ST->>DB: review lines, linked customer orders, totals, margin impact, prepaid balance (J11)
  ST->>DB: approve (blocked if balance too low)
  ST->>SW: place the order on Sunsky's website by hand
  ST->>DB: record Sunsky order number and placed time (duplicate guard)
  Note over LB,ST: The console never places an order. No createOrder call exists.
  SF->>DB: J12 getOrderList / getOrderDetails confirms the order, tracks status
  DB->>DB: lines move to SUPPLIER_ORDERED, then IN_TRANSIT_INTL when Sunsky ships
```

1. **Cut-off** daily at 14:00 IST (setting). Every paid import line not yet on a list is eligible.
2. **List builder** aggregates by `itemNo`, checks MOQs, can add replenishment lines for stocked items, creates a `DRAFT` order (`shipment_type = wholesale`).
3. **Live re-quote** of every line on P2. Choose the shipping method by rule: the cheapest that keeps the promised ETA and is battery-capable if needed. **A line whose price rose more than the tolerance (default 3%), or became unavailable, or whose re-quote timed out, goes to `REVIEW`**; nothing is submitted blind. A person decides: re-quote the customer, wait, or refund (a refund for a line that cannot be supplied is **initiated within 24 h**, with the bank-timing wording the lawyer approves, P-19).
4. **Approval** by operations; the screen shows lines, linked customer orders, totals, margin impact and the prepaid balance. **A low balance blocks the batch and alerts the Owner** (`VipSpendAlertTest`, REQ-47). The balance is topped up by the route the CA approved (C-38, REQ-40) and the top-up reference is stored.
5. **Recording:** the console shows the list as one copyable table. A person places the order on Sunsky's website, then records the **Sunsky order number and the placed time**. A second recording for the same lines warns and needs an override with a reason (`DuplicateRecordGuardTest`); the same Sunsky order number cannot be recorded twice (unique constraint).
6. **Tracking:** J12 reads `getOrderList`/`getOrderDetails` to confirm the order exists and track it; a line with no matching Sunsky order after a day is flagged. Callbacks (WH-03) are hints that queue the same refresh (D.21).
7. **No cancel API exists** (F26): cancellations, returns and refunds towards Sunsky are a manual process with Sunsky's sales manager, tracked in the console (S-18, S-31 open).
8. **`createOrder` is absent** from the Launch build (REQ-28, `NoLiveCreateOrderTest`).

## G.8 Receiving, QC and labelling `[Decision]` (Plan §13.4a, REQ-29)

| Step | Rule | Evidence |
|---|---|---|
| 1 Count | Count every carton and unit by `itemNo` against the packing list and supplier order | Counted quantity per line |
| 2 Inspect | Physical and function check on a sample: all units up to 5, otherwise 5 or 10%, whichever is larger; **every unit** for battery, charger and wireless items | Pass or fail, photo of any failure |
| 3 Exceptions | Missing, damaged or failed units become exceptions with a reason code; a claim goes to Sunsky through the sales manager (window and remedy unknown, S-31) | Exception and claim reference |
| 4 Label | Print the importer label for each saleable unit (fields from P-08) before allocation | Label print log |
| 5 Allocate | Good units go to the oldest paid import lines first | Allocation record |
| 6 Cost | Actual freight and duty (Bill of Entry) are spread over units received to update landed cost | Landed-cost record |

Customs states (`ARRIVED`, `IN_CUSTOMS`, `CLEARED`) are recorded by staff with the Bill of Entry number and duty paid. **A unit cannot move to `PACKED` without a label record; a received quantity that differs from the ordered quantity creates an exception automatically; a failed-unit exception reduces the allocatable quantity; the daily list and the receiving screen agree on quantities** (`ReceivingProcedureTest` with a short delivery).

## G.9 Fulfilment and outbound shipping `[Decision]` (Plan §13.4 steps 9–10, §13.5; REQ-30)

- **Pick and pack per customer order.** An order waits until all its import lines have arrived. If parts arrive **more than 5 days apart**, the order is split into separate parcels and the customer is told.
- **Shiprocket:** serviceability by pincode (cached daily, live check at checkout); courier selection by rule (SLA, then cost, then Shiprocket's rating); booking (create order, assign AWB, label, manifest, pickup); tracking by webhook (WH-02) into `fulfillment.shipment_event`, which drives customer messages.
- **NDR** (failed delivery attempt): ask the customer by SMS or WhatsApp (WhatsApp is Growth) to reschedule or correct the address; unresolved cases go to an operations queue.
- **RTO:** restock after inspection; refund prepaid orders under the policy.
- **Invoice at dispatch** (F.8): one tax invoice per shipment, issued when the AWB is assigned and picked up, so a cancellation before dispatch needs no credit note.
- **COD is Growth** (LUX-087) and does not exist at Launch.

## G.10 Cancellations, returns and refunds `[Proposal]`, the client decides (Plan §13.7, §19.3; REQ-31)

| Situation | Stocked | Import-on-order |
|---|---|---|
| Customer cancels before dispatch | Free, full refund | Free **before the daily cut-off**; after it, not cancellable, as stated before purchase `[Owner decides]` |
| Refused at the door | RTO, refund under the policy | Same |
| Damaged, defective or wrong item | 7-day replacement or refund | Refund, or replacement if stock exists |
| Change of mind | Owner decides (C-05) | Owner decides; **must** be stated on the product page and at checkout |
| Supplier cannot supply | — | Refund initiated within 24 h, plus a notification that states the bank timing |
| Refund method | Prepaid: back to source via Razorpay (banks usually take about 5–7 working days after initiation, `[Assumption]` wording to be approved) | Same |

**Mechanics.**
- Cancellation and return requests come through the order lookup (SF-25, SF-26) after OTP verification, or from staff.
- **Return states** `[Proposal]`: `REQUESTED → APPROVED | REJECTED → IN_TRANSIT → RECEIVED → INSPECTED → REFUNDED | REPLACED`. A return ends in a **refund and a credit note** (`Walkthrough: return-to-credit-note`, REQ-31). Return photos use a pre-signed upload (P-RET-1).
- **Refund** goes through the Razorpay Refunds API with our refund id in `notes`, so one request is exactly one refund even if the call is retried (`payment.refund.razorpay_refund_id unique`). Refunds above **₹5,000 need a second approver from Finance** (default; Owner may change). Automatic refund triggers: cancellation before dispatch, supplier unable to supply (within 24 h), RTO prepaid, approved return after inspection, expired-quote payment, duplicate capture.
- Consumer-protection rules (E-Commerce Rules 2020): return, refund, exchange, warranty and cancellation terms shown clearly; no cancellation charge unless Luxtronics bears a similar charge when it cancels unilaterally (§21).

## G.11 Order lookup (guest) `[Decision]` (Plan §20.1, REQ-24; SF-22..SF-27)

OTP rules: **6 digits, valid 5 minutes, 5 tries; at most 3 sends per phone per 15 minutes plus per-IP limits; Turnstile after the 2nd send; the same response whether or not the order exists; single use.** A successful verification opens a **30-minute session bound to that one order** that shows the order, its invoice, tracking, and the cancel and return forms. It never lists other orders (`OrderLookupIdorTest`). OTP delivery: MSG91 SMS (DLT sender and templates) and SES email; consent respected (`ConsentRespectedTest`). (Plan §26.2's "10 minutes" is a discrepancy; 5 is used, conflict X-06.)

## G.12 Failure scenarios and the system's response

| # | Scenario | Response | Test |
|---|---|---|---|
| 1 | Payment captured, browser closed, webhook lost | 15-minute reconcile fetches pending Razorpay orders and confirms | `PaymentReconcileTest` |
| 2 | Verify call and webhook both arrive | Compare-and-set: first wins, second is a no-op | `RazorpayWebhookTest` |
| 3 | Duplicate webhook | `webhook_inbox.event_id` unique: no-op | `RazorpayWebhookTest` |
| 4 | Bad webhook signature | 400, nothing changes, alert after N | `RazorpayWebhookTest` |
| 5 | Double click on place-order | Same `Idempotency-Key` returns the same order | `PlaceOrderIdempotencyTest` |
| 6 | Same key, different body | 422 `idempotency-key-reuse` | `IdempotencyConflictTest` |
| 7 | Session unpaid after 30 minutes | Reservation released, order `CANCELLED`, cart kept | `SessionExpiryTest` |
| 8 | Two shoppers buy the last stocked unit | One update succeeds, the other gets "no longer available" | `NoOversellConcurrencyTest` (REQ-26) |
| 9 | Price changed while in cart | Cart read flags `priceChanged`; checkout uses the new frozen price | `CartRepriceTest` |
| 10 | Sunsky down when a quote is needed | Request stays `REQUESTED`; no pay link | `SunskyOutageTest` |
| 11 | Quote beyond ±3%, unavailable, below floor or minimum | Request goes to `REVIEW` | `QuoteToleranceTest`, `ContributionFloorTest` |
| 12 | Paid link after the quote expired | Auto full refund; offer a fresh quote | `ExpiredQuotePaymentRefundTest` |
| 13 | Same request submitted twice | One request | `ImportRequestFlowTest` |
| 14 | Re-quote after payment beyond tolerance | Line to `REVIEW`; person decides; refund within 24 h if unsupplied | `SupplierListTest` |
| 15 | Sunsky balance too low | Batch blocked; Owner alerted | `VipSpendAlertTest` |
| 16 | Same Sunsky order number recorded twice | Unique violation; warning | `DuplicateRecordGuardTest` |
| 17 | Same lines recorded on two supplier orders | Duplicate guard warns; override needs a reason | `DuplicateRecordGuardTest` |
| 18 | Received quantity differs from ordered | Exception created automatically; allocatable quantity reduced | `ReceivingProcedureTest` |
| 19 | QC fails | Exception with photo; claim raised; customer line may refund | `ReceivingProcedureTest` |
| 20 | Import parts arrive more than 5 days apart | Order split into parcels; customer told | `SplitParcelTest` |
| 21 | Shiprocket booking fails | Shipment stays `PACKED`; retry with backoff; alert | `ShiprocketBookingRetryTest` |
| 22 | RTO | Restock after inspection; prepaid refunded under policy | `RtoRefundTest` |
| 23 | Razorpay refund API fails | Retry with the same refund id in `notes`; no second refund | `RefundIdempotencyTest` |
| 24 | Second capture on one order | Auto refund and alert | `DuplicateCaptureTest` |
| 25 | OTP brute force | 5-try lock; send limits; identical responses | `OtpRulesTest` |
| 26 | Order lookup of another customer's order | 404 identical to "no such order" | `OrderLookupIdorTest` |
| 27 | An illegal state transition | Exception; no write | `OrderStateMachineTest` |
| 28 | Invoice number race | Gap-free numbers via locked counter | `InvoiceNumberingTest` |
| 29 | Sunsky ships but callback never arrives | J12 hourly polling catches it | `SupplierOrderPollingTest` |
| 30 | `createOrder` attempted | Impossible: absent from the Launch build | `NoLiveCreateOrderTest` |

## G.13 Events, facades and endpoints owned by this part

- **Events:** `CheckoutCompleted`, `PaymentCaptured`, `PaymentFailed`, `RefundRequested`, `RefundProcessed`, `OrderPlaced`, `OrderPaid`, `OrderCancelled`, `OrderLineStatusChanged` (commerce); `QuoteRequested`, `QuoteReceived`, `SupplierOrderApproved`, `SupplierOrderStatusChanged` (supplier); `GoodsReceived`, `ShipmentDispatched`, `ShipmentStatusChanged`, `ReturnReceived`, `StockChanged`, `AvailabilityChanged` (fulfillment); `InvoiceIssued` (pricing).
- **Public endpoints:** SF-09..SF-13, SF-15..SF-29, WH-01..WH-04. **Admin groups:** AD-08 Requests and orders, AD-09 Supplier ordering and fulfilment, AD-10 Money, AD-11 Customers. At Launch AD-09 has **no** `supplier-orders/batches/{id}/submit`.
- **Facades:** `CartFacade`, `CheckoutFacade`, `OrderFacade`, `PaymentFacade`, `FulfillmentFacade`, `InventoryFacade`, `LookupFacade`, `NotificationFacade`.

---


---

# 10. Part H — API architecture

The contract is Plan §26. This part says how the backend builds it. Paths, IDs and scope come from the shared canon (section 2). Where §8.6 and §26.2 differ, §26.2 wins (X-04, X-05). Where §26.2 says a 10-minute OTP, the 5-minute rule wins (X-06).

## H.1 Conventions and how each is enforced `[Decision]` (Plan §26.1)

| Topic | Rule | Where it is enforced `[Proposal]` |
|---|---|---|
| Base paths | `/api/v1` storefront, `/admin/api/v1` staff, `/webhooks/{provider}` machines | One `@RestController` package per area under `…/web`. A `PathPrefixTest` fails the build if a controller maps outside these three prefixes |
| API host | The browser and the server call one API host. `https://api.luxtronics.in` is a `[Proposal]`: the Plan names no host. A host under `.luxtronics.in` lets the cookie `Domain=.luxtronics.in` cover `www` and `admin` (open item **Q-H1**) | Config `API_BASE_URL` and `NEXT_PUBLIC_API_BASE_URL` (Appendix C) |
| Format | JSON, UTF-8, camelCase. Lists are `{ "items": [...], "nextCursor": "…" }` | Jackson `PropertyNamingStrategies.LOWER_CAMEL_CASE`. `FAIL_ON_UNKNOWN_PROPERTIES=true` on requests. Dates as ISO strings |
| Money | `{ "amountPaise": 85900, "currency": "INR", "display": "₹859" }`, integer paise. `display` is formatted on the server with `en-IN` grouping | `shared.money.Money` record. Controllers never accept or emit a float. `MoneyJsonTest` |
| Time | UTC ISO 8601 for instants. Delivery dates are `YYYY-MM-DD` in IST | `shared.time.IstClock` |
| Errors | RFC 9457 `application/problem+json` with `type`, `title`, `status`, `detail`, `instance`, a stable `code`, and `errors[]` for field validation | One `@RestControllerAdvice` in `shared.problem` (H.7) |
| Idempotency | `Idempotency-Key` required on POSTs that create something. Stored 24 h. Same key and a different body returns 422 | `IdempotencyInterceptor` in `shared.web` (H.8) |
| Pagination | Cursor, `?cursor=&limit=` with `limit ≤ 100`. Search uses pages capped by `maxTotalHits` (Plan §15.2) | `CursorCodec` in `shared.web`: opaque, signed, expires with the query |
| Filtering | Allow-listed query parameters only | Each endpoint's request record lists its parameters. Unknown parameters return 400 `UNKNOWN_PARAMETER` |
| Versioning | Major version in the URL. Additive changes only inside `v1`. Removal announced by `Deprecation` and `Sunset` headers at least 90 days ahead | H.10 |
| Caching | Public GETs carry `Cache-Control` and `ETag`. Anything personal is `private, no-store` | H.12 |
| Rate limits | `429` with `Retry-After` and `RateLimit-*` headers | H.9 |
| Tracing | `X-Request-Id` echoed. W3C `traceparent` propagated to logs and traces | `RequestIdFilter` first in the chain |
| Contract | OpenAPI 3.1 from springdoc, exported at build time and committed to `packages/api-client/`. The live `/v3/api-docs` is **off in production** | H.11 |
| CORS | Origins `https://www.luxtronics.in` and `https://admin.luxtronics.in` (plus staging), with credentials. `/admin/api/v1` accepts only the admin origin | `CorsConfigurationSource` bean keyed by path prefix |

## H.2 The request pipeline `[Proposal]`

Every request passes the same filters in the same order. The order matters: cheap rejections come first, the database is touched last.

```mermaid
flowchart LR
    R[Request] --> RID[RequestIdFilter<br/>X-Request-Id, traceparent, MDC]
    RID --> HOST[HostRuleFilter<br/>admin paths only on the admin host]
    HOST --> CORS[CORS<br/>per path prefix]
    CORS --> RL[RateLimitFilter<br/>Bucket4j in PostgreSQL]
    RL --> TS[TurnstileVerifier<br/>only annotated endpoints]
    TS --> AUTH[Authentication<br/>guest cookie, lookup session,<br/>staff session, webhook signature]
    AUTH --> CSRF[CSRF header check<br/>state-changing calls]
    CSRF --> PERM[Permission check<br/>PreAuthorize on admin]
    PERM --> IDEM[IdempotencyInterceptor<br/>claim key, replay, or conflict]
    IDEM --> VAL[Bean Validation on the request record]
    VAL --> C[Controller to facade]
    C --> ERR[ProblemExceptionHandler]
```

- **Turnstile** is verified server-side by `TurnstileVerifier` (`POST` to Cloudflare's `siteverify` with `TURNSTILE_SECRET_KEY`, the token from `X-Turnstile-Token`, and the client IP). The call has a 2 s timeout; a Cloudflare outage fails closed for OTP sends and request submission (the same rule as H.9). A token is single-use; a replayed token is refused.
- **Webhooks** skip CORS, Turnstile, CSRF and idempotency-key checks. They run the provider's signature check instead (H.4) and are idempotent through their own inbox table.
- **Controllers hold no logic.** A controller maps the request record to a facade call and the result to a response record. Business rules live in `app` and `domain` (A.4).
- **One transaction per use case**, opened in the `app` layer, never in a controller (A.7, G.12).
- **Admin routes** are registered only when the `api` profile runs, and the host rule rejects them with 404 on any other host (REQ-45, AGENTS.md rule 14).

## H.3 Storefront endpoint inventory (`/api/v1`) `[Decision]` (Plan §26.2; IDs from section 2)

Columns: **Owner** is the controller's area. **Calls** is the facade it uses. **Idem** is "R" when `Idempotency-Key` is required. **Limit** names the rate limit in H.9. **Cache** is the `Cache-Control` the response carries.

| ID | Method and path | Owner → facade | Request | Response | Auth | Idem | Limit | Cache | Main errors |
|---|---|---|---|---|---|---|---|---|---|
| SF-01 | GET `/menu` | catalog.catalog → `CatalogFacade.menu()` | none | `MenuView` (tree, featured devices) | Public | – | RL-READ | `public, max-age=300`; tag `menu` | none expected |
| SF-02 | GET `/categories/{path}` | catalog.catalog → `CatalogFacade.category(path)` | path segments | `CategoryView` (details, facet configuration, SEO text, `indexable`) | Public | – | RL-READ | `public`, `ETag`; tag `category:{id}` | 404 `CATEGORY_NOT_FOUND`; 301 body for a moved path |
| SF-03 | GET `/products/{id}` | catalog.catalog composes catalog + `PricingFacade` + `InventoryFacade` (E.9) | `id`, optional `?v=` | `ProductView`: variants, price, availability, images, compatibility, legal block, `seo` | Public | – | RL-READ | `public`, `ETag`; tag `product:{id}` | 404 `PRODUCT_NOT_FOUND`; 410 `PRODUCT_RETIRED` |
| SF-04 | GET `/products/{id}/related` | catalog.catalog | `id` | `{items: ProductCard[]}` | Public | – | RL-READ | `public, max-age=300` | 404 |
| SF-05 | GET `/search` | catalog.search → `SearchFacade.search(q)` | `q`, `category`, `device`, `brand`, `colour`, `priceMin`, `priceMax`, `fulfilment`, `sort`, `page` | hits + facets + `total` (capped at `maxTotalHits`) | Public | – | RL-SEARCH | `public, max-age=30` | 400 `UNKNOWN_PARAMETER`, 422 `INVALID_FILTER` |
| SF-06 | GET `/search/suggest` | catalog.search | `q` (≥ 2 chars) | suggestions (products, categories, devices) | Public | – | RL-SUGGEST | `public, max-age=30` | 422 `QUERY_TOO_SHORT` |
| SF-07 | GET `/devices` | catalog.catalog | optional `brand` | device taxonomy | Public | – | RL-READ | `public`; tag `device:{id}` | none |
| SF-08 | GET `/devices/{brand}/{model}` | catalog.catalog | path | hub data | Public | – | RL-READ | `public`; tag `device:{id}` | 404 `DEVICE_NOT_FOUND` |
| SF-09 | POST `/availability/check` | fulfillment.inventory → `InventoryFacade.check` | `{pincode, lines:[{variantId, qty}]}`; `lines: []` is the P-EDGE-1 form | `{serviceable, lines:[{status, etaFrom, etaTo, shippingFee}]}` | Public | – | RL-AVAIL | `no-store` | 422 `PINCODE_INVALID`, 422 `QTY_OUT_OF_RANGE` |
| SF-10 | GET `/cart` | commerce.cart | cookie | `CartView` (stocked and import lines held separately, `changes[]`) | Guest cookie | – | RL-CART | `private, no-store` | none |
| SF-11 | POST `/cart/items` | commerce.cart | `{variantId, qty}` | `CartView` | Guest cookie | – | RL-CART | `no-store` | 409 `CART_ITEM_UNAVAILABLE`, 422 `QTY_OUT_OF_RANGE` |
| SF-12 | PATCH `/cart/items/{id}` | commerce.cart | `{qty}` | `CartView` | Guest cookie | – | RL-CART | `no-store` | as SF-11; 404 `CART_ITEM_NOT_FOUND` |
| SF-13 | DELETE `/cart/items/{id}` | commerce.cart | none | `CartView` | Guest cookie | – | RL-CART | `no-store` | 404 is treated as success by the client |
| SF-14 | POST, DELETE `/cart/coupon` | commerce.cart | `{code}` | `CartView` | Guest | – | RL-CART | `no-store` | **G.** Not built at Launch (`FEATURE_DISABLED`, 404 route) |
| SF-15 | POST `/import-requests` | commerce.checkout → `CheckoutFacade.submitRequest` | `{contact:{name, phone, email}, pincode, consents}`; lines are the cart's import lines | `ImportRequestView` (status `REQUESTED`) | Guest + Turnstile | **R** | RL-REQUEST | `no-store` | 422 `CONTACT_INVALID`, 409 `CART_ITEM_UNAVAILABLE`, 422 `MIN_BASKET_NOT_MET`, 403 `TURNSTILE_FAILED` |
| SF-16 | GET `/import-requests/{requestNo}` | commerce.checkout | `requestNo` | `ImportRequestView` (status, quote, expiry, ETA range, `payUrl`) | Lookup session | – | RL-LOOKUP | `private, no-store` | 401 `LOOKUP_SESSION_REQUIRED`; 404 (identical to 403, no enumeration) |
| SF-17 | POST `/import-requests/{requestNo}/accept` | commerce.checkout + payment | `{quoteId}` | `{orderNo, razorpay:{keyId, orderId, amountPaise}}` | Lookup session | **R** | RL-PAY | `no-store` | 410 `QUOTE_EXPIRED`, 409 `QUOTE_CHANGED`, 409 `QUOTE_ALREADY_ACCEPTED` |
| SF-18 | POST `/checkout/sessions` | commerce.checkout | `{}` | `CheckoutSessionView` (freezes the quote) | Guest cookie | – | RL-CHECKOUT | `no-store` | 409 `CART_ITEM_UNAVAILABLE`, 422 `CART_EMPTY` |
| SF-19 | PATCH `/checkout/sessions/{id}` | commerce.checkout | contact, address, delivery option, GSTIN | `CheckoutSessionView` with taxes shown | Same guest session | – | RL-CHECKOUT | `no-store` | 422 `ADDRESS_INVALID`, 422 `GSTIN_INVALID`, 422 `PINCODE_NOT_SERVICEABLE` |
| SF-20 | POST `/checkout/sessions/{id}/place-order` | commerce.checkout + payment | `{}` | `{orderNo, razorpay:{keyId, orderId, amountPaise}}` | Same guest session | **R** | RL-PAY | `no-store` | 409 `CART_ITEM_UNAVAILABLE`, 409 `PRICE_CHANGED`, 410 `SESSION_EXPIRED`, 403 `FRAUD_HOLD` is **not** returned (the shopper sees a generic hold, G.12) |
| SF-21 | POST `/payments/razorpay/verify` | commerce.payment | `{razorpayOrderId, razorpayPaymentId, razorpaySignature}` | `{status: "PROCESSING"\|"PAID"}` | Same guest session | – | RL-PAY | `no-store` | 422 `SIGNATURE_INVALID`. The webhook, not this call, is the source of truth |
| SF-22 | POST `/lookup/otp/send` | customer.customer | `{reference, contact}` | `202 {resendAfterSeconds}` (same body for a wrong reference) | Turnstile | – | RL-OTP-SEND | `no-store` | 429 `OTP_RATE_LIMITED` |
| SF-23 | POST `/lookup/otp/verify` | customer.customer | `{reference, contact, code}` | `204` and the lookup-session cookie | none | – | RL-OTP-VERIFY | `no-store` | 422 `OTP_INVALID` with `triesLeft`, 410 `OTP_EXPIRED`, 429 |
| SF-24 | GET `/lookup/orders/{orderNo}` | commerce.order | cookie | `OrderView` and timeline | Lookup session | – | RL-LOOKUP | `private, no-store` | 401, 403 and 404 all render the same state |
| SF-25 | POST `/lookup/orders/{orderNo}/cancel` | commerce.order | `{reason}` | `OrderView` | Lookup session | **R** | RL-LOOKUP | `no-store` | 409 `CANCEL_NOT_ALLOWED` (dispatched) |
| SF-26 | POST `/lookup/orders/{orderNo}/returns` | commerce.order + fulfillment | `{lines:[{lineId, qty, reason}], photoKeys[]}` | `ReturnView` | Lookup session | **R** | RL-LOOKUP | `no-store` | 409 `RETURN_WINDOW_CLOSED`, 422 `PHOTO_REQUIRED` |
| SF-27 | GET `/lookup/orders/{orderNo}/invoices/{invoiceNo}` | pricing.tax | cookie | `302` to a signed PDF link (≤ 5 min) | Lookup session | – | RL-LOOKUP | `no-store` | 404 |
| SF-28 | POST `/privacy-requests` | customer.customer | `{type: "ACCESS"\|"ERASURE", contact}` | `202 {requestNo, dueBy}` | Turnstile + fresh OTP | **R** | RL-PRIVACY | `no-store` | 401 `FRESH_OTP_REQUIRED` |
| SF-29 | POST `/contact` | customer.notification | `{name, email, phone?, topic, message}` | `202` | Turnstile | – | RL-CONTACT | `no-store` | 422, 403 `TURNSTILE_FAILED` |
| SF-30 | GET `/content/home` | catalog.content | none | `HomeView` (blocks, CMS) | Public | – | RL-READ | `public`; tag `home` | none |
| SF-31 | GET `/content/pages/{slug}` | catalog.content | slug | `PageView` (sanitised HTML) | Public | – | RL-READ | `public`; tag `content:{slug}` | 404 |
| SF-32 | GET `/content/guides/{slug}` | catalog.content | slug | `GuideView` | Public | – | RL-READ | `public`; tag `content:{slug}` | 404 |
| SF-33 | GET `/health` | shared | none | `{status}` only, no internals | Public | – | none (edge-protected) | `no-store` | 503 when not ready |

**Growth endpoints are not built at Launch:** SF-G1 (orders), SF-G2 (sign-in), SF-G3 (account) and SF-G4 (alerts) from Plan §26.2. Their routes are reserved in the OpenAPI document as `x-scope: growth` stubs only after LUX-086 starts. Until then a request returns 404, not 501, so nothing advertises an unbuilt feature (AGENTS.md rule 13).

**Proposed additions** (flagged in section 2): P-SEO-1 sitemaps and redirects, P-RET-1 return upload URL.

| ID | Method and path | Owner | Request | Response | Auth | Notes |
|---|---|---|---|---|---|---|
| P-SEO-1a | GET `/seo/sitemaps/{file}` | catalog.seo | file name from the sitemap index | `{items:[{loc, lastModified}], nextCursor}` of **indexable** URLs only | Public, `X-Lux-Server` shared-secret header so only the storefront server can read it `[Proposal]` | `public, max-age=3600` |
| P-SEO-1b | GET `/seo/redirects?cursor=` | catalog.seo | cursor | `{items:[{from, to, status}], nextCursor}` | Same | Loaded by `proxy.ts` into a cached map |
| P-RET-1 | POST `/lookup/orders/{orderNo}/returns/uploads` | commerce.order | `{contentType, bytes}` (JPEG/PNG/WebP, ≤ 5 MB each, ≤ 5 per return) | `{uploadUrl, objectKey, expiresAt}` pre-signed `PUT`, 10 min | Lookup session | The object key is validated again by magic number and re-encoded when SF-26 is submitted (Plan §20.3 input rule). The bucket is private. `RL-LOOKUP` |

## H.4 Webhooks (`/webhooks/{provider}`) `[Decision]` (Plan §26.4)

Webhooks are machine calls. Each follows one pattern: **verify, store raw, acknowledge, process later**.

1. Read the raw bytes (no JSON re-serialisation before the check).
2. Verify the signature or secret in constant time. A failure returns 401 and stores nothing.
3. Insert into the provider's **inbox table** with the provider's event id as a unique key. A duplicate returns 200 without a second effect.
4. Return `200` within the provider's limit. A `RefreshSupplierOrder`, payment or shipment job is **enqueued** and does the work in the `worker`.

| ID | Path | Verification | Inbox and dedupe key | Effect | Failure behaviour |
|---|---|---|---|---|---|
| WH-01 | POST `/webhooks/razorpay` | HMAC-SHA256 of the raw body with the webhook secret, header `X-Razorpay-Signature` | `payment.webhook_inbox` (`event_id` unique) | `payment.captured`, `payment.failed`, `refund.*`, payment-link events → idempotent handlers → `PaymentCaptured` and the order state. A payment that arrives after a quote expired is **refunded, not fulfilled** (REQ-20) | Handler error → row stays `PENDING`; JobRunr retries with back-off; the 15-minute reconcile (I.2) finds anything missed |
| WH-02 | POST `/webhooks/shiprocket` | Shared-secret header; provider IP list where published | `fulfillment.webhook_inbox` (`awb`+`status`+`timestamp` unique) | `ShipmentStatusChanged` | Unknown AWB → stored, flagged, not an error |
| WH-03 | POST `/webhooks/sunsky/{token}/order/{shipped\|cancelled\|tracking}` | **Unsigned.** The path token (`SUNSKY_CALLBACK_PATH_TOKEN`, compared in constant time), a 16 KB size limit and a rate limit. The payload is **a hint only** | `supplier.callback_inbox` | Enqueues `RefreshSupplierOrder(orderNo)`. The job re-reads the order through the API before any state change (Plan §9.9) | A bad token returns 404 (no oracle). A payload is never acted on directly. The 1-hour J12 poll is the backstop |
| WH-04 | POST `/webhooks/msg91` | Provider secret header | `notification.webhook_inbox` | Delivery reports → `notification.delivery_log` | Unknown message id ignored |
| WH-05 | POST `/webhooks/whatsapp` | BSP signature | `notification.webhook_inbox` | Delivery receipts, `STOP` → `ConsentChanged` | **G (LUX-089).** Route absent at Launch |

The `{token}` is a deployment secret, never logged. Logging masks the path segment after `/webhooks/sunsky/` (J.6).

## H.5 Admin API (`/admin/api/v1`) `[Decision]` (Plan §26.3)

Reachable only through Cloudflare Access on `admin.luxtronics.in`, then the staff session cookie issued after TOTP (J.2). Every endpoint has **one permission** and writes an audit row for any state change (C.7).

| Group | Controller package | Endpoints (Plan §26.3) | Permission names `[Proposal]` | Notes |
|---|---|---|---|---|
| AD-01 Overview | `ops.admin.web` | `dashboard`, `me` | `admin.view` | `me` returns roles → permissions so the UI hides, never decides |
| AD-02 Mirror and sync | `supplier.*.web` | `mirror`, `mirror/{itemNo}`, `mirror/{itemNo}/refresh`, `sync/cursors`, `sync/lanes`, `sync/jobs`, `sync/dead-letters/{id}/replay`, `sync/api-calls` | `supplier.view`, `supplier.refresh`, `supplier.replay` | Refresh uses lane P0, one call (D.3). Replay is idempotent and audited |
| AD-03 Catalogue | `catalog.catalog.web` | `products`, `products/{id}`, `products/{id}/publication`, `products/{id}/overrides`, `categories`, `mappings`, `devices`, `attributes`, `compliance-docs`, `compliance/census`, `compliance/census/{id}/decision` | `catalog.view`, `catalog.edit`, `catalog.publish`, `compliance.decide` | Publication is a command, not a field write (E.7) |
| AD-04 Publishing | `catalog.catalog.web` | `publish-rules`, `publish-rules/{id}/preview`, `publish-rules/{id}/approve`, `stages` | `catalog.rules.edit`, `catalog.rules.approve` | Approver differs from author (four-eyes) `[Proposal]` |
| AD-05 Enrichment | `catalog.enrichment.web` | `enrichment/batches`, `enrichment/suggestions`, `enrichment/suggestions/{id}/decision` | `enrichment.*` | **G (LUX-083). Not built at Launch** |
| AD-06 Pricing | `pricing.pricing.web` | `pricing/profiles`, `pricing/fx`, `pricing/duties`, `pricing/simulate`, `pricing/guardrails`, `pricing/locks` | `pricing.view`, `pricing.edit`, `pricing.approve` | `simulate` is read-only and uses the live pure function (F.3). Edits need the approval step for rate changes (F.2) |
| AD-07 Media and search | `catalog.media.web`, `catalog.search.web` | `media/queue`, `media/assets`, `media/{productId}/refetch`, `search/synonyms`, `search/queries`, `search/reindex` | `media.view`, `media.refetch`, `search.edit`, `search.reindex` | Refetch enqueues on lane P3 |
| AD-08 Requests and orders | `commerce.checkout.web`, `commerce.order.web` | `import-requests`, `import-requests/{id}`, `import-requests/{id}/quote`, `…/approve-quote`, `…/decline`, `orders`, `orders/{orderNo}`, `orders/{orderNo}/cancel`, `orders/{orderNo}/notes`, `fraud/hits`, `fraud/hits/{id}/decision`, `fraud/orders/{orderNo}/evidence-pack` | `request.view`, `request.quote`, `order.view`, `order.cancel`, `fraud.decide` | `…/quote` is the staff re-quote (calls J15 for one line). PII is masked by role (J.7) |
| AD-09 Supplier ordering and fulfilment | `fulfillment.*.web` | **Launch (manual, D-40):** `supplier-orders/lists`, `…/lists/{id}/approve`, `…/lists/{id}/record-number`, `supplier-orders/{id}/status-check`. Also `inventory`, `inventory/adjustments`, `receipts`, `receiving/{id}/qc`, `receiving/{id}/labels`, `shipments`, `shipments/{id}/ndr-action`, `returns*` | `supplier-order.view`, `supplier-order.approve`, `supplier-order.record`, `inventory.adjust`, `receiving.qc`, `shipment.manage` | **`supplier-orders/batches/{id}/submit` (the API `createOrder` path) is Growth (LUX-084) and is absent from the Launch build** (REQ-28, X-24). `status-check` uses the read-only status call only |
| AD-10 Money | `commerce.payment.web`, `pricing.tax.web` | `refunds`, `refunds/{id}/approve`, `settlements`, `invoices`, `credit-notes`, `supplier-funding/topups` | `refund.request`, `refund.approve`, `finance.view`, `finance.topup` | Refund approval needs a second person above a threshold `[Open]`, Owner item |
| AD-11 Customers | `customer.customer.web` | `customers`, `customers/{id}`, `data-requests`, `data-requests/{id}/complete` | `customer.view`, `customer.view_unmasked`, `privacy.complete` | Unmasked view is a separate permission and is audited |
| AD-12 Content and marketing | `catalog.content.web`, `catalog.seo.web`, `commerce.marketing.web` | `content/pages`, `content/home`, `guides`, `coupons`, `promotions`, `feeds`, `seo/redirects` | `content.edit`, `content.publish`, `seo.edit` | `coupons`, `promotions`, `feeds` are **G** |
| AD-13 Reports | `ops.reporting.web` | `reports/sales`, `reports/margin`, `reports/gstr1?period=`, `reports/supplier-spend`, `reports/rto`, `exports/{id}` | `report.view`, `report.export` | Reads `rm_*` views only (C.11). Exact paths `[Open]` |
| AD-14 Settings and audit | `ops.admin.web` | `settings/users`, `settings/roles`, `settings/flags`, `settings/integrations`, `settings/business-profile`, `settings/templates`, `audit` | `settings.*`, `audit.view` | Integration secrets are never returned, only "set" or "not set" |

**Admin conventions** `[Proposal]`: list endpoints take `?q=&cursor=&limit=&sort=` from an allow-list; bulk actions take an `Idempotency-Key` and return a job id; every write returns the changed resource and an `auditId`; every response carries `X-Request-Id`. The permission names above are placeholders until Plan §18.2 is read into the contract (coverage limit).

## H.6 Calls the backend makes to the storefront

| Call | When | Security |
|---|---|---|
| `POST https://www.luxtronics.in/api/revalidate` | The revalidation batcher flushes up to 500 tags every 2 s (I.2, HK-01) | `X-Lux-Timestamp` and `X-Lux-Signature` = HMAC-SHA256 of `timestamp + "." + body`. Secret `REVALIDATE_HMAC_SECRET`. Body `{tags:[{tag, profile}]}`. The route rejects a timestamp older than 5 minutes and calls `revalidateTag(tag, profile)`; profile is `{expire: 0}` or `"max"` per X-22 |

On a non-200 reply the batcher retries the same batch with back-off and keeps the batch in `infra.revalidation_queue` (C.3) until acknowledged. A tag never disappears silently.

## H.7 Errors: RFC 9457 `[Decision]`

**Problem record** (`shared.problem.Problem`): `type` (a URL under `https://www.luxtronics.in/problems/{slug}`), `title`, `status`, `detail`, `instance` (the request path), `code`, `errors[]`, plus `requestId`. `detail` is written for the shopper where the shopper can act on it, and is never an exception message. Stack traces, SQL, class names, supplier payloads and internal ids never appear (AGENTS.md conduct rules).

```json
{
  "type": "https://www.luxtronics.in/problems/quote-expired",
  "title": "This quote has expired",
  "status": 410,
  "code": "QUOTE_EXPIRED",
  "detail": "The price was held until 2027-01-16 10:00 IST. We can send you a fresh quote.",
  "instance": "/api/v1/import-requests/RQ270115K7M2P/accept",
  "requestId": "8f1c3a52-0d44-4a6a-9b58-1f0c9d0a77aa",
  "errors": []
}
```

Validation failures use 422 and `errors[]` entries `{field, code, message}`. `field` is a JSON pointer such as `lines[1].qty`.

**Code catalogue** `[Proposal]` (the stable strings the storefront switches on; the frontend blueprint §E lists the same ones by endpoint). A new code is additive. A code's meaning never changes inside `v1`.

| Code | Status | Meaning | Client may retry? |
|---|---|---|---|
| `UNKNOWN_PARAMETER` | 400 | A query parameter not in the allow-list | No |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | Missing key on a create call | Yes, with a key |
| `IDEMPOTENCY_KEY_REUSED` | 422 | Same key, different body | No |
| `IDEMPOTENCY_IN_PROGRESS` | 409 | First request with this key is still running | Yes, after `Retry-After` |
| `VALIDATION_FAILED` | 422 | Field errors in `errors[]` | After correction |
| `LOOKUP_SESSION_REQUIRED` | 401 | No valid lookup session | After OTP |
| `CSRF_INVALID` | 403 | Missing or wrong CSRF header | After reload |
| `TURNSTILE_FAILED` | 403 | Challenge failed or missing | After challenge |
| `FORBIDDEN` | 403 | Staff permission missing (admin only) | No |
| `NOT_FOUND` | 404 | Generic. The specific codes below are used where the shopper needs them | No |
| `CATEGORY_NOT_FOUND`, `PRODUCT_NOT_FOUND`, `DEVICE_NOT_FOUND`, `CART_ITEM_NOT_FOUND` | 404 | As named | No |
| `PRODUCT_RETIRED` | 410 | Product removed from the shop (the storefront serves a 410 page) | No |
| `CART_ITEM_UNAVAILABLE` | 409 | A line can no longer be bought. The cart is updated and `errors[]` names the line | After review |
| `PRICE_CHANGED` | 409 | A price changed between display and place-order; the new total is returned | After review |
| `QTY_OUT_OF_RANGE` | 422 | Quantity outside `1..maxQty` | After correction |
| `MIN_BASKET_NOT_MET` | 422 | Import basket under `QUOTE_MIN_BASKET_INR` (C-44) | After adding items |
| `CART_EMPTY` | 422 | No stocked lines for checkout | No |
| `CONTACT_INVALID`, `ADDRESS_INVALID`, `GSTIN_INVALID`, `PINCODE_INVALID`, `PINCODE_NOT_SERVICEABLE` | 422 | As named | After correction |
| `SESSION_EXPIRED` | 410 | Checkout session older than its limit | New session |
| `QUOTE_EXPIRED` | 410 | The price hold ended (REQ-18) | Request a new quote |
| `QUOTE_CHANGED` | 409 | The quote was superseded | Reload |
| `QUOTE_ALREADY_ACCEPTED` | 409 | Already accepted. Returns the existing payment details with the same key semantics | Reload |
| `SIGNATURE_INVALID` | 422 | Razorpay verify signature mismatch | No |
| `OTP_INVALID` | 422 | Wrong code, `triesLeft` in `errors[0]` | Yes, while tries remain |
| `OTP_EXPIRED` | 410 | Older than 5 minutes (X-06) | Send a new code |
| `OTP_RATE_LIMITED`, `RATE_LIMITED` | 429 | `Retry-After` given | After the wait |
| `FRESH_OTP_REQUIRED` | 401 | A privacy request needs an OTP verified in the last 10 minutes `[Proposal]` | After OTP |
| `CANCEL_NOT_ALLOWED` | 409 | Order has been dispatched | No |
| `RETURN_WINDOW_CLOSED`, `PHOTO_REQUIRED` | 409 / 422 | Return rules | No / after correction |
| `FEATURE_DISABLED` | 404 | A Growth route called at Launch | No |
| `UPSTREAM_UNAVAILABLE` | 503 | A dependency (Razorpay, Sunsky live check, search) is down; `Retry-After` given | Yes |
| `INTERNAL_ERROR` | 500 | Anything unclassified. The body carries only `requestId` | Yes (reads only) |

**Mapping rules.** Domain code throws a `ProblemException(code, status, detail, errors)`. A catch-all handler converts any other exception to `INTERNAL_ERROR` and logs it with the request id and a stack trace in the log only. Optimistic-lock and unique-violation exceptions are translated where the domain knows what they mean (for example a unique violation on `idempotency_key` becomes `IDEMPOTENCY_IN_PROGRESS`).

## H.8 Idempotency `[Decision]` (Plan §26.1) with `[Proposal]` mechanics (Q-C1)

**Required on:** SF-15, SF-17, SF-20, SF-25, SF-26, SF-28, and on every admin POST that creates something or runs in bulk (refunds, coupon creation at Growth, supplier-list approval, record-number, adjustments). A missing key returns 400 `IDEMPOTENCY_KEY_REQUIRED`.

**The key.** A client-generated UUID, created **once per user intent** and reused on every retry of it (the frontend does this, frontend §E). The record is scoped by `(key, method, route template, principal)`, where principal is the cart id, lookup session id or staff id. Two principals can use the same key string without colliding.

**Table `infra.idempotency_record`** `[Proposal]` (Q-C1: whether generic idempotency records live in one infrastructure table or per module is open; one table is used here because the interceptor is shared):

| Column | Type | Note |
|---|---|---|
| `key` | text | The header value |
| `principal` | text | Scope |
| `route` | text | Method and route template |
| `request_hash` | bytea | SHA-256 of the canonical request body |
| `state` | text | `IN_PROGRESS`, `COMPLETED` |
| `response_status` | int | Stored for replay |
| `response_body` | jsonb | Stored for replay (money and ids only, no secrets) |
| `created_at`, `expires_at` | timestamptz | `expires_at = created_at + 24 h`; a nightly job deletes expired rows (I.2) |
| Unique | `(key, principal, route)` | The claim |

**Algorithm.**

```mermaid
flowchart TD
    A[POST with Idempotency-Key] --> B{insert row IN_PROGRESS<br/>unique key, principal, route}
    B -->|inserted| C[run the use case in its own transaction]
    C -->|2xx or deterministic 4xx| D[store status and body, mark COMPLETED]
    C -->|5xx or timeout| E[delete the row so a retry can run]
    B -->|exists| F{request_hash equal?}
    F -->|no| G[422 IDEMPOTENCY_KEY_REUSED]
    F -->|yes, COMPLETED| H[replay stored status and body,<br/>header Idempotent-Replayed: true]
    F -->|yes, IN_PROGRESS| I[409 IDEMPOTENCY_IN_PROGRESS<br/>Retry-After 2]
```

- **Natural idempotency is the backstop.** Place-order has a unique constraint per checkout session, so even if the interceptor failed, a second call returns the existing order. A payment's idempotent handler keys on the Razorpay payment id (G.3). The interceptor is the front door, not the only lock.
- **Replay never re-runs a side effect**, so it never sends a second SMS, creates a second Razorpay order or writes a second order row.
- **Webhooks** use their inbox tables instead (H.4).
- **Admin bulk actions** return `202 {jobId}`; the key covers the enqueue, and the job itself is idempotent (I.1).
- Test names: `IdempotentReplayTest`, `IdempotencyKeyReusedTest`, `ConcurrentSameKeyTest` (two threads, one effect), `FiveHundredNotStoredTest`.

## H.9 Rate limits `[Decision]` (Plan §20.3, REQ-24) with `[Proposal]` numbers

**Layers.** Cloudflare WAF and rate-limiting rules at the edge first. Then **Bucket4j in the application** with state in PostgreSQL (D-06; no Valkey at Launch). Keys are `ip:{hash}`, `contact:{hash}`, `cart:{id}` or `staff:{id}`. The proxy that sets the client IP is trusted only from Cloudflare's address list (`X-Forwarded-For` parsing rule, Q-H2).

| Limit id | Applies to | Key | Rule | Source |
|---|---|---|---|---|
| RL-OTP-SEND | SF-22 | contact and IP, both | **3 sends per 15 min** per contact **and** per IP; Turnstile on every send, and mandatory after the 2nd | Plan §26.2, REQ-24 |
| RL-OTP-VERIFY | SF-23 | contact | **5 tries per code**, then the code is dead. Plus 20 verifies per hour per IP `[Proposal]` | Plan §20.1 |
| RL-PRIVACY | SF-28 | IP | 5 per hour `[Proposal]` | |
| RL-CONTACT | SF-29 | IP | 5 per hour `[Proposal]` | |
| RL-REQUEST | SF-15 | IP and cart | 10 per hour per IP; one open request per cart `[Proposal]` | |
| RL-PAY | SF-17, 20, 21 | cart or lookup session | 20 per 10 min `[Proposal]` | |
| RL-CHECKOUT | SF-18, 19 | cart | 60 per 10 min `[Proposal]` | |
| RL-CART | SF-10..13 | cart | 120 per minute `[Proposal]` | |
| RL-AVAIL | SF-09 | IP | 60 per minute `[Proposal]` | Protects the P0 lane (D.3): availability reads the **mirror and rules first**; a live Sunsky check is rare and separately capped |
| RL-LOOKUP | SF-16, 24..27, P-RET-1 | lookup session and IP | 60 per minute `[Proposal]` | |
| RL-SEARCH | SF-05 | IP | 60 per minute `[Proposal]` | |
| RL-SUGGEST | SF-06 | IP | 120 per minute `[Proposal]` | |
| RL-READ | SF-01..04, 07, 08, 30..32 | IP | 300 per minute `[Proposal]`. Server-to-server calls from the Next server carry the storefront secret and a higher limit | |
| RL-WEBHOOK | WH-01..04 | IP | Provider-sized; WH-03 is capped at 60 per minute and 16 KB | Plan §20.3 |
| RL-ADMIN | `/admin/api/v1` | staff id | 600 per minute; 10 failed TOTP per hour then lock | Plan §20.2 |

**Responses.** 429 with `Retry-After` (seconds), and `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` on every limited endpoint. The body is `RATE_LIMITED` (or `OTP_RATE_LIMITED`). **Fail mode:** if the limiter's database call fails, **OTP, payment and request endpoints fail closed** (503) and read endpoints fail open, so a database fault cannot open an SMS-pumping hole `[Proposal]`. The limiter's own table (`infra.rate_limit_bucket`) is small and has no foreign keys (C.3).

**Open numbers.** All `[Proposal]` values are placeholders until load tests set them (K.8). They are configuration (`admin.setting`), not code.

## H.10 Versioning `[Decision]` (Plan §26.1)

- The major version is in the path. Inside `v1` only **additive** changes are allowed: new endpoints, new optional request fields, new response fields, new enum values **only where the client contract says unknown values must be tolerated** (the frontend's `Availability.status` handling does).
- A removal or incompatible change needs `v2` and a notice. A deprecated endpoint returns `Deprecation: true` and `Sunset: <HTTP date>` at least **90 days** before it goes. The admin and storefront clients are built from the same repository, so both can move together, but a cached page may call an old shape for up to a day (`cacheLife` 1 d), which is why the 90 days is kept for the storefront too.
- **A breaking-change gate in CI** compares the new `openapi.json` with the one on `main` (`oasdiff`, `[Proposal]`) and fails the build on a removed field, a narrowed type, or a changed `code` meaning.
- Webhook payload handling tolerates unknown provider fields.

## H.11 OpenAPI and the generated client `[Decision]` (D-30, Plan §25.1)

| Step | Detail |
|---|---|
| Source | springdoc-openapi 3.x for Boot 4 `[Open: version to be confirmed in the T-22 spike]`, OpenAPI **3.1** |
| Documents | Three groups: `storefront` (`/api/v1/**`), `admin` (`/admin/api/v1/**`), and none for webhooks (they are not a client contract; their shapes are documented in section 14 examples) |
| Export | A Maven profile boots the app with the `openapi` profile against an empty schema and writes `openapi-storefront.json` and `openapi-admin.json` to `packages/api-client/` during the backend build. The committed copy is the contract |
| Client | `packages/api-client` runs `openapi-typescript` to produce `src/schema.d.ts` and wraps `openapi-fetch`. **`schema.d.ts` is generated and never edited** (AGENTS.md rule 7). `pnpm gen:api` regenerates it |
| CI | (1) Backend build regenerates the JSON; a diff against the committed file fails the PR with "run `./mvnw -Popenapi verify`". (2) `oasdiff` breaking-change gate. (3) The storefront type-checks against the new schema |
| Production | `springdoc.api-docs.enabled=false` and Swagger UI off under `prod` and `staging`; on only under `local` |
| Quality | Every operation has an `operationId` (`getProduct`, `placeOrder`, …), every response lists its problem `code`s, request and response records carry examples taken from section 14, and every `Money` field uses one shared schema |
| Admin | Same process, separate document and separate generated client `@lux/admin-client` `[Proposal]` so the public bundle never includes admin types |

## H.12 HTTP caching per endpoint `[Decision]` (Plan §26.2, §27)

- Public GETs: `Cache-Control: public, max-age=…, stale-while-revalidate=…` and a strong `ETag` computed from the view's content hash. `304` on `If-None-Match`. The storefront server's own cache is tag-based (shared canon), so browser `max-age` stays short.
- `Vary: Accept-Encoding` only. **Public responses never `Vary: Cookie`**: a public endpoint never reads the cart or session.
- SF-03 composes price and availability, but they are served in the same response with the product's cache tag. The frontend renders price and ETA in islands (frontend §C) so the cached shell is not the source of truth for either: the island calls SF-09 and the cart.
- Anything with a cookie or personal data is `private, no-store`. Invoices are `no-store` and the signed PDF link expires in 5 minutes.

## H.13 Authentication and session details `[Decision]` with `[Proposal]` mechanics

| Principal | Credential | Issued by | Lifetime | Attributes |
|---|---|---|---|---|
| Guest cart | HttpOnly cookie `cart_id` (random 128-bit), maps to a row | First cart write | 30 days sliding `[Proposal]` | `Secure`, `SameSite=Lax`, `Domain=.luxtronics.in` (Q-H1) |
| Lookup session | HttpOnly cookie `lookup_session`, server-side row bound to one contact and the verified order or request | SF-23 | 30 minutes, order-bound (frontend §C) | `Secure`, `SameSite=Lax` |
| Staff | HttpOnly cookie after TOTP, server-side Spring Session JDBC row | Admin login | **8 hours absolute, 30 minutes idle** (Plan §20.2) | `Secure`, `SameSite=Strict`, `Path=/admin/api`, **host-only on the API host** (Plan §20.2). The admin page is on `admin.luxtronics.in`, the API on a sibling host, so the browser treats the call as same-site. Revocable (D-06). A sign-in from a new device sends an email alert |
| Customer account | `SESSION` cookie | — | — | **G (LUX-086). Absent at Launch** |
| Webhooks | Signatures (H.4) | — | — | — |
| Storefront server → API | `X-Lux-Server` shared secret for P-SEO-1 and for higher read limits `[Proposal]` | Deployment | Rotated with secrets | Never sent to a browser |

**CSRF.** All state-changing calls with a cookie carry a custom header `X-Lux-CSRF` whose value must equal a non-HttpOnly companion cookie `lux_csrf` set with the session (double-submit) `[Proposal]`; `SameSite` is defence in depth, not the only control. Webhooks are exempt (signed). **CORS** allows the two origins with credentials, only the headers `Content-Type`, `Idempotency-Key`, `X-Lux-CSRF`, `X-Turnstile-Token` (the name is `[Open]`, shared with the frontend), `X-Request-Id`, and exposes `X-Request-Id`, `Retry-After`, `RateLimit-*`, `Idempotent-Replayed`.

**Open (Q-H1):** the Plan does not name the API host or the cookie domain. The proposal is `api.luxtronics.in` with cookie domain `.luxtronics.in`. If the Owner prefers the API under `www` (same-site, path-routed), CORS becomes unnecessary and the cookies become host-only. Both designs work with this part; only `API_BASE_URL` and the cookie attribute change.

## H.14 Part H decisions still open

| Id | Question | Default used here |
|---|---|---|
| Q-H1 | API host and cookie domain | `api.luxtronics.in`, `.luxtronics.in` |
| Q-H2 | Which proxy headers carry the client IP behind Cloudflare and the load balancer | Cloudflare's `CF-Connecting-IP`, accepted only from Cloudflare ranges |
| Q-H3 | Exact admin permission names and the role matrix (Plan §18.2 not read) | Placeholders in H.5 |
| Q-H4 | Whether a second approver is needed for refunds above a threshold | Not required at Launch; configurable `[Open]` |
| Q-H5 | Whether `request_no` is sequential (`RQ-2027-000123`, as in Plan §26.5) or non-revealing like `order_no` (`LX` + `yyMMdd` + 5 random Crockford characters, Plan §10) | **Non-revealing: `RQ` + `yyMMdd` + 5 random Crockford characters** (for example `RQ270115K7M2P`, as in EX-07), the same scheme as `order_no`; the §26.5 example `RQ-2027-000123` is sequential and reveals volume (conflict X-26) |


---

# 11. Part I — Jobs and events

## I.1 Principles `[Decision]` (D-23, Plan §8.5, §9.3) with `[Proposal]` mechanics

| Rule | Detail |
|---|---|
| Engine | **JobRunr** with PostgreSQL storage for durable jobs. **ShedLock** for scheduled singletons. Compatibility with Spring Boot 4.2 and Java 25 is **not yet proven**: spike T-22 (LUX-078) must pass first. The named fallback is `db-scheduler` (D-29). Everything below is written against the job contract, so a fallback changes the adapter, not the jobs `[Open: T-22]` |
| Where jobs run | The `worker` profile only. The `api` profile may **enqueue** a job (one insert) but never runs one and never runs a scheduler (A.6) |
| Job shape | A job is a Spring bean method taking one small, serialisable argument (an id, a cursor key or a date), never an object graph. The job loads what it needs |
| Idempotent by design | Running a job twice produces the same state as running it once. Each job names its idempotency key in the tables below. "At least once" is the delivery guarantee everywhere |
| Checkpointed | A long job saves progress (a row in `supplier.sync_cursor` or the job's own table) after each unit, so a kill resumes at the last unit, not at the start (REQ-09, D.17) |
| One transaction per unit | A unit of work (a page, an item batch, an image) is one transaction. No HTTP call inside a transaction (A.7). The pattern is: call, then commit the result |
| Concurrency | Each job declares one of: **Singleton** (ShedLock plus a cursor lease), **Per-key** (one run per key at a time, many keys in parallel), **Parallel** (any number). The Sunsky jobs are further capped by the gateway's lane budget (D.3), not by worker count |
| Retry | Transient failures retry with exponential back-off and jitter; permanent failures go to `supplier.dead_letter` (or the owning area's dead-letter table) and raise an alert. JobRunr's default retry count and back-off `[Assumption: confirm in T-22]` are overridden per job by the values below |
| Never blind-retry money or supplier orders | A job that touches Razorpay, refunds or supplier orders retries only the **read** step. A write is repeated only when it carries an idempotency key the provider honours (Plan §9.10, AGENTS.md conduct rules) |
| Poison guard | A job that fails the same way `n` times is parked, not retried forever. `n` is in the table |
| Time zones | Cron expressions are written in **IST** unless marked **Sunsky time** (`SUNSKY_TIMEZONE`). Sunsky date parameters are built only by `SunskyTime` (D.1) |
| Observability | Every job logs `job`, `jobId`, `attempt`, `durationMs`, `outcome`, and the key. Metrics: `lux_job_duration_seconds{job}`, `lux_job_failures_total{job,class}`, `lux_job_lag_seconds{job}`. JobRunr's dashboard is reachable only through the admin host (AD-02 `sync/jobs`) |
| Feature flags | A job for a Growth item is **not registered** at Launch (for example `createOrder` batching, enrichment, alerts) |

## I.2 Job catalogue

### Supplier jobs J1–J15 `[Decision]` (Plan §9.3; lanes P0–P4 from Plan §9.2)

Lane reminder: P0 live shopper checks (≥ 50 % reserved), P1 sync, P2 operations and money (≥ 5 %), P3 images, P4 backfill and reconcile. The gateway enforces one token per 1,500 ms for all lanes together (D.3).

| Job | Trigger | Input | Output | Cadence and lane | Concurrency | Retry | Idempotency | Failure handling |
|---|---|---|---|---|---|---|---|---|
| **J1 Category sync** | Schedule after the nightly batch | None (walks the tree: 1 + 20 + 489 parent calls ≈ 510) | `supplier.category` rows; flags for new, renamed, removed, unmapped | Daily 05:30 Sunsky time `[Proposal]`, **P2** | Singleton | 3 attempts, back-off 5 min | Upsert by `category_id` with content hash; a re-run changes nothing | A partial walk keeps the last full tree and alerts. An unmapped category enters the "Unmapped" queue (D.8), not an error |
| **J2 Backfill** | Manual (console) and on demand for a partition | Partition key (second-level category), status filter, checkpoint | `supplier.product_raw` and mirror rows; `SupplierBatchApplied` per ≤ 1,000 items | Once, then on demand, **P4** (resumable) | Per-partition singleton; partitions are sequential at Launch | Back-off; the checkpoint `{t0, page, lastHash}` makes a retry a resume | `MERGE` by `item_no` with field-group hashes; replaying a page changes nothing (D.7) | A `CLAMPED` result stops, splits the partition and alerts. A quota stop pauses the job until the next budget window. Replay of a failed page from the dead-letter queue is allowed |
| **J3 Delta sync** | Schedule | Global cursor `status=-1`, `gmtModifiedStart` | Mirror changes, `product_change` rows, `SupplierBatchApplied`, price and status events | Every 15 min, **P1** | Singleton (ShedLock + lease) | Retry the page 3 times then park the cursor; the next tick resumes | Cursor advances only after the page commits; replay yields no second change (REQ-55 `PriceHashRepriceTest`) | On throttling the adaptive interval backs off (D.4). Cursor lag is a console tile and an alert |
| **J4 Overlap re-scan** | Schedule | Separate cursor, window of 48 h (shrinks to 24 h after 30 days with zero late arrivals) | Same as J3 plus a late-arrival measure | Nightly after 04:00 Sunsky time, **P1** | Singleton | As J3 | As J3 | A missed night is caught the next night because the window overlaps. The late-arrival count is reported daily |
| **J5 Reconcile** | Schedule | Per third-level category, Sunsky `total` vs ours | Drift report, targeted re-walks | Weekly, **P4** | Singleton | 2 attempts | Read-and-compare; re-walks are J2 units | Unexplained drift raises an alert, never a silent fix (D.20) |
| **J6 Image change list** | Schedule | `getPictureChangeList`-style call per the audit (name per the audit) | `media.fetch_queue` rows (priority by sales and publish state) | Hourly, **P3**, about 24 calls | Singleton | 3 attempts | Queue row unique on `(item_no, picture_hash)` | A failed run is tolerated; the next hour covers the window (D.16) |
| **J7 Image fetch** | Continuous: pops the queue | Queue row (one ZIP of an item's pictures) | Originals in object storage, derivatives job, `SupplierImagesChanged` → `MediaReady` or `MediaFailed` | Continuous, **P3**, up to ≈ 19,000 a day after backfill | Parallel workers, one gateway token per ZIP call | 5 attempts, back-off 1 min → 1 h; corrupt ZIP → 1 retry, then `FAILED` | Content-addressed key `originals/{sha[0:2]}/{sha}.jpg`; a re-download of identical bytes stores nothing new | Unsafe archive entries are dropped and counted (D.13). A permanent failure keeps the old images live and marks the product's media state |
| **J8 Price and freight sampler** | Schedule | A sample of ≈ 1,000 `(item, qty, country)` points chosen by category and price band | `supplier.price_quote`, `freight_quote`, `pricing.discount_estimate` and `freight_rate` refreshes | Daily, **P2**, ≈ 1,000 calls | Singleton | 2 attempts, per call | Insert-only observations; estimates recomputed from medians | **Gate:** no price is published until ≥ 500 quotes exist (F, T-11). A sampler outage ages the estimate; a stale estimate raises `PriceGuardrailTripped` and never silently reuses old data |
| **J9 Hot items** | Schedule | Target country | `supplier.hot_item` snapshot | Daily, **P2**, 1 call per country | Singleton | 3 attempts | Snapshot per day | Ignored on failure. Used only as a demand signal; **never presented to shoppers as "trending"** (frontend §D row 21) |
| **J10 Countries** | Schedule | None | `supplier.country` | Weekly, **P2**, 1 call | Singleton | 3 attempts | Upsert | Ignored on failure |
| **J11 Balance and bills** | Schedule | None | `balance_snapshot`, `bill`, rolling spend and the VIP projection (REQ-47) | Hourly (balance) and daily (bills), **P2**, ≈ 30 calls | Singleton | 3 attempts | Snapshots append-only; bills keyed by Sunsky bill id | Low balance or spend below 120 % of the VIP target raises a console alert and an email. A failed run leaves the last snapshot visible with its age |
| **J12 Supplier order status** | Schedule, and on `RefreshSupplierOrder` from WH-03 | A recorded supplier order (Sunsky order number) | Status and tracking on `fulfillment.supplier_order`; `SupplierOrderStatusChanged` | Hourly plus on callback, **P2**, one call per open order | Per-key (per order) | 3 attempts | Compare-and-set on the status; a repeat with the same status is a no-op | A recorded order with no matching Sunsky order after a day is **flagged** (G.7). Callback payloads are never trusted (H.4) |
| **J13 Supplier coupons** | Schedule | None | `supplier.coupon` | Daily, **P2**, 1 call | Singleton | 3 attempts | Upsert | Ignored on failure. Cost saving only |
| **J14 FX rates** | Schedule (not a Sunsky call) | `FX_PROVIDER_URL` | `pricing.fx_rate`; `FxRateUpdated` → price recompute (HK-04) | Daily 10:00 IST | Singleton | 5 attempts over 3 h | One rate per day and currency; a re-run with the same value changes nothing | **If no fresh rate arrives, yesterday's rate stays, and an alert fires; the age is shown on the console. A rate older than the configured limit (default 3 days) blocks new price publication `[Proposal]`** |
| **J15 Import-request quote** | `QuoteRequested`, one job per request line | Request line id | `price_quote`; `QuoteReceived`; the §12 engine prices the line; auto-send or staff review | On event, **P2** (background; no shopper waits) | Per-key (per request) | 3 attempts, back-off 2 min | Keyed by `(request_line_id, attempt)`; a quote is attached once | The checks in F.7 decide `QUOTED` or `REVIEW`. Quote latency is **unmeasured** (T-01); the "within 2 operating hours" target is measured, not promised. A permanent failure puts the request in `REVIEW` with the reason |

`createOrder` has **no job** at Launch (REQ-28, X-24). A Growth batcher (LUX-084) is not registered unless the `supplier.orders.enabled` Owner approval exists.

### Housekeeping and application jobs `[Proposal]` (IDs HK-nn are this blueprint's own)

| Job | Trigger | Input | Output | Cadence | Concurrency | Retry | Idempotency | Failure handling |
|---|---|---|---|---|---|---|---|---|
| **HK-01 Revalidation batcher** | Event listeners enqueue tags | Rows in `infra.revalidation_queue` | One signed `POST /api/revalidate` per batch of ≤ 500 `{tag, profile}` (H.6) | Every 2 s while rows exist | Singleton | Back-off 2 s → 5 min until acknowledged | Tag rows deleted only after a 200; duplicate tags collapse to the strongest profile (`expire:0` beats `max`) | A storefront outage grows the queue; an alert fires at age > 2 min (REQ-12). The frontend's cache lifetimes bound the staleness |
| **HK-02 Partition maintenance** | Schedule | Partitioned tables (C.6) | Next month's and next days' partitions created; expired ones detached and dropped per retention | Daily 02:00 IST | Singleton | 3 attempts | `CREATE … IF NOT EXISTS`; drop only older than retention | **If it fails, the next insert may fail**: partitions are created 7 days ahead and an alert fires when fewer than 3 days remain |
| **HK-03 Razorpay reconcile** | Schedule | Payments created in the last 24 h without a captured or failed state | Fetches status from Razorpay; applies the same idempotent handler as WH-01 | Every 15 min | Singleton | 3 attempts | The handler keys on the Razorpay payment id | A payment still unresolved after 24 h goes to the console; the money is never assumed |
| **HK-04 Price recompute** | `FxRateUpdated`, `PriceChanged` inputs, rule changes, `SupplierBatchApplied` | A set of variant ids (≤ 500 per unit) | `pricing.variant_price`, `price_history`, `PriceChanged`, `PriceGuardrailTripped` | On event | Per-key (per variant set) | 3 attempts | The result is a pure function of inputs; the same inputs write the same price and no new history row (F.6) | A guardrail trip holds the **old** price live and queues a console review |
| **HK-05 Search refresh** | `ProductPublished/Updated/Unpublished/Retired`, `PriceChanged`, `AvailabilityChanged` | Product ids | Rewrites `search.document` rows; refresh of the search view; `search/reindex` on demand | On event, debounced 5 s; full reindex nightly 03:00 IST if drift `[Proposal]` | Per-key | 5 attempts | Rebuild from source rows, idempotent | The shop keeps serving the previous document. Index lag above 10 minutes is a P2 alert (Plan §22.9) |
| **HK-06 Media orphan reconcile** | Schedule | Object-store listing vs `media.asset` | Orphans moved to a quarantine prefix, then deleted after 30 days; missing objects flagged | Weekly | Singleton | 2 attempts | Read-and-compare | Never deletes inside the quarantine window |
| **HK-07 Supplier list build** | Schedule (and a console "build now") | Paid import lines for the cut-off | A draft supplier order list: lines re-checked against the quote, balance check; awaits approval (G.7) | **14:00 IST** `[Proposal]`, **P2** for any live check | Singleton | 2 attempts | One list per cut-off date; a rebuild updates the draft only while it is `DRAFT` | A balance shortfall or a line past the variance limit is flagged in the list, never auto-adjusted |
| **HK-08 Quote expiry** | Schedule | `sales.import_request` and quotes past `valid_until` | State `EXPIRED`; `QuoteExpired` notice is **not** sent as urgency copy | Every 5 min | Singleton | 3 attempts | Compare-and-set on state | A payment arriving after expiry is refunded by WH-01's handler (REQ-20) |
| **HK-09 Purge short-lived data** | Schedule | OTP challenges, expired sessions, idempotency records, `gateway_ticket`, webhook inbox rows past retention | Deletes | Hourly (OTP, tickets) and nightly (rest) | Singleton | 3 attempts | Deletes by `expires_at < now()` | Lag only grows tables; alert if a table exceeds its size bound |
| **HK-10 Event registry upkeep** | Application start and schedule | `event_publication` rows | Resubmits incomplete publications; deletes completed ones after 7 days | On start, then every 5 min | Singleton | n/a | Modulith's own `IncompleteEventPublications` | A listener failing the same event repeatedly is parked and alerted (I.5) |
| **HK-11 Morning report** | Schedule | `rm_*` views | An email to staff: supplier freshness, open requests and quotes, orders to action, balance, dead letters, price-guardrail queue, FX age | Daily 09:00 IST | Singleton | 3 attempts | One per date | A failed send is retried; a missed morning is visible on the console |
| **HK-12 Invoice issue** | `OrderPaid` / `ShipmentDispatched` per the invoicing rule (F.8) | Order or shipment id | Locks the series row, writes the invoice, renders the PDF, stores it, emits `InvoiceIssued` | On event | Per-key (per shipment) | 5 attempts | Unique `(shipment_id)`; number allocated in the same transaction as the insert (no gaps) | The PDF render may retry; the numbered row is never rewritten |
| **HK-13 Notification dispatch** | Domain events and the outbox | Message rows | SMS, email, WhatsApp (G) through adapters; delivery logged | On event | Parallel | 5 attempts, back-off | Keyed by `(template, reference)`; a duplicate send is suppressed | A provider outage queues messages; a message past its useful life is dropped and logged. Transactional messages need no marketing consent; marketing messages need consent (`consent_ok`) |
| **HK-14 Privacy timers** | Schedule | `customer.data_request`, `grievance` | Reminders at 80 % of the time limit; breach alerts | Every 6 h | Singleton | 3 attempts | State-based | An overdue item is red on the console (REQ-33) |
| **HK-15 Retention purge** | Schedule | Logs and personal data past their schedule | Deletes or anonymises per C.6 and J.8; CERT-In log retention is **kept 180 days** | Nightly | Singleton | 3 attempts | Age-based | Never deletes under a legal hold flag |
| **HK-16 Refund processor** | `RefundRequested` after staff approval | Refund id | Razorpay refund with the refund id as idempotency key; `RefundProcessed` | On event | Per-key | A failed *create* retries only when Razorpay confirms no refund exists for that key | Unique refund id | A stuck refund goes to the money queue (G.10) |
| **HK-17 Shiprocket booking** | `GoodsReceived` + packed | Order id | AWB and label; `ShipmentDispatched` | On event | Per-key | 3 attempts | Unique `(order_id, shipment_no)` | A booking failure leaves the order `PACKED` with a reason |
| **HK-18 Settlement import** | Schedule | Razorpay settlement report | `payment.settlement` rows; reconciliation flags | Daily 08:00 IST | Singleton | 3 attempts | Keyed by settlement id | Mismatch → console item |
| **HK-19 Abandoned-request nudge** | Schedule | Requests `QUOTED` but unpaid | **Not built.** Nudges are marketing and, with a countdown, are urgency | — | — | — | — | Deliberately absent (AGENTS.md rule 9; Growth item at most, with consent) |

**Schedule overview, IST** `[Proposal]` (Plan §30.1's daily routine supplies the 10:00 FX step; the rest is this blueprint's placement):

```mermaid
gantt
    title A day on the worker (IST), Launch jobs only
    dateFormat HH:mm
    axisFormat %H:%M
    section Continuous
    J3 delta every 15 min (P1)           :00:00, 24h
    J7 image fetch (P3)                  :00:00, 24h
    HK-01 revalidation batcher           :00:00, 24h
    section Night
    HK-02 partitions                     :02:00, 30m
    HK-05 reindex if drift               :03:00, 60m
    J4 overlap re-scan, after 0400 Sunsky time :03:30, 90m
    section Morning
    J1 category sync                     :06:00, 30m
    HK-18 settlement import              :08:00, 20m
    HK-11 morning report                 :09:00, 10m
    J14 FX rate                          :10:00, 10m
    J8 sampler, J9, J13                  :10:30, 90m
    section Afternoon
    HK-07 supplier list build            :14:00, 15m
    J11 balance and bills                :15:00, 15m
```

The exact clock times are configuration. The Sunsky times in the Plan (nightly batch, 04:00 Sunsky time) are converted to IST by `SunskyTime` for display only `[Assumption: confirm the zone in S-14]`.

## I.3 Events `[Decision]` (Plan §8.3, §8.5)

Spring Modulith's event registry is the outbox (`event_publication`): an event is stored in the **same transaction** as the state change that produced it, and delivered after commit. Delivery is **at least once**, so every listener is idempotent. Event records live in `in.luxtronics.shared.events.<module>` and are plain records with ids, never entities.

The table below lists each event, who publishes it, who reacts, and how. **Sync** means the listener runs in the publisher's transaction (used only where atomicity is required and the work is local and fast). **Async** means the listener enqueues a JobRunr job or does fast local work after commit.

| Event | Publisher | Listeners → reaction | Mode |
|---|---|---|---|
| `SupplierBatchApplied` (≤ 1,000 `itemNo`s) | supplier.sync | catalog → re-evaluate publish rules and rebuild product data; pricing → recompute (HK-04); media → queue images; search → refresh (HK-05) | Async |
| `SupplierImagesChanged` | supplier.image | catalog.media → fetch and process (J7) | Async |
| `SupplierOrderStatusChanged` | supplier.callback / J12 | fulfillment → update supplier order and lines; commerce.order → update line state; notification → message when relevant | Async |
| `QuoteRequested` | commerce.checkout | supplier.quote → J15 | Async |
| `QuoteReceived` | supplier.quote | pricing → price the line; commerce.checkout → auto-send or `REVIEW` | Async |
| `SupplierOrderApproved` | fulfillment (list approved) | notification → "ready to order" to the operator; ops → audit | Async |
| `ProductPublished`, `ProductUpdated` | catalog | search → refresh; seo → indexability and sitemap segment; HK-01 → tags `product:{id}`, `category:{id}`, `device:{id}`, `home` | Async |
| `ProductUnpublished`, `ProductRetired` | catalog | search → remove; seo → noindex/410; commerce.cart → mark lines unavailable; HK-01 with `expire:0` | Async |
| `CategoryChanged` | catalog | seo → redirects; HK-01 (`menu`, `category:{id}`) | Async |
| `MediaReady`, `MediaFailed` | catalog.media | catalog → update product media state and quality score; HK-01 (`max` profile) | Async |
| `ContentPublished` | catalog.content | HK-01 (`content:{slug}`, `max`) | Async |
| `PriceChanged` | pricing | search → refresh; HK-01 with `expire:0` for `product:{id}` and `category:{id}`; commerce.cart → mark `changes[]` | Async |
| `PriceGuardrailTripped` | pricing | ops → console queue and alert | Async |
| `FxRateUpdated` | pricing | pricing → recompute (HK-04) | Async |
| `InvoiceIssued` | pricing.tax | commerce.order → attach; notification → send invoice link | Async |
| `CheckoutCompleted` | commerce.checkout | commerce.payment → create the Razorpay order record | **Sync** (same transaction as the order insert) |
| `PaymentCaptured` | commerce.payment | commerce.order → `PAID`; fulfillment → allocate; customer.notification → confirmation; pricing.tax → invoice trigger rules | Async |
| `PaymentFailed` | commerce.payment | commerce.order → `PAYMENT_FAILED`; notification → retry link | Async |
| `RefundRequested`, `RefundProcessed` | commerce.payment | HK-16; commerce.order → state; notification → message; pricing.tax → credit note | Async |
| `OrderPlaced`, `OrderPaid`, `OrderCancelled`, `OrderLineStatusChanged` | commerce.order | fulfillment (allocation, cancel supplier line); customer → timeline; ops.reporting → read model | Async |
| `GoodsReceived` | fulfillment | commerce.order → line `RECEIVED`; fulfillment → ready to pack; HK-17 | Async |
| `ShipmentDispatched`, `ShipmentStatusChanged` | fulfillment | commerce.order → state; notification → shipping and delivery messages; pricing.tax → invoice per shipment | Async |
| `ReturnReceived` | fulfillment | commerce.order → inspection; commerce.payment → refund path | Async |
| `StockChanged`, `AvailabilityChanged` | fulfillment.inventory | catalog → availability facet; HK-01 with `expire:0`; search | Async |
| `ConsentChanged`, `ErasureRequested` | customer | notification → suppress; ops → privacy workflow (HK-14) | Async |
| `EnrichmentApproved`, `ProductReadyForEnrichment`, `CustomerRegistered` | **G** | Not published at Launch | — |

**Rules.** (1) A module publishes only its own events. (2) A listener reads only the event record and its own module's data, plus other modules' facades (never their tables). (3) Event payloads carry ids and the minimum values needed (money in paise), never personal data beyond ids. (4) Adding a field is additive. (5) `ApplicationModules.verify()` and `ListenerIdempotencyTest` guard them (K.2).

## I.4 Listener behaviour `[Proposal]`

- An `@ApplicationModuleListener` is transactional, async, and runs after commit in a new transaction. In the `api` profile such a listener only **enqueues** a JobRunr job (one insert). In the `worker` profile it may do the fast local work directly.
- Each listener keeps a small **processed-event table or a natural idempotency key** (for example `(event_id, listener)` in `infra.event_dedupe`, `[Proposal]`). A redelivery finds the key and returns.
- A listener that must call an outside service enqueues a job; the job does the call after the transaction.

## I.5 Failure handling for events

| Situation | Behaviour |
|---|---|
| A listener throws | The publication stays incomplete. HK-10 resubmits on start and every 5 minutes with back-off |
| The same publication fails 10 times | It is parked, an alert fires, and it appears in the console's dead-letter view with the event record and the listener name. Replay is one click and idempotent |
| The application stops between commit and delivery | Nothing is lost: the publication row is in the same transaction as the state change |
| A listener is slow | It runs asynchronously, so the publisher's request time is unaffected. A queue-depth alert covers backlog |
| Ordering | Not guaranteed across events. Where order matters, the listener reads the **current state** (compare-and-set), not the event's snapshot. Example: `PriceChanged` triggers a refresh from the table, not from the payload |

## I.6 Dead letters and replay `[Decision]` (Plan §9.8, AD-02)

- A permanent job failure writes `supplier.dead_letter` (supplier jobs) or the owning area's `dead_letter` row: job name, small payload, error class, attempts, first failure time. **No secret, no raw supplier payload** is stored in the error text.
- The console shows them with a replay action (`POST /admin/api/v1/sync/dead-letters/{id}/replay`, permission `supplier.replay`). Replay enqueues the original job with the same key, so idempotency makes it safe. The row records who replayed and when.
- Dead letters older than 14 days without action raise a daily alert.

## I.7 Part I decisions still open

| Id | Question | Default used |
|---|---|---|
| Q-I1 | JobRunr version and Boot 4.2 / Java 25 support (T-22) | Assumed to pass; fallback `db-scheduler` |
| Q-I2 | Exact Sunsky endpoint names for J6 and `getOrderList` in the audit | Written "per the audit" |
| Q-I3 | Whether the Sunsky nightly batch time is 04:00 in `SUNSKY_TIMEZONE` and what offset that is | `[Open: S-14]` |
| Q-I4 | Whether FX comes from the RBI reference rate or a commercial API (`FX_PROVIDER_*`) | Provider-neutral adapter |
| Q-I5 | The supplier-list cut-off time (HK-07, 14:00 IST) | Configurable; Owner and operator to confirm |


---

# 12. Part J — Security and reliability

Sources: Plan §20.1–§20.7, §22.7–§22.9, §A3–§A4 (SLOs, tiers), D-05, D-46, REQ-35..38, REQ-45, REQ-46. Coverage limit: §22.1–§22.6 and §22.10 were not read in full (section 1.3). Where a number below is the Plan's it says so; the rest is `[Proposal]`.

## J.1 Trust boundaries

| Boundary | Who is outside | What crosses | Control |
|---|---|---|---|
| Internet → Cloudflare → storefront and API | Shoppers, bots, attackers | HTTPS requests | WAF managed rules, edge rate limits, Turnstile, TLS 1.2+, HSTS. Verified bots such as Googlebot are allowed |
| Browser → API | Shopper's browser | Cookie, `Idempotency-Key`, CSRF header | CORS to two origins, CSRF header, rate limits (H.9), validation |
| Storefront server → API | The Next.js server | Server-to-server GETs and cookie-forwarded calls | `X-Lux-Server` header on the few endpoints that need it (H.13); no secret ever reaches a browser |
| Staff browser → admin | Staff | `admin.luxtronics.in`, `/admin/api/v1` | Cloudflare Access, then app login with TOTP (J.2), per-endpoint permission, audit |
| API/worker → providers | Sunsky, Razorpay, Shiprocket, MSG91, SES, object storage, FX | Outbound HTTPS to **fixed base URLs** | SSRF rule (J.4), timeouts, circuit breakers (J.11), secrets from Secrets Manager |
| Providers → webhooks | Razorpay, Shiprocket, MSG91, Sunsky (unsigned) | Inbound POSTs | Signature or token, raw-body check, inbox table (H.4) |
| Backend → storefront | Our backend | `POST /api/revalidate` | HMAC with a 5-minute timestamp (H.6) |
| Database | Everyone | SQL | No public endpoint, TLS, three roles (`lux_migrator`, `lux_app`, `lux_readonly`; C.8), break-glass access only (J.2) |

## J.2 Staff access `[Decision]` (Plan §20.2, REQ-45)

- **Two locks.** (1) Cloudflare Access (Google Workspace or one-time PIN) in front of `admin.luxtronics.in` and `/admin/api/*`. (2) App login with **TOTP**: secrets encrypted with a KMS key (`FIELD_ENCRYPTION_KMS_KEY_ARN`), and 10 one-time recovery codes stored hashed.
- **Session.** Server-side row (Spring Session JDBC), so it is revocable. 8 hours absolute, 30 minutes idle. A sign-in from a new device emails the staff member. Cookie attributes are in H.13.
- **Cloudflare Access assertion.** The API verifies the Access JWT (`CF_ACCESS_*` team domain and audience) on every admin request. A request that reaches the origin without a valid assertion is refused, so bypassing the edge gets nothing `[Proposal]` (`AdminHostOnlyTest`, `AccessAssertionRequiredTest`).
- **Least privilege.** Roles map to permissions (Plan §18.2; names `[Open]`, Q-H3). The `/admin/api/v1/me` endpoint tells the UI what to show; the server decides. `RoleMatrixTest` (REQ-32) asserts every endpoint against every role.
- **Audit.** Every state change writes `admin.audit_log` (actor, action, entity, before/after JSON, IP, request id) in the **same transaction** as the change, so a change without an audit row cannot commit (REQ-45 `AuditLogTest`). The table is append-only: the application role has `INSERT` only on it, no `UPDATE` or `DELETE`.
- **Brute force.** 10 failed TOTP attempts an hour lock the account; the lock is itself audited.
- **Offboarding.** A checklist removes Access, app, AWS, Vercel, GitHub, Razorpay, Shiprocket and Sunsky access within 24 h. Quarterly access review (Plan §20.2).
- **Production database access is break-glass:** AWS Systems Manager Session Manager, no bastion host, no public endpoint, read-only by default, every session logged (Plan §20.2).

## J.3 Customer identity at Launch `[Decision]` (Plan §20.1, D-41, REQ-24)

Guest checkout and OTP lookup only: no passwords, no accounts.

| Control | Rule |
|---|---|
| OTP | 6 digits, single use, **5-minute lifetime and 5 tries** (X-06 resolves the Plan's 10-minute wording in §26.2), **3 sends per 15 minutes** per contact and per IP (the 4th is refused, REQ-24). Stored as a salted hash with a pepper from Secrets Manager; compared in constant time |
| No enumeration | The send call returns the same `202` for a correct or incorrect order-or-request reference. The lookup read returns the same state for "not yours" and "does not exist" |
| Lookup session | HttpOnly cookie, server-side row bound to **one contact and the one verified order or request**; 30 minutes. It cannot read another order (`OrderLookupIdorTest`) |
| SMS abuse | Turnstile on every send and mandatory after the 2nd; per-IP and per-contact limits; a daily SMS cap per sender id that raises an alert before the provider bill does `[Proposal]` |
| Contact hashes | `customer.consent` and logs use `contact_hash`; raw phone or email lives only where it is needed to deliver (orders, notifications) and is masked in the console (J.7) |
| Fresh OTP | A privacy request needs an OTP verified in the last 10 minutes `[Proposal]` |
| Accounts | `SESSION` cookie, passwords, Google sign-in: **Growth (LUX-086)**. Not built |

## J.4 Application security baseline `[Decision]` (Plan §20.3)

| Area | Control, as it applies to the backend |
|---|---|
| Standard | OWASP ASVS Level 2 as the checklist; OWASP Top 10 mapped to tests (K.10) |
| Payments | Razorpay hosted checkout: PCI DSS **SAQ-A** scope. **No card data is stored or logged.** Webhook and verify signatures are checked in constant time (J.9) |
| Transport | TLS 1.2+ everywhere; HSTS; TLS between services; the database has no public endpoint |
| Response headers (API) | `X-Content-Type-Options: nosniff`, `Cache-Control` per H.12, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'` on JSON, `Referrer-Policy: no-referrer`. The **storefront's** CSP and its nonce conflict (X-23) are in the frontend blueprint |
| Input | Bean Validation on every request record; strict JSON (`FAIL_ON_UNKNOWN_PROPERTIES`); allow-listed filters; max body size 1 MB (webhooks 16 KB, uploads by pre-signed URL only) |
| Output | Supplier HTML passes the **OWASP Java HTML Sanitizer** allow-list policy before it is stored or served (E.3); the API never returns raw supplier HTML |
| Uploads | Return photos go to a private bucket by pre-signed `PUT` (P-RET-1); on submit they are checked by **magic number and size** and re-encoded; EXIF stripped |
| SSRF | The server never fetches a URL a user supplied. imgproxy reads only from the media bucket (`IMGPROXY_ALLOWED_SOURCES`). The Sunsky client calls only the configured base URL; image ZIP URLs come from Sunsky responses and are checked against Sunsky's host list before download `[Proposal]` |
| Abuse | Cloudflare WAF, Bucket4j limits (H.9), Turnstile (J.3) |
| Secrets | AWS Secrets Manager for the backend, rotated on a schedule; GitHub Actions to AWS by OIDC with no long-lived keys; Vercel holds only public values and `REVALIDATE_HMAC_SECRET`; **gitleaks** in pre-commit and CI (AGENTS.md rule 3) |
| Dependencies | Dependabot or Renovate; OWASP Dependency-Check or Trivy, `npm audit`; Trivy on images; the build fails on high or critical findings |
| Static analysis | Semgrep CE rules, SpotBugs with FindSecBugs. The quality plugins are not wired yet (LUX-017, T-22; `backend/pom.xml` says so) |
| Data at rest | RDS and backups encrypted with KMS; object storage encrypted; **field-level encryption** for TOTP secrets (KMS envelope) and, at Growth, bank details for COD refunds |
| Testing | OWASP ZAP baseline against staging in CI; external penetration test before launch and yearly by a CERT-In-empanelled auditor `[Recommended]`; `security.txt` and a disclosure page |

## J.5 Sunsky credentials `[Decision]` (Plan §20.4, REQ-01)

1. **Rotate first** (LUX-010): the key and secret were shared in a chat and are treated as exposed.
2. Stored **only** in AWS Secrets Manager as `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`. IAM allows the `worker` role and the `api` role (for P0 live checks only) to read them. Never in frontend code, browser requests, Vercel, GitHub (code, issues, Actions logs) or a committed `.env`.
3. The gateway **signs in memory**. `supplier.api_call_log` stores parameter names, a fingerprint of values and response metadata, **never** the key, secret or signature.
4. A gitleaks rule matches `SUNSKY_API_(KEY|SECRET)\s*[=:]`; a match blocks the commit.
5. If Sunsky supports IP allow-listing, register the NAT gateway's Elastic IP `[Open: S-xx]`.
6. `SUNSKY_CREATE_ORDER_ENABLED` is absent from the Launch build's configuration classes (X-24). A config check in the pipeline fails if it is set to a true value anywhere in production configuration.

## J.6 Logging and masking `[Decision]` (Plan §20.3, §22.9) with `[Proposal]` mechanics

- **Format.** Structured JSON with `requestId`, `traceId`, `principalType`, `route`, `status`, `durationMs`. No personal data beyond internal ids.
- **Mask filter.** A logging filter removes any field or query key named `key`, `secret`, `signature`, `password`, `otp`, `token`, `authorization`, `cookie`, `apikey`, and masks phone numbers and emails (`98******21`, `a***@d***.com`). The path segment after `/webhooks/sunsky/` is masked. A JSON serialiser mix-in marks DTO fields `@Sensitive` so they are masked even when an object is logged by accident.
- **Never logged:** request or response bodies of payment calls, raw supplier payloads, card data, OTP codes, TOTP codes, Razorpay signatures, the Sunsky signature, pre-signed URLs.
- **Errors.** Exceptions are logged with the request id and a stack trace in the log only; the response is `INTERNAL_ERROR` with the request id (H.7). Sentry gets scrubbed events.
- **Retention.** CloudWatch Logs in ap-south-1: 180 days hot and 1 year in S3 (Plan §22.9; CERT-In needs 180 days in India, DPDP wants access logs for at least 1 year). Vercel logs reach the same sink through a Log Drain (Plan §20.6).
- **Clock sync.** Servers sync to Amazon Time Sync, with the traceability to NIC/NPL documented, or to the NPL/NIC NTP servers (Plan §20.6).
- Tests: `SecretNeverLoggedTest` (REQ-01), `NoSecretInLogsTest` (ArchUnit plus a run that logs every DTO), `LogMaskingTest`, `WebhookTokenMaskedTest`.

## J.7 Personal-data handling in the console `[Proposal]`

| Data | Default view | Unmasked view | Audit |
|---|---|---|---|
| Phone, email | Masked | `customer.view_unmasked` permission | Each unmasked read writes an audit row |
| Address | City and pincode only | Same permission, in the order screen when packing | Yes |
| GSTIN | Shown (business data) | — | — |
| Payment | Razorpay ids and last4 if Razorpay returns it; never PAN | — | — |
| Staff | Name and role | Email visible to the Owner only | Yes |

Exports (CSV, XLSX) are generated from `rm_*` views with the same masking; an unmasked export needs a separate permission and is audited (AD-13).

## J.8 Privacy: DPDP Act 2023 and Rules 2025 `[Verify with counsel]` (Plan §20.5)

The Rules phase in over 18 months, with most duties from about **May 2027**. The store builds to the full standard from the start.

| Duty | What the backend does |
|---|---|
| Notice | Itemised notice text with a **version** returned by the content API and stored with each consent |
| Consent | Order fulfilment relies on legitimate use. Marketing needs separate opt-in per channel, never pre-ticked. One-click withdrawal. `customer.consent(contact_hash, channel, purpose, granted, notice_version, source, at)` is append-only |
| Children | Self-declaration of age 18+ at checkout, stored as a consent purpose |
| Rights | Access, correction, erasure, nomination, grievance through `customer.data_request` with a deadline timer (HK-14). **Aim to answer within 7 days** |
| Erasure design `[Proposal]` | Personal fields on `customer` and notification rows are **anonymised** (replaced with a placeholder and a tombstone hash); order, tax and invoice rows are **kept for the legal period** (Plan §19.7) with the buyer's name and address minimised to what law requires; consent history is kept as proof. `ErasureRequested` fans out to notification, order and reporting; a listener for each is idempotent |
| Breach | Notify affected customers and the Board without delay; send the Board a detailed report within 72 hours; templates in the incident runbook (Plan §30) |
| Retention | Erase when the purpose ends; legal-period retention for tax and orders; the inactivity purge exists but is **off** (Plan §20.5) |
| Processors | DPAs with Razorpay, Shiprocket, MSG91, WhatsApp BSP, AWS, Cloudflare, Vercel, Sentry, Google. **AI enrichment sends product data only, never personal data** (Growth) |
| Location | Primary data in AWS Mumbai (ap-south-1). Transfers abroad (Sentry, GA4, Vercel logs) are minimal and scrubbed |
| Cookies | Cookies required to run the store are set without asking. Analytics and marketing tags load only after opt-in (Consent Mode v2, everything denied by default); the backend records consent |
| Grievance | A Grievance Officer named on `/grievance`; `customer.grievance` timers: acknowledge in 48 h, resolve in one month (REQ-33) |

## J.9 Payments and money safety `[Decision]` (Plan §19, REQ-19, REQ-20)

- **Amounts come from the server.** The checkout total is recomputed from stored prices at `place-order`. The client never sends an amount. `razorpay.order.amount` equals `checkout.session.totals.total` in paise, asserted in `PlaceOrderIdempotencyTest`.
- **Signatures.** `verify` and WH-01 compare HMACs in constant time. A bad signature changes nothing and returns 4xx. A replayed signed payload is a no-op through the inbox unique key.
- **Webhook is the source of truth.** `verify` can only move an order to `PROCESSING`; `PaymentCaptured` from the webhook (or HK-03) makes it `PAID`.
- **Quote integrity.** A payment against an expired or changed quote is **refunded**, not fulfilled (REQ-20 `ExpiredQuotePaymentRefundTest`). Payment is never taken for an import line before the customer accepted a fresh quote (D-39, AGENTS.md conduct).
- **Refunds.** Created with an idempotency key; approval permission; amounts capped by the captured amount in the same transaction; ledger rows are append-only.
- **Reconcile.** HK-03 every 15 minutes; HK-18 settlements daily.
- **Fraud and chargebacks (REQ-25, Plan §19.2a).** Velocity and review triggers per rule; held orders show the shopper a generic message; an evidence pack per order (AD-08).
- **Supplier funding** (C-38, P-24, LUX-082): the route is approved in writing by the Owner and the CA before the first top-up; the reference and FX rate are stored; no code moves money to a supplier.

## J.10 Abuse and fraud summary `[Decision]` (Plan §20.7)

Launch rules are Plan §19.2a (velocity, review triggers, chargebacks, quote abuse). Card-testing defence: Razorpay's risk engine, Turnstile, and limits on payment attempts per session (RL-PAY). Account-takeover defence is Growth. COD risk scoring is Growth. Coupon limits are Growth. Reviews (Growth, LUX-068) follow BIS IS 19000:2022 and need verified purchases.

## J.11 Resilience patterns for outbound calls `[Proposal]`

Every outbound adapter sets **explicit timeouts**, uses a **circuit breaker**, and never holds a database transaction open across the call (A.7).

| Provider | Client | Connect / read timeout | Retries | Breaker | When open |
|---|---|---|---|---|---|
| Sunsky | `SunskyGateway` only (D.1–D.4) | 3 s / 30 s (list calls are slow; measured in T-01) | Per D.4 taxonomy; `createOrder` is never retried and does not exist at Launch | Own breaker in the gateway (D.4) | Lanes P1–P4 pause; P0 live checks fall back to mirror and rules; import requests wait without a payment link (REQ-46) |
| Razorpay | `RazorpayClient` (RestClient) | 3 s / 10 s | Reads: 2 retries. **Create order: no blind retry**; the idempotent session returns the same Razorpay order id | Resilience4j-style breaker `[Proposal]` | `place-order` returns `UPSTREAM_UNAVAILABLE` (503, `Retry-After`); no order is lost |
| Shiprocket | `ShiprocketClient` | 3 s / 10 s | Reads and booking with a stored client reference | Breaker | Orders stay `PACKED`; HK-17 retries; console shows the reason |
| MSG91 | `Msg91Adapter` | 2 s / 5 s | 2 retries; then a second channel where consent allows (email) | Breaker | OTP send returns `UPSTREAM_UNAVAILABLE`; the shopper can retry |
| AWS SES | `SesAdapter` | 2 s / 10 s | 3 retries | Breaker | Email queued |
| Object storage (S3 or R2) | AWS SDK | 3 s / 30 s | SDK retries | Breaker | Image jobs back off; no shopper-facing effect while derivatives exist |
| FX provider | `FxClient` | 3 s / 10 s | J14 retries over 3 h | — | Yesterday's rate is kept and aged (I.2) |
| Storefront revalidate | `RevalidateClient` | 2 s / 5 s | HK-01 back-off | — | Queue grows; alert at age > 2 min |

A shared helper sets the same defaults so no adapter ships without a timeout (`NoUnboundedHttpClientTest`, ArchUnit: every `RestClient`/`HttpClient` construction goes through `OutboundClients`).

## J.12 Failure behaviour by dependency `[Decision]` with `[Proposal]` detail

| Failure | What shoppers see | What the system does | Recovery |
|---|---|---|---|
| **Sunsky down or throttling** (REQ-46) | Stocked items sell normally. Import items show their last price as indicative; requests are accepted and wait | Sync pauses; P0 live checks fall back to mirror; no payment link is issued without a fresh quote; quote jobs retry | Resume from the checkpoint. A console banner shows the lag |
| **Razorpay down** | "Payment is unavailable, try again shortly" | `place-order` returns 503; no order row without a Razorpay order; HK-03 reconciles stragglers | Automatic |
| **Webhook missed** | Order stays "processing" for at most 15 min | HK-03 polls Razorpay for payments of the last 24 h | Automatic |
| **Duplicate or out-of-order webhook** | None | Inbox unique key; handlers use compare-and-set; a `captured` after `refunded` is flagged, not applied | None needed |
| **Shiprocket down** | Order shows "being prepared" | HK-17 retries; NDR actions queue | Automatic |
| **MSG91 down** | "We couldn't send the code" | Retry; email fallback for notifications (not OTP unless the contact is an email) | Automatic |
| **Database restart or failover** | Short errors, then recovery | The pool reconnects; JobRunr resumes; in-flight transactions roll back; idempotency keys make retries safe | Single-AZ restart is **minutes**; the Launch SLO is 99.5 % (D-46) |
| **Database lost** | Maintenance page | Checkout is switched off by flag; restore from PITR: **RPO 5 min, RTO 4 h** (REQ-37) | Timed restore drill before launch |
| **Search degraded** | Slower search | Falls back to a simpler query (prefix + trigram) `[Proposal]`; browse by category is unaffected | Reindex (HK-05) |
| **Storefront down** | Edge serves cached pages | Backend revalidation queue grows; checkout disabled by flag if the whole site is down | Automatic |
| **Region lost** | Maintenance | Rebuild in ap-south-2 from IaC and replicated backups, target 24 h; Cloudflare and Vercel serve cached pages with checkout off | DR runbook (Plan §22.8) |
| **Worker crash mid-batch** | None | JobRunr re-queues; checkpoints resume; units are idempotent | Automatic |
| **Duplicate submit** | Same result | Idempotency (H.8) | None |
| **Clock skew** | Possible OTP or HMAC errors | NTP sync (J.6); the HMAC window allows ±5 min | Alert on skew |

**Kill switches** (Plan §22.7), stored in `admin.feature_flag` with a 30-second cache and set from environment configuration at Launch (an admin editor with audit is Growth, LUX-090): `sunsky.sync.enabled`, `sunsky.lane.{p0..p4}.enabled`, `import.requests.enabled`, `catalog.publication.frozen`, `catalog.stage`, `media.fetch.enabled`, `checkout.enabled`, `storefront.import_on_order.visible`. `sunsky.orders.enabled` exists only in Growth and is **absent from the Launch build**.

## J.13 SLOs, backups and recovery `[Decision]` (Plan §3.4, D-05, D-46, §22.8)

| Objective | Launch value | Source |
|---|---|---|
| Availability (storefront and API) | **99.5 % a month** (about 3.6 h of downtime), single-AZ. Growth with Multi-AZ: 99.9 % | D-46; Multi-AZ is Owner item C-42 |
| RPO / RTO | **5 min / 4 h**, shown by a timed restore drill before launch (LUX-061) | REQ-37 |
| Search | p95 ≤ 100 ms on the benchmark set; relevance set passes | REQ-10 |
| Price propagation (internal) | First request 60 s after commit; listings within 2 min | REQ-12 `[Assumption]` until LUX-040 |
| Delta freshness | Reported daily; targets set after a pilot baseline (T-18); no pre-set "95 % within 2 h" | Plan §A3 |

| Asset | Backup | Retention | Target |
|---|---|---|---|
| PostgreSQL | RDS automated backups and PITR; daily snapshots. The copy to ap-south-2 starts at Growth | 14 days PITR, 35 days snapshots | RPO 5 min, RTO 4 h |
| Critical schemas (`sales`, `payment`, `tax`, `customer`, `admin`) | Monthly `pg_dump` to S3 with Object Lock | 1 year (longer for tax) | Ransomware defence |
| Image originals | Weekly `rclone` to Glacier Deep Archive (if on R2), or S3 versioning and replication | Indefinite | 24–48 h |
| Invoices, compliance documents | Versioned bucket with Object Lock | 8 years | — |
| Infrastructure | OpenTofu in Git | — | Rebuild an environment in under 4 h |

A restore drill happens once before launch and every quarter after, timed, recorded in `docs/operations/dr-drills.md`.

## J.14 Monitoring and alerts `[Decision]` (Plan §22.9)

Metrics through Micrometer to CloudWatch at Launch (OpenTelemetry tracing is Growth, LUX-090; the code uses the vendor-neutral API from the start). Sentry for errors, scrubbed. External uptime checks every minute from two regions on `/`, a PDP, `/api/v1/health` and checkout start, plus a public status page.

| Alert (Plan §22.9) | Condition | Severity |
|---|---|---|
| Site or API down | Uptime fails twice from 2 regions | **P1** (phone call) |
| API 5xx | > 2 % for 5 min | **P1** |
| Payment success | < 80 % over 30 min, or 15 points below baseline | **P1** |
| Razorpay webhook backlog | > 10 unprocessed for 10 min | **P1** |
| Sunsky authentication or signature error | Any | **P1** |
| Backup failed | Any | **P1** |
| Delta sync lag | Cursor > 2 h behind | P2 |
| Sunsky throttle rate | > 10 % of calls in 1 h | P2 |
| Blast-radius guard tripped | Any | P2 |
| Search index lag | > 10 min | P2 |
| Import requests waiting for review | Older than 4 business hours | P2 (business) |
| Supplier list not recorded | Open at 18:00 IST on an operating day | P2 (business) |
| VIP 180-day spend projected below US$2,000; Sunsky balance below threshold | Daily or hourly check | P2 (business) |
| Database CPU > 80 % for 15 min or storage < 20 % free | — | P2 |
| Image fetch failures | > 5 % in 1 h | P3 |
| Certificate or document expiry | 30 days | P3 |

Backend-specific additions `[Proposal]`: revalidation queue age > 2 min (P2), partition headroom < 3 days (P1), dead letters older than 14 days (P3), job lag per job (P2), idempotency-table size (P3), a second recorded Sunsky order for the same lines (warning on the console, REQ-27).

## J.15 Deployment safety `[Proposal]` (Plan §22.4–§22.6 partly read)

- **Expand and contract migrations only** (AGENTS.md rule 8): add nullable column or table → deploy code that writes both → backfill (a JobRunr job) → switch reads → remove the old column in a later release. A migration that locks a hot table for more than a second needs an ADR.
- Flyway runs as `lux_migrator` before the new tasks take traffic; the application connects as `lux_app` with no DDL rights. `MigrationsApplyCleanTest` runs on an empty database; `MigrationForwardCompatTest` runs the previous release's tests against the new schema.
- Rolling deploy of `api` tasks behind health checks (`/api/v1/health` readiness checks the database and the migration version). `worker` shuts down gracefully: it stops taking jobs, lets the current unit finish (≤ 60 s), and relies on checkpoints for the rest.
- A **Dockerfile does not exist yet** (X-12). It is a LUX-017/LUX-022 deliverable: multi-stage, non-root, read-only filesystem, no secrets in layers, a Trivy scan in CI.
- Rollback: the previous image plus expand-only migrations means a code rollback never needs a schema rollback.

## J.16 Part J decisions still open

| Id | Question | Default used |
|---|---|---|
| Q-J1 | Whether Sunsky supports IP allow-listing (S-xx) | Not assumed |
| Q-J2 | Multi-AZ at Launch (C-42) | Single-AZ with PITR; SLO 99.5 % |
| Q-J3 | Insurance and fraud rule set (C-39, C-41) | Rules as in Plan §19.2a |
| Q-J4 | The exact CSP and nonce approach on the storefront (X-23) | Frontend blueprint §F |
| Q-J5 | Whether R2 or S3 stores originals and invoices (affects the backup row) | Both are supported by `MEDIA_STORAGE_PROVIDER` |

---

# 13. Part K — Testing

Plan §24.1–§24.6, AGENTS.md rules 4, 5, 12, and the REQ table. **This blueprint ran no tests.** The backend has one test today, `ModularityTests` (`ApplicationModules.verify()`); everything else here is `NEW`.

## K.1 Layers and tools `[Decision]` (Plan §24.2) with `[Proposal]` choices

| Layer | What it proves | Tooling | When it runs |
|---|---|---|---|
| Unit | Money, tax, pricing, ETA, state machines, parsers, signing: pure Java, no Spring, no I/O | JUnit 5, AssertJ; jqwik for property tests on rounding and the formula `[Proposal]` | Every commit |
| Slice and repository | SQL against a real PostgreSQL 18, constraints, Flyway | Testcontainers PostgreSQL 18, Spring Data JDBC slices | Every PR |
| Module integration | A use case through the facade, events, listeners, jobs | `@ApplicationModuleTest` and Modulith's `Scenario` API, Testcontainers | Every PR |
| API contract | Status codes, problem codes, headers, auth matrix, OpenAPI diff | MockMvc or RestAssured over a Testcontainers context; `oasdiff` | Every PR |
| Provider contract | Our adapters against recorded, sanitised provider behaviour | **WireMock only** | Every PR |
| Architecture | Module boundaries and absent code | `ApplicationModules.verify()`, ArchUnit | Every PR |
| Fault injection | Behaviour under provider faults and kills | WireMock fault stubs, Testcontainers Toxiproxy `[Proposal]`, scripted kills | Every PR (fast set), nightly (full set) |
| Load | Throughput and p95 | k6 against staging | Before gates G5, G6 |
| Security | Known web flaws, secrets, dependencies | OWASP ZAP baseline, gitleaks, Trivy, Dependency-Check, Semgrep, SpotBugs+FindSecBugs | Every PR / nightly |
| E2E | The whole stack including the storefront | Playwright (frontend blueprint §G) | Staging, before each gate |

**Rules.** Tests first for money, tax, signing, publishing and permissions (AGENTS.md rule 5). Tests carry the REQ names of the ticket (rule 15). No test calls a real provider (rule 4); `OutboundNetworkGuard` fails any test that opens a socket to a host other than localhost or the Testcontainers network. Test data is synthetic (rule 12).

## K.2 Architecture tests `[Decision]` (Plan §24.2, REQ-28) with `[Proposal]` names

| Test | Asserts |
|---|---|
| `ModularityTests` **EXISTS** | `ApplicationModules.verify()` passes: no cycles, no access to another module's internals |
| `AreaBoundaryTest` | An area's `store` and `domain` packages are not used outside the area; only a module root facade and `shared.events.<module>` cross modules; no area reads another area's tables (SQL strings checked against schema ownership) |
| `NoLiveCreateOrderTest` (REQ-28) | No class in `src/main` of any module references `createOrder`, `CreateOrderRequest`, or a `supplier.order` connector; the built jar contains none of those names; no bean property enables it. The connector exists **only under `src/test`** until LUX-084 |
| `NoSecretInLogsTest` | No `Logger` call or `toString` includes a field annotated `@Secret` or named by the mask list; DTOs with `@Sensitive` mask |
| `NoHttpInTransactionTest` | A method annotated `@Transactional` (or in a class that is) does not call an outbound client (`OutboundClients`, gateway, Razorpay, Shiprocket, MSG91) |
| `NoUnboundedHttpClientTest` | Every HTTP client is created through `OutboundClients` with timeouts |
| `ApiOnlyControllersTest` | `@RestController` classes are `@Profile("api")`; `@Job` classes are `@Profile("worker")` |
| `AdminRoutesOnlyOnAdminHostTest` (REQ-45) | Every `/admin/api/**` mapping has a permission annotation; the host rule is in the filter chain |
| `ListenerIdempotencyTest` | Each listener, given the same event twice, produces one effect |
| `NoGrowthCodeAtLaunchTest` | Classes for Growth items (enrichment, coupons, accounts, COD) are not wired in the Launch configuration |
| `FlywayOnlySchemaChangesTest` | No `schema.sql`, no `spring.jpa.hibernate.ddl-auto`, no DDL statements in Java |
| `GeneratedFilesUntouchedTest` | `packages/api-client/src/schema.d.ts` matches a regenerate-and-diff run (CI, with the frontend) |

## K.3 Unit tests, tests-first areas `[Decision]` (Plan §24.6)

| Area | Tests | REQ |
|---|---|---|
| Signing | `SigningGoldenTest` (golden MD5 from the audit's worked example, with synthetic keys), `ErrorTaxonomyTest` (empty message, HTML envelope, JSON error, throttling), `SafeZipReaderTest` (zip-slip, bomb, absolute paths, symlinks, too many entries) | REQ-02 |
| Pricing | `PricingFixturesTest` (fixtures A–D from F.4, both IGST cases), `AllowanceRequiredTest`, `ContributionFloorTest`, `RoundingPropertyTest` (price points always end in 9, never below landed cost), `FxBufferTest` | REQ-14, REQ-15 |
| Tax | `GstSplitTest` (CGST/SGST vs IGST by place of supply), `InvoiceNumberingTest` (gap-free under 100 parallel orders, Testcontainers), `CreditNoteReferenceTest` | REQ-21 |
| ETA | `EtaRangeTest` across pincodes, `EtaRangeNeverSingleDateTest`, `SeasonalClosureStretchTest` | REQ-16, REQ-11 |
| State machines | `OrderLineTransitionsTest` (every allowed and every forbidden edge), `SupplierOrderTransitionsTest`, `ImportRequestTransitionsTest`, `ReturnTransitionsTest` | REQ-18, REQ-27, REQ-31 |
| Publishing | `ComplianceGateTest` (every class, every document state), `PublishPreviewTest`, `BlastRadiusTest`, `IndexabilityRulesTest` | REQ-07, REQ-08, REQ-13 |
| Sanitiser | `ContentSanitiserTest` over an XSS corpus, `DescriptionScoreTest` | REQ-53 |
| Gateway | `GatewayLaneTest` (1 call / 1.5 s, 1 in flight, P0 never starved), `ThrottleBackoffTest`, `AdaptiveIntervalRecoveryTest` | REQ-03 |

## K.4 Integration tests with Testcontainers `[Decision]`

- **PostgreSQL 18** container shared per test JVM; Flyway applies all migrations to an empty database (`MigrationsApplyCleanTest`, REQ-50) and to the previous release's schema (`MigrationForwardCompatTest`).
- **Constraint tests** for every correctness-carrying constraint in C.5: unique keys on `request_no`, `razorpay_order_id`, `webhook_inbox.event_id`, `idempotency_key`; the immutable-invoice trigger; the append-only audit table (UPDATE denied to `lux_app`).
- **Concurrency tests** (C.9): `NoOversellConcurrencyTest` (REQ-26; N threads, one unit of stock), `InvoiceNumberingTest`, `ConcurrentSameKeyTest` (H.8), `MergeConcurrentRewriteTest` for the mirror merge.
- **Flow tests** that run a use case end to end through facades with WireMock providers: `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest`, `PlaceOrderIdempotencyTest`, `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest`, `OtpRulesTest`, `OrderLookupIdorTest`, `CartRepriceTest`, `SupplierListTest`, `DuplicateRecordGuardTest`, `ReceivingProcedureTest`, `VipSpendAlertTest`, `ReportReconcileTest`, `ConsentRespectedTest`, `DataRequestTimerTest`, `GrievanceTimerTest`, `AuditLogTest`, `AdminHostOnlyTest`.
- **Sync tests** against WireMock Sunsky: `MergeIdempotentTest`, `OverlapRescanTest`, `BackfillResumeTest` (kill mid-partition), `ReconcileReportTest`, `PriceHashRepriceTest`, `IndicativePriceLabelTest`.

## K.5 Provider contract tests `[Decision]` (Plan §24.2, AGENTS.md rule 4)

- **Where.** `backend/app/src/test/resources/wiremock/{sunsky,razorpay,shiprocket,msg91}` (**EXIST**, empty) and `backend/sunsky-client/src/test/resources/fixtures/` (**EXISTS**, empty).
- **Sunsky.** Sanitised, synthetic recordings of: list page, detail, category tree, picture change list, ZIP download (valid, corrupt, unsafe), `getPricesAndFreights`, `getBalance`, bill list, `getOrderList`/`getOrderDetails`, and the error shapes (empty message, HTML envelope, throttle, auth failure, status 3/-1 behaviour). **A `createOrder` stub exists in test resources only** so the Growth connector can be tested later; no main code references it (K.2).
- **Razorpay.** Order create, payment captured/failed webhooks, refund create/processed, payment-link events, signature vectors from Razorpay's documentation (synthetic keys).
- **Shiprocket and MSG91.** Booking, tracking, NDR, delivery reports, DLT template send.
- **Fixture hygiene.** `FixtureHygieneTest` scans every fixture for real-looking phone numbers, emails, names, GSTINs and anything matching a secret pattern, and fails the build (AGENTS.md rules 3 and 12). Recording tools redact before writing (a `Sanitiser` that replaces customer, order and bill fields with synthetic values).
- **No live calls.** `OutboundNetworkGuard` denies non-local sockets in tests; local runs default to WireMock (`SUNSKY_BASE_URL` points to localhost under `local` and `test`).
- **Drift.** A weekly scheduled **read-only** check (staging, P4 lane, a handful of safe calls) compares live response shapes with fixtures and files a ticket on drift `[Proposal]`. It never calls an order endpoint.

## K.6 API contract tests `[Proposal]`

- `OpenApiUpToDateTest`: regenerate and diff with the committed document. `OpenApiBreakingChangeTest`: `oasdiff` against `main`.
- **Auth matrix** (`AuthMatrixTest`): for every operation × principal (anonymous, guest cookie, lookup session, staff with each role, webhook signature) assert the expected 2xx/401/403/404.
- **Problem codes** (`ProblemCodesTest`): every `code` in H.7 is produced by at least one test and documented in OpenAPI; nothing else leaves the API.
- **Idempotency** (H.8), **rate limit** (`RateLimitHeadersTest`, `OtpRateLimitTest`), **CORS** (`CorsMatrixTest`: allowed and refused origins, credentials, admin origin only for admin), **caching** (`CacheHeadersTest`: public vs private, ETag 304), **no enumeration** (`NoEnumerationTest`: identical responses for missing and foreign orders).
- **Money format** (`MoneyJsonTest`): paise integers, `display` with `en-IN` grouping, never a float.
- **Admin masking** (`PiiMaskingTest`).

## K.7 Job and event tests `[Proposal]`

- JobRunr in test mode with a Testcontainers database; `JobIdempotencyTest` runs each job twice and compares state; `JobCheckpointKillTest` kills J2 and J7 mid-unit and resumes; `ShedLockSingletonTest` starts two workers and asserts one runs; `LaneBudgetTest`; `DeadLetterReplayTest`.
- Events: `EventPublishedWithStateTest` (the event row and the state change commit together), `IncompleteEventResubmitTest` (kill after commit, before delivery), `ListenerIdempotencyTest`.

## K.8 Load and resilience (REQ-36) `[Proposal]` numbers

The Launch load target is in Plan §23 (not read for this blueprint: `[Open]`). Placeholders until the Owner's target is confirmed:

| Scenario | Load | Pass |
|---|---|---|
| Browse mix (SF-01..05, 30..32) | 50 requests/s for 10 min | p95 ≤ 300 ms API-side; error rate < 0.5 % |
| Search | 20 requests/s | p95 ≤ 100 ms query time (REQ-10) |
| Place order and pay | 5 orders/s for 5 min | no duplicate orders, no lost webhook, p95 ≤ 800 ms |
| FX change over 3,000 seeded products (REQ-12) | one event | all repriced and dispatched within the §27.3 budget; a second run changes nothing |
| Sunsky fault injection (REQ-36, REQ-46) | 429s, 5xx, HTML envelope, slow, partial ZIP | `SunskyFaultInjectionTest`, `SunskyOutageTest`: store keeps serving; no payment link without a fresh quote |
| Database restart | restart during checkout | no duplicate orders; idempotent retry succeeds |

## K.9 Fault-injection list `[Proposal]`

`DuplicateWebhookTest`, `OutOfOrderWebhookTest`, `WebhookSignatureTamperTest`, `ProviderTimeoutTest` (each provider), `ProviderMalformedBodyTest`, `WorkerKilledMidBatchTest`, `DbConnectionDropTest`, `ClockSkewHmacTest`, `DiskFullOnImageStoreTest`, `StorefrontRevalidateDownTest`, `QuotaExhaustedTest` (daily budget), `ClampedPaginationTest`.

## K.10 Security tests `[Decision]` (Plan §20.3, REQ-35)

- OWASP ZAP baseline against staging in CI; OWASP Top 10 mapped to named tests (injection → `SqlInjectionParamTest` over every filter; broken access control → `AuthMatrixTest`, `OrderLookupIdorTest`; SSRF → `NoUserSuppliedUrlFetchTest`; deserialisation → strict Jackson; logging → J.6 tests).
- `SafeZipReaderTest`, `ImageReencodeTest` (polyglot files), `ContentSanitiserTest`.
- gitleaks full-history scan (REQ-01), Trivy, Dependency-Check, `npm audit`.
- External penetration test before launch (scoped; REQ-35: no high or critical finding open).

## K.11 Test data `[Decision]` (AGENTS.md rule 12)

- **Synthetic only.** Customers are `Test Buyer 001`, phones in a reserved test range, emails at `example.test`. Sunsky item numbers in fixtures are fabricated; product titles are fabricated and avoid third-party brand names unless a compatibility test needs a device name that is already in the taxonomy.
- **Builders** in `src/test` (`ProductBuilder`, `VariantBuilder`, `CartBuilder`) produce valid aggregates; each domain has an Object Mother with named fixtures that appear in the section 14 examples and in F.4 (the same ids and values, so docs and tests agree).
- **No dump of production**. Staging is seeded by a script from the same builders.

## K.12 CI gates `[Proposal]`

| Stage | Contents | Blocks |
|---|---|---|
| Pre-commit | gitleaks, formatter | the commit |
| PR (fast, ≈ 10 min) | build, unit, slice, architecture, API contract, WireMock provider tests, OpenAPI diff, Semgrep, SpotBugs | the merge |
| PR (full) | integration with Testcontainers, fault-injection fast set, migrations on empty and N-1 | the merge |
| Merge to `main` | build image, Trivy, deploy to staging, smoke tests, ZAP baseline | the release |
| Nightly | full fault injection, Dependency-Check, drift check, long concurrency runs | a ticket |
| Pre-gate | k6, the E2E suite, restore drill (quarterly) | the gate G5/G6 |

Coverage is measured with JaCoCo (`[Proposal]`: ≥ 90 % line coverage on `pricing.*.domain`, `tax.*.domain`, `commerce.order.domain`, `supplier.gateway`, and ≥ 70 % overall). Coverage is a floor, not evidence: the named REQ tests are the evidence. **A task is done when the test named in the REQ row passes and the evidence in Plan §32.3a exists.**

## K.13 Part K decisions still open

| Id | Question | Default used |
|---|---|---|
| Q-K1 | Launch load target (Plan §23) | Placeholders in K.8 |
| Q-K2 | Whether jqwik and Toxiproxy are accepted as dev dependencies | Proposed; each is test-scope only |
| Q-K3 | Quality-plugin set and thresholds (LUX-017) | Proposed in K.12 |
| Q-K4 | Whether the weekly read-only drift check against live Sunsky is acceptable under the account's call budget (S-xx) | Off until approved |


---

# 14. Shared architecture diagrams and contract examples

This section is identical in the frontend blueprint (section 10). The authoritative state machines are in Part G; the authoritative sync design is in Part D.

## Shared architecture diagrams

The nine diagrams below are identical in both blueprints. They show the **Launch tier**: no Valkey, no Meilisearch, no message broker (conflict X-07). Dashed arrows are Growth or Scale. Every label is evidence-tagged in the text beneath each diagram.

### Diagram 1: Overall system (Launch tier)

```mermaid
flowchart LR
    subgraph Browser
        B["Shopper browser"]
        S["Staff browser"]
    end
    subgraph Edge["Cloudflare edge"]
        CF["DNS, TLS, WAF, CDN, Turnstile, Access"]
    end
    subgraph Vercel["Storefront app (Next.js 16)"]
        PUB["Public routes (shop), checkout, track"]
        ADM["Route group (admin), host admin.luxtronics.in only"]
        PX["proxy.ts host rules"]
        REV["/api/revalidate (HMAC)"]
    end
    subgraph AWS["Backend (one jar, two roles)"]
        API["api role: /api/v1, /admin/api/v1, /webhooks"]
        WRK["worker role: JobRunr, ShedLock, listeners"]
        SG["SunskyGateway (1 call per 1.5 s)"]
        DB[("PostgreSQL 18, schemas per area")]
    end
    subgraph Storage
        R2[("R2 or S3 originals, PDFs")]
        IMG["imgproxy"]
    end
    subgraph Providers
        SUN["Sunsky Open API"]
        RZP["Razorpay"]
        SHP["Shiprocket"]
        MSG["MSG91 SMS and SES email"]
    end
    B --> CF --> PUB
    S --> CF --> PX --> ADM
    PUB -->|"server fetch, tagged cache"| API
    PUB -. "client islands: CORS with credentials, NEXT_PUBLIC_API_BASE_URL" .-> API
    ADM --> API
    API --> DB
    WRK --> DB
    WRK --> SG --> SUN
    API -->|"outbox event, then job"| WRK
    WRK -->|"batched tags every 2 s"| REV
    REV --> PUB
    WRK --> R2
    IMG --> R2
    B -->|"signed image URLs"| CF --> IMG
    RZP -->|"webhook HMAC"| API
    SHP -->|"webhook secret"| API
    SUN -. "unsigned hint, path token" .-> API
    API --> RZP
    WRK --> SHP
    WRK --> MSG
```

`[Confirmed]` against Plan §8.1/§8.2 for components and flows. `[Confirmed]` against Plan §26.1 (CORS for www and admin origins with credentials) and Appendix C (`API_BASE_URL` server to server, `NEXT_PUBLIC_API_BASE_URL` for cart and checkout islands). The guest and lookup cookies are set by the API on a parent domain `[Assumption]` (cookie domain is `[Open]`, frontend §A.7). `[Decision]` D-06/D-07: no Valkey, no Meilisearch at Launch.

### Diagram 2: Catalogue data flow (supplier mirror to published product)

```mermaid
flowchart TD
    SUN["Sunsky product search, 100 per page"] --> GW["SunskyGateway lanes P0..P4"]
    GW --> ST["supplier.product_staging (unlogged)"]
    ST -->|"MERGE with 4 field-group hashes"| MIR[("supplier.product mirror, raw_json kept")]
    MIR -->|"SupplierBatchApplied, up to 1000 itemNos"| GRP["catalog: group builder (groupItemNo)"]
    GRP --> NORM["Content pipeline: sanitise HTML, clean title, parse specs, normalise variant labels"]
    NORM --> DEV["Device normaliser: brands field and title phrases"]
    DEV --> MAP["Category mapping (approved by a person)"]
    MAP --> GATE["Compliance gate, then override, EXCLUDE, REQUIRE, REVIEW, quality score 60 or more, stage capacity"]
    GATE -->|"PUBLISHED"| PUBL[("catalog.publication and product, variant")]
    GATE -->|"PENDING_REVIEW, BLOCKED_COMPLIANCE, EXCLUDED"| Q["Admin review queues"]
    PUBL --> PR["pricing: variant_price (paise)"]
    PUBL --> IDX["search.document, PostgreSQL FTS and trigram"]
    PUBL --> MED["media: image queue"]
    PR -->|"PriceChanged"| TAG["Revalidation dispatcher"]
    PUBL -->|"ProductPublished, ProductUpdated"| TAG
    IDX --> TAG
    TAG -->|"POST /api/revalidate"| SF["Storefront cache by tag"]
```

`[Confirmed]` against Plan §7, §9, §11, §15. The rule order in the gate node is the Plan's §7.2 order.

### Diagram 3: Product detail page flow

```mermaid
sequenceDiagram
    autonumber
    actor C as Shopper
    participant CF as Cloudflare
    participant PG as /p/{slug}-{id} (RSC, cached)
    participant API as Backend api role
    participant IMG as imgproxy
    C->>CF: GET /p/usb-c-cable-123
    CF->>PG: forward on cache miss
    alt cache hit (tag product:123)
        PG-->>C: HTML with price, variants, JSON-LD
    else cache miss
        PG->>API: GET /api/v1/products/123
        API-->>PG: product, variants, price in paise, availability, images, compatibility
        PG-->>C: streamed HTML
    end
    C->>IMG: signed image URLs (96 to 1600 px)
    C->>API: POST /api/v1/availability/check (pincode, variant lines)
    API-->>C: ETA range, shipping fee (never a single date)
    C->>API: POST /api/v1/cart/items (guest cart cookie)
    Note over PG,API: No step calls Sunsky. Import lines show an indicative price and "confirmed in your quote".
```

`[Confirmed]` against Plan §8.6(b), §14.2, REQ-11, REQ-16, REQ-55.

### Diagram 4: Search flow

```mermaid
flowchart LR
    U["Search box (150 ms debounce)"] -->|"GET /api/v1/search/suggest"| SUG["catalog.search: suggest"]
    U2["Submit or open /search"] -->|"GET /api/v1/search"| SQ["catalog.search: query API behind SearchPort"]
    SQ --> PGF[("search.document: tsvector plus pg_trgm")]
    SQ --> FAC["Facets from allow-listed attributes"]
    PGF --> RES["Hits, facets, page"]
    FAC --> RES
    RES --> URL["URL is the state: q, category, device, brand, colour, priceMin, priceMax, fulfilment, sort, page"]
    PUBL["ProductPublished, Updated, Unpublished"] --> IDXJOB["Worker: batched index refresh"]
    IDXJOB --> PGF
    SQ -. "adapter only if benchmark T-08 fails" .-> MEI["Meilisearch (not built at Launch)"]
```

`[Decision]` D-07: PostgreSQL FTS and trigram behind `SearchPort`. `[Open]`: p95 ≤ 100 ms at launch catalogue size is proven by benchmark T-08 (REQ-10).

### Diagram 5: Cart and checkout (stocked lines)

```mermaid
sequenceDiagram
    autonumber
    actor C as Shopper
    participant S as Storefront
    participant A as API
    participant P as Pricing and inventory
    participant R as Razorpay
    C->>S: Add to cart
    S->>A: POST /api/v1/cart/items
    A->>P: price and availability now
    A-->>S: cart with lines split: stocked, import
    C->>S: Checkout (stocked lines only)
    S->>A: POST /api/v1/checkout/sessions
    A-->>S: frozen quote and session id
    S->>A: PATCH /api/v1/checkout/sessions/{id} (contact, address, GSTIN)
    S->>A: POST /api/v1/checkout/sessions/{id}/place-order (Idempotency-Key)
    A->>P: recompute totals on the server, reserve stock
    A->>R: create Razorpay order (paise)
    A-->>S: orderNo, razorpay order id, key id
    S->>R: hosted Razorpay Checkout
    R-->>S: payment id and signature
    S->>A: POST /api/v1/payments/razorpay/verify
    R-->>A: webhook payment.captured (source of truth)
    A-->>S: order PAID, redirect to /checkout/success/{orderNo}
```

`[Confirmed]` against Plan §8.6(c) with the §26.2 path names (conflict X-05). Import lines never enter this flow: they go through Diagram 6.

### Diagram 6: Import request, quote and payment

```mermaid
sequenceDiagram
    autonumber
    actor C as Shopper
    participant S as Storefront
    participant A as API
    participant W as Worker
    participant G as SunskyGateway
    participant R as Razorpay
    participant O as Staff console
    C->>S: Request this item (qty, pincode, contact)
    S->>A: POST /api/v1/import-requests (Idempotency-Key, Turnstile)
    A->>A: create REQUESTED, send OTP to contact
    A->>W: QuoteRequested
    W->>G: getPricesAndFreights (lane P2)
    G-->>W: supplier price, freight, availability
    W->>A: price it, apply tolerance and margin floor
    alt within 3 percent and above contribution floor and min basket
        A-->>C: message with price, ETA range, expiry about 24 h, "nothing is charged until you pay"
    else outside tolerance
        A->>O: REVIEW queue
        O->>A: approve or re-quote or decline
        A-->>C: message
    end
    C->>S: open /request/{requestNo} after OTP
    S->>A: POST /api/v1/import-requests/{requestNo}/accept (Idempotency-Key)
    A->>A: refuse if quote expired or changed (QUOTE_EXPIRED)
    A->>R: create Razorpay order from the quote
    R-->>A: webhook payment.captured
    A->>W: OrderPaid (import line) then daily supplier list
```

`[Decision]` D-39, C-37 default request-then-pay. `[Open]`: the quote latency is unmeasured (T-01); the quote target of 2 operating hours is a target, not a measurement.

### Diagram 7: Supplier sync

```mermaid
flowchart TD
    subgraph Jobs["Worker jobs (singletons by ShedLock)"]
        J1["J1 categories, daily"]
        J2["J2 backfill by L2 partition, once"]
        J3["J3 delta, every 15 min"]
        J4["J4 overlap re-scan, nightly"]
        J5["J5 reconcile, weekly"]
        J8["J8 price and freight sampler, daily"]
        J11["J11 balance, bills, VIP spend"]
        J12["J12 supplier order status"]
        J15["J15 import-request quote"]
    end
    Jobs --> GW["SunskyGateway: token bucket 1 per 1.5 s, 1 in flight, adaptive"]
    GW --> CL["sunsky-client: sign, send, parse envelope"]
    CL --> SUN["Sunsky Open API"]
    CL --> ERR{"Error class"}
    ERR -->|"THROTTLED"| BO["Back off 3, 6, 12, 24, 48 s"]
    ERR -->|"AUTH"| STOP["Stop all lanes, page owner"]
    ERR -->|"INVALID, unparsable"| DL[("supplier.dead_letter")]
    ERR -->|"CLAMPED"| SPLIT["Split the partition"]
    ERR -->|"OK"| APPLY["Stage, MERGE, hash compare, emit SupplierBatchApplied"]
    APPLY --> CUR[("supplier.sync_cursor")]
    CB["Sunsky callback, unsigned"] -->|"hint only"| J12
```

`[Confirmed]` against Plan §9.2–§9.9. Rates and measured limits carry the Plan's `[Measured]`/`[Open]` labels (F6, F7).

### Diagram 8: Image pipeline

```mermaid
flowchart TD
    CHG["J6 image change list, hourly"] --> FQ[("media.fetch_queue by priority")]
    PUB["ProductPublished with no image"] --> FQ
    FQ --> GWI["Gateway lane P3"]
    GWI --> ZIP["getImages ZIP, size up to 1600"]
    ZIP -->|"empty 404"| NOIMG["Mark: no images"]
    ZIP --> SAFE["SafeZipReader: 50 MB, 100 entries, 200 MB expanded, no dot-dot paths, jpg jpeg png only"]
    SAFE --> HASH["SHA-256 de-duplication, shared group images stored once"]
    HASH --> ORIG[("R2 or S3 originals")]
    HASH --> ASSET[("media.asset, media.product_asset")]
    ASSET -->|"MediaReady"| CAT["catalog: quality score, publication"]
    ORIG --> PROXY["imgproxy: widths 96, 240, 400, 800, 1200, 1600, signed URLs"]
    PROXY --> CDN["Cloudflare cache, img.luxtronics.in"]
    CDN --> SF["Storefront next/image or plain img with signed URL"]
```

`[Open]`: image quota (S-13) and usage rights (S-14) are Phase 0 blockers. No bulk image fetch runs before they are answered (REQ-09).

### Diagram 9: Order fulfilment (Launch, manual supplier ordering)

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> PAID: payment.captured
    PENDING_PAYMENT --> CANCELLED: expired or abandoned
    PAID --> ALLOCATED: stocked or import decided
    ALLOCATED --> PICK_PACK: stocked line
    ALLOCATED --> ON_SUPPLIER_LIST: import line, paid
    ON_SUPPLIER_LIST --> REVIEW: re-quote beyond tolerance or unavailable
    REVIEW --> ON_SUPPLIER_LIST: staff re-quote accepted by customer
    REVIEW --> REFUND_DUE: supplier cannot supply, refund within 24 h
    ON_SUPPLIER_LIST --> ORDERED_ON_SUPPLIER: person orders on Sunsky website, records number
    ORDERED_ON_SUPPLIER --> IN_TRANSIT: supplier shipped (status call or hint)
    IN_TRANSIT --> RECEIVED_QC: receive, count, QC, label
    RECEIVED_QC --> PICK_PACK
    RECEIVED_QC --> EXCEPTION: quantity or quality mismatch
    PICK_PACK --> SHIPPED: Shiprocket label and manifest
    SHIPPED --> DELIVERED
    SHIPPED --> RTO: return to origin
    DELIVERED --> RETURN_REQUESTED
    RETURN_REQUESTED --> REFUNDED: inspection, refund, credit note
    REFUND_DUE --> REFUNDED
    DELIVERED --> [*]
    REFUNDED --> [*]
    CANCELLED --> [*]
```

`[Proposal]`: state names are a simplification of the Plan §13.6 state machines (order line and supplier order) for the shared picture. The authoritative per-line and per-supplier-order machines are in the backend blueprint §G; if they differ, the Plan §13.6 names win. `createOrder` has no transition here by design (REQ-28).

## Shared contract examples

These examples make the API names in the canon concrete. They are `[Proposal]` shapes consistent with Plan §26.1 conventions (camelCase, money as `{amountPaise, currency, display}`, cursor lists `{items, nextCursor}`, RFC 9457 problems with a stable `code` and `errors[]`). The final contract is the OpenAPI file exported by the backend build (`packages/api-client/openapi.json`); if it differs from an example here, the OpenAPI file wins and this appendix is corrected. **All data below is synthetic** (AGENTS.md rule 12). The money values reuse the Plan's pricing fixture A (₹859) for realism only; they are not a price quote.

### EX-00 Conventions

```jsonc
// Money (every price field)
{ "amountPaise": 85900, "currency": "INR", "display": "₹859" }

// Time: ISO 8601 UTC for instants; plain dates for delivery ranges (IST calendar dates)
{ "createdAt": "2027-01-15T04:30:00Z", "etaFrom": "2027-01-24", "etaTo": "2027-02-03" }

// Problem (RFC 9457 application/problem+json) with stable code and field errors
{
  "type": "https://api.luxtronics.in/problems/validation-failed",
  "title": "Some fields need attention",
  "status": 422,
  "detail": "Pincode must be 6 digits.",
  "instance": "/api/v1/availability/check",
  "code": "VALIDATION_FAILED",
  "requestId": "01JB7Y3Q4K8M2N9V5T6X0ZPD3A",
  "errors": [ { "pointer": "/pincode", "code": "PINCODE_INVALID", "message": "Enter a 6-digit pincode" } ]
}
```

Request headers used across calls: `X-Request-Id` (client-generated ULID, echoed back), `Idempotency-Key` (UUID, required on creating POSTs, stored 24 h, same key with a different body → 422 `IDEMPOTENCY_KEY_REUSED`), `X-Turnstile-Token` (on Turnstile-protected POSTs, `[Open]` name), `Accept: application/json`. Rate-limit responses are `429` with `Retry-After` and `RateLimit-*`.

Error codes named in the Plan: `CART_ITEM_UNAVAILABLE`, `QUOTE_EXPIRED`. Codes below marked † are `[Proposal]`: `VALIDATION_FAILED†`, `PRODUCT_RETIRED†`, `PINCODE_NOT_SERVICEABLE†`, `PRICE_CHANGED†`, `CHECKOUT_SESSION_EXPIRED†`, `PAYMENT_SIGNATURE_INVALID†`, `OTP_INVALID†`, `OTP_RATE_LIMITED†`, `LOOKUP_SESSION_REQUIRED†`, `IDEMPOTENCY_KEY_REUSED†`, `QUOTE_CHANGED†`, `REQUEST_DUPLICATE†`.

### EX-01 `GET /api/v1/menu` (SF-01)

```json
{
  "items": [
    { "id": 12, "name": "Chargers and Power", "path": "chargers-and-power", "children": [
        { "id": 121, "name": "Wall Chargers", "path": "chargers-and-power/wall-chargers", "children": [] } ] }
  ],
  "featuredDevices": [ { "brand": "samsung", "model": "galaxy-s24", "name": "Samsung Galaxy S24" } ],
  "version": "m-20270115T0430Z"
}
```

### EX-02 `GET /api/v1/products/18342` (SF-03)

```json
{
  "id": 18342,
  "slug": "braided-usb-c-to-usb-c-cable-1m",
  "canonicalPath": "/p/braided-usb-c-to-usb-c-cable-1m-18342",
  "title": "Braided USB-C to USB-C Cable, 1 m, 60 W",
  "indexable": true,
  "retired": false,
  "breadcrumbs": [ { "name": "Cables and Adapters", "path": "/c/cables-and-adapters" }, { "name": "USB-C Cables", "path": "/c/cables-and-adapters/usb-c-cables" } ],
  "optionName": "Colour",
  "variants": [
    { "id": 51207, "sku": "LX-SKU-0001", "optionValue": "Black", "colourFamily": "Black", "isDefault": true,
      "fulfilment": "STOCKED", "availability": "IN_STOCK", "maxQty": 10,
      "price": { "amountPaise": 85900, "currency": "INR", "display": "₹859" },
      "mrp": null, "priceNote": null,
      "etaHint": { "etaFrom": "2027-01-17", "etaTo": "2027-01-20", "basis": "default-pincode-range" },
      "images": [ { "url": "https://img.luxtronics.in/…/rs:fit:800:800/plain/media/ab/cd/ef.jpg", "alt": "Black braided USB-C cable coiled", "w": 800, "h": 800 } ] },
    { "id": 51208, "sku": "LX-SKU-0002", "optionValue": "White", "colourFamily": "White", "isDefault": false,
      "fulfilment": "IMPORT", "availability": "IMPORT_ON_ORDER", "maxQty": 50,
      "price": { "amountPaise": 79900, "currency": "INR", "display": "₹799" },
      "mrp": null, "priceNote": "INDICATIVE",
      "etaHint": { "etaFrom": "2027-01-24", "etaTo": "2027-02-06", "basis": "import-range" }, "images": [] }
  ],
  "highlights": [ "60 W power delivery", "Braided nylon, 1 m" ],
  "specs": [ { "group": "General", "name": "Connector", "value": "USB-C to USB-C", "unit": null } ],
  "boxContents": [ "1 × cable" ],
  "descriptionHtml": "<p>…sanitised…</p>",
  "compatibility": { "devices": [ { "brand": "samsung", "model": "galaxy-s24", "name": "Samsung Galaxy S24" } ], "total": 1 },
  "legal": { "countryOfOrigin": "China", "importer": "(from legal profile)", "certifications": [] },
  "jsonLd": { "@context": "https://schema.org", "@type": "ProductGroup", "name": "…", "hasVariant": [ { "@type": "Product", "sku": "LX-SKU-0001", "offers": { "@type": "Offer", "priceCurrency": "INR", "price": "859.00", "availability": "https://schema.org/InStock" } } ] },
  "cacheTags": [ "product:18342", "category:121" ]
}
```

Notes: `priceNote: "INDICATIVE"` is what makes the storefront print "Indicative price, confirmed in your quote" (REQ-55). `mrp` is non-null only when a real label MRP exists (Plan §12.6). There is no `rating`, `reviewCount`, `stockQuantity`, `discountPercent` or `badge: "hot"` field (AGENTS.md rule 9). A retired product returns HTTP 410 with `code: "PRODUCT_RETIRED"` and `successorId` (or the API returns 301 to the successor `[Open]`).

### EX-03 `GET /api/v1/search?q=usb-c+cable&device=samsung/galaxy-s24&sort=featured&page=1` (SF-05)

```json
{
  "q": "usb-c cable",
  "total": 42,
  "page": 1,
  "pageSize": 12,
  "maxTotalHits": 1000,
  "items": [ { "id": 18342, "path": "/p/braided-usb-c-to-usb-c-cable-1m-18342", "title": "Braided USB-C to USB-C Cable, 1 m, 60 W",
               "price": { "amountPaise": 85900, "currency": "INR", "display": "₹859" }, "priceFrom": false,
               "fulfilment": "STOCKED", "image": { "url": "https://img.luxtronics.in/…", "alt": "…" }, "badges": [ "FAST_DELIVERY" ] } ],
  "facets": [ { "key": "colourFamily", "label": "Colour", "type": "multi", "values": [ { "value": "Black", "count": 20, "selected": false } ] },
              { "key": "priceBand", "label": "Price", "type": "range", "min": 19900, "max": 249900 } ],
  "sorts": [ "featured", "price_asc", "price_desc", "newest" ]
}
```

### EX-04 `POST /api/v1/availability/check` (SF-09)

```json
// request
{ "pincode": "560001", "lines": [ { "variantId": 51207, "qty": 1 }, { "variantId": 51208, "qty": 2 } ] }
// response 200
{
  "serviceable": true,
  "lines": [
    { "variantId": 51207, "fulfilment": "STOCKED", "etaFrom": "2027-01-17", "etaTo": "2027-01-20", "available": true },
    { "variantId": 51208, "fulfilment": "IMPORT", "etaFrom": "2027-01-24", "etaTo": "2027-02-06", "available": true, "requiresQuote": true }
  ],
  "shipping": { "stocked": { "amountPaise": 0, "currency": "INR", "display": "₹0" } , "import": null },
  "codEligible": false
}
// response 200 when not serviceable
{ "serviceable": false, "lines": [], "shipping": null, "codEligible": false }
```

ETA is always a range; if the engine cannot produce one, the field is `null` and the UI shows "We will confirm delivery time in your quote".

### EX-05 Cart (SF-10, SF-11)

```json
// POST /api/v1/cart/items   (Idempotency-Key optional for add; required for creating requests)
{ "variantId": 51207, "qty": 1 }
// GET /api/v1/cart  → 200
{
  "cartId": "c_01JB7Z…",
  "stockedLines": [ { "lineId": 901, "variantId": 51207, "productId": 18342, "title": "Braided USB-C… , Black", "qty": 1,
                      "unitPrice": { "amountPaise": 85900, "currency": "INR", "display": "₹859" },
                      "lineTotal": { "amountPaise": 85900, "currency": "INR", "display": "₹859" },
                      "image": { "url": "https://img.luxtronics.in/…", "alt": "…" },
                      "change": null } ],
  "importLines": [ { "lineId": 902, "variantId": 51208, "qty": 2, "indicativeUnitPrice": { "amountPaise": 79900, "currency": "INR", "display": "₹799" }, "requiresQuote": true, "change": null } ],
  "totals": { "stocked": { "amountPaise": 85900, "currency": "INR", "display": "₹859" } },
  "notices": [ { "code": "PRICE_CHANGED", "lineId": 901, "oldPrice": { "amountPaise": 89900, "currency": "INR", "display": "₹899" }, "newPrice": { "amountPaise": 85900, "currency": "INR", "display": "₹859" } } ],
  "version": 7
}
// POST with an unavailable variant → 409 problem code CART_ITEM_UNAVAILABLE
```

### EX-06 `POST /api/v1/import-requests` (SF-15)

```json
// request  (Idempotency-Key: 6f1c9c3e-…  X-Turnstile-Token: …)
{ "lines": [ { "variantId": 51208, "qty": 2 } ], "contact": { "mobile": "9000000000", "email": null }, "pincode": "560001", "consentToContact": true }
// response 201
{ "requestNo": "RQ270115K7M2P", "state": "REQUESTED", "createdAt": "2027-01-15T04:31:00Z",
  "message": "We are checking the price with our supplier. You will get a message when your quote is ready." }
// repeating the same Idempotency-Key returns the same 201 body (replay) — one submit, one request
```

### EX-07 `GET /api/v1/import-requests/RQ270115K7M2P` (SF-16, lookup session required)

```json
{
  "requestNo": "RQ270115K7M2P",
  "state": "QUOTED",
  "quote": {
    "quoteId": 3301, "validUntil": "2027-01-16T04:50:00Z",
    "lines": [ { "variantId": 51208, "title": "Braided USB-C… , White", "qty": 2,
                 "unitPrice": { "amountPaise": 81900, "currency": "INR", "display": "₹819" },
                 "lineTotal": { "amountPaise": 163800, "currency": "INR", "display": "₹1,638" } } ],
    "shipping": { "amountPaise": 9900, "currency": "INR", "display": "₹99" },
    "total": { "amountPaise": 173700, "currency": "INR", "display": "₹1,737" },
    "gst": { "included": true, "rateBp": 1800 },
    "eta": { "etaFrom": "2027-01-27", "etaTo": "2027-02-08" },
    "notice": "Nothing is charged until you pay."
  }
}
```

### EX-08 `POST /api/v1/import-requests/RQ270115K7M2P/accept` (SF-17)

```json
// request (Idempotency-Key: …)   {}
// response 200
{ "orderNo": "LX270115A3F9K", "payment": { "provider": "RAZORPAY", "razorpayOrderId": "order_Qx…", "keyId": "rzp_test_…", "amount": { "amountPaise": 173700, "currency": "INR", "display": "₹1,737" }, "expiresAt": "2027-01-15T05:10:00Z" } }
// response 409 when the quote has expired or changed
{ "type": "https://api.luxtronics.in/problems/quote-expired", "title": "This quote has expired", "status": 409, "code": "QUOTE_EXPIRED", "requestId": "…", "errors": [] }
```

### EX-09 Checkout (SF-18, SF-19, SF-20, SF-21)

```json
// POST /api/v1/checkout/sessions   {}   → 201
{ "sessionId": "cs_01JB…", "expiresAt": "2027-01-15T05:01:00Z",
  "lines": [ { "variantId": 51207, "qty": 1, "unitPrice": { "amountPaise": 85900, "currency": "INR", "display": "₹859" } } ],
  "quote": { "subtotal": { "amountPaise": 85900, "currency": "INR", "display": "₹859" }, "shipping": { "amountPaise": 0, "currency": "INR", "display": "₹0" },
             "total": { "amountPaise": 85900, "currency": "INR", "display": "₹859" }, "gstIncluded": true } }
// PATCH /api/v1/checkout/sessions/cs_01JB…
{ "contact": { "name": "Test Buyer", "mobile": "9000000000", "email": "buyer@example.test" },
  "shippingAddress": { "line1": "12 Sample Road", "line2": "", "city": "Bengaluru", "state": "KA", "pincode": "560001" },
  "gstin": null }
// POST /api/v1/checkout/sessions/cs_01JB…/place-order  (Idempotency-Key)  → 201
{ "orderNo": "LX270115B8Q2M", "state": "PENDING_PAYMENT",
  "payment": { "provider": "RAZORPAY", "razorpayOrderId": "order_Qy…", "keyId": "rzp_test_…", "amount": { "amountPaise": 85900, "currency": "INR", "display": "₹859" }, "expiresAt": "2027-01-15T05:16:00Z" } }
// POST /api/v1/payments/razorpay/verify
{ "orderNo": "LX270115B8Q2M", "razorpayOrderId": "order_Qy…", "razorpayPaymentId": "pay_Qz…", "razorpaySignature": "<hex hmac>" }
// → 200 { "orderNo": "LX270115B8Q2M", "state": "PAYMENT_VERIFIED", "finalState": "wait-for-webhook" }
// → 400 PAYMENT_SIGNATURE_INVALID† (changes nothing, REQ-20)
```

The Razorpay key id returned here is a **public** identifier (test key id shown is a placeholder). The webhook, not the verify call, moves the order to `PAID`.

### EX-10 OTP lookup (SF-22, SF-23, SF-24)

```json
// POST /api/v1/lookup/otp/send   (Turnstile token)
{ "reference": "LX270115B8Q2M", "contact": "9000000000" }
// → 202 always the same body, whether or not the order exists
{ "message": "If these details match an order, we have sent a code.", "resendAfterSeconds": 30 }
// → 429 OTP_RATE_LIMITED† with Retry-After on the 4th send in 15 minutes (REQ-24)

// POST /api/v1/lookup/otp/verify
{ "reference": "LX270115B8Q2M", "contact": "9000000000", "code": "123456" }
// → 200 sets the HttpOnly lookup-session cookie (30 minutes, bound to this order)
{ "verified": true, "expiresAt": "2027-01-15T05:30:00Z" }
// → 422 OTP_INVALID† (single use, 5 tries, 5-minute expiry, conflict X-06)

// GET /api/v1/lookup/orders/LX270115B8Q2M  (cookie)
{ "orderNo": "LX270115B8Q2M", "state": "PAID", "placedAt": "2027-01-15T04:55:00Z",
  "lines": [ { "title": "…", "qty": 1, "status": "ALLOCATED" } ],
  "timeline": [ { "at": "2027-01-15T04:56:10Z", "label": "Payment received" } ],
  "total": { "amountPaise": 85900, "currency": "INR", "display": "₹859" },
  "actions": { "cancel": true, "return": false, "invoices": [] } }
```

### EX-11 Webhook and admin examples (backend focus, shown here so both documents agree)

```text
POST /webhooks/razorpay
X-Razorpay-Signature: <hex HMAC-SHA256 of the raw body with the webhook secret>
Body: { "event": "payment.captured", "payload": { "payment": { "entity": { "id": "pay_Qz…", "order_id": "order_Qy…", "amount": 85900, "currency": "INR" } } } }
→ 200 always after the inbox row is stored; duplicate event ids are no-ops; bad signature → 400 and nothing stored beyond a security log line (REQ-20)
```

```json
// POST /admin/api/v1/supplier-orders/lists/77/record-number   (staff cookie, permission supplier-orders.record, Idempotency-Key)
{ "sunskyOrderNo": "SO-TEST-000123", "placedAt": "2027-01-15T09:10:00Z", "lineIds": [ 1201, 1202 ], "balanceCheckedUsd": "412.5000" }
// → 200  { "listId": 77, "state": "ORDERED_ON_SUPPLIER", "warnings": [] }
// → 200 with warning when the same lines already have an order number (REQ-27)
{ "listId": 77, "state": "ORDERED_ON_SUPPLIER", "warnings": [ { "code": "DUPLICATE_RECORD", "lineIds": [ 1201 ], "existing": "SO-TEST-000100" } ] }
```

`SO-TEST-…` is a synthetic order number. No Sunsky order, bill or customer data is ever copied into fixtures (rule 12).


---

# 15. Repository reality check and conflict register


This register is shared by both blueprints. It lists where the README, the Developer Handbook (Part 1), the Master Plan (Part 2) and the code on disk disagree. Nothing here changes a decision. Each row says which source this blueprint follows and why.

**Precedence used** (Plan §A0.2): Owner ADR/decision register > Plan §A > Plan §B > Plan §C–E > Part 1 handbook. No decision is Owner-approved today. ADR-001, 004, 005 and 006 are placeholders marked "Proposed" with TBD bodies `[Confirmed: docs/architecture/adr/]`. So every `[Decision]` in this document means "decision in the Master Plan, not yet ratified by an ADR".

| # | Topic | Source A says | Source B says | This blueprint follows | Status |
|---|---|---|---|---|---|
| X-01 | Storefront folder layout | README describes `src/app/[slug]/`, `shop/`, `products/[slug]/`, `cart/`, `account/`, `components/home\|catalogue\|providers`, `src/data`, `src/lib {cn,i18n,motion,products,tokens}` | The working tree has `src/App.tsx`, `views/`, `state/`, `router/`, `mocks/`, `services/`, `components/{layout,product,ui}` and one catch-all `src/app/[[...slug]]/ClientApp.tsx` | **The code.** The README describes the older committed Next app that is now only in git history | README is stale `[Confirmed]` |
| X-02 | What the storefront is today | Plan §27.6.1: a Vite demo with no tests | The Vite prototype now runs inside Next 16 as a client-only island: `dynamic(() => import("@/App"), { ssr: false })`. It has no server rendering, no SEO, no real routes | **The code.** Production needs real App Router routes (§C of the frontend blueprint). The island is a migration source, not a target | `[Confirmed]` (foundation-migration-report, ADR-005 proposed) |
| X-03 | Demo routes vs production URL map | Demo: `/category/:slug`, `/products/:slug`, `/order-confirmed/:id`, `/orders`, `/account`, `/login`, `/register`, `/wishlist`, `/help`, `/about`, `/contact`, `/privacy`, `/terms` | Plan §14.1/§25.3: `/c/{l1}/{l2}/{l3}`, `/p/{slug}-{id}`, `/checkout/success/{orderNo}`, `/track`, `/request`, `/d/...`, `/b/...`, `/guides/...` | **The Plan.** Demo routes get 301s only if they were ever public (Plan §17.5); the prototype was never public, so no redirect is needed `[Assumption]` | Open: confirm the prototype URL was never indexed |
| X-04 | Delivery estimate endpoint | Plan §8.6(b): `GET /api/v1/delivery-estimate` | Plan §26.2: `POST /api/v1/availability/check` | **§26.2** (the contract section). `delivery-estimate` is retired as a name | Discrepancy inside the Plan `[Confirmed]` |
| X-05 | Place-order and verify paths | Plan §8.6(c): `POST /api/v1/checkout/{id}/place`, `POST /api/v1/payments/verify` | Plan §26.2: `POST /api/v1/checkout/sessions/{id}/place-order`, `POST /api/v1/payments/razorpay/verify` | **§26.2** | Discrepancy inside the Plan `[Confirmed]` |
| X-06 | OTP lifetime | Plan §26.2: "10-minute expiry" | Plan §20.1 and Appendix C (`LOOKUP_OTP_TTL_MINUTES`): 5 minutes, 5 tries | **5 minutes** (§20.1 says "the same everywhere"). §26.2 wording should be corrected when the contract is generated | Discrepancy inside the Plan `[Confirmed]` |
| X-07 | Infrastructure tier | Plan §8.1 diagram and §8.2 show Valkey and Meilisearch | Plan §A4, D-06, D-07: neither exists at Launch. Gateway bucket state is in PostgreSQL; search is PostgreSQL FTS + `pg_trgm` behind `SearchPort`. Meilisearch only if benchmark T-08 fails | **§A4/D-06/D-07** (no Valkey, no Meilisearch at Launch) | `[Decision]` |
| X-08 | Admin app | Plan §8.2/D-10: admin is the `(admin)` route group of the storefront app, host-restricted to `admin.luxtronics.in` | Some earlier text refers to a separate admin app | **D-10:** one Next app, `(admin)` route group, `proxy.ts` returns 404 on any other host (AGENTS.md rule 14) | `[Decision]` |
| X-09 | Accounts, wishlist, orders pages | Demo has `/account`, `/login`, `/register`, `/wishlist`, `/orders`, demo sign-in, simulated orders | Plan §A13/D-41, AGENTS.md rule 13: Launch is guest checkout + OTP order lookup only; accounts are Growth (LUX-086) | **The Plan.** These demo pages are removed from the Launch build, not ported | `[Decision]` |
| X-10 | Prices in the demo | Demo `Product.price` is a rupee number; `formatINR` formats a number | Plan §26.1: money is `{amountPaise, currency, display}` | **The Plan.** Prices are integer paise end to end; the storefront never computes money | `[Decision]` |
| X-11 | Demo content that breaks Launch rules | Demo shows invented MRP and discount %, "Deals of the Day", reviews and ratings, Q&A, `stockQuantity`/`low_stock`, hard-coded delivery text, "Free shipping over ₹999", third-party brand names (Apple, Ulefone, Doogee, HOTWAV, 8849), "UI Preview" title, "Frontend preview" footer text | AGENTS.md rules 9 and "do not invent stock, ratings, reviews, delivery dates or product claims"; Plan §27.6.3 | **The rules.** All of these are removed or replaced (frontend §D) | `[Confirmed]` in code |
| X-12 | Backend state | README: "foundation only". Plan §32: LUX-017 builds the skeleton | `backend/` has a Maven multi-module skeleton, `@Modulithic(sharedModules="shared")`, empty module packages, `ModularityTests`, no Flyway migration, no Dockerfile, no ArchUnit. `app/pom.xml` has only `spring-boot-starter`, `spring-modulith-starter-core` and test starters | **The code.** Everything beyond the skeleton in the backend blueprint is `NEW` | `[Confirmed]` |
| X-13 | Java version | Plan and `pom.xml`: Java 25 | Foundation report: backend verified only with `-Djava.version=21`; Java 25 not verified here | Java 25 stays the target. Spike T-22 (LUX-078) must confirm Boot 4.2 + JobRunr + Modulith + Spring Data JDBC on Java 25 | `[Open]` (REQ-42) |
| X-14 | Lockfiles | Root uses `pnpm-lock.yaml` | `apps/storefront/package-lock.json` is still present | pnpm only. Delete the npm lockfile (foundation report open item) | `[Confirmed]` |
| X-15 | `docs/newplan.md` | AGENTS.md rule 1: "read `docs/newplan.md`" | `docs/newplan.md` is a pointer to Part 2 v5.1; the original is missing | **Part 2 v5.1** is the master plan | `[Confirmed]` |
| X-16 | Committed build output | `.gitignore` intent | `backend/**/target/` and `build/generated-spring-modulith/javadoc.json` are present on disk (committed or untracked: check `git ls-files`) | Out of scope for this task (no files are modified). Recorded as a clean-up item | `[Open]` |
| X-17 | Hard-coded dev origin | `allowedDevOrigins` in `next.config.ts` | Contains a machine-specific value | Move to an environment variable in LUX-021 | `[Confirmed]` |
| X-18 | `dangerouslyAllowSVG` | Needed for the prototype's SVG product art | Unsafe for supplier images | Remove when real imgproxy URLs replace local art (Plan §27.6.3, frontend §F) | `[Confirmed]` |
| X-19 | Fonts | Plan §14.3 and `globals.css`: Bricolage Grotesque (headings), Inter (body) | `layout.tsx` also loads Instrument Serif and loads all three from Google Fonts links at runtime | Self-host through `next/font` (Plan §27.6.3). Whether Instrument Serif is used is `[Open]`: grep shows no heading use in the current views | `[Open]` |
| X-20 | Handbook vs Plan | Handbook v3.1 is the earlier developer guide | Plan v5.1 supersedes it where they differ (§A0.2). Handbook §22 is a generated copy of Plan §8–§32 | **Plan v5.1.** Handbook sections 0–21 and 23–24 were not fully read for this blueprint | `[Open]`: see "Coverage limits" |
| X-21 | API base URL env name | `apps/storefront/.env.example` has `LUX_API_BASE_URL` commented as a proposal | Plan Appendix C: `API_BASE_URL` (server to server) and `NEXT_PUBLIC_API_BASE_URL` (browser islands) | **Plan Appendix C** | `[Confirmed]` |
| X-22 | Revalidation profile vs REQ-12 | Plan §27.3: `revalidateTag(tag, "max")` | Bundled Next docs (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/revalidateTag.md`): with `"max"` the next request is **served stale** while it revalidates. `{ expire: 0 }` makes the next request a blocking miss. `updateTag` is Server Actions only | **Use `{ expire: 0 }` for price and availability tags and `"max"` for content tags**, so REQ-12 can be met. Verified by reading the bundled docs, not yet by running LUX-040's test | `[Confirmed]` in docs, test pending |
| X-23 | CSP with nonces vs cached pages | Plan §20.3 and §25.3: CSP **with nonces**, generated in `proxy.ts` | Bundled Next docs (`01-app/02-guides/content-security-policy.md`): nonces require **dynamic rendering of every page**; static optimisation and ISR are disabled, CDN caching is lost, and **Partial Prerendering is incompatible**. This contradicts Plan §27.1 (cached home, category, product pages) and `cacheComponents: true`/`partialPrefetching: true` | **Proposal, needs a Tech-lead and Owner decision:** nonce CSP only on the per-request families (`(admin)`, `(checkout)`, `/track`, `/search`, `/privacy-request`), and a header-only CSP **without nonces** (`script-src 'self' 'unsafe-inline'` plus the named hosts) on the cached families, with the compensating controls in frontend §F.2. Evaluate Next's experimental SRI hash-based CSP in LUX-059 | `[Open]`; ADR needed |
| X-24 | `createOrder` in the Plan's client list | Plan §9.1 lists 14 client endpoints **including `createOrder`**, §22.7 lists the flag `sunsky.orders.enabled`, and Appendix C has `SUNSKY_CREATE_ORDER_ENABLED` | AGENTS.md rule 4 and REQ-28: the live call is **absent from the Launch build**; supplier orders are placed by a person on Sunsky's website (D-40) | **The stricter rule.** The `createOrder` connector exists only under `src/test` (WireMock) until LUX-084 and the Owner's recorded approval (C-23). The flag and env name are reserved but not wired in the Launch build, and a pipeline check fails if production config enables it | `[Decision]`; resolved by REQ-28 |
| X-25 | `reporting` views vs module boundaries | Plan §10.2: `reporting` is "materialised views" over other modules' data | AGENTS.md rule 2: never read another module's or area's tables | **Proposal:** each owning module publishes read-only `rm_*` views (its own schema) as its reporting contract; `reporting` reads only those. ArchUnit and a SQL-ownership test check it | `[Proposal]`; needs Tech-lead confirmation (Q-C2) |
| X-26 | Request number format | Plan §26.5 example: `RQ-2027-000123` (sequential, reveals volume) | Plan §10: `order_no` is `LX` + `yyMMdd` + 5 random Crockford characters "so the number doesn't reveal sales volume" | **Non-revealing scheme for both:** `RQ` + `yyMMdd` + 5 random Crockford characters (for example `RQ270115K7M2P`). The §26.5 example is treated as illustrative | `[Proposal]` (Q-H5) |
| X-27 | Boot version | `backend/pom.xml` pins `spring-boot-starter-parent` **4.2.0** | Plan: "latest 4.2 patch" | Use the pom value until spike T-22 (LUX-078) runs, then move to the latest 4.2 patch | `[Open]` (REQ-42) |
| X-28 | Staff cookie host | Earlier text and the Plan's §26.1 say the staff cookie is bound to `admin.luxtronics.in` | Plan §20.2: "host-only on the **API domain**, `Path=/admin/api`, `SameSite=Strict`" | **§20.2:** host-only on the API host. The admin page is on `admin.luxtronics.in`, the API on a sibling host, so the call is same-site | `[Decision]` |

### Coverage limits

Neither blueprint is a full read of the Master Plan (about 1 MB) or the Developer Handbook. **Section 1 of each blueprint lists exactly which Plan sections it read**, and the two lists differ: the frontend blueprint read the storefront-facing sections (including §23 and §27 in more depth); the backend blueprint additionally read §5, §7, §12, §13, §15.0, §16, §19, §20, §22.7–§22.9 and the REQ table in full, and did **not** read §23.

**Not read by either blueprint:** Plan §18 (admin specification, so admin permission names are `[Open]`), §21 (compliance detail beyond the REQ table), §22.1–§22.6 and §22.10 (environments, cost), §28–§31, §33–§38, and every appendix other than Appendix C; the Developer Handbook (Part 1) sections 0–21 and 23–24; `docs/sunsky/SUNSKY_API_COMPLETE_AUDIT.md` (Sunsky endpoint names that the Plan does not print are written "per the audit" and are `[Open]`); `docs/v5/*`; `docs/upgrade/*`. Where a design depends on one of these it says so and the item is labelled `[Open]`. A reviewer should check those sources before approving either blueprint.

**Nothing was executed.** No build, lint, test, type-check, Mermaid render or link check was run. File trees were checked against the repository by listing it; facts about the code were read from files on disk.


---

# 16. Requirements traceability

Source: Plan §24.6 (REQ-01 … REQ-55, REQ-G1 … REQ-G9) and the ticket table of §32.3. **This is the full table**; the frontend blueprint carries the storefront and console view of the same rows. `docs/v5/05_REQUIREMENTS_TRACEABILITY_MATRIX.md` is generated from the Plan and is not replaced by this table.

**Phase** follows the work packages of Plan §32.1: W0 (LUX-010..015, 076, 078, 081) → 0; W1 (LUX-016..022) → 1; W2 (LUX-023..030) → 2–3; W3 (LUX-031..042) → 3–4; LUX-033/034/045/080 → 5; LUX-043/044/046..050/077/079 → 6; W5 and W6 (LUX-051..066, 082) → 7; W7 (LUX-067..075, 083..091) → 8. The exact phase of each ticket inside a work package is `[Open]` and is stated as a range. **Critical** rows are marked **C**. "Plan ref" is the section that defines the behaviour. Test names are the Plan's; names starting `[Proposal]` are this blueprint's.

| REQ | Feature | Module (owner) | API | DB (tables) | Tests | Phase | Acceptance criteria | Plan ref |
|---|---|---|---|---|---|---|---|---|
| REQ-01 **C** | Secret handling | shared; supplier | none | `supplier.api_call_log` stores no secret | CI gitleaks full history; `SecretNeverLoggedTest`; `NoSecretInLogsTest` `[Proposal]` | 0, 1 | The rotated Sunsky pair exists only in Secrets Manager; no secret in git history, logs, exceptions or the browser | §20.4 |
| REQ-02 **C** | Sunsky client | supplier (`sunsky-client`) | none | none | `SigningGoldenTest`, `ErrorTaxonomyTest`, `SafeZipReaderTest` | 1–2 | Signing matches the golden MD5; empty-message and HTML envelopes classified; unsafe ZIPs rejected | §9.1, §9.2 |
| REQ-03 **C** | Gateway budget | supplier.gateway | none | `supplier.gateway_bucket`, `gateway_ticket`, `api_call_log` | `GatewayLaneTest`, `ThrottleBackoffTest` | 1–2 | ≤ 1 call per 1.5 s and 1 in flight; P0 never starved; backs off under throttling | §9.2 |
| REQ-04 **C** | Mirror completeness | supplier.sync | AD-02 | `supplier.product_raw`, `sync_cursor`, `reconcile_gap` | `ReconcileReportTest`, `BackfillResumeTest` | 2–3 | Every count gap per partition and status is explained or ticketed; a killed backfill resumes | §9.5, §9.8 |
| REQ-05 **C** | Delta sync | supplier.sync | AD-02 | `supplier.product_change`, `sync_cursor` | `MergeIdempotentTest`, `OverlapRescanTest` | 2–3 | Replaying a page changes nothing; the re-scan catches late arrivals; freshness SLI reported daily | §9.6 |
| REQ-06 **C** | Compliance census | catalog.catalog | AD-03 (`compliance/census`) | `catalog.compliance_census` | Review: census report plus consultant sign-off | 0 | The census exists with the §21.6 figures; the launch size is derived from it | §21.6 |
| REQ-07 **C** | Compliance gate | catalog.catalog | AD-03, AD-04 | `catalog.compliance_class`, `compliance_doc`, `publication` | `ComplianceGateTest` | 5 | An `UNCLASSIFIED`, `BIS_CRS`-without-document or `RESTRICTED` product never publishes | §21.2, D-33, D-43 |
| REQ-08 | Publish rules | catalog.catalog | AD-04 | `catalog.publish_rule`, `publication`, `blocklist` | `PublishPreviewTest`, `BlastRadiusTest` | 3–4 | A rule change shows a preview first; the blast-radius guard stops a mass unpublish; "why not published" explains | §7.2, §7.6 |
| REQ-09 **C** | Media coverage | catalog.media; supplier.image | AD-07; SF-03 | `media.asset`, `product_asset`, `fetch_queue` | Data check: published-without-image = 0 | 4 | Every published product has an image the Owner may use; quota use reported | §16 |
| REQ-10 **C** | Search | catalog.search | SF-05, SF-06; AD-07 | `search.document`, `synonym`, `query_log` | Benchmark T-08; `SearchRelevanceTest` | 4 | p95 ≤ 100 ms; "iPhone 15" never matches "iPhone 16"; a rebuild reproduces results | §15 |
| REQ-11 **C** | Storefront pages | catalog.catalog + fulfillment.inventory | SF-01..09 | `catalog.*`, `inventory.eta_rule` | Playwright smoke; axe; `EtaRangeNeverSingleDateTest` | 4 | Lighthouse budgets and axe pass; the ETA is always a range from the engine | §14, §24.2 |
| REQ-12 | Price propagation (internal) | pricing; catalog | SF-03; backend → `/api/revalidate` | `pricing.variant_price`, `price_history`, `infra.revalidation_queue` | `PriceChangeRevalidationTest`, `NoOpPriceChangeTest`; 3,000-product FX load test | 4 | Visible on the first product request 60 s after commit; listings within 2 min; a no-op price change emits nothing | §12.5, §27.3 |
| REQ-13 | SEO and redirects | catalog.seo | P-SEO-1a/b, SF-03 | `seo.redirect`, `sitemap_segment` | Structured-data test; redirect map test | 4, 7 | Sitemaps exclude `noindex`; JSON-LD validates; every old URL redirects as mapped | §17 |
| REQ-14 **C** | Pricing engine | pricing.pricing | AD-06 | `pricing.fx_rate`, `duty_rate`, `freight_rate`, `cost_profile`, `margin_profile`, `allowance_profile`, `variant_price` | `PricingFixturesTest`, `AllowanceRequiredTest` | 5 | Four §12.3 fixtures pass for both IGST cases; no price at or below landed cost; no import price without an allowance value | §12 |
| REQ-15 **C** | Contribution floor and minimum basket | pricing; commerce.checkout | SF-15; AD-06 | `pricing.margin_profile`, `sales.quote` | `ContributionFloorTest`; `MinBasketTest` | 5–6 | A request below the floor or minimum basket never auto-sends | §12.5, C-44 |
| REQ-16 **C** | ETA engine | fulfillment.inventory | SF-09 | `inventory.eta_rule`, `pincode` | `EtaRangeTest` | 5 | An import line always shows a range; seasonal closures stretch it | §13.3 |
| REQ-17 | Guest cart | commerce.cart | SF-10..13 | `cart.cart`, `cart_item` | `CartRepriceTest` | 6 | Changed prices are shown; unpublished products leave the cart | §10.3, §13.0a |
| REQ-18 **C** | Import request, quote and pay | commerce.checkout | SF-15..17; AD-08 | `sales.import_request`, `import_request_line`, `quote` | `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest` | 6 | No payment link for an expired or changed quote; a quote beyond tolerance never auto-sends; one submit makes one request | §13.0, §13.0a |
| REQ-19 **C** | Checkout | commerce.checkout | SF-18..20 | `checkout.session`, `sales.customer_order` | `PlaceOrderIdempotencyTest` | 6 | Place-order idempotent; totals recomputed on the server; a double submit is safe | §19.2 |
| REQ-20 **C** | Payments | commerce.payment | SF-21; WH-01 | `payment.payment`, `webhook_inbox`, `refund` | `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest` | 6 | A bad signature returns 4xx and changes nothing; a duplicate webhook is a no-op; a payment on an expired quote is refunded | §19.2 |
| REQ-21 **C** | Tax and invoices | pricing.tax | SF-27; AD-10 | `tax.invoice`, `invoice_line`, `credit_note`, `invoice_series` | `InvoiceNumberingTest`; CA sign-off | 6–7 | Invoice numbers gap-free under 100 parallel orders; CGST/SGST vs IGST correct; credit notes reference invoices | §19.5–19.9 |
| REQ-22 | Notifications | customer.notification | WH-04 | `notification.template`, `message` | `ConsentRespectedTest` | 6 | OTP and order messages use approved DLT templates and respect consent | §19 |
| REQ-23 **C** | Privacy | customer.customer | SF-28; AD-11 | `customer.consent`, `data_request` | `DataRequestTimerTest`; counsel record | 6–7 | Consent records per channel; a data request has a deadline timer | §20.5 |
| REQ-24 **C** | OTP lookup | customer.customer | SF-22..24, SF-16 | `customer.otp_challenge`, `lookup_session` | `OtpRulesTest`, `OrderLookupIdorTest` | 6 | Single-use, expiring OTP; the 4th send in 15 minutes is refused; a lookup session cannot read another order | §20.1 |
| REQ-25 | Fraud and chargebacks | commerce.order; payment | AD-08 | `sales.fraud_hit`, `evidence_pack` | `VelocityRuleTest`, `EvidencePackTest` | 6 | Each §19.2a rule has a test; an evidence pack builds for one order | §19.2a |
| REQ-26 **C** | Inventory | fulfillment.inventory | SF-09; AD-09 | `inventory.stock_level`, `stock_movement`, `allocation` | `NoOversellConcurrencyTest` | 7 | Concurrent orders never oversell stocked items | §13.1 |
| REQ-27 **C** | Manual supplier ordering | fulfillment.fulfillment | AD-09 | `fulfillment.supplier_order`, `supplier_order_line` | `SupplierListTest`, `DuplicateRecordGuardTest` | 7 | The daily list is built; a re-quote beyond tolerance goes to review; a second recording for the same lines warns | §9.10, §13.4 |
| REQ-28 **C** | `createOrder` never called live | supplier; fulfillment | none (AD-09 has no submit at Launch) | none | `NoLiveCreateOrderTest`; production config check | 1, 7 | The live path is absent from the Launch build; the connector is tested only against WireMock (X-24) | §9.10 |
| REQ-29 **C** | Receiving, QC, labelling | fulfillment.fulfillment | AD-09 | `inbound_shipment`, `receipt_line` | `ReceivingProcedureTest` | 7 | A unit cannot be packed without a label record; a quantity mismatch creates an exception | §13.4a |
| REQ-30 | Outbound shipping | fulfillment.fulfillment | AD-09; WH-02 | `fulfillment.shipment`, `shipment_event` | Sandbox shipment test | 7 | A shipment books, tracks and updates the timeline | §13.5 |
| REQ-31 **C** | Returns and refunds | commerce.order; fulfillment | SF-26, P-RET-1; AD-09, AD-10 | `sales.return_request`, `return_line`, `payment.refund` | Walkthrough: return to credit note | 7 | A return ends in a refund and a credit note; late-delivery and defect rights honoured | §13.7, §19.3 |
| REQ-32 **C** | Order management | commerce.order; ops.admin | AD-08 | `sales.*`, `admin.*` | Mock operating day; `RoleMatrixTest` | 7 | Operations run a full mock day using only the admin; the role matrix holds | §18 |
| REQ-33 | Support and grievances | customer.customer; notification | SF-29 | `customer.grievance` | `GrievanceTimerTest` | 7 | A grievance is acknowledged within 48 h and resolved within one month | §21 |
| REQ-34 | Reporting | ops.reporting | AD-13 | `rm_*` views | `ReportReconcileTest` | 7 | The morning email reconciles with invoices | §18 |
| REQ-35 **C** | Security | all | all | — | External report; CI ZAP | 7 | No high or critical finding open after the scoped penetration test; ZAP clean | §20.3 |
| REQ-36 | Load and resilience | all | all | — | k6 report; `SunskyFaultInjectionTest` | 7 | The Launch load target holds; Sunsky fault injection passes | §23 |
| REQ-37 **C** | Backup and restore | infra | none | all | Timed restore record | 7 | Restore within 4 h with at most 5 min of data loss | §22.8 |
| REQ-38 **C** | Production | infra | none | — | `tofu plan` clean; budget alert test | 7 | Production builds from code; budgets and anomaly alerts are on; live secrets set | §22 |
| REQ-39 **C** | Legal pages and insurance | catalog.content | SF-31 | `content.page` | Review: approval record | 7 | Lawyer approves the policy pack; insurance bound or declined in writing (C-39) | §21 |
| REQ-40 **C** | Supplier funding route | pricing.tax; ops | AD-10 (`supplier-funding/topups`) | `payment.supplier_topup` | Review: top-up record | 7 | One small top-up completed by the CA-approved route; reference stored | §19.2b |
| REQ-41 **C** | Landed-cost validation | pricing | AD-06 | `pricing.landed_cost_observation` | Review: T-23 report | 5 | At least 2 test consignments give modelled vs actual landed cost | §12 |
| REQ-42 **C** | Library compatibility | all (build) | none | none | Spike report T-22 | 0 | Spring Boot 4.2, JobRunr, Modulith and Spring Data JDBC build and run together, or the fallback is chosen | D-23, D-29 |
| REQ-43 | Curation timing | catalog | none | none | Spike report T-21 | 0 | Minutes per product measured on 50 products; launch size set from it | §7 |
| REQ-44 **C** | CI/CD and alerts | infra | none | none | Merge-to-deploy run; alert drill | 1, 7 | Merge deploys to staging; a P1 alert reaches a phone; the status page is public | §22.5, §22.9 |
| REQ-45 **C** | Admin access and audit | ops.admin | AD-01..14 | `admin.audit_log`, `staff_user`, `role`, `permission` | `AdminHostOnlyTest`, `AuditLogTest` | 1, 7 | Staff reach `/admin` only through Cloudflare Access and TOTP on `admin.luxtronics.in`; every write is audited | §20.2 |
| REQ-46 **C** | Sunsky outage | supplier; commerce | SF-15, SF-16 | `sales.import_request` | `SunskyOutageTest` | 2, 6 | With Sunsky down the store keeps serving; import requests wait without a payment link | §9.12 |
| REQ-47 **C** | VIP spend and balance | supplier.account | AD-02, AD-10 | `supplier.balance_snapshot`, `bill` | `VipSpendAlertTest` | 3 | The 180-day spend tile is right; the alert fires below 120 % of US$2,000 projected; a low balance blocks the list | §4, §9.11 |
| REQ-48 **C** | Go-live | all | all | — | Checklist record | 7 | Appendix E green or excepted in writing; UAT scripts signed | App. E |
| REQ-49 | Phase 0 foundations | repo | none | none | Review: dated records | 0 | Sunsky replies filed; branches pushed; decision list signed; access register holds names only | §32 |
| REQ-50 | Backend skeleton and data foundation | all | SF-33 | all | `MigrationsApplyCleanTest`, `HealthCheckTest` | 1 | A clean build and a health check pass on staging; migrations apply to an empty database; `DATABASE_SCHEMA.md` matches | §25 |
| REQ-51 | Taxonomy and compatibility | catalog.catalog | AD-03 | `catalog.category`, `category_mapping`, `device`, `compatibility` | Category count diff; mapping log and coverage report | 2–3 | Category counts match Sunsky; the mapping has an approval log; the 20 launch devices have a coverage report | §11 |
| REQ-52 | Mirror browser and sync operations | supplier; ops | AD-02 | `supplier.*` | Mirror search benchmark; chaos-test record | 3 | Staff search the mirror in under 1 s; a chaos test recovers; runbooks 1–3 exist | §9.8 |
| REQ-53 | Content pipeline | catalog.content | SF-03 | `content.description`, `quality_score` | `ContentSanitiserTest` | 3 | Unsafe HTML is stripped; the sanitiser suite passes; the score distribution is reported | §11.5 |
| REQ-54 | Home and info page editing | catalog.content | SF-30..32; AD-12 | `content.page`, `home_block`, `guide` | `CmsEditRevalidateTest` | 4 | An editor changes a block and the page revalidates without a deploy | §14 |
| REQ-55 | Supplier price visibility | supplier; pricing | SF-03, SF-17 | `pricing.variant_price`, `supplier.price_quote` | `IndicativePriceLabelTest`, `PriceHashRepriceTest` | 3–6 | Under S-34's default an import price is labelled indicative and every quote re-prices live; no one-minute promise for supplier-originated changes | §A, §13.0 |
| REQ-G1 | Cash on delivery | commerce | SF-09 (`cod`) | `payment.*` | `CodRulesTest` | 8 | COD only for all-stocked orders, OTP-confirmed, within limits | LUX-087 |
| REQ-G2 | API supplier ordering | supplier.order | AD-09 (`batches/{id}/submit`) | `fulfillment.supplier_order_batch` | WireMock plus one supervised order | 8 | The §9.10 protocol: one call; `UNKNOWN_OUTCOME` never retried blindly | LUX-084 |
| REQ-G3 | Instant import checkout | commerce | new SF | — | `LiveQuoteTimeoutTest` | 8 | The live quote fits the interactive lane (T-01); a timeout means no payment | LUX-085 |
| REQ-G4 | Customer accounts | customer | SF-G1..G3 | `customer.account` | `AccountIdorTest` | 8 | Accounts pass IDOR tests; erasure works | LUX-086 |
| REQ-G5 | Enrichment | catalog.enrichment | AD-05 | `enrichment.*` | Evaluation report | 8 | The 200-product evaluation passes | LUX-083 |
| REQ-G6 | Merchant feed and hubs | catalog; seo | AD-12 | `seo.*` | Merchant diagnostics | 8 | Feed approved; hub pages pass the quality gate | LUX-088 |
| REQ-G7 | WhatsApp automation | customer.notification | WH-05; SF-G4 | `notification.*` | Template and opt-in log | 8 | Templates approved; opt-in logged | LUX-089 |
| REQ-G8 | Flag UI and tracing | ops | AD-14 | `admin.feature_flag` | Audit test; trace sample | 8 | Flag changes audited; a request is traced end to end | LUX-090 |
| REQ-G9 | Multi-AZ | infra | none | — | Failover record | 8 | Failover under 2 min with recorded data loss | LUX-091 |

Table names in the DB column come from section 5 (C.3). Plan DDL tables are exact; the others are `[Proposal]` and may be renamed when the first migration for that area is written (the table in C.3 states which). The **Plan ref** column cites the section that defines the behaviour; where the Plan cites a ticket instead, the ticket is named.

**New REQ rows this blueprint proposes** (AGENTS.md rule 15: a REQ row must exist before the code). Each covers behaviour with no row today. The Owner or tech lead adds them to §24.6.

| Proposed | Behaviour | Test | Why it is needed |
|---|---|---|---|
| REQ-BE-1 | The OpenAPI document is complete, stable and breaking changes are blocked | `OpenApiUpToDateTest`, `OpenApiBreakingChangeTest` | The storefront is generated from it (AGENTS.md rule 7); nothing guards it today |
| REQ-BE-2 | Every error is RFC 9457 with a catalogued `code`; no internal detail leaks | `ProblemCodesTest`, `NoInternalDetailInErrorsTest` | §26.1 states the format; no REQ covers it |
| REQ-BE-3 | Idempotency holds on every create endpoint | `IdempotentReplayTest`, `IdempotencyKeyReusedTest`, `ConcurrentSameKeyTest` | REQ-19 covers place-order only; SF-15, 17, 25, 26, 28 and admin bulk actions are also create calls |
| REQ-BE-4 | Rate limits and Turnstile protect the abuse-prone endpoints | `RateLimitHeadersTest`, `TurnstileRequiredTest` | REQ-24 covers OTP only |
| REQ-BE-5 | Module and area boundaries hold | `ModularityTests`, `AreaBoundaryTest`, `NoHttpInTransactionTest` | AGENTS.md rule 2 has no REQ |
| REQ-BE-6 | Personal data is masked in logs and the console | `LogMaskingTest`, `PiiMaskingTest` | REQ-01 covers secrets, not personal data |
| REQ-BE-7 | Erasure anonymises personal data and keeps what the law requires | `ErasureAnonymisesTest`, `TaxRecordsKeptTest` | REQ-23 covers consent and timers; REQ-G4 covers accounts only |
| REQ-BE-8 | Jobs and listeners are idempotent and resumable | `JobIdempotencyTest`, `JobCheckpointKillTest`, `ListenerIdempotencyTest` | REQ-04/05 cover sync only |
| REQ-BE-9 | Request and order numbers do not reveal volume | `OrderNumberFormatTest` | X-26 |

---

# 17. Implementation roadmap

Follows the Plan's phases and gates (§32.1). **Do not start a Growth item while a Launch item is unfinished** (AGENTS.md rule 13). Effort comes from the Plan's ticket table; **this roadmap adds no estimates**. File paths are under `backend/` unless stated. "NEW" files do not exist today.

The sequence below is also the dependency order inside each phase. A ticket starts when its dependencies in Plan §32.3 are done.

| Phase | Tasks | Files created or changed | Depends on | Output | Acceptance criteria | Tests | Gate |
|---|---|---|---|---|---|---|---|
| **0** Decision baseline | (1) Rotate the Sunsky secret and set up secret handling (LUX-010); (2) get Sunsky's answers S-05, S-06, S-13, S-14, S-17..19, S-31, S-34..36 (LUX-011); (3) commit the staged monorepo move (LUX-012) after `git status`; **ask before deleting** committed `target/` directories (X-16); (4) Owner workshop on C-items (LUX-013); (5) compliance kick-off, census T-20 and curation test T-21 (LUX-014, 076, 081); (6) **library spike T-22** (LUX-078): Boot 4.2 + JobRunr + Modulith + Spring Data JDBC on Java 25 with one job, one cross-module event and one repository; (7) accounts and access register (LUX-015) | `.gitleaks.toml` (NEW); `docs/operations/` records (NEW); a throw-away `spikes/t22/` build (NEW, deleted after the report) | none | Secrets handled; answers filed with dates; spike report; decisions recorded | G0: P0 questions answered or defaulted in writing; census delivered; spike passed or the `db-scheduler` fallback chosen | gitleaks full-history; spike build in CI | **G0** |
| **1** Local platform foundation | (1) Minimal IaC (LUX-016); (2) **backend skeleton** (LUX-017): add the dependencies of B.2 to `app/pom.xml`; real `application.yml` and `application-{api,worker,local,staging,prod,test}.yml`; `Dockerfile`; Flyway migrations `V1` extensions and schemas, `V2` infrastructure tables (C.8); `shared/{money,id,time,problem,web,security}`; Spring Security config; JobRunr and ShedLock config; springdoc export profile to `packages/api-client/`; ArchUnit rules K.2; quality plugins (spotless, SpotBugs, JaCoCo); (3) **`sunsky-client`** (LUX-018): signing, error taxonomy, `SafeZipReader`, models, WireMock fixtures (synthetic); (4) **`SunskyGateway`** (LUX-019): lanes, Bucket4j in PostgreSQL, adaptive interval, circuit breaker, call log; (5) **data foundation** (LUX-020): `admin` schema (staff, roles, audit, settings); `supplier` mirror tables; (6) CI/CD and observability baseline (LUX-022); (7) frontend foundation depends on the OpenAPI export (frontend roadmap phase 1) | `app/pom.xml`, `pom.xml` (plugin management), `app/src/main/resources/application*.yml`, `app/src/main/resources/db/migration/V1..V3*.sql`, `app/src/main/java/in/luxtronics/shared/**`, `sunsky-client/src/main/java/**`, `supplier/supplier/gateway/**`, `ops/admin/**`, `Dockerfile`, `.github/workflows/*` | Phase 0; T-22 outcome | A backend that builds, starts under `api` and `worker`, migrates an empty database, exports OpenAPI, and a gateway that obeys the budget against WireMock | G1 (part): reproducible local stack; no real credential in any repo; health check green on staging | `MigrationsApplyCleanTest`, `HealthCheckTest`, `SigningGoldenTest`, `ErrorTaxonomyTest`, `SafeZipReaderTest`, `GatewayLaneTest`, `ThrottleBackoffTest`, `ModularityTests`, `AreaBoundaryTest`, `NoLiveCreateOrderTest`, `AdminHostOnlyTest`, `AuditLogTest` | **G1** (part) |
| **2** Connector and pilot importer | (1) Category sync J1 (LUX-023); (2) backfill J2 for the launch partitions with checkpoints (LUX-024); (3) soak test T-01 against the sandbox lane; (4) S-13, S-14, S-15 answered | `supplier/supplier/sync/**`, `supplier/supplier/job/**`, migration `V4__supplier_mirror.sql` | LUX-019, LUX-020 | A resumable pilot import of the launch partitions inside the measured call budget | Every partition's gap is zero or explained (REQ-04); killed backfill resumes | `ReconcileReportTest`, `BackfillResumeTest`, `SunskyOutageTest` (partial) | **G1** |
| **3** Catalogue and family model | Delta sync J3/J4 (LUX-025); reconcile J5 (LUX-026); store taxonomy and mapping (LUX-027); commercial signals J8–J11, J13, J14 (LUX-028); mirror browser and sync monitor (LUX-029, 030, console side); product modelling and devices (LUX-031); content pipeline (LUX-032); publish rules (LUX-035) | `catalog/catalog/**`, `catalog/content/**`, `supplier/supplier/{quote,account}/**`, `pricing/pricing/fx/**` (J14), migrations `V5` catalogue, `V6` content, `V7` pricing inputs | Phase 2 | A clean mirror, families grouped, content cleaned, rules with preview, a console to see it all | Replay changes nothing; freshness SLI reported; mapping approval log; the 20 launch devices have a coverage report (REQ-51) | `MergeIdempotentTest`, `OverlapRescanTest`, `PriceHashRepriceTest`, `ContentSanitiserTest`, `PublishPreviewTest`, `BlastRadiusTest`, `VipSpendAlertTest` | G1 closed |
| **4** Images, search, storefront data | Media pipeline J6/J7 with processing and imgproxy URL signing (LUX-036); PostgreSQL search behind `SearchPort` (LUX-037); catalogue facade and **SF-01..08, 30..32, P-SEO-1** (LUX-038..042); revalidation batcher HK-01 and signed `/api/revalidate` call; CMS endpoints; sitemap and redirect segments | `catalog/media/**`, `catalog/search/**`, `catalog/seo/**`, `catalog/catalog/web/**`, `infra` migration for `revalidation_queue`, `V8` media, `V9` search, `V10` seo | Phase 3; Sunsky answers S-13, S-14 | The client browses the pilot catalogue on staging; images processed; search relevant | G2: search benchmark T-08 and image plan T-17; REQ-09, REQ-10, REQ-12, REQ-13, REQ-54 | `SearchRelevanceTest`, `PriceChangeRevalidationTest`, `NoOpPriceChangeTest`, `CmsEditRevalidateTest`, structured-data test, redirect map test, `OpenApiUpToDateTest` | **G2** |
| **5** Price, availability, eligibility | Pricing engine and guardrails (LUX-033); compliance gate (LUX-034); availability and ETA engine, SF-09 (LUX-045); landed-cost consignments T-23 (LUX-080); freight table T-10 | `pricing/pricing/**`, `pricing/tax/domain/**` (HSN, GST split), `fulfillment/inventory/**`, `catalog/catalog/compliance/**`, migrations `V11` pricing, `V12` inventory | Phase 4; J8 has ≥ 500 quotes (T-11); Owner's C-03, C-44; broker and CA inputs P-04, P-06 | Honest prices and ETAs; no import price without an allowance; nothing publishes without compliance | G3: freight table, duty and GST, compliance classes signed, T-23 reported | `PricingFixturesTest`, `AllowanceRequiredTest`, `ContributionFloorTest`, `EtaRangeTest`, `ComplianceGateTest`, `GstSplitTest`, `RoundingPropertyTest` | **G3** |
| **6** Cart, request-to-order, payment (test mode) | OTP lookup (LUX-043); guest cart (LUX-044); checkout and orders (LUX-046); payments with Razorpay (LUX-047); tax and invoicing (LUX-048); notifications (LUX-049); privacy and consent (LUX-050); **import request and quote** J15 (LUX-077); fraud rules (LUX-079) | `customer/customer/**`, `commerce/{cart,checkout,payment,order}/**`, `pricing/tax/**`, `customer/notification/**`, `infra/idempotency*`, migrations `V13`..`V18` (sales, checkout, payment, tax, customer, notification) | Phase 5; Razorpay test keys; DLT templates; Turnstile | Test requests and orders paid and invoiced end to end in Razorpay test mode | G4: payment test mode passed; checkout and request-to-order rules signed (C-37); CA approves invoice samples | `OtpRulesTest`, `OrderLookupIdorTest`, `CartRepriceTest`, `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest`, `PlaceOrderIdempotencyTest`, `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest`, `InvoiceNumberingTest`, `ConsentRespectedTest`, `DataRequestTimerTest`, `VelocityRuleTest`, `EvidencePackTest`, `IdempotentReplayTest`, `RateLimitHeadersTest` | **G4** |
| **7** Operations, security, launch | Inventory and allocation (LUX-051); **manual supplier-order console** (LUX-052; `createOrder` stays WireMock-only); receiving, QC and labels (LUX-053); shipping (LUX-054); returns and refunds (LUX-055); order management (LUX-056); support and grievances (LUX-057); reporting (LUX-058); security hardening (LUX-059); load and resilience (LUX-060); backups (LUX-061); production (LUX-062); content and policies (LUX-063); SEO migration (LUX-064); UAT (LUX-065); supplier funding top-up (LUX-082); go-live (LUX-066) | `fulfillment/fulfillment/**`, `commerce/order/**`, `ops/reporting/**` (`rm_*` views per module), `ops/admin/**`, migrations `V19`.., `.github/workflows/*`, `infra/` | Phase 6; S-36, S-18, S-30, S-31, S-35 answered (G5) | A mock operating day done only in the admin; the first supplier order placed by a person on Sunsky's website | G5: first supplier order placed by a person; G6: public launch; REQ-26..39, 44, 45, 47, 48 | `NoOversellConcurrencyTest`, `SupplierListTest`, `DuplicateRecordGuardTest`, `NoLiveCreateOrderTest`, `ReceivingProcedureTest`, `RoleMatrixTest`, `GrievanceTimerTest`, `ReportReconcileTest`, `SunskyFaultInjectionTest`, k6, ZAP, restore drill, `AdminHostOnlyTest` | **G5**, **G6** |
| **8** Growth and scale | Only after G7 entry criteria. Stage B (LUX-067), reviews (068), recommendations (069), B2B (070), marketing (071), stocked range (072), Hindi (073), scale steps (074, 075), enrichment (083), `createOrder` path (084; needs C-23, S-17 and Sunsky's written agreement), instant checkout (085), accounts (086), COD (087), feeds (088), WhatsApp (089), flag UI and tracing (090), Multi-AZ (091) | `catalog/enrichment/**`, `supplier/supplier/order/**` (from tests to main), `commerce/{marketing,review}/**`, etc. | G7 | Per ticket | Per ticket | Per ticket | **G7** |

**Gate summary (Plan §32.1):** G0 P0 questions answered or defaulted, census and library spike delivered · G1 reproducible local stack, no credential in any repo, soak test and S-13/14/15 answered · G2 search benchmark T-08 and image plan T-17 · G3 freight table, duty and GST, compliance classes signed, landed-cost consignments reported · G4 payment test mode passed, checkout and request rules signed (C-37) · G5 first supplier order placed by a person on Sunsky's website · G6 public launch · G7 Growth entry criteria.

**Critical path (backend)** `[Proposal]`, from the ticket dependencies: LUX-078 (T-22) → LUX-017 → LUX-018/019 → LUX-020 → LUX-023 → LUX-024 → LUX-025 → LUX-031 → LUX-035 → LUX-037/039 → LUX-046 → LUX-047 → LUX-077 → LUX-051 → LUX-052. External waits that can lengthen it (Plan §32.5): Sunsky answers, customs broker and CA inputs, DLT registration, Razorpay KYC, IEC and GST.

**Ordering rules** `[Proposal]`: (1) the **OpenAPI export lands in Phase 1** so the frontend can generate its client early; (2) endpoints appear in the contract **before** their implementation (stubs return `501` in `local` only, never in staging); (3) every migration is expand-only (J.15); (4) tests named in the REQ table are written before the code for money, tax, signing, publishing and permissions (AGENTS.md rule 5); (5) no ticket starts without its REQ ids named in the ticket (rule 15).

---

# 18. Final validation, unresolved decisions and Owner approvals

## 18.1 What was checked, and how

| Check | Result |
|---|---|
| Both blueprints use the same API ids, paths, routes, module and event names | Sections 2, 14 and 15 are the same text in both files. A script compared the two assembled files: the sets of `SF-nn` (37, including SF-G1..G4), `WH-nn` (5), `AD-nn` (14), `EX-nn` (12) and `X-nn` (28) ids are identical, and the shared sections are identical apart from blank lines. The proposed `P-` ids (P-SEO-1 with P-SEO-1a and P-SEO-1b, P-RET-1, P-CFG-1, P-EDGE-1) are also identical. Every SF, WH and AD id appears in Part H |
| Ids cite real things | Every `REQ-nn`, `LUX-nn` and `D-nn` cited in either file exists in the Plan; section 16 lists all 64 Plan REQ rows (55 plus 9 Growth), no more and no fewer; every `A.n`..`K.n` cross-reference resolves to a heading |
| Mermaid | All 23 Mermaid blocks in this file (and the 10 in the frontend file) were parsed with the Mermaid 12.4.1 parser under Node and jsdom: no syntax error remains (two sequence diagrams had `;` inside message text, which the parser rejects; they were corrected). **The diagrams were not rendered**, so layout and legibility are unchecked |
| No supplier call from the storefront | Diagram 1 (system) and A.1 show no edge from a browser or the storefront to Sunsky. Part D gives Sunsky one entry, `SunskyGateway`, in the `supplier` module |
| No live `createOrder` | R2 in section 1, A.8, G.7, H.5 (AD-09), I.2, J.5, K.2 (`NoLiveCreateOrderTest`), X-24 |
| No new infrastructure | No microservice, Redis, Kafka, Valkey or Meilisearch at Launch (X-07, D-06, D-07). Nothing new is proposed without a Plan row: the `infra` tables, `rm_*` views and a Dockerfile are inside the stack the Plan already names |
| Existing vs new | Section 3 and B list `EXISTS` and `NEW` from a directory listing of `backend/` on the day of writing |
| Unsupported capabilities | No Sunsky capability is stated without the Plan's evidence label; endpoint names the Plan does not print are written "per the audit" and are `[Open]` |
| Launch scope | Growth items are named and reserved, not specified (SF-G1..G4, AD-05, WH-05, `createOrder` batching) |
| **Execution** | **Nothing of the application was built, linted, type-checked or tested.** No test is claimed to pass. The only checks run were the document checks in the rows above; links and file paths in prose were not link-checked, and the `EXISTS` facts were read from a directory listing of `backend/`, `apps/` and `packages/` |

## 18.2 Unresolved decisions that affect the backend

| Id | Question | Default used | Where |
|---|---|---|---|
| T-22 / REQ-42 | Do Boot 4.2, JobRunr, Modulith and Spring Data JDBC work together on Java 25? | Yes; fallback `db-scheduler` | Part A, I |
| Q-C1 | Where generic idempotency records live | `infra.idempotency_record` | C, H.8 |
| Q-C2 | Cross-module reporting reads | `rm_*` views (X-25) | C.11 |
| Q-C3 | Whether `pg_partman` is available | A scheduled job manages partitions (HK-02) | C.6 |
| Q-C4 | `SUNSKY_TIMEZONE` (S-06) | `Asia/Shanghai` `[Assumption]` | C, D |
| Q-C5, Q-C6, Q-C7, Q-C8 | Consent retention; field-level encryption; own-stock data entry; number collisions | See C.12 | C.12 |
| Q-H1 | API host and cookie domain | `api.luxtronics.in`, `.luxtronics.in` | H.13 |
| Q-H2 | Client-IP header behind Cloudflare | `CF-Connecting-IP` from Cloudflare ranges only | H.9 |
| Q-H3 | Admin permission names and role matrix (Plan §18.2 unread) | Placeholders | H.5 |
| Q-H4 | Second approver for large refunds | Not required at Launch | H.5 |
| Q-H5 / X-26 | Request number format | Non-revealing `RQ…` | H.14 |
| Q-I1..Q-I5 | JobRunr version; endpoint names for J6 and `getOrderList`; Sunsky nightly time; FX source; supplier-list cut-off time | See I.7 | I.7 |
| Q-J1..Q-J5 | Sunsky IP allow-listing; Multi-AZ; insurance and fraud set; CSP; R2 or S3 | See J.16 | J.16 |
| Q-K1..Q-K4 | Launch load target; test dependencies; quality plugin thresholds; live drift check | See K.13 | K.13 |
| D.22 | Sunsky unknowns S-05, S-06, S-13, S-14, S-17..19, S-34..36, T-01..03 | Each has a coded default | D.22 |
| X-22 / X-23 | Revalidation profile; CSP strategy | `{expire:0}` for price tags; split CSP | Shared |
| X-27 | Boot version `4.2.0` vs "latest 4.2 patch" | Pom value until T-22 | Part A |

## 18.3 Requirements that need the Owner's or a professional's approval before build

**Owner (client):** (1) C-02 launch catalogue size; (2) C-03 margin, floor and ceiling per category; (3) C-44 contribution floor and minimum basket, and return and defect allowances by category; (4) FX buffer and price-point pattern, guardrail percentages (F.9); (5) C-37 request-then-pay as the only import purchase path at Launch; (6) C-38 and P-24 supplier funding route; (7) C-23 live `createOrder` (Growth only; stays absent at Launch); (8) C-22 dark theme (not built); (9) C-10 INR-only display; (10) C-26 early browse-only launch; (11) C-39 insurance and C-41 fraud rule set and stop criteria; (12) C-42 Multi-AZ; (13) C-04 COD (Growth).

**Sunsky (answers needed):** S-05 VIP spend definition; S-06 timestamp zone; S-13 and S-14 image quota and rights; S-17, S-18, S-19 sandbox, cancellation and idempotency for `createOrder`; S-31; S-34 whether price changes bump `gmtModified`; S-35 payment route; S-36 whether staff may order on the website.

**Professionals:** the customs broker (P-06 duty and HSN), the CA (P-04 IGST creditability, invoice samples, funding route), the compliance consultant (classes, BIS/CRS documents), counsel (DPDP items, consent retention, grievance, policy pack).

**Tech lead and Owner (architecture):** the five open `Q-` families above; X-23 CSP; X-25 reporting views; the nine proposed `REQ-BE-1..9` rows and the five `REQ-FE-1..5` rows added to Plan §24.6 before implementation; an **ADR for each `[Decision]` marked "Plan decision, no ADR"** that the team wants ratified (ADR-001, 004, 005, 006 exist only as placeholders).

**Nothing here changes a decision.** Where this blueprint differs from a Plan row, the difference is a numbered conflict (section 15) with the source followed and the reason.

---

# 19. Deep-dive addendum: evidence closure, corrections and new conflicts

> **Nature of sections 19 to 29.** These sections were appended by an architecture deep-dive. They **add** to sections 1 to 18 and change none of them. No identifier, decision, number, contract or business rule above was removed or altered. Where a statement above is factually wrong, the correction is listed in 19.3 and the original text is left in place. Nothing here was built, installed, migrated, deployed or executed against the application. Checks that were actually run are listed in 19.2 and nowhere else.

> Placeholders `T-NEW` and `LUX-NEW` mean "an id to be assigned when the row is added to Plan §24.7 or to the ticket list". They are not existing ids.

## 19.1 Reading coverage after the deep-dive

| Source | Coverage at first writing (see "Coverage limits", section 15) | Coverage after this deep-dive |
|---|---|---|
| Plan §18 (admin and roles), §22 (infrastructure, CI/CD, flags, backups, observability), §23 (performance, caches) | Not read | **Read in full** |
| `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`, `04_RISK_REGISTER.md` | Not read | **Read in full** |
| `docs/v5/03_SUNSKY_VERIFICATION_REGISTER.md` | Not read | First ~40 lines (F1 to F23) read; rest **not read** |
| `docs/v5/07_FINAL_QUALITY_AUDIT.md` | Not read | §6 and §7 read |
| `docs/upgrade/11_RED_TEAM_CHALLENGE.md` | Not read | §2, §8, §11, §12 read |
| `docs/sunsky/SUNSKY_API_COMPLETE_AUDIT.md` | Not read | §1, §3, §5, §6.6, §11, §12, §17, §18, §19, §24, §28 read |
| Plan §21, §28 to §31, §33 to §38, appendices other than C | Not read | **Still not read** |
| Handbook v3.1 bodies; `docs/upgrade/05`; other `docs/v5` and `docs/upgrade` files | Not read | **Still not read** (headings listed only) |
| Repository source, CI and infra | Read | Re-read; **the working tree contains 8,098 lines of storefront TS/TSX (37 files, counted by script) and very little else that is executable: the backend is a skeleton** (section 20) |

The remaining unread sources are a known limit. Any statement in this document that depends on them is `[Open]`.

## 19.2 Checks actually run during the deep-dive

| Check | Result | Not proven |
|---|---|---|
| `npm view` on the storefront and tooling versions (next 16.4.6, react 19.3.0, tailwindcss 4.3.3, framer-motion 14.14.0, lucide-react 1.83.0, eslint-config-next 16.4.6, openapi-fetch 0.17.0, openapi-typescript 7.13.0, @playwright/test 1.66.0, turbo 2.11.14, pnpm 12.29.0) | All exist on the npm registry | That they install together, build, or pass tests |
| Maven Central `maven-metadata.xml` for the backend coordinates in 25.2 | All exist; versions listed in 25.2 | **Compatibility with Java 25 and Spring Boot 4.2.0 is not proven.** Spike T-22 (LUX-078) is still required |
| Mermaid 12.4.1 + jsdom parse of this file as it stood before section 19 | 23 blocks parsed, 0 failed | Rendering quality. The check parses; it does not draw |
| Import graph of `apps/storefront/src` (script, 37 TS/TSX files) | Produced the callers/imports in section 20.6 | Runtime behaviour |

No application build, lint, typecheck, unit test, e2e test, load test or security scan was run. None is claimed.

## 19.3 Corrections to earlier statements (the original text stays; this is the correction)

| # | Where | Earlier statement | Correction | Evidence |
|---|---|---|---|---|
| COR-1 | B.1 dependency table | Lists `jobrunr-spring-boot-starter` | For Spring Boot 4 a separately named artefact `jobrunr-spring-boot-4-starter` (9.1.0) is published. Do not assume the unsuffixed name targets Boot 4; confirm at LUX-078 | Maven Central metadata (RAN) |
| COR-2 | B.1 | Generic Testcontainers coordinates | Testcontainers 2.x renamed modules (`org.testcontainers:testcontainers-postgresql` 2.0.5; the old `org.testcontainers:postgresql` ends at 1.21.4) | Maven Central metadata (RAN) |
| COR-3 | B.1 | `springdoc-openapi-starter-webmvc-api` | For Boot 4 the springdoc line is 3.x (3.3.0 exists). Exact artefact chosen at LUX-078 | Maven Central metadata (RAN) |
| COR-4 | X-27 | "Use the pom value until spike T-22, then move to the latest 4.2 patch" | `4.2.0` is also the current release on Maven Central today, so the instruction is satisfied; X-27 is **resolved in practice**, still re-check at LUX-078 | Maven Central metadata (RAN) |
| COR-5 | Part K | WireMock named without a version | `wiremock-standalone` has **no stable 4.x**: latest is `4.0.0-beta.44`; latest stable is `3.13.2`. A `wiremock-spring-boot` 4.4.3 integration exists. Choosing a beta test dependency is a decision (25.3 TD-7), not a default | Maven Central metadata (RAN) |
| COR-6 | Q-H3 (roles open) | Roles unknown | Plan §18.2 (now read) names the roles: Owner, Admin (tech), Catalogue manager, Pricing manager, Operations, Operations lead, Support, Finance, Marketing, Read-only. **Permission names remain `[Open]`** | Plan §18.2 (READ) |

## 19.4 New conflicts (X-29 onward; same columns as section 15)

| # | Topic | Source A says | Source B says | Resolution here | Status |
|---|---|---|---|---|---|
| X-29 | Valkey at Launch | Plan §23.3 item 4: "Valkey holds hot read models" | D-06 and Plan §22.2: **no Valkey before the Scale tier**; Caffeine and PostgreSQL only at Launch | **D-06 and §22.2 (the stricter rule).** §23.3 item 4 is read as a Scale-tier statement. Evaluation in section 22 | `[Decision]`; Tech-lead to confirm in an ADR |
| X-30 | Storefront data-access stub | `HttpProductRepository` (storefront, unused) calls `/api/products`, `/api/products/batch`, `/{slug}/related`, `/similar`, `/bundle`, `/compare`, `/api/categories`, `/api/brands`, `/api/deals`, `/api/hero-slides` and its comment says "Spring Boot + Meilisearch" | Plan §26.2 defines `/api/v1/...` (SF-01..33); D-07: PostgreSQL search first, Meilisearch only if T-08 fails; no deals, bundles, compare or hero-slides endpoints exist in the Plan | **Plan §26.2 and D-07.** The stub is removed at migration; its endpoint list is not a contract | `[Confirmed]` |
| X-31 | Supplier price in the client bundle | `types/product.ts` has `supplierPriceUsd` and `supplierProductId` ("Maps to Sunsky itemNo"); all 14 mock products carry both, plus `mrpPrice` and `discountPercent` | AGENTS conduct: do not expose supplier data; rule 9: no fake scarcity or urgency; "Keep supplier SKU, product family and storefront product identities distinct" | The demo data is removed before any public deploy (frontend §D row 58). The **public product DTO is an allow-list** (CAI.4) so supplier price and id can never reach a browser | `[Confirmed]` finding; mitigated by design |
| X-32 | Third-party image hot-links | Eight mock products use Unsplash URLs | Image policy: images come from our origin (`img.luxtronics.in` via imgproxy) and the image CSP is restrictive | Remove with the mocks; `images.remotePatterns` lists only our hosts | `[Confirmed]` |
| X-33 | Unused dependencies | `apps/storefront/package.json` declares `framer-motion ^14.14.0` and `lucide-react ^1.83.0` | No file under `src` imports either (import graph, RAN). `next/image` and `next/link` are also unused; raw `<img>` appears in 9 files | Decide at LUX-038: remove, or adopt with a bundle-size budget. Do not ship unused client libraries | `[Open]` (T-NEW) |
| X-34 | CI has no test step | Plan §22 CI/CD expects unit, integration, contract and e2e gates | `.github/workflows/ci-frontend.yml` (the only real workflow) runs install, lint, typecheck, build; no test runner dependency exists in `package.json`; the other seven workflows are `workflow_dispatch` placeholders | Gate list in section 25.4; nothing is claimed as covered | `[Confirmed]` gap |
| X-35 | Demo order id and seeded cart | `StoreContext.placeSimulatedOrder` builds `LUX-` + `Math.random`; default state pre-seeds the cart with two products, a wishlist item and recently viewed ids | Plan §10: `order_no` = `LX` + `yyMMdd` + 5 random Crockford characters from a server-side generator; AGENTS rule 9 | Server generates every business number. Demo logic is removed (frontend §D rows 44, 58) | `[Confirmed]` |
| X-36 | Library coordinates | See corrections COR-1 to COR-3 | | Documented above; applied at LUX-078 | `[Open]` until spike |
| X-37 | Handbook is still unread | Handbook v3.1 §22 is described as a generated copy of Plan §8 to §32 | Only headings were listed here | Treated as superseded by the Plan (X-20). Not re-verified | `[Open]` |

---

# 20. Catalogue of existing files (backend, infrastructure, CI, packages)

> Scope of this section: every file or directory that exists on disk today, outside `apps/storefront` (which has its own catalogue in the frontend blueprint, section 16). Status vocabulary: **EXISTS — IMPLEMENTED** (does what its purpose says), **EXISTS — PARTIALLY IMPLEMENTED**, **EXISTS — PLACEHOLDER** (a name with no behaviour), **EXISTS — GENERATED/BUILD OUTPUT**. Files that are only proposed are catalogued in section B.2 and carry `NEW`; in this section they are written `PROPOSED — NOT YET IMPLEMENTED` where mentioned. Verdicts: **RETAIN**, **REFACTOR**, **REPLACE**, **REMOVE**.

## 20.1 Backend build and application

| Path | Status | What it contains today | Exports / role | Depends on | Called by | APIs / tables / env | Tests | L/G/S | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| `backend/pom.xml` | IMPLEMENTED (skeleton) | Parent `spring-boot-starter-parent` **4.2.0**; Java 25; property `spring-modulith.version` 2.2.0; modules `sunsky-client`, `app` | Build root | Maven Central | CI, developers | none | n/a | L | RETAIN; add dependency management at LUX-078 (25.2) |
| `backend/app/pom.xml` | PARTIALLY IMPLEMENTED | Dependencies: `sunsky-client`, `spring-boot-starter`, `spring-modulith-starter-core`, test starters; `spring-boot-maven-plugin` | Application artefact | parent pom | CI | none | n/a | L | REFACTOR: add web, JDBC, Flyway, JobRunr, etc. in tickets (not before) |
| `backend/sunsky-client/pom.xml` | PLACEHOLDER | Empty plain-Java library | Future `SunskyClient` | none | `app` | none | none | L | RETAIN |
| `backend/app/src/main/java/in/luxtronics/LuxtronicsApplication.java` | IMPLEMENTED | `@SpringBootApplication @Modulithic(sharedModules="shared")` | Boot entry | Spring Boot, Modulith | JVM | none | `ModularityTests` | L | RETAIN |
| `.../shared/package-info.java` | IMPLEMENTED | Marks `shared` | Shared kernel marker | Modulith | Modulith verifier | none | `ModularityTests` | L | RETAIN |
| `.../{supplier,catalog,pricing,commerce,fulfillment,customer,ops}/package-info.java` (7 files) | IMPLEMENTED | `@ApplicationModule(displayName=...)` | Module markers | Modulith | verifier | none | `ModularityTests` | L | RETAIN |
| `.../src/test/java/in/luxtronics/ModularityTests.java` | IMPLEMENTED | `ApplicationModules.of(LuxtronicsApplication.class).verify()` | Fails the build on a module-boundary violation | Modulith test | CI (when `ci-backend` exists) | none | itself | L | RETAIN; area boundaries need `AreaBoundaryTest` (A.3, PROPOSED — NOT YET IMPLEMENTED) |
| `backend/app/src/main/resources/application.yml` | PARTIALLY IMPLEMENTED | Only `spring.application.name: luxtronics` | Config root | none | Boot | none | none | L | REFACTOR in tickets |
| `application-api.yml`, `-worker.yml`, `-local.yml`, `-staging.yml`, `-prod.yml`; `src/test/resources/application-test.yml` | PLACEHOLDER | Empty (comments only) | Profile files | none | Boot profiles | none | none | L | RETAIN names; fill per ticket |
| `backend/.env.example` | IMPLEMENTED | Names only: `SPRING_PROFILES_ACTIVE`, `SUNSKY_API_KEY`, `SUNSKY_API_SECRET` (empty), `SUNSKY_CREATE_ORDER_ENABLED=false`, `REVALIDATE_HMAC_SECRET` | Env contract | Plan Appendix C | developers | env vars listed | none | L | RETAIN. `SUNSKY_CREATE_ORDER_ENABLED` is reserved and must not be wired in the Launch build (X-24) |
| `db/migration/.gitkeep` | PLACEHOLDER | Empty directory | Flyway location | none | Flyway (when added) | no tables exist | none | L | RETAIN; first migration is a ticket |
| `prompts/enrichment/v1/`, `templates/email/`, `templates/invoice/` (`.gitkeep`) | PLACEHOLDER | Empty | Resources | none | none | none | none | G / L | RETAIN |
| `src/test/resources/wiremock/{msg91,razorpay,shiprocket,sunsky}/` (`.gitkeep`) | PLACEHOLDER | Empty | Synthetic stubs location | none | tests (future) | none | none | L | RETAIN; synthetic data only (AGENTS rule 12) |
| `backend/target/generated-spring-modulith/javadoc.json` and `build/generated-spring-modulith/javadoc.json` (repository root) | GENERATED/BUILD OUTPUT | Generated by a Modulith build on this machine. **Corrected path:** an earlier draft of this table named `backend/build/...`, which does not exist. Both paths are matched by `.gitignore` (lines 24 and 16) and `git ls-files` lists neither, so X-16's question "committed or untracked" is answered: **untracked and ignored** | none | none | none | none | none | — | No repository action needed; delete locally if wanted (X-16 can be closed) |

Observed totals (read from disk): 1 application class, 8 `package-info.java`, 1 test class, 0 controllers, 0 services, 0 repositories, 0 migrations, 0 tables.

## 20.2 Infrastructure

| Path | Status | Content | Role | Env / ports | Tests | L/G/S | Verdict |
|---|---|---|---|---|---|---|---|
| `infra/docker/compose.yml` | IMPLEMENTED (local only) | Services: `postgres:18`, `minio`, `imgproxy:latest`, `wiremock`, `mailpit`. Local-dev default passwords are written in the file (local only, not secrets for any real system) | Local development stack | local ports | none | L | REFACTOR: pin `imgproxy` to a version, not `latest`; move defaults to an untracked `.env`; no Valkey/Meilisearch (consistent with D-06, D-07) |
| `infra/docker/compose.observability.yml` | PLACEHOLDER | `services: {}` | Local observability | none | none | L | RETAIN |
| `infra/scripts/export-openapi.sh`, `seed-local.sh` | PLACEHOLDER | Print a message and `exit 1` | OpenAPI export; local seed | none | none | L | RETAIN as ticket stubs |
| `infra/scripts/build-redirect-map.ts`, `sanitize-fixtures.ts` | PLACEHOLDER | Throw "not implemented" | Redirect map; fixture sanitiser (rule 12 helper) | none | none | L | RETAIN |
| `infra/k6/*.js` | PLACEHOLDER | One-line files | Load tests (T-NEW) | none | none | L | RETAIN |
| `infra/terraform/**` | PLACEHOLDER | `.gitkeep` only | IaC (OpenTofu) | none | none | L | RETAIN; Plan §22.4 decides content |

## 20.3 CI and repository governance

| Path | Status | Content | Verdict / note |
|---|---|---|---|
| `.github/workflows/ci-frontend.yml` | IMPLEMENTED | checkout, pnpm, Node from `.node-version`, `pnpm install --frozen-lockfile`, lint, typecheck, build. **No test step** (X-34) | REFACTOR: add unit, a11y, contract and Playwright gates when their tools exist |
| `.github/workflows/{ci-backend,deploy-backend,e2e-pr,infra,k6,nightly,security}.yml` | PLACEHOLDER (`workflow_dispatch` only) | No jobs that check anything | RETAIN as slots; **the absence of a running backend CI means `ModularityTests` is not yet enforced anywhere** |
| `.github/dependabot.yml` | IMPLEMENTED | npm, maven, github-actions, docker ecosystems | RETAIN |
| `.gitleaks.toml` | IMPLEMENTED | Custom rule for Sunsky credentials | RETAIN; wire into `security.yml` |
| `.github/CODEOWNERS` | PLACEHOLDER | Entirely commented | REFACTOR when owners exist (module and `docs/` ownership) |
| `package.json` (root), `pnpm-workspace.yaml`, `turbo.json`, `.node-version` (24.14.1), `.sdkmanrc` (java 25-tem) | IMPLEMENTED | Workspace tooling; `packageManager: pnpm@12.29.0`; node >=24 | RETAIN |

## 20.4 Shared packages and e2e

| Path | Status | Content | Verdict |
|---|---|---|---|
| `packages/api-client/openapi.json` | PLACEHOLDER | Valid stub with empty `paths` | REPLACE by exported backend OpenAPI |
| `packages/api-client/src/schema.d.ts` | GENERATED | Generated; **never edited by hand** (AGENTS rule 7) | RETAIN; regenerate |
| `packages/api-client/src/index.ts` | PARTIALLY IMPLEMENTED | Re-exports types only; dependencies `openapi-fetch`, `openapi-typescript` declared | REFACTOR: add the typed client factory (frontend §E) |
| `packages/ui`, `packages/utils` | PLACEHOLDER | Package shells | RETAIN |
| `packages/config` | PARTIALLY IMPLEMENTED | tsconfig base and nextjs presets, Tailwind `theme.css`, empty ESLint preset | REFACTOR: fill ESLint preset |
| `e2e/package.json`, `e2e/playwright.config.ts` | PARTIALLY IMPLEMENTED | Config only; spec directories empty | RETAIN |

## 20.5 Documents that are stubs

`docs/newplan.md`, `docs/ARCHITECTURE.md`, `docs/API_CONTRACT.md`, `docs/DATABASE_SCHEMA.md`, `docs/TESTING.md` and the ADR-001 to ADR-006 files are pointer/placeholder documents (proposed, bodies TBD). AGENTS rule 11 requires them to be updated when behaviour changes. **Until they have bodies, this blueprint pair is the only written architecture reference**, and it is not an approved ADR.

## 20.6 Where the real code is

Of the real source in the repository, 8098 are the 37 TS/TSX files in `apps/storefront/src` (line counts from the import-graph script) and 55 are Java (counted). The backend is a skeleton. The detailed per-file catalogue for the storefront (exports, imports, callers, verdict) is in the frontend blueprint, section 16.

---

# 21. Backend call chains, module graph and database ownership

> Everything here is `[Proposal]` unless it says EXISTS. No controller or table exists today.

## 21.1 Call chains for Launch features

Legend: `web` = controller (`api` profile only); `app` = application service (`@Transactional`); `facade` = root-package interface of the called module; `store` = repository; `job` = JobRunr (worker only).

| # | Feature | Chain | Transaction boundary | Outbound call |
|---|---|---|---|---|
| 1 | Product page (SF-03) | `catalog.web.ProductController` → `ProductPageFacade.page` → `CatalogFacade` (own area) + `PricingFacade.priceOf` + `InventoryFacade.availability` → `store` reads (JdbcClient) | read-only | none |
| 2 | Search (SF-05) | `SearchController` → `SearchFacade.search` → `SearchPort` → `PgSearchAdapter` | read-only | none |
| 3 | Add to cart (SF-11) | `CartController` → `CartFacade.addItem` → `CatalogFacade.isPurchasable` → `CartRepository` | one tx | none |
| 4 | Import request (SF-15) | `ImportRequestController` → `CheckoutFacade.requestImport` → store request + outbox(`QuoteRequested`) → commit | one tx | **after commit**: job `RequestQuote` → `SupplierFacade.requestQuote` → `SunskyGateway` (lane: quote) |
| 5 | Accept quote (SF-17) | `CheckoutFacade.accept` → verifies quote not expired and within tolerance → `PaymentFacade.createPaymentOrder` (intent row first) | tx 1: intent; tx 2: store provider id | Razorpay create-order (not inside a tx) |
| 6 | Place order (SF-20) | `CheckoutController` → `CheckoutFacade.placeOrder` (idempotency interceptor) → `TaxFacade.taxFor` + `PricingFacade` → `OrderFacade.create` → `PaymentFacade` | tx 1: order + lines + attempt + outbox; tx 2: provider id | Razorpay create-order |
| 7 | Razorpay webhook (WH-01) | `RazorpayWebhookController` → verify HMAC on raw body → `payment.webhook_inbox` insert (dedupe) → 2xx; job `ProcessPaymentEvent` → `OrderFacade.markPaid` → events `OrderPaid` | inbox tx; job tx | `fetch payment` only when state is unknown |
| 8 | Supplier sync | job `SyncListJob` → `SunskyGateway` → staging tables → merge tx per batch → event `SupplierBatchApplied` → listeners in `catalog` | per batch | Sunsky list/detail |
| 9 | Publish product | `catalog` listener → publish rules (domain) → `ProductPublished` → `pricing` listener recompute → outbox tags | per product | none |
| 10 | Revalidate | job `SendRevalidation` → batch ≤ 500 tags / 2 s → HMAC POST | none | storefront |
| 11 | OTP lookup (SF-22/23) | `LookupController` → `LookupFacade.sendOtp` → Bucket4j bucket (PostgreSQL) + challenge row → after commit `NotificationFacade.send` | one tx then call | MSG91/SES |
| 12 | Staff action (AD-*) | `Admin*Controller` → facade method → `StaffFacade.can` → action → `AuditFacade.audit` in the **same tx** | one tx | none |

## 21.2 Module dependency graph (target; verified by `ModularityTests` once code exists)

```mermaid
flowchart TD
    subgraph shared[shared kernel]
        S1[money, id, time, problem, web, security, events]
    end
    OPS[ops<br/>admin, reporting]
    SUP[supplier]
    CAT[catalog<br/>catalog, media, search, content, seo]
    PRC[pricing<br/>pricing, tax]
    COM[commerce<br/>cart, checkout, payment, order]
    FUL[fulfillment<br/>fulfillment, inventory]
    CUS[customer<br/>customer, notification]
    CAT -->|SupplierFacade| SUP
    PRC -->|SupplierFacade| SUP
    COM -->|CatalogFacade, PricingFacade, TaxFacade, InventoryFacade| CAT
    COM --> PRC
    COM --> FUL
    FUL -->|SupplierFacade| SUP
    CAT -->|PricingFacade, InventoryFacade| PRC
    CAT --> FUL
    COM -->|NotificationFacade, LookupFacade| CUS
    CUS -->|OrderFacade| COM
    OPS -.->|AuditFacade, SettingsFacade, StaffFacade used by all| shared
    SUP -.->|events| CAT
    CAT -.->|events| PRC
    COM -.->|events| FUL
    shared --- SUP
```

The one cycle risk is `commerce` ⇄ `customer` (lookup needs orders; checkout needs notifications). Resolution `[Proposal]`: `commerce` depends on `customer.NotificationFacade` only; `customer.LookupFacade` reads orders through a `commerce.OrderLookupFacade`. Modulith will reject any cycle; if it does, the cycle is broken with an event, not by relaxing the rule.

## 21.3 Database ownership graph

```mermaid
flowchart LR
    subgraph PG[PostgreSQL 18: one database, one schema per area]
        direction TB
        s1[supplier.*]:::own
        c1[catalog.* media.* search.* content.* seo.*]:::own
        p1[pricing.* tax.*]:::own
        o1[cart.* checkout.* payment.* sales.*]:::own
        f1[fulfillment.* inventory.*]:::own
        u1[customer.* notification.*]:::own
        a1[admin.* reporting.rm_*]:::own
        j1[jobrunr_* shedlock sessions rate_limit outbox]:::infra
    end
    classDef own fill:#eef,stroke:#446;
    classDef infra fill:#efe,stroke:#464;
    SUPm[supplier module] --> s1
    CATm[catalog module] --> c1
    PRCm[pricing module] --> p1
    COMm[commerce module] --> o1
    FULm[fulfillment module] --> f1
    CUSm[customer module] --> u1
    OPSm[ops module] --> a1
    SUPm & CATm & PRCm & COMm & FULm & CUSm & OPSm -.-> j1
```

Rules: one schema has exactly one owning area; a module reads another module's data only through a facade or an `rm_*` read view that the **owner** publishes (X-25). Framework tables (JobRunr, ShedLock, Spring Session, Bucket4j, outbox) are infrastructure owned by `shared` and have a separate Flyway location. `[Proposal]` per-profile DB roles: `api` has no `DELETE` on money tables; `worker` has no access to `admin.*` credentials.

## 21.4 Job and event graph

```mermaid
flowchart LR
    subgraph api[api profile]
        C[Controllers]
    end
    subgraph worker[worker profile]
        JR[JobRunr server]
        L[Listeners]
    end
    subgraph pg[PostgreSQL]
        Q[(jobrunr tables)]
        EP[(event publication registry)]
        OB[(outbox)]
        IN[(webhook inbox)]
    end
    C -->|enqueue| Q
    C -->|publish event in tx| EP
    C -->|webhook insert| IN
    JR --> Q
    JR -->|process| IN
    L --> EP
    JR --> OB
    OB -->|HMAC| ST[Storefront]
    JR -->|SunskyGateway only| SK[Sunsky]
    JR --> RZ[Razorpay fetch/refund]
    JR --> MS[MSG91 / SES]
```

---

# 22. Redis / Valkey and cache evaluation (per use case)

> **Position `[Decision]`, restated from D-06 and Plan §22.2:** Launch has **no Redis/Valkey**. This section evaluates each possible use so the Scale-tier decision is made on evidence. Nothing here introduces Redis. Where a use is rated "Valkey at Scale", the trigger is a measured failure of the PostgreSQL or Caffeine design, not preference. Plan §23.3 item 4 conflicts with this (X-29) and is read as Scale-tier.

Common failure rule: Valkey, if ever added, is a **cache and rate-limit accelerator, never the source of truth**. Its loss must degrade performance, not correctness or money.

| # | Use case | Why it is considered | PostgreSQL / in-process alternative (Launch design) | Structure and key naming if Valkey were used | TTL | Invalidation | Failure behaviour with Valkey down | Scope | Recommendation |
|---|---|---|---|---|---|---|---|---|---|
| RD-1 | HTTP session store | Spring Session on Redis is common | **Spring Session JDBC** (D-06). Sessions here are staff and OTP-lookup only (no customer accounts at Launch), so volume is tiny | Hash `lux:sess:{id}` | idle timeout | delete on logout | Users logged out if not persisted | L: PG. S: not needed | **Not Redis.** PostgreSQL |
| RD-2 | Rate limiting / abuse buckets | Atomic counters, low latency | **Bucket4j with the PostgreSQL backend** (D-06). Launch traffic is low; OTP and request endpoints are the sensitive ones | `lux:rl:{scope}:{key}` token bucket via Lua | bucket window | none | Fail **closed** for OTP/auth, **open with logging** for read endpoints | L: PG. S: only if the bucket table shows lock contention under T-NEW load | **Not Redis at Launch.** Revisit at Scale with a measured contention number |
| RD-3 | OTP codes / challenges | Short TTL keys are natural in Redis | `customer.otp_challenge` row with hashed code, attempts, expiry; a cleanup job | `lux:otp:{contactHash}` | 5 to 10 min `[Open]` | on verify | Users cannot log in to lookup | L | **PostgreSQL.** The row is also the audit trail |
| RD-4 | Idempotency keys | Fast duplicate detection | `IdempotencyInterceptor` stores key + request hash + response in PostgreSQL for 24 h, same transaction as the effect | `lux:idem:{key}` | 24 h | none | A duplicate could be double-processed if the cache is lost: **unacceptable for money** | L | **PostgreSQL only, never Redis** (correctness) |
| RD-5 | Job queue | Sidekiq-style | **JobRunr on PostgreSQL** (D-06) with ShedLock for singletons | n/a | n/a | n/a | n/a | L | **PostgreSQL** |
| RD-6 | Distributed locks | Locks across instances | ShedLock (PostgreSQL) and row-level locks / advisory locks | `lux:lock:{name}` | lease | release | Two workers may run a singleton job | L | **PostgreSQL** |
| RD-7 | Product / listing read cache | Reduce DB load on hot pages | Next Cache Components + Cloudflare cache (frontend) in front; **Caffeine** in the backend for menu, settings, FX, flags | `lux:pdp:{id}:{variant}` JSON | 60 s to 5 min | tag events from `ProductPublished`/`PriceChanged` | Slower but correct (read PostgreSQL) | L: Caffeine + CDN. S: Valkey only if multi-instance Caffeine gives inconsistent prices between instances | **No Redis at Launch.** If it comes, cache **only** public read models |
| RD-8 | Cart | Fast cart ops | `cart.cart` rows (server-side from Launch; must survive restarts and be auditable) | Hash `lux:cart:{id}` | 30 d `[Open]` | on order | Lost carts | L | **PostgreSQL** (state, not cache) |
| RD-9 | Price and availability read model | Hot reads, REQ-12 freshness | Compute on read from `pricing.variant_price`; `{expire:0}` tag on change; at most a materialised `rm_*` | `lux:price:{variant}` | ≤ 5 min | `PriceChanged` | Falls back to DB | L: no. S: maybe | **No** at Launch. A stale price is a money risk: if cached at Scale, TTL ≤ 60 s and always re-verified at checkout |
| RD-10 | Search | Typeahead speed | PostgreSQL FTS + `pg_trgm` behind `SearchPort` (D-07). Meilisearch only if T-08 fails | n/a | n/a | n/a | n/a | L | **Not Redis.** (Redis search is a different decision from Meilisearch; neither at Launch) |
| RD-11 | Pub/Sub or event bus | Cross-instance notifications | Spring Modulith event publication registry in PostgreSQL + outbox | channel `lux:evt:*` | n/a | n/a | Lost events | L | **PostgreSQL.** Pub/Sub is not durable |
| RD-12 | Revalidation batching | Debounce tags | Outbox table + a single scheduled sender | set `lux:tags:pending` | 2 s window | n/a | Pages stale until TTL | L | **PostgreSQL outbox** |
| RD-13 | Feature flags / settings | Fast reads | `ops.admin` settings table + Caffeine | `lux:flag:{name}` | 30 s | on change | Defaults apply | L | **PostgreSQL + Caffeine** |
| RD-14 | Sunsky throttle state | Shared across worker instances | Bucket4j/PG lane state in the gateway; **Launch runs one worker instance** (Plan §22) | `lux:sunsky:lane:{x}` | n/a | n/a | Could breach the 1.5 s limit with two workers | L | **PostgreSQL.** Scale: re-evaluate if more than one worker is needed |
| RD-15 | Staff dashboards/reports | Cached aggregates | `rm_*` views refreshed by job | `lux:rpt:{name}` | minutes | job | Slow report | L | **PostgreSQL** |

Summary: **zero of fifteen** use cases require Redis/Valkey at Launch; **RD-2, RD-7, RD-9, RD-14** are the only candidates at Scale and each has a named measurable trigger. Adding Valkey adds: a new stateful service, a new failure mode, a new secret, a new backup/monitoring target and, for managed Valkey, a monthly cost (not quantified here: pricing is `[Open]`). Cost is therefore recorded as a reason to defer, not as a number.

## 22.1 Cache architecture (all layers)

```mermaid
flowchart TB
    U[Browser] --> CF[Cloudflare edge cache]
    CF --> NX[Next server<br/>Cache Components, tags]
    NX -->|server fetch| API[Backend api]
    API --> CAF[Caffeine<br/>menu, flags, FX, settings]
    API --> PG[(PostgreSQL<br/>source of truth + rm_ views)]
    API -.->|Scale tier only, evidence required| VK[(Valkey)]
    OBX[(outbox)] --> SND[revalidation sender] -->|HMAC /api/revalidate| NX
    PG --> OBX
    IMG[imgproxy] --> CF
    classDef opt stroke-dasharray: 5 5
    class VK opt
```

---

# 23. Threat register

> Threat IDs `TH-nn`. "Control" is what the design already requires; "Proposed" is added here. Status: **Designed** (in this blueprint pair), **Existing** (in the repo today), **Open**. Likelihood/impact are qualitative (L/M/H) `[Assumption]`: they were not measured.

| ID | Asset | Threat / actor | Vector | L | I | Existing control (EXISTS in repo) | Designed control | Residual / open | Tests |
|---|---|---|---|---|---|---|---|---|---|
| TH-01 | Sunsky credentials | Leak of key/secret | Commit, log, fixture, error | M | H | `.gitleaks.toml` rule (EXISTS); `.env.example` has empty values | Secrets manager; masking in `shared.security`; `NoSecretInLogsTest`; `security.yml` runs gitleaks | `security.yml` is a placeholder | `NoSecretInLogsTest` |
| TH-02 | Supplier orders | Accidental or malicious live `createOrder` | Code path, flag, config drift | L | H | Rule 4 in AGENTS.md; `SUNSKY_CREATE_ORDER_ENABLED=false` in `.env.example` | Connector absent from Launch build; `NoLiveCreateOrderTest`; pipeline check on prod config (X-24, REQ-28) | Test class not yet written | `NoLiveCreateOrderTest` |
| TH-03 | Customer data | OTP brute force / enumeration | `/lookup/otp/*` | H | M | none | Turnstile; Bucket4j; fixed-time responses; attempts cap; no existence hints | Limits `[Open]` | OTP brute-force and enumeration tests |
| TH-04 | Payments | Forged webhook | `POST /webhooks/razorpay` | M | H | none | HMAC-SHA256 on raw body, constant-time compare, inbox dedupe | Needs raw-body filter order | Bad-signature and replay tests |
| TH-05 | Payments | Client claims success | `verify` endpoint abuse | M | H | none | Order PAID only from verified server data (webhook or fetch) | — | Order-state tests |
| TH-06 | Money | Price tampering | Client sends price | M | H | none (demo computes totals client-side: `StoreContext.tsx`) | Backend computes all totals; DTOs carry no client price | Demo code must not ship | Contract test: request has no price field |
| TH-07 | Margin | Supplier price/ID leak | Public DTO / bundle | M | H | **Present in demo bundle** (`supplierPriceUsd`, `supplierProductId`, X-31) | DTO allow-list; mocks removed before deploy | Until removal, never deploy the demo publicly | `NoSupplierFieldInPublicDto` test |
| TH-08 | Cache integrity | Forged revalidation | `/api/revalidate` | L | M | `REVALIDATE_HMAC_SECRET` named in both `.env.example` | HMAC + 5 min window + tag allow-list | — | Signature, stale, bad-tag tests |
| TH-09 | Admin console | Admin reachable on public host | Routing | M | H | none | `proxy.ts` 404 off `admin.`; Cloudflare Access; TOTP; per-method `can()` | `proxy.ts` NEW | Host-rule test |
| TH-10 | Staff accounts | Account takeover | Phishing, credential stuffing | M | H | none | Access + TOTP; short sessions; audit; sensitive-action re-auth | — | Auth tests |
| TH-11 | Browser | XSS via product HTML | Supplier `descriptionHtml` | H | M | none | OWASP sanitizer at ingest; allow-list renderer; CSP (X-23) | CSP strategy open | Sanitiser corpus test |
| TH-12 | Browser | CSP too weak (`unsafe-inline`) | Nonce vs cache conflict (X-23) | M | M | none | Split CSP policy: nonce on dynamic families; hash/SRI approach evaluated for cached ones (frontend §F.2) | **Open decision** | CSP header tests; browser check |
| TH-13 | Infrastructure | SSRF | Image fetch, webhook URL | M | H | none | Fetch only from Sunsky image hosts allow-list; block private ranges; no user-supplied URLs fetched | — | SSRF tests |
| TH-14 | Storage | Zip-slip / zip bomb | Sunsky image zips | M | M | none | `SafeZipReader` limits (D.12) | Limits `[Open]` | Malicious archive fixtures |
| TH-15 | Availability | Sunsky throttle or ban | Over-request | M | M | none | One lane gateway, adaptive interval, breaker | Quota unknown (S-13/S-14) | Throttle simulation |
| TH-16 | Integrity | Unsigned Sunsky callback | Spoofed `/webhooks/sunsky/...` | H | L | none | Path token; hint-only; refresh by read | — | Spoof test |
| TH-17 | Data protection | PII in logs | Logging request bodies | M | M | none | Structured logging; masking; ArchUnit/regex checks | — | `NoSecretInLogsTest` |
| TH-18 | Supply chain | Malicious or abandoned dependency | npm/Maven | M | H | Dependabot (EXISTS) | Lockfiles; `--frozen-lockfile` (EXISTS in `ci-frontend`); SCA scan in `security.yml` | Scan not wired | CI |
| TH-19 | Database | Injection | Dynamic SQL | L | H | none | Spring Data JDBC and `JdbcClient` with parameters only; sort fields from an allow-list | — | SQL-injection tests |
| TH-20 | Idempotency | Double charge/order | Double click, retry | M | H | none | `Idempotency-Key` + DB unique constraint + provider receipt | — | `PlaceOrderIdempotencyTest` |
| TH-21 | Backups | Data loss | Corruption, delete | L | H | none | PITR single-AZ, RTO 4 h / RPO 5 min (Plan); quarterly restore test | Multi-AZ is C-42 | Restore drill |
| TH-22 | Privacy | DPDP request mishandled | Erasure vs retention (invoices) | M | M | none | Erasure workflow keeps tax records per law; counsel decides | Counsel `[Open]` | Workflow tests |

---

# 24. Failure-scenario matrix

> "Never auto-retry an operation with an uncertain external side effect" applies to rows 3, 4 and 9. Alerts are named from Plan §22's alert list conceptually; exact thresholds are `[Open]`.

| # | Failure | Detection | System behaviour | Recovery | Consistency guarantee | Files / classes (PROPOSED unless noted) | Tests | Alert |
|---|---|---|---|---|---|---|---|---|
| 1 | PostgreSQL down | `/health` fails; connection errors | `api` returns 503 problem; storefront serves cached HTML for cached families; checkout unavailable | Restore/failover (single-AZ PITR) | No partial writes (transactions) | `HealthController` | Chaos test | DB-down page |
| 2 | Sunsky unreachable or HTML/empty reply | Envelope parser classifies | Gateway breaker opens; sync pauses with checkpoint; storefront unaffected (mirror) | Auto half-open probe | Checkpointed; no partial merge | `Envelope`, `SunskyGateway` | WireMock fault tests | Sync stale > N h |
| 3 | Quote call times out | Timeout | Request stays `QUOTE_PENDING`; **no re-send until the first outcome is known** (read) | Staff retry or customer waits | One quote per request | `quote` | Timeout test | Quotes pending |
| 4 | Razorpay create-order unknown outcome | Timeout after send | Attempt marked `UNKNOWN`; fetch by receipt to learn the truth; never create a second | Reconcile job | Exactly one payment order per `order_no` | `PaymentFacade` | Fault tests | Unknown attempts |
| 5 | Webhook delivered twice / out of order | Inbox unique key | Second ignored; state machine rejects regressions | none | Idempotent | `webhook_inbox` | Replay test | — |
| 6 | Webhook never arrives | Reconciliation job finds pending > N min | Fetch payment status | Auto | Eventually consistent | `ReconcilePaymentsJob` | Test | Unreconciled > N |
| 7 | Revalidation call fails | Outbox row not delivered | Retry with backoff; TTL bounds staleness | Auto | At-least-once | outbox sender | Test | Outbox age |
| 8 | Storefront down | Health, Cloudflare | Backend unaffected; revalidation retries | Redeploy | — | — | — | Uptime check |
| 9 | Refund outcome unknown | Timeout | Mark `UNKNOWN`; reconcile by read | Staff review | No double refund | `refund` | Test | Unknown refunds |
| 10 | Duplicate place-order | Same key | Same response | none | Idempotent | `IdempotencyInterceptor` | `PlaceOrderIdempotencyTest` | — |
| 11 | Job crashes mid-batch | JobRunr failure | Retry from checkpoint; idempotent handlers | Auto | At-least-once | jobs | Crash test | Failed jobs |
| 12 | Two workers run a singleton | ShedLock | One acquires | none | Single runner | `@SchedulerLock` | Test | — |
| 13 | Disk or storage full | Metrics | Media fetch pauses | Expand | — | media | — | Storage alarm |
| 14 | FX rate stale | Age check | Prices frozen at last good + guardrail trip; staff alert | Staff | Prices never computed from stale-unknown | `pricing` | Test | FX age |
| 15 | Price guardrail trip | Domain rule | Publish held; staff review | Staff | No unsafe price live | `Guardrail` | Test | Guardrail count |
| 16 | Image pipeline poison file | Limits | Skip + log + flag asset | Staff | Product keeps placeholder | `SafeZipReader` | Fixture | Media failed |
| 17 | Bad deploy | Smoke test | Roll back application; migrations additive | Rollback | Expand-and-contract | CD | Smoke | Deploy failed |
| 18 | OTP provider down | Send failure | User sees a generic retry message; staff alert | Retry later | No code stored if send failed? **Store, but not counted as attempt** `[Open]` | `NotificationFacade` | Test | SMS failure rate |

---

# 25. Technology decision register and architectural decision register

## 25.1 Method

Entries use the labels `[CONFIRMED]` (in the repository today), `[EXISTING]` (on disk), `[PROPOSAL]`, `[ASSUMPTION]`, `[OPEN]`, `[DEPRECATED]`. "Verified" says what was actually checked; **registry existence is not compatibility**.

## 25.2 Verified dependency versions (Maven Central / npm, checked with network calls during the deep-dive)

| Artefact | Version found | State | Note |
|---|---|---|---|
| `spring-boot-starter-parent` | 4.2.0 | `[EXISTING]` in `backend/pom.xml` | Also current release |
| `spring-modulith-bom` | 2.2.0 | `[EXISTING]` property | |
| `jobrunr` / `jobrunr-spring-boot-4-starter` | 9.1.0 | `[PROPOSAL]` | Corrects COR-1 |
| `shedlock-spring` | 7.12.0 | `[PROPOSAL]` | |
| `flyway-core`, `flyway-database-postgresql` | 13.14.0 | `[PROPOSAL]` | PostgreSQL 18 support in this Flyway line **not verified** |
| `springdoc-openapi-starter-webmvc-ui` | 3.3.0 | `[PROPOSAL]` | Corrects COR-3 |
| `testcontainers`, `testcontainers-postgresql` | 2.0.5 | `[PROPOSAL]` | Corrects COR-2 |
| `wiremock-standalone` | 3.13.2 stable, 4.0.0-beta.44 latest | `[OPEN]` | TD-7 |
| `wiremock-spring-boot` | 4.4.3 | `[OPEN]` | |
| `bucket4j_jdk17-postgresql` | 8.23.0 | `[PROPOSAL]` | |
| `spring-session-jdbc` | 4.2.0 | `[PROPOSAL]` | |
| `micrometer-registry-cloudwatch2` | 1.18.0 | `[PROPOSAL]` | |
| `sentry-spring-boot-4-starter` | 9.0.0-alpha.1 | `[OPEN]` | Latest is an **alpha**; vendor choice not made |
| `spotbugs-maven-plugin`, `spotless-maven-plugin`, `jacoco-maven-plugin`, `archunit-junit5`, `owasp-java-html-sanitizer` | 4.10.5.0, 3.12.0, 0.8.16, 1.5.1, 20261110.1 | `[PROPOSAL]` | |

## 25.3 Technology decisions

| ID | Decision | Recommendation | Alternatives | Trade-offs | Cost (indicative `[Assumption]`) | Scope | Verification status |
|---|---|---|---|---|---|---|---|
| TD-1 | Application style | Modular monolith, `api` + `worker` profiles, one jar (D-01 family) `[CONFIRMED]` | Microservices | Simplicity vs independent scaling | Lowest ops | L | Skeleton exists; Modulith test exists |
| TD-2 | Database | PostgreSQL 18 + Flyway `[DECISION]` | MySQL, managed NoSQL | One store for jobs, sessions, search, buckets | One managed DB | L | Image in compose; no migration |
| TD-3 | Data access | Spring Data JDBC + `JdbcClient`, no JPA `[DECISION]` | JPA/Hibernate | Explicit SQL vs less boilerplate | none | L | Not started |
| TD-4 | Jobs | JobRunr + ShedLock on PostgreSQL | Quartz, Redis queue, SQS | Fewer moving parts | JobRunr license tier: **not verified** | L | Version exists; boot-4 starter exists |
| TD-5 | Search | PostgreSQL FTS + `pg_trgm` behind `SearchPort`; Meilisearch only if T-08 fails (D-07) | Elasticsearch, OpenSearch | Quality vs ops | none at L | L | T-08 not run |
| TD-6 | Cache | Caffeine + CDN at Launch; Valkey Scale only (D-06, section 22) | Redis at Launch | Complexity | none at L | L/S | Section 22 |
| TD-7 | Test HTTP stubbing | WireMock 3.13.2 stable `[PROPOSAL]` (4.0.0-beta.x is the only 4.x) | WireMock 4 beta, MockServer | Stable API vs future alignment | none | L | Existence only |
| TD-8 | Observability | Micrometer → CloudWatch; Sentry vendor open | Datadog, Grafana stack | Cost vs depth | `[OPEN]` | L | Existence only; Sentry Boot-4 starter is alpha |
| TD-9 | Object storage | `ObjectStoragePort`: RD-2 default / S3 | MinIO in prod | Egress cost | `[OPEN]` | L | MinIO in compose for dev |
| TD-10 | Auth | Staff: Cloudflare Access + TOTP; shoppers: OTP lookup; no accounts at Launch (D-41) | Auth0/Keycloak | Scope | none | L | Design only |
| TD-11 | Payments | Razorpay; no COD at Launch | Others | India UPI coverage | provider fees | L | Not integrated |
| TD-12 | IaC | OpenTofu under `infra/terraform` | Terraform | License | none | L | `.gitkeep` only |

## 25.4 CI quality gates (current vs target)

| Gate | Today | Target | Where |
|---|---|---|---|
| Lint, typecheck, build (frontend) | **Run** by `ci-frontend.yml` | keep | EXISTS |
| Frontend unit and component tests | Missing (X-34) | Vitest or equivalent `[OPEN]` | NEW |
| Backend compile + `ModularityTests` | Not run in CI (`ci-backend.yml` placeholder) | run on PR | NEW |
| Architecture tests (`AreaBoundaryTest`, `NoLiveCreateOrderTest`...) | Not written | run on PR | NEW |
| Contract: OpenAPI regenerate and diff | Missing | fail on diff | NEW |
| Secret scan | Config exists, not wired | `security.yml` | NEW |
| SCA / dependency audit | Dependabot only | add | NEW |
| E2E (Playwright) | Config only | smoke on PR | NEW |
| Load (k6) | Placeholder | nightly | NEW |

## 25.5 Architectural decision register (ADR-style index; none is approved by the Owner)

| ADR (proposed number) | Subject | Label | Source | Needs |
|---|---|---|---|---|
| ADR-P1 | Modular monolith with `api`/`worker` profiles | `[CONFIRMED]` skeleton | Plan §8, repo | Owner ratification |
| ADR-P2 | No Redis/Valkey before Scale (X-29) | `[DECISION]` D-06 | Plan §22.2 | Tech-lead ADR |
| ADR-P3 | `createOrder` absent from Launch build (X-24) | `[CONFIRMED]` rule | AGENTS rule 4 | none |
| ADR-P4 | Split CSP strategy (X-23) | `[OPEN]` | Bundled Next docs | Tech lead + Owner |
| ADR-P5 | Reporting views contract `rm_*` (X-25) | `[PROPOSAL]` | blueprint | Tech lead |
| ADR-P6 | Number format for requests/orders (X-26) | `[PROPOSAL]` | blueprint | Tech lead |
| ADR-P7 | Revalidation profile `{expire:0}` vs `"max"` (X-22) | `[CONFIRMED]` docs; test pending | Next docs | LUX-040 test |
| ADR-P8 | WireMock stable vs beta (TD-7) | `[OPEN]` | Maven | Tech lead |
| ADR-P9 | Cache Components + `partialPrefetching` stay (existing config) | `[EXISTING]` | `next.config.ts` | compatibility spike |

---

# 26. Launch / Growth / Scale / Optional / Open / Not-recommended classification

| Class | Components |
|---|---|
| **LAUNCH** | Modular monolith (`api`, `worker`); PostgreSQL 18 + Flyway; Spring Data JDBC; JobRunr + ShedLock; Bucket4j (PG); Spring Session JDBC; Caffeine; `SunskyGateway` (read-only lanes); catalogue sync, publish rules, pricing, GST; cart, import request/quote, checkout, Razorpay, webhooks; OTP lookup; staff console with Access + TOTP; object storage + imgproxy + Cloudflare; Micrometer + logs; WireMock-based tests; Turnstile |
| **GROWTH** | `createOrder` live connector (LUX-084, Owner approval C-23); customer accounts (LUX-086); coupons (SF-14); reviews; marketing alerts; enrichment (LUX-083); WhatsApp (WH-05); COD (C-04) |
| **SCALE** | Valkey (RD-2, RD-7, RD-9, RD-14, only with evidence); Meilisearch (only if T-08 fails); Multi-AZ database (C-42); read replica; second worker; dedicated search |
| **OPTIONAL** | OpenTelemetry full tracing sink; Sentry; Grafana stack (`compose.observability.yml` exists, empty); k6 nightly |
| **OPEN DECISION** | CSP strategy (X-23); reporting views (X-25); request-number format (X-26); WireMock beta vs stable; Sentry vendor; permission names (Q-H3 remainder); OTP limits |
| **NOT RECOMMENDED** | Kafka or other brokers; Elasticsearch/OpenSearch; Kubernetes; microservices; GraphQL; JPA/Hibernate (conflicts with D-03); Redis at Launch (X-29) |

---

# 27. Additional diagrams

Diagrams not already in section 14: module graph, database ownership, job/event graph and cache architecture are in 21.2, 21.3, 21.4 and 22.1. Deployment and Sunsky/payment views follow. The authentication/authorization flow is in the shared integration section (CAI.5) and the payment lifecycle in CAI.6.

## 27.1 Deployment and infrastructure (Launch tier, per Plan §22)

```mermaid
flowchart TB
    subgraph edge[Cloudflare]
        DNS[DNS + WAF]
        CDN[Cache]
        ACC[Access for admin.luxtronics.in]
    end
    subgraph app[Single region, single AZ]
        NX[Storefront: Next Node server]
        API[Backend api]
        WK[Backend worker x1]
        IMG[imgproxy]
        PG[(PostgreSQL 18 + PITR)]
        OS[(RD-2 / S3 object storage)]
    end
    DNS --> CDN --> NX
    DNS --> ACC --> NX
    CDN --> IMG
    NX --> API
    API --> PG
    WK --> PG
    API --> OS
    WK --> OS
    IMG --> OS
    WK --> SK[Sunsky Open API]
    API --> RZ[Razorpay]
    API --> MS[MSG91 / SES]
```

Single-AZ, one worker and no Valkey are Launch decisions (Plan §22.2); Multi-AZ is C-42.

## 27.2 Sunsky integration graph

```mermaid
flowchart LR
    JOBS[Jobs J1..J15] --> LN{Lane scheduler<br/>1 request / ~1.5 s}
    LN --> BR[Circuit breaker]
    BR --> SGN[Signer: MD5 sorted values + @ + secret]
    SGN --> HTTP[POST form-encoded]
    HTTP --> ENV[Envelope parser<br/>HTTP 200 for errors; empty message = throttle]
    ENV --> LOG[(api_call_log)]
    ENV --> STG[(staging tables)]
    STG --> MRG[Merge + checkpoint + overlap re-scan]
    CB[WH-03 unsigned callback] -->|hint only| RSO[RefreshSupplierOrder]
    RSO --> LN
    NOC[createOrder] -. absent in Launch build .-> LN
```

---

# 28. Cross-Application Integration Architecture

This section is the **shared** integration contract between the frontend and the backend blueprints. The text from the next heading to the end of the section is identical in both documents.

> Added by the architecture deep-dive. Everything below is a **design**, labelled with the canon's labels. It repeats no decision from the Plan and changes none. Where it adds a proposal (`[Proposal]`) it says so. Nothing in this section was executed or built.
>
> Source of truth for every identifier: the shared canon (SF/WH/AD ids, module map, cache tags), Plan §20, §26, §27 and the conflict register. If this section and the shared canon disagree, the canon wins.

## CAI.1 Applications and their boundaries

| App | Where it runs | Repository path | Status today | Talks to |
|---|---|---|---|---|
| Storefront (public) | Next.js 16 Node server behind Cloudflare, host `luxtronics.in` | `apps/storefront` | **EXISTS — PARTIALLY IMPLEMENTED**: a client-only demo island (`app/[[...slug]]/ClientApp.tsx` loads `src/App.tsx` with `ssr:false`); no real API call is made | Backend `/api/v1`, Cloudflare, imgproxy (image URLs only) |
| Staff console | `(admin)` route group of the **same** Next app, host `admin.luxtronics.in` only (D-10) | `apps/storefront/src/app/(admin)` | **NEW** (not on disk) | Backend `/admin/api/v1` |
| Backend `api` profile | Spring Boot jar, `api` profile | `backend/app` | **EXISTS — PARTIALLY IMPLEMENTED**: application class, 8 `package-info.java`, one architecture test; no controller, no table | PostgreSQL, Razorpay, MSG91, SES, object storage |
| Backend `worker` profile | Same jar, `worker` profile (JobRunr, ShedLock) | `backend/app` | **NEW** behaviour; profile file exists but is empty | PostgreSQL, Sunsky (only through `SunskyGateway`), object storage |
| Sunsky client library | Plain Java module used by `supplier` | `backend/sunsky-client` | **EXISTS (empty)** | Sunsky Open API |
| Generated API client | Workspace package | `packages/api-client` | **EXISTS — PARTIALLY IMPLEMENTED**: `openapi.json` has empty `paths`; `schema.d.ts` is generated, never edited by hand | Used by storefront only |
| Shared UI / utils / config | Workspace packages | `packages/{ui,utils,config}` | `ui`, `utils` placeholders; `config` has tsconfig bases and a Tailwind theme file | Storefront |
| E2E | Playwright | `e2e/` | **EXISTS (config only)** | Storefront + backend on staging |

**One writer rule `[Decision]`:** the storefront never reads or writes PostgreSQL, never holds the Sunsky credentials, never computes money, tax, availability or ETA. The browser never calls the backend directly except for the client islands named in CAI.2, and then only the public SF endpoints with the guest cookie.

## CAI.2 Integration matrix (who calls whom, with what, and what fails)

| # | From → To | Channel | Auth | Carries | Idempotent? | Failure behaviour (caller) | Scope |
|---|---|---|---|---|---|---|---|
| 1 | Browser → Storefront (Next) | HTTPS via Cloudflare | none / cookies | HTML, RSC payloads, static assets | n/a | Cloudflare serves stale cached HTML only for cache-tagged public pages | L |
| 2 | Storefront server → Backend `/api/v1` (RSC, route handlers, server actions) | HTTPS, JSON, `API_BASE_URL` | public endpoints; guest cookie forwarded by the server | SF-01..SF-33 reads | GET yes | Read timeout (`[Proposal]`, value to be set by load test) then error boundary or last cached render; no retry on writes | L |
| 3 | Browser island → Backend `/api/v1` | HTTPS, JSON, `NEXT_PUBLIC_API_BASE_URL`, CORS allow-list | guest cookie, `Idempotency-Key` on creating POSTs | price/ETA island, pincode check, cart, checkout, OTP | POST only with key | Inline error from the RFC 9457 problem; user can retry the same key | L |
| 4 | Backend → Storefront `POST /api/revalidate` | HTTPS | `X-Lux-Timestamp` + `X-Lux-Signature` = HMAC-SHA256(`timestamp + "." + body`), secret `REVALIDATE_HMAC_SECRET`; reject if older than 5 min | up to 500 cache tags per call, batched every 2 s | Yes (`revalidateTag` is idempotent) | Outbox row retried with backoff; the TTL (`cacheLife`) is the safety net, so a missed call never leaves a page stale forever | L |
| 5 | Staff browser → Staff console → Backend `/admin/api/v1` | HTTPS on the API host | Cloudflare Access + staff session cookie (host-only on the API host, `Path=/admin/api`, `SameSite=Strict`, X-28) + TOTP + permission check per facade call | AD-01..AD-14 | writes carry `Idempotency-Key` for bulk actions | Problem JSON; a 401 sends the staff user to `/admin/login` | L |
| 6 | Backend → Razorpay | HTTPS | key id + secret (server only) | create order, fetch payment, refund | create-order with receipt = our `order_no`; refund with our idempotent request key | Never blind-retry a call whose outcome is unknown: record `payment_attempt` as `UNKNOWN`, reconcile by fetch (CAI.6) | L |
| 7 | Razorpay → Backend `POST /webhooks/razorpay` (WH-01) | HTTPS | HMAC-SHA256 of the raw body | payment events | Inbox table keyed by event id | Always 2xx after durable insert; processing is a job | L |
| 8 | Backend → MSG91 / SES | HTTPS / SMTP-API | provider secrets (server only) | OTP SMS, order email | per-send dedupe key | Delivery log; one provider failure never blocks order commit | L |
| 9 | MSG91 → Backend (WH-04), Shiprocket → Backend (WH-02) | HTTPS | provider secret / shared-secret header | delivery and shipment status | Inbox + dedupe | 2xx after insert | L |
| 10 | Worker → Sunsky (through `SunskyGateway` only) | HTTPS POST form-encoded, MD5-signed | Sunsky key/secret (server only; Appendix C names) | list, detail, categories, price+freight, balance, bills, image change list | reads only at Launch | No retry on non-idempotent calls; throttle (empty-message error) triggers adaptive interval; `createOrder` does **not exist** in the Launch build (AGENTS rule 4, REQ-28, D-40) | L |
| 11 | Sunsky → Backend (WH-03) | HTTPS | **unsigned** (path token, rate and size limits) | shipped / cancelled / tracking hint | Treated as a hint only | Queues `RefreshSupplierOrder`; never trusted as state | L |
| 12 | Backend → object storage (R2/S3) | HTTPS | server credentials / pre-signed URLs | image originals, derivatives, return photos, invoices | key = content hash | Retry job; image fetch queue is checkpointed | L |
| 13 | Browser/Cloudflare → imgproxy | HTTPS | URL signature (server signs, `catalog.media`) | image derivatives | n/a | Fallback image; no hot-linking of third-party hosts | L |
| 14 | Backend → PostgreSQL | JDBC | per-profile DB roles `[Proposal]` | all state, jobs, sessions, rate-limit buckets, outbox | transactional | Fail closed; `/health` red | L |
| 15 | Backend → Valkey | — | — | **not present at Launch** (D-06; see backend blueprint section 22 (Redis/Valkey evaluation)) | — | — | S (only if a benchmark or failure test justifies it) |

## CAI.3 API contract ownership

| Contract | Owner (single writer) | Format | Consumers | Change rule |
|---|---|---|---|---|
| Public storefront API (SF-01..SF-33) | Backend, one controller per area (`web` sub-package) | OpenAPI 3.1 produced from code by springdoc `[Proposal: tool]`, exported by `infra/scripts/export-openapi.sh` (**EXISTS, placeholder**) | `packages/api-client` | Additive changes only inside `/api/v1`; a breaking change is a new path version and an ADR (Plan §26.1) |
| Staff API (AD-01..AD-14) | Backend `ops.admin` and each owning area | OpenAPI, separate document | storefront `(admin)` group, via the same generated client with a second base URL | Same |
| Webhooks (WH-01..WH-05) | Backend | Provider formats; verified, never generated | Providers | Provider contract; fixtures under `backend/app/src/test/resources/wiremock` (**EXISTS, empty**) |
| Revalidation call | **Storefront** defines the receiving contract; **backend** implements the sender | HMAC, JSON `{tags:[...]}` | Backend → storefront | Shared canon is the specification |
| Generated TypeScript types | Generated; **never hand-edited** (AGENTS rule 7) | `packages/api-client/src/schema.d.ts` | Storefront | Regenerate; a CI step must fail if the committed file differs from regeneration `[Proposal]` |
| Error contract | Backend `shared.problem` | RFC 9457 + `code` registry | Storefront maps `code` to copy | New code = backend ticket + storefront copy ticket |

Drift control `[Proposal]`: (1) the backend publishes `openapi.json` as a CI artefact; (2) the frontend CI regenerates `schema.d.ts` and fails on diff; (3) contract tests (WireMock stubs built from the same OpenAPI) run in the storefront's e2e. None of these three steps exists today: `ci-backend.yml` and `e2e-pr.yml` are `workflow_dispatch` placeholders and `ci-frontend.yml` has no test step.

## CAI.4 Shared DTOs and where they live

There is **no shared Java/TypeScript source**. DTOs are *generated* in one direction: backend Java records → OpenAPI → TypeScript types in `@lux/api-client`.

| DTO family | Defined in (backend) | Appears in (frontend) | Rule |
|---|---|---|---|
| `Money` `{amountPaise, currency, display}` | `shared.money` | Price components render `display`; they never format or add money | `[Decision]` money is computed only by the backend |
| `Problem` (RFC 9457) | `shared.problem` | One `ApiError` type in the client wrapper | One mapping table `code → copy` |
| `Page<T>` / cursor `{items, nextCursor}` | `shared.web` cursor codec | `usePaginatedQuery`-style helpers | Cursors are opaque strings |
| Product page, listing card, menu, content blocks | `catalog` root-package records | Server components | Public field list is an allow-list; **no supplier price, supplier id, margin or raw payload ever appears** (AGENTS conduct; see finding X-31) |
| Cart, checkout session, import request, quote | `commerce` records | Client islands + server components | Server-computed totals only |
| Lookup session, order view, invoice link | `customer`, `commerce.order`, `pricing.tax` records | `/track` | Masked contact details |

Zod (`packages/utils`, **placeholder today**) is for *form* validation in the browser. It is not a second source of truth for server DTOs. `[Decision]` in Part E of the frontend blueprint.

## CAI.5 Authentication and session flow

| Actor | Mechanism | Cookie / token | Lifetime | Where checked |
|---|---|---|---|---|
| Anonymous shopper | Guest cart | `cart_id` HttpOnly (canon); Secure and SameSite=Lax are `[Proposal]` | Plan §20 value `[Open]` for exact days | `commerce.cart` |
| Shopper looking up an order | OTP (SMS via MSG91, email via SES) then a lookup session | HttpOnly session cookie issued by `customer.customer`; session store is PostgreSQL (Spring Session JDBC, D-06) | Short, sliding `[Open]` | Each lookup facade call |
| Staff | Cloudflare Access in front; then username + TOTP | Host-only on API host, `Path=/admin/api`, `SameSite=Strict` (X-28) | Short; re-auth for sensitive actions | `ops.admin` `can(staff, permission)` on every facade method |
| Machines | Webhook secrets / HMAC | none | per request | Controller filter |

Customer accounts, passwords and social login are **Growth** (SF-G2, LUX-086) and must not be built before the Launch items (AGENTS rule 13).

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant S as Storefront (Next)
    participant A as Backend api
    participant DB as PostgreSQL
    participant M as MSG91 / SES
    B->>S: GET /track
    S-->>B: Form (Turnstile widget)
    B->>A: POST /api/v1/lookup/otp/send (SF-22, Turnstile token)
    A->>DB: rate-limit bucket check + create otp_challenge (hashed code)
    A->>M: send OTP (outside the DB transaction)
    A-->>B: 202 (no hint whether the contact exists)
    B->>A: POST /api/v1/lookup/otp/verify (SF-23)
    A->>DB: verify hash, attempts, expiry, then create lookup session
    A-->>B: 204 + Set-Cookie lookup session (HttpOnly, Secure)
    B->>A: GET /api/v1/lookup/orders/{orderNo} (SF-24, cookie)
    A->>DB: authorise: session contact owns orderNo
    A-->>B: order view (masked contact data)
```

Cross-app responsibilities: the storefront never stores the OTP, the session id or any token in `localStorage`; the backend never returns a different "not found" for unknown contact vs unknown order (anti-enumeration).

## CAI.6 Payment flow (request-then-pay and instant checkout)

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Backend api
    participant R as Razorpay
    participant W as Backend worker
    participant DB as PostgreSQL
    B->>A: POST /checkout/sessions/{id}/place-order (SF-20, Idempotency-Key)
    A->>DB: tx: order PENDING_PAYMENT + payment_attempt CREATED + outbox
    A->>R: create order (receipt = order_no)  [after commit]
    A-->>B: razorpay order id + public key id
    B->>R: Razorpay Checkout (card/UPI/netbanking in Razorpay's frame)
    R-->>B: payment id + signature
    B->>A: POST /payments/razorpay/verify (SF-21)
    A->>DB: verify signature (constant-time), mark CAPTURED_PENDING_CONFIRM
    R->>A: POST /webhooks/razorpay (WH-01, HMAC of raw body)
    A->>DB: inbox row (dedupe by event id) then 2xx
    W->>DB: process inbox: order PAID, invoice job, notification job
    W->>R: if outcome unknown: fetch payment (never blind re-capture)
```

Rules that bind both applications:
1. **The browser's "success" is never the source of truth.** Order state moves to PAID only from the verified webhook or a server-side fetch.
2. Import lines: **no payment link before the customer has accepted a fresh quote** (D-39, §A6). The quote carries `validUntil` and a ±3 % tolerance rule `[Decision]`; an expired quote cannot be paid (SF-17 returns a problem with code `quote.expired`).
3. Card data never touches either of our servers (Razorpay Checkout runs in its own frame).
4. Refunds are staff actions (AD group for orders) with an idempotency key and an audit row.
5. COD does not exist at Launch (D-41). UPI/card/netbanking only.

## CAI.7 Cart and checkout flow

Cart is **server-side** from Launch (SF-10..SF-13): the browser holds only `cart_id`. The demo's `localStorage` cart (`StoreContext`, key `luxtronics_store_v2`) is **REPLACED**, not migrated (frontend blueprint section D, row 44).

| Step | Storefront | Backend | State owner |
|---|---|---|---|
| Add to cart | Island posts SF-11 with `variantId`, `qty` | `CartFacade.addItem` validates purchasable (`CatalogFacade.isPurchasable`), snapshots no price | `commerce.cart` |
| View cart | Server component or island calls SF-10 | Prices and ETA recomputed on read; stocked and import lines **split** | backend |
| Pincode | Cookie `lux_pin` + SF-09 | `InventoryFacade.availability` | backend |
| Checkout (stocked lines) | Forms with Zod; SF-18/19/20 | Totals, GST split, shipping computed server-side | `commerce.checkout` |
| Import line | `/request` form, SF-15 | Creates request, queues quote job; quote shown via SF-16 | `commerce.checkout` + `supplier.quote` |

The storefront shows `display` strings and never recomputes. The demo rule `shippingFee = 0 if subtotal>=999 else 79` in `StoreContext.tsx` is **not carried over**; shipping is a backend rule.

## CAI.8 Catalogue sync flow (Sunsky → published product → storefront)

```mermaid
flowchart LR
    SK[Sunsky Open API] -->|signed POST, throttled| GW[supplier.gateway<br/>lanes + Bucket4j + breaker]
    GW --> SYNC[supplier.sync<br/>staging + checkpoint + merge]
    SYNC -->|SupplierBatchApplied| CAT[catalog.catalog<br/>publish rules]
    CAT -->|ProductPublished / Updated| PR[pricing.pricing<br/>recompute]
    PR -->|PriceChanged| OB[(outbox)]
    CAT --> OB
    OB --> RV[revalidation sender<br/>batch 500 tags / 2 s]
    RV -->|HMAC POST /api/revalidate| ST[Storefront cache tags]
    CAT --> SRCH[catalog.search<br/>FTS + trigram]
    CAT --> MED[catalog.media<br/>image fetch queue]
    MED --> OS[(object storage)]
    OS --> IMG[imgproxy] --> CF[Cloudflare]
```

Constraints that shape this flow (evidence labels from the Sunsky audit, F-numbers in `docs/v5/03`): ~1 request per 1.5 s; empty-message error means throttle; a 1,000,000-result pagination cap with silently repeated pages; batch-published changes need an overlap re-scan; the timestamp zone is unknown (S-06); no stock quantity is provided, so **the storefront must never show a stock count**.

## CAI.9 Cache invalidation flow

| Layer | What | Key / tag | TTL / trigger | Owner |
|---|---|---|---|---|
| Cloudflare | HTML for cached families, static assets, signed image URLs | URL | `s-maxage` set by Next from `cacheLife`; purge on revalidate `[Proposal]` | Storefront + edge config |
| Next Cache Components | Server component results | tags `product:{id}`, `category:{id}`, `device:{id}`, `home`, `menu`, `content:{slug}` | `cacheLife` + `revalidateTag` | Storefront |
| Backend in-process cache (Caffeine) | Menu, settings, FX rate, flags | key per setting | short TTL + event eviction | Owning module |
| PostgreSQL | Source of truth, materialised read models `rm_*` `[Proposal, X-25]` | — | refresh by job | Owning module |

Profile per tag class (X-22, `[Confirmed]` from bundled docs, test pending): `{ expire: 0 }` for price and availability tags so REQ-12 is met; `"max"` for content tags.

```mermaid
sequenceDiagram
    participant J as Worker job (price recompute)
    participant DB as PostgreSQL (outbox)
    participant S as Revalidation sender
    participant N as Storefront /api/revalidate
    participant C as Cloudflare
    J->>DB: tx: new price + outbox(tag product:18342)
    S->>DB: poll outbox, batch up to 500 tags / 2 s
    S->>N: POST tags, X-Lux-Timestamp, X-Lux-Signature
    N->>N: verify HMAC, reject if older than 5 min
    N->>N: revalidateTag(tag, {expire:0})
    N-->>S: 200
    S->>DB: mark delivered (else retry with backoff)
    Note over N,C: next request is a blocking miss, then Cloudflare caches the fresh page
```

## CAI.10 Job communication

Jobs never call the storefront directly. They (a) write rows, (b) publish domain events through `shared.events` (Spring Modulith event publication registry, persisted), and (c) write outbox rows that a sender delivers. JobRunr runs only in the `worker` profile; ShedLock guards `@Recurring` singletons. A job that calls an external service writes its **intent first**, commits, then calls out (no HTTP inside a transaction, backend blueprint A.4).

| From | To | Mechanism | Guarantee |
|---|---|---|---|
| Controller (`api`) | Job (`worker`) | JobRunr enqueue in the same PostgreSQL | At-least-once; handlers idempotent |
| Module A | Module B | `@ApplicationModuleListener` on a `shared.events` record | At-least-once, persisted publication |
| Backend | Storefront | Outbox → HMAC call (CAI.9) | At-least-once, TTL safety net |
| Backend | Staff | Job status rows read by AD endpoints | Poll |

A job with an uncertain external side effect (for example a refund or a supplier order status) is marked `UNKNOWN` and **reconciled by a read**, never re-fired (project rule "never blindly retry").

## CAI.11 Error contract

All `/api/v1` and `/admin/api/v1` errors are RFC 9457 `application/problem+json`:

```json
{
  "type": "https://luxtronics.in/problems/quote-expired",
  "title": "Quote expired",
  "status": 409,
  "code": "quote.expired",
  "detail": "This quote is no longer valid. Ask for a fresh one.",
  "instance": "/api/v1/import-requests/RQ270115K7M2P/accept",
  "requestId": "01J...",
  "errors": [{ "field": "quantity", "message": "Must be at least 1" }]
}
```

Rules (both apps): (1) `code` is stable and registered in `shared.problem`; the storefront maps `code` to copy and **never shows `detail` or any server text for 5xx**; (2) no stack trace, SQL, supplier payload or internal id in any problem; (3) `422` for validation, `409` for state conflicts, `429` with `Retry-After`, `503` when a dependency is down; (4) the storefront's `error.tsx` boundaries show a friendly state plus the `requestId`; (5) the backend logs the full cause server-side only.

## CAI.12 Correlation IDs and observability

| Signal | Origin | Propagation | Sink (Launch) |
|---|---|---|---|
| `X-Request-Id` | Storefront `proxy.ts` creates one if absent; browser islands send the one the page rendered with | Backend `RequestIdFilter` echoes it, puts it in MDC and in every problem body; worker jobs get `jobId` + the originating request id as a job parameter | Logs (CloudWatch) |
| `traceparent` (W3C) | Storefront server → backend | Propagated into logs and traces | OpenTelemetry → CloudWatch/Sentry `[Proposal: sink]` |
| Business ids | `order_no`, `request_no`, `variantId`, Razorpay `payment_id` | Logged as structured fields; **never** phone, email or address | Logs |
| Metrics | Micrometer on backend; Next `instrumentation` on storefront | — | CloudWatch alarms (Plan §22 alert list) |

PII rule: logs and error reports never contain customer contact data, OTPs, signatures or secrets (AGENTS rules 3 and 12). `.gitleaks.toml` (**EXISTS**) has a custom Sunsky-credential rule; the `security.yml` workflow that should run it is a placeholder today.

## CAI.13 Deployment dependencies and order

| Order | Unit | Depends on | Notes |
|---|---|---|---|
| 1 | PostgreSQL 18 (+ Flyway migrations) | none | `db/migration` is **empty today**; expand-and-contract only (AGENTS rule 8) |
| 2 | Backend `api` and `worker` jars | DB migrated | Same artefact, two processes; `worker` can be deployed before `api` |
| 3 | Object storage + imgproxy | none | Needed before images publish |
| 4 | Storefront | Backend `api` reachable at build time only if a page is prerendered with data `[Proposal: avoid]`; runtime-only fetches preferred | Cache starts cold; the first requests are misses |
| 5 | Cloudflare config (cache rules, WAF, Access for `admin.`) | DNS | `infra/terraform` is `.gitkeep` only |
| 6 | Secrets (Appendix C names) | Secrets manager | Never in repo |

Backward compatibility window: the backend must serve **N and N-1** of the OpenAPI document while a new storefront rolls out (additive-only rule, CAI.3). A storefront deploy never needs a backend deploy first for read paths already in `/api/v1`.

Rollback: storefront and backend roll back independently; migrations never roll back (contract phase only after N-1 is gone).

## CAI.14 Cross-application security responsibilities

| Control | Storefront | Backend | Edge (Cloudflare) |
|---|---|---|---|
| TLS, HSTS | HSTS header | Behind TLS terminator | Terminates, redirects HTTP |
| CSP / security headers | `next.config.ts` + `proxy.ts` (X-23 open) | JSON responses with `nosniff`, no CSP needed | Optional extra |
| CORS | n/a | Allow-list of storefront origins only; no `*` with credentials | — |
| CSRF | SameSite cookies; state-changing calls need `Idempotency-Key` or custom header `[Proposal]` | Verifies `Origin`/`Host` on cookie-authenticated POSTs `[Proposal]` | — |
| Bot / abuse | Turnstile widget | Turnstile verification + Bucket4j buckets in PostgreSQL | WAF rate rules |
| Secrets | Server-only env; only `NEXT_PUBLIC_*` reaches the browser (Turnstile site key, API base) | Secrets manager | — |
| Admin isolation | `(admin)` only on `admin.` (D-10); 404 elsewhere via `proxy.ts` | Staff permissions on every facade method | Access policy |
| Webhook trust | n/a | Verify before parse; unsigned Sunsky callback is a hint only | IP allow-lists where provider publishes them `[Open]` |
| Untrusted HTML | Renders only sanitised `descriptionHtml` through an allow-list renderer | OWASP sanitizer at ingest | — |
| Supplier data | Never receives supplier price/id | Never logs raw supplier payload | — |

## CAI.15 Master integration matrix (Launch features)

Columns: Feature | Frontend file (NEW unless stated) | Frontend service | API | Backend controller | Backend service | Repository | DB tables (schema) | Events/jobs | Security | Tests.
`[Proposal]` names follow backend blueprint §B.2 and frontend blueprint §B.3 and §B.4; **none of the NEW files exists today**. DB table names are indicative until `DATABASE_SCHEMA.md` is written (Plan §10).

| Feature | Frontend file | Frontend service | API | Backend controller | Backend service | Repository | DB tables | Events / jobs | Security | Tests |
|---|---|---|---|---|---|---|---|---|---|---|
| Menu | `app/(shop)/layout.tsx` | `lib/api/catalog.ts` | SF-01 | `catalog.catalog.web.MenuController` | `CatalogFacade` | `store.TaxonomyRepository` | `catalog.category` | `CategoryChanged` → tag `menu` | Public, cached | Contract + render snapshot |
| Product page | `app/(shop)/p/[slug]/page.tsx` | `lib/api/catalog.ts` | SF-03, SF-04 | `ProductController` | `ProductPageFacade` (composes pricing, inventory) | `ProductReadQueries` (JdbcClient) | `catalog.product`, `catalog.variant`, `pricing.variant_price` | `ProductPublished`, `PriceChanged` → tag `product:{id}` | Allow-listed fields only | No-supplier-field test |
| Search | `app/(shop)/search/page.tsx` | `lib/api/search.ts` | SF-05, SF-06 | `SearchController` | `SearchFacade` via `SearchPort` | `PgSearchAdapter` | `search.document` | reindex job | Rate limit | Relevance benchmark T-08 |
| Pincode / ETA | `components/.../PincodeCheck` | `lib/api/availability.ts` | SF-09 | `AvailabilityController` | `InventoryFacade` | inventory store | `inventory.pincode`, `inventory.eta_rule` | — | Public, rate-limited | ETA range tests |
| Cart | `app/(checkout)/cart/page.tsx` | `lib/api/cart.ts` | SF-10..13 | `CartController` | `CartFacade` | cart store | `cart.cart`, `cart.cart_item` | — | Guest cookie | Cart idempotency |
| Import request | `app/(checkout)/request/...` | `lib/api/requests.ts` | SF-15..17 | `ImportRequestController` | `CheckoutFacade` + `SupplierFacade.requestQuote` | checkout store | `checkout.import_request`, `checkout.quote` | `QuoteRequested`, `QuoteReceived`, quote job | Turnstile, OTP contact, idempotency | Quote tolerance tests |
| Checkout + pay | `app/(checkout)/checkout/page.tsx` | `lib/api/checkout.ts` | SF-18..21 | `CheckoutController`, `PaymentController` | `CheckoutFacade`, `PaymentFacade` | order + payment stores | `sales.customer_order`, `sales.order_line`, `payment.payment_attempt` | outbox, invoice job | HMAC verify, constant-time | `PlaceOrderIdempotencyTest`, webhook replay |
| Razorpay webhook | — | — | WH-01 | `RazorpayWebhookController` | `PaymentFacade` | inbox store | `payment.webhook_inbox` | processing job | HMAC raw body | Replay + bad signature tests |
| OTP lookup | `app/track/page.tsx` | `lib/api/lookup.ts` | SF-22..27 | `LookupController` | `LookupFacade` | customer store | `customer.otp_challenge`, `customer.lookup_session` | notification job | Turnstile, buckets, anti-enumeration | OTP brute-force test |
| Content / CMS | `app/(info)/[page]/page.tsx` | `lib/api/content.ts` | SF-30..32 | `ContentController` | `ContentFacade` | content store | `content.page`, `content.block` | `ContentPublished` → tag `content:{slug}` | Sanitised HTML | Sanitiser tests |
| Revalidation | `app/api/revalidate/route.ts` | — | callback | (sender in backend) | outbox sender | outbox | `shared.outbox` `[Proposal]` | batch job | HMAC + 5 min window | Signature + stale tests |
| Staff console | `app/(admin)/admin/**` | `lib/api/admin.ts` | AD-01..14 | per-area `Admin*Controller` | facades with `can()` | per area | per area + `admin.audit_log` | audit | Access + TOTP + permission | Permission matrix tests |

Rows for supplier sync, media, pricing, returns, invoices follow the same pattern in backend blueprint §B.2 and the API index in section 2 and are not repeated here.

## CAI.16 What this section deliberately does not decide

Exact cookie lifetimes, the OTP length and attempt limits, the CSP strategy (X-23), the request-number format (X-26), the reporting-view contract (X-25) and the Valkey question (backend blueprint section 22 (Redis/Valkey evaluation)). Each remains `[Open]` with a named owner in the final section of each blueprint.


---

# 29. Quality review of the existing code and architecture, tied to files

Severity: **H** blocks launch or safety, **M** must be fixed before the related feature, **L** hygiene. "Fix by" refers to a ticket family, not a date.

| # | Finding | File(s) | Evidence | Sev | Fix by |
|---|---|---|---|---|---|
| QR-1 | `ModularityTests` is the only enforcement and no workflow runs it | `backend/app/src/test/.../ModularityTests.java`, `.github/workflows/ci-backend.yml` | Workflow is `workflow_dispatch` only | H | backend CI ticket |
| QR-2 | Module skeleton has no facade, DTO, event or area code, so module-boundary tests can only pass trivially | `backend/app/src/main/java/in/luxtronics/*` | 8 `package-info.java` only | M | first module ticket |
| QR-3 | `application*.yml` empty; no datasource, no profiles behaviour | `backend/app/src/main/resources` | File reads | M | LUX-078 |
| QR-4 | Generated Modulith build output present on disk | `backend/target/generated-spring-modulith/javadoc.json`, `build/generated-spring-modulith/javadoc.json` | Present, git-ignored, untracked | L | none; close X-16 |
| QR-5 | Compose pins no version for imgproxy | `infra/docker/compose.yml` | `imgproxy:latest` | M | LUX-NEW infra |
| QR-6 | Local default passwords written in compose (local only) | `infra/docker/compose.yml` | File reads | L | use `.env` |
| QR-7 | Only one workflow checks anything and it has no tests | `.github/workflows/ci-frontend.yml` | X-34 | H | CI tickets |
| QR-8 | `CODEOWNERS` empty | `.github/CODEOWNERS` | All commented | L | when owners exist |
| QR-9 | `packages/api-client` exports types only; no client; OpenAPI stub empty | `packages/api-client` | files | M | LUX-NEW |
| QR-10 | Doc stubs (`ARCHITECTURE.md` etc.) have no body, so rule 11 cannot be followed yet | `docs/*.md` | stubs | M | doc ticket |
| QR-11 | Storefront demo ships supplier price and id and fake discount data | `apps/storefront/src/types/product.ts`, `mocks/products.ts` | X-31 | H (if deployed) | remove before any public deploy |
| QR-12 | Unused client libraries | `apps/storefront/package.json` | X-33 | L | LUX-038 |
| QR-13 | `typescript ^5` in repo while npm latest is 7.0.2 | `apps/storefront/package.json` | npm view | L | version-pin decision `[OPEN]` |
| QR-14 | Local images with random file names and third-party brands | `apps/storefront/public/images` | listing | M | remove with mocks |
