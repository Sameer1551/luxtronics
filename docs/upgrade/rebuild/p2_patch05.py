import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

# ---- §21 compliance ----
d.rep("> **Every row below must be confirmed by the right professional:** a CA, a customs broker, a compliance or EPR consultant, or a lawyer.",
"> **Every row below must be confirmed by the right professional:** a CA, a customs broker, a compliance or EPR consultant, or a lawyer. External facts were checked in `docs/upgrade/06_EXTERNAL_FACT_VERIFICATION.md`. Where that file marks an item OPEN, this table says so; no OPEN item is stated here as a rule.")
d.rep("Relevant examples: **power adapters and chargers, power banks, lithium-ion cells and batteries, smart watches, wireless headphones and earphones.** TWS charging cases may need their own registration. | Always | Compliance consultant |",
"Relevant examples: **power adapters and chargers, power banks, lithium-ion cells and batteries, smart watches, wireless headphones and earphones.** TWS charging cases may need their own registration. The product list comes from the **current** MeitY/BIS schedule under the Electronics and IT Goods (Compulsory Registration) Order, 2021 **[Verified-S]**; a 2026 amendment exists whose content is **[Open]** (X-03). | Always | Compliance consultant |")
d.rep("| 6 | **WPC ETA** | Wireless equipment (Bluetooth, Wi-Fi) needs an Equipment Type Approval from WPC (Saral Sanchar portal) to import. |",
"| 6 | **WPC ETA** | Wireless equipment (Bluetooth, Wi-Fi) needs an Equipment Type Approval. For licence-exempt devices DoT grants ETA on **self-declaration** (DoT office memorandum, 9 Sep 2024), by the importer or its authorised Indian representative; radar, jammers, drones and satellite equipment are excluded **[Verified-P]**. RF test reports are usually kept as evidence **[Verified-S]**. The customs broker confirms the filing route. |")
d.rep("| 7 | TEC MTCTE | Telecom equipment (cellular smartwatches, routers, modems, some IoT) needs mandatory testing and certification |",
"| 7 | TEC MTCTE | Telecom equipment needs mandatory testing and certification, in phases. Which categories are in scope (smartwatches and handsets in particular) conflicts between sources **[Open]**; the default is block until the compliance consultant confirms the category (P-15). |")
d.rep("| 8 | **Legal Metrology** (Packaged Commodities Rules) | - **Each product page shows:** the importer's name and address, the generic name, net quantity, **month and year of import**, MRP including all taxes, customer care details and **country of origin**.<br>- Imported packages carry an importer sticker **before sale**. Our receiving step applies it (§13.4). | Before launch | Lawyer | Launch. A PDP template and receiving SOP. |",
"| 8 | **Legal Metrology** (Packaged Commodities Rules, 2011, as amended) | - E-commerce entities must show the mandatory declarations on the product page **[Verified-S]**. Imported goods must show the country of origin **[Verified-S]**; MRP is inclusive of all taxes **[Verified-S]**.<br>- **The exact field list is fixed by the lawyer from the current consolidated rules (P-08).** The candidate list is: importer name and address, generic name, net quantity, MRP, country of origin, customer care. Whether a \"month and year of import\" field is still required is **[Open]**: one source lists it as omitted from 1 Oct 2022 and this was not confirmed.<br>- Sunsky's API supplies no MRP and no country of origin, so these come from the Owner or the product label.<br>- Imported packages carry an importer sticker **before sale**. Our receiving step applies it (§13.4). | Before launch | Lawyer | Launch. A PDP template, a field source for every field, and a receiving SOP. |")
d.rep("| 10 | **CCPA dark patterns guidelines 2023** | None of the 13 listed dark patterns, among them false urgency, basket sneaking, confirm-shaming, drip pricing, forced action, nagging and subscription traps. **Fees are shown upfront** and stock and urgency messages are true. Self-audit every year. |",
"| 10 | **CCPA dark patterns guidelines 2023** (Central Consumer Protection Authority, notified 30 Nov 2023 **[Verified-S]**) | None of the 13 listed dark patterns, among them false urgency, basket sneaking, confirm-shaming, drip pricing, forced action, nagging and subscription traps. **Fees are shown upfront** and stock and urgency messages are true. Legal force is debated in commentary, so the guidelines are applied as design rules and checkout acceptance tests regardless. Self-audit every year. |")
d.rep("| 11 | **E-waste EPR** (E-Waste Rules 2022) | An importer of listed electrical and electronic equipment counts as a \"producer\". It must register on the CPCB EPR portal and meet recycling targets. | Before importing listed items at scale | EPR consultant | Stage B |",
"| 11 | **E-waste EPR** (E-Waste Rules 2022) | An importer of listed electrical and electronic equipment counts as a \"producer\" and registers on the CPCB EPR portal; customs may ask for the registration certificate or the registered producer's authorisation letter **[Verified-S]**. Who is the producer depends on the importer of record (C-18, P-05). Whether an online seller of imported goods needs its own registration is **[Open]** (P-14). | **Before the first listed item is imported or published.** \"At scale\" is not used until the consultant defines it (P-14). | EPR consultant | First import of the class |")
d.rep("| 12 | **Battery EPR** (Battery Waste Rules 2022) | Importers of batteries, **including batteries inside devices** (power banks, earbuds, watches), register with CPCB, meet collection targets and label products | Before importing battery items at scale | EPR consultant | Stage B |",
"| 12 | **Battery EPR** (Battery Waste Rules 2022) | Importers of batteries, **including batteries inside devices** (power banks, earbuds, watches), are \"producers\" and register with CPCB, meet collection targets and label products **[Verified-S]**. Current targets and dates come from the consolidated text (X-05). | **Before the first battery item is imported or published** (this matches the `BATTERY` class rule in §21.2) | EPR consultant | First import of the class |")
d.rep("| 13 | Plastic packaging EPR | Registration as an importer or brand owner (PIBO) for plastic packaging, depending on thresholds | Before scale | EPR consultant | Stage B |",
"| 13 | Plastic packaging EPR | Registration as an importer or brand owner (PIBO) for plastic packaging, depending on thresholds **[Open: not verified]** | Defined by the consultant (P-14) | EPR consultant | Set by P-14 |")
d.rep("| 18 | Image and content rights | Written permission from Sunsky to store, resize and show images and text, including in Google Shopping (§16.3) | Before Stage A | Client | Stage A |",
"| 18 | Image and content rights | Written permission from Sunsky to store, resize and show images and text, including in Google Shopping (§16.3), and written confirmation of the non-watermark download quota (S-13, S-14, P-12). **If refused, the Stage A plan fails**, so this is a Phase 0 blocker. | Phase 0 (before any image download beyond a test) | Client | G1 |")
d.rep("| 24 | Reviews | Only real reviews (Phase 7). Follows IS 19000:2022 (voluntary). | Phase 7 | Product owner | Phase 7 |",
"| 24 | Reviews | Only real reviews (Phase 7). Follows IS 19000:2022 (voluntary). | Phase 7 | Product owner | Phase 7 |\n| 25 | **Compliance classification process** | Every Sunsky category (3,416) gets a compliance class from a **named qualified person** with the evidence kept. Classification is **default-deny**: an unclassified category cannot publish. The first 60 launch categories are reviewed before Stage A. | Before Stage A | Compliance consultant (P-18) | G3 |")
d.rep("| `RESTRICTED` | Row 19 above | **Never** |",
"| `RESTRICTED` | Row 19 above | **Never** |\n| `UNCLASSIFIED` | Any category with no signed classification | **Blocked** (default-deny) |")
d.rep("**The effect on Stage A** (§7.4): the launch selection leans on `NONE` categories (cases, protection, stands, mounts and non-electronic accessories). Certified electronics follow as certificates arrive, often through the \"promote to stocked\" path with a compliant brand.",
"**The effect on Stage A** (§7.4): the launch selection leans on `NONE` categories (cases, protection, stands, mounts and non-electronic accessories). Those are also the lowest-price items (§12.4), so the compliance-safe range and the premium \"Electronics Edit\" positioning pull in opposite directions; the Owner decides the range architecture (C-24). Certified electronics follow as certificates arrive, often through the \"promote to stocked\" path with a compliant brand.")

