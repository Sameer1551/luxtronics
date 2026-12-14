# Luxtronics Frontend Architecture Blueprint

| | |
|---|---|
| **Document** | `docs/FRONTEND_ARCHITECTURE_BLUEPRINT.md` |
| **Pair** | `docs/BACKEND_ARCHITECTURE_BLUEPRINT.md` (same architecture, same API names, same module ownership) |
| **Basis** | The repository at branch `chore/LUX-012-monorepo` (staged, uncommitted), Master Plan v5.1 (`docs/Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md`, called "the Plan"), Developer Handbook v3.1 (called "the Handbook"), `AGENTS.md`, and the bundled Next.js 16 docs under `apps/storefront/node_modules/next/dist/docs/` |
| **Status** | Proposal for Owner review. Nothing in this file changes a decision. Items marked `[Proposal]` are this blueprint's own design. |
| **Audience** | Developers and AI coding agents who will build the storefront and the staff console |
| **Scope** | Launch is specified in full. Growth and Scale items are listed and reserved, not specified in build detail (AGENTS.md rule 13) |

> **How to read this document.** Every statement carries a label (see "Labels" in the shared canon, section 2). `EXISTS` means the file is on disk today. `NEW` means proposed. If you only read one section, read section 1 (the design contract) and section 3 (the architecture rules).

---

## Table of contents

1. Design preservation contract
2. Shared canon (labels, modules, routes, API index, cache tags)
3. Part A: Frontend architecture
4. Part B: Directory tree
5. Part C: Page architecture
6. Part D: Demo-to-production migration matrix
7. Part E: Integration specifications
8. Part F: Security and SEO
9. Part G: Testing
10. Shared architecture diagrams
11. Repository reality check and conflict register
12. Requirements traceability
13. Implementation roadmap
14. Final validation, open decisions and Owner approvals
15. Deep-dive addendum: evidence closure, corrections, new conflicts X-29 to X-37
16. Catalogue of existing storefront files
17. Bootstrap sequence, route-to-file map, component hierarchy, services and state
18. Security architecture addendum and CSP options analysis
19. Performance, SEO and testing architecture addendum
20. Frontend failure scenarios
21. Technology decision register, classification, decision register
22. Additional diagrams (dependency graph, communication graph, component hierarchy)
23. Cross-Application Integration Architecture (shared with the backend blueprint)
24. Quality review tied to files

---

# 1. Design preservation contract

> **Rule (verbatim from the request).** "The existing frontend is the visual source of truth. Do not introduce a black-and-golden theme, a different visual identity, or a replacement design. Any proposed UI improvement must preserve the existing design language unless I explicitly approve a change."

This blueprint obeys that rule. It changes **how the frontend is built** (routing, rendering, data, state, security). It does **not** change how it looks. Where production rules force a visible change (for example removing an invented discount badge), the change removes content or replaces it with the same component showing true data. It never restyles anything.

## 1.1 What the existing design language is `[Confirmed]` (read from `apps/storefront/src/app/globals.css`, `styles/theme.css`, `layout.tsx` and the components)

| Element | Existing value | Source file |
|---|---|---|
| Page background | warm off-white `#faf8f5` | `globals.css` `--color-default-background` |
| Body text | near-black plum `#171419`; secondary text `#6b6470`; borders `#e5dfd6` | `globals.css` |
| Neutral scale | `neutral-50 #f6f3ee` … `neutral-900 #171419` (warm greys) | `globals.css` |
| Brand scale | violet: `brand-50 #f3f1ff` … `brand-500 #6547ff` … `brand-900 #2a207d` | `globals.css` |
| Accents | lime `#d7f864`, rose `#f7b2c4`, ember `#e0533c`, periwinkle `#c7d2fe` | `globals.css` |
| Header | dark navy Amazon-style bar `#131921` with `#febd69` accent badges, sticky, hides on scroll-down, second category bar, mobile menu | `components/layout/SiteHeader.tsx` |
| Logo | bolt icon on a violet gradient tile with the "LUXTRONICS.in" wordmark | `SiteHeader.tsx` |
| Fonts | Bricolage Grotesque (headings), Inter (body). Instrument Serif is also requested by `layout.tsx` | `globals.css`, `layout.tsx` |
| Type scale | caption 0.75rem, body 0.875rem, heading-3 1.125rem, heading-2 1.5rem, heading-1 2rem | `globals.css` |
| Breakpoints | Tailwind defaults plus custom `mobile` variant `max-width: 767px` | `styles/theme.css` |
| Layout | full-width container utility with breakpoint-based gutters; Amazon-style three-column product page with buy box | `ProductDetail.tsx` |
| Icons | Feather-style inline SVG set | `components/icons.tsx` |
| Components | `ProductCard`, `ProductCarousel`, `ProductGallery` (zoom lightbox), `ProductFilters` (mobile drawer), `ProductSearch` (debounced suggestions), `Breadcrumbs`, `EmptyState`, `ErrorState`, `Skeleton`, bag slide-over, pincode modal | `components/*` |

**This is not a black-and-gold design.** The old committed app that used `#09090B` and `#C8A96A` with PT Serif exists only in git history (`e19fe62` and earlier). The Plan §14.3 names the current palette (warm off-white, violet, lime) as the design to keep. A dark theme is an Owner question (C-22, Plan §A) and is **not** proposed here.

## 1.2 Rules that follow from the contract

1. **Tokens are not renamed or re-valued.** `@theme` in `globals.css` stays the single source of colour, type and spacing. New components use the same utilities (`bg-default-background`, `text-subtext-color`, `border-neutral-border`, `bg-brand-500`, `font-heading-1`).
2. **Existing components are migrated, not rewritten.** Each migrates by changing its data source and its Server/Client boundary (section 3.4), keeping its markup and classes. Section 6 lists each one.
3. **New components copy the existing grammar** (border radius, border colour, hover states, badge tones). A new component is only created where the demo has no equivalent (OTP form, request-quote card, payment step). Even then it uses existing tokens.
4. **Content changes are removals or substitutions only.** Examples: the crossed-out MRP is removed when no real label MRP exists (Plan §12.6, AGENTS.md rule 9); a "Deals of the Day" band is removed (rule 9) and its slot shows "New arrivals" using the same carousel.
5. **No visual regression without approval.** Section 9 sets up visual regression tests (Playwright screenshots) on the migrated pages so that any change in appearance is caught and has to be approved by the Owner.
6. **Dark theme, new fonts, new colours, new layouts for the PDP or header are out of scope** unless the Owner approves them in writing.

## 1.3 Design decisions that need the Owner (not made here)

| Id | Question | Default in this blueprint |
|---|---|---|
| D-OWN-1 | Is Instrument Serif used anywhere? `layout.tsx` loads it but no heading uses it in the current views | Keep loading only the two fonts in use (Bricolage Grotesque, Inter) until the Owner confirms |
| D-OWN-2 | The demo's third-party brand names (Apple, Ulefone, Doogee, HOTWAV, 8849) are removed for trademark reasons (Plan §21). Replace with neutral store names or keep as compatibility text only ("for iPhone 15 Pro") | Compatibility text only |
| D-OWN-3 | Dark theme (Plan C-22) | Not built |
| D-OWN-4 | Currency switcher shown in the earlier commit `e19fe62` | INR only (Plan C-10); an approximation display is Growth |

---

# 2. Shared canon

The shared canon (labels, ownership table, module map, event list, canonical route map, canonical API index, webhook index, admin groups, cache tags, Owner items) is printed in full below. **It is identical in the backend blueprint.** It is placed here so that this file is self-contained.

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

# 3. Part A: Frontend architecture

## A.1 Principles `[Decision unless marked]`

1. **The storefront is a presentation layer.** It never computes money, tax, availability, ETA, eligibility or publication. It renders what the API says. (Plan §A, §26.1.)
2. **The storefront never calls Sunsky.** `SUNSKY_*` must not appear under `apps/` or `packages/`, or in any `NEXT_PUBLIC_*` name. CI fails if it does (Plan Appendix C). `[Confirmed]`
3. **No secret in the browser.** `NEXT_PUBLIC_*` is for identifiers designed to be public: site URL, API base URL, image base URL, Razorpay key id, Turnstile site key, GA4 id, Sentry DSN. `[Confirmed]` (Appendix C)
4. **Server first.** Pages are React Server Components. Client components are small islands for interaction (section 3.4).
5. **URL is the state** for listings and search. No global client store library. (Plan §27.4.)
6. **Honest UI.** No fake urgency, scarcity, reviews, ratings, discounts, stock numbers, or delivery dates. ETAs are ranges from the API. (AGENTS.md rule 9; Plan §21 row 10.)
7. **Launch has guest checkout and OTP lookup only.** No passwords, no accounts, no COD, no wishlist page (D-41; rule 13).
8. **Admin is a route group on its own host.** `(admin)` answers only on `admin.luxtronics.in` (D-10; rule 14).
9. **Accessibility is a release gate**, not a polish pass: no serious or critical axe violations on PDP, listing, cart, checkout (REQ-11; Plan §24.2).

## A.2 Current state `[Confirmed]`

| Area | Today | Gap to production |
|---|---|---|
| Framework | Next.js 16.4.6, React 19.3, Tailwind 4.3, framer-motion, lucide-react; `cacheComponents: true`, `partialPrefetching: true` in `next.config.ts`; scripts use `--webpack` | Keep. Re-test with Turbopack when LUX-021 starts `[Open]` |
| Entry | Single catch-all `src/app/[[...slug]]/page.tsx` renders `ClientApp.tsx` which does `dynamic(() => import("@/App"), { ssr: false })` | Everything is client-only: no HTML for crawlers, no streaming, no cache tags. Must be replaced route by route |
| Routing | Hand-written history router (`router/Router.tsx`: `Link`, `useNavigate`, `useSearchParams`, `matchRoute`) | Replace with the App Router |
| State | `state/StoreContext.tsx` (441 lines): cart, wishlist, recently viewed, saved pincode, demo user, orders, reviews, all in `localStorage` key `luxtronics_store_v2` | Cart moves to the server (SF-10..13). Wishlist, user, orders, reviews are removed at Launch |
| Data | `services/productRepository.ts` with `MockProductRepository` (14 products in `mocks/products.ts`); an unused `HttpProductRepository` stub calls `/api/products/...` | Replace by a typed API client generated from OpenAPI (`@lux/api-client`) |
| Packages | `packages/{ui,utils}` are placeholders; `packages/api-client` has openapi-fetch + openapi-typescript with a stub `openapi.json`; `packages/config` holds eslint, tailwind theme and tsconfig | Fill per section 4 |
| Tests | None. `e2e/` has Playwright config and empty `storefront/`, `admin/`, `a11y/`, `fixtures/` | Section 9 |
| Placeholders | Empty route dirs with `.gitkeep` for `(shop)/{b,c,collections,d,guides,marketplaces,p,search}`, `(checkout)/{cart,checkout/success,request}`, `(info)/[page]`, `(admin)/admin/*` (26 dirs), `track`, `privacy-request`, `sitemap_index.xml`, `sitemaps/[file]`, `api/{health,revalidate}` | These are the target route skeleton. They already match the Plan's route map |

## A.3 Target architecture `[Proposal consistent with Plan §14, §25, §27]`

```mermaid
flowchart TB
    subgraph Root["app/layout.tsx (fonts, tokens, providers, consent, skip link)"]
        subgraph SHOP["(shop) layout: header, footer, bag drawer"]
            H["/ home"] --- C["/c/... listings"] --- P["/p/slug-id"] --- D["/d/... device hubs"] --- G["/guides, /collections, /b"] --- SR["/search"]
        end
        subgraph CHK["(checkout) layout: minimal header, trust strip"]
            CT["/cart"] --- RQ["/request, /request/requestNo"] --- CO["/checkout"] --- OK["/checkout/success/orderNo"]
        end
        subgraph INFO["(info) layout: content pages"]
            IP["/about /contact /shipping /returns /privacy /terms /grievance /marketplaces/channel"]
        end
        TR["/track, /privacy-request (small layout)"]
        subgraph ADMIN["(admin) layout: staff shell, admin host only"]
            AD["/admin/..."]
        end
        API["api/revalidate, api/health, sitemap_index.xml, sitemaps/file"]
    end
    PX["proxy.ts: admin host rule, request id, redirects"] --> Root
```

`(shop)`, `(checkout)`, `(info)`, `(admin)` are route groups. They are not part of the URL. They exist to give each family its own layout and its own caching posture.

## A.4 Server Components, Client Components and islands `[Decision: Plan §27.1, §27.4]`

**Rule of thumb.** A component is a Server Component unless it needs state, effects, browser APIs or event handlers. The `"use client"` boundary goes as low in the tree as possible.

| Island (Client Component) | Where | Why it must be client | Data it calls | Scope |
|---|---|---|---|---|
| `AddToCart` | PDP, cards | Click handler, optimistic cart count | SF-11 | L |
| `VariantPicker` | PDP | Updates `?v=` and the displayed price/ETA | reads server data, calls SF-09 | L |
| `PincodeCheck` | PDP, cart, header | Input, saved pincode in cookie, ETA display | SF-09 | L |
| `Gallery` | PDP | Thumbnails, zoom lightbox (exists as `ProductGallery.tsx`) | none | L |
| `RequestQuote` | PDP, cart | Opens the request form for import lines | SF-15 | L |
| `OtpLookup` | `/track`, `/request/{no}`, `/privacy-request` | OTP form, timer, Turnstile | SF-22, SF-23 | L |
| `SearchBox` | Header | 150 ms debounce, suggestions panel (exists as `ProductSearch.tsx`) | SF-06 | L |
| `FacetPanel` | `/c/*`, `/d/*`, `/search` | Writes URL query, mobile drawer (exists as `ProductFilters.tsx`) | none (URL) | L |
| `PaymentStep` | `/checkout`, `/request/{no}` | Loads Razorpay Checkout script, handles the callback | SF-20, SF-21 | L |
| `ConsentBanner` | Root | Consent Mode v2, writes consent record | `POST` consent (via SF-28 family, `[Open]`) | L |
| `BagDrawer` | `(shop)` layout | Slide-over cart summary (exists inside `Layout.tsx`) | SF-10 | L |
| `Carousel` | Home, PDP | Scroll snapping, arrows (exists as `ProductCarousel.tsx`) | none | L |
| `HeaderScrollBehaviour` | Header | Hide on scroll-down (exists in `SiteHeader.tsx`) | none | L |

Everything else (product cards, specifications, breadcrumbs, JSON-LD, footers, policy pages, listings) is a Server Component. `ProductCard` becomes a Server Component whose `AddToCart` child is the only client part (`[Proposal]`: the demo card is client because it holds the wishlist heart; the heart is removed at Launch, section 6).

## A.5 Rendering strategy and caching `[Decision: Plan §27.1–§27.3]`

| Page family | Strategy | Cache tag | `cacheLife` | Personalised parts |
|---|---|---|---|---|
| Home | Cached server render | `home` | content 1 d / 7 d | none |
| Category `/c/*` | Cached shell, facets read from URL | `category:{id}` | category 15 m / 1 d | none |
| Product `/p/*` | Cached server render | `product:{id}` | product 1 h / 1 d | price and ETA islands refresh client-side |
| Device `/d/*` | Cached | `device:{id}` | category 15 m / 1 d | none |
| Guides, info | Cached | `content:{slug}` | content 1 d / 7 d | none |
| Menu (layout) | Cached | `menu` | 5 min | none |
| Search, cart, request, checkout, track, success | **Per request**, private, `no-store` | none | n/a | everything |
| Admin | Per request, private | none | n/a | everything |

**How caching is written in Next 16 `[Confirmed in bundled docs]`.** `cacheComponents: true` (already set) makes caching opt-in per component with the `'use cache'` directive. Inside a cached function you call `cacheTag('product:123')` and `cacheLife(...)`. Anything that reads request data (`cookies()`, `headers()`, `searchParams`) or does uncached I/O must sit under a `<Suspense>` boundary so the static shell can be prerendered and the dynamic part streams. A route that reads `cookies()` at the top level without Suspense becomes a blocking route and the dev overlay reports it. AGENTS.md rule 6 applies: read `node_modules/next/dist/docs/01-app/` (caching, revalidating, `use-cache`, `cacheTag`, `cacheLife`, `proxy`) before writing any of this.

**Invalidation (conflict X-22).** The backend dispatcher calls `POST /api/revalidate` (HMAC signed). The route handler verifies the signature and timestamp (rejects more than 5 minutes old), then calls `revalidateTag(tag, profile)`:

| Tag class | Trigger | Profile | Effect |
|---|---|---|---|
| `product:{id}`, `category:{id}` on **price, availability or publication change** | `PriceChanged`, `AvailabilityChanged`, `ProductUnpublished`, `ProductRetired` | `{ expire: 0 }` | The next request blocks on fresh data. Needed to meet REQ-12 (price visible on first request 60 s after commit) |
| `product:{id}` on content or image change | `ProductUpdated`, `MediaReady` | `"max"` | Stale-while-revalidate is acceptable |
| `home`, `menu`, `content:{slug}`, `device:{id}` | `ContentPublished`, `CategoryChanged` | `"max"` | Stale-while-revalidate is acceptable |

The bundled docs state: with `"max"` the next request is served stale while it revalidates; `{ expire: 0 }` means stale content is never served; `updateTag` works only in Server Actions; `revalidateTag` cannot run in `proxy.ts`. The Plan's text names only `"max"`. This is why conflict X-22 is recorded. LUX-040 must prove REQ-12 with a test, not with this reading.

**Do not cache personal data.** Cart, request, checkout, track and success never use `'use cache'`. Responses to them carry `Cache-Control: private, no-store` from the API (Plan §26.1).

## A.6 Routing and layouts `[Decision: Plan §14.1, §25.3]`

- Route table: shared canon section 2 ("Canonical route map"). It is the only route list.
- `app/layout.tsx` (**EXISTS**, to be edited): root HTML, fonts via `next/font` (replacing the Google Fonts `<link>` tags, Plan §27.6.3), global CSS, skip link, `ConsentBanner`, error boundary. Title "Luxtronics — UI Preview" is replaced by a real default `metadata` and a `title.template`.
- `proxy.ts` (**NEW**, replaces the Next 15 "middleware" name): (1) if host is not `ADMIN_HOST` and path starts with `/admin`, return 404 (REQ-45, AGENTS.md rule 14); (2) on `ADMIN_HOST`, only `/admin/**` and static assets are allowed, everything else returns 404; (3) set `X-Request-Id`; (4) apply the redirect table for retired URLs if the backend publishes it (P-SEO-1, `[Open]`). `proxy.ts` cannot call `revalidateTag`.
- Product URL `/p/{slug}-{id}`: the dynamic segment is `[slug]` (placeholder dir `(shop)/p/[slug]` **EXISTS**). The page parses the trailing numeric id, loads the product by id, and if the slug part differs from the canonical slug it issues a permanent redirect to the canonical URL. A missing id returns `notFound()`. A retired product returns **410**, or **301** to its successor, as decided by the API (SF-03 problem `PRODUCT_RETIRED` with `successorId`) `[Proposal]` (REQ-13).
- Category URL `/c/[...path]`: catch-all with depth 1 to 3; an unknown path is 404.
- Variant selection is a query parameter `?v={variantId}`; the canonical URL excludes it unless the variant has distinct indexable content (Plan §17.1).
- Parallel and intercepting routes are **not** used at Launch (no modal routes). The pincode and quote modals are client state inside islands.

## A.7 API access `[Decision: Plan §26.1; Proposal where marked]`

Two paths exist and both are used:

| Path | Used by | Base URL env | Cookies | Notes |
|---|---|---|---|---|
| **Server to server** | Server Components, route handlers, `generateMetadata`, sitemaps | `API_BASE_URL` (server-only) | The server forwards the request's cookies when the call is personal (cart, request status). Public GETs send none | Public GETs use `fetch` caching with tags or `'use cache'`. Personal GETs use `cache: "no-store"` |
| **Browser to API** | Islands (cart, availability, OTP, checkout, search suggest) | `NEXT_PUBLIC_API_BASE_URL` | `credentials: "include"`; HttpOnly `cart_id` and lookup-session cookies set by the API | The API allows CORS only for `https://www.luxtronics.in` and `https://admin.luxtronics.in` plus staging, with credentials (Plan §26.1). Cookie `Domain` must be a parent of both hosts, for example `.luxtronics.in`, `SameSite=Lax`, `Secure`, `HttpOnly` `[Assumption]`; the exact cookie domain is `[Open]` and needs a backend decision recorded in the API contract |

**One typed client.** `packages/api-client` (**EXISTS**, stub) generates `src/schema.d.ts` from the exported `openapi.json` with `openapi-typescript`, and wraps `openapi-fetch`. Rule 7 applies: **never edit `schema.d.ts`**; run `pnpm gen:api`. The client exposes two factories:

```ts
// packages/api-client/src/index.ts  [NEW file content, Proposal]
export function createServerClient(opts: { baseUrl: string; cookie?: string; requestId?: string }): Client;
export function createBrowserClient(opts: { baseUrl: string }): Client; // credentials: "include", adds Idempotency-Key helper
```

Common behaviour (both factories): sends `Accept: application/json`, `X-Request-Id`, converts `application/problem+json` into a typed `ApiProblem` (`code`, `status`, `detail`, `errors[]`), never throws on 4xx for expected codes (returns `{ error }`), throws on network failure, applies a timeout (server 5 s, browser 8 s `[Assumption]`), and never logs request bodies.

**Money.** The client types money as `{ amountPaise: number; currency: "INR"; display: string }`. UI renders `display`. It never formats from `amountPaise` itself, except where the Plan allows a client-side sum for a transient count (none at Launch). A helper `lux.money.display(m)` in `@lux/utils` returns `m.display`; it exists so that an accidental `/100` shows up in code review.

## A.8 State management `[Decision: Plan §27.4]`

| State | Where | Mechanism |
|---|---|---|
| Listing filters, sort, page, query | URL | `useSearchParams` in islands, `searchParams` in server pages |
| Selected variant | URL `?v=` | Link or `router.replace` |
| Cart contents | Server | SF-10..13; island holds a cache via TanStack Query key `["cart"]` |
| Cart count in header | Derived from `["cart"]` query | TanStack Query with `staleTime` 30 s |
| Saved pincode | Cookie `lux_pin` (not HttpOnly, 6 digits, 1 year) `[Proposal]` | Read on server for the first render so the ETA island has a default |
| Saved device ("My Device") | Cookie `lux_device` (device id) `[Proposal]`; account storage is Growth | Used as default `device` filter on `/c/*` and PDP badge |
| Checkout form | Local component state in React Hook Form; server holds the checkout session | Session id in the URL path of the API call, not in storage |
| OTP lookup session | HttpOnly cookie set by API | Island only reads success/failure |
| Consent | Cookie `lux_consent` plus server record | `ConsentBanner` |
| Toasts, drawer open flags | Local component state | A tiny context in `(shop)` layout |

No Redux, Zustand or Context-as-store. The 441-line `StoreContext.tsx` is **not** carried over. Its only surviving responsibilities are drawer/modal flags (small context) and cart count (query).

**TanStack Query** is added only for client islands (cart, availability, search suggest, OTP, request status polling). Server Components do not use it.

## A.9 Forms and validation `[Decision: Plan §27.4]`

