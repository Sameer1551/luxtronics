"""Phase 7: build docs/upgrade/07_TRACEABILITY.md.

The F, D and R links below are hand-authored (the tickets do not cite those IDs).
Every ID cited is validated against Part 2 v4 and the question register, so a typo or a
renamed ticket fails loudly instead of producing a wrong matrix.
"""
import re
import sys
from collections import Counter, defaultdict

sys.path.insert(0, '.')
from findings_map import F as FINDINGS, STATUS

BASE = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs'
P2 = BASE + r'\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
REG = BASE + r'\upgrade\04_MASTER_QUESTION_REGISTER.md'
AUD = BASE + r'\upgrade\02_FORENSIC_AUDIT.md'
OUT = BASE + r'\upgrade\07_TRACEABILITY.md'

p2 = open(P2, encoding='utf-8').read()
reg_txt = open(REG, encoding='utf-8').read()

# ---------------------------------------------------------------- parse sources
tickets = {}
for m in re.finditer(r'^\| (LUX-\d{3}) \| ([^|]+) \|', p2, re.M):
    tickets.setdefault(m.group(1), m.group(2).strip())
decisions = {}
for m in re.finditer(r'^\| (D-\d{2}) \| ([^|]+) \|', p2, re.M):
    decisions.setdefault(m.group(1), m.group(2).strip())
risks = {}
for m in re.finditer(r'^\| (R-\d{2}) \| ([^|]+) \|', p2, re.M):
    risks.setdefault(m.group(1), m.group(2).strip())
tests = {}
for m in re.finditer(r'^\| (T-\d{2}) \| ([^|]+) \|', p2, re.M):
    tests.setdefault(m.group(1), m.group(2).strip())

reg = {}   # id -> dict(gate, pri, links)
cols = None
for line in reg_txt.splitlines():
    if line.startswith('| ID |'):
        cols = [c.strip() for c in line.strip().strip('|').split('|')]
        continue
    m = re.match(r'^\| ([CSPTX]-\d{2}) \|', line)
    if not m or cols is None:
        continue
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    assert len(cells) == len(cols), (line[:60], len(cells), len(cols))
    row = dict(zip(cols, cells))
    raw_gate = re.sub(r'\*', '', row.get('Needed by', 'no gate')).strip()
    gm = re.match(r'(G\d)', raw_gate)
    gate = gm.group(1) if gm else 'no gate'   # first gate named; "G0 (decide), G5 (act)" counts under G0
    pri = re.sub(r'\*', '', row['Pri']).strip()
    links = row.get('Links', row.get('Feeds', ''))
    reg[cells[0]] = dict(gate=gate, pri=pri, links=links)
assert len(reg) == 120, len(reg)

audit_ids = re.findall(r'^\| ([A-O]-\d{2}) \|', open(AUD, encoding='utf-8').read(), re.M)
assert len(set(audit_ids)) == 89, len(set(audit_ids))
assert set(audit_ids) == set(FINDINGS), set(audit_ids) ^ set(FINDINGS)

