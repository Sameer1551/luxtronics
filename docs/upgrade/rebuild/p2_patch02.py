import sys
sys.path.insert(0,'.')
from patchlib import Doc
d=Doc('../../Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md')

# 7.4 gates
d.rep("| **A · Launch** | 25,000–50,000 in 30–60 store categories | The launch checklist (Appendix E), plus:<br>- every published SKU has an image;<br>- categories are compliance-cleared;<br>- the client has signed off on prices. |",
"| **A · Launch** | 25,000–50,000 in 30–60 store categories | The launch checklist (Appendix E), plus:<br>- the pilot report (2–5k SKUs) is approved, with measured freshness (§A3), rate behaviour (T-01), image quota (S-13) and search benchmark (T-08);<br>- every published SKU has an image the Owner has the right to use;<br>- categories are compliance-cleared by a qualified person (P-18);<br>- the client has signed off on prices and on the fulfilment promise shown. |")
d.rep("| **B · Grow** | about 250,000 | - Sync lag p95 under 2 h for 30 days.<br>",
"| **B · Grow** | about 250,000 | - The freshness SLI (§A3) meets the target agreed after the pilot, for 30 days.<br>")

# 9.5 backfill
d.rep("- Walk each partition with the cursor algorithm below: first with `status=1`, then a second pass with `status=3`. Deleted SKUs are never backfilled.\n- Read each partition's `total` first (`pageSize=1`), for progress and the completeness check.",
"- Walk each partition with the cursor algorithm below: first with `status=1`, then a second pass with `status=3`. Deleted SKUs are never backfilled; they are tombstoned when the delta sync sees them (§A2). Documented status 4 (\"Hidden, too old\") returns 0 rows today; a probe of status 4 runs with the weekly reconcile, and any row it returns is quarantined.\n- Read each partition's `total` first (`pageSize=1`), for progress and the completeness check. `pageSize=1` is used for **counts only**: the audit saw a deep-page `pageSize=1` row mismatch, so rows are never read that way.")
d.rep("  - about 27–33 h for `status=1`;\n  - about 11–13 h for `status=3`;\n  - roughly half of each if 2 calls in flight are allowed.",
"  - about 27–33 h for `status=1`;\n  - about 11–13 h for `status=3`;\n  - roughly half of each if 2 calls in flight are allowed.\n  - These assume 1.5 s per call holds for many hours, which was tested only for minutes (F6). **A soak test (T-01) comes first**, and the lane schedule (T-15) must show that backfill, image fetch and samplers fit together.")
d.rep('state = checkpoint.load(partition) or {t0: "10/14/2026 00:00:00", page: 1, lastHash: null}',
'state = checkpoint.load(partition) or {t0: "01/01/2000 00:00:00", page: 1, lastHash: null}   # BACKFILL_T0: the earliest VALID stamp is 10/14/2026 09:29:28, but out-of-stock rows may be older (T-04)')
d.rep("    assert mirror.count(partition, status=1) >= 0.995 * total                 # else targeted re-walk",
"    report = reconcile(partition, status=1, sunskyTotal=total)                # lists every itemNo gap\n    require report.gaps == [] or all(g.explained_or_ticketed for g in report.gaps)   # never a percentage pass mark")
d.rep("This assumes `gmtModifiedStart` is **inclusive**, as the audit observed. The Phase 1 spike re-tests it; if it is exclusive, use `t0 = maxT − 1 s`.",
"This assumes `gmtModifiedStart` is **inclusive**, as the audit observed. Spike T-02 re-tests it; if it is exclusive, use `t0 = maxT − 1 s`. Partitioning by second-level category also assumes a second-level `categoryId` includes its children (T-03); the audit's own recommended method differs, and the spike decides between them with evidence.")

# 9.6 delta
d.rep("- Deletions arrive as `status=2`. They move the catalogue product to `RETIRED` (§7.6).",
"- Deletions arrive as `status=2`. They move the catalogue product to `RETIRED` (§7.6).\n- **Mass re-stamp fallback.** The whole catalogue was re-stamped once (F13). If a delta run finds more than 500,000 changes, or approaches the 1M-result cap (F8), it stops the global cursor and switches to the partitioned re-walk of §9.5 for the affected statuses, then resumes. The WireMock replay test T-14 covers this.\n- The 24–48 h re-scan window rests on 5 observed late products (F11) and is a proposal [Estimate]; it is not shrunk to 24 h on the 30-day rule until the late-arrival counter has real data.")

# 9.8 reconcile
d.rep("A gap above `max(5, 0.5%)` triggers a targeted re-walk.",
"Any gap triggers a targeted re-walk; a gap that survives it is ticketed with the missing `itemNo`s listed. The `max(5, 0.5%)` figure is an **alert threshold only**, never a pass mark.")

# 9.10 supplier ordering
d.rep("7. The **first** production order is the supervised test agreed with Sunsky: one low-value item with `useBalanceOnly=false` (an unpaid order), then cancelled through the sales manager. This follows audit §27.\n8. `createOrder` is disabled in every non-production environment and in every test. Tests use WireMock only.",
"7. **There is no live test order.** Sunsky has no cancel API, a real order is a paid commitment, and the response shape has never been observed. A live call becomes possible only when §A6's four conditions are on file (C-23, S-17, S-18, S-19). Until then the connector is labelled **[Documented, never observed]** and its WireMock stubs are built from documentation only, so the order-path tests prove our logic, not Sunsky's behaviour.\n8. `createOrder` is disabled in every non-production environment and in every test. Tests use WireMock only. The production flag is OFF by default and cannot be switched on by a developer alone; it needs the Owner's recorded decision.\n9. **Never charge when the price or availability cannot be verified.** If the live re-quote in step 3 times out, the order is not submitted and the customer is not charged (§13.2).")
d.save()
