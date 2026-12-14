import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

# --- 1. Executive summary ---
d.rep("> - **Cost and time.** The store will cost roughly US$930–1,400 a month to run at full scale (about US$200–300 at a lean start). It takes about 20 weeks to build with a team of 3–4 people.",
"> - **Cost and time.** Running cost depends on the tier (§A4, §33): a lean pilot, a launch tier and a scaled tier, each with its own monthly range. Build time is one range with stated assumptions (§1.6, §32.1), not a single number. The Owner has not yet given a budget or a date (C-09, C-34).")

d.rep("- **Mirror.** Every Sunsky SKU, in every status, is copied into our PostgreSQL database.",
"- **Mirror.** Every valid and out-of-stock Sunsky SKU is copied into our PostgreSQL database. Deleted SKUs are kept as tombstones when the delta sync sees them. Completeness is checked per status and per partition (§A2).")

d.rep("""  | Stage | SKUs published | When |
  |---|---|---|
  | A (launch) | 25,000–50,000, hand-picked categories | Launch day |
  | B | 250,000 | When the gates in §7.4 pass |
  | C and D | Beyond 250,000 | Only if sales and search data justify it |""",
"""  | Stage | SKUs published | When |
  |---|---|---|
  | Pilot | 2,000–5,000 | Phases 2–5, before any paying customer |
  | A (launch) | 25,000–50,000, hand-picked categories | Only after the pilot report and the Stage A gates in §7.4 |
  | B | 250,000 | When the measured gates in §7.4 pass |
  | C and D | Beyond 250,000 | Only if sales and search data justify it |

  Sizes are counted on the valid catalogue after the `leadTimeLevel=1` default hide: 1,286,462 SKUs, not 2,167,019 (§A1).""")

d.rep("| **API speed** | Sunsky fails 35% of calls faster than about 1 call every 1.5 s [Confirmed]. That allows about 57,000 calls a day for everything: sync, images, quotes and orders. |",
"| **API speed** | At 0.6–1 s between calls the audit saw no errors for about 200 calls and then about 35% errors after roughly 10 minutes. At 1.5 s it saw 0% errors in a test lasting minutes [Measured]. Whether 1.5 s holds for hours is [Open] (S-01, T-01). If it holds, the ceiling is about 57,000 calls a day for everything: sync, images, quotes and orders. |")

d.rep("| Storefront | Next.js 16 (the committed app, kept and extended), React 19, Tailwind 4, server rendering with Cache Components |",
"| Storefront | Next.js 16, React 19, Tailwind 4, server rendering with Cache Components [Decision, pending ADR-005 after the repository audit, §A5] |")
d.rep("| Data | PostgreSQL 18 (AWS RDS Multi-AZ), Valkey 8 (Redis-compatible), Meilisearch (storefront search) |",
"| Data | PostgreSQL 18 (managed: single-AZ with point-in-time backups at the pilot, Multi-AZ at the launch gate). Search in PostgreSQL full-text first; one Meilisearch Community instance only if benchmark T-08 requires it. Valkey only at the Scale tier (§A4). |")

d.rep("### 1.5 How orders get fulfilled (client decision, recommendation below)\n\nRecommended **hybrid** model [Decision, to be confirmed by the client]:\n- **Stocked, fast-ship.** Bestsellers are held in the Noida warehouse. These keep today's promises: 2–4 day delivery, COD, 7-day replacement.",
"### 1.5 How orders get fulfilled (client decision; nothing below is approved)\n\nCandidate **hybrid** model [Assumption, not approved: C-01, C-08, C-25]:\n- **Stocked, fast-ship.** Bestsellers held in a warehouse the Owner confirms. Only these may keep today's promises: 2–4 day delivery, COD, 7-day replacement.")
d.rep("  - Promise: about 10–20 days.\n  - Prepaid only.\n  - Labelled clearly on every page.",
"  - Promise: a date range from the §13.3 formula. With the plan's own example ranges that is **12–27 days**, and **15–30 days** with Sunsky's cheapest freight method. The earlier \"10–20 days\" is withdrawn.\n  - Prepaid only.\n  - Labelled clearly on every page.\n  - Needs an importer of record, customs broker, receiving and QC (§A10) before it can be sold.")