# ---------------------------------------------------------------- F-facts (hand-authored)
# fact -> (plan sections, verification, tickets)
FACT = {
 'F1':  ('§9.1', 'Signing golden test; WireMock contract test', 'LUX-018'),
 'F2':  ('§9.1', 'Signing golden test (known vectors)', 'LUX-018'),
 'F3':  ('§9.1, §9.2', 'Envelope parsing test (HTTP 200 with error body)', 'LUX-018'),
 'F4':  ('§9.2', 'Empty-404 test (images: nothing to download; orders: unknown)', 'LUX-018, LUX-036'),
 'F5':  ('§9.2', 'Error taxonomy test (empty message = throttle or invalid)', 'LUX-018, LUX-019'),
 'F6':  ('§9.3, R-27', 'T-01 soak test (6 h at 1.5 s, then 1.2 s and 2.0 s)', 'LUX-019'),
 'F7':  ('§9.3', 'T-05 latency from AWS Mumbai', 'LUX-019, LUX-024'),
 'F8':  ('§9.5', 'Pagination-cap test; partitioned walk', 'LUX-024'),
 'F9':  ('§9.5, §9.6', 'Ascending-order test (§24.2); no sort parameter assumed', 'LUX-024, LUX-025'),
 'F10': ('§9.6', 'Delta sync test including deletions and stock-outs', 'LUX-025'),
 'F11': ('§9.6, §A3', 'T-18 freshness SLI; nightly overlap re-scan test', 'LUX-025, LUX-026'),
 'F12': ('§A3, §9.6', 'Both-zones test; T-02 inclusive-start probe', 'LUX-025'),
 'F13': ('§9.5, §9.6', 'T-14 mass re-stamp replay', 'LUX-024, LUX-025'),
 'F14': ('§9.7', 'MERGE idempotency test', 'LUX-024, LUX-025'),
 'F15': ('§11.5', 'Sanitiser test suite (OWASP)', 'LUX-032'),
 'F16': ('§11.1, §11.2', 'T-06 review of 200 groups', 'LUX-031'),
 'F17': ('§12.1', 'Pricing fixtures (§12.3)', 'LUX-033'),
 'F18': ('§16', 'Media pipeline coverage report', 'LUX-018, LUX-036'),
 'F19': ('§A8, R-01', 'S-13 written answer; quota usage report', 'LUX-011, LUX-036'),
 'F20': ('§12.1, R-28', 'T-11 500-quote sample', 'LUX-033'),
 'F21': ('§12.1, §13.3', 'T-10 freight sample (baskets of 1, 3, 10, 30)', 'LUX-033, LUX-045'),
 'F22': ('§13.2', 'S-15 written answer on `leadTimeLevel`; availability mapping test', 'LUX-045'),
 'F23': ('§7.2', 'Warehouse rule test (publish `warehouse=CN` only)', 'LUX-035'),
 'F24': ('§9.4', 'Weekly constant-sync test', 'LUX-023'),
 'F25': ('§9.10, R-23', 'WireMock-only order connector tests; flag OFF in production config', 'LUX-052'),
 'F26': ('§13.7, §A6', 'After-sales manual-process test (§24.2)', 'LUX-055'),
 'F27': ('§9.9, R-21', 'Callback-as-hint test (§24.2)', 'LUX-052'),
 'F28': ('§7.5', 'T-19 usefulness of `getHotItems`', 'LUX-028'),
 'F29': ('§A9, §33.5, R-02', 'VIP spend alert test (§24.2)', 'LUX-011, LUX-058'),
 'F30': ('§9.1', 'Policy: API only, no scraping (no test)', 'LUX-018'),
 'F31': ('§9.3, R-03', 'Schema-drift test (§24.2); `SCHEMA_DRIFT` alarm', 'LUX-018, LUX-030'),
 'F32': ('§7.1, T-07', 'T-07 multi-category probe', 'LUX-023, LUX-027'),
}
facts = {m.group(1): m.group(2).strip()
         for m in re.finditer(r'^\| (F\d+) \| ([^|]+) \|', p2, re.M)}
assert set(facts) == set(FACT), set(facts) ^ set(FACT)

