# Luxtronics: Master Question Register (Phase 3)

**Status:** Phase 3 output. Dated 13 Dec 2026. Both plan documents are unchanged.
**Purpose:** one list of every open question that stops, shapes or risks the plan: the 63 questions already in Part 2 §35, re-triaged, plus the new questions raised by the Phase 2 audit.
**Rule kept:** existing IDs (C-01…C-22, S-01…S-25, P-01…P-16) do not change. New questions continue each series. Nothing here is an answer. Every row is **OPEN** until the answer is filed (see "Recording answers").

**Sources:** Part 2 §35 (P2 L4539–4644), `02_FORENSIC_AUDIT.md` (finding IDs such as `L-01`), `03_SUNSKY_VERIFICATION_MATRIX.md`.

## 1. How the register works

### ID series

| Series | Who answers | Existing | New in this phase |
|---|---|---|---|
| **C** | Client / Owner (a business decision) | C-01…C-22 | C-23…C-36 |
| **S** | Sunsky (in writing) | S-01…S-25 | S-26…S-33 |
| **P** | A professional: CA, customs broker, lawyer, EPR or compliance consultant | P-01…P-16 | P-17…P-23 |
| **T** | The tech lead, by a measurement, test or spike (no outside party needed) | none | T-01…T-19 |
| **X** | Phase 5 research from primary sources (versions, vendor terms, public rules) | none | X-01…X-09 |

### Priority

- **P0:** blocks the pilot, a real-money action, or a legal exposure. Answer first.
- **P1:** blocks launch or a major design choice, but not the pilot start.
- **P2:** affects scale, polish or cost. Can wait with its default.

### Gates (when the answer is needed)

The two documents number their phases differently (audit finding N-02), so this register uses neutral gates. The mapping to Part 1 phases is indicative and will be fixed in the Phase 6 rebuild.

| Gate | Meaning | Roughly Part 1 phase |
|---|---|---|
| **G0** | Before any further build or purchase | Phase 0–1 |
| **G1** | Before the Sunsky connector and pilot import (2–5k SKUs) | Phase 2–3 |
| **G2** | Before images and search are built | Phase 4 |
| **G3** | Before prices and publish rules go live | Phase 5 |
| **G4** | Before checkout and payment (test mode, then live) | Phase 6 |
| **G5** | Before the first supplier order of any kind | Phase 6–7 |
| **G6** | Before public launch | Phase 7 |
| **G7** | Before scaling the catalogue | Phase 8 |

### Columns

`Default` is the working assumption the plan uses until the answer arrives. A default is not an approval.
`Links` shows the audit finding (`A-01`…`O-05`), the plan item, or the Sunsky matrix row the question comes from.

---

## 2. Top blockers (P0), in the order to answer them

| # | Question | Why it is first |
|---|---|---|
| 1 | **C-23** May any live `createOrder` call be made, and under what written Sunsky agreement? | A real-money action with no cancel API. Also contradicts S-17's own wording. (L-01) |
| 2 | **C-01 / C-08 / C-25 / P-05** Which fulfilment model, which warehouse, which existing-site promises survive, and who is the importer of record? | §13, the storefront copy, pricing, ETAs and compliance all depend on it. (G-01, G-02, E-02) |
| 3 | **S-13 / S-14 / P-12** Image quota and image-use rights. | Decides whether the pilot and Stage A can have images at all. (F19, I-07) |
| 4 | **S-03** Credential rotation, with written confirmation that the old secret is revoked. | The pair was shared in chat. (H-01) |
| 5 | **S-01 / T-01** Sustained request-rate limit. | The 27–33 h backfill rests on a result covering minutes. (C-01) |
| 6 | **S-15** What does `leadTimeLevel=1` mean for a valid product? | 40.6% of valid SKUs (880,557). Defines catalogue size and availability. (B-07) |
| 7 | **C-09 / C-34** Budget ceiling, rates and target date. | The two documents differ by up to 2× on time and have no development cost. (N-01, O-02) |
| 8 | **C-18** Business identity (entity, GSTIN, IEC status, bank). | Needed for invoices, imports and payment accounts. |
| 9 | **C-02 / C-24** Launch categories and the product positioning. | 73% of the catalogue is accessories; the plan's own price example does not suit cheap cases. (B-08) |
| 10 | **S-17 / S-18 / S-19** `createOrder` test method, cancellation and our own reference field. | No supplier order can be designed or tested safely without them. (L-05, L-06) |

