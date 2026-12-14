# Luxtronics: Sunsky API Verification Matrix (Phase 2, area C)

**Status:** Phase 2 output. Dated 13 Dec 2026. Source documents are not modified.
**Method:** every Sunsky-related claim in Part 2 §4 (F1–F32), Part 2 §6.6, §9 and Appendix A was compared against `SUNSKY_API_COMPLETE_AUDIT.md` (the "audit"). That audit has its own labels: Confirmed, Documented, Estimate, Unknown. No new calls were made to Sunsky in this phase. Anything the audit did not observe is marked as not independently verified.

**Result codes**
- **VERIFIED:** the plan matches the audit, and the audit label supports the plan label.
- **LABEL TOO STRONG:** the number matches, but the plan's label ([Confirmed]) is stronger than the audit's evidence.
- **DIFFERS:** the plan states something that differs from the audit.
- **NOT IN AUDIT:** the plan states a fact the audit does not contain.
- **GAP:** the audit contains a fact the plan omits or does not use.

**Evidence references:** `AUD §n` is the audit section. `P2 Ln` is a line in Part 2.

---

## 1. Matrix: F1–F32

| ID | Plan claim (P2 L405–436) | Audit evidence | Result | Note and required action |
|---|---|---|---|---|
| F1 | POST, form-encoded, `open.sunsky-online.com/openapi/{endpoint}`; `key`+`signature` | AUD §3.2 | VERIFIED | The audit also found that `open.sunsky-api.com` does not resolve. Not needed. |
| F2 | MD5 of values sorted by parameter name, then `@` + secret | AUD §3.2 (reference code) | VERIFIED | One known-good implementation exists in the audit. A golden vector can be built with a dummy secret. |
| F3 | HTTP 200 for success and error; `text/html` label | AUD §3.2, §19 | VERIFIED | The audit adds that bodies contain `\r\n\t` whitespace, and that unknown action names return **HTTP 500 with a stack page** (AUD §25). The plan covers 404 only (F4). **GAP.** |
| F4 | `getOrderDetails` and `getImages` can return 404 with empty body | AUD §6.4, §6.6 | VERIFIED | |
| F5 | Empty message = throttling or invalid parameters | AUD §19 | VERIFIED | The audit notes errors can also be in Chinese text (AUD §6.2, §19). **GAP** for error classification. |
| F6 | 0.6–1 s gap: 35% fail; 1.5 s gap: 0% fail. Concurrency unknown | AUD §19 | **LABEL TOO STRONG** | The first ~200 calls at 0.6–1 s had **0%** errors; the 35% (171/489) occurred only after ~10 minutes of continuous calls. The 0/171 result at 1.5 s covers minutes, not hours. This looks like a **sustained-rate or window limit**, not a fixed per-call gap. The plan's 27–33 h backfill at 1.5 s is **untested** (AUD §14.3). Treat as MEASURED over a short window, and test a long soak run. |
| F7 | Latency p50: 4.2 s, 15.8 s, 303 ms, ~2.5 s | AUD §19 | LABEL TOO STRONG | Matches, but all figures come from one Windows machine on a residential connection in India (AUD §19). Production latency from AWS Mumbai is not measured. |
| F8 | ~1M cap; clamped page repeats with `success` | AUD §12 | VERIFIED | Evidence: pageSize 100 (page 10,000 = 10,001), 50 and 10. Confirmed. |
| F9 | pageSize max 100 (default 40); no sort; ascending `gmtModified` with cursor | AUD §12, §28.2(4) | VERIFIED | The audit adds an anomaly: `pageSize=1` at a deep page returned the wrong row (AUD §28.2). The plan uses `pageSize=1` for counts. Counts are fine; do not use it for deep reads. **GAP** (not recorded in plan). |
| F10 | `gmtModifiedStart` + `status=-1` returns all changes | AUD §12 | VERIFIED | |
| F11 | ~71% of changes stamped 00:00–03:00 Sunsky time; some late | AUD §12, §28.2 | **LABEL TOO STRONG** | Derived from **one day** (12/11): ≈50k of 71,127 = 70.8%. Late arrivals measured: **5 products** (71,122 → 71,127) between two checks. The 12/10 volume (≈47,052) is a subtraction. Daily volume "47–71k" rests on two days. The 24–48 h re-scan window is a safe proposal, not a measured requirement. |
| F12 | Zone unknown, not more than ~10 h behind UTC; assumed `Asia/Shanghai` | AUD §3.2, §28.2(5) | **DIFFERS** (partly) | The audit found **conflicting signals**: `timezoneOffset: 300` (UTC−5) in an image change-list echo, and GMT+8 in the website's shipping cut-off. The plan mentions only the Shanghai assumption. Because the plan keeps the raw string and passes it back to Sunsky unchanged, the risk is limited to ordering and display against our own clock. Record both candidates. |
| F13 | Whole catalogue re-stamped 10/14/2026; backfill must partition by category | AUD §12 | **DIFFERS** (design) | The audit says the earliest valid `gmtModified` is 10/14/2026 09:29:28 and recommends a **global time-cursor walk from 01/01/2000** as a way to avoid the cap and deep pages. The plan instead partitions by 489 second-level categories (P2 L1018–1023). Both can work. The plan's choice assumes a second-level `categoryId` includes its children (marked [Open], P2 L1022). The audit did not test that. Needs a spike. |
| F14 | Search returns full records; no per-SKU detail call needed | AUD §6.7 | VERIFIED | Basis: the 300-item detail sample. |
| F15 | `params` 2.9%, `videoUrl` 42.6%, `brands` 65% | AUD §13 | VERIFIED | Sample of 3,699 (±1.6 points at 95%). Label should read MEASURED (sample). |
| F16 | 75.4% have `modelList`; mean 7.7; max 36; one dimension | AUD §10 | VERIFIED | Sample. |
| F17 | 7 tiers on 94.5%; `moq` > 1 on 3.6% up to 500 | AUD §11 | VERIFIED | Sample. |
| F18 | ZIP only; 891 KB; 7.3 JPEG; file naming | AUD §6.4, §9 | VERIFIED | Sample of 50 ZIPs. |
| F19 | Website VIP allowance 1,000 non-watermark products/month; API unknown | AUD §15, §18 | VERIFIED | Correctly marked [Open]. The audit gives all tiers: Pre-VIP 200, VIP 1,000, Bronze 2,000, Silver 3,000, Gold/Diamond unlimited. See the quota arithmetic below. |
| F20 | Account price 3–10.7% below list | AUD §11 | **LABEL TOO STRONG** | Based on **13 quotes**. The plan sets a 5% default discount from it. The audit says to confirm the discount rule with Sunsky (AUD §24 Q5). |
| F21 | Freight to India: YanWen 3.13, POST NL 5.69, DHL 27.99, UPS 58.50 | AUD §11 | VERIFIED | **Single item, 0.12 kg** (`S-PIR-0264`). At quantity 100 the audit shows DHL 81.10, YanWen 95.86 (about US$6.6–7.9 per kg). The plan's pricing example uses a US$10/kg placeholder (see audit register AUD-F-01). |
| F22 | No quantity; status 1/2/3; 40.6% `leadTimeLevel=1` | AUD §11 | VERIFIED | Documented meaning of level 1 is "Out of stock" (AUD §4, Appendix D), which the plan states. Documented status **4 = Hidden (too old)** has 0 results and is **not in the plan's status model**. **GAP.** |
| F23 | 97.3% CN; EU items to India offered only "Pick up" | AUD §11 | VERIFIED | Sample for the 97.3%; the EU result is from one quote. Sunsky's `warehouse` values include HK and RU (AUD §6.7). |
| F24 | 217 countries; India 197, USA 41 | AUD §6.6 | VERIFIED | |
| F25 | `createOrder` never tested; balance 0 | AUD §5, §25 | VERIFIED | The audit made **one empty call** to `createOrder` (no parameters) and got a validation error. It created nothing (order list unchanged: 55 orders, AUD §28.1). The standing project rule is to never call it. |
| F26 | No cancel/return/refund API | AUD §17 | VERIFIED | |
| F27 | Callbacks; retried every 5 min; no documented signature | AUD §4 | VERIFIED | Label should be [Documented], not "Confirmed from docs". Never observed live. |
| F28 | `getHotItems`: 1,000 unranked per country | AUD §6.6 | VERIFIED | The India list was identical across both audit passes. |
| F29 | VIP ≥ US$2,000 / 180 days; account at ~US$2,553 | AUD §18 | **LABEL TOO STRONG** | The audit labels the threshold "Documented on website" and the account's tier "Estimate". The website text says "purchase amount **or balance**". The US$2,553 is the sum of 52 orders from 1 Sep to 10 Dec only. Headroom above the threshold is US$553 (about 28%). |
| F30 | Website blocks automation (Cloudflare 403) | AUD §15, §28.2(6) | VERIFIED | |
| F31 | No versioning | AUD §3.2, §19 | VERIFIED | |
| F32 | Category counts exceed global by 988 | AUD §8.1 | VERIFIED | The audit **withdrew** its first explanation (drift of 30 products/minute). Cause is Unknown. The plan's "a SKU may sit in more than one category" is a hypothesis, not a finding. |

