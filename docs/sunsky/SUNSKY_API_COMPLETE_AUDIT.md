# SUNSKY Open API — Complete Audit, Data Inventory & Integration Feasibility

| | |
|---|---|
| **Audit date** | 12 December 2026, 21:50 – 23:10 IST (UTC+05:30). Verification pass 13 December 2026, 00:32 – 00:37 IST (57 requests, see §28) |
| **Tested account** | Client's SUNSKY wholesale account (API key redacted; identified below as `<KEY>`) |
| **Test environment** | Windows 11 workstation, India, residential connection; Python 3.14 `urllib` client, sequential requests, no concurrency |
| **Requests sent** | 1,234 logged requests (plus ~60 exploratory requests in an earlier unlogged pass, described in §25) |
| **Data downloaded** | 107.6 MB (≈52 MB JSON, ≈51.5 MB image ZIPs, remainder other) |
| **Scope** | Investigation only. No integration code was written and the application was not modified. No orders, payments or account changes were made. |

Labels used in this document:

- **Confirmed**: observed in an actual API response during this audit.
- **Documented**: stated in official SUNSKY documentation, not necessarily verified.
- **Estimate**: extrapolated from a measured sample; the method is stated.
- **Unknown**: not determinable without SUNSKY's confirmation.

---

## How to Read This Document (Plain-Language Guide)

> 💡 **Every section below starts with a box like this one.** It explains the section in simple words. The technical text after the box is for developers; you can skip it if the box gives you what you need.

**Quick glossary: words you will see often**

| Word | What it means in simple terms |
|---|---|
| **API** | A "back door" that lets our website's computer ask Sunsky's computer for data (products, prices, orders) automatically, without anyone clicking on Sunsky's website. |
| **Endpoint** | One specific "question" you can ask the API, e.g. "give me product details" or "give me shipping cost". Each endpoint has its own address. |
| **Request / call** | One question sent to the API. **Response** = the answer that comes back. |
| **Key / secret / signature** | Like a username and password for the API. The *signature* is a scrambled code made from the secret, so the secret itself is never sent over the internet. |
| **JSON** | The text format the API's answers come in, easy for computers to read. |
| **SKU / `itemNo`** | Sunsky's product code, e.g. `S-PIR-0264`. Every product (and every colour of a product) has its own. |
| **Variant** | Different versions of the same product, e.g. the same case in black, red and blue. |
| **Pagination / page** | The API never sends all 2 million products at once. It sends them in "pages" of up to 100, like the pages of a book. |
| **Sync (synchronisation)** | Regularly copying changes (new prices, deleted products, etc.) from Sunsky into our own database so our website stays up to date. |
| **Incremental sync** | Fetching only what *changed* since last time, instead of downloading everything again. |
| **Rate limit / throttling** | A speed limit: if we ask the API too many questions too fast, it starts refusing. |
| **Callback / webhook** | Instead of us asking "has the order shipped yet?" again and again, Sunsky's computer *tells* ours automatically when something happens. |
| **Lead time** | How long Sunsky takes to send an item out of its warehouse. |
| **MOQ** | Minimum Order Quantity: the fewest units you are allowed to buy. |
| **Database** | Our own storage where we keep a copy of the products, so our website doesn't have to ask Sunsky every time a shopper views a page. |
| **CDN** | A fast image-hosting service, used to show product photos quickly to shoppers. |
| **Confirmed / Documented / Estimate / Unknown** | How sure we are: *Confirmed* = we saw it ourselves in a real test. *Documented* = Sunsky's manual says so, but we didn't check. *Estimate* = calculated from a sample. *Unknown* = only Sunsky can answer. |

---

## 1. Executive Summary

> 💡 **In plain words:** The short version of the whole report. **Good news:** Sunsky's API works with your account and gives very detailed product information (names, prices, photos, sizes, weights, shipping costs). **Bad news:** it does not tell us how many units are in stock, it has some hidden speed and size limits, and it cannot handle cancellations, returns or refunds. Those must be done by hand.

**The SUNSKY Open API works with the client's credentials and is a strong catalogue feed.** Every documented read-only endpoint (13 of 14) was called successfully. The only exception is `order!createOrder.do`, which was deliberately not tested.

### Headline numbers (Confirmed)

> 💡 **In plain words:** These are real counts from the API. Sunsky has about **2.17 million products you can buy right now**. Including deleted and out-of-stock ones it's about 3.37 million. That is a huge catalogue.

| Metric | Value |
|---|---:|
| Valid (sellable) products | **2,167,019** |
| All products incl. deleted / out of stock | 3,367,003 |
| Deleted products (status 2) | 288,603 |
| Out-of-stock products (status 3) | 911,381 |
| Categories (3-level tree) | 3,416 (20 top / 489 second-level / 2,907 third-level) |
| Shipping countries | 217 |
| Products changed on server date 12/11 (re-checked 13 Dec: 71,127; none stamped 12/12 yet, see §28) | 71,122 |
| Account's historical orders visible via API | 55 |

### What the API provides well (Confirmed)

> 💡 **In plain words:** A list of the useful things we can get from Sunsky automatically. In short: almost everything needed to show a product page, plus shipping prices and order tracking.

- Full product data: name, SKU (`itemNo`), barcode, HTML description, HTML specification table, USD price with 2–7 quantity price tiers, MOQ, unit and carton dimensions and weights, battery flag, warehouse (CN/EU), lead time, variants (`modelList`), compatible device models (`brands`), similar-item links (`optionList`), YouTube video URL.
- 15 languages for product and category text.
- Original non-watermarked product images (≈1600 px JPEG) as a ZIP per item, with an optional custom watermark.
- Incremental sync for products, categories and images via `gmtModifiedStart`, with deletions included.
- Live, account-specific pricing (≈3–11% below list in our tests) and per-country shipping methods and costs.
- Order history, order detail with tracking number, balance, bill history, coupons, hot items per country, and callback webhooks for shipped / cancelled / tracking events.

### Critical limitations found (Confirmed unless marked)

> 💡 **In plain words:** The problems we found. The most important ones: **(1)** no stock quantities, **(2)** the API quietly stops giving new results after about 1 million products in one list, **(3)** it refuses requests if we go too fast, and **(4)** your API access depends on you buying at least USD 2,000 from Sunsky every 6 months.

1. **No stock quantity anywhere.** Only a status (valid / out of stock / deleted) and a lead-time level. **880,557 of 2,167,019 valid products (40.6%, full-catalogue count)** have `leadTimeLevel = 1`, which the documentation defines as "Out of stock". This is contradictory, and SUNSKY must clarify it.
2. **Pagination is capped at about 1,000,000 results per query.** Requests past that point silently return a repeated page, with `result: success` and no error. An unaware importer would loop over duplicates indefinitely.
3. **An undocumented rate limit exists.** At one request every ~0.6–1 s, 35% of calls (171 of 489) failed with an empty error message. At one request every 1.5 s, 0 of 171 failed.
4. **Keyword search is undocumented.** The `keyword` parameter works, but there is no documented sorting, price filtering or facet support.
5. **Several things the website shows are not in the API:** reviews and ratings, sold count, best-seller rank, "buy together" bundles, direct image URLs.
6. **No API for:** cancelling or modifying an order, returns, refunds, payment (other than paying from prepaid balance), or customer management. Order creation exists but was not tested.
7. **API access depends on account tier (Documented on sunsky-online.com).** "API Access" requires VIP level, which means USD 2,000+ purchases in the last 180 days. The account's paid orders in the window total ≈ USD 2,553, just above the threshold. Access may lapse if purchases drop. The website also caps "non-watermark image downloads" at 1,000 products/month for VIP; whether this applies to the API is **Unknown**.
8. **Product changes are published in batches, and a few arrive late (Confirmed, 13 Dec re-check).** About 71% of one day's changes are stamped 00:00–03:00 server time. No product change was stamped on 12/12 by 19:05 UTC. Five changes dated 12/11 appeared only after the first audit's count had been taken. A time-cursor sync must therefore re-scan an overlap window (§28).
9. **The full catalogue is very large.** About 15 GB of product JSON and 1–2 TB of images (Estimate). 73% of products are phone, Apple and Samsung accessories, mostly cases. A curated subset is strongly recommended over a full mirror.

### Readiness verdict

> 💡 **In plain words:** **Can we start building?** Yes, for showing Sunsky products on our website and keeping prices up to date. **Not yet** for automatically placing orders with Sunsky, promising stock, or handling returns. We need answers from Sunsky first.

**Ready to proceed with a catalogue-only integration** (import a curated product set, sync prices and status, quote shipping). **Not ready for automated order fulfilment, inventory guarantees or returns.** These need answers from SUNSKY first (§24), and a supervised test of `createOrder` with SUNSKY's agreement.

---

## 2. Investigation Scope and Methodology

> 💡 **In plain words:** How the investigation was done: read Sunsky's manual, then actually tested every part of the API, then compared it with Sunsky's website. We deliberately did **not** place any orders or spend any money.

1. Inspected the project for existing SUNSKY configuration and code (§3).
2. Downloaded and read the complete official documentation from `doc.sunsky-online.com` (all 17 pages via its `llms.txt` index), plus SUNSKY's official Java/PHP sample code (§4).
3. Built a throwaway audit client outside the project, in a temporary scratch folder. It read credentials from a local, git-ignored env file and logged each request's timestamp, endpoint, parameters (never key or signature), HTTP status, content type, bytes, latency, result and error messages.
4. Called every documented read endpoint with valid, invalid, missing and boundary parameters (§6).
5. Measured catalogue size with `pageSize=1` count queries for every top-level and second-level category and every status (§7–8).
6. Drew a random sample:
   - 40 random global pages and 1 random page per top-level category: 3,699 unique products after de-duplication.
   - 300 random `product!detail.do` calls.
   - 50 random image ZIPs, plus size and watermark variants.
   - 11 shipping and price quotes (§9–14).
7. Inspected the public website in a real browser, logged out, and compared it with the API (§15–16).
8. Measured latency, error frequency and throttling behaviour (§19).

**Not done, by design:**
- Order creation (a real write with financial effect).
- Stress testing.
- Full catalogue extraction, which at the observed safe rate is ≈1–1.5 days of API time and ~15 GB.
- Logging into the SUNSKY website.

---

## 3. Project Configuration and API Authentication

> 💡 **In plain words:** What was already in our project (almost nothing Sunsky-related yet) and how our computer "logs in" to Sunsky's API.

### 3.1 Existing project state (Confirmed)

> 💡 **In plain words:** Our project has no Sunsky code yet. The backend folder is empty. This is expected, because this phase was research only.

| Item | Finding |
|---|---|
| `backend/` | Empty directory. No API client, no configuration. |
| `.env` files | None in the repository. `.gitignore` already excludes `.env` and `.env*.local`. |
| Existing SUNSKY code | None. `frontend/src/types/product.ts` has a `supplierProductId` field commented "Maps to Sunsky itemNo". `frontend/src/mocks/products.ts` uses demo data. |
| Existing SUNSKY notes | `docs/plan.md` (architecture plan referencing `doc.sunsky-online.com`, VIP requirement, `gmtModifiedStart` sync). `docs/chat2gpt.md`, `chat5.md` and `chat6.md` mention a future SUNSKY provider. |
| Previous test results | None in the repo. |

**Missing from the project:** credential storage (backend secret / env variable), API client, and any record of the agreed API terms with SUNSKY (rate limits, image quota, permitted use of images).

**Credentials:** provided by the client in chat (key and secret). They were kept only in a git-ignored scratch file outside the repository and are not reproduced here. **Recommendation:** store them as backend secrets (`SUNSKY_API_KEY`, `SUNSKY_API_SECRET`). Ask the client to have SUNSKY rotate the secret before production, because it has been shared over chat.

### 3.2 Connection details (Confirmed)

> 💡 **In plain words:** The technical "address" and login method for the API. The main point: every request is sent to `open.sunsky-online.com` with your key plus a scrambled signature, so the secret password never travels over the internet. One oddity: the API's dates have no timezone, so we don't know exactly which clock they use.

