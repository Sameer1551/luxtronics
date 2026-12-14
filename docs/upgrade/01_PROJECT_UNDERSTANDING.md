# Luxtronics: Project Understanding (Phase 1)

**Status:** Phase 1 output of the master-plan quality upgrade. Dated 13 Dec 2026.
**Scope:** This file only records what the two documents say. It changes neither source document and does not yet verify any claim externally (that is Phase 5).
**Sources read:**
- `Luxtronics_Part_1_Developer_Implementation_Handbook.md` (4,889 lines), read in full.
- `Luxtronics_Part_2_Complete_Master_Project_Plan.md` v3.1 (5,359 lines), read directly in full except §8–§30 and §32.
- Part 2 §8–§30 and §32 were read through Part 1's embedded copy. A whitespace-normalised diff showed the copy is identical to Part 2 (ratio 1.0).
- Not yet read: `newplan.md`, `plan.md`, `SUNSKY_API_COMPLETE_AUDIT.md`, `EXISTING_SITE_AUDIT.md`. They are the cited sources of the F1–F32 facts and are read in Phase 2.

**Evidence labels used here (the documents' own scheme):** CONFIRMED, MEASURED, ASSUMPTION, OPEN, DECISION.

---

## 1. Business context

| Item | What the documents say |
|---|---|
| Brand | Luxtronics, "The Electronics Edit", luxtronics.in, an Indian electronics and accessories brand |
| Existing channels | Amazon, Flipkart, Walmart, JioMart, Etsy, IndiaMART |
| Current own site | A showcase with a WhatsApp quotation flow, no checkout |
| Goal | A custom full e-commerce store that Luxtronics owns end to end: experience, product quality, pricing, compliance decisions, payment workflow, fulfilment promise and support (Part 2 §D) |
| Supply sources | (a) Own catalogue, e.g. rugged phones stocked in India (Noida). (b) The Sunsky Open API catalogue (Shenzhen wholesaler) |
| Fulfilment baseline in the old plan | Hybrid: stocked items plus import-on-order. **The Noida warehouse and the hybrid model are not confirmed** (Part 2 §A6, Part 1 §9.2) |
| Market | India: INR pricing, GST, BIS/WPC/TEC, Legal Metrology, E-Commerce Rules 2020, CCPA dark patterns, EPR, DPDP, CERT-In |

## 2. Document set and structure

### Part 2, Master Plan v3.1 (the "comprehensive" edition)
- **Section A, binding decisions and corrections (A1–A9):** says it overrides later conflicting text.
- **Section B:** the full original v2.0 plan §1–§38, unchanged. It includes the decision log D-01…D-37, risks R-01…R-22, client questions C-01…C-22, Sunsky questions S-01…S-25, professional questions P-01…P-16, and tickets LUX-010…LUX-075.
- **Section C:** governance and change control (C1–C4). **Section D:** delivery principle. **Section E:** a self-contained client decisions checklist.

### Part 1, Developer Handbook v1.0
- **§0–§21:** the new lean, evidence-first rules.
- **§22:** a verbatim copy of old-plan sections 8–30 and 32, with numbering collisions.
- **§23:** a 16-item correction register. **§24:** how to use Part 1 with Part 2.

### How they relate today
- Part 1 says Part 2 wins. Part 2 §A says it takes precedence over its own later text. Part 2 §C1 says Part 1 controls implementation.
- Both files carry the superseded v2.0 design underneath the new correction layer. This is the main structural defect found in the first audit.

## 3. Sunsky supplier facts (Part 2 §4, F1–F32; all from the 12–13 Dec 2026 audit)

| Area | Fact | Label |
|---|---|---|
| Transport | All calls are POST, form-encoded, to `https://open.sunsky-online.com/openapi/{endpoint}` | CONFIRMED |
| Signing | MD5 of parameter values sorted by name, then `@`, then the secret | CONFIRMED |
| Responses | HTTP 200 for errors; `result: success\|error`; `Content-Type` is `text/html` | CONFIRMED |
| Errors | An empty error message means throttling or invalid parameters | CONFIRMED |
| Rate | A call every 0.6–1 s failed 35% of the time; every 1.5 s failed 0%. Concurrency limit unknown | MEASURED / OPEN |
| Latency (p50) | Search 4.2 s on shallow pages and 15.8 s at pages 1,000–9,999; detail 303 ms; image ZIP ~2.5 s | MEASURED |
| Paging | `pageSize` max 100; no sort parameter; ~1,000,000-result cap, after which a clamped page repeats silently with `success` | CONFIRMED |
| Catalogue size | 2,167,019 valid SKUs; 3,367,003 total; 3,416 categories (20 / 489 / 2,907 by level) | MEASURED |
| Status values | 1 valid, 2 deleted, 3 out of stock | CONFIRMED |
| Stock | No stock quantities in the API | CONFIRMED |
| `leadTimeLevel` | 40.6% of valid SKUs have level 1; meaning unexplained | OPEN |
| Change feed | The whole catalogue was re-stamped on 10/14/2026; 47–71k daily changes; 71% land 00:00–03:00 Sunsky time; some arrive late with older timestamps | MEASURED |
| Timestamps | `MM/dd/yyyy HH:mm:ss`; zone unknown, assumed `Asia/Shanghai` | ASSUMPTION |
| Images | One ZIP per product (~891 KB, ~7.3 JPEGs). **API image quota unknown (F19, critical blocker).** Usage rights unconfirmed | OPEN |
| Price | Account price 3–10.7% below list; visible only through `getPricesAndFreights` | MEASURED |
| `createOrder` | Never tested; creates a real order; **no cancel or return API** | CONFIRMED |
| Callbacks | Unsigned | CONFIRMED |
| VIP | Needs ≥ US$2,000 of purchases per rolling 180 days; account at ~US$2,553 | CONFIRMED / OPEN (grace period) |
| Other | No API versioning; the Sunsky website blocks scraping | CONFIRMED |

**Standing safety constraint from project memory:** never call `order!createOrder.do` against the live API (use WireMock). The exposed Sunsky credentials must be rotated and live only in backend secrets, never in frontend code, env files, docs or memory.

## 4. The old (v2.0) technical design, as written

- **Frontend:** Next.js 16 / React 19 / Tailwind 4 storefront plus a separate Next.js admin app (cache components, tag revalidation).
- **Backend:** Java 25 / Spring Boot 4.2.x / Spring Modulith, one jar with `api` and `worker` roles, JobRunr + ShedLock, Spring Data JDBC, Flyway.
- **Data and infra:**
  - PostgreSQL 18 on RDS Multi-AZ; Valkey 8 on ElastiCache; Meilisearch CE ×2 on EC2.
  - R2 or S3 plus imgproxy; Cloudflare edge; Vercel storefront; ECS Fargate; OpenTofu.
  - Supplier gateway: Bucket4j on Valkey, 1 call per 1.5 s, priority lanes P0–P4.
- **Catalogue model:** mirror everything (about 3.4M rows) in `supplier.*`, then publish a curated subset in stages A (25–50k), B (250k), C (~1M), D.
- **Integrations:** Razorpay, Shiprocket, MSG91, a WhatsApp BSP, SES, Claude batch enrichment, Metabase, GA4.
- **Pricing:** `net = landed ÷ (1 − pct_costs)`, then × (1 + GST). The worked example is US$2.77 → ₹849.
- **Compliance classes:** NONE, BATTERY, EEE, BIS_CRS, WIRELESS_ETA, TEC_MTCTE, BRANDED, RESTRICTED.

## 5. The new (v3.x / Part 1) design principles

- Lean, evidence-first. Modular monolith, one importer worker, one search service.
- No distributed cache and no HA until measured.
- "Java LTS" and "PostgreSQL full-text or dedicated search" left open; Vite versus Next.js decided by a repository audit and ADR.
- Pilot of 2–5k SKUs. The pagination ceiling is handled by category/status partitioning plus page fingerprinting.
- Discoverable, purchasable and indexable are separate states.
- No payment if supplier verification fails. An unknown `createOrder` outcome becomes `UNKNOWN_OUTCOME` with no blind retry.
- No assumed warehouse. No flat 99.5% completeness threshold and no unproven 15-minute or 2-hour freshness SLA.
- Phases 0–8 with day ranges (about 45–94 working days in total), a 14-day starting checklist, `AGENTS.md` text and a 16-item correction register.

## 6. Delivery model

| Aspect | Part 1 | Part 2 |
|---|---|---|
| Phasing | Phases 0–8 in working days | Old Phases 0–7 and a 20-week team / 38-week solo-with-AI view (~70 person-weeks + 20% contingency) |
| Client gates | n/a | Phase 0 to Phase 7 sign-offs (Section E) |
| Success definition | Evidence per phase | Not catalogue size alone; accuracy, defensible prices, honest ETAs, compliance, safe ordering, manageable ops (§C4) |

## 7. Key open items carried by the documents

- **Supplier (S-01…S-25):** image quota and rights, rate and concurrency, time zone, `gmtModified` semantics, pagination ceiling, `leadTimeLevel`, `createOrder` test/cancel/idempotency, callback signing, VIP grace, duties/DDP.
- **Client (C-01…C-22):** warehouse, fulfilment model, COD and returns policy, budget and date, grievance officer, brand direction, object store.
- **Professional (P-01…P-16):** HSN/GST, customs broker, importer of record, EPR scope, BIS/WPC/TEC applicability, legal policies.

## 8. Repository state at the time of review

- Branch `main`, last commit `e19fe62`.
- The committed Next.js app in `frontend/` is deleted in the working tree. An uncommitted Vite prototype (`luxtronics-frontend3`) exists. `backend/` is empty.
- The documents disagree on which frontend is the starting point. This is an open decision, not yet an ADR.

## 9. What this file does not do

- It does not verify any Sunsky claim against the audit files.
- It does not verify any external fact (versions, tax, customs, compliance). That is Phase 5.
- It does not propose fixes. Phase 2 (audit register) is the next step.