---

## 3. Client / Owner questions (C)

### 3.1 Existing (C-01…C-22), re-triaged

| ID | Question (short) | Default until answered | Needed by | Pri | Links |
|---|---|---|---|---|---|
| C-01 | Fulfilment model: hybrid stocked + import-on-order? How many SKUs stocked at launch? | Hybrid; stock the top 200–500 SKUs | G0 | P0 | G-01, G-02 |
| C-02 | Launch categories (30–60) and size (25,000 or 50,000 products)? | `NONE`-class categories, 25,000 products | G0 | P0 | B-07, B-08, F19 |
| C-03 | Margin floors and price ceilings per category | Placeholder profiles in §12 | G3 | P1 | F-02, F-03 |
| C-04 | Cash on delivery: offer it, value range, fee? | Stocked only, ₹299–₹10,000, no fee | G4 | P1 | E-02 |
| C-05 | Returns policy: window, condition, who pays freight; are import items returnable? | The §13.7 proposal | G4 | P1 | G-05 |
| C-06 | Shipping fees; free shipping and the threshold | Free over ₹999 | G3 | P1 | E-02, F-02 |
| C-07 | Will Luxtronics sell branded goods, with which authorisations? | No branded goods; `withLogo` excluded | G1 | P1 | I-06, S-24 |
| C-08 | Stock budget and warehouse: own space or 3PL? | Storeroom at the registered Noida address | **G0** (advanced from Phase 4) | P0 | G-01, G-02 |
| C-09 | Budget and target launch date | Team of 3–4, 20 weeks | G0 | P0 | N-01, O-02 |
| C-10 | Currency switcher or INR only? | INR only | G4 | P2 | E-03 |
| C-11 | Accept excluding `leadTimeLevel=1` items until Sunsky explains? | Excluded | G1 | P1 | B-07, S-15 |
| C-12 | Prepaid incentive and COD refund method | Free shipping on prepaid; refunds to verified UPI or bank | G4 | P2 | L-08 |
| C-13 | Accounting and helpdesk tools (Tally / Zoho, Freshdesk / Zoho Desk) | Whatever the CA uses; else Zoho | G4 | P2 | P-04 |
| C-14 | Sell on Amazon, Flipkart, ONDC too? | Not before the scale phase | G7 | P2 | — |
| C-15 | Grievance Officer, DPDP contact, CERT-In point of contact | None (blocks launch) | G6 | P1 | I-04 |
| C-16 | Google Merchant availability for import items: `InStock` or `BackOrder`? | `BackOrder` with the ETA as date | G3 | P2 | G-03 |
| C-17 | AI enrichment: approve 200-product evaluation, then ~US$200 for 25,000? | Evaluation only | G3 | P2 | O-04 |
| C-18 | Business identity: legal entity, GSTIN, IEC status, invoice address, bank, brand rules | None (blocks build) | G0 | P0 | G-02 |
| C-19 | Access to the current site, analytics, Search Console | Migrate from a public crawl only | G6 (ask now) | P1 | E-02 |
| C-20 | When is Hindi wanted? | English at launch | G7 | P2 | — |
| C-21 | Object storage: R2, S3, or a split? | R2 for images; private documents in versioned S3 | G1 | P1 | J-02, O-01 |
| C-22 | Look and brand: the demo look, the Dark Luxury look, or both? | Demo look, light only | G1 | P1 | E-01, E-03 |