- React Hook Form plus Zod. Schemas live in `@lux/utils` (**NEW**) so the browser, the server action wrappers and tests share them. Example: `pincode` (6 digits, first digit 1–9), `indianMobile` (10 digits starting 6–9, optional +91), `email`, `gstin` (15 characters, pattern plus state code check), `otp` (6 digits).
- The API is the authority. Zod mirrors rules for fast feedback. Any API `errors[]` entry maps to the field by `pointer` (RFC 9457 extension in the Plan: `errors[]` with field path) and is shown inline.
- Every form has: label tied to input, `aria-describedby` for hints and errors, `aria-invalid`, a single live region for submit errors, and a disabled-while-pending submit that does not remove focus.
- Turnstile token is attached as `X-Turnstile-Token` `[Proposal]` on SF-15, SF-22, SF-28, SF-29. The header name is not in the Plan and is `[Open]` for the API contract.
- **Server Actions are not used for commerce mutations.** Mutations go from the island to the API directly so that the `Idempotency-Key` is generated once per user intent and survives a retry. Server Actions are allowed for admin forms where the staff cookie is host-bound `[Proposal]`.

## A.10 Error, loading and empty states `[Proposal using existing components]`

| Situation | Behaviour | Component |
|---|---|---|
| Route-level server error | `error.tsx` per route group, showing `ErrorState` (**EXISTS**) with a retry and a request id | `components/ui/ErrorState.tsx` |
| Not found | `not-found.tsx` showing `EmptyState` (**EXISTS**) with search box and category links; `notFound()` for unknown product/category | `EmptyState.tsx` |
| Retired product | HTTP 410 page (or 301): "This product is no longer sold" plus related items | new small server component |
| Streaming | `loading.tsx` and `<Suspense fallback>` use `Skeleton` (**EXISTS**) shaped like the final layout to avoid layout shift (CLS ≤ 0.1) | `Skeleton.tsx` |
| API problem on an island | Inline message from `ApiProblem.title` plus a safe fallback string; never print `detail` for 5xx; always print the request id | shared `ProblemNotice` (**NEW**) |
| Empty search | "No results for X" plus suggestions from SF-06 and top categories | `EmptyState` |
| Empty cart | Existing empty-cart design (`CartPage.tsx` has it) | migrated |
| Sunsky or quote delay | Request page shows "Your quote will follow by SMS/email" while status is `REQUESTED` (REQ-46) | `RequestStatus` (**NEW**) |
| Offline or timeout on an island | Retry button, no silent failure, `aria-live="polite"` | `ProblemNotice` |

Error boundaries never show stack traces or internal messages (AGENTS.md "Do not expose internal errors").

## A.11 Internationalisation `[Decision: Launch is English only; Hindi is Growth LUX-073]`

- Locale `en-IN` only. Dates `DD MMM YYYY` in IST; delivery ranges as "Mon 5 Jan – Fri 9 Jan" from `YYYY-MM-DD` API values. Numbers via the API's `display`.
- All user-facing strings go through a message catalogue from day one: `src/lib/i18n/` (placeholder dir **EXISTS**) with `en.json` and a `t()` helper for Server and Client Components. This costs little now and makes Growth Hindi (`hreflang`, LUX-073) an additive change. `[Proposal]`
- Indian English spelling (colour, centre), as Plan §11.5 requires for content. UI strings follow the same rule.
- The demo header's "EN" flag control (`public/flags/in.svg`) is a language/country indicator. It stays visually but becomes non-interactive at Launch (INR only, English only).

## A.12 Accessibility `[Decision: Plan §24.2, §24.5]`

- Target WCAG 2.2 AA. Semantic landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, visible focus ring using `brand-500`, minimum target size 24×24 CSS px, colour contrast checked against the existing palette (`#6b6470` on `#faf8f5` passes AA for body text; checks for `#febd69` on `#131921` and lime on white are part of LUX-040 `[Open]`).
- Keyboard: every island operable by keyboard; drawers and modals trap focus, close on Esc, restore focus; carousels expose previous/next buttons and do not auto-advance (the demo hero slider auto-advances, so it gets a pause control and respects `prefers-reduced-motion`).
- `framer-motion` animations respect `prefers-reduced-motion` (wrapper in `@lux/ui`).
- Images: `alt` from the API (`media.product_asset.alt_text`), empty alt for decorative.
- Forms: section A.9. Errors announced via `aria-live`.
- CI gate: Playwright + axe on PDP, listing, cart, request, checkout, track; zero serious or critical (REQ-11).

## A.13 Performance `[Decision: Plan §23.2, §27.5]`

| Budget | Target | How the architecture meets it |
|---|---|---|
| LCP | ≤ 2.5 s (mid-range Android, 4G) | Cached HTML, hero/gallery image with `priority` and explicit width/height, fonts via `next/font` with `display: swap` |
| INP | ≤ 200 ms | Small islands, no global store, `startTransition` for facet updates |
| CLS | ≤ 0.1 | Skeletons sized like content, reserved image boxes, no late-injected banners |
| PDP JS | ≤ 170 KB gzip | Server-render everything not interactive; load Razorpay script only on the payment step; lazy-load lightbox and `ProductComparison`; no framer-motion on the PDP critical path |
| TTFB (cached) | ≤ 200 ms | Cache Components plus CDN |
| API p95 | product ≤ 80 ms, search ≤ 100 ms, add-to-cart ≤ 150 ms, place order ≤ 500 ms | Backend budgets (Plan §23.2); the storefront adds no waterfalls: server components fetch in parallel with `Promise.all` |

Images: URLs are pre-signed imgproxy URLs from the API. Widths 96/240/400/800/1200/1600. The storefront never holds the signing key. Use `<img srcset>` or `next/image` with a **custom loader** that maps `width` to the API-provided URL pattern; remove `dangerouslyAllowSVG` once local SVG art is gone (conflict X-18). `[Proposal]`

Third-party scripts: GA4 and Meta pixel load only after consent, with `afterInteractive`. Razorpay's `checkout.js` loads on demand.

---

# 4. Part B: Directory tree

**How to read the tables.** Columns: **Path** · **Purpose** · **Owner** (the backend module that owns the data the file shows, or "storefront" for pure presentation) · **Depends on** · **Scope** (L/G/S) · **Status** (`EXISTS` on disk today, `NEW` proposed, `EXISTS→MIGRATE` exists and is converted, `EXISTS→REMOVE` exists and is deleted before a public deploy, `EXISTS (empty)` a `.gitkeep` placeholder).

Everything under `apps/storefront/src/` is relative to that folder unless the path begins with `packages/`, `e2e/` or `apps/`.

## B.1 Top level

```
d:\ZZZLuntronics
├── apps/storefront/            Next.js 16 app: customer storefront + (admin) route group
├── packages/
│   ├── api-client/             generated typed client (openapi-typescript + openapi-fetch)
│   ├── ui/                     shared presentational components (placeholder today)
│   ├── utils/                  shared Zod schemas, formatters, constants (placeholder today)
│   └── config/                 eslint, tailwind theme, tsconfig presets
├── e2e/                        Playwright (storefront, admin, a11y, fixtures)
├── backend/                    Spring Boot modular monolith (see backend blueprint)
├── infra/                      docker, terraform (OpenTofu), k6, scripts
└── docs/                       plan, handbook, ADRs, blueprints
```

## B.2 Application shell (`apps/storefront`)

