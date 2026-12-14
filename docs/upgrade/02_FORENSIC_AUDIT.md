# Luxtronics: Forensic Audit Register (Phase 2)

**Status:** Phase 2 output. Dated 13 Dec 2026. Neither source document was changed.
**Scope:** areas A–O of the upgrade brief, applied to Part 1 (Developer Handbook v1.0) and Part 2 (Master Plan v3.1).
**Not covered here:** the master question register (Phase 3), the architecture challenge (Phase 4), and external fact checking (Phase 5). Where a finding needs an outside source, it is tagged **[P5]** and handed to Phase 5. This file does not state any tax, customs or legal rule as true.

**Companion file:** [03_SUNSKY_VERIFICATION_MATRIX.md](03_SUNSKY_VERIFICATION_MATRIX.md) holds the area C detail.

## How to read this register

- **IDs:** `{area letter}-{number}`. Area F is pricing, so the pricing findings are F-01 onward.
- **Severity**
  - **Critical:** a real-money, legal or data-loss exposure, or something that stops the plan being usable.
  - **High:** a contradiction or gap that would send a developer or the owner the wrong way.
  - **Medium:** a weakness that needs fixing before the plan is called complete.
  - **Low:** polish or a minor risk.
- **Evidence references:** `P1 §n` Part 1 section. `P2 Ln` a line in Part 2. `AUD §n` the Sunsky audit. `SITE` the existing-site audit. `NP` is `newplan.md`.
- **Calculations** are marked "Calc". They use the plan's own inputs unless stated, and are illustrative.

## Findings verified before the register

| Check | Result |
|---|---|
| `newplan.md` against Part 2 section B | Same text. The only differences are the removed v2.0 front matter and the appended sections C–E |
| Part 1 §22 (embedded) against Part 2 §8–§30 and §32 | Identical (ratio 1.0 after whitespace normalisation), about 2,460 lines |
| Part 2 cost tables, arithmetic | §22.10 AWS subtotal 840–1,185 and total 930–1,400 re-add correctly |
| Part 2 pricing example arithmetic | ₹376.74 landed, ÷ 0.5264 = ₹715.69, × 1.18 = ₹844.51 re-add correctly (the goods line uses a rounded 2.63) |
| Part 2 Stage A search sizing | 3,699 sampled SKUs in 1,439 groups = 2.57 SKUs per group, consistent with "2.17M SKUs to about 0.85M pages" |

---

## A. Document consistency and integrity

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| A-01 | **Critical** | The superseded v2.0 design is still present as normal body text in both documents. The correction layer (P2 §A, P1 §0–21, §23) sits on top. A developer reading §13 or §22 gets the replaced design. | P2 section B = NP body. P1 §22 = P2 §8–§30, §32 | Rebuild so each rule exists once, in the authoritative section |
| A-02 | High | Part 1 has section-number collisions (new §22 and §23 versus embedded §22 Infrastructure and §23 Performance) and cross-references to sections it does not contain (§21, §31, §35, Appendices C/D/E, §6.4, §7.4, §3.4). | P1 §22–§24 | Keep one numbering scheme; replace copies with links by stable ID |
| A-03 | High | Authority rules conflict. P1 says Part 2 wins. P2 §A says it overrides later text. P2 §C1 says Part 1 controls implementation. §C1 points to `docs/architecture/adr/`, which does not exist. | P2 L15–82, L5196–5203; `docs/` listing | One precedence table, and create the ADR folder in Phase 6 |
| A-04 | High | Two different `AGENTS.md` texts. P2 §31.4 mandates reading `docs/newplan.md`, which P1's document tree no longer lists. | P1 §20.1; P2 §31.4 | One canonical text |
| A-05 | High | Evidence labels are used inconsistently. Five F-facts are labelled [Confirmed] where the audit's evidence is narrower (F6, F7, F11, F20, F29). §6.6 labels "one call per 1.5 s" and "24–48 h re-scan" as "Measured". | P2 L410–424, L617–618; matrix | Re-label per the matrix; define MEASURED as "n and window stated" |
| A-06 | Medium | Version labelling is inconsistent. Section E says "Companion to Master Project Plan v3.0" in a v3.1 file. P1 says it derives from v2.0 and "reviewed v3.0". Appendix F's change log has only a 2.0 row. | P2 L5257, L5152–5154 | One change log covering all versions |
| A-07 | Medium | Appendix F says "never renumber" while the brief requires resolving contradictions in place. These conflict. | P2 L5144–5147 | Use a numbering map from old IDs to new IDs rather than renumbering silently |
| A-08 | Medium | Platform versions are pinned inconsistently. D-05 says PostgreSQL 19 shipped in Nov 2026, yet every document and the test setup use 18. §38 cites Spring Boot 4.2.0-**RC1** while the text says "4.2.x". P1 says "current LTS, no previews". | P2 L460, L5177; P1 §2.3 | **[P5]** verify GA and support dates, then pin one table |

