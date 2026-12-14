"""Part 2 v4 patch 09: section 35 open questions, aligned with the master question register (04)."""
import re
import sys
sys.path.insert(0, '.')
from patchlib import Doc

P = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
REG = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs\upgrade\04_MASTER_QUESTION_REGISTER.md'

# ---- parse the register -------------------------------------------------------
reg = {}
for line in open(REG, encoding='utf-8'):
    if not line.startswith('| ') :
        continue
    cells = [c.strip() for c in line.strip().strip('|').split(' | ')]
    qid = cells[0]
    if re.fullmatch(r'[CSPTX]-\d\d', qid):
        reg[qid] = cells


def gate(qid):
    c = reg[qid]
    if qid[0] in 'CSP':
        g, p = c[-3], c[-2]
    elif qid[0] == 'T':
        g, p = c[-3], c[-2]
    else:
        return '', c[-1]
    g = g.replace('**', '')
    g = re.sub(r'\s*\([^)]*\)', '', g)
    return g, p


d = Doc(P)

# ---- section intro ------------------------------------------------------------
d.rep("""> Each question has a **default**, so work can continue while we wait. A default is only a proposal: when the answer arrives, the plan is updated. A question still open at its deadline moves the dates (§31.3).""",
"""> Each question has a **default**, so work can continue while we wait. A default is only a proposal: when the answer arrives, the plan is updated. A question still open at its gate moves the dates (§31.3).
>
> **The master register** (`docs/upgrade/04_MASTER_QUESTION_REGISTER.md`, 120 questions: 36 client, 33 Sunsky, 23 professional, 19 measurements, 9 external facts) is the single list. This section repeats each question with its reason. A gate (G0 to G7) says when the answer is needed (§A11). Priority P0 means work cannot start without it, P1 means it must be answered before the gate, P2 means it can wait.""")

# ---- 35.1: gates instead of phase deadlines -----------------------------------
text = d.text
sec_start = text.index('### 35.1 Questions for the client')
sec_end = text.index('### 35.2 Questions for Sunsky')
sec = text[sec_start:sec_end]
sec = sec.replace('| Question | Why it matters | Default until answered | Deadline |', '| Question | Why it matters | Default until answered | Gate (priority) |')
sec = sec.replace('Answered at the Phase 0 workshop (LUX-013) unless the deadline says otherwise.',
                  'Answered at the Phase 0 workshop (LUX-013) unless the gate says otherwise. A P0 question blocks the build.')


def fix_row(m):
    qid = m.group(1)
    row = m.group(0)
    if qid not in reg:
        raise SystemExit('unknown C id ' + qid)
    g, p = gate(qid)
    row = row.rsplit('|', 2)[0] + f'| {g} ({p}) |'
    return row


sec = re.sub(r'^\| (C-\d\d) \|.*\|$', fix_row, sec, flags=re.M)

why = {
    'C-23': 'Sunsky has no cancel API and `createOrder` has never been tested, so one live call is a real purchase (audit L-01)',
    'C-24': 'Decides price floors and which catalogue is worth building; the existing site sells ₹24,999–₹54,999 rugged phones',
    'C-25': 'The existing site makes promises that only own stock can keep (audit E-02)',
    'C-26': 'Own-stock launch removes the importer, customs and long-ETA risks from day one',
    'C-27': 'Cash is committed to Sunsky balance, stock, and duty and IGST in transit before any sale',
    'C-28': 'Losing API access stops the catalogue (R-02)',
    'C-29': 'Receiving, labelling, packing and shipping have to be done by named people (§A10)',
    'C-30': 'Sets the helpdesk, hours and reply targets',
    'C-31': 'The quoted "10–20 days" is shorter than the formula allows; honest ranges are a legal and brand matter',
    'C-32': 'Decides whether a customer can pay when Sunsky cannot be reached (§A6, §13.2)',
    'C-33': 'Direct shipping changes privacy, customs and brand',
    'C-34': 'No rate is assumed, so the build cost cannot be stated without it (§33.1)',
    'C-35': 'The uncommitted Vite prototype deletes the committed Next.js app (R-20)',
    'C-36': 'One authoritative plan prevents the two documents drifting (§A0.2)',
}
new_c = ''
for i in range(23, 37):
    qid = f'C-{i}'
    c = reg[qid]
    q = c[1].replace('**', '')
    default = c[2].replace('**', '')
    g, p = gate(qid)
    new_c += f'| {qid} | {q} | {why[qid]} | {default} | {g} ({p}) |\n'

