# Luxtronics: External Fact Verification Register (Phase 5)

**Date:** 13 Dec 2026. Source documents unchanged in this phase.
**Scope:** register rows X-01…X-09 from `04_MASTER_QUESTION_REGISTER.md`, plus the audit's "Phase 5 hand-off" items.

## 1. How to read this register (limits, stated first)

- The checks were done with a web search tool that returns **summaries of pages, not the pages in full**. Where a result quotes an official source (oracle.com, nextjs.org, dot.gov.in, meilisearch.com, spring.io, valkey.io, vercel.com), the claim is marked **P** (primary, seen as quoted by the search result). Where only law-firm, news or vendor-blog text was found, it is marked **S** (secondary). Where results conflicted or nothing reliable was found, it is marked **OPEN**.
- Nothing here is legal or tax advice. Every **S** or **OPEN** item that affects a legal duty stays routed to the professional (P-rows) before the plan relies on it.
- No Sunsky call was made. No personal or project detail was put in any search query.
- Dates are as reported on 13 Dec 2026. Anything that moves (pricing, support dates) carries the sentence "re-check at the gate".

Label key: **P** primary (as quoted) · **S** secondary only · **OPEN** unresolved · **IMPACT** what the plan must change.

## 2. Software versions and support (X-01, X-02)