## B. Catalogue and supplier data

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| B-01 | High | "Mirror everything (~3.4M rows)" conflicts with the backfill, which never loads deleted SKUs. The mirror therefore cannot be "within ±0.5% of Sunsky" if "Sunsky" means the all-status total of 3,367,003 (it includes 288,603 deleted). The completeness comparison has no defined denominator. | P2 L1023, L4172, L5087; AUD §1 | Define completeness per status and per partition |
| B-02 | High | The backfill assertion `count ≥ 0.995 × total` still exists. Part 2 §A3 and P1 §5.4 reject a flat threshold. Calc: 0.5% of the largest partition (233,364) allows 1,166 unexplained SKUs. | P2 L1046, L1079; P2 §A3 (L41); P1 §5.4 (L492) | Replace with "every gap explained or ticketed" |
| B-03 | Medium | The backfill start `t0 = 10/14/2026 00:00:00` is hard-coded. The audit established 10/14/2026 09:29:28 as the earliest **valid** `gmtModified` only. Out-of-stock (911,381) and deleted rows may carry older stamps, so a `status=3` pass from that date could silently miss them. | P2 L1033; AUD §12 | Start from `01/01/2000` for every status pass, or test it in the Phase 1 spike |
| B-04 | Medium | The backfill method differs from the audit's recommendation, and depends on an untested assumption (a second-level `categoryId` includes its children). | P2 L1018–1023; AUD §12; matrix F13 | Spike with evidence, then choose |
| B-05 | Medium | Sunsky's documented status 4 ("Hidden, too old") is not in the plan's status model. Today it returns 0 rows. | AUD §4, §6.2; P2 L1299 | Name it; treat as quarantine |
| B-06 | Medium | The "SKU may sit in more than one category" explanation for the 988-row overlap is a hypothesis. The audit withdrew its own explanation and marks the cause Unknown. The data model relies on it. | AUD §8.1; P2 L436 | Test with a sample before finalising the schema |
| B-07 | **High** | The default policy hides `leadTimeLevel=1` SKUs. Calc: 2,167,019 − 880,557 = **1,286,462** valid SKUs remain. Stage sizes (25–50k, 250k, ~1M) and "0.85M pages" are not recomputed on that base. | P2 L1675; AUD §11 | Recompute every stage size |
| B-08 | **High** | The safest compliance class (`NONE`: cases, mounts, stands) is also the least commercially viable under the plan's own pricing example (₹849 versus an assumed ₹199–499 market range). 73% of the valid catalogue is phone, Apple and Samsung accessories. The plan leans Stage A on `NONE` categories. | P2 L1602, L2691; AUD §7 | Phase 4 to test the "premium electronics" thesis against this catalogue |
| B-09 | Medium | Variant model: `modelLabel` is messy free text, one dimension only; D-03 treats a Sunsky group as one product. "Groups may mix unrelated items" is listed only as a revisit trigger, not tested. | P2 L458; AUD §10 | Sample-test group integrity in the pilot |

