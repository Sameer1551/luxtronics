"""Part 1 v2 patch 01: hand-edited sections (the generated section 22 is built by build_part1.py)."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md'
d = Doc(P)

# ---- header ---------------------------------------------------------------------------
d.rep("**Version 1.0 · 13 December 2026 · Derived from Luxtronics Master Build Plan v2.0 and reviewed Master Plan v3.0**",
      "**Version 2.0 · 13 December 2026 · Rebuilt to match Master Project Plan v4.0 (supersedes Handbook v1.0)**")
d.rep("> **Authority rule:** Part 2 is the project-wide requirements and decision document. This Part 1 is the engineering execution guide. Where an old implementation detail conflicts with a confirmed decision in Part 2 or the correction register below, the confirmed decision wins. Never silently change scope: record material changes in an Architecture Decision Record (ADR).",
      "> **Authority rule:** Precedence between documents is set in one place only: Part 2 §A0.2. This handbook is rank 5. It may be stricter than Part 2, but it may not change a business decision or contradict ranks 1–4. A conflict is a defect: fix Part 2 first, then regenerate §22 below. Never silently change scope: record material changes in an Architecture Decision Record (ADR).\n>\n> **Generated section:** §22 is generated from Part 2 §8–§30 and §32 by `docs/upgrade/rebuild/build_part1.py`. Do not edit it by hand. Every other section is edited here.")

# ---- 0.1 principles --------------------------------------------------------------------
d.rep("8. **Do not upgrade the infrastructure stack before load testing shows a need.** Start with a modular monolith, PostgreSQL, one controlled importer worker and one search service.",
      "8. **Do not upgrade the infrastructure stack before a measurement shows a need.** Start on the Lean tier of Part 2 §A4: a modular monolith, one PostgreSQL, one importer worker, and one search instance only if benchmark T-08 requires it. Add Multi-AZ at the Launch tier and Valkey, a replica or a search cluster at the Scale tier, each only when its trigger fires.")
d.rep("10. **Every import, price calculation, supplier order and payment transition must be observable and auditable.**",
      "10. **Every import, price calculation, supplier order and payment transition must be observable and auditable.**\n11. **Never call or test `order!createOrder.do` live.** It creates a real, paid supplier order and Sunsky has no cancel API. Use WireMock. A live call needs an Owner decision (C-23) and Sunsky's written test and cancel procedures (S-17, S-18, S-19) (Part 2 §A6).\n12. **Never place a Sunsky key or secret in a document, code, test, fixture, log, frontend or committed env file.** The pair that was shared in chat must be rotated first (LUX-010). The only home for the new pair is the backend secrets `SUNSKY_API_KEY` and `SUNSKY_API_SECRET`.\n13. **Make no claim a test has not earned.** Any rate, price, date or count without its sample size, window and method is an Estimate, not a measurement (§0.2).")

# ---- 0.2 labels ------------------------------------------------------------------------------
d.rep("""- **CONFIRMED:** directly established by an API test, repository inspection or authoritative source.
- **MEASURED:** benchmarked in the current environment, with date, dataset and method recorded.
- **ASSUMPTION:** plausible but not yet verified.
- **OPEN:** requires the client, Sunsky or a qualified professional to answer.
- **DECISION:** chosen implementation approach; record alternatives and consequences in an ADR.""",
"""These are the labels of Part 2 §A0.3. Use exactly these.

- **[Confirmed]:** stated in an official document or shown in a recorded test with the call, the date and the response kept. Confirmed only for the conditions tested (rate, window, sample size).
- **[Measured]:** our own measurement, with the sample size `n`, the time window and the method written next to it. Without `n` and window it is an Estimate.
- **[Estimate]:** calculated from measured numbers. It could be off by a factor of two.
- **[Assumption]:** treated as true until someone confirms it. It has a matching question in the register.
- **[Decision]:** the plan's recommendation. It becomes binding only when the Owner approves it or Part 2 §A lists it as an engineering rule.
- **[Open]:** needs an answer from the Owner, Sunsky, a professional or a test before dependent work starts.
- **[Verified-P] / [Verified-S]:** an external fact checked on a primary source / only on a secondary source.""")

# ---- 0.3 ADR names -----------------------------------------------------------------------------
d.rep("""      ADR-0001-modular-monolith.md
      ADR-0002-product-identity.md
      ADR-0003-search-engine.md""",
"""      ADR-001-architecture-and-tiers.md
      ADR-002-search-engine.md
      ADR-003-high-availability.md
      ADR-004-supplier-ordering.md
      ADR-005-frontend-baseline.md
      ADR-006-pricing-and-fees.md""")
d.rep("Each ADR must include: context, problem, options, decision, reasons, consequences, risks, date, owner and status.",
      "Each ADR must include: context, problem, options, decision, reasons, consequences, risks, date, owner and status. ADR-001 to ADR-006 are proposed in `docs/upgrade/05_ARCHITECTURE_CHALLENGE.md`; they are accepted, changed or rejected by the Owner. The open questions live in `docs/upgrade/04_MASTER_QUESTION_REGISTER.md` (120 rows, gates G0 to G7).")

# ---- 13.2 supplier order -------------------------------------------------------------------------
old = d.text[d.text.index("## 13.2 Supplier order creation"):d.text.index("# 14. Security and privacy implementation")]
new = """## 13.2 Supplier order creation

