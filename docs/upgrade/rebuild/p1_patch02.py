"""Part 1 v2 patch 02: re-audit of sections 0-21, 23 and 24 (findings P1-01..P1-30, see 10_REAUDIT_PART1.md).
Does not touch section 22, which is generated."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md'
d = Doc(P)


def cut(start, end, new):
    """Replace the text from `start` up to (not including) `end`; both must be unique."""
    t = d.text
    assert t.count(start) == 1, ('start', start[:60], t.count(start))
    i = t.index(start)
    j = t.index(end, i)
    assert t.count(end, i) >= 1
    d.text = t[:i] + new + t[j:]
    d.n += 1


# ---------------------------------------------------------------- section 0
d.rep("4. **Do not take payment when current supplier price or availability cannot be verified.** Use a pending confirmation or enquiry flow until the supplier check succeeds.",
      "4. **Do not take payment for an import-on-order line whose current supplier price and availability cannot be verified.** The live quote at checkout decides (Part 2 §13.2: P0 lane, 3 s timeout). On a timeout the line cannot be bought and the shopper sees the enquiry path. Stocked lines depend on our own stock, not on a supplier call. If the supplier later cannot supply a paid line, a refund is initiated within 24 h (Part 2 §13.2).")

cut("Maintain these files in the repository:", "Each ADR must include:",
    "The repository layout, including `docs/`, is Part 2 §25.5. These are the documents this handbook expects to exist there:\n\n"
    "```text\n"
    "docs/\n"
    "  newplan.md  ARCHITECTURE.md  API_CONTRACT.md  DATABASE_SCHEMA.md  TESTING.md\n"
    "  architecture/\n"
    "    adr/        ADR-001-architecture-and-tiers.md, ADR-002-search-engine.md,\n"
    "                ADR-003-high-availability.md, ADR-004-supplier-ordering.md,\n"
    "                ADR-005-frontend-baseline.md, ADR-006-pricing-and-fees.md, then ADR-007 onwards\n"
    "    (C4 diagrams, data flow, threat model)\n"
    "  sunsky/       API contract, field mapping, rate-limit evidence, ordering runbook,\n"
    "                written answers from Sunsky\n"
    "  runbooks/     deployment, backup and restore, incident response, catalogue sync\n"
    "  operations/   routines, disaster-recovery drills, on-call\n"
    "  migration/    repository baseline, existing-site audit, redirect map\n"
    "  design/ · compliance/ · api/ · archive/   as in Part 2 §25.5\n"
    "```\n\n")

# ---------------------------------------------------------------- section 1
d.rep("Run and save the output:\n",
      "This is spike T-12 and ticket LUX-012 (Part 2 §25.7). The uncommitted prototype must be preserved on a branch and pushed before anything is restructured (Part 2 R-20).\n\nRun and save the output:\n")
d.rep("Create `docs/project/repository-baseline.md` with:", "Create `docs/migration/repository-baseline.md` with:")
d.rep("If Next.js is retained, avoid a second independent storefront.",
      "If Next.js is retained, avoid a second independent storefront. Until ADR-005 is approved, the plan's target is Next.js 16 (Part 2 D-09, §A5).")

# ---------------------------------------------------------------- section 2
d.rep("4. one importer process/worker with strict concurrency control;",
      "4. the worker role of the same backend artifact (`app.jar` with the `worker` profile, Part 2 §8.4), with strict concurrency control;")
d.rep("7. one admin interface, either inside the storefront app or a separate route/app only if justified.",
      "7. one admin app, separate from the storefront and behind Cloudflare Access and TOTP (Part 2 D-10).")
cut("Use the versions already proven in the repository unless an upgrade has a clear benefit.", "---\n\n# 3. Monorepo",
    "The versions and libraries are pinned in Part 2 §A4.1 and §8.2: Java 25, Spring Boot 4.2 with Spring Modulith, PostgreSQL 18 with Flyway, "
    "Spring Data JDBC and `JdbcClient` (no JPA, D-36), JobRunr and ShedLock for jobs (D-23), Next.js 16 for the storefront subject to ADR-005 (D-09), "
    "PostgreSQL search first and Meilisearch only if benchmark T-08 requires it (D-07), S3-compatible object storage with imgproxy (D-37), and OpenTofu for infrastructure (D-21). "
    "Re-check the versions at G0. Do not target a database major version that is only in a managed-provider preview. Change a pinned version only through an ADR.\n\n")

# ---------------------------------------------------------------- section 3
cut("# 3. Monorepo and project structure", "---\n\n# 4. Domain model",
    "# 3. Monorepo and project structure\n\n"
    "The target layout is Part 2 §25.2 to §25.5 (generated into §22 below as \"Part 2 §25\"). In short:\n"
    "- one repository with two toolchains: pnpm workspaces and Turborepo for TypeScript (`apps/storefront`, `apps/admin`, `packages/ui`, `packages/api-client`, `packages/config`, `packages/utils`), and a Maven multi-module build for Java (`backend/sunsky-client`, `backend/app`);\n"
    "- Java package root `in.luxtronics`. One artifact, `app.jar`, runs as the `api` or the `worker` role (Part 2 §8.4). There is no separate importer program;\n"
    "- `infra/` (Docker, OpenTofu, k6, scripts), `e2e/` (Playwright) and `docs/` (§0.3);\n"
    "- the repository you inspect in §1 may look different today (a `frontend/` folder, the Vite prototype). Part 2 §25.7 gives the moving steps. Adapt names to the repository rather than moving files mechanically.\n\n"
    "### Module boundaries\n\n"
    "The module list is Part 2 §8.3: 21 modules plus `shared`, each with its own schema. Names used elsewhere in this handbook map to it as follows.\n\n"
    "| This handbook says | Part 2 module (schema) |\n|---|---|\n"
    "| supplier | `supplier` |\n| catalogue | `catalog` |\n| pricing | `pricing` |\n"
    "| availability | `inventory` (own stock and the delivery-ETA engine) and `catalog.variant.availability` |\n"
    "| media | `media` |\n| search | `search` |\n| cart, checkout | `cart`, `checkout` |\n"
    "| orders | `order` (schema `sales`) |\n| payments | `payment` |\n| customers | `customer` |\n"
    "| compliance | `catalog` (`compliance_doc` and the publish gate, Part 2 §7.2) |\n"
    "| analytics | `reporting` |\n| admin | `admin` |\n"
    "| (not named before) | `enrichment`, `tax`, `fulfillment`, `review`, `content`, `marketing`, `notification`, `seo` |\n\n"
    "- `supplier` holds Sunsky transport, authentication, throttling, raw response capture and the supplier-order adapter. It must not contain storefront-specific business rules.\n"
    "- `media` handles ZIP acquisition, safe extraction, image validation and metadata.\n"
    "- `checkout` validates and orchestrates; it does not call the payment provider or Sunsky directly.\n\n"
    "No module reaches into another module's internals or tables. Other modules use only its facade, its DTO records and its events. `ApplicationModules.verify()` fails the build if one does (Part 2 §8.3).\n\n")

# ---------------------------------------------------------------- section 4
d.rep("The following is a logical schema. Final column types, constraints and indexes must be confirmed against actual Sunsky payloads and query patterns.",
      "The authoritative tables, columns and constraints are Part 2 §10. The table below is this handbook's logical view, mapped to them. Final column types and indexes are confirmed against actual Sunsky payloads and query patterns.")
cut("| Table | Purpose | Important fields |", "## 4.3 Database rules",
    "| Logical table | Purpose | Part 2 table |\n|---|---|---|\n"
    "| `supplier_item` | Latest normalised supplier SKU state | `supplier.product` |\n"
    "| `supplier_item_snapshot` | Historical supplier changes | `supplier.product_change` (90 days) |\n"
    "| `supplier_category` | Original supplier categories | `supplier.category` |\n"
    "| `store_category`, `category_mapping` | Luxtronics taxonomy and the mapping to it | `catalog.store_category`, `catalog.category_mapping` |\n"
    "| `product_family`, `product_variant` | Storefront product and its SKUs | `catalog.product`, `catalog.variant`, `catalog.variant_device` |\n"
    "| `product_content` | Customer-facing content | Columns on `catalog.product` (title, description, highlights, specs, `content_version`); no separate locale table until Hindi (Phase 7) |\n"
    "| `product_media` | Images and derivatives | `media.asset`, `media.product_asset`, `media.fetch_queue` |\n"
    "| `price_rule`, `price_quote` | Versioned pricing inputs and the computed price | `pricing.fx_rate`, `duty_rate`, `freight_rate`, `cost_profile`, `margin_profile`; `pricing.variant_price`, `pricing.price_history`; the checkout quote lives in `checkout.session` |\n"
    "| `availability_snapshot` | Availability evidence | No snapshot table: `supplier.product` (status, `lead_time_level`), `catalog.variant.availability`, `inventory.stock_level` |\n"
    "| `compliance_review` | Compliance evidence | `catalog.compliance_doc`, with the publication state `BLOCKED_COMPLIANCE` |\n"
    "| `sync_job`, `sync_checkpoint`, `sync_error` | Import jobs, resume points, failures | JobRunr tables, `supplier.sync_cursor`, `supplier.dead_letter` |\n"
    "| `customer` | Identity | `customer.customer`, `credential`, `identity` |\n"
    "| `cart` / `cart_item` | Cart | `cart.cart`, `cart.cart_item` |\n"
    "| `customer_order`, `order_line` | Orders | `sales.customer_order`, `sales.order_line` |\n"
    "| `supplier_order` | External order attempt | `fulfillment.supplier_order`, `supplier_order_line` |\n"
    "| `payment_transaction` | Payment lifecycle | `payment.payment`, `payment.webhook_inbox` |\n"
    "| `audit_event` | Sensitive and admin actions | `admin.audit_log` |\n\n")
d.rep("- Store money as integer minor units or a precise decimal with explicit currency. Never use binary floating point for money.",
      "- Store rupees as integer paise (`_paise`), supplier dollars as `numeric(12,4)` (`_usd`) and percentages as basis points (Part 2 §10.1). Never use binary floating point for money.")
d.rep("A crash before checkpoint advancement must safely replay the page. Upserts and deduplication must make replay idempotent.",
      "A crash before checkpoint advancement must safely replay the page. Upserts and deduplication must make replay idempotent. Part 2 §9.5 and §9.7 give the staging-table and `MERGE` design.")

# ---------------------------------------------------------------- section 5
d.rep("Do not spread Sunsky-specific request formats across catalogue services.",
      "Do not spread Sunsky-specific request formats across catalogue services. The library is `backend/sunsky-client` (Part 2 §9.1). Every call is a form-encoded POST signed with MD5 over the sorted parameter values (F1, F2), so the golden signing test comes first.")
d.rep("- pause on repeated 429/5xx/authentication failures;",
      "- pause on repeated errors. Sunsky reports errors as HTTP 200 with an error envelope, and throttling and invalid parameters both return an empty message (F3, F5), so count envelope errors and not only HTTP codes;")
d.rep("Do not let multiple app instances bypass the global rate limit. If the importer becomes distributed, use a single-owner lease or central limiter.",
      "Do not let multiple app instances bypass the global rate limit. If the importer becomes distributed, use a single-owner lease or central limiter. The gateway is Part 2 §9.3 (token bucket, lanes P0 to P4), and the soak test T-01 sets the real rate.")
d.rep("## 5.3 Initial ingestion sequence\n",
      "## 5.3 Initial ingestion sequence\n\nThese are ingestion steps, not project phases. The only phase numbers are those of §17.\n")
d.rep("**Phase 0 — contract validation**", "**Step 1 — contract validation** (project Phases 0–2; spikes T-01 to T-05)")
d.rep("**Phase 1 — controlled pilot**", "**Step 2 — controlled pilot** (project Phase 2)")
d.rep("**Phase 2 — partitioned backfill**", "**Step 3 — partitioned backfill**")
d.rep("**Phase 3 — incremental updates**", "**Step 4 — incremental updates**")
d.rep("**Phase 4 — controlled scale**", "**Step 5 — controlled scale**")
d.rep("- deterministic sort order if supported;",
      "- no sort parameter exists; with `gmtModifiedStart` results arrive in ascending order (F9), so test that order rather than assume it;")
d.rep("- unknown status: quarantine and alert; do not infer.",
      "- unknown status, including documented status 4 (\"Hidden, too old\"): quarantine and alert; do not infer (Part 2 §A2).")

# ---------------------------------------------------------------- section 7
d.rep("Use independent state dimensions.\n",
      "Use independent state dimensions. In Part 2 they are stored as: discoverable = `catalog.publication.state` (`PUBLISHED`, or `SUPPRESSED` shown as unavailable); purchasable = `catalog.variant.availability` plus a live quote for import lines; indexable = `catalog.product.is_indexable` (quality score at or above the index threshold, Part 2 §17.1).\n")
d.rep("- current supplier availability is verified;",
      "- for import lines, current supplier availability is verified by the live quote at checkout (Part 2 §13.2); for stocked lines, own stock covers it;")

# ---------------------------------------------------------------- section 8, 9, 10
d.rep("The actual formula, tax base, customs method and margin policy must be approved by the client and qualified finance/customs professionals.",
      "The actual formula, tax base, customs method and margin policy must be approved by the client and qualified finance/customs professionals. **This sketch is not the implementation spec.** The formula to implement is Part 2 §12.2: the payment fee is charged on the gross amount, margin is a share of the net price, the account discount (F20) and the freight table (T-10) are inputs, and import IGST is shown both ways.")
d.rep("Use clear language and avoid false precision.\n",
      "Use clear language and avoid false precision. Part 2 §13.2 gives the exact values (`IN_STOCK`, `IMPORT_ON_ORDER`, `ON_REQUEST`, `UNAVAILABLE`) and what the storefront shows for each.\n")
cut("Keep Luxtronics order status separate from supplier order status and payment status.", "Never assume a customer payment guarantees a supplier order.",
    "Keep three state machines separate: customer order lines, supplier orders and payments. The authoritative diagrams are Part 2 §13.6.\n\n"
    "Customer order lines: `PENDING_PAYMENT → CONFIRMED →` then either `ALLOCATED_STOCK` (stocked) or `AWAITING_SUPPLIER → SUPPLIER_ORDERED → IN_TRANSIT_INTL → IN_CUSTOMS → RECEIVED` (import), then `PACKED → SHIPPED → DELIVERED`. Exits: `CANCELLED`, `RTO`, `RETURN_REQUESTED`, `RETURNED`, `REFUNDED`. The order's status is rolled up from its lines.\n\n"
    "Supplier orders: `DRAFT → REVIEW → APPROVED → SUBMITTING → SUBMITTED → PAID → SHIPPED`, with `FAILED`, `UNKNOWN_OUTCOME` and `CANCELLED` (cancellation procedure pending S-18).\n\n")
d.rep("Record per-SKU image state: `NOT_REQUESTED`, `QUEUED`, `DOWNLOADING`, `VALIDATING`, `READY`, `FAILED`, `RETRY_WAIT`, `RIGHTS_BLOCKED`.",
      "Record per-SKU image state: `NOT_REQUESTED`, `QUEUED`, `DOWNLOADING`, `VALIDATING`, `READY`, `FAILED`, `RETRY_WAIT`, `RIGHTS_BLOCKED`. This is the minimum. The real queue is `media.fetch_queue` (Part 2 §10.2, §16); keep these states or map them to its states.")

# ---------------------------------------------------------------- section 11, 12
d.rep("Do not claim bestseller ranking without sales data.",
      "The search design is Part 2 §15: behind a `SearchPort`, PostgreSQL full-text first (D-07). Do not claim bestseller ranking without sales data.")
d.rep("- help/contact/shipping/returns/privacy/terms pages.\n",
      "- help/contact/shipping/returns/privacy/terms pages;\n- device hubs, brand pages, collections and guides, as in the URL map of Part 2 §14.1.\n")
d.rep("- warranty/returns information approved by the client;\n",
      "- warranty/returns information approved by the client;\n- the legal declarations block: importer, country of origin, net quantity, MRP where applicable and customer care (Part 2 §14.2);\n")
cut("Use versioned, documented endpoints. The exact route prefix can be adapted to the repository.", "API rules:",
    "The contract is Part 2 §26 (conventions, endpoints, errors, idempotency). The OpenAPI file generated from the backend is the source of truth for clients (Part 2 §25.1). "
    "Base paths: `/api/v1` (storefront), `/admin/api/v1` (staff, Part 2 §26.3) and `/webhooks/{provider}`. The endpoints a developer meets first:\n\n"
    "```text\n"
    "GET    /api/v1/categories/{path}\n"
    "GET    /api/v1/products/{id}\n"
    "GET    /api/v1/search\n"
    "POST   /api/v1/availability/check\n"
    "POST   /api/v1/checkout/sessions\n"
    "POST   /api/v1/checkout/sessions/{id}/place-order      (idempotent)\n"
    "POST   /api/v1/payments/razorpay/verify\n"
    "```\n\n")
d.rep("- use DTOs, not JPA entities;",
      "- use DTO records, never database rows or aggregates directly (there is no JPA, D-36);")
d.rep("- document request/response examples in OpenAPI.",
      "- document request/response examples in OpenAPI;\n- return errors as RFC 9457 `application/problem+json` with a stable `code` (Part 2 §26.1).")

# ---------------------------------------------------------------- section 13, 14
d.rep("Implement payment only after provider, merchant account, settlement, refund and webhook requirements are approved.\n",
      "Implement payment only after provider, merchant account, settlement, refund and webhook requirements are approved. Razorpay is the primary gateway (Part 2 D-17); the flow is Part 2 §19.2.\n")
d.rep("- password hashing using a modern adaptive algorithm if passwords are managed locally;",
      "- Argon2id for passwords (Part 2 LUX-043);")
d.rep("- secure, HttpOnly, SameSite cookies where cookie auth is used;",
      "- secure, HttpOnly, SameSite cookies with server-side sessions (Spring Session, Part 2 D-31);")
d.rep("- admin MFA where available;",
      "- admin sign-in only through Cloudflare Access plus TOTP (Part 2 D-10);")
d.rep("Create a threat model covering account takeover,",
      "Part 2 §20 and §21 add what this list lacks: DPDP rights handling, the CERT-In 6-hour incident report and 180-day India log retention (§20.6), and the compliance checklist.\n\nCreate a threat model covering account takeover,")

# ---------------------------------------------------------------- section 15, 16
d.rep("- malformed JSON;\n", "- malformed JSON;\n- empty HTTP 404 body (F4);\n- a new or missing response field (schema drift, F31);\n")
d.rep("- 429 response;",
      "- throttling shown as an HTTP 200 envelope with an empty error message (F3, F5), and a 429 if Sunsky ever sends one;")
d.rep("## 15.3 Release gates\n\n",
      "## 15.3 Release gates\n\nThese are the gates of Part 2 §A11 (G0 to G7) in developer terms. Part 2 Appendix E is the launch checklist.\n\n")
d.rep("- 2xx/4xx/5xx/429 counts;",
      "- HTTP status counts, and error-envelope counts by message (an empty message means throttling or invalid parameters, F5);")
d.rep("- last successful request.\n",
      "- last successful request;\n- schema-drift count (F31);\n- the rolling 180-day purchase total against the US$2,000 VIP line (F29, R-02).\n")
d.rep("Create alerts for stale sync,",
      "Dashboards and thresholds are Part 2 §22.9 and §9.11. Create alerts for stale sync,")

# ---------------------------------------------------------------- section 17, 18, 19
d.rep("| 1 Local platform foundation | 3–6 | G1 (part) |", "| 1 Local platform foundation | 3–6 | Checkpoint (no gate ID, as in Part 2 §A11) |")
d.rep("- later: 500k–1m;", "- later: about 1,000,000 (Stage C of Part 2 §7.4); Stage D only if the long tail earns it;")
d.rep("Do not force the schedule if supplier access",
      "This list is the optimistic end of the ranges in §17 (Phases 0–2 are 10–20 working days). Days 11–14 assume gate G1 is closed: the soak test T-01 is recorded and S-13, S-14 and S-15 are answered. If not, spend those days on the blockers instead.\n\nDo not force the schedule if supplier access")
d.rep("- evidence required for completion.\n",
      "- evidence required for completion.\n\nPart 2 §24.5 is the full Definition of Done. It adds accessibility, dark-pattern and expand-and-contract migration checks. Where the two differ, Part 2 wins.\n")

# ---------------------------------------------------------------- section 20, 23, 24
d.rep("- Never take payment when price/availability verification fails.",
      "- Never take payment for an import line whose live quote failed (Part 2 §A6, §13.2).")
d.rep("11. **Checkout:** if live price/availability cannot be verified, do not charge. Use enquiry/pending confirmation.",
      "11. **Checkout:** if live price/availability cannot be verified, do not charge. Use enquiry/pending confirmation. For import lines the check is the live quote at checkout (Part 2 §13.2); stocked lines depend on own stock.")
d.rep("24. **Legal and tax items:**",
      "25. **Layout, modules and tables:** the repository layout, the module names and the table names are Part 2 §25, §8.3 and §10. Sections 3 and 4 of this handbook map their older names to them.\n"
      "26. **Sessions:** Spring Session on PostgreSQL (JDBC) at the Lean and Launch tiers, on Valkey at the Scale tier (Part 2 D-06, D-31).\n"
      "27. **Search and facet pages:** one indexing signal per URL. Single facets are `noindex,follow`; multi-select, sort and `/search` are blocked in `robots.txt` (Part 2 §17.1).\n"
      "24. **Legal and tax items:**")
d.save()
