"""Part 2 v4 patch 12: tests that the traceability pass (Phase 7) found missing, added to 24.2."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

d.rep("""**Sync and catalogue**
- **`MERGE` is idempotent.** The same page applied twice changes nothing. A field-group change emits exactly one event.""",
"""**Sync and catalogue**
- **Schema drift (F31).** A response with an unknown or missing field is stored in `raw_json`, the run continues, and `SCHEMA_DRIFT` is raised.
- **Empty 404 (F4).** `getImages` with an empty 404 means "nothing to download"; `getOrderDetails` with an empty 404 raises an order-number check.
- **Warehouse rule (F23).** A SKU whose `warehouse` is not `CN` is never published for India.
- **Ascending order (F9).** A fixture page set in the wrong order fails the cursor test, so a change in Sunsky's ordering is caught.
- **`MERGE` is idempotent.** The same page applied twice changes nothing. A field-group change emits exactly one event.""")

d.rep("""**Money and tax**""",
"""**Supplier operations**
- **Callbacks are hints (F27).** A callback with no matching order changes nothing; a callback for a known order only queues a re-read, and state changes from the API response (§9.9).
- **VIP spend alert (F29, R-02).** With seeded bills, the rolling 180-day spend tile is correct and the alert fires when the projection falls below 120% of US$2,000.
- **After-sales is manual (F26).** A cancellation or return request creates a tracked task for the Sunsky sales manager, and the admin shows its status.
- **Account level and access (F29).** If the API reports an access error, the gateway stops all non-P0 lanes and the storefront keeps serving from the mirror (§9.12).

**Money and tax**""")
d.save()
