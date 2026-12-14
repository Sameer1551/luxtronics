"""Part 2 v4 patch 13: re-audit of sections 10, 14 and 17 (findings RA-01..RA-22, see 09_REAUDIT_10_14_17.md)."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)
IND = ' ' * 52

# ---------------------------------------------------------------- sessions (RA-01) and gateway state (RA-02)
d.rep("Until then the rate-limit state lives in PostgreSQL and sessions are signed cookies.",
      "Until then the rate-limit state lives in PostgreSQL and sessions are server-side rows in PostgreSQL (Spring Session JDBC), so a session can be revoked.")
d.rep("| D-31 | HttpOnly session cookies (Spring Session on Valkey). No tokens in `localStorage`.",
      "| D-31 | HttpOnly session cookies backed by Spring Session: the JDBC (PostgreSQL) store at the Lean and Launch tiers, Valkey at the Scale tier (D-06). No tokens in `localStorage`.")
d.rep("a single-AZ PostgreSQL, no Valkey (rate-limit state and cache live in PostgreSQL)",
      "a single-AZ PostgreSQL, no Valkey (rate-limit state, sessions and cache live in PostgreSQL)")
d.rep("  - Spring Session stored in Valkey (D-31).",
      "  - Spring Session, stored in PostgreSQL (JDBC) at the Lean and Launch tiers and in Valkey at the Scale tier (D-31, D-06). Server-side storage is what lets us revoke a session and enforce the idle timeout.")
d.rep("| Cache and sessions | None (database rate-limit state, signed cookies) |",
      "| Cache and sessions | None (database rate-limit state, Spring Session JDBC) |")
d.rep("Bucket4j on Valkey.<br>- The adaptive interval",
      "Bucket4j, with its state in PostgreSQL at the Lean tier and in Valkey at the Scale tier (D-06).<br>- The adaptive interval")

# ---------------------------------------------------------------- section 10
d.rep("- **Primary keys.** `bigint generated always as identity`.",
      "- **Primary keys.** `bigint generated always as identity`, except the supplier mirror, which uses the supplier's `itemNo`.")
d.rep("`event_publication` (Spring Modulith), `jobrunr_*`, `shedlock` and `flyway_schema_history`.",
      "`event_publication` (Spring Modulith), `jobrunr_*`, `shedlock`, `flyway_schema_history` and, at the Lean and Launch tiers, `spring_session` and `spring_session_attributes` (Spring Session JDBC).")
d.rep("| supplier | `product_category` | A SKU in more than one Sunsky category (F32) | about 2.2M |",
      "| supplier | `product_category` | A SKU in more than one Sunsky category (F32). Its size depends on T-07: about 2.2M if it holds every valid SKU's links, a few thousand if it holds only the extra links | [Open] |")
d.rep("| supplier | `sync_cursor` | Delta, overlap and backfill partition cursors | about 1k |",
      "| supplier | `sync_cursor` | Delta, overlap and backfill partition cursors | about 1k |\n"
      "| supplier | `gateway_bucket` | Token-bucket and lane state for `SunskyGateway` at the Lean tier (moves to Valkey at Scale, D-06) | Under 10 |")
d.rep("| pricing | `fx_rate`, `duty_rate`, `cost_profile`, `margin_profile`, `discount_estimate` | Pricing inputs | Small |",
      "| pricing | `fx_rate`, `duty_rate`, `freight_rate`, `cost_profile`, `margin_profile`, `discount_estimate` | Pricing inputs. `freight_rate` holds freight by weight band and method, from the J8 quotes and spike T-10 (§12.1) | Small |")
d.rep("| media | `asset` | One per unique image (SHA-256), with its R2 key, size and format | about 8–12M |",
      "| media | `asset` | One per unique image (SHA-256), with its R2 key, size and format | about 8–12M at the full catalogue; Stage A is a small fraction |")
d.rep("| media | `product_asset` | Product or variant ↔ asset, role, position, alt text | about 10–14M |",
      "| media | `product_asset` | Product or variant ↔ asset, role, position, alt text | about 10–14M at the full catalogue |")
d.rep("  status             smallint    not null,          -- 1 valid · 2 deleted · 3 out of stock",
      "  status             smallint    not null,          -- 1 valid · 2 deleted · 3 out of stock. Any other value is\n"
      + IND + "-- quarantined (§A2), so this table has no CHECK on it.")
d.rep("  org_price_usd      numeric(12,4),",
      "  org_price_usd      numeric(12,4),                 -- Sunsky's `orgPrice` field, NOT our account price (F20, §12.6)")
d.rep("-- BLOCKED_COMPLIANCE | SUPPRESSED | RETIRED",
      "-- BLOCKED_COMPLIANCE | SUPPRESSED | RETIRED\n"
      + IND + "-- This is the rules decision. `product.lifecycle_state` (§7.6) follows it:\n"
      + IND + "-- PUBLISHED, SUPPRESSED and RETIRED map one to one; EXCLUDED and\n"
      + IND + "-- BLOCKED_COMPLIANCE stay DISCOVERED; PENDING_REVIEW is READY.")
d.rep("| Consent records | Life of the consent plus 3 years | Evidence of consent |",
      "| Consent records | Life of the consent plus 3 years [Open: the lawyer confirms the period] | Evidence of consent |")

# ---------------------------------------------------------------- quality threshold (RA-13)
d.rep("6. **Quality score.** Must be at or above the stage threshold (§7.3).",
      "6. **Quality score.** Must be at or above the stage threshold (§7.3). The launch default is **60**, the same as the index threshold (§17.1) [Assumption]; the pilot report sets the final values for each stage.")
d.rep("| `PUBLISHED` | Live | Visible, buyable | Indexable if the quality score is at or above the index threshold |",
      "| `PUBLISHED` | Live | Visible, buyable | Indexable if the quality score is at or above the index threshold (60 by default, §17.1) |")

# ---------------------------------------------------------------- section 14
d.rep("Facets use query parameters, which are `noindex,follow` with a canonical to the clean URL |",
      "Single-facet URLs are `noindex,follow` with a self-canonical. Multi-select, sort and price-range parameters are blocked in `robots.txt`. One signal per URL (§17.1) |")
d.rep("| Product | `/p/{slug}-{id}` | Yes, if quality is at or above the index threshold |",
      "| Product | `/p/{slug}-{id}` | Yes, if quality is at or above the index threshold (60 by default, §17.1) |")
d.rep("| Search | `/search?q=` | `noindex,follow` | |",
      "| Search | `/search?q=` | No. Blocked in `robots.txt` (§17.1) | |")
d.rep('delivery badge ("Fast delivery" or "Imported · 10–18 days")',
      'delivery badge ("Fast delivery" or "Imported · 12–27 days", where the range always comes from the ETA engine, §13.3, never typed by hand)')
d.rep("| Return updates | ✓ | — | ✓ |",
      "| Return updates | ✓ | — | ✓ |\n"
      "| Import running late (outside the range we stated) | ✓ | — | ✓ |\n"
      "| Grievance received (acknowledged within 48 h, §21 row 9) | ✓ | — | ✓ |")
d.rep("ember `#E0533C` for warnings,",
      "ember `#E0533C` for warning icons and large text (it is only 3.6:1 on the page colour, so warning **text** uses the darker `#B8391F`, 5.4:1),")
d.rep("  - contrast (gold `#C8A96A` on `#09090B` is about 8.9:1, which passes);",
      "  - contrast of at least 4.5:1 for text and 3:1 for large text and icons. Measured on the current palette: text on page 17.2:1, secondary text on page 5.4:1, violet on page 5.1:1, white on violet 5.4:1, lime on the dark strip 15.2:1. Secondary text on the border tone `#E5DFD6` is 4.3:1, so it is not used there. If the older dark theme returns (C-22), re-measure it;")
d.rep("  - third-party scripts deferred and consent-gated.",
      "  - third-party scripts deferred and consent-gated;\n  - the web-vitals targets (LCP, INP, CLS) and the first-load budget per template are in §23.2.")

# ---------------------------------------------------------------- section 17
d.rep("| Product | `PUBLISHED`, quality score ≥ 60, at least 3 images, cleaned title and a description of 300+ characters |",
      "| Product | `PUBLISHED`, quality score ≥ 60 (launch default [Assumption]; the pilot report confirms it), at least 3 stored images, cleaned title and a description of 300+ characters |")
d.rep("| Facet combination | Never, unless promoted to a curated collection with its own URL | The base category | No |",
      "| Facet combination | Single facet: `noindex,follow`. Multi-select, sort and price-range parameters: blocked in `robots.txt`. Indexable only when a person promotes it to a curated collection with its own URL. | Itself (a self-canonical; never a canonical to another page, which would contradict `noindex`) | No |")
d.rep("| Search | Never (`noindex`; `/search` disallowed in robots.txt to save crawl budget) | — | No |",
      "| Search | Never. `/search` is blocked in `robots.txt` to save crawl budget. That block is the control relied on, because a blocked page's `noindex` is never read. | — | No |")
d.rep("Multi-select facet links use `rel=\"nofollow\"` to avoid crawl traps.",
      "`robots.txt` also blocks the multi-select, sort and price-range parameters, and their links use `rel=\"nofollow\"` to avoid crawl traps. **One signal per URL.** Google treats `noindex` with a canonical to a different page, or `noindex` on a URL blocked in `robots.txt`, as mixed signals [Verified-S: Google Search Central faceted-navigation guidance and Google statements, via search, 13 Dec 2026]. Re-test the behaviour in Search Console at LUX-041.")
d.rep("  - `name`, `image[]`, `description`, `sku`;",
      "  - `name`, `image[]`, `description`, `sku`;\n"
      "  - for a product with variants, a `ProductGroup` (`productGroupID`, `variesBy`, `hasVariant`) holding one `Product` per variant, as Google's variants markup describes [Verified-S: Google Search Central, Product variant structured data, via search; read the live page and its required fields at LUX-039];")
d.rep("    - `seller` (Organization);",
      "    - `seller` (Organization);\n"
      "    - `availability` follows the lifecycle (§7.6): a `SUPPRESSED` product shows `OutOfStock`, and it leaves the Merchant feed;")
d.rep("- **`Organization`** with logo, `sameAs` (marketplace and social profiles) and `contactPoint`.",
      "- **`Organization`** with logo, `sameAs` (marketplace and social profiles) and `contactPoint`.\n- **Open Graph and Twitter Card tags** on every indexable page, with the primary product image through imgproxy.")
d.rep("  - Stage B, about 100,000 product pages: 3 files.\n  - Everything, about 850,000: about 22 files.",
      "  - Stage B, about 100,000 product pages: 3 files.\n  - Everything, about 850,000: about 22 files.\n  - These are upper bounds. Only indexable pages are listed (§17.1), and the base is smaller if `leadTimeLevel=1` stays hidden (§A1).")
d.rep("5. Keep analytics continuous: the same GA4 property, with events mapped.",
      "5. Keep analytics continuous: the same GA4 property if the current site has one, with events mapped and Consent Mode v2 applied (§20).")
d.rep("  - Start with a **scheduled feed file** stored in R2.\n  - Move to the **Merchant API** (Google's replacement for the Content API for Shopping) for faster updates.",
      "  - Start with a **scheduled feed file** stored in R2, registered as a file data source in Merchant Center.\n  - Move to the **Merchant API** for faster updates. The Content API for Shopping was shut down on 18 Aug 2026, so no new work uses it [Verified-S: Google's deprecation page, via search, 13 Dec 2026].\n  - Variants share an `item_group_id`, and the feed carries the handling time that matches the import-on-order range (§13.3).")

# ---------------------------------------------------------------- ticket text
d.rep("- Facet pages are `noindex`.<br>",
      "- Single-facet pages are `noindex,follow`; multi-select, sort and price parameters are blocked in `robots.txt` (§17.1).<br>")

# ---------------------------------------------------------------- change log
d.rep("| 4.0 | 13 Dec 2026 | Rebuilt after the independent audit. See Appendix G for every change by finding ID. |",
      "| 4.0 | 13 Dec 2026 | Rebuilt after the independent audit. See Appendix G for every change by finding ID. |\n"
      "| 4.1 | 13 Dec 2026 | Re-audit of sections 10, 14 and 17: 22 findings (RA-01 to RA-22, `docs/upgrade/09_REAUDIT_10_14_17.md`), all with text changes except where noted. |")
d.rep("**Not re-audited.** Sections 10 (data model), 14 (storefront) and 17 (SEO) are carried over from version 3.1 apart from the edits above. The audit recommended a second pass on them. That pass has not been done (see `08_FINAL_SCORING_AUDIT.md`).",
      "**Re-audit of sections 10, 14 and 17** (version 4.1). The second pass the audit recommended is done: 22 findings, listed as RA-01 to RA-22 in `docs/upgrade/09_REAUDIT_10_14_17.md`, with the section changed for each. The re-audit was a read-through and cross-check against the rest of the plan, not a test of running code.")
d.save()