| Path | Purpose | Owner | Depends on | Scope | Status |
|---|---|---|---|---|---|
| `next.config.ts` | Next config: `cacheComponents`, `partialPrefetching`, images, security headers, redirects | storefront | `@lux/config` | L | EXISTS→MIGRATE (move `allowedDevOrigins` to env; remove `dangerouslyAllowSVG`; add headers, `images.remotePatterns` for `img.luxtronics.in`) |
| `proxy.ts` | Host rules (admin 404 on public hosts and the reverse), request id | ops.admin | `ADMIN_HOST` | L | NEW |
| `package.json`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs` | Tooling | storefront | `@lux/config` | L | EXISTS |
| `package-lock.json` | Stale npm lockfile | storefront | — | — | EXISTS→REMOVE (pnpm only, X-14) |
| `.env.example` | Env names (server-only vs `NEXT_PUBLIC_*`) | storefront | Plan Appendix C | L | EXISTS→MIGRATE (add `API_BASE_URL`, `NEXT_PUBLIC_*`, `ADMIN_HOST`, `CF_ACCESS_*`; drop `LUX_API_BASE_URL`, X-21) |
| `public/` | Static assets | storefront | — | L | EXISTS (see B.9 for clean-up) |
| `AGENTS.md`, `README.md` | Agent rules; app readme | storefront | — | L | EXISTS (README stale, X-01) |

## B.3 `src/app` (routes)

| Path | Purpose | Owner | Depends on | Scope | Status |
|---|---|---|---|---|---|
| `app/layout.tsx` | Root layout: `next/font`, tokens, consent banner, skip link | storefront | `globals.css` | L | EXISTS→MIGRATE |
| `app/globals.css` | Tailwind 4 `@theme` tokens (**design source of truth**) | storefront | `styles/theme.css` | L | EXISTS (do not re-value) |
| `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx` | Global fallbacks | storefront | `EmptyState`, `ErrorState` | L | NEW |
| `app/[[...slug]]/page.tsx`, `ClientApp.tsx` | The client-only demo island | storefront | `src/App.tsx` | — | EXISTS→REMOVE (last step of LUX-038..040, after every route is ported) |
| `app/(shop)/layout.tsx` | Header, footer, bag drawer, menu fetch | catalog.catalog (menu) | SF-01 | L | NEW |
| `app/(shop)/page.tsx` | Home | catalog.content | SF-30, SF-01 | L | NEW |
| `app/(shop)/c/[...path]/page.tsx` | Category listing | catalog.catalog, catalog.search | SF-02, SF-05 | L | EXISTS (empty) → NEW |
| `app/(shop)/p/[slug]/page.tsx` | Product page (`slug-id`) | catalog.catalog | SF-03, SF-04, SF-09 | L | EXISTS (empty) → NEW |
| `app/(shop)/d/[brand]/[model]/[category]/page.tsx` | Device hub (brand, model, category variants share components) | catalog.catalog | SF-07, SF-08, SF-05 | L | EXISTS (empty) → NEW |
| `app/(shop)/d/[brand]/page.tsx`, `d/[brand]/[model]/page.tsx` | Brand-level and model-level hubs | catalog.catalog | SF-07, SF-08 | L | NEW |
| `app/(shop)/b/[brand]/page.tsx` | Brand page (route reserved) | catalog.content | SF-31 | G | EXISTS (empty) |
| `app/(shop)/collections/[slug]/page.tsx` | Collection (route reserved) | catalog.content | SF-31 | G | EXISTS (empty) |
| `app/(shop)/guides/[slug]/page.tsx` | Guide | catalog.content | SF-32 | L | EXISTS (empty) → NEW |
| `app/(shop)/marketplaces/[channel]/page.tsx` | Marketplace trust page | catalog.content | SF-31 | L | EXISTS (empty) → NEW |
| `app/(shop)/search/page.tsx` | Search results (`noindex`) | catalog.search | SF-05, SF-06 | L | EXISTS (empty) → NEW |
| `app/(checkout)/layout.tsx` | Minimal header and trust strip; no menu | storefront | — | L | NEW |
| `app/(checkout)/cart/page.tsx` | Cart (split stocked and import) | commerce.cart | SF-10..13, SF-09 | L | EXISTS (empty) → NEW |
| `app/(checkout)/request/page.tsx` | Import request form | commerce.checkout | SF-15 | L | EXISTS (empty) → NEW |
| `app/(checkout)/request/[requestNo]/page.tsx` | Request status, quote, pay | commerce.checkout | SF-22, SF-23, SF-16, SF-17 | L | EXISTS (empty) → NEW |
| `app/(checkout)/checkout/page.tsx` | Checkout (stocked lines) | commerce.checkout | SF-18..21 | L | NEW |
| `app/(checkout)/checkout/success/[orderNo]/page.tsx` | Order confirmation | commerce.order | SF-24 | L | EXISTS (empty) → NEW |
| `app/(info)/[page]/page.tsx` | CMS info pages: about, contact, shipping, returns, privacy, terms, grievance | catalog.content | SF-31, SF-29 | L | EXISTS (empty) → NEW |
| `app/track/page.tsx` | OTP order/request lookup and order view | customer.customer, commerce.order | SF-22..27 | L | EXISTS (empty) → NEW |
| `app/privacy-request/page.tsx` | Access/erasure request | customer.customer | SF-22, SF-23, SF-28 | L | EXISTS (empty) → NEW |
| `app/sitemap_index.xml/route.ts` | Sitemap index | catalog.seo | P-SEO-1 | L | EXISTS (empty) → NEW |
| `app/sitemaps/[file]/route.ts` | Sitemap segments (regenerated hourly) | catalog.seo | P-SEO-1 | L | EXISTS (empty) → NEW |
| `app/robots.ts` | `robots.txt` (blocks `/search`, facet params, `/admin` on public hosts) | catalog.seo | Plan §17.1 | L | NEW |
| `app/api/revalidate/route.ts` | HMAC-verified cache invalidation from the backend | catalog, pricing (callers) | `REVALIDATE_HMAC_SECRET` | L | EXISTS (empty) → NEW |
| `app/api/health/route.ts` | Storefront liveness | ops | — | L | EXISTS (empty) → NEW |
| `app/(admin)/layout.tsx` | Staff shell: nav by permission, host guard, `noindex` | ops.admin | `/admin/api/v1/me` (AD-01) | L | NEW |
| `app/(admin)/admin/login/page.tsx` | Staff sign-in landing (Cloudflare Access + TOTP) | ops.admin | AD-14 | L | EXISTS (empty) → NEW |
| `app/(admin)/admin/<26 dirs>` | Admin screens, one per row of B.7 | see B.7 | see B.7 | L | EXISTS (empty) |
| `app/account/**`, `login`, `register`, `wishlist`, `orders/**` | Customer accounts | customer | SF-G1..G3 | **G** | NOT CREATED (do not build at Launch) |

Stale empty directories left on disk from the old Next app (not tracked by git, no `.gitkeep`): `src/app/account/orders`, `src/app/cart`, `src/app/connect/[platform]`, `src/app/contact`, `src/app/marketplaces/[channel]`. They are harmless but confusing: delete them locally (git does not track empty directories). `[Confirmed]` from the file listing.

## B.4 `src/components`

| Path | Purpose | Owner | Depends on | Scope | Status |
|---|---|---|---|---|---|
| `components/layout/SiteHeader.tsx` | Dark-navy sticky header, deliver-to, search, category bar, mobile menu | catalog.catalog (menu) | SF-01, `SearchBox`, `PincodeCheck` | L | EXISTS→MIGRATE (split: server shell + client scroll-hide + client search; remove Account & Lists, wishlist, "Returns & Orders" demo links; replace with "Track order") |
| `components/layout/SiteFooter.tsx` | Footer links | catalog.content | SF-31 | L | EXISTS→MIGRATE (remove "Frontend preview · Catalog architecture ready…" text; links to real policy pages) |
| `components/layout/Layout.tsx` | Bag drawer, wishlist drawer, pincode modal, bulk-quote modal, toast | commerce.cart | SF-10 | L | EXISTS→MIGRATE (split into `BagDrawer`, `PincodeModal`, `Toast`; wishlist drawer removed; bulk-quote modal "(Preview)" becomes the real contact enquiry SF-29) |
| `components/product/ProductCard.tsx` | Card with badge tones and add to bag | catalog.catalog | `AddToCart` | L | EXISTS→MIGRATE (server component; heart removed; discount badge removed unless real MRP; rating stars removed) |
| `components/product/ProductGrid.tsx` | Grid wrapper (4 columns desktop) | storefront | `ProductCard` | L | EXISTS |
| `components/product/ProductCarousel.tsx` | Scroll carousel with arrows | storefront | — | L | EXISTS→MIGRATE (client island, reduced-motion, keyboard) |
| `components/product/ProductGallery.tsx` | Image gallery, zoom lightbox | catalog.media | signed image URLs | L | EXISTS→MIGRATE (remote images, alt text, lazy lightbox) |
| `components/product/ProductDetail.tsx` | 632-line three-column PDP with buy box | catalog.catalog | many | L | EXISTS→MIGRATE (decomposed per B.5; keep layout) |
| `components/product/ProductFilters.tsx` | Facet panel and mobile drawer | catalog.search | URL | L | EXISTS→MIGRATE (driven by API facet config, writes URL) |
| `components/product/ProductSearch.tsx` | Search box with suggestions | catalog.search | SF-06 | L | EXISTS→MIGRATE (calls API; `aria-combobox` pattern) |
| `components/product/ProductReviews.tsx` | Reviews and "Submit a Review (Local Preview)" | commerce.review | — | **G** (LUX-068) | EXISTS→REMOVE at Launch |
| `components/product/ProductComparison.tsx` | Comparison table | catalog.catalog | SF-04 | G | EXISTS→DEFER (not in Launch scope; keep file off the route until a REQ row is added, AGENTS.md rule 15) |
| `components/ui/Breadcrumbs.tsx` | Breadcrumb trail | storefront | — | L | EXISTS→MIGRATE (emit `BreadcrumbList` JSON-LD) |
| `components/ui/EmptyState.tsx`, `ErrorState.tsx`, `Skeleton.tsx` | State components | storefront | — | L | EXISTS |
| `components/icons.tsx` | Feather-style icons | storefront | — | L | EXISTS |
| `components/cart/*` | `CartLine`, `CartSummary`, `CartSplitNotice` (stocked vs import), `AddToCart` | commerce.cart | SF-10..13 | L | EXISTS (empty) → NEW |
| `components/request/*` | `RequestForm`, `QuoteCard`, `QuoteCountdown`, `RequestStatus`, `PayQuoteButton` | commerce.checkout | SF-15..17 | L | EXISTS (empty) → NEW |
| `components/checkout/*` | `ContactForm`, `AddressForm`, `GstinField`, `OrderSummary`, `PaymentStep`, `TrustStrip` | commerce.checkout, payment | SF-18..21 | L | EXISTS (empty) → NEW |
| `components/account/*` | OTP lookup: `OtpForm`, `OrderTimeline`, `CancelOrder`, `ReturnForm`, `InvoiceLink` | customer, commerce.order | SF-22..27 | L (named "account" because the placeholder dir exists; contents are guest lookup only) | EXISTS (empty) → NEW. Consider renaming to `components/lookup/` `[Proposal]` to avoid implying accounts |
| `components/listing/*` | `ListingHeader`, `SortSelect`, `ActiveFilters`, `Pagination` | catalog.search | SF-02, SF-05 | L | EXISTS (empty) → NEW |
| `components/search/*` | `SearchSuggestPanel`, `SearchEmpty` | catalog.search | SF-06 | L | EXISTS (empty) → NEW |
| `components/content/*` | `CmsBlocks` (renders home blocks), `GuideBody` (sanitised HTML), `PolicyPage` | catalog.content | SF-30..32 | L | EXISTS (empty) → NEW |
| `components/seo/*` | `JsonLd`, `Breadcrumb JSON-LD`, `ProductJsonLd`, `OrganizationJsonLd` | catalog.seo | SF-03 | L | EXISTS (empty) → NEW |
| `components/admin/ui/*` | Admin table, filters, form, confirm dialog, permission gate | ops.admin | TanStack Table/Query, shadcn/ui | L | EXISTS (empty) → NEW |
| `components/consent/ConsentBanner.tsx` | Consent Mode v2 | customer.customer | consent endpoint `[Open]` | L | NEW |

## B.5 Product page decomposition `[Proposal]`

`ProductDetail.tsx` (632 lines) mixes layout, buy box, "frequently bought together", specs, manufacturer info, Q&A and reviews. At migration it is split without changing the three-column layout:

| New file | Server/Client | Content |
|---|---|---|
| `components/product/pdp/PdpLayout.tsx` | Server | The three-column grid (gallery · info · buy box) and mobile order |
| `.../PdpTitleBlock.tsx` | Server | Title, brand line, compatibility badge ("Fits your iPhone 15 Pro ✓") |
| `.../PdpPrice.tsx` | Server + island | Price from API `display`; for import lines the label "Indicative price, confirmed in your quote" (REQ-55) |
| `.../VariantPicker.tsx` | Client | Option label from the API (clean "Colour"), swatch if `colourFamily` present |
| `.../PdpBuyBox.tsx` | Client | Fulfilment type, ETA range, `PincodeCheck`, `AddToCart` or `RequestQuote` |
| `.../PdpHighlights.tsx`, `PdpSpecs.tsx`, `PdpBoxContents.tsx`, `PdpLegalInfo.tsx` | Server | Highlights, spec table, what's in the box, importer/origin/BIS info (Plan §14.2, §21) |
| `.../PdpDescription.tsx` | Server | `descriptionHtml` already sanitised by the backend; still rendered through a client-side-safe allow-list renderer (defence in depth, section 8) |
| `.../PdpCompatibility.tsx` | Server | Full device list |
| `.../PdpRelated.tsx` | Server | SF-04 results using `ProductCarousel` |
| Removed | — | "Frequently bought together", Q&A, reviews, ratings, manufacturer marketing blocks that are invented, "x sold" or "low stock" labels |

## B.6 `src/lib`, `src/hooks`, `src/types` and the old demo folders

| Path | Purpose | Owner | Depends on | Scope | Status |
|---|---|---|---|---|---|
| `lib/api/server.ts` | `createServerClient` wrapper that reads `API_BASE_URL`, forwards cookies, request id | storefront | `@lux/api-client` | L | NEW |
| `lib/api/browser.ts` | `createBrowserClient` wrapper, `Idempotency-Key` helper | storefront | `@lux/api-client` | L | NEW |
| `lib/api/problem.ts` | `ApiProblem` type, mapper to field errors | storefront | RFC 9457 | L | NEW |
| `lib/seo/metadata.ts` | `generateMetadata` helpers, canonical, robots rules | catalog.seo | Plan §17.1 | L | NEW |
| `lib/seo/jsonld.ts` | `Product`/`ProductGroup`/`Offer`, `BreadcrumbList`, `Organization` builders | catalog.seo | SF-03 | L | NEW |
| `lib/i18n/` | `t()` and `en.json` | storefront | — | L | EXISTS (empty) → NEW |
| `lib/security/hmac.ts` | Verify `X-Lux-Signature` (timing-safe) | storefront | `REVALIDATE_HMAC_SECRET` | L | NEW |
| `lib/security/csp.ts` | Build the CSP (nonce) | storefront | Plan §20.3 | L | NEW |
| `lib/admin/` | Admin API client wrapper, permission helpers | ops.admin | AD-01 | L | EXISTS (empty) → NEW |
| `lib/analytics/` | GA4 and Meta events behind consent | customer | consent | L | NEW |
| `hooks/` | `useCart`, `useAvailability`, `useDebounced`, `usePincode`, `useOtpTimer` | various | TanStack Query | L | EXISTS (empty) → NEW |
| `types/product.ts`, `types/commerce.ts` | Demo types (`stockQuantity`, `rating`, `mrpPrice`, `Order.isFrontendSimulation`) | storefront | — | — | EXISTS→REMOVE (types come from `@lux/api-client`) |
| `utils/format.ts` | `formatINR(number)`, `formatStockLabel`, `FALLBACK_PRODUCT_IMAGE` | storefront | — | — | EXISTS→REMOVE (money is `display` from the API; stock labels are removed; fallback image becomes a neutral placeholder from `@lux/ui`) |
| `mocks/products.ts` (882 lines, 14 products) | Demo catalogue | storefront | — | — | EXISTS→REMOVE before any public deploy (Plan §27.7). May move to `e2e/fixtures` as synthetic data only if scrubbed of third-party brands |
| `services/productRepository.ts` | `MockProductRepository` + unused `HttpProductRepository` | storefront | — | — | EXISTS→REMOVE |
| `state/StoreContext.tsx` | Local-storage store | storefront | — | — | EXISTS→REMOVE (replaced by A.8) |
| `router/Router.tsx` | Custom router | storefront | — | — | EXISTS→REMOVE |
| `App.tsx` | Demo route table | storefront | — | — | EXISTS→REMOVE |
| `views/HomePage.tsx` | Home (546 lines) | catalog.content | — | L | EXISTS→MIGRATE into `app/(shop)/page.tsx` + `components/content/*` |
| `views/CatalogPage.tsx` | Listing | catalog.search | — | L | EXISTS→MIGRATE into `/c/[...path]`, `/search` |
| `views/ProductDetailPage.tsx` | PDP wrapper | catalog.catalog | — | L | EXISTS→MIGRATE |
| `views/CartPage.tsx` | Cart | commerce.cart | — | L | EXISTS→MIGRATE |
| `views/CheckoutPage.tsx` | Checkout with "Preview Mode" banner and `placeSimulatedOrder` | commerce.checkout | — | L | EXISTS→MIGRATE (real checkout; banner and simulation removed) |
| `views/OrderConfirmedPage.tsx` | Confirmation | commerce.order | — | L | EXISTS→MIGRATE |
| `views/AccountPages.tsx`, `AuthPages.tsx` | Account, orders, wishlist, login, register | customer | — | G | EXISTS→REMOVE at Launch (concepts reused only in LUX-086) |
| `views/InfoPages.tsx` | About, contact, help, privacy, terms | catalog.content | — | L | EXISTS→MIGRATE into CMS-driven `(info)/[page]`; copy comes from the CMS, not from code |
| `styles/theme.css` | Spacing, container utility, `mobile` variant | storefront | — | L | EXISTS (keep) |

## B.7 Admin routes (`app/(admin)/admin/*`)

All **EXISTS (empty)**; each screen is **NEW** and L unless marked. Owner is the backend module whose AD group it calls (shared canon, "Admin API groups").

| Directory | Screen | AD group | Ticket |
|---|---|---|---|
| `login` | Staff landing (Cloudflare Access handles authentication; TOTP) | AD-14 | LUX-021 |
| `mirror` | Supplier mirror browser, "refresh now" | AD-02 | LUX-029 |
| `sync` | Cursors, lanes, jobs, dead letters, API calls | AD-02 | LUX-030 |
| `taxonomy`, `mapping` | Store taxonomy and supplier→store mapping with bulk approve | AD-03 | LUX-027 |
| `products`, `devices`, `compliance` | Products and overrides, device normaliser queue, compliance docs and census | AD-03 | LUX-031, LUX-034, LUX-076 |
| `publish-rules` | Rules with preview and second approver, "why not published" | AD-04 | LUX-035 |
| `pricing` | Profiles, FX, duties, simulator, guardrails, locks | AD-06 | LUX-033 |
| `media`, `search` | Image queue and assets; synonyms and reindex | AD-07 | LUX-036, LUX-037 |
| `requests` | Import requests and quote approval | AD-08 | LUX-077 |
| `orders`, `fraud` | Orders, exception queues; fraud hits and evidence pack | AD-08 | LUX-056, LUX-079 |
| `supplier-orders` | Daily supplier list, approve, **record Sunsky order number**, status check (no submit button at Launch) | AD-09 | LUX-052 |
| `inventory`, `receiving` | Stock, adjustments; receipts, QC, labels | AD-09 | LUX-051, LUX-053 |
| `shipments`, `returns` | Shiprocket shipments and NDR; returns decisions | AD-09 | LUX-054, LUX-055 |
| `customers` | Masked customer view, data requests | AD-11 | LUX-050 |
| `content`, `seo`, `coupons` | CMS home and pages; redirects bulk import; coupons (**G**) | AD-12 | LUX-042, LUX-064 |
| `reports` | Reports and exports | AD-13 | LUX-058 |
| `settings` | Settings, staff and roles, audit log viewer | AD-14 | LUX-056 |

Admin UI stack: shadcn/ui, TanStack Table and Query (Plan §8.2). Admin components never import from `components/product/*` or any customer component; they share only `@lux/ui` primitives and tokens so the staff console cannot change the storefront's look by accident `[Proposal]`.

## B.8 Packages

| Path | Purpose | Owner | Scope | Status |
|---|---|---|---|---|
| `packages/api-client/openapi.json` | Exported OpenAPI 3.1 snapshot from the backend build | all backend modules | L | EXISTS (stub) |
| `packages/api-client/src/schema.d.ts` | Generated types. **Never edit** (rule 7) | — | L | EXISTS (generated) |
| `packages/api-client/src/index.ts` | `createServerClient`, `createBrowserClient`, `ApiProblem` | — | L | EXISTS→MIGRATE |
| `packages/utils/src/schemas/*.ts` | Zod: pincode, mobile, email, GSTIN, OTP, address | — | L | NEW (package is a placeholder today) |
| `packages/utils/src/money.ts` | `display(m)` guard helper, never divides | — | L | NEW |
| `packages/utils/src/constants.ts` | Cookie names, header names, limits | — | L | NEW |
| `packages/ui/src/*` | Primitives shared by storefront and admin: `Button`, `Input`, `Badge`, `Skeleton`, `ProblemNotice`, `VisuallyHidden` using existing tokens | — | L | NEW (placeholder today) |
| `packages/config/*` | eslint, tailwind theme, tsconfig | — | L | EXISTS |

## B.9 `public/` clean-up

| Asset | Status | Action |
|---|---|---|
| `images/*.jpg` (9 hash-named product photos used by `mocks/products.ts`) | EXISTS | Delete with the mocks. Photos of third-party branded products must not ship |
| `images/products/*` (leftovers from the old app, `.jpg` and `.svg`) | EXISTS | Delete. SVG art needs `dangerouslyAllowSVG`, which is removed |
| `images/brand/luxtronics-circuit-emblem.png` | EXISTS | Keep if it is the real brand mark; confirm with the Owner `[Open]` |
| `flags/in.svg` | EXISTS | Keep (non-interactive indicator) |
| `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | EXISTS | Delete (create-next-app scaffold) |
| `brand/.gitkeep` | EXISTS | Keep for the real logo files |

## B.10 `e2e/`

| Path | Purpose | Status |
|---|---|---|
| `e2e/playwright.config.ts` | Projects: storefront (desktop, mobile Chrome), admin, a11y; `E2E_BASE_URL` | EXISTS |
| `e2e/storefront/*.spec.ts` | Smoke, PDP, listing, search, cart, request, checkout, track | EXISTS (empty) → NEW |
| `e2e/admin/*.spec.ts` | Host-only rule, role matrix, supplier list recording | EXISTS (empty) → NEW |
| `e2e/a11y/*.spec.ts` | axe sweeps | EXISTS (empty) → NEW |
| `e2e/fixtures/*` | Synthetic data only (AGENTS.md rule 12), WireMock stubs for the backend in CI | EXISTS (empty) → NEW |

---

# 5. Part C: Page architecture

Each page below states: purpose, data (API ids from the shared canon), sections (reusing existing components), states, SEO, accessibility notes, and REQ rows. The route table itself is in the shared canon and is not repeated.

**Conventions for every page.** (1) Data is fetched in parallel in the Server Component. (2) Every page has a `loading` skeleton and an `error` boundary. (3) No page invents data: if the API has no value, the section is omitted, not filled. (4) Layout and styling come from the existing components (section 1.2).

## C.1 Launch pages

### C.1.1 Home `/` (L)
- **Data:** SF-30 (home blocks: hero slides, promo tiles, featured categories, collections), SF-01 (menu). Product rails (new arrivals, popular) are blocks inside SF-30 that list product ids resolved by the backend; the storefront does not run its own ranking.
- **Sections (existing):** hero slider (`HomePage.tsx`), promo stack, category strip, product carousels (`ProductCarousel`), brand/device shortcuts, assurance strip. All text and images are CMS blocks (LUX-042).
- **Removed vs demo:** "Deals of the Day" with crossed-out MRP and discount labels, "claimed" bars, "recently viewed" based on local storage is **kept** only if it is cookie-local and never sent anywhere `[Proposal]`; recommendations "Recommended for you" are Growth (LUX-069).
- **SEO:** `Organization` and `WebSite` JSON-LD with sitelinks search box action (`/search?q=`); canonical `/`.
- **A11y:** hero has pause control; carousels keyboard operable.
- **Cache:** tag `home`; revalidated by `ContentPublished`.
- **REQ:** REQ-11, REQ-13, REQ-54.

### C.1.2 Category listing `/c/{l1}/{l2}/{l3}` (L)
- **Data:** SF-02 (category details, facet configuration, SEO text, breadcrumb path), SF-05 with `category` plus URL filters (`device`, `brand`, `colour`, `priceMin`, `priceMax`, `fulfilment`, `sort`, `page`). Assumption: category products come from SF-05 with `category=`, because SF-02 returns details, not items (§26.2 wording). `[Assumption]`; the backend blueprint confirms the contract before generation.
- **Sections (existing):** `Breadcrumbs`, `ProductFilters` (desktop left rail, mobile drawer), sort select, `ProductGrid` (4 columns), pagination. Page size 12 in the demo; Plan uses cursor/page per §26.1. The Plan caps search paging by `maxTotalHits`; the UI shows page numbers up to that cap and then a "Refine your search" prompt `[Proposal]`.
- **Facets:** rendered from the API's facet configuration (colour family, compatible device, material, connector, wattage band, length band, capacity band, wireless, price band, delivery speed). Counts come from the API. "Rating" facet is Growth and absent.
- **Delivery speed facet label:** "Fast delivery" = stocked; "Imported" = import line. No hard-coded days.
- **URL state:** every control writes the URL; the Back button works; copying the URL reproduces the view.
- **SEO:** canonical to the unfaceted URL for sort/price/multi-select; single-facet pages `noindex,follow`; multi-select, sort and price parameters blocked in `robots.txt`; category `noindex` if fewer than 12 published products (Plan §17.1); `rel="prev/next"` is not used (obsolete); `BreadcrumbList` JSON-LD; SEO text block from SF-02 below the grid.
- **States:** zero results → `EmptyState` with "Clear filters"; API failure → `ErrorState`.
- **REQ:** REQ-10, REQ-11, REQ-13.

### C.1.3 Product page `/p/{slug}-{id}` (L)
- **Data:** SF-03 (product, variants, price, availability, images, compatibility, legal info, JSON-LD data), SF-04 (related), SF-09 (ETA for saved pincode, client island).
- **Layout:** the existing Amazon-style three columns (gallery · title/highlights/specs · buy box). Decomposition in section 4, B.5.
- **Price rules:** stocked variant: price `display` from the API. Import variant: shows "Indicative price" and the sentence "Your price is confirmed in a quote. Nothing is charged until you pay." (REQ-18, REQ-55). The "Request this item" button replaces "Add to bag" for import-only variants; a mixed product shows the correct button per selected variant.
- **ETA:** always a range (REQ-16, REQ-11 `EtaRangeNeverSingleDateTest`) from SF-09; before a pincode is entered, a generic range for the fulfilment type from SF-03's `etaHint`. Never a hard-coded string such as "Free delivery by tomorrow".
- **Availability labels:** `IN_STOCK` → "In stock"; `IMPORT_ON_ORDER` → "Imported on order"; `ON_REQUEST` → "Available on request"; `UNAVAILABLE` → "Currently unavailable". No quantities, no "only 3 left" (rule 9).
- **Compatibility:** "Fits your {device} ✓" badge if the saved device is in the list; the full list is a disclosure.
- **Legal block:** country of origin ("China" unless known), importer details, BIS/WPC where required (Plan §21, §14.2). Content comes from SF-03; the storefront renders it and never composes legal text.
- **Description:** `descriptionHtml` is already sanitised by the backend (OWASP sanitiser, Plan §11.5). The storefront still passes it through an allow-list renderer (`p, ul, ol, li, strong, em, br, table`) so a backend bug cannot become stored XSS.
- **JSON-LD:** `ProductGroup` with `hasVariant` when there is more than one variant, else `Product`; `Offer` with `priceCurrency: "INR"`, `price` as a decimal string from `amountPaise / 100` **computed on the server by the API and returned as `jsonLd.offers.price`**, not by the storefront `[Proposal]`; `availability` mapped from the availability state; no `aggregateRating` and no `review` (rule 9). For import-only variants `Offer` is omitted or `availability: BackOrder` per the SEO decision, `[Open]` (read Plan §17 and the S-34 default before building).
- **Indexing:** `index` only if quality score ≥ 60 and ≥ 3 images (the API returns `indexable: boolean`); retired → 410 or 301.
- **States:** variant not found → falls back to default variant; product unpublished between list and click → 404/410 handled by the API response.
- **REQ:** REQ-11, REQ-13, REQ-16, REQ-18, REQ-55.

### C.1.4 Device hub `/d/{brand}[/{model}[/{category}]]` (L)
- **Data:** SF-07 / SF-08 (device taxonomy and hub data), SF-05 with `device=`.
- **Sections:** device header, category tabs, product grid. Same facet panel.
- **SEO:** indexable only with ≥ 12 published products; otherwise `noindex,follow`. "iPhone 15" never shows "iPhone 16" results (REQ-10).
- **Trademark note:** brand and model appear only as compatibility text ("for iPhone 15 Pro"), never as a product brand or logo (Plan §21; D-OWN-2).

### C.1.5 Search `/search` (L)
- **Data:** SF-05 (hits and facets), SF-06 (suggestions, in the header box).
- **Behaviour:** URL carries `q` and filters; `noindex`; blocked in `robots.txt`. 150 ms debounce on suggestions. Pressing Enter navigates to `/search?q=`.
- **A11y:** combobox pattern for suggestions (`role="combobox"`, `aria-expanded`, `aria-activedescendant`), results region announced with a live count.

### C.1.6 Guides and info pages (L)
- `/guides/{slug}` and `/(info)/[page]` render CMS pages (SF-32, SF-31). Allowed pages at Launch: about, contact, shipping, returns, privacy, terms, grievance, marketplaces. The grievance page includes the officer name and the 48 h/1-month promise (REQ-33). Page copy is in the CMS, **not in code**, so lawyers can change it without a deploy (REQ-39, REQ-54).
- `/contact` includes a form posting to SF-29 (replaces "Submit Inquiry (Preview)").

### C.1.7 Cart `/cart` (L)
- **Data:** SF-10 (per request, private). Mutations SF-11..13.
- **Sections (existing `CartPage.tsx` layout):** line list, quantity stepper, order summary.
- **Splitting:** the API returns two groups: `stockedLines` and `importLines`. The UI shows two sections with a notice: "Imported items are requested, not bought yet. You pay only after you accept a quote." A cart with only stocked lines shows "Checkout". A cart with import lines shows "Request quote for imported items" (goes to `/request`). A mixed cart shows both buttons (Plan §13.0a splits mixed carts into a purchase and a request).
- **Price changes:** if a price changed since add, the line shows the old and new price with a polite live-region message (REQ-17). Unpublished products are removed with a message.
- **Removed vs demo:** the local "Free shipping over ₹999 / ₹79" logic; shipping is shown only from SF-09 or the checkout quote.
- **No coupon field at Launch** (SF-14 is Growth).
- **REQ:** REQ-17, REQ-18.

### C.1.8 Import request `/request` and `/request/{requestNo}` (L)
- **Form (`/request`):** lines come from the cart (import lines) or a single PDP line. Fields: name (optional), mobile or email (one required), pincode, consent checkbox (not pre-ticked), Turnstile. On submit: SF-15 with `Idempotency-Key`; the island stores the key until a response arrives so a double click or retry is safe (REQ-18 "one submit makes one request"). The API sends an OTP to the contact. Success redirects to `/request/{requestNo}`.
- **Status page:** needs the lookup session (OTP). If absent, shows `OtpLookup` (SF-22/23). With a session, GET SF-16 shows state:

| API state | UI |
|---|---|
| `REQUESTED` | "We are checking the price with our supplier. You will get a message when your quote is ready." No payment button (REQ-46) |
| `REVIEW` | Same text as `REQUESTED` (staff are reviewing; the shopper does not need to know) |
| `QUOTED` | Quote card: line prices, shipping, GST, total (all `display`), ETA range, **expiry countdown**, "Nothing is charged until you pay", `PayQuoteButton` |
| `EXPIRED` | "This quote has expired" and a "Ask for a new quote" button (SF-15 again) |
| `ACCEPTED`/`PAID` | Link to the order in `/track` |
| `DECLINED` | Reason text from the API and alternatives |

- **Pay:** `PayQuoteButton` calls SF-17 (idempotent); the API refuses an expired or changed quote with `QUOTE_EXPIRED` and the UI shows a new-quote path. The response contains the Razorpay order id and the public key id; `PaymentStep` opens hosted Razorpay Checkout. The webhook is the source of truth; the success page polls SF-24 until the order is `PAID` for up to 30 s (`[Proposal]`).
- **REQ:** REQ-15, REQ-18, REQ-20, REQ-46, REQ-55.

### C.1.9 Checkout `/checkout` (L, stocked lines only)
- **Steps (single page, progressive sections):** Contact (mobile + email), Address, GSTIN (optional), Delivery (from the quote), Payment.
- **Data:** SF-18 creates the session with a **frozen quote**; SF-19 patches contact/address/GSTIN; SF-20 places the order; SF-21 verifies the Razorpay signature.
- **Totals:** shown from the API only. Any change to address or pincode re-fetches the quote. The server recomputes totals at place-order (REQ-19).
- **Idempotency:** `Idempotency-Key` created when the shopper presses "Pay", kept in memory and `sessionStorage` for the tab; the same key is reused on retry; a new key only after a new user intent.
- **Payment methods:** Razorpay hosted checkout offers UPI, cards, netbanking, per merchant configuration. **No COD** (Growth, LUX-087). The demo's three-radio payment choice is replaced by the hosted Razorpay window.
- **Removed vs demo:** "Preview Mode" banner, `placeSimulatedOrder`, saved addresses from a demo user.
- **Failure paths:** payment failed → return to the payment step with the order kept `PENDING_PAYMENT`; payment window closed → show "Payment not completed. Your order is held for N minutes" (N from the API `expiresAt`); session expired → restart checkout; amount mismatch → generic error with request id.
- **REQ:** REQ-19, REQ-20, REQ-21 (GSTIN), REQ-24 is not involved (guest).

### C.1.10 Order confirmation `/checkout/success/{orderNo}` (L)
- Shows order number, items, total, ETA range, and "Track your order" button to `/track`. Reads SF-24 using the lookup session that the API opens implicitly for the buyer immediately after payment `[Open]` (the Plan does not say how the buyer gets a lookup session right after checkout; backend decision needed. Default if not decided: the success page asks for an OTP like `/track`). Never shows data without a session (IDOR, REQ-24).

### C.1.11 Order tracking `/track` (L)
- **Flow:** enter order or request number plus mobile or email → SF-22 (Turnstile after the 2nd send) → enter 6-digit code (valid 5 minutes, 5 tries, ≤3 sends per 15 min; conflict X-06) → SF-23 → lookup session cookie (30 min, order-bound) → SF-24 shows the order and timeline, with cancel (SF-25), return (SF-26 + P-RET-1 upload), invoice (SF-27).
- **Security UX:** the same message for "no such order" and "wrong contact" ("If these details match an order, we have sent a code"). Resend button disabled with a timer; the 4th send within 15 minutes shows a friendly rate-limit message built from `Retry-After`.
- **REQ:** REQ-24, REQ-31, REQ-23.

### C.1.12 Privacy request `/privacy-request` (L)
- Form for access or erasure; requires a fresh OTP; posts SF-28; shows the statutory deadline text returned by the API (REQ-23).

### C.1.13 Staff console `/admin/**` (L)
- Host-restricted (section A.6, `proxy.ts`). Authentication is Cloudflare Access at the edge, plus TOTP inside the API. Each screen is permission-gated using the role→permission map from AD-01 `me`, but **the API enforces permissions**; the UI gate is cosmetic (REQ-45, REQ-32 `RoleMatrixTest`).
- Pages listed in B.7. Specific Launch behaviours: the supplier list screen shows a **copyable table**, a "Record Sunsky order number" form with a duplicate-guard warning (REQ-27), and **has no "Submit to Sunsky" control** (REQ-28, D-40).

## C.2 Growth and later (reserved, not built at Launch)

| Route / feature | Scope | Ticket | Note |
|---|---|---|---|
| `/account`, `/login`, `/orders`, `/wishlist` | G | LUX-086 | Not created. Demo files removed |
| Reviews and Q&A on PDP | G | LUX-068 | Verified-purchase only. No demo reviews |
| "Bought together", "Accessories for your device" recommendations | G | LUX-069 | |
| `/b/{brand}`, `/collections/{slug}` pages and Merchant feed | G | LUX-088 | Routes reserved |
| Back-in-stock and price alerts (SF-G4) | G | LUX-089 | |
| COD at checkout | G | LUX-087 | Backend sends `codEligible`; UI absent until then |
| Instant import checkout (live quote in checkout) | G | LUX-085 | Request-then-pay stays the fallback |
| Hindi | G | LUX-073 | i18n catalogue is ready from Launch |
| Product comparison | G | no ticket | `ProductComparison.tsx` kept off-route until a REQ row exists (rule 15) |
| Separate admin app | S | — | D-10 option, not planned |

---

# 6. Part D: Demo-to-production migration matrix

**What this section does.** It takes every feature of the current prototype (the Vite UI running client-only inside Next, `apps/storefront/src/**`) and says what it becomes. It is the contract for "preserve the design, change the plumbing". Priority: **P0** blocks Launch; **P1** is Launch but not a blocker for the first public deploy; **P2** is Growth or later. "Keep as is" means the markup, classes and look are unchanged.

**Legend for the "Production" column.** MIGRATE = same component and look, new data source and Server/Client split. REPLACE = same slot and look, different content. REMOVE = deleted at Launch. DEFER = file stays off-route until a REQ row exists.

## D.1 Global shell

| # | Existing (file) | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 1 | Sticky dark-navy header with hide-on-scroll (`SiteHeader.tsx`) | MIGRATE: server shell + small client scroll island. Colours `#131921`, `#febd69` unchanged | SF-01 | P0 | Visual regression screenshot of header at 375, 768, 1280 px equals baseline; header hides on scroll-down and reappears on scroll-up; keyboard focus order is logo → search → nav |
| 2 | Logo (bolt on violet tile, "LUXTRONICS.in") | Keep as is | none | P0 | No pixel diff against baseline |
| 3 | Category bar (All, Rugged Phones, Audio Devices, Smart Wearables, Charging Gear, Today's deals, Bulk orders) | REPLACE items from the API menu (top-level store categories). "Today's deals" removed (rule 9). "Bulk orders" becomes a link to `/contact?topic=bulk` | SF-01 | P0 | Items equal `menu.items[]`; no hard-coded category names in code; deep links work |
| 4 | Mega-menu / mobile menu | MIGRATE: renders L1→L3 from SF-01; featured devices block | SF-01 | P1 | Menu opens with keyboard and touch; closes on Esc; no layout shift |
| 5 | "Deliver to" pincode button and modal (`Layout.tsx`, `StoreContext.savedPincode`) | MIGRATE to `PincodeCheck` island; saved in cookie `lux_pin`; validates with Zod; calls SF-09 | SF-09 | P0 | Invalid pincode shows inline error; valid pincode shows "Serviceable" or "Not serviceable" from the API; value persists across reload |
| 6 | Header search with suggestions (`ProductSearch.tsx`) | MIGRATE: calls SF-06, 150 ms debounce; Enter → `/search?q=` | SF-06 | P0 | p95 suggestion round-trip ≤ 100 ms API budget; combobox ARIA; no request on < 2 characters `[Assumption]` |
| 7 | "EN" flag control | Keep visually, non-interactive | none | P1 | No dropdown; `aria-hidden` decorative or labelled "India, English" |
| 8 | "Account & Lists", "Returns & Orders", wishlist icon | REPLACE: one link "Track order" → `/track`. Wishlist and account icons removed | none | P0 | No link to `/account`, `/login`, `/wishlist`, `/orders` exists in the built app (grep test in CI) |
| 9 | Bag icon and slide-over (`Layout.tsx`) | MIGRATE to `BagDrawer` island reading the server cart | SF-10..13 | P0 | Count equals server cart; add from PDP updates count in < 150 ms API budget; drawer traps focus |
| 10 | Wishlist drawer | REMOVE | none | P0 | Component and state deleted |
| 11 | Toast | MIGRATE (small context) | none | P1 | `role="status"`; auto-dismiss 5 s; dismissible |
| 12 | Footer (`SiteFooter.tsx`) | MIGRATE: links from CMS (shipping, returns, privacy, terms, grievance, about, contact, marketplaces); text "Frontend preview · Catalog architecture ready for Sunsky + Spring Boot" removed; **no payment-method logos that imply COD** | SF-31 | P0 | No string "preview" in the built HTML; every link returns 200 |
| 13 | Page title "Luxtronics — UI Preview" (`layout.tsx`) | REPLACE with real default title and template; description from the Owner-approved copy | none | P0 | `<title>` of every page follows the template; no "UI Preview" |
| 14 | Google Fonts `<link>` tags | REPLACE with `next/font` self-hosting; Bricolage Grotesque and Inter; Instrument Serif only if D-OWN-1 says so | none | P0 | No request to `fonts.googleapis.com` or `fonts.gstatic.com` in the network log |
| 15 | `Breadcrumbs.tsx` | MIGRATE: path from the API; emits `BreadcrumbList` JSON-LD | SF-02, SF-03 | P0 | JSON-LD validates in CI; last crumb is not a link |
| 16 | `EmptyState`, `ErrorState`, `Skeleton` | Keep as is; used by route-level boundaries | none | P0 | Each route group has `error.tsx`, `not-found.tsx`, `loading.tsx` |

## D.2 Home

| # | Existing | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 17 | Hero slider with slides from `getHeroSlides()` mock | MIGRATE: slides from CMS block; pause control; images via signed URLs; first slide `priority` | SF-30 | P0 | LCP ≤ 2.5 s on throttled mobile; auto-advance stops on hover/focus and under reduced motion |
| 18 | Promo stack, category strip | MIGRATE from CMS blocks | SF-30 | P0 | Editor changes a block and the page updates within the revalidation budget without a deploy (REQ-54) |
| 19 | "Deals of the Day" with discount labels, crossed-out MRP, "claimed" bars | REMOVE; the slot becomes a "New arrivals" carousel (`ProductCarousel`) from a CMS rail | SF-30 | P0 | No `discountPercent`, "% off", "claimed", countdown or "ends in" strings exist in the build |
| 20 | Featured tabs | MIGRATE: tab list from CMS rails; server-rendered first tab, others loaded on click | SF-30 | P1 | Tabs are keyboard navigable (`role="tablist"`) |
| 21 | Carousels: new, trending, recommended, recently viewed | New → keep; Trending → CMS rail (Owner curated, not claimed as "trending" unless backed by hot-item data `[Open]`); Recommended → REMOVE (Growth LUX-069); Recently viewed → keep only as cookie-local, never sent to the server | SF-30 | P1 | No label that asserts popularity without a data source |
| 22 | Brand collections | REPLACE with device shortcuts ("Shop by your phone") and category tiles; no third-party logos | SF-07, SF-30 | P1 | Brand names appear only as "for {device}" text (D-OWN-2) |
| 23 | Assurance strip (delivery, returns, secure payment) | MIGRATE: statements must be true. Text comes from CMS and is reviewed by the compliance owner | SF-30 | P1 | Each claim maps to a policy page; no "free shipping" or "24-hour delivery" unless a rule says so |

## D.3 Listing and search

| # | Existing | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 24 | `CatalogPage.tsx` URL-driven filters/sort/page (size 12) | MIGRATE to `/c/[...path]` and `/search` (server render the first page; URL-driven) | SF-02, SF-05 | P0 | Same URL gives the same page; Back/Forward restore; 12 per page unless the API says otherwise |
| 25 | `ProductFilters.tsx` desktop rail + mobile drawer | MIGRATE: facets from API config; counts from API | SF-05 | P0 | Facet change updates URL and results without full reload; mobile drawer traps focus |
| 26 | Sort select: Featured, Price low→high, Price high→low, **Biggest Discount**, **Top Rated**, Newest Arrivals (`CatalogPage.tsx`) | REPLACE: allowed sorts from the API (featured, price asc/desc, newest). "Biggest Discount" and "Top Rated" removed (no real MRP or ratings, rule 9) | SF-05 | P0 | The select has no discount or rating option; unknown `sort` values in the URL fall back to `featured` |
| 27 | `ProductCard.tsx` with badge tones, rating, MRP, wishlist heart, "Add to bag" | MIGRATE: server component; badges only for true states ("Fast delivery", "Imported"); rating, MRP and heart removed; import cards show "Request" | SF-05 | P0 | Card shows price `display`; no star icon; no strike-through price unless API sends `mrp` |
| 28 | `ProductGrid.tsx` | Keep as is | none | P0 | 4-column desktop grid unchanged |
| 29 | Stock labels (`formatStockLabel`, `stockQuantity`, `low_stock`) | REMOVE; availability states from the API | SF-03 | P0 | No numeric stock anywhere in the DOM |
| 30 | Empty results | MIGRATE `EmptyState` with suggestions | SF-06 | P1 | Zero-result page returns HTTP 200 with `noindex` |

## D.4 Product page

| # | Existing | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 31 | `ProductGallery.tsx` thumbnails and zoom lightbox | MIGRATE: remote signed images with `srcset`; alt from API; lazy lightbox | SF-03 | P0 | First image has explicit dimensions and `priority`; lightbox opens by keyboard; Esc closes |
| 32 | Three-column PDP layout (`ProductDetail.tsx`) | MIGRATE: decomposed (B.5); layout identical | SF-03 | P0 | Visual regression equals baseline for a stocked and an import product |
| 33 | Price block with crossed-out MRP and discount % | REPLACE: current price from API; MRP only when the API sends a real label MRP (Plan §12.6) | SF-03 | P0 | `PricingFixtures` values display exactly as the API's `display` (₹859 etc. in the e2e fixture) |
| 34 | Buy box: "In Stock", hard-coded delivery text, quantity stepper | REPLACE: availability label, ETA range (SF-09), quantity stepper limited by `maxQty` from API | SF-03, SF-09 | P0 | ETA is always a range; no single date; changes with pincode |
| 35 | Variant picker (colour swatch) | MIGRATE: label from the API's normalised option name | SF-03 | P0 | Selecting a variant updates `?v=`, price, ETA, images without full reload |
| 36 | "Frequently bought together" | REMOVE (Growth LUX-069) | none | P0 | No FBT section |
| 37 | Specification table | MIGRATE: `{group,name,value,unit}` from API | SF-03 | P0 | Table has `<th scope="row">`; empty groups hidden |
| 38 | "Manufacturer info" blocks | REPLACE with the legal block (origin, importer, BIS/WPC where relevant) | SF-03 | P0 | Block present on every PDP; content from API only |
| 39 | Q&A section | REMOVE (Growth LUX-068) | none | P0 | No Q&A markup |
| 40 | Reviews list, "Submit a Review (Local Preview)", star summary | REMOVE (Growth LUX-068); never seed fake reviews (rule 9) | none | P0 | No `aggregateRating` in JSON-LD; no star component on PDP |
| 41 | Related and similar products | MIGRATE: SF-04 in `ProductCarousel` | SF-04 | P1 | Rail hidden when empty |
| 42 | `ProductComparison.tsx` | DEFER (file stays, route not wired) | — | P2 | Not reachable from any page |
| 43 | "Add to bag" and "Buy Now" (`ProductDetail.tsx` line 322) | MIGRATE: `AddToCart` for stocked; "Request this item" for import; "Buy now" removed (it skipped the quote logic) `[Proposal]` | SF-11, SF-15 | P0 | Import variants never show "Add to bag" |

## D.5 Cart, checkout, orders

| # | Existing | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 44 | `StoreContext` cart in `localStorage` (default cart seeded) | REPLACE with server cart (`cart_id` HttpOnly cookie). Seeded demo cart removed | SF-10..13 | P0 | Clearing browser storage does not lose the cart; no seeded items |
| 45 | `shippingFee` rule (₹0 if subtotal ≥ 999 else ₹79) | REMOVE; shipping from SF-09/SF-18 only | SF-09, SF-18 | P0 | grep for `999` and `79` shipping constants returns nothing in `src/` |
| 46 | `CartPage.tsx` | MIGRATE: two groups (stocked, import); price-change notices | SF-10 | P0 | `CartRepriceTest` (REQ-17) passes in e2e |
| 47 | `CheckoutPage.tsx` address form | MIGRATE with RHF + Zod; GSTIN field; contact fields | SF-18, SF-19 | P0 | Server field errors map to inputs; pincode validity checked |
| 48 | Payment radios UPI / card / netbanking | REPLACE with `PaymentStep` (hosted Razorpay) | SF-20, SF-21 | P0 | No custom card input exists (PCI scope stays minimal); test mode e2e passes |
| 49 | "Preview Mode" banner, `placeSimulatedOrder`, `isFrontendSimulation` | REMOVE | SF-20 | P0 | No string "simulat" or "preview" in `src/` or the build |
| 50 | `OrderConfirmedPage.tsx` | MIGRATE to `/checkout/success/{orderNo}` | SF-24 | P0 | Needs lookup session; wrong order returns same response as unknown |
| 51 | Import line flow | NEW (no demo equivalent): `/request`, `/request/{requestNo}` | SF-15..17 | P0 | `ImportRequestFlowTest`, `QuoteExpiryTest` pass |
| 52 | Orders list and detail (`AccountPages.tsx`) | REPLACE with `/track` guest lookup | SF-22..27 | P0 | No `/orders` route; OTP rules pass `OtpRulesTest` |

## D.6 Account, info, misc

| # | Existing | Production | Backend dependency | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| 53 | `/login`, `/register`, `signInDemo` | REMOVE at Launch (Growth LUX-086) | SF-G2 later | P0 (removal) | No password field exists anywhere; test greps `type="password"` |
| 54 | `/account`, `/wishlist` | REMOVE at Launch | SF-G3 later | P0 (removal) | Routes return 404 |
| 55 | `InfoPages.tsx` (about, contact, help, privacy, terms) | MIGRATE: copy moves to CMS pages; `/help` removed (no help centre at Launch) or mapped to `/contact` `[Open]` | SF-31 | P0 | Legal pages approved by the lawyer (REQ-39) before launch |
| 56 | Bulk quote modal ("Submit Inquiry (Preview)") | REPLACE with `/contact` enquiry form | SF-29 | P1 | Turnstile; success message; stored server-side |
| 57 | Recently viewed list | Keep as cookie-local rail on home and PDP | none | P2 | Never sent to the server without consent |
| 58 | `mocks/products.ts`, `MockProductRepository`, images | REMOVE | none | P0 | No import of `mocks/` in the build; `public/images` demo photos deleted |
| 59 | `FALLBACK_PRODUCT_IMAGE` | REPLACE with a neutral placeholder from `@lux/ui` | none | P1 | Placeholder used only when the API has no image (which must not happen for published products, REQ-09) |
| 60 | Custom `Router.tsx`, `App.tsx`, catch-all `ClientApp` | REMOVE after all routes are ported | none | P0 | No `dynamic(..., { ssr:false })` in app routes; every public route renders HTML without JavaScript for crawlers |
| 61 | Currency switcher (old commit `e19fe62`) | Not built (INR only, C-10) | none | — | n/a |

## D.7 Migration order `[Proposal]`

Port in this order, each behind the same URL structure as the Plan, shipping only when its backend endpoint exists on staging. Until then the Next app can serve the route from a **contract mock** (WireMock or a Mock Service Worker handler built from `openapi.json`), never from `mocks/products.ts`.

1. Shell: `layout.tsx`, `(shop)/layout.tsx`, `proxy.ts`, fonts, tokens, header/footer (rows 1–16).
2. Read-only catalogue: category, PDP, search, device hub, home (rows 17–43). Requires SF-01..08, SF-30..32.
3. Cart and availability (rows 44–46). Requires SF-09..13.
4. Request and checkout (rows 47–51). Requires SF-15..21 and Razorpay test mode.
5. Lookup and privacy (row 52 plus `/privacy-request`). Requires SF-22..28.
6. Remove the demo island and mocks (rows 53–60) in one commit, and run the "demo strings" grep gate.
7. Admin screens, in the Phase 7 order of section 13.

---

# 7. Part E: Integration specifications (frontend side of every API call)

Each row describes what the **storefront** does with an endpoint. Server-side behaviour (rate limits, authorisation, persistence) is in the backend blueprint, section H. Request and response shapes are the shared examples **EX-nn** (appendix at the end of this section, also printed in the backend blueprint). All calls use `@lux/api-client`.

**Shared rules for every call.**
- Send `X-Request-Id` (ULID). Show the returned `requestId` on every error surface.
- Parse errors as RFC 9457 `ApiProblem`. Never print `detail` for status ≥ 500.
- Browser timeouts 8 s, server 5 s `[Assumption]`. Retries: GET only, one retry with 300 ms jitter on network error or 502/503/504. **Never retry a POST automatically** except by replaying the same `Idempotency-Key` when the user presses "Try again" on a pending action.
- Treat `429` as "slow down": honour `Retry-After`, disable the control, show the countdown.
- Loading state: skeleton for page data, spinner-in-button for actions with `aria-busy`, never a blocking full-page spinner.

## E.1 Read endpoints (Server Components)

| ID | Call | Params | Response (example) | Errors the UI handles | Auth | Validation | Loading / failure behaviour | Caching | Idempotency |
|---|---|---|---|---|---|---|---|---|---|
| SF-01 | `GET /menu` | none | EX-01 | 5xx → render the static fallback nav (home, search, track) and log; never block the page | Public | n/a | Fetched in `(shop)/layout`; `Suspense` around the menu only | `'use cache'`, tag `menu`, 5 min | n/a |
| SF-02 | `GET /categories/{path}` | `path` segments (1–3) | category details, `facets[]`, `seoText`, `breadcrumbs`, `indexable` | 404 → `notFound()`; 5xx → `error.tsx` | Public | `path` matches `^[a-z0-9-]+(/[a-z0-9-]+){0,2}$` before the call | Streams; listing grid inside its own Suspense | tag `category:{id}`, 15 m / 1 d | n/a |
| SF-03 | `GET /products/{id}` | `id` (integer parsed from `slug-id`) | EX-02 | 404 → `notFound()`; 410 `PRODUCT_RETIRED` → retired page (or follow 301); id/slug mismatch → permanent redirect to `canonicalPath` | Public | `id` positive integer | RSC fetch; `Suspense` around related rail; buy-box islands hydrate after | tag `product:{id}`, 1 h / 1 d | n/a |
| SF-04 | `GET /products/{id}/related` | none | `{items: ProductCard[]}` | any failure → hide the rail silently (non-critical) | Public | n/a | Own Suspense | short (60 s) | n/a |
| SF-05 | `GET /search` | `q`, `category`, `device`, `brand`, `colour`, `priceMin`, `priceMax`, `fulfilment`, `sort`, `page` (allow-listed only) | EX-03 | 422 on bad param → ignore the param and show the page without it plus a notice; empty → `EmptyState` | Public | Zod parses `searchParams`, drops unknown keys, clamps `page` to `[1, ceil(maxTotalHits/pageSize)]` | Per request for `/search`; category pages cache the shell and stream the grid | `/search` no-store at page level, API response cached 30–60 s by CDN; category listing `cacheTag('category:{id}')` | n/a |
| SF-06 | `GET /search/suggest` | `q` (≥ 2 chars) | `{products[], categories[], devices[]}` | failure → close the panel quietly | Public | `q` trimmed, ≤ 80 chars | Debounce 150 ms, abort the previous request with `AbortController` | 30 s HTTP cache | n/a |
| SF-07 / SF-08 | `GET /devices`, `/devices/{brand}/{model}` | `brand`, `model` slugs | device hub data | 404 → `notFound()` | Public | slug pattern | RSC | tag `device:{id}` | n/a |
| SF-30..32 | `GET /content/home`, `/content/pages/{slug}`, `/content/guides/{slug}` | `slug` | blocks / sanitised HTML / metadata | 404 → `notFound()` | Public | slug pattern | RSC | tag `home` / `content:{slug}`, 1 d / 7 d | n/a |
| SF-33 | `GET /health` | none | `{status:"UP"}` | used only by monitoring, not the UI | Public | n/a | n/a | none | n/a |
| P-SEO-1 | `GET /seo/sitemaps/{file}` | `file` | entries with `loc`, `lastModified` | 404 → 404 | Public | `file` matches `^[a-z0-9-]+\.xml$` | Route handler streams XML | revalidate hourly | n/a |

## E.2 Cart and availability (browser islands)

| ID | Call | Request | Response | Errors | Auth | Validation (Zod) | Loading / failure | Caching | Idempotency |
|---|---|---|---|---|---|---|---|---|---|
| SF-09 | `POST /availability/check` | EX-04 `{pincode, lines[]}` | EX-04 | 422 `PINCODE_INVALID`; `serviceable:false` → "We cannot deliver to this pincode yet" | Public | `pincode` 6 digits | Spinner in the field; keep the previous ETA visible until the new one arrives | none | Safe (no state), no key |
| SF-10 | `GET /cart` | cookie | EX-05 | `change` entries → inline notices | Guest cookie | n/a | Skeleton lines; stale data kept while refetching | TanStack Query key `["cart"]`, `staleTime` 30 s; server `private, no-store` | n/a |
| SF-11 | `POST /cart/items` | `{variantId, qty}` | updated cart | 409 `CART_ITEM_UNAVAILABLE` → message and disable button; 422 qty out of range | Guest cookie | `qty` integer 1..`maxQty` | Optimistic count bump, rollback on error; button `aria-busy` | invalidate `["cart"]` | Server de-duplicates by `(cartId, variantId)`; client key not required for add |
| SF-12 | `PATCH /cart/items/{id}` | `{qty}` | updated cart | same as add | Guest cookie | as above | Debounce 400 ms on stepper | invalidate `["cart"]` | n/a |
| SF-13 | `DELETE /cart/items/{id}` | none | updated cart | 404 treated as success | Guest cookie | n/a | Optimistic remove with Undo toast (5 s) `[Proposal]` | invalidate | n/a |

## E.3 Import request, quote and payment (browser islands)

| ID | Call | Request | Response | Errors | Auth | Validation | Loading / failure | Caching | Idempotency |
|---|---|---|---|---|---|---|---|---|---|
| SF-15 | `POST /import-requests` | EX-06 | EX-06 | 422 field errors; 429; 503 → "We could not take your request just now. Try again" (no data lost: form state kept) | Guest + Turnstile | mobile or email required; pincode; consent boolean true | Submit disabled while pending; `aria-live` status | none | **Required.** Key generated when the form mounts and kept until success. Same key replays the original 201 |
| SF-16 | `GET /import-requests/{requestNo}` | cookie (lookup session) | EX-07 | 401/403 `LOOKUP_SESSION_REQUIRED` → show `OtpLookup`; 404 identical to 403 (no enumeration) | Lookup session | `requestNo` pattern | Poll every 15 s while `REQUESTED` or `REVIEW` (stop after 10 min, then "We will message you") `[Proposal]`; no polling when `QUOTED` | `private, no-store` | n/a |
| SF-17 | `POST /import-requests/{requestNo}/accept` | `{}` | EX-08 | 409 `QUOTE_EXPIRED`, `QUOTE_CHANGED†` → show new-quote path; 422 | Lookup session | none | Disable the button; if the quote `validUntil` passes while the page is open, disable and show expired state locally too | none | **Required.** One key per click intent; replay on retry |
| SF-18 | `POST /checkout/sessions` | `{}` | EX-09 | 409 `CART_ITEM_UNAVAILABLE`, empty stocked cart → back to cart | Guest cookie | cart must have ≥ 1 stocked line | Skeleton summary | none | Server returns the open session for the same cart if one exists |
| SF-19 | `PATCH /checkout/sessions/{id}` | EX-09 contact, address, GSTIN | updated quote | 422 field errors; 410 `CHECKOUT_SESSION_EXPIRED†` → restart | Same guest session | Zod: mobile, email, address lines, state code, pincode, GSTIN regex | Save on blur of each section; show "Saving…" | none | Idempotent by nature (PATCH) |
| SF-20 | `POST /checkout/sessions/{id}/place-order` | `{}` | EX-09 order + payment params | 409 `PRICE_CHANGED†` → show new total and ask to confirm; 422; 429 | Same guest session | all sections valid | Disable "Pay" while pending; keep key in `sessionStorage` per tab | none | **Required.** Same key → same response (REQ-19) |
| SF-21 | `POST /payments/razorpay/verify` | EX-09 | EX-09 | 400 `PAYMENT_SIGNATURE_INVALID†` → generic "We could not confirm your payment. If money was taken it will be matched automatically" | Same guest session | all three Razorpay fields present | After Razorpay `handler` callback; then redirect to success page which waits for `PAID` | none | Idempotent (same payment id gives the same answer) |

**Razorpay hosted checkout, step by step (frontend).**
1. On `/checkout` or `/request/{no}`, the user presses the pay button. The island calls SF-20 (or SF-17) and receives `razorpayOrderId`, `keyId`, `amount`.
2. The island loads `https://checkout.razorpay.com/v1/checkout.js` on demand (CSP allows only this script host, section F), creates `new Razorpay({ key: keyId, order_id, amount, handler, modal.ondismiss })`, and opens it.
3. `handler(response)` posts the three Razorpay fields to SF-21, then navigates to `/checkout/success/{orderNo}`.
4. `modal.ondismiss` re-enables the pay button and shows "Payment was not completed". The order stays `PENDING_PAYMENT` until its `expiresAt`.
5. The success page polls SF-24 (every 3 s for up to 30 s) until `state` is `PAID` or later. If still `PENDING_PAYMENT` after 30 s, it shows "We are confirming your payment. We will message you" because the webhook is the source of truth (Plan §19.2).
6. The storefront never sees or stores card data. No card form exists in the codebase.

## E.4 Lookup, privacy and contact (browser islands)

| ID | Call | Request | Response | Errors | Auth | Validation | Loading / failure | Caching | Idempotency |
|---|---|---|---|---|---|---|---|---|---|
| SF-22 | `POST /lookup/otp/send` | EX-10 | EX-10 (identical for known and unknown orders) | 429 `OTP_RATE_LIMITED†` with `Retry-After`; Turnstile failure 403 | Turnstile | reference pattern, contact is mobile or email | Resend timer 30 s; Turnstile widget appears after the 2nd send (the API tells the UI with `requiresTurnstile: true`) `[Proposal]` | none | Not idempotent by design (each send is counted) |
| SF-23 | `POST /lookup/otp/verify` | EX-10 | sets cookie | 422 `OTP_INVALID†` with `triesLeft`; 429 | none (rate-limited) | `code` 6 digits | Auto-submit on the 6th digit; paste support | none | n/a |
| SF-24 | `GET /lookup/orders/{orderNo}` | cookie | EX-10 | 401/403/404 all render the same "Verify to continue" state | Lookup session | `orderNo` pattern | Skeleton timeline | `private, no-store` | n/a |
| SF-25 | `POST /lookup/orders/{orderNo}/cancel` | `{reason}` | updated order | 409 not cancellable → message | Lookup session | reason ≤ 200 chars | Confirm dialog first | none | Idempotency-Key recommended `[Proposal]` |
| SF-26 | `POST /lookup/orders/{orderNo}/returns` (+ P-RET-1 uploads) | `{lines[], reason, photos[objectKey]}` | return request | 422 | Lookup session | photos ≤ 4, JPEG/PNG/WebP ≤ 5 MB `[Assumption]`, checked client-side then re-checked by the API | Direct `PUT` to the pre-signed URL with progress; the API request is sent only after uploads succeed | none | **Required** `[Proposal]` |
| SF-27 | `GET /lookup/orders/{orderNo}/invoices/{invoiceNo}` | cookie | 302 to a short-lived signed PDF | 404 | Lookup session | n/a | Opens in a new tab; link is not cached | `no-store` | n/a |
| SF-28 | `POST /privacy-requests` | `{type: ACCESS|ERASURE, reference, contact}` after OTP | `{requestNo, dueBy}` | 422, 429 | Turnstile + fresh OTP | as above | Shows the statutory due date from the API | none | **Required** |
| SF-29 | `POST /contact` | `{name, email, mobile?, topic, message}` | `{received: true}` | 422, 429 | Turnstile | message ≤ 2,000 chars | Success replaces the form | none | Key recommended |

## E.5 Backend → storefront: revalidation route

| Item | Specification |
|---|---|
| Route | `POST /api/revalidate` in `app/api/revalidate/route.ts` (**NEW**) |
| Headers | `X-Lux-Timestamp` (Unix seconds), `X-Lux-Signature` (hex HMAC-SHA256 over `timestamp + "." + rawBody` with `REVALIDATE_HMAC_SECRET`) |
| Body | `{ "tags": [ { "tag": "product:18342", "profile": "expire0" }, { "tag": "home", "profile": "max" } ] }` up to 500 entries (`[Proposal]` shape; Plan says batched tags without the profile field, see X-22) |
| Checks | 1) read the raw body once; 2) reject if the timestamp is older than 5 minutes or more than 60 s in the future; 3) compare signatures with a timing-safe comparison; 4) validate every tag against `^(product\|category\|device\|content):[A-Za-z0-9_-]{1,100}$` or `home` or `menu` (tag length limit 256 characters is a Next rule); 5) map `expire0` → `{ expire: 0 }` and `max` → `"max"`; 6) call `revalidateTag` for each |
| Responses | `204` on success; `401` bad signature or stale timestamp (no detail); `400` malformed body |
| Replay | The same signed batch can be replayed within 5 minutes; invalidation is idempotent, so replay is harmless |
| Failure | The backend retries with backoff and alerts if the storefront returns 5xx for 5 minutes (REQ-12 monitoring) |
| Never | No secrets in logs; no tag arbitrary strings; not callable without the secret; not reachable on the admin host |

## E.6 Images

The API returns signed imgproxy URLs (`https://img.luxtronics.in/<signature>/rs:fit:<w>:<h>/plain/<key>`). The storefront:
- uses `srcset` widths from `{96, 240, 400, 800, 1200, 1600}` by substituting the **width segment** only if the API provides a `urlTemplate` with a signature per width; otherwise it uses the pre-signed URLs array the API returns (`sizes[]`). The signature covers the path, so the storefront cannot invent widths. `[Open]`: which of the two the backend provides is a contract decision (backend §H).
- never holds `IMGPROXY_KEY`/`IMGPROXY_SALT`.
- `next.config.ts` `images.remotePatterns` allows only `img.luxtronics.in`. `dangerouslyAllowSVG` is removed.

## E.7 Staff console integration (admin host only)

| Concern | Specification |
|---|---|
| Authentication | Cloudflare Access at the edge (team domain, audience in `CF_ACCESS_*`), then the staff cookie issued by the API after TOTP. Cookie `SameSite=Strict`, `Path=/admin/api`, host-only on the API host, 8 h absolute and 30 min idle (Plan §20.2) |
| API | `/admin/api/v1/*`, CORS allows only the admin origin. UI calls go browser → API with `credentials: "include"`. Server Components in `(admin)` may call the API server-side only by forwarding the staff cookie |
| Permission model | `GET /admin/api/v1/me` returns role and permission strings. The UI hides what a role cannot do, but **the API decides** (REQ-32 `RoleMatrixTest`) |
| Tables | TanStack Table with server-side pagination (cursor), sorting and filters sent to the API (no client-side filtering of large sets) |
| Writes | Each mutating call carries an `Idempotency-Key`, is audited by the API (REQ-45 `AuditLogTest`), and shows the audit reference in the success toast |
| Danger actions | Refund approve, rule approve, bulk unpublish: two-step confirm with the typed word, and a second approver where the Plan requires it (publish rules, LUX-035) |
| Supplier list | Copyable table; "Record Sunsky order number" form; duplicate warning; **no submit control** (REQ-28) |
| Host rule | `proxy.ts` returns 404 for `/admin/**` on every other host and for non-admin paths on the admin host. Tested by `AdminHostOnlyTest` in Playwright using the `Host` header |

## E.8 Appendix: contract examples

The shared examples (EX-00 … EX-11) are printed after the shared canon in section 10 of this document.

---

# 8. Part F: Security and SEO

## F.1 Security controls (frontend responsibility)

Baseline is OWASP ASVS L2 for authentication, checkout, payment links, OTP lookup and the admin host (LUX-059, REQ-35). Plan §20.3 is the source for headers and cookies. `[Decision]` unless marked.

| Threat | Control in the frontend | Where | Test |
|---|---|---|---|
| Secret leakage | Only `NEXT_PUBLIC_*` identifiers reach the browser. `SUNSKY_*`, `REVALIDATE_HMAC_SECRET`, `API_BASE_URL`, `CF_ACCESS_*` are server-only. CI fails if `SUNSKY_` appears under `apps/` or `packages/` or in any `NEXT_PUBLIC_` name. gitleaks in pre-commit and CI | `.github/workflows`, `.gitleaks.toml` (**EXISTS**) | REQ-01 CI scan; unit test that `process.env` keys exposed to the client match an allow-list |
| Direct supplier access | The storefront has no Sunsky client, no Sunsky URL, no supplier field in any type (`supplierProductId`, `supplierPriceUsd`, `isFrontendSimulation` are deleted from `types/`). API responses never carry raw supplier payloads | `types/` removal, API contract | Playwright network assertion: no request to a host other than the allow-list (own origin, API, image host, Razorpay, Turnstile, GA after consent) |
| XSS (stored) | The backend sanitises `descriptionHtml` (OWASP sanitiser). The storefront renders it through an allow-list (`p, ul, ol, li, strong, em, br, table, thead, tbody, tr, th, td`; no attributes except `colspan`/`rowspan`) before `dangerouslySetInnerHTML`. CMS HTML gets the same treatment. JSON-LD is serialised with `<` escaped to `<` (as the bundled Next JSON-LD guide shows) | `components/content/*`, `components/seo/JsonLd.tsx` | Unit: sanitiser strips `<script>`, `onerror`, `javascript:` URLs; e2e: a seeded malicious description renders inert |
| XSS (reflected) | No `dangerouslySetInnerHTML` on query strings. Search term is rendered as text. `searchParams` are parsed by Zod and unknown keys dropped | pages | Unit and e2e with `"><img src=x onerror=...>` |
| CSP | See F.2 (conflict X-23). `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`; `script-src` includes only `self`, `checkout.razorpay.com`, Cloudflare Turnstile, GA after consent; `frame-src` includes Razorpay; `img-src` includes the image host; `connect-src` includes the API host | `next.config.ts` headers and `proxy.ts` | CSP report-only in staging for two weeks before enforcement `[Proposal]`; ZAP |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | headers | ZAP |
| Other headers | `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; restrictive `Permissions-Policy`; HSTS from Cloudflare | `next.config.ts` | header test in Playwright |
| CSRF | Cookies are `SameSite=Lax` for guest cart and lookup session; state-changing calls carry a CSRF header issued by the API (Plan §26.1); the staff cookie is `SameSite=Strict` | API client adds `X-CSRF-Token` read from a non-HttpOnly companion cookie or response header `[Open]` (mechanism is a backend decision) | e2e: POST without token → 403 |
| Bot abuse | Cloudflare Turnstile on SF-15, SF-22 (after 2nd send), SF-28, SF-29; WAF at the edge | islands | e2e with Turnstile test keys |
| OTP enumeration | Same response and same timing class for known and unknown orders; the UI shows one message | `OtpLookup` | `OrderLookupIdorTest` (REQ-24) |
| IDOR | The UI never constructs another customer's identifiers; it only uses `orderNo` from the URL the user typed plus the lookup session. The API enforces ownership. The UI treats 401, 403 and 404 identically | `/track`, `/request/*` | e2e with two sessions |
| Open redirect | The only redirects are to same-origin canonical paths or to the success page; `returnTo` parameters are not supported | `proxy.ts`, pages | unit |
| Admin exposure | `(admin)` answers only on `ADMIN_HOST`; `www` returns 404 for `/admin`; admin pages are `noindex`, `Cache-Control: private, no-store`, with a stricter CSP and no third-party scripts (Plan §25.3 comment); no admin route exists on public hosts (rule 14) | `proxy.ts`, `(admin)/layout.tsx` | REQ-45 `AdminHostOnlyTest` |
| PII in the browser | Names, mobiles, emails, addresses are never written to `localStorage`, never logged, never sent to analytics. Sentry `beforeSend` scrubs request bodies, cookies and form fields. Guest cart cookie holds an opaque id only | `lib/analytics`, Sentry config | unit on the scrubber; grep gate for `localStorage.setItem` outside allow-listed keys (`lux_pin`, `lux_device`, `lux_consent` are cookies, not storage) |
| Payment data | No card data ever touches our DOM or servers: Razorpay hosted checkout only (PCI SAQ A-style scope) `[Assumption]` (confirm with the Razorpay integration mode in LUX-047) | `PaymentStep` | e2e: no `input[autocomplete^="cc-"]` in our DOM |
| Third-party scripts | Loaded after consent where required (GA4, Meta). Razorpay script loaded on demand. No tag manager at Launch. Each script host appears in the CSP and nowhere else | `lib/analytics` | CSP test and consent e2e |
| Supply chain | `pnpm` with a committed lockfile (`pnpm-lock.yaml`), `pnpm audit` and Dependabot in CI, no `postinstall` scripts from unvetted packages (`pnpm` default), pinned Node (`.node-version`), packages `@lux/*` are workspace-only. `package-lock.json` is deleted (X-14) | CI | CI job |
| Revalidation endpoint | HMAC, timestamp window, tag allow-list (E.5) | `app/api/revalidate` | unit and replay tests |
| Source maps | Uploaded to Sentry at build with `SENTRY_AUTH_TOKEN`; not served publicly | build | CI check |
| Error disclosure | `error.tsx` shows request id and a generic message; no stack, no SQL, no supplier text (AGENTS.md "Do not expose internal errors") | boundaries | e2e with a forced 500 |

## F.2 Content Security Policy strategy (conflict X-23, needs a decision)

**The tension (verified in the bundled Next docs).** Plan §20.3 asks for a CSP with nonces. A nonce is created per request and applied during server rendering, so **every page that carries a nonce must be dynamically rendered**: static optimisation and ISR are disabled, CDN caching is lost, and Partial Prerendering is incompatible. Plan §27.1 depends on exactly those cached pages for home, category, product and device pages, and `next.config.ts` already sets `cacheComponents: true` and `partialPrefetching: true`.

**Proposal (default until the Tech lead and Owner decide):**

| Route family | CSP delivery | `script-src` | Why |
|---|---|---|---|
| `(admin)` | Nonce, set in `proxy.ts` | `'self' 'nonce-…' 'strict-dynamic'`, no third parties | Per-request pages anyway; strictest policy where the most privileged users work |
| `(checkout)`, `/track`, `/privacy-request`, `/search` | Nonce, set in `proxy.ts` | `'self' 'nonce-…' 'strict-dynamic'` plus `https://checkout.razorpay.com`, Turnstile host | Per-request pages anyway; handle money and OTPs |
| Cached families `(shop)` (home, `/c`, `/p`, `/d`, guides) and `(info)` | Static header from `next.config.ts` `headers()`, **no nonce** | `'self' 'unsafe-inline'` + named hosts (GA after consent) | Preserves caching and PPR; no user-generated HTML exists at Launch (no reviews or Q&A), content is sanitised twice, JSON-LD is escaped |

**Compensating controls for the cached families:** double sanitisation (F.1), no user input rendered, `Trusted Types` in report-only mode `[Proposal]`, a tight `connect-src`/`img-src`/`frame-src`, and a ZAP and manual XSS pass in LUX-059.

**Alternative to evaluate in LUX-059:** Next's experimental Subresource Integrity (hash-based CSP) keeps static generation while allowing a strict `script-src` without `'unsafe-inline'`. It is marked experimental in the docs, so it is not the default.

Whichever option is chosen needs an ADR (Plan rule: no silent change of a decision). The storefront blueprint does **not** pick; it designs both and defaults to the table above.

## F.3 Cookies

| Cookie | Set by | Attributes | Content | Lifetime |
|---|---|---|---|---|
| `cart_id` | API | `HttpOnly; Secure; SameSite=Lax; Domain=.luxtronics.in` `[Assumption]` | opaque id | 30 days `[Assumption]` |
| lookup session (name `[Open]`) | API after OTP verify | `HttpOnly; Secure; SameSite=Lax` | order-bound session | 30 min |
| `lux_pin` | Storefront | `Secure; SameSite=Lax`, not HttpOnly | 6-digit pincode | 1 year |
| `lux_device` | Storefront | as above | device id | 1 year |
| `lux_consent` | Storefront | as above | consent categories | 6 months `[Assumption]` |
| staff session | API on admin host | `HttpOnly; Secure; SameSite=Strict; Path=/admin/api` | staff session id | per policy |

## F.4 SEO architecture `[Decision: Plan §17]`

| Topic | Rule |
|---|---|
| Indexability | The API decides (`indexable` flag): product quality score ≥ 60 and ≥ 3 images; category ≥ 12 published products; device hub ≥ 12; single-facet pages `noindex,follow`; multi-select, sort, price params blocked in `robots.txt`; `/search`, cart, checkout, request, track, admin are `noindex` and blocked. Discoverability, purchasability and indexability are independent (AGENTS.md) |
| Canonical | Self-canonical for indexable pages; facets canonicalise to the unfaceted URL; variants canonicalise to the product unless a variant has distinct indexable content |
| Metadata | `generateMetadata` per route builds `title`, `description`, canonical, Open Graph, robots from API fields. `title.template` set in the root layout. No keyword-stuffed titles; the title cleaner is a backend concern (Plan §11.5) |
| Structured data | `Organization` and `WebSite` on home; `BreadcrumbList` on category, device, PDP; `ProductGroup`/`Product` + `Offer` on PDP; **no** `AggregateRating` or `Review` (rule 9); `FAQPage` only if real FAQ content exists |
| Sitemaps | `sitemap_index.xml` plus segmented `sitemaps/[file]`, regenerated hourly from P-SEO-1, only indexable URLs (REQ-13). Next supports multiple sitemaps through `generateSitemaps` `[Confirmed in bundled docs]`; the route-handler form is used because the files are produced from backend data |
| Redirects and gone | Retired product: 410, or 301 to a successor; changed slug: 301 to canonical; old-site URLs: the redirect map from LUX-064, tested 100% (REQ-13). Redirect data comes from the backend (P-SEO-1) |
| Performance as SEO | Core Web Vitals budgets (A.13) |
| Images | Descriptive `alt` from the API; width/height always set; image sitemap is Growth |
| Internationalisation | `hreflang` is Growth (LUX-073) |
| Merchant feed | Growth (LUX-088); backend produces it |
| Analytics and consent | Consent Mode v2 default denied; GA4 and Meta load after consent; server-side purchase events are a backend job (Plan §29) |

---

# 9. Part G: Testing strategy

Principle: tests are written first for money, tax, signing, publishing and permissions (rule 5). For the storefront the test priority is: **no invented data**, **idempotent mutations**, **admin host rule**, **accessibility**, **visual fidelity to the existing design**. Test names follow the REQ table (rule 15). **No test has been run for this blueprint; nothing here claims a pass.**

## G.1 Layers

| Layer | Tool | What it covers | Where |
|---|---|---|---|
| Static | ESLint (`@lux/config`), `tsc --noEmit` after `next typegen` (**EXISTS** script `typecheck`), custom grep gates (G.4) | Types from generated `schema.d.ts`; forbidden strings and imports | CI `ci-frontend` (**EXISTS**) |
| Unit | Vitest | Zod schemas, `lib/api/problem.ts`, HMAC verification, tag validation, sanitiser, `money.display`, cookie helpers, URL-state parsers, ETA formatting | `packages/utils`, `apps/storefront/src/**/*.test.ts` |
| Component | Vitest + Testing Library | `VariantPicker`, `AddToCart`, `PincodeCheck`, `OtpForm`, `QuoteCard`, `PaymentStep` (Razorpay mocked), `ProblemNotice`, `FacetPanel` URL writes | alongside components |
| Integration (frontend + contract) | Vitest with **MSW** handlers generated from `openapi.json` | Server Components' data loading against contract mocks; error mapping (409, 410, 422, 429) | `apps/storefront/src/**/*.int.test.ts` |
| Contract | `openapi-typescript` regeneration check in CI; Schemathesis or Dredd against staging `[Open]` | `schema.d.ts` in git equals generated output; breaking changes detected | CI job `gen:api` then `git diff --exit-code` |
| E2E | Playwright (config **EXISTS** in `e2e/`) | Journeys in G.2 against a stack with WireMock for Sunsky and Razorpay test mode | `e2e/storefront`, `e2e/admin` |
| Accessibility | `@axe-core/playwright`, plus manual keyboard and screen-reader passes | PDP, listing, cart, request, checkout, track, admin login; zero serious/critical (REQ-11) | `e2e/a11y` |
| Visual regression | Playwright screenshots (`toHaveScreenshot`) with a fixed seeded dataset, three viewports | Preserves the design contract (section 1): header, home, listing, PDP (stocked and import), cart, checkout | `e2e/storefront/visual.spec.ts` |
| Performance | Lighthouse CI budgets (LCP, CLS, TBT, JS size) and Playwright route timings; k6 for the API is backend-owned | PDP JS ≤ 170 KB gzip; Core Web Vitals on a throttled mid-range Android profile | CI and LUX-040 |
| Security | ZAP baseline against staging, CSP report-only review, header test, secret scan | Headers, cookies, CSP, open redirects | LUX-059 |

## G.2 Playwright journeys (by REQ)

| Journey | Steps | REQ | Notes |
|---|---|---|---|
| Browse → PDP → add stocked item → cart → checkout (Razorpay test mode) → success | Uses seeded product; asserts ETA is a range; asserts totals equal API `display`; asserts the success page waits for `PAID` | REQ-11, REQ-19, REQ-20 | Razorpay test cards only |
| Double submit | Click Pay twice fast; one order exists | REQ-19 `PlaceOrderIdempotencyTest` (UI side) | Intercept and count POSTs |
| Import line request → OTP → quote → accept → pay | WireMock stands in for the backend's Sunsky; backend staging used | REQ-18 `ImportRequestFlowTest`, REQ-55 | Never calls real Sunsky |
| Expired quote | Fast-forward `validUntil`; accept returns `QUOTE_EXPIRED`; UI offers a new quote | REQ-18 `QuoteExpiryTest` | |
| Price changed in cart | Seed a price change; cart shows both prices | REQ-17 `CartRepriceTest` | |
| Search relevance spot-check | "iPhone 15" results never include "iPhone 16" items | REQ-10 | Backend owns the relevance set; UI asserts rendering |
| OTP rules | 4th send in 15 min shows the rate-limit message; wrong order number looks identical | REQ-24 `OtpRulesTest`, `OrderLookupIdorTest` | |
| Retired product | 410 page with related items | REQ-13 | |
| Admin host rule | Request `/admin` with `Host: www.…` → 404; with `Host: admin.…` → login | REQ-45 `AdminHostOnlyTest` | |
| Admin supplier list | Record an order number twice → duplicate warning; no submit-to-Sunsky control exists | REQ-27, REQ-28 | |
| Sunsky outage | Backend stub returns "quote unavailable"; request stays `REQUESTED`, no pay button | REQ-46 `SunskyOutageTest` (UI side) | |
| CMS edit revalidates | Edit a home block; page updates without a deploy | REQ-54 `CmsEditRevalidateTest` | |
| Consent | No GA request before consent | REQ-23 | |

## G.3 Visual-regression policy

- Baselines are captured from the **current prototype** on the migration branch **before** any component is migrated (a one-time "design lock" step in LUX-021), at 375, 768 and 1280 px, for: header, home, listing, PDP, cart, checkout, empty/error states. These screenshots are the design reference the Owner approves.
- After each page is ported, the same screenshots are compared. Intentional removals (discount badges, ratings, Q&A) are expected diffs; each requires an approval note in the PR. **Any other diff fails the build.**
- Thresholds: 0.1% pixel ratio per screenshot `[Assumption]`; animations disabled; fonts loaded; fixed clock and seed data.

## G.4 CI grep gates (cheap, high value)

| Gate | Fails the build if | Rule |
|---|---|---|
| No supplier secrets or hosts | `SUNSKY_`, `open.sunsky-online.com` appear under `apps/` or `packages/` | Rule 3, Plan App. C |
| No demo strings | `UI Preview`, `Frontend preview`, `Preview Mode`, `simulat`, `claimed`, `Deals of the Day`, `Only \d+ left`, `low_stock`, `stockQuantity` | Rule 9 |
| No fake social proof | `aggregateRating`, `reviewCount`, star components on PDP/cards | Rule 9 |
| No accounts at Launch | `type="password"`, routes `/login`, `/register`, `/account`, `/wishlist` | Rule 13 |
| No COD | `cash on delivery`, `COD` in UI strings | Rule 13 |
| No client-side money maths | `/ 100` or `toFixed(2)` near `amountPaise` | Plan §26.1 |
| No admin on public host | `(admin)` routes not matched by the public matcher; `proxy.ts` test | Rule 14 |
| No generated-file edits | `packages/api-client/src/schema.d.ts` changed without `openapi.json` change | Rule 7 |
| No custom card inputs | `autocomplete="cc-` | PCI scope |