## C. Sunsky API claims (see the matrix)

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| C-01 | **High** | The rate-limit design rests on F6. The audit saw **0% errors for the first ~200 calls at 0.6–1 s**, then 35% after about 10 minutes. The 1.5 s result covers minutes. That points to a sustained-rate or window limit. The 27–33 h backfill at 1.5 s is untested. | AUD §19, §14.3; matrix F6 | Plan a multi-hour soak test before relying on the number |
| C-02 | Medium | Latency figures come from one residential Windows connection. Production latency from AWS Mumbai is unmeasured. | AUD §19 | Re-measure from the target environment |
| C-03 | Medium | Time zone: the audit found conflicting signals (UTC−5 echo, GMT+8 website). The plan records only the Shanghai assumption. | AUD §3.2; P2 L416 | Record both; ask Sunsky (S-06) |
| C-04 | Medium | Nine audit facts are not used by the plan (hsCode, status 4, HTTP 500 stack pages, `pageSize=1` anomaly, and others). | Matrix §3 | Fold into the connector spec and tests |

## D. Data engineering

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| D-01 | High | Freshness is specified three ways: no SLA until measured (§A3); "95% within 2 h" as a KPI, a sprint gate and a launch gate; and a 15-minute delta job with a 2 h lag alert. The measurement point is undefined. Sunsky publishes in a nightly burst, so lag from `gmtModified` cannot be separated from Sunsky's own publication delay. | P2 L41, L374, L1003, L2863, L4172, L4227, L5087 | Define the SLI first, set targets after the pilot |
| D-02 | Medium | There is no capacity model. At one call per 1.5 s plus 4.2 s response, a sequential searcher manages about 15,000 search pages a day. The plan runs a backfill (~38–46 h of pure API time), image fetch (15–19k ZIPs/day) and daily samplers on the same limiter. Calc only, but no lane schedule shows these fit. | P2 L1005–1029, L2154 | Build a day-by-day lane simulation |
| D-03 | Medium | A mass re-stamp, like the one on 10/14/2026, is not handled in the delta job. A global `status=-1` cursor would face more than 1M changes and the 1M cap. Clamp detection is described only for the backfill. | AUD §12; P2 L1018, L1053–1058 | Add a fallback to partitioned re-walk |
| D-04 | Medium | The late-arrival window (24–48 h) rests on **5** observed late products. The plan's own rule shrinks the window to 24 h after 30 clean days. | AUD §28.2(3); P2 L1058 | Keep as a proposal; label it |
| D-05 | Low | The `lastHash` clamp check only compares two consecutive pages. | P2 L1039–1040 | Acceptable for partitions under the cap; note the assumption |
| D-06 | Medium | `pageSize=1` is used for totals. The audit found a deep-page `pageSize=1` row mismatch. Counts are fine; reads are not. | AUD §28.2(4); P2 L1034 | Document as "counts only" |

## E. Storefront and customer experience

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| E-01 | High | The frontend baseline is unresolved. P1 §1.2 requires an ADR choosing Vite or Next.js. P2 decides Next.js 16 (D-09, §27). Git shows the committed Next.js app deleted and an untracked Vite prototype. | P1 §1.2; P2 L233; git status | Repository audit, then one ADR. Back up the prototype first. |
| E-02 | **High** | The live site promises "genuine manufacturer stock", "Pan-India cash on delivery", "free shipping over ₹999, delivered in 2–4 business days", "7-day replacement with complimentary reverse pickup" and "zero deduction on genuine returns". The plan's import-on-order model (10–20+ days, prepaid only, change-of-mind per client policy, mostly generic supplier goods) contradicts several of these. | SITE §3.2, §3.6, §5; P2 L1658–1666 | Reconcile copy to the approved fulfilment model before any page ships |
| E-03 | Medium | The brand is "The Electronics Edit", with three featured rugged phones at ₹24,999–₹54,999. The supplier catalogue is dominated by low-price cases. The two do not describe the same store. | SITE §3; AUD §7 | Decide the range architecture (see B-08) |
| E-04 | Low | Reviews and ratings are hidden until Phase 7, and Sunsky's sold counts and ranks are not in the API. The storefront will launch without social proof. | P2 L3727; AUD §16 | Accept explicitly |

