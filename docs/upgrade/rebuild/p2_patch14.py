"""Part 2 v4 patch 14: defects found while re-auditing Part 1 (findings P1-02, P1-01 cross-document)."""
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
d = Doc(P)

# ADR folder: the docs tree still showed docs/adr/ although the plan says docs/architecture/adr/ (and the file pattern differed from Part 1)
d.rep("├── adr/                            # 0000-template.md, 0001-custom-headless-commerce.md, …\n"
      "├── architecture/                   # C4 diagrams, Modulith-generated module docs",
      "├── architecture/                   # C4 diagrams, Modulith-generated module docs\n"
      "│   └── adr/                        # ADR-NNN-title.md. ADR-001 to ADR-006 are proposed in upgrade/05_ARCHITECTURE_CHALLENGE.md")
d.rep("  - `docs/architecture/adr/NNNN-title.md`: context, decision, alternatives, consequences.",
      "  - `docs/architecture/adr/ADR-NNN-title.md`: context, problem, options, decision, reasons, consequences, risks, date, owner and status.")

# "customer is not charged" was written for the batch step, where customers have already paid
d.rep("9. **Never charge when the price or availability cannot be verified.** If the live re-quote in step 3 times out, the order is not submitted and the customer is not charged (§13.2).",
      "9. **Never charge when the price or availability cannot be verified.** That check happens at checkout, before payment, as a live quote on the P0 lane (§13.2). The re-quote in step 3 is a second check made after customers have paid. If it times out, or a line's price rose past the tolerance or the line became unavailable, the order is not submitted and goes to `REVIEW`. The customers on the affected lines have already paid, so a person decides, and a refund for a line that cannot be supplied is initiated within 24 h (§13.2). Nothing is submitted blind.")
d.rep("- **If current supplier price or availability cannot be verified, the customer is not charged.** Use the pending-confirmation or enquiry path.",
      "- **If current supplier price or availability cannot be verified, the customer is not charged.** For import lines this is the live quote at checkout (§13.2); stocked lines depend on our own stock. Use the pending-confirmation or enquiry path.")
d.rep("Live quote at checkout (3 s timeout, then fallback)",
      "Live quote at checkout (3 s timeout; on a timeout the line cannot be bought, §13.2)")
d.save()