## G.5 Test data

Synthetic only (rule 12): 2,000-product seed from the backend fixtures, synthetic customers (Indian-locale fakers), fake order numbers `LX…`/`RQ…`. No Sunsky response, bill or customer data in fixtures. WireMock stubs for the backend's Sunsky calls live in `backend/app/src/test/resources/wiremock/sunsky` (**EXISTS**, empty; sibling stub folders `msg91`, `razorpay`, `shiprocket` also exist) and `infra/docker` compose.


---

# 10. Shared architecture diagrams and contract examples

This section is identical in the backend blueprint (section 14).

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

# 11. Repository reality check and conflict register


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

# 12. Requirements traceability (frontend view)

Source: Plan §24.6 (REQ-01 … REQ-55, REQ-G1 … REQ-G9) and §32.3 tickets. The table lists only the REQ rows with a storefront or staff-console surface; the backend blueprint carries the full table. **Phase** follows the work-package mapping of Plan §32.1: LUX-031..035 → Phase 3, LUX-036..042 → Phase 4, LUX-033/034/045/080 → Phase 5, LUX-043/044/046..050/077/079 → Phase 6, LUX-051..066/082 → Phase 7 (the exact ticket-to-phase assignment inside a work package is `[Open]`). The Master Plan cross-reference column cites the Plan section that defines the behaviour.

