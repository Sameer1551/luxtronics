"""Helper for the Phase 6 rebuild: exact, single-match replacements with a loud failure."""
import sys

class Doc:
    def __init__(self, path):
        self.path = path
        self.text = open(path, encoding='utf-8').read()
        self.n = 0

    def rep(self, old, new, count=1):
        c = self.text.count(old)
        if c != count:
            raise SystemExit(f"PATCH FAILED ({c} matches, expected {count}): {old[:90]!r}")
        self.text = self.text.replace(old, new)
        self.n += 1

    def save(self):
        open(self.path, 'w', encoding='utf-8').write(self.text)
        print(f"{self.path}: {self.n} replacements applied, {len(self.text.splitlines())} lines")
