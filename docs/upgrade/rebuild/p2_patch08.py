"""Part 2 v4 patch 08: section 33 budget and section 34 risk register."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

# ---------------- 33 intro -----------------------------------------------------
d.rep("""> - **Build.** About 70 person-weeks for a team of 3–4 over 20 weeks, plus 20% contingency. One developer with AI help needs about 38 weeks.
> - **Running.** About US$300–550 a month for a lean Stage A start, and about US$1,100–1,900 a month at Stage B. Both include infrastructure and tools.""",
"""> - **Build.** The effort is 45–94 working days on the Part 1 basis, about 70 person-weeks on the Part 2 team basis, or about 38 weeks of one developer (§1.6). **The price is effort × the agreed rate, and no rate is assumed.** Plus 20% contingency.
> - **Running.** About US$260–550 a month for the Lean pilot, about US$1,050–1,850 a month for the Scale tier (Stage B), and a Launch tier in between that is not priced yet. Each figure says what it includes (§33.2).""")
d.rep("""- Services billed in dollars are shown in US$. Indian services are shown in ₹.""",
"""- **One cost model.** Tiers and scope are defined once, in §22.10. This section adds tools, people and per-order costs to that model and never restates infrastructure on its own.
- Services billed in dollars are shown in US$. Indian services are shown in ₹.""")

# ---------------- 33.1 build ---------------------------------------------------
d.rep("""| Item | Effort or cost [Estimate] | Notes |
|---|---|---|
| Development, team option | **About 70 person-weeks** over 20 weeks | Tech lead 20, frontend 18–20, full-stack and DevOps 10–20, QA 10, designer 3–5 (§31.1, §32.1) |
| Development, solo option | About 38 weeks of one developer | Same scope, longer calendar |
| Contingency | **+20%** on either option | Sunsky answers, compliance surprises, client changes |""",
"""| Item | Effort or cost [Estimate] | Scope and notes |
|---|---|---|
| Development, Part 1 effort basis | **45–94 working days** | Phases 0–7 for one focused developer with AI agents, no external waits (§1.6) |
| Development, team option | **About 70 person-weeks** over about 20 weeks | Tech lead 20, frontend 18–20, full-stack and DevOps 10–20, QA 10, designer 3–5 (§31.1). Same scope as above. |
| Development, solo option | About 38 weeks of one developer | Same scope, longer calendar, with hardening and rework time |
| Contingency | **+20%** on any option | Sunsky answers, compliance surprises, client changes |""")
d.rep("""| Professional and compliance fees | ₹3–8 lakh before launch | Detail in §33.4 |
| Penetration test | ₹1.5–4 lakh | Before launch (LUX-059) |""",
"""| Professional and compliance fees | **₹1.7–4.7 lakh** before launch | The arithmetic is in §33.4. It excludes BIS, WPC and TEC certification and the penetration test. |
| Penetration test | ₹1.5–4 lakh | Before launch (LUX-059) |""")
d.rep("""The build price is the person-weeks multiplied by the agreed rate. This plan does not assume a rate.""",
"""**Development cost.** The build price is the effort multiplied by the agreed rate. This plan does not assume a rate (C-34). Every ₹10,000 of blended weekly rate adds:

| Effort | Without contingency | With 20% contingency |
|---|---|---|
| 70 person-weeks (team basis) | ₹7.0 lakh | ₹8.4 lakh |
| 38 person-weeks (solo basis) | ₹3.8 lakh | ₹4.6 lakh |
| 45–94 working days = 9–19 person-weeks (Part 1 basis) | ₹0.9–1.9 lakh | ₹1.1–2.3 lakh |

For any other rate, scale linearly: the cost is the person-weeks multiplied by the rate in thousands of rupees.""")

# ---------------- 33.2 monthly running ----------------------------------------
d.rep("""### 33.2 Monthly running cost by stage

| Line | Lean Stage A | Stage B | Notes |
|---|---|---|---|
| Infrastructure: AWS, Vercel, Cloudflare, Sentry, uptime checks | US$200–300 | US$930–1,400 | Detail and lean set-up in §22.10 |""",
"""### 33.2 Monthly running cost by tier

The tiers are the ones in §22.10. **The Launch tier (Multi-AZ database, tested restore, WAF, paging and 180-day India log retention) is not priced.** It is [Open] until it is priced in the AWS calculator and from measured log volume at G0. The columns below are the Lean pilot and the Scale tier.

| Line | Lean pilot | Scale tier (Stage B) | Notes |
|---|---|---|---|
| Infrastructure: AWS, Vercel, Cloudflare, Sentry, uptime checks | US$200–300 | US$880–1,330 | Scope per tier in §22.10. Vercel extra seats cost US$20 each and log drains US$0.50 per GB with none included **[Verified-P]**. AWS prices were not re-verified. |""")
d.rep("""| **Total: platform and tools** | **About US$300–550** | **About US$1,100–1,900** | Excludes people, stock and per-order costs |""",
"""| **Total: platform and tools** | **About US$260–550** | **About US$1,050–1,850** | Sum of the lines above at ₹90 = US$1. Excludes people, stock and per-order costs. |