| Item | What the search found | Level | Impact on the plan |
|---|---|---|---|
| Java 25 | Oracle's roadmap lists Java 25 as LTS (Sep 2025), Premier Support to Sep 2030, Extended to Sep 2033; no-fee licence for 25 and later. | P | Plan's "Java 25" is a sound LTS choice. Keep. Next LTS is expected Sep 2027 (Oracle states dates can change). |
| Spring Boot 4.0 | OSS support ends 31 Dec 2026 (HeroDevs and others citing Spring's calendar). | S | Do **not** start on 4.0. |
| Spring Boot 4.1 | OSS support ends 31 Jul 2027. | S | Do not start on 4.1. |
| Spring Boot 4.2 | RC1 on the official blog 23 Oct 2026. Two third-party write-ups give GA on 19 Nov 2026; official GA post not found. OSS support to 31 Dec 2027 (secondary). Requires Spring Framework 7.1; minimum Java 17, compatible up to 26 (4.2 docs, may be milestone-era). | P (RC1) / S (GA, dates) | Plan's "4.2.x" is current but young. **Pin the latest 4.2 patch at project start; re-check GA notes and the end-of-support date at G0.** Plan on a Boot upgrade within 12 months. |
| PostgreSQL 18 | Community policy: 5 years of support after first release; the postgresql.org table did not render. EOL inferred as Nov 2030. | S (inferred) | Keep PostgreSQL 18; confirm date on postgresql.org/support/versioning at G0. Managed-service version availability (RDS) not verified. |
| Next.js 16 | Official policy: 16.x Active LTS (released 21 Oct 2025). Major stays Active until the next major; then Maintenance LTS. 15.x Maintenance LTS reportedly extended to 31 Jan 2027. | P (policy) / S (15.x date) | Keep Next.js 16. Do not start on 15. |
| Valkey 8 | Project table: 8.0 first released 2024-09-15, support ends 2027-09-15; 8.1 maintenance to 2028-03-31, security to 2030-03-31; 9.0 (2025-10-21) and 9.1 (2026-05-19) exist. | P (project table, as quoted) | Plan's "Valkey 8" is **not the latest**. If Valkey is adopted (it is deferred in the lean design), choose 9.1 or 8.1 by the managed service's offering, not 8.0. |
| Meilisearch | Community Edition is MIT, single instance. Sharding and replication require Enterprise Edition (BUSL-1.1), "not freely usable in production" without a commercial agreement. Docs and README differ on exactly which features are EE-only. | P | **Contradicts the plan.** "Meilisearch CE ×2" is two independent copies, not replication. Decision: one CE instance rebuildable from PostgreSQL, or a commercial agreement, or another engine. See architecture file §5. |

## 3. Indian regulation (X-03, X-04, X-05, X-06)

| Topic | What the search found | Level | Impact |
|---|---|---|---|
| BIS Compulsory Registration (electronics) | Governed by the Electronics and IT Goods (Requirement for Compulsory Registration) Order, 2021. Import of covered goods without BIS registration is prohibited unless MeitY grants an exemption; Customs expects the registration certificate for covered goods. A 2026 amendment (S.O. 1246(E)) exists; its content was **not** retrieved. | S | The plan's "compliance class" gate is right. The covered-product list must be taken from the current MeitY/BIS schedule, not from memory. Keep P-15, P-18. **OPEN:** the 2026 amendment's effect. |
| WPC Equipment Type Approval | DoT OM of 9 Sep 2024: ETA for licence-exempt wireless equipment is granted on self-declaration; excluded categories are radar, jammers, drones and satellite equipment; the importer or authorised Indian representative can provide the declaration. Some consultants still describe a WPC import licence; DoT documents point to self-declaration for de-licensed bands. | P | Wi-Fi/Bluetooth products are importable by ETA self-declaration (to be confirmed by the broker). Keep a `WPC_ETA` compliance class. RF test report requirement is cited by consultants (S). |
| TEC MTCTE | Mandatory testing and certification phases exist (phases III–VI). Smartwatch placement conflicts between sources; one report says handsets, smartwatches and others were exempted from scope. Phase VI (14 categories) effective 24 Aug 2025 (secondary). | S / OPEN | **OPEN.** Treat MTCTE as category-specific, default-deny until P-15 confirms per category. |
| Legal Metrology (Packaged Commodities) Rules, 2011 | E-commerce entities must show the mandatory declarations on the platform (rule 6(10) and related); country of origin is required for imported goods; MRP inclusive of all taxes. One listing indicates the "month and year of import" item was omitted from 1 Oct 2022; **not confirmed** against the gazette. A consolidated text amended to 13 Feb 2026 exists. | S / OPEN | The plan's PDP field list (MRP, country of origin, month/year of import) must be re-derived from the **current consolidated rules** by the lawyer (P-08) before the field list is hard-coded. Do not hard-code "month and year of import" as mandatory or as dropped. |
| Consumer Protection (E-Commerce) Rules, 2020 | Grievance officer must acknowledge within 48 hours and resolve within one month; applies to sellers on marketplaces as well; importer/seller details for imported goods must be shown. Proposed amendments were circulated; status not confirmed. | S | Plan's 48 h / 1 month figures are consistent. Keep C-15. Check amendment status at G6. |
| Dark-pattern guidelines | The Central Consumer Protection Authority notified the Guidelines for Prevention and Regulation of Dark Patterns, 2023 on 30 Nov 2023 with 13 specified patterns (false urgency, drip pricing, trick question and others). Legal force is debated (an IAPP piece calls it advisory). The first search returned California material by mistake; the second search found the Indian guidelines. | S | Keep "no false urgency; show full price early" as design rules regardless of the enforceability debate. Use as a checkout test list. |
| E-waste EPR | E-Waste (Management) Rules, 2022: producers, importers and others register on the CPCB portal; Schedule I lists the covered equipment (customs notice says 106 items); EPR met via certificates bought from registered recyclers; importers must show registration or a producer's authorisation letter at customs. The e-commerce-seller position was **not** found. | S / OPEN | The importer-of-record decision (C-18, P-05) decides who is the "producer". **OPEN:** whether an online seller of imported goods needs its own registration (P-14). |
| Battery EPR | Battery Waste Management Rules, 2022: importers of batteries and of equipment containing batteries are "producers" and must register with CPCB; portable battery defined as sealed, under 5 kg, non-industrial; EPR through recycler certificates. | S | Any product with a battery needs the `BATTERY_EPR` class and is blocked until P-14 answers. Targets and dates must be taken from the current consolidated text. |
| DPDP | Rules notified 13 or 14 Nov 2025. Rule 4 (consent managers) applies 12 months later (Nov 2026); the core obligations (most other rules) apply 18 months after notification, around 13 or 14 May 2027. Sources conflict on the day and on the status of the old SPDI rules during the transition. | S | The core duties take effect about five months after today. The launch must satisfy them; the build should implement notice, consent, retention and breach handling now. Confirm exact dates and the SPDI position with P-10. |
| CERT-In directions (28 Apr 2022) | Report specified incidents within 6 hours; keep ICT logs for a rolling 180 days, stored in India; effective 27 Jun 2022. Amendment status not checked. | S | The plan's "6 h / 180 days / India" is consistent. Logging design must keep 180 days in India (affects the log-drain choice). |

## 4. Tax and customs (X-07, X-08)

| Topic | What the search found | Level | Impact |
|---|---|---|---|
| E-invoice threshold | ₹5 crore aggregate turnover since 1 Aug 2023 (secondary); a 2026 notification (04/2026-CT) amended the governing notification, content not retrieved; a ₹2 crore proposal not implemented. | S / OPEN | Do not hard-code. The CA decides in P-02 (and turnover is not known until C-18). |
| IGST on imports | Import IGST is part of input tax (CGST Act s.2(62), read with s.16 and the bill-of-entry rule); the importer's GSTIN must be on the bill of entry; basic customs duty is not creditable. Whether the s.16(4) time limit applies to import IGST is disputed in advance rulings. | S | Cost model: treat import IGST as **creditable only if** the CA confirms (P-04); the safe default is to price **as if not creditable until confirmed**. Importer GST registration is needed before the first import. |
| Courier imports | The 2026 CBIC reforms found concern **exports**. An Oct 2025 customs FAQ states IGST at 28% on the base in an example (about 42% total) for personal imports and a CIF value cap of ₹50,000 for low-value consignments; rates for electronics and the current import rules were **not** confirmed. | S / OPEN | The plan's duty assumptions are unverified. Duty and IGST must come from the broker's HSN table (P-06), measured against Sunsky's `taxAmount` (S-23). |

## 5. Vendor pricing and terms (X-09)

| Item | What the search found | Level | Impact |
|---|---|---|---|
| Razorpay | Standard plan 2% + GST (about 2.36%) on domestic cards, UPI, netbanking, wallets; premium cards, EMI and international 3% + GST; ₹199 one-time KYC fee; an introductory zero-fee offer for merchants activated from 1 Jul 2026 (up to ₹5 lakh GMV or 90 days). Razorpay pages disagree on UPI (0.4% MDR above ₹2,000 from 15 Oct 2026 in one post). | P (vendor pages, conflicting) | The plan's fee assumption must be a **range**, and the pricing engine must read fees from config. Re-check at G4. |
| Vercel | Pro includes one seat; extra seats US$20/month; drains volume US$0.50/GB with none included. | P | Log drains are not free; with a 180-day India retention duty, the plan's log design needs its own cost line (O-01). |
| Anthropic API | Batch API has a 50% discount; Haiku 4.5 listed at US$1 / US$5 per million input/output tokens; older and newer pages mix. The AI enrichment cost (about US$200 for 25,000 products) was **not** re-derived. | P / OPEN | Keep AI enrichment optional. Recompute the cost from the current pricing page at the time (C-17). |
| AWS RDS (Mumbai) | The Mumbai price table could not be read. Billing is per instance-hour. | OPEN | The plan's AWS subtotals (840–1,185) remain **plan figures**. Re-price in the AWS calculator at G0. Not asserted here. |
| Shiprocket, MSG91, WhatsApp BSP | Not searched in this phase. | OPEN | Prices remain plan assumptions until quoted. |

## 6. Summary

| Result | Count |
|---|---|
| Plan statements confirmed on a primary source | Java 25 LTS dates; Next.js 16 as Active LTS; Valkey 8.0/8.1 dates; Meilisearch CE vs EE licensing; WPC ETA self-declaration; Vercel seat and drain pricing; Razorpay base rate |
| Plan statements **contradicted** | Meilisearch "CE ×2" as high availability; "Valkey 8" as the current line; (previously found in `02`) several figures |
| Items still **OPEN** (must not enter the plan as facts) | BIS CRO 2026 amendment; MTCTE category scope; Legal Metrology import-date item; e-invoice 2026 change; courier-import duty/IGST for electronics; e-commerce seller EPR; AWS Mumbai price; Spring Boot 4.2 GA on the official blog |

## 7. Required plan changes from this phase (feeds Phase 6)

1. Replace "Meilisearch CE ×2 for high availability" with one rebuildable instance, or a commercial-licence note (done in architecture; also in §8/§15/§22/§33 of Part 2).
2. Replace "Valkey 8" with "Valkey 9.1 or 8.1, only when adopted".
3. Pin Spring Boot to the latest 4.2 patch; add "upgrade within 12 months" to the risk register.
4. Make all rates (payment fees, duty, IGST, e-invoice threshold, EPR targets) **configuration with a source and a review date**, not constants in prose.
5. Mark the Legal Metrology field list "to be fixed by the lawyer from the consolidated rules".
6. Add a "dark-pattern checklist" to the checkout acceptance tests.
7. Add the log-retention cost (180 days, India) to the cost model.
8. Treat import IGST as non-creditable in price examples until the CA confirms.

## 8. Sources used (as reported by the search tool; verify at the gate)

- Oracle Java SE support roadmap: https://oracle.com/java/technologies/java-se-support-roadmap.html
- Spring Boot support dates (secondary): https://www.herodevs.com/blog-posts/spring-boot-4-0-end-of-life ; https://ecorpit.com/spring-boot-4-1-end-of-support-2027/ ; https://spring.io/blog/2026/10/23/spring-boot-4-2-0-RC1-available-now/
- PostgreSQL versioning policy: https://www.postgresql.org/support/versioning
- Next.js support policy: https://nextjs.org/support-policy
- Valkey releases: https://valkey.io/topics/releases/
- Meilisearch enterprise edition: https://www.meilisearch.com/docs/resources/self_hosting/enterprise_edition.md ; https://github.com/meilisearch/meilisearch
- BIS/MeitY CRO: https://cro.stpi.in/ ; https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme
- WPC ETA: https://eservices.dot.gov.in/equipment-type-approval-eta ; DoT OM 9 Sep 2024 (dot.gov.in)
- MTCTE: https://www.eservices.dot.gov.in/mtcte
- Legal Metrology: https://www.khaitanco.com/sites/default/files/2026-03/Legal%20Metrology%20%28Packaged%20Commodities%29%20Rules%202011.pdf
- E-Commerce Rules 2020 commentary: https://PRSINDIA.org/files/bills_acts/bills_parliament/2021/CommentseCommerce_Rules2020_upto_21July2021.pdf
- Dark patterns guidelines: https://pib.gov.in/PressReleasePage.aspx?PRID=1983994
- E-waste and battery EPR: https://tnpcb.gov.in/pdf_2024/GuidanceDocEPR.pdf ; https://mpcb.gov.in/sites/default/files/inline-files/FAQs_for_BWMR_2022.pdf
- DPDP Rules: https://www.legal500.com/intelligence/india/privacy/dpdp-act-compliance-mandate ; https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months
- CERT-In: https://www.linklaters.com/en/insights/blogs/digilinks/2022/may/india-new-and-onerous-cyber-security-framework-and-breach-reporting-obligations
- GST e-invoicing: https://tallysolutions.com/gst/e-invoicing-threshold/
- Courier imports FAQ: https://chennaicustoms.gov.in/wp-content/uploads/2025/10/Faq.pdf
- Razorpay pricing: https://razorpay.com/pricing/?preferred-country=IN
- Vercel pricing: https://vercel.com/pricing
- Anthropic pricing: https://platform.claude.com/docs/about-claude/pricing
- Import IGST credit (secondary): https://www.indiafilings.com/learn/input-tax-credit-imports/