| REQ | Feature | Module (data owner) | API | DB (tables) | Tests (names from the Plan) | Phase | Acceptance criteria (frontend side) | Plan ref |
|---|---|---|---|---|---|---|---|---|
| REQ-01 | No secret in the browser | shared | none | none | CI gitleaks; `SecretNeverLoggedTest` (backend); grep gate G.4 | 1 | `SUNSKY_*` absent from `apps/` and `packages/`; only allow-listed `NEXT_PUBLIC_*` | §20.4, App. C |
| REQ-09 | Every published product has an image | catalog.media | SF-03 | `media.asset`, `media.product_asset` | Data check (backend); e2e asserts every PDP in the seed renders an image | 4 | PDP and cards show API image; placeholder only if the API sends none | §16 |
| REQ-10 | Search quality and speed | catalog.search | SF-05, SF-06 | `search.document` | Benchmark T-08; `SearchRelevanceTest` (backend); e2e relevance spot-check | 4 | URL-driven search; "iPhone 15" never shows "iPhone 16"; suggest p95 within API budget | §15 |
| REQ-11 | Storefront pages pass budgets and axe; ETA is a range | catalog.catalog | SF-01..08, SF-09 | `catalog.*`, `inventory.eta_rule` | Playwright smoke; axe; `EtaRangeNeverSingleDateTest` | 4 | Lighthouse budgets met; zero serious/critical axe issues; ETA never a single date | §14, §24.2 |
| REQ-12 | Internal price change visible on the first PDP request 60 s after commit | pricing, catalog | SF-03; `POST /api/revalidate` | `pricing.variant_price` | LUX-040 revalidation test | 4 | `{ expire: 0 }` profile used for price tags (conflict X-22); test records the measured delay | §27.3 |
| REQ-13 | SEO and redirects | catalog.seo | P-SEO-1, SF-03 | `seo.redirect`, `seo.sitemap_segment` | structured-data test; redirect map test | 4, 7 | Sitemaps exclude `noindex`; JSON-LD validates; 410/301 behaviour; every old URL redirects as mapped | §17 |
| REQ-16 | ETA is always a range, seasonal closures stretch it | fulfillment.inventory | SF-09 | `inventory.eta_rule`, `inventory.pincode` | `EtaRangeTest` (backend) | 5 | UI shows two dates; "we will confirm in your quote" when null | §13.3 |
| REQ-17 | Guest cart | commerce.cart | SF-10..13 | `cart.cart`, `cart.cart_item` | `CartRepriceTest` | 6 | Changed prices shown clearly; unpublished products leave the cart | §13.0a |
| REQ-18 | Import request, quote and pay | commerce.checkout | SF-15..17 | `sales.import_request`, `sales.import_request_line`, `sales.quote` | `ImportRequestFlowTest`, `QuoteExpiryTest`, `QuoteToleranceTest` | 6 | No pay link for an expired/changed quote; one submit = one request; quote shows expiry and "nothing is charged until you pay" | §13.0, §13.0a |
| REQ-19 | Checkout idempotent, totals recomputed on the server | commerce.checkout | SF-18..20 | `checkout.session`, `sales.customer_order` | `PlaceOrderIdempotencyTest` | 6 | Double submit creates one order; UI shows server totals only | §19.2 |
| REQ-20 | Payments | commerce.payment | SF-21, WH-01 | `payment.payment`, `payment.webhook_inbox`, `payment.refund` | `RazorpayWebhookTest`, `ExpiredQuotePaymentRefundTest` | 6 | UI treats the webhook as truth; no card data in our DOM | §19.2 |
| REQ-21 | Tax and invoices | pricing.tax | SF-27 | `tax.invoice`, `tax.invoice_line`, `tax.credit_note` | `InvoiceNumberingTest` (backend) | 6, 7 | Invoice link works from `/track`; GSTIN captured at checkout | §19.5 |
| REQ-23 | Privacy and consent | customer.customer | SF-28 | `customer.consent`, `customer.data_request` | `DataRequestTimerTest` | 6 | Consent banner records choices; privacy request shows statutory due date | §20.5 |
| REQ-24 | OTP lookup | customer.customer | SF-22..24 | `customer.otp_challenge` | `OtpRulesTest`, `OrderLookupIdorTest` | 6 | Single-use code; 4th send in 15 min refused; same response for unknown order | §20.1 |
| REQ-27 | Manual supplier ordering console | fulfillment.fulfillment | AD-09 | `fulfillment.supplier_order`, `.supplier_order_line` | `SupplierListTest`, `DuplicateRecordGuardTest` | 7 | Daily list copyable; duplicate recording warns | §9.10 |
| REQ-28 | `createOrder` never called live | supplier, fulfillment | AD-09 (no submit endpoint at Launch) | none | `NoLiveCreateOrderTest` | 7 | The console has no submit-to-Sunsky control; CI grep gate | §9.10 |
| REQ-29 | Receiving, QC, labelling | fulfillment.fulfillment | AD-09 | `fulfillment.inbound_shipment`, `.receipt_line` | `ReceivingProcedureTest` | 7 | A unit cannot be packed without a label record (UI blocks and the API refuses) | §13.4a |
| REQ-31 | Returns and refunds | commerce.order, fulfillment | SF-26, AD-09, AD-10 | `sales.return_request`, `sales.return_line`, `payment.refund` | walkthrough | 7 | Customer return flow ends in refund and credit note; staff decision screen | §13.7 |
| REQ-32 | Order management and role matrix | commerce.order, ops.admin | AD-08 | `sales.*`, `admin.*` | mock operating day; `RoleMatrixTest` | 7 | Full mock day using only the admin | §18 |
| REQ-33 | Support and grievances | customer.notification | SF-29 | `customer.*`, `notification.*` | `GrievanceTimerTest` | 7 | Grievance page names the officer; timers run in backend | §21 |
| REQ-39 | Legal pages | catalog.content | SF-31 | `content.page` | approval record | 7 | Pages come from CMS and carry the lawyer-approved text | §21 |
| REQ-45 | Admin only on the admin host; every write audited | ops.admin | AD-01..14 | `admin.audit_log` | `AdminHostOnlyTest`, `AuditLogTest` | 1, 7 | `/admin` returns 404 on `www`; API enforces permissions | §20.2 |
| REQ-46 | Sunsky outage: store keeps serving | supplier, commerce | SF-15, SF-16 | `sales.import_request` | `SunskyOutageTest` | 6 | Request waits with no pay link; shopper told a quote will follow | §9.12 |
| REQ-54 | Home and info editing | catalog.content | SF-30, SF-31, AD-12 | `content.*` | `CmsEditRevalidateTest` | 4 | Editor change appears without a deploy | §14 |
| REQ-55 | Supplier price visibility | supplier, catalog | SF-03, SF-17 | `pricing.variant_price`, `supplier.price_quote` | `IndicativePriceLabelTest`, `PriceHashRepriceTest` | 4, 6 | Import line price labelled indicative; no one-minute promise for supplier-originated changes | §A, §13.0 |
| REQ-G1..G9 | Growth items (COD, `createOrder`, instant checkout, accounts, enrichment, feeds, WhatsApp, flag UI, Multi-AZ) | various | SF-G1..G4 | various | Plan §24.6 | 8 | **Not built at Launch.** The storefront reserves the routes and the i18n catalogue only | §A13 |

