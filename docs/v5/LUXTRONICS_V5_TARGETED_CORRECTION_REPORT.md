# Luxtronics v5 targeted correction report

**Date:** 13 Dec 2026. **Scope:** a targeted consistency correction, not a rewrite. Nothing was removed to shorten the documents: Part 2 grew from 6,524 to 6,535 lines and Part 1 from 5,560 to 5,567.

Written for: the Owner and the developer who will act on the plan.

## 1. Files

| File | Version | Lines | Note |
|---|---|---|---|
| `Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md` | **5.1** | 6,535 | New. Copy of v5.0 plus the patches below (`build/p2v51_01.py`, `p2v51_02.py`) |
| `Luxtronics_Part_1_Developer_Implementation_Handbook_v3_1.md` | **3.1** | 5,567 | New. Hand edits in `build/p1v31_01.py`; §22 regenerated from Part 2 v5.1 |
| `Luxtronics_Part_2_Complete_Master_Project_Plan_v5.md` | 5.0 | 6,524 | Unchanged (SHA-256 starts `6697777ed977`) |
| `Luxtronics_Part_1_Developer_Implementation_Handbook_v3.md` | 3.0 | 5,560 | Unchanged (SHA-256 starts `7a20d177f937`) |
| `docs/v5/01` to `07` | regenerated | | The registers were **regenerated in place** from v5.1. The v5.0 registers are therefore no longer on disk as separate files; they are reproducible from the v5.0 plan only with the old script paths |

## 2. Finding-to-fix table

| # | Finding | Fix | Where |
|---|---|---|---|
| 1 | Part 1 §7 suggests a live Sunsky quote at interactive checkout | §7 opening and §7.2 now say: import lines need a **fresh quote taken after the request and unexpired at payment** (request, quote, payment link; D-39). A live quote inside checkout is Growth (LUX-085). The "verification times out" sentence became "no payment link without a fresh quote"; the 3 s timeout is stated as Growth only. §8.3 now says import lines are not in checkout, and its lane error is fixed (J15 runs on **P2**, as in Part 2 §9.4 (job table); Part 1 said P1) | Part 1 §7, §7.2, §8.3 |
| 2 | S-36 is not an explicit G5 dependency | New **§A10 item 12** (manual ordering confirmed, S-36, D-40, gate G5); S-36 also listed in A10 item 4. The phase 7 line of §A11 and of the §32 phase table no longer says "only if C-23 allows" (C-23 governs only a later live `createOrder`). Part 1 phase 7 exit criteria (§17) say the first small manual order is also the S-36 test | Part 2 §A10, §A11, §32.1 table; Part 1 §17 |
| 3 | Growth-only `createOrder` questions block Launch | The Sunsky questions are split. **Manual Launch:** S-01, S-03, S-13, S-14, S-15 (G1); S-05 (G1); S-35 (G4); S-36, S-18, S-30, S-31 (G5). **Growth only (LUX-084, gate G7):** S-17, S-19, S-20, S-21, S-22, S-27, S-28. Each Growth row is marked "Growth only" and now blocks LUX-084 instead of LUX-052. C-23 now needs an answer at G0 only (it was G0 and G5) | Part 2 §A10, §35.2, C-23; register 03 and 06 now show G7 for the Growth set |
| 4 | REQ-12 and LUX-040 are imprecise | "Price change" is defined as a change in the final customer price in paise (§27.3 item 5). REQ-12 now covers **internal** changes only (override, rule, FX, duty or tax table): the first request 60 s after the commit shows the new price, listings within 2 minutes, a no-op emits nothing, a 3,000-product FX change fits the budget (6 batches of 500 every 2 s, about 12 s). **Supplier-originated changes get a new REQ-55** with no one-minute promise: under the S-34 default the delta sync may not see price changes, so import-line prices are labelled indicative and every quote re-prices live; if S-34 is "yes", delta reaches the page within 15 minutes plus 60 s. LUX-040, LUX-039 and LUX-025 acceptance criteria and the §32.3a "Done when" were updated to match. The dispatcher cadence was "30–60 s" in §9.4 and "2 s" in §27.3; both now say 2 s | Part 2 REQ-12, REQ-55, §8.6, §27.3, LUX-025, LUX-039, LUX-040, §32.3a |
| 5 | Cross-references, IDs, totals, gates, scope | See section 4. One real defect found and fixed (S-05 gate), one mismatch fixed (Part 1 lane P1 vs P2), five gate/phase flags reviewed and accepted | Scripts below |
| 6 | Verify generated §22 | Done with the scripts; see section 3 | |

## 3. Verification actually run (all against the v5.1 and v3.1 files)

| Script | Result |
|---|---|
| `build_part1_v5.py` | Part 1 rebuilt: 5,567 lines, generated block 4,132 lines |
| `verify_sync_v5.py` | §22 identical to Part 2 §8–§30 and §32: True. AGENTS rules identical to §31.4: True. 191 numbered headings copied, 0 missing. No placeholder left |
| `drift_guard_v5.py` | 5,567 lines scanned, 271 Part 2 headings, 89 distinct IDs: no problems |
| `crosscheck_v5.py` | **58 passed, 0 failed** (one new check: every decision is cited by a ticket or mapped in §32.3b). Originals and v4/v2 still have their original line counts |
| `consistency_extra_v5.py` (new) | 0 issues after the fixes. It checks that every F, D, R, C, S, P, T, X, REQ and LUX id cited in either document is defined; that the open-item total (139) and every phase and Launch effort total match `ticketdata.py` in both documents; that no item's stated gate is later than the phase of the ticket it blocks; that no Launch REQ names a Growth ticket; and that no Launch ticket depends on a Growth ticket |
| `gen_registers.py` | Registers 01 to 06 regenerated. RTM: 64 requirements (55 Launch, 9 Growth), 0 Critical gaps, 0 of 64 Launch tickets without a requirement |