The supplier order-creation API (`order!createOrder.do`) has never been observed to succeed or fail. The audit made one empty-parameter call that created nothing. That is not a precedent. A real call creates a paid order, Sunsky has no cancel API, and nobody knows the response shape.

**The rule (Part 2 §A6, §9.10).** No live call is made by anyone until all four are on file: an Owner decision (C-23), Sunsky's written test or sandbox procedure (S-17), Sunsky's written cancel procedure (S-18), and confirmation of whether Sunsky stores our own order reference (S-19). Until then:

1. build the order connector against WireMock stubs written from the documentation only, and tag every such test `@Documented` so nobody mistakes it for a contract test;
2. keep `SUNSKY_CREATE_ORDER_ENABLED=false` in every environment, production included;
3. require explicit human approval for every order once live ordering is allowed, with a daily cap and a second approver above a limit;
4. re-quote every line immediately before submission and stop if a price rose past the tolerance or a line became unavailable;
5. document how to query and reconcile an order (`getOrderList`, `getOrderDetails`).

If a request times out after submission, set `UNKNOWN_OUTCOME`, block automatic retry, and reconcile by a person using proof of absence from the Sunsky order list.

---

"""
d.rep(old, new)

# ---- 17 roadmap -------------------------------------------------------------------------------------
d.rep("""The following is the recommended engineering sequence. Durations are planning ranges, not contractual promises. Dependencies and client response time can change them.""",
"""The following is the recommended engineering sequence. Durations are planning ranges, not contractual promises. Dependencies and client response time can change them.

**These are the phase numbers and gates of Part 2 §A11 and §32.1. They are the only phase numbers in either document.**

| Phase | Effort (working days) | Gate | What the gate proves |
|---|---|---|---|
| 0 Repository and decision baseline | 2–4 | G0 | The P0 questions are answered or defaulted in writing; the secret is rotated |
| 1 Local platform foundation | 3–6 | G1 (part) | A reproducible local stack; no real credential in any repository |
| 2 Sunsky connector and pilot importer | 5–10 | G1 | Soak test T-01 done; image quota, content rights and `leadTimeLevel` answered (S-13, S-14, S-15) |
| 3 Catalogue and family model | 5–10 | G1 closed | Mirror checks visible; the catalogue specialist signs the pilot grouping |
| 4 Images, search, storefront | 10–20 | G2 | Search benchmark T-08 and the image plan T-17 |
| 5 Price, availability, eligibility | 5–12 | G3 | Freight table T-10; duty and GST confirmed by the broker and CA; compliance classes signed |
| 6 Accounts, cart, payment, orders (test mode) | 10–20 | G4 | Payment test mode passed; checkout rules signed |
| 7 Operations, security, launch | 5–12 | G5, G6 | First supplier order only if C-23 allows; public launch |
| 8 Scale | open-ended | G7 | A measured trigger per step |
| **Total, phases 0–7** | **45–94** | | |