| Property | Value |
|---|---|
| Base URL | `https://open.sunsky-online.com/openapi/` (the host `open.sunsky-api.com` seen in some third-party material does **not** resolve) |
| Method | `POST`, `application/x-www-form-urlencoded` (documented as recommended) |
| Versioning | None. No version in the URL or headers. |
| Auth parameters | `key` (the API key; for this account it is the account e-mail) + `signature` |
| Signature | `MD5( values of all parameters including key, sorted by parameter NAME, concatenated with no separator + "@" + secret )`. Lower-case hex. The secret is never sent. |
| Response envelope | `{"result":"success","data":…}` or `{"result":"error","messages":[…]}`, with HTTP 200 in both cases |
| Content-Type returned | `text/html;charset=UTF-8` even for JSON. Parse the body as JSON regardless. |
| Server timezone | Timestamps carry no zone. The image change-list echo shows `timezoneOffset: 300`, i.e. UTC−5. The website states shipping cut-off in GMT+8. The 13 Dec re-check found the newest image change stamped 12/12 08:46:42 when UTC was 12/12 19:05. That rules out any zone more than ~10 h behind UTC, but cannot separate UTC−5 from UTC+8 (§28). **Treat timestamps as server-local and confirm with SUNSKY.** |

```python
# Signature (reference implementation used in this audit)
def sign(params: dict, secret: str) -> str:
    s = "".join(str(params[k]) for k in sorted(params)) + "@" + secret   # params already include "key"
    return hashlib.md5(s.encode("utf-8")).hexdigest()
```

### 3.3 Authentication error behaviour (Confirmed)

> 💡 **In plain words:** What happens if the login details are wrong. The API politely replies with an error such as "wrong signature" instead of crashing. Good for troubleshooting.

| Scenario | HTTP | Response `messages` |
|---|---|---|
| Valid key + signature | 200 | success |
| Wrong secret | 200 | `NO_PERMISSION_DUE_TO_SIGNATURE` |
| Unknown key | 200 | `NO_PERMISSION_DUE_TO_WRONG_KEY` |
| Empty key | 200 | `NO_KEY_PARAMETER` |

---

## 4. Official API Documentation Review

> 💡 **In plain words:** What Sunsky's official manual says, and where the manual is wrong or incomplete. Example: the manual doesn't mention any speed limit, yet one exists. It also doesn't mention the keyword-search option, which does work.

**Sources:**
- `https://doc.sunsky-online.com/` (Apifox-hosted; machine-readable index at `/llms.txt`)
- SUNSKY sample code `OpenApiService.zip` (Java + PHP, linked from Appendix F of the docs)
- Community Python SDK `progressify/pysunsky` (referenced in Appendix G; not used)

**Documentation pages:** Common Calling Convention, Callback Hooks, Appendixes A–G, and 14 endpoint pages.

**Key documented facts:**

- **Appendix A (category status):** 1 Valid, 2 Deleted.
- **Appendix B (product status):** 1 Valid, 2 Deleted, 3 Out of stock, 4 Hidden (too old).
- **Appendix C (order status):** 1 Unpaid, 2 Paid, 3 Shipped, 4 Cancelled, 5 Delivered.
- **Appendix D (lead-time level):** 5 Same-day, 4 Ship in 2 days, 3 Ship in 2–3 days, 2 Ship in 3–5 days, **1 Out of stock**.
- **Appendix E (languages):** en, ru, fr, es, pt, de, it, nl, ar, vi, th, ko, ja, zh_CN, zh_TW.
- **Callback hooks:** SUNSKY will POST `order/shipped`, `order/cancelled` and `order/tracking` events to a URL you give your sales manager. It retries every 5 minutes until HTTP 200. The payload is `{event, order}`, where `order` matches the order details.
- **The docs do not mention:**
  - rate limits,
  - quotas,
  - maximum offset,
  - the `keyword` search parameter,
  - sorting,
  - the fields `leadTime`, `packType`, `packInclude`, `goodsType` (these appear in responses),
  - that `brands`, `optionList` and `params` also appear in search results.
- **The SUNSKY website** (`/base/wholesale`, "Open API Access" section) says API access is a VIP-and-above privilege. It lists: product data, non-watermark images, shipping cost, create order, order details, balance and history, and the hot-items report.

**Documentation accuracy issues observed:**

- `search.do` `pageSize` maximum is documented as 100. Larger values are silently clamped to 100, with no error.
- The `items.#.qty` type is documented as an array (createOrder) and a string (getPricesAndFreights). In practice it is a scalar.
- The deep-pagination cap and the silent repeated page are undocumented (§12).
- `product!getImages.do` documents 404 for unknown items. **Confirmed.**
- The category list omits deleted categories (all 3,416 returned have status 1). The docs imply deleted categories (status 2) may appear in change lists. Not observed.

---

## 5. Complete API Endpoint Inventory

> 💡 **In plain words:** A list of all **14 "questions" (endpoints)** the API offers. **13 were tested and all work.** The only one not tested is "create order", because testing it would create a real order with Sunsky.

All endpoints: `POST https://open.sunsky-online.com/openapi/<path>`. All require `key` + `signature`. None documents a rate limit; the observed limit is in §19. No endpoint requires a permission beyond a valid API key **for this account**; the account-tier dependency is in §18.

| # | Endpoint | Purpose | Required params | Optional params | Paginated | Documented | Accessible | Tested | Result |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `category!getChildren.do` | Category tree | – | `parentId`, `gmtModifiedStart`, `lang` | No (returns full list) | Yes | **Yes** | **Yes** | ✅ Works |
| 2 | `product!search.do` | Product list / filter / incremental sync | – | `categoryId`, `page`, `pageSize` (≤100), `status`, `brandName`, `leadTimeLevel`, `gmtModifiedStart`, `lang`; **undocumented:** `keyword` | Yes (`page`/`pageSize`, `total`, `pageCount`) | Yes | **Yes** | **Yes** | ✅ Works, with caveats in §12 |
| 3 | `product!detail.do` | Full product record | `itemNo` | `lang` | No | Yes | **Yes** | **Yes** (303 calls) | ✅ Works |
| 4 | `product!getImages.do` | ZIP of product images | `itemNo` | `size` (px, max 1600), `watermark` | No | Yes | **Yes** | **Yes** (61 calls) | ✅ Works |
| 5 | `product!getImageChangeList.do` | Items whose images changed | – | `gmtModifiedStart`, `page`, `pageSize` (≤100) | Yes | Yes | **Yes** | **Yes** | ✅ Works |
| 6 | `order!getCountries.do` | Shipping countries and states | – | – | No | Yes | **Yes** | **Yes** | ✅ Works |
| 7 | `order!getPricesAndFreights.do` | Final prices + shipping options and costs | `countryId`, `items.N.itemNo`, `items.N.qty` | `state` | No | Yes | **Yes** | **Yes** (16 calls) | ✅ Works |
| 8 | `order!createOrder.do` | Create an order | `items.N.*`, `deliveryAddress.*` incl. `shippingWayId` | `siteNumber`, `coupon`, `useBalanceOnly`, VAT/EORI/IOSS, `deliveryAddress.shipment` (drop / wholesale) | No | Yes | Endpoint exists (it returns a validation error when called empty) | **Not tested (write operation)** | ⚠️ Untested |
| 9 | `order!getOrderDetails.do` | One order with line items | `number` | – | No | Yes | **Yes** | **Yes** | ✅ Works (unknown number → HTTP 404, empty body) |
| 10 | `order!getOrderList.do` | Search orders | – | `page`, `pageSize` (≤100), `status`, `siteNumber`, `gmtCreatedStart`, `gmtCreatedEnd` | Yes | Yes | **Yes** | **Yes** | ✅ Works |
| 11 | `order!getBalance.do` | Prepaid balance | – | – | No | Yes | **Yes** | **Yes** | ✅ Works (balance 0.0000) |
| 12 | `order!getBillList.do` | Balance transaction history | – | `page`, `pageSize`, `gmtCreatedStart`, `gmtCreatedEnd` | Yes | Yes | **Yes** | **Yes** | ✅ Works (16 bills) |
| 13 | `stats!getHotItems.do` | Hot items per country | `countryId` | – | No | Yes | **Yes** | **Yes** | ✅ Works (1,000 itemNos) |
| 14 | `coupon!getList.do` | Available coupons | `page`, `pageSize` | – | Yes | Yes | **Yes** | **Yes** | ✅ Works (11 coupons) |
| – | Callback hooks (`order/shipped`, `order/cancelled`, `order/tracking`) | Push notifications | Configured by the sales manager | – | – | Yes | Not configured | Not testable | ⚠️ Requires SUNSKY setup |

**Categories from the investigation checklist with no endpoint at all** (classified in §17): stock quantity, payments, customers, cancellations, returns, refunds, reviews, suppliers or manufacturers, sorting.

---

## 6. Actual API Testing Results

> 💡 **In plain words:** The detailed results of each test: what we asked, what came back and how long it took. "ms" means milliseconds; 1,000 ms = 1 second.

Every call below was made on 12 Dec 2026. Latency is the single-call wall time. "OK" means `result: success`, or a valid ZIP for images.

### 6.1 Category

> 💡 **In plain words:** Getting the list of product categories (e.g. "Mobile Accessories → iPhone Cases"). Works well. The whole category tree comes back in one go.

| Test | HTTP | ms | Size | Outcome |
|---|---|---:|---:|---|
| `parentId=0` | 200 | 1,165 | 2.5 KB | 20 top-level categories |
| no params | 200 | 1,630 | 456 KB | **3,416** categories (full tree in one response) |
| `parentId=3` | 200 | 270 | 4.2 KB | 32 children |
| `parentId=999999999` | 200 | 265 | 39 B | empty list (no error) |
| `parentId=abc` | 200 | 1,605 | 456 KB | non-numeric is ignored, so the **full list** is returned |
| `gmtModifiedStart=12/01/2026 00:00:00` | 200 | 2,219 | 196 KB | 1,472 changed categories |
| `gmtModifiedStart=12/12/2026 00:00:00` | 200 | – | – | 0 changed today |
| `parentId=0&lang=de` | 200 | 2,068 | 2.5 KB | German names returned |

**Fields returned (Confirmed):**

- `id`, `parentId` (absent on top level), `code` (sort order), `name`, `shortName` (top level only), `hsCode` (customs code; empty on 20 top-level categories), `status`, `gmtModified`.

### 6.2 Product search

> 💡 **In plain words:** Searching and listing products. Works, but with surprises. Asking for more than 100 per page silently gives only 100. Very deep pages (beyond 1 million products) silently repeat the same page instead of showing an error.

| Test | HTTP | ms | Outcome |
|---|---|---:|---|
| default (no params) | 200 | 32,543 | total 2,167,019, 40 items (default page size 40) |
| `status=-1` | 200 | 1,580 | total **3,367,003** |
| `status=1` | 200 | 869 | 2,167,019 |
| `status=2` | 200 | 580 | 288,603 |
| `status=3` | 200 | 1,364 | 911,381 |
| `status=4` | 200 | 584 | 0 |
| `pageSize=100` / `101` / `1000` | 200 | 4,595 / 714 / 2,203 | all return 100 items (clamped silently) |
| `pageSize=0` | 200 | 261 | `error`, empty messages |
| `page=0`, `page=-1` | 200 | ~1,000 | treated as page 1 (page 0 equals page 1, Confirmed) |
| `page=999999` (`pageSize` 100) | 200 | 44,589 | **success with 100 items**. A repeated "clamped" page, not an empty result (§12). |
| `brandName=Xiaomi` | 200 | 2,094 | 1,107 |
| `leadTimeLevel=5` | 200 | 583 | 252,778 |
| `keyword=earphone` (undocumented) | 200 | 802 | 19,006 (matches name and description text) |
| `keyword=zzqqxxnotaword` | 200 | – | 0. This shows `keyword` really filters. |
| `itemNo=S-PIR-0264` (undocumented) | 200 | – | ignored (full total) |
| `orderBy=price&orderType=desc` (undocumented) | 200 | – | ignored (unsorted) |
| `gmtModifiedStart=12/11/2026 00:00:00` | 200 | 1,019 | 59,904 valid products changed since that time |
| `gmtModifiedStart=bad-date` | 200 | 750 | `error`, empty messages |
| `categoryId=999999999` | 200 | 252 | `error`, message in Chinese meaning "record does not exist" |
| `lang=fr` | 200 | 2,596 | French name and description returned |