## F. Pricing and unit economics

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| F-01 | **High** | The worked example's freight (0.06 kg × US$10/kg = US$0.60) is far below the audit's single-item quote (US$3.13 cheapest for 0.12 kg, about US$26/kg). At 100 units the audit's quotes are about US$6.6–7.9/kg. **Calc:** with the plan's other inputs and freight set to US$3.13, the price goes from ₹849 to about **₹1,480** (assessable ₹528.76, duty 22% ₹116.33, landed ₹660.09, ÷ 0.5264, × 1.18). The US$10/kg figure holds only if freight is genuinely consolidated. | P2 L1587–1596; AUD §11 | Model freight by batch size; show both cases |
| F-02 | Medium | One worked example only. There is no scenario set (price bands, weights, fulfilment modes, battery items) and no sensitivity analysis. | P2 L1579–1614 | Add at least five scenarios with ranges |
| F-03 | Medium | The 25% "target margin" is a share of the pre-GST selling price (margin on price). The formula does not say so, and the client may read it as markup. | P2 L1571–1572 | Label and show both measures |
| F-04 | Low | The Razorpay fee (2.36%) is applied to net price, but it is charged on the gross amount. **Calc:** this understates the price by about ₹7 (0.8%) in the example. | P2 L1555, L1593 | Compute the fee on gross |
| F-05 | Medium | Freight uses actual pack weight only. Chargeable (volumetric) weight and carrier minimum slabs are not in the formula. | P2 L1567 | Add chargeable weight |
| F-06 | Medium | The 5% default account discount comes from **13** quotes. The sampler J8 corrects it daily, but the first prices ship on the default. | AUD §11; P2 L1547 | Seed J8 before any price is published |
| F-07 | **High** | The unit test fixes the §12.3 illustrative example as the pricing oracle (₹849). Illustrative inputs become "truth". | P2 L3025; LUX-033 | Test the formula with named fixtures, not a headline number |
| F-08 | Medium | Duty (BCD 20% + SWS), IGST treated as creditable, and "GST 2.0 → 18%" are assumptions. They are labelled illustrative, but nothing says who signs them off before launch. | P2 L1551–1553 | **[P5]** and CA / customs broker sign-off |
| F-09 | Low | Category `hsCode` from Sunsky could seed the duty table (a hint only). | AUD §6.1 | Use as input to the broker review |

## G. Fulfilment and delivery promise

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| G-01 | **High** | The Noida warehouse, hybrid model, 2–4 day delivery, 7-day replacement and Shiprocket flow are the baseline of §13 and the storefront. Part 2 §1.5 and §A6 call them "to be confirmed". | P2 L1654–1666, L1672; §A6 | Rebuild §13 as a decision tree with the unconfirmed model clearly marked |
| G-02 | High | The import-on-order chain needs an importer of record, IEC, customs broker, a receiving and QC team, an importer labelling step and per-order packing. None is confirmed. | P2 L2653–2654; Section E | Make these explicit launch dependencies |
| G-03 | **High** | The published "about 10–20 days" for import lines cannot be derived from the plan's own ETA formula. **Calc, plan's example ranges:** 1–3 processing + 0–1 batch wait + 7–12 transit + 2–4 customs + 1 QC + 1–6 domestic = **12–27 days**. With Sunsky's cheapest method (YanWen, 10–15 days, AUD §11) the range is **15–30 days**. | P2 L1661, L1687–1695; AUD §11 | Reconcile; honest ranges are an E-Commerce Rules point |
| G-04 | Medium | One supplier batch per day means a low-volume store will pay minimum-freight rates on small batches. The consolidation assumption behind F-01 needs volume. | P2 L1706–1712 | Model freight at pilot volumes |
| G-05 | Medium | Returns for imported goods: Sunsky has no return API. The plan says replace or refund if defective, with change-of-mind "per client policy". Cost and supplier recourse are not modelled. | P2 L1663; AUD §17 | Decide the return policy by fulfilment model |
| G-06 | Medium | EU-warehouse items to India offered only "Pick up". Battery items restrict the shipping methods. The plan publishes only CN, but quotes are the only proof per item. | AUD §11; P2 L427 | Add to the checkout re-quote rules |