The calendar is stated once, in Part 2 §1.6, at three staffing levels (about 9–19 weeks, 20 weeks and 38 weeks). They disagree by about 2× and none has evidence behind it. Re-base after Phase 2.""")
d.rep("""Exit criteria:
- clean build and test baseline;
- no destructive rewrite decision without evidence;
- accepted architecture and scope;
- blocker list assigned.""",
"""Exit criteria (gate G0):
- clean build and test baseline;
- the untracked prototype is backed up before any cleanup, and one ADR records which frontend is the production baseline (ADR-005, register row T-12);
- no destructive rewrite decision without evidence;
- accepted architecture tier and scope;
- the exposed Sunsky secret is rotated and a full-history secret scan is clean (LUX-010);
- the P0 register rows are answered or have a written default; blockers are assigned.""")
d.rep("""Exit criteria:
- pilot count reconciles;
- no silent page loop;
- restart is safe;
- measured API and DB throughput documented.""",
"""Exit criteria (gate G1):
- the reconcile report lists every gap by partition and status with a cause or "unexplained"; there is no percentage target;
- no silent page loop;
- restart is safe;
- the soak test T-01 (one call per 1.5 s for at least 6 hours, then 1.2 s and 2.0 s) is recorded, with the error rate by minute;
- the freshness SLI (time from a change appearing in the Sunsky list to being visible in our database) has a pilot baseline, and targets are set from it (T-18);
- measured API and DB throughput documented.""")
d.rep("""Exit criteria:
- customer journey works on mobile and desktop;""",
"""Exit criteria (gate G2):
- search benchmark T-08 meets p95 ≤ 100 ms at the stage's size, and the image plan T-17 is decided;
- customer journey works on mobile and desktop;""")
d.rep("""Exit criteria:
- every purchasable SKU has traceable current quote and eligibility evidence;""",
"""Exit criteria (gate G3):
- named pricing fixtures pass, with import IGST shown both ways (Part 2 §12.3);
- the freight table T-10 and the account-discount sample T-11 are in; duty and GST come from the customs broker and CA;
- every published category has a compliance class from a named qualified person; unclassified categories cannot publish;
- every purchasable SKU has traceable current quote and eligibility evidence;""")
d.rep("""Exit criteria:
- duplicate webhook cannot duplicate payment state;
- supplier order creation cannot be blindly retried;
- supervised supplier order process documented;
- refund/cancellation path tested.""",
"""Exit criteria (gate G4, test mode):
- duplicate webhook cannot duplicate payment state;
- supplier order creation cannot be blindly retried;
- the order connector passes its WireMock contract tests and the live path is flagged OFF (§13.2); no live supplier order is made;
- refund/cancellation path tested;
- checkout honesty tests pass (no false urgency, no late fees, delivery shown as a range).""")
d.rep("""Exit criteria:
- production go/no-go checklist signed;""",
"""Exit criteria (gates G5 and G6):
- a first live supplier order happens only if C-23, S-17, S-18 and S-19 were answered in writing and the Owner approved it (G5);
- production go/no-go checklist (Part 2 Appendix E) signed (G6);""")
d.rep("""Scale only after benchmark:""", """Scale only when a measured trigger fires (gate G7, Part 2 §23.5):""")

# ---- 18 first 14 days ------------------------------------------------------------------------------------
d.rep("| 1 | Repository audit | Baseline report, current build/test status |",
      "| 1 | Repository audit and secret rotation request | Baseline report, current build/test status; Sunsky asked in writing to rotate the exposed secret (LUX-010) |")
d.rep("| 6 | Connector | Auth, timeout, rate limiter, error mapping |",
      "| 6 | Connector | Auth, timeout, rate limiter, error mapping; the soak test T-01 scheduled (read-only calls at 1.5 s) |")

# ---- 20.1 AGENTS.md -----------------------------------------------------------------------------------------
d.rep("""Before editing:
1. Read docs/project/product-requirements.md.
2. Read the relevant architecture decision records.
3. Inspect the actual repository and current git status.
4. Identify the smallest safe scope for this task.
5. Do not assume old plan details match the current code.

Engineering rules:""",
"""Before editing:
1. Read the relevant section of the master plan (docs/newplan.md) and the ticket.
2. Read the relevant architecture decision records.
3. Inspect the actual repository and current git status.
4. Identify the smallest safe scope for this task.
5. Do not assume old plan details match the current code.

Project rules (the single list; identical to Part 2 section 31.4):
<<P2_AGENTS_RULES>>

Engineering conduct:""")
d.rep("""- Never blindly retry supplier order creation.
- Never take payment when price/availability verification fails.""",
"""- Never blindly retry supplier order creation, and never call the live order endpoint (project rule 4).
- Never take payment when price/availability verification fails.""")
d.rep("""## 20.1 Root `AGENTS.md` instructions

Use the following as the project-level instruction file:""",
"""## 20.1 Root `AGENTS.md` instructions

This is the only text of the project-level instruction file. Its numbered project rules are copied from Part 2 §31.4 by `build_part1.py`, so the two documents cannot drift. Use the following as the project-level instruction file:""")
d.rep("""Read:
- docs/project/product-requirements.md
- relevant ADRs""", """Read:
- the relevant section of the master plan (docs/newplan.md) and the ticket
- relevant ADRs""")

# ---- 21 release checklist ----------------------------------------------------------------------------------------
d.rep("- [ ] no unsafe supplier-order retry path;", "- [ ] no unsafe supplier-order retry path, and `SUNSKY_CREATE_ORDER_ENABLED` is false unless the Owner approved live ordering;")

# ---- 22 intro (the generated block follows) ------------------------------------------------------------------------------
old22 = d.text[d.text.index("# 22. Original plan technical reference sections"):d.text.index("<!-- BEGIN GENERATED FROM PART 2 -->") if "<!-- BEGIN GENERATED FROM PART 2 -->" in d.text else d.text.index("## 8. System architecture")]
new22 = """# 22. Master plan technical reference (generated from Part 2)