**New REQ rows this blueprint proposes** (rule 15: add a REQ row before adding a feature). Each is a storefront-only behaviour that has no row today. They need the Owner or tech lead to add them to §24.6 before implementation:

| Proposed | Behaviour | Test name |
|---|---|---|
| REQ-FE-1 | The Launch build contains none of the forbidden demo strings and routes (G.4 grep gate) | `DemoResiduePurgedTest` |
| REQ-FE-2 | Visual fidelity: migrated pages match the Owner-approved design baselines except approved removals | `VisualBaselineTest` |
| REQ-FE-3 | CSP is enforced with the strategy chosen in the X-23 ADR | `CspHeaderTest` |
| REQ-FE-4 | Revalidation route accepts only valid, fresh, signed batches and only allow-listed tags | `RevalidateRouteHmacTest` |
| REQ-FE-5 | Every public route renders meaningful HTML without JavaScript | `NoJsRenderTest` |

---

# 13. Implementation roadmap (frontend)

Follows the Plan's phases and gates (§32.1). Scope: Launch phases 0–7; Phase 8 is Growth and Scale and starts only when a trigger fires (§A13). **Do not start a Growth item while a Launch item is unfinished (AGENTS.md rule 13).** Effort numbers belong to the Plan's ticket table (§32.3a); this roadmap adds no new estimates.

| Phase | Frontend tasks | Files created or changed | Depends on | Output | Acceptance criteria | Tests | Gate |
|---|---|---|---|---|---|---|---|
| **0** Repository and decision baseline | (1) Commit the staged monorepo move (LUX-012) after checking `git status` and the foundation report; (2) delete `apps/storefront/package-lock.json`; (3) **design lock**: capture visual baselines of the prototype at 3 viewports; (4) record D-OWN-1..4 answers; (5) read bundled Next docs listed in A.5 and write a 1-page note of the Next 16 conventions used here | `apps/storefront/*`, `e2e/storefront/visual.spec.ts` (baseline only) | LUX-012 | A clean pnpm workspace; approved design baselines | `pnpm --filter storefront build` passes; baselines stored and Owner-acknowledged | none run yet | G0 |
| **1** Local platform foundation (LUX-021, LUX-022) | `proxy.ts` host rule; root layout with `next/font`; `(shop)`, `(checkout)`, `(info)`, `(admin)` layouts; `packages/api-client` generation wired to the backend's exported `openapi.json`; `packages/utils` schemas; `packages/ui` primitives; error/not-found/loading boundaries; CI gates G.4; Sentry config with scrubber; `.env.example` aligned to App. C | see B.2–B.8 | Backend skeleton and OpenAPI export (LUX-017) | The shell renders the **menu from the staging API** (Plan LUX-021); `/admin` is 404 on public hosts | `AdminHostOnlyTest`; lint, typecheck, unit tests green | Vitest, Playwright smoke | G1 (part) |
| **2–3** Connector, catalogue (backend-heavy) | Contract mocks (MSW or WireMock from `openapi.json`) for SF-01..08; build `ProductCard`, `ProductGrid`, `Breadcrumbs`, JSON-LD builders against mocks; admin shell screens for mirror and sync (LUX-029, LUX-030) | `components/*`, `lib/seo/*`, `(admin)/admin/mirror`, `sync` | Phase 1 | Components exist against a contract; admin mirror browser | Mirror search < 1 s (REQ-52) | component tests | G1 |
| **4** Images, search, storefront (LUX-036..042) | Port home, listing, PDP, device hub, search, guides, info pages (D.1–D.4); sitemaps; SEO metadata; revalidation route; Core Web Vitals work | `app/(shop)/**`, `app/(info)/**`, `app/api/revalidate`, `sitemaps` | SF-01..08, SF-30..32, P-SEO-1 | The client browses the staging catalogue; prototype island still present until step 6 of D.7 | REQ-10, REQ-11, REQ-12, REQ-13, REQ-54 | e2e, axe, Lighthouse, visual regression | G2 |
| **5** Price, availability, eligibility | `PincodeCheck` and ETA UI; price label rules (stocked vs indicative); legal block; compatibility badge | `components/product/pdp/*`, `hooks/useAvailability` | SF-09, pricing engine | Honest prices and ETAs | REQ-16, REQ-11 | `EtaRangeNeverSingleDateTest` (UI) | G3 |
| **6** Cart, request-to-order, payment (LUX-043..050, 077, 079) | Cart; request form and status; checkout; Razorpay step; OTP lookup; order success; privacy request; consent banner; contact form | `app/(checkout)/**`, `app/track`, `app/privacy-request`, `components/{cart,request,checkout,account}` | SF-10..29, WH-01 | Test requests and orders paid end to end in Razorpay test mode | REQ-17..20, 23, 24, 46, 55 | e2e journeys G.2 | G4 |
| **7** Operations, security, launch (LUX-051..066, 082) | Admin screens for requests, supplier list (record number), inventory, receiving, shipments, returns, refunds, fraud, reports, settings; CSP decision and enforcement; ZAP; SEO migration with the redirect map; remove the demo island and mocks; UAT | `app/(admin)/admin/**`, `next.config.ts` headers, `proxy.ts` | Backend admin APIs | A mock operating day done only in the admin | REQ-27..29, 31..33, 35, 39, 45, 48; D.7 step 6 grep gate passes | admin e2e, `RoleMatrixTest`, ZAP | G5 (first supplier order by a person), G6 (public launch) |
| **8** Growth and Scale | Accounts (LUX-086), reviews (LUX-068), recommendations (LUX-069), brand/collection pages (LUX-088), Hindi (LUX-073), COD UI (LUX-087), instant import checkout (LUX-085), alerts (LUX-089) | new routes reserved in the route map | G7 entry criteria | Per ticket | Per ticket | per ticket | G7 |

**Gate summary (Plan §32.1):** G0 P0 questions answered or defaulted, census and library spike delivered · G1 reproducible local stack, no credential in any repo, soak test and S-13/14/15 answered · G2 search benchmark T-08 and image plan T-17 · G3 freight table, duty and GST, compliance classes signed, landed-cost consignments reported · G4 payment test mode passed, checkout and request rules signed (C-37) · G5 first supplier order placed by a person on Sunsky's website · G6 public launch · G7 Growth entry criteria.

---

# 14. Final validation, open decisions and Owner approvals

## 14.1 What was checked, and how

| Check | Result |
|---|---|
| Both blueprints use the same API ids, paths, routes, module names and event names | The shared canon, shared diagrams, shared examples and the conflict register are printed from one source into both files. A script then compared the two assembled files: the sets of `SF-nn` (37, including SF-G1..G4), `WH-nn` (5), `AD-nn` (14), `EX-nn` (12) and `X-nn` (28) ids are identical, and the shared sections are identical apart from blank lines. The proposed `P-` ids (P-SEO-1 with its two calls P-SEO-1a and P-SEO-1b, P-RET-1, P-CFG-1, P-EDGE-1) are also identical |
| Ids cite real things | The script also checked that every `REQ-nn`, `LUX-nn` and `D-nn` cited in either file exists in the Plan's REQ table, ticket table and decision log, and that every `A.n`..`K.n` cross-reference points to a heading that exists |
| Mermaid | All Mermaid blocks in this file (10) were parsed with the Mermaid 12.4.1 parser under Node and jsdom: no syntax error. **They were not rendered**, so layout and legibility are unchecked |
| No supplier call from the storefront | Section A.1 rule 2, F.1, G.4 grep gate, and Diagram 1 show no edge from browser or storefront to Sunsky |
| No live `createOrder` | Section C.1.13 and E.7: no submit control; REQ-28; admin group AD-09 lists `batches/{id}/submit` as Growth and absent |
| Existing vs new files | Section B tables were written from `find` over `apps/storefront/src`, `backend/` and the package folders on the day of writing. Files under `apps/storefront/src/app/**/.gitkeep` are marked "EXISTS (empty)" |
| Design preservation | Section 1; tokens quoted from `globals.css`; no new colours, fonts or layouts proposed |
| Launch scope discipline | Growth items are listed and reserved, not specified; accounts, wishlist, reviews, COD are absent from the Launch build |
| Unsupported capabilities | No Sunsky capability is stated without a Plan evidence label. Where this blueprint depends on an Open item (S-34 price tracking, S-13 image quota, T-01 quote latency) it says so |
| Tests | **No test, build, lint or type-check of the application was run while writing this blueprint.** Nothing here claims a pass. The only checks run were the document checks in the rows above |

## 14.2 Unresolved decisions that affect the frontend

| Id | Decision | Default used | Needed by |
|---|---|---|---|
| X-23 | CSP strategy (nonce vs cache) | Split policy of F.2 | LUX-021 (headers) / LUX-059 |
| X-22 | Revalidation profile per tag | `{ expire: 0 }` for price/availability tags | LUX-040 |
| D-OWN-1..4 | Instrument Serif, third-party brand text, dark theme, currency display | Section 1.3 | Phase 0 |
| API cookie domain and CSRF mechanism | `.luxtronics.in`, header-based CSRF `[Assumption]` | Backend contract | LUX-017 / LUX-021 |
| Buyer's lookup session right after checkout | OTP like `/track` | Backend contract | LUX-043 / LUX-046 |
| Turnstile header name | `X-Turnstile-Token` | Backend contract | LUX-043 |
| Image URL contract (`sizes[]` vs template) | Pre-signed `sizes[]` | Backend contract | LUX-036 |
| P-SEO-1, P-RET-1, P-CFG-1 endpoints | Proposed in the canon | Backend contract | LUX-041, LUX-055 |
| `/help` route | Removed; use `/contact` | Owner | Phase 4 |
| Product quality "Trending" rails | Only with real hot-item data | Owner | Phase 4 |

## 14.3 Requirements that need the Owner's approval before build

1. **No change of visual identity** is proposed. The Owner should confirm the design-lock baselines of Phase 0 as the reference.
2. **Removal of demo features** listed in section 6 (accounts, wishlist, reviews, Q&A, deals, ratings, discounts, "Buy Now", simulated orders, third-party brand names). These removals follow AGENTS.md rules 9 and 13 but change what the prototype shows.
3. **CSP split policy** (F.2) or the alternative.
4. **Request-then-pay as the only import purchase path at Launch** (C-37, D-39). Instant checkout is Growth.
5. **No COD, no accounts, no password at Launch** (D-41).
6. **`/help` page and "Bulk orders" menu item** handling (D.1 row 3, D.6 row 55).
7. **Adding the five proposed REQ-FE rows** to Plan §24.6.

---

# 15. Deep-dive addendum: evidence closure, corrections and new conflicts

> **Nature of sections 15 to 24.** These sections were appended by an architecture deep-dive. They **add** to sections 1 to 14 and change none of them. No identifier, decision, number, contract, route or business rule above was removed or altered, and the design-preservation contract (section 1) is untouched. Where an earlier statement is factually wrong, the correction is in 15.3 and the original text stays. Nothing here was built, installed or executed against the application. Checks that were actually run are in 15.2 and nowhere else.

> Placeholders `T-NEW` and `LUX-NEW` mean "an id to be assigned when the row is added to Plan §24.7 or to the ticket list". They are not existing ids.

## 15.1 Reading coverage after the deep-dive

| Source | At first writing | After this deep-dive |
|---|---|---|
| Storefront source: all 37 TS/TSX files under `apps/storefront/src`, `next.config.ts`, `package.json`, `.env.example`, `globals.css`, `styles/theme.css`, `public/` listing | Read | Re-read; import graph computed by script (section 16) |
| Bundled Next 16 docs `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` (inside `apps/storefront/node_modules`) | Read for X-22/X-23 | Re-read for the CSP analysis (section 18) |
| Plan §18, §22, §23; `docs/v5/01`, `04`; parts of `v5/03`, `v5/07`, `upgrade/11`; the Sunsky audit sections named in the backend blueprint | Not read | Read (see backend section 19.1 for the exact list) |
| Plan §21, §28 to §31, §33 to §38; Handbook bodies; `docs/upgrade/05` and others | Not read | **Still not read.** Statements that depend on them are `[Open]` |

## 15.2 Checks actually run during the deep-dive

| Check | Result | Not proven |
|---|---|---|
| `npm view` for next 16.4.6, react 19.3.0, tailwindcss 4.3.3, framer-motion 14.14.0, lucide-react 1.83.0, eslint-config-next 16.4.6, openapi-fetch 0.17.0, openapi-typescript 7.13.0, @playwright/test 1.66.0, turbo 2.11.14, pnpm 12.29.0 | All exist on the registry. `typescript` latest is 7.0.2 while the repo uses `^5` | That they build or pass tests together |
| Import-graph script over the 37 storefront files | Section 16 table; counts of importers (for example `icons.tsx` 21, `types/product.ts` 20, `Router.tsx` 18, `StoreContext.tsx` 16, `utils/format.ts` 12, `productRepository.ts` 6) | Runtime behaviour |
| Read of the bundled CSP guide | Section 18 | That any option works with Next 16.4.6 + `cacheComponents` **in this app** (spike needed) |
| Mermaid 12.4.1 parse of this file's diagrams | Recorded in section 24 after the run | Visual rendering |

No `pnpm install`, `next build`, lint, typecheck, unit, e2e, Lighthouse or accessibility run was executed in the deep-dive. None is claimed.

## 15.3 Corrections (original text stays)

| # | Where | Earlier statement | Correction | Evidence |
|---|---|---|---|---|
| COR-F1 | A.2 "Current state", Data row | "`HttpProductRepository` stub calls `/api/products/...`" | Accurate, but the stub also calls `/api/products/batch`, `/{slug}/related|similar|bundle|compare`, `/api/categories`, `/api/brands`, `/api/deals`, `/api/hero-slides`, and its comment names Meilisearch. None of these is in Plan §26.2 (X-30) | `services/productRepository.ts` (READ) |
| COR-F2 | Section 5 and B.x (dependencies) | Does not say which declared dependencies are unused | `framer-motion` and `lucide-react` are declared and **never imported**; `next/image` and `next/link` are never imported; raw `<img>` is used in 9 files (X-33) | Import graph (RAN) |
| COR-F3 | Section 9 / CI | Describes the CI gates to come | Today only `ci-frontend.yml` runs, and it has **no test step**; no test runner is declared in `package.json` (X-34) | Workflow file (READ) |