# insert after the C-22 row
m = re.search(r'^\| C-22 \|.*\|$', sec, flags=re.M)
sec = sec[:m.end()] + '\n' + new_c.rstrip('\n') + sec[m.end():]
text = text[:sec_start] + sec + text[sec_end:]
d.text = text
d.n += 1

# ---- 35.2 Sunsky ---------------------------------------------------------------
d.rep("- **Where they come from.** S-01 to S-25 contain the audit's 16 questions (audit §24), plus 9 new ones raised by this plan.",
      "- **Where they come from.** S-01 to S-25 contain the audit's 16 questions (audit §24), plus 9 raised by the first plan. S-26 to S-33 are new in v4.0, from the forensic audit.\n- **Gates.** S-01, S-03, S-13, S-14 and S-15 must be answered at G1; S-17, S-18 and S-19 at G5 (§A10). The register lists every gate.")
new_s = ''
for i in range(26, 34):
    qid = f'S-{i}'
    c = reg[qid]
    q = c[1].replace('**', '')
    default = c[2].replace('**', '')
    g, p = gate(qid)
    new_s += f'| {qid} | {q} | Default if unanswered: {default}. Gate {g}, priority {p}. | {g} |\n'
d.rep("| S-25 | Can you provide, per product: BIS R-numbers, WPC ETA, test reports, battery MSDS and UN38.3 reports, and certificates of origin? | The compliance gate (§21.3) | LUX-034 |",
      "| S-25 | Can you provide, per product: BIS R-numbers, WPC ETA, test reports, battery MSDS and UN38.3 reports, and certificates of origin? | The compliance gate (§21.3) | LUX-034 |\n| **Added in v4.0** | | | |\n" + new_s.rstrip('\n'))

# ---- 35.3 professionals ----------------------------------------------------------
new_p = ''
for i in range(17, 24):
    qid = f'P-{i}'
    c = reg[qid]
    who = c[1]
    q = c[2].replace('**', '')
    default = c[3].replace('**', '')
    g, p = gate(qid)
    new_p += f'| {qid} | {who} | {q} Default: {default}. | Gate {g}, priority {p} |\n'
d.rep("| P-16 | Compliance consultant | If we later sell products under our own brand: what is the registration path, how long does it take and what does it cost? | §11.7, LUX-072 |",
      "| P-16 | Compliance consultant | If we later sell products under our own brand: what is the registration path, how long does it take and what does it cost? | §11.7, LUX-072 |\n" + new_p.rstrip('\n'))

# ---- 35.4 / path --------------------------------------------------------------------
d.rep("Decisions that shape the architecture also get an ADR in `docs/adr/`.",
      "Decisions that shape the architecture also get an ADR in `docs/architecture/adr/` (ADR-001 to ADR-006 are proposed in `05_ARCHITECTURE_CHALLENGE.md` and accepted or changed when the Owner answers C-34 and the questions behind them).")

# ---- 35.5 measurements and 35.6 external facts ------------------------------------
t_rows = ''
for i in range(1, 20):
    qid = f'T-{i:02d}'
    c = reg[qid]
    # | T-xx | question | method | pass criterion | gate | prio | refs |
    t_rows += f'| {qid} | {c[1]} | {c[2]} | {c[3]} | {c[4]} ({c[5]}) |\n'
x_rows = ''
for i in range(1, 10):
    qid = f'X-{i:02d}'
    c = reg[qid]
    x_rows += f'| {qid} | {c[1]} | {c[2]} | {c[4]} |\n'

add = f"""### 35.5 Measurements and spikes (T-01 to T-19)

These are questions that only a measurement can answer. They use read-only Sunsky calls, a local replay, or the pilot. **None of them calls `createOrder`.** The method column states what is done. Results go into `docs/sunsky/` or an ADR.

| ID | Question | Method | Pass criterion | Gate (priority) |
|---|---|---|---|---|
{t_rows.rstrip()}

### 35.6 External facts to verify (X-01 to X-09)

Phase 5 of the upgrade checked each of these (`06_EXTERNAL_FACT_VERIFICATION.md`). A label of **P** means a primary source, **S** a secondary source only, and **OPEN** unresolved. An OPEN or S item needs the professional named in §35.3 before the feature that depends on it ships (R-32).

| ID | Topic | Where to check | Priority |
|---|---|---|---|
{x_rows.rstrip()}

"""
d.rep("### 35.4 How answers are recorded", "### 35.4 How answers are recorded")
# put 35.5/35.6 after the end of 35.4 (before "## 36. Glossary")
d.rep("---\n\n## 36. Glossary", add + "---\n\n## 36. Glossary")
d.save()
