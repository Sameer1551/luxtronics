# 11 Challenge to my own audit

Date: 13 Dec 2026. Written by the same author as the plans, arguing against them. Neither plan was changed. Nothing here is a decision; it is a list of places where the evidence is thinner than the documents sound.

Evidence labels as in the plan. Two claims were checked by web search summary only (marked [Verified-S]); everything marked [Judgement] is my opinion, and [Unverified] means general knowledge that nobody has checked for this project. No Sunsky call was made.

## 0. What the challenge found about the audit itself

1. **The architecture matrix was less fair than it looked.** In `05_ARCHITECTURE_CHALLENGE.md` the weights and scores are mine. Alternative A was the old v2.0 design, which the matrix could beat easily. Alternative C (buy the commerce platform, build the connector) lost mainly on three scores I should not have given it: "control of pricing" 2 (but in C the pricing engine is in the connector and the platform receives a final price), "fit with Sunsky constraints" 3 (but C's own description puts supplier ordering in a separate service) and "India fit" 3 (nobody checked; marked OPEN). Re-running the same matrix:

   | Case | A | B | C |
   |---|---|---|---|
   | As published | 3.17 | 4.44 | 3.13 |
   | C scored fairly (control 4, Sunsky fit 4, India fit 4) and B scored for a solo developer (time to pilot 3, bus factor 3) | 3.17 | 4.24 | 3.58 |
   | Weights for a launch of 25,000–50,000 products (scale-to-1M weight 3, time-to-pilot 20, bus factor 15), published scores | 2.89 | 4.41 | 3.32 |
   | Both changes | 2.89 | 4.08 | 3.74 |

   B still ranks first, but the margin over C falls from 1.3 to about 0.3. The recommendation holds only if building cart, checkout, accounts, GST invoices, returns and order management is cheaper than I scored it. That is the largest single assumption in the plan, and nobody has priced it.
2. **The language and framework were inherited, not tested.** The original Part 1 already said "Spring Boot modular monolith". I compared three Java-family shapes and one platform shape, and never compared a TypeScript-only stack (Next.js plus a Node worker plus PostgreSQL). For a solo developer, two languages and two build systems is a real cost, and the choice is irreversible.
3. **The documents are sized for the end state, not the first sale.** 120 questions, 132 tickets, 21 modules, 89 audit findings, 850,000 pages, Stage A of 25,000–50,000 products. The first paying customer needs far less. The plan says so in places (Lean tier, "start small"), then plans the full set anyway.
4. **The effort estimate spans a factor of four.** The plan gives 45–94 working days (Part 1 basis), about 38 weeks (solo, about 190 working days) and about 70 person-weeks (team). An owner who budgets from the first number will overrun by 2–4 times if the third is right. §33.1 states all three honestly, but gives no recommended number.
5. **"Consistent" was claimed too early twice.** The §10/§14/§17 re-audit found 22 defects, 2 High, and the Part 1 re-audit found 31, 5 High, including a promise in Part 2 §9.10 the system could not keep. The 8.7 score is therefore probably generous for internal consistency, and no reviewer other than me has read either plan.

## 1. Recommendations made because they are common practice

| # | Recommendation | Does Luxtronics need it now? | Simpler or safer alternative |
|---|---|---|---|
| 1.1 | 21 modules in separate schemas, Spring Modulith `verify()`, ArchUnit (D-04, §8.3) | Not at launch. Each module costs a facade, DTOs, events and a schema. A solo developer will spend real time on boundaries between things that change together (cart, checkout, order, payment). | Start with about 7 modules: `supplier`, `catalog` (with enrichment, media, content, seo), `pricing` (with tax), `commerce` (cart, checkout, order, payment), `fulfillment` (with inventory), `customer`, `admin` (with reporting, notification). Split a module when it has a second owner or a measured hotspot. |
| 1.2 | Feature flags in the database with an admin UI (D-34) | No. Three flags (COD, live supplier order, stage size) do not need an interface. | Environment-backed flags, changed by deploy. Add the admin UI when someone other than the developer needs to flip them. |
| 1.3 | OpenTelemetry to Grafana plus Sentry plus uptime checks (D-22) | Tracing is useful once there is a problem you cannot find from logs. | Structured logs, Sentry, an uptime check and a few business alerts (stale sync, failed payments, VIP spend). Add tracing when a defect demands it. |
| 1.4 | OpenTofu for all environments (D-21, LUX-016) | Reproducible environments are good, but full IaC for Fargate, Valkey, R2 and OIDC before any customer is heavy. | IaC for the database, bucket and secrets only. Everything else through a written runbook, then IaC at the Launch gate. |
| 1.5 | Separate admin app behind Cloudflare Access (D-10) | A smaller attack surface is real, but it doubles the front-end deploys. | One Next.js app with an `/admin` route group behind Cloudflare Access plus TOTP. Split when admin traffic or team size justifies it. |
| 1.6 | Passwords with Argon2id, sessions, reset flows (LUX-043) | Indian shoppers already use phone OTP. Passwords add breach, reset and support cost. | Guest checkout plus phone or email OTP sign-in. No password is ever stored. Decide this before building accounts: adding passwords later is easy, removing them is not. |
| 1.7 | AI enrichment pipeline with review queue (D-32, LUX-042) | The first 500–3,000 products can be written once, by a person with a template. | Templated titles from structured fields, HTML sanitised, a person edits the top sellers. Build the batch pipeline only when the catalogue exceeds what a person can edit. |
| 1.8 | Device-first navigation with compatibility extracted for 90% of items (D-28, LUX-031) | The device idea is sound. Extracting it from free text for tens of thousands of items is a data project; F15 says `brands` exists on 65% and `modelLabel` is messy (F16). | Device filter for the top 20 devices in the launch categories, mapped by hand. Widen with the catalogue. |
| 1.9 | Stage A of 25,000–50,000 products (§7.4) | This is a marketplace instinct. A premium brand store sells a curated range. | Launch with 500–3,000 products that have good images, a cleared compliance class and a measured landed cost. Grow when sales data says which categories earn. |
| 1.10 | External penetration test before launch, ASVS L2 checklist (LUX-059, ₹1.5–4 lakh) | Hosted checkout keeps card data off our systems, but customer data, admin and auth remain. | A scoped test of authentication, checkout and admin only, plus automated scans in CI. A full test before the catalogue or traffic grows. |
| 1.11 | Multi-AZ database and WAF before the first paying customer (Launch tier) | A single-AZ database with point-in-time recovery and a **tested restore** is acceptable at low volume if the owner accepts a possible hours-long outage. The plan makes this a gate, not an owner risk decision. | Single-AZ, PITR, a restore drill, a status page, and a written threshold (for example "orders per day") at which Multi-AZ is bought. Keep the 180-day India log retention: that is a legal item (§21). |
| 1.12 | Merchant Center feed, sitemaps of 3–22 files, brand, collection and guide pages (§14.1, §17) | Not at 1,000 products. One sitemap and category pages are enough. | Add the feed and content pages after the first orders prove the unit economics. |

## 2. Technologies that add complexity

| Item | Cost | Simpler or safer alternative |
|---|---|---|
| Java and TypeScript in one repository (D-29) | Two toolchains, two sets of libraries, one developer | Choose by who maintains it. If that person is stronger in TypeScript, a single-language stack removes the generated API client and the Maven/pnpm split. If Java, keep it. The decision is the owner's, and I never asked (decision 3 in §10). |
| Spring Boot 4.2, Java 25 (D-04) | Boot 4.2 reached GA on 19 Nov 2026 [Verified-S in the plan], three weeks before this date. Library compatibility (JobRunr, Modulith, springdoc) is the risk, and coding agents have seen little Boot 4 code. | A one-day compatibility spike on the real library list before Phase 1. If one fails, take the latest line that all of them support. The plan has a db-scheduler fallback for one library only. |
| Three providers: AWS, Cloudflare, Vercel (D-20) | Three consoles, three bills, three sets of secrets, and Vercel-specific features (ISR, edge, image optimisation) are a lock-in | Cloudflare plus AWS only, Next.js self-hosted, or one provider for the pilot. If Vercel stays, ban features that do not run elsewhere. |
| JobRunr plus ShedLock plus Bucket4j in PostgreSQL plus Spring Session JDBC (D-06, D-23, D-31) | Four small libraries sharing one database, and the session load was never measured (RA-01 follow-up) | A single `jobs` table with `SELECT … FOR UPDATE SKIP LOCKED` and one token-bucket row covers the Lean tier. Add libraries when a feature needs them. |
| Spring Data JDBC plus `JdbcClient` plus `MERGE` plus Flyway (D-36) | Defensible for bulk loads, but unusual. Fewer examples and agent knowledge than JPA or a typed SQL library. | Keep SQL-first, but write it with one query layer (jOOQ, or `JdbcClient` alone) instead of two styles. |
| Full mirror of 2.17M SKUs with `raw_json` (D-02, D-12) | F14 says search returns full records, so the initial walk is about 21,700 pages at 100 per page, about 9 hours at one call every 1.5 s, if the rate holds (T-01). Storage and indexing for rows nobody will sell. | Mirror only the launch categories (partitions already exist), keep `raw_json` for those, widen by category. The catalogue specialist can browse the rest on Sunsky's own site during the pilot. Reversible: adding a partition later is cheap. |
| Two environments of search (PostgreSQL then Meilisearch) | Already conditional on T-08. | Keep as is. PostgreSQL full-text for under a few thousand products is enough and the `SearchPort` costs little. |
| 120-row register, 132 tickets, 89 findings, 11 files | The process is itself a cost; a solo developer cannot hold it in their head. | A one-page "launch scope" (about 40 tickets) that every other ticket must justify itself against. The rest stays in the backlog. |

## 3. Features that can be postponed without harming the business

Postpone until after the first 50 paid orders, unless noted. Each has an owner-visible reason.

| Feature | Why it can wait | What replaces it |
|---|---|---|
| **Automated supplier ordering** (`createOrder`, SUBMITTING, UNKNOWN_OUTCOME, reconciliation) | `createOrder` has never been tested and cannot be cancelled. The plan already forbids calling it before S-17/S-18 and C-23. | A staff member places each Sunsky order on Sunsky's website from a daily list. The order records only the Sunsky order number. At 10–30 orders a day this is minutes of work. |
| COD (D-15, §19) | High return-to-origin cost (₹80–180 each, §33.3), a payout channel with an unverified fee, and confirmation calls. | Prepaid only at launch. |
| AI enrichment, Hindi, reviews and Q&A (LUX-042, 068, 073) | Already post-launch for two of them; the third (enrichment) is not. | Templates and hand editing (item 1.7). |
| Marketing module (coupons, abandoned-cart, WhatsApp campaigns) | No customers to market to. | Order-status WhatsApp or email only. |
| Customer accounts with order history | Guest checkout plus OTP order lookup covers returns and support. | Item 1.6. |
| Wishlist, compare, recently viewed | Conversion features with no data yet. | None. |
| Valkey, read replica, search cluster | Already gated by measured triggers. | PostgreSQL. |
| Brand, collection and guide pages; Merchant Center feed; sitemap segmentation | SEO volume features for a catalogue that is not yet large. | Category and product pages and one sitemap. |
| Returns portal | A form plus email is enough for the first hundred orders. | Email and a spreadsheet, with the policy page live. |
| Reporting module | SQL views and the payment, courier and Sunsky exports cover the first months. | Saved queries. |

**Do not postpone:** GST-correct invoices and credit notes, the compliance gate, payment verification and refunds, the honest enquiry path for import lines, backups with a tested restore, the privacy notice and consent, secret rotation (LUX-010), and the log retention the law requires.

## 4. Requirements missing from both documents

Checked by searching Part 2 for the topic; a zero or near-zero count is stated.

| # | Missing or thin | Evidence | Why it matters | Safer step |
|---|---|---|---|---|
| 4.1 | **How Luxtronics pays Sunsky.** Currency, channel, bank, FX charges, and the foreign-exchange rules for paying a foreign supplier. | The plan has a Sunsky prepaid balance and VIP spend, but no hits for foreign-exchange rules, an authorised-dealer bank or a remittance route. | If the bank will not remit for this purchase type, no import order can be paid. [Unverified: ask the CA and the bank.] | Settle the payment route and its cost before the pricing engine is built, and test with one small manual order. |
| 4.2 | **A payment design that avoids refunds.** The plan charges first and refunds if the supplier cannot supply (§13.2). | No hits for authorise-then-capture. Razorpay documents manual capture with a configurable window, up to 3 days by default, with auto-refund if not captured **[Verified-S]**. The sources show cards clearly and do not confirm UPI **[Verify]**; UPI is the main Indian method. | Every refund costs a customer promise, support time and probably a gateway fee that is not returned [Unverified]. | For import lines: request, then price and ETA confirmed by us, then a payment link. Or card-only authorise-and-capture. Decide before checkout is designed. |
| 4.3 | **Returns, warranty and dead-on-arrival cost.** | No hits for a return-rate or defect allowance in the pricing inputs. The returns policy is a client decision (§35.1). | Sunsky offers no return or refund API (F-facts). A defective import is our loss, and cheap electronics fail more often. | A return and defect provision in `pricing.cost_profile`, set by category and measured after the first 100 orders. |
| 4.4 | **Product liability insurance** for chargers, power banks and batteries. | The two "insurance" hits in the plan are freight and customs. | A fire from an imported charger is the one uninsured event that could end the business. | Ask the broker and the lawyer; price the premium into margin. |
| 4.5 | **A second supplier or an exit if the Sunsky account closes.** | R-02 covers the VIP floor and the unanswered shortfall question (S-05), but there is no fallback source. | One wholesaler is a single point of failure for the catalogue and the money. | Keep the supplier behind a port (already the design), and shortlist a second source in Phase 2. |
| 4.6 | **Receiving, quality check and labelling operation.** | Part 2 §A and §13 say goods are "checked, labelled" at Noida; there is no spec of space, people, throughput, what is checked, or what label is applied. | Labelling for imports is a legal step (§21 row 8) and a daily time cost. | A one-page receiving procedure and a time-per-parcel measurement during the pilot. |
| 4.7 | **Fraud and chargeback handling** for prepaid orders. | Three hits for "dispute" and "chargeback". | Prepaid card fraud on resold electronics is common [Unverified]. | Gateway risk tools on, a manual review rule for high-value first orders, and a written chargeback procedure. |
| 4.8 | **Curation capacity.** | No assumption for products reviewed per person per day. | Stage A needs mapping, images, content and compliance per product. Without a rate, the schedule is a guess. | Time ten products end to end in the pilot, then size the stage from the measured rate. |
| 4.9 | **Go or stop criteria.** | G1 says "sell profitably". There is no number at which the owner stops. | Without one, sunk cost decides. | Three numbers before launch: contribution per order, a return rate ceiling, and the cash the owner will spend before reviewing. |

## 5. Assumptions that could cause major financial loss

| # | Assumption | Evidence quality | Loss mechanism | Safer alternative |
|---|---|---|---|---|
| 5.1 | **The account discount of 3–10.7% below list (F20)** and the freight table (T-10) set the margin. | F20 rests on **13 quotes**. T-10 and T-11 are not run. | Every sale is priced from an unmeasured cost. A 5-point error across a month of orders is the whole margin. | Price from conservative landed cost until at least 500 quotes (the plan already says so) and 20 real test consignments through customs have been measured. |
| 5.2 | **Duty and IGST** can be recovered or are correctly priced both ways (C-27, §12.2). | [Open] in the plan. | If IGST on imports is not creditable, 18% of landed value is a cost not in the price. | A CA written answer before the first price is published, and a margin floor that holds in the worse case. |
| 5.3 | **Small-ticket unit economics.** Illustration from the plan's own ranges: a ₹499 item (about ₹423 before GST), 30% margin, payment fee 2.36% (about ₹12), courier ₹40–90, packaging ₹10–30 leaves about ₹25–45 contribution, about 5–9% of the price, before returns and support. One failed delivery (₹80–180) removes three to six such orders' contribution. [Illustrative, my arithmetic.] | The inputs are plan estimates. | The shop can grow revenue and lose money. | Minimum basket value or shipping fee, a per-order contribution floor in the pricing rules, and a launch range weighted to items where freight is a small share. |
| 5.4 | **The VIP floor** of US$2,000 per 180 days (about US$400 a month planned) is covered by customers or "stock for the stocked range" (§33.5). | [Confirmed] amount; shortfall rule [Open] (S-05); the account was at about US$2,553 on the audit date with unknown purchase dates. | Buying stock to hold a threshold turns an access fee into inventory that may not sell: about ₹2.2 lakh a window at ₹90. | Ask first whether a lower tier exists. Size the stocked range to the products with proven demand; if none, treat the floor as a cost of entry and decide whether the access is worth it. |
| 5.5 | **The effort figure.** | Three bases, one factor-of-four spread (§0.4). | Budget overrun, or a stopped build with the money spent. | Fix the scope first (item 1.9 and §3), re-estimate from the ticket list, and pay in milestones tied to gates. |
| 5.6 | **Exchange rate.** | The sensitivity in §33.2 covers platform costs only. | Prices fixed in INR against US$ purchases weeks later, on stocked lines. A 3–4% move can remove a 15% margin's quarter. | Re-price stocked lines on a rule (rate moved more than 2%), and keep the FX buffer in `pricing.fx_rate`. [Judgement] |
| 5.7 | **Compliance cost** of ₹1.7–4.7 lakh plus ₹1.5–4 lakh test is "before launch", excluding BIS, WPC and TEC (§33.4). | [Estimate]; certification can be ₹50,000–3,00,000 per product family. | The excluded line can exceed the included lines if the launch range is in notified categories. | Choose launch categories that need no registration first (see §7.1). |
| 5.8 | **The launch tier price** is unknown (§33.2). | [Open]. | The only monthly figure for the stack that will actually serve customers is missing. | Price it in the AWS calculator before the owner approves. |

## 6. Supplier API limitations that could break the design

| # | Limitation | Consequence | Safer alternative |
|---|---|---|---|
| 6.1 | **A quote is not a reservation.** No stock quantities, no hold, no cancel, no refund API, `createOrder` never tested (F-facts). | The live quote at checkout (§13.2) lowers the risk but cannot promise the supplier will ship. The plan's own fallback (refund within 24 h) accepts that. | Present import items as "ordered for you once confirmed", with the enquiry-then-pay flow of 4.2. |
| 6.2 | **Throughput of the P0 lane.** D-11 allows one call every 1.5 s across everything: about 40 a minute, and sync traffic shares it. With a 3 s timeout, about two calls fit in the window. | Three or four shoppers with import lines checking out together can time out and be refused. A campaign or a sale day would hit this. Whether the limit applies per key or to `getPricesAndFreights` specifically is unmeasured (T-01). | Cache a quote per SKU for 10–15 minutes and show the price as valid until a time. Pause sync during checkout hours. Measure the real limit before promising live quotes. |
| 6.3 | **Image quota and rights.** The ZIP quota is unknown (S-13); the licence to rehost images and copy text is unconfirmed. | If either is a no, "every published product has an image" (LUX-036) fails for the catalogue. | Own photography for the first 200–500 products, which a premium brand wants anyway. Write the licence answer into the go/no-go list. |
| 6.4 | **Change detection.** Whether a price or availability change updates `gmtModified` is not confirmed; timestamps carry no zone and conflicting signals (F12). | Listed prices may drift from Sunsky until the nightly overlap or weekly reconcile finds them. | Tolerate stale listing prices because the checkout quote is authoritative, and show the price as an estimate for import lines. |
| 6.5 | **Callbacks are unsigned.** | They can only be hints. | Already handled by re-polling; keep manual ordering until Sunsky offers a signature. |
| 6.6 | **Single account, single supplier** (see 4.5). | Closure or a changed VIP rule stops the business. | A second source and a monthly export of the mirror. |

## 7. Legal or fulfilment assumptions that could prevent operating

| # | Assumption | Evidence | Safer step |
|---|---|---|---|
| 7.1 | **The product can be legally imported and sold.** Mandatory registration for many electronics attaches to the *manufacturing factory*, and an importer may act only under that manufacturer's authorisation, with an Indian representative for foreign manufacturers [Verified-S; the sources are consultancies and disagree on who holds the obligation; read the 2021 Order before relying on any of it]. A Shenzhen wholesaler's OEM goods are unlikely to carry such a registration [Judgement]. | The plan has a compliance class per category (D-33) and a blocked state, so the *mechanism* is right. What is missing is a count: how many Sunsky SKUs survive it. Stage sizes of 25,000 to 1,000,000 assume it is large. | A **compliance census** in Phase 0: classify the top-level categories against the notified list, count valid SKUs per class, and size the launch from what is sellable. It needs a document review, not code, and it may change the whole plan. |
| 7.2 | **Luxtronics is the importer of record** with IEC, GST registration, a customs broker and a classification for each product (P-05, C-25). | Required by the plan (§A10), unanswered. | Gate G0: the importer, the broker, and one test consignment cleared before sale. |
| 7.3 | **Paying a foreign supplier is permitted** through the owner's bank for this purpose. | Not mentioned (4.1). | Written confirmation from the bank and the CA. |
| 7.4 | **Selling goods not yet owned.** Pre-order and "ordered on your behalf" disclosures, time of supply for GST, and what the invoice says. | [Open] in §14.2 and §17.2. | The lawyer and CA approve the wording and the invoice before launch. The enquiry-then-pay flow reduces the exposure. |
| 7.5 | **Labels on imported packs** (country of origin, importer, MRP, net quantity) are present or added at Noida. | Plan row §21.8 lists the declarations; the physical step is unspecified (4.6). | A receiving procedure with a labelling step and a sampling check. |
| 7.6 | **Batteries ship.** Lithium goods can be restricted by air and by couriers. | The shipping rule handles "battery-capable" (§13); coverage of domestic couriers is unverified. | Start with categories that avoid batteries until the carrier rules are confirmed. |

## 8. Decisions that could force expensive rewrites

| # | Decision | Why it is costly to reverse | Safer alternative |
|---|---|---|---|
| 8.1 | Build or buy the commerce core (D-01) | Customers, orders, invoices, history and URLs move with it. | Decide before Phase 1 with an honest costing of what checkout, GST invoices, returns and order management take for the chosen developer. |
| 8.2 | Programming language and framework | A full rewrite. | Decide by who maintains it (§10, decision 3). |
| 8.3 | Product identity is a Sunsky group (D-03: "Product = Sunsky variant group `groupItemNo`") | If Sunsky regroups or retires a group, URLs, reviews and orders attach to a key we do not control. | Luxtronics owns the product ID and slug history. The Sunsky group is a mutable link in a mapping table. Confirm the schema already does this. |
| 8.4 | Accounts with passwords | Cannot be removed once customers have them. | OTP-only from day one (item 1.6). |
| 8.5 | GST invoice numbering and credit notes | Statutory sequences cannot be restarted. | The CA signs the series and the template before the first order. |
| 8.6 | Vercel-specific features in the storefront | Moving off Vercel means rewriting caching and image handling. | Use only features that run on a standard Node host. |
| 8.7 | Import checkout flow (pay-then-verify) | Changing to request-then-pay changes cart, checkout, order states, emails and the policy pages. | Decide before checkout is designed (§10, decision 4). |
| 8.8 | Mirror scope and catalogue size | Cheap to widen, costly to shrink after URLs are indexed. | Start small; never publish a URL you will not keep. |

## 9. Tasks too vague, and requirements that cannot be tested

Examples, with the test that would make each objective.

| Where | Text | Problem | Testable version |
|---|---|---|---|
| §3.1 (G1) | "premium look and feel" | Taste. | Axe reports no serious or critical issues; Lighthouse performance at or above an agreed score on a named device profile; the owner signs a design review checklist with ten named items. |
| §1 (executive summary) | "good enough to sell", "a sensible price" | No definition. | Quality score at or above the threshold; 50 random products per category reviewed with at least 90% passing a written checklist; price within the floor and ceiling the rule computes from landed cost. |
| §6.6 | "search under 100 ms (p95)" [Proposal] | No dataset size, hardware or concurrency. | p95 under 100 ms at 20 concurrent users on the staging instance with N products and these 20 recorded queries. |
| LUX-031 | "compatibility extracted for at least 90%" | Needs a labelled answer key. | A hand-labelled set of 300 items; the extraction matches at least 90%. |
| LUX-035 | "simulated on a realistic rule-change sequence" | "Realistic" undefined. | Three named scenarios (halve a category, raise the margin 5 points, change the image rule) each blocked or approved as expected. |
| LUX-059 | "ZAP is clean", "no high or critical findings open" | "Clean" has no severity or scope. | Zero findings of severity Medium or above across these routes; the report is attached. |
| LUX-066 | "A 72-hour war-room, then 2 weeks of hypercare" | A process, not a task. | A schedule with named owners, a rota and the metrics checked each day. |
| LUX-042 | "A CMS for the home and info pages" | Which pages, who edits, what approval. | A list of pages, roles and the publish step with a test of each. |
| §7.4 | "freshness target agreed after the pilot" | Circular as an acceptance test. | A number before the pilot (for example 95% of changes visible within 24 h) that the pilot confirms or revises by a recorded decision. |
| §1.5 | "2–4 day delivery" for stocked items | No measurement point. | Delivered within 4 days of payment for 90% of orders to the launch pin codes over 30 days. |
| Part 1 §8 (availability wording) | "Use clear language and avoid false precision" | Not a requirement. | A copy lint list (banned phrases, required units) run in CI. |

Rule for every ticket: a "Done when" line names a number, a dataset, a tool and who signs.

## 10. Three architectures

All three keep the plan's safety rules: `createOrder` is never called by tests, the Sunsky secret is rotated, listings never invent facts, the compliance gate applies.

### M. Minimum viable, production-responsible

- **Scope:** 500–3,000 curated products, prepaid only, guest checkout with OTP, import items by request-then-pay, **manual supplier ordering** on Sunsky's website, no accounts, no reviews, no enrichment.
- **Stack:** one deployable with the worker as a role. About 7 modules. PostgreSQL (single-AZ, point-in-time recovery, a tested restore). Search in PostgreSQL. Object storage plus CDN. Hosted checkout with Razorpay. One storefront app with an `/admin` route group behind Cloudflare Access. Flags by environment. Sentry plus uptime checks plus structured logs. IaC for the database, bucket and secrets only.
- **Language:** either, chosen by who maintains it (§10, decision 3).
- **Mirror:** only the launch categories.
- **Cost:** infrastructure I estimate in the low hundreds of US dollars a month [Assumption, not priced]; the plan's Lean pilot total including tools is US$260–550 a month [plan Estimate]. No Valkey, no search service, no Multi-AZ.
- **Build effort:** not re-estimated. By ticket count it removes roughly half of the 132 [Judgement; a ticket triage is needed].
- **Fails when:** orders pass about 30–50 a day (manual ordering and receiving become the bottleneck), a single-AZ outage occurs during a campaign, or the catalogue must grow past what one person can curate.

### R. Recommended for the first serious launch

- **Scope:** 3,000–10,000 curated products, prepaid plus COD only if the owner decides, accounts with OTP, import by request-then-pay or authorised-capture for cards.
- **Stack:** the plan's Alternative B, trimmed: one modular monolith with 10–12 modules, Multi-AZ database at the Launch gate, WAF, tested restore, 180-day India logs, PostgreSQL search with Meilisearch only if T-08 requires it, OpenTelemetry added when needed. Supplier ordering starts manual, then a human-approved `createOrder` after S-17/S-18 and C-23.
- **Cost:** the plan's Lean figure plus an unpriced Launch tier [Open] (§33.2). I would not approve a budget until it is priced.
- **Build effort:** the plan's solo basis is about 38 weeks plus 20% contingency for the full scope; this scope is smaller, but I have not re-estimated it.
- **Fails when:** 1,000,000-SKU ambitions, several suppliers or several warehouses arrive. That is the next architecture.

### L. Long-term, for large catalogue and order volume

- **Scope:** 250,000 or more products, several suppliers, a warehouse system, marketing automation.
- **Stack:** the plan's Scale tier: read replica, search cluster (OpenSearch or a licensed engine), Valkey, queue (SQS) in place of database-backed jobs, ingestion split into its own service, a multi-supplier port, a read-model for the storefront, Merchant Center feeds, observability with tracing.
- **Cost:** the plan's US$1,050–1,850 a month, plus US$600–1,200 at Stage C and D [plan Estimates, AWS not re-verified].
- **Build effort:** incremental, one component per measured trigger.
- **Fails when:** built early. This is the architecture the first plan drew for day one, and it is the one this challenge argues against.

### Comparison (1 = poor, 5 = strong; [Judgement])

| | M | R | L |
|---|---|---|---|
| **Cost** (low spend = high score) | 5 | 3 | 1 |
| **Complexity** (low complexity = high score) | 5 | 3 | 1 |
| **Performance at its intended size** | 3 | 4 | 5 |
| **Reliability** | 3 (single-AZ) | 4 | 5 |
| **Maintainability** | 4 | 4 | 3 (many parts) |
| **Solo-developer feasibility** | 5 | 3 | 1 |
| **Time to first sale** | 5 | 3 | 1 |
| **Reversibility to the next tier** | 5 (it is a subset of R) | 4 | n/a |

M and R are the same codebase at different scope. The plan's real choice is how many R features to build before the first sale, and my answer is fewer.

## 11. The ten decisions with the greatest effect

| # | Decision | Effect | Settle before development? | Default if undecided |
|---|---|---|---|---|
| 1 | **Build or buy the commerce core** (C-34, ADR-001) | Decides about half the tickets, the stack and the lock-in. | **Yes**, before Phase 1. | Alternative B as recommended, with C as the documented exit. Cost both honestly first. |
| 2 | **Who is importer of record, and what may legally be sold** (C-01, P-05, the compliance census of 7.1) | Can shrink the sellable catalogue by an order of magnitude. | **Yes**, in Phase 0. | Stocked and non-notified categories only. |
| 3 | **Language, framework and who maintains it** | Irreversible; sets feasibility for one developer. | **Yes.** | The language of the person who will own the code. |
| 4 | **Import checkout flow**: pay then verify (current), request then pay, or authorise then capture | Changes cart, orders, payments, policies and refunds. | Before checkout design (end of Phase 2). | Request then pay. |
| 5 | **Launch catalogue size and selection** (500–3,000 against 25,000–50,000) | Sets image, curation, search and infrastructure work. | **Yes.** | 500–3,000. |
| 6 | **Supplier ordering**: manual, or `createOrder` with approval (C-23, S-17, S-18) | Removes the least tested part of the system. | No. | Manual. |
| 7 | **The Sunsky relationship**: the VIP floor, the shortfall rule (S-05), a second source | Sets a fixed cost and a single point of failure. | **Yes**, before spending. | Treat US$400 a month as a cost of entry and shortlist a second supplier. |
| 8 | **Tax and payment operating model**: GST invoices, duty and IGST treatment (C-27), the route to pay Sunsky | Sets prices, margins and whether orders can be paid. | **Yes**, as inputs to the pricing engine. | Conservative landed cost until the CA signs. |
| 9 | **Hosting and availability tier**: provider split, single or Multi-AZ | Cost and lock-in, but reversible if features stay portable. | The provider split before Phase 1; the tier at gate G6. | Single-AZ with a tested restore until a written order threshold. |
| 10 | **Identity and payment methods**: OTP-only or accounts, prepaid-only or COD | Affects fraud, returns cost and support load. | OTP-only: before building accounts. COD: no. | OTP-only, prepaid only. |

**Can wait:** the search engine (T-08), Valkey and replicas, enrichment, Hindi, reviews, the second warehouse, automated ordering, the feed and content pages.

## 12. What survives the challenge

The honesty rules and the refusal of fake scarcity; the two-layer catalogue (a mirror and a curated publication, but with a smaller mirror); the compliance gate; `createOrder` behind a flag that is off; the Sunsky gateway with lanes; PostgreSQL first for search and jobs; the `SearchPort` and `ObjectStoragePort`; line-level order states; live quote as a best effort; the Lean, Launch and Scale tiers and their measured triggers. Those are cheap, reversible, or protect the business.

## 13. Limits of this challenge

- It is a second opinion from the same author and the same sources. An independent reviewer is still needed.
- The two web searches returned summaries from consultancies and Razorpay's documentation index. Neither settles the BIS obligation or UPI manual capture; both are marked to verify.
- The costs of M are not priced, the ticket triage is not done, and the new score table in §10 is my judgement.
- Nothing here was changed in the plans. If you accept any of it, the order of work is: decisions 1–5 and 7–8, a ticket triage against the launch scope, then a plan v5.
