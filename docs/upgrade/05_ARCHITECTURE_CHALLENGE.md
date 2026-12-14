# Luxtronics: Independent Architecture Challenge (Phase 4)

**Status:** Phase 4 output, 13 Dec 2026. Source documents unchanged.
**Question tested:** is the Part 2 §B (v2.0) design the right design for *this* project, at *this* stage, with *this* evidence?
**Method:** three alternatives are compared on the same weighted criteria. Scores are judgements from the evidence in `01`–`04`, not benchmarks. No performance number in this file was measured; where a number is used it is a Sunsky fact (F-ID) or a plan figure, and is labelled.

## 1. What the architecture must do (requirements that do not change with the design)

| # | Requirement | Evidence |
|---|---|---|
| R1 | Mirror a supplier catalogue of 2,167,019 valid SKUs (3,367,003 total) and keep it current without exceeding an unproven rate limit | F1, F6, F13 |
| R2 | Publish only a curated, compliant subset; discoverable, purchasable and indexable are separate states | Part 1 §7, I-06 |
| R3 | Never place a real supplier order by accident; an unknown outcome is never retried blindly | F-no-cancel, L-01, L-06 |
| R4 | Price from landed cost including freight, duty, GST and payment fees, with a quote that expires | F-01, F-08, L-07 |
| R5 | Honest delivery promise per fulfilment type (stock vs import-on-order) | G-03 |
| R6 | Images only within rights and quota | F19, I-07 |
| R7 | One small team can build and run it; the project is not funded for a platform team | N-01, O-02 |
| R8 | Handle Indian payments, GST invoices, DPDP and CERT-In duties | X-04…X-09 |
| R9 | Be extendable from a 2–5k SKU pilot to ~1M published SKUs without a rewrite | Part 1 phases 2–8 |

## 2. Three alternatives

### Alternative A: v2.0 as written ("full production platform")

Java 25 / Spring Boot 4.2 / Spring Modulith; PostgreSQL 18 on RDS Multi-AZ; Valkey 8; two Meilisearch CE nodes on EC2; R2/S3 + imgproxy; ECS Fargate; Cloudflare; Vercel; Bucket4j limiter; JobRunr + ShedLock. Mirror every row, publish in Stages A/B/C.

### Alternative B: lean modular monolith with a measured scale-up path ("Part 1 lean layer, hardened")

One Spring Boot modular monolith (Spring Modulith modules, one deployable) plus one worker process from the same image. One PostgreSQL instance (single-AZ with PITR backups at the pilot; Multi-AZ at launch gate). Search starts on PostgreSQL full-text plus one Meilisearch CE instance only if the T-08 benchmark requires it. Valkey only when T-09 shows a need (the first rate-limit state lives in PostgreSQL). Next.js storefront on a managed host. Images: object storage + CDN transforms, quota-gated. The mirror is a normalised table with a published subset; Stages A/B/C remain but are gated by measurements, not dates.

### Alternative C: buy the storefront, build the connector ("platform + sync service")

A hosted commerce platform (for example Shopify, or an open-source headless engine) provides cart, checkout, accounts, taxes and admin. A small Luxtronics service imports the Sunsky catalogue, prices it, and pushes only the published subset into the platform through its API; supplier ordering is a separate service triggered by order events.

## 3. Component and flow diagrams

### 3.1 Alternative A (v2.0)

```mermaid
flowchart LR
  subgraph Edge
    CF[Cloudflare]
    VE[Vercel: Next.js]
  end
  subgraph AWS_ap-south-1
    ALB[ALB]
    API[ECS Fargate: Spring Boot API]
    WRK[ECS Fargate: JobRunr workers]
    RDS[(RDS PostgreSQL Multi-AZ)]
    VK[(Valkey)]
    MS1[(Meilisearch node 1)]
    MS2[(Meilisearch node 2)]
    S3[(R2/S3 + imgproxy)]
  end
  SUN[Sunsky Open API]
  CF --> VE --> ALB --> API
  API --> RDS
  API --> VK
  API --> MS1
  API --> MS2
  WRK --> RDS
  WRK --> SUN
  WRK --> S3
```

### 3.2 Alternative B (lean modular monolith)

```mermaid
flowchart LR
  VE[Next.js storefront] --> API
  subgraph One_codebase_two_processes
    API[Spring Boot API: modules catalogue, pricing, orders, payments]
    WRK[Worker: sync, images, search indexer, reconciliation]
  end
  API --> PG[(PostgreSQL: mirror, outbox, jobs, rate-limit state)]
  WRK --> PG
  WRK -->|read-only, 1 call per 1.5 s until T-01 says otherwise| SUN[Sunsky Open API]
  API -. only if T-08 requires .-> MS[(Meilisearch CE x1)]
  WRK --> OBJ[(Object storage + CDN)]
  API -->|createOrder behind a feature flag, default OFF, WireMock in all tests| ORD{Supplier order gate}
  ORD -.->|only after C-23 and S-17/S-18/S-19| SUN
```