# 1.6 timeline table and cost lines
a=d.text.index("### 1.6 Timeline and cost")
b=d.text.index("### 1.7 What must happen before any code")
new16 = """### 1.6 Timeline and cost

One phase table governs (§A11). Effort is from the Part 1 phase plan; calendar time depends on who builds.

| Phase | Name | Effort (working days, Part 1) | Output |
|---|---|---|---|
| 0 | Repository and decision baseline | 2–4 | Repository audit, ADRs, Sunsky questions sent, accounts |
| 1 | Local platform foundation | 3–6 | Skeleton apps, local stack, Sunsky client with WireMock |
| 2 | Sunsky connector and pilot importer | 5–10 | Rate-limited connector, pilot import of 2–5k SKUs |
| 3 | Catalogue and family model | 5–10 | Product groups, categories, content |
| 4 | Images, search, storefront | 10–20 | Media pipeline, search, PLP and PDP |
| 5 | Price, availability, eligibility | 5–12 | Pricing engine, eligibility and compliance gates |
| 6 | Accounts, cart, payment, orders (test mode) | 10–20 | Checkout, payments, invoices, order state machine |
| 7 | Operations, security, launch | 5–12 | Runbooks, hardening, backup drill, launch |
| 8 | Scale | open-ended | Only measured triggers (§A4) |
| | **Total phases 0–7** | **45–94** | |

**Calendar range (one range, stated assumptions) [Estimate]:**

| Basis | Staffing | Calendar | What it assumes |
|---|---|---|---|
| Part 1 effort basis | One developer with AI coding agents, full-time | about 9–19 weeks | The 45–94 working days above; no external waits; no rework |
| Part 2 solo basis | One developer with AI help | about 38 weeks | Adds hardening, rework, testing and review time |
| Part 2 team basis | Team of 3–4 (about 70 person-weeks) | about 20 weeks | Parallel work; coordination cost |

The three bases disagree by about 2×, and none has evidence behind it. Re-base after Phase 2 (the pilot gives the first real velocity). External waits (Sunsky answers, IEC, GST, certificates, EPR, customs broker) sit on a separate critical path (§32.1) and can extend any basis.

- **Optional early win.** After the storefront is working (Phase 4), go live read-only with "Enquire on WhatsApp" instead of checkout, if the Owner approves (C-26). Google starts indexing earlier.
- **Running cost.** Three tiers, scope stated per line in §33. Figures there are plan estimates; AWS prices were not re-verified (`06_EXTERNAL_FACT_VERIFICATION.md`).
- **Development cost.** Not stated until the Owner gives rates (C-34); §33 gives person-weeks and a rate-times-effort formula.
- **Hidden business cost.** Keeping API access needs **at least US$2,000 of Sunsky purchases every rolling 180 days** (VIP tier) [Confirmed from the Sunsky site; the account was at about US$2,553 at the audit date]. That is about US$335 a month of buying and is a purchasing commitment, not a software fee (§A9).

"""
d.text=d.text[:a]+new16+d.text[b:]; d.n+=1

d.rep("""5. **Resolve the repository state.** The working tree deletes the committed Next.js app and replaces it with an uncommitted Vite prototype. Preserve both before restructuring (§25.7).""",
"""5. **Resolve the repository state.** The working tree deletes the committed Next.js app and replaces it with an uncommitted Vite prototype. Back up and preserve both before restructuring (§A5, §25.7).
6. **Decide whether any live supplier order may ever be placed** (C-23). Until that is answered in writing, none is (§A6).""")