# ---------------------------------------------------------------- decisions (hand-authored)
# decision -> (tickets, tests / checks)
DEC = {
 'D-01': ('LUX-017, LUX-020', 'T-18 (cost of the custom build is revisited at gate G7 via scale triggers)'),
 'D-02': ('LUX-023, LUX-024, LUX-027', 'T-15, T-17'),
 'D-03': ('LUX-031', 'T-06, T-07'),
 'D-04': ('LUX-017', 'CI build on Java 25 and Boot 4.2; support-calendar review (R-25)'),
 'D-05': ('LUX-016, LUX-061', 'T-09; restore drill (§22.8)'),
 'D-06': ('LUX-074', 'Scale triggers (§23.5); rate-limit state in PostgreSQL until then'),
 'D-07': ('LUX-037', 'T-08 search benchmark; T-13 bulk-change throughput'),
 'D-08': ('LUX-036', 'T-17 image plan'),
 'D-37': ('LUX-036', 'Media storage contract test against both providers'),
 'D-09': ('LUX-012, LUX-021, LUX-038', 'T-12 repository audit; ADR-005'),
 'D-10': ('LUX-056, LUX-059', 'Admin access test (Cloudflare Access plus TOTP)'),
 'D-11': ('LUX-019', 'T-01; T-05; gateway lane tests (§24.2)'),
 'D-12': ('LUX-024, LUX-025', 'MERGE idempotency test; schema-drift test'),
 'D-13': ('LUX-025, LUX-026', 'T-02, T-04, T-14, T-18'),
 'D-14': ('LUX-033, LUX-048', 'Pricing fixtures; money-as-paise test'),
 'D-15': ('LUX-045, LUX-051, LUX-072', 'C-01, C-25 and C-26 answers (G0)'),
 'D-16': ('LUX-052', 'WireMock tests; flag-OFF check; reconcile against `getOrderDetails`'),
 'D-17': ('LUX-047', 'Payment test mode (gate G4); webhook signature test'),
 'D-18': ('LUX-054', 'Shiprocket sandbox run'),
 'D-19': ('LUX-049', 'DLT approval; delivery test per channel'),
 'D-20': ('LUX-016, LUX-062', 'T-05; cost forecast (§33.7)'),
 'D-21': ('LUX-016', 'Plan-and-apply run in staging'),
 'D-22': ('LUX-022, LUX-030', 'Alert reaching a phone (LUX-022 acceptance)'),
 'D-23': ('LUX-017, LUX-024', 'Job retry and singleton tests'),
 'D-24': ('LUX-032', 'Sanitiser test suite'),
 'D-25': ('LUX-035', 'Blast-radius guard simulation (LUX-035)'),
 'D-26': ('LUX-041, LUX-064', 'Sitemap and noindex tests; quality-score distribution'),
 'D-27': ('LUX-039, LUX-068', 'A12 rules review (G6)'),
 'D-28': ('LUX-031, LUX-038', 'Device-compatibility coverage (§11.4)'),
 'D-29': ('LUX-012, LUX-017, LUX-021', 'CI build of both toolchains'),
 'D-30': ('LUX-017, LUX-021', 'OpenAPI diff in CI; generated client builds'),
 'D-31': ('LUX-043', 'Session and CSRF tests'),
 'D-32': ('LUX-042', 'Human review sample; batch cost cap'),
 'D-33': ('LUX-014, LUX-034', 'Gate tests; signed class list'),
 'D-34': ('LUX-017, LUX-022', 'Kill-switch drill (§22.7)'),
 'D-35': ('LUX-010', 'gitleaks and full-history scan; secret rotation evidence'),
 'D-36': ('LUX-020', 'Bulk MERGE performance test (T-09)'),
}
assert set(DEC) == set(decisions), set(DEC) ^ set(decisions)