### 3.3 Alternative C (platform + connector)

```mermaid
flowchart LR
  SUN[Sunsky Open API] --> SYNC[Luxtronics sync service + PostgreSQL mirror]
  SYNC -->|published subset only| PLAT[Hosted commerce platform: cart, checkout, tax, admin]
  PLAT --> SF[Platform storefront or headless Next.js]
  PLAT -->|order webhook| ORDSVC[Supplier-order service]
  ORDSVC -.->|gated| SUN
```

## 4. Weighted decision matrix

Weights sum to 100. Scores 1 (poor) to 5 (strong) are the assessor's judgement; the reason column states the evidence so the Owner can disagree with a score, not just the total.

| Criterion | Wt | A v2.0 | B lean monolith | C platform + connector | Reason for the scores |
|---|---|---|---|---|---|
| Fit with proven Sunsky constraints (rate, no cancel, no stock qty) | 15 | 3 | 5 | 3 | A and B both can model it; B starts on the proven-slow rate and a gated `createOrder`. C inherits platform order rules that assume stock and cancel. |
| Cost to build and run at pilot | 12 | 2 | 5 | 4 | A needs Multi-AZ RDS, 2 search nodes, Fargate, Vercel from day one (plan run cost range US$335+/month vs a lean start; see `02` O-01). C has platform fees and a catalogue-size limit risk. |
| Time to a safe pilot (2–5k SKUs) | 12 | 2 | 4 | 4 | C ships checkout fastest; B needs its own checkout but Part 1 phases 0–7 are 45–94 working days (N-01). A adds infra work first. |
| Ability to scale to ~1M published SKUs | 10 | 5 | 4 | 2 | A designed for it. B has a gated path (search engine, read replica, partitioning). Hosted platforms usually have product-count and API-rate limits at that size (OPEN: vendor limits; X-09). |
| Fit for Indian payments, GST invoice, COD, local shipping | 10 | 4 | 4 | 3 | A/B build exactly what India needs (GST invoice series, COD rules). C depends on India-capable plug-ins (OPEN). |
| Control of pricing, availability, eligibility rules | 10 | 5 | 5 | 2 | Eligibility, quote expiry, landed-cost pricing and `UNKNOWN_OUTCOME` are custom logic; C must push them through a platform model. |
| Operational risk and bus factor | 8 | 2 | 4 | 4 | A has 8+ moving parts for a small team; B has two processes and one database; C offloads checkout operations. |
| Security and compliance surface (PCI, DPDP, CERT-In logs) | 8 | 3 | 4 | 4 | Fewer components means fewer logs and secrets to govern (B). C's platform holds payment data but also holds customer data abroad (OPEN: location; P-10). |
| Reversibility / lock-in | 7 | 4 | 5 | 2 | B can adopt A's components one at a time. Moving off a platform means re-platforming checkout and customers. |
| Delivery risk from unverified facts | 8 | 2 | 4 | 3 | A depends on measured freshness and a rate that was tested for minutes (C-01). B delays each commitment to a gate. C depends on unknown platform limits. |
| **Weighted score (out of 5)** | 100 | **3.17** | **4.44** | **3.13** | computed below (script-checked) |

Computation (weight × score ÷ 100):

- A: (15×3 + 12×2 + 12×2 + 10×5 + 10×4 + 10×5 + 8×2 + 8×3 + 7×4 + 8×2) ÷ 100 = (45+24+24+50+40+50+16+24+28+16) ÷ 100 = 317 ÷ 100 = **3.17**
- B: (15×5 + 12×5 + 12×4 + 10×4 + 10×4 + 10×5 + 8×4 + 8×4 + 7×5 + 8×4) ÷ 100 = (75+60+48+40+40+50+32+32+35+32) ÷ 100 = 444 ÷ 100 = **4.44**
- C: (15×3 + 12×4 + 12×4 + 10×2 + 10×3 + 10×2 + 8×4 + 8×4 + 7×2 + 8×3) ÷ 100 = (45+48+48+20+30+20+32+32+14+24) ÷ 100 = 313 ÷ 100 = **3.13**

### Sensitivity check

