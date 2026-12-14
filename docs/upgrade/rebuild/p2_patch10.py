"""Part 2 v4 patch 10: appendices, sources, governance, checklist, path and wording clean-up."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

# ---- document control ---------------------------------------------------------
d.rep("| 2.0 | 13 Dec 2026 | Original Master Build Plan (also kept as `newplan.md`). Replaced `plan.md`. |",
      "| 2.0 | 13 Dec 2026 | Original Master Build Plan (kept as `docs/newplan.md`). Replaced `plan.md`. When the Owner adopts v4.0 it replaces the text of `docs/newplan.md`; v2.0 stays in git history. |")
d.rep("The ADR folder is `docs/architecture/adr/`. It is created in the Phase 6 rebuild. The older path `docs/adr/` is retired.",
      "The ADR folder is `docs/architecture/adr/`. It is created in Phase 0 (LUX-012). Every earlier mention of a different ADR path is retired.")

# ---- wording: correction notes resolved in place --------------------------------
d.rep("The timeline is one range with named assumptions (§32.1): **Part 1 effort 45–94 working days** for phases 0–7 for a focused team, shown as calendar weeks at three staffing levels. The older \"20 weeks team / 38 weeks solo\" statement is replaced by that table.",
      "The timeline is one range with named assumptions (§32.1): **Part 1 effort 45–94 working days** for phases 0–7 for a focused team, shown as calendar weeks at three staffing levels (§1.6).")
d.rep("The earlier \"10–20 days\" is withdrawn.", "A shorter single figure is not used.")
d.rep(" This replaces the earlier \"order goes ahead\" rule.", " An order never goes ahead on an unverified line.")
d.rep(' The earlier published "about 10–20 days" is withdrawn.', "")

d.rep("│ Meilisearch ×2   │", "│ Meilisearch ×1   │")
d.rep("**Team size.** This can be built by a small team of 3–4 people in about 20 weeks, or by one developer with AI help in about 38 weeks.",
      "**Team size.** Effort is 45–94 working days on the Part 1 basis. The calendar depends on staffing: about 20 weeks for a team of 3–4, or about 38 weeks for one developer with AI help (§1.6, an Estimate with no evidence yet).")
d.rep("| Price points | For example ending in 9: ₹849, ₹1,299 | Config |", "| Price points | For example ending in 9: ₹859, ₹1,299 | Config |")
# API example payloads
d.rep('{ "amountPaise": 84900, "currency": "INR", "display": "₹849" }', '{ "amountPaise": 85900, "currency": "INR", "display": "₹859" }', count=2)

# ---- gateway state store on the Lean tier -------------------------------------
d.rep("It uses a **distributed token bucket** (Bucket4j with Valkey): 1 token every 1,500 ms, burst 1.",
      "It uses a **distributed token bucket** (Bucket4j; its state lives in PostgreSQL on the Lean tier and in Valkey once Valkey is adopted, §A4): 1 token every 1,500 ms, burst 1.")

# ---- ADR path ---------------------------------------------------------------------
d.rep("`docs/adr/NNNN-title.md`: context, decision, alternatives, consequences.", "`docs/architecture/adr/NNNN-title.md`: context, decision, alternatives, consequences.")
d.rep("| `docs/adr/*` | Whoever decides | Each decision |", "| `docs/architecture/adr/*` | Whoever decides | Each decision |")
d.rep("a short note of one technical decision, kept in `docs/adr/` |", "a short note of one technical decision, kept in `docs/architecture/adr/` |")

# ---- Appendix C ---------------------------------------------------------------------
d.rep("SUNSKY_CREATE_ORDER_ENABLED=     # false everywhere except production (D-16)",
      "SUNSKY_CREATE_ORDER_ENABLED=     # false in EVERY environment, production included, until the Owner approves a live order (C-23, §A6)")
d.rep("# Valkey\nVALKEY_URL=\nVALKEY_PASSWORD=                 # secret",
      "# Valkey (only once adopted, §A4; the Lean tier keeps rate-limit state in PostgreSQL)\nVALKEY_URL=\nVALKEY_PASSWORD=                 # secret")
d.rep("# Meilisearch (backend only: the storefront searches through /api/v1/search)",
      "# Meilisearch Community Edition, one instance (backend only: the storefront searches through /api/v1/search)")

# ---- Appendix E ---------------------------------------------------------------------
d.rep("- [ ] The mirror is within ±0.5% of Sunsky, and 95% of changes go live within 2 hours, for 7 days in a row.",
      "- [ ] `reconcile()` has run on 7 consecutive days with every gap explained or ticketed (§9.5), and the freshness SLI (§A3) is reported daily against targets set after the pilot.")
d.rep("- [ ] The supervised first Sunsky order is complete (the Phase 5 gate).",
      "- [ ] The order connector passes its WireMock contract tests (§24.2). No live `createOrder` has been made, unless C-23, S-17, S-18 and S-19 were answered in writing and the Owner approved it. If a live first order was approved, its record is attached (gate G5).")
d.rep("`SUNSKY_CREATE_ORDER_ENABLED` is true only in production.",
      "`SUNSKY_CREATE_ORDER_ENABLED` is false everywhere, production included, unless the Owner has approved live ordering (C-23).")
d.rep("- [ ] The DR drill restored production into the second region within RTO 4 h and RPO 5 min (§22.8).",
      "- [ ] The restore drill for the launch tier passed within the RTO and RPO set in §22.8, and the failover time was recorded.")

# ---- Appendix F ---------------------------------------------------------------------
d.rep("""  - Never renumber sections or IDs (such as D-01, F1, R-01, C-01, S-01, P-01 and LUX-010), because tickets and code comments point to them.""",
      """  - Never renumber sections or IDs (such as D-01, F1, R-01, C-01, S-01, P-01, T-01 and LUX-010), because tickets and code comments point to them. The numbering map is §A0.4.""")
d.rep("""| 2.0 | 13 Dec 2026 | Complete rewrite after the Sunsky API audit. Replaces `docs/plan.md` (version 1). |""",
      """| 2.0 | 13 Dec 2026 | Complete rewrite after the Sunsky API audit. Replaces `docs/plan.md` (version 1). |