## 2. Volume estimates (P2 L440–446)

| Plan figure | Audit | Result |
|---|---|---|
| JSON 15 GB valid / 23 GB all | AUD §14.3 (6.8 KB × records) | VERIFIED (Estimate) |
| PostgreSQL 15–25 GB | AUD §14.3 | VERIFIED (Estimate). Excludes status 2/3 rows and indexes beyond 1–1.5×. |
| Initial load 21,700 requests, 27–33 h | AUD §14.3 | VERIFIED (Estimate). Depends on F6 holding for 27–33 h. |
| Images 1–2 TB, ~100 days | AUD §14.3 | VERIFIED (Estimate). Depends on F19. |
| Daily delta 470–710 requests, 35–50 min | AUD §12: ≈470 requests, 35–45 min | VERIFIED. The 710 upper bound is not explained in the audit. |

## 3. Audit facts the plan does not use (GAPs)

| Audit fact | Why it matters |
|---|---|
| Documented product status 4 = Hidden (too old); 0 results today | Status model should name it explicitly, not only "quarantine unknown" |
| Category `hsCode` is present on all non-top-level categories (AUD §6.1) | A free seed for the HSN/duty table (P2 L1551). The plan's duty table is "maintained with the customs broker". Sunsky's HS codes may differ from India's tariff, so they are a hint only. |
| Unknown action names return HTTP 500 with a stack page (AUD §25) | HTTP client error classes need a 5xx HTML branch |
| `pageSize=1` deep-page anomaly (AUD §28.2) | Counts only; never rely on it for data |
| `keyword` is undocumented but works (AUD §6.2) | Plan correctly avoids using it for the storefront. Note its use must not become a dependency. |
| Docs say `qty` is an array in `createOrder` but a scalar in practice (AUD §4) | Contract-test fixture detail |
| Order and callback payloads include undocumented fields `packStatus`, `delayShip` (AUD §6.6) | Contract tests |
| The audit's own sync advice is "hourly is enough" (AUD §12), while its architecture sketch says 15–60 min | The plan chose 15 min. See the freshness finding in the audit register. |
| Image count rule: audit recommends ≥4 images for the curated set (AUD §26) | Plan uses `pic_count ≥ 3` (Appendix B). Decide which. |