### 6.3 Product detail

> 💡 **In plain words:** Getting the full information about one product. 300 out of 300 random tests worked, usually in about a third of a second.

| Test | Outcome |
|---|---|
| `itemNo=S-PIR-0264` | success. 37 fields, 4.6 KB. |
| 300 random items | 300/300 success. Median 303 ms, p95 1,033 ms. |
| unknown `itemNo` | `error` ("record does not exist", in Chinese) |
| missing `itemNo` | same error |

### 6.4 Images

> 💡 **In plain words:** Downloading product photos. Sunsky gives them as a ZIP file per product (3–15 photos each, good quality, **no Sunsky watermark**). It does not give direct links to images.

| Test | Outcome |
|---|---|
| 50 random items, default size | **50/50** valid ZIPs. 3–15 JPEGs each (mean 7.3). Mean ZIP 891 KB. Mean 2.7 s. |
| `size=500` vs `size=1600` (4 items) | Same file count. 1600 px ZIPs are 1.6–6.5× larger. Default output is ≈1600 px. |
| `watermark=LUXTEST` | Watermark text rendered faintly in the image centre (visually verified) |
| unknown item | HTTP 404, empty body (as documented) |

File naming inside the ZIP:
- `{itemNo}.jpg` is the main image.
- `{itemNo}_1.jpg … _n` are the item-specific images.
- `{groupItemNo}_B1.jpg … _Bn` are shared variant-group images.

### 6.5 Image change-list

> 💡 **In plain words:** A list of products whose photos were changed recently, so we only re-download photos that changed.

- With `gmtModifiedStart=12/10/2026 00:00:00`: 414 items changed, returned in ascending order.
- With no params: 485,243 entries since 2017.
- **Undocumented extra fields:** `orderBy`, `orderType`, `start`, `page`, `pageSize`, `gmtModifiedStart` (a Java Date object), `potential`, `desc`.

### 6.6 Orders, account, stats, coupons

> 💡 **In plain words:** Tests of the order-related and account features: past orders, account balance, payment history, "hot items" (popular products per country) and coupons. All read-only tests worked. No personal data from orders is copied into this report.