### 3.2 New (C-23…C-36)

| ID | Question | Default until answered | Needed by | Pri | Links |
|---|---|---|---|---|---|
| C-23 | **May any live `createOrder` call be made at all?** If yes: written Sunsky agreement, one low-value item, who approves, and what is the maximum financial loss accepted? If no: accept WireMock-only until Sunsky supplies a sandbox or a documented test method. | **No live call.** WireMock only. | G0 (decide), G5 (act) | P0 | L-01, L-05, S-17 |
| C-24 | **Positioning.** Is Luxtronics a premium "Electronics Edit" (rugged phones, ₹24,999–₹54,999), a broad accessories store, or both with separate ranges? What is the minimum selling price per product? | Both, with the premium range first; no product below a price floor set after F-01 | G0 | P0 | B-08, E-03 |
| C-25 | **Existing-site promises.** For each of: "genuine manufacturer stock", Pan-India COD, 2–4 day delivery, free shipping over ₹999, 7-day replacement with free reverse pickup, "zero deduction" returns: which products and which fulfilment model do they apply to? | Apply only to own-stock items. Remove from import-on-order pages. | G0 | P0 | E-02, G-01 |
| C-26 | **Minimum launch scope.** Launch first with own stock only (no import-on-order), with import-on-order added after the importer set-up works? | Phase the launch: own stock first | G0 | P1 | G-02, N-04 |
| C-27 | **Working capital.** How much cash may be committed to: the Sunsky prepaid balance, stocked inventory, customs duty and IGST in transit? | None approved | G0 | P0 | L-04, O-03 |
| C-28 | **Keeping API access.** Who buys from Sunsky to keep at least US$2,000 per rolling 180 days, and how? Is losing API access acceptable? | Purchases planned by the owner; alert at 20% headroom | G1 | P1 | O-03, S-05 |
| C-29 | **Operations team.** Who receives, inspects, labels, packs and ships? Hours? How many people? | One owner-led team at the Noida address | G0 | P1 | G-02 |
| C-30 | **Customer support.** Channels, hours and reply targets (email, phone, WhatsApp, helpdesk). | WhatsApp + email, business hours | G4 | P2 | — |
| C-31 | **Honest delivery ranges.** Approve ETA ranges per fulfilment type, using the formula's real range (12–27 days) rather than the quoted "10–20". | Show the formula's range, no single date | G3 | P1 | G-03 |
| C-32 | **Checkout when Sunsky cannot be reached.** Block import-line checkout (Part 2 §A6), or let it proceed with later verification (§13.2)? | **Block.** Follow §A6 | G4 | P1 | L-02 |
| C-33 | **Dropship scope.** Is direct supplier-to-customer shipping ever in scope (it changes privacy, customs and brand)? | Not in scope | G7 | P2 | H-04 |
| C-34 | **Development budget and team.** Ceiling in rupees, who builds, and what rate applies? Is a team of 3–4 available, or one developer with AI help? | Both options priced as ranges | G0 | P0 | N-01, N-05, O-02 |
| C-35 | **Frontend baseline.** Keep the uncommitted Vite prototype, or restore the committed Next.js app, or start fresh? Back up the prototype first. | Decide by the repository audit and one ADR | G0 | P0 | E-01 |
| C-36 | **Document method.** Approve making Part 2 the single authoritative plan, Part 1 referring to it by stable IDs, and a numbering map from old to new sections. | Approved by proceeding | G0 | P1 | A-01…A-07 |

---

## 4. Sunsky questions (S)

Send as **one email** from the client's account to the Sunsky sales manager (Part 2 §35.2). File answers word for word in `docs/sunsky/answers.md`.

### 4.1 Existing (S-01…S-25), re-triaged and amended

