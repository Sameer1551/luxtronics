# LUXTRONICS — COMPLETE MASTER PROJECT PLAN
## Part 2 of 2 · Full project, product, business and delivery specification
**Version 5.1 · 13 December 2026 · Launch-scope edition, targeted consistency correction of v5.0 (v5.0 is kept unchanged; supersedes v4.1, v3.1 and v2.0; the original documents are kept unchanged)**

> **Audience:** Client, project owner, developer, operations stakeholders and technical reviewers.
>
> **Purpose:** This is the single authoritative project definition. It keeps the breadth of the original Master Build Plan (catalogue strategy, architecture, integration, pricing, fulfilment, customer experience, compliance, infrastructure, QA, roadmap, costs, risks, open questions, glossary and appendices) and states each rule once, in its own section. **Version 5 separates what must exist for the first sale (Launch scope) from what is built later (Growth and Scale scope), §A13.** Everything outside Launch scope is specified but is not a launch requirement.
>
> **Companion document:** `Luxtronics_Part_1_Developer_Implementation_Handbook_v3_1.md` explains the engineering execution. Its §22 is generated from this document's §8–§30 and §32 by `docs/v5/build/build_part1_v5.py`, so the two cannot drift apart. The registers that support this plan are in `docs/v5/`: the Architecture Decision Register, the Client Decision Register, the Sunsky Verification Register, the Risk Register, the Requirements Traceability Matrix, the Implementation Roadmap and the Final Quality Audit.
>
> **Important:** This document is a project specification, not a supplier contract, legal opinion, tax opinion, customs determination or financial commitment. Items labelled Assumption or Open must be confirmed before dependent work or commercial promises. Nothing in this document approves a fulfilment model, a warehouse, a live supplier order or a budget; those are Owner decisions (§35, Appendix G).

---

## Reader's Guide (Plain-English Overview for Non-Technical Stakeholders)

> **Why this guide is here:** This document is the complete specification for **Luxtronics**. Because it covers engineering, operations, legal compliance, and finances in detail, this short guide explains the big picture in plain English before you dive into the rules below.

### 1. What are we building?
Luxtronics is an **Indian consumer electronics e-commerce store** (`www.luxtronics.in`) that sells products sourced from a large overseas supplier (**Sunsky**).
- Customers **never** see or buy from Sunsky directly—they browse a curated Luxtronics catalogue with Indian pricing (INR + GST).
- Instead of building everything for 2+ million products on Day 1, the project is split into **three phases**:
  1. **Launch (First Sale):** A focused, curated store of **500–3,000 products**, prepaid orders only (UPI/cards, no Cash on Delivery), guest checkout + OTP order tracking, and **manual** supplier order placement by staff.
  2. **Growth:** Expanding the catalogue, automating more workflows, and adding features once Launch is proven and profitable.
  3. **Scale:** High-volume infrastructure and automation, added only when real traffic and revenue justify the cost.

### 2. How an Order Works (End-to-End Flow)

```mermaid
flowchart LR
    A["Customer browses<br/>Luxtronics.in"] --> B{"Item type?"}
    B -->|"In-stock / Local"| C["Add to Bag &<br/>Pay Prepaid (INR)"]
    B -->|"Import-on-request"| D["Submit Request"]
    D --> E["Staff sends<br/>Fresh Quote"]
    E --> F["Customer accepts<br/>& Pays Prepaid"]
    C --> G["Staff places order<br/>on Sunsky (Launch)"]
    F --> G
    G --> H["Receive, QC &<br/>Ship to Customer"]
```

### 3. How to Read the Labels in This Document
Throughout this plan, you will see tags in square brackets:
- **`[Confirmed]`** — Verified from official documentation or an actual test.
- **`[Measured]`** — Counted or timed directly by our team.
- **`[Assumption]` / `[Estimate]`** — A working number used for planning; must be verified before spending money or making promises.
- **`[Decision]`** — A recommended default choice in this plan (not yet signed off by the Owner).
- **`[Open]`** — A question that still needs an answer from the Owner, Sunsky, or a legal/tax advisor before dependent work begins.

---

## Reader's Guide (Plain-English Overview for Non-Technical Stakeholders)

> **Why this guide is here:** This document is the complete specification for **Luxtronics**. Because it covers engineering, operations, legal compliance, and finances in detail, this short guide explains the big picture in plain English before you dive into the rules below.

### 1. What are we building?
Luxtronics is an **Indian consumer electronics e-commerce store** (`www.luxtronics.in`) that sells products sourced from a large overseas supplier (**Sunsky**).
- Customers **never** see or buy from Sunsky directly—they browse a curated Luxtronics catalogue with Indian pricing (INR + GST).
- Instead of building everything for 2+ million products on Day 1, the project is split into **three phases**:
  1. **Launch (First Sale):** A focused, curated store of **500–3,000 products**, prepaid orders only (UPI/cards, no Cash on Delivery), guest checkout + OTP order tracking, and **manual** supplier order placement by staff.
  2. **Growth:** Expanding the catalogue, automating more workflows, and adding features once Launch is proven and profitable.
  3. **Scale:** High-volume infrastructure and automation, added only when real traffic and revenue justify the cost.

### 2. How an Order Works (End-to-End Flow)

```mermaid
flowchart LR
    A["Customer browses<br/>Luxtronics.in"] --> B{"Item type?"}
    B -->|"In-stock / Local"| C["Add to Bag &<br/>Pay Prepaid (INR)"]
    B -->|"Import-on-request"| D["Submit Request"]
    D --> E["Staff sends<br/>Fresh Quote"]
    E --> F["Customer accepts<br/>& Pays Prepaid"]
    C --> G["Staff places order<br/>on Sunsky (Launch)"]
    F --> G
    G --> H["Receive, QC &<br/>Ship to Customer"]
```

### 3. How to Read the Labels in This Document
Throughout this plan, you will see tags in square brackets:
- **`[Confirmed]`** — Verified from official documentation or an actual test.
- **`[Measured]`** — Counted or timed directly by our team.
- **`[Assumption]` / `[Estimate]`** — A working number used for planning; must be verified before spending money or making promises.
- **`[Decision]`** — A recommended default choice in this plan (not yet signed off by the Owner).
- **`[Open]`** — A question that still needs an answer from the Owner, Sunsky, or a legal/tax advisor before dependent work begins.

---

# A. BINDING DECISIONS AND CORRECTIONS

This section is authoritative. If any later section appears to conflict with it, this section wins and the conflict is a defect to be fixed (log it in Appendix G).

## A0. Document control

### A0.1 Version history

| Version | Date | What changed |
|---|---|---|
| 2.0 | 13 Dec 2026 | Original Master Build Plan (kept as `docs/newplan.md`). Replaced `plan.md`. When the Owner adopts v4.0 it replaces the text of `docs/newplan.md`; v2.0 stays in git history. |
| 3.0 | 13 Dec 2026 | Added binding corrections (§A), governance (§C) and the client checklist (§E) on top of the unchanged v2.0 text. |
| 3.1 | 13 Dec 2026 | Comprehensive edition that paired this document with the Developer Handbook. |
| **4.0** | 13 Dec 2026 | Rebuilt after an independent audit (89 findings, `docs/upgrade/02_FORENSIC_AUDIT.md`), an architecture challenge (`05_ARCHITECTURE_CHALLENGE.md`) and external fact checks (`06_EXTERNAL_FACT_VERIFICATION.md`). Superseded v2.0 rules were replaced in place, not annotated. Appendix G lists every change by finding ID. |
| 4.1 | 13 Dec 2026 | Re-audit of sections 10, 14 and 17 (22 findings, `docs/upgrade/09_REAUDIT_10_14_17.md`). Sessions now match the infrastructure tiers (D-06, D-31); the data model gained the missing gateway-state and freight tables; the storefront and SEO text was brought into line with the honesty rules, one-signal-per-URL indexing and the Merchant API. Three defects found while re-auditing Part 1 were also fixed (`docs/upgrade/10_REAUDIT_PART1.md`): the §9.10 step 9 "customer is not charged" line, the §A6 and §9.3 wording on the live quote, and the ADR folder and file names in §25.5. |
| **5.0** | 13 Dec 2026 | Revised after a challenge to the audit itself (`docs/upgrade/11_RED_TEAM_CHALLENGE.md`) and authorised by the Owner. **One architecture in three scopes** (Launch, Growth, Scale; §A13). Launch scope is a curated store of 500–3,000 products, prepaid only, with guest checkout, **import items bought by request, then quote, then pay**, **supplier orders placed by a person**, and seven code modules instead of twenty-one. New requirements added: compliance census, supplier funding route, return and defect allowance, contribution floor, insurance, fraud rules, receiving procedure, stop criteria, feature acceptance criteria (§24.6). The effort estimate is re-based on the ticket sizes (§33.1). Contradictions were resolved inside the sections that state each rule; Appendix G lists the changes. |

### A0.2 Precedence (one table; nothing else sets precedence)

| Rank | Source | Controls |
|---|---|---|
| 1 | Owner decisions recorded as a dated, signed ADR or an answered row in the Client Decision Register (`docs/v5/02_CLIENT_DECISION_REGISTER.md`, §35) | Business decisions: fulfilment model, budget, positioning, live supplier orders, legal entity |
| 2 | This document §A | Binding corrections and engineering rules |
| 3 | This document §B (sections 1–38) | The full specification |
| 4 | This document §C–§E | Governance, delivery principle, Owner checklist |
| 5 | Part 1 Developer Handbook (§0–§21, §23–§24) | Implementation detail. It may be stricter than this document. It may not change a business decision or contradict ranks 1–4. A conflict is a defect: fix this document first, then regenerate Part 1 §22. |

The ADR folder is `docs/architecture/adr/`. It is created in Phase 0 (LUX-012). Every earlier mention of a different ADR path is retired.

### A0.3 Evidence labels (used everywhere)

Five labels are used. Two qualifiers say how a label was reached; they are not labels of their own.

| Label | Meaning |
|---|---|
| **[Confirmed]** | Stated in an official document or shown in a recorded test with the call, the date and the response kept. A claim that depends on a condition (rate, window, sample size) is Confirmed only for that condition. Qualifier **Verified-P**: checked on a primary source. Qualifier **Verified-S**: checked only on a secondary source or a search summary, so treat it as Confirmed for planning and re-check it before a legal or financial commitment. |
| **[Measured]** | Our own measurement, with the sample size `n`, the time window and the method written next to it. Without `n` and a window it is an Assumption. |
| **[Assumption]** | Treated as true until someone confirms it. Includes **[Estimate]** (an Assumption calculated from Measured numbers; it could be off by a factor of two), **[Proposal]** and **[Calc]** (plain arithmetic on stated inputs). Each material Assumption has a register row (§35). |
| **[Decision]** | A choice made in this plan, with reasons and alternatives (§5, `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`). It is a plan default, not an Owner approval. It binds engineering as a rule only when §A lists it; it binds the business only when the Owner approves it as an ADR or an answered register row. **No decision in this document is approved by the Owner today.** |
| **[Open]** | Needs an answer from the Owner, Sunsky, a professional or a test before dependent work starts. Every Open item has a register row with an **owner role**, the **work or gate it blocks**, and a **default** that work may use meanwhile (§35). |

### A0.4 Numbering map

§B keeps the v2.0 section numbers 1–38 so existing ticket and decision references keep working. New material is added **inside** those sections or as lettered appendices (Appendix G onward). Decision IDs D-01…D-37, risk IDs R-01…R-22 and tickets LUX-010…LUX-075 are kept. New IDs: decisions D-38 onward, risks R-23 onward, tickets LUX-076 onward. Version 5 added decisions D-38 to D-46, risks R-33 to R-40, tickets LUX-076 to LUX-091, questions C-37 to C-44, S-34 to S-35, P-24 to P-26 and spikes T-20 to T-24. A renumbering is never done silently: any moved item appears in Appendix G.

## A1. What the catalogue numbers mean

- The audit found **2,167,019 valid supplier SKU records**, 3,367,003 in all statuses (288,603 deleted, 911,381 out of stock). **[Measured: full count on one date]**
- A supplier SKU is not necessarily a separate Luxtronics product page. Related SKUs may form one product with selectable variants.
- The estimate of about 850,000 grouped pages covers all 2,167,019 valid SKUs. With `leadTimeLevel=1` SKUs hidden, 1,286,462 SKUs at the sampled 2.57 SKUs per group give about **500,000** pages. Both are Estimates, not counts.
- 880,557 valid SKUs (40.6%) carry `leadTimeLevel=1`. Sunsky's documentation calls that level "Out of stock". Whether it means unavailable is **[Open]** (S-15). Hiding them leaves **1,286,462** valid SKUs; every stage size in this plan is computed on that base unless stated.
- A valid supplier record is not automatically in stock, deliverable to India, compliant, correctly priced or purchasable.
- The website keeps three states apart: **discoverable**, **purchasable** and **indexable**.
- **Launch size is chosen from what is sellable, not from catalogue size.** Registration rules (§21) apply to whole categories. The share of the 1,286,462 SKUs that may lawfully be imported and sold by Luxtronics is **unknown [Open]**, and the 25,000 to 1,000,000 stage sizes in §7.4 assume it is large. The compliance census (T-20, LUX-076) measures it in Phase 0 before any stage is sized.

## A2. Catalogue ingestion policy

- Import supplier records that are valid or active.
- Keep out-of-stock records so history and availability are accurate.
- Keep deleted records as tombstones where history is needed.
- Quarantine any status value the plan does not name, including documented status 4 ("Hidden, too old", which returns 0 rows today), until Sunsky explains it.
- Never silently discard a record or hide an unexplained pagination gap.
- **Completeness is defined per status and per partition**, never as one percentage against the all-status total. A reconciliation run is passed only when every gap in every partition is explained or ticketed.
- **Mirror scope (D-02).** Launch scope mirrors the categories the Owner chooses (C-02) and their ancestors, by category partition, not the whole catalogue. A full walk is about 21,700 pages of 100 for valid SKUs and about 33,700 for all statuses (page size cap F9), which is about 9 to 14 hours of calls at one call per 1.5 s **[Estimate]**, so it is cheap enough to make a Growth option once T-01 shows the rate holds. Completeness above is applied per mirrored partition. Staff can browse the unmirrored remainder on Sunsky's own website.

## A3. Freshness and completeness

The audit observed about 47,000–71,000 changes a day. That does not prove an update SLA, and Sunsky publishes changes in a nightly burst, so lag from `gmtModified` cannot be separated from Sunsky's own publication delay.

- **Freshness is defined by one SLI first**: "time from a change appearing in the Sunsky list to that change being visible in our database", measured per run (register row T-18). Targets are set only after the pilot has produced a baseline.
- No 15-minute, two-hour or "95% within 2 h" promise appears as a KPI, a sprint gate or a launch gate until that baseline exists.
- A percentage threshold never hides a missing record (see A2).
- The late-arrival re-scan window of 24–48 hours rests on 5 observed late products. It is a proposal. **[Estimate]**

## A4. Infrastructure strategy (three tiers, each with its own gates)

| Tier | When | Shape | Exit gate |
|---|---|---|---|
| **Lean (pilot)** | Phases 0–5, 2–5k SKUs, no paying customers | One modular monolith (API plus one worker, same image). One managed PostgreSQL, single-AZ with point-in-time backups. Search in PostgreSQL full-text; one Meilisearch Community instance only if benchmark T-08 requires it. Object storage plus CDN. No Valkey, no read replica, no cross-region copy. Rate-limit state in PostgreSQL. | Pilot report: measured freshness SLI, rate behaviour (T-01), image quota answer (S-13), search benchmark (T-08). |
| **Launch** | Before the first paying customer (gate G6) | Lean plus: an automated backup-restore drill, error and uptime monitoring with business alerts, a public status page, WAF and rate limits at the edge, 180-day India log retention. The database stays **single-AZ with point-in-time recovery**. Multi-AZ is bought at the Growth entry gate (G7), or earlier if the Owner will not accept a single-AZ outage (C-42). | A restore drill passed and timed against the RTO; the DPDP and CERT-In items in §21 closed; the Owner's written acceptance of single-AZ (C-42) or a Multi-AZ decision. |
| **Scale** | Growth entry (G7) and Stage B/C (above the benchmarked limit) | Add only what a measurement justifies: Multi-AZ database, read replica, search cluster under a commercial licence or another engine, Valkey, more workers, tracing, cross-region copy. | A measured trigger per component (§23.5). |

Meilisearch Community Edition is one instance. Replication and sharding need the Enterprise Edition, which is licensed under BUSL-1.1 and is not for free production use **[Verified-P]**. This plan never assumes two Community nodes are a replicated pair. The search index is always rebuildable from PostgreSQL.

Do not buy infrastructure for the full 2.17M SKU catalogue before the pilot establishes actual database, search and image-storage needs.

**The three infrastructure tiers (above) and the three scopes (§A13) line up:** Launch scope runs on the Lean and Launch tiers; Growth scope adds Multi-AZ and what its triggers justify; Scale scope runs on the Scale tier.

### A4.1 Platform versions (pinned at project start; re-check at G0)

| Component | Choice | Basis |
|---|---|---|
| Java | 25 (LTS) | Oracle: Premier Support to Sep 2030 **[Verified-P]** |
| Spring Boot | Latest 4.2 patch | 4.2 GA reported 19 Nov 2026 **[Verified-S]**; OSS support to 31 Dec 2027 **[Verified-S]**. Not 4.0 (OSS ends 31 Dec 2026) or 4.1 (31 Jul 2027). Plan a Boot upgrade within 12 months. |
| PostgreSQL | 18 | Community policy: 5 years from release; end of life about Nov 2030 **[Verified-S, inferred]** |
| Next.js | 16 (Active LTS) | nextjs.org support policy **[Verified-P]** |
| Valkey | Only when adopted; then 9.1 or 8.1 | 8.0 support ends 2027-09-15; 9.x exists **[Verified-P]** |
| Meilisearch | Community Edition, one instance | See above |

## A5. Frontend and repository

The earlier audit described a committed Next.js app and a Vite prototype. Git currently shows the Next.js app deleted in the working tree and a separate untracked Vite prototype.

- Phase 0 starts with a repository audit (register row T-12).
- **Back up the untracked prototype before any cleanup.**
- One ADR (ADR-005) records the choice of production frontend. Until it is approved the plan's target is Next.js 16 (D-09), which is a [Decision], not a fact about the repository.
- Keep one production storefront. Preserve useful work and record any migration.
- At Launch scope the admin console is a protected route group (`/admin`) of that same Next.js app (D-10); it becomes a separate app at Growth scope if its traffic, team or risk justifies it.

## A6. Fulfilment, checkout and supplier orders

- **No fulfilment model is approved.** The Noida warehouse, the hybrid stock-plus-import model, Shiprocket delivery and every delivery promise are Assumptions until the Owner confirms them (C-01, C-08, C-25). §13 is written as a decision tree, not a description of an approved operation.
- The Owner must also confirm the importer of record, IEC status, customs broker, receiving and QC staffing, returns process, working capital and delivery promise (§A10).
- **Import lines are bought by request, then quote, then pay (D-39; the flow is the plan default until the Owner decides, C-37).** The shopper requests the item; a fresh Sunsky quote (`getPricesAndFreights`) is taken without a shopper waiting on it; the shopper receives a confirmed price, a delivery range and an expiry; only then can the shopper pay. The customer is not charged for an import line whose price and availability have not been verified by a quote that is still valid. Instant checkout of import lines (a live quote on the interactive lane) is Growth scope: it needs the throughput measured in T-01 and C-37. Stocked lines depend on own stock, not on a supplier call. There is no "never block on Sunsky" exception.
- **If the supplier later cannot supply a paid line** (the quote was valid, the customer paid, and the order on Sunsky then fails), a refund for that line is initiated within 24 h (§13.2). The request flow makes this rare; it does not make it impossible, because a quote is not a reservation (F-facts: no stock quantities, no hold).
- **At Launch scope every supplier order is placed by a person on Sunsky's website** from the daily list in the admin console, and the Sunsky order number is recorded (D-40, §9.10). The `createOrder` API path is Growth scope.
- **No live `order!createOrder.do` call is made by anyone, ever, until all of these are on file**: an Owner decision (C-23), a written Sunsky test or sandbox procedure (S-17), a written cancel procedure (S-18), and confirmation of whether Sunsky stores our own order reference (S-19). Until then every test uses WireMock fixtures, and the order connector is labelled **[Documented, never observed]**.
- A timeout or unknown response from `createOrder` is `UNKNOWN_OUTCOME`. It is never retried blindly. It is reconciled by a person, using proof of absence from the Sunsky order list.
- The audit made one empty-parameter call to `createOrder`; it created nothing. This is not a precedent for further calls.

## A7. Pricing and legal review

- Every discount, margin, FX rate, freight, duty, tax and price in this document is illustrative until real quotes and qualified advice replace it.
- **All rates are configuration with a source and a review date** (payment fees, duty rates, GST rates, e-invoice thresholds, EPR targets). Prose never hard-codes one as fact.
- Margin is defined on the selling price (net of GST): `margin = (price − landed cost − variable fees) ÷ price`. Show markup alongside it.
- Import IGST is shown **both ways** (creditable and not creditable) in every price scenario. The default price configuration uses the not-creditable case until the CA confirms the opposite (P-04). **[Verified-S: creditable in principle; whether the s.16(4) time limit applies is disputed]**
- Product compliance depends on the actual product, model, manufacturer, importer and role in the supply chain. A broad category name never proves legal clearance. Unclassified categories are blocked (default-deny).

## A8. Image rights and quota

- The 1–2 TB full-catalogue footprint is not a commitment to download or store all images.
- Written confirmation of image and text rights (S-14, P-12) and of the non-watermark download quota (S-13) is a **Phase 0 blocker**, because the website allowance (for example 1,000 products a month at the VIP tier) would take 2–5 months for a 2–5k SKU pilot. **[Estimate from Sunsky site figures; API counting is Open (F19)]**
- Until answered, the pilot uses the lead variant's images only (register row T-17) and watermarked or placeholder images are never published.

## A9. Budget and schedule

- All time and cost figures are planning estimates (ranges with assumptions in §33 and §32).
-**One planning basis (D-44).** Effort is summed from the ticket size bands in §32.3a for Launch scope only: 64 tickets, 192–326 person-days (midpoint about 259). The earlier figure of 45 to 94 working days is withdrawn as a planning basis (§33.1 explains why); it survives only as the best case if velocity measured after Phase 2 supports it.
- Re-estimate after: repository discovery, the 2–5k pilot, the image pipeline benchmark, a confirmed fulfilment model and confirmed payment and compliance scope.
- Keep separate lines for engineering labour, cloud services, supplier purchases, freight, customs, taxes, payment fees, returns, professional services, marketing, log retention and working capital.
- The Sunsky VIP purchase level (about US$2,000 per 180 days) is a purchasing commitment that must be met, not a software subscription. Account headroom is about US$553 (28%).

## A10. Launch dependencies (cannot be skipped)

1. Business identity: legal entity, GSTIN, IEC status, bank account, invoice address (C-18).
2. Importer of record and customs broker named, if any import-on-order line is sold (P-05).
3. Receiving, QC, labelling and packing staffed and located (C-29).
4. Written Sunsky answers, split by what they unblock:
   - **Needed for manual Launch operations:** S-01, S-03, S-13, S-14, S-15 (G1); S-35 (G4); **S-36, S-18, S-30, S-31 (G5)**. S-36 comes first: manual ordering on Sunsky's website is the Launch default (D-40) and stays an **Assumption** until S-36 is answered.
   - **Needed only for Growth's automated `createOrder` (LUX-084, after G7):** S-17, S-19, S-20, S-21, S-22, S-27, S-28. They do **not** block Launch. No Launch gate waits on them, and no live `createOrder` call is made at Launch.
5. Compliance classification of every published category by a qualified person (P-18).
6. Legal pack: policies, DPDP notice, grievance officer, CERT-In contact (C-15, P-09, P-10).
7. Payments account approved in live mode (G4).
8. The compliance census (T-20) delivered, and the launch categories and size chosen from it (C-02, P-18).
9. The route for paying Sunsky confirmed in writing by the CA and the bank, and tested with one small top-up (C-38, P-24, LUX-082).
10. Product liability insurance bound or declined in writing for the launch categories (C-39, P-26).
11. Stop and continue criteria written down by the Owner (C-41).
12. **Manual ordering on Sunsky's website confirmed (S-36, D-40; gate G5).** Sunsky confirms in writing that the Luxtronics account can place wholesale orders on the website, paid from the same prepaid balance at the same account price, and says whether those orders appear in `getOrderList` and count toward the VIP threshold. Until then the Launch ordering path is an Assumption, and the first small manual order at G5 is the test. If the answer is no, D-40, C-23 and C-37 reopen and gate G5 stays closed.

## A11. Phases, gates and the single timeline

One phase table governs (Part 1 phase numbers are the canonical ones; §32 and Appendix E use them):

