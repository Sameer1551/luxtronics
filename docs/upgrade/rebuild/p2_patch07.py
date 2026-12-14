"""Part 2 v4 patch 07: section 32 (roadmap, phases, tickets) on the single phase table."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

# ---- 32 intro and 32.1 -------------------------------------------------------
start = d.text.index("> 💡 **In plain words:** The work is split into eight phases.")
end = d.text.index("The phases overlap on purpose. Frontend work in Phase 3 starts while sync is being finished.")
end_full = end + len("The phases overlap on purpose. Frontend work in Phase 3 starts while sync is being finished.")
old_block = d.text[start:end_full]

new_block = """> 💡 **In plain words:** The work runs in nine phases (0 to 8). Each one ends with something the client can see and approve.
> - **Phases 0–7** take the shop to a public launch with a carefully chosen catalogue. The effort is **45–94 working days** of a focused team (§1.6). How many calendar weeks that is depends on who builds, so it is shown at three staffing levels, not as one number.
> - **Phase 8** grows the catalogue towards the full Sunsky range, one measured step at a time.
>
> The tickets (LUX-010 onwards) are grouped into eight **work packages** (W0 to W7). Each work package sits inside one or more of the phases, as the table in §32.1 shows. Every ticket has an owner, a size, a risk and a "done when" test.

### 32.1 Phases, work packages and gates

**The phase numbers are the ones in §A11 and in Part 1 §17.** They are the only phase numbers in this plan. A work package is a bundle of tickets. It is not a phase.

| Phase | Name | Effort (working days) | Work packages | Exit gate (G, from the question register) | Client sign-off |
|---|---|---|---|---|---|
| 0 | Repository and decision baseline | 2–4 | W0 | G0: the P0 questions of §A11 answered or defaulted in writing | Decisions recorded. Secret rotated. Repository audited. |
| 1 | Local platform foundation | 3–6 | W1 | G1 (part): reproducible local stack, no real credential in any repo | Staging or local stack builds from nothing. |
| 2 | Sunsky connector and pilot importer | 5–10 | W2 (part) | G1: soak test T-01 done, S-13, S-14 and S-15 answered | A pilot import of 2,000–5,000 SKUs, replayable, within the measured call budget |
| 3 | Catalogue and family model | 5–10 | W2 (rest), W3 (part) | G1 closed. Mirror checks (§24.4) visible. | The catalogue specialist signs off the mapping and the grouping of the pilot |
| 4 | Images, search, storefront | 10–20 | W3 (rest) | G2: search benchmark T-08 and image plan T-17 | The client browses the pilot catalogue on staging and approves content and prices |
| 5 | Price, availability, eligibility | 5–12 | W4 (part: pricing, ETA, compliance gate) | G3: freight table T-10; duty and GST from the broker and CA; compliance classes signed | The CA and the compliance consultant sign the price rules and the classes |
| 6 | Accounts, cart, payment, orders (test mode) | 10–20 | W4 (rest) | G4: payment test mode passed; checkout rules signed | Test orders paid and invoiced end to end. The CA approves the invoices. |
| 7 | Operations, security, launch | 5–12 | W5, W6 | G5 (first supplier order, only if C-23 allows it) and G6 (public launch) | A mock operating day. Appendix E all green or excepted in writing. |
| 8 | Scale | open-ended | W7 | G7: measured triggers only (§A4, §23.5) | Per step: the KPIs hold for 4 weeks |
| | **Total, phases 0–7** | **45–94** | | | |

**Work packages and where they sit [Estimate].**

| Work package | Tickets | Phase(s) | What it covers |
|---|---|---|---|
| W0 Decisions and access | LUX-010 to LUX-015 | 0 | Secret rotation, Sunsky answers, repository restructure, client workshop, compliance kick-off, accounts |
| W1 Foundation | LUX-016 to LUX-022 | 1 | Infrastructure as code, backend skeleton, `sunsky-client`, gateway, data foundation, frontend foundation, CI and observability |
| W2 Mirror and sync | LUX-023 to LUX-030 | 2, 3 | Categories, backfill, delta sync, reconcile, taxonomy, commercial signals, mirror browser, sync monitor |
| W3 Catalogue to storefront | LUX-031 to LUX-042 | 3, 4 | Product modelling, content, pricing engine v1, compliance gate, publish rules, media, search, storefront, SEO, enrichment |
| W4 Commerce core | LUX-043 to LUX-050 | 5, 6 | Accounts, cart, availability and ETA, checkout, payments, tax and invoicing, notifications, privacy |
| W5 Fulfilment and operations | LUX-051 to LUX-058 | 7 | Inventory, supplier ordering (WireMock only until C-23), receiving, shipping, returns, order management, support, reporting |
| W6 Hardening and launch | LUX-059 to LUX-066 | 7 | Security, load and resilience, backups, production, content and policies, SEO migration, UAT, go-live |
| W7 Scale-up | LUX-067 to LUX-075 | 8 | Stage B and beyond, reviews, recommendations, B2B, marketing, stocked-range growth, Hindi, scale steps |