# ---------------------------------------------------------------- risks (hand-authored)
# risk -> (tickets, tests / spikes, early-warning trigger already in the register)
RISK = {
 'R-01': ('LUX-011, LUX-036', 'S-13, T-17'),
 'R-02': ('LUX-011, LUX-058', 'VIP spend alert test (§24.2)'),
 'R-03': ('LUX-018, LUX-030', 'Schema-drift test'),
 'R-04': ('LUX-019', 'T-01; gateway back-off test'),
 'R-05': ('LUX-030, LUX-062', 'Kill-switch drill (§22.7); runbook §9.12'),
 'R-06': ('LUX-014, LUX-034', 'Gate tests'),
 'R-07': ('LUX-033', 'P-06 broker duty table; pricing fixtures'),
 'R-08': ('LUX-033, LUX-058', 'Margin report'),
 'R-09': ('LUX-045, LUX-049', 'ETA engine tests; UAT (LUX-065)'),
 'R-10': ('LUX-035, LUX-041, LUX-064', 'Quality-score distribution; crawl stats'),
 'R-11': ('LUX-035', 'Denylist test; takedown drill'),
 'R-12': ('LUX-059', 'Penetration test; GuardDuty and WAF alarms'),
 'R-13': ('LUX-046, LUX-056', 'COD rule tests; RTO report'),
 'R-14': ('LUX-012, LUX-015', 'Access register review; second on-call'),
 'R-15': ('LUX-013', 'Gate sign-offs (A11)'),
 'R-16': ('LUX-022, LUX-074', 'Monthly forecast (§33.7)'),
 'R-17': ('LUX-052', 'WireMock tests; reconcile test'),
 'R-18': ('LUX-033', 'FX reprice test'),
 'R-19': ('LUX-050, LUX-063', 'Quarterly review (§30)'),
 'R-20': ('LUX-012', 'T-12'),
 'R-21': ('LUX-052', 'Callback-as-hint test'),
 'R-22': ('LUX-037, LUX-074', 'T-08; scale triggers (§23.5)'),
 'R-23': ('LUX-052', 'WireMock tests; flag-OFF check in production config'),
 'R-24': ('LUX-010', 'Rotation evidence; gitleaks'),
 'R-25': ('LUX-017', 'Support-calendar review (quarterly)'),
 'R-26': ('LUX-037, LUX-061', 'T-08; restore drill'),
 'R-27': ('LUX-019', 'T-01'),
 'R-28': ('LUX-033', 'T-10, T-11; pricing fixtures'),
 'R-29': ('LUX-039, LUX-063', 'A12 rules review'),
 'R-30': ('LUX-034', 'Default-deny test; classifier sign-off'),
 'R-31': ('LUX-025, LUX-030', 'T-18'),
 'R-32': ('LUX-013, LUX-065', 'Written professional sign-off before each affected feature'),
}
assert set(RISK) == set(risks), set(RISK) ^ set(risks)

# ---------------------------------------------------------------- validation of every cited ID
def cited(text):
    return re.findall(r'LUX-\d{3}|T-\d{2}', text)

problems = []
for table in (
    [(k, v[2]) for k, v in FACT.items()],
    [(k, v[0]) for k, v in DEC.items()],
    [(k, v[0]) for k, v in RISK.items()],
):
    for k, txt in table:
        for t in re.findall(r'LUX-\d{3}', txt):
            if t not in tickets:
                problems.append((k, t))
for table in (
    [(k, v[1]) for k, v in FACT.items()],
    [(k, v[1]) for k, v in DEC.items()],
    [(k, v[1]) for k, v in RISK.items()],
):
    for k, txt in table:
        for t in re.findall(r'\bT-\d{2}\b', txt):
            if t not in tests:
                problems.append((k, t))
        for t in re.findall(r'\b[SCP]-\d{2}\b', txt):
            if t not in reg:
                problems.append((k, t))
if problems:
    raise SystemExit('UNKNOWN IDS: %r' % problems)

# every ticket cited at least once?  (reported, not an error)
all_cited = set()
for v in FACT.values():
    all_cited |= set(re.findall(r'LUX-\d{3}', v[2]))
for v in DEC.values():
    all_cited |= set(re.findall(r'LUX-\d{3}', v[0]))
for v in RISK.values():
    all_cited |= set(re.findall(r'LUX-\d{3}', v[0]))
uncited = sorted(t for t in tickets if re.fullmatch(r'LUX-0(1\d|[2-6]\d)', t) and t not in all_cited)

# ---------------------------------------------------------------- register statistics
by_gate = defaultdict(Counter)
by_cat = Counter()
by_pri = Counter()
for rid, c in reg.items():
    gate, pri = c['gate'], c['pri']
    by_gate[gate][pri] += 1
    by_cat[rid[0]] += 1
    by_pri[pri] += 1
assert sum(by_pri.values()) == 120

# findings by status and severity
sev = {}
for line in open(AUD, encoding='utf-8'):
    m = re.match(r'^\| ([A-O]-\d{2}) \| \**(Critical|High|Medium|Low)\** \|', line)
    if m:
        sev[m.group(1)] = m.group(2)
assert len(sev) == 89, len(sev)
stat_counts = Counter(FINDINGS[k][0] for k in FINDINGS)
sev_counts = Counter(sev.values())

# findings -> questions
fq = defaultdict(list)
for rid, c in reg.items():
    for f in re.findall(r'[A-O]-\d{2}', c['links']):
        fq[f].append(rid)