| Endpoint | Test | Outcome |
|---|---|---|
| `getCountries` | – | 217 countries. 4 have `stateList` and `shipToState=true`. India `id=197`, USA `id=41`. |
| `getPricesAndFreights` | India, qty 1 / qty 100; USA; 10 random items; 3-item basket | all success. Details in §11. |
| | unknown item | `ITEM_NOT_EXIST` |
| | no `countryId` | `COUNTRY_ID_SHOULD_NOT_BE_NULL` |
| | qty below MOQ | `LESS_THAN_MOQ: items.1, Item #: …, MOQ: 500` |
| `getOrderList` | `pageSize=100` | 55 orders (statuses: 46 delivered, 6 shipped, 3 cancelled). All `shipment: wholesale`. |
| | `status=3` | 6 |
| | date range | 42 |
| `getOrderDetails` | real order number | success. 21 line items. |
| | unknown number | **HTTP 404 with empty body** (different from other endpoints' error envelope) |
| `getBalance` | – | `"0.0000"` |
| `getBillList` | – | 16 bills (`txType`: 7 others, 5 payForOrder, 4 createOrder) |
| `getHotItems` | India / USA | 1,000 `itemNo` values each, with no rank, score or sales numbers |
| | no country | empty list |
| `coupon!getList` | – | 11 coupons, all percentage discounts (`discountType=2`, e.g. 90 = 10% off) targeted at product lists (`targetType=2`). `target` holds up to ~28 KB of item numbers. |

**Undocumented fields observed in order responses:**
- `packStatus` (order level).
- `delayShip` (the docs name it `delayToShip`).
- `shippingWay.queryUrl` is documented but absent for "Pick up".

### 6.7 Field inventory (search and detail, Confirmed)

> 💡 **In plain words:** A list of every piece of information ("field") the API gives for a product, grouped by type. **Useful discovery:** the product list already contains almost everything, so we don't need a separate request for each product. That saves a lot of time.

The 3,699-product sample, plus the 300 detail calls, returned these fields:

| Group | Fields |
|---|---|
| Identity | `id` (int), `itemNo` (SKU), `groupItemNo` (variant group), `barcode` (EAN), `categoryId`, `brandName` |
| Content | `name`, `description` (HTML), `paramsTable` (HTML spec table), `params` (structured key/values; rare), `videoUrl` (YouTube embed) |
| Price | `price` (USD, 4 decimals), `priceList` (`[{key: qty, value: price}]`), `orgPrice` + `priceExpired` (promotions), `clearance`, `moq` |
| Availability | `status`, `leadTimeLevel`, `leadTime` (text; undocumented), `warehouse` (CN / EU / HK / RU), `giftItemNo` |
| Variants and relations | `modelLabel` (e.g. Color), `modelList` (`[{key: itemNo, value: label}]`), `optionList` (similar items), `brands` (compatible brand → models) |
| Logistics | `unitWeight` (kg), `unitLength`/`Width`/`Height` (mm), `packQty`, `packWeight`, `packLength`/`Width`/`Height`, `containsBattery`, `packType` (undocumented, opaque code e.g. `$552405@9236`), `packInclude` (undocumented) |
| Media counts | `picCount`, `baseImgCount` |
| Flags | `oem`, `withLogo` (licence may be needed to resell), `goodsType` (undocumented bitmask) |
| Timestamps | `gmtListed`, `gmtModified` (`MM/dd/yyyy HH:mm:ss`) |

**Search and detail return almost the same record.** Search also includes `brands`, `optionList` and `params` (undocumented for search). The catalogue can therefore be imported from search pages alone, without one detail call per product. This is Confirmed: in the 300-item detail sample, every field present in detail was also present in search.

---

## 7. Product Catalogue Data Analysis

> 💡 **In plain words:** What kind of products Sunsky sells. **About 73% are phone, Apple and Samsung accessories (mostly cases).** Real electronics like gadgets and computer gear are a much smaller part. The typical (median) price is about USD 2.77.

| Measure | Value | Basis |
|---|---:|---|
| Total products, any status | 3,367,003 | Confirmed (`status=-1` total) |
| Valid products (accessible and sellable) | 2,167,019 | Confirmed |
| Accessible products | All 3.37 M are queryable by status. Only ≈1.0 M are reachable per single query (§12). Full reach requires partitioning. | Confirmed |
| Distinct variant groups in sample | 1,439 groups for 3,699 items | Sample |
| Products listed per year (sample) | 2024: 907 · 2025: 646 · 2026: 743 · ≤2019: ~440 | Sample |
| Price range (sample, USD) | min 0.23 · median 2.77 · mean 27.23 · max 2,322 | Sample |
| Warehouse (sample) | CN 97.3%, EU 2.7% | Sample |

**Catalogue composition is dominated by cases and accessories.** Mobile Accessories, Apple Accessories and Samsung Accessories together hold 1.58 M valid products (73%). The three largest second-level categories are "More iPhone Cases" (233,364), "More Galaxy Case" (211,713) and "Xiaomi" accessories (171,277). Core electronics categories are comparatively small: Consumer Electronics 20,919, Computer & Networking 21,806, Smart Phones 5,025.

---

## 8. Category and Subcategory Analysis

> 💡 **In plain words:** How Sunsky organises its products: 20 main categories → 489 sub-categories → 2,907 smaller sub-categories, so 3 levels deep.

**Tree (Confirmed):**
- 3,416 categories, all status 1, no orphans, maximum depth 3.
- Level 1: 20 · Level 2: 489 · Level 3: 2,907.
- 2,977 leaf categories.
- 97% of sampled products sit on level-3 categories; 3% on level-2.
- `hsCode` is present on all non-top categories.

### 8.1 Products per top-level category (Confirmed counts, 12 Dec 2026 ~22:25 IST)

> 💡 **In plain words:** How many products are in each of the 20 main categories. "Valid" = can be bought now. "Out of stock" = temporarily unavailable. The two biggest are Mobile Accessories and Apple Accessories.

| Category | ID | L2 | L3 | Valid | Out of stock (status 3) | All statuses |
|---|---:|---:|---:|---:|---:|---:|
| Mobile Accessories | 102159 | 36 | 160 | 876,519 | 317,764 | 1,200,500 |
| Apple Accessories | 103106 | 38 | 205 | 409,321 | 253,058 | 671,627 |
| Samsung Accessories | 109713 | 32 | 107 | 293,481 | 158,121 | 454,151 |
| Smart Wear | 110474 | 14 | 50 | 200,686 | 34,653 | 236,905 |
| Home & Garden | 100715 | 44 | 528 | 138,055 | 21,145 | 288,350 |
| Jewelry & Apparel | 109715 | 14 | 111 | 42,236 | 6,660 | 147,556 |
| In Car | 100848 | 22 | 204 | 39,057 | 26,905 | 67,672 |
| Mobile Parts | 1 | 32 | 344 | 36,770 | 18,366 | 56,074 |
| Outdoor & Sports | 101026 | 14 | 135 | 30,864 | 3,328 | 53,282 |
| Computer & Networking | 2 | 32 | 143 | 21,806 | 17,856 | 41,743 |
| Consumer Electronics | 3 | 32 | 158 | 20,919 | 17,314 | 42,519 |
| Print Your Demand (POD) | 111368 | 6 | 21 | 8,433 | 24 | 8,671 |
| Samsung Parts | 111458 | 29 | 116 | 8,070 | 4,044 | 12,360 |
| Camera Accessories | 102157 | 20 | 76 | 7,717 | 4,057 | 12,131 |
| DJI & Insta360 Accessories | 105365 | 34 | 122 | 7,688 | 4,973 | 13,150 |
| Office & School Supplies | 109714 | 17 | 74 | 7,439 | 1,868 | 15,765 |
| Apple Parts | 111457 | 45 | 200 | 6,761 | 3,054 | 9,966 |
| Smart Phones | 100735 | 8 | 55 | 5,025 | 15,108 | 21,789 |
| Security | 100035 | 12 | 52 | 3,856 | 3,572 | 7,831 |
| Game Accessories | 4 | 8 | 46 | 3,304 | 661 | 8,101 |
| **Sum** | | **489** | **2,907** | **2,168,007** | **912,531** | **3,370,143** |

The sums differ from the global totals by about 0.05% (988 valid products). **Correction (13 Dec re-check):** the original explanation, that the catalogue changed at about 30 products per minute between counts, is not supported. Global totals were identical about 2 h later and no product change was stamped during that period (§28). The cause is **Unknown**; possibly some products are counted under more than one top-level category. Ask SUNSKY.

### 8.2 Second-level categories (all 489 counted, Confirmed)

> 💡 **In plain words:** Product counts for the sub-categories. **Why this matters:** every sub-category has fewer than 1 million products, so downloading sub-category by sub-category avoids the API's hidden 1-million limit.

| Size bucket (valid products) | # of L2 categories |
|---|---:|
| 1 – 99 | 97 |
| 100 – 999 | 211 |
| 1,000 – 9,999 | 141 |
| 10,000 – 99,999 | 37 |
| 100,000 + | 3 |

**Largest second-level categories:**

| Category | Parent | Valid |
|---|---|---:|
| More iPhone Cases | Apple Accessories | 233,364 |
| More Galaxy Case | Samsung Accessories | 211,713 |
| Xiaomi | Mobile Accessories | 171,277 |
| OPPO | Mobile Accessories | 83,026 |
| Motorola | Mobile Accessories | 76,961 |
| Honor | Mobile Accessories | 75,930 |
| Apple Watch | Smart Wear | 72,269 |
| vivo | Mobile Accessories | 63,968 |

Every second-level category holds well under 1,000,000 products. Partitioning by second-level category therefore avoids the pagination cap (§12).

The per-category counts for all 489 second-level categories are stored in the audit working data (`counts.json`). They can be regenerated with 489 `pageSize=1` calls.

---

## 9. Product Images and Media Analysis

> 💡 **In plain words:** About product photos and videos. Almost every product has photos (99.97%), on average about 6–7 per product, at good quality (about 1600 × 1600 pixels). About 43% have a YouTube video. We would have to download the photos and host them ourselves.

| Measure | Value | Basis |
|---|---|---|
| Products with ≥1 image (`picCount + baseImgCount > 0`) | 3,698 / 3,699 (99.97%) | Sample |
| Products with ≥2 images | 3,686 / 3,699 (99.6%) | Sample |
| ZIPs successfully downloaded | 50 / 50 | Sample |
| Images per ZIP | min 3 · mean 7.32 · max 15 | Sample (50) |
| Mean `picCount + baseImgCount` | 6.27 / product | Sample (3,699) |
| ZIP size | mean 891 KB | Sample |
| Image size (uncompressed JPEG) | mean ≈132 KB | Sample |
| Default resolution | ≈1600 × 1600 (visually confirmed; `size` max 1600, older items 500) | Confirmed |
| Watermark | Non-watermarked by default; optional custom text watermark | Confirmed |
| Video | `videoUrl` (YouTube embed) on 42.6% of products | Sample |
| Image URLs in API | **None.** Images only as ZIP downloads. | Confirmed |
| Image URLs on website | `https://img.diylooks.com/upload/store/product_l/{itemNo}.jpg` (observed in network traffic) | Website. Hotlinking is **not** permitted by any document seen; ask SUNSKY. |
| Image change tracking | `getImageChangeList.do`: 414 items changed in the 2 days to 12 Dec | Confirmed |

`picCount` counts item-specific images. `baseImgCount` counts images shared across a variant group (`_B1…_Bn` files). Shared group images should be stored once per `groupItemNo`.

---

## 10. Product Variants and Specifications Analysis

> 💡 **In plain words:** About product versions (colours etc.) and technical specifications.

### Variants (Confirmed, sample of 3,699)

> 💡 **In plain words:** In Sunsky's system, **each colour is a separate product** with its own code and price. They are linked by a shared "group" number. About 75% of products have variants, and only one kind of variant at a time (e.g. only colour, never colour + size). The labels are messy ("Color", "color", "Color:") and need cleaning up.

- 75.4% have a `modelList`, with a mean of 7.7 variants per group and a maximum of 36.
- 86.7% have `groupItemNo ≠ itemNo`, meaning they belong to a group.
- `modelLabel` values include Color (2,579), SKU (86), Specification (56), "Color:" (31), Style, "color", Length, "Product color". **The labels are inconsistent free text and need normalisation.**
- **Every variant is its own product** with its own `itemNo`, price, status and images. The group is reconstructed via `groupItemNo` / `modelList`.
- There is only one variant dimension per group (e.g. colour only). No colour × size matrix was observed.

### Specifications

> 💡 **In plain words:** Specifications mostly come as a ready-made HTML table, which looks fine on a page but is hard to filter by. Only about 3% of products have neat structured specs. Filters like "battery capacity" or "connector type" would need extra work to extract.

- `paramsTable` is an HTML table, 100% present (median 2.9 KB). It contains package weight and size, carton quantity and size, and often product specs.
- Structured `params` (name → values[]) appear on only 2.9% of products (1.7% of details), for example security cameras. **For most products, structured filters (e.g. "capacity", "connector") would need parsing from HTML or from the product name.**
- `description` is HTML, 99.5% non-empty (median 598 characters).
- Compatibility (`brands` → models) is on 65% of products, e.g. `Apple → Watch Series 2 38mm`. This is useful for "fits your device" filters.
- `optionList` ("similar items" with text or picture display) is on 85%.

---

## 11. Pricing and Inventory Analysis

> 💡 **In plain words:** About prices, shipping costs and stock.

### Pricing (Confirmed)

> 💡 **In plain words:** All prices are in **US dollars**; we must convert to rupees ourselves. Prices get cheaper when you buy more ("price tiers"). **Important:** your account gets a discount of about 3–11% that only shows when you request a quote, so the normal list price is not what you actually pay.

- All prices are in **USD**. There is no currency parameter. The website converts to INR and other currencies for display; the API does not.
- `price` is the 1-unit list price. `priceList` holds quantity tiers: 7 tiers on 94.5% of products, e.g. qty 1 = 6.84, 2 = 6.77, 10 = 6.70 … 200 = 6.43.
- Promotions: `orgPrice` + `priceExpired` on about 1% of products. `clearance` on 1.3%.
- **Account-specific price:** `getPricesAndFreights` returns `orgPrice` (list) and `price` (final for this account). In 13 quotes, the final price was 3%–10.7% below list. Examples: 6.84 → 6.43, 1.49 → 1.33, 54.20 → 52.03. **The search price is not the price this account pays.** Use the quote endpoint for cost-accurate margins, or confirm the discount rule with SUNSKY.
- MOQ is greater than 1 on 3.6% of products (up to 500). Quoting below MOQ returns `LESS_THAN_MOQ`.

### Shipping quotes (Confirmed examples, 1 unit, item `S-PIR-0264`, 0.12 kg)

> 💡 **In plain words:** Examples of real shipping prices. For a small item to India: about USD 3 (10–15 days) up to USD 28 by DHL (3–6 days). Shipping options change with weight and batteries. Items stored in Sunsky's **European warehouse could not be shipped to India** in our test.

| Destination | Options (USD, transit days) |
|---|---|
| India | YanWen Express 3.13 (10–15) · POST NL 5.69 (10–25) · DHL Express 27.99 (3–6) · UPS (HK agent) 58.50 (7–15) · Pick up 0 |
| India, qty 100 | DHL 81.10 · YanWen 95.86 · UPS 118.35 · Pick up |
| USA | USPS Agent (Tax Free) 5.20 (5–10) · YanWen 5.64 · USPS Agent (EQT) 7.57 · DHL 42.88 · UPS 57.82 · Pick up |

- Options vary by item, weight and battery content. A heavy item (`EDA002242001H`) offered only Aramex, DHL and UPS.
- **EU-warehouse items quoted to India offered only "Pick up".**
- Each freight option includes `id` (the `shippingWayId` needed by `createOrder`), `name`, `shippingCost`, `transitTime`, `logo`, `website` and `queryUrl` (tracking URL prefix).

### Inventory (Confirmed: no quantity data)

> 💡 **In plain words:** **The API never tells us how many units are in stock.** It only says "available", "out of stock" or "deleted", plus a lead-time level. Confusingly, 40% of "available" products have lead-time level 1, which Sunsky's own manual calls "out of stock". We need Sunsky to explain this before we promise delivery dates to customers.

| Signal | Availability |
|---|---|
| Stock quantity | **Not provided by any endpoint.** Not shown on the public website either. |
| `status` | 1 valid · 3 out of stock · 2 deleted |
| `leadTimeLevel` / `leadTime` | Sample: 5 same-day (12%) · 4 1–2 days (10%) · 3 2–3 days (24%) · 2 3–5 days (14%) · **1 with no `leadTime` text (40%)** |
| `leadTimeLevel`, full catalogue (Confirmed 13 Dec, valid products) | 5: 252,778 (11.7%) · 4: 105,839 (4.9%) · 3: 639,343 (29.5%) · 2: 288,502 (13.3%) · **1: 880,557 (40.6%)**. Sum = 2,167,019, matching the valid total exactly |
| Quote behaviour | Quotes succeeded for `leadTimeLevel=1` items. The quote does not validate stock. |

**Contradiction:** Appendix D says level 1 means "Out of stock", yet 40% of `status=1` (valid) products have level 1. Possible readings:
- (a) level 1 is "made to order / unknown lead time";
- (b) these items are genuinely unavailable despite status 1.

**SUNSKY must clarify.** Until then, treat level 1 as "availability on request" and do not promise delivery dates.

---

## 12. Pagination and Synchronization Analysis

> 💡 **In plain words:** How to download the catalogue in pieces and keep it up to date without downloading everything again each time.

### Pagination mechanics (Confirmed)

> 💡 **In plain words:** The API gives products in pages of up to 100. **Hidden trap:** after about 1 million products in one list, it keeps returning the same page again and reports "success". A badly written program would loop forever on duplicates. Our program must split the work (e.g. by category) and check for repeated pages.

| Property | Behaviour |
|---|---|
| Style | Page-number (`page`, `pageSize`). No cursor and no offset parameter. |
| Default / max page size | 40 / 100. Values above 100 are clamped silently. |
| `page ≤ 0` | Treated as page 1 |
| Ordering without `gmtModifiedStart` | Undefined / internal. The first page is not sorted by modification date. |
| Ordering with `gmtModifiedStart` | **Ascending `gmtModified`** (Confirmed). This enables checkpointing. |
| Page overlap | Pages 1 and 2 had no overlap (Confirmed) |
| **Result window cap** | When `(page−1) × pageSize + pageSize ≥ 1,000,000`, the API returns a fixed "clamped" page with `result: success`. Confirmed: with `pageSize=100`, page 9,999 was correct and page 10,000 onward identical. With `pageSize=50`, page 20,000 equalled 20,001. With `pageSize=10`, page 100,000 equalled 100,001. |
| Deep-page latency | Pages < 1,000: median 4.2 s · pages 1,000–9,999: median 15.8 s, max 37 s · default call with no params: 32.5 s |

**Consequence:** an unfiltered walk of the 2.17 M valid products **cannot** reach items past position ~1,000,000, and gives no error when it fails. Any importer must:

1. use filters that keep each query under 1 M results, such as per second-level category (largest is 233 k) or the `gmtModifiedStart` cursor technique below; and
2. detect repeated pages, for example by hashing the item numbers on each page.

### Incremental sync (Confirmed)

> 💡 **In plain words:** The good news: we can ask "what changed since time X?" and get only the changed products, including deleted and out-of-stock ones. This is how we keep our copy fresh cheaply.

- `product!search.do` with `gmtModifiedStart=T` and `status=-1` returns **all changes, including deletions (status 2) and stock-outs (status 3)**, in ascending `gmtModified` order. Example: since 12/11/2026 00:00 there were 71,122 changes (3,893 to deleted, 7,324 to out of stock).
- SUNSKY's documented algorithm is a time-cursor loop:
  1. Call with `gmtModifiedStart=T0`.
  2. Take the max `gmtModified` from the page as T.
  3. If T > T0, set T0 = T and reset `page` to 1; otherwise increment `page`.
  4. Persist T0 after each page.

  Many products share identical second-level timestamps (bulk updates; e.g. 89 of 100 items overlapped between two consecutive steps). **De-duplicate by `itemNo`.**
- The same technique with `gmtModifiedStart=01/01/2000` walks the **entire** catalogue in modification order. This avoids both the 1 M cap and the slow deep pages, since pages stay shallow. The earliest valid `gmtModified` is 10/14/2026 09:29:28, so SUNSKY bulk-touched the whole catalogue on that date.
- Categories: `category!getChildren.do?gmtModifiedStart=…`. 1,472 categories changed between 1 and 12 Dec; 0 changed on 12 Dec.
- Images: `product!getImageChangeList.do?gmtModifiedStart=…` (same algorithm). 414 changed in about 2 days.
- Price changes and stock changes are reflected through `gmtModified` on the product. There is no separate price or stock feed.

### Change volume (Estimate; corrected 13 Dec)

> 💡 **In plain words:** How many products change per day: roughly **47,000–71,000**. Sunsky updates them in **batches**, mostly overnight, not minute by minute. Some changes also show up late, so our program should always re-check the last 24 hours.

- Products whose latest change falls on server date 12/10: ≈47,052 (118,179 changed since 12/10 minus 71,127 since 12/11). On 12/11: 71,127. So roughly **47–71 k changed products per day**.
- **Changes arrive in batches, not continuously** (Confirmed, 13 Dec). Of the 71,127 products changed on 12/11:
  - ≈50 k are stamped 00:00–03:00;
  - ≈14.5 k are stamped 03:00–06:00;
  - none between 06:00 and 15:00;
  - the last is stamped 21:27:59.

  As of 19:05 UTC on 12 Dec, no product carried a 12/12 timestamp.
- That means ≈470 pages per day at 100 per page.
- At the safe rate (~1 request per 1.5 s plus ~3 s response), that is about **35–45 minutes of API time per day**. This applies if mirroring the full catalogue; a curated subset needs far less.

### Recommended synchronization strategy

> 💡 **In plain words:** Our suggested schedule: categories once a day, product changes about once an hour, photos once a day, and live shipping and price checks only when a customer is checking out.

| Data | Strategy | Frequency |
|---|---|---|
| Category tree | Full fetch (one call, 456 KB) or `gmtModifiedStart` delta | Daily |
| Products (curated categories) | Initial load per second-level category, then `gmtModifiedStart` cursor with `status=-1` (catches deletions and stock-outs). **Re-scan an overlap window of at least 24 h behind the cursor** and de-duplicate by `itemNo` + `gmtModified`, because late-arriving changes were observed (§28). Use `pageSize=100` only. | Hourly is enough, given batch publishing |
| Images | Download once per item and store in own storage/CDN. Refresh from `getImageChangeList` cursor. | Daily |
| Final price + shipping | `getPricesAndFreights` live at cart/checkout. Cache per item and country for a short time. | On demand |
| Orders | Callback hooks (ask SUNSKY to enable), plus a `getOrderList` poll as a fallback | Hourly poll |
| Hot items | `getHotItems` per target country | Daily or weekly |

---

## 13. Data Completeness Statistics

> 💡 **In plain words:** How complete the data is: for each type of information, the percentage of products that actually have it. Most things are 97–100% complete. **Stock quantity is 0%** (never given). Brand names are only 15.5%, because most items are unbranded. Based on a random sample of 3,699 products.

Base: 3,699 unique valid products from 60 random pages, spread over the whole result window and all 20 top-level categories. "Available" means present and non-empty.

| Field | Total records | Available | Missing | Completeness | Notes |
|---|---:|---:|---:|---:|---|
| Product ID (`id`) | 3,699 | 3,699 | 0 | 100% | |
| Product Name | 3,699 | 3,699 | 0 | 100% | |
| SKU (`itemNo`) | 3,699 | 3,699 | 0 | 100% | |
| Barcode | 3,699 | 3,699 | 0 | 100% | |
| Description | 3,699 | 3,682 | 17 | 99.5% | 28 (0.8%) are under 20 characters |
| Price | 3,699 | 3,699 | 0 | 100% | USD list price |
| Price tiers | 3,699 | 3,699 | 0 | 100% | |
| **Stock quantity** | 3,699 | **0** | 3,699 | **0%** | Not exposed; status and lead time only |
| Stock status / lead time | 3,699 | 3,699 | 0 | 100% | Ambiguous level-1 meaning (§11) |
| Category | 3,699 | 3,699 | 0 | 100% | All IDs exist in the tree |
| Main image | 3,699 | 3,698 | 1 | 99.97% | By image counts. 50/50 ZIPs downloaded OK. |
| Additional images | 3,699 | 3,686 | 13 | 99.6% | ≥2 images |
| Specifications (HTML) | 3,699 | 3,699 | 0 | 100% | |
| Specifications (structured `params`) | 3,699 | 109 | 3,590 | 2.9% | |
| Variants (`modelList`) | 3,699 | 2,790 | 909 | 75.4% | 909 are single products, which is not "missing" |
| Brand (`brandName`) | 3,699 | 574 | 3,125 | 15.5% | Mostly unbranded goods |
| Compatibility (`brands`) | 3,699 | 2,404 | 1,295 | 65.0% | |
| Video | 3,699 | 1,577 | 2,122 | 42.6% | |
| Unit weight | 3,699 | 3,604 | 95 | 97.4% | 95 are zero |
| Unit dimensions | 3,699 | 3,670 | 29 | 99.2% | |

Reliability: this is a random sample of 3,699 out of 2.17 M. Percentages carry roughly ±1.6 percentage points at 95% confidence. Slight bias is possible: 1,000 rows came from one page per top-level category, which over-represents small categories.

---

## 14. Total Data Volume and Storage Estimation

> 💡 **In plain words:** How big the whole catalogue would be if we copied all of it.

### 14.1 Actually downloaded during the audit (Confirmed)

> 💡 **In plain words:** What we actually downloaded during testing: about 108 MB from 1,234 requests.

| Measure | Value |
|---|---|
| API requests | 1,234 logged |
| Product records retrieved | 3,699 unique via search + 300 detail |
| Total bytes | 107.6 MB |
| JSON responses | 988 responses, 52 MB, mean 51 KB, largest 1.39 MB (one search page of 100) |
| Image ZIPs | 61 responses, 51.5 MB |

### 14.2 Accessible through pagination (Confirmed)

> 💡 **In plain words:** With the right method (splitting by category or by date), all products can be reached, despite the 1-million limit.

- About 1,000,000 rows per query.
- With partitioning (per category or time cursor): all 2,167,019 valid and 3,367,003 total.

### 14.3 Estimated full-catalogue size (Estimate)

> 💡 **In plain words:** If we copied **everything**: about 15 GB of product data, **1–2 TB (1,000–2,000 GB) of photos**, about 1–1.5 days to download the product data, and about 100 days for the photos. That's why we recommend picking only the products we want to sell.

| Item | Calculation | Estimate |
|---|---|---|
| Product JSON per item | mean 6.8 KB (search record) | measured |
| Valid catalogue JSON | 2,167,019 × 6.8 KB | **≈ 14.8 GB** |
| All statuses JSON | 3,367,003 × 6.8 KB | ≈ 23 GB |
| Database storage (valid, normalised, HTML kept, with indexes) | about 1–1.5× raw | **≈ 15–25 GB** |
| Requests for full valid load | 2,167,019 / 100 | ≈ 21,700 |
| Time for full load | 21,700 × (1.5 s throttle + ~3–4 s response) | **≈ 27–33 h** sequential |
| Image files | 2.17 M × 7.3 per ZIP; deduplicating shared group images ≈ 3.3 item + 0.4 group per item | ≈ 7.9–15.9 M files |
| Image storage | files × 132 KB | **≈ 1.0 – 2.1 TB** |
| Image download time | 2.17 M ZIPs × ~4 s | **≈ 100 days** sequential, and possibly limited by the image quota (§18) |
| Daily incremental (full mirror) | ~47 k changes/day ÷ 100 | ≈ 470 requests, ≈ 40 min/day |

### 14.4 Not measured

> 💡 **In plain words:** Things we could not measure safely, e.g. how many requests at the same time Sunsky allows.

- Concurrency limits.
- Image quota enforcement.
- Exact deleted-product volume per day over a longer window (only one ~36 h window was measured).
- Callback payload volume.

**Conclusion:** mirroring the whole catalogue is technically possible for product data, but impractical for images and of little value to a premium electronics storefront. **Import a curated subset**, for example selected second-level categories, or products with `leadTimeLevel ≥ 2`, video and ≥5 images. 10–50 k products would need ≈100–500 requests and 10–50 GB of images.

---

## 15. Sunsky Website Investigation

> 💡 **In plain words:** What Sunsky's public website (sunsky-online.com) shows, viewed like a normal visitor without logging in. It shows a few extra things the API doesn't, like reviews, "sold" counts and best-seller rankings. The website also blocks automated programs, so copying data from the website is not an option.

Inspected 12 Dec 2026 in Chrome, **logged out**, with delivery country India. No authentication, CAPTCHA or access control was bypassed.

**Search and category pages:**
- Keyword search accepts item numbers.
- Sort options: Default, Price, New Arrival, Best Selling, Reviews, Delivery time, Promotion, Video, Certificate.
- Filter panels: category, price ranges, lead time (0–1 days … 15+ days) and packaging type ("Retail Packing").

**Product page** (`/p/{itemNo}/{slug}.htm`, e.g. `/p/S-PIR-0264/…`). It shows:
- breadcrumb;
- an image gallery (6 images for `S-PIR-0264`, matching the 6 files in the API ZIP);
- a video thumbnail where present;
- name;
- price in the selected currency, with 7 quantity tiers (INR);
- "Same model in different colors" swatches;
- shipping cost to the selected country with the cheapest method, and "More Methods";
- description;
- specification table (package weight and size, carton quantity, carton size and weight, loading-container quantities);
- item number and brand;
- **sold count** ("2047 Sold");
- **reviews** (count, star distribution, review text with date and country);
- **Best Sellers Rank** in 3 category levels;
- the assigned **sales manager's** contact details;
- "Buy together, get extra discount" bundles (e.g. "EXTRA 2% OFF");
- Recommended & Trending, and Recently Viewed;
- Price Match / Feedback / Quotations / Customize Barcode links;
- Add to Cart / Buy Now / Shopify ERP / Large Purchase.

**Dynamically loaded content:** product images are served from `img.diylooks.com/upload/store/product_l/{itemNo}.jpg`. The price, gallery and spec data appeared to be server-rendered; no product-data XHR was observed.

**Automated access (Confirmed 13 Dec):** a plain HTTP fetch of a public product page (non-browser client, no cookies) received **HTTP 403 with a Cloudflare "Just a moment…" challenge**. The site is protected against automated clients, so scraping the website is not a viable or permitted data source. The API is the only programmatic channel. The challenge was not bypassed.

**Logged-in vs logged-out:**
- Logged-out prices match the API list `price`. Rs.663 equals $6.84 at the site's exchange rate.
- The account-specific discounted price was **not** visible logged out.
- Logged-in pages were not inspected.

**Wholesale Program page** (`/base/wholesale`):
- 7 account levels, based on purchase amount in the last 180 days.
- "API Access" is available from **VIP** (USD 2,000–4,999.99) and above.
- "Download Non-Watermark Product Images": Pre-VIP 200 · VIP 1,000 · Bronze 2,000 · Silver 3,000 products per month · Gold and Diamond unlimited.
- Other privileges: free samples, floor-price items, Excel price list and an Amazon data feed, also limited by level.

---

## 16. Website vs API Comparison

> 💡 **In plain words:** A side-by-side table: ✅ = available, ✗ = not available. Most product information is the same in both. **Only on the website:** reviews, sold count, best-seller rank, "buy together" deals and prices in other currencies. **Only in the API:** barcodes, your discounted price and structured "fits these phone models" data.

Representative products: `S-PIR-0264` (single item) and `EDA005876901A` (multi-colour rugged phone with video).

| Information | Website | API | Same data? |
|---|---|---|---|
| Product name | ✅ | ✅ `name` | Yes |
| Product ID / SKU | ✅ Item # | ✅ `itemNo`, `id` | Yes (`id` is API-only) |
| Barcode | ✗ (only "Customize Barcode") | ✅ `barcode` | API only |
| Description | ✅ | ✅ `description` | Yes |
| Product images | ✅ 6 | ✅ 6 in ZIP | Yes. The API gives files; the website gives URLs. |
| Additional images | ✅ | ✅ | Yes |
| Video | ✅ | ✅ `videoUrl` | Yes |
| Product price | ✅ in 160+ currencies | ✅ USD only | Same base price; the website converts |
| Quantity tiers | ✅ 7 | ✅ `priceList` 7 | Yes |
| Account discount price | ✗ (logged out) | ✅ via quote | API only |
| Stock status | Implicit (Buy button / lead time) | `status`, `leadTimeLevel` | Partially |
| Stock quantity | ✗ | ✗ | Neither |
| Specifications | ✅ table + loading container | ✅ `paramsTable` (same HTML) | Yes |
| Colour variants | ✅ swatches | ✅ `modelList`/`modelLabel` | Yes |
| Size variants | (none observed) | (single-dimension variants) | – |
| Shipping information | ✅ cost + methods for the selected country | ✅ `getPricesAndFreights` | Yes, consistent (YanWen to India ≈ Rs.304 ≈ $3.13) |
| Product category | ✅ breadcrumb | ✅ `categoryId` + tree | Yes |
| Compatible models | In title/spec text | ✅ `brands` structured | API richer |
| Carton / logistics data | ✅ | ✅ structured fields | Yes |
| **Reviews and ratings** | ✅ | ✗ | **Website only** |
| **Sold count** | ✅ | ✗ | **Website only** |
| **Best Sellers Rank** | ✅ | ✗ (`getHotItems` gives an unranked list of 1,000) | **Website only** |
| **Bundles ("buy together")** | ✅ | ✗ (`optionList` is "similar items" only) | **Website only** |
| Recommended / trending | ✅ | Partial (`getHotItems`) | Partial |
| Sorting and faceted filters | ✅ | ✗ (filters: category, brand, lead time, status, keyword only) | **Website only** |
| Multi-currency | ✅ | ✗ | **Website only** |
| Direct image URLs | ✅ (CDN) | ✗ | **Website only** |
| Sales manager contact | ✅ | ✗ | Website only (not needed) |

---

# 17. Missing Data, API Limitations & Unavailable Features

> 💡 **In plain words:** The full list of what the API **cannot** give us, and how serious each gap is for our shop. The letters (A–G) are categories explained just below. "High" impact items need a decision or an answer from Sunsky before launch.

**Classification key:**

- **A** = Available and successfully tested
- **B** = Available but partially tested
- **C** = Documented but inaccessible
- **D** = Available on website but not found in API
- **E** = Not documented / no endpoint
- **F** = Requires additional permissions
- **G** = Unknown, requires supplier confirmation

| # | Missing / limited capability | Class | Documented but inaccessible? | On website? | More permissions could solve? | Other official API? | Manual processing? | Integration impact |
|---|---|---|---|---|---|---|---|---|
| 1 | Stock quantity | E + G | No | No | Unknown | None known | Yes (ask SUNSKY or manage via lead time) | **High.** Cannot show "only N left" and cannot guarantee availability. |
| 2 | Meaning of `leadTimeLevel=1` on valid items | G | – | Partly (lead-time filter) | – | – | – | **High.** Affects 40% of products. |
| 3 | Reviews and ratings | D | No | Yes | Unknown | None known | Own review system | Medium |
| 4 | Sold count / best-seller rank | D | No | Yes | Unknown | `getHotItems` (unranked) | – | Low–Medium |
| 5 | Bundles / buy-together discounts | D | No | Yes | Unknown | None | – | Low |
| 6 | Sorting (price, newest, popularity) | D | No | Yes | – | – | Sort in own DB / search engine | Low (we index locally) |
| 7 | Faceted filters (price range, specs) | D | No | Yes | – | – | Parse `paramsTable` / names | Medium |
| 8 | Structured specifications for most products | E | No | HTML only | – | – | HTML parsing | Medium |
| 9 | Direct image URLs / CDN | D | No | Yes | Possibly (ask permission to hotlink) | – | Download ZIPs and self-host | Medium (storage and cost) |
| 10 | Non-INR / non-USD prices | D | No | Yes | – | – | Own FX conversion | Low |
| 11 | Account-specific prices in bulk | B | – | Logged-in only | Unknown | Only per-quote | Quote at checkout; ask for the discount rule | Medium (margin accuracy) |
| 12 | Order creation | B | – (exists, untested) | Yes | – | `createOrder.do` | Supervised test required | **High** for automated fulfilment |
| 13 | Order cancellation / modification | E | No | Probably via account / sales manager | Unknown | Callback for cancelled only | Manual via sales manager | High |
| 14 | Returns / RMA | E | No | After-sales terms page | Unknown | None | Manual | High |
| 15 | Refunds | E | No | – | Unknown | Bills show `cancelOrder` credits | Manual | High |
| 16 | Payment of orders | E (except balance) | No | Yes (website checkout) | – | `useBalanceOnly=true` pays from prepaid balance | Prepay the balance manually | High. Balance is currently 0. |
| 17 | Customer management | E | No | – | – | None (SUNSKY is B2B) | Own customer DB | None (expected) |
| 18 | Tracking events / status | A + B | – | Yes | – | `trackingNumber`, `queryUrl`, callbacks | Callbacks need SUNSKY setup | Low |
| 19 | Supplier / manufacturer info | E | No | No (only `brandName`) | – | – | – | Low |
| 20 | Promotions | A (partial) | – | Yes | – | `orgPrice`/`priceExpired`, `coupon!getList` | Coupon `target` lists are large | Low |
| 21 | Rate limits / quotas | G | Not documented | – | – | – | – | **High** for importer design |
| 22 | Image download quota via API | G + F | Website states per-tier caps | Yes | Higher VIP tier | – | – | **High** if the API is capped at 1,000 products/month |
| 23 | Deep pagination past ~1 M | E (limitation) | – | – | – | – | Partition queries | Medium (solvable) |
| 24 | Server timezone of timestamps | G | – | – | – | – | – | Medium (sync correctness) |
| 25 | Undocumented fields (`goodsType`, `packType`, `packInclude`, `leadTime`) | G | – | – | – | – | Ignore until documented | Low |
| 26 | Real-time change feed (changes are batch-published; some arrive late) | E + G | – | – | – | Callbacks cover orders only | Overlap re-scan | Medium (price and status freshness lags by up to a day) |

---

## 18. API Permissions and Access Restrictions

> 💡 **In plain words:** Rules about who may use the API. **Key risk:** Sunsky only gives API access to "VIP" customers, meaning you bought at least USD 2,000 in the last 180 days. Your account is just above that (about USD 2,553). If purchases drop, access could be switched off. There may also be a limit on how many product photo sets you can download per month (1,000 for VIP).

- **Current access:** every documented read endpoint returned data for this key. No endpoint returned a permission error. (Confirmed)
- **Account tier dependency:** SUNSKY's Wholesale Program states that API access requires VIP level (≥ USD 2,000 purchase amount or balance in the last 180 days). (Documented on website)
  - From the API's own order list, the account's paid / shipped / delivered orders total ≈ **USD 2,553**: 52 orders between 1 Sep and 10 Dec 2026. (Confirmed figures; tier assignment is an Estimate)
  - **Risk:** if rolling 180-day purchases fall below USD 2,000, API access may be withdrawn. (Unknown, ask SUNSKY)
- **Image quota:** the website lists non-watermark image downloads per month by tier. VIP = 1,000 products/month. In this audit, 61 image ZIPs downloaded without any refusal. **Whether the API counts toward this quota is Unknown.** If it does, a 10 k-product launch at VIP tier would take about 10 months of image allowance.
- **`withLogo` flag:** SUNSKY says products with `withLogo=true` "maybe need license to resell". 0 of 3,699 sampled products had it set, but the importer should exclude or flag them.
- **Write operations:** `createOrder.do` is reachable. An empty call returned a validation error and created nothing. Creating an unpaid order (`useBalanceOnly=false`) is the default behaviour, so **any test creates a real order record.** Agree a test procedure with SUNSKY (§27).

---

## 19. API Performance and Reliability

> 💡 **In plain words:** How fast and reliable the API is. Normal requests take about 0.3–4 seconds. Very deep pages can take up to 45 seconds. **If we send requests faster than about one per second, about a third fail** with a blank error. Sending one every 1.5 seconds gave zero failures. Our program must go slowly and retry failures.

**Environment:**
- Windows 11, India, residential broadband.
- Sequential single-thread client, 60 s / 120 s / 600 s timeouts.
- 1,234 requests between 22:19 and 23:07 IST on 12 Dec 2026.

| Endpoint | n | OK | p50 ms | mean ms | p95 ms | max ms | mean KB | max KB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `category!getChildren.do` | 10 | 7* | 1,014 | 1,062 | 2,219 | 2,219 | 111 | 456 |
| `product!search.do` | 645+ | see below | 833 | 1,861 | 6,257 | 44,589 | 73 | 1,390 |
| `product!detail.do` | 303 | 301* | 303 | 466 | 1,033 | 3,389 | 6 | 27 |
| `product!getImages.do` | 61 | 60* | 2,457 | 2,709 | 4,723 | 8,112 | 824 | 2,752 |
| `product!getImageChangeList.do` | 2 | 2 | 1,809 | 1,809 | 1,988 | 1,988 | 4 | 6 |
| `order!getPricesAndFreights.do` | 16 | 13* | 526 | 593 | 1,747 | 1,747 | 1 | 1 |
| `order!getOrderList.do` | 3 | 3 | 332 | 487 | 853 | 853 | 14 | 36 |
| `order!getOrderDetails.do` | 2 | 1* | 576 | 576 | 896 | 896 | 2 | 5 |
| `order!getCountries.do` | 1 | 1 | 983 | – | – | – | 32 | 32 |
| `order!getBalance.do` | 2 | 2 | 598 | – | – | – | 0 | 0 |
| `order!getBillList.do` | 1 | 1 | 283 | – | – | – | 1 | 1 |
| `stats!getHotItems.do` | 3 | 3 | 545 | – | – | – | 16 | 24 |
| `coupon!getList.do` | 1 | 1 | 578 | – | – | – | 128 | 128 |

\* The failures are the intentional invalid-input tests.

**Search latency by query type:**

| Query type | p50 latency |
|---|---|
| count (`pageSize=1`) | 0.77 s |
| `pageSize=100`, page < 1,000 | 4.2 s |
| page 1,000–9,999 | 15.8 s |
| clamped pages | 0.9 s |
| default call with no params | 32.5 s |

**Throttling (Confirmed behaviour; the limit itself is Unknown):**

| Phase | Gap between calls | Error rate | Error form |
|---|---|---|---|
| Sequential calls (first ~200 at ≥0.6 s gap) | ~0.6–1 s | 0% | – |
| Continuing at ~0.6–1 s after ~10 min | ~0.6–1 s | **171 / 489 (35%)** | HTTP 200, `result: error`, **empty `messages`**, fast (~0.3 s) |
| Retry of the same 171 queries | 1.5 s | **0 / 171 (0%)** | – |

There was no HTTP 429, no `Retry-After` header and no explanatory message. **The client must treat an empty-message error as "retry with backoff".** The same empty-message error is also returned for invalid parameters (e.g. `pageSize=0`, bad dates), so validate inputs locally to tell the two apart.

**Other reliability notes:**

- No transport errors or timeouts occurred (0 of 1,234).
- Error responses are inconsistent:
  - mostly HTTP 200 with the `messages` envelope, in English codes or in Chinese text;
  - `getOrderDetails` and `getImages` return HTTP 404 with an empty body.
- There is no API versioning. Response fields change without notice; undocumented fields are present today.
- Responses are labelled `text/html` and contain `\r\n\t` whitespace. Use a tolerant JSON parser.

---

## 20. E-Commerce Integration Feasibility

> 💡 **In plain words:** For each shop feature, can Sunsky's API support it? **High** = easy, **Medium** = possible with extra work, **Low / Manual** = must be done by hand or with another system. Product import, prices, shipping costs and tracking are fine. Stock, cancellations, returns and refunds are weak or manual.

| Functionality | API support | Feasibility | What is available / what is additionally needed |
|---|---|---|---|
| Import products | ✅ `search.do` (full records) | **High** | Partition by category or use the time cursor. Normalise HTML, variants and names. Curate the subset. |
| Import categories | ✅ `getChildren.do` | **High** | Map 3,416 SUNSKY categories to our own smaller taxonomy (`docs/chat6.md` advises not copying it blindly). |
| Import product images | ✅ `getImages.do` | **Medium** | Download, unzip, dedupe group images, upload to our CDN. Image quota is unconfirmed. TB-scale if not curated. |
| Import descriptions | ✅ | **High** | Sanitise HTML (`<br>` lists). Optionally rewrite for brand voice and SEO; descriptions are supplier-generic. |
| Import specifications | ✅ HTML / ⚠️ structured rarely | **Medium** | Parse `paramsTable` HTML into key/values for filters. |
| Import variants | ✅ `modelList`, `groupItemNo` | **High** | Group by `groupItemNo`. Normalise `modelLabel`. |
| Synchronise prices | ✅ via `gmtModified` cursor | **High** | Store USD cost. Apply our margin and FX. Confirm the account discount rule or quote at checkout. |
| Synchronise inventory | ⚠️ status and lead time only | **Low–Medium** | No quantities. Use status 1/3/2 and lead time. Clarify level 1. Optionally re-check by quote before payment. |
| Search products | ⚠️ keyword undocumented | **High (locally)** | Search our own index (e.g. Meilisearch). Do not proxy SUNSKY search to shoppers. |
| Filter products | ⚠️ category, brand, lead time only | **High (locally)** | Build facets from our own normalised data. |
| Product detail pages | ✅ | **High** | Serve from our DB. Never call SUNSKY on page view. |
| Shipping calculation | ✅ `getPricesAndFreights` | **High** | Call at cart/checkout per destination. Cache briefly. Decide which SUNSKY methods to offer and our markup. EU-warehouse items may only allow pickup. |
| Create supplier orders | ⚠️ `createOrder.do` (untested) | **Medium** | Needs a supervised test, a payment model (prepaid balance plus `useBalanceOnly`), dropship mode (`deliveryAddress.shipment=drop`) and address validation (field length limits). |
| Track supplier orders | ✅ `getOrderDetails`, `trackingNumber`, `queryUrl`, callbacks | **High** | Ask SUNSKY to register our callback URL. Build a polling fallback. |
| Handle cancellations | ⚠️ callback for cancellations only | **Low** | No cancel API. Manual via sales manager. |
| Handle returns | ❌ | **Manual** | Our own RMA process plus SUNSKY after-sales terms. |
| Handle refunds | ❌ (bill history shows `cancelOrder` credits) | **Manual** | Our own payment gateway refunds customers. Reconcile SUNSKY credits via `getBillList`. |
| Customer management | ❌ (not applicable) | **Ours** | Customer accounts live in our platform. |

### Data placement

> 💡 **In plain words:** Which information we should keep in our own database, which we should fetch live from Sunsky, and which jobs need a person to do by hand.

| Category | Items |
|---|---|
| **Store in our database** | Products (all fields), variant groups, category mapping, images (our CDN), compatibility, HS codes, logistics data, our selling price, sync cursors, SUNSKY order references |
| **Fetch dynamically** | Final account price + shipping options (`getPricesAndFreights`) at checkout; order status when not delivered by callback |
| **Synchronise periodically** | Product changes (15–60 min), categories (daily), image changes (daily), hot items (daily/weekly), coupons (daily), balance and bills (daily, for finance) |
| **Backend-only operations** | All SUNSKY calls (secret signing), image ingestion, order placement, callback receiver, rate limiting and retry queue |
| **Requires supplier confirmation** | Rate limit, image quota, `leadTimeLevel=1` meaning, timezone, order test procedure, VIP continuity, hotlinking permission, branded or `withLogo` items, cancellation and return policy |
| **Manual intervention** | Cancellations, returns, refunds, balance top-ups, orders failing validation, items going out of stock after a customer has paid |

---

## 21. Recommended Database Structure

> 💡 **In plain words:** A suggested design for how to store Sunsky data in our own database, as a list of tables. Each line is one table and the words in brackets are its columns. This is a plan only; nothing was built.

This is a design proposal only; nothing has been implemented.

```text
supplier_category      (id PK = sunsky id, parent_id, level, code, name, short_name, hs_code, status, gmt_modified, synced_at)
category_map           (sunsky_category_id FK, store_category_id FK)          -- our curated taxonomy
store_category         (id, parent_id, slug, name, ...)

product_group          (group_item_no PK, model_label, base_img_count, ...)
product                (id PK = sunsky id, item_no UNIQUE, group_item_no FK, category_id FK,
                        name, model_value, description_html, params_table_html, barcode, brand_name,
                        price_usd, org_price_usd, price_expired_at, clearance, moq,
                        status, lead_time_level, lead_time_text, warehouse, contains_battery, oem, with_logo,
                        unit_weight_kg, unit_l_mm, unit_w_mm, unit_h_mm,
                        pack_qty, pack_weight_kg, pack_l_mm, pack_w_mm, pack_h_mm,
                        video_url, gift_item_no, gmt_listed, gmt_modified, raw_json JSONB, synced_at)
product_price_tier     (product_id FK, min_qty, price_usd)
product_param          (product_id FK, name, value)                           -- from params + parsed paramsTable
product_compatibility  (product_id FK, brand, model)
product_related        (product_id FK, related_item_no, label, display)       -- optionList
product_image          (id, product_id FK NULL, group_item_no NULL, position, source_file, cdn_url, width, sha256)
store_listing          (product_id FK, selling_price, currency, visible, curated_at)  -- our merchandising layer

sync_cursor            (stream PK ['products','categories','images'], last_gmt_modified, page, updated_at)
sync_run_log           (id, stream, started_at, finished_at, requests, errors, items_changed)

supplier_order         (sunsky_number PK, our_order_id FK, site_number, status, amount, shipping_cost, tax_amount,
                        total_amount, shipping_way_id, shipping_way_name, tracking_number, tracking_query_url,
                        gmt_created, gmt_paid, gmt_shipped, raw_json, updated_at)
supplier_order_line    (sunsky_number FK, item_no, qty, price, amount, remark, scaned, delay_ship)
supplier_callback_log  (id, event, sunsky_number, payload JSONB, received_at, processed_at)
shipping_quote_cache   (item_no, qty, country_id, state, payload JSONB, fetched_at)
```

---

## 22. Recommended Integration Architecture

> 💡 **In plain words:** A diagram of how the pieces should connect. **Main idea:** only our backend server talks to Sunsky, and it keeps the secret safe. Our website reads from our own database, never directly from Sunsky. That keeps the website fast and protects the secret.

```text
              ┌──────────────────────── Spring Boot backend (only component holding SUNSKY secret) ───────────────────────┐
SUNSKY API ◄──┤ SunskyClient: signing, 1 req/1.5s token bucket, retry/backoff on empty-message error, repeated-page guard  │
              │   ├─ CategorySyncJob (daily)          ├─ ProductSyncJob (cursor, status=-1, every 15–60 min)               │
              │   ├─ ImageSyncJob (changelist, daily) ├─ QuoteService (checkout, short cache)                              │
              │   ├─ OrderService (createOrder after payment; manual approval initially)                                    │
              │   └─ CallbackController (/webhooks/sunsky)  + OrderPollJob (hourly fallback)                                  │
              └───────────────┬──────────────────────────────────────────────┬────────────────────────────────────────────┘
                              ▼                                              ▼
                        PostgreSQL (catalogue, cursors, orders)        Object storage + CDN (images)
                              ▼
                        Search index (Meilisearch)  ──►  Next.js storefront (never calls SUNSKY directly)
```

**Key rules:**

- The frontend never calls SUNSKY.
- Page views never trigger SUNSKY calls.
- One global rate limiter.
- Every sync is resumable from `sync_cursor`.
- Detect clamped (repeated) pages.
- Store `raw_json` so newly discovered fields can be back-filled without re-downloading.

---

## 23. Required Additional APIs and Credentials

> 💡 **In plain words:** Other things we need besides the Sunsky API: Sunsky to set up order notifications, a payment gateway (e.g. Razorpay) for customers, currency-conversion rates, and our own review system.

| Need | Source |
|---|---|
| SUNSKY callback registration (shipped / cancelled / tracking) | SUNSKY sales manager. Provide our HTTPS webhook URL. |
| Written rate limit and concurrency allowance | SUNSKY |
| Image download quota for the API, and permission to host images on our CDN | SUNSKY |
| Secret rotation (the current secret was shared in chat) | SUNSKY / client |
| Prepaid balance or payment arrangement for API orders | Client + SUNSKY |
| FX rates (USD → INR, etc.) | Third-party FX API or fixed business rate |
| Payment gateway for shoppers (e.g. Razorpay/Stripe) | Our platform |
| Address validation / pincode serviceability (India) | Optional third party |
| Reviews | Our own system (SUNSKY reviews are not available via API) |

---

## 24. Unresolved Questions for Sunsky Support

> 💡 **In plain words:** **A ready-made list of questions to send to your Sunsky sales manager.** Their answers decide how we build the stock, image, order and sync parts. You can copy this list into an email.

1. **Rate limits:** what is the allowed request rate and concurrency per key? Is the empty-message error the throttling response?
2. **Stock:** is there any way to get stock quantities? What does `leadTimeLevel=1` with no `leadTime` text mean for a `status=1` product: orderable or not?
3. **Image quota:** do `product!getImages.do` downloads count against the monthly "non-watermark image" allowance (VIP = 1,000 products/month)? What is the allowance for API use? May we hotlink `img.diylooks.com` URLs instead?
4. **VIP continuity:** is API access revoked if the 180-day purchase amount falls below USD 2,000? Is there a grace period?
5. **Pricing:** how is the account-specific discount calculated (VIP tier percentage)? Can it be obtained in bulk rather than per quote?
6. **Timezone:** which timezone are `gmtModified`, `gmtCreated` and similar timestamps in?
7. **Pagination cap:** please confirm the ~1,000,000-result window and the recommended full-sync method.
8. **Order testing:** what is the approved way to test `createOrder.do`? Is there a sandbox, or can a test order be cancelled without charge?
9. **Order lifecycle:** how do we cancel or modify an order, request returns, and receive refunds or credits? Is there an API or only the sales manager?
10. **Dropshipping:** with `shipment=drop`, are invoices and price tags excluded from the parcel? Can our brand be used on the packing slip ("Customize Shipping Invoice")?
11. **Callbacks:** please register our webhook URL. Is there a signature or verification on callback payloads?
12. **Undocumented fields:** what do `goodsType`, `packType`, `packInclude` and `leadTime` mean? Is `keyword` an officially supported search parameter?
13. **Branded / licensed goods:** which products need a resale licence (`withLogo`, branded accessories)? Are there restrictions for selling in India?
14. **India shipping:** duties and taxes (`taxAmount`), and which shipping ways are DDP versus DDU for India.
15. **Update schedule:** when are product changes published (they appear in batches, mostly 00:00–03:00 server time)? Can a change be published with a `gmtModified` earlier than changes already visible? How far back should a cursor sync re-scan?
16. **Category counts:** why does the sum of valid products across the 20 top-level categories exceed the global valid total by 988? Can a product belong to more than one category?

---

## 25. Complete Testing Log

> 💡 **In plain words:** A record of every test we ran: when, how many requests, and what happened. It's here as proof of the findings. You don't need to read it closely.

The full machine-readable log is `testlog.jsonl`: 1,234 lines. Each line has timestamp, endpoint, parameters (no key or signature), HTTP status, content type, bytes, milliseconds, result and messages. It was produced in the audit working directory (a temporary scratch folder outside the repository). Raw responses were saved alongside it. Neither was copied into the repository, because the order and bill data contain personal and financial information.

**Phase summary (all 12 Dec 2026, IST):**

| Time | Phase | Requests | Notes |
|---|---|---:|---|
| ~21:50–22:05 | Exploratory pass (before the documentation was located; not in `testlog.jsonl`) | ~60 | See the disclosure below |
| 22:19 | Logged client smoke test (`getBalance`) | 1 | success |
| 22:20–22:24 | Endpoint suite (§6): auth, category, search, detail, image changelist, countries, quotes, orders, balance, bills, hot items, coupons | 51 | 41 success, 10 expected errors |
| 22:24–22:26 | Order detail (real), keyword relevance, pagination consistency, sort probe | 9 | – |
| 22:25–22:39 | Category counts: 20 top × 3 statuses + 489 L2 | 549 | 171 throttled errors |
| 22:39–22:52 | Random sampling: 40 global pages, 20 category pages | 60 | 23 global pages returned the clamped page |
| 22:52–22:55 | 300 product details | 300 | 300 success |
| 22:55–22:58 | 61 image downloads, 11 quotes | 72 | all as expected |
| 23:00–23:07 | Watermark baseline, pagination-cap probes, L2 recount at 1.5 s, incremental-sync probes, full-walk probe | ~190 | 0 throttle errors at 1.5 s |

**Exploratory pass disclosure:**
- About 60 calls were made using guessed method names (e.g. `order!getPricing.do`, `product!getStock.do`). Unknown method names return `result: error` with empty messages. Unknown action names (e.g. `countries!…`, `logistics!…`) return HTTP 500 with a server stack page.
- One call to `order!createOrder.do` was made **with no parameters**. It returned `SHIPPINGWAY_ID_SHOULD_NOT_BE_NULL` and **created no order**.
- Verified afterwards: the order list still shows 55 orders, the newest created 10 Dec 2026, before testing began.

**Representative request and response (redacted):**

```http
POST /openapi/order!getPricesAndFreights.do HTTP/1.1
Host: open.sunsky-online.com
Content-Type: application/x-www-form-urlencoded

countryId=197&items.1.itemNo=S-PIR-0264&items.1.qty=1&key=<KEY>&signature=<MD5>
```
```json
{"result":"success","data":{
  "freightList":[
    {"id":278,"name":"YanWen Express","shippingCost":"3.13","transitTime":"10 - 15",
     "website":"https://www.yw56.com.cn/en/","queryUrl":"https://www.17track.net/en#nums=","logo":"https://img.myipadbox.com/…png"},
    {"id":1,"name":"DHL Express","shippingCost":"27.99","transitTime":"3 - 6", "…":"…"},
    {"id":0,"name":"Pick up","shippingCost":"0"}],
  "priceList":[{"itemNo":"S-PIR-0264","productId":715265,"qty":1,"price":"6.43","amount":"6.43","orgPrice":"6.84","orgAmount":"6.84"}]}}
```

```json
// product!search.do  (pageSize=1) — abridged
{"result":"success","data":{"total":2167019,"pageCount":2167019,"result":[{
  "id":715265,"itemNo":"S-PIR-0264","groupItemNo":"S-PIR-0264","categoryId":108016,
  "name":"Mini Interview Recorder / USB Flash Drive , Built in 4GB Memory(Black)",
  "price":"6.8400","priceList":[{"key":1,"value":"6.84"},{"key":2,"value":"6.77"},{"key":10,"value":"6.70"},"…"],
  "moq":1,"status":1,"leadTimeLevel":1,"warehouse":"CN","barcode":"69225972…","brandName":"",
  "picCount":5,"baseImgCount":0,"unitWeight":"0.122","unitLength":135,"unitWidth":105,"unitHeight":20,
  "packQty":60,"packWeight":"3.100","packLength":300,"packWidth":200,"packHeight":200,
  "containsBattery":false,"oem":false,"withLogo":false,"clearance":false,
  "description":"1. Easy to use and carry <br>2. …","paramsTable":"<div class=\"params_begin\">Specification:</div>…",
  "gmtListed":"12/05/2012 11:30:26","gmtModified":"10/14/2026 09:29:28"}]}}
```

```json
// Error envelopes observed
{"result":"error","messages":["NO_PERMISSION_DUE_TO_SIGNATURE"]}
{"result":"error","messages":["LESS_THAN_MOQ: items.1, Item #: EDA007596802F, MOQ: 500"]}
{"result":"error","messages":[]}                       // throttling OR invalid parameter
// order!getOrderDetails.do with unknown number → HTTP 404, empty body
```

Order, bill and address data were inspected only for structure. Names, phone numbers, addresses, VAT numbers and order numbers are deliberately omitted from this report.

---

## 26. Final Findings and Recommendations

> 💡 **In plain words:** The conclusions and what we advise doing. In short: use Sunsky as a product source, sell a **selected set of products** (not all 2 million), build the connection carefully and slowly, and keep ordering semi-manual until Sunsky answers our questions. 🟢 = ready, 🟡 = needs a small confirmation, 🔴 = not ready.

**Findings:**

1. The API is functional, broad and well suited as a **catalogue source**. Product data quality is high for identifiers, prices, images, logistics and variants.
2. The catalogue is huge (2.17 M valid) and **accessory-heavy**. A premium electronics store should curate, not mirror.
3. **Inventory is the weakest area.** There are no quantities, and the status and lead-time semantics are ambiguous.
4. **Operational constraints are undocumented:** throttling at about 1 request per second, a silent 1 M-result pagination cap, possible image quotas, and VIP-tier-dependent access.
5. **The order lifecycle is only partly automatable.** Create (untested), read and track are available. Cancel, return, refund and payment are manual or balance-based.

**Recommendations:**

1. Proceed with **catalogue integration** (categories, curated products, images, price and status sync, shipping quotes) using the architecture in §22.
2. Start with a curated set of roughly 2,000–20,000 products from relevant second-level categories. Filter to `status=1`, `leadTimeLevel ≥ 2`, `withLogo=false`, ≥4 images, and CN warehouse for India delivery.
3. Build the client defensively:
   - throttle at 1 request per 1.5 s or slower;
   - retry with backoff on empty-message errors;
   - detect repeated pages;
   - never use unfiltered deep pagination;
   - parse `text/html` bodies as JSON;
   - store `raw_json`.
4. Treat SUNSKY's search price as **cost reference only**. Confirm the final cost via `getPricesAndFreights`, or obtain the discount rule.
5. Show lead-time-based availability messages, not stock counts. Re-check items by quote before placing supplier orders.
6. Keep fulfilment **manual or semi-automatic** (staff approves the `createOrder` call) until SUNSKY answers §24 Q8–Q11 and a supervised test order succeeds.
7. Rotate the API secret and store it only as a backend secret.

**Readiness:** 🟢 catalogue import and sync · 🟡 shipping quotes and pricing (needs discount confirmation) · 🟡 order tracking (needs callback registration) · 🔴 automated ordering, inventory guarantees, returns and refunds.

---

## 27. Next Steps Before Integration

> 💡 **In plain words:** A to-do checklist before building starts. Tick the boxes as each item is done.

- [ ] Send the §24 questions to the SUNSKY sales manager. Get written answers on rate limits, image quota, the `leadTimeLevel=1` meaning, timezone and VIP continuity.
- [ ] Ask SUNSKY to rotate the API secret. Store the new one as `SUNSKY_API_KEY` / `SUNSKY_API_SECRET` backend secrets.
- [ ] Decide the curated catalogue scope with the client (target categories, price bands, product count).
- [ ] Map SUNSKY second-level and third-level categories to the Luxtronics taxonomy (`docs/chat6.md` guidance).
- [ ] Agree a supervised `createOrder` test with SUNSKY: one low-value item, `useBalanceOnly=false` (creates an unpaid order), immediate cancellation through the sales manager. Record the request and response.
- [ ] Register the callback webhook URL once the backend has a public HTTPS endpoint.
- [ ] Decide the payment model for supplier orders (prepaid balance top-ups versus paying unpaid orders on the website).
- [ ] Choose image hosting (object storage + CDN). Budget storage for the curated set: about 1 MB per product.
- [ ] Define pricing rules: USD cost → INR selling price (FX source, margin, shipping inclusion, GST).
- [ ] Draft customer-facing policies for lead times, returns and refunds that match SUNSKY's after-sales terms.
- [ ] Then begin implementation in the order: SunskyClient → CategorySync → ProductSync (curated) → ImageSync → QuoteService → Order flows.

---

## 28. Verification Pass (13 December 2026)

> 💡 **In plain words:** A second, smaller round of tests the next night to double-check the first one. Most numbers were confirmed exactly. A few earlier statements were corrected, mainly that Sunsky updates products in overnight batches rather than continuously.

A short read-only re-check, run about 1.5 hours after the main audit, to confirm its headline claims and close gaps it marked as Unknown.

| | |
|---|---|
| **Time** | 13 Dec 2026, 00:32:21 – 00:37:23 IST (12 Dec 19:02 – 19:07 UTC) |
| **Requests** | 57, all HTTP 200. 56 success, plus 1 intentional wrong-secret test. 0 empty-message (throttle) errors. |
| **Rate** | One request every ≥2 s, sequential. `createOrder.do` blocked in the client. |
| **Latency** | p50 1.15 s · p95 4.1 s · max 24.1 s (a `pageSize=100` search). 4.7 MB downloaded. |
| **Credentials** | Same key as the main audit, read from a git-ignored scratch file outside the repository. A repository and git-history search found no copy of the secret. |

### 28.1 Re-confirmed (unchanged)

> 💡 **In plain words:** Things that were checked again and were exactly the same. It also confirms that **no order was accidentally created** during testing.

| Claim | Main audit | Re-check |
|---|---:|---:|
| Auth: valid / wrong secret | success / `NO_PERMISSION_DUE_TO_SIGNATURE` | same |
| All statuses / valid / deleted / out of stock / hidden | 3,367,003 / 2,167,019 / 288,603 / 911,381 / 0 | **identical** |
| Categories | 3,416 | 3,416 |
| Orders on the account | 55, newest created 10 Dec | 55, newest `gmtCreated` 2026-12-10 00:43:57. **The audit created no order.** |
| Pagination cap (`pageSize=100`, pages 10,000 and 10,001 identical) | yes | yes, 100 identical items |
| Hot items, India | 1,000 itemNos | identical list in identical order |

### 28.2 New or corrected findings

> 💡 **In plain words:** What the second round found that was new or different from the first round.

1. **Lead time across the whole catalogue (Confirmed).** The full-catalogue counts in §11 replace the sample estimate. 40.6% of valid products are `leadTimeLevel=1`.
2. **Batch publishing (Confirmed).** Products changed since a given time on 12/11 (server time):
   - since 03:00: 20,793
   - since 06:00, 09:00, 12:00 and 15:00: 6,290 each
   - since 18:00: 5,966
   - since 21:00: 293
   - since 23:00: 0

   The newest product change was 12/11 21:27:59, the newest category change 12/11 21:37:47, and the newest image change 12/12 08:46:42.
3. **Late-arriving changes (Confirmed, small).** Products changed since 12/11 00:00 rose from 71,122 to 71,127 between the two runs (valid +2, out of stock +4, deleted 0), although the newest timestamp did not move. Some changes become visible with a `gmtModified` that a cursor would already have passed. Hence the overlap re-scan in §12.
4. **Ordering re-verified (Confirmed).**
   - With `gmtModifiedStart` and `pageSize=100`, every page tested was in ascending `gmtModified` order: pages 1, 356 and 712 of the 12/11 window, and all 3 pages of the 21:00 window (293 rows, 293 unique, no duplicates or gaps).
   - **Anomaly:** `pageSize=1, page=71127` (the last row) returned an item stamped 02:56:53 instead of the newest. Deep pages with `pageSize=1` are unreliable. Use `pageSize=1` only to read `total`.
5. **Server timezone (narrowed, still Unknown).** An image change stamped 12/12 08:46:42 was visible at 12/12 19:05 UTC, which rules out zones more than ~10 h behind UTC. Probes of "now minus 30 min" in UTC−5, UTC and UTC+8 all returned 0 product changes, because publishing is batched. Batching makes "newest timestamp versus now" unusable for pinning the zone.
6. **Website automation (Confirmed).** Non-browser fetches of product pages get a Cloudflare challenge (HTTP 403). The browser extension was not available for this pass, so no logged-out page was re-inspected visually. The website comparison in §15–16 rests on the main audit.
7. **The "30 products per minute" drift explanation in §8.1 is withdrawn** (see the correction there).

### 28.3 Still open

> 💡 **In plain words:** Questions that still need an answer from Sunsky.

The re-check did not change these. They need SUNSKY's answers (§24):
- rate limit;
- image quota;
- `leadTimeLevel=1` meaning;
- timezone;
- the 988-product category-count difference;
- update schedule;
- order testing.

Working files for this pass (`testlog_day2.jsonl`, `verify_out*.json`) were kept in a temporary scratch folder outside the repository.