# --- KPI ---
d.rep("| Catalogue freshness: supplier price and status changes live on site | 95% within 2 h | Sync monitor |",
"| Catalogue freshness: time from a change appearing in the Sunsky list to it being visible in our database (SLI, §A3) | Set after the pilot baseline; no target until then | Sync monitor |")

# --- Facts labels ---
d.rep("| F6 | Rate | Calls every 0.6–1 s: 35% fail. Calls every 1.5 s: 0% fail. Concurrency limit unknown. | [Confirmed] / [Open] | A global limiter at 1 call per 1.5 s, adaptive (§9.3) |",
"| F6 | Rate | Calls every 0.6–1 s: no errors for about 200 calls, then about 35% errors after roughly 10 minutes. Calls every 1.5 s: 0% errors in a test lasting minutes. Concurrency limit unknown. | [Measured: minutes-long tests] / [Open: hours-long behaviour] | A global limiter at 1 call per 1.5 s, adaptive (§9.3). A multi-hour soak test (T-01) comes before the backfill. |")
d.rep("| F7 | Latency (p50) | Search with 100 per page, pages under 1,000: 4.2 s. Pages 1,000–9,999: 15.8 s. Detail: 303 ms. Image ZIP: about 2.5 s. | [Confirmed] | Keep pages shallow. Budget time as well as calls. |",
"| F7 | Latency (p50) | Search with 100 per page, pages under 1,000: 4.2 s. Pages 1,000–9,999: 15.8 s. Detail: 303 ms. Image ZIP: about 2.5 s. | [Measured: one residential Windows connection; production latency from Mumbai is Open, T-05] | Keep pages shallow. Budget time as well as calls. |")
d.rep("| F11 | Batch publishing | About 71% of changes are stamped 00:00–03:00 Sunsky time. Some appear later with older timestamps. | [Confirmed] | Re-scan an overlap window of at least 24 h every night |",
"| F11 | Batch publishing | About 71% of changes are stamped 00:00–03:00 Sunsky time. Some appear later with older timestamps. | [Measured: one day, 71,127 changes; 5 late products] | Re-scan an overlap window of at least 24 h every night [Estimate] |")
d.rep("| F12 | Timestamps | Format `MM/dd/yyyy HH:mm:ss` with no zone. The zone is unknown, but not more than about 10 h behind UTC. | [Confirmed] / [Open] | Store the raw string and parse it with a configurable zone, assumed to be `Asia/Shanghai` |",
"| F12 | Timestamps | Format `MM/dd/yyyy HH:mm:ss` with no zone. The audit saw two conflicting signals: an echo consistent with UTC−5, and a website shipping cut-off in GMT+8. | [Confirmed: format] / [Open: zone, S-06] | Store the raw string and parse it with a configurable zone, assumed to be `Asia/Shanghai`. Test both zones (M-03). |")
d.rep("| F20 | Account price | Prices are USD with 4 decimals. The account price is 3–10.7% below list and only visible through `getPricesAndFreights`. | [Confirmed] | Learn the discount by sampling (§9.4, J7) |",
"| F20 | Account price | Prices are USD with 4 decimals. The account price is 3–10.7% below list and only visible through `getPricesAndFreights`. | [Measured: 13 quotes] | Learn the discount by sampling at least 500 quotes before any price is published (§9.4, J7, T-11) |")
d.rep("| F25 | Orders | `createOrder` creates a **real** order (`shipment` = drop or wholesale, `useBalanceOnly`). Never tested. Account balance is 0. | [Confirmed] (balance) / untested | Supervised ordering, never auto-retried (§9.10) |",
"| F25 | Orders | `createOrder` creates a **real** order (`shipment` = drop or wholesale, `useBalanceOnly`). Never tested; the response shape has never been seen. Account balance is 0. | [Documented, never observed] / balance [Confirmed] | No live call until §A6 conditions are met. Gated, never auto-retried (§9.10) |")
d.rep("| F29 | Access | API access needs VIP: at least US$2,000 of purchases in the last 180 days. The account is at about US$2,553. | [Confirmed] | VIP spend tracker and alerts |",
"| F29 | Access | API access needs VIP: at least US$2,000 of purchases in the last 180 days. The account was at about US$2,553 over 1 Sep–10 Dec. | [Confirmed from the website] / account level [Measured at the audit date]; what counts as a purchase and when the level is re-checked is [Open] (S-05) | VIP spend tracker and alerts |")