**Limit of this verification.** §22 is a script copy, so "identical" shows the copy worked, not that §22 is right. The first run of `consistency_extra_v5.py` found two script bugs of mine (wrong argument to `total`, legacy tickets LUX-001 to LUX-009 flagged); I fixed the script, not the documents, for those.

## 4. What the consistency pass found

| Item | Finding | Action |
|---|---|---|
| S-05 | My own gate (G5) was later than the ticket it feeds (LUX-028, phase 2) | Moved to **G1** |
| Part 1 §8.3 | Said the import quote runs on lane P1; Part 2 says J15 runs on P2 | Corrected to P2 |
| §8.6 vs §27.3 | Revalidation cadence 30–60 s vs 2 s | Both 2 s |
| C-10, C-21, C-22, C-26, C-43 | Gate later than the phase of a listed ticket | **Accepted.** Each has a stated default, so the earlier ticket proceeds on the default. Listed as reviewed in the script |
| Roadmap | S-36, S-18, S-30, S-31, S-35 show gate "G5/G6" in register 06 because the §A11 phase 7 row names both gates | **Not fixed.** The Part 2 text says G5; the generated label is coarser |
| LUX-001 to LUX-009 | Cited in a legacy mapping table, not defined as v5 tickets | Correct as is (original prototype tickets) |
| References like "§4.1", "§1.9" | Point to the red-team document, not to Part 2 | Correct as is |

## 5. Unresolved issues that need someone else

### Owner
- **C-37** import flow (request, quote, pay vs instant checkout) is a plan default, not a decision.
- **C-23** is now needed at G0 only: confirm "no live `createOrder` at Launch".
- **C-38** funding route, **C-39** insurance, **C-40** second supplier, **C-41** stop criteria, **C-42** single vs Multi-AZ, **C-43** language and maintainer, **C-44** pricing guard data, and the rest of C-01 to C-36, all unanswered.
- Whether to accept **indicative pricing labels** on import lines (REQ-55) as the Launch answer to the S-34 default.
- Whether Launch wants **direct-to-customer parcels** (this would reopen S-20 for Launch).

### Sunsky (all unanswered)
- **S-36** first: can the account order on the website with the same balance, price, order record and VIP credit? **D-40 stays an Assumption until then.**
- **S-34**: does a price or availability change bump `gmtModified`? It decides whether supplier price changes can ever reach the page by delta sync.
- **S-18, S-30, S-31** for Launch, and whether they apply to website orders as well as the API (I added that sub-question; Sunsky has not seen it). **S-35** for funding.
- Growth only: S-17, S-19, S-20, S-21, S-22, S-27, S-28.

### Professionals
- CA: P-03, P-04 (gates proposed), P-24 funding route, GST on indicative prices if any.
- Lawyer: P-13 (are "indicative" labels and the request flow compliant with the dark-pattern rules), P-08, P-10, P-11, P-12.
- Customs broker: P-06, P-07. EPR consultant: P-14. The eleven gates added in the previous revision are still Proposals.

## 6. Consistency audit: remaining defects, stated honestly

1. **Not independent.** The same author made the fixes and ran the checks. The new script was written by me and tests what I thought to test.
2. **Two assumptions in the new price text are untested:** that the framework's immediate-expiry option makes the first request after dispatch fetch a fresh page, and that pricing can recompute 3,000 variants inside the 10 s allowance. LUX-040 must measure both; if either fails, REQ-12 is re-worded (the text says so). LUX-040 stays size M although its test grew; effort figures were **not** changed, so Launch is still 192 to 326 person-days and that is now slightly optimistic.
3. **"Within 2 minutes" for listings** is derived from a 60 s grid TTL plus one dispatch. It is a Calc from plan values, not a measurement.
4. **S-36 is still an Assumption** and the Launch ordering path depends on it. The G5/G6 label in the roadmap is coarser than the text.
5. **Whether S-18, S-30, S-31 cover website orders is itself unknown.** I added the sub-question; I did not invent the answer.
6. **Part 1 hand-edited sections were corrected where I searched** (live quote, interactive, lanes, gates). I did not re-read §0 to §21 line by line again; a contradiction that does not contain those words would be missed.
7. **Registers were overwritten in place** (see section 1), and `07_FINAL_QUALITY_AUDIT.md` was regenerated with updated counts but **its scores were not re-assessed**. This report is the current audit; the 8.8 self-score is unchanged and unvalidated.
8. **Still open from before:** REQ-49 to REQ-54 and the decision map in §32.3b are thin links written by one author; effort bands are unvalidated; no code or tests exist; detail retention from v4 and v2 was never machine-checked.
9. **The gate/phase check has five hand-reviewed exceptions** (C-10, C-21, C-22, C-26, C-43). That judgement is mine.
10. The old patch scripts (`p2v5_*`, `p1v3_*`) still point at nothing valid; they were applied once and must not be re-run. Shared helpers and checkers now point at the v5.1 and v3.1 files only, so **v5.0 and v3.0 are no longer re-verifiable with the current scripts**.

## 7. Safety

No Sunsky call was made. `createOrder` was not called and has no live path in the Launch build. No credential is in any file (the cross-check scans for secret-like strings). Nothing was committed, pushed or published. The Sunsky key and secret exposed on 12 Dec 2026 still need to be rotated by the Owner.