| Test (recomputed by script) | A | B | C |
|---|---|---|---|
| Base weights | 3.17 | 4.44 | 3.13 |
| Double the weight of "ability to scale to ~1M SKUs" (10 → 20, then renormalised) | 3.34 | 4.40 | 3.03 |
| Ignore cost and time-to-pilot entirely (unlimited budget) | 3.54 | 4.42 | 2.86 |
| Optimistic platform: C gets 5 on India fit and 4 on control | 3.17 | 4.44 | 3.53 |
| Pessimistic B: B loses one point on each of cost, time-to-pilot, scalability and delivery risk | 3.17 | 4.02 | 3.13 |

B ranks first in all five cases. The result is a ranking by judgement, not a measurement; the Owner may re-weight in `docs/architecture/adr/`.

## 5. Challenge to specific v2.0 decisions

| v2.0 decision | Challenge | Verdict |
|---|---|---|
| Two Meilisearch CE nodes for HA | Meilisearch's own docs state replication and sharding need the Enterprise Edition (BUSL-1.1), which is not free for production (X-02). Two CE nodes are two independent copies, not a replicated cluster. | **Change.** One search instance at launch with rebuild-from-database; HA is a later, costed decision. |
| RDS Multi-AZ + read replica from day one | Needed only when downtime has a cost. A pilot with no paying customers does not meet that test. | **Defer to the launch gate** (J-01). |
| Valkey in the first release | No measured need. Rate-limit and sessions can live in PostgreSQL at pilot scale. | **Defer** until T-09/T-08 show load. |
| ECS Fargate + ALB + Cloudflare + Vercel | Four networking layers for a small team. | **Simplify** to one backend host class and one edge layer; compare in `J` ADR. |
| Mirror everything (3.37M rows) | Storage is cheap, but the sync that keeps it fresh is bounded by an unproven rate (F6). | **Keep the mirror, gate the full backfill** behind T-01. |
| Stages A/B/C by catalogue size | Stage gates should be measurements (freshness SLI, error rate, margin), not counts. | **Re-gate by measurement** (D-01, T-18). |
| Bucket4j limiter at 1 call per 1.5 s | The slow rate is the only tested safe region. | **Keep as the default**, raise only after T-01. |
| `createOrder` first production order is a live test | No cancel API; the account is VIP-sensitive. | **Remove.** Live ordering is gated by C-23 and S-17/S-18/S-19. |
| Pricing formula `net = landed ÷ (1 − pct_costs)` then GST | Mathematically sound. The *example* hides a freight placeholder. | **Keep formula, replace the example** with a measured freight table (T-10). |

## 6. Recommendation

**Adopt Alternative B as the authoritative architecture**, with these named upgrade triggers so it can grow into A's components without a rewrite:

| Trigger (measured) | Adds |
|---|---|
| T-08 shows PostgreSQL FTS misses the search p95 target at the stage's document count | One Meilisearch CE instance, rebuilt from PostgreSQL |
| T-09 shows nightly delta bursts raise API latency beyond the SLO | A read replica or a separate worker database role |
| First paying customers (G6) | Multi-AZ database, automated restore drill |
| T-01 proves a higher sustained rate | Higher sync concurrency, not a new component |
| Product count above the T-08 limit | Search cluster under a commercial licence, or an alternative engine |

Alternative C is **kept as the documented fallback** if the Owner decides, at C-26/C-34, that the team cannot build checkout (it scores close to A and is a viable emergency exit, not the recommendation).

**This recommendation is not an approved decision.** It becomes a decision only when the Owner approves C-34 and the ADR is filed. The fulfilment model (C-01) is independent of this choice and is also not assumed.

## 7. Decision records to file (proposed)

| ADR | Title | Depends on |
|---|---|---|
| ADR-001 | Authoritative architecture: modular monolith (B) | this file, C-34 |
| ADR-002 | Search: PostgreSQL FTS first, Meilisearch only on T-08 | T-08 |
| ADR-003 | Availability and HA by gate | J-01, G6 |
| ADR-004 | Supplier ordering: gated, WireMock only until C-23 | C-23, S-17 |
| ADR-005 | Frontend baseline | T-12, C-35 |
| ADR-006 | Pricing model and freight source | T-10, S-26 |

## 8. Limits of this challenge

- Scores are judgement. Two reasonable reviewers could move individual cells by one point; the sensitivity table shows the ranking survives such moves.
- Hosted-platform limits (product count, API rate, India checkout features) were not verified (X-09 covers vendor pricing only). If C is ever considered seriously, a spike is needed.
- Cost figures are the plan's own; this phase did not re-price AWS (Phase 5 could not read the Mumbai price table).