# --- Decisions ---
d.rep("| D-04 | Java 25 LTS, Spring Boot 4.2.x, Spring Modulith modular monolith. One artifact with two roles, `api` and `worker`. | Simple to run, strong boundaries, easy to split later. Matches the earlier Spring Boot decision. | One module needs independent scaling. Extract it then. |",
"| D-04 | Java 25 LTS, the latest Spring Boot 4.2 patch, Spring Modulith modular monolith. One artifact with two roles, `api` and `worker`. | Simple to run, strong boundaries, easy to split later. Java 25 has Premier Support to Sep 2030 [Verified-P]; Boot 4.2 is the line with OSS support to Dec 2027 [Verified-S]. Plan a Boot upgrade within 12 months. | One module needs independent scaling. Extract it then. |")
d.rep("| D-05 | PostgreSQL 18 on RDS Multi-AZ | Mature. JSONB for `raw_json`, partitioning, `pg_trgm`. PostgreSQL 19 shipped in Nov 2026; adopt it from 19.2+. | Write load outgrows one primary |",
"| D-05 | PostgreSQL 18, managed. Single-AZ with point-in-time backups in the lean tier; Multi-AZ from the launch gate (§A4). | Mature. JSONB for `raw_json`, partitioning, `pg_trgm`. Community support to about Nov 2030 [Verified-S, inferred]. A newer major (for example 19) is considered only at the first planned major upgrade, after its GA and the managed service's offering are checked [Open: not verified in this rebuild]. | Write load outgrows one primary, or downtime gains a cost |")
d.rep("| D-06 | Valkey 8 (Redis-compatible) for cache, sessions and the rate limiter | Open licence, managed on ElastiCache, works with Spring Session and Bucket4j | — |",
"| D-06 | Valkey (Redis-compatible), **only at the Scale tier**, for cache and sessions. Until then the rate-limit state lives in PostgreSQL and sessions are signed cookies. When adopted, use 9.1 or 8.1, not 8.0. | Open licence; works with Spring Session and Bucket4j. Valkey 8.0 support ends 2027-09-15 and 9.x exists [Verified-P]. No measured need yet (T-09). | A measurement shows the database cannot hold the rate-limit or session load |")
d.rep("| D-07 | Meilisearch Community Edition for storefront search, behind a `SearchPort` interface. PostgreSQL full-text search and `pg_trgm` for admin search of the mirror. | Fast, typo-tolerant, simple. Matches the earlier decision (\"do not silently replace with OpenSearch\"). | Published documents pass about 2M, or high availability needs sharding (§15.5) |",
"| D-07 | Storefront search behind a `SearchPort` interface. Start on PostgreSQL full-text search and `pg_trgm`; add **one** Meilisearch Community instance only if benchmark T-08 shows PostgreSQL misses the latency target at the stage's document count. | Fewer moving parts. Meilisearch replication and sharding require the BUSL-licensed Enterprise Edition, so two Community nodes are not a replicated pair [Verified-P]. The index is rebuildable from PostgreSQL. | T-08 fails, or high availability for search is required (§15.5; a commercial licence or another engine is then costed) |")
d.rep("| D-09 | Keep the Next.js 16 storefront. Port the Vite prototype's UI into it. | Hundreds of thousands of indexable pages need server rendering | — |",
"| D-09 | Next.js 16 storefront. Port the Vite prototype's UI into it, subject to ADR-005 after the repository audit (T-12). | Hundreds of thousands of indexable pages need server rendering. Next.js 16 is the Active LTS line [Verified-P]. | The repository audit shows the committed app is unusable |")
d.save()