| ID | Question (short) | Amendment from this audit | Needed by | Pri | Links |
|---|---|---|---|---|---|
| S-01 | Allowed request rate and concurrency; is the empty-message error throttling? | **Add:** is there a rolling or burst window? The audit saw 0% errors for ~200 calls at 0.6–1 s, then 35% after ~10 min. What sustained rate is safe for 27–33 h runs? Does it differ per endpoint? | G1 | P0 | C-01, T-01 |
| S-02 | Second key for staging? | — | G1 | P1 | — |
| S-03 | Key rotation, and confirmation the old key is revoked | **Add:** who rotates (client or Sunsky) and the time of revocation, in writing | G0 | P0 | H-01 |
| S-04 | Restrict the key to our server IPs? | — | G4 | P2 | J-04 |
| S-05 | API access if 180-day purchases fall below US$2,000; grace period? | **Add:** the website says "purchase amount **or balance**". Which orders count (paid, shipped, delivered)? When is the tier re-evaluated? | G6 | P1 | O-03 |
| S-06 | Time zone of `gmtModified` and other stamps | **Add:** the audit found conflicting signals (UTC−5 in an image-list echo, GMT+8 on the website) | G1 | P1 | C-03, M-03 |
| S-07 | Is `gmtModifiedStart` inclusive or exclusive; precision? | Also answerable by test (T-02) | G1 | P1 | B-04 |
| S-08 | Confirm the ~1M-result window and the recommended full sync | — | G1 | P1 | B-04 |
| S-09 | Does a level-2 `categoryId` return its child categories' products? | Also answerable by test (T-03) | G1 | P1 | B-04 |
| S-10 | Why do category totals exceed the global total by 988? Multi-category membership? | — | G1 | P2 | B-06 |
| S-11 | When are changes published? Late changes with older stamps? Re-scan window? | **Add:** how often does a mass re-stamp like 10/14/2026 happen? | G1 | P1 | D-03, D-04 |
| S-12 | Meaning of `goodsType`, `packType`, `packInclude`, `leadTime`; is `keyword` supported? | — | G1 | P2 | C-04 |
| S-13 | Do `getImages` downloads count against the non-watermark allowance; API allowance; hotlinking `img.diylooks.com`? | **Add:** is the unit one `itemNo` or one group? Do shared `_B` group images count once? What purchase level gives unlimited? | G1 | P0 | I-07, §4 of matrix |
| S-14 | Written permission to store, resize and show images and text (site, Google Shopping, social) | Pair with P-12 for the wording | G1 | P0 | I-07 |
| S-15 | Stock quantities? Meaning of `leadTimeLevel=1` for a valid product | **Add:** what does `createOrder` do for an item at level 1? | G1 | P0 | B-07 |
| S-16 | How is the account discount calculated; bulk fetch? | **Add:** is it fixed per tier, per category or per item? | G3 | P1 | F-06 |
| S-17 | Approved method to test `createOrder`; sandbox; free cancellation of a test order | Wording to fix: S-17 says "we never test against live ordering (D-16)", but D-16 does not say that and §9.10(7) plans a live test | G5 | P0 | L-01 |
| S-18 | How to cancel or change an order, request returns, receive refunds or credit | **Add:** cancellation window and whether an unpaid order expires on its own | G5 | P0 | L-01, G-05 |
| S-19 | Can we pass our own order reference (`siteNumber`)? Are repeats rejected? | Critical for matching an `UNKNOWN_OUTCOME` | G5 | P0 | L-06 |
| S-20 | With `shipment=drop`, are invoices and price tags left out? Our brand on the packing slip? | Only needed if dropship is ever in scope (C-33) | G7 | P2 | H-04 |
| S-21 | Register our callback URL; are payloads signed? | — | G5 | P1 | H-02 |
| S-22 | Source IP addresses of callbacks | — | G5 | P2 | H-02 |
| S-23 | India duties and taxes (`taxAmount`); which shipping ways are DDP or DDU? | Feeds pricing directly | G3 | P0 | F-08 |
| S-24 | Which products need a resale licence; India restrictions? | — | G3 | P1 | I-06 |
| S-25 | Per product: BIS R-numbers, WPC ETA, test reports, battery MSDS and UN38.3, certificates of origin | **Add:** HS code and country of origin per product | G3 | P1 | I-01 |