| 3.0 | 13 Dec 2026 | Binding corrections, governance and the client checklist added on top of v2.0. |
| 3.1 | 13 Dec 2026 | Comprehensive edition paired with the Developer Handbook. |
| 4.0 | 13 Dec 2026 | Rebuilt after the independent audit. See Appendix G for every change by finding ID. |""")

# ---- Sources -----------------------------------------------------------------------
s0 = d.text.index("- `docs/chat2gpt.md` and `docs/chat3.md` to `docs/chat6.md`")
d.rep("- `docs/chat2gpt.md` and `docs/chat3.md` to `docs/chat6.md`: earlier design discussions and the old LUX-006 to LUX-009 tickets.",
      "- `docs/chat2gpt.md`, `docs/chat3.md` and `docs/chat4.md`: earlier design discussions and the old LUX-006 to LUX-009 tickets (deleted from the working tree, kept in git history).\n- `docs/upgrade/01` to `06`: the project understanding, the forensic audit (89 findings), the Sunsky verification matrix, the master question register (120 questions), the architecture challenge and the external fact verification behind this version.")
a = d.text.index("**Outside sources**")
b = d.text.index("# C. PROJECT GOVERNANCE AND CHANGE CONTROL")
# keep the "---" separator before section C
sep_idx = d.text.rindex("---", a, b)
new_src = """**Outside sources.** Each was checked in `06_EXTERNAL_FACT_VERIFICATION.md` (13 December 2026) with the label P (primary source) or S (secondary only). The check used a search tool that returns page summaries, so re-check each at its gate.
- Platform support: Oracle Java SE support roadmap (https://oracle.com/java/technologies/java-se-support-roadmap.html); Spring Boot 4.2.0-RC1 announcement (https://spring.io/blog/2026/10/23/spring-boot-4-2-0-RC1-available-now/); PostgreSQL versioning policy (https://www.postgresql.org/support/versioning); Next.js support policy (https://nextjs.org/support-policy); Valkey releases (https://valkey.io/topics/releases/).
- Search: Meilisearch Enterprise Edition and licensing (https://www.meilisearch.com/docs/resources/self_hosting/enterprise_edition.md).
- Indian compliance: BIS Compulsory Registration Scheme (https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme); DoT Equipment Type Approval (https://eservices.dot.gov.in/equipment-type-approval-eta); MTCTE (https://www.eservices.dot.gov.in/mtcte); CCPA dark patterns guidelines (https://pib.gov.in/PressReleasePage.aspx?PRID=1983994); Legal Metrology (Packaged Commodities) Rules 2011; Consumer Protection (E-Commerce) Rules 2020; EPR guidance for e-waste and batteries (https://tnpcb.gov.in/pdf_2024/GuidanceDocEPR.pdf); DPDP Rules 2025 (https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months); CERT-In directions 2022; GST e-invoicing threshold (https://tallysolutions.com/gst/e-invoicing-threshold/); courier imports FAQ (https://chennaicustoms.gov.in/wp-content/uploads/2025/10/Faq.pdf); import IGST credit (https://www.indiafilings.com/learn/input-tax-credit-imports/, secondary).
- Prices: Razorpay (https://razorpay.com/pricing/?preferred-country=IN); Vercel (https://vercel.com/pricing); Anthropic API pricing and Message Batches (https://platform.claude.com/docs/en/about-claude/pricing). AWS Mumbai prices were **not** re-verified.
- Anything marked [Verified-S] or [Open] in this plan needs a professional's written answer before the feature that depends on it ships (R-32).


"""
d.text = d.text[:a] + new_src + d.text[sep_idx:]
d.n += 1

# ---- Section C / D / E ---------------------------------------------------------------
d.rep("| How should the developer implement a feature? | Part 1 — Developer Implementation Handbook |",
      "| How should the developer implement a feature? | Part 1 — Developer Implementation Handbook (it may be stricter than this plan but may not contradict §A or §B; precedence is set only by §A0.2) |")
d.rep("add checkout and supervised ordering → launch in controlled cohorts",
      "add checkout and order handling tested against a fake supplier (live supplier orders only if the Owner approves) → launch in controlled cohorts")
d.rep("## Companion to Master Project Plan v3.0", "## Companion to Master Project Plan v4.0")
d.rep("""- [ ] Phase 0: business decisions, access and supplier questions.
- [ ] Phase 1: technical foundation demonstration.
- [ ] Phase 2: 2,000–5,000 SKU pilot report.
- [ ] Phase 3: catalogue import and sync report.
- [ ] Phase 4: catalogue website and product-page approval.
- [ ] Phase 5: payment and checkout test approval.
- [ ] Phase 6: fulfilment and supervised supplier-order approval.
- [ ] Phase 7: production launch approval.""",
"""These are the phase gates of §A11 and §32.1. The numbers are the same everywhere.

- [ ] Phase 0 (G0): business decisions, access, the rotated secret and the supplier questions.
- [ ] Phase 1: technical foundation demonstration.
- [ ] Phase 2 (G1): the 2,000–5,000 SKU pilot report, the soak-test result and the image-quota answer.
- [ ] Phase 3: the catalogue model, mapping and mirror checks.
- [ ] Phase 4 (G2): the catalogue website, search benchmark and product-page approval.
- [ ] Phase 5 (G3): the price rules, freight table, duty and GST confirmation, and compliance classes.
- [ ] Phase 6 (G4): payment, checkout and invoice test approval, in test mode.
- [ ] Phase 7 (G5, G6): the mock operating day, the order connector tested against a fake supplier (a live supplier order only if you approved it), and production launch approval.
- [ ] Phase 8 (G7): each scale step, only when its measured trigger fires.""")
d.save()
