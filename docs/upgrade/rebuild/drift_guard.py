"""Drift guard for the hand-edited part of Part 1 (everything outside the generated section 22 and the AGENTS block).

Fails (exit 1) if that text
  1. uses a folder, package or file pattern that Part 2 retired,
  2. cites "Part 2 §X" where §X is not a section of Part 2,
  3. cites an ID (D-, R-, T-, S-, C-, P-, X-, F, LUX-, ADR-, G) that Part 2 and the register do not define.
Read-only. Run:  PYTHONIOENCODING=utf-8 python drift_guard.py
"""
import re
import sys

DOCS = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs'
p1 = open(DOCS + r'\Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md', encoding='utf-8').read()
p2 = open(DOCS + r'\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md', encoding='utf-8').read()
reg = open(DOCS + r'\upgrade\04_MASTER_QUESTION_REGISTER.md', encoding='utf-8').read()

# hand-edited region only
gen = ('<!-- BEGIN GENERATED FROM PART 2 -->', '<!-- END GENERATED FROM PART 2 -->')
agents = ('# BEGIN GENERATED from Part 2 section 31.4', '# END GENERATED')
hand = p1
for b, e in (gen, agents):
    i = hand.index(b)
    j = hand.index(e, i) + len(e)
    hand = hand[:i] + '\n' * hand[i:j].count('\n') + hand[j:]

problems = []

# 1. retired names
retired = [
    (r'com\.luxtronics', 'package root is in.luxtronics'),
    (r'docs/adr/', 'ADR folder is docs/architecture/adr/'),
    (r'docs/(project|qa|integrations)\b', 'docs tree is Part 2 section 25.5'),
    (r'\bimporter/', 'there is no separate importer program'),
    (r'NNNN-title', 'ADR files are ADR-NNN-title.md'),
    (r'\bPostgreSQL 19\b', 'no PostgreSQL 19 claim'),
    (r'10\u201320 days|10-20 days', 'import range is 12 to 27 days'),
]
for n, line in enumerate(hand.split('\n'), 1):
    negated = re.search(r'\b(not|no|never|without)\b|forbid|replaces?', line, re.I)
    for pat, why in retired:
        if re.search(pat, line) and not (negated and pat in (r'\bPostgreSQL 19\b', r'10\u201320 days|10-20 days')):
            problems.append(f'line {n}: retired name /{pat}/ ({why})')

# 2. section references
heads = set()
for m in re.finditer(r'^#{1,4} (A\d+(?:\.\d+)?|\d+(?:\.\d+){0,2})[.\s]', p2, re.M):
    heads.add(m.group(1).rstrip('.'))
for n, line in enumerate(hand.split('\n'), 1):
    for m in re.finditer(r'Part 2 (?:§|section )([A-Z]?\d+(?:\.\d+){0,2})', line):
        ref = m.group(1)
        if ref not in heads:
            problems.append(f'line {n}: Part 2 §{ref} is not a heading in Part 2')
    # "Part 2 §13.2, §13.6" style continuations
    for m in re.finditer(r'Part 2 (?:§[A-Z]?\d+(?:\.\d+){0,2}(?:,? and |, |/)?)+', line):
        for r in re.findall(r'§([A-Z]?\d+(?:\.\d+){0,2})', m.group(0)):
            if r not in heads:
                problems.append(f'line {n}: Part 2 §{r} is not a heading in Part 2')

# 3. IDs
known = p2 + '\n' + reg
def defined(i):
    return re.search(r'(?<![A-Za-z0-9-])' + re.escape(i) + r'(?![0-9])', known) is not None
ids = set()
for m in re.finditer(r'(?<![A-Za-z0-9`/_.-])(LUX-\d{3}|ADR-\d{3}|[DRTSCPX]-\d{2}|F\d{1,2})(?![0-9A-Za-z-])', hand):
    ids.add((m.group(1), hand.count('\n', 0, m.start()) + 1))
for i, n in sorted(ids, key=lambda t: t[1]):
    if i.startswith('ADR-') and re.fullmatch(r'ADR-NNN', i):
        continue
    if not defined(i):
        problems.append(f'line {n}: {i} is not defined in Part 2 or the register')

print(f'hand-edited region: {hand.count(chr(10))} lines scanned, {len(heads)} Part 2 headings known, {len({i for i, _ in ids})} distinct IDs checked')
problems = list(dict.fromkeys(problems))
if problems:
    print(f'{len(problems)} problem(s):')
    for p in problems:
        print('  ' + p)
    sys.exit(1)
print('drift guard: no problems')
