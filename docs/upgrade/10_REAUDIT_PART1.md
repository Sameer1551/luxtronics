# 10 Re-audit of Part 1 (sections 0 to 21, 23 and 24)

Date: 13 Dec 2026. Subject: `Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md`. Sections: §0 to §21 (the hand-edited developer sections), §23 (correction register) and §24 (how to use Part 1 with Part 2). §22 is generated from Part 2 and was not re-read as prose; it was checked by `build_part1.py --check` and `verify_sync.py`.

Method: read every section line by line and cross-checked each rule, name, number and state list against Part 2 v4.1 (§A4, §A6, §A11, §8.3, §9.3, §9.10, §10, §12, §13.2, §13.6, §14, §20, §21, §22.9, §24.5, §25, §26). No code was run, no Sunsky call was made, no web search was needed.

Why this pass was needed: the first rebuild regenerated §22 from Part 2 but made only targeted edits to §0 to §21. Those sections kept older names for folders, modules, tables and states. A developer reading §3 or §4.2 would have built a layout and schema that Part 2 does not contain.

Result: **31 findings: 28 in Part 1 and 3 in Part 2.** High 5, Medium 16, Low 10. All 31 now have a text change. Part 1 changes are in `rebuild/p1_patch02.py` (54 replacements). Part 2 changes are in `rebuild/p2_patch14.py` (5 replacements). Part 1 §22 was regenerated afterwards and the sync check passes.

## Findings in Part 1