| Phase | Name | Exit gate |
|---|---|---|
| 0 | Repository and decision baseline | G0 closed (register P0 rows C-01, C-08, C-09, C-18, C-23, C-24, C-25, C-34, C-35, C-43, S-03, P-05 answered or defaulted in writing; the compliance census T-20 delivered; the library compatibility spike T-22 passed) |
| 1 | Local platform foundation | Reproducible local stack; no real credential in any repo |
| 2–3 | Connector, pilot importer, catalogue model | G1: soak test T-01 done; S-13/S-14/S-15 answered |
| 4 | Images, search, storefront | G2: search benchmark T-08; image plan T-17 |
| 5 | Price, availability, eligibility | G3: freight table T-10; duty and GST from the broker and CA; compliance classes signed |
| 6 | Cart, request-to-order, payment, orders (test mode) | G4: payment test mode passed; checkout and request rules signed (C-37) |
| 7 | Operations, security, launch | G5 (first supplier order placed by hand on Sunsky's website: S-36, S-18, S-30, S-31 and the funding route S-35 answered; C-23 governs only a later live `createOrder`, which is Growth) and G6 (public launch) |
| 8 | Growth and scale | G7: Growth entry criteria (§A13) and then measured triggers only |

The timeline is one range with named assumptions (§32.1): **192–326 person-days (midpoint about 259) for Launch scope (phases 0–7)**, summed from ticket sizes, with calendar weeks at stated staffing levels (§1.6, §33.1).

## A12. Dark-pattern and honesty rules for the storefront

- No false urgency or scarcity; no hidden costs revealed late (drip pricing); no pre-ticked extras; cancelling must not be harder than ordering. **[Verified-S: CCPA (India) Dark Patterns Guidelines, 30 Nov 2023, 13 specified patterns]**
- A delivery estimate is always a range from the formula in §13, never a single date. No "genuine", "brand-sealed" or "manufacturer stock" claim is made for supplier-sourced goods unless P-17 allows it with proof.
- Cash on delivery, 2–4 day delivery and 7-day replacement are promises only for own-stock items, until the Owner approves them for another fulfilment type.
- A request or quote message always states the price, the delivery range, the expiry time and that **nothing is charged until the shopper pays**. A quote is never shown as "in stock".

## A13. Launch scope and later enhancements

**One architecture, three scopes.** The system is one modular monolith with two runtime roles, one PostgreSQL database and one storefront app (§8). What changes between scopes is how much of it is built and switched on. Nothing built for Launch scope has to be thrown away for Growth or Scale.

| Scope | When it applies | Entry criteria |
|---|---|---|
| **Launch** | First public sale (Phases 0 to 7, gate G6) | Appendix E green or excepted in writing |
| **Growth** | After Launch, item by item | **G7 Growth entry:** at least 50 paid orders delivered; the per-order contribution floor (§12.5) met on a 30-day average; the return and chargeback rates inside the Owner's ceilings (C-41); no stop criterion hit; the Owner's written go. Each Growth item then has its own trigger (below). |
| **Scale** | Measured triggers only (§23.5) | A trigger fired for that component |

**What Launch scope contains** (each line has acceptance criteria in §24.6 and a ticket in §32.3):

| Area | Launch scope |
|---|---|
| Catalogue | 500 to 3,000 curated published products (Stage 0, §7.4) in categories the Owner chose from the compliance census (C-02, T-20). Category partitions mirrored, not the whole catalogue (D-02). |
| Search | PostgreSQL full-text and trigram search behind `SearchPort` (D-07). |
| Storefront | Home, category pages, product pages, search, cart, checkout, request-to-order, order lookup by OTP, policy and info pages, device pages for the 20 launch devices mapped by hand. Mobile first. |
| Checkout | Guest checkout, prepaid only (Razorpay hosted). Stocked lines pay at once. Import lines: request, quote, pay (D-39). |
| Accounts | No passwords (D-41). Phone or email OTP proves identity for order lookup and returns. No saved addresses or order history page. |
| Supplier ordering | A person places each Sunsky order on Sunsky's website from the daily list (D-40). |
| Fulfilment | Receiving, QC and labelling procedure (§13.4a), Shiprocket outbound, returns by form and email, refunds through Razorpay. |
| Admin | `/admin` route group of the storefront app behind Cloudflare Access and TOTP (D-10): publish review, orders, requests, supplier list, receiving, shipments, refunds, sync monitor, audit log. |
| Tax and invoices | GST invoices and credit notes in the CA-approved series (§19.6). |
| Notifications | Email (SES) and SMS (MSG91, DLT) for OTP and order events. A WhatsApp click-to-chat link for support. |
| Security and privacy | Hosted checkout, OTP limits, secrets in Secrets Manager, DPDP notice and consent, CERT-In logging, a scoped penetration test of authentication, checkout and admin. |
| Operations tooling | Structured logs, Sentry, uptime checks, a status page, business alerts (stale sync, failed payments, VIP spend, balance). Flags set by environment. |
| Infrastructure | Lean and Launch tiers (§A4): single-AZ PostgreSQL with point-in-time recovery and a timed restore drill. |

**What is later.** Each item is specified in this plan so it can be built without a redesign, but it is **not a launch requirement** and has no launch ticket.

| Growth item | Trigger | Ticket |
|---|---|---|
| Instant checkout for import lines (live quote at checkout) | T-01 shows the interactive lane sustains the checkout rate, and the Owner decides (C-37) | LUX-085 |
| Supplier ordering through `createOrder` | C-23, S-17, S-18, S-19 on file | LUX-084 |
| Cash on delivery | Owner decision (C-04) and 100 prepaid orders delivered | LUX-087 |
| Customer accounts with addresses and history | G7 | LUX-086 |
| AI enrichment pipeline | The catalogue exceeds what a person can edit (§28.1) | LUX-083 |
| Google Merchant Center feed, brand, collection and guide pages | G7 | LUX-088 |
| WhatsApp automation and back-in-stock alerts | G7 and provider onboarded | LUX-089 |
| Feature-flag admin UI, OpenTelemetry tracing | A second operator needs flags; a defect needs traces | LUX-090 |
| Multi-AZ database and read replica | G7, C-42, or a measured trigger (§23.5) | LUX-091 |
| Reviews and Q&A, coupons and marketing, Hindi, B2B, recommendations | Per ticket, after G7 | LUX-067 to LUX-075 |
| Separate admin app, Valkey, search engine, full mirror, Stage A and above | Measured triggers (§23.5, §7.4) | LUX-074, LUX-075 |

**Rule for contributors and coding agents:** do not build a Growth or Scale item while a Launch item is unfinished. A Growth item may be started only when its trigger has been recorded in the status note.

---

# B. MASTER BUILD PLAN (v5.0 TEXT)

This is the full specification. Where it conflicts with §A, §A wins and the conflict is fixed in the next revision. Superseded v2.0 and v4.x wording has been replaced in place; Appendix G records what changed, and `docs/v5/` holds the registers.

## How to read this plan

Status labels are defined once, in §A0.3. Use only those labels.

Conventions:
- **Money.** `₹` means Indian rupees and `US$` means Sunsky prices. Rupees are stored as integer paise (₹1 = 100 paise). US dollars are stored with 4 decimals.
- **Storage names.** Wherever this plan says "R2", read "the object storage, which is R2 by default or S3 by configuration (§6.4)".
- **Time.** Times are IST unless stated. Sunsky timestamps are "Sunsky server time", and that time zone is still unknown ([Open], §35.2).
- **SKU, product and group.**
  - A **SKU** is one Sunsky `itemNo`: one colour or one model of something.
  - A **product** is the family of SKUs that share a `groupItemNo`. It is shown as one page with a variant picker.
  - **Group** means the same family.
- **Ticket IDs** continue the earlier numbering.
  - LUX-001 to LUX-005 were the earlier committed Next.js app (Dark Luxury look, kept in git history at `e19fe62`).
  - The **current demo** is the Vite app in `frontend/`, described in §27.6.
  - LUX-006 to LUX-009 from the earlier chats are folded into this plan (§32.2).
  - New tickets start at LUX-010.
- **No secrets.** This plan contains no Sunsky key or secret, and no document or code ever should.

## Contents

1. [Executive summary](#1-executive-summary)
2. [What changed since plan.md](#2-what-changed-since-planmd)
3. [Goals, non-goals and success measures](#3-goals-non-goals-and-success-measures)
4. [Sunsky facts that shape the design](#4-sunsky-facts-that-shape-the-design)
5. [Decision log](#5-decision-log)
6. [Approaches considered](#6-approaches-considered)
7. [Catalogue strategy: mirror everything, publish what sells](#7-catalogue-strategy-mirror-everything-publish-what-sells)
8. [System architecture](#8-system-architecture)
9. [Sunsky integration and sync engine](#9-sunsky-integration-and-sync-engine)
10. [Data model](#10-data-model)
11. [Product modelling, taxonomy and content](#11-product-modelling-taxonomy-and-content)
12. [Pricing engine and unit economics](#12-pricing-engine-and-unit-economics)
13. [Availability, delivery promise and fulfilment](#13-availability-delivery-promise-and-fulfilment)
14. [Storefront experience](#14-storefront-experience)
15. [Search](#15-search)
16. [Images and media pipeline](#16-images-and-media-pipeline)
17. [SEO and discoverability](#17-seo-and-discoverability)
18. [Admin and operations console](#18-admin-and-operations-console)
19. [Payments, tax and invoicing](#19-payments-tax-and-invoicing)
20. [Accounts, security and privacy](#20-accounts-security-and-privacy)
21. [Compliance and legal checklist](#21-compliance-and-legal-checklist)
22. [Infrastructure and DevOps](#22-infrastructure-and-devops)
23. [Performance and scalability](#23-performance-and-scalability)
24. [Testing and quality](#24-testing-and-quality)
25. [Project structure](#25-project-structure)
26. [API design](#26-api-design)
27. [Frontend architecture](#27-frontend-architecture)
28. [AI-assisted enrichment](#28-ai-assisted-enrichment)
29. [Analytics and reporting](#29-analytics-and-reporting)
30. [Operations runbook and daily routine](#30-operations-runbook-and-daily-routine)
31. [Team, process and governance](#31-team-process-and-governance)
32. [Roadmap, phases and tickets](#32-roadmap-phases-and-tickets)
33. [Budget and running costs](#33-budget-and-running-costs)
34. [Risk register](#34-risk-register)
35. [Open questions](#35-open-questions)
36. [Glossary](#36-glossary)
37. [Appendices](#37-appendices)
38. [Sources](#38-sources)

---

## 1. Executive summary

> 💡 **In plain words:**
> - **Size.** Sunsky has about **2.2 million** products, not 250,000, and up to 70,000 of them change every day.
> - **Mirror.** We copy the categories we sell from into our own database and keep that copy fresh automatically. This is the **mirror**. Copying the whole catalogue is a later option (§A2).
> - **Publish.** We **show** shoppers only the products that are good enough to sell under the Luxtronics name: good photos, a sensible price, deliverable, legal to sell in India.
> - **Size over time.** We launch with a **hand-picked 500–3,000 products** in categories that a compliance census shows we may lawfully sell (§A13). Larger stages (25,000, then 250,000 and beyond) are Growth and Scale options that need measured gates (§7.4).
> - **Cost and time.** Running cost depends on the tier (§A4, §33): a lean pilot, a launch tier and a scaled tier, each with its own monthly range. Build effort is **64 tickets, 192–326 person-days (midpoint about 259)** for Launch scope, summed from ticket sizes (§1.6, §32.1), and is re-based after Phase 2. The Owner has not yet given a budget or a date (C-09, C-34).

### 1.1 What we are building

Luxtronics (luxtronics.in, tagline "The Electronics Edit") is a premium Indian electronics and accessories brand:
- It already sells on Amazon, Flipkart, Walmart, JioMart, Etsy and IndiaMART.
- Its current website is a showcase with a WhatsApp quotation flow.

The new luxtronics.in becomes a full store: browse, search, pay (UPI, cards and net banking at launch; cash on delivery later, for stocked items only), track, and return.

Its range comes from two sources, handled by one `ProductProvider` abstraction:

1. **Own catalogue.** Products the client already stocks in India, such as rugged phones. Staff enter these in the admin console or import them from a CSV file.
2. **Sunsky catalogue.** Products from the Sunsky Open API (a Shenzhen wholesaler). They are priced in rupees by our pricing engine and delivered by importing them. At Launch scope a customer asks for such an item, receives a fresh quote and then pays (D-39, §13.0).

### 1.2 The numbers that change the brief

| Fact | Value | Status |
|---|---|---|
| Valid (sellable) Sunsky SKUs | **2,167,019** | [Confirmed] |
| All SKUs, including deleted and out of stock | 3,367,003 | [Confirmed] |
| Categories | 3,416 (20 / 489 / 2,907 across three levels) | [Confirmed] |
| SKUs changed per day | **47,000–71,000**, about 71% published between 00:00 and 03:00 Sunsky time | [Confirmed] |
| Product pages after grouping colours and models | about **850,000** for all valid SKUs, about **500,000** if `leadTimeLevel=1` SKUs stay hidden | [Estimate] |
| Share of the catalogue that is phone, Apple or Samsung accessories | about 73%, mostly cases | [Confirmed on a 3,699-SKU sample] |
| Median price | US$2.77 | [Confirmed on sample] |

The "250,000 products" the client was told is a sensible **Stage B target** (§7.4). It is not the size of the source, and it is not a day-one number.

### 1.3 The core idea: mirror everything, publish what sells

- **Mirror.** Every valid and out-of-stock Sunsky SKU **in the mirrored category partitions** is copied into our PostgreSQL database. Launch scope mirrors the launch categories and their ancestors only; the whole catalogue is a Growth option (§A2, D-02). Deleted SKUs are kept as tombstones when the delta sync sees them. Completeness is checked per status and per mirrored partition.
  - A sync engine keeps the copy fresh within Sunsky's rate limits.
  - Shoppers never see the mirror. The whole catalogue would need about 15–25 GB [Estimate]; the launch partitions need a small fraction of that.
- **Publish.** A rules engine decides which mirrored products become pages on luxtronics.in. A product is published only if:
  - its category is mapped;
  - it has enough images;
  - it is available;
  - it can be priced with a margin;
  - it is compliant;
  - it carries no brand or counterfeit risk;
  - it scores above a quality threshold.

  Admins can override any decision.
- **Ramp.**

  | Stage | SKUs published | When |
  |---|---|---|
  | Pilot import | 2,000–5,000 mirrored, not public | Phases 2–5: tests the connector, the mapping and the image pipeline |
  | **0 (Launch)** | **500–3,000 published, hand-picked** | First public sale (gate G6), after the census (T-20) and the curation test (T-21) |
  | A (Growth) | 25,000–50,000 | Only after Launch KPIs hold and the Stage A gates in §7.4 pass |
  | B (Scale) | 250,000 | When the measured gates in §7.4 pass |
  | C and D (Scale) | Beyond 250,000 | Only if sales and search data justify it |

  Sizes are counted on the valid catalogue after the `leadTimeLevel=1` default hide: 1,286,462 SKUs, not 2,167,019 (§A1). How many of those SKUs may lawfully be sold under each compliance class is **unknown [Open]** until the census T-20 reports (§21.6).

Why we don't publish all 2.2 million products on day one:

| Limit | Why it matters |
|---|---|
| **API speed** | At 0.6–1 s between calls the audit saw no errors for about 200 calls and then about 35% errors after roughly 10 minutes. At 1.5 s it saw 0% errors in a test lasting minutes [Measured]. Whether 1.5 s holds for hours is [Open] (S-01, T-01). If it holds, the ceiling is about 57,000 calls a day for everything: sync, images, quotes and orders. |
| **Images** | Images come only as one ZIP file per product. The website caps VIP accounts at 1,000 non-watermarked products a month. Whether the API counts toward that cap is unknown ([Open]). Image supply may be the real bottleneck. |
| **Stock** | There are no stock quantities. 40.6% of valid SKUs are flagged with the lead-time level the documentation calls "out of stock" [Confirmed]. |
| **Indian law** | BIS registration, WPC approval, EPR and Legal Metrology labelling apply to whole categories (chargers, power banks, wireless audio, smartwatches). A category can't go live until it is cleared (§21). |
| **SEO** | Google treats huge numbers of near-identical, thin pages as low quality ("scaled content abuse"). Indexing has to be earned page by page (§17). |
| **Unit economics** | A US$2 item imported one at a time is hard to sell profitably in India (§12.4). |

### 1.4 How it is built

| Layer | Choice [Decision] |
|---|---|
| Storefront | Next.js 16, React 19, Tailwind 4, server rendering with Cache Components [Decision, pending ADR-005 after the repository audit, §A5] |
| Admin console | At Launch scope a protected `/admin` route group of the storefront's Next.js 16 app (shadcn/ui, TanStack Table), behind Cloudflare Access with two-factor login (D-10). A separate app is a Growth option. |
| Backend | Java 25 LTS and Spring Boot 4.2.x, built as a Spring Modulith **modular monolith**: one codebase, two runtime roles (`api`, `worker`) |
| Data | PostgreSQL 18 (managed: **single-AZ with point-in-time recovery at Launch**; Multi-AZ at the Growth entry gate or if the Owner declines the outage risk, C-42). Search in PostgreSQL full-text and trigram behind `SearchPort`; one Meilisearch Community instance only if benchmark T-08 shows PostgreSQL is not enough. Valkey only at the Scale tier (§A4). |
| Media | Object storage for original images: **Cloudflare R2 (default) or Amazon S3**, switchable by configuration (§6.4). imgproxy for resizing. Cloudflare CDN (`img.luxtronics.in`). |
| India services | Razorpay (payments), Shiprocket (shipping and COD), MSG91 (OTP and SMS), a WhatsApp Business provider, Amazon SES (email) |
| Hosting | AWS Mumbai (`ap-south-1`) for the backend and data, Cloudflare at the edge, Vercel (Mumbai region) for the storefront at first |
| Quality | GitHub Actions, Testcontainers, Playwright, Sentry, structured logs and uptime checks at Launch. OpenTelemetry tracing and Grafana dashboards are Growth items (LUX-090). |

### 1.5 How orders get fulfilled (client decision; nothing below is approved)

Candidate **hybrid** model [Assumption, not approved: C-01, C-08, C-25]:
- **Stocked, fast-ship.** Bestsellers held in a warehouse the Owner confirms. Only these may keep today's promises: 2–4 day delivery, 7-day replacement and, once Growth builds it, COD.
- **Import-on-order.** Everything else is bought by **request, then quote, then pay** (D-39). After payment it is ordered from Sunsky in one consolidated wholesale order a day, **placed by a person on Sunsky's website at Launch scope** (D-40), shipped to the Noida warehouse, checked, labelled, then sent on to the customer by Shiprocket.
  - Promise: a date range from the §13.3 formula. With the plan's own example ranges that is **12–27 days**, and **15–30 days** with Sunsky's cheapest freight method. A shorter single figure is not used.
  - Prepaid only.
  - Labelled clearly on every page.
  - Needs an importer of record, customs broker, receiving and QC (§A10) before it can be sold.

Direct dropship from China to the customer is possible but rejected for launch, because of customs, COD, returns and invoicing problems (§13.1).

### 1.6 Timeline and cost

One phase table governs (§A11). **Effort is the sum of the ticket size bands in §32.3a for Launch scope** (D-44). The 45–94 working days of the earlier plan were an unsupported top-down figure and are withdrawn (§33.1 explains why). Calendar time depends on who builds.

| Phase | Name | Launch effort (person-days, from tickets) | Output |
|---|---|---|---|
| 0 | Repository and decision baseline | 15–27 | Repository audit, ADRs, Sunsky questions sent, accounts, compliance census, library spike |
| 1 | Local platform foundation | 24–40 | Skeleton apps, local stack, Sunsky client with WireMock |
| 2 | Sunsky connector and pilot importer | 14–24 | Rate-limited connector, backfill of launch partitions, delta sync |
| 3 | Catalogue and family model | 12–21 | Product groups, categories, content |
| 4 | Images, search, storefront | 31–52 | Media pipeline, search, PLP and PDP |
| 5 | Price, availability, eligibility | 15–25 | Pricing engine, eligibility, compliance gate, landed-cost test |
| 6 | Cart, request-to-order, payment, orders (test mode) | 35–59 | Checkout, request flow, payments, invoices, order state machine |
| 7 | Operations, security, launch | 46–78 | Runbooks, hardening, backup drill, launch |
| 8 | Growth and scale | open-ended | Only trigger-based items (§A13, §A4) |
| | **Total phases 0–7 (Launch scope)** | **192–326 person-days (midpoint about 259)** | |

**Calendar range [Estimate]:**

| Basis | Staffing | Calendar | What it assumes |
|---|---|---|---|
| Ticket sum, low to high | One developer with AI coding agents, full-time, 5 productive days a week | about 38–65 weeks | Band bounds; no external waits; no rework beyond the band |
| Ticket sum, team | 3–4 people | about 14–24 weeks | The same effort in parallel with about 30% coordination cost |

The estimate has **no velocity evidence behind it yet**. The bands are deliberately conservative, and AI coding agents may beat them or may not. Re-base after Phase 2, when the first real velocity exists, and replace this table by measurement. External waits (Sunsky answers, IEC, GST, certificates, EPR, customs broker, DLT, KYC) sit on a separate critical path (§32.5) and can extend any basis.

- **Optional early win.** After the storefront is working (Phase 4), go live read-only with "Enquire on WhatsApp" instead of checkout, if the Owner approves (C-26). Google starts indexing earlier.
- **Running cost.** Three tiers, scope stated per line in §33. Figures there are plan estimates; AWS prices were not re-verified (`06_EXTERNAL_FACT_VERIFICATION.md`).
- **Development cost.** Not stated until the Owner gives rates (C-34); §33 gives person-days and a rate-times-effort formula.
- **Hidden business cost.** Keeping API access needs **at least US$2,000 of Sunsky purchases every rolling 180 days** (VIP tier) [Confirmed from the Sunsky site; the account was at about US$2,553 at the audit date]. That is about US$335 a month of buying and is a purchasing commitment, not a software fee (§A9).

### 1.7 What must happen before any code (Phase 0 blockers)

1. **Rotate the Sunsky API secret.** It was shared in chat. Store the new one only as the backend secrets `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`.
2. **Get written answers from Sunsky** (§35.2), at least on:
   - rate limit and concurrency;
   - **image quota for API downloads** and permission to use and host images;
   - what `leadTimeLevel=1` means;
   - the server time zone;
   - VIP continuity;
   - how to test `createOrder`;
   - cancellations and returns.
3. **Get client decisions** (§35.1) on:
   - the fulfilment model and the import checkout flow (C-01, C-37);
   - launch categories and size, after the compliance census (C-02, T-20);
   - margins and the per-order contribution floor (C-05, C-44);
   - the returns policy;
   - how Sunsky is paid (C-38) and insurance (C-39);
   - stop criteria (C-41);
   - budget and date.
   COD is a Growth item and needs no launch decision.
4. **Get a compliance review** with a CA, a customs broker and a lawyer (§21), and run the **compliance census** (T-20) that measures how much of the catalogue may be sold at all.
5. **Resolve the repository state.** The working tree deletes the committed Next.js app and replaces it with an uncommitted Vite prototype. Back up and preserve both before restructuring (§A5, §25.7).
6. **Decide whether any live supplier order may ever be placed** (C-23). Until that is answered in writing, none is (§A6).

### 1.8 Top risks (full register in §34)

| # | Risk | What we do about it |
|---|---|---|
| 1 | The image quota stops us publishing at scale | Ask Sunsky now. Prioritise images for published products. Fallbacks in §16.3. |
| 2 | VIP access lapses (purchases fall below US$2,000 in 180 days) | Track spend daily in the admin console and plan stock purchases to stay above the threshold. |
| 3 | Availability is unclear (`leadTimeLevel=1`) | Use a conservative policy. Confirm with a live quote before ordering. Refund automatically if the supplier fails. |
| 4 | Compliance blocks key categories | Give every category a compliance class. Publish only cleared classes. |
| 5 | Cheap items are unprofitable or uncompetitive | Use a price-band publish rule, a free-shipping threshold, and margin floors in the pricing engine. |
| 6 | Long import delivery hurts the brand | Label it clearly. Stock the bestsellers. Make import items prepaid only. |
| 7 | Sunsky changes the API without notice (there is no versioning) | Contract tests on recorded fixtures, a schema-drift alarm, and keep `raw_json`. |
| 8 | Only a small share of the catalogue may lawfully be sold, so the launch range is thinner than hoped (R-33) | Run the compliance census before sizing the catalogue (T-20). |
| 9 | One person is the single point of failure for the build and for operations (R-35) | A written handover pack, a second reviewer for money paths, and a named backup maintainer (C-43). |

---

## 2. What changed since plan.md

> 💡 **In plain words:** The first plan was written before we could test Sunsky's API. Now that we have tested it, several of its assumptions were wrong. Each row below shows what the first plan assumed, what we found, and what we will do about it.

| Topic | `plan.md` assumed | What we now know | What this plan does |
|---|---|---|---|
| Catalogue size | 250,000 products | 2,167,019 valid SKUs, 3,367,003 in total, 3,416 categories [Confirmed] | Mirror everything, publish a curated subset (§7) |
| Change rate | Periodic re-import | 47,000–71,000 changes a day, batch-published at night, some arriving late [Confirmed] | Cursor-based delta sync plus a 24–48 h overlap re-scan (§9.6) |
| API capacity | Not considered | About 1 call per 1.5 s is safe. 1,000,000-result cap per query. Deep pages are slow. [Confirmed] | One gateway with priority lanes, and a partitioned backfill (§9.3, §9.5) |
| Images | An `image_url` column | ZIP per product (about 891 KB, about 7.3 JPEGs), no URLs, quota unknown [Confirmed] | Media pipeline (R2 + imgproxy). Images are the publish bottleneck (§16). |
| Stock | `stock_status` | No quantities, only `status` and `leadTimeLevel` [Confirmed] | Availability policy plus an ETA engine, and our own inventory for stocked items (§13) |
| Variants | One row per product | Each colour is its own `itemNo`. 75.4% have a `modelList`, averaging 7.7 SKUs per group. [Confirmed] | Product = group, Variant = `itemNo` (§11.1) |
| Price | Supplier price plus margin | USD list price. The account price is 3–10.7% lower and only visible through quotes. 7 quantity tiers. [Confirmed] | Pricing engine: FX, duties, learned discount, guardrails (§12) |
| Supplier orders | Not covered | `createOrder` creates real orders. No cancel or return API. Callbacks are unsigned. [Confirmed] | At Launch a person places each order on Sunsky's website from a daily list; the API path is a Growth item with reconciliation before any retry (§9.10, §13.4) |
| Frontend | Next.js | Two earlier versions: an older committed Next.js 16 app (Dark Luxury, at `e19fe62`) and the **current demo** in `frontend/`: Vite, React 19, Tailwind 4, a light theme, 14 mock products and a complete shopping flow on fake data (§27.6) | Keep Next.js for server rendering and SEO, and port the demo's screens and look into it (§27.6) |
| Backend | Java 21, Spring Boot | Java 25 is the current LTS, Spring Boot 4.2 is current | Java 25 + Spring Boot 4.2 modular monolith (§8) |
| Data model | One `products` table | Supplier mirror, canonical catalogue, publication, commerce | Schemas owned by modules (§10) |
| Delivery plan | A 12-hour prototype | A production store with payments and compliance | A phased plan whose Launch-scope effort is summed from ticket sizes (§32) |
| Access risk | None | API access requires VIP: US$2,000 of purchases per 180 days [Confirmed] | A VIP spend tracker and alerts (§18) |

What stays from `plan.md`:
- The stack direction: Next.js, Spring Boot, PostgreSQL, R2 and Cloudflare. The Redis-compatible cache and Meilisearch from `plan.md` are now conditional: Valkey is Scale-only and Meilisearch is used only if benchmark T-08 fails (D-07).
- The import → store → index → images → display → sync flow.
- The landed-cost formula `selling price = landed cost ÷ (1 − margin)`.
- The rule that the API key lives only on the backend.

---

## 3. Goals, non-goals and success measures

> 💡 **In plain words:** This section says what success looks like, what we are deliberately **not** building in the first version, and the things that would count as failure even if the site technically works.

### 3.1 Goals

| # | Goal |
|---|---|
| G1 | Sell profitably online in India under the Luxtronics brand, with a premium look and feel. |
| G2 | Offer a much wider range than local competitors without looking like a supplier database. |
| G3 | Keep prices, availability and removals accurate automatically, without daily manual work. |
| G4 | Let a small team run daily operations from one admin console. |
| G5 | Grow without re-architecture: the Launch design keeps the seams (`SearchPort`, `ProductProvider`, partitioned mirror, module schemas) that let it reach 250k+ published and a full mirror when measured triggers fire (§23.5). Launch itself is 500–3,000 products. |
| G6 | Stay compliant with GST, consumer protection, product certification, packaging, privacy and security rules. |

### 3.2 Non-goals for the first version

- A multi-seller marketplace. Luxtronics is the only seller.
- Native mobile apps. A good mobile web experience comes first; a PWA is a Growth item.
- Selling outside India, or checkout in other currencies. Converting prices for display only is fine.
- Real-time stock from Sunsky. The API makes it impossible.
- Our own delivery fleet. Shiprocket's courier network covers it.
- Building a helpdesk. Use a SaaS helpdesk such as Zoho Desk or Freshdesk.
- Listing Sunsky products automatically on Amazon or Flipkart. A possible Growth item.
- A B2B or wholesale portal. Growth scope (LUX-070), using Sunsky's `priceList` tiers.
- At Launch scope, also not built: customer passwords and saved addresses, cash on delivery, instant checkout of import items, supplier ordering through the API, AI enrichment, Merchant feed and content hubs, WhatsApp automation, a feature-flag UI, distributed tracing, Multi-AZ and a read replica (§A13).

### 3.3 Anti-goals: failure even if it "works"

- The site looks like a raw supplier database: Chinese-English titles, watermarked photos, 3,416 random categories.
- Invented stock counts, countdown timers, fake reviews, or made-up MRP strike-throughs.
- Promising 2–4 day delivery on items that have to be imported.
- A shopper waiting on a live Sunsky call before a page loads.
- Sunsky credentials ending up in the browser, in frontend environment variables, or in git.
- Selling uncertified, unsafe or counterfeit-looking products.
- Taking a customer's money when the supplier order failed silently.
- Growing the catalogue faster than the team can receive, check and support what it sells.

### 3.4 Success measures

KPIs. The client sets the final targets after a baseline month; the targets below are starting proposals.

| KPI | Proposed target | Source |
|---|---|---|
| Catalogue freshness: time from a change appearing in the Sunsky list to it being visible in our database (SLI, §A3) | Set after the pilot baseline; no target until then | Sync monitor |
| Published products with images | 100% have ≥ 1, ≥ 90% have ≥ 4 | Media coverage report |
| Search zero-result rate | < 5% of searches | Search analytics |
| Delivered on or before the promised date | ≥ 95% | Order management |
| Return-to-origin (RTO) rate, all orders | < 12% | Shiprocket and order management |
| Gross margin after logistics and payment fees | ≥ client-set floor per category | Margin report |
| **Contribution per order** after product, freight, duty, payment fee, packaging, outbound shipping, and the return and defect allowance (§12.5) | ≥ the Owner's floor (C-44); no figure is proposed until T-23 gives landed-cost evidence | Margin report |
| Chargeback and refund rate | Ceilings set by the Owner (C-41) | Razorpay reports; order management |
| Conversion rate | Baseline in month 1, then +20% by month 6 | Analytics |
| Indexed pages / submitted pages | ≥ 70% for published product pages | Search Console |

SLOs (service-level objectives):

| Measure | Objective |
|---|---|
| Availability of storefront and API | **Launch: 99.5% a month (about 3.6 hours of downtime), single-AZ.** Growth, with Multi-AZ: 99.9% (about 43 minutes). The Owner accepts the Launch figure or buys Multi-AZ earlier (C-42). |
| Catalogue API p95, cached reads | < 200 ms |
| Cart and checkout API p95 | < 500 ms |
| Search p95, server time | < 100 ms |
| Product page LCP (Core Web Vitals, p75 on mobile) | < 2.5 s |
| INP / CLS (p75) | < 200 ms / < 0.1 |
| Sync lag (supplier change → our database) p95 | < 2 h |
| Payment webhook processed | < 1 min p95 |
| Recovery point / recovery time objective (RPO / RTO) | 5 min / 4 h, shown by a timed restore drill before launch (LUX-061) |

---

## 4. Sunsky facts that shape the design

> 💡 **In plain words:** These are the facts about Sunsky's system that we measured. Every big design choice in this plan traces back to one of these rows. The audit (`docs/SUNSKY_API_COMPLETE_AUDIT.md`) has the full evidence.

| # | Area | Fact | Status | Design consequence |
|---|---|---|---|---|
| F1 | Protocol | Every call is a POST to `https://open.sunsky-online.com/openapi/{endpoint}`, form-encoded. Auth parameters are `key` and `signature`. | [Confirmed] | One `sunsky-client` library owns this (§9.1) |
| F2 | Signing | `signature` = MD5 of the values of every parameter, `key` included. Values are sorted by parameter name and joined with no separator, then `@` and the secret are appended. Lower-case hex. | [Confirmed] | Golden-vector unit tests. The secret never leaves the backend. |
| F3 | Envelope | Success and error both return HTTP 200: `{"result":"success","data":…}` or `{"result":"error","messages":[…]}`. Responses are labelled `text/html`. | [Confirmed] | Never trust the HTTP status. Always parse the envelope. |
| F4 | Empty 404s | `getOrderDetails` and `getImages` can return HTTP 404 with an empty body | [Confirmed] | For images this means "nothing to download". For orders, check the order number. |
| F5 | Errors | An error with an empty message is returned both for throttling and for invalid parameters | [Confirmed] | Validate inputs locally, then treat an empty message as "throttled, back off" |
| F6 | Rate | Calls every 0.6–1 s: no errors for about 200 calls, then about 35% errors after roughly 10 minutes. Calls every 1.5 s: 0% errors in a test lasting minutes. Concurrency limit unknown. | [Measured: minutes-long tests] / [Open: hours-long behaviour] | A global limiter at 1 call per 1.5 s, adaptive (§9.3). A multi-hour soak test (T-01) comes before the backfill. |
| F7 | Latency (p50) | Search with 100 per page, pages under 1,000: 4.2 s. Pages 1,000–9,999: 15.8 s. Detail: 303 ms. Image ZIP: about 2.5 s. | [Measured: one residential Windows connection; production latency from Mumbai is Open, T-05] | Keep pages shallow. Budget time as well as calls. |
| F8 | Pagination cap | About 1,000,000 results per query. Past that, the same "clamped" page repeats with `success`. | [Confirmed] | Partitioned queries and repeated-page detection (§9.5) |
| F9 | Paging | `pageSize` is at most 100 (default 40). There is no sort parameter. With `gmtModifiedStart`, results come in ascending `gmtModified` order. | [Confirmed] | Cursor algorithms rely on that ascending order |
| F10 | Changes | `product!search.do` with `gmtModifiedStart=T&status=-1` returns every change, including deletions and stock-outs | [Confirmed] | Delta sync (§9.6) |
| F11 | Batch publishing | About 71% of changes are stamped 00:00–03:00 Sunsky time. Some appear later with older timestamps. | [Measured: one day, 71,127 changes; 5 late products] | Re-scan an overlap window of at least 24 h every night [Estimate] |
| F12 | Timestamps | Format `MM/dd/yyyy HH:mm:ss` with no zone. The audit saw two conflicting signals: an echo consistent with UTC−5, and a website shipping cut-off in GMT+8. | [Confirmed: format] / [Open: zone, S-06] | Store the raw string and parse it with a configurable zone, assumed to be `Asia/Shanghai`. Test both zones (M-03). |
| F13 | Bulk touch | The whole catalogue was re-stamped on 10/14/2026, the earliest valid `gmtModified` | [Confirmed] | Many SKUs share timestamps, so the backfill must partition by category |
| F14 | Search payload | Search returns full records | [Confirmed] | The mirror needs no per-SKU detail calls |
| F15 | Content fields | `description` and `paramsTable` are HTML. Structured `params` exist on only 2.9%. `videoUrl` on 42.6%. `brands` (device compatibility) on 65%. | [Confirmed on sample] | HTML sanitising, spec parsing, a device taxonomy (§11) |
| F16 | Variants | `groupItemNo`. 75.4% of SKUs have a `modelList`, averaging 7.7 SKUs per group (max 36). Only one variant dimension. Messy `modelLabel` values. | [Confirmed on sample] | Group builder and label normaliser (§11.1) |
| F17 | Price tiers | `priceList` has 7 quantity tiers on 94.5% of SKUs. `moq` above 1 on 3.6% (up to 500). | [Confirmed on sample] | Retail uses tier 1. Tiers feed B2B later. MOQ rule. |
| F18 | Images | ZIP only (`size` up to 1600, optional `watermark`). Average 891 KB and 7.3 JPEGs. Names are `{itemNo}.jpg`, `{itemNo}_n.jpg` and `{groupItemNo}_Bn.jpg`. `getImageChangeList` lists changes. | [Confirmed] | Media pipeline that de-duplicates shared group images (§16) |
| F19 | Image quota | The website allows VIP accounts 1,000 non-watermarked products a month. Whether the API counts is unknown. Gold and Diamond tiers are unlimited. | [Open] | **Critical.** Ask now. Fallbacks in §16.3. |
| F20 | Account price | Prices are USD with 4 decimals. The account price is 3–10.7% below list and only visible through `getPricesAndFreights`. | [Measured: 13 quotes] | Learn the discount by sampling at least 500 quotes before any price is published (§9.4, J7, T-11) |
| F21 | Freight to India (1 unit, example) | YanWen US$3.13 (10–15 days), POST NL US$5.69, DHL US$27.99 (3–6 days), UPS US$58.50 | [Confirmed] | Freight table and ETA engine (§13.3) |
| F22 | Stock | No quantity anywhere. `status` 1 = valid, 2 = deleted, 3 = out of stock. 40.6% of valid SKUs have `leadTimeLevel=1`, which the docs call "out of stock". | [Confirmed] / [Open] | Availability policy (§13.2) |
| F23 | Warehouse | 97.3% CN in the sample. EU-warehouse items to India offered only "Pick up". | [Confirmed on sample] | Publish only `warehouse=CN` |
| F24 | Countries | 217 shipping countries. India id 197, USA id 41. | [Confirmed] | Config constant, re-synced weekly |
| F25 | Orders | `createOrder` creates a **real** order (`shipment` = drop or wholesale, `useBalanceOnly`). Never tested; the response shape has never been seen. Account balance is 0. | [Documented, never observed] / balance [Confirmed] | No live call until §A6 conditions are met. Gated, never auto-retried (§9.10) |
| F26 | After-sales | No API for cancellations, returns or refunds | [Confirmed] | A manual process with Sunsky's sales manager, tracked in the admin console |
| F27 | Callbacks | `order/shipped`, `order/cancelled`, `order/tracking`. Registered via the sales manager, retried every 5 min, with no documented signature. | [Confirmed from docs] | Treat as a hint, then re-fetch the order through the API (§9.9) |
| F28 | Hot items | 1,000 unranked `itemNo`s per country | [Confirmed] | A seed for the launch catalogue and a demand signal |
| F29 | Access | API access needs VIP: at least US$2,000 of purchases in the last 180 days. The account was at about US$2,553 over 1 Sep–10 Dec. | [Confirmed from the website] / account level [Measured at the audit date]; what counts as a purchase and when the level is re-checked is [Open] (S-05) | VIP spend tracker and alerts |
| F30 | Website | The Sunsky website blocks automated access (Cloudflare 403) | [Confirmed] | API only. No scraping. |
| F31 | Versioning | There is no API versioning | [Confirmed] | Contract tests, a schema-drift alarm, keep `raw_json` |
| F32 | Category counts | Counts summed over the 20 top-level categories exceed the global total by 988 | [Open] | A SKU may sit in more than one category. The model allows it (§10.3). |

Volume estimates:

| Item | Estimate | Status |
|---|---|---|
| Full JSON, valid SKUs / all statuses | about 15 GB / 23 GB | [Estimate] |
| PostgreSQL storage, mirror and catalogue | 15–25 GB, more with history and indexes | [Estimate] |
| Initial load, valid SKUs | about 21,700 search requests, 27–33 h sequential | [Estimate] |
| Images for every valid SKU | 1–2 TB, about 100 days if downloaded one after another | [Estimate] |
| Daily delta | 470–710 requests (35–50 min of API time) | [Estimate] |

---

## 5. Decision log

> 💡 **In plain words:** This is the list of choices this plan makes, each with the main reason and the alternatives that were weighed. Every row is a **[Decision]** made by this plan. **No row is approved by the Owner today**; a row binds the business only once the Owner approves it as an ADR or an answered register row (§A0). Scope says whether the decision is part of Launch (L), Growth (G) or Scale (S). Any later change should be written down as an "ADR" (a one-page decision record). The same table, with ADR numbers, is in `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`.

| ID | Decision | Main reason | Alternatives considered | Scope | Revisit if |
|---|---|---|---|---|---|
| D-01 | Custom headless commerce (Approach A, §6.1). **Chosen subject to costing the commerce core** against standard Shopify and Medusa (T-24 desk check, §6.1). | The hard parts (mirror, pricing, publishing, supplier orders, import requests) are custom whatever we choose. Full control. No per-order platform fees. | B. Medusa, Vendure or Saleor plus a sync service; C. standard Shopify plus middleware; D. proxy Sunsky live with no mirror | L | Time to market becomes the only priority, or the costing in §6.1 shows the commerce core costs more than a platform plus apps |
| D-02 | Two-layer catalogue: a **mirror of the chosen category partitions** plus a curated publication. A full mirror is a Growth option. | Mirroring only what can be sold keeps the launch small and cheap; the partitioned design lets the mirror widen later without a re-import. A full walk is about 21,700 pages (about 9 h of calls) [Estimate], so widening is cheap when wanted. | Import and publish everything; import only chosen categories with no wider mirror; live proxy | L | Sunsky offers a bulk feed with images and licence terms, or Stage A is approved |
| D-03 | Product = Sunsky variant group (`groupItemNo`). Variant = `itemNo`. | Matches how people shop ("this case, which colour?") and cuts 2.17M SKUs to about 0.85M pages | Product = one SKU; product = brand and model family | L | Groups turn out to mix unrelated items |
| D-04 | Java 25 LTS, the latest Spring Boot 4.2 patch, Spring Modulith modular monolith. One artifact with two roles, `api` and `worker`. | Simple to run, strong boundaries, easy to split later. Java 25 has Premier Support to Sep 2030 [Verified-P]; Boot 4.2 is the line with OSS support to Dec 2027 [Verified-S]. Plan a Boot upgrade within 12 months. | Kotlin or Node/TypeScript backend (C-43); a microservice split; Java 21 LTS | L | One module needs independent scaling. Extract it then. |
| D-05 | PostgreSQL 18, managed. **Single-AZ with point-in-time recovery and a timed restore at Launch**; Multi-AZ at the Growth entry gate (G7) or earlier if the Owner declines the outage risk (C-42). | Mature. JSONB for `raw_json`, partitioning, `pg_trgm`. Community support to about Nov 2030 [Verified-S, inferred]. Multi-AZ doubles the database cost for an outage risk the Launch SLO (99.5%) accepts. A newer major (for example 19) is considered only at the first planned major upgrade, after its GA and the managed service's offering are checked [Open: not verified]. | MySQL; DynamoDB; Aurora PostgreSQL; a self-managed instance | L | Write load outgrows one primary, the Owner will not accept single-AZ (C-42), or downtime gains a cost |
| D-06 | Valkey (Redis-compatible), **only at the Scale tier**, for cache and sessions. Until then the rate-limit state lives in PostgreSQL and sessions are server-side rows in PostgreSQL (Spring Session JDBC), so a session can be revoked. When adopted, use 9.1 or 8.1, not 8.0. | Open licence; works with Spring Session and Bucket4j. Valkey 8.0 support ends 2027-09-15 and 9.x exists [Verified-P]. No measured need yet (T-09). | Redis OSS or ElastiCache from day one; in-memory only | S | A measurement shows the database cannot hold the rate-limit or session load |
| D-07 | Storefront search behind a `SearchPort` interface. Start on PostgreSQL full-text search and `pg_trgm`; add **one** Meilisearch Community instance only if benchmark T-08 shows PostgreSQL misses the latency target at the stage's document count. | Fewer moving parts. Meilisearch replication and sharding require the BUSL-licensed Enterprise Edition, so two Community nodes are not a replicated pair [Verified-P]. The index is rebuildable from PostgreSQL. | Meilisearch from day one; OpenSearch; Typesense; Algolia | L | T-08 fails, or high availability for search is required (§15.5; a commercial licence or another engine is then costed) |
| D-08 | Images: ZIP → originals in object storage → imgproxy → Cloudflare CDN. **Object storage is R2 by default, with S3 as a supported option** (D-37). | No image URLs from Sunsky. Resizing on demand means we store one original, not every size. | Hotlink Sunsky images; store every rendered size; a SaaS image CDN | L | Sunsky allows hotlinking |
| D-37 | **Object storage behind one `ObjectStoragePort`, using the S3 API.** Cloudflare R2 and Amazon S3 both work, chosen with `MEDIA_STORAGE_PROVIDER`. R2 is the default until the client decides (C-21). | Both speak the S3 API, and files are named by content hash (`originals/{sha}`), so the database never stores a provider URL. Switching is a configuration change plus a one-off copy. Reasons for each in §6.4. | R2 only; S3 only | L | Image volume, egress pattern or the client's cloud policy changes (§6.4.3) |
| D-09 | Next.js 16 storefront. Port the Vite prototype's UI into it, subject to ADR-005 after the repository audit (T-12). | Hundreds of thousands of indexable pages need server rendering. Next.js 16 is the Active LTS line [Verified-P]. | Keep the Vite single-page prototype; Remix; Astro | L | The repository audit shows the committed app is unusable |
| D-10 | **At Launch the admin console is a protected `/admin` route group of the storefront app, served only on `admin.luxtronics.in`.** That host is proxied by Cloudflare with Cloudflare Access and TOTP in front of it; `www.luxtronics.in` (not proxied, §22.3) returns 404 for `/admin`. The route group has its own layout, its own API client and no shared client state. A separate admin app is a Growth option. | One deploy, one pipeline and one design system for one developer. The separation that matters (authentication, authorisation, network access) is enforced by Cloudflare Access and by the API, not by a second app. | A separate admin app from day one; Retool or a hosted admin tool | L | More than one admin team, a different release cadence, or a security review requires a separate origin |
| D-11 | One `SunskyGateway`, with a distributed token bucket (1 call per 1.5 s) and priority lanes P0–P4 | Shares a scarce budget fairly. Interactive calls are never starved. | Per-job rate limits with no shared budget; a queue service in front of Sunsky | L | Sunsky publishes higher limits |
| D-12 | Store `raw_json` for every supplier record | Survives API drift. Lets us re-derive fields without re-downloading. | Store only parsed fields | L | — |
| D-13 | Delta sync by `gmtModified` cursor, plus a nightly overlap re-scan and a weekly reconcile | Proven in the audit. Catches late arrivals. | Full re-pull on a schedule; webhooks (not offered by Sunsky) | L | Sunsky adds webhooks for product changes |
| D-14 | Base currency INR. Prices include GST. Money stored as integer paise. | Indian consumer law and simple maths | Store money as decimals; multi-currency from day one | L | Selling abroad |
| D-15 | Hybrid fulfilment: stocked plus import-on-order | Keeps the brand's fast-delivery promise where it matters | Pure dropship from China; stock everything; import-on-order only | L | The client chooses differently (§35.1) |
| D-16 | `createOrder` is **not called at Launch**: a person places supplier orders on Sunsky's website. When the API path is built (Growth, LUX-084) it always needs human approval and is never retried automatically when the outcome is unknown. | A duplicate is a real purchase. There is no cancel API, no sandbox and no idempotency key. | Automatic ordering with retries; ordering only by the API | L | Sunsky gives a sandbox and an idempotency key (S-17, S-19) |
| D-17 | Razorpay as primary payment gateway, Cashfree or PayU on standby. Hosted checkout. | UPI coverage and Indian methods. Keeps PCI scope minimal. | Cashfree or PayU as primary; PayPal; Stripe (not for India domestic) | L | Fees or approval issues |
| D-18 | Shiprocket for domestic shipping | Serviceability, AWB, labels, tracking, NDR and COD remittance through one API | Direct courier contracts; Delhivery or Shipway APIs | L | Volume justifies direct courier contracts |
| D-19 | MSG91 for OTP and SMS, a WhatsApp Business provider, Amazon SES for email | DLT-compliant SMS in India. WhatsApp is the brand's main channel. | Twilio; Gupshup; SendGrid | L | — |
| D-20 | AWS Mumbai for the backend and data. Cloudflare edge. Storefront on Vercel (Mumbai region) at first, **with a portability rule**: no Vercel-only feature is used unless a documented self-hosted equivalent exists (§22.2). | Indian region, managed services. Vercel is the fastest path for Next.js. | DigitalOcean Bangalore; a single VM; GCP Mumbai; Azure | L | Cost, or the portability test in §22.2 fails. Self-host the storefront on ECS then. |
| D-21 | Infrastructure as code with OpenTofu (Terraform-compatible). **Launch scope is minimal**: staging and production network, database, compute, buckets, DNS and secrets (LUX-016). Environments beyond those are Growth. | Repeatable environments and a tested rebuild | Terraform; Pulumi; manual console work; CloudFormation | L | — |
| D-22 | Sentry, structured logs, uptime checks, a status page and business alerts at Launch. **OpenTelemetry tracing and Grafana dashboards are Growth items (LUX-090).** | Enough to see and fix problems for one developer without running a tracing stack. The vendor-neutral OpenTelemetry API is still used in code so tracing can be switched on later. | Datadog; New Relic; CloudWatch only | L | A defect cannot be diagnosed from logs and metrics alone |
| D-23 | JobRunr (PostgreSQL storage) for durable jobs, ShedLock for singleton schedulers. **Compatibility with Spring Boot 4.2 is proven by spike T-22 (LUX-078) before the build starts; `db-scheduler` is the named fallback.** | Retries, dashboard, no extra infrastructure. | `db-scheduler`; Quartz; SQS plus Lambda; Spring `@Scheduled` only | L | The spike fails or job volume needs a queue (SQS) |
| D-24 | Sanitise supplier HTML with the OWASP Java HTML Sanitizer | Supplier HTML is an XSS risk | Jsoup allow-lists; a regex clean-up | L | — |
| D-25 | Publish rules are versioned data, previewed and approved, with a blast-radius guard | One bad rule could unpublish the store | Hard-coded rules; rules with no preview | L | — |
| D-26 | Index only quality-gated pages. Segmented sitemaps. `noindex` for search and thin facets. | Avoids a "scaled content abuse" penalty | Index everything; index nothing | L | — |
| D-27 | No fake scarcity, reviews or MRP. Reviews only from verified purchases. | CCPA dark-pattern guidelines and E-Commerce Rules | Allow unverified reviews; show estimated MRP strike-throughs | L | — |
| D-28 | Device-first navigation ("My Device") | About 73% of the catalogue is device-specific | Category-first navigation only | L | — |
| D-29 | Monorepo: pnpm and Turborepo for JavaScript, Maven multi-module for Java | One place for the code, the contracts and the docs | Separate repositories | L | — |
| D-30 | REST and OpenAPI 3.1 (springdoc) → generated TypeScript client. RFC 9457 errors. Idempotency keys. | Typed contract across the stack | GraphQL; tRPC; hand-written clients | L | — |
| D-31 | HttpOnly session cookies backed by Spring Session JDBC at the Lean and Launch tiers (Valkey at Scale, D-06). At Launch only staff have sessions with a password; shoppers have a short order-lookup session after an OTP (D-41). No tokens in `localStorage`. | Safer against XSS. Revocable. Simple. | JWT in `localStorage`; stateless JWT cookies; an identity provider such as Auth0 or Keycloak | L | Native apps arrive (add OAuth tokens then) or customer accounts are built (LUX-086) |
| D-32 | AI enrichment is **a Growth item (LUX-083)**: optional, batch, human-reviewed, never invents facts. Claude via the Anthropic Java SDK and the Message Batches API. At Launch staff write or edit the 500–3,000 product pages. | At launch size a person can edit every page, and the review queue plus the evaluation would cost more than they save. | Human-written content only; a third-party content tool; a self-hosted model | G | The catalogue exceeds what a person can edit (§28.1), or quality or cost does not justify it |
| D-33 | Every store category has a `compliance_class`. Only cleared classes can publish. | Certification rules apply per product type | Per-product compliance flags only | L | — |
| D-34 | Feature flags stored in the database, behind an OpenFeature-style interface. **At Launch they are set by environment configuration and a database row changed by a developer; the admin UI is a Growth item (LUX-090).** | Safe rollout of checkout and stages without building a UI for one operator. | LaunchDarkly or Unleash; environment variables only | L | A second operator needs to flip flags |
| D-35 | Secrets only in AWS Secrets Manager. The Sunsky secret is rotated before any build. | It was exposed in chat | Environment files; a password manager; SSM Parameter Store | L | — |
| D-36 | Persistence with **Spring Data JDBC** for aggregates and **`JdbcClient`** for bulk SQL (`MERGE`, reports). No JPA or Hibernate. | Predictable SQL for millions of rows; no lazy-loading or dirty-checking surprises in sync jobs | JPA with Hibernate; jOOQ; MyBatis | L | Team strongly prefers JPA for the commerce modules (allowed per module, never in `supplier`) |
| D-38 | **One architecture in three scopes** (Launch, Growth, Scale; §A13). Launch is the smallest design that can take a paid, lawful order; Growth and Scale items are specified but have their own triggers. | A one-developer project cannot build and operate the Scale design before it has a customer. Nothing built for Launch is thrown away later. | M. Build only a minimal store and redesign later; L. build the Scale design first | L | The Owner wants a larger launch and funds a team |
| D-39 | **Import items are bought by request, then fresh quote, then payment link.** Quote validity is about 24 h. A quote inside a ±3% tolerance of the listed price and above the margin floor is sent automatically; otherwise staff review it. A mixed cart is split into a stocked order and an import request. The decision is the plan default until the Owner decides (C-37). | A live quote on a 1-call-per-1.5-s gateway with a 3 s timeout and unmeasured quote latency would fail or stall checkout (T-01). Charging before a valid quote is the pay-then-verify pattern the audit rejected. | Instant checkout with a live quote (kept as Growth, LUX-085); pay first and refund if the supplier cannot supply (rejected) | L | T-01 shows the quote latency and error rate allow instant checkout |
| D-40 | **Supplier orders are placed by a person on Sunsky's website at Launch** (an **Assumption** until S-36 is answered; F30 only says the site blocks automated access). The console builds the daily list, and staff record the Sunsky order number. The `createOrder` connector exists only against WireMock (LUX-052). | `createOrder` has never been tested, has no cancel API and no idempotency key. At launch volumes a person can place the orders in minutes a day. | API ordering with human approval (Growth, LUX-084) | L | Order volume makes manual entry the bottleneck, and C-23, S-17, S-18, S-19 are answered |
| D-41 | **Guest checkout with OTP order lookup, no passwords, at Launch.** Customer accounts with saved addresses and history are a Growth item (LUX-086). | Passwords add a credential store, reset flows, breach duties and support load that a first launch does not need. An OTP to the order's phone or email proves ownership for lookup and returns. | Accounts at launch; sign-in with Google | L | Repeat-purchase data or support load justifies accounts |
| D-42 | **Seven code modules plus `shared`** (`supplier`, `catalog`, `pricing`, `commerce`, `fulfillment`, `customer`, `ops`). The 21 areas of the earlier plan become packages inside them and keep their own database schemas (§8.3). | Each module boundary costs tests, events and review. Seven boundaries match the seams that matter; the schemas keep the data separable. | 21 Modulith modules; a plain layered monolith | L | A module needs independent scaling or a second team owns it |
| D-43 | **The compliance census (T-20) gates the launch catalogue size** (C-02). No catalogue size is committed before it reports. | Registration rules apply to whole categories. The share of SKUs that may lawfully be sold is unknown and decides whether the launch range is thin. | Choose the categories first and check compliance later | L | The census shows the sellable share is large and the Owner wants more |
| D-44 | **Effort is planned from the sum of ticket size bands**, as an Assumption, and re-based after Phase 2 (§33.1). The earlier 45–94 day figure is withdrawn. | The top-down figure disagreed with the ticket bands by about 4 times and had no evidence. | Keep 45–94 days; use a team estimate | L | Velocity measured after Phase 2 differs from the bands |
| D-45 | **A return and defect allowance is part of every price, and an order must clear a contribution floor and a minimum basket** (§12.5). The floor is the Owner's (C-44). | A US$2 item sold once has little room for a failed delivery or a return. Without an allowance the margin is overstated. | Margin floor on product margin only | L | Measured return and defect rates change the allowance |
| D-46 | **Launch SLO is 99.5% availability** (about 3.6 h a month), single-AZ; Growth with Multi-AZ is 99.9%. | The Launch design has one database instance. The SLO says what it can honestly deliver. | Promise 99.9% at launch | L | Multi-AZ is bought earlier (C-42) |

---

## 6. Approaches considered

> 💡 **In plain words:** There were three realistic ways to build this store. We recommend building our own (Approach A), because the difficult Sunsky-specific parts have to be custom-built whichever way we go.

### 6.1 Platform

| | **A. Custom headless (chosen, subject to costing)** | B. Open-source engine plus sync service (Medusa, Vendure, Saleor) | C. Standard Shopify plus middleware and apps |
|---|---|---|---|
| What it is | Spring Boot modular monolith and Next.js. We build the catalogue, cart, checkout and order management. | Medusa, Vendure or Saleor handles commerce, and a custom service syncs Sunsky into it | Shopify holds the catalogue and checkout. Middleware pushes Sunsky changes through the Admin API. |
| Fits the Launch catalogue (500–3,000 products) | Yes | **Yes.** At this size an engine's catalogue and admin are adequate. | **Yes.** Launch size is well inside Shopify's limits. |
| Fits a 2M-SKU mirror and 250k+ published (Growth and Scale) | Yes, designed for it | Their data models and admin screens are not built for millions of variants. The mirror has to live outside the engine anyway. | 50,000–70,000 changes a day through Admin API rate limits is slow, and the mirror lives outside |
| Sunsky-specific logic | Native | Still custom | Still custom, in the middleware |
| Indian integrations | Built by us: Razorpay, Shiprocket, MSG91, GST invoices | Some plugins exist. GST invoicing is custom. | Apps exist (Razorpay, Shiprocket, GST invoice apps) |
| Monthly cost | Infrastructure only (§33), plus the build effort of the commerce core (§33.1) | Similar infrastructure, less commerce build | A standard Shopify plan (list prices to be checked, about US$30–400 a month [Estimate]), transaction fees, GST and shipping apps, plus middleware hosting. Shopify Plus is not needed at this size. |
| Time to first sale | Slowest | Medium | Fastest |
| Lock-in | None | Medium | High |
| Team fit | Java and Next.js, as decided earlier | Adds a Node or Python backend | Liquid or Hydrogen, plus middleware |
| **Verdict** | **Chosen, subject to the desk costing T-24.** The mirror, pricing, import-request and receiving logic are custom in every option. | Credible at Launch size. Rejected for the Scale design: the mirror lives outside the engine anyway. | Credible at Launch size and the fastest to a first sale. Rejected on control and sync limits at Scale. **Reconsider if T-24 shows the custom commerce core costs more than platform fees would over two years, or if speed beats everything.** |

**Documented exit.** The commerce core (cart, checkout, orders, payments, invoices) is the part most likely to be replaced by a platform. It sits behind the `commerce` module's own API (§8.3) so that, if T-24 or later evidence favours a platform, the mirror, catalogue and pricing modules stay and only `commerce` is swapped.

A fourth option, D, was to proxy the Sunsky API live with no mirror. It was rejected because of 4-second responses, the rate limits, no search across the catalogue, and no SEO.

### 6.2 Catalogue strategy

| Option | Verdict |
|---|---|
| Import everything, publish everything | Rejected. Images, compliance, SEO and unit economics all fail (§1.3). |
| Import only chosen categories | Rejected. We can't find good products elsewhere, can't reconcile, and expanding means a re-import. |
| **Mirror everything, publish a curated set** | **Chosen** (§7) |
| Live proxy | Rejected (§6.1) |

### 6.3 Other choices in brief

| Choice | Options weighed | Pick and why |
|---|---|---|
| Storefront rendering | Next.js (server-rendered) vs the Vite single-page prototype | **Next.js.** A client-rendered single-page app can't serve hundreds of thousands of indexable, fast pages. Keep Vite's UI ideas only. |
| Storefront search | Meilisearch, OpenSearch, Typesense, Algolia, PostgreSQL only | **PostgreSQL full-text and trigram behind `SearchPort` at Launch (D-07)**; Meilisearch Community only if benchmark T-08 shows PostgreSQL is not enough at the stage's size.<br>- OpenSearch: more scale, heavier to operate. Stays possible through `SearchPort`.<br>- Typesense: similar, with built-in clustering. A viable alternative.<br>- Algolia: priced per record and operation, which gets expensive at 250k–850k records with heavy update volume.<br>- PostgreSQL only: adequate at 500–3,000 documents with synonyms and trigram typo tolerance; weaker at facets and typo tolerance above tens of thousands.<br>Any switch needs an ADR. |
| Hosting | AWS Mumbai, DigitalOcean Bangalore, a single VM | **AWS Mumbai** for production: managed PostgreSQL in an Indian region, single-AZ with point-in-time recovery at Launch and Multi-AZ at Growth (D-05). DigitalOcean is a cheaper option for staging or a lean beta. A single VM is for development only. |
| Job runner | JobRunr, db-scheduler, Quartz, SQS + Lambda | **JobRunr**: durable, with retries and a dashboard on PostgreSQL. |

### 6.4 Object storage: Cloudflare R2 or Amazon S3

> 💡 **In plain words:** Both services store files and speak the same "S3" language. So the plan keeps **both** as options. The code talks to a single storage interface, and one setting (`MEDIA_STORAGE_PROVIDER`) chooses which one is used. R2 is the default only because it was decided first. The reasons for each are below, so the client can pick with open eyes.

#### 6.4.1 What each one does well

| | **Cloudflare R2** (default) | **Amazon S3** (Mumbai, `ap-south-1`) |
|---|---|---|
| Storage price [Estimate, verify] | About US$0.015 per GB-month | About US$0.025 per GB-month, less with Intelligent-Tiering for rarely used files |
| Download (egress) fees | **None** | Charged when data leaves AWS, **but free to CloudFront, and free to imgproxy running inside the same region** |
| Reads from imgproxy on ECS | Cross the internet, through the NAT gateway. **NAT charges apply** (about US$0.045–0.06 per GB [Verify]). | Through a free **S3 gateway endpoint**. No NAT cost, lower latency. |
| Access control | API keys, stored as secrets and rotated | **IAM roles** on the ECS task. No keys to leak or rotate. |
| Fits where Cloudflare already is | Yes: same account as DNS, WAF, CDN and Access | Cloudflare can still sit in front of imgproxy, so nothing changes for shoppers |
| Compliance records (invoices, 8 years) | Versioning is available. A legal-hold lock equivalent to S3 Object Lock is not something we can rely on [Verify]. | **Object Lock (WORM)**, versioning, replication to ap-south-2, and lifecycle rules, all in one place |
| Backups | Needs `rclone` jobs into S3 anyway (§22.8) | Versioning and cross-region replication are built in |
| One bill, one console, one audit trail | No: a second vendor | **Yes**, with the rest of the AWS estate |
| Region and data location | Automatic placement, with location hints | **Exactly Mumbai**, which helps the DPDP data-location story (§20.5) |
| Serving large files straight to many users | **Cheapest**: no egress fee | Expensive without CloudFront |
| Lock-in | Low: S3 API | Low: S3 API |

#### 6.4.2 What it means for this project

- **Only imgproxy reads the originals.** Shoppers receive resized images from the Cloudflare cache, never the original files. So R2's biggest advantage, free egress, matters less here than it first appears.
- **Reading every original once costs about US$100 in NAT charges** with R2 at the full catalogue (about 1.9 TB) [Estimate]. After that, most requests are answered by the Cloudflare cache. That is small money, but it is real and avoidable.
- **Storage is a few dollars a month either way** (table in §16.2). The cost gap is not a reason to choose.
- **Private documents have stricter needs than photos.** Invoices must be kept for years and must not be changed (§19.7). S3 Object Lock does that directly.

#### 6.4.3 Three ways to configure it

| Setup | Images and feeds | Invoices, compliance documents, backups | Pick it when |
|---|---|---|---|
| **1. R2 for everything** (today's plan) | R2 | R2, with a daily copy into a versioned S3 bucket | The client wants the lowest storage bill and a Cloudflare-centred setup |
| **2. S3 for everything** | S3 | S3, with Object Lock | The client wants **one cloud, one bill, no static keys**, and simpler audits |
| **3. Split** | R2 | S3 with Object Lock | The client wants cheap image storage and the strongest record-keeping |

**Our recommendation [Recommendation, the client decides]:** **setup 2 or 3.** Reading from S3 inside AWS is cheaper to run and has fewer secrets, and Object Lock suits invoices. Setup 1 is perfectly workable and stays the default only until C-21 is answered. A switch before launch costs a few hours. After launch it costs a one-off copy.

#### 6.4.4 How the code keeps both options open

- **One interface:** `ObjectStoragePort` (put, get, presigned URL, delete, list). It is implemented once with the AWS SDK S3 client. R2 is the same client with a different `endpoint`.
- **One setting:** `MEDIA_STORAGE_PROVIDER` is `r2` or `s3` (Appendix C).
- **Keys are content hashes**, not URLs. The database stores `originals/{sha[0:2]}/{sha}.jpg`, so changing provider never touches a database row.
- **imgproxy supports both** through its S3 source, with a custom endpoint for R2.
- **Local development and CI** use MinIO, which also speaks the S3 API, so tests never depend on either provider.
- **Switching later:** copy the bucket (`rclone` or S3 Batch Replication), flip the setting during a quiet hour, and keep the old bucket read-only for 30 days.
- **Tests:** contract tests run against MinIO. A weekly check against the real provider confirms presigned URLs and Object Lock behave as expected.

---

### 6.5 Why not the alternatives: reasons for every technology choice

> 💡 **In plain words:** §5 gives the main reason for each decision. This table adds what was **not** chosen and why, and when it would be worth changing. It is there so nobody has to ask "why didn't we use X?" again.

| Decision | Alternatives weighed | Why this one | Why not the others | Change it when |
|---|---|---|---|---|
| **Java 25 + Spring Boot** (D-04) | Node.js/NestJS, Kotlin, Go, Python/Django | Strong typing for money, tax and state machines. Mature libraries for jobs, security, PDF and database work. Matches the team's earlier decision. | Node shares types with the frontend, but is weaker for heavy batch jobs and long-running sync. Go is lean but has fewer batteries. Python is slower for bulk work and enforces fewer boundaries. | The team cannot hire or maintain Java |
| **Modular monolith** (D-04) | Microservices | One deployable, one database transaction across order, payment and inventory, and far less to operate for a small team. Spring Modulith **checks the boundaries in tests**. | Microservices add networking, tracing, versioning and many deployments before there is a scale need | A module needs independent scaling (§23.5) |
| **PostgreSQL 18 on RDS** (D-05) | MySQL, MongoDB, Aurora, DynamoDB, self-managed on EC2 | One engine for orders (strict transactions) and the mirror (JSONB, partitions, `MERGE`, `pg_trgm`). | MongoDB is weaker for transactions and reporting. DynamoDB makes ad-hoc reports and joins hard. Aurora costs more with more lock-in, and plain RDS is enough here. Self-managed means we run backups and failover ourselves. | Write load outgrows one primary |
| **Valkey 8** (D-06) | Redis, Memcached, database-only | Open source, supported on ElastiCache, and usually a little cheaper than Redis there [Verify]. Same commands, so Spring Session and Bucket4j work. | Redis changed its licence. Memcached has no persistence and no structures for locks and rate limits. A database-only approach would load the primary with session and rate-limit traffic. | — |
| **ECS Fargate** (§22) | Kubernetes (EKS), EC2, Lambda | No servers or clusters to manage. Enough for 2 roles, imgproxy and a job worker. | EKS adds cluster operations the team does not need. EC2 means patching. Lambda suits JVM badly (cold starts) and long jobs. | Many more services, or a platform team |
| **imgproxy** (D-08) | Cloudinary or Imgix, `next/image`, Thumbor, a Lambda, pre-generating every size | Fast (libvips), signed URLs, S3 source, one original per image, free and self-hosted. | Hosted services charge per transformation or per stored asset, which adds up at millions of images. `next/image` bills per optimisation on Vercel and puts the load on the storefront. Pre-generating about 6 sizes multiplies storage and must be repeated for every change. Thumbor is heavier to run. | Image traffic is so small a hosted service is cheaper than running imgproxy |
| **Cloudflare at the edge** (D-20) | CloudFront, Akamai, Fastly | DNS, WAF, bot rules, Turnstile, Access and CDN in one place, with no egress charges on cached traffic. | CloudFront is a fine option if the client wants everything in AWS (it also integrates with S3). It adds separate WAF, bot and login-gate products to pay for and configure. | The client decides on an AWS-only policy |
| **Storefront on Vercel first** (D-20) | ECS, Amplify, Cloudflare Pages | The fastest route to a working Next.js 16 site with tag-based cache refresh and previews. | Self-hosting Next.js takes extra work for caching and previews. Amplify and Pages lag behind Next.js features. | Vercel cost grows beyond ECS (§22.2) |
| **Razorpay** (D-17) | Cashfree, PayU, PhonePe, Stripe, PayPal | Strong UPI coverage, a hosted checkout that keeps card data off our servers, good documentation, and easy settlement reports. | Cashfree and PayU are good and stay on standby behind a payment interface. Stripe's availability for new Indian accounts is limited [Verify]. PayPal is a poor fit for INR retail. | Fees, approval or reliability problems |
| **Shiprocket** (D-18) | Delhivery or other couriers directly, NimbusPost, Shipway | One API for many couriers, COD remittance, NDR and tracking. | Direct contracts need a volume we don't have yet and one integration per courier. | Volume justifies direct rates |
| **MSG91, a WhatsApp BSP, SES** (D-19) | Twilio, Gupshup, Kaleyra, Meta Cloud API directly, SendGrid, Postmark | MSG91 handles Indian DLT rules and is cost-effective. A BSP handles WhatsApp templates and approvals. SES is cheap (about US$0.10 per 1,000 emails) and in our AWS account. | Twilio costs more in India. The Meta Cloud API directly saves the BSP margin but we then build templates, inbox and quality tracking ourselves. | WhatsApp volume makes the BSP margin significant |
| **REST + OpenAPI** (D-30) | GraphQL, tRPC | `GET` responses can be cached by URL at the CDN and the generated client is typed. Rate limiting and permissions stay simple. | GraphQL makes edge caching and per-query limits harder. tRPC ties the contract to a TypeScript backend. | Many different clients need very different shapes of data |
| **Session cookies** (D-31) | JWT in `localStorage` or cookies | A server-side session can be revoked at once, and the cookie is not readable by scripts. | JWTs are hard to revoke, and in `localStorage` they can be stolen by XSS. | Native apps arrive |
| **Spring Data JDBC and `JdbcClient`** (D-36) | JPA/Hibernate, jOOQ, MyBatis | Predictable SQL for bulk `MERGE` and reports. No lazy loading or dirty-checking surprises. | Hibernate hides SQL and struggles with bulk work. jOOQ is excellent, but adds code generation and a new library to learn. | The team prefers jOOQ |
| **JobRunr** (D-23) | Quartz, db-scheduler, SQS, Temporal | Durable jobs on the database we already run, with a dashboard. | Quartz is heavy and has no dashboard worth using. SQS and Temporal add infrastructure we don't need yet. | Job volume needs a queue |
| **Feature flags in the database** (D-34) | LaunchDarkly, Unleash, Flagsmith | A small number of flags, no extra vendor, and an admin screen we control. An OpenFeature-style interface keeps the door open. | Hosted flag services cost per seat or per request, and add another outage dependency. | Many teams or percentage rollouts need a proper service |
| **OpenTofu** (D-21) | Terraform, Pulumi, AWS CDK, CloudFormation | Open source, and compatible with Terraform modules and state. One tool for AWS, Cloudflare and Vercel. | Terraform changed to a business licence. CloudFormation and CDK cannot manage Cloudflare or Vercel. Pulumi is fine, but the team knows HCL tooling better [Assumption]. | OpenTofu lags a provider we need |
| **Sentry at Launch; Grafana and OpenTelemetry at Growth** (D-22, LUX-090) | Datadog, New Relic | Vendor-neutral, with good free tiers. | Datadog and New Relic charge per host and per GB, which grows quickly. | The team wants one paid tool |
| **GA4** (§29) | Plausible, Matomo, PostHog | Free, links to Merchant Center and Google Ads, and supports Consent Mode. | Plausible and Matomo have weaker e-commerce reports and ad integration. | The client prefers a privacy-first tool |
| **Meilisearch on our own EC2** (D-07) | Meilisearch Cloud, Typesense Cloud | Cheaper, with data kept in AWS Mumbai. | Managed search is easier but costs more per record and moves data out of our account. | The team has no time to operate search |
| **Claude through the Anthropic API for enrichment** (D-32) | Other model vendors, manual writing, no enrichment | Reliable structured outputs, a 50% batch discount and prompt caching. Product text is the only data sent. | Manual writing doesn't scale to tens of thousands of products. Skipping enrichment risks thin pages (R-10). | The client decides on another vendor (§28) |

### 6.6 Why these numbers

> 💡 **In plain words:** Many figures in the plan are limits and thresholds. The table shows where each came from, so a number is never "just because". **Measured** means it came from the Sunsky audit. **Proposal** means it is our starting point and the client or the data may change it.

| Number | Where it comes from | Basis |
|---|---|---|
| One Sunsky call every 1.5 s | Calls every 0.6–1 s failed 35% of the time. At 1.5 s, none failed (F6). | **Measured** |
| 24–48 h overlap re-scan | Some changes appear later with an older timestamp (F11). A delta cursor alone would miss them. | **Measured** |
| Pages kept under the 1,000,000-result cap | Past it, the API repeats the same page (F8). Backfill splits by category. | **Measured** |
| 2% FX buffer | A cushion for rate moves between price updates and payment [Verify with CA]. Prices recompute daily. | **Proposal** |
| Unpublish guard: more than 2% or 5,000 SKUs needs a second approver | A single wrong rule could hide a large part of the store. This limits the damage. | **Proposal** |
| Rule changes applied in batches of 20,000 SKUs every 10 minutes | Keeps the search index and caches healthy during a large change. Tune during load tests. | **Proposal** |
| Price band US$1.50–150 | Below the band, shipping and fees make items unprofitable. Above it, the item is a different kind of sale (§12.4). | **Proposal** |
| Growth (LUX-087): COD only from ₹299 to ₹10,000, stocked items only | Cheap orders lose money on the COD fee. Large unconfirmed orders risk costly returns. Import items cannot be COD (R-13). | **Proposal** |
| 99.9% availability | About 43 minutes of downtime a month, achievable on two Availability Zones. Higher targets cost much more. | **Proposal** |
| RPO 5 min, RTO 4 h | RDS point-in-time recovery supplies a 5-minute RPO. Four hours is what a cross-region restore realistically takes (§22.8). | **Proposal** |
| Load test at 3× the expected peak | A safety margin for sale days and traffic spikes (§23.6). | **Proposal** |
| Search under 100 ms (p95) | Search-as-you-type feels instant under about 100 ms. | **Proposal** |
| Stage A of 25,000–50,000 products (Scale scope; Launch is Stage 0, 500–3,000 products, D-43) | The number of products we can give good images, mapping, compliance and content within the image quota (§7.5, F19). | **Proposal** |

---

## 7. Catalogue strategy: mirror everything, publish what sells

> 💡 **In plain words:** Think of the mirror as our **warehouse of information**: every Sunsky product, always up to date, hidden from shoppers. The store shelf is the **published catalogue**, which only shows products that pass our checks. Staff control the checks from the admin console, and can always see *why* a product is or isn't on the shelf.

### 7.1 Three layers

```
 Sunsky Open API
       │  rate-limited sync (§9)
       ▼
┌──────────────────────────────────────────────┐
│ Layer 1 · SUPPLIER MIRROR   (schema supplier)│  every SKU, every status, raw_json,
│ an exact copy, never edited by people        │  normalised columns, change history
└──────────────────────┬───────────────────────┘
                       │ group builder · category mapping · cleaning · pricing (§11, §12)
                       ▼
┌──────────────────────────────────────────────┐
│ Layer 2 · CANONICAL CATALOGUE (schema catalog)│  products (groups) + variants (SKUs),
│ our model, our categories, our prices         │  store categories, devices, content,
│ + own-catalogue products (rugged phones etc.) │  overrides, quality score
└──────────────────────┬───────────────────────┘
                       │ compliance gate · publish rules · overrides · stage quotas (§7.2)
                       ▼
┌──────────────────────────────────────────────┐
│ Layer 3 · PUBLISHED STORE                     │  search (PostgreSQL), product pages,
│ what shoppers can see and buy                 │  sitemaps, Google Merchant feed
└──────────────────────────────────────────────┘
```

### 7.2 Publish rules engine

**Rule shape** (stored in `catalog.publish_rule`, versioned):
- `id`, `name`, `priority`;
- `scope`: all, a store category, or a supplier category;
- `conditions`: a list of `field op value` with `all` or `any`;
- `effect`: `EXCLUDE`, `REQUIRE` or `REVIEW`;
- `enabled`, `version`, `author`, `approved_by`.

**Evaluation order** for each product. The first decisive step wins. Every reason is recorded.

1. **Compliance gate.** Every compliance class on the product (from its store category, or a product override) must be satisfied (§21.2): `NONE`, or a class whose registration or certificate is on file in `catalog.compliance_doc`. `RESTRICTED` is never satisfied. If any class fails → `BLOCKED_COMPLIANCE`.
2. **Manual override.** Force-hide beats force-show, and both beat every rule. They are logged with the user and a reason.
3. **`EXCLUDE` rules.** Any match → `EXCLUDED`, with the rule ID.
4. **`REQUIRE` rules.** All must pass, otherwise `EXCLUDED`.
5. **`REVIEW` rules.** A match → `PENDING_REVIEW`, into a human queue.
6. **Quality score.** Must be at or above the stage threshold (§7.3). The launch default is **60**, the same as the index threshold (§17.1) [Assumption]; the pilot report sets the final values for each stage.
7. **Stage capacity.** Within each store category, the top N by quality score are published. N is the category quota for the current stage.

Launch rule set (examples; the client approves final values):

| Rule | Type | Condition |
|---|---|---|
| Valid only | REQUIRE | `status = 1` |
| Lead time policy | EXCLUDE | `leadTimeLevel = 1` (until Sunsky explains it, §13.2) |
| Ships to India | REQUIRE | `warehouse = 'CN'` and an India freight method exists in the freight table |
| No logo or brand risk | EXCLUDE | `withLogo = true`, a `brandName` on the brand denylist, or a title matching the keyword denylist (`replica`, `1:1`, `copy`, brand-logo terms) |
| Has images | REQUIRE | `picCount ≥ 3` **and** at least 1 image stored in R2 |
| Price band | REQUIRE | List price between US$1.50 and US$150 [Assumption, client sets] |
| Single-unit purchase | REQUIRE | `moq = 1`, or the store category sells packs of the MOQ |
| Battery shipping | REQUIRE | If `containsBattery`, a battery-capable India shipping method exists |
| Mapped | REQUIRE | Supplier category mapped to a store category with confidence ≥ 0.9 or approved by a person |
| Margin | REQUIRE | Price from §12 meets the category's margin floor and stays under its price ceiling |
| Manual blocklist | EXCLUDE | `itemNo` or `groupItemNo` on the blocklist |

**Explainability.** Every product page in the admin console has a "Why is this (not) published?" panel showing:
- the decision;
- each rule evaluated;
- the field values used;
- when it was decided.

**Blast-radius guard.**
- Before a rule change goes live, the admin console shows a **preview**: how many SKUs would be published or unpublished, per category.
- A change that unpublishes more than 2% of published SKUs, or more than 5,000 SKUs, needs a second approver.
- Changes apply in batches of at most 20,000 SKUs every 10 minutes, so search and caches stay healthy.
- Every rule version can be rolled back in one click.

### 7.3 Quality score (0–100)

| Signal | Points |
|---|---|
| Images: 1 = 10, 3 = 20, 5 or more = 30 | 30 |
| Title cleaned, 120 characters or fewer, no supplier codes | 10 |
| Description 300 characters or more after sanitising | 10 |
| At least 5 spec attributes parsed | 10 |
| Device compatibility known (for device-specific categories; others get the points automatically) | 10 |
| Category mapping confidence 0.9 or more (or approved by a person) | 5 |
| `leadTimeLevel` 3 or more | 5 |
| Video available | 5 |
| Demand signal: Sunsky India hot item, our own views or sales | 10 |
| Valid GTIN (barcode check digit passes) | 5 |

The score is used in four places:
- the publish threshold;
- the search-ranking tie-breaker;
- the `noindex` decision for weak pages;
- image download priority.

### 7.4 Publishing stages and gates

| Stage | Published SKUs | Gate to enter (all must pass) |
|---|---|---|
| **0 · Launch** | 500–3,000 hand-picked products in the launch categories (C-02) | The launch checklist (Appendix E), plus:<br>- the compliance census (T-20) and the curation timing test (T-21) are delivered and the size is chosen from them;<br>- the pilot import report (2–5k SKUs mirrored) is approved, with measured freshness (§A3), rate behaviour (T-01), image quota (S-13) and search benchmark (T-08);<br>- every published SKU has an image the Owner has the right to use;<br>- categories are compliance-cleared by a qualified person (P-18);<br>- the client has signed off on prices and on the fulfilment promise shown. |
| **A · Growth** | 25,000–50,000 in 30–60 store categories | - Growth entry gate G7 (§A13) passed;<br>- the freshness SLI meets its target for 30 days;<br>- the image pipeline sustains the quota;<br>- Stage 0 KPIs (§3.4) hold for 8 weeks;<br>- a person can still review 50 random products per category (§7.5, step 6) within the Owner's budget. |
| **B · Scale** | about 250,000 | - The freshness SLI (§A3) meets the target agreed after the pilot, for 30 days.<br>- The image pipeline sustains 10,000+ products a day with the quota confirmed.<br>- At least 60% of Stage A product pages are indexed.<br>- Supplier-order exception rate under 3%.<br>- Contribution margin positive for 2 consecutive months.<br>- Client sign-off. |
| **C · Long tail** | about 1,000,000 | - Stage B gates hold for 60 days.<br>- At least 50% indexed at Stage B.<br>- Search and storage resized (§23.4).<br>- Image budget approved. |
| **D · Everything eligible** | All that pass the rules | Only if Stage C's long tail earns a meaningful share of revenue (the client sets the bar). |

### 7.5 Choosing the launch catalogue

1. **Start from what Luxtronics already sells well:** rugged phones (own catalogue), chargers and power, audio, wearables and straps, cases and screen protection, cables and hubs.
2. **Seed the list from Sunsky's India hot list** (1,000 `itemNo`s, job J9).
3. **Choose launch devices.**
   - Take the client's list of the phone models selling best in India. The market is led by Samsung, Vivo, Xiaomi/Redmi/Poco, Oppo, Realme, Apple, OnePlus, Motorola, iQOO, Nothing and Google Pixel models.
   - Measure Sunsky's `brands` coverage for each. Apple and Samsung coverage is strong. **Coverage of the Android models popular in India must be measured before promising "every device"** [Open].
4. **Set per-category quotas.** At Stage 0 the unit is the **top 20 devices**, mapped by hand (LUX-031), with the best few designs each. A Stage A quota such as top 30 devices × up to 20 designs × colours comes later.
5. **Leave out categories still waiting for compliance clearance.**
6. **Have a person review 50 random products per category** (or every product, if a category has fewer than 50) before Stage 0 goes live. The minutes per product are measured first (T-21) so the launch size is not guessed.
7. **Size the list from the census.** Count only SKUs in compliance classes the census marks sellable (T-20, §21.6).

### 7.6 Product lifecycle

| State | Meaning | Storefront | SEO |
|---|---|---|---|
| `DISCOVERED` | In the mirror only | Invisible | — |
| `CANDIDATE` | Passes the hard rules, waiting for images, pricing or enrichment | Invisible | — |
| `READY` | Complete, waiting for stage capacity or review | Invisible | — |
| `PUBLISHED` | Live | Visible, buyable | Indexable if the quality score is at or above the index threshold (60 by default, §17.1) |
| `SUPPRESSED` | Temporarily unavailable (out of stock, price guardrail, supplier issue) | Visible as "Currently unavailable" with "Notify me". Not buyable. | Stays indexed for up to 30 days, then `noindex` |
| `RETIRED` | Deleted at Sunsky, or permanently excluded | 301 to the closest replacement if one exists, otherwise 410 Gone | Dropped from the sitemap |

---

## 8. System architecture

> **In plain English:** Instead of building 20+ separate micro-services (which are expensive and slow to manage), Luxtronics uses **one well-organized backend application** split into 7 clean departments ("modules"), paired with **one website** (Next.js) for both shoppers and staff.
>
> ```mermaid
> flowchart TB
>     User["Shopper / Staff Browser"] --> Web["Next.js Storefront & Admin<br/>(www.luxtronics.in / admin.luxtronics.in)"]
>     Web --> API["Java Backend (7 Modules + Shared)"]
>     API --> DB[("PostgreSQL 18<br/>Database")]
>     API --> Media["MinIO / S3 + imgproxy<br/>(Images)"]
>     API --> Sunsky["Sunsky Supplier API<br/>(Sync Only at Launch)"]
>     API --> Pay["Razorpay / Shiprocket / MSG91"]
> ```

> 💡 **In plain words:** The store has a public website, a private admin website, and one backend "brain".
> - The brain runs in two modes: one answers shoppers and staff, the other does the heavy work in the background (syncing with Sunsky, processing images, sending messages).
> - Shoppers never wait for Sunsky. Everything they see comes from our own database, search engine and image cache.

### 8.1 Context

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

### 8.2 Components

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

### 8.3 Backend modules (Spring Modulith)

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

### 8.4 Runtime roles

| Role | Spring profile | What runs | Notes |
|---|---|---|---|
| `api` | `api` | REST controllers: `/api/v1`, `/admin/api/v1`, `/webhooks/*` | Event listeners in this role **only enqueue JobRunr jobs**. They never call slow outside services. |
| `worker` | `worker` | Schedulers (ShedLock), JobRunr background servers, heavy listeners | Sync jobs are singletons. Media, indexing and notification jobs run in parallel workers. |

Both roles come from the same artifact, `app.jar`. Rolling deploys update the two roles separately. Database migrations run once per deploy (§22.5).

### 8.5 Events and the outbox

- Modules publish domain events with Spring's `ApplicationEventPublisher`. Spring Modulith's **event publication registry** (JDBC on PostgreSQL) writes each event in the **same transaction** as the business change. This is a transactional outbox.
- `@ApplicationModuleListener` handlers run asynchronously after commit. Unfinished publications are retried on restart and by a scheduled resubmission job, so nothing is lost when a process dies.
- **Volume control.** Supplier sync does **not** publish one event per SKU. It publishes `SupplierBatchApplied(batchId, itemNos ≤ 1,000, changedGroups)`, which keeps the registry small at 50,000–70,000 changes a day.
- Completed publications are purged after 7 days.
- Events are only externalised to SQS or Kafka if a second deployable service ever appears.

### 8.6 Key flows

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

## 9. Sunsky integration and sync engine

> **In plain English:** A background worker regularly checks Sunsky's catalogue and copies product details, prices, and stock into **our own database**. Shoppers only ever talk to Luxtronics's database—never to Sunsky directly. At Launch, **real supplier orders are placed manually by staff on Sunsky's website**, not automatically by code.

> 💡 **In plain words:** This is the machinery that copies Sunsky's catalogue and keeps it fresh without upsetting Sunsky's servers.
> - It works like a careful librarian: it asks politely (one question every 1.5 seconds), notes exactly where it stopped, never asks the same thing twice without reason, and puts urgent questions (a customer waiting) ahead of routine ones.
> - If Sunsky goes offline, the store keeps running on the last good copy.

### 9.1 `sunsky-client` library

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

### 9.2 Error taxonomy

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

### 9.3 `SunskyGateway`: one door, one budget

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

### 9.4 Jobs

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

### 9.5 Backfill: partitioned time-cursor walk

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

### 9.6 Delta sync

- **One global cursor**, with `status=-1` and no category filter.
  - Its first `t0` is the backfill start time minus 1 h, so changes made during the backfill are caught.
- It runs every **15 minutes**, until it is caught up (an empty page) or its 10-minute run budget is used.
  - The nightly batch (00:00–03:00 Sunsky time) arrives as a burst of a few hundred pages. Expect a morning spike.
- It uses the same cursor algorithm as the backfill. On top of that, the upsert **applies a record only if its incoming `gmtModified` is not older than the stored one**. That way overlapping reads never overwrite newer data.
- The **overlap re-scan** (J4) runs every night. It uses a separate cursor that starts 48 h back and walks to now. It also measures **late arrivals**: SKUs whose `gmtModified` is older than the cursor position at the moment we first saw them. If late arrivals beyond 24 h stay at zero for 30 days, the window shrinks to 24 h.
- Deletions arrive as `status=2`. They move the catalogue product to `RETIRED` (§7.6).
- **Mass re-stamp fallback.** The whole catalogue was re-stamped once (F13). If a delta run finds more than 500,000 changes, or approaches the 1M-result cap (F8), it stops the global cursor and switches to the partitioned re-walk of §9.5 for the affected statuses, then resumes. The WireMock replay test T-14 covers this.
- The 24–48 h re-scan window rests on 5 observed late products (F11) and is a proposal [Estimate]; it is not shrunk to 24 h on the 30-day rule until the late-arrival counter has real data.

### 9.7 Upsert and change detection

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

### 9.8 Reconcile and data quality

- **Weekly.** For each third-level category, compare Sunsky's `total` (`pageSize=1`, `status=1`) with the mirror count. Any gap triggers a targeted re-walk; a gap that survives it is ticketed with the missing `itemNo`s listed. The `max(5, 0.5%)` figure is an **alert threshold only**, never a pass mark.
- **After every run, SQL assertions check that:**
  - no valid SKU is without a category;
  - every price is above zero;
  - every member of a group exists;
  - no timestamp failed to parse;
  - there are no unknown top-level keys in `raw_json` (the schema-drift alarm).
- **Metrics:** mirror size by status, changes a day, late arrivals, throttle ratio, clamp events, dead-letter queue size.

### 9.9 Callbacks (webhooks from Sunsky)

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

### 9.10 Supplier ordering at Launch, and the safety protocol for `createOrder`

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

### 9.11 Observing the sync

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

### 9.12 When Sunsky is down or access is lost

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

## 10. Data model

> 💡 **In plain words:** This is how the information is organised inside the database.
> - Each part of the system keeps its own set of tables, like separate filing cabinets.
> - Supplier data is never mixed with our own edited data.
> - Orders and invoices are never deleted. Personal data can be erased when a customer asks, except what the law says we must keep.

### 10.1 Conventions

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

### 10.2 Table inventory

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

### 10.3 Core table sketches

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

### 10.4 Indexes and partitioning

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

### 10.5 Sizing [Estimate]

| Area | Size |
|---|---|
| `supplier.product`, with `raw_json` compressed (lz4) | 10–15 GB |
| Catalogue (products, variants, device links, publication) | 3–5 GB |
| Media metadata | 2–3 GB |
| Change and history tables, within retention | 3–6 GB |
| Commerce, first year | under 2 GB |
| **Total** | **20–30 GB plus indexes.** Provision 100 GB of gp3 storage with autoscaling. |

### 10.6 Data retention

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

## 11. Product modelling, taxonomy and content

> 💡 **In plain words:** Sunsky's product data is written for wholesalers. This section turns it into something a shopper in India understands:
> - one page per product, with a colour or model picker;
> - our own simple categories instead of Sunsky's 3,416;
> - a "My Device" picker so people only see what fits their phone;
> - clean titles and descriptions with Sunsky's branding and contact details removed.

### 11.1 Building products from Sunsky SKUs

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

### 11.2 Variant labels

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

### 11.3 Store taxonomy and category mapping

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

### 11.4 Devices and "My Device"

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

### 11.5 Content cleaning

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

### 11.6 Attributes and facets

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

### 11.7 Own catalogue and "promote to stocked"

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

## 12. Pricing engine and unit economics

> **In plain English:** Sunsky quotes prices in **USD**, while Indian shoppers pay in **INR (inclusive of GST)**. The pricing engine automatically converts USD → INR, adds shipping/freight, customs duty, payment gateway fees, and Luxtronics's margin, and ensures we never sell at a loss.

> 💡 **In plain words:**
> - **How a price is made.** Every price starts with Sunsky's dollar price. Then we add exchange rate, shipping to India, import duty, packaging, payment fees, marketing, our margin and GST, and round to a price point such as ₹859.
> - **What it means for cheap items.** A $2.77 phone case ends up between about ₹859 and ₹1,499 when imported one at a time, depending on the freight rate (§12.3). Very cheap items only work in bundles, or when bought in bulk and stocked.
> - **The simulator.** The admin console has a pricing simulator, so the client can try margins before anything goes live.

### 12.1 Inputs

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

### 12.2 Formula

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

### 12.3 Worked scenarios [Estimate, every input illustrative]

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

### 12.4 What the example tells us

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

### 12.5 Guardrails, allowance, contribution floor and minimum basket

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

### 12.6 Displaying prices legally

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

### 12.7 Quantity and B2B pricing (Growth, LUX-070)

- Sunsky's `priceList` tiers allow "Buy 5+, save x%" and a B2B account type.
- B2B invoices carry the buyer's GSTIN so the buyer can claim input tax credit.

---

## 13. Availability, delivery promise and fulfilment

> **In plain English:** Every product is sold in one of two ways:
> 1. **In-stock / Local:** Customer adds to bag and pays immediately.
> 2. **Import-on-request:** Customer submits a request → staff checks live supplier cost & availability and sends a **fresh quote** → customer accepts and pays → staff places the order on Sunsky. No payment is ever taken before a fresh quote is accepted.

> 💡 **In plain words:** This section covers how an order could reach the customer, and what the website may promise. **No fulfilment model is approved yet.** What the website may say depends on which model the Owner approves (§13.0). Stocked items could arrive in 2–4 days, if the Owner confirms stock and a warehouse (cash on delivery is a later Growth item). Imported items are bought by **request, quote, then payment**, take about 12–27 days by the plan's own formula and must be paid online. The website always shows a date range, and never promises more than can be delivered.

### 13.0 The fulfilment decision tree (Owner decisions C-01, C-08, C-25, C-26, P-05)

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

### 13.0a Import request, quote and pay (Launch scope; D-39, decision C-37 open)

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

### 13.1 Fulfilment models

| | **Stocked, fast-ship** | **Import-on-order (consolidated)** | Direct dropship (cross-border) |
|---|---|---|---|
| How | Stock bought in bulk and held in Noida. Shiprocket delivers it. | One Sunsky wholesale order a day to our Indian address, placed by a person at Launch. Customs-cleared, checked, labelled, then shipped. | Sunsky posts each order directly to the customer (`shipment=drop`) |
| Delivery | 2–4 days, **only if the Owner confirms stock and a warehouse** (today's site promise) | 12–27 days from the ETA formula (15–30 with the cheapest freight method), shown as a range | Not estimated: no basis in the audit |
| Payment | Prepaid at Launch; COD is a Growth item (LUX-087) | Prepaid only, after a valid quote | Prepaid only |
| Returns | 7-day replacement (today's site promise, if approved for own stock) | Replace or refund if damaged or defective, **at our cost with limited supplier recourse** (Sunsky has no return API). Change-of-mind returns per Owner policy, decided before launch (C-05). | Practically impossible |
| Pros | Brand promise, COD, best conversion | Huge range with no inventory risk. Quality checks and compliant labels before the customer sees it. | No handling |
| Cons | Capital tied up in stock, risk of unsold stock | Long wait, customs handled per batch | Customs for each parcel, no quality checks, no importer label, no COD, harder GST position, poor brand experience |
| Use | Bestsellers and own catalogue | The long tail | **Not at launch.** Possible later for specific items after legal review. |

### 13.2 Availability mapping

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

### 13.3 The ETA engine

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

### 13.4 Supplier ordering, step by step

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

### 13.4a Receiving, QC and labelling procedure (Launch)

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

### 13.5 Outbound shipping (Shiprocket)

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

### 13.6 State machines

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

### 13.7 Cancellations, returns and refunds (proposal, the client decides)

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

### 13.8 Cash on delivery (Growth scope, LUX-087; not a launch requirement)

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

### 13.9 Order-to-cash and working capital (import-on-order)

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

## 14. Storefront experience

> 💡 **In plain words:** This is what shoppers see: the pages, what each one must do, and the messages customers receive. The look follows the current demo in `frontend/`: a warm off-white page with violet and lime accents (§14.3, §27.6). Only honest promises appear, so "2–4 day delivery" shows only on items that really ship that fast.

### 14.1 URL map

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

### 14.2 Page requirements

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

### 14.3 Trust and brand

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

### 14.4 Customer messages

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

### 14.5 Accessibility and performance budgets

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

### 14.6 Language, currency, location and theme

- **Language.** English at launch, with strings kept in message catalogues so the site is i18n-ready. The demo has no language selector, and Hindi is a Growth item (LUX-073) decided from data.
- **Currency.** INR only. The demo has no currency switcher (the older app had one), so none is built unless the client asks (C-10).
- **Location.** The demo already has a **"Deliver to" pincode selector** in the header and on the product page. In production it drives delivery ranges (and COD eligibility once COD is live).
- **Theme.** The demo is light only. A dark theme is optional (C-22). If it is added, contrast must pass in both themes.

---

## 15. Search

> 💡 **In plain words:** Search has to be instant, forgive typos, and understand Indian shopping words such as "mobile cover", "type c" and "earbuds". It only searches the products we publish, never the hidden supplier mirror. Staff can add synonyms and see which searches found nothing.

### 15.0 Launch implementation: PostgreSQL behind `SearchPort` (D-07)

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

### 15.1 Index design (Meilisearch option, only if T-08 requires it)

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

### 15.2 Settings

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

### 15.3 Indexing pipeline

- **Incremental updates.**
  - Events buffer in the indexer and flush every 10 s or every 1,000 documents.
  - Flushes use `addOrUpdateDocuments`, partial updates for price and availability, and `deleteDocuments`.
  - Meilisearch tasks are asynchronous. The indexer polls task status, retries failures, and records `search.index_state` per product.
- **Full rebuild.**
  - Stream from PostgreSQL in batches of 1,000 into `products_v{n+1}`, compare counts, then `swap-indexes`.
  - The old index is deleted after 24 h.
  - Runs weekly, and after any settings change.
- **The single instance** receives all writes. If it falls behind or is lost it is rebuilt from the database.

### 15.4 Query features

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

### 15.5 High availability and sizing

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

### 15.6 Search quality loop (weekly)

- Top zero-result queries become synonyms or catalogue gaps.
- High-volume, low-click queries lead to ranking fixes.
- Device-name problems go to the device alias queue.
- The admin console has a report of all of this.

---

## 16. Images and media pipeline

> 💡 **In plain words:** Sunsky gives us photos only as ZIP files, one per product. We download them, store each photo once, and serve fast, resized copies from our own image address.
>
> The big unknown is whether Sunsky limits how many products' photos we may download each month. **We must ask Sunsky now**, because photos may decide how fast the store can grow.

### 16.1 Pipeline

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

### 16.2 Priority and throughput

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

### 16.3 The quota and rights blocker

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

### 16.4 Video and own uploads

- **Video.**
  - `videoUrl` exists on 42.6% of SKUs.
  - Embed it only if the host is allow-listed and the rights are confirmed. Otherwise leave it out.
  - Lazy-load it, with no autoplay with sound.
- **Own-catalogue uploads** use the same pipeline: hash, R2, imgproxy.
  - Limit uploads to 20 MB.
  - Every upload must decode as an image.

---

## 17. SEO and discoverability

> 💡 **In plain words:** Google rewards useful pages and punishes masses of thin copies. So Google only sees our good pages: products with real photos, cleaned-up text and enough detail.
> - Pages that move or disappear redirect properly.
> - Search-engine traffic from the current luxtronics.in is carried over with redirects.

### 17.1 Indexing policy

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

### 17.2 Structured data (JSON-LD)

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

### 17.3 Sitemaps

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

### 17.4 Removed and changed products

- **Retired products:**
  - 301 to the group's successor or a truly similar product;
  - otherwise **410** with a helpful page of alternatives. A 301 to an unrelated page counts as a soft 404.
- **Slug changes.** `/p/{anything}-{id}` resolves by id and 301s to the current slug.
- **A variant gone** leaves the product live, with that option disabled.

### 17.5 Migrating the current luxtronics.in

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

### 17.6 Content and internal links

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

### 17.7 Google Merchant Center and free listings (Growth, LUX-088)

The Merchant feed, brand pages and guide hubs are **Growth items**. At Launch the site has structured data and sitemaps (§17.2, §17.3) but no feed. The design below is kept so it can be built without a redesign.

- **Feed contents.**
  - Every published, buyable product: INR prices including GST, shipping and return settings, and GTIN when valid (otherwise `identifier_exists = no`).
  - Availability, price and delivery must match the landing page.
- **Delivery mechanism.**
  - Start with a **scheduled feed file** stored in R2, registered as a file data source in Merchant Center.
  - Move to the **Merchant API** for faster updates. The Content API for Shopping was shut down on 18 Aug 2026, so no new work uses it [Verified-S: Google's deprecation page, via search, 13 Dec 2026].
  - Variants share an `item_group_id`, and the feed carries the handling time that matches the import-on-order range (§13.3).
- **Order of work.** Free listings first. Shopping ads only once there is a marketing budget.

### 17.8 Monitoring

- **Search Console:** coverage, Core Web Vitals and enhancements.
- **A weekly crawl** of staging and production for broken links and for canonical and `noindex` mistakes.
- **Crawl analysis** by site section, from the logs.
- **An alert** if the number of indexable pages drops more than 10% in a week.

---

## 18. Admin and operations console

> 💡 **In plain words:** This is the private website the Luxtronics team uses every day. It controls the catalogue, prices, orders, supplier purchases, deliveries and returns. Everyone sees only what their role allows, and every change is logged with who made it.

### 18.1 Areas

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

### 18.2 Roles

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

## 19. Payments, tax and invoicing

> **In plain English:** At Launch, Luxtronics is **100% prepaid** (UPI, cards, netbanking via Razorpay—no Cash on Delivery). Every completed order generates a **GST-compliant tax invoice** in INR.

> 💡 **In plain words:** Customers pay through Razorpay (UPI, cards, netbanking, wallets), either at checkout (stocked items) or from a payment link sent with a quote (import items). Cash on delivery is a later Growth item for stocked items only. Every shipment gets a proper GST invoice, and every refund after invoicing gets a credit note. The finance team gets ready-made exports for the accountant.
>
> **None of this is tax advice:** a chartered accountant (CA) signs off the rules in this section before launch.

### 19.1 Payment methods

| Method | Where | Notes |
|---|---|---|
| UPI (intent and QR), cards, netbanking, wallets | All orders | Through Razorpay hosted checkout, or a payment link bound to a quote. Card data never touches our servers (§20.3). |
| Cash on delivery | **Growth (LUX-087).** Only orders whose lines are **all** stocked | Rules in §13.8: OTP-confirmed, order value limits, pincode risk |
| EMI and pay later | Growth | Razorpay options. Turn on when order values justify it. |
| Prepaid incentive | Optional, only once COD exists | For example ₹20 off prepaid orders, to reduce COD. The client decides. |

### 19.2 Payment flow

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

### 19.2a Fraud, chargeback and abuse rules (Launch; LUX-079)

The rules are the Owner's to approve (C-41) and are deliberately simple. No fraud-detection vendor or Razorpay risk feature is assumed [Open: which tools Razorpay offers on this account].

- **Velocity.** More than 3 failed payments in an hour from one phone, email or IP blocks that contact for 24 hours and raises an alert. More than 3 open import requests per contact or 10 per IP a day are refused (§13.0a).
- **Review triggers.** A first order above an Owner-set value, a delivery pincode far from the billing details, or a phone number reused across unrelated names goes to staff review before supplier ordering or dispatch.
- **Chargebacks.** The evidence pack is assembled from stored records: the order, the quote snapshot, the invoice, the AWB and proof of delivery, the customer's messages and the OTP log. The response window and process are taken from Razorpay's merchant terms before go-live [Open].
- **Abuse of quotes.** Quotes are free to the customer but cost API calls; the limits above and Turnstile protect them. A repeated pattern of requests that expire unpaid raises an alert.

**Acceptance criteria:** each rule has a test case (the velocity block, the review trigger, the evidence pack for one order); the alert for a blocked contact reaches the Owner.

### 19.2b Paying the supplier: the funding route (LUX-082, C-38, P-24, S-35)

Sunsky orders are paid from a prepaid balance that is **0 and topped up manually** (F25). **How money lawfully and practically reaches Sunsky is not decided.** Which top-up channels Sunsky accepts is [Open] (S-35). Whether the Owner's bank can send the payment, under which category of import payment, and what the CA needs recorded is [Open] (P-24). No channel is assumed here.

**Launch requirement:** before launch the Owner and the CA choose a route in writing, one small top-up is completed by that route (LUX-082), and the balance, the FX rate used and the bank reference are recorded against the first supplier list. **Acceptance criteria:** a top-up reference is stored and shown in the console; the J11 balance snapshot reflects it; the working-capital figure (§13.9, §33.6) uses the route's actual cost and delay.

### 19.3 Refunds

- **Full and partial refunds** go through the Razorpay Refunds API. Our refund id goes in `notes`, so that one request means exactly one refund, even if the call is retried.
- **Automatic refunds** are triggered by:
  - a cancellation before dispatch;
  - the supplier being unable to supply (within 24 h, §13.2);
  - a prepaid order returned to us undelivered (RTO);
  - an approved return after inspection.
- **Approval.** Refunds above a threshold (₹5,000 by default) need a second person from Finance (§18.2).
- **Refunds for COD orders (Growth)** go to the customer's UPI ID or bank account, collected with consent and verified with a penny-drop check, through RazorpayX payouts or a manual bank transfer. Store credit is an option the client can choose [Open].
- **Customer messages** at each step show the expected timeline: usually 5–7 working days for normal refunds, which is Razorpay's standard speed.

### 19.4 Settlement and reconciliation

| Flow | Source | Match on | Result |
|---|---|---|---|
| Razorpay settlements | Settlements API, imported daily | payment id ↔ order | Fees and GST on fees are booked as expenses. Unmatched items go to the Finance queue. |
| COD remittance (Growth) | Shiprocket remittance report (verify the cycle) | AWB ↔ order | COD received vs delivered. Ageing of what is outstanding. |
| Sunsky payments | J11 bills and balance | Supplier order | Cost of goods. VIP rolling spend (§4). |
| Customs | Bill of Entry from the customs broker | Inbound shipment | Landed cost (§19.9) |

A **daily reconciliation report** compares orders paid, payments captured and settlements. Anything that doesn't match is a Finance task with an owner.

### 19.5 GST rules the system follows [Verify with CA]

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

### 19.6 Invoices and credit notes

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

### 19.7 Returns, filing and books

| Output | Frequency | Produced by | Filed by |
|---|---|---|---|
| GSTR-1 data: B2B, B2C large, B2C small summary by state and rate, credit and debit notes, HSN summary (split B2B and B2C), documents issued | Monthly, or quarterly under QRMP with IFF if eligible | `reporting` export (JSON for the GST portal's offline tool or a GSP, plus Excel) | CA |
| GSTR-3B summary | Monthly | Report | CA |
| Input tax credit on imports | Monthly | IGST paid on Bills of Entry flows into GSTR-2B from ICEGATE. Reconciled against receipts. | CA |
| Accounting journal | Daily | Tally XML or the Zoho Books API [Open: which one] | Finance |
| TDS and TCS | — | **Not collected on sales on our own website.** If the client also sells on Amazon or Flipkart, the marketplace deducts GST TCS (s.52) and income-tax TDS (s.194-O). Those credits are reconciled in the marketplace report. | CA |

Invoices, credit notes and ledgers are kept for **at least 72 months** from the due date of the annual return (s.36 of the CGST Act).

### 19.8 Payment security

- Razorpay secrets live only in AWS Secrets Manager. The browser receives only `key_id`.
- Webhook endpoints accept only signed bodies, and are rate-limited.
- The **amount is always recomputed on the server** from the frozen quote. A client-sent amount is never trusted.
- An order can be paid at most once. A second capture on the same order triggers an automatic refund and an alert.

### 19.9 Import cost accounting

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

## 20. Accounts, security and privacy

> 💡 **In plain words:**
> - **Customers.** At launch they buy as guests and look up an order with a one-time code. No passwords. Accounts (phone OTP, email, Google) come later (§20.1).
> - **Staff.** They sign in through two locks: Cloudflare Access, then a one-time code app.
> - **Data and secrets.** Card numbers never touch our systems. The Sunsky key never leaves the server.
> - **Privacy.** We collect only what we need, ask before marketing, delete on request, and report breaches quickly, as the new Indian privacy law requires.

### 20.1 Customer identity: guest checkout and OTP lookup at Launch; accounts at Growth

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

### 20.2 Staff access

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

### 20.3 Application security baseline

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

### 20.4 Sunsky credentials

1. **Rotate now** (LUX-010). The current key and secret were shared in a chat, so treat them as exposed. Ask Sunsky whether you can regenerate them yourself; if not, request a new pair.
2. **Store them only** in AWS Secrets Manager as `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`.
   - Only the `worker` role, and the `api` role for P0 live checks, can read them, enforced by IAM policy.
   - **Never** in frontend code, browser requests, Vercel, GitHub (code, issues or Actions logs) or `.env` files that are committed.
3. **The gateway signs requests in memory.** `supplier.api_call_log` stores parameter names, a fingerprint of the values and the response metadata, but **never** the key or signature.
4. **Detection.** A gitleaks rule matches `SUNSKY_API_(KEY|SECRET)\s*[=:]`. Any match blocks the commit.
5. **If Sunsky supports IP allow-listing,** register the NAT gateway's Elastic IP (§35.2).
6. **A rotation runbook** in `docs/runbooks/` covers rotating with no downtime: the secret is versioned, and the worker reloads it when it receives a 401 or a "sign" error.

### 20.5 Privacy: DPDP Act 2023 and DPDP Rules 2025 [Verify with counsel]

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

### 20.6 CERT-In directions (2022) [Verify]

- **Report incidents to CERT-In within 6 hours** of noticing them, for the types it lists. A named point of contact is registered with CERT-In.
- **Keep logs of all ICT systems for a rolling 180 days, in India.**
  - CloudWatch Logs and S3 in ap-south-1.
  - **Vercel logs go to an India sink** through a Vercel Log Drain into Firehose and then S3 in ap-south-1.
  - Sentry is not the record of truth.
- **Clock sync.** Servers sync to NTP sources traceable to NIC or NPL; Amazon Time Sync, with the traceability documented, or the NPL/NIC NTP servers.
- An incident register and a yearly tabletop exercise.

### 20.7 Fraud and abuse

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

## 21. Compliance and legal checklist

> 💡 **In plain words:** Selling imported electronics in India needs more than a website. Some products need government certification before they can even be imported. Labels must carry specific details. Recycling registrations apply to anything with a battery or circuit board.
>
> The system has a **compliance class** on every category. Anything that needs a certificate we don't hold **cannot be published**, however attractive it looks.
>
> **Every row below must be confirmed by the right professional:** a CA, a customs broker, a compliance or EPR consultant, or a lawyer. External facts were checked in `docs/upgrade/06_EXTERNAL_FACT_VERIFICATION.md`. Where that file marks an item OPEN, this table says so; no OPEN item is stated here as a rule.

### 21.1 Checklist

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

### 21.2 Compliance classes (on `catalog.store_category`, overridable per product)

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

### 21.3 Evidence store

Certificates are stored in `catalog.compliance_doc`: R-numbers, ETA certificates, EPR registration numbers and authorisation letters.
- Each has its scope (model, brand or category), validity dates and the uploaded file in private R2.
- Publication checks it.
- An alert fires 30 days before a certificate expires.

### 21.4 Product liability insurance (C-39, P-26)

**Status: [Open].** The earlier plan did not mention insurance. Nothing here is advice and no cover is assumed.
- The Owner asks a broker (P-26) whether product liability, and any cover for imported goods in transit, is available for the launch categories, at what premium, and with what exclusions (battery and wireless items are the likely exclusions).
- **Launch requirement:** the Owner either binds a policy or declines it **in writing** (A10, item 10). Declining is allowed; not deciding is not.
- Categories the insurer excludes stay unpublished until the Owner decides otherwise.

### 21.5 Paying the supplier: the lawful route (C-38, P-24)

**Status: [Open].** Paying a Shenzhen supplier from India is a foreign-exchange payment. The plan states no route because none is confirmed. The bank (an authorised dealer) and the CA tell the Owner which import-payment category applies, which documents they need per payment, and what the importer-of-record position means for the invoice. §19.2b makes a tested top-up a Launch requirement. This row is why the first supplier order is a gate (G5) and not a formality.

### 21.6 Compliance census (T-20, LUX-076)

**Why.** Registration rules apply to whole categories (rows 5–12). The earlier plan sized the catalogue (25,000 to 1,000,000) without knowing how much of it may lawfully be sold. The census measures that before any size is chosen (D-43).

**Method.**
1. Take the 3,416 Sunsky categories and the candidate SKU counts per category from the mirror or from category counts.
2. Assign each category a **provisional** compliance class (§21.2) by a written rule set (keywords and category names), then count SKUs per class, per price band and per `leadTimeLevel`.
3. Report: SKUs and share of 1,286,462 per class; the **sellable-now** count (classes `NONE`, plus any class for which documents are on file, initially none); the count that becomes sellable per certificate the Owner could obtain; price-band mix of the sellable-now set.
4. The compliance consultant validates the provisional classes on a random sample (P-25; the sample size is set with them, for example 200 SKUs) and signs the class list for the launch categories.

**Honest limits.** A keyword rule is not a legal classification; the consultant's signature is. Sunsky data does not say whether a product is certified (it carries no BIS or WPC data). The census counts what *could* be sold, not what *will*.

**Acceptance criteria:** the report exists with the figures above; every launch category has a signed class; the launch size (C-02) is derived from the sellable-now count and the curation timing (T-21), not chosen first; an `UNCLASSIFIED` category cannot publish (test in LUX-034).

---

## 22. Infrastructure and DevOps

> **In plain English:** We do **not** buy expensive servers for 2 million products on Day 1. We start **Lean** (single database + single app server), add security, backups, and monitoring for **Launch**, and only upgrade to **Scale** hardware when real traffic and sales numbers prove we need it.

> 💡 **In plain words:**
> - **Where it runs.** The shop runs on Amazon Web Services in Mumbai, so it is close to customers and meets the Indian rules on log storage. The two websites run on Vercel. Cloudflare protects everything and serves the images.
> - **How it is managed.** Everything is defined as code, so it can be rebuilt from scratch. Every change is tested and deployed automatically.
> - **Backups.** Point-in-time backups from the first environment; copies to a second Indian region (Hyderabad) from the Scale tier. The tiers in §A4 decide what is built when; this section describes the **Scale tier** as the reference and says what the Lean and Launch tiers leave out.

### 22.1 Environments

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

### 22.2 Production architecture by tier (AWS ap-south-1)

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

### 22.2a Scale-tier reference (two Availability Zones)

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

### 22.3 Domains, DNS and email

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

### 22.4 Infrastructure as code

- **OpenTofu** files live in `infra/terraform/`:
  - **Launch modules (LUX-016):** `network`, `rds`, `ecs-service`, `alb`, `s3`, `iam-github-oidc`, `secrets` and `cloudflare` (DNS, WAF, Access, R2). The Vercel project and its environment variables are set by hand and recorded in the access register until LUX-090.
  - **Added when adopted:** `valkey`, `meilisearch`, `observability` (dashboards and alarms beyond the minimum) and `vercel`;
  - environment roots: `envs/staging` and `envs/prod`.
- **State** is kept in S3 with native lock files, one state per environment.
- **Changes:** a pull request runs `tofu fmt`, `validate` and `plan`, and posts the plan as a comment. Merging applies to staging. **Production needs a manual approval**, using a GitHub Environment with required reviewers.
- **No manual console changes.** Drift detection runs `tofu plan` weekly and alerts if it finds changes.

### 22.5 CI/CD (GitHub Actions)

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

### 22.6 Database migrations

- **Flyway** scripts live in `backend/app/src/main/resources/db/migration/`, one folder per module schema.
  - Versions are timestamps (`V202701151030__catalog_add_quality_score.sql`), so parallel branches never clash.
- **Expand and contract.** Every change is backward-compatible with the running version:
  1. add a nullable column or new table;
  2. backfill in batches (a JobRunr job);
  3. switch the code;
  4. drop the old column in a **later** release.
- **Large indexes** use `CREATE INDEX CONCURRENTLY`, in a non-transactional migration (`executeInTransaction=false`). Migrations set `lock_timeout = '5s'`.
- **Partitions** are created ahead (3 months) by a scheduled job or `pg_partman`. Old partitions are **detached and dropped**, never bulk-deleted.

### 22.7 Feature flags and kill switches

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

### 22.8 Backups and disaster recovery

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

### 22.9 Observability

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

### 22.10 Running cost by tier (monthly) [Estimate; AWS prices not re-verified, see `06_EXTERNAL_FACT_VERIFICATION.md` §5]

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

## 23. Performance and scalability

> 💡 **In plain words:**
> - **Speed.** Pages must open fast on an ordinary phone on 4G.
> - **Load.** The site must survive a sale day, and Google crawling hundreds of thousands of pages.
> - **How.** Most pages are served ready-made from a cache close to the customer. The backend does real work only for search, cart and checkout.
> - **Growth.** As traffic grows, we add capacity in planned steps.

### 23.1 Traffic model [Estimate]

| Period | Sessions a day | Peak API requests per second | Notes |
|---|---|---|---|
| Launch, Stage A | 2,000–10,000 | 10–30 | Mostly organic, plus WhatsApp and Instagram |
| Year 1, Stage B | 10,000–50,000 | 50–150 | Sale days are 5–10× normal |
| Ambition, Stage C/D | 100,000–500,000 | 300–1,000 | The scale-up path in §23.5 |
| Crawlers | 50,000–200,000 page fetches a day once indexed | Absorbed by the cache | Googlebot is a major load source on a big catalogue |

Every row is an Estimate. Re-base the table, and the 3× load-test target (§23.6), on measured pilot traffic before the Launch tier is sized.

### 23.2 Performance budgets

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

### 23.3 Caching layers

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

### 23.4 Database tuning

- **Connections.** HikariCP pools: `api` 20 per task, `worker` 30, the total kept below `max_connections`. Add RDS Proxy if the task count grows.
- **High-churn tables** such as `supplier.product`: `fillfactor=90` to allow HOT updates, and autovacuum tuned per table (`autovacuum_vacuum_scale_factor=0.02`).
- **TOAST compression** `lz4` for `raw_json`. Only the changed field groups are rewritten (§9.7).
- **Sync writes.** `MERGE` from an unlogged staging table, one page (100 rows) per transaction. No long transactions.
- **Partitions** for logs, history and changes. Retention works by dropping partitions.
- **Slow queries.** `pg_stat_statements` and `auto_explain` (above 200 ms) feed a weekly review of the top 10.
- **Search pages read through `SearchPort`.** At Launch that is PostgreSQL full-text and trigram search over the published tables (D-07); with Meilisearch adopted, listing pages read the index instead. The PDP reads a cached read model.

### 23.5 Scale triggers

| Signal | Action |
|---|---|
| `api` CPU above 60% sustained | Autoscale tasks (2 → 10). Check cache hit rates. |
| DB CPU above 60% or read IOPS saturated | Add a **read replica**. Storefront reads (`@Transactional(readOnly = true)`) go to it through a routing datasource. |
| DB storage above 70% | Archive old `raw_json` versions and change history to S3 (Parquet). Review retention. |
| Search p95 above 100 ms or RAM above 70% | Larger nodes. Then Meilisearch Enterprise sharding, Meilisearch Cloud, or OpenSearch through `SearchPort` (ADR). |
| Worker backlog growing | More media and indexing workers. Sync stays a single instance per lane. |
| Checkout above 50 orders a minute | Review reservation locking (`FOR UPDATE SKIP LOCKED`). Move side effects fully into jobs. |
| More than 2M published products, or more than 1M visits a day | Split out a `catalog-read` service. Spring Modulith boundaries make this a mechanical change. Move from the outbox to CDC (Debezium) for events. |

### 23.6 Load testing (k6)

- **Scenarios:**
  - browse: home → category → PDP;
  - search-as-you-type;
  - add to cart → checkout (Razorpay test mode, stubbed);
  - a crawler walking the sitemap;
  - admin bulk actions during traffic.
- **Target:** **3× the expected peak.** The test passes when the p95s and error rate in §23.2 hold.
- **When:** before launch, before each sale event, and after major changes. Staging is temporarily scaled to production size for the test.

---

## 24. Testing and quality

> 💡 **In plain words:** Every part of the system has automatic tests. Some check the money maths, the GST and the Sunsky signature exactly. Others replay real Sunsky responses, including its odd errors. Browser robots click through the shop like a customer would.
>
> Nothing reaches customers unless all of them pass.

### 24.1 Test pyramid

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

### 24.2 Tests that must exist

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

### 24.3 Test data

- **Sunsky fixtures.**
  - About 200 recorded responses with the key and signature removed.
  - They cover every category level, statuses 1, 2 and 3, multi-variant groups, odd HTML and missing fields.
  - They are stored in `backend/sunsky-client/src/test/resources/fixtures/`.
- **Seed data** for local and staging:
  - 2,000 products built from the fixtures;
  - synthetic customers and orders (Indian-locale fakers).
  - **Never production personal data.**
- **Golden files** for invoice PDFs (visual diff), JSON-LD and sitemaps.

### 24.4 Daily data-quality checks (results in the admin console)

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

### 24.5 Definition of Done

- [ ] Code reviewed, or self-reviewed against the checklist when working solo. CI is green.
- [ ] Tests added or updated at the right layer, covering the acceptance criteria.
- [ ] Shown working on staging.
- [ ] Observability: logs and metrics for the new flow, and an alert if it can fail silently.
- [ ] Security: authorisation checks, input validation, no secrets, personal data reviewed.
- [ ] Accessibility: works with a keyboard, has accessible names, no axe violations.
- [ ] UI changes contain none of the CCPA dark patterns. Prices and ETAs are honest.
- [ ] Database changes follow expand and contract. Risky changes are behind a flag.
- [ ] Docs updated: API contract, ADR (if a decision was made), runbook (if operational), and `ARCHITECTURE.md` if module boundaries changed.

### 24.6 Feature acceptance criteria and requirement-to-test map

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

## 25. Project structure

> 💡 **In plain words:** All the code lives in one repository with a clear place for everything:
> - the website app (shop, plus the staff console as an `/admin` route group) in `apps/`;
> - shared building blocks in `packages/`;
> - the Java backend in `backend/`;
> - servers-as-code in `infra/`;
> - browser tests in `e2e/`;
> - all documents in `docs/`.
>
> A new developer can find anything in minutes and run the whole system with one command.

### 25.1 Principles

1. **One repository, two toolchains.** pnpm workspaces and Turborepo for TypeScript. A Maven multi-module build for Java (D-29). **One deployable web app** (D-10): the staff console is a route group inside it, reachable only on `admin.luxtronics.in`.
2. **The API contract is generated, never hand-written.**
   - springdoc exports `openapi.json` during the backend build, and it is committed to `packages/api-client/`.
   - The TypeScript client is generated from it.
   - **CI fails if the snapshot is out of date** or the generated client doesn't compile.
3. **Module boundaries are enforced by the build:** Spring Modulith `verify()` plus ArchUnit (§24.1).
4. **Docs live next to the code.** Every lasting decision is an ADR, and every operational task is a runbook.
5. **One command to run everything locally:** `pnpm dev:all` starts Docker Compose, the backend (`api` and `worker`) and the storefront app, which includes the admin route group (Appendix D).
6. **Secrets never enter the repository.** Only `.env.example` files listing names (Appendix C), enforced by gitleaks.

### 25.2 Top-level layout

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

### 25.3 Frontend apps and shared packages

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

### 25.4 Backend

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

### 25.5 Infrastructure, tests and docs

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

### 25.6 Naming conventions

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

### 25.7 Moving the repository from today's state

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

## 26. API design

> 💡 **In plain words:** The backend talks to both websites through one well-documented interface. Every endpoint is described in a machine-readable contract, so the websites get type-checked code and mistakes show up during the build instead of in front of customers.

### 26.1 Conventions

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

### 26.2 Storefront endpoints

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

### 26.3 Admin endpoints (grouped)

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

### 26.4 Webhooks and internal calls

| Endpoint | Caller | Verification | Processing |
|---|---|---|---|
| `POST /webhooks/razorpay` | Razorpay | HMAC-SHA256 of the raw body (`X-Razorpay-Signature`) | Inbox table → idempotent handlers (§19.2). Handles payment-link events too; a payment that arrives after the quote expired is refunded, not fulfilled (REQ-20). |
| `POST /webhooks/shiprocket` | Shiprocket | Shared-secret header, plus the provider's IP list where published | Status updates → `ShipmentStatusChanged` |
| `POST /webhooks/sunsky` | Sunsky | **None available (unsigned)**: treated only as a hint | Re-fetch the order status through the API before acting (§9.9) |
| `POST /webhooks/whatsapp` | WhatsApp BSP | BSP signature | **Growth (LUX-089).** Delivery receipts, opt-outs ("STOP") → consent change |
| `POST /webhooks/msg91` | MSG91 | Shared secret | Delivery reports |
| `POST https://www.luxtronics.in/api/revalidate` | Our backend | HMAC with a timestamp (§27.3) | `revalidateTag` |

### 26.5 Example payloads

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

## 27. Frontend architecture

> 💡 **In plain words:** The shop's pages are built on the server and stored ready-made close to customers, so they open fast and Google can read them. Only the interactive parts run in the browser: adding to the cart, choosing a colour, checking delivery to a pincode.
>
> When a price or product changes, the backend tells the website to rebuild just that page.

**Before writing Next.js code, read the version-matched docs in `node_modules/next/dist/docs/`.** Next.js 16 changed several APIs:
- `proxy.ts` replaces `middleware.ts`;
- Cache Components and `"use cache"`;
- `revalidateTag` now needs a cache-life profile.

The existing `AGENTS.md` rule stays.

### 27.1 Rendering by route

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

### 27.2 Data fetching and state

- **Server components** call the backend through `@lux/api-client` (typed from OpenAPI).
  - Vercel's Mumbai region talks to AWS Mumbai, so latency is a few milliseconds.
  - Personal server-side pages (request status, order lookup) forward the lookup-session cookie (`lib/session.ts`). The domain-wide `SESSION` account cookie is Growth.
- **Client islands** use TanStack Query: cart, pincode check, search suggestions, wishlist toggles. Mutations are optimistic where safe and roll back on error.
- **The URL is the state** for listings: filters, sort and page live in query parameters. They are shareable and follow the crawl rules in §17.1.
- **Forms** use React Hook Form with Zod schemas from `@lux/utils`. The backend's Bean Validation stays the authority, and its problem `errors[]` map back onto form fields.
- **No global store library.** A small context for the cart count and theme is enough.

### 27.3 Caching and revalidation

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

### 27.4 Interactive islands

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

### 27.5 Images, styling, theme, language and currency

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

### 27.6 The existing demo and how it is ported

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

### 27.7 Clean-up before the site goes public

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

### 27.8 Admin route-group specifics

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

## 28. AI-assisted enrichment (Growth scope, LUX-083; not a launch requirement)

> **Scope (D-38).** At Launch the 500–3,000 products are curated by hand, and the minutes per product are measured first (T-21, LUX-081). This section is built only after Launch, and only if the 200-product evaluation in §28.4 passes. Nothing in the Launch gates depends on it. The cost lines below are Estimates and are not in the launch budget.

> 💡 **In plain words:** Supplier titles and descriptions are often clumsy machine English ("Para iPhone 15 Pro Case TPU Shockproof Cover 2024 New"). We use Claude, Anthropic's AI model, to rewrite them into clear, honest product text and to pull out structured details such as material, wattage and cable length.
>
> **People approve the results before anything goes live.** The AI is never allowed to invent facts. It works overnight in cheap bulk batches, and it only ever sees product data, never customer data.

### 28.1 What it does

| Task | Input | Output | Reviewed? |
|---|---|---|---|
| Title clean-up | Supplier title, category, attributes, compatible devices | A title of at most 80 characters in our style ("{Product type} for {Device} – {Key feature}, {Colour}") | Yes, sampled in bulk |
| Highlights | Title, description, attributes | 3–5 factual bullets | Yes |
| Description | Supplier description (sanitised text), attributes | 120–250 words of plain Indian English, with no claims beyond the source | Yes |
| Attribute extraction | All of the above | JSON: material, connector, wattage, capacity (mAh), length, water rating, compatible models… | Validated automatically, then sampled |
| Category mapping suggestions | Supplier category path + sample titles | Store category id + confidence + reason | **Always** (§11) |
| Alt text | Title, colour, image position | Short alt text | Automatic |

### 28.2 How it runs

- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), through the **Anthropic Java SDK** (`com.anthropic:anthropic-java`, client `AnthropicOkHttpClient`).
- **Batching:** the **Message Batches API** (`com.anthropic.models.messages.batches`), which costs **50% less** than normal calls and returns results within 24 hours (usually much sooner).
  - Each request has a `custom_id` of the form `enrich-{productId}-{promptVersion}`.
  - A JobRunr job creates batches from the priority queue, polls until they finish, then stores the results.
- **Structured output** through `output_config.format` with a JSON schema, so every answer parses. The schema is versioned with the prompt in `resources/prompts/enrichment/v{n}/`.
- **Effort:** `output_config.effort` is set explicitly (start at `low`, raise only if the evaluation in §28.4 shows a gain). Opus 5.5 always thinks adaptively, and effort controls how much.
- **Prompt caching:** the long shared part (style guide, rules, glossary, examples) comes first and is marked cacheable. Only the product data changes per request.
- **Order of work:** the published launch catalogue first, then by the publish priority (§7.4). A product is re-run only when its supplier text changes materially (the field-group hash, §9.7) or a new prompt version is approved.
- **Credentials:** `ANTHROPIC_API_KEY` lives in AWS Secrets Manager. It is used by the `worker` role only and never reaches a frontend.

### 28.3 Guardrails

1. **The prompt allows only the facts in the input.** Uncertain values are output as `null` with a `needsHuman` flag. Certifications, warranties, brand names and specifications must never be invented.
2. **Fact guard after generation.** Every number with a unit in the output (W, mAh, mm, m, V, Hz, IP rating) must also appear in the source text or attributes. Otherwise the suggestion is flagged.
3. **Banned claims list:** "best", "No.1", "military grade", "FDA", "certified", "original", "genuine Apple" and so on. Trademark wording follows §21 (row 17): "compatible with", no logos.
4. **Schema and length checks.** Anything that fails goes to human review, never to the store.
5. **Refusals.** The Batches API doesn't offer automatic model fallback. A result with `stop_reason: "refusal"` is marked **needs human review**. A `max_tokens` stop is retried once with a higher limit.
6. **No personal data in any prompt.** Customer reviews and questions are not sent to the model.
7. **Every suggestion is logged** with the model, prompt version, token usage and cost, so results can be audited and repeated.

### 28.4 Review workflow

- The admin enrichment queue (§18.1) shows the original and the suggestion side by side, with the flags highlighted.
- Reviewers can **approve**, **edit then approve**, or **reject with a reason**. Rejection reasons feed back into the prompt.
- **Bulk approval by sampling.** For one category and prompt version, review a random 5% sample (at least 20 items). If **95% or more** are accepted, the rest of that batch can be approved in one action. Otherwise everything goes to individual review.
- **Approved text** is stored as a catalogue override, so later supplier syncs never overwrite it. If the supplier text changes, the product is flagged for re-enrichment.
- **First evaluation before any scale.** Run about **200 products** across 10 categories and measure the acceptance rate, edit distance, flags and cost per item. This sets the effort level and the sampling thresholds.

### 28.5 Cost [Estimate: verify against current pricing]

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

### 28.6 Later

- Hindi translations of approved text (reviewed by a native speaker).
- Image checks (text-heavy or watermarked images, wrong-device photos) using Claude's vision, as a separate, reviewed queue.
- Answering product questions from the approved product data, with a human hand-off.

---

## 29. Analytics and reporting

> 💡 **In plain words:** We measure what customers do on the site, with their permission, and what the business earns. The owner gets one clear dashboard each morning. The finance, operations and catalogue teams each get their own reports.

### 29.1 Event plan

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

### 29.2 Business intelligence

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

### 29.3 KPI review

The KPIs and SLOs in §3.4 are reviewed **weekly** (operations) and **monthly** (with the client). Each miss gets an owner and an action, tracked as a ticket.

---

## 30. Operations runbook and daily routine

> 💡 **In plain words:** This is the checklist the team follows every day, week and month to keep the shop healthy: what to check, when, and what to do when something goes wrong. The most important daily step at Launch is the **14:00 supplier order list**: a person orders the paid import lines on Sunsky's website and types the supplier order numbers back in (D-40).

### 30.1 Daily routine (IST)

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

### 30.2 Weekly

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

### 30.3 Monthly, quarterly and yearly

| When | Task |
|---|---|
| Monthly (by the 3rd) | GST data export to the CA (GSTR-1 is due by the 11th, or quarterly under QRMP). Accounting journal check. |
| Monthly | **VIP spend projection and stock purchase plan** (stay above US$2,000 per rolling 180 days). **Sunsky balance and funding top-ups reconciled against bank references** (§19.2b). Cost review (AWS, SaaS). Restore spot-check of a backup. |
| Quarterly | **Disaster-recovery drill** (§22.8). Staff access review. Certificate and registration expiry review (§21.3). Supplier relationship review with the Sunsky account manager. |
| Yearly | External **penetration test**. **DPDP** privacy review. **Dark-pattern self-audit** (CCPA). Policy refresh (terms, privacy, returns). CERT-In tabletop exercise. |

### 30.4 Runbooks (`docs/runbooks/`)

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

### 30.5 Incidents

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

### 30.6 Customer support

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

## 31. Team, process and governance

> 💡 **In plain words:**
> - **Team size.** Launch effort is 192–326 person-days (midpoint about 259), summed from the tickets in §32.3a (D-44; the earlier 45–94 figure is withdrawn). The calendar depends on staffing: about 14–24 weeks for a team of 3–4, or about 38–65 weeks for one full-time developer with AI help (§1.6, an Estimate with no evidence yet).
> - **Way of working.** We work in two-week steps and show the client working software at the end of each.
> - **Decisions.** Every important decision is written down, so nothing depends on one person's memory.

### 31.1 Team options

| Role | Team of 3–4 | Solo with AI help | Client side |
|---|---|---|---|
| Tech lead / backend (Java, Spring) | 1 | You | — |
| Frontend (Next.js) | 1 | You | — |
| Full-stack / DevOps | 0.5–1 | You (with IaC templates) | — |
| QA (automation + exploratory) | 0.5 | Automated tests + client UAT | UAT testers |
| Designer | 0.25 (Phase 3–4) | Existing design system | Brand approvals |
| **Catalogue / merchandising specialist** | — | — | **1 (essential):** mapping, rules, reviews |
| Operations lead (supplier batches, shipping, returns) | — | — | 1 |
| Finance / CA | — | — | Part-time |
| Customer support | — | — | 1 from launch |
| Owner / approver | — | — | Decisions within 3 working days |
| **Second technical person** (maintainer or contractor on call, C-43, R-35) | — | Needed from G6: someone other than the builder can restore, deploy and read the runbooks | A named person or a retainer |

### 31.2 Way of working

- **Trunk-based development.**
  - Short-lived branches (at most 2–3 days), merged by pull request.
  - Unfinished work stays behind feature flags, never on long-lived branches.
- **Two-week iterations.**
  - Planning on day 1, a demo on staging on day 10, and a short retrospective.
  - **Phase gates** (§32) need the client's sign-off.
- **Tickets.**
  - GitHub Issues and Projects (or Linear).
  - Each ticket has a goal, acceptance criteria, dependencies and the Definition of Done (§24.5).
- **Code review.**
  - Every PR is reviewed.
  - A solo developer uses a self-review checklist plus an AI review pass. Money, tax, auth and Sunsky code always get a second human review, from the client's technical advisor or a contractor, before release.
- **ADRs.**
  - `docs/architecture/adr/ADR-NNN-title.md`: context, problem, options, decision, reasons, consequences, risks, date, owner and status.
  - One for every change to a D-xx decision (§5).
- **Releases.**
  - Continuous delivery to staging. Production after approval.
  - A change freeze 48 h before sale events.

### 31.3 Working with the client

- A **weekly status note**: progress against plan, risks, and the decisions needed, with due dates.
- A **demo every two weeks** on staging.
- One **decisions-needed list**, seeded from §35.1. A decision that is late moves the dates by the same amount, and the status note says so plainly.
- **Monthly** cost and KPI review (§29.3).

### 31.4 Rules for AI coding assistants (`AGENTS.md`)

1. Read the relevant section of `docs/newplan.md` and the ticket before writing code.
2. **Respect module boundaries:**
   - seven modules plus `shared`, each with areas (§8.3, D-42);
   - only facades and `shared.events` across modules;
   - never another module's or another area's internals or tables.
3. **Never** put a secret in code, tests, fixtures, logs, docs or commit messages. Use the names in Appendix C.
4. **Never** call Sunsky `createOrder`. In tests and local runs always use WireMock. At Launch the live call does not exist in the build at all (supplier orders are placed by a person on Sunsky's website, D-40); the connector exists only for tests until a Growth ticket (LUX-084) and the Owner's recorded approval (§A6).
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

### 31.5 Documents to maintain

| Document | Owner | Update when |
|---|---|---|
| `docs/newplan.md` | Tech lead | At phase gates and major decisions (bump the version line at the top) |
| `docs/ARCHITECTURE.md` | Tech lead | Modules, flows or infrastructure change |
| `docs/API_CONTRACT.md` + `openapi.json` | Backend | Every API change (CI checks the snapshot) |
| `docs/DATABASE_SCHEMA.md` | Backend | Migrations that add or change tables |
| `docs/TESTING.md` | QA / Tech | Test approach or tooling changes |
| `docs/runbooks/*` | Operations + Tech | After each incident and each new operational task |
| `docs/sunsky/*` | Tech | Every answer from Sunsky and every newly observed behaviour |
| `docs/compliance/*` | Client + professionals | New registrations, certificates and policy versions |
| `docs/architecture/adr/*` | Whoever decides | Each decision |

---

## 32. Roadmap, phases and tickets

> 💡 **In plain words:** The work runs in nine phases (0 to 8). Each one ends with something the client can see and approve.
> - **Phases 0–7** take the shop to a public launch with a carefully chosen catalogue (**Launch scope**, §A13). The effort is **64 tickets and 192–326 person-days (midpoint about 259)**, summed from the ticket sizes in §32.3a (D-44). The earlier 45–94 working-day figure is withdrawn. How many calendar weeks that is depends on who builds, so §1.6 shows it at three staffing levels.
> - **Phase 8** holds the Growth items (15 tickets, 64–107 person-days) and the Scale items (3 tickets, 20–35 person-days). Each starts only when its trigger has fired (§A13, §23.5).
>
> The tickets (LUX-010 onwards) are grouped into eight **work packages** (W0 to W7). Each work package sits inside one or more of the phases, as the table in §32.1 shows. Every ticket has an owner, a size, a risk, a "done when" test and, for critical ones, a `REQ` row in §24.6.

### 32.1 Phases, work packages and gates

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

### 32.2 How the earlier tickets map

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

### 32.3 Tickets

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

### 32.3a Ticket metadata: owner, size, risk, evidence (the source of the effort figures)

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

### 32.3b Decision to ticket map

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

### 32.4 The first 10 working days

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

### 32.5 Critical path and long-lead items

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

### 32.6 Launch readiness

The go/no-go checklist is **Appendix E**. Launch happens only when every item is green or has a written, owner-approved exception.

---

## 33. Budget and running costs

> 💡 **In plain words:**
> - **Three kinds of cost.** Building the site once. Running it every month. And costs that grow with every order: payment fees, courier and packaging.
> - **Build.** Launch scope is 192–326 person-days (midpoint about 259), summed from the ticket sizes in §32.3a (D-44). That is about 38–65 weeks for one full-time developer, or about 14–24 weeks for a team of 3–4 (§1.6). **The price is effort × the agreed rate, and no rate is assumed.** Plus 20% contingency. The older 45–94-day figure is withdrawn.
> - **Running.** About US$260–550 a month for the Lean pilot, about US$1,050–1,850 a month for the Scale tier (Stage B), and a single-AZ Launch tier in between that is not priced yet. Each figure says what it includes (§33.2).
> - **Hidden commitment.** Keeping Sunsky API access needs at least US$2,000 of purchases every rolling 180 days, about US$335 a month. That money buys stock, so it is not a fee, but it has to be planned.
> - Every figure here is an estimate. Check current prices before signing anything.

**Conventions for this section.**
- **One cost model.** Tiers and scope are defined once, in §22.10. This section adds tools, people and per-order costs to that model and never restates infrastructure on its own.
- Services billed in dollars are shown in US$. Indian services are shown in ₹.
- Conversions use an illustrative **₹90 = US$1**, the same rate as §12.3 [Assumption]. The live rate replaces it.
- Prices exclude GST unless stated. Indian services add 18% GST. Foreign SaaS bought by a GST-registered business attracts 18% GST under reverse charge. Both are usually claimable as input tax credit [Verify with the CA].

### 33.1 One-time build cost

| Item | Effort or cost [Estimate] | Scope and notes |
|---|---|---|
| Development, Launch scope | **64 tickets, 192–326 person-days (midpoint about 259)** | Phases 0–7 (§32.1), for one focused developer with AI agents and no external waits. The sum of ticket bands, which carry no measured velocity (§1.6, D-44). |
| Development, team option | About **50–85 person-weeks** over about **14–24 weeks** | The 38–65 person-weeks of ticket effort plus about 30% coordination cost; tech lead, frontend, full-stack/DevOps, QA and part-time design (§31.1). Same scope. |
| Development, solo option | About **38–65 weeks** of one developer | Same scope, longer calendar. Hardening and rework are inside the ticket bands, not added. |
| Contingency | **+20%** on any option | Sunsky answers, compliance surprises, client changes |
| Client-side people | Catalogue specialist from Phase 2, operations lead from Phase 4, support from launch | Not in the build estimate, but essential (§31.1) |
| Professional and compliance fees | **₹1.7–4.7 lakh** before launch | The arithmetic is in §33.4. It excludes BIS, WPC and TEC certification and the penetration test. |
| Penetration test | ₹1.5–4 lakh | Before launch (LUX-059) |
| Compliance census and consultant validation (T-20) | **[Open]**: fee quote needed (P-25) | A consultant's day rate for validating a sample, inside the compliance fees of §33.4 until quoted |
| Landed-cost test consignments (T-23) | **[Open]**: two small consignments; cost = goods + freight + duty + broker fee | Becomes stock or sample inventory; not a pure expense (§33.6) |
| Product liability insurance (C-39) | **[Open]**: premium unknown until a broker quotes (P-26) | Annual; see §21.4 |
| AI enrichment, first run (**Growth**, LUX-083) | About US$24 for 3,000 products, about US$200 for 25,000 | Not in the Launch budget. Claude Opus 5.5 through the Message Batches API (§28.5) |
| Seed stock for the stocked range | The client's decision (§35.1) | Counts towards the Sunsky VIP threshold (§33.5) |

**Development cost.** The build price is the effort multiplied by the agreed rate. This plan does not assume a rate (C-34). Every ₹10,000 of blended weekly rate adds:

| Effort | Without contingency | With 20% contingency |
|---|---|---|
| Launch, low: 192 person-days = 38 person-weeks | ₹3.8 lakh | ₹4.6 lakh |
| Launch, midpoint: about 259 person-days = about 52 person-weeks | ₹5.2 lakh | ₹6.2 lakh |
| Launch, high: 326 person-days = 65 person-weeks | ₹6.5 lakh | ₹7.8 lakh |
| Team basis (low–high × about 1.3 coordination): 50–85 person-weeks | ₹5.0–8.5 lakh | ₹6.0–10.2 lakh |

(All rows are per ₹10,000 of blended weekly rate.) For any other rate, scale linearly: the cost is the person-weeks multiplied by the rate in thousands of rupees.

### 33.2 Monthly running cost by tier

The tiers are the ones in §22.10. **The Launch tier (single-AZ database with point-in-time recovery, tested restore, WAF, paging, status page and 180-day India log retention) is not priced.** It is [Open] until it is priced in the AWS calculator and from measured log volume at G0. For planning, treat its upper bound as the Scale tier's figure and expect it nearer the Lean pilot. Multi-AZ is a Growth upgrade (LUX-091). The columns below are the Lean pilot and the Scale tier.

| Line | Lean pilot | Scale tier (Stage B) | Notes |
|---|---|---|---|
| Infrastructure: AWS, Vercel, Cloudflare, Sentry, uptime checks | US$200–300 | US$880–1,330 | Scope per tier in §22.10. Vercel extra seats cost US$20 each and log drains US$0.50 per GB with none included **[Verified-P]**. AWS prices were not re-verified. |
| Google Workspace, 3–6 users | US$20–60 | US$40–90 | Staff mail, plus shared `support@` and `orders@` inboxes |
| Helpdesk (Freshdesk or Zoho Desk), 1–3 agents | US$0–45 | US$30–90 | A free tier may be enough at launch [Verify] |
| WhatsApp Business provider, platform fee | ₹1,000–3,500 | ₹2,500–6,000 | Meta's per-message charges are in §33.3 |
| SMS and OTP (MSG91) | ₹1,000–3,000 | ₹3,000–10,000 | Usage-based, plus DLT registration [Verify] |
| Email (Amazon SES) | Under US$5 | US$5–20 | US$0.10 per 1,000 emails |
| Accounting software (Tally Prime or Zoho Books) | ₹1,000–3,000 | ₹1,000–3,000 | Choice in §35.1 |
| Domain | About US$2 | About US$2 | The yearly `.in` fee, spread over 12 months |
| AI enrichment, ongoing (Growth, LUX-083) | US$0 at Launch | US$20–100 | New and changed products only (§28.5). Not built at Launch. |
| **Total: platform and tools** | **About US$260–550** | **About US$1,050–1,850** | Sum of the lines above at ₹90 = US$1. Excludes people, stock and per-order costs. |

**Sensitivity [Estimate].** Only the dollar lines move with the exchange rate. At ₹85, ₹90 and ₹95 per US$ the Lean total is about US$262–554, 260–548 and 259–542. The rupee lines are small enough that the total moves by under 2%. The Scale tier moves by about the same share. The bigger uncertainties are the unpriced Launch tier and the log volume. (Search runs inside PostgreSQL at Launch, so there is no search node to price, D-07.)

**Stage C and D.** When the §23.5 triggers fire (read replica, larger search nodes, more workers), add about **US$600–1,200 a month** [Estimate]. If PostgreSQL search is outgrown (T-08) and a separate engine is adopted, one Community Edition node is not highly available; high availability needs Meilisearch Enterprise (not free for production use), Meilisearch Cloud, or OpenSearch, so the figure then changes (ADR-002). The spend follows real load, never a calendar.

**During the build.** Staging plus tools costs about US$150–300 a month. Staging scales down at night and at weekends (§33.7).

### 33.3 Costs per order

| Cost | Typical amount [Estimate, verify against current rate cards] | Notes |
|---|---|---|
| Payment gateway (Razorpay) | **2% of the gross amount plus 18% GST on the fee, about 2.36%.** Premium methods, international cards and Amex up to about 3%. **[Verified-S; sources conflict on UPI]** | The fee is charged on the amount the customer pays, which is why §12.2 prices it on the gross. Confirm the rate card at onboarding (§19). |
| Courier (Shiprocket), forward | About ₹40–90 per 500 g, by zone and courier | Volumetric weight applies. Rates come from the account's live rate card. |
| COD handling (Growth, LUX-087) | About ₹35–45 or about 2% of order value, whichever is higher | COD only for all-stocked orders (§19.1). Not offered at Launch. |
| COD refund payouts (RazorpayX or manual transfer) | **[Open]**: onboarding and per-payout fee not verified | Growth only, if COD is offered (C-04, C-12, §19.3) |
| Razorpay fee on a refunded payment | **[Open]**: whether the fee is returned when a payment is refunded is not verified | Matters for quote-expiry and supplier-failure refunds (§13.0a). The return and defect allowance (D-45) assumes the fee is lost until confirmed. |
| Chargeback or dispute handling | **[Open]**: fee and evidence deadlines not verified | Sets the chargeback ceiling in C-41 (§19.2a) |
| RTO (return to origin) | Forward plus return freight, about ₹80–180 per failed delivery | Mostly a COD risk (Growth); prepaid parcels still fail delivery (§13.8) |
| Packaging | ₹10–30 per parcel | Box or mailer, tape, label, invoice print |
| WhatsApp messages (Meta) | Utility and authentication about ₹0.12–0.15 each; marketing about ₹0.80–0.90 each [Verify] | Order updates are utility messages. Promotions are marketing messages. |
| SMS | About ₹0.20–0.30 each [Verify] | OTP and fallback only |
| Import freight and duty (import-on-order) | Inside the product price (§12.2) | Not charged to the customer separately |
| Returns | Return freight plus inspection time | The returns policy is a client decision (§35.1) |

Per-order costs feed the pricing engine through `pricing.cost_profile` (§12.1). They are not a separate budget line: each sale has to cover its own.

### 33.4 Professional and compliance fees

| Item | One-time [Estimate] | Recurring [Estimate] | §21 row |
|---|---|---|---|
| Chartered accountant: GST set-up, invoice sign-off, HSN confirmation | ₹25,000–75,000 | ₹10,000–30,000 a month for returns and books | 2 |
| Customs broker | ₹10,000–25,000 to set up | About ₹3,000–8,000 per consignment, plus duties | 3, 4 |
| Lawyer: terms, privacy notice, policies, import-on-order wording | ₹75,000–2,00,000 | As needed | 8–10, 14, 22 |
| EPR consultant: e-waste, battery, plastic packaging | ₹50,000–1,50,000 | ₹30,000–1,00,000 a year, plus EPR certificates bought against targets | 11–13 |
| Trademark "Luxtronics", classes 9 and 35 | Government fee about ₹4,500 per class for individuals, startups and small enterprises, or ₹9,000 for others, plus attorney fees [Verify] | Renewal every 10 years | 17 |
| BIS, WPC or TEC certification | ₹50,000–3,00,000 per product family | Renewal fees | 5–7, only if Luxtronics becomes the registering brand or importer |
| Penetration test (scoped to authentication, checkout, payment links, OTP lookup and the admin host) | ₹1.5–4 lakh | A yearly retest | — |
| Compliance census validation (T-20, P-25) | **[Open]**: quote needed | — | 5–12 |
| Insurance broker and product-liability premium (C-39, P-26) | **[Open]**: quote needed | Annual premium | 14 (§21.4) |
| CA opinion on the supplier funding route (C-38, P-24) | **[Open]**: quote needed | — | §21.5 |
| IEC, ICEGATE, Shops and Establishments | Small government fees | — | 1, 3 |
| **One-off total before launch** | **₹1.7–4.7 lakh** | | Sum of the CA, customs broker set-up, lawyer, EPR consultant and trademark (two classes) rows: ₹169,000–468,000. Excludes certification, the penetration test and the small government fees. With the penetration test (₹1.5–4 lakh) the pre-launch total is **₹3.2–8.7 lakh**. |

### 33.5 The Sunsky VIP commitment

- **The rule.** At least **US$2,000** of Sunsky purchases every rolling 180 days, about **US$335 a month**, or about ₹30,000 at ₹90 [Confirmed]. What happens on a shortfall, and whether there is a grace period, is still open (§35.2).
- **What counts.** Customer import-on-order purchases count. If they are not enough, buy stock for the stocked range (bestsellers, §13) to stay above the line.
- **How we watch it.** The admin console shows rolling 180-day spend from `supplier.bill` and `supplier.balance_snapshot`. It alerts the owner when projected spend falls below **120%** of the threshold (R-02).
- **How finance treats it.** Inventory and working capital, not an expense.
- **Purchase schedule to hold the line [Estimate].** The rule is a rolling 180 days, so the schedule is measured per window, not per calendar month. To stay at 120% of US$2,000 the purchases in any 180 days must reach about **US$2,400**, which is about US$400 a month spread evenly.

  | Window | Minimum purchases in the window | Even monthly pace | Note |
  |---|---|---|---|
  | Any 180 days | US$2,000 (the rule) | about US$335 | The access line |
  | Any 180 days | US$2,400 (120%) | about US$400 | The alert line (R-02) |

  The account was at about US$2,553 on the audit date, which is above the line, but the dates of those purchases are unknown. Old purchases fall out of the window, so the first action in Phase 0 is to ask Sunsky when the window started and whether there is a grace period (S-05). Until the answer arrives, plan to buy about US$400 a month from the first month.

### 33.6 Year-one budget summary

| Block | Amount [Estimate] |
|---|---|
| Build | 64 tickets, 192–326 person-days (midpoint about 259) (about 38–65 weeks solo, 14–24 weeks with a team), +20% contingency, × the agreed rate (§33.1) |
| Professional and compliance fees before launch | ₹1.7–4.7 lakh, plus any BIS, WPC or TEC registrations (§33.4) |
| Penetration test | ₹1.5–4 lakh |
| Staging and tools during the build | About US$150–300 a month |
| Running, Lean pilot | About US$260–550 a month |
| Running, Launch tier | **[Open]**, not yet priced (§33.2) |
| Running, Scale tier (Stage B) | About US$1,050–1,850 a month |
| Per-order costs | Payment fees about 2.36% of the gross value, plus courier, COD and packaging per parcel (§33.3) |
| AI enrichment (Growth, not in the Launch budget) | About US$24 for 3,000 products, about US$200 at 25,000, about US$2,000 at 250,000 (§28.5) |
| Working capital | The Sunsky VIP floor (at least US$335 a month, planned at about US$400, §33.5); the stocked range (§35.1); the Sunsky prepaid balance, which is topped up by hand through the CA-approved route (§19.2b, F25); the two landed-cost test consignments (T-23); and import duty and IGST in transit before they are recovered, if they are creditable (C-27). Because import lines are paid for **before** the supplier is paid (D-39), customer money funds the balance top-up, but only after the customer's payment has settled. |

**Not included:** marketing spend, client-side salaries, warehouse rent, stock beyond the VIP floor, and office costs. The client sets these.

### 33.7 Cost controls

- **AWS Budgets** on the client-owned account:
  - a monthly budget with alerts at 50%, 80% and 100% of actual spend, and at 100% of forecast;
  - alerts go to the tech lead and the owner;
  - **Cost Anomaly Detection** is switched on.
- **Tags on every resource:** `env`, `service`, `owner`, `cost-centre`. Cost-allocation tags are activated, so the monthly report splits cost by service.
- **Savings Plans and reservations after 3 months of stable use.** A 1-year Compute Savings Plan for Fargate and a 1-year RDS reservation, typically 20–40% cheaper [Verify]. Not earlier, because sizing may still change.
- **Graviton (arm64)** for RDS, ElastiCache, Fargate and EC2.
- **VPC endpoints** for S3, ECR and Secrets Manager, so artifact and backup traffic skips the NAT gateway.
- **Log hygiene.** CloudWatch retention of 14–30 days, then archive to S3. No debug logging in production. Sentry sampling.
- **Images in object storage.** R2 has no egress fees. S3 has no NAT cost when imgproxy reads it through a VPC endpoint. Either way imgproxy output is cached at Cloudflare (§6.4).
- **Vercel spend management**, with a monthly cap and alerts. ISR instead of SSR wherever the route allows (§27.1).
- **Claude API:** batches, prompt caching, a cost cap per enrichment run in the job, and a monthly spend limit in the Claude Console [Verify].
- **Staging sleeps.** ECS tasks scale to zero, and RDS stops, outside working hours when nobody needs it. That saves roughly 40% of staging cost.
- **A monthly cost review** in the operations routine (§30): the top 5 cost lines, the change since last month, and the actions agreed.

---

## 34. Risk register

> 💡 **In plain words:** Everything that could seriously hurt the project, with:
> - how likely it is;
> - how bad it would be;
> - what we do now to prevent it;
> - who watches it;
> - the early-warning sign that tells us it is starting to happen.
>
> The register is reviewed at every two-weekly demo and in full once a month.

### 34.1 Scales and owners

- **Likelihood (L) and impact (I):** Low, Medium or High.
- **Priority:**
  - **Critical** when both are High;
  - **High** when one is High;
  - otherwise **Normal**.
- **Owners** are the roles in §31.1 and §21:
  - Tech lead;
  - Owner (the client's approver);
  - Operations lead;
  - Catalogue specialist;
  - CA;
  - Lawyer;
  - Compliance consultant.

### 34.2 The register

| ID | Risk | L | I | Mitigation | Owner | Early-warning trigger |
|---|---|---|---|---|---|---|
| R-01 | **Image quota or rights block publishing at scale.** API image downloads may count against the VIP allowance of 1,000 products a month (F19). | H | H | Ask Sunsky now (LUX-011). Download only for products that pass the rules, best quality score first. Fallbacks in §16.3. Stage B waits for a written answer. | Owner + Tech lead | Quota or permission errors from `getImages`. A growing `media.fetch_queue`. No written answer by the end of Phase 0. |
| R-02 | **VIP access lapses** because purchases fall below US$2,000 in 180 days | M | H | Rolling-spend tile and alert (§33.5). Planned stock purchases. Ask Sunsky about a grace period (§35.2). | Owner + Operations lead | Projected 180-day spend below 120% of the threshold |
| R-03 | **Sunsky changes the API without notice.** There is no versioning. | M | H | Contract tests on recorded fixtures. A schema-drift alarm (`SCHEMA_DRIFT`). `raw_json` is kept, so fields can be re-derived. Tolerant parsing (§9.1). | Tech lead | Unknown or missing fields in parse metrics. A contract test fails. |
| R-04 | **Rate limits tighten** or throttling grows | M | M | One gateway with a token bucket and lanes P0–P4. Adaptive back-off. Backfill and reconcile pause first (§9.3). | Tech lead | Throttled calls above 1%. Sync lag above 2 hours. |
| R-05 | **Sunsky is unavailable** for hours or days | M | M | The mirror keeps the storefront running. Import quote requests wait with a plain message and **no payment link is issued without a fresh quote** (§9.12, REQ-46); an environment setting pauses new requests. Only P0 calls go out. Playbook in §9.12. | Tech lead + Operations lead | The gateway circuit breaker stays open for more than 15 minutes |
| R-06 | **Compliance blocks key categories** (BIS, WPC, EPR) | H | H | A compliance class for every category. Only cleared classes publish (§7.2). Registrations start in Phase 0 (LUX-014). | Compliance consultant + Owner | The consultant flags a launch category. A missing R-number or ETA. |
| R-07 | **Customs delays, duty changes or anti-dumping duties** | M | M | The customs broker confirms HSN codes and duties. A duty table in pricing. A buffer in the ETA. Price guardrails. | Operations lead + CA | Clearance takes more than 5 working days. A Budget or customs notification changes rates. |
| R-08 | **Cheap items are unprofitable or uncompetitive** | H | M | Price-band rule, margin floors, bundles, and stocking cheap bestsellers (§12.4) | Owner + Catalogue specialist | The margin report shows categories under their floor. Carts are abandoned at the shipping step. |
| R-09 | **Long import delivery hurts the brand** and causes cancellations | H | M | A clear ETA on product page, cart and checkout. Prepaid only for import items. Proactive updates. Stock the bestsellers. | Operations lead | Cancellations above 5% of import orders. Complaints about delivery time. |
| R-10 | **SEO problems on a huge catalogue:** thin or duplicate content, wasted crawl budget | M | H | Quality score with `noindex` for weak pages. AI enrichment. One canonical URL per group. Sitemaps list indexable pages only (§17). | Tech lead + Catalogue specialist | "Crawled – currently not indexed" grows in Search Console. The indexed share of submitted product URLs falls below the 70% target (§3.4). |
| R-11 | **Trademark or counterfeit complaint** | M | H | Exclude `withLogo` and brand-named items. A keyword denylist. A takedown procedure: delist within 24 hours of a credible notice. | Lawyer + Catalogue specialist | A notice from a brand owner. A Google Merchant disapproval for counterfeit goods. |
| R-12 | **Data breach or account takeover** | M | H | The §20 controls. Secrets only in AWS Secrets Manager. Least privilege. WAF. Pen test. CERT-In 6-hour reporting runbook (§20.6). | Tech lead | WAF or GuardDuty alerts. Unusual staff logins. |
| R-13 | **Fraud, chargebacks and (at Growth) RTO on cash on delivery** | M | M | Launch is prepaid only. The §19.2a rules (velocity, address and contact mismatch, high-value review), evidence packs, and the ceilings and stop criteria of C-41. COD is a Growth item with OTP confirmation, value limits and pincode risk scores (§13.8, LUX-087). | Operations lead + Owner | A fraud-rule hit rate above plan, or a chargeback above the C-41 ceiling. RTO above 20% of COD orders once COD exists. |
| R-14 | **Key-person dependency** (one developer knows everything) | H | H | ADRs, runbooks and IaC. The client owns every account. An access register. A named second technical person from G6 (C-43). See R-35 for the maintainer decision. | Owner | Only one person can deploy. A change ships without docs. |
| R-15 | **Scope creep delays launch** | H | M | Phase gates. Change requests priced in weeks. Ideas go to the Growth backlog (§A13). | Tech lead + Owner | New "must-haves" after the Phase 3 gate |
| R-16 | **Cloud cost overrun** | M | M | The controls in §33.7 | Tech lead | Forecast more than 20% over budget |
| R-17 | **A wrong or duplicate `createOrder`.** It is a real purchase, and there is no cancel API. | M | H | **At Launch the live call does not exist in the build** (D-40). From Growth (LUX-084): human approval every time (D-16), never retry an unknown outcome automatically, reconcile against `getOrderList`, a daily cap and a second approver for large orders (§9.10). The manual-ordering equivalent is a duplicate-number warning on the daily list (REQ-27). | Operations lead + Tech lead | An order in `UNKNOWN_OUTCOME`. A mismatch with Sunsky's order list. A supplier order number recorded twice for the same lines. |
| R-18 | **FX swings** make prices stale | M | M | Daily FX with a 2% buffer. A reprice job. Price guardrails (§12.5). | CA + Tech lead | INR moves more than 2% in a week |
| R-19 | **Regulatory change** (DPDP phases, e-commerce rules, GST rates, BIS lists) | M | M | A quarterly compliance review with the lawyer and the CA. Feature flags for policy switches. | Lawyer + CA | A new notification or a DPDP phase date |
| R-20 | **Repository state.** The uncommitted Vite prototype deletes the committed Next.js app. | H | M | Preserve both on branches and push before any restructuring (§25.7, LUX-012) | Tech lead | Uncommitted work still sitting on `main` |
| R-21 | **Spoofed Sunsky callbacks.** Callbacks are unsigned. | M | M | Treat a callback as a hint only. Confirm with `getOrderDetails` before any state change. A secret path token. An IP allow-list if Sunsky publishes its IPs (§9.9). | Tech lead | A callback with no matching order. A mismatch on confirmation. |
| R-22 | **Search scaling limits** at millions of documents | M | M | Index published products only. The `SearchPort` abstraction. The scale triggers in §23.5. | Tech lead | Search p95 above 100 ms, or RAM above 70% |

**Risks added in v4.0** (each links to the audit finding or question it came from). IDs continue the series and are never reused.

| ID | Risk | L | I | Mitigation | Owner | Early-warning trigger |
|---|---|---|---|---|---|---|
| R-23 | **A live `createOrder` is made by mistake or for a test.** It creates a real, paid order and Sunsky has no cancel API (audit L-01). | L | H | The live path is absent from the Launch build (REQ-28). The connector exists only against WireMock; from Growth it sits behind a flag that is OFF in every environment. No live test unless C-23 says yes and S-17 gives a written method. A static check fails the build if a real endpoint is reachable from tests. | Tech lead + Owner | Any call to the order endpoint outside WireMock in a log |
| R-24 | **The Sunsky secret is still in use after exposure.** It was shared in a chat. | H | H | LUX-010 first: rotation, then secrets only in the backend secret store, gitleaks, full-history scan. | Tech lead | Sunsky has not confirmed revocation by the end of Phase 0 |
| R-25 | **Spring Boot 4.0 and 4.1 lose open-source support** within the first year of life. | M | M | Pin to the current supported line, schedule the minor upgrade as a ticket, and review the support calendar quarterly (`06_EXTERNAL_FACT_VERIFICATION.md` §1). | Tech lead | A vendor end-of-support date within 6 months |
| R-26 | **Search is not good enough, or later becomes a single point of failure.** At Launch search is PostgreSQL full-text (D-07). A separate engine (Meilisearch Community Edition has no replication; high availability needs the Enterprise Edition, not free for production, or another engine) is adopted only if T-08 fails. | M | M | The T-08 benchmark gates the choice. `SearchPort` keeps the engine replaceable (ADR for D-07). A rebuild-from-database runbook with a measured rebuild time. | Tech lead | T-08 p95 above 100 ms at the launch size, a rebuild longer than the agreed recovery time, or an outage |
| R-27 | **Rate-limit behaviour over hours is unknown.** Short tests gave errors after about 10 minutes at 0.6–1 s but none at 1.5 s. | M | H | T-01 soak test before the backfill. The gateway starts at 1.5 s and backs off. Backfill is the lowest lane. | Tech lead | Error rate above 0.5% in the soak test or in production |
| R-28 | **Landed cost is understated** because freight, duty or IGST are wrong, so prices lose money. | M | H | The named pricing fixtures (§12.3), the 500-quote sample (T-11), the broker's duty table (P-06) and the CA's IGST ruling (P-04, P-21). Price guardrails. Both IGST cases are shown. | CA + Tech lead | Margin report below floor; a duty or IGST ruling that differs from the default |
| R-29 | **Honesty claims that Sunsky-sourced goods cannot support** ("genuine", "brand-sealed", "2–4 day delivery", COD for import items) create consumer-protection exposure (audit E-02, P-17). | M | H | A12 rules. Claims apply to own-stock items only. A content check blocks the phrases for import items. | Lawyer + Owner | A banned phrase on an import-item page |
| R-30 | **Compliance classification is wrong or missing** for some of the 3,416 categories. | M | H | Default-deny: anything not clearly `NONE` is blocked (§21 row 25). A qualified person classifies the launch categories (P-18). | Compliance consultant | A published product in an unclassified or `RESTRICTED` category |
| R-31 | **The freshness promise cannot be measured or kept** because the time zone, the publication delay or the late-product behaviour are unknown (audit D-01). | M | M | A defined SLI (§A3, T-18), the overlap re-scan, a mass re-stamp fallback (§9.6). Targets set after the pilot. | Tech lead | SLI not reported daily; unexplained gaps in `reconcile()` |
| R-32 | **A legal or tax item marked [Open] is acted on as if confirmed** (`06_EXTERNAL_FACT_VERIFICATION.md`). | M | M | A written sign-off by the right professional before each affected feature ships. Items carry a verification label. | Owner | A feature ships whose row in the fact register is still OPEN |

**Risks added in v5.0.** IDs continue the series and are never reused. Priority follows §34.1.

| ID | Risk | L | I | Mitigation | Owner | Early-warning trigger |
|---|---|---|---|---|---|---|
| R-33 | **The compliance census shrinks the sellable range.** Many Sunsky categories need BIS, WPC or TEC evidence nobody on the Luxtronics side holds, so the sellable-now catalogue may be far smaller than the 500–3,000 hoped for (D-43). | M | H | The census runs **before** any catalogue size is promised (T-20, LUX-076). Launch categories are chosen from the sellable-now set. A path for manufacturer-registered products is checked with the consultant (P-15, P-25). The minimum viable launch size is set in C-02 up front. | Owner + Compliance consultant | The sellable-now count is below the minimum viable launch size agreed in C-02 |
| R-34 | **The chosen library set does not work together** (Spring Boot 4.2, JobRunr, Spring Modulith, Spring Data JDBC on Java 25) or loses support early. | M | M | A compatibility spike before the skeleton (T-22, LUX-078). The fallback line in D-29 is named in advance. Versions are pinned and reviewed quarterly (R-25). | Tech lead | The spike fails any pair, or a vendor announces end of support within 6 months |
| R-35 | **One person builds, operates and is the only maintainer.** Nobody else can restore, deploy or read the runbooks (extends R-14). | H | H | C-43 names a second technical person (employee, contractor on retainer, or advisor) before G6. Restore drill and one deploy are performed by that person (REQ-37, REQ-44). Runbooks are written for a stranger. | Owner | No named second person by G5; a restore or deploy that only the builder can do |
| R-36 | **No lawful, workable route to fund the Sunsky prepaid balance.** The balance is 0 and topped up manually (F25). Without a route no supplier order can be placed. | M | H | C-38, P-24, S-35 and a real small top-up before launch (LUX-082). If no route exists by G4, fall back to an own-stock-only launch (C-26) and re-plan. | Owner + CA | No CA-approved route by G4; a top-up that fails or is delayed beyond the supplier-order cutoff |
| R-37 | **Chargebacks and fraud on prepaid high-value orders.** | M | M | §19.2a rules, evidence packs (REQ-25), the ceilings and stop criteria in C-41, a contribution floor that already carries a dispute allowance (D-45). | Owner + Operations lead | Chargeback rate above the C-41 ceiling; repeat velocity-rule hits |
| R-38 | **A product-liability claim with no insurance** (batteries and chargers are the main exposure). | L | H | §21.4: broker quote and a bind-or-decline decision in writing (C-39, P-26). The compliance gate blocks unclassified categories. Battery and charger categories are launched last. | Owner + Lawyer | No policy bound and no written Owner exception by G6 |
| R-39 | **Request-quote-pay converts poorly.** Shoppers abandon between request, quote and payment, and conversion is unmeasured (D-39). | H | M | Auto-quote inside ±3% so most quotes arrive in minutes; a 24 h quote with a visible expiry; the funnel report (§29.2); instant checkout for import lines is a Growth option if T-01 allows (LUX-085). | Owner + Tech lead | Quote-to-paid conversion below the target recorded at G4 (C-37), or median time-to-quote above 1 hour |
| R-40 | **A single-AZ database outage** lasts hours. Recovery is a restore, target 4 h and at most 5 minutes of data loss (D-46). | M | M | PITR and a timed restore drill (REQ-37), a status page, an Owner-accepted 99.5% Launch SLO (C-42), Multi-AZ at Growth entry (LUX-091). | Tech lead | An outage above 1 hour, or SLO below 99.5% in a month |


### 34.3 The six to watch first

1. **R-24 the exposed secret.** Nothing else can start safely until it is rotated.
2. **R-01 images.** It decides how fast the catalogue can grow.
3. **R-06 compliance** (with R-30). It decides which categories exist at all.
4. **R-02 VIP lapse.** Losing API access stops the catalogue.
5. **R-17 and R-23 `createOrder`.** One mistake costs real money, and no cancel exists. At Launch the live call is not built.
6. **R-36 the supplier funding route** and **R-33 the compliance census.** Without a lawful way to pay the supplier, or enough sellable products, there is nothing to launch.

R-14 (key person) stays High and is reviewed every month.

### 34.4 How the register is used

- **Every two weeks**, at the demo: the owners report on Critical and High risks. Any trigger that fired is noted in the status note.
- **Every month**, a full review: scores are adjusted, new risks are added, and closed risks are moved to a "Closed" list with the date and the reason.
- **A fired trigger becomes a ticket** with an owner and a due date. A Critical risk that fires goes to the Owner the same day.
- **New risks** come from incidents, Sunsky answers, compliance advice and load tests. Each gets the next free ID; IDs are never reused.

---

## 35. Open questions

> 💡 **In plain words:** These are the questions this plan cannot answer by itself. They are grouped by who must answer:
> - the client (§35.1);
> - Sunsky (§35.2);
> - the professionals: CA, customs broker, lawyer and consultants (§35.3).
>
> Each question has a **default**, so work can continue while we wait. A default is only a proposal: when the answer arrives, the plan is updated. A question still open at its gate moves the dates (§31.3).
>
> **The master registers** (`docs/v5/02_CLIENT_DECISION_REGISTER.md` for the client questions, `docs/v5/03_SUNSKY_VERIFICATION_REGISTER.md` for the Sunsky, professional and measurement items; 139 items in all: 44 client, 36 Sunsky, 26 professional, 24 measurements, 9 external facts) are the single list. This section repeats each question with its reason. A gate (G0 to G7) says when the answer is needed (§A11). Priority P0 means work cannot start without it, P1 means it must be answered before the gate, P2 means it can wait.

### 35.1 Questions for the client

Answered at the Phase 0 workshop (LUX-013) unless the gate says otherwise. A P0 question blocks the build.

| ID | Question | Why it matters | Default until answered | Gate (priority) | Owner | Blocks |
|---|---|---|---|---|---|---|
| C-01 | **Fulfilment model.** Hybrid, stocked plus import-on-order (D-15)? How many SKUs are stocked at launch? | Drives inventory, COD, delivery promises and cash needs | Hybrid. Stock the top 200–500 SKUs. Everything else is import-on-order. | G0 (P0) | Owner | LUX-013, LUX-051 |
| C-02 | **Launch categories and size.** Which store categories, and how many products (500–3,000)? | Sets the mapping work, the curation effort, the image budget and compliance scope. The earlier 25,000–50,000 figure is withdrawn (D-43). | Categories with compliance class `NONE` that fit the brand, chosen with the catalogue specialist **after** the census (T-20) and curation timing (T-21). Size = what the census and the measured minutes per product support, within 500–3,000. | G0 (P0) | Owner + Catalogue specialist | LUX-027, LUX-035 (needs T-20, T-21) |
| C-03 | **Margin floors and price ceilings** per category | Decides which products publish and at what price | The placeholder profiles in §12 | G3 (P1) | Owner + CA | LUX-033 |
| C-04 | **Cash on delivery (Growth).** Offer it after launch? Value range? COD fee? | RTO losses and conversion. COD is not a launch requirement (D-38). | Not offered at Launch. When asked for at G7: stocked orders only, ₹299–₹10,000, no COD fee (§13.8) | G7 (P2) | Owner | LUX-087 (Growth) |
| C-05 | **Returns policy.** Window, condition, who pays return freight? Are import-on-order items returnable? | Customer trust, cost and the legal wording | The §13.7 proposal | G4 (P1) | Owner + Lawyer | LUX-055, LUX-063 |
| C-06 | **Shipping fees.** Is there free shipping, and above what amount? | Price display, cart messaging and margin | Free shipping above ₹999 (§12.1) | G3 (P1) | Owner | LUX-033, LUX-044 |
| C-07 | **Brands.** Will Luxtronics sell branded goods? With which authorisations? | Trademark risk (R-11) and the publish rules | No branded goods. `withLogo` items excluded. | G1 (P1) | Owner + Lawyer | LUX-035 |
| C-08 | **Stock budget and warehouse.** How much stock? Where is it kept: own space or a 3PL? | Inventory module, GST place of business, returns address | A small storeroom at the registered Noida address | G0 (P0) | Owner | LUX-051, LUX-053 |
| C-09 | **Budget and target launch date** | Team option and phase plan (§31.1, §33) | Launch effort is 192–326 person-days (midpoint about 259) (§32.3a): about 14–24 weeks with a team of 3–4, or 38–65 weeks for one full-time developer | G0 (P0) | Owner | LUX-013, §33.1 |
| C-10 | **Currency switcher.** The older app had one, the current demo does not. Add a display-only switcher, or stay INR only? | Misleading-price risk, since payment is INR only | INR only, no switcher (§14.6) | G4 (P2) | Owner | LUX-021 |
| C-11 | **`leadTimeLevel=1` items.** Accept excluding them until Sunsky explains? | Catalogue size versus failed orders | Excluded (§7.2) | G1 (P1) | Owner | LUX-035 |
| C-12 | **Prepaid incentive and COD refunds.** Which incentive? How are COD orders refunded? | Checkout copy and the refund flow | Free shipping on prepaid orders. COD refunds to a verified UPI ID or bank account (§19.3). | G4 (P2) | Owner | LUX-047 (prepaid incentive) |
| C-13 | **Tools.** Tally Prime or Zoho Books? Freshdesk or Zoho Desk? | Integrations and exports | Whatever the CA uses. If no preference, Zoho Books and Zoho Desk for their APIs. | G4 (P2) | Owner + CA | LUX-048, LUX-057 |
| C-14 | **Marketplaces.** Sell on Amazon, Flipkart or ONDC too? | Feed and order integrations | Not before G7 (Growth, LUX-071) | G7 (P2) | Owner | LUX-071 (Growth) |
| C-15 | **Named officers.** Who is the Grievance Officer, the DPDP contact and the CERT-In point of contact? | Required by law before launch (§21 rows 9, 14, 15) | None: this blocks launch | G6 (P1) | Owner | LUX-063, G6 |
| C-16 | **Google Merchant availability** for import-on-order items: `InStock` with honest long `shippingDetails`, or `BackOrder` with an availability date? | Feed approval and honest listings (§17.2, §17.7) | `BackOrder` with the ETA as the availability date, until checked against Google's current Merchant policy | G3 (P2) | Owner | LUX-088 (Growth) |
| C-17 | **AI enrichment (Growth, LUX-083).** Approve the 200-product evaluation, then about US$24 for 3,000 or US$200 for 25,000 products? | Content quality and SEO (§28). Not a launch requirement. | Not built at Launch. Evaluation only when it is started. Model: Claude Opus 5.5. A cheaper model only on the client's explicit decision. | G7 (P2) | Owner | LUX-083 (Growth) |
| C-18 | **Business identity.** Legal entity name, GSTIN, IEC status, invoice address, bank account, brand rules (logo, tone) | Invoices, imports and payments | None: this blocks Phase 4 | G0 (P0) | Owner | LUX-015, LUX-048 |
| C-19 | **The current site.** Access to hosting, analytics and Search Console for luxtronics.in | The SEO migration (§17.5) | Migrate from a crawl of the public site only | G6 (P1) | Owner | LUX-064 |
| C-20 | **Languages.** When is Hindi wanted? | Content and translation cost | English at launch. Hindi decided from data after G7 (LUX-073). | G7 (P2) | Owner | LUX-073 (Growth) |
| C-21 | **Object storage.** Cloudflare R2 or Amazon S3 for images and private documents, or a split (§6.4)? | Monthly cost, one bill versus two vendors, and where records live | R2 for images, as in D-08. Private documents also in a versioned S3 bucket. Revisit after the C-09 budget answer. | G1 (P1) | Owner + Tech lead | LUX-016, LUX-036 |
| C-22 | **Look and brand.** Keep the demo's light, violet and lime look, or return to the older Dark Luxury look and circuit emblem, or offer both with a theme toggle? | The design tokens, the logo and the QA scope | The demo's look, light only (§14.3) | G1 (P1) | Owner | LUX-021, LUX-038 |
| C-23 | May any live `createOrder` call be made at all? (Launch: no. This question gates only Growth's LUX-084.) If yes: written Sunsky agreement, one low-value item, who approves, and what is the maximum financial loss accepted? If no: accept WireMock-only until Sunsky supplies a sandbox or a documented test method. | Sunsky has no cancel API and `createOrder` has never been tested, so one live call is a real purchase (audit L-01) | No live call. WireMock only. | G0 (P0) to confirm no live call at Launch; again before LUX-084 (Growth) | Owner | LUX-052 (Launch: no live call), LUX-084 (Growth) |
| C-24 | Positioning. Is Luxtronics a premium "Electronics Edit" (rugged phones, ₹24,999–₹54,999), a broad accessories store, or both with separate ranges? What is the minimum selling price per product? | Decides price floors and which catalogue is worth building; the existing site sells ₹24,999–₹54,999 rugged phones | Both, with the premium range first; no product below a price floor set after F-01 | G0 (P0) | Owner | LUX-027, LUX-033 |
| C-25 | Existing-site promises. For each of: "genuine manufacturer stock", Pan-India COD, 2–4 day delivery, free shipping over ₹999, 7-day replacement with free reverse pickup, "zero deduction" returns: which products and which fulfilment model do they apply to? | The existing site makes promises that only own stock can keep (audit E-02) | Apply only to own-stock items. Remove from import-on-order pages. | G0 (P0) | Owner + Lawyer | LUX-039, LUX-063 |
| C-26 | Minimum launch scope. Launch with own stock only, or with import-by-request included (D-39)? | Own-stock launch removes the importer, customs, funding-route and long-ETA risks from day one | Launch includes import by request. **Fallback:** own stock only, if C-37 or C-38 is still open at G4 | G0 (P1) | Owner | LUX-013 (fallback scope) |
| C-27 | Working capital. How much cash may be committed to: the Sunsky prepaid balance, stocked inventory, customs duty and IGST in transit? | Cash is committed to Sunsky balance, stock, and duty and IGST in transit before any sale | None approved | G0 (P0) | Owner + CA | LUX-082, G5 |
| C-28 | Keeping API access. Who buys from Sunsky to keep at least US$2,000 per rolling 180 days, and how? Is losing API access acceptable? | Losing API access stops the catalogue (R-02) | Purchases planned by the owner; alert at 20% headroom | G1 (P1) | Owner + Operations lead | LUX-028, LUX-072 |
| C-29 | Operations team. Who receives, inspects, labels, packs and ships? Hours? How many people? | Receiving, labelling, packing and shipping have to be done by named people (§A10) | One owner-led team at the Noida address | G0 (P1) | Owner | LUX-053, LUX-065 |
| C-30 | Customer support. Channels, hours and reply targets (email, phone, WhatsApp, helpdesk). | Sets the helpdesk, hours and reply targets | WhatsApp + email, business hours | G4 (P2) | Owner | LUX-057 |
| C-31 | Honest delivery ranges. Approve ETA ranges per fulfilment type, using the formula's real range (12–27 days) rather than the quoted "10–20". | The quoted "10–20 days" is shorter than the formula allows; honest ranges are a legal and brand matter | Show the formula's range, no single date | G3 (P1) | Owner | LUX-045 |
| C-32 | Checkout when Sunsky cannot be reached. Block import-line checkout (Part 2 §A6), or let it proceed with later verification (§13.2)? | Decides whether a customer can pay when Sunsky cannot be reached (§A6, §13.2) | Block. Follow §A6 | G4 (P1) | Owner | LUX-077 |
| C-33 | Dropship scope. Is direct supplier-to-customer shipping ever in scope (it changes privacy, customs and brand)? | Direct shipping changes privacy, customs and brand | Not in scope | G7 (P2) | Owner | none (out of scope) |
| C-34 | Development budget and team. Ceiling in rupees, who builds, and what rate applies? Is a team of 3–4 available, or one developer with AI help? | No rate is assumed, so the build cost cannot be stated without it (§33.1) | Both options priced as ranges | G0 (P0) | Owner | LUX-013, §33.1 |
| C-35 | Frontend baseline. Keep the uncommitted Vite prototype, or restore the committed Next.js app, or start fresh? Back up the prototype first. | The uncommitted Vite prototype deletes the committed Next.js app (R-20) | Decide by the repository audit and one ADR | G0 (P0) | Owner + Tech lead | LUX-012 |
| C-36 | Document method. Approve making Part 2 the single authoritative plan, Part 1 referring to it by stable IDs, and a numbering map from old to new sections. | One authoritative plan prevents the two documents drifting (§A0.2) | Approved by proceeding | G0 (P1) | Owner | §A0.2 |
| C-37 | **Import checkout flow.** For import items: request, then a fresh quote, then pay (D-39), or instant checkout with a live quote? What quote validity (default about 24 h) and auto-send tolerance (±3%)? | Sets LUX-077 versus LUX-085, the conversion risk (R-39) and the legal wording of a price that can change | Request, then fresh quote, then pay. Quote valid about 24 h. Auto-send within ±3% of the quote, above the contribution floor and the minimum basket; otherwise staff review. Mixed carts split. | G4 (P0) | Owner + Operations lead | LUX-077, G4 |
| C-38 | **Funding the Sunsky balance.** How will the prepaid balance be topped up from India, by whom, and how often? (The balance is 0; top-up is manual, F25.) | Without a lawful, workable route no supplier order can be placed (R-36) | No route assumed. Launch does not open until one is approved by the CA (P-24) and a small top-up succeeds (LUX-082). Fallback: own-stock-only launch (C-26). | G4 (P0) | Owner + CA | LUX-082, §19.2b |
| C-39 | **Product liability insurance.** Buy cover before launch, accept the risk in writing, or restrict launch categories to lower-risk ones? | Batteries and chargers are the main claim exposure (R-38) | Obtain a broker quote (P-26). Launch without cover only by a written Owner exception. | G6 (P1) | Owner | LUX-063, G6 |
| C-40 | **Second supplier.** Is any second source (own import, another wholesaler) wanted to reduce Sunsky dependence? | Sunsky is a single point of failure for import items (R-02, R-05) | None. Sunsky only; the risk is accepted. | G7 (P2) | Owner | none until G7 |
| C-41 | **Stop criteria, fraud rules and chargeback ceilings.** When does the Owner pause sales or a category (for example contribution below the floor, chargebacks above a ceiling, return rate above the allowance)? Which §19.2a fraud rules are approved? | Turns the Growth entry gate (§A13) and the risk register into a decision, not a feeling | The proposals in §19.2a and §A13, labelled Proposal until the Owner sets the numbers. No sales expansion without them. | G4 (P1) | Owner | LUX-079, G7 |
| C-42 | **Database availability.** Accept a single-AZ database with point-in-time recovery and a 99.5% Launch SLO, or pay for Multi-AZ from day one? | Cost versus an outage of a few hours (R-40, D-46) | Single-AZ with PITR and a timed restore. Multi-AZ at Growth entry. | G0 (P1) | Owner | LUX-016, LUX-091 |
| C-43 | **Backend language and maintainer.** Confirm Java 25 and Spring Boot 4.2 (D-29) is acceptable to whoever will maintain it, and name that person or firm (R-35). | A stack nobody else can maintain is a business risk, not a technical one | Java and Spring as in D-29, pending the T-22 spike. A second technical person must be named before G6. | G0 (P0) | Owner | LUX-017, G6 |
| C-44 | **Pricing guard data.** The contribution floor per order, the minimum basket, and the return and defect allowance (D-45): what values, from which evidence? | The pricing engine cannot publish an import price without an allowance value (§12.5, REQ-14, REQ-15) | Placeholder profiles in §12.5, labelled Assumption. The allowance is corrected after the landed-cost consignments (T-23, LUX-080). | G3 (P0) | Owner + CA + Operations lead | LUX-033, LUX-077 |

### 35.2 Questions for Sunsky

- **How to send them.** One email from the client's account to the Sunsky sales manager (LUX-011). **Owner of every Sunsky question:** the Tech lead drafts and tracks it, the Owner sends it; the Sunsky account manager answers. Each row's last column says what it blocks.
- **Where answers go.** Written answers are filed in `docs/sunsky/answers.md`. Each answer updates the plan.
- **Where they come from.** S-01 to S-25 contain the audit's 16 questions (audit §24), plus 9 raised by the first plan. S-26 to S-33 are new in v4.0, from the forensic audit. S-34, S-35 and S-36 are new in v5.0.
- **Gates.** For manual Launch operations: S-01, S-03, S-13, S-14 and S-15 at G1; S-35 at G4; S-36, S-18, S-30 and S-31 at G5 (§A10); S-05 at G1. S-17, S-19, S-20, S-21, S-22, S-27 and S-28 are needed only for Growth's `createOrder` (LUX-084) and are not Launch gates. The register lists every gate.

| ID | Question | Why we ask | Blocks |
|---|---|---|---|
| **Access and limits** | | | |
| S-01 | What request rate and concurrency are allowed per key? Is the empty-message error the throttling response? | Gateway budget (§9.3) | LUX-019 |
| S-02 | Can we have a second key for staging? | Staging must never use the production key (§22.1) | LUX-016 |
| S-03 | How do we rotate a key, and how do you confirm the old one is revoked? | The secret shared in chat must be replaced (LUX-010) | LUX-010 |
| S-04 | Can our key be restricted to our server IP addresses? | Defence in depth (§20.4) | LUX-059 |
| S-05 | Is API access revoked if 180-day purchases fall below US$2,000? Is there a grace period? | R-02. Default: assume no grace period. Gate G1, priority P1 (before LUX-028 builds the VIP spend alert). | LUX-028 |
| **Catalogue and sync** | | | |
| S-06 | Which time zone are `gmtModified`, `gmtCreated` and the other timestamps in? | Cursor correctness (`SUNSKY_TIMEZONE`) | LUX-025 |
| S-07 | Is `gmtModifiedStart` inclusive or exclusive, and to what precision? | Avoids missing or repeating changes at the cursor edge | LUX-025 |
| S-08 | Please confirm the ~1,000,000-result window and the recommended way to do a full sync | Backfill design (§9.5) | LUX-024 |
| S-09 | Does a level-2 `categoryId` return products of its child categories too? | Partitioning the backfill | LUX-024 |
| S-10 | Why do the top-level category totals exceed the global valid total by 988? Can a product sit in more than one category? | `supplier.product_category` (F32) | LUX-026 |
| S-11 | When are product changes published? Can a change appear with a `gmtModified` older than changes already visible? How far back should we re-scan? | The overlap re-scan window (§9.6) | LUX-025 |
| S-12 | What do `goodsType`, `packType`, `packInclude` and `leadTime` mean? Is `keyword` an officially supported search parameter? | Field mapping (Appendix A) and admin search | LUX-031 |
| **Images and content** | | | |
| S-13 | Do `getImages` downloads count against the non-watermark allowance (VIP: 1,000 products a month)? What is the allowance for API use? May we hotlink `img.diylooks.com` instead? | **The image blocker** (R-01, §16.3) | Stage A size, Stage B |
| S-14 | May we store, resize and show your images and texts on our site, in Google Shopping and on social media? Please confirm in writing. | Content rights (§21 row 18) | Stage A launch |
| **Prices and stock** | | | |
| S-15 | Is there any way to get stock quantities? What does `leadTimeLevel=1` with no `leadTime` text mean for a valid product: orderable or not? | Availability policy (§13.2) | LUX-045 |
| S-16 | How is our account discount calculated? Can it be fetched in bulk instead of per quote? | Pricing accuracy (§12.1) | LUX-033 |
| **Orders and callbacks** | | | |
| S-17 | **Growth only.** What is the approved way to test `createOrder`? Is there a sandbox, or can a test order be cancelled free of charge? | We never test it against live ordering (D-16). Not a Launch gate: Launch orders are placed by hand (D-40). | LUX-084 |
| S-18 | How do we cancel or change an order, request a return, and receive refunds or credit? By API or only through you? Does the same procedure apply to orders placed on the website? | Cancellations and returns (§13.7). **Needed at Launch** (G5); also a precondition for any live `createOrder` (Growth). | LUX-055 |
| S-19 | **Growth only.** Can we pass our own order reference (for example `siteNumber`) in `createOrder`, and will a repeated reference be rejected? | Protection against duplicate purchases through the API (R-17). At Launch the duplicate guard is the console's own check (REQ-27). | LUX-084 |
| S-20 | **Growth only.** With `shipment=drop`, are invoices and price tags left out of the parcel? Can the packing slip carry our brand? | Direct-to-customer parcels. Launch ships to the Noida warehouse for receiving and QC; this reopens at Launch only if the Owner chooses direct-to-customer parcels. | LUX-084 |
| S-21 | **Growth only.** Please register our callback URL. Are callback payloads signed or verifiable? | R-21. At Launch order status is read by polling (J12). | LUX-084 |
| S-22 | **Growth only.** From which IP addresses are callbacks sent? | Allow-listing the callback endpoint | LUX-084 |
| S-23 | For India: how are duties and taxes (`taxAmount`) handled, and which shipping ways are DDP and which DDU? | Landed cost and customs (§12, §21 row 4) | LUX-033 |
| **Compliance** | | | |
| S-24 | Which products need a resale licence (`withLogo`, branded accessories)? Are there restrictions for India? | Trademark risk (R-11) | LUX-035 |
| S-25 | Can you provide, per product: BIS R-numbers, WPC ETA, test reports, battery MSDS and UN38.3 reports, and certificates of origin? | The compliance gate (§21.3) | LUX-034 |
| **Added in v4.0** | | | |
| S-26 | Consolidated freight. Is `getPricesAndFreights` freight calculated on total basket weight? What are the minimum charges for a multi-line order to India, and do rates drop at order weight bands? | Default if unanswered: Quote per basket in the pilot (see T-10). Gate G3, priority P0. | G3 |
| S-27 | **Growth only.** Quote validity. How long does a quoted price hold before `createOrder`? Does `createOrder` re-price? | Default if unanswered: Re-quote immediately before submit; 3% tolerance. Gate G7 (before LUX-084 starts), priority P1. At Launch the console re-checks each line against its quote before the person orders (REQ-27). | LUX-084 |
| S-28 | **Growth only.** Order creation behaviour. What does `createOrder` return for an out-of-stock, level-1 or below-MOQ line? Are partial orders possible? | Default if unanswered: Unknown; WireMock stubs mark this `[Documented]`. Gate G7 (before LUX-084 starts), priority P0 for LUX-084, not a Launch gate. | LUX-084 |
| S-29 | Status 4. What is "Hidden (too old)": when is it assigned, can it reverse, and why do zero products carry it? | Default if unanswered: Quarantine unknown statuses. Gate G1, priority P2. | G1 |
| S-30 | Declared values. Can the commercial invoice value and HS codes be set or checked per order for India customs (on the website as well as by API)? | Default if unanswered: Not assumed. Needed at Launch. Gate G5, priority P1. | G5 |
| S-31 | Wholesale damage and shortage claims. Window, evidence and remedy (credit, re-send, refund) for goods that arrive damaged, short or not as described. | Default if unanswered: Claims raised through the sales manager. Gate G5, priority P1. | G5 |
| S-32 | Older timestamps. Do `status=2` and `status=3` products carry `gmtModified` values older than 10/14/2026? | Default if unanswered: Test it (T-04). Gate G1, priority P2. | G1 |
| S-33 | Hidden fields. Please confirm whether the account-discounted price can ever differ per quantity tier, and whether `priceList` tiers are before or after the account discount. | Default if unanswered: Treat `priceList` as list price. Gate G3, priority P2. | G3 |
| **Added in v5.0** | | | |
| S-34 | Does a change of **price or availability** bump `gmtModified`, or only changes to product content? | Default if unanswered: assume it does **not**. The delta sync cannot be trusted for price freshness, so every quote and every supplier order is re-priced live (§9.6, LUX-077). Gate G1, priority P0. | LUX-025, LUX-077 |
| S-35 | Which channels can fund the prepaid balance from India (bank wire, card, a payment service), with what documents, limits, fees and settlement time? Is a balance ever credited late or reversed? | Default if unanswered: no route assumed. Gate G4, priority P0. | LUX-082 |
| S-36 | **Can the Luxtronics account place wholesale orders on Sunsky's website** (F30 says the site blocks automation, so this means a person using a browser), paying from the same prepaid balance at the same account price? Do website orders appear in `getOrderList`, and do they count toward the VIP threshold? | Default if unanswered: **Assumption**, not Confirmed. The plan assumes yes and tests it with the first small manual order at G5. If the answer is no, D-40 reopens and the Launch ordering path changes (C-23 and C-37 are reopened with it). Gate G5, priority P0. | LUX-052, D-40 |

### 35.3 Questions for the professionals

**Owner of every professional question:** the Owner engages the professional, and the ticket named in the last column tracks the answer. "For" says who answers.

| ID | For | Question | Feeds |
|---|---|---|---|
| P-01 | CA | Confirm in writing the HSN codes and GST rates for the launch categories | §19.5, LUX-014 |
| P-02 | CA | Approve the invoice and credit-note formats and numbering series. When do e-invoicing (₹5 crore turnover) and e-way bills (stock moves above ₹50,000) start to apply to us? | §19.6, LUX-048 |
| P-03 | CA | As an inventory seller of our own goods, are we outside GST TCS (section 52) and income-tax TDS (section 194-O)? We believe so. | §19.5, gate G4, priority P1 |
| P-04 | CA | How do we book import costs, IGST on imports, the Sunsky prepaid balance and bills? Which documents does the bank need when we pay Sunsky? | §19.9, gate G4, priority P1 |
| P-05 | Customs broker | For import-on-order items: courier or air cargo? Who is the importer of record? May parcels go from China straight to customers with Luxtronics as importer, or must they come to our address first? | §13.1, §13.4 |
| P-06 | Customs broker | What are the duty rates (BCD, SWS, IGST) per HSN code for the launch categories? Do any anti-dumping or safeguard duties apply to Chinese-origin goods in them? | §12.2, R-07, gate G3, priority P0 |
| P-07 | Customs broker | What do customs check at the border (BIS, WPC ETA, labels)? When must the importer details be on the package? | §21 rows 4–8, gate G3, priority P1 |
| P-08 | Lawyer | For import-on-order items, the month and year of import is unknown until the item is imported. What do we show on the product page before that? | §14.2, §21 row 8, gate G2, priority P1 |
| P-09 | Lawyer | Draft and approve the policy pack: terms, privacy notice, cookie notice, shipping, returns, refunds and cancellation, warranty, grievance redressal, and the import-on-order disclosure. | §21 row 22, LUX-063 |
| P-10 | Lawyer | DPDP: notice and consent texts, retention periods, breach notification, children's data, and contracts with processors (Razorpay, Shiprocket, MSG91, the WhatsApp provider, SES; the Claude API receives product content only). | §20.5, gate G4, priority P1 |
| P-11 | Lawyer | How may we use device brand names in titles ("for iPhone 15")? Approve our takedown procedure. | §21 row 17, R-11, gate G2, priority P1 |
| P-12 | Lawyer | What must Sunsky's written permission for images and texts say to cover our site, Google Shopping and social media? | §21 row 18, S-14, gate G2, priority P0 |
| P-13 | Lawyer | Do our checkout choices (prepaid incentive, COD terms, ETA labels, cancellation terms) meet the E-Commerce Rules and the CCPA dark patterns guidelines? | §21 rows 9–10, gate G4, priority P1 |
| P-14 | EPR consultant | Which EPR registrations (e-waste, battery, plastic packaging) do we need as an importer? By when? What are the yearly targets and the certificate costs? | §21 rows 11–13, §33.4, gate G5, priority P1 |
| P-15 | Compliance consultant | For each launch category: is it under BIS CRS, WPC ETA or TEC MTCTE? May we sell a product registered by its manufacturer, and how do we verify that the registration covers the exact brand and model? | §21 rows 5–7, LUX-034 |
| P-16 | Compliance consultant | If we later sell products under our own brand: what is the registration path, how long does it take and what does it cost? | §11.7, LUX-072 |
| P-17 | Lawyer | Can the storefront and marketplace copy say "genuine", "brand-sealed" or "genuine manufacturer stock" for goods sourced from Sunsky? What proof is needed? Default: Do not use those phrases for import items. | Gate G3, priority P0 |
| P-18 | Compliance consultant | Classification process. Who classifies Sunsky's 3,416 categories into the compliance classes, with what evidence? Review the first 60 launch categories. Default: Default-deny: anything not clearly `NONE` is blocked. | Gate G3, priority P0 |
| P-19 | Lawyer | Refund timing wording: is "refund initiated within 24 h, credited in 5–7 working days" sufficient for supplier non-delivery? Default: Use that wording. | Gate G4, priority P1 |
| P-20 | Lawyer | If dropship were ever added, is the Sunsky parcel flow a cross-border transfer needing a processor agreement? Default: Not in scope. | Gate G7, priority P2 |
| P-21 | CA | Valuation, declared value and price-point strategy for low-value imports: any risk from invoices that differ from the selling price? Default: None assumed. | Gate G3, priority P1 |
| P-22 | Lawyer | Is the "Luxtronics" mark clear in classes 9 and 35, and what does a conflict search show? Default: Search before filing. | Gate G1, priority P1 |
| P-23 | Compliance consultant | Sampling plan: how many items per supplier batch must be checked before sale (labels, certificates, battery warnings)? Default: 100% of the first batches. | Gate G5, priority P2 |
| P-24 | CA + authorised-dealer bank | Which lawful route and documents allow Luxtronics to pay Sunsky's prepaid balance from India (remittance route, purpose, limits, fees, evidence the bank wants)? Default: no route assumed; launch does not open without one. | §19.2b, §21.5, C-38, LUX-082, gate G4, priority P0 |
| P-25 | Compliance consultant | Validate the census (T-20): sample size, the provisional rule set, and a signed class list for the launch categories. Default: 200-SKU sample. | §21.6, LUX-076, gate G0, priority P0 |
| P-26 | Insurance broker | Is product liability cover available for imported consumer electronics sold online, with what exclusions (batteries), premium and conditions? Default: no cover assumed. | §21.4, C-39, gate G6, priority P1 |

### 35.4 How answers are recorded

- **Client decisions** go into the decisions-needed list (§31.3). Each answer is signed off by the Owner and dated. Decisions that shape the architecture also get an ADR in `docs/architecture/adr/` (one per row of §5; the register is `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`). **No decision in this plan is Owner-approved yet**; each moves from Proposal to Decision when the Owner signs it.
- **Sunsky answers** go into `docs/sunsky/answers.md`, quoted word for word, with the date and the sender.
- **Professional advice** goes into `docs/compliance/` as the signed advice or a dated summary of it.
- **The plan is updated** wherever an answer changes it. The version line at the top is bumped, and each changed statement moves from [Open] or [Assumption] to [Confirmed] or [Decision].
- **Unanswered questions** stay on the weekly status note with their deadline until they are closed.

### 35.5 Measurements and spikes (T-01 to T-24)

These are questions that only a measurement can answer. They use read-only Sunsky calls, a local replay, or the pilot. **None of them calls `createOrder`.** T-23 involves real consignments, placed by a person on Sunsky's website with the Owner's recorded approval, never through the order API. The method column states what is done. Results go into `docs/sunsky/` or an ADR.

| ID | Question | Method | Pass criterion | Gate (priority) | Owner |
|---|---|---|---|---|---|
| T-01 | What sustained request rate is safe? | Soak test: one call per 1.5 s for at least 6 hours, then trial 1.2 s and 2.0 s; log empty-message errors by minute | Error rate below 0.5% over 6 h; document any window | G1 (P0) | Tech lead |
| T-02 | Is `gmtModifiedStart` inclusive? | Probe a known timestamp and compare adjacent pages | Result recorded with the fixture | G1 (P1) | Tech lead |
| T-03 | Does a level-2 `categoryId` include its children? | Compare counts of a level-2 category with the sum of its children | Equal or documented difference | G1 (P1) | Tech lead |
| T-04 | Do `status=2` and `status=3` products carry older timestamps than 10/14/2026? | Walk a sample partition from 01/01/2000 | Earliest stamp per status recorded | G1 (P1) | Tech lead |
| T-05 | What is the latency from the production region? | Repeat the audit's latency set from AWS Mumbai | p50 and p95 recorded | G1 (P2) | Tech lead |
| T-06 | Do variant groups contain unrelated items? | Review 200 random groups | Under 2% defects, else add a split rule | G1 (P1) | Catalogue specialist |
| T-07 | Can a product appear in more than one category? | Search for repeated `itemNo` across the 20 top-level categories (sample) | Rule decided | G1 (P2) | Tech lead |
| T-08 | Which search engine fits? | Benchmark PostgreSQL full-text and Meilisearch on 10k, 100k and 1M documents (latency, RAM, rebuild time) | p95 ≤ 100 ms at the stage's size | G2 (P1) | Tech lead |
| T-09 | Does the lean database cope with the nightly burst? | Replay a recorded burst of about 50,000 changes against the lean instance | No lag above the agreed limit | G1 (P1) | Tech lead |
| T-10 | What does freight really cost per basket? | Read-only `getPricesAndFreights` quotes for baskets of 1, 3, 10 and 30 items across weight bands | A freight-per-kg table by basket size | G3 (P0) | Tech lead |
| T-11 | What is the real account discount? | At least 500 quotes across categories and price bands | Median and spread per category | G3 (P1) | Tech lead + CA |
| T-12 | What is the real state of the repository? | Audit `frontend/` (committed vs working tree) and the Vite prototype; list what each contains | ADR written | G0 (P0) | Tech lead |
| T-13 | How fast can a bulk rule change be applied? | Apply a 20,000-SKU change in staging, measure search lag | Documented throughput and exception rule | G2 (P2) | Tech lead |
| T-14 | Does the delta job survive a mass re-stamp? | WireMock replay of 2M changes | Falls back to partitioned re-walk without loss | G1 (P1) | Tech lead |
| T-15 | Do the sync, image and sampler jobs fit in 24 hours? | Simulate the lane schedule with measured rates | A daily time budget table | G1 (P1) | Tech lead |
| T-16 | Is Sunsky's `hsCode` a useful hint for the duty table? | Compare 50 category hs codes with the broker's list | Hit rate recorded | G3 (P2) | Tech lead + Customs broker |
| T-17 | How many image ZIPs does a PDP really need? | Review whether the lead variant's images plus shared `_B` group images are enough | Quota need per group decided | G2 (P0) | Tech lead |
| T-18 | What exactly is the freshness measure? | Define the SLI (for example: time from `gmtModified` to live, excluding Sunsky's publication delay) and the pilot baseline | SLI written; targets set after the pilot | G1 (P1) | Tech lead |
| T-19 | Is the current `getHotItems` list useful as a seed? | Compare the India list to category counts and compliance classes | Share usable for Stage A | G2 (P2) | Catalogue specialist |
| T-20 | How much of the catalogue may lawfully be sold? | Compliance census (§21.6, LUX-076): provisional class per category by written rules, counts per class, price band and `leadTimeLevel`; the consultant validates a sample (P-25) | Report exists; launch categories have signed classes; launch size derived from it | G0 (P0) | Catalogue specialist + Compliance consultant |
| T-21 | How many minutes does it take to curate one product? | The catalogue specialist curates 50 products end to end (mapping, title, images, compatibility, publish) and records minutes (LUX-081) | Median and spread recorded; launch size = weeks available ÷ minutes, within 500–3,000 | G0 (P0) | Catalogue specialist |
| T-22 | Do Spring Boot 4.2, JobRunr, Spring Modulith and Spring Data JDBC work together on Java 25? | A throw-away app with one scheduled job, one event across two modules and one repository, built and run in CI (LUX-078) | Builds and runs, or the D-29 fallback is chosen and recorded | G0 (P0) | Tech lead |
| T-23 | Is the modelled landed cost right? | At least 2 small real consignments through the planned route (LUX-080); compare modelled and actual freight, duty, IGST, broker fee and time | Gap within 10% per line, or the allowance profile (D-45) and ETA rules are corrected | G3–G5 (P0) | Operations lead + Customs broker |
| T-24 | Is a custom build cheaper than Shopify or Medusa for the Launch scope? | Desk costing: list each Launch REQ row (§24.6), mark what the alternative covers natively, price the gaps in person-days using the §32.3a bands, and add 3-year run cost | A written comparison. If the alternative covers every critical REQ row at lower total cost and the Owner prefers it, D-01 is reopened | G0 (P1) | Tech lead + Owner |

### 35.6 External facts to verify (X-01 to X-09)

Phase 5 of the upgrade checked each of these (`06_EXTERNAL_FACT_VERIFICATION.md`). A label of **P** means a primary source, **S** a secondary source only, and **OPEN** unresolved. An OPEN or S item needs the professional named in §35.3 before the feature that depends on it ships (R-32).

| ID | Topic | Where to check | Priority |
|---|---|---|---|
| X-01 | Java, Spring Boot, Spring Modulith, PostgreSQL, Next.js, React, Valkey, Meilisearch: GA status, support end dates | Vendor release and support pages | P0 |
| X-02 | Meilisearch Community vs Enterprise: replication and sharding | Vendor docs and licence | P1 |
| X-03 | BIS CRS product list; WPC ETA scope; TEC MTCTE scope | BIS, DoT and WPC official pages | P0 |
| X-04 | Legal Metrology (Packaged Commodities) rules for imports; E-Commerce Rules 2020; CCPA dark-pattern guidelines | Gazette, DoCA and CCPA sites | P0 |
| X-05 | E-waste, battery and plastic packaging EPR: who must register, thresholds, dates | CPCB and MoEFCC | P1 |
| X-06 | DPDP Act 2023 and Rules 2025 phase-in; CERT-In 2022 directions | MeitY and CERT-In | P1 |
| X-07 | GST: invoice and credit-note rules and deadlines; e-invoice and e-way bill thresholds; HSN rates for launch categories; import IGST treatment | CBIC and GST portal | P0 |
| X-08 | Customs duty structure (BCD, SWS) for launch categories; courier import rules | CBIC and ICEGATE | P0 |
| X-09 | Pricing and terms: Razorpay, Shiprocket, MSG91, WhatsApp BSP, Vercel log drains, Cloudflare, AWS (Mumbai), Anthropic API and Batch | Vendor pricing pages | P1 |

---

## 36. Glossary

> 💡 **In plain words:** Short explanations of the abbreviations and terms used in this plan. Two abbreviations have two meanings, so check the context: **ETA** and **RTO**.

| Term | Meaning |
|---|---|
| 3PL | Third-party logistics: a company that stores and ships goods for us |
| ADR | Architecture Decision Record: a short note of one technical decision, kept in `docs/architecture/adr/` |
| AWB | Air waybill: the courier's tracking number |
| BCD, SWS | Basic Customs Duty and Social Welfare Surcharge, two parts of Indian import duty |
| BIS CRS | Bureau of Indian Standards Compulsory Registration Scheme. A covered product needs a registration number (R-number) before it is imported or sold. |
| Area | A sub-package inside one of the seven code modules, with its own database schema and its own facade (D-42). The 21 old modules survive as areas. |
| BSP | Business Solution Provider: a company that gives access to the WhatsApp Business Platform (Growth) |
| COD | Cash on delivery. **Growth only** (LUX-087); Launch is prepaid only. |
| CDC | Change data capture: streaming database changes as events (a Stage C option) |
| CERT-In | India's computer emergency response team. Certain cyber incidents must be reported to it within 6 hours. |
| DDP, DDU | Delivered Duty Paid (the seller pays import duty) and Delivered Duty Unpaid (the buyer pays) |
| DLT | The registration that Indian telecom rules require before a business can send SMS |
| DPDP | India's Digital Personal Data Protection Act 2023 and Rules 2025 |
| DR | Disaster recovery |
| EPR | Extended Producer Responsibility: importers and brands must fund the collection and recycling of e-waste, batteries and plastic packaging |
| ETA, delivery | Estimated time of arrival: the delivery date range we show |
| ETA, WPC | Equipment Type Approval: WPC's approval for wireless devices |
| FX | Foreign exchange rate (USD to INR) |
| Gateway | `SunskyGateway`: the one component allowed to call Sunsky, which shares the call budget fairly |
| GSTIN | GST identification number |
| GTIN | Global Trade Item Number: the barcode number (EAN-13 and similar) |
| HSN | Harmonized System of Nomenclature code. It sets the GST rate and the customs duty of a product. |
| ICEGATE | Indian Customs' online portal for import filings |
| IEC | Importer-Exporter Code from DGFT, needed to import |
| IGST | Integrated GST, charged on imports and on sales between states |
| Import-on-order | We buy from Sunsky only after the customer has asked for the item and accepted a fresh quote and paid (D-39). Never before. |
| Launch, Growth, Scale | The three scopes of one architecture (D-38). **Launch** = phases 0–7 and gate G6. **Growth** = items built after the entry gate G7 (§A13). **Scale** = items built only when a measured trigger fires (§23.5). |
| ISR | Incremental Static Regeneration: Next.js serves a cached page and refreshes it in the background |
| `itemNo`, `groupItemNo` | Sunsky's SKU code, and the code of its variant group |
| JSON-LD | Structured data in a page that tells search engines about the product |
| Kill switch | A feature flag that switches a risky feature off immediately (§22.7). At Launch flags are environment settings changed by a redeploy (D-34). |
| `leadTimeLevel` | Sunsky's availability level for a SKU. Level 1 is still unexplained (S-15). |
| Mirror | Layer 1: our complete copy of the Sunsky catalogue (§7.1) |
| MOQ | Minimum order quantity |
| MTCTE | Mandatory Testing and Certification of Telecom Equipment, run by TEC |
| NDR | Non-delivery report: the courier could not deliver and asks what to do |
| OMS | Order management system: the admin screens that run orders end to end |
| OTP lookup | How a guest customer finds their order or request without an account: order number plus a one-time code sent to the phone or email on it (D-41, `/track`) |
| Outbox | A table where events are written in the same transaction as the data, then delivered. No event is lost. |
| P0–P4 | The gateway's priority lanes, from customer-facing calls (P0) to backfill (P4) |
| PDP, PLP | Product detail page, and product listing page (category or search results) |
| PIBO | Producer, importer or brand owner, under the plastic packaging EPR rules |
| Publish rule | A rule stored as data that decides whether a product is shown (§7.2) |
| Quality score | A 0–100 score of a product's content and signals (§7.3) |
| Request, quote | For an import line the customer sends a **request**, we take a fresh Sunsky quote, price it, and send a **quote** valid for about 24 hours. Payment follows acceptance (D-39). |
| R2 | Cloudflare's object storage, with no fees for downloads |
| S3 | Amazon's object storage. Same API as R2, so the two can be swapped (§6.4). |
| RPO, RTO in DR | Recovery point objective (how much data we may lose) and recovery time objective (how long recovery may take) |
| RTO in shipping | Return to origin: a parcel that could not be delivered comes back |
| SKU | Stock-keeping unit: one sellable item, such as one colour of a case |
| SLO | Service level objective: a target, such as 99.9% availability |
| Spring Modulith | A way to build one deployable application out of strictly separated modules |
| Stage 0, A–D | Publishing stages (§7.4). **Stage 0** is the Launch catalogue of 500–3,000 hand-picked products (D-43). **Stage A** (25,000–50,000) and later stages are Scale-scope and need a measured trigger. |
| Stocked | Items held in our own storeroom, ready to ship in India |
| TCS, TDS | Tax collected at source and tax deducted at source |
| UAT | User acceptance testing: the client tests before go-live |
| Valkey | An open-source, Redis-compatible in-memory store for caches and rate limits. **Scale only**: Launch keeps sessions and rate-limit state in PostgreSQL (D-23, D-31). |
| VIP | Sunsky's account tier. API access needs at least US$2,000 of purchases every 180 days. |
| WAF | Web application firewall |
| WPC | The Wireless Planning and Coordination wing of India's Department of Telecommunications |

---

## 37. Appendices

> 💡 **In plain words:** Reference material that would interrupt the main text:
> - A: where each Sunsky field ends up;
> - B: example publish rules;
> - C: the configuration names;
> - D: how to run everything on a laptop;
> - E: the launch checklist;
> - F: how this document is kept up to date.

### Appendix A. Sunsky field mapping

Fields come from `product!search.do`, which returns the same record as `product!detail.do` (audit §6.7, F14). Every field is also kept in `supplier.product.raw_json`, so a field without its own column can be promoted later without downloading again (D-12).

| Sunsky field | Format | Layer 1 column in `supplier.product` | Where it is used |
|---|---|---|---|
| **Identity** | | | |
| `id` | Integer | `sunsky_id` | Reference only |
| `itemNo` | Text | `item_no` (primary key) | `catalog.variant.supplier_item_no`. The SKU is `LX-` + `itemNo`. |
| `groupItemNo` | Text | `group_item_no` | `catalog.product.supplier_group_key`: one product per group (§11.1) |
| `barcode` | EAN text | `barcode` | `catalog.variant.gtin`, only when the check digit passes. Feeds, JSON-LD and the quality score. |
| `categoryId` | Integer | `category_id`, plus `supplier.product_category` | `catalog.category_mapping` → `store_category_id` (§11.3) |
| `brandName` | Text | `brand_name` | Brand denylist rule. Shown as `brand` only when authorised (C-07). |
| **Content** | | | |
| `name` | Text | `name` | Cleaned title (§11.5) → `catalog.product.title` |
| `description` | HTML | `raw_json` | Sanitised (D-24) → `description_html` |
| `paramsTable` | HTML table | `raw_json` | Parsed → `specs` and `attributes` (§11.6) |
| `params` | Key-value list (2.9% of SKUs) | `raw_json` | Merged into `specs` |
| `videoUrl` | YouTube embed URL | `raw_json` | PDP video, loaded only on click. Quality score. |
| **Price** | | | |
| `price` | USD, 4 decimals | `price_usd` | Pricing input (§12.1) |
| `priceList` | `[{key: qty, value: price}]` | `price_list` | Quantity tiers. B2B pricing later (§12.7). |
| `orgPrice`, `priceExpired` | USD, date | `org_price_usd`, `raw_json` | Detects supplier promotions. Never shown as our own "was" price (§12.6). |
| `clearance` | Flag | `raw_json` | Flags the item for review, because it may disappear soon |
| `moq` | Integer | `moq` | Single-unit rule (§7.2) → `catalog.variant.moq` |
| **Availability** | | | |
| `status` | 1 valid, 2 deleted, 3 out of stock | `status` | Lifecycle (§7.6) and availability (§13.2) |
| `leadTimeLevel` | Integer | `lead_time_level` | Availability mapping, the ETA engine, the quality score |
| `leadTime` | Text, undocumented | `lead_time` | Internal only, until Sunsky explains it (S-12) |
| `warehouse` | CN, EU, HK, RU | `warehouse` | "Ships to India" rule: CN only at launch |
| `giftItemNo` | Text | `raw_json` | Not used at launch |
| **Variants and relations** | | | |
| `modelLabel` | Text, for example "Color" | `raw_json` | Variant option name (§11.2) → `catalog.variant.option_name` |
| `modelList` | `[{key: itemNo, value: label}]` | `raw_json` | Group members and option values → `option_value` |
| `optionList` | Similar items | `raw_json` | Candidates for "similar products" |
| `brands` | Compatible brand → models | `raw_json` | Device compatibility → `catalog.variant_device` (§11.4) |
| **Logistics** | | | |
| `unitWeight` | kg | `raw_json` | `catalog.variant.weight_g`, the specs table |
| `unitLength`, `unitWidth`, `unitHeight` | mm | `raw_json` | `length_mm`, `width_mm`, `height_mm` |
| `packQty`, `packWeight`, `packLength`, `packWidth`, `packHeight` | Count, kg, mm | `pack_weight_g`, `raw_json` | Freight and volumetric weight in pricing (§12.2) |
| `containsBattery` | Flag | `contains_battery` | Battery shipping rule, battery EPR, compliance class |
| `packType` | Opaque code | `raw_json` | Unknown (S-12). Not used. |
| `packInclude` | Text | `raw_json` | "In the box" list, after cleaning |
| **Media and flags** | | | |
| `picCount` | Integer | `pic_count` | "Has images" rule (§7.2) and the download priority |
| `baseImgCount` | Integer | `raw_json` | Group-level image count (§16) |
| `withLogo` | Flag | `with_logo` | Exclusion rule (R-11) |
| `oem` | Flag | `raw_json` | Shown to the catalogue team only |
| `goodsType` | Bitmask, undocumented | `raw_json` | Unknown (S-12). Not used. |
| **Timestamps** | | | |
| `gmtListed` | `MM/dd/yyyy HH:mm:ss` | `gmt_listed` | "New arrivals" sorting |
| `gmtModified` | `MM/dd/yyyy HH:mm:ss` | `gmt_modified_raw` and `gmt_modified` | The sync cursor, parsed with `SUNSKY_TIMEZONE` (S-06) |

**Other endpoints and where their data goes:**

| Endpoint | Table |
|---|---|
| `category!getChildren.do` | `supplier.category` |
| `product!getImages.do` | `media.asset` and `media.product_asset`, files in R2 |
| `product!getImageChangeList.do` | `media.fetch_queue` (re-fetch) |
| `order!getPricesAndFreights.do` | `supplier.price_quote`, `supplier.freight_quote` |
| `order!getCountries.do` | `supplier.country` |
| `order!createOrder.do` | **Growth and tests only (LUX-084).** The Launch build has no live call: a person orders on Sunsky's website and records the number (D-40). If it is built, the target is `fulfillment.supplier_order` and `supplier_order_line`, only through the safety protocol (§9.10). |
| `order!getOrderDetails.do`, `order!getOrderList.do` | Reconciliation of `fulfillment.supplier_order` |
| `order!getBalance.do`, `order!getBillList.do` | `supplier.balance_snapshot`, `supplier.bill` |
| `stats!getHotItems.do` | `supplier.hot_item` |
| `coupon!getList.do` | `supplier.coupon` |
| Callbacks (`order/shipped`, `order/cancelled`, `order/tracking`) | `supplier.callback_inbox`, then confirmed through the API (§9.9) |

### Appendix B. Publish rule examples

These examples follow the rule shape in §7.2. Values are the launch proposals; the client approves the final ones. At Launch the rules run on the hand-picked catalogue of 500–3,000 products chosen after the compliance census (D-43); the `stage` field stays null until Scale-scope staging is used.

**Conventions.**
- **Fields.** `supplier.*` is a variant's Layer 1 column. `lead.*` is the lead SKU (§11.1). The other fields are `media.*`, `pricing.*` and `mapping.*`.
- **Operators.** `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `between`, `in`, `in_list`, `matches`, `matches_list`, `exists`.
- **Named lists** (`in_list`, `matches_list`) are kept in the admin console and versioned like rules.
- **`level`.** `VARIANT` rules are checked on each variant. A variant that fails is hidden. The product is then decided on its remaining variants, and is `EXCLUDED` when none remain [Decision]. `PRODUCT` rules are checked once per product.

```json
[
  {
    "id": "R-REQ-VALID", "name": "Valid only", "priority": 100,
    "scope": { "type": "ALL" }, "effect": "REQUIRE", "level": "VARIANT",
    "conditions": { "all": [ { "field": "supplier.status", "op": "eq", "value": 1 } ] },
    "enabled": true, "version": 1, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-EXC-LEADTIME1", "name": "Lead time level 1 until Sunsky explains it (S-15)", "priority": 95,
    "scope": { "type": "ALL" }, "effect": "EXCLUDE", "level": "VARIANT",
    "conditions": { "all": [ { "field": "supplier.lead_time_level", "op": "eq", "value": 1 } ] },
    "enabled": true, "version": 1, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-EXC-BRANDRISK", "name": "No logo or brand risk", "priority": 90,
    "scope": { "type": "ALL" }, "effect": "EXCLUDE", "level": "VARIANT",
    "conditions": { "any": [
      { "field": "supplier.with_logo", "op": "eq", "value": true },
      { "field": "supplier.brand_name", "op": "in_list", "value": "brand_denylist" },
      { "field": "supplier.name", "op": "matches_list", "value": "title_keyword_denylist" }
    ] },
    "enabled": true, "version": 4, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-REQ-IMAGES", "name": "Has images", "priority": 80,
    "scope": { "type": "ALL" }, "effect": "REQUIRE", "level": "PRODUCT",
    "conditions": { "all": [
      { "field": "lead.pic_count", "op": "gte", "value": 3 },
      { "field": "media.stored_count", "op": "gte", "value": 1 }
    ] },
    "enabled": true, "version": 2, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-REQ-PRICEBAND", "name": "Price band, default", "priority": 70,
    "scope": { "type": "ALL", "except_store_categories": ["laptop-accessories"] },
    "effect": "REQUIRE", "level": "VARIANT",
    "conditions": { "all": [ { "field": "supplier.price_usd", "op": "between", "value": [1.50, 150] } ] },
    "enabled": true, "version": 1, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-REQ-PRICEBAND-LAPTOP", "name": "Price band, laptop accessories", "priority": 70,
    "scope": { "type": "STORE_CATEGORY", "ids": ["laptop-accessories"] },
    "effect": "REQUIRE", "level": "VARIANT",
    "conditions": { "all": [ { "field": "supplier.price_usd", "op": "between", "value": [3.00, 300] } ] },
    "enabled": true, "version": 1, "author": "staff:7", "approved_by": "staff:2"
  },
  {
    "id": "R-REV-CELLULAR-WATCH", "name": "Cellular smartwatches need a TEC check", "priority": 60,
    "scope": { "type": "STORE_CATEGORY", "ids": ["smartwatches"] },
    "effect": "REVIEW", "level": "PRODUCT",
    "conditions": { "any": [ { "field": "lead.name", "op": "matches", "value": "(?i)\\b(4G|LTE|SIM|eSIM)\\b" } ] },
    "enabled": true, "version": 1, "author": "staff:7", "approved_by": "staff:2"
  }
]
```

**The decision stored in `catalog.publication`** for a product that failed one rule:

```json
{
  "product_id": 418221,
  "state": "EXCLUDED",
  "rule_set_version": 42,
  "stage": null,
  "reasons": [
    { "step": "COMPLIANCE", "result": "PASS", "classes": ["NONE"] },
    { "step": "RULE", "rule_id": "R-REQ-IMAGES", "rule_version": 2, "effect": "REQUIRE",
      "result": "FAIL", "field": "media.stored_count", "value": 0, "expected": ">= 1" }
  ],
  "decided_at": "2027-02-03T02:41:07+05:30"
}
```

**The preview shown before a rule change goes live** (the blast-radius guard in §7.2):

```json
{
  "rule_id": "R-REQ-PRICEBAND", "from_version": 1, "to_version": 2,
  "would_publish": 1180, "would_unpublish": 5420,
  "unpublish_share_of_published": 0.031,
  "needs_second_approver": true,
  "by_store_category": [ { "slug": "phone-cases", "publish": 410, "unpublish": 2950 } ]
}
```

### Appendix C. Configuration names

> 💡 **In plain words:** These are the names of every setting and secret. The files in the repository list **names only**. Real values live in AWS Secrets Manager (backend), Vercel's encrypted settings (frontends) or a developer's own untracked `.env.local`.

**Rules.**
- **`SUNSKY_*` exists only in the backend.** CI fails if `SUNSKY_` appears anywhere under `apps/` or `packages/`, or in any `NEXT_PUBLIC_*` name. gitleaks also checks every commit (§20.4).
- **Anything named `NEXT_PUBLIC_*` reaches the browser.** Only identifiers designed to be public go there.
- **Secrets are rotated** on the schedule in §20.3. A rotation needs no code change: the backend picks up the new version without downtime (§20.4).

**`backend/.env.example`** (used by the `api` and `worker` roles):

```bash
# Runtime
SPRING_PROFILES_ACTIVE=          # "local,api" or "local,worker" on a laptop
APP_PUBLIC_BASE_URL=             # https://www.luxtronics.in
APP_ADMIN_BASE_URL=              # https://admin.luxtronics.in

# PostgreSQL
DB_URL=
DB_USERNAME=
DB_PASSWORD=                     # secret

# Valkey (Scale only, once its measured trigger fires, §23.5; Launch keeps rate-limit state and sessions in PostgreSQL)
VALKEY_URL=
VALKEY_PASSWORD=                 # secret

# Search. SEARCH_PROVIDER is `postgres` at Launch (D-07). Meilisearch is used only if spike T-08 fails; the storefront always searches through /api/v1/search
SEARCH_PROVIDER=                 # postgres (default) or meilisearch
# Meilisearch Community Edition, one instance. Leave empty at Launch.
MEILI_URL=
MEILI_MASTER_KEY=                # secret

# Sunsky (backend only, never in any frontend, test fixture or log)
SUNSKY_API_KEY=                  # secret
SUNSKY_API_SECRET=               # secret
SUNSKY_BASE_URL=                 # Sunsky in production; WireMock locally and in CI
SUNSKY_TIMEZONE=                 # until S-06 is answered
SUNSKY_MIN_CALL_INTERVAL_MS=     # 1500 by default (§9.3)
SUNSKY_CREATE_ORDER_ENABLED=     # false in EVERY environment, production included. The Launch build contains no live createOrder call (D-40); the setting exists for Growth (LUX-084) and stays false until the Owner approves (C-23)
SUNSKY_CALLBACK_PATH_TOKEN=      # secret, part of the callback URL (§9.9)

# Import requests and order lookup (Launch). Values are Proposals; the Owner approves the real ones (C-37, C-44)
QUOTE_VALIDITY_HOURS=            # about 24 (D-39)
QUOTE_AUTO_TOLERANCE_PCT=        # 3: auto-send a quote only within +-3% of the indicative price and above the margin floor
QUOTE_MIN_BASKET_INR=            # minimum basket for import lines (D-45)
LOOKUP_OTP_TTL_MINUTES=          # 5 (§17.1)
LOOKUP_OTP_MAX_SENDS_PER_15M=    # 3 per phone
LOOKUP_SESSION_MINUTES=          # 30, bound to one order
# Feature flags (D-34) are environment settings at Launch: one FEATURE_<NAME> per flag listed in §22.7, changed by redeploy.

# Media
MEDIA_STORAGE_PROVIDER=          # r2 (default) or s3 (§6.4)
STORAGE_BUCKET_MEDIA=            # originals, same name pattern for either provider
STORAGE_BUCKET_PRIVATE=          # invoices and compliance documents
STORAGE_REGION=                  # ap-south-1 for S3, auto for R2
STORAGE_ENDPOINT=                # R2 only: https://<account>.r2.cloudflarestorage.com. Empty for S3.
R2_ACCOUNT_ID=                   # R2 only
R2_ACCESS_KEY_ID=                # secret, R2 only
R2_SECRET_ACCESS_KEY=            # secret, R2 only
# With S3 there are no keys: the ECS task role is granted access.
IMGPROXY_BASE_URL=
IMGPROXY_KEY=                    # secret, the backend signs image URLs (§27.5)
IMGPROXY_SALT=                   # secret

# Payments, shipping, messaging
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=             # secret
RAZORPAY_WEBHOOK_SECRET=         # secret
SHIPROCKET_API_EMAIL=
SHIPROCKET_API_PASSWORD=         # secret
SHIPROCKET_WEBHOOK_TOKEN=        # secret
MSG91_AUTH_KEY=                  # secret
MSG91_SENDER_ID=
# WhatsApp is Growth (LUX-089): leave the next three empty at Launch
WHATSAPP_BSP_BASE_URL=
WHATSAPP_BSP_API_KEY=            # secret
WHATSAPP_BSP_WEBHOOK_SECRET=     # secret
SES_FROM_ADDRESS=
AWS_REGION=                      # ap-south-1

# Security and edge
REVALIDATE_HMAC_SECRET=          # secret, shared with the storefront (§27.3)
TURNSTILE_SECRET_KEY=            # secret
CF_ACCESS_TEAM_DOMAIN=           # the admin API checks the Cloudflare Access token (admin host only, D-10)
CF_ACCESS_AUD=
FIELD_ENCRYPTION_KMS_KEY_ARN=    # KMS key for encrypted columns such as TOTP secrets

# Pricing, analytics, AI, observability
FX_PROVIDER_URL=
FX_PROVIDER_API_KEY=             # secret
GA4_MEASUREMENT_ID=
GA4_API_SECRET=                  # secret, server-side purchase events (§29)
META_CAPI_ACCESS_TOKEN=          # secret, only after marketing consent
# Growth (LUX-088): Merchant feed
GOOGLE_MERCHANT_ACCOUNT_ID=
GOOGLE_SERVICE_ACCOUNT_JSON=     # secret, Merchant API
# Growth (LUX-083): AI enrichment, worker only (§28)
ANTHROPIC_API_KEY=               # secret
SENTRY_DSN=
# Growth (LUX-090): tracing is not part of Launch (D-22)
OTEL_EXPORTER_OTLP_ENDPOINT=
```

**`apps/storefront/.env.example`:**

```bash
# Server-only (never prefix these with NEXT_PUBLIC_)
API_BASE_URL=                    # backend, server to server
REVALIDATE_HMAC_SECRET=          # secret, verifies /api/revalidate (§27.3)
SENTRY_AUTH_TOKEN=               # secret, build-time source-map upload only

# Public by design
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_API_BASE_URL=        # browser calls from cart and checkout islands
NEXT_PUBLIC_IMAGE_BASE_URL=      # https://img.luxtronics.in
NEXT_PUBLIC_RAZORPAY_KEY_ID=     # the public key id only, never the secret
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
NEXT_PUBLIC_GA4_MEASUREMENT_ID=  # loads only after consent
NEXT_PUBLIC_SENTRY_DSN=
```

**There is no `apps/admin/.env.example`.** The admin console is the `(admin)` route group inside `apps/storefront` (D-10), so it reads the storefront file above plus two admin-host settings:

```bash
# Added to apps/storefront/.env.example (server-only)
ADMIN_HOST=                      # admin.luxtronics.in; the (admin) routes answer only on this host, and www returns 404 for /admin
CF_ACCESS_TEAM_DOMAIN=           # Cloudflare Access team domain
CF_ACCESS_AUD=                   # Cloudflare Access application audience
```

A separate admin app is a Scale-scope option (§A13) and would then get its own file.

### Appendix D. Local development quick start

> 💡 **In plain words:** How a developer runs the whole shop on a laptop in about 15 minutes, with fake versions of Sunsky, Razorpay, Shiprocket and MSG91. **A laptop never holds Sunsky credentials.**

**Prerequisites.**
- Git.
- Docker Desktop (or another Docker engine) with at least 8 GB of memory available to it.
- JDK 25 (Temurin, pinned in `.sdkmanrc`).
- Node.js LTS (pinned in `.node-version`), with pnpm through Corepack.
- **On Windows:** work inside WSL2, with the repository in the Linux file system. File watching is much faster there, and `.gitattributes` keeps LF line endings.

**First run.**

```bash
git clone <repository-url> luxtronics && cd luxtronics
corepack enable && pnpm install
cp backend/.env.example backend/.env.local                  # local values only; never committed
cp apps/storefront/.env.example apps/storefront/.env.local
pnpm dev:all                                                # infrastructure, backend, storefront (with the admin route group)
infra/scripts/seed-local.sh                                 # 2,000 products, synthetic customers and orders
```

**What `pnpm dev:all` does.**
1. Starts `infra/docker/compose.yml`: PostgreSQL 18, imgproxy, MinIO (standing in for R2 or S3), WireMock and Mailpit. Valkey 8 and Meilisearch are in compose profiles that are **off by default**, because Launch does not use them (`COMPOSE_PROFILES=scale` turns them on). Then it waits for the health checks.
2. Starts the backend twice from one build: `SPRING_PROFILES_ACTIVE=local,api` and `local,worker`. Flyway migrations run when the `api` role starts.
3. Starts the storefront through Turborepo. The admin routes are in the same app.

**Local addresses.**

| Service | Address |
|---|---|
| Storefront | `http://localhost:3000` |
| Admin console (same app, host-routed) [Proposal] | `http://admin.localhost:3000` |
| Backend `api` and its OpenAPI UI | `http://localhost:8080`, `/swagger-ui.html` |
| Backend `worker` (health and metrics only) | `http://localhost:8081/actuator` |
| Meilisearch (profile `scale` only) | `http://localhost:7700` |
| imgproxy | `http://localhost:8088` |
| WireMock admin | `http://localhost:8089/__admin` |
| MinIO console | `http://localhost:9001` |
| Mailpit, the inbox for every outgoing email | `http://localhost:8025` |

**How outside services behave locally.**
- **Sunsky** is WireMock, serving the sanitised recordings in `backend/app/src/test/resources/wiremock/sunsky/`. `SUNSKY_CREATE_ORDER_ENABLED` is false and the Launch build has no live `createOrder` call, so even a wrong URL cannot place an order.
- **New Sunsky recordings** are captured on staging with the staging key (S-02). They are cleaned with `infra/scripts/sanitize-fixtures.ts` and reviewed before they are committed.
- **Razorpay** runs in test mode, with test keys kept in the developer's own `.env.local`.
- **Shiprocket, MSG91 and the WhatsApp provider** are WireMock stubs.
- **Email** goes to Mailpit instead of SES.

**Everyday commands** (scripts in the root `package.json`):

| Task | Command |
|---|---|
| Backend tests, including Modulith and ArchUnit checks | `./mvnw -f backend/pom.xml verify` (Testcontainers needs Docker running) |
| Frontend lint, types and unit tests | `pnpm lint && pnpm typecheck && pnpm test` |
| Regenerate the API client after an API change | `pnpm gen:api` |
| End-to-end smoke tests | `pnpm --filter e2e test:smoke` |
| Reset local data | `pnpm dev:reset` (removes the volumes, then seeds again) |
| Stop everything | `pnpm dev:stop` |

**When something goes wrong.**
- **A port is in use:** change it in a `compose.override.yml` that is not committed, and in `.env.local`.
- **Search is empty:** run `infra/scripts/seed-local.sh` again. It rebuilds the index.
- **Backend tests hang on Windows:** check that Docker Desktop is running and that its WSL2 integration is switched on.

### Appendix E. Launch go/no-go checklist

> 💡 **In plain words:** The site goes live only when every line below is ticked, or has a written exception approved by the Owner. The tech lead, the operations lead and the Owner sign it together (LUX-066).

**Business and legal**
- [ ] Every §21 row marked "Launch" is done, or has an approved written exception.
- [ ] The policy pack is published: terms, privacy, cookies, shipping, returns, refunds and cancellation, warranty, grievance redressal, and the import-on-order disclosure (P-09).
- [ ] The Grievance Officer, the DPDP contact and the CERT-In point of contact are named (C-15). The grievance details are on the site.
- [ ] The CA has approved the invoice and credit-note formats and the invoice series (P-02).
- [ ] Sunsky's written permission for images and texts is filed (S-14).
- [ ] The "Luxtronics" trademark application is filed.
- [ ] **Product liability insurance** is bound for the launch categories, or the Owner has declined it in writing after the broker's advice (C-39, P-26, R-38).
- [ ] **Stop criteria and fraud rules** are written and signed by the Owner: the contribution floor, the return and chargeback ceilings, the cash limit, and the manual-review rule for high-value first orders (C-41, D-45, R-37).
- [ ] **A second technical person** who can restore and deploy is named, and has done a timed restore (C-43, R-35).

**Catalogue**
- [ ] The **compliance census** (T-20) is signed by the compliance specialist (P-25), and the Launch range of 500–3,000 products is sized from it (D-43). The Stage 0 launch gate is met:
  - every published product has at least 1 image;
  - only compliance-cleared categories are published;
  - **no published price is at or below landed cost**.
- [ ] `reconcile()` has run on 7 consecutive days with every gap explained or ticketed (§9.5), and the freshness SLI (§A3) is reported daily against targets set after the pilot.
- [ ] The publish rules, named lists and blocklists are approved and versioned.
- [ ] Curation speed was timed on ten products end to end (T-21) and the catalogue size is justified by it.
- [ ] The catalogue specialist has checked 200 random product pages (title, images, specs, price, ETA). Defects are at or below 2%.

**Commerce**
- [ ] Real-money test orders in production, each refunded, through every path:
  - UPI;
  - card;
  - net banking;
  - an import request through quote, acceptance and payment, then a person-recorded Sunsky order number;
  - an OTP order lookup;
  - a cancellation;
  - a return.
  COD is not tested because it is not in the Launch build (LUX-087).
  Each produced a correct invoice or credit note.
- [ ] Razorpay is live. Webhooks are verified. One settlement has been reconciled (§19.4).
- [ ] Shiprocket is live: the pickup address is verified, and labels, tracking webhooks and the NDR flow are tested.
- [ ] Messages are approved: SMS DLT templates (OTP and order updates). WhatsApp templates are Growth (LUX-089). SES is out of the sandbox, with SPF, DKIM and DMARC in place.
- [ ] The order connector passes its WireMock contract tests (§24.2). No live `createOrder` has been made, and the Launch build contains no live call (D-40). Supplier orders are placed by a person on Sunsky's website and recorded in the manual supplier-order console, which has been tested with one real small order. A live API call is Growth (LUX-084) and needs C-23, S-17, S-18 and S-19 answered in writing and the Owner's approval.
- [ ] **The supplier funding route works** (C-38, P-24): the Sunsky balance was topped up through the agreed bank route, the cost was recorded, and the balance alert fires (S-35).

**Technology**
- [ ] The load test passed at 3× the expected peak (§23.6).
- [ ] The web-vitals budgets hold on the key templates: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (§23.2).
- [ ] The penetration test has no open critical or high findings (LUX-059).
- [ ] The timed restore drill (single-AZ database with point-in-time recovery, D-46) passed within the RTO and RPO set in §22.8, and the restore time was recorded. The written order-per-day threshold for buying Multi-AZ is on file (C-42, LUX-091).
- [ ] Alerts, the on-call rota and the runbooks have been tested (§22.9, §30.4).
- [ ] The rotated Sunsky secret exists only in AWS Secrets Manager. A full-history secret scan is clean (LUX-010).
- [ ] The kill switches in §22.7 are tested, including the one that stops new import requests and the one that stops quote auto-send. COD and live `createOrder` do not exist in the Launch build. `SUNSKY_CREATE_ORDER_ENABLED` is false everywhere, production included.
- [ ] The `www` host returns 404 for `/admin`, and the admin host is reachable only through Cloudflare Access plus TOTP (D-10).
- [ ] A scoped penetration test of authentication, OTP lookup, checkout and admin is done (LUX-059).

**SEO and migration**
- [ ] The redirect map from the old site is tested: every old URL with traffic or links returns 301 to the best matching page (§17.5).
- [ ] Sitemaps are submitted and `robots.txt` is correct. Staging is `noindex` and password-protected.
- [ ] Search Console is verified. The Merchant Center feed is Growth (LUX-088); it is not a launch condition.
- [ ] GA4 events are verified, including consent mode (§29.1).

**Operations**
- [ ] The support team is trained. The helpdesk and the WhatsApp inbox are live, and reply templates are ready.
- [ ] A mock operating day has been run end to end (§30.1), including the 14:00 manual supplier-order routine and a request that staff review by hand.
- [ ] Packaging, labels and the label printer are ready.
- [ ] The stocked range has been received, counted and loaded.

**Decision**
- [ ] The go/no-go meeting is held:
  - the launch window avoids a sale event;
  - the rollback plan (DNS back to the old site) is rehearsed;
  - the 72-hour war-room rota is set.

### Appendix F. Keeping this document current

- **Owner.** The tech lead (§31.5).
- **Version line.** The line at the top shows the version, the date and the status. Bump it on every change that alters a decision, a date or a cost.
- **When to update:**
  - at every phase gate;
  - when an answer to §35 arrives;
  - when an ADR is accepted;
  - when an incident or a load test changes an assumption.
- **How to update:**
  - Through a pull request labelled `docs:plan`, reviewed by a second person.
  - Change the status labels as facts settle: [Open] and [Assumption] become [Confirmed] or [Decision].
- **Stable numbering.**
  - Never renumber sections or IDs (such as D-01, F1, R-01, C-01, S-01, P-01, T-01 and LUX-010), because tickets and code comments point to them. The numbering map is §A0.4.
  - New material goes at the end of its section.
  - An item that no longer applies is marked "Withdrawn", with the date.
- **Checks in CI for `docs/`:** Markdown lint, a link and anchor check, and the same secret scan as the code.

**Change log**

| Version | Date | Change |
|---|---|---|
| 2.0 | 13 Dec 2026 | Complete rewrite after the Sunsky API audit. Replaces `docs/plan.md` (version 1). |
| 3.0 | 13 Dec 2026 | Binding corrections, governance and the client checklist added on top of v2.0. |
| 3.1 | 13 Dec 2026 | Comprehensive edition paired with the Developer Handbook. |
| 4.0 | 13 Dec 2026 | Rebuilt after the independent audit. See Appendix G for every change by finding ID. |
| 4.1 | 13 Dec 2026 | Re-audit of sections 10, 14 and 17: 22 findings (RA-01 to RA-22, `docs/upgrade/09_REAUDIT_10_14_17.md`), all with text changes except where noted. Also three Part 2 defects found in the Part 1 re-audit (P2-01 to P2-03, `docs/upgrade/10_REAUDIT_PART1.md`). |
| 5.0 | 13 Dec 2026 | Revised after the independent architecture challenge (`docs/upgrade/11_RED_TEAM_CHALLENGE.md`). One architecture in three scopes (D-38): Launch, Growth, Scale. Decisions D-38 to D-46, risks R-33 to R-40, questions C-37 to C-44, S-34, S-35, P-24 to P-26, spikes T-20 to T-24, tickets LUX-076 to LUX-091, REQ rows in §24.6. Effort is now the sum of ticket size bands; the 45–94 day figure is withdrawn. The registers are in `docs/v5/`. See Appendix G, "Version 5". |
| 5.1 | 13 Dec 2026 | Targeted consistency correction of v5.0 (`docs/v5/LUXTRONICS_V5_TARGETED_CORRECTION_REPORT.md`): the Launch quote process is request, fresh quote, payment link everywhere (live quote at checkout is Growth only); S-36 is an explicit G5 Launch dependency (A10 item 12); Sunsky questions are split into manual-Launch and Growth-only `createOrder` sets (S-17, S-19 to S-22, S-27, S-28 are Growth only); REQ-12 and LUX-040 now define a price change and cover internal changes only, with supplier-originated changes in the new REQ-55; the dispatcher cadence is 2 s everywhere. 64 REQ rows (55 Launch, 9 Growth). |

### Appendix G. Change log by audit finding

> 💡 **In plain words:** The independent audit found 89 problems in the two earlier documents (4 Critical, 28 High, 51 Medium, 6 Low). This table says, for each one, what happened to it in version 4.0 and where to read the fix. "Resolved; answer still needed" means the text is fixed but the plan still depends on an Owner, Sunsky or professional answer listed in §35.

**Totals.** Resolved: 56. Resolved with an answer still needed: 26. Partly resolved: 5. Accepted with no change: 2. Deferred: 0. Total: 89.

**Renumbered or moved items.** No decision, risk, ticket or question ID was renumbered. New IDs are R-23 to R-32, C-23 to C-36, S-26 to S-33, P-17 to P-23, T-01 to T-19 and X-01 to X-09. Two things moved:
- The ticket groups that §32 once called "Phase 0" to "Phase 7" are now work packages **W0 to W7**. The phase numbers are the ones in §A11 (§32.1 maps one onto the other).
- The ADR folder moved from `docs/adr/` to `docs/architecture/adr/`.

**Re-audit of sections 10, 14 and 17** (version 4.1). The second pass the audit recommended is done: 22 findings, listed as RA-01 to RA-22 in `docs/upgrade/09_REAUDIT_10_14_17.md`, with the section changed for each. The re-audit was a read-through and cross-check against the rest of the plan, not a test of running code.

| Finding | What happened | Where (and companion files) |
|---|---|---|
| A-01 | Resolved | §A0.2, §B rewritten in place (patches 01–11); Part 1 §22 generated from this text (P1v2 §22) |
| A-02 | Resolved | §A0.4 numbering map (P1v2 §22–§24 renumbered, cross-references checked) |
| A-03 | Resolved | §A0.2 (one precedence table), §C1; ADR folder `docs/architecture/adr/` (P1v2 §0) |
| A-04 | Resolved | §31.4 (one AGENTS.md text, rule 4 aligned with §A6) (P1v2 §20.1 uses the same text) |
| A-05 | Resolved | §A0.3 labels; F6, F7, F11, F12, F20, F25, F29 re-labelled in §4 (03_SUNSKY_VERIFICATION_MATRIX) |
| A-06 | Resolved | §A0.1, Appendix F change log, §E title (P1v2 version line) |
| A-07 | Resolved | §A0.4, Appendix F stable-numbering rule, Appendix G |
| A-08 | Resolved | §A4.1, §38; PostgreSQL 19 claim removed (06_EXTERNAL_FACT_VERIFICATION §1) |
| B-01 | Resolved | §A2, §A3, §9.5, §9.8 |
| B-02 | Resolved | §9.5 `reconcile()` lists gaps; no 0.995 assertion (P1v2 §5.4) |
| B-03 | Resolved | §9.5 `BACKFILL_T0 = 01/01/2000`; spike T-04 |
| B-04 | Resolved | §9.5 partition choice tied to spike T-03 |
| B-05 | Resolved | §A2 (status 4 quarantined); S-29 |
| B-06 | Resolved; answer still needed | T-07, S-10; schema keeps a many-to-many product-category table |
| B-07 | Resolved | §A1 (1,286,462 base), §1.2 (page counts on both bases); §7.4 stage sizes are published-SKU counts that fit inside the base |
| B-08 | Resolved; answer still needed | C-24 (positioning), §7.5 Stage A selection tied to it (05 §3) |
| B-09 | Resolved; answer still needed | T-06 (200-group review); §11.1 split rule if defects exceed 2% |
| C-01 | Resolved | §9.3 (start at 1.5 s, back off), T-01 soak test, R-27 |
| C-02 | Resolved; answer still needed | T-05 |
| C-03 | Resolved | §B conventions, S-06, §24.2 tests both time zones |
| C-04 | Partly resolved | Facts F-labelled in §4 and Appendix A; the nine unused facts are folded into the connector spec as it is built (LUX-018) (03 matrix §3) |
| D-01 | Resolved | §A3, T-18, §3.4 KPI row |
| D-02 | Resolved; answer still needed | T-15 |
| D-03 | Resolved | §9.6 fallback to partitioned re-walk, T-14 |
| D-04 | Resolved | §A3 labels the window as a proposal |
| D-05 | Accepted, no change | Low risk; the two-page hash check stays, with partitions kept under the cap |
| D-06 | Resolved | §9.5 `pageSize=1` for counts only |
| E-01 | Resolved; answer still needed | §A5, C-35, T-12, ADR-005 (05 §6) |
| E-02 | Resolved; answer still needed | §A12, §A6, C-25, P-17, R-29 |
| E-03 | Resolved; answer still needed | C-24 |
| E-04 | Accepted, no change | Accepted: launch has no social proof; §14 and Phase 8 unchanged |
| F-01 | Resolved | §12.1 freight by basket band, §12.3 scenarios A–D, T-10 (pricing_scenarios.py) |
| F-02 | Resolved | §12.3 scenarios and sensitivity |
| F-03 | Resolved | §A7, §12.1 (margin on net price, markup shown) |
| F-04 | Resolved | §12.2 payment fee on gross |
| F-05 | Resolved | §12.1, §12.2 chargeable weight |
| F-06 | Resolved | §12.1: no price is published until J8 quotes are seeded; T-11 |
| F-07 | Resolved | §24.2 named pricing fixtures; LUX-033 |
| F-08 | Resolved; answer still needed | §A7, P-04, P-06, P-21, R-28 (06 §3) |
| F-09 | Resolved; answer still needed | T-16 |
| G-01 | Resolved; answer still needed | §13.0 decision tree, §A6, §1.5 |
| G-02 | Resolved; answer still needed | §A10, C-29, P-05 |
| G-03 | Resolved | §13.3 (12–27 days; 15–30 with YanWen), §1.5, C-31 |
| G-04 | Resolved; answer still needed | S-26, T-10 |
| G-05 | Resolved; answer still needed | §13.7, C-05, S-31 |
| G-06 | Resolved | F23 (CN only), §9.10 re-quote step |
| H-01 | Resolved; answer still needed | LUX-010, R-24, §A6 (rotation is the first ticket; the Owner must confirm it) |
| H-02 | Resolved | §9.9 (path tokens redacted in logs), R-21 |
| H-03 | Resolved; answer still needed | §22.10 (Launch tier marked [Open], log drain priced per GB), §33.2 (06 §5) |
| H-04 | Resolved; answer still needed | C-33, P-20 |
| H-05 | Resolved | §31.4 rule 12 |
| I-01 | Resolved; answer still needed | §21 row 8, P-08, X-04 (06 §2) |
| I-02 | Resolved; answer still needed | §21 row 12, P-14 |
| I-03 | Resolved; answer still needed | §21 row 13, P-14 |
| I-04 | Partly resolved | `06_EXTERNAL_FACT_VERIFICATION` labels P, S or OPEN; OPEN items need a professional (R-32) (06) |
| I-05 | Resolved | §38 |
| I-06 | Resolved; answer still needed | §21 row 25 (default-deny), P-18, R-30 |
| I-07 | Resolved | §A8, §21 row 18 (Phase 0 blocker) |
| J-01 | Resolved | §A4 (three tiers), §22.2, §22.2a, §22.10 (05) |
| J-02 | Partly resolved | Architecture alternatives scored in `05`; platform count at Lean tier reduced (no Valkey, one search node); people-time not costed (05) |
| J-03 | Resolved; answer still needed | §A4, §15.5, R-26, T-08, ADR-002 (06 §1) |
| J-04 | Resolved | §20.4 step 5 is conditional; S-04 asks first |
| K-01 | Resolved; answer still needed | T-09 |
| K-02 | Partly resolved | T-13 measures it; the exception rule for bulk changes is set after the measurement |
| K-03 | Resolved | LUX-035 acceptance: guard simulated on a realistic rule-change sequence |
| K-04 | Resolved | §A1 stage sizes use the 1,286,462 base; search sizes recomputed after curation (T-19) |
| L-01 | Resolved; answer still needed | §A6, §9.10, R-23, C-23, S-17, S-18, App. E |
| L-02 | Resolved | §13.2, §A6 (no charge when unverifiable), C-32 |
| L-03 | Resolved | §13.2 "refund initiated within 24 h", P-19 |
| L-04 | Resolved; answer still needed | §13.9, C-27 |
| L-05 | Resolved | §A6 connector labelled [Documented, never observed], S-28 |
| L-06 | Resolved | §9.10 manual check step |
| L-07 | Resolved | §9.10 step 3 tolerance, S-27, §12.3 stress scenario D |
| L-08 | Partly resolved | §33.3 lists COD payouts as an [Open] cost; onboarding and fees not verified |
| M-01 | Resolved | `07_TRACEABILITY.md` matrices (07) |
| M-02 | Resolved | Same as L-05; §24.2 |
| M-03 | Resolved | §24.2 both time zones and the mass re-stamp test |
| M-04 | Resolved | §23.1 note: re-base on pilot data |
| M-05 | Resolved | Part 1 §15 points to §24 as the single source (P1v2 §15) |
| N-01 | Resolved | §1.6, §32.1, §33.1 (one phase table, three calendar bases) |
| N-02 | Resolved | §A11, §32.1, Appendix E, §E |
| N-03 | Resolved | §32.3a owner, size, risk, evidence for every ticket |
| N-04 | Resolved | §32.5 critical path and long-lead items |
| N-05 | Resolved; answer still needed | C-34, §31.1 |
| O-01 | Resolved | §22.10 tier table, §33.2 |
| O-02 | Resolved | §33.1 effort × rate and the per-₹10,000 table |
| O-03 | Resolved | §33.5 purchase schedule |
| O-04 | Resolved | §33.4 one-off total |
| O-05 | Resolved | §12.3, §33.2 sensitivity |

### Version 5: what happened to each red-team challenge item

> 💡 **In plain words:** `docs/upgrade/11_RED_TEAM_CHALLENGE.md` argued against version 4.1. This table says what version 5 did with each section of it. "Adopted" means the text now says so. "Adopted, deferred" means the item moved to Growth or Scale. "Open" means the plan cannot settle it without an Owner or professional answer.

| Challenge item | What version 5 did | Where |
|---|---|---|
| §0.1 architecture matrix was unfair to a bought platform | **Open.** The matrix is not re-run. A desk costing of custom against Shopify or Medusa is a Phase 0 spike (T-24) and the Owner decides (C-34) | D-01, T-24, C-34 |
| §0.2 language and framework never compared | **Open.** Question C-43 asks who will maintain the code and in which language. The Java and TypeScript stack stays as a plan default [Decision] until answered | D-29, C-43, R-35 |
| §0.3 documents sized for the end state | Adopted. Three scopes; every ticket has a scope; a Growth item may not start while a Launch item is unfinished | D-38, §A13, §32.3a |
| §0.4 effort spans a factor of four | Adopted. One figure, summed from tickets, with the band method and a re-estimate rule; the old figure is withdrawn | D-44, §32.3a, §33.1 |
| §0.5 "consistent" claimed too early | Adopted. `drift_guard_v5.py` and `verify_sync_v5.py` run on both documents; the final audit lists what they cannot check | `docs/v5/07_FINAL_QUALITY_AUDIT.md` |
| §1.1 21 modules | Adopted: seven modules plus areas | D-42, §8.3 |
| §1.2 flag admin UI | Adopted, deferred (LUX-090). Launch flags are environment settings | D-34 |
| §1.3 tracing | Adopted, deferred (LUX-090) | D-22 |
| §1.4 full IaC | Adopted: minimal IaC at Launch (database, bucket, secrets) | D-21, LUX-016 |
| §1.5 separate admin app | Adopted: admin is a route group on its own host | D-10 |
| §1.6 passwords | Adopted: no customer password at Launch; OTP lookup | D-41, LUX-043, LUX-086 |
| §1.7 AI enrichment | Adopted, deferred (LUX-083) | D-32, §28 |
| §1.8 device navigation at scale | Partly adopted: top 20 devices by hand at Launch; wider extraction later | D-28, LUX-031 |
| §1.9 Stage A of 25,000–50,000 | Adopted: 500–3,000 products at Launch, sized after the census and curation timing | D-43, T-20, T-21 |
| §1.10 penetration test | Adopted: scoped test of auth, OTP lookup, checkout and admin; full test later | LUX-059 |
| §1.11 Multi-AZ before first customer | Adopted: single-AZ with PITR and a timed restore; Multi-AZ at a written threshold | D-46, C-42, LUX-091, R-40 |
| §1.12 feed and content pages | Adopted, deferred (LUX-088) | §14.1, §17 |
| §2 technologies that add complexity | Partly adopted: Valkey, search engine and full mirror are Scale-only; library compatibility is spike T-22; the three-provider split and the SQL layer are **Open** for the Owner | D-06, D-07, D-20, D-36, T-22, R-34 |
| §3 postponable features | Adopted: manual supplier ordering, no COD, no accounts, no marketing module, no reviews, returns by form and email | D-40, D-15, LUX-067 to LUX-091 |
| §3 "do not postpone" list | Kept as Launch requirements: GST invoices and credit notes, compliance gate, payment verification and refunds, honest import path, backups with a tested restore, privacy notice, secret rotation, log retention | REQ-01 to REQ-48 (§24.6) |
| §4.1 how Luxtronics pays Sunsky | Added as question and risk, and as a Launch gate | C-38, P-24, S-35, R-36, LUX-077 |
| §4.2 payment design avoiding refunds | Adopted: request, fresh quote, then pay | D-39, C-37 |
| §4.3 returns and defect cost | Adopted: return and defect allowance in the cost profile | D-45 |
| §4.4 product liability insurance | Added as question, risk and go/no-go line | C-39, P-26, R-38 |
| §4.5 second supplier | Added as question; the supplier port stays; no second supplier is built | C-40, R-02 |
| §4.6 receiving and labelling | Added as an operations task and a measured pilot item | §30, §13 |
| §4.7 fraud and chargebacks | Added as risk and requirement | R-37, C-41 |
| §4.8 curation capacity | Adopted as spike T-21 | T-21 |
| §4.9 go and stop criteria | Adopted as C-41 and the G7 entry gate | C-41, §A13 |
| §5.1–5.8 financial assumptions | Carried into pricing guards (margin floor, contribution floor, minimum basket), spikes T-10, T-11, T-23, the §33 cost lines and the unpriced Launch tier, which stays **Open** | D-45, §12, §33 |
| §6.1–6.6 supplier limits | Mapped: quote is not a reservation (D-39); P0 lane limit and quote caching; image licence; change detection (S-34); unsigned callbacks; single supplier | §9, S-13, S-14, S-34 |
| §7.1–7.6 legal and fulfilment | Compliance census T-20; importer of record, payment route and disclosure wording remain **Open** for professionals | T-20, P-05, P-24, P-25, §21 |
| §8.1–8.8 rewrite-costly decisions | Mapped to decisions and questions (identity key, accounts, invoice series, host-specific features, import flow) | D-03, D-41, D-39, C-34 |
| §9 vague tasks | Acceptance criteria and tests per requirement; "Done when" names a number, a dataset, a tool and a signer for every Launch ticket | §24.6 |
| §10 three architectures | M and R became Launch and Growth; L became Scale | D-38 |
| §11 ten highest-effect decisions | Each has a register row, an owner and a default | `docs/v5/02_CLIENT_DECISION_REGISTER.md` |
| §13 limits of the challenge | Still true of this plan: the author is the same and no independent reviewer has read it | `docs/v5/07_FINAL_QUALITY_AUDIT.md` |

---

## 38. Sources

> 💡 **In plain words:** Where the facts in this plan come from. Internal documents come first. Then the outside pages used to check versions and Indian rules, as read in December 2026. Prices of cloud services and tools are estimates and must be checked on each vendor's own pricing page before purchase.

**Internal**
- `docs/SUNSKY_API_COMPLETE_AUDIT.md`: the Sunsky API audit of 12 December 2026, with the 13 December verification pass. It is the source of every [Confirmed] Sunsky fact (F1–F32).
- `docs/EXISTING_SITE_AUDIT.md`: the current luxtronics.in site.
- `docs/plan.md`: the first plan, replaced by this one.
- `docs/chat2gpt.md`, `docs/chat3.md` and `docs/chat4.md`: earlier design discussions and the old LUX-006 to LUX-009 tickets (deleted from the working tree, kept in git history).
- `docs/upgrade/01` to `06`: the project understanding, the forensic audit (89 findings), the Sunsky verification matrix, the master question register (120 questions), the architecture challenge and the external fact verification behind this version.
- `docs/upgrade/07` to `11`: the traceability matrices, the re-audits, and the red-team challenge that led to version 5.
- `docs/v5/01` to `07`: the Architecture Decision Register, Client Decision Register, Sunsky Verification Register, Risk Register, Requirements Traceability Matrix, Implementation Roadmap and Final Quality Audit. They are generated from this document by scripts in `docs/v5/build/`, so they cannot disagree with it.
- The repository at commit `e19fe62`, and the uncommitted Vite prototype in the working tree.

**Outside sources.** Each was checked in `06_EXTERNAL_FACT_VERIFICATION.md` (13 December 2026) with the label P (primary source) or S (secondary only). The check used a search tool that returns page summaries, so re-check each at its gate.
- Platform support: Oracle Java SE support roadmap (https://oracle.com/java/technologies/java-se-support-roadmap.html); Spring Boot 4.2.0-RC1 announcement (https://spring.io/blog/2026/10/23/spring-boot-4-2-0-RC1-available-now/); PostgreSQL versioning policy (https://www.postgresql.org/support/versioning); Next.js support policy (https://nextjs.org/support-policy); Valkey releases (https://valkey.io/topics/releases/).
- Search: Meilisearch Enterprise Edition and licensing (https://www.meilisearch.com/docs/resources/self_hosting/enterprise_edition.md).
- Indian compliance: BIS Compulsory Registration Scheme (https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme); DoT Equipment Type Approval (https://eservices.dot.gov.in/equipment-type-approval-eta); MTCTE (https://www.eservices.dot.gov.in/mtcte); CCPA dark patterns guidelines (https://pib.gov.in/PressReleasePage.aspx?PRID=1983994); Legal Metrology (Packaged Commodities) Rules 2011; Consumer Protection (E-Commerce) Rules 2020; EPR guidance for e-waste and batteries (https://tnpcb.gov.in/pdf_2024/GuidanceDocEPR.pdf); DPDP Rules 2025 (https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months); CERT-In directions 2022; GST e-invoicing threshold (https://tallysolutions.com/gst/e-invoicing-threshold/); courier imports FAQ (https://chennaicustoms.gov.in/wp-content/uploads/2025/10/Faq.pdf); import IGST credit (https://www.indiafilings.com/learn/input-tax-credit-imports/, secondary).
- Prices: Razorpay (https://razorpay.com/pricing/?preferred-country=IN); Vercel (https://vercel.com/pricing); Anthropic API pricing and Message Batches (https://platform.claude.com/docs/en/about-claude/pricing). AWS Mumbai prices were **not** re-verified.
- Anything marked [Verified-S] or [Open] in this plan needs a professional's written answer before the feature that depends on it ships (R-32).


---

# C. PROJECT GOVERNANCE AND CHANGE CONTROL

## C1. Which document controls what?

| Question | Controlling document |
|---|---|
| What is Luxtronics and what outcomes must it deliver? | Part 2 — Complete Master Project Plan |
| What does the client need to decide or provide? | Part 2, open questions and client decision sections (§35, `docs/v5/02_CLIENT_DECISION_REGISTER.md`) |
| How should the developer implement a feature? | Part 1 — Developer Implementation Handbook (it may be stricter than this plan but may not contradict §A or §B; precedence is set only by §A0.2) |
| Which technical decision was formally selected? | Current ADR in `docs/architecture/adr/` |
| What is the actual state of implementation? | Repository, issue tracker, CI evidence and release notes |
| What is currently verified with Sunsky? | Dated API contract and supplier correspondence |

## C2. Change procedure

Any change affecting cost, scope, fulfilment, data model, supplier request volume, security, customer promise, payment or compliance must:
1. describe the requested change;
2. identify affected sections and modules;
3. identify commercial and technical consequences;
4. list assumptions and dependencies;
5. obtain client approval where the change affects their obligations or cost;
6. create/update an ADR where architecture changes;
7. update both plan documents;
8. update acceptance criteria and tests;
9. record the effective date.

## C3. Phase approval

A phase is accepted only when:
- the agreed deliverables exist;
- acceptance tests have evidence;
- known limitations are listed;
- unresolved issues have owners and due dates;
- client-facing changes are demonstrated;
- the next phase's dependencies are available.

## C4. Project success is not measured by catalogue size alone

Success requires:
- accurate product data;
- useful product grouping and navigation;
- reliable search and product pages;
- defensible prices;
- honest availability and delivery promises;
- lawful and documented product eligibility;
- safe payment and supplier-order handling;
- manageable operations and support;
- acceptable unit economics;
- a system that can grow without unnecessary infrastructure cost.

---

# D. FINAL PROJECT DELIVERY PRINCIPLE

Luxtronics should be built as a dependable commerce platform, not merely as a website that displays a large supplier feed. The supplier catalogue is an input. Luxtronics owns the customer experience, product quality, price policy, compliance decisions, payment workflow, fulfilment promise, support and operational accountability.

The correct sequence is:

**Verify the repository and supplier contract → prove a small end-to-end catalogue pilot → build product grouping and local reads → add media and search → validate pricing and fulfilment → add checkout and order handling tested against a fake supplier (live supplier orders only if the Owner approves) → launch in controlled cohorts → scale based on measured evidence.**



# E. CLIENT DECISIONS CHECKLIST (SELF-CONTAINED COPY)

# LUXTRONICS — CLIENT DECISIONS & ACTION CHECKLIST
## Companion to Master Project Plan v5.0

This document lists the information, approvals and accounts the Luxtronics client needs to provide. The developer cannot safely make these business decisions on the client's behalf.

## 1. Immediate actions

- [ ] Nominate one person who can approve scope, categories, pricing and launch decisions.
- [ ] Name who will maintain the code after launch, in which language, and a second technical person (C-43).
- [ ] Ask Sunsky to rotate the API secret and confirm the old secret has been revoked.
- [ ] Send Sunsky the API, image, pricing, availability and order questions in the master plan.
- [ ] Ask Sunsky for written confirmation of image-use rights and the API image-download quota.
- [ ] Confirm the client's Sunsky account tier and how the rolling 180-day purchase threshold works.
- [ ] Provide access to the current Luxtronics website, domain, analytics and Search Console.
- [ ] Provide the official logo, brand colours, fonts, product tone and approved images.

## 2. Business decisions

### Catalogue
- [ ] Approve the Launch range of 500–3,000 hand-picked products, sized after the compliance census (D-43). Everything else waits for the Growth and Scale gates.
- [ ] Confirm which categories should be prioritised for the first release.
- [ ] Confirm whether branded products may be sold and provide authorisation evidence where required.
- [ ] Approve the rules for products with unclear availability.
- [ ] Decide whether products without images can appear in search or category pages.

### Fulfilment
- [ ] Confirm whether Luxtronics already has stock in India.
- [ ] Confirm the warehouse/receiving address, if applicable.
- [ ] Confirm who will receive, inspect, label, pack and dispatch imported goods.
- [ ] Appoint a customs broker and confirm importer-of-record arrangements.
- [ ] Choose stocked, import-on-request, direct dropship, or an approved combination. The plan default is stocked plus request, quote, then pay (D-39, C-37).
- [ ] Approve realistic delivery ranges for each fulfilment type.
- [ ] Confirm that all orders are prepaid at Launch. COD is a Growth item (LUX-087).
- [ ] Approve cancellation, returns, replacement and refund rules.

### Pricing
- [ ] Approve target margin and minimum margin by category, the return and defect allowance, the per-order contribution floor and the minimum basket (D-45, C-44).
- [ ] Approve whether shipping is charged separately or included in the price.
- [ ] Confirm free-shipping threshold, if any.
- [ ] Confirm price ceilings for competitive categories.
- [ ] Provide current marketplace prices or competitor references where available.
- [ ] Ask the CA/customs broker to approve HSN, GST and import-cost assumptions.

### Customer experience
- [ ] Approve the storefront design and brand direction.
- [ ] Confirm guest checkout with OTP order lookup and no customer passwords at Launch (D-41). Accounts are a Growth item (LUX-086).
- [ ] Choose payment gateway.
- [ ] Choose domestic shipping provider.
- [ ] Decide when COD is considered (not before gate G7).
- [ ] Approve support email, phone and WhatsApp details.
- [ ] Approve customer-facing policies with a lawyer.

## 3. Accounts and documents

Provide or arrange these in client-owned accounts. Do not send passwords or API secrets in ordinary chat.

- [ ] Sunsky account and sales-manager contact.
- [ ] Cloud hosting account and billing owner.
- [ ] Domain/DNS account.
- [ ] GitHub repository access.
- [ ] Payment gateway account.
- [ ] Courier/shipping account.
- [ ] Business email.
- [ ] Analytics and Search Console access.
- [ ] GST and business registration details for the CA.
- [ ] IEC/import documentation, if required by the chosen import model.
- [ ] Product certificates, test reports and brand authorisations where applicable.
- [ ] Existing product catalogue or own-stock CSV, if Luxtronics has its own inventory.

## 4. Professional approvals

- [ ] CA: GST, HSN, invoices, tax and accounting treatment.
- [ ] Customs broker: import route, importer of record, duties and clearance.
- [ ] Compliance specialist: product-specific BIS/WPC/TEC requirements.
- [ ] EPR consultant: e-waste, battery and packaging obligations.
- [ ] Lawyer: e-commerce policies, privacy, returns, trademarks and import disclosures.
- [ ] Bank and CA: the route and cost for paying a foreign supplier, with a written answer (P-24, C-38).
- [ ] Compliance specialist: validate the compliance census (P-25).
- [ ] Insurance broker: product liability for the launch categories (P-26, C-39).

## 5. Budget approvals

Approve separate ceilings for:

- [ ] Development.
- [ ] Monthly hosting and software.
- [ ] Product image storage and delivery.
- [ ] Supplier purchases and working capital.
- [ ] Customs and international freight.
- [ ] Domestic shipping and returns.
- [ ] Professional and compliance services.
- [ ] Marketing.
- [ ] Optional AI product-content enrichment (Growth only).
- [ ] A funding line for the Sunsky balance and its top-ups (C-38).
- [ ] The stop criteria: the cash the Owner will spend before a formal review, and the numbers that end the project (C-41).

**Important:** Do not purchase full-scale hosting or terabytes of image storage before the pilot has measured the real requirement.

## 6. Client sign-off gates

These are the phase gates of §A11 and §32.1. The numbers are the same everywhere.

- [ ] Phase 0 (G0): business decisions, access, the rotated secret and the supplier questions.
- [ ] Phase 1: technical foundation demonstration.
- [ ] Phase 2 (G1): the 2,000–5,000 SKU pilot report, the soak-test result and the image-quota answer.
- [ ] Phase 3: the catalogue model, mapping and mirror checks.
- [ ] Phase 4 (G2): the catalogue website, search benchmark and product-page approval.
- [ ] Phase 5 (G3): the price rules, freight table, duty and GST confirmation, and compliance classes.
- [ ] Phase 6 (G4): payment, request-to-order and invoice test approval, in test mode; the request and quote rules signed (C-37).
- [ ] Phase 7 (G5, G6): the mock operating day, the manual supplier-order routine tested with one real small order, the order connector tested against a fake supplier, and production launch approval. No live `createOrder` is part of Launch.
- [ ] Phase 8 (G7): the Growth entry criteria (§A13, written by the Owner), then each Growth or Scale step only when its trigger fires.

The client should approve each gate in writing before the project moves into the next riskier stage.
