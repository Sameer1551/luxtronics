# 02 Client Decision Register

Generated 13 December 2026 from `Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md` by `docs/v5/build/gen_registers.py`. Do not edit by hand: change Part 2 and regenerate. **Nothing in this register is approved by the Owner.** Evidence labels are those of Part 2 §A0.3 (Confirmed, Measured, Assumption, Open, Decision).

Every question the Owner (and the professionals the Owner appoints) must answer. Each row has an **owner**, the **gate** and **tickets** it blocks, and the **default** that work uses meanwhile. Until answered, every row is [Open] and its default is an [Assumption]. Gate priority P0 = blocks the gate, P1 = needed before the next phase, P2 = can wait for its gate. "Depends on" lists other register items named in the row.

## A. Questions for the client

| ID | Question | Why it matters | Default until answered | Owner | Needed by (gate, priority) | Blocks | Depends on | Status |
|---|---|---|---|---|---|---|---|---|
| C-01 | **Fulfilment model.** Hybrid, stocked plus import-on-order (D-15)? How many SKUs are stocked at launch? | Drives inventory, COD, delivery promises and cash needs | Hybrid. Stock the top 200–500 SKUs. Everything else is import-on-order. | Owner | G0 (P0) | LUX-013, LUX-051 | D-15 | [Open], default in use |
| C-02 | **Launch categories and size.** Which store categories, and how many products (500–3,000)? | Sets the mapping work, the curation effort, the image budget and compliance scope. The earlier 25,000–50,000 figure is withdrawn (D-43). | Categories with compliance class `NONE` that fit the brand, chosen with the catalogue specialist **after** the census (T-20) and curation timing (T-21). Size = what the census and the measured minutes per product support, within 500–3,000. | Owner + Catalogue specialist | G0 (P0) | LUX-027, LUX-035 (needs T-20, T-21) | D-43, T-20, T-21 | [Open], default in use |
| C-03 | **Margin floors and price ceilings** per category | Decides which products publish and at what price | The placeholder profiles in §12 | Owner + CA | G3 (P1) | LUX-033 |  | [Open], default in use |
| C-04 | **Cash on delivery (Growth).** Offer it after launch? Value range? COD fee? | RTO losses and conversion. COD is not a launch requirement (D-38). | Not offered at Launch. When asked for at G7: stocked orders only, ₹299–₹10,000, no COD fee (§13.8) | Owner | G7 (P2) | LUX-087 (Growth) | D-38 | [Open], default in use |
| C-05 | **Returns policy.** Window, condition, who pays return freight? Are import-on-order items returnable? | Customer trust, cost and the legal wording | The §13.7 proposal | Owner + Lawyer | G4 (P1) | LUX-055, LUX-063 |  | [Open], default in use |
| C-06 | **Shipping fees.** Is there free shipping, and above what amount? | Price display, cart messaging and margin | Free shipping above ₹999 (§12.1) | Owner | G3 (P1) | LUX-033, LUX-044 |  | [Open], default in use |
| C-07 | **Brands.** Will Luxtronics sell branded goods? With which authorisations? | Trademark risk (R-11) and the publish rules | No branded goods. `withLogo` items excluded. | Owner + Lawyer | G1 (P1) | LUX-035 | R-11 | [Open], default in use |
| C-08 | **Stock budget and warehouse.** How much stock? Where is it kept: own space or a 3PL? | Inventory module, GST place of business, returns address | A small storeroom at the registered Noida address | Owner | G0 (P0) | LUX-051, LUX-053 |  | [Open], default in use |
| C-09 | **Budget and target launch date** | Team option and phase plan (§31.1, §33) | Launch effort is 192–326 person-days (midpoint about 259) (§32.3a): about 14–24 weeks with a team of 3–4, or 38–65 weeks for one full-time developer | Owner | G0 (P0) | LUX-013, §33.1 |  | [Open], default in use |
| C-10 | **Currency switcher.** The older app had one, the current demo does not. Add a display-only switcher, or stay INR only? | Misleading-price risk, since payment is INR only | INR only, no switcher (§14.6) | Owner | G4 (P2) | LUX-021 |  | [Open], default in use |
| C-11 | **`leadTimeLevel=1` items.** Accept excluding them until Sunsky explains? | Catalogue size versus failed orders | Excluded (§7.2) | Owner | G1 (P1) | LUX-035 |  | [Open], default in use |
| C-12 | **Prepaid incentive and COD refunds.** Which incentive? How are COD orders refunded? | Checkout copy and the refund flow | Free shipping on prepaid orders. COD refunds to a verified UPI ID or bank account (§19.3). | Owner | G4 (P2) | LUX-047 (prepaid incentive) |  | [Open], default in use |
| C-13 | **Tools.** Tally Prime or Zoho Books? Freshdesk or Zoho Desk? | Integrations and exports | Whatever the CA uses. If no preference, Zoho Books and Zoho Desk for their APIs. | Owner + CA | G4 (P2) | LUX-048, LUX-057 |  | [Open], default in use |
| C-14 | **Marketplaces.** Sell on Amazon, Flipkart or ONDC too? | Feed and order integrations | Not before G7 (Growth, LUX-071) | Owner | G7 (P2) | LUX-071 (Growth) |  | [Open], default in use |
| C-15 | **Named officers.** Who is the Grievance Officer, the DPDP contact and the CERT-In point of contact? | Required by law before launch (§21 rows 9, 14, 15) | None: this blocks launch | Owner | G6 (P1) | LUX-063, G6 |  | [Open], default in use |
| C-16 | **Google Merchant availability** for import-on-order items: `InStock` with honest long `shippingDetails`, or `BackOrder` with an availability date? | Feed approval and honest listings (§17.2, §17.7) | `BackOrder` with the ETA as the availability date, until checked against Google's current Merchant policy | Owner | G3 (P2) | LUX-088 (Growth) |  | [Open], default in use |
| C-17 | **AI enrichment (Growth, LUX-083).** Approve the 200-product evaluation, then about US$24 for 3,000 or US$200 for 25,000 products? | Content quality and SEO (§28). Not a launch requirement. | Not built at Launch. Evaluation only when it is started. Model: Claude Opus 5.5. A cheaper model only on the client's explicit decision. | Owner | G7 (P2) | LUX-083 (Growth) |  | [Open], default in use |
| C-18 | **Business identity.** Legal entity name, GSTIN, IEC status, invoice address, bank account, brand rules (logo, tone) | Invoices, imports and payments | None: this blocks Phase 4 | Owner | G0 (P0) | LUX-015, LUX-048 |  | [Open], default in use |
| C-19 | **The current site.** Access to hosting, analytics and Search Console for luxtronics.in | The SEO migration (§17.5) | Migrate from a crawl of the public site only | Owner | G6 (P1) | LUX-064 |  | [Open], default in use |
| C-20 | **Languages.** When is Hindi wanted? | Content and translation cost | English at launch. Hindi decided from data after G7 (LUX-073). | Owner | G7 (P2) | LUX-073 (Growth) |  | [Open], default in use |
| C-21 | **Object storage.** Cloudflare R2 or Amazon S3 for images and private documents, or a split (§6.4)? | Monthly cost, one bill versus two vendors, and where records live | R2 for images, as in D-08. Private documents also in a versioned S3 bucket. Revisit after the C-09 budget answer. | Owner + Tech lead | G1 (P1) | LUX-016, LUX-036 | D-08, C-09 | [Open], default in use |
| C-22 | **Look and brand.** Keep the demo's light, violet and lime look, or return to the older Dark Luxury look and circuit emblem, or offer both with a theme toggle? | The design tokens, the logo and the QA scope | The demo's look, light only (§14.3) | Owner | G1 (P1) | LUX-021, LUX-038 |  | [Open], default in use |
| C-23 | May any live `createOrder` call be made at all? (Launch: no. This question gates only Growth's LUX-084.) If yes: written Sunsky agreement, one low-value item, who approves, and what is the maximum financial loss accepted? If no: accept WireMock-only until Sunsky supplies a sandbox or a documented test method. | Sunsky has no cancel API and `createOrder` has never been tested, so one live call is a real purchase (audit L-01) | No live call. WireMock only. | Owner | G0 (P0) to confirm no live call at Launch; again before LUX-084 (Growth) | LUX-052 (Launch: no live call), LUX-084 (Growth) |  | [Open], default in use |
| C-24 | Positioning. Is Luxtronics a premium "Electronics Edit" (rugged phones, ₹24,999–₹54,999), a broad accessories store, or both with separate ranges? What is the minimum selling price per product? | Decides price floors and which catalogue is worth building; the existing site sells ₹24,999–₹54,999 rugged phones | Both, with the premium range first; no product below a price floor set after F-01 | Owner | G0 (P0) | LUX-027, LUX-033 |  | [Open], default in use |
| C-25 | Existing-site promises. For each of: "genuine manufacturer stock", Pan-India COD, 2–4 day delivery, free shipping over ₹999, 7-day replacement with free reverse pickup, "zero deduction" returns: which products and which fulfilment model do they apply to? | The existing site makes promises that only own stock can keep (audit E-02) | Apply only to own-stock items. Remove from import-on-order pages. | Owner + Lawyer | G0 (P0) | LUX-039, LUX-063 |  | [Open], default in use |
| C-26 | Minimum launch scope. Launch with own stock only, or with import-by-request included (D-39)? | Own-stock launch removes the importer, customs, funding-route and long-ETA risks from day one | Launch includes import by request. **Fallback:** own stock only, if C-37 or C-38 is still open at G4 | Owner | G0 (P1) | LUX-013 (fallback scope) | D-39, C-37, C-38 | [Open], default in use |
| C-27 | Working capital. How much cash may be committed to: the Sunsky prepaid balance, stocked inventory, customs duty and IGST in transit? | Cash is committed to Sunsky balance, stock, and duty and IGST in transit before any sale | None approved | Owner + CA | G0 (P0) | LUX-082, G5 |  | [Open], default in use |
| C-28 | Keeping API access. Who buys from Sunsky to keep at least US$2,000 per rolling 180 days, and how? Is losing API access acceptable? | Losing API access stops the catalogue (R-02) | Purchases planned by the owner; alert at 20% headroom | Owner + Operations lead | G1 (P1) | LUX-028, LUX-072 | R-02 | [Open], default in use |
| C-29 | Operations team. Who receives, inspects, labels, packs and ships? Hours? How many people? | Receiving, labelling, packing and shipping have to be done by named people (§A10) | One owner-led team at the Noida address | Owner | G0 (P1) | LUX-053, LUX-065 |  | [Open], default in use |
| C-30 | Customer support. Channels, hours and reply targets (email, phone, WhatsApp, helpdesk). | Sets the helpdesk, hours and reply targets | WhatsApp + email, business hours | Owner | G4 (P2) | LUX-057 |  | [Open], default in use |
| C-31 | Honest delivery ranges. Approve ETA ranges per fulfilment type, using the formula's real range (12–27 days) rather than the quoted "10–20". | The quoted "10–20 days" is shorter than the formula allows; honest ranges are a legal and brand matter | Show the formula's range, no single date | Owner | G3 (P1) | LUX-045 |  | [Open], default in use |
| C-32 | Checkout when Sunsky cannot be reached. Block import-line checkout (Part 2 §A6), or let it proceed with later verification (§13.2)? | Decides whether a customer can pay when Sunsky cannot be reached (§A6, §13.2) | Block. Follow §A6 | Owner | G4 (P1) | LUX-077 |  | [Open], default in use |
| C-33 | Dropship scope. Is direct supplier-to-customer shipping ever in scope (it changes privacy, customs and brand)? | Direct shipping changes privacy, customs and brand | Not in scope | Owner | G7 (P2) | none (out of scope) |  | [Open], default in use |
| C-34 | Development budget and team. Ceiling in rupees, who builds, and what rate applies? Is a team of 3–4 available, or one developer with AI help? | No rate is assumed, so the build cost cannot be stated without it (§33.1) | Both options priced as ranges | Owner | G0 (P0) | LUX-013, §33.1 |  | [Open], default in use |
| C-35 | Frontend baseline. Keep the uncommitted Vite prototype, or restore the committed Next.js app, or start fresh? Back up the prototype first. | The uncommitted Vite prototype deletes the committed Next.js app (R-20) | Decide by the repository audit and one ADR | Owner + Tech lead | G0 (P0) | LUX-012 | R-20 | [Open], default in use |
| C-36 | Document method. Approve making Part 2 the single authoritative plan, Part 1 referring to it by stable IDs, and a numbering map from old to new sections. | One authoritative plan prevents the two documents drifting (§A0.2) | Approved by proceeding | Owner | G0 (P1) | §A0.2 |  | [Open], default in use |
| C-37 | **Import checkout flow.** For import items: request, then a fresh quote, then pay (D-39), or instant checkout with a live quote? What quote validity (default about 24 h) and auto-send tolerance (±3%)? | Sets LUX-077 versus LUX-085, the conversion risk (R-39) and the legal wording of a price that can change | Request, then fresh quote, then pay. Quote valid about 24 h. Auto-send within ±3% of the quote, above the contribution floor and the minimum basket; otherwise staff review. Mixed carts split. | Owner + Operations lead | G4 (P0) | LUX-077, G4 | D-39, R-39 | [Open], default in use |
| C-38 | **Funding the Sunsky balance.** How will the prepaid balance be topped up from India, by whom, and how often? (The balance is 0; top-up is manual, F25.) | Without a lawful, workable route no supplier order can be placed (R-36) | No route assumed. Launch does not open until one is approved by the CA (P-24) and a small top-up succeeds (LUX-082). Fallback: own-stock-only launch (C-26). | Owner + CA | G4 (P0) | LUX-082, §19.2b | F25, R-36, P-24, C-26 | [Open], default in use |
| C-39 | **Product liability insurance.** Buy cover before launch, accept the risk in writing, or restrict launch categories to lower-risk ones? | Batteries and chargers are the main claim exposure (R-38) | Obtain a broker quote (P-26). Launch without cover only by a written Owner exception. | Owner | G6 (P1) | LUX-063, G6 | R-38, P-26 | [Open], default in use |
| C-40 | **Second supplier.** Is any second source (own import, another wholesaler) wanted to reduce Sunsky dependence? | Sunsky is a single point of failure for import items (R-02, R-05) | None. Sunsky only; the risk is accepted. | Owner | G7 (P2) | none until G7 | R-02, R-05 | [Open], default in use |
| C-41 | **Stop criteria, fraud rules and chargeback ceilings.** When does the Owner pause sales or a category (for example contribution below the floor, chargebacks above a ceiling, return rate above the allowance)? Which §19.2a fraud rules are approved? | Turns the Growth entry gate (§A13) and the risk register into a decision, not a feeling | The proposals in §19.2a and §A13, labelled Proposal until the Owner sets the numbers. No sales expansion without them. | Owner | G4 (P1) | LUX-079, G7 |  | [Open], default in use |
| C-42 | **Database availability.** Accept a single-AZ database with point-in-time recovery and a 99.5% Launch SLO, or pay for Multi-AZ from day one? | Cost versus an outage of a few hours (R-40, D-46) | Single-AZ with PITR and a timed restore. Multi-AZ at Growth entry. | Owner | G0 (P1) | LUX-016, LUX-091 | R-40, D-46 | [Open], default in use |
| C-43 | **Backend language and maintainer.** Confirm Java 25 and Spring Boot 4.2 (D-29) is acceptable to whoever will maintain it, and name that person or firm (R-35). | A stack nobody else can maintain is a business risk, not a technical one | Java and Spring as in D-29, pending the T-22 spike. A second technical person must be named before G6. | Owner | G0 (P0) | LUX-017, G6 | D-29, R-35, T-22 | [Open], default in use |
| C-44 | **Pricing guard data.** The contribution floor per order, the minimum basket, and the return and defect allowance (D-45): what values, from which evidence? | The pricing engine cannot publish an import price without an allowance value (§12.5, REQ-14, REQ-15) | Placeholder profiles in §12.5, labelled Assumption. The allowance is corrected after the landed-cost consignments (T-23, LUX-080). | Owner + CA + Operations lead | G3 (P0) | LUX-033, LUX-077 | D-45, T-23 | [Open], default in use |

## B. Questions for the professionals (asked by the Owner)

| ID | Professional | Question | Feeds | Needed by gate (source in brackets) | Depends on | Status |
|---|---|---|---|---|---|---|
| P-01 | CA | Confirm in writing the HSN codes and GST rates for the launch categories | §19.5, LUX-014 | G0 (from tickets) |  | [Open] |
| P-02 | CA | Approve the invoice and credit-note formats and numbering series. When do e-invoicing (₹5 crore turnover) and e-way bills (stock moves above ₹50,000) start to apply to us? | §19.6, LUX-048 | G4 (from tickets) |  | [Open] |
| P-03 | CA | As an inventory seller of our own goods, are we outside GST TCS (section 52) and income-tax TDS (section 194-O)? We believe so. | §19.5, gate G4, priority P1 | G4 (stated) |  | [Open] |
| P-04 | CA | How do we book import costs, IGST on imports, the Sunsky prepaid balance and bills? Which documents does the bank need when we pay Sunsky? | §19.9, gate G4, priority P1 | G4 (stated) |  | [Open] |
| P-05 | Customs broker | For import-on-order items: courier or air cargo? Who is the importer of record? May parcels go from China straight to customers with Luxtronics as importer, or must they come to our address first? | §13.1, §13.4 | G0 (A11) |  | [Open] |
| P-06 | Customs broker | What are the duty rates (BCD, SWS, IGST) per HSN code for the launch categories? Do any anti-dumping or safeguard duties apply to Chinese-origin goods in them? | §12.2, R-07, gate G3, priority P0 | G3 (stated) | R-07 | [Open] |
| P-07 | Customs broker | What do customs check at the border (BIS, WPC ETA, labels)? When must the importer details be on the package? | §21 rows 4–8, gate G3, priority P1 | G3 (stated) |  | [Open] |
| P-08 | Lawyer | For import-on-order items, the month and year of import is unknown until the item is imported. What do we show on the product page before that? | §14.2, §21 row 8, gate G2, priority P1 | G2 (stated) |  | [Open] |
| P-09 | Lawyer | Draft and approve the policy pack: terms, privacy notice, cookie notice, shipping, returns, refunds and cancellation, warranty, grievance redressal, and the import-on-order disclosure. | §21 row 22, LUX-063 | G5/G6 (from tickets) |  | [Open] |
| P-10 | Lawyer | DPDP: notice and consent texts, retention periods, breach notification, children's data, and contracts with processors (Razorpay, Shiprocket, MSG91, the WhatsApp provider, SES; the Claude API receives product content only). | §20.5, gate G4, priority P1 | G4 (stated) |  | [Open] |
| P-11 | Lawyer | How may we use device brand names in titles ("for iPhone 15")? Approve our takedown procedure. | §21 row 17, R-11, gate G2, priority P1 | G2 (stated) | R-11 | [Open] |
| P-12 | Lawyer | What must Sunsky's written permission for images and texts say to cover our site, Google Shopping and social media? | §21 row 18, S-14, gate G2, priority P0 | G2 (stated) | S-14 | [Open] |
| P-13 | Lawyer | Do our checkout choices (prepaid incentive, COD terms, ETA labels, cancellation terms) meet the E-Commerce Rules and the CCPA dark patterns guidelines? | §21 rows 9–10, gate G4, priority P1 | G4 (stated) |  | [Open] |
| P-14 | EPR consultant | Which EPR registrations (e-waste, battery, plastic packaging) do we need as an importer? By when? What are the yearly targets and the certificate costs? | §21 rows 11–13, §33.4, gate G5, priority P1 | G5 (stated) |  | [Open] |
| P-15 | Compliance consultant | For each launch category: is it under BIS CRS, WPC ETA or TEC MTCTE? May we sell a product registered by its manufacturer, and how do we verify that the registration covers the exact brand and model? | §21 rows 5–7, LUX-034 | G3 (from tickets) |  | [Open] |
| P-16 | Compliance consultant | If we later sell products under our own brand: what is the registration path, how long does it take and what does it cost? | §11.7, LUX-072 | G7 (from tickets) |  | [Open] |
| P-17 | Lawyer | Can the storefront and marketplace copy say "genuine", "brand-sealed" or "genuine manufacturer stock" for goods sourced from Sunsky? What proof is needed? Default: Do not use those phrases for import items. | Gate G3, priority P0 | G3 (stated) |  | [Open] |
| P-18 | Compliance consultant | Classification process. Who classifies Sunsky's 3,416 categories into the compliance classes, with what evidence? Review the first 60 launch categories. Default: Default-deny: anything not clearly `NONE` is blocked. | Gate G3, priority P0 | G3 (stated) |  | [Open] |
| P-19 | Lawyer | Refund timing wording: is "refund initiated within 24 h, credited in 5–7 working days" sufficient for supplier non-delivery? Default: Use that wording. | Gate G4, priority P1 | G4 (stated) |  | [Open] |
| P-20 | Lawyer | If dropship were ever added, is the Sunsky parcel flow a cross-border transfer needing a processor agreement? Default: Not in scope. | Gate G7, priority P2 | G7 (stated) |  | [Open] |
| P-21 | CA | Valuation, declared value and price-point strategy for low-value imports: any risk from invoices that differ from the selling price? Default: None assumed. | Gate G3, priority P1 | G3 (stated) |  | [Open] |
| P-22 | Lawyer | Is the "Luxtronics" mark clear in classes 9 and 35, and what does a conflict search show? Default: Search before filing. | Gate G1, priority P1 | G1 (stated) |  | [Open] |
| P-23 | Compliance consultant | Sampling plan: how many items per supplier batch must be checked before sale (labels, certificates, battery warnings)? Default: 100% of the first batches. | Gate G5, priority P2 | G5 (stated) |  | [Open] |
| P-24 | CA + authorised-dealer bank | Which lawful route and documents allow Luxtronics to pay Sunsky's prepaid balance from India (remittance route, purpose, limits, fees, evidence the bank wants)? Default: no route assumed; launch does not open without one. | §19.2b, §21.5, C-38, LUX-082, gate G4, priority P0 | G4 (stated) | C-38 | [Open] |
| P-25 | Compliance consultant | Validate the census (T-20): sample size, the provisional rule set, and a signed class list for the launch categories. Default: 200-SKU sample. | §21.6, LUX-076, gate G0, priority P0 | G0 (stated) | T-20 | [Open] |
| P-26 | Insurance broker | Is product liability cover available for imported consumer electronics sold online, with what exclusions (batteries), premium and conditions? Default: no cover assumed. | §21.4, C-39, gate G6, priority P1 | G6 (stated) | C-39 | [Open] |

## C. Counts

| Owner | Client questions |
|---|---|
| Owner | 31 |
| Owner + CA | 4 |
| Owner + Lawyer | 3 |
| Owner + Tech lead | 2 |
| Owner + Operations lead | 2 |
| Owner + Catalogue specialist | 1 |
| Owner + CA + Operations lead | 1 |

| Gate (priority) | Client questions |
|---|---|
| G0 (P0) | 11 |
| G0 (P0) to confirm no live call at Launch; again before LUX-084 (Growth) | 1 |
| G0 (P1) | 4 |
| G1 (P1) | 5 |
| G3 (P0) | 1 |
| G3 (P1) | 3 |
| G3 (P2) | 1 |
| G4 (P0) | 2 |
| G4 (P1) | 3 |
| G4 (P2) | 4 |
| G6 (P1) | 3 |
| G7 (P2) | 6 |

## D. Missing-field check

Client rows without an owner: []. Without a default: []. Without a gate: []. Without a blocked ticket: ['C-33', 'C-36', 'C-40'] (these name a section or gate instead of a ticket).
