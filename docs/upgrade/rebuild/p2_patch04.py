import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

d.rep("> 💡 **In plain words:** This section covers how an order actually reaches the customer, and what we promise on the website. Items in our Noida warehouse arrive in 2–4 days and can be paid for on delivery. Items we import arrive in about 10–20 days and must be paid online. The website always shows a date range, and never promises more than we can deliver.\n\n### 13.1 Fulfilment models",
"""> 💡 **In plain words:** This section covers how an order could reach the customer, and what the website may promise. **No fulfilment model is approved yet.** What the website may say depends on which model the Owner approves (§13.0). Stocked items could arrive in 2–4 days and be paid on delivery, if the Owner confirms stock and a warehouse. Imported items take about 12–27 days by the plan's own formula and must be paid online. The website always shows a date range, and never promises more than can be delivered.

### 13.0 The fulfilment decision tree (Owner decisions C-01, C-08, C-25, C-26, P-05)

```mermaid
flowchart TD
  Q0{Does the Owner hold or buy stock<br>and confirm a place to keep it?}
  Q0 -- No --> N1[No stocked items.<br>No COD, 2-4 day or 7-day replacement promises.]
  Q0 -- Yes --> S1[Stocked items may use today's site promises<br>only after C-25 approves them per product]
  S1 --> Q1
  N1 --> Q1
  Q1{Will import-on-order lines be sold?}
  Q1 -- No --> OWN[Launch with own stock only, C-26.<br>No importer, QC or supplier orders needed.]
  Q1 -- Yes --> Q2{Importer of record, IEC, customs broker,<br>receiving and QC, GST registration confirmed?}
  Q2 -- No --> WAIT[Import lines stay unpublished or enquiry-only.<br>Phase 7 gate G5 does not open.]
  Q2 -- Yes --> Q3{Written Sunsky answers S-17, S-18, S-19<br>and Owner decision C-23?}
  Q3 -- No --> ENQ[Import lines are enquiry or pending-confirmation only.<br>No live createOrder.]
  Q3 -- Yes --> IMP[Import-on-order with an honest range, prepaid only,<br>supplier ordering behind a feature flag]
  IMP --> Q4{Dropship ever wanted?}
  Q4 -- Yes --> LEGAL[Separate legal decision, C-33, P-20]
  Q4 -- No --> DONE[Consolidated import only]
```

Rules that hold on every branch: no charge when price or availability cannot be verified (§A6); delivery is always a range; "genuine", "brand-sealed" and "manufacturer stock" are not used for supplier-sourced goods unless P-17 allows it; every promise on a product page matches the fulfilment type of that product.

### 13.1 Fulfilment models""")

d.rep("| Delivery | 2–4 days (today's promise) | About 10–20 days (from the ETA engine) | About 10–25 days |",
"| Delivery | 2–4 days, **only if the Owner confirms stock and a warehouse** (today's site promise) | 12–27 days from the ETA formula (15–30 with the cheapest freight method), shown as a range | Not estimated: no basis in the audit |")
d.rep("| Returns | 7-day replacement (today's promise) | Replace or refund if damaged or defective. Change-of-mind returns per client policy. | Practically impossible |",
"| Returns | 7-day replacement (today's site promise, if approved for own stock) | Replace or refund if damaged or defective, **at our cost with limited supplier recourse** (Sunsky has no return API). Change-of-mind returns per Owner policy, decided before launch (C-05). | Practically impossible |")

d.rep("  - **Timeout:** the order goes ahead. **The shopper is never blocked on Sunsky.** The line is marked for verification before the supplier batch.\n  - **The supplier later can't supply:** an automatic full refund for that line within 24 h, plus an apology message.",
"  - **Timeout or no answer:** the line cannot be bought. The shopper sees \"We can't confirm this item right now\" with an enquiry option, and **no payment is taken** (§A6). This replaces the earlier \"order goes ahead\" rule.\n  - **The supplier later can't supply** (after the quote was confirmed and the customer paid): a refund for that line is **initiated within 24 h**, with an apology message. The customer is told when to expect the money in their account: banks usually take about 5–7 working days after a refund is initiated [Assumption; wording to be approved by the lawyer, P-19].")