### 4.2 New (S-26…S-33)

| ID | Question | Default until answered | Needed by | Pri | Links |
|---|---|---|---|---|---|
| S-26 | **Consolidated freight.** Is `getPricesAndFreights` freight calculated on total basket weight? What are the minimum charges for a multi-line order to India, and do rates drop at order weight bands? | Quote per basket in the pilot (see T-10) | G3 | P0 | F-01, G-04 |
| S-27 | **Quote validity.** How long does a quoted price hold before `createOrder`? Does `createOrder` re-price? | Re-quote immediately before submit; 3% tolerance | G5 | P1 | L-07 |
| S-28 | **Order creation behaviour.** What does `createOrder` return for an out-of-stock, level-1 or below-MOQ line? Are partial orders possible? | Unknown; WireMock stubs mark this `[Documented]` | G5 | P0 | L-05 |
| S-29 | **Status 4.** What is "Hidden (too old)": when is it assigned, can it reverse, and why do zero products carry it? | Quarantine unknown statuses | G1 | P2 | B-05 |
| S-30 | **Declared values.** Can the commercial invoice value and HS codes be set or checked per order for India customs? | Not assumed | G5 | P1 | F-08 |
| S-31 | **Wholesale damage and shortage claims.** Window, evidence and remedy (credit, re-send, refund) for goods that arrive damaged, short or not as described. | Claims raised through the sales manager | G5 | P1 | G-05, L-08 |
| S-32 | **Older timestamps.** Do `status=2` and `status=3` products carry `gmtModified` values older than 10/14/2026? | Test it (T-04) | G1 | P2 | B-03 |
| S-33 | **Hidden fields.** Please confirm whether the account-discounted price can ever differ per quantity tier, and whether `priceList` tiers are before or after the account discount. | Treat `priceList` as list price | G3 | P2 | F-06 |

---

## 5. Professional questions (P)

### 5.1 Existing (P-01…P-16), re-triaged and amended

| ID | For | Question (short) | Amendment | Needed by | Pri | Links |
|---|---|---|---|---|---|---|
| P-01 | CA | HSN codes and GST rates for launch categories | — | G3 | P1 | F-08 |
| P-02 | CA | Invoice and credit-note formats and series; when do e-invoicing and e-way bills apply | — | G4 | P1 | I-04 |
| P-03 | CA | Are we outside GST TCS and income-tax TDS as an inventory seller? | — | G4 | P2 | — |
| P-04 | CA | Booking import costs, import IGST, the Sunsky balance and bills; bank documents | **Add:** is import IGST creditable for our registration and when; working-capital timing | G4 | P1 | L-04, F-08 |
| P-05 | Customs broker | Courier or air cargo; importer of record; straight-to-customer or via our address | — | **G0** | P0 | G-02 |
| P-06 | Customs broker | Duty rates per HSN; anti-dumping or safeguard duties | **Add:** is Sunsky's category `hsCode` a usable starting point | G3 | P0 | F-08, F-09 |
| P-07 | Customs broker | Border checks (BIS, WPC, labels); importer details on the package | — | G5 | P1 | I-04 |
| P-08 | Lawyer | Month and year of import unknown before import: what to show on the product page | **Add:** MRP and country of origin also absent from Sunsky data; which fields are required before a sale | G3 | P0 | I-01 |
| P-09 | Lawyer | Policy pack | — | G6 | P1 | E-02 |
| P-10 | Lawyer | DPDP notice, consent, retention, breach, children, processor contracts | — | G6 | P1 | H-04 |
| P-11 | Lawyer | Using device brand names in titles; takedown procedure | — | G3 | P1 | I-04 |
| P-12 | Lawyer | What Sunsky's written image and text permission must say | — | G1 | P0 | I-07 |
| P-13 | Lawyer | Do checkout choices meet the E-Commerce Rules and the dark-pattern guidelines? | **Add:** the ETA wording and any "genuine stock" claim | G4 | P1 | E-02, G-03 |
| P-14 | EPR consultant | Which EPR registrations, by when, targets and costs | **Add:** define "at scale" (rows 11–13) and say whether the first battery product can be sold before registration | G3 | P1 | I-02, I-03 |
| P-15 | Compliance consultant | Per launch category: BIS CRS, WPC ETA, TEC MTCTE; verifying a manufacturer's registration | — | G3 | P0 | I-06 |
| P-16 | Compliance consultant | Registration path if we sell under our own brand | — | G7 | P2 | — |