## H. Security and privacy

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| H-01 | **Critical** | The Sunsky key and secret were shared in a chat. Rotation (LUX-010) is the first task. This register cannot confirm it has happened. | AUD §3.1; P2 L2586 | Owner to confirm rotation in writing. Never place the pair in any document. |
| H-02 | Medium | Callbacks are unsigned. The plan uses a path token, an IP allowlist "if published" [Open], and treats a callback as a hint, re-reading the order through the API. This is sound. The token appears in URLs and so in logs. | P2 L1094–1101 | Redact path tokens in logs |
| H-03 | Medium | CERT-In log retention in India includes a Vercel Log Drain to Firehose to S3. That path is **not in the running-cost table**, and plan eligibility for log drains is unchecked. | P2 L2619; L2879–2892 | **[P5]** vendor check, then cost it |
| H-04 | Medium | The DPDP processors list omits Sunsky. If dropship is ever enabled, customer address data goes to a supplier in China. | P2 L2608; L1660 | Treat dropship as a separate legal decision |
| H-05 | Low | The audit handled order and bill data containing personal information correctly (not copied into the repository). | AUD §25 | Keep this rule in `AGENTS.md` |

## I. Compliance and legal

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| I-01 | **High** | Legal Metrology row 8 says each product page must show the importer's name, **month and year of import**, MRP and country of origin. §12.6 says import-on-order items by default show only the selling price. Month and year of import cannot be known when the page is published. Sunsky's API provides no MRP or country of origin. | P2 L1633–1634, L2658; AUD §6.7 | **[P5]**; owner and lawyer to decide the PDP template |
| I-02 | Medium | The battery class publishes only after battery EPR registration, but checklist row 12 requires registration "before importing battery items at scale" with gate "Stage B". The two disagree on when. | P2 L2662, L2681 | Align class rule and gate |
| I-03 | Medium | "At scale" is not defined for EPR registration (rows 11–13). | P2 L2661–2663 | Define the threshold with the consultant |
| I-04 | **High** | The legal and tax claims need primary sources: BIS CRS product list, WPC ETA, TEC MTCTE, Legal Metrology, E-Commerce Rules 2020, CCPA guidelines, e-waste and battery rules, DPDP Rules 2025 phase-in, CERT-In 6-hour reporting, GST credit-note deadline, e-invoice and e-way bill thresholds, and drone import restrictions. | P2 L2595–2670; P2 §19.5 | **[P5]** |
| I-05 | Medium | §38 cites mostly secondary sources (Tally, YourStory, TÜV, Versio.io, endoflife.ai). | P2 L5170–5181 | Replace with Gazette, CBIC, MeitY, BIS and DoT pages |
| I-06 | Medium | Compliance class is set per store category. The mapping from 3,416 Sunsky categories is owned by the catalogue lead, with no named compliance review before Stage A. | P2 L2676, L2680–2689 | Make classification default-deny, with consultant sign-off |
| I-07 | Medium | Image and content rights are a "before Stage A" gate, but they are also the F19 quota blocker. If denied, the whole Stage A plan fails. | P2 L2668, L2193 | Treat as a Phase 0 blocker |