# ---------------------------------------------------------------- write
L = []
w = L.append
w('# 07 Traceability matrices and registers')
w('')
w('Part of the Luxtronics plan upgrade (Phase 7). Source files: `Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md` (Part 2 v4), `Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md` (Part 1 v2), `02_FORENSIC_AUDIT.md`, `04_MASTER_QUESTION_REGISTER.md`.')
w('')
w('This file is **generated** by `rebuild/build_traceability.py`. The F, D and R links are written by hand in that script (the tickets do not cite those IDs), and the script refuses to run if any cited ticket, spike or question does not exist. Nothing here is approved by the Owner. It shows what is linked to what, and what is not.')
w('')
w('## Totals (computed)')
w('')
w('| Item | Count |')
w('|---|---|')
w('| Sunsky facts (F1–F%d) | %d |' % (len(facts), len(facts)))
w('| Decisions (D-01…) | %d |' % len(decisions))
w('| Risks (R-01…) | %d |' % len(risks))
w('| Tickets, all LUX IDs found in §32 | %d |' % len(tickets))
w('| Spikes and tests (T-01…) | %d |' % len(tests))
w('| Register questions | %d (C %d, S %d, P %d, T %d, X %d) |' % (len(reg), by_cat['C'], by_cat['S'], by_cat['P'], by_cat['T'], by_cat['X']))
w('| Register priorities | P0 %d, P1 %d, P2 %d |' % (by_pri['P0'], by_pri['P1'], by_pri['P2']))
w('| Audit findings | %d (Critical %d, High %d, Medium %d, Low %d) |' % (len(FINDINGS), sev_counts['Critical'], sev_counts['High'], sev_counts['Medium'], sev_counts['Low']))
w('')

# 1 F matrix
w('## 1. Sunsky facts → plan section → test or measurement → ticket')
w('')
w('| Fact | What it says (short) | Plan section | Verification | Ticket |')
w('|---|---|---|---|---|')
for k in sorted(FACT, key=lambda x: int(x[1:])):
    short = re.sub(r'\s+', ' ', facts[k])
    w('| %s | %s | %s | %s | %s |' % (k, short, FACT[k][0], FACT[k][1], FACT[k][2]))
w('')
w('F-facts that have **no automated test** by design: F30 (policy). F-facts whose only verification is a **written answer from Sunsky** (not yet obtained): F19 (S-13), F22 (S-15). Both stay open until the answer is in `docs/`.')
w('')

# 2 decisions
w('## 2. Decisions → tickets → verification')
w('')
w('| Decision | Title | Tickets | Verification |')
w('|---|---|---|---|')
for k in DEC:
    w('| %s | %s | %s | %s |' % (k, decisions[k], DEC[k][0], DEC[k][1]))
w('')
w('Decision D-37 is listed after D-08 in the plan because it refines it.')
w('')

# 3 risks
w('## 3. Risks → tickets → tests or spikes')
w('')
w('| Risk | Title | Tickets | Tests, spikes or checks |')
w('|---|---|---|---|')
for k in RISK:
    title = re.sub(r'\*\*', '', risks[k])
    w('| %s | %s | %s | %s |' % (k, title, RISK[k][0], RISK[k][1]))
w('')

# 4 findings
w('## 4. Audit findings → where resolved')
w('')
w('Status codes: ' + '; '.join('%s = %s' % (k, v) for k, v in STATUS.items()) + '.')
w('')
w('| Finding | Severity | Status | Where resolved in v4 | Companion | Register questions |')
w('|---|---|---|---|---|---|')
for k in sorted(FINDINGS):
    st, where, comp = FINDINGS[k]
    w('| %s | %s | %s | %s | %s | %s |' % (k, sev[k], STATUS[st], where, comp or '', ', '.join(fq.get(k, [])) or ''))
w('')
w('Status totals: ' + ', '.join('%s %d' % (STATUS[k], stat_counts[k]) for k in STATUS if stat_counts[k]) + '.')
w('')