This section is **generated**. It is a copy of Part 2 §8 to §30 and §32, written by `docs/upgrade/rebuild/build_part1.py`. Do not edit it by hand: change Part 2 and run the script. `verify_sync.py` checks that the copy is exact.

**How to read the numbers.**
- Inside this section every `§` number is a **Part 2** number. The headings are written "Part 2 §8", "Part 2 §9.3" and so on, so they never collide with this handbook's own sections 8 to 21.
- A reference to Part 2 §1 to §7, §31, §33 to §38, §A, §C to §E or an Appendix points to Part 2 itself, which is not copied here.
- If this section disagrees with sections 0 to 21 or 23 of this handbook, the stricter text applies and the disagreement is a defect to report (Part 2 §A0.2).

<!-- BEGIN GENERATED FROM PART 2 -->
"""
d.rep(old22, new22 + "\n")

# ---- end marker before 23 -----------------------------------------------------------------------------------------------------
d.rep("---\n\n\n---\n\n# 23. Developer correction register", "<!-- END GENERATED FROM PART 2 -->\n\n---\n\n# 23. Developer correction register")

# ---- 23 correction register ---------------------------------------------------------------------------------------------------------
d.rep("12. **Supplier order creation:** endpoint is not treated as production-safe until supervised testing and reconciliation procedure exist. Unknown outcome means manual reconciliation, not automatic retry.",
      "12. **Supplier order creation:** the endpoint has never been observed and is never called live in testing. Live ordering needs an Owner decision (C-23) and Sunsky's written test and cancel procedures (S-17, S-18, S-19). Unknown outcome means manual reconciliation, not automatic retry.")
d.rep("16. **Supplier VIP threshold:** treat the reported US$2,000 rolling 180-day purchase threshold as a supplier-programme eligibility condition to confirm, not as a fixed monthly software subscription.",
      """16. **Supplier VIP threshold:** treat the reported US$2,000 rolling 180-day purchase threshold as a supplier-programme eligibility condition to confirm, not as a fixed monthly software subscription. Plan purchases at about US$400 a month so the alert line (120%) holds (Part 2 §33.5).
17. **Catalogue base:** `leadTimeLevel=1` is on 880,557 valid SKUs. If they stay hidden, 1,286,462 valid SKUs remain and every stage size is computed on that base (Part 2 §A1).
18. **Phases and gates:** there is one phase table (this handbook §17 and Part 2 §A11). The ticket groups of Part 2 §32 are work packages W0 to W7 and sit inside those phases.
19. **Pricing:** the payment fee is charged on the gross amount, margin is a share of the net price, and import IGST is shown both ways (creditable and not). The default configuration treats IGST as a cost until the CA decides. Tests use named fixtures, never a headline number (Part 2 §12.3, §24.2).
20. **Delivery promise:** the ETA is a range from the formula (12–27 days for import-on-order, 15–30 with Sunsky's cheapest method), never a single date and never "10–20 days". Cash on delivery, 2–4 day delivery and 7-day replacement apply to own-stock items only until the Owner approves more (Part 2 §A12).
21. **Compliance:** classification is default-deny. A category that is not clearly `NONE` and signed by a qualified person cannot publish (Part 2 §21 row 25).
22. **Search:** Meilisearch Community Edition is one instance with no replication. High availability needs the Enterprise Edition (not free for production), Meilisearch Cloud or another engine. The index is always rebuildable from PostgreSQL (Part 2 §A4, §15.5).
23. **Platform versions:** Java 25, Spring Boot 4.2 (not 4.0 or 4.1), PostgreSQL 18, Next.js 16. There is no PostgreSQL 19 claim. Re-check at G0 (Part 2 §A4.1).
24. **Legal and tax items:** an item labelled [Open] or [Verified-S] needs a professional's written answer before the feature that depends on it ships (Part 2 §35.6, R-32).""")

# ---- 24 --------------------------------------------------------------------------------------------------------------------------------
d.rep("""1. Read Part 2 to understand the full project and decisions.
2. Read this handbook to determine the implementation sequence.""",
"""1. Read Part 2 to understand the full project and decisions. Precedence is set only by Part 2 §A0.2.
2. Read this handbook to determine the implementation sequence. Section 22 is generated from Part 2; never edit it by hand.""")
d.save()
