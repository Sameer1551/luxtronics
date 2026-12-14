"""Audit finding -> where v4 resolves it. Used for Appendix G and for 07_TRACEABILITY.md.

Status codes
  R   Resolved in the v4 text.
  RQ  Resolved in the v4 text; a register question must still be answered before the build can rely on it.
  P   Partly resolved; the remainder is named.
  A   Accepted as is (Low risk or already sound); no text change.
  D   Deferred, with a reason.
Section references are to Part 2 v4 unless stated. 'P1v2' means the Part 1 v2 handbook.
"""

STATUS = {
    'R': 'Resolved',
    'RQ': 'Resolved; answer still needed',
    'P': 'Partly resolved',
    'A': 'Accepted, no change',
    'D': 'Deferred',
}

F = {
 # A consistency
 'A-01': ('R', '§A0.2, §B rewritten in place (patches 01–11); Part 1 §22 generated from this text', 'P1v2 §22'),
 'A-02': ('R', '§A0.4 numbering map', 'P1v2 §22–§24 renumbered, cross-references checked'),
 'A-03': ('R', '§A0.2 (one precedence table), §C1; ADR folder `docs/architecture/adr/`', 'P1v2 §0'),
 'A-04': ('R', '§31.4 (one AGENTS.md text, rule 4 aligned with §A6)', 'P1v2 §20.1 uses the same text'),
 'A-05': ('R', '§A0.3 labels; F6, F7, F11, F12, F20, F25, F29 re-labelled in §4', '03_SUNSKY_VERIFICATION_MATRIX'),
 'A-06': ('R', '§A0.1, Appendix F change log, §E title', 'P1v2 version line'),
 'A-07': ('R', '§A0.4, Appendix F stable-numbering rule, Appendix G', ''),
 'A-08': ('R', '§A4.1, §38; PostgreSQL 19 claim removed', '06_EXTERNAL_FACT_VERIFICATION §1'),
 # B catalogue
 'B-01': ('R', '§A2, §A3, §9.5, §9.8', ''),
 'B-02': ('R', '§9.5 `reconcile()` lists gaps; no 0.995 assertion', 'P1v2 §5.4'),
 'B-03': ('R', '§9.5 `BACKFILL_T0 = 01/01/2000`; spike T-04', ''),
 'B-04': ('R', '§9.5 partition choice tied to spike T-03', ''),
 'B-05': ('R', '§A2 (status 4 quarantined); S-29', ''),
 'B-06': ('RQ', 'T-07, S-10; schema keeps a many-to-many product-category table', ''),
 'B-07': ('R', '§A1 (1,286,462 base), §1.2 (page counts on both bases); §7.4 stage sizes are published-SKU counts that fit inside the base', ''),
 'B-08': ('RQ', 'C-24 (positioning), §7.5 Stage A selection tied to it', '05 §3'),
 'B-09': ('RQ', 'T-06 (200-group review); §11.1 split rule if defects exceed 2%', ''),
 # C Sunsky
 'C-01': ('R', '§9.3 (start at 1.5 s, back off), T-01 soak test, R-27', ''),
 'C-02': ('RQ', 'T-05', ''),
 'C-03': ('R', '§B conventions, S-06, §24.2 tests both time zones', ''),
 'C-04': ('P', 'Facts F-labelled in §4 and Appendix A; the nine unused facts are folded into the connector spec as it is built (LUX-018)', '03 matrix §3'),
 # D data
 'D-01': ('R', '§A3, T-18, §3.4 KPI row', ''),
 'D-02': ('RQ', 'T-15', ''),
 'D-03': ('R', '§9.6 fallback to partitioned re-walk, T-14', ''),
 'D-04': ('R', '§A3 labels the window as a proposal', ''),
 'D-05': ('A', 'Low risk; the two-page hash check stays, with partitions kept under the cap', ''),
 'D-06': ('R', '§9.5 `pageSize=1` for counts only', ''),
 # E storefront
 'E-01': ('RQ', '§A5, C-35, T-12, ADR-005', '05 §6'),
 'E-02': ('RQ', '§A12, §A6, C-25, P-17, R-29', ''),
 'E-03': ('RQ', 'C-24', ''),
 'E-04': ('A', 'Accepted: launch has no social proof; §14 and Phase 8 unchanged', ''),
 # F pricing
 'F-01': ('R', '§12.1 freight by basket band, §12.3 scenarios A–D, T-10', 'pricing_scenarios.py'),
 'F-02': ('R', '§12.3 scenarios and sensitivity', ''),
 'F-03': ('R', '§A7, §12.1 (margin on net price, markup shown)', ''),
 'F-04': ('R', '§12.2 payment fee on gross', ''),
 'F-05': ('R', '§12.1, §12.2 chargeable weight', ''),
 'F-06': ('R', '§12.1: no price is published until J8 quotes are seeded; T-11', ''),
 'F-07': ('R', '§24.2 named pricing fixtures; LUX-033', ''),
 'F-08': ('RQ', '§A7, P-04, P-06, P-21, R-28', '06 §3'),
 'F-09': ('RQ', 'T-16', ''),
 # G fulfilment
 'G-01': ('RQ', '§13.0 decision tree, §A6, §1.5', ''),
 'G-02': ('RQ', '§A10, C-29, P-05', ''),
 'G-03': ('R', '§13.3 (12–27 days; 15–30 with YanWen), §1.5, C-31', ''),
 'G-04': ('RQ', 'S-26, T-10', ''),
 'G-05': ('RQ', '§13.7, C-05, S-31', ''),
 'G-06': ('R', 'F23 (CN only), §9.10 re-quote step', ''),
 # H security
 'H-01': ('RQ', 'LUX-010, R-24, §A6 (rotation is the first ticket; the Owner must confirm it)', ''),
 'H-02': ('R', '§9.9 (path tokens redacted in logs), R-21', ''),
 'H-03': ('RQ', '§22.10 (Launch tier marked [Open], log drain priced per GB), §33.2', '06 §5'),
 'H-04': ('RQ', 'C-33, P-20', ''),
 'H-05': ('R', '§31.4 rule 12', ''),
 # I compliance
 'I-01': ('RQ', '§21 row 8, P-08, X-04', '06 §2'),
 'I-02': ('RQ', '§21 row 12, P-14', ''),
 'I-03': ('RQ', '§21 row 13, P-14', ''),
 'I-04': ('P', '`06_EXTERNAL_FACT_VERIFICATION` labels P, S or OPEN; OPEN items need a professional (R-32)', '06'),
 'I-05': ('R', '§38', ''),
 'I-06': ('RQ', '§21 row 25 (default-deny), P-18, R-30', ''),
 'I-07': ('R', '§A8, §21 row 18 (Phase 0 blocker)', ''),
 # J infrastructure
 'J-01': ('R', '§A4 (three tiers), §22.2, §22.2a, §22.10', '05'),
 'J-02': ('P', 'Architecture alternatives scored in `05`; platform count at Lean tier reduced (no Valkey, one search node); people-time not costed', '05'),
 'J-03': ('RQ', '§A4, §15.5, R-26, T-08, ADR-002', '06 §1'),
 'J-04': ('R', '§20.4 step 5 is conditional; S-04 asks first', ''),
 # K database
 'K-01': ('RQ', 'T-09', ''),
 'K-02': ('P', 'T-13 measures it; the exception rule for bulk changes is set after the measurement', ''),
 'K-03': ('R', 'LUX-035 acceptance: guard simulated on a realistic rule-change sequence', ''),
 'K-04': ('R', '§A1 stage sizes use the 1,286,462 base; search sizes recomputed after curation (T-19)', ''),
 # L payments and orders
 'L-01': ('RQ', '§A6, §9.10, R-23, C-23, S-17, S-18, App. E', ''),
 'L-02': ('R', '§13.2, §A6 (no charge when unverifiable), C-32', ''),
 'L-03': ('R', '§13.2 "refund initiated within 24 h", P-19', ''),
 'L-04': ('RQ', '§13.9, C-27', ''),
 'L-05': ('R', '§A6 connector labelled [Documented, never observed], S-28', ''),
 'L-06': ('R', '§9.10 manual check step', ''),
 'L-07': ('R', '§9.10 step 3 tolerance, S-27, §12.3 stress scenario D', ''),
 'L-08': ('P', '§33.3 lists COD payouts as an [Open] cost; onboarding and fees not verified', ''),
 # M testing
 'M-01': ('R', '`07_TRACEABILITY.md` matrices', '07'),
 'M-02': ('R', 'Same as L-05; §24.2', ''),
 'M-03': ('R', '§24.2 both time zones and the mass re-stamp test', ''),
 'M-04': ('R', '§23.1 note: re-base on pilot data', ''),
 'M-05': ('R', 'Part 1 §15 points to §24 as the single source', 'P1v2 §15'),
 # N project
 'N-01': ('R', '§1.6, §32.1, §33.1 (one phase table, three calendar bases)', ''),
 'N-02': ('R', '§A11, §32.1, Appendix E, §E', ''),
 'N-03': ('R', '§32.3a owner, size, risk, evidence for every ticket', ''),
 'N-04': ('R', '§32.5 critical path and long-lead items', ''),
 'N-05': ('RQ', 'C-34, §31.1', ''),
 # O budget
 'O-01': ('R', '§22.10 tier table, §33.2', ''),
 'O-02': ('R', '§33.1 effort × rate and the per-₹10,000 table', ''),
 'O-03': ('R', '§33.5 purchase schedule', ''),
 'O-04': ('R', '§33.4 one-off total', ''),
 'O-05': ('R', '§12.3, §33.2 sensitivity', ''),
}

assert len(F) == 89, len(F)