## 4. Quota arithmetic (conditional on F19)

If the website's allowance also applies to API downloads, and "products" means distinct `itemNo` downloads:

| Scope | Products needing images | At VIP (1,000/month) | At Bronze (2,000) | At Silver (3,000) |
|---|---|---|---|---|
| Part 1 pilot (2–5k SKUs) | 2,000–5,000 | 2–5 months | 1–2.5 months | ~0.7–1.7 months |
| Part 2 Stage A (25–50k) | 25,000–50,000 | 25–50 months | 12.5–25 months | 8.3–16.7 months |
| Part 2 Stage B (250k) | 250,000 | 250 months | 125 months | 83 months |

These are calculations on an unconfirmed assumption. They show that **F19 decides whether the Part 1 timeline (45–94 working days) and the Stage A size are achievable at all.** The tiers above VIP need larger 180-day purchases than the account's ~US$2,553 (the thresholds are not stated in the audit, which only gives VIP as US$2,000–4,999.99).

## 5. Summary

| Result | Count |
|---|---|
| VERIFIED | 25 of 32 F-facts, plus the volume estimates (F3, F5, F9 and F22 are verified but carry a GAP note) |
| LABEL TOO STRONG | F6, F7, F11, F20, F29 |
| DIFFERS | F12 (time-zone signals), F13 (backfill method) |
| GAP (audit fact not in plan) | 9 items in section 3 |
| NOT IN AUDIT | None of the F-facts. Everything in §4 traces to the audit or to the Sunsky website figures quoted in it. |

**What this phase cannot do:** it cannot prove any F-fact is still true today. Sunsky's API has no versioning (F31), and the audit is dated 12–13 Dec 2026. The verification here is against that document only.