## J. Infrastructure and DevOps

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| J-01 | **Critical** | The plan has no coherent lean / production / scaled split. §A4 says lean. Section 22 and Appendix C prescribe the full stack (RDS Multi-AZ, ElastiCache, 2× Meilisearch, ECS Fargate 2–10 tasks, imgproxy, cross-region DR). The lean start (single-AZ, no cross-region copies) cannot pass the launch gates that require a DR drill (RTO 4 h) and an RDS failover under 2 minutes. | P2 L2896, L5109, L4284 | Three tiers, each with its own gates |
| J-02 | High | Platform sprawl for a small team: AWS, Vercel, Cloudflare (+R2), Sentry, paging tool, Anthropic, Razorpay, Shiprocket, MSG91, WhatsApp BSP, SES. The operational burden at Stage A is not costed in people-time. | P2 L233–239 | Phase 4 to compare with a smaller footprint |
| J-03 | Medium | Meilisearch HA: "replication and sharding are Enterprise features since v1.37" is an unverified vendor claim. Search sizing ("under 1 hour" to rebuild 850k documents; 8 GB for 100k) is an estimate with no benchmark cited. | P2 L2083, L2088–2094 | **[P5]**; benchmark in the pilot |
| J-04 | Medium | Sunsky IP allow-listing is [Open], yet the design pins the NAT gateway's Elastic IP. | P2 L2592 | Ask Sunsky before building |

## K. Database and search

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| K-01 | Medium | Mirror sizing: 15–25 GB for valid SKUs. The mirror also holds out-of-stock rows, `raw_json`, change history and price history. The lean database (`db.t4g.medium`) was not sized against the nightly burst. | P2 L443, L2896, L1075 | Estimate on the real row count; test |
| K-02 | **High** | **Calc:** the plan applies rule changes in "batches of 20,000 SKUs every 10 minutes". A change touching 250,000 SKUs (Stage B) takes about **2.1 hours** (12.5 batches). One touching every valid SKU (2,167,019) takes about **18 hours** (108 batches). The search-lag alert is 10 minutes. | P2 L622, L2866 | Define exceptions for bulk rule changes |
| K-03 | Medium | The unpublish guard (more than 2% or 5,000 SKUs needs a second approver) is a proposal. It was not tested against a realistic rule-change sequence. | P2 L621 | Simulate in the pilot |
| K-04 | Medium | Search docs per stage (10–20k for 25–50k SKUs) assume the 2.55 SKUs-per-group ratio from one sample. It will differ for curated slices. | P2 L2090 | Recompute after curation |

## L. Payments, orders and supplier ordering

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| L-01 | **Critical** | The plan's first production supplier order is a **real** order: "one low-value item with `useBalanceOnly=false`, then cancelled through the sales manager". Sunsky has no cancel API, and the cancel procedure is unconfirmed (S-17, S-18). Appendix E makes this a launch gate. The project's standing safety rule is never to call `createOrder`. | P2 L1114, L5103; AUD §17, §27. Also S-17 (P2 L4606) says "we never test it against live ordering", which contradicts §9.10(7) | **Owner decision needed.** Ask Sunsky for a sandbox or a written test procedure. Until then, WireMock only. |
| L-02 | **High** | On a live-quote timeout, §13.2 lets the order go ahead ("never blocked on Sunsky"). §A6 and P1 say never charge when price or availability cannot be verified. | P2 L1682; P1 §0.1, §7.2 | One policy; honour §A6 |
| L-03 | Medium | The refund promise "within 24 h" (supplier cannot supply) conflicts with the stated customer message of 5–7 working days. | P2 L1683, L2414 | Say "refund initiated within 24 h" and state bank timing |
| L-04 | **High** | No order-to-cash model for import orders: the customer pays at T, the supplier order goes at the 14:00 cut-off, Sunsky's prepaid balance is 0 and is topped up manually, and the customer waits 12–30 days. Working capital is mentioned but not quantified. | P2 L1706, L4445; AUD §11 | Add a cash-flow model per fulfilment mode |
| L-05 | **High** | All order-path tests would use a WireMock `createOrder` response built from documentation only. The real response has never been seen. | AUD §5; P2 L3046 | Mark the order connector `[Documented]` until a supervised call exists |
| L-06 | Medium | If `createOrder` has no reference field, an unknown outcome is matched by lines, amount and time. This is ambiguous against 55 existing orders. The plan correctly allows resubmission only after proof of absence. | P2 L1112 | Keep; add a manual check step |
| L-07 | Medium | A supplier price rise up to 3% is tolerated after customer payment. The plan says the customer price is locked and operations absorbs the difference or cancels. The margin effect is not simulated. | P2 L1107, L1625 | Add to the scenario set |
| L-08 | Medium | COD refunds go through RazorpayX payouts or manual transfer. The cost and onboarding are not in the budget. | P2 L2413 | Cost it |

