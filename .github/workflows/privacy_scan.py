#!/usr/bin/env python3
"""Stop the deploy if anything that looks like real personal or government ID data is about to be published.
Synthetic test IDs (N-TEST-0001, DEP-1004-1) are allowed; real-looking formats are not."""
import os, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
PATTERNS = {
    'SEVIS ID': r'\bN\d{10}\b',
    'Social Security number': r'\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b',
    'USCIS receipt number': r'\b(?:EAC|WAC|LIN|SRC|IOE|MSC|YSC|NBC)\d{10}\b',
    'A-number': r'\bA-?\d{8,9}\b',
    'payment card number': r'\b(?:4\d{3}|5[1-5]\d{2}|3[47]\d{2})[ -]?\d{4}[ -]?\d{4}[ -]?\d{3,4}\b',
    'Harvard ID (HUID)': r'\bHUID[:#\s]*\d{8}\b'}
EXT = ('.html', '.js', '.json', '.csv', '.md', '.txt')
SKIP = {'.git', 'node_modules', 'snapshot', 'tests'}
bad = []
for dp, dn, fn in os.walk(ROOT):
    dn[:] = [d for d in dn if d not in SKIP]
    for n in fn:
        if not n.endswith(EXT) or n == 'privacy_scan.py':
            continue
        p = os.path.join(dp, n)
        with open(p, encoding='utf-8', errors='ignore') as f:
            t = f.read()
        for label, pat in PATTERNS.items():
            for m in re.finditer(pat, t):
                bad.append(f'{p}: {label}: {m.group(0)[:4]}…')
if bad:
    print('Privacy scan FAILED. Nothing was published.'); print('\n'.join(bad[:50])); sys.exit(1)
print('Privacy scan passed: no real-looking IDs found.')
