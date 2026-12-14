"""Part 2 v4 patch 11: remaining consistency fixes and Appendix G."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc
from findings_map import F, STATUS

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

# ---- page counts on both bases -------------------------------------------------
d.rep("- The estimate of about 850,000 grouped pages is an Estimate, not a count.",
      "- The estimate of about 850,000 grouped pages covers all 2,167,019 valid SKUs. With `leadTimeLevel=1` SKUs hidden, 1,286,462 SKUs at the sampled 2.57 SKUs per group give about **500,000** pages. Both are Estimates, not counts.")
d.rep("| Product pages after grouping colours and models | about **850,000** | [Estimate] |",
      "| Product pages after grouping colours and models | about **850,000** for all valid SKUs, about **500,000** if `leadTimeLevel=1` SKUs stay hidden | [Estimate] |")

# ---- section 8: the diagram is the Scale tier ------------------------------------
d.rep("""### 8.2 Components
""", """**This diagram is the Scale-tier reference (§A4, §22.2a).** The Lean pilot runs one API-plus-worker deployment, a single-AZ PostgreSQL, no Valkey (rate-limit state and cache live in PostgreSQL), and a search instance only if benchmark T-08 requires one. The Launch tier adds Multi-AZ, WAF, monitoring and a restore drill. Each component is added only when a measured trigger asks for it (§23.5).

### 8.2 Components
""")
d.rep("| PostgreSQL 18 | RDS Multi-AZ | System of record: mirror, catalogue, commerce | Vertical first, then read replica (§23.4) |",
      "| PostgreSQL 18 | RDS: single-AZ with PITR at Lean, Multi-AZ from Launch | System of record: mirror, catalogue, commerce | Vertical first, then read replica (§23.4) |")
d.rep("| Valkey 8 | ElastiCache | Cache-aside, sessions, rate-limit buckets, short locks | Primary and replica |",
      "| Valkey | ElastiCache, **only when adopted** (§A4.1; 9.1 or 8.1) | Cache-aside, sessions, rate-limit buckets, short locks | Primary and replica |")
d.rep("| Meilisearch | Community Edition on EC2 ×2 | Storefront search over published products | Two independent nodes fed by the same indexer (§15.5) |",
      "| Meilisearch | Community Edition, one instance on EC2 | Storefront search over published products | One node. No replication in Community Edition; rebuilt from PostgreSQL (§15.5, R-26) |")

# ---- callbacks ----------------------------------------------------------------------
d.rep("  - rate and size limits.\n\n  The raw payload is stored,",
      "  - rate and size limits;\n  - the path token is redacted from every log line and trace.\n\n  The raw payload is stored,")

# ---- AGENTS.md ------------------------------------------------------------------------
d.rep("4. **Never** call Sunsky `createOrder` outside production with the flag on. In tests, always use WireMock.",
      "4. **Never** call Sunsky `createOrder`. In tests and local runs always use WireMock. The live path stays behind a flag that is OFF in every environment unless the Owner has recorded approval (§A6).")
d.rep("11. Update `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE_SCHEMA.md` or the runbooks when your change affects them.",
      "11. Update `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE_SCHEMA.md` or the runbooks when your change affects them.\n12. Never copy customer, order or bill data (names, addresses, phone numbers) from a Sunsky or any other live response into the repository, a fixture or a log. Use synthetic data.")

# ---- LUX-035 guard simulation ---------------------------------------------------------
d.rep("- Rules stored as data, with versions, a preview of their effect and a second approver.<br>",
      "- Rules stored as data, with versions, a preview of their effect and a second approver.<br>- The blast-radius guard is simulated on a realistic rule-change sequence before it is trusted.<br>")

# ---- traffic model -------------------------------------------------------------------
d.rep("""| Crawlers | 50,000–200,000 page fetches a day once indexed | Absorbed by the cache | Googlebot is a major load source on a big catalogue |""",
      """| Crawlers | 50,000–200,000 page fetches a day once indexed | Absorbed by the cache | Googlebot is a major load source on a big catalogue |

Every row is an Estimate. Re-base the table, and the 3× load-test target (§23.6), on measured pilot traffic before the Launch tier is sized.""")

# ---- RazorpayX / COD payouts ------------------------------------------------------------
d.rep("| COD handling | About ₹35–45 or about 2% of order value, whichever is higher | COD only for all-stocked orders (§19.1) |",
      "| COD handling | About ₹35–45 or about 2% of order value, whichever is higher | COD only for all-stocked orders (§19.1) |\n| COD refund payouts (RazorpayX or manual transfer) | **[Open]**: onboarding and per-payout fee not verified | Needed only if COD is offered (C-04, C-12, §19.3) |")

# ---- Appendix G ---------------------------------------------------------------------------
rows = []
for fid in sorted(F, key=lambda k: (k[0], int(k[2:]))):
    st, where, other = F[fid]
    cell = where + (f' ({other})' if other else '')
    rows.append(f"| {fid} | {STATUS[st]} | {cell} |")
counts = {}
for fid, (st, _, _) in F.items():
    counts[st] = counts.get(st, 0) + 1

appG = f"""### Appendix G. Change log by audit finding

> 💡 **In plain words:** The independent audit found 89 problems in the two earlier documents (4 Critical, 28 High, 51 Medium, 6 Low). This table says, for each one, what happened to it in version 4.0 and where to read the fix. "Resolved; answer still needed" means the text is fixed but the plan still depends on an Owner, Sunsky or professional answer listed in §35.

**Totals.** Resolved: {counts.get('R', 0)}. Resolved with an answer still needed: {counts.get('RQ', 0)}. Partly resolved: {counts.get('P', 0)}. Accepted with no change: {counts.get('A', 0)}. Deferred: {counts.get('D', 0)}. Total: {sum(counts.values())}.

**Renumbered or moved items.** No decision, risk, ticket or question ID was renumbered. New IDs are R-23 to R-32, C-23 to C-36, S-26 to S-33, P-17 to P-23, T-01 to T-19 and X-01 to X-09. Two things moved:
- The ticket groups that §32 once called "Phase 0" to "Phase 7" are now work packages **W0 to W7**. The phase numbers are the ones in §A11 (§32.1 maps one onto the other).
- The ADR folder moved from `docs/adr/` to `docs/architecture/adr/`.

**Not re-audited.** Sections 10 (data model), 14 (storefront) and 17 (SEO) are carried over from version 3.1 apart from the edits above. The audit recommended a second pass on them. That pass has not been done (see `08_FINAL_SCORING_AUDIT.md`).

| Finding | What happened | Where (and companion files) |
|---|---|---|
""" + "\n".join(rows) + "\n\n"

d.rep("---\n\n## 38. Sources", appG + "---\n\n## 38. Sources")
d.save()