## M. Testing and quality

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| M-01 | Medium | There is no requirement-to-test traceability. F-facts, decisions, risks and tickets are not mapped to tests. | P2 §24, §32 | Build the matrix in Phase 7 |
| M-02 | Medium | Contract tests use about 200 recorded Sunsky responses, all from the audit's read-only calls. No response for any write path exists. | P2 L3046; AUD §5 | See L-05 |
| M-03 | Medium | The tested time-zone behaviour covers the configured zone only. The mass re-stamp and the UTC−5 / UTC+8 ambiguity have no test. | P2 L3017; AUD §3.2 | Add both |
| M-04 | Medium | The load-test target (3× expected peak) rests on a traffic model labelled Estimate. | P2 L2910–2917, L2984 | Re-base on pilot data |
| M-05 | Low | Part 1 §15 and Part 2 §24 describe test layers separately. | P1 §15; P2 §24 | Single source |

## N. Project management and timeline

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| N-01 | **High** | Timelines disagree. Part 1: Phases 0–7 total **45–94 working days** (about 9–19 weeks), and Phase 8 is open-ended. Part 2: 20 weeks for a team of 3–4 (≈100 working days), or 38 weeks solo with AI help. **Calc:** 70 person-weeks / 38 weeks implies the AI-assisted solo developer is 1.8× as productive as the team basis. No evidence is given. | P1 §17 (L1061–1201); P2 L4065, L4353 | One estimate with ranges and assumptions |
| N-02 | **High** | The phase numbering and gates differ. Section E's gates (Phase 5 payment, Phase 6 supervised supplier order, Phase 7 launch) do not match Part 1's phases (Phase 6 = accounts, cart, payment and orders; Phase 7 = operations, security, launch). | P2 L5348–5357; P1 §17 | One phase table |
| N-03 | Medium | Tasks have "Done when" but no effort, owner, risk or evidence. | P2 L4203–4290 | Add to every ticket |
| N-04 | Medium | Long lead-time external dependencies (Sunsky answers, IEC, GST, certificates, EPR, customs broker) are not on a critical path. | P2 L2651–2663 | Dependency schedule |
| N-05 | Medium | The team model (3–4 specialists) is an assumption. C-09 (budget and date) is open. | P2 L4562 | Plan for the actual team |

## O. Budget and commercial model

| ID | Sev | Finding | Evidence | Direction |
|---|---|---|---|---|
| O-01 | **High** | Three running-cost statements: US$930–1,400 (infrastructure, Stage B) and US$200–300 (lean); US$1,100–1,900 and US$300–550 ("infrastructure and tools"). The arithmetic is correct, but the scope of each is not defined side by side. | P2 L165, L2893–2895, L4354, L4391 | One cost model with scope per line |
| O-02 | **High** | No development cost is stated ("person-weeks × agreed rate"). The owner cannot approve a total budget. | P2 L4376 | Ranges at stated rates, or a clear "rate unknown" box |
| O-03 | Medium | The Sunsky VIP floor (US$2,000 per 180 days, about US$335 a month) is described both as a hidden cost and as "not a fee". Headroom is US$553 (about 28%). During the pilot, purchases may be below the floor. | P2 L267, L4355, L4428; AUD §18 | Plan the purchase schedule |
| O-04 | Medium | One-off professional costs (pen test, CA, customs broker, EPR consultants, trademark) are not in the monthly tables. | P2 L2582, L2661–2667 | Budget ranges or "quote required" |
| O-05 | Medium | Sensitivity of unit economics to FX, freight, duty and returns is missing. See F-01, F-02. | P2 L1579 | Scenario set |

---

## Summary