## 15.4 New conflicts (continuing the register in section 11; same IDs as the backend blueprint)

| # | Topic | Resolution here | Status |
|---|---|---|---|
| X-29 | Valkey: Plan §23.3 item 4 says "Valkey holds hot read models"; D-06 and §22.2 say none before Scale | D-06 / §22.2. The storefront never talks to a cache server directly in any case: it uses Next's cache and Cloudflare | `[Decision]` |
| X-30 | `HttpProductRepository` endpoint set is off-contract | Plan §26.2 and D-07; stub removed | `[Confirmed]` |
| X-31 | `supplierPriceUsd`, `supplierProductId`, `mrpPrice`, `discountPercent` ship in the client bundle for all 14 mocks | Remove before any public deploy; the public DTO is an allow-list (CAI.4) | `[Confirmed]` finding |
| X-32 | 8 Unsplash hot-links in mocks | Remove; `images.remotePatterns` lists only our hosts | `[Confirmed]` |
| X-33 | Unused dependencies and unused Next primitives | Decide at LUX-038 | `[Open]` |
| X-34 | No CI test step | Section 21.4 | `[Confirmed]` gap |
| X-35 | Seeded demo cart and `Math.random` order ids | Removed; server generates numbers | `[Confirmed]` |
| X-36 | Library coordinate corrections (backend) | Not a frontend item; listed for parity | `[Open]` |
| X-37 | Handbook still unread | Treated as superseded (X-20) | `[Open]` |

---

# 16. Catalogue of existing storefront files

> Every file in `apps/storefront/src` (37 TS/TSX) plus configuration, styles and static assets. **Imported by** and **Local imports** come from the import-graph script, not from memory. "framework entry" means Next loads the file by convention. Verdict vocabulary: RETAIN / REFACTOR / REPLACE / REMOVE / DEFER. Status of every file in 16.1 is **EXISTS — IMPLEMENTED as a demo** (it runs in the client only and talks to no backend). Production behaviour for each replaced file is described in sections B, C and D.

## 16.1 Source files (generated from the import graph)

