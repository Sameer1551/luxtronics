import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

# A7 wording on IGST
d.rep("- Import IGST is treated as **not creditable** in every price example until the CA confirms the opposite (P-04). **[Verified-S: creditable in principle, time-limit position disputed]**",
"- Import IGST is shown **both ways** (creditable and not creditable) in every price scenario. The default price configuration uses the not-creditable case until the CA confirms the opposite (P-04). **[Verified-S: creditable in principle; whether the s.16(4) time limit applies is disputed]**")

d.rep("| Account discount % | Learned from J8 quotes by category and price band (median). Default 5% until learned. | Daily |",
"| Account discount % | Learned from J8 quotes by category and price band (median). The 5% default rests on 13 quotes [Measured], so **no price is published until J8 has at least 500 quotes** (T-11). | Daily |")
d.rep("| International freight per kg | J8 freight table, or the client's consolidated forwarder rate | Weekly or per contract |",
"| International freight | J8 freight table by **basket weight band**, or the client's consolidated forwarder rate. Uses chargeable weight (the larger of actual and volumetric weight) and the carrier's minimum charge. The audit's single-item quotes (US$3.13 for 0.12 kg, about US$26/kg) and its 100-unit quotes (about US$6.6–7.9/kg) differ by 3–4×, so the table is filled by spike T-10 before any price is published. | Weekly or per contract |")
d.rep("| IGST on import | Creditable input tax: a cash-flow cost, not a margin cost | — |",
"| IGST on import | A cash-flow cost in every case. Whether it can be claimed back is for the CA (P-04); the default configuration treats it as a **cost** (not creditable) until confirmed | When the CA confirms |")
d.rep("| GST on sale | HSN table. Most electronics accessories are 18% after GST 2.0 [verify per HSN with the CA]. | When rates change |",
"| GST on sale | HSN table, from the CA (P-01). The 18% in the examples is an Assumption [Open]. | When rates change |")
d.rep("| Payment fee | Razorpay contract rate plus 18% GST on the fee | Contract |",
"| Payment fee | Razorpay contract rate plus GST on the fee, **charged on the gross (GST-inclusive) amount**. Public standard rate: 2% + GST (about 2.36%) for domestic cards, UPI, netbanking and wallets; up to 3% + GST for premium methods and international cards [Verified-P, vendor pages disagree on UPI; re-check at G4]. | Contract |")
d.rep("| Target margin, floor and ceiling | Margin profile per category | Set by the client |",
"| Target margin, floor and ceiling | Margin profile per category, set by the client. **Margin is a share of the selling price net of GST** (`(net price − landed cost − variable fees) ÷ net price`). The simulator also shows markup on landed cost. | Set by the client |")

# formula
d.rep("freight_inr       = pack_weight_kg × freight_per_kg_usd × fx × (1 + fx_buffer)",
"freight_inr       = freight_usd(chargeable_weight, basket_band) × fx × (1 + fx_buffer)   # from the T-10 table, never a constant")
d.rep("landed_inr        = assessable_inr + duty_inr + packaging_inr + handling_inr\npct_costs         = payment_fee + cod_rto + shipping_allowance + marketing + target_margin\nnet_price_inr     = landed_inr ÷ (1 − pct_costs)",
"igst_cost_inr     = (assessable_inr + duty_inr) × igst_rate   if import IGST is treated as not creditable, else 0\nlanded_inr        = assessable_inr + duty_inr + igst_cost_inr + packaging_inr + handling_inr\n# the payment fee is charged on the GROSS amount, so it scales with (1 + gst):\npct_costs         = payment_fee_on_gross × (1 + gst_rate) + cod_rto + shipping_allowance + marketing + target_margin\nnet_price_inr     = landed_inr ÷ (1 − pct_costs)")

# 12.3 worked example -> scenarios
a=d.text.index("### 12.3 Worked example [Estimate, every input illustrative]")
b=d.text.index("### 12.4 What the example tells us")
new123="""### 12.3 Worked scenarios [Estimate, every input illustrative]

No single number is a pricing oracle. The four scenarios below use the plan's own inputs (FX ₹90 plus 2% buffer, 5% account discount, duty 22% = BCD 20% plus SWS, packaging ₹15, payment 2.36% of gross, COD/RTO 3%, shipping allowance 7%, marketing 10%, margin 25% of net price, GST 18%) and are computed by `docs/upgrade/rebuild/pricing_scenarios.py`. Prices are rounded up to a price point ending in 9.

| Scenario | Inputs | Landed (IGST creditable) | Price | Landed (IGST not creditable) | Price |
|---|---|---|---|---|---|
| A. Cheap case, consolidated freight | US$2.77, 0.06 kg, freight US$10/kg | ₹376.92 | **₹859** | ₹442.06 | **₹1,009** |
| B. Same case, single-item freight quote | US$2.77, freight US$3.13 for the item | ₹660.26 | **₹1,499** | ₹776.41 | **₹1,759** |
| C. Mid-price item | US$20, 0.25 kg, US$10/kg | ₹2,422.91 | **₹5,479** | ₹2,856.34 | **₹6,459** |
| D. Higher-ticket item | US$45, 0.40 kg, US$7.9/kg (100-unit band) | ₹5,156.74 | **₹11,659** | ₹6,082.25 | **₹13,749** |

Reading the table:

- **The freight placeholder dominates cheap items.** Scenario A uses US$10/kg; with Sunsky's single-item quote (scenario B) the same case costs **₹1,499** instead of ₹859. The earlier headline "₹849" came from a payment fee applied to the net price instead of the gross, and from US$10/kg; both are corrected here.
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

"""
d.text=d.text[:a]+new123+d.text[b:]; d.n+=1

d.rep("- **Cheap items carry heavy fixed costs.** A US$2.77 item ends near ₹849, about 3× its supplier price, because freight, duty and fixed costs dominate. Generic cases often sell for ₹199–499 on Indian marketplaces [Assumption, to be checked against the client's own marketplace data].",
"- **Cheap items carry heavy fixed costs.** A US$2.77 item ends at ₹859 to ₹1,499 depending on freight (§12.3), against generic cases that often sell for ₹199–499 on Indian marketplaces [Assumption, to be checked against the client's own marketplace data]. About 73% of the valid catalogue is phone, Apple and Samsung accessories, mostly cases, so a store built only on this stock does not match the premium \"Electronics Edit\" positioning (C-24). The Owner decides the range architecture before Stage A.")
d.rep("  - the forwarder's rate per kg;\n  - the broker's duty table;\n  - the actual Razorpay rate;",
"  - the forwarder's rate per kg by basket band (T-10);\n  - the broker's duty table;\n  - the actual Razorpay rate (re-check at G4);")
d.save()