| Area | Critical | High | Medium | Low | Total |
|---|---:|---:|---:|---:|---:|
| A Consistency | 1 | 4 | 3 | 0 | 8 |
| B Catalogue and supplier data | 0 | 4 | 5 | 0 | 9 |
| C Sunsky claims | 0 | 1 | 3 | 0 | 4 |
| D Data engineering | 0 | 1 | 4 | 1 | 6 |
| E Storefront | 0 | 2 | 1 | 1 | 4 |
| F Pricing | 0 | 2 | 5 | 2 | 9 |
| G Fulfilment | 0 | 3 | 3 | 0 | 6 |
| H Security and privacy | 1 | 0 | 3 | 1 | 5 |
| I Compliance and legal | 0 | 2 | 5 | 0 | 7 |
| J Infrastructure | 1 | 1 | 2 | 0 | 4 |
| K Database and search | 0 | 1 | 3 | 0 | 4 |
| L Payments and orders | 1 | 3 | 4 | 0 | 8 |
| M Testing | 0 | 0 | 4 | 1 | 5 |
| N Project management | 0 | 2 | 3 | 0 | 5 |
| O Budget | 0 | 2 | 3 | 0 | 5 |
| **Total** | **4** | **28** | **51** | **6** | **89** |

The counts were produced by a script that tallied the severity column of every row in this file (see "Count check").

## What the documents do well (so the rebuild keeps it)

- The evidence labelling idea, the F-fact table, and the "why these numbers" table (§6.6).
- The `createOrder` safety protocol (state machine, no blind retry, `UNKNOWN_OUTCOME`, re-quote before submit).
- Treating callbacks as hints and re-reading the order through the API.
- Idempotent upsert with field-group hashes and no-op "touch" suppression.
- Publish rules with a stored decision, a blast-radius guard, and compliance classes with default-block.
- Local development with WireMock and no real credentials.

## Hand-off to Phase 5 (external facts to verify from primary sources)

1. Java, Spring Boot, PostgreSQL, Next.js, Valkey and Meilisearch versions, support dates and GA status (A-08).
2. Meilisearch replication and sharding licensing (J-03).
3. BIS CRS, WPC ETA, TEC MTCTE, Legal Metrology, E-Commerce Rules 2020, CCPA dark-pattern guidelines (I-01, I-04).
4. E-waste, battery and plastic EPR thresholds (I-03).
5. DPDP Rules 2025 phase-in dates; CERT-In reporting and log retention (I-04).
6. GST items: invoice, credit-note deadline, e-invoice and e-way bill thresholds, HSN rates, import IGST treatment (F-08).
7. Customs duty structure for the launch categories (F-08).
8. Razorpay, Shiprocket, MSG91, WhatsApp BSP, Vercel log-drain eligibility and pricing (H-03, O-01).
9. Anthropic API pricing and batch terms (§28).

## Owner decisions this audit surfaces (carry into Phase 3)

1. May any live `createOrder` call be made at all, and under what written Sunsky agreement (L-01)?
2. Which fulfilment model is approved for launch, and what does the storefront promise (G-01, E-02)?
3. Is the catalogue meant to be a premium electronics edit, a broad accessories store, or both (B-08, E-03)?
4. What is the budget ceiling and target date (O-02, N-01)?
5. Who is the importer of record and who classifies products for compliance (G-02, I-06)?

## Count check

A script counted the rows by area and severity after the file was written. It found one error in the hand-drafted table (area A: 4 High and 3 Medium, not 3 and 4). The table above is corrected. The four Critical findings are A-01, H-01, J-01 and L-01.

## Limits of this audit

- It checks the two documents against the Sunsky audit and the existing-site audit. It does not test Sunsky itself.
- Areas E (storefront), K (database and search) and M (testing) have fewer findings because the evidence I re-checked in this phase concentrated on the sync, pricing, fulfilment, compliance, infrastructure and order paths. A second, deeper pass on the storefront specification (§14), the SEO sections (§17) and the data model (§10) is recommended in Phase 6, when those sections are rewritten.
- Calculations marked "Calc" use the plan's own illustrative inputs and are not forecasts.