**Timeline [Estimate].** The calendar is the three-basis table in §1.6, not a Gantt chart: the three bases disagree by about 2× and none has evidence behind it (§1.6). Re-base after Phase 2, when the pilot gives the first real velocity. External waits (Sunsky answers, IEC, GST, certificates, EPR, customs broker, DLT, KYC) sit on a separate critical path (§32.5) and can extend any basis.

The work packages overlap on purpose. Frontend work in W3 starts while sync in W2 is being finished."""
d.rep(old_block, new_block)

# ---- work-package headings ---------------------------------------------------
heads = [
    ("**Phase 0: Decisions and access**", "**W0 (Phase 0): Decisions and access**"),
    ("**Phase 1: Foundation**", "**W1 (Phase 1): Foundation**"),
    ("**Phase 2: Mirror and sync**", "**W2 (Phases 2–3): Mirror and sync**"),
    ("**Phase 3: Catalogue to storefront**", "**W3 (Phases 3–4): Catalogue to storefront**"),
    ("**Optional milestone at the end of Phase 3:** go live with browsing, search and \"Enquire on WhatsApp\" (§1.6).",
     "**Optional milestone at the end of Phase 4:** go live with browsing, search and \"Enquire on WhatsApp\" (§1.6), only if the Owner approves it (C-26)."),
    ("**Phase 4: Commerce core**", "**W4 (Phases 5–6): Commerce core**"),
    ("**Phase 5: Fulfilment and operations**", "**W5 (Phase 7): Fulfilment and operations**"),
    ("**Phase 6: Hardening and launch**", "**W6 (Phase 7): Hardening and launch**"),
    ("**Phase 7: Scale-up (after launch)**", "**W7 (Phase 8): Scale-up (after launch)**"),
]
for a, b in heads:
    d.rep(a, b)

# ---- ticket acceptance fixes ------------------------------------------------
d.rep("- The mirror is within ±0.5% of Sunsky's valid total, inside the planned call budget. | LUX-023 |",
      "- `reconcile()` lists every category, status and time window where our count differs from Sunsky's, with the cause or \"unexplained\". There is no percentage target. A partition is accepted when its gap is zero or explained (§9.5). The backfill finishes inside the call budget measured in T-01 and T-15. | LUX-023 |")
d.rep("- 95% of supplier changes are in the mirror within 2 h.<br>", "- The freshness SLI of §A3 is measured and reported daily. Targets are set after the pilot baseline (T-18). There is no pre-set \"95% within 2 h\".<br>")
d.rep("- The §12 formula with profiles and rounding. **The §12.3 example gives ₹849.**<br>",
      "- The §12 formula with profiles and rounding. **The named fixtures of §12.3 (A ₹859, B ₹1,499, C ₹5,479, D ₹11,659 with import IGST creditable) pass.** The IGST-not-creditable values are tested in the same suite.<br>")
d.rep("- Two nodes with failover tested.<br>- p95 ≤ 100 ms.", "- One node at launch, with the `SearchPort` abstraction and a tested rebuild from the database. Search is not highly available at launch (§15.5).<br>- p95 ≤ 100 ms at the stage's size (T-08).")
d.rep("- The `createOrder` safety protocol (§9.10), status tracking (J12), and callbacks treated as hints.<br>- **The supervised first order with Sunsky is completed** (audit §27). |",
      "- The `createOrder` safety protocol (§9.10), status tracking (J12), and callbacks treated as hints.<br>- The order connector is built and tested against WireMock only. Its live-call path stays behind a flag that is OFF. **No live `createOrder` runs unless the Owner decides yes in C-23 and Sunsky agrees in writing (S-17).** |")
d.rep("- An RDS failover is observed in under 2 minutes with no data loss.",
      "- On the Launch tier: an RDS failover is observed and its duration and data loss are recorded against the target in §22.8. On the Lean tier: a restore from backup is timed instead.")

# 32.4 text
d.rep("Record the decisions and update this plan (version 2.1).", "Record the decisions and update this plan (the next minor version, for example 4.1).")

# ---- 32.2 / ticket metadata --------------------------------------------------
anchor = "### 32.4 The first 10 working days"
meta = '''### 32.3a Ticket metadata: owner, size, risk, evidence

**How to read it.** Size is a person-day band for the work itself, not calendar time: **S** = 1–2 days, **M** = 3–5, **L** = 6–10, **XL** = 11–20. Risk is the chance that the ticket takes longer than its band or fails its test (H, M or L). Evidence is the one artefact a reviewer opens to confirm the ticket is done. Bands are planning estimates **[Estimate]** and are re-based after Phase 2 (§1.6).

| Ticket | Owner role | Size | Risk | Evidence of done |
|---|---|---|---|---|
| LUX-010 | Tech lead | S | M | Sunsky's written confirmation; clean full-history gitleaks report |
| LUX-011 | Owner | S | H | `docs/sunsky/answers.md` with dated replies |
| LUX-012 | Tech lead | M | M | Both branches pushed; storefront deploy URL |
| LUX-013 | Owner | S | M | Signed decision list (§31.3) |
| LUX-014 | Owner + Compliance consultant | M | H | §21 owner table; signed classes |
| LUX-015 | Owner | S | L | Access register (names only) |
| LUX-016 | DevOps | L | M | `tofu plan` clean from nothing on staging |
| LUX-017 | Backend | M | L | Green build and health check on staging |
| LUX-018 | Backend | M | M | Golden signing test; secret-leak test |
| LUX-019 | Backend | L | H | Fault-injection report; metrics dashboard |
| LUX-020 | Backend | M | L | Migrations and `DATABASE_SCHEMA.md` |
| LUX-021 | Frontend | M | L | Storefront renders the menu from the staging API |
| LUX-022 | DevOps | M | L | Merge-to-deploy run; alert reaching a phone |
| LUX-023 | Backend | S | L | Category counts match; admin flags |
| LUX-024 | Backend | XL | H | `reconcile()` report with explained gaps |
| LUX-025 | Backend | L | H | SLI report; replay test |
| LUX-026 | Backend | M | M | Weekly drift report; injected-drift test |
| LUX-027 | Catalogue specialist + Backend | L | M | Mapping approval log |
| LUX-028 | Backend | M | M | Dashboard with the five signals |
| LUX-029 | Frontend | M | L | Search-in-under-1-s test |
| LUX-030 | Backend | M | M | Chaos-test record; runbooks 1–3 |
| LUX-031 | Backend + Catalogue specialist | L | H | Compatibility coverage report |
| LUX-032 | Backend | M | M | Sanitiser test suite; score distribution |
| LUX-033 | Backend + CA | L | H | Passing fixtures (§12.3); CA review note |
| LUX-034 | Backend + Compliance consultant | M | H | Gate tests; signed class list |
| LUX-035 | Backend | L | M | Preview of a rule change; "why not published" panel |
| LUX-036 | Backend | L | H | Coverage report; quota usage report |
| LUX-037 | Backend | L | M | Benchmark T-08 result; relevance tests |
| LUX-038 | Frontend | L | M | Lighthouse report; URL-driven facets |
| LUX-039 | Frontend | L | M | Axe and Rich Results reports |
| LUX-040 | Frontend + DevOps | M | M | 1-minute price-change test; CWV report |
| LUX-041 | Frontend | M | L | Sitemap and structured-data CI run |
| LUX-042 | Backend + Catalogue specialist | M | M | 200-product evaluation report |
| LUX-043 | Backend | L | M | OTP-limit and IDOR tests |
| LUX-044 | Backend + Frontend | M | L | Merge and price-change tests |
| LUX-045 | Backend | M | M | ETA range tests across pincodes |
| LUX-046 | Backend | L | H | Idempotency and double-submit tests |
| LUX-047 | Backend | L | H | Test-mode runs; duplicate-webhook test |
| LUX-048 | Backend + CA | L | H | CA-signed sample invoices |
| LUX-049 | Backend | M | L | Template approvals; delivery log |
| LUX-050 | Backend + Lawyer | M | M | Counsel sign-off record |
| LUX-051 | Backend | M | H | Concurrency test: no oversell |
| LUX-052 | Backend + Operations lead | L | H | WireMock contract tests; flag OFF in production config |
| LUX-053 | Operations lead + Backend | M | M | A received inbound shipment with landed cost |
| LUX-054 | Backend | M | M | Sandbox shipment with tracking updates |
| LUX-055 | Backend + Operations lead | L | M | Return-to-credit-note walkthrough |
| LUX-056 | Frontend + Operations lead | L | M | Mock operating day record |
| LUX-057 | Operations lead | M | L | Grievance tracker with timers |
| LUX-058 | Backend | M | L | Dashboard email; reconciliation with invoices |
| LUX-059 | Tech lead + external tester | L | M | Pen-test report with no open high or critical |
| LUX-060 | DevOps | M | M | k6 report; failover or restore timing |
| LUX-061 | DevOps | M | M | Timed restore record against the RTO |
| LUX-062 | DevOps | M | M | Production plan and apply; budgets active |
| LUX-063 | Lawyer + Owner | M | M | Approved policy pack |
| LUX-064 | Frontend | M | M | 100%-tested redirect map |
| LUX-065 | Owner + Operations lead | M | M | Signed UAT scripts |
| LUX-066 | Tech lead | M | H | Appendix E all green or excepted |
| LUX-067 to LUX-075 | Per ticket | by step | M | KPI hold report per step |

Tickets that only the Owner or a professional can finish (LUX-011, LUX-013, LUX-014, LUX-063) are on the external critical path (§32.5), whatever their size.

'''
d.rep(anchor, meta + anchor)

# 32.5 critical path: no first supplier order; add Owner decisions
d.rep("  7. supplier ordering with the supervised first order (LUX-052);", "  7. supplier ordering, built and tested against WireMock (LUX-052); a live first order happens only if C-23 allows it;")
d.save()