| ID | Sev | Where | Finding | What changed |
|---|---|---|---|---|
| P1-01 | High | §0.1 item 4, §7.2, §20.1, §23 item 11 | **The payment rule was stated too broadly.** "Do not take payment when supplier price or availability cannot be verified" applies to import lines through the live quote at checkout (Part 2 §13.2). Read literally it would block payment on stocked lines, which depend on own stock, and it did not say what happens if the supplier later cannot supply a paid line. | Scoped to import-on-order lines and the live quote (P0 lane, 3 s). Stocked lines named. The 24-hour refund for an unsupplied paid line added. §20.1 and §23 item 11 agree. |
| P1-02 | High | §3 | **The monorepo tree contradicted Part 2 §25.** It used `frontend/`, `backend/`, a separate `importer/` program, the package root `com.luxtronics` and `docs/adr/`. Part 2 has `apps/`, `packages/`, `backend/sunsky-client`, `backend/app`, one `app.jar` with two roles, and the root `in.luxtronics`. | §3 now summarises Part 2 §25 and gives a module-name mapping table (catalogue to `catalog`, availability to `inventory`, orders to `order` in schema `sales`, and so on). The eight modules that the old list lacked are named. |
| P1-03 | High | §4.2 | **A second schema.** Part 1 listed 23 logical tables with names (`supplier_item`, `product_family`, `price_quote`, `availability_snapshot`, `sync_job` and others) that do not exist in Part 2 §10. Two schemas in two documents is the failure the rebuild set out to remove. | The table is now a mapping from each logical table to its Part 2 table, including the cases where no table exists (availability evidence lives in `supplier.product` and `catalog.variant`; job state lives in JobRunr). |
| P1-04 | High | §5.2, §15.2, §16 | **Error handling keyed to HTTP status.** §5.2 said to pause on 429/5xx, and §15 and §16 counted 2xx/4xx/5xx/429. Sunsky returns HTTP 200 with an error envelope, and throttling and invalid parameters both give an empty message (F3, F5). Code written from this text would miss throttling. | §5.2 counts envelope errors. §15.2 adds tests for throttling as a 200 envelope, the empty 404 body (F4) and schema drift (F31). §16 adds metrics for envelope errors by message, schema drift and the rolling 180-day VIP spend (F29, R-02), with a pointer to Part 2 §22.9 and §9.11. |
| P1-05 | Medium | §0.3 | Documentation tree (`project/`, `qa/`, `integrations/`) differed from Part 2 §25.5. | Replaced with the §25.5 layout, with `architecture/adr/ADR-NNN-title.md` and the six proposed ADRs. |
| P1-06 | Medium | §2.2 | "One importer process/worker" implied a separate program. Part 2 §8.4 runs the worker as a role of `app.jar`. | Reworded. |
| P1-07 | Medium | §2.2 | Admin was "inside the storefront app or a separate route/app only if justified". D-10 requires a separate app behind Cloudflare Access and TOTP. | Reworded to D-10. |
| P1-08 | Medium | §2.3 | "Use the versions already proven in the repository" gave no pinned stack. | Replaced with the pinned stack and decisions (Java 25, Boot 4.2, PostgreSQL 18, Spring Data JDBC without JPA, JobRunr and ShedLock, Next.js 16 subject to ADR-005, search by benchmark, imgproxy, OpenTofu) and a rule that only an ADR changes a version. |
| P1-09 | Medium | §4.3 | "Integer minor units or a precise decimal" left room for a mix. | Paise for rupees, `numeric(12,4)` for supplier dollars, basis points for percentages (Part 2 §10.1). |
| P1-10 | Medium | §5.1 | No pointer to the client library or the signing method. | `backend/sunsky-client`, MD5 over sorted values, golden signing test first (F1, F2). |
| P1-11 | Medium | §5.3 | Ingestion steps were called "Phase 0" to "Phase 4", colliding with the project phases (Phases 0 to 8) in §17. | Renamed Step 1 to Step 5, with a sentence saying they are not project phases. |
| P1-12 | Medium | §5.4 | "Deterministic sort order if supported". There is no sort parameter; results are ascending with `gmtModifiedStart` (F9). | States F9 and says to test the order, not assume it. |
| P1-13 | Medium | §7 | The three state dimensions (discoverable, purchasable, indexable) were not tied to any column. | Mapped to `catalog.publication.state`, `catalog.variant.availability` plus the live quote, and `catalog.product.is_indexable`. |
| P1-14 | Medium | §8.2 | The price-formula sketch could be implemented as written. It omits the gross-versus-net fee base, the account discount, the freight table and IGST both ways. | Marked "not the implementation spec", pointing to Part 2 §12.2. |
| P1-15 | Medium | §9.1, §9.3 | Order and supplier-submission state lists differed from the line-level and supplier-order states in Part 2 §13.6. | Replaced with a summary of the §13.6 states and a pointer. |
| P1-16 | Medium | §11, §12 | Missing device, brand, collection and guide pages and the legal declarations block. The endpoint examples (`/products`, `/orders`) do not exist in Part 2 §26. | Pages and block added. Real endpoints listed, with base paths `/api/v1`, `/admin/api/v1` and `/webhooks/{provider}`. |
| P1-17 | Medium | §14 | "Admin MFA where available" is weaker than D-10. No pointer to DPDP rights, the CERT-In 6-hour report or 180-day India logs. | Admin sign-in through Cloudflare Access plus TOTP; pointer to Part 2 §20 and §21. |
| P1-18 | Medium | §15.3 | Release gates were named independently of Part 2 §A11. | States they are G0 to G7 in developer terms; Appendix E is the launch checklist. |
| P1-19 | Medium | §18 | The 14-day plan read as a commitment. Phases 0 to 2 are 10 to 20 working days, and days 11 to 14 need gate G1 closed (T-01 recorded; S-13, S-14, S-15 answered). | Both stated. |
| P1-20 | Low | §1 | No pointers to T-12, LUX-012, ADR-005, R-20 or D-09. The baseline document path was `docs/project/`. | Pointers added; path is now `docs/migration/repository-baseline.md`. |
| P1-21 | Low | §5.5 | Unknown status quarantined, but documented status 4 not named. | Named (Part 2 §A2). |
| P1-22 | Low | §4.4 | No pointer to the staging and `MERGE` design. | Pointer to Part 2 §9.5, §9.7. |
| P1-23 | Low | §10.3 | Image states presented as the full design. | Labelled the minimum; the real queue is `media.fetch_queue` (Part 2 §16). |
| P1-24 | Low | §12 | "Use DTOs, not JPA entities" (there is no JPA, D-36). No error format. | DTO records; RFC 9457 `problem+json` with a stable code. |
| P1-25 | Low | §13, §14 | No pointer to the payment flow. Password hashing and cookie wording were generic. | Razorpay as primary (D-17), flow at Part 2 §19.2; Argon2id; server-side sessions (D-31). |
| P1-26 | Low | §17 | The Phase 1 gate cell read "G1 (part)", which does not exist as a gate. Phase 8 volume read "500k to 1m". | "Checkpoint (no gate ID, as in Part 2 §A11)". Volume "about 1,000,000 (Stage C of §7.4)". |
| P1-27 | Low | §19 | Definition of done was not tied to Part 2 §24.5, which adds accessibility, dark-pattern and expand-and-contract checks. | Pointer added; Part 2 wins where they differ. |
| P1-28 | Low | §23 | Register stopped at item 24. | Items 25 to 27 added: layout, modules and tables; sessions; one indexing signal per URL. |

