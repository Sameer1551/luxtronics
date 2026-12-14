"""Independent check that Part 1 section 22 is an exact copy of Part 2 section 8-30 and 32.

It does not import build_part1's build(); it re-derives the expected text separately, so a bug in the
builder cannot hide itself.
"""
import re
import sys
import difflib

DOCS = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs'
p2 = open(DOCS + r'\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md', encoding='utf-8').read()
p1 = open(DOCS + r'\Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md', encoding='utf-8').read()

# 1. the generated block, with headings put back, must equal the Part 2 slice
blk = p1[p1.index('<!-- BEGIN GENERATED FROM PART 2 -->') + len('<!-- BEGIN GENERATED FROM PART 2 -->'):p1.index('<!-- END GENERATED FROM PART 2 -->')]
back = []
fence = False
for line in blk.strip('\n').split('\n'):
    if line.startswith('```'):
        fence = not fence
    if not fence:
        line = re.sub(r'^(#{2,4}) Part 2 §', r'\1 ', line)
    back.append(line)
back = '\n'.join(back)

a = p2.index('\n## 8. System architecture') + 1
b = p2.index('\n## 31. Team, process and governance') + 1
c = p2.index('\n## 32. Roadmap, phases and tickets') + 1
d = p2.index('\n---\n\n## 33. Budget and running costs') + 1
expected = (p2[a:b] + p2[c:d]).strip('\n')

ok1 = back == expected
print('section 22 identical to Part 2 sections 8-30 and 32:', ok1)
if not ok1:
    for i, l in enumerate(difflib.unified_diff(expected.split('\n'), back.split('\n'), lineterm='', n=0)):
        print(l[:160])
        if i > 40:
            break

# 2. AGENTS rules identical
s = p2.index('### 31.4 Rules for AI coding assistants')
e = p2.index('### 31.5 Documents to maintain')
rules = p2[s:e][p2[s:e].index('\n1. ') + 1:].strip('\n').replace('**', '')
m = re.search(r'# BEGIN GENERATED from Part 2 section 31\.4\n(.*?)\n# END GENERATED', p1, re.S)
ok2 = bool(m) and m.group(1) == rules
print('AGENTS.md project rules identical to Part 2 section 31.4:', ok2)

# 3. section headings that exist in Part 2 sections 8-30, 32 all appear in Part 1
heads2 = re.findall(r'^#{2,4} (\d+(?:\.\d+)?[a-z]?\.? .*)$', expected, re.M)
missing = [h for h in heads2 if ('Part 2 §' + h) not in p1]
print('numbered headings copied:', len(heads2), 'missing:', len(missing))

# 4. no unresolved marker left
print('unresolved placeholder left:', '<<P2_AGENTS_RULES>>' in p1)
sys.exit(0 if (ok1 and ok2 and not missing and '<<P2_AGENTS_RULES>>' not in p1) else 1)