| Path (under `apps/storefront/src/`) | Lines | Exports | Local imports | Imported by | External imports | Verdict | Scope | Note |
|---|---|---|---|---|---|---|---|---|
| `App.tsx` | 101 | App [default] | `components/layout/Layout.tsx`, `components/ui/EmptyState.tsx`, `views/AccountPages.tsx`, `views/AuthPages.tsx`, `views/CartPage.tsx`, `views/CatalogPage.tsx`, `views/CheckoutPage.tsx`, `views/HomePage.tsx`, `views/InfoPages.tsx`, `views/OrderConfirmedPage.tsx`, `views/ProductDetailPage.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `types/product.ts` | `app/[[...slug]]/ClientApp.tsx` | — | **REMOVE** | L | Demo route table; last step of LUX-038..040 |
| `app/layout.tsx` | 34 | metadata, RootLayout [default] | — | framework entry | `next` | **REFACTOR** | L | Move fonts to next/font; real metadata; consent banner; remove "UI Preview" title |
| `app/[[...slug]]/ClientApp.tsx` | 11 | ClientApp | `App.tsx` | `app/[[...slug]]/page.tsx` | `next/dynamic` | **REMOVE** | L | Client-only island; removed after all routes are ported |
| `app/[[...slug]]/page.tsx` | 5 | Page [default] | `app/[[...slug]]/ClientApp.tsx` | framework entry | — | **REMOVE** | L | Catch-all demo page |
| `components/icons.tsx` | 348 | FeatherApple, FeatherArrowUpDown, FeatherBadgeCheck, FeatherBanknote, FeatherBattery, FeatherBatteryCharging …(+54) | — | `components/layout/Layout.tsx`, `components/layout/SiteFooter.tsx`, `components/layout/SiteHeader.tsx`, `components/product/ProductCard.tsx`, `components/product/ProductCarousel.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductDetail.tsx`, `components/product/ProductFilters.tsx`, `components/product/ProductGallery.tsx`, `components/product/ProductReviews.tsx`, `components/product/ProductSearch.tsx`, `components/ui/Breadcrumbs.tsx`, `components/ui/EmptyState.tsx`, `components/ui/ErrorState.tsx`, `views/AccountPages.tsx`, `views/AuthPages.tsx`, `views/CartPage.tsx`, `views/CatalogPage.tsx`, `views/CheckoutPage.tsx`, `views/HomePage.tsx`, `views/OrderConfirmedPage.tsx` | `react` | **RETAIN** | L | Feather-style icon set; 21 importers; becomes the icon source (lucide-react is unused, X-33) |
| `components/layout/Layout.tsx` | 480 | Layout | `components/icons.tsx`, `router/Router.tsx`, `services/productRepository.ts`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts`, `components/layout/SiteFooter.tsx`, `components/layout/SiteHeader.tsx` | `App.tsx` | `react` | **REFACTOR** | L | Split into BagDrawer, PincodeModal, Toast; wishlist drawer removed |
| `components/layout/SiteFooter.tsx` | 122 | SiteFooter | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx` | `components/layout/Layout.tsx` | — | **REFACTOR** | L | Remove preview text; real policy links |
| `components/layout/SiteHeader.tsx` | 304 | SiteHeader | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `components/product/ProductSearch.tsx` | `components/layout/Layout.tsx` | `react` | **REFACTOR** | L | Server shell + client islands; remove account/wishlist demo links |
| `components/product/ProductCard.tsx` | 174 | ProductCard | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts` | `components/product/ProductCarousel.tsx`, `components/product/ProductGrid.tsx` | `react` | **REFACTOR** | L | Server component; remove heart, fake discount, rating |
| `components/product/ProductCarousel.tsx` | 108 | ProductCarousel | `components/icons.tsx`, `router/Router.tsx`, `types/product.ts`, `components/product/ProductCard.tsx` | `components/product/ProductDetail.tsx`, `views/HomePage.tsx` | `react` | **REFACTOR** | L | Client island; keyboard and reduced-motion |
| `components/product/ProductComparison.tsx` | 217 | ProductComparison | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts` | `components/product/ProductDetail.tsx` | — | **DEFER** | G | Not Launch scope; keep off every route until a REQ row exists (AGENTS rule 15) |
| `components/product/ProductDetail.tsx` | 632 | ProductDetail | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts`, `components/ui/Breadcrumbs.tsx`, `components/product/ProductCarousel.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductGallery.tsx`, `components/product/ProductReviews.tsx` | `views/ProductDetailPage.tsx` | `react` | **REFACTOR** | L | Decompose per B.5; keep three-column layout |
| `components/product/ProductFilters.tsx` | 263 | FilterState, ProductFilters | `components/icons.tsx`, `types/product.ts`, `utils/format.ts` | `views/CatalogPage.tsx` | — | **REFACTOR** | L | Facets from API config; state in URL |
| `components/product/ProductGallery.tsx` | 127 | ProductGallery | `components/icons.tsx`, `types/product.ts`, `utils/format.ts` | `components/product/ProductDetail.tsx` | `react` | **REFACTOR** | L | Remote signed images; alt text; lazy lightbox |
| `components/product/ProductGrid.tsx` | 26 | ProductGrid | `types/product.ts`, `components/product/ProductCard.tsx` | `views/AccountPages.tsx`, `views/CatalogPage.tsx` | — | **RETAIN** | L | 27-line grid wrapper |
| `components/product/ProductReviews.tsx` | 295 | ProductReviews | `components/icons.tsx`, `state/StoreContext.tsx`, `types/product.ts` | `components/product/ProductDetail.tsx` | `react` | **REMOVE** | G | Reviews are Growth (LUX-068); local-preview submission |
| `components/product/ProductSearch.tsx` | 238 | ProductSearch | `components/icons.tsx`, `router/Router.tsx`, `services/productRepository.ts`, `types/product.ts`, `utils/format.ts` | `components/layout/SiteHeader.tsx` | `react` | **REFACTOR** | L | Call SF-06; combobox ARIA; abortable fetch |
| `components/ui/Breadcrumbs.tsx` | 47 | BreadcrumbItem, Breadcrumbs | `components/icons.tsx`, `router/Router.tsx` | `components/product/ProductDetail.tsx`, `views/AccountPages.tsx`, `views/CartPage.tsx`, `views/CheckoutPage.tsx`, `views/InfoPages.tsx` | `react` | **REFACTOR** | L | Emit BreadcrumbList JSON-LD |
| `components/ui/EmptyState.tsx` | 53 | EmptyState | `components/icons.tsx`, `router/Router.tsx` | `App.tsx`, `views/AccountPages.tsx`, `views/CartPage.tsx`, `views/CatalogPage.tsx`, `views/CheckoutPage.tsx`, `views/OrderConfirmedPage.tsx`, `views/ProductDetailPage.tsx` | `react` | **RETAIN** | L | 7 importers |
| `components/ui/ErrorState.tsx` | 40 | ErrorState | `components/icons.tsx` | `views/CatalogPage.tsx`, `views/HomePage.tsx`, `views/ProductDetailPage.tsx` | — | **RETAIN** | L | Map problem codes to copy |
| `components/ui/Skeleton.tsx` | 44 | ProductCardSkeleton, ProductGridSkeleton, ProductDetailSkeleton | — | `views/AccountPages.tsx`, `views/CatalogPage.tsx`, `views/HomePage.tsx`, `views/ProductDetailPage.tsx` | — | **RETAIN** | L | Loading states |
| `mocks/products.ts` | 882 | MOCK_CATEGORIES, MOCK_BRANDS, MOCK_HERO_SLIDES, MOCK_DEALS, MOCK_PRODUCTS | `types/product.ts` | `services/productRepository.ts`, `state/StoreContext.tsx` | — | **REMOVE** | — | Demo catalogue incl. supplierPriceUsd (X-31) and Unsplash links (X-32) |
| `router/Router.tsx` | 189 | RouterProvider, useLocation, useNavigate, useSearchParams, matchRoute, Link | — | `App.tsx`, `components/layout/Layout.tsx`, `components/layout/SiteFooter.tsx`, `components/layout/SiteHeader.tsx`, `components/product/ProductCard.tsx`, `components/product/ProductCarousel.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductDetail.tsx`, `components/product/ProductSearch.tsx`, `components/ui/Breadcrumbs.tsx`, `components/ui/EmptyState.tsx`, `views/AccountPages.tsx`, `views/AuthPages.tsx`, `views/CartPage.tsx`, `views/CatalogPage.tsx`, `views/CheckoutPage.tsx`, `views/HomePage.tsx`, `views/OrderConfirmedPage.tsx` | `react` | **REMOVE** | — | Replaced by the Next App Router |
| `services/productRepository.ts` | 348 | ProductRepository, HttpProductRepository, productRepository | `mocks/products.ts`, `types/product.ts` | `components/layout/Layout.tsx`, `components/product/ProductSearch.tsx`, `views/AccountPages.tsx`, `views/CatalogPage.tsx`, `views/HomePage.tsx`, `views/ProductDetailPage.tsx` | — | **REPLACE** | L | Replaced by typed client from @lux/api-client (HttpProductRepository is unused and off-contract, X-30) |
| `state/StoreContext.tsx` | 441 | StoreProvider, useStore | `mocks/products.ts`, `types/commerce.ts`, `types/product.ts` | `App.tsx`, `components/layout/Layout.tsx`, `components/layout/SiteFooter.tsx`, `components/layout/SiteHeader.tsx`, `components/product/ProductCard.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductDetail.tsx`, `components/product/ProductReviews.tsx`, `views/AccountPages.tsx`, `views/AuthPages.tsx`, `views/CartPage.tsx`, `views/CheckoutPage.tsx`, `views/HomePage.tsx`, `views/InfoPages.tsx`, `views/OrderConfirmedPage.tsx`, `views/ProductDetailPage.tsx` | `react` | **REMOVE** | — | Replaced by server cart and small UI context (A.8); seeded cart and fake order ids (X-35) |
| `types/commerce.ts` | 63 | CartItem, ShippingAddress, PaymentMethodType, OrderItem, OrderStatus, Order …(+1) | `types/product.ts` | `state/StoreContext.tsx`, `views/CheckoutPage.tsx` | — | **REMOVE** | — | Types come from @lux/api-client |
| `types/product.ts` | 183 | StockStatus, CategorySlug, ProductImage, ProductVariant, ProductSpecification, ProductQnA …(+12) | — | `App.tsx`, `components/layout/Layout.tsx`, `components/product/ProductCard.tsx`, `components/product/ProductCarousel.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductDetail.tsx`, `components/product/ProductFilters.tsx`, `components/product/ProductGallery.tsx`, `components/product/ProductGrid.tsx`, `components/product/ProductReviews.tsx`, `components/product/ProductSearch.tsx`, `mocks/products.ts`, `services/productRepository.ts`, `state/StoreContext.tsx`, `types/commerce.ts`, `utils/format.ts`, `views/AccountPages.tsx`, `views/CatalogPage.tsx`, `views/HomePage.tsx`, `views/ProductDetailPage.tsx` | — | **REMOVE** | — | Types come from @lux/api-client; has supplier fields (X-31) |
| `utils/format.ts` | 43 | formatINR, computeDiscountPercent, formatStockLabel, FALLBACK_PRODUCT_IMAGE | `types/product.ts` | `components/layout/Layout.tsx`, `components/product/ProductCard.tsx`, `components/product/ProductComparison.tsx`, `components/product/ProductDetail.tsx`, `components/product/ProductFilters.tsx`, `components/product/ProductGallery.tsx`, `components/product/ProductSearch.tsx`, `views/AccountPages.tsx`, `views/CartPage.tsx`, `views/CheckoutPage.tsx`, `views/HomePage.tsx`, `views/OrderConfirmedPage.tsx` | — | **REMOVE** | — | Money is API display; stock labels removed |
| `views/AccountPages.tsx` | 328 | AccountPage, WishlistPage, OrdersPage, OrderDetailPage | `components/icons.tsx`, `components/product/ProductGrid.tsx`, `components/ui/Breadcrumbs.tsx`, `components/ui/EmptyState.tsx`, `components/ui/Skeleton.tsx`, `router/Router.tsx`, `services/productRepository.ts`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts` | `App.tsx` | `react` | **REMOVE** | G | Accounts/wishlist/orders are Growth (LUX-086) |
| `views/AuthPages.tsx` | 135 | LoginPage, RegisterPage | `components/icons.tsx`, `router/Router.tsx`, `state/StoreContext.tsx` | `App.tsx` | `react` | **REMOVE** | G | No passwords or accounts at Launch (D-41) |
| `views/CartPage.tsx` | 224 | CartPage | `components/icons.tsx`, `components/ui/Breadcrumbs.tsx`, `components/ui/EmptyState.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `utils/format.ts` | `App.tsx` | — | **REFACTOR** | L | Becomes app/(checkout)/cart with server cart |
| `views/CatalogPage.tsx` | 293 | CatalogPage | `components/icons.tsx`, `components/product/ProductFilters.tsx`, `components/product/ProductGrid.tsx`, `components/ui/EmptyState.tsx`, `components/ui/ErrorState.tsx`, `components/ui/Skeleton.tsx`, `router/Router.tsx`, `services/productRepository.ts`, `types/product.ts` | `App.tsx` | `react` | **REFACTOR** | L | Becomes /c/[...path] and /search |
| `views/CheckoutPage.tsx` | 354 | CheckoutPage | `components/icons.tsx`, `components/ui/Breadcrumbs.tsx`, `components/ui/EmptyState.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `types/commerce.ts`, `utils/format.ts` | `App.tsx` | `react` | **REFACTOR** | L | Real checkout; remove Preview banner and placeSimulatedOrder |
| `views/HomePage.tsx` | 546 | HomePage | `components/icons.tsx`, `components/product/ProductCarousel.tsx`, `components/ui/ErrorState.tsx`, `components/ui/Skeleton.tsx`, `router/Router.tsx`, `services/productRepository.ts`, `state/StoreContext.tsx`, `types/product.ts`, `utils/format.ts` | `App.tsx` | `react` | **REFACTOR** | L | Becomes (shop)/page.tsx + content blocks; deals/hero from CMS only |
| `views/InfoPages.tsx` | 194 | AboutPage, ContactPage, HelpPage, PrivacyPage, TermsPage | `components/ui/Breadcrumbs.tsx`, `state/StoreContext.tsx` | `App.tsx` | `react` | **REFACTOR** | L | CMS-driven (info)/[page] |
| `views/OrderConfirmedPage.tsx` | 100 | OrderConfirmedPage | `components/icons.tsx`, `components/ui/EmptyState.tsx`, `router/Router.tsx`, `state/StoreContext.tsx`, `utils/format.ts` | `App.tsx` | — | **REFACTOR** | L | Becomes checkout/success/[orderNo] |
| `views/ProductDetailPage.tsx` | 106 | ProductDetailPage | `components/product/ProductDetail.tsx`, `components/ui/EmptyState.tsx`, `components/ui/ErrorState.tsx`, `components/ui/Skeleton.tsx`, `services/productRepository.ts`, `state/StoreContext.tsx`, `types/product.ts` | `App.tsx` | `react` | **REFACTOR** | L | Becomes (shop)/p/[slug] |

Totals: 37 files, 8,098 lines (`wc -l`). Highest fan-in: `components/icons.tsx` (21), `types/product.ts` (20), `router/Router.tsx` (18), `state/StoreContext.tsx` (16), `utils/format.ts` (12). Only `services/productRepository.ts` contains `fetch` (inside the unused `HttpProductRepository`), so **no file in the application calls any backend today**. `localStorage` is used only in `StoreContext.tsx`.

APIs and tables per file: none. No file reads an environment variable other than through Next conventions. Tests per file: none exist (no test runner in `package.json`). The L/G/S column states the scope of the *replacement*; `—` means the file does not survive.

## 16.2 Configuration, styles, assets

| Path | Status | Content | Verdict |
|---|---|---|---|
| `apps/storefront/package.json` | EXISTS | deps: `framer-motion ^14.14.0`, `lucide-react ^1.83.0`, `next 16.4.6`, `react`/`react-dom 19.3.0`; scripts use `next dev --webpack` and `next build --webpack`; `typecheck` = `next typegen && tsc --noEmit` | REFACTOR: remove or adopt unused deps (X-33); the **webpack flag is explicit**, so bundler choice (Turbopack default in Next 16 per the bundled docs `[ASSUMPTION: not re-verified]`) is a decision, not an accident (OD-F1) |
| `apps/storefront/next.config.ts` | EXISTS | `cacheComponents: true`, `partialPrefetching: true`, hard-coded `allowedDevOrigins` (X-17), `images.dangerouslyAllowSVG: true` (X-18), `contentDispositionType: "attachment"`, a restrictive image CSP | REFACTOR: env-driven dev origins, remove SVG allowance, add headers and `remotePatterns` |
| `apps/storefront/.env.example` | EXISTS | `REVALIDATE_HMAC_SECRET`; commented `LUX_API_BASE_URL` proposal | REFACTOR (X-21: Plan Appendix C names `API_BASE_URL`, `NEXT_PUBLIC_API_BASE_URL`) |
| `apps/storefront/src/app/globals.css`, `src/styles/theme.css` | EXISTS | Tailwind 4 `@theme` tokens: violet/cream palette, `mobile` custom variant, Bricolage Grotesque / Instrument Serif / Inter | RETAIN (design source of truth; section 1) |
| `app/layout.tsx` fonts | EXISTS | Fonts are loaded **at runtime from Google Fonts via `<link>`**, title "Luxtronics — UI Preview" | REFACTOR to `next/font` (self-hosted: privacy, CSP, performance) |
| `apps/storefront/public/images/products/*`, `public/images/brand/luxtronics-circuit-emblem.png`, nine random-named JPGs in `public/images/` (untracked) | EXISTS | Demo photos and one brand emblem | Remove product/demo photos with the mocks (X-32); keep the emblem only if it is the approved brand asset `[OPEN]` |
| `apps/storefront/package-lock.json`, root `package-lock.json` | EXISTS | npm lockfiles in a pnpm workspace | REMOVE (X-14) |
| `apps/storefront/AGENTS.md` | EXISTS | Next 16 agent block (read `node_modules/next/dist/docs/` first, project rule 6) | RETAIN |
| `apps/storefront/tsconfig.tsbuildinfo`, `next-env.d.ts` | EXISTS (generated) | Build/type artefacts | Ignore, do not commit |

---

# 17. Bootstrap sequence, route-to-file map, component hierarchy, services and state

## 17.1 Bootstrap today (demo) — read from the files

```mermaid
sequenceDiagram
    autonumber
    participant Br as Browser
    participant Nx as Next server
    participant Root as app/layout.tsx
    participant Pg as app/[[...slug]]/page.tsx
    participant CA as ClientApp.tsx
    participant App as App.tsx
    participant Rt as RouterProvider
    participant St as StoreProvider
    participant Ly as Layout
    Br->>Nx: GET any path
    Nx->>Root: render shell (fonts via Google Fonts link, suppressHydrationWarning)
    Root->>Pg: catch-all page
    Pg->>CA: render client wrapper
    CA-->>Br: HTML shell with no content
    Br->>CA: hydrate, dynamic(() => import("@/App"), {ssr:false})
    CA->>App: load chunk
    App->>Rt: RouterProvider (history API)
    Rt->>St: StoreProvider (reads localStorage luxtronics_store_v2)
    St->>Ly: Layout (drawers, modals, toast)
    Ly->>App: AppRoutes: pathname switch + matchRoute
```

Consequence `[Confirmed]`: crawlers and users without JavaScript receive an empty shell for every URL. That is the reason the whole route tree is replaced (section D, row 60).

## 17.2 Bootstrap target `[Proposal]`

1. Cloudflare → Next server. `proxy.ts` (**NEW**) runs first: host rules (404 for `/admin` on public hosts and the reverse), `X-Request-Id`, CSP header for dynamic families.
2. Root layout (server): `next/font`, tokens, skip link, consent banner shell. No data fetch.
3. Route-group layout (`(shop)` or `(checkout)`) fetches shared data with cached server calls (menu: tag `menu`).
4. Page (server component) fetches its data through the typed client; cached families use `"use cache"` with `cacheLife` and `cacheTag`; private families read cookies and are per request.
5. Client islands hydrate: price/ETA, pincode, add-to-bag, search box, drawers. Each island receives plain props from the server and calls `NEXT_PUBLIC_API_BASE_URL` only for the public SF endpoints it needs.
6. Error boundaries: `error.tsx`, `global-error.tsx`, `not-found.tsx` (NEW) with `requestId` display.

## 17.3 Route-to-file map (current demo → target)

| Demo route (in `App.tsx`) | Demo file | Target route (canon) | Target file | Scope |
|---|---|---|---|---|
| `/` | `views/HomePage.tsx` | `/` | `app/(shop)/page.tsx` | L |
| `/category/:slug` | `views/CatalogPage.tsx` | `/c/{l1}/...` | `app/(shop)/c/[...path]/page.tsx` | L |
| `/search` | `views/CatalogPage.tsx` | `/search` | `app/(shop)/search/page.tsx` | L |
| `/products/:slug` | `views/ProductDetailPage.tsx` | `/p/{slug}-{id}` | `app/(shop)/p/[slug]/page.tsx` | L |
| `/cart` | `views/CartPage.tsx` | `/cart` | `app/(checkout)/cart/page.tsx` | L |
| `/checkout` | `views/CheckoutPage.tsx` | `/checkout` | `app/(checkout)/checkout/page.tsx` | L |
| `/order-confirmed/:id` | `views/OrderConfirmedPage.tsx` | `/checkout/success/{orderNo}` | `app/(checkout)/checkout/success/[orderNo]/page.tsx` | L |
| `/account`, `/orders`, `/orders/:id`, `/wishlist` | `views/AccountPages.tsx` | `/track` (guest lookup only); accounts are Growth | `app/track/page.tsx` | L / G |
| `/login`, `/register` | `views/AuthPages.tsx` | none at Launch (D-41) | — | G |
| `/contact`, `/about`, `/help`, `/privacy`, `/terms` | `views/InfoPages.tsx` | `/contact`, `/about`, `/privacy`, `/terms`, plus `/shipping`, `/returns`, `/grievance` | `app/(info)/[page]/page.tsx` | L (`/help` per D.1 row 3) |
| any other | `EmptyState` "Page not found" | not-found | `app/not-found.tsx` | L |
| — (none) | — | `/request`, `/request/{requestNo}` | `app/(checkout)/request/...` | L |
| — | — | `/privacy-request`, `/guides/{slug}`, `/d/...`, `/marketplaces/{channel}`, sitemaps, `robots.ts`, `/api/revalidate`, `/api/health`, `/admin/**` | see B.3 | L |

## 17.4 Component hierarchy today

```mermaid
flowchart TD
    App[App.tsx] --> RP[RouterProvider]
    RP --> SP[StoreProvider]
    SP --> LY[Layout]
    LY --> SH[SiteHeader]
    LY --> SF[SiteFooter]
    LY --> DR[Bag drawer / wishlist drawer / pincode modal / bulk-quote modal / toast]
    LY --> AR[AppRoutes]
    AR --> HP[HomePage]
    AR --> CP[CatalogPage]
    AR --> PDP[ProductDetailPage]
    AR --> CRT[CartPage]
    AR --> CO[CheckoutPage]
    AR --> OC[OrderConfirmedPage]
    AR --> ACC[AccountPages]
    AR --> AUTH[AuthPages]
    AR --> INFO[InfoPages]
    SH --> PS[ProductSearch]
    HP --> PCar[ProductCarousel] --> PC[ProductCard]
    CP --> PF[ProductFilters]
    CP --> PG[ProductGrid] --> PC
    PDP --> PD[ProductDetail]
    PD --> GAL[ProductGallery]
    PD --> REV[ProductReviews]
    PD --> CMP[ProductComparison]
    PD --> PCar
```

## 17.5 Services and state ownership

| Concern | Today | Owner today | Target owner |
|---|---|---|---|
| Catalogue data | `MockProductRepository` (14 products) | `services/productRepository.ts` | Backend via `@lux/api-client`; server components fetch |
| Cart | `localStorage` (`luxtronics_store_v2`), full `Product` objects inside cart lines; seeded | `StoreContext` | Backend `commerce.cart`; browser holds only `cart_id` cookie |
| Wishlist, user, orders, reviews | `localStorage` demo | `StoreContext` | Removed at Launch (Growth LUX-086, LUX-068) |
| Pincode | `localStorage` | `StoreContext` | Cookie `lux_pin` + SF-09 |
| UI state (drawers, modals, toast) | React state | `StoreContext` | Small client context |
| Route and query state | History API | `Router.tsx` | URL (Next router, `searchParams`) |
| Money | Computed client-side (`shippingFee = 0 if subtotal ≥ 999 else 79`, totals) | `StoreContext`, `CartPage` | Backend only |

---

# 18. Security architecture addendum and CSP analysis

> Complements section 8 (Part F). It does not change F.2; it adds the options analysis the Owner needs for the open decision X-23 and states what is **not** acceptable.

## 18.1 What the current code does, and what is wrong with it

| # | Observation | Evidence | Risk | Fix |
|---|---|---|---|---|
| 1 | No `Content-Security-Policy` or security headers are set | `next.config.ts` (READ) has image CSP only | XSS impact unbounded | Section 18.3 |
| 2 | `images.dangerouslyAllowSVG: true` | `next.config.ts` (X-18) | SVG can carry script; mitigated only by the image CSP and `attachment` disposition | Remove; raster only |
| 3 | Fonts loaded from Google at runtime | `app/layout.tsx` | Third-party request, IP disclosure, CSP surface | `next/font` (self-hosted) |
| 4 | Supplier cost fields in the client bundle | `types/product.ts`, `mocks/products.ts` (X-31) | Margin leak | Allow-list DTO (CAI.4) |
| 5 | `localStorage` holds cart, orders and a fake user | `StoreContext.tsx` | Anything in it is readable by any script on the origin | Server cart; nothing sensitive client-side |
| 6 | Hot-linked third-party images | mocks (X-32) | Privacy, availability | Own origin via imgproxy |
| 7 | `allowedDevOrigins` hard-coded | `next.config.ts` (X-17) | Dev-only leak of an internal address | Env-driven |
| 8 | No input validation library, no Turnstile, no CSRF stance | `package.json` (no zod, no turnstile) | Forms will ship unvalidated | Zod (`packages/utils`) + Turnstile |

## 18.2 What the bundled Next docs say (READ in this deep-dive)

From `content-security-policy.md` in the bundled docs:
- Nonce-based CSP requires **dynamic rendering of every page**; static optimisation and ISR are disabled; CDN caching is lost; **PPR is incompatible** (lines 385 to 405).
- "Without Nonces" example uses `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'` (lines 417 to 450).
- An **experimental** Subresource-Integrity option (`experimental.sri`) adds integrity hashes at build time and the guide's sample CSP then uses `script-src 'self'` and `style-src 'self'` **without** `unsafe-inline`; it is App-Router only, build-time only ("cannot handle dynamically generated scripts") and may change or be removed (lines 456 to 540).

## 18.3 Options (none is accepted here because it is convenient)

| Option | CSP shape | Keeps `cacheComponents` / CDN caching? | Weakness | Verdict |
|---|---|---|---|---|
| **A. Nonce everywhere** (Plan §20.3, §25.3 as written) | `script-src 'self' 'nonce-…' 'strict-dynamic'`, nonce `style-src` | **No.** Every page dynamic; PPR incompatible; contradicts Plan §27.1 and the current `cacheComponents: true` / `partialPrefetching: true` | Cost and latency; REQ for cached home/category/product pages fails | Rejected for public pages; correct for dynamic families |
| **B. Header-only CSP with `'unsafe-inline'`** (the "Without Nonces" example; also the fallback in X-23) | `script-src 'self' 'unsafe-inline'` | Yes | `'unsafe-inline'` nullifies most of CSP's XSS protection: any injected inline script runs. **Not accepted as the Launch posture for convenience** | **Not accepted** as a permanent answer; allowed only as a documented, time-boxed fallback if C fails, with the compensating controls below |
| **C. Experimental SRI + strict header CSP** (`script-src 'self'`, no inline) on cached families; nonce CSP on dynamic families | strict | Yes, per the bundled docs | Experimental; may change; not verified with this app's Next 16.4.6 + Cache Components + `partialPrefetching`; inline bootstrap or style attributes may break and must be found by a spike | **Preferred direction, `[OPEN]`**: needs a time-boxed spike (T-NEW, LUX-059) with a pass/fail definition: all public pages load and hydrate with zero CSP violations in the browser console, no `unsafe-inline`/`unsafe-eval` in production |
| **D. Make cached families truly static + hash-allow-list** | `script-src 'self' 'sha256-…'` per inline script | Yes | Hashes change every build; needs build tooling and Next support for emitting hashes | `[OPEN]`; evaluate only if C fails |
| **E. Edge-injected nonces (Cloudflare Worker rewriting cached HTML)** | nonce per response | Yes (cache stores HTML without nonce) | Adds a moving part and a Worker; HTML rewriting risk; cost | `[OPEN]`; not recommended before C/D are tried |

**Required position `[Proposal]`:** production CSP must not contain `'unsafe-eval'`; `'unsafe-inline'` for scripts only as a recorded, time-boxed exception; `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'` (plus the Razorpay and Turnstile hosts when they are added), `connect-src` listing only the API origin, and `report-uri`/`report-to` so violations are observed. `style-src` is a separate question: Tailwind output is a file (allowed by `'self'`); inline `style=""` attributes (React `style` props) need `style-src-attr`, and the code must be audited for them (`[OPEN]`: not audited here).

**Compensating controls if option B is ever used:** strict output encoding (React default), no `dangerouslySetInnerHTML` except through one audited `SafeHtml` component fed by backend-sanitised HTML; no third-party scripts except Razorpay Checkout and Turnstile, loaded from their documented origins; a CI check that no `dangerouslySetInnerHTML` exists outside `SafeHtml`.

## 18.4 Other frontend controls (unchanged from F.1, restated with the code evidence)

Admin only on `admin.luxtronics.in` (D-10, project rule 14; `proxy.ts` NEW). Secrets: only `NEXT_PUBLIC_*` reach the browser; today `.env.example` has just `REVALIDATE_HMAC_SECRET` (server-only). Cookies: `cart_id` HttpOnly; no token in storage. Forms: Zod + Turnstile for SF-15, SF-22, SF-28, SF-29.

---

# 19. Performance, SEO and testing architecture addendum

## 19.1 Performance (design; nothing measured)

| Topic | Today (code) | Target `[Proposal]` | Budget `[ASSUMPTION]` |
|---|---|---|---|
| Rendering | Entire app client-only (`ssr:false`) | Server components, cached families, islands | LCP ≤ 2.5 s on mobile 4G for PDP (Plan §23 target values must be read there) |
| JS shipped | Whole demo in one client chunk | Islands only; remove unused libs (X-33) | Set after first measurement (Lighthouse CI, not installed) |
| Images | Raw `<img>` in 9 files; local JPGs and hot-links | `next/image` + imgproxy; width/height set; LCP image `priority` | CLS ≤ 0.1 |
| Fonts | Runtime Google link | `next/font` self-host, `display: swap`, subset | no layout shift from fonts |
| Prefetch | `partialPrefetching: true` configured | Keep; verify with Next 16.4.6 docs before relying on it | — |
| Caching | none | Tags per canon; `{expire:0}` for price/availability (X-22) | REQ-12 |

## 19.2 SEO

The demo emits no per-page metadata and empty HTML for every URL. Target: `generateMetadata` per route, canonical URLs, `robots` rules per canon (single-facet `noindex,follow`; `/search`, `/cart`, `/checkout`, `/track`, `/admin` noindex), JSON-LD (`Product`, `BreadcrumbList`, `Organization`) built only from API fields, sitemaps from the backend (P-SEO-1), redirects from the backend (P-SEO-1). **No ratings, review counts or stock claims in structured data** (AGENTS rule 9 and conduct: no invented ratings).

## 19.3 Testing (current vs target)

| Layer | Today | Target tool `[OPEN]` | Notes |
|---|---|---|---|
| Static | ESLint + `tsc` via `ci-frontend.yml` (**runs**) | keep | — |
| Unit/component | **None**; no runner in `package.json` | Vitest + Testing Library | Not installed (deep-dive does not install) |
| Contract | None; `openapi.json` is empty | Generated types + a diff check | CAI.3 |
| Accessibility | None | axe in component and Playwright tests | WCAG target per section 1 |
| E2E | `e2e/` config only | Playwright against staging + WireMock | Specs empty |
| Visual | None | Playwright screenshots of the design-lock baselines | Section 1 |
| Performance | None | Lighthouse CI + k6 (`infra/k6` placeholders) | — |

---

# 20. Frontend failure scenarios

| # | Failure | Detection | Behaviour | Recovery | Consistency | Files (PROPOSED) | Tests |
|---|---|---|---|---|---|---|---|
| 1 | Backend `/api/v1` down or slow | Fetch timeout / 5xx | Cached families serve last cached render; private families show `ErrorState` with `requestId`; checkout disabled with explanation | Retry button; no auto-retry on writes | No local writes to reconcile | `error.tsx`, `ErrorState` | Mock 503 e2e |
| 2 | Price changed since page render | Backend problem `price.changed` on add/checkout | Show new price from the response; require confirmation | User confirms | Backend is truth | `PdpPrice` island | Contract test |
| 3 | Revalidation lost | Stale page until TTL | Bounded staleness | Next TTL / outbox retry | Eventual | `app/api/revalidate/route.ts` | Test |
| 4 | Quote expired | `quote.expired` problem | Show "ask for a new quote" with one button | New request | No payment link created | `QuoteCard` | e2e |
| 5 | Payment popup closed / network drop after pay | Browser has no verify result | Page polls order status (SF-24) for a bounded time; never marks paid itself | Webhook completes | Backend truth | `PayQuoteButton`, `checkout/success` | e2e |
| 6 | Double submit | Same `Idempotency-Key` | Backend returns same result | none | Idempotent | forms | Test |
| 7 | OTP rate-limited | 429 + `Retry-After` | Message with the wait; no hint about existence | Wait | — | `OtpForm` | Test |
| 8 | JS disabled / island fails | — | Cached pages still readable; add-to-bag needs JS `[Proposal: progressive enhancement via form actions, `OPEN`]` | — | — | — | No-JS crawl test |
| 9 | CSP violation in production | `report-to` collector | Alert; fix | Roll back header | — | `proxy.ts`, `next.config.ts` | CSP console test |
| 10 | Cookie blocked | No `cart_id` set | Show "enable cookies" state | User | — | cart island | Test |
| 11 | Third-party script (Razorpay/Turnstile) fails to load | Load error | Disable the dependent action with a clear message; do not fall back to an unverified path | Retry | No bypass | `PaymentStep`, forms | Fault test |

---

# 21. Technology decision register, classification and decision register (frontend)

## 21.1 Technology decisions

| ID | Decision | Recommendation | Alternatives | Trade-off | Cost | Scope | Verified |
|---|---|---|---|---|---|---|---|
| TF-1 | Framework | Next.js 16.4.6 (`[EXISTING]`), App Router, Cache Components | Remix, Astro | Fits the Plan and the existing design work | none | L | Version exists on npm; not built here |
| TF-2 | Bundler | Decide Turbopack vs webpack: scripts force `--webpack` (OD-F1) | Default | Compatibility vs speed | none | L | `[OPEN]` |
| TF-3 | Styling | Tailwind 4.3.3 tokens (`[EXISTING]`) | CSS-in-JS | Matches design lock | none | L | Version exists |
| TF-4 | Data layer | `openapi-fetch` + `openapi-typescript` (`[EXISTING]` deps in `packages/api-client`) | tRPC, hand-written fetch | Types from one source | none | L | Versions exist |
| TF-5 | Forms/validation | Zod `[PROPOSAL]` | Valibot | Ecosystem | none | L | Not installed |
| TF-6 | Server state in islands | Small fetch helpers / SWR-like only if needed; **no global store** | TanStack Query, Redux, Zustand | Less client JS | none | L | `[PROPOSAL]` |
| TF-7 | Admin tables | TanStack Table/Query + shadcn/ui `[PROPOSAL]` (admin only; loaded only in `(admin)`) | AG Grid | Bundle isolation | none | L | Not installed |
| TF-8 | Animation | `framer-motion` declared, **unused** (X-33) | CSS only | Bundle size | none | — | Decide at LUX-038 |
| TF-9 | Icons | Own `components/icons.tsx` (`[EXISTING]`, 21 importers); `lucide-react` unused | lucide | Bundle size | none | L | Import graph |
| TF-10 | Testing | Vitest + Playwright `[OPEN]` | Jest | Speed | none | L | Playwright config exists; version exists |
| TF-11 | Monorepo | pnpm 12.29.0 + Turborepo 2.11.14 (`[EXISTING]`) | npm workspaces | — | none | L | Versions exist |
| TF-12 | TypeScript | Repo pins `^5`; registry latest is 7.0.2 | Stay on 5 | Upgrade risk | none | L | `[OPEN]` OD-F2 |
| TF-13 | Redis/Valkey from the storefront | **None.** Storefront uses Next cache + CDN only | — | — | — | L | X-29 |

## 21.2 Classification (Launch / Growth / Scale / Optional / Open / Not recommended)

| Class | Items |
|---|---|
| **LAUNCH** | App Router routes in the canon; cached families with tags; client islands (price/ETA, pincode, cart, search, checkout steps); typed API client; Zod + Turnstile forms; `proxy.ts`; `/api/revalidate`; `(admin)` group; error/not-found boundaries; Playwright smoke; axe checks; self-hosted fonts |
| **GROWTH** | Customer accounts and wishlist; reviews; comparison; coupons; alerts; enrichment screens; WhatsApp |
| **SCALE** | Edge-injected nonces or a CDN Worker (only if CSP options C/D fail); image CDN tuning; i18n |
| **OPTIONAL** | Framer-motion animations; analytics beyond consent-mode basics; Storybook |
| **OPEN DECISION** | CSP option (X-23); bundler flag (OD-F1); TypeScript major (OD-F2); fate of `framer-motion`/`lucide-react` (X-33); progressive enhancement of add-to-bag without JS |
| **NOT RECOMMENDED** | Global client store (Redux/Zustand); client-side money maths; nonce-everywhere for public pages; `unsafe-inline`/`unsafe-eval` as a permanent CSP; admin routes on public hosts; shipping the mock catalogue |

## 21.3 CI gates (frontend view)

Run today: install (`--frozen-lockfile`), lint, typecheck, build. Missing: unit tests, a11y, contract diff, e2e, bundle-size budget, CSP check, secret scan. Adding them is a ticket list, not something this document installs.

## 21.4 Architectural decision register (frontend ADR index; none Owner-approved)

| Proposed ADR | Subject | Label |
|---|---|---|
| ADR-PF1 | App Router + Cache Components stay (`next.config.ts` already sets them) | `[EXISTING]` |
| ADR-PF2 | CSP strategy: SRI-first spike, nonce for dynamic families, `unsafe-inline` only as time-boxed exception (X-23) | `[OPEN]` |
| ADR-PF3 | No global client store; server owns cart and money | `[DECISION]` (A.8) |
| ADR-PF4 | Revalidation profiles per tag class (X-22) | `[CONFIRMED]` docs, test pending |
| ADR-PF5 | Remove demo accounts, wishlist, reviews at Launch (D-41, AGENTS rule 13) | `[DECISION]` |
| ADR-PF6 | Bundler flag and TypeScript major | `[OPEN]` |

---

# 22. Additional diagrams

## 22.1 Frontend dependency graph (actual, from the import graph; demo code)

```mermaid
flowchart LR
    App[App.tsx] --> Router[router/Router.tsx]
    App --> Layout[components/layout/Layout]
    App --> Views[views/*]
    Layout --> Store[state/StoreContext]
    Layout --> Header[SiteHeader]
    Layout --> Footer[SiteFooter]
    Views --> Store
    Views --> Repo[services/productRepository]
    Views --> UI[components/ui/*]
    Views --> Prod[components/product/*]
    Prod --> Store
    Prod --> Router
    Prod --> Fmt[utils/format]
    Repo --> Mocks[mocks/products.ts]
    Repo -.unused stub, fetch.-> Http[HttpProductRepository]
    Store --> Types[types/product, types/commerce]
    Prod --> Icons[components/icons]
    Views --> Icons
```

Fan-in facts: `icons.tsx` 21, `types/product.ts` 20, `Router.tsx` 18, `StoreContext.tsx` 16. These four modules are the first things the migration touches: replacing `Router.tsx` and `StoreContext.tsx` changes 18 and 16 files respectively, so they are removed **last**, behind the new routes (section D.7).

## 22.2 Frontend → backend communication graph (target)

```mermaid
flowchart LR
    subgraph Browser
        ISL[Client islands]
    end
    subgraph Storefront[Next server]
        RSC[Server components + cache]
        RH[Route handlers: /api/revalidate, /api/health]
        PX[proxy.ts]
    end
    subgraph Backend
        PUB[/api/v1 SF-01..33/]
        ADM[/admin/api/v1 AD-01..14/]
    end
    ISL -->|NEXT_PUBLIC_API_BASE_URL, guest cookie| PUB
    RSC -->|API_BASE_URL| PUB
    PX --> RSC
    ADMUI["(admin) pages"] -->|staff cookie| ADM
    Backend -->|HMAC tags| RH
```

## 22.3 Target component hierarchy `[Proposal]`

```mermaid
flowchart TD
    RL[Root layout: fonts, tokens, skip link, consent] --> SG["(shop) layout: header, menu, footer, bag drawer"]
    RL --> CG["(checkout) layout: minimal header, trust strip"]
    RL --> IG["(info) layout"]
    RL --> AG["(admin) layout: host guard, nav by permission"]
    SG --> HOME[Home: CmsBlocks]
    SG --> LIST[Listing: ListingHeader, ProductFilters, ProductGrid]
    SG --> PDPm[PDP: PdpLayout → Title, Price island, VariantPicker, BuyBox island, Specs, Description, Compatibility, Related]
    CG --> CART[Cart: CartLine, CartSummary, CartSplitNotice]
    CG --> REQ[Request: RequestForm, QuoteCard, PayQuoteButton]
    CG --> CHK[Checkout: ContactForm, AddressForm, GstinField, PaymentStep]
```

---

# 23. Cross-Application Integration Architecture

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

# 24. Quality review tied to files

| # | Finding | File(s) | Evidence | Sev | Fix by |
|---|---|---|---|---|---|
| QF-1 | No test runner or tests | `apps/storefront/package.json`, `.github/workflows/ci-frontend.yml` | X-34 | H | CI tickets |
| QF-2 | App is client-only; empty HTML for crawlers | `app/[[...slug]]/ClientApp.tsx` | ssr:false | H | LUX-038..040 |
| QF-3 | Supplier cost and id in the bundle | `types/product.ts`, `mocks/products.ts` | X-31 | H if deployed | before any public deploy |
| QF-4 | Money computed in the browser | `state/StoreContext.tsx`, `views/CartPage.tsx` | shipping rule, totals | H | backend authority (CAI.7) |
| QF-5 | Seeded demo cart, simulated orders, fake user | `state/StoreContext.tsx`, `views/CheckoutPage.tsx` | X-35 | M | removal |
| QF-6 | `StoreContext.tsx` mixes six concerns in 441 lines | same | read | M | removal (A.8) |
| QF-7 | `ProductDetail.tsx` is 632 lines | `components/product/ProductDetail.tsx` | line count | M | decomposition B.5 |
| QF-8 | Unused dependencies | `package.json` | X-33 | L | LUX-038 |
| QF-9 | Raw `<img>`, no `next/image` | 9 files | grep/graph | M | image tickets |
| QF-10 | Google Fonts at runtime | `app/layout.tsx` | read | M | `next/font` |
| QF-11 | No CSP or security headers | `next.config.ts` | read | H | section 18 |
| QF-12 | `dangerouslyAllowSVG: true` | `next.config.ts` | X-18 | M | remove |
| QF-13 | Stale npm lockfiles | `package-lock.json` (x2) | X-14 | L | remove |
| QF-14 | Untracked random-named images | `public/images/` | listing | L | remove with mocks |
| QF-15 | `HttpProductRepository` off-contract | `services/productRepository.ts` | X-30 | M | removal |