## Findings in Part 2 (found while checking Part 1)

| ID | Sev | Where | Finding | What changed |
|---|---|---|---|---|
| P2-01 | High | §9.10 step 9 | "If the live re-quote in step 3 times out, the order is not submitted and the customer is **not charged**." The step 3 re-quote runs after payment, so the customer has already paid. This would have been implemented as a promise the system cannot keep. | The order is not submitted and goes to `REVIEW`. The customer on the affected line has paid, so a person decides, and a refund for a line that cannot be supplied is initiated within 24 h (§13.2). The pre-payment check is named as the live quote at checkout. |
| P2-02 | Medium | §A6, §9.3 | The binding rule "customer is not charged if price cannot be verified" and the lane table "3 s timeout, then fallback" did not say that this is the import-line check at checkout and that a timeout means the line cannot be bought. | Both reworded to match §13.2. |
| P2-03 | Low | §25.5, §25.6 | The docs tree still listed `docs/adr/` and the ADR file pattern `NNNN-title.md`, while the plan's declared path is `docs/architecture/adr/` and Part 1 uses `ADR-NNN`. | Folder moved under `architecture/`; files named `ADR-NNN-title.md`; the six proposed ADRs listed by number. |

Counts: High 5 (P1-01 to P1-04, P2-01). Medium 16 (P1-05 to P1-19, P2-02). Low 10 (P1-20 to P1-28, P2-03).

## Things that checked out (no change)

- The Sunsky figures in §0, §5 and §23 (2,167,019 valid SKUs; about 850,000 labelled an estimate to be validated; 47k to 71k daily changes not treated as an SLA) agree with Part 2 §A1 and F-facts.
- `createOrder` is never called, tested or enabled in Part 1. `SUNSKY_CREATE_ORDER_ENABLED` is not set to true anywhere. The secret rule in §14 and §23 agrees with Part 2.
- No credential or secret-like string appears in Part 1.
- §6 (media pipeline) and §13 (checkout rules) were read against Part 2 §16, §19 and §26; no conflict found beyond the items above.
- §22 is identical to Part 2 §8 to §30 and §32, and the AGENTS rules are identical to §31.4 (181 numbered headings copied, 0 missing).
- Neither file is shorter than its source: Part 1 v2 is 5,060 lines (original 4,889) and Part 2 v4.1 is 5,869 (original 5,359). Part 1 is 123 lines shorter than before this pass, because §3 and §4.2 now map to Part 2 instead of repeating a second, different layout and schema. What was dropped: the old folder tree, the old `docs/` tree, and the "Important fields" column of the §4.2 table (Part 2 §10 defines the columns). It is still 171 lines longer than the original. A before-and-after copy of both files is kept in the temp folder as `p1v2_before_patch02.md` and `p2v41_before_patch14.md` if someone wants a diff.

## Still open after this pass

1. ~~**Part 1 and Part 2 can still drift in the hand-edited sections.**~~ A guard now exists: `rebuild/drift_guard.py` scans Part 1 outside the generated blocks and fails on (a) retired folder, package and file names, (b) `Part 2 §X` citations that are not headings in Part 2, and (c) IDs (`D-`, `R-`, `T-`, `S-`, `C-`, `P-`, `X-`, `F`, `LUX-`, `ADR-`) that Part 2 and the register do not define. It passes now (44 distinct IDs, 265 Part 2 headings) and was shown to fail on a planted bad citation, bad package name and unknown ID. It does **not** check table or module names inside prose, only the patterns above, and it checks that a cited section exists, not that it says what Part 1 claims.
2. **Mapping tables in §3 and §4.2 are hand-written.** If Part 2 renames a module or table they go stale. They are small and each row names the Part 2 target, so a reader can see the break.
3. **§14 (security) and §20 (conduct) were checked against Part 2 §20, §21 and §A6 by reading.** Nobody has run a threat model or a pen test.
4. All items in `08_FINAL_SCORING_AUDIT.md` section 5 remain: Sunsky answers, spikes, Owner decisions, professional sign-off, an unpriced Launch tier and an independent reviewer.

## Effect on other documents

- `Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md`: five replacements (§9.10, §A6, §9.3, §25.5, §25.6). Line count unchanged at 5,869.
- `Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md`: 54 replacements in §0 to §20 and §23; §22 regenerated.
- `07_TRACEABILITY.md` gap list and `08_FINAL_SCORING_AUDIT.md` updated.