d.rep("  + international_transit(method)             e.g. 7–12 consolidated air\n  + customs_clearance_buffer                  e.g. 2–4\n  + warehouse_processing                      1  (QC + labelling)\n  + domestic_transit(pincode zone)            1–6 (Shiprocket serviceability)",
"  + international_transit(method)             e.g. 7–12 consolidated air (Sunsky's cheapest method, YanWen, is 10–15)\n  + customs_clearance_buffer                  e.g. 2–4\n  + warehouse_processing                      1  (QC + labelling)\n  + domestic_transit(pincode zone)            1–6 (Shiprocket serviceability)")
d.rep("- **Always shown as a range**, for example \"Delivery between Tue 23 Dec and Fri 2 Jan\". Import items never get a single date.",
"- **Always shown as a range**, for example \"Delivery between Tue 23 Dec and Fri 2 Jan\". Import items never get a single date.\n- **What the formula gives with the plan's own example ranges** [Calc]: 1–3 + 0–1 + 7–12 + 2–4 + 1 + 1–6 = **12–27 days**; with YanWen transit of 10–15 days it is **15–30 days**. The earlier published \"about 10–20 days\" is withdrawn. Calendar adjustments add to both.")

d.rep("   - Print the **importer label** for each SKU (§21): importer name and address, MRP, month and year of import, country of origin, customer care.",
"   - Print the **importer label** for each SKU (§21): the fields the lawyer fixes from the current consolidated Legal Metrology rules (P-08). The candidate list is importer name and address, MRP, country of origin and customer-care details; whether a month-and-year-of-import field is required is [Open].")
d.rep("   - Damaged or missing items become exceptions, with a claim raised with Sunsky through the sales manager.",
"   - Damaged or missing items become exceptions, with a claim raised with Sunsky through the sales manager. The claim window, evidence and remedy are not yet known (S-31), so the cost of a damaged batch is carried by Luxtronics in the cash model (§13.9).")

d.rep("    SUBMITTED --> CANCELLED: via sales manager\n    PAID --> SHIPPED: callback or polling\n    PAID --> CANCELLED: via sales manager",
"    SUBMITTED --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists\n    PAID --> SHIPPED: callback or polling\n    PAID --> CANCELLED: procedure to be confirmed (S-18); no cancel API exists")

d.rep("| Supplier can't supply | — | Automatic full refund within 24 h, plus a notification |",
"| Supplier can't supply | — | Refund initiated within 24 h, plus a notification that states the bank timing |")
d.rep("| Refund method | Prepaid: back to the source via Razorpay (banks take about 5–7 working days). COD: to the customer's UPI or bank account. | The same |",
"| Refund method | Prepaid: back to the source via Razorpay (banks usually take about 5–7 working days after initiation). COD: to the customer's UPI or bank account, by RazorpayX payout or manual transfer (cost and onboarding to be budgeted, §33). | The same |")

# new 13.9 order-to-cash after 13.8
d.rep("- **Prepaid incentive.** A transparent one is allowed, for example free shipping on prepaid orders.\n",
"""- **Prepaid incentive.** A transparent one is allowed, for example free shipping on prepaid orders.

### 13.9 Order-to-cash and working capital (import-on-order)

An import line ties up money for a long time. Timeline for one line, using the §13.3 ranges:

| Day | Event | Cash effect |
|---|---|---|
| T | Customer pays online | + customer price (Razorpay settles on its own cycle; fee about 2.36% of gross) |
| T to T+1 | Next 14:00 IST cut-off; supplier order is submitted (only if §A6 allows) | − supplier price and freight, from the Sunsky prepaid balance, which is **0 and topped up manually** (F25) |
| about T+10 to T+25 | Goods reach customs | − duty and IGST (cash-flow cost; creditability is P-04), broker fees |
| about T+12 to T+27 | Goods received, QC, packed, shipped | − packaging, outbound shipping |
| about T+14 to T+30 | Delivered | no further cash |
| after delivery | Returns or damage claims | − refunds; supplier recourse unconfirmed (S-31) |

Rules:
- The Sunsky balance is topped up **before** the batch is approved; a low balance blocks the batch and alerts the owner.
- The plan holds a **working-capital figure** per stage in §33.6 (supplier balance, duty in transit, stock). The Owner's approved limit (C-27) caps the daily batch value.
- Cash-flow scenarios for stocked and import-on-order lines are produced in the pilot (per-order cash table in the pricing simulator) and reviewed at gate G3.
- Keeping API access requires purchases of at least US$2,000 in 180 days (§A9). A pilot with few orders may fall short; the purchase schedule is the Owner's (C-28).
""")
d.save()