### 5.2 New (P-17…P-23)

| ID | For | Question | Default until answered | Needed by | Pri | Links |
|---|---|---|---|---|---|---|
| P-17 | Lawyer | Can the storefront and marketplace copy say "genuine", "brand-sealed" or "genuine manufacturer stock" for goods sourced from Sunsky? What proof is needed? | Do not use those phrases for import items | G3 | P0 | E-02 |
| P-18 | Compliance consultant | **Classification process.** Who classifies Sunsky's 3,416 categories into the compliance classes, with what evidence? Review the first 60 launch categories. | Default-deny: anything not clearly `NONE` is blocked | G3 | P0 | I-06 |
| P-19 | Lawyer | Refund timing wording: is "refund initiated within 24 h, credited in 5–7 working days" sufficient for supplier non-delivery? | Use that wording | G4 | P1 | L-03 |
| P-20 | Lawyer | If dropship were ever added, is the Sunsky parcel flow a cross-border transfer needing a processor agreement? | Not in scope | G7 | P2 | H-04 |
| P-21 | CA | Valuation, declared value and price-point strategy for low-value imports: any risk from invoices that differ from the selling price? | None assumed | G3 | P1 | F-08 |
| P-22 | Lawyer | Is the "Luxtronics" mark clear in classes 9 and 35, and what does a conflict search show? | Search before filing | G1 | P1 | I-04 |
| P-23 | Compliance consultant | Sampling plan: how many items per supplier batch must be checked before sale (labels, certificates, battery warnings)? | 100% of the first batches | G5 | P2 | G-02 |

---

## 6. Technical measurements and spikes (T)

These are answered by us, not by an outside party. Each has an owner (tech lead unless noted), a method and a pass rule. Run read-only Sunsky calls only, at the proven slow rate, from a backend secret, never from a laptop with the real key.

