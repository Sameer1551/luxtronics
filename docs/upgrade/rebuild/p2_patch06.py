import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

# plain words pricing
d.rep("and round to a nice number such as ₹849.","and round to a price point such as ₹859.")
d.rep("> - **What it means for cheap items.** A $2.77 phone case ends up at about ₹849 when imported one at a time. Very cheap items only work in bundles, or when bought in bulk and stocked.",
"> - **What it means for cheap items.** A $2.77 phone case ends up between about ₹859 and ₹1,499 when imported one at a time, depending on the freight rate (§12.3). Very cheap items only work in bundles, or when bought in bulk and stocked.")
d.rep("The earlier headline \"₹849\" came from a payment fee applied to the net price instead of the gross, and from US$10/kg; both are corrected here.",
"The payment fee is always charged on the gross amount and freight always comes from the T-10 table, never from a constant.")

# 15.5
d.rep("""  - Meilisearch Community Edition has no built-in replication; replication and sharding are Enterprise Edition features since v1.37.
  - So we run **two identical nodes** in different availability zones, both written by the indexer.
  - The API's search client reads from a healthy node, with health-checked failover.""",
"""  - Meilisearch Community Edition (MIT) has no replication or sharding. Those need the Enterprise Edition (BUSL-1.1, v1.37 or later), which is not free for production use [Verified-P].
  - So the Lean and Launch tiers run **one instance**, rebuilt from PostgreSQL. If it is down, the storefront falls back to PostgreSQL full-text search (slower, same results rules), behind a health check.
  - A second Community node would only be an independent copy with no consistency guarantee; it is not used as high availability.
  - Real high availability for search is a Scale-tier decision under an ADR: a commercial Enterprise licence, Meilisearch Cloud, or another engine, costed at the time.""")
d.rep("  A full rebuild of 850,000 documents is expected to take under 1 hour.","  A full rebuild of 850,000 documents is expected to take under 1 hour [Estimate; no benchmark is cited, benchmark T-08 replaces it]. Sizing assumes 2.55 SKUs per product group from one sample of 3,699 SKUs; recompute after curation (§7.5).")

# tests
d.rep("- **Pricing:** the §12.3 example gives exactly **₹849**. Guardrails hold large drops. Price endings round correctly.",
"- **Pricing:** the formula is tested with **named fixtures** (the four §12.3 scenarios from `pricing_scenarios.py`, both IGST cases, boundary values for floor, ceiling and price points), not against one headline price. Payment fee is checked on the gross amount. Guardrails hold large drops. Price endings round correctly.")
d.rep("- Timestamps in `MM/dd/yyyy HH:mm:ss` are parsed in the configured zone. The window just inside and just outside the boundary is checked.",
"- Timestamps in `MM/dd/yyyy HH:mm:ss` are parsed in the configured zone. The window just inside and just outside the boundary is checked, **for both candidate zones** (`Asia/Shanghai` and UTC−5, F12) and for a mass re-stamp of more than 500,000 changes (§9.6).\n- **Order connector (documented, never observed).** The `createOrder` WireMock stubs are built from documentation only. Tests of the order path prove our state machine (including `UNKNOWN_OUTCOME` and no blind retry), not Sunsky's real behaviour. Each such test is tagged `@Documented` so a reader cannot mistake it for a contract test.\n- **Checkout honesty tests.** A checkout acceptance list derived from the dark-pattern guidelines (no false urgency, no late fees, no pre-ticked extras, cancellation as easy as ordering, delivery shown as a range).")
d.rep("| Mirror | Valid SKUs in the mirror vs the Sunsky total (a `pageSize=1` probe) | Within ±0.5% |",
"| Mirror | Per partition and status: our rows against Sunsky's `total` (a `pageSize=1` probe, counts only) | Every gap explained or ticketed; no percentage pass mark |")
d.save()