# ---- §22 infrastructure ----
d.rep("> - **Backups.** Backups are copied to a second Indian region (Hyderabad).",
"> - **Backups.** Point-in-time backups from the first environment; copies to a second Indian region (Hyderabad) from the Scale tier. The tiers in §A4 decide what is built when; this section describes the **Scale tier** as the reference and says what the Lean and Launch tiers leave out.")
d.rep("### 22.2 Production architecture (AWS ap-south-1, two Availability Zones)",
"""### 22.2 Production architecture by tier (AWS ap-south-1)

| Component | Lean (pilot) | Launch (first paying customer) | Scale (reference below) |
|---|---|---|---|
| Backend | One `api` task, one `worker` task, same image | 2 `api` tasks, 1 `worker` | `api` ×2–10, `worker` ×1–3 |
| Database | PostgreSQL, single-AZ, PITR | Multi-AZ, restore drill passed | Multi-AZ plus read replica if T-09 shows need |
| Search | PostgreSQL full-text | Same, or one Meilisearch Community instance if T-08 requires | One instance rebuilt from PostgreSQL; HA only under a commercial licence |
| Cache and sessions | None (database rate-limit state, signed cookies) | None unless measured | Valkey 9.1 or 8.1 |
| Images | Object storage plus CDN | Same | Plus imgproxy tasks |
| Backups | PITR, daily snapshot | Plus tested restore | Plus cross-region copy |
| DR gates | None; a restore test once | RTO 4 h and RDS failover under 2 min are **Launch** gates | Quarterly drill |

The diagram and sizing table below are the **Scale tier reference**, not the starting build.

### 22.2a Scale-tier reference (two Availability Zones)""")
d.rep("                     │  EC2 Meilisearch ×2 (one per AZ)                          │",
"                     │  EC2 Meilisearch ×1 (Community, rebuildable from PostgreSQL)│")
d.rep("| Meilisearch | 2 × EC2 (`r7g.medium`, 8 GB) + gp3 50 GB | Grows to `r7g.xlarge` (32 GB) for the full catalogue |",
"| Meilisearch | 1 × EC2 (`r7g.medium`, 8 GB) + gp3 50 GB | Grows to `r7g.xlarge` (32 GB) for the full catalogue. Community Edition has no replication; a second node is only an independent copy [Verified-P]. |")
d.rep("| Meilisearch EC2 ×2 + EBS | 100–140 |","| Meilisearch EC2 ×1 + EBS (one node: the plan's two-node figure halved, an assumption) | 50–70 |")
d.rep("| **AWS subtotal** | **about 840–1,185** |","| **AWS subtotal** (with one search node: the plan's 840–1,185 less 50–70) | **about 790–1,115** |")
d.rep("| **Total** | **about 930–1,400** |","| **Total, Scale tier** | **about 880–1,330** |")
d.rep("### 22.10 Running cost (Stage B, monthly) [Estimate, verify current prices]",
"### 22.10 Running cost by tier (monthly) [Estimate; AWS prices not re-verified, see `06_EXTERNAL_FACT_VERIFICATION.md` §5]")
d.rep("**Lean start (Stage A only, about US$200–300 a month).**\n- RDS single-AZ `db.t4g.medium`, one small `api` + `worker` task, a single Meilisearch `t4g.medium`, fck-nat, no cross-region copies.\n- Trade-off: no automatic failover.\n- Upgrade to the table above **before** Stage B or the first marketing push.",
"""**The three tiers, scope stated side by side** (one cost model; every other cost figure in this document points here):

| Tier | Scope | US$ a month | Basis |
|---|---|---|---|
| Lean pilot | Infrastructure and tooling only: single-AZ `db.t4g.medium`, one `api` + `worker`, object storage and CDN, fck-nat, error tracking. No customers. | about 200–300 | Plan estimate, unchanged |
| Launch | Lean plus Multi-AZ database, tested restore, WAF, monitoring and paging, **180-day India log retention including the Vercel log drain** (US$0.50 per GB, nothing included **[Verified-P]**; volume unknown) | **[Open]**: to be priced in the AWS calculator and from log volume at G0 | Not stated until priced |
| Scale (Stage B reference) | The table above | about 880–1,330 | Plan estimate with one search node |

Software and services (payment fees, SMS, WhatsApp, email, AI enrichment) are listed per order or per use in §33.3, not here. The trade-off at the Lean tier is no automatic failover; the Launch tier closes it before the first paying customer.""")

# 22.8 DR scope
d.rep("- **Drills:** every quarter, restore to a scratch environment and time it. The result is recorded in `docs/operations/dr-drills.md`.",
"- **Drills:** at the Lean tier, one restore to a scratch environment before launch. From the Launch tier, a drill every quarter, timed, with the result recorded in `docs/operations/dr-drills.md`. The RTO 4 h and RPO 5 min targets are **Launch-tier gates** (§A4), not Lean-tier gates.")
d.save()
