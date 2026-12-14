"""Regenerate Part 1 section 22 (and the AGENTS.md project rules in section 20.1) from Part 2 v4.

Usage:  python build_part1.py            # rewrites the generated parts of Part 1 v2
        python build_part1.py --check    # writes nothing; exits 1 if Part 1 is out of date

The generated block is Part 2 section 8 to section 30 plus section 32, unchanged except that
numbered headings are prefixed "Part 2 §" so they never collide with Part 1's own sections.
"""
import re
import sys

DOCS = r'c:\Users\siddh\OneDrive\Desktop\New folder (2)\docs'
P2 = DOCS + r'\Luxtronics_Part_2_Complete_Master_Project_Plan_v4.md'
P1 = DOCS + r'\Luxtronics_Part_1_Developer_Implementation_Handbook_v2.md'

BEGIN = '<!-- BEGIN GENERATED FROM PART 2 -->'
END = '<!-- END GENERATED FROM PART 2 -->'
AG_BEGIN = '# BEGIN GENERATED from Part 2 section 31.4'
AG_END = '# END GENERATED'
HEAD = re.compile(r'^(#{2,4}) (\d+(?:\.\d+)?[a-z]?)(\.?) (.*)$')


def read(p):
    return open(p, encoding='utf-8').read()


def slice_part2(t):
    a = t.index('\n## 8. System architecture') + 1
    b = t.index('\n## 31. Team, process and governance') + 1
    c = t.index('\n## 32. Roadmap, phases and tickets') + 1
    d = t.index('\n---\n\n## 33. Budget and running costs') + 1
    return t[a:b] + t[c:d]


def retitle(block):
    out, fence = [], False
    for line in block.split('\n'):
        if line.startswith('```'):
            fence = not fence
        m = None if fence else HEAD.match(line)
        if m:
            line = f'{m.group(1)} Part 2 §{m.group(2)}{m.group(3)} {m.group(4)}'
        out.append(line)
    return '\n'.join(out)


def unretitle(block):
    out, fence = [], False
    for line in block.split('\n'):
        if line.startswith('```'):
            fence = not fence
        if not fence:
            line = re.sub(r'^(#{2,4}) Part 2 §', r'\1 ', line)
        out.append(line)
    return '\n'.join(out)


def agents_rules(t):
    a = t.index('### 31.4 Rules for AI coding assistants')
    b = t.index('### 31.5 Documents to maintain')
    body = t[a:b]
    start = body.index('\n1. ') + 1
    rules = body[start:].strip('\n')
    return rules.replace('**', '')


def build(p1, p2):
    generated = retitle(slice_part2(p2))
    a = p1.index(BEGIN) + len(BEGIN)
    b = p1.index(END)
    p1 = p1[:a] + '\n\n' + generated.strip('\n') + '\n\n' + p1[b:]
    if '<<P2_AGENTS_RULES>>' in p1:
        p1 = p1.replace('<<P2_AGENTS_RULES>>', f'{AG_BEGIN}\n<<P2_AGENTS_RULES>>\n{AG_END}')
    pat = re.compile(re.escape(AG_BEGIN) + r'\n.*?\n' + re.escape(AG_END), re.S)
    rules = agents_rules(p2)
    p1, n = pat.subn(lambda m: f'{AG_BEGIN}\n{rules}\n{AG_END}', p1)
    if n != 1:
        raise SystemExit(f'AGENTS rules block not found exactly once ({n})')
    return p1


if __name__ == '__main__':
    p1, p2 = read(P1), read(P2)
    new = build(p1, p2)
    if '--check' in sys.argv:
        if new != p1:
            print('Part 1 section 22 is OUT OF DATE: run build_part1.py')
            sys.exit(1)
        print('Part 1 section 22 matches Part 2.')
        sys.exit(0)
    open(P1, 'w', encoding='utf-8').write(new)
    print(f'Part 1 rebuilt: {len(new.splitlines())} lines; generated block {len(slice_part2(p2).splitlines())} lines')