# 5 register by gate
w('## 5. Register by gate and priority')
w('')
pris = ['P0', 'P1', 'P2']
w('| Gate | ' + ' | '.join(pris) + ' | Total |')
w('|---|' + '---|' * (len(pris) + 1))
for g in sorted(by_gate):
    row = [by_gate[g][p] for p in pris]
    w('| %s | %s | %d |' % (g, ' | '.join(str(x) for x in row), sum(row)))
tot = [by_pri[p] for p in pris]
w('| **All** | %s | **%d** |' % (' | '.join(str(x) for x in tot), sum(tot)))
w('')

w('Each question is counted under the first gate it names. "No gate" is the nine X cross-checks, which feed audit findings and have no gate of their own.')
w('')

# 6 numbering
w('## 6. Old ID → new ID map')
w('')
w('| Old (v3.1 or Part 1 v1) | New (v4 / Part 1 v2) | Note |')
w('|---|---|---|')
for row in [
    ('§32 ticket groups (old "Phase" labels)', 'Work packages W0–W7 (§32.1)', 'One phase table at §A11; Phases 0–8, gates G0–G7'),
    ('Part 1 §17 phase list', 'Same Phases 0–8 and gates', 'p1_patch01'),
    ('`docs/adr/`', '`docs/architecture/adr/`', 'ADR-001…006 proposed in `05_ARCHITECTURE_CHALLENGE.md`'),
    ('Risks R-01…R-22', 'Unchanged; R-23…R-32 added', 'Never reused'),
    ('Questions C-01…C-22', 'Unchanged; C-23…C-36 added', 'Same IDs as register 04'),
    ('Questions S-…, P-…', 'S-26…S-33, P-17…P-23 added', ''),
    ('(none)', 'T-01…T-19 spikes (§35.5), X-01…X-09 cross-checks (§35.6)', 'New in v4'),
    ('Part 1 §22 hand-copied text', 'Generated from Part 2 §8–§30 and §32', '`build_part1.py`, `verify_sync.py`'),
    ('Deadline column in §35', '"Gate (priority)"', ''),
]:
    w('| %s | %s | %s |' % row)
w('')

# 7 gaps
w('## 7. Remaining gaps (honest list)')
w('')
w('1. **Ticket-level links were authored once, by hand.** They are checked against the plan text by the script, but a later edit to a ticket title or ID in §32 will not update them. Re-run the script after any change to §32.')
if uncited:
    w('2. **Tickets not cited by any F, D or R row** (they carry their own acceptance criteria and may be fine): ' + ', '.join(uncited) + '.')
else:
    w('2. Every ticket from LUX-010 to LUX-066 is cited by at least one F, D or R row.')
w('3. Part 2 §10 (data model), §14 (storefront) and §17 (SEO) were re-audited after the first rebuild: 22 findings RA-01…RA-22 in `09_REAUDIT_10_14_17.md`, fixed in v4.1. That pass was a read-through and cross-check, not a test of running code. Part 1 §0–§21, §23 and §24 were re-audited afterwards: 31 findings P1-01…P1-28 and P2-01…P2-03 in `10_REAUDIT_PART1.md`.')
w('4. **Part 1 §1–§21** received targeted edits only (principles, ADR names, phases and gates, AGENTS.md, §15 pointer). Part 1 §22 is generated.')
w('5. **Not priced:** the Launch infrastructure tier. AWS Mumbai prices were not re-verified.')
w('6. **Legal and tax items** tagged [Open] stay open until a qualified professional signs (R-32).')
w('7. **External fact verification** used search summaries, not full primary pages, for several items (`06_EXTERNAL_FACT_VERIFICATION.md`).')
w('8. **No Sunsky call was made** at any point, so every F-fact is as good as the audit that measured it. S-13, S-15 and T-01 are the evidence that matters most.')
w('9. **Nothing is approved.** The recommended architecture (ADR-001 to ADR-006), the fulfilment model, the budget and every legal position need the Owner or the named professional.')
w('')

open(OUT, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
print('wrote', OUT, len(L), 'lines')
print('tickets', len(tickets), 'decisions', len(decisions), 'risks', len(risks), 'tests', len(tests))
print('register', dict(by_cat), dict(by_pri))
print('findings', dict(stat_counts), dict(sev_counts))
print('uncited tickets', uncited)