**Sensitivity [Estimate].** Only the dollar lines move with the exchange rate. At ₹85, ₹90 and ₹95 per US$ the Lean total is about US$262–554, 260–548 and 259–542. The rupee lines are small enough that the total moves by under 2%. The Scale tier moves by about the same share. The bigger uncertainties are the unpriced Launch tier, the log volume, and whether one search node is acceptable (§15.5).""")
d.rep("""**Stage C and D.** When the §23.5 triggers fire (read replica, larger Meilisearch nodes, more workers), add about **US$600–1,200 a month** [Estimate]. The spend follows real load, never a calendar.""",
"""**Stage C and D.** When the §23.5 triggers fire (read replica, larger search nodes, more workers), add about **US$600–1,200 a month** [Estimate]. If search outgrows one Community Edition node, high availability needs Meilisearch Enterprise (not free for production use), Meilisearch Cloud, or OpenSearch, so the figure then changes (ADR-002). The spend follows real load, never a calendar.""")

# ---------------- 33.3 per order ----------------------------------------------
d.rep("""| Payment gateway (Razorpay) | About **2%** of order value, plus 18% GST on the fee. International cards and Amex about 3%. UPI and RuPay debit may be priced lower. | Check the current rate card at onboarding (§19) |""",
"""| Payment gateway (Razorpay) | **2% of the gross amount plus 18% GST on the fee, about 2.36%.** Premium methods, international cards and Amex up to about 3%. **[Verified-S; sources conflict on UPI]** | The fee is charged on the amount the customer pays, which is why §12.2 prices it on the gross. Confirm the rate card at onboarding (§19). |""")

# ---------------- 33.4 professional fees --------------------------------------
d.rep("""| IEC, ICEGATE, Shops and Establishments | Small government fees | — | 1, 3 |""",
"""| IEC, ICEGATE, Shops and Establishments | Small government fees | — | 1, 3 |
| **One-off total before launch** | **₹1.7–4.7 lakh** | | Sum of the CA, customs broker set-up, lawyer, EPR consultant and trademark (two classes) rows: ₹169,000–468,000. Excludes certification, the penetration test and the small government fees. With the penetration test (₹1.5–4 lakh) the pre-launch total is **₹3.2–8.7 lakh**. |""")

# ---------------- 33.5 VIP -----------------------------------------------------
d.rep("""- **How finance treats it.** Inventory and working capital, not an expense.""",
"""- **How finance treats it.** Inventory and working capital, not an expense.
- **Purchase schedule to hold the line [Estimate].** The rule is a rolling 180 days, so the schedule is measured per window, not per calendar month. To stay at 120% of US$2,000 the purchases in any 180 days must reach about **US$2,400**, which is about US$400 a month spread evenly.

  | Window | Minimum purchases in the window | Even monthly pace | Note |
  |---|---|---|---|
  | Any 180 days | US$2,000 (the rule) | about US$335 | The access line |
  | Any 180 days | US$2,400 (120%) | about US$400 | The alert line (R-02) |

  The account was at about US$2,553 on the audit date, which is above the line, but the dates of those purchases are unknown. Old purchases fall out of the window, so the first action in Phase 0 is to ask Sunsky when the window started and whether there is a grace period (S-05). Until the answer arrives, plan to buy about US$400 a month from the first month.""")

# ---------------- 33.6 summary ------------------------------------------------
d.rep("""| Build | About 70 person-weeks + 20% contingency (about 84), at the agreed rate |
| Professional and compliance fees before launch | ₹3–8 lakh, plus any BIS, WPC or TEC registrations |""",
"""| Build | 45–94 working days (Part 1 basis) or about 70 person-weeks (team basis) or about 38 person-weeks (solo basis), +20% contingency, × the agreed rate (§33.1) |
| Professional and compliance fees before launch | ₹1.7–4.7 lakh, plus any BIS, WPC or TEC registrations (§33.4) |""")
d.rep("""| Running after launch, Stage A | About US$300–550 a month |
| Running at Stage B | About US$1,100–1,900 a month |
| Per-order costs | Payment fees about 2.4% of value, plus courier, COD and packaging per parcel (§33.3) |""",
"""| Running, Lean pilot | About US$260–550 a month |
| Running, Launch tier | **[Open]**, not yet priced (§33.2) |
| Running, Scale tier (Stage B) | About US$1,050–1,850 a month |
| Per-order costs | Payment fees about 2.36% of the gross value, plus courier, COD and packaging per parcel (§33.3) |""")
d.rep("""| Working capital | The Sunsky VIP floor (at least US$335 a month) and the stocked range (§35.1) |""",
"""| Working capital | The Sunsky VIP floor (at least US$335 a month, planned at about US$400, §33.5); the stocked range (§35.1); the Sunsky prepaid balance; and import duty and IGST in transit before they are recovered, if they are creditable (C-27) |""")

# ---------------- 34 risks ----------------------------------------------------
d.rep("""### 34.3 The five to watch first""",
"""**Risks added in v4.0** (each links to the audit finding or question it came from). IDs continue the series and are never reused.

| ID | Risk | L | I | Mitigation | Owner | Early-warning trigger |
|---|---|---|---|---|---|---|
| R-23 | **A live `createOrder` is made by mistake or for a test.** It creates a real, paid order and Sunsky has no cancel API (audit L-01). | L | H | The order connector is built against WireMock only. The live path is behind a flag that is OFF in every environment. No live test unless C-23 says yes and S-17 gives a written method. A static check fails the build if a real endpoint is reachable from tests. | Tech lead + Owner | Any call to the order endpoint outside WireMock in a log |
| R-24 | **The Sunsky secret is still in use after exposure.** It was shared in a chat. | H | H | LUX-010 first: rotation, then secrets only in the backend secret store, gitleaks, full-history scan. | Tech lead | Sunsky has not confirmed revocation by the end of Phase 0 |
| R-25 | **Spring Boot 4.0 and 4.1 lose open-source support** within the first year of life. | M | M | Pin to the current supported line, schedule the minor upgrade as a ticket, and review the support calendar quarterly (`06_EXTERNAL_FACT_VERIFICATION.md` §1). | Tech lead | A vendor end-of-support date within 6 months |
| R-26 | **Search is a single point of failure.** Meilisearch Community Edition has no replication. High availability needs the Enterprise Edition (not free for production) or another engine. | M | M | One node plus a rebuild-from-database runbook and a measured rebuild time. A `SearchPort` so another engine can replace it (ADR-002). PostgreSQL full-text search as a degraded fallback. | Tech lead | Rebuild time longer than the agreed recovery time, or an outage |
| R-27 | **Rate-limit behaviour over hours is unknown.** Short tests gave errors after about 10 minutes at 0.6–1 s but none at 1.5 s. | M | H | T-01 soak test before the backfill. The gateway starts at 1.5 s and backs off. Backfill is the lowest lane. | Tech lead | Error rate above 0.5% in the soak test or in production |
| R-28 | **Landed cost is understated** because freight, duty or IGST are wrong, so prices lose money. | M | H | The named pricing fixtures (§12.3), the 500-quote sample (T-11), the broker's duty table (P-06) and the CA's IGST ruling (P-04, P-21). Price guardrails. Both IGST cases are shown. | CA + Tech lead | Margin report below floor; a duty or IGST ruling that differs from the default |
| R-29 | **Honesty claims that Sunsky-sourced goods cannot support** ("genuine", "brand-sealed", "2–4 day delivery", COD for import items) create consumer-protection exposure (audit E-02, P-17). | M | H | A12 rules. Claims apply to own-stock items only. A content check blocks the phrases for import items. | Lawyer + Owner | A banned phrase on an import-item page |
| R-30 | **Compliance classification is wrong or missing** for some of the 3,416 categories. | M | H | Default-deny: anything not clearly `NONE` is blocked (§21 row 25). A qualified person classifies the launch categories (P-18). | Compliance consultant | A published product in an unclassified or `RESTRICTED` category |
| R-31 | **The freshness promise cannot be measured or kept** because the time zone, the publication delay or the late-product behaviour are unknown (audit D-01). | M | M | A defined SLI (§A3, T-18), the overlap re-scan, a mass re-stamp fallback (§9.6). Targets set after the pilot. | Tech lead | SLI not reported daily; unexplained gaps in `reconcile()` |
| R-32 | **A legal or tax item marked [Open] is acted on as if confirmed** (`06_EXTERNAL_FACT_VERIFICATION.md`). | M | M | A written sign-off by the right professional before each affected feature ships. Items carry a verification label. | Owner | A feature ships whose row in the fact register is still OPEN |

### 34.3 The five to watch first""")
d.rep("""1. **R-01 images.** It decides how fast the catalogue can grow.
2. **R-06 compliance.** It decides which categories exist at all.
3. **R-14 key person.** It decides whether the business survives one person leaving.
4. **R-02 VIP lapse.** Losing API access stops the catalogue.
5. **R-17 `createOrder`.** One mistake costs real money.""",
"""1. **R-24 the exposed secret.** Nothing else can start safely until it is rotated.
2. **R-01 images.** It decides how fast the catalogue can grow.
3. **R-06 compliance** (with R-30). It decides which categories exist at all.
4. **R-02 VIP lapse.** Losing API access stops the catalogue.
5. **R-17 and R-23 `createOrder`.** One mistake costs real money, and no cancel exists.

R-14 (key person) stays High and is reviewed every month.""")
d.save()