| ID | Question | Method | Pass rule | Needed by | Pri | Links |
|---|---|---|---|---|---|---|
| T-01 | What sustained request rate is safe? | Soak test: one call per 1.5 s for at least 6 hours, then trial 1.2 s and 2.0 s; log empty-message errors by minute | Error rate below 0.5% over 6 h; document any window | G1 | P0 | C-01 |
| T-02 | Is `gmtModifiedStart` inclusive? | Probe a known timestamp and compare adjacent pages | Result recorded with the fixture | G1 | P1 | S-07 |
| T-03 | Does a level-2 `categoryId` include its children? | Compare counts of a level-2 category with the sum of its children | Equal or documented difference | G1 | P1 | B-04, S-09 |
| T-04 | Do `status=2` and `status=3` products carry older timestamps than 10/14/2026? | Walk a sample partition from 01/01/2000 | Earliest stamp per status recorded | G1 | P1 | B-03 |
| T-05 | What is the latency from the production region? | Repeat the audit's latency set from AWS Mumbai | p50 and p95 recorded | G1 | P2 | C-02 |
| T-06 | Do variant groups contain unrelated items? | Review 200 random groups | Under 2% defects, else add a split rule | G1 | P1 | B-09 |
| T-07 | Can a product appear in more than one category? | Search for repeated `itemNo` across the 20 top-level categories (sample) | Rule decided | G1 | P2 | B-06 |
| T-08 | Which search engine fits? | Benchmark PostgreSQL full-text and Meilisearch on 10k, 100k and 1M documents (latency, RAM, rebuild time) | p95 ≤ 100 ms at the stage's size | G2 | P1 | J-03, K-03 |
| T-09 | Does the lean database cope with the nightly burst? | Replay a recorded burst of about 50,000 changes against the lean instance | No lag above the agreed limit | G1 | P1 | K-01 |
| T-10 | What does freight really cost per basket? | Read-only `getPricesAndFreights` quotes for baskets of 1, 3, 10 and 30 items across weight bands | A freight-per-kg table by basket size | G3 | P0 | F-01, S-26 |
| T-11 | What is the real account discount? | At least 500 quotes across categories and price bands | Median and spread per category | G3 | P1 | F-06 |
| T-12 | What is the real state of the repository? | Audit `frontend/` (committed vs working tree) and the Vite prototype; list what each contains | ADR written | G0 | P0 | E-01, C-35 |
| T-13 | How fast can a bulk rule change be applied? | Apply a 20,000-SKU change in staging, measure search lag | Documented throughput and exception rule | G2 | P2 | K-02 |
| T-14 | Does the delta job survive a mass re-stamp? | WireMock replay of 2M changes | Falls back to partitioned re-walk without loss | G1 | P1 | D-03 |
| T-15 | Do the sync, image and sampler jobs fit in 24 hours? | Simulate the lane schedule with measured rates | A daily time budget table | G1 | P1 | D-02 |
| T-16 | Is Sunsky's `hsCode` a useful hint for the duty table? | Compare 50 category hs codes with the broker's list | Hit rate recorded | G3 | P2 | F-09 |
| T-17 | How many image ZIPs does a PDP really need? | Review whether the lead variant's images plus shared `_B` group images are enough | Quota need per group decided | G2 | P0 | S-13, matrix §4 |
| T-18 | What exactly is the freshness measure? | Define the SLI (for example: time from `gmtModified` to live, excluding Sunsky's publication delay) and the pilot baseline | SLI written; targets set after the pilot | G1 | P1 | D-01 |
| T-19 | Is the current `getHotItems` list useful as a seed? | Compare the India list to category counts and compliance classes | Share usable for Stage A | G2 | P2 | — |

---

## 7. External fact verification (X), for Phase 5

Primary sources only. Where none is found, the claim is marked OPEN and stays out of the documents as a rule.

| ID | Verify | Primary source type | Feeds | Pri |
|---|---|---|---|---|
| X-01 | Java, Spring Boot, Spring Modulith, PostgreSQL, Next.js, React, Valkey, Meilisearch: GA status, support end dates | Vendor release and support pages | A-08 | P0 |
| X-02 | Meilisearch Community vs Enterprise: replication and sharding | Vendor docs and licence | J-03 | P1 |
| X-03 | BIS CRS product list; WPC ETA scope; TEC MTCTE scope | BIS, DoT and WPC official pages | I-01, I-04 | P0 |
| X-04 | Legal Metrology (Packaged Commodities) rules for imports; E-Commerce Rules 2020; CCPA dark-pattern guidelines | Gazette, DoCA and CCPA sites | I-01, I-04 | P0 |
| X-05 | E-waste, battery and plastic packaging EPR: who must register, thresholds, dates | CPCB and MoEFCC | I-02, I-03 | P1 |
| X-06 | DPDP Act 2023 and Rules 2025 phase-in; CERT-In 2022 directions | MeitY and CERT-In | I-04, H-03 | P1 |
| X-07 | GST: invoice and credit-note rules and deadlines; e-invoice and e-way bill thresholds; HSN rates for launch categories; import IGST treatment | CBIC and GST portal | F-08 | P0 |
| X-08 | Customs duty structure (BCD, SWS) for launch categories; courier import rules | CBIC and ICEGATE | F-08 | P0 |
| X-09 | Pricing and terms: Razorpay, Shiprocket, MSG91, WhatsApp BSP, Vercel log drains, Cloudflare, AWS (Mumbai), Anthropic API and Batch | Vendor pricing pages | H-03, O-01, O-04 | P1 |

---

## 8. Dependency view (what unlocks what)

```
G0  C-23 · C-24 · C-25 · C-01/C-08 · C-09/C-34 · C-18 · C-35 · S-03 · P-05
        │
        ▼
G1  S-01+T-01 · S-13/S-14/P-12 · S-15 · S-06/S-07/S-09 (+T-02..T-04) · T-14/T-15/T-18
        │          (decides: pilot size, sync design, image plan, catalogue size)
        ▼
G2  T-08 (search) · T-17 (images per product) · C-21 storage
        │
        ▼
G3  S-23/S-26 + T-10 + P-06/X-07/X-08 (price) · P-08/P-15/P-17/P-18 (what may be shown and published)
        │
        ▼
G4  C-04/C-05/C-31/C-32 · P-02/P-13/P-19 (checkout rules and invoices)
        │
        ▼
G5  S-17/S-18/S-19/S-28 · C-23 answer · P-07 (first supplier order, if allowed at all)
        │
        ▼
G6  C-15 · P-09/P-10 · S-05 · C-19 (launch)
        │
        ▼
G7  C-14 · C-20 · C-33 · P-16 · P-20 (scale)
```

## 9. Recording answers (from Part 2 §35.4, kept)

- Client decisions: signed off by the Owner and dated. Architecture-shaping ones also get an ADR in `docs/architecture/adr/` (the folder does not exist yet; audit finding A-03 notes the path conflict with the `docs/adr/` named in §35.4, to be unified in Phase 6).
- Sunsky answers: `docs/sunsky/answers.md`, quoted word for word with date and sender.
- Professional advice: `docs/compliance/` as the signed advice or a dated summary.
- Test results (T): `docs/spikes/T-nn.md` with method, data and pass or fail. No Sunsky credential, signature or customer data in any file.
- Each answer moves its statement in the plan from [Open] or [Assumption] to [Confirmed] or [Decision] in Phase 6.

## 10. Counts

Counted by script from the tables above (one row per ID, no duplicates, no gaps in any series):

| Series | P0 | P1 | P2 | Total | Of which new in this phase |
|---|---|---|---|---|---|
| C Client | 11 | 16 | 9 | 36 | 14 (C-23…C-36) |
| S Sunsky | 11 | 14 | 8 | 33 | 8 (S-26…S-33) |
| P Professional | 7 | 12 | 4 | 23 | 7 (P-17…P-23) |
| T Technical | 4 | 10 | 5 | 19 | 19 |
| X External fact | 5 | 4 | 0 | 9 | 9 |
| **Total** | **38** | **56** | **26** | **120** | **57** |

The 63 existing questions (C 22, S 25, P 16) keep their IDs. 22 of them carry an amendment from the audit: S-01, S-05, S-06, S-07, S-09, S-11, S-13, S-15, S-16, S-17, S-18, S-20, S-25, P-04, P-06, P-08, P-13, P-14, and the re-prioritised C-08 (moved to G0), C-11, C-16, C-21.

## 11. Limits of this register

- Priorities and defaults are the assistant's proposal. The Owner may re-rank any row.
- The G-gates are not yet reconciled with either document's phase plan (finding N-02); that happens in Phase 6.
- X-rows are not answered here. No external legal, tax or version claim in this register has been verified; each is tagged for Phase 5.
- Some P-rows may merge once a professional is engaged (for example P-05 and P-07 with one customs broker).
