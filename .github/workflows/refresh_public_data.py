#!/usr/bin/env python3
"""Refresh the public data layer of the HIO operations work sample.

Four integration methods, kept apart on purpose:
  Automated feed      HUIT status RSS, Federal Register API   -> new records collected
  Change monitoring   HIO News, HIO Statistics, OIRA          -> changes detected, held for review
  Reviewed reference  calendars, holidays, policy pages       -> page fingerprint watched; values edited by a person
  Authorized integration (HIO systems, School records, HART, Oracle) -> never fetched here

Safeguards
  * Persistence: the previous run's files are read from --previous (the public-data-snapshots branch),
    because a GitHub Actions runner keeps nothing between runs.
  * A source that fails or fails validation keeps its last good data; its freshness ages and the page shows it.
  * Nothing detected becomes an instruction: new rules, changed statistics and changed calendars are marked
    "Pending review" until a person records a decision in data/reviews.json.
  * Polite fetching: one identified request per page, cadence gating, OIRA's 30-second crawl delay.
  * Standard library only, so the workflow needs no installs.

Usage
  python scripts/refresh_public_data.py --previous snapshot/data --out data [--force] [--fixtures tests/fixtures]
"""
import argparse, datetime as dt, hashlib, html, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser

UA = 'HIO-operations-work-sample-refresh/1.0 (public work sample; github.com/Narissa-PgM)'
NOW = dt.datetime.now(dt.timezone.utc)
CADENCE_H = {'hourly': 1, 'daily': 20, 'weekly': 6 * 24, 'monthly': 27 * 24, 'quarterly': 85 * 24}
FIXTURES = None
LAST_HOST_HIT = {}
CRAWL_DELAY = {'oira.harvard.edu': 30}


def iso(t=None):
    return (t or NOW).replace(microsecond=0).isoformat().replace('+00:00', 'Z')


def fetch(url, timeout=30):
    """GET with an identifying user agent. In tests, answers come from --fixtures."""
    if FIXTURES is not None:
        key = re.sub(r'[^A-Za-z0-9]+', '_', url)[:150]
        path = os.path.join(FIXTURES, key)
        if not os.path.exists(path):
            raise IOError('no fixture for ' + url)
        with open(path, 'rb') as f:
            return f.read().decode('utf-8', 'replace')
    host = urllib.parse.urlparse(url).netloc
    wait = CRAWL_DELAY.get(host, 2) - (time.time() - LAST_HOST_HIT.get(host, 0))
    if wait > 0:
        time.sleep(wait)
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        LAST_HOST_HIT[host] = time.time()
        if r.status != 200:
            raise IOError(f'HTTP {r.status}')
        return r.read().decode('utf-8', 'replace')


class TextOnly(HTMLParser):
    """Visible text of a page, for fingerprints and number extraction."""
    def __init__(self):
        super().__init__(); self.out = []; self.skip = 0
    def handle_starttag(self, tag, a):
        if tag in ('script', 'style', 'noscript', 'svg'): self.skip += 1
    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'noscript', 'svg') and self.skip: self.skip -= 1
    def handle_data(self, d):
        if not self.skip and d.strip(): self.out.append(d.strip())


def visible_text(page):
    p = TextOnly(); p.feed(page); return re.sub(r'\s+', ' ', ' '.join(p.out))


def main_text(page):
    """Main content only, so menus and footers don't trigger false 'changed' alarms."""
    m = re.search(r'<main\b.*?</main>', page, flags=re.S | re.I)
    return visible_text(m.group(0) if m else page)


def fingerprint(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()[:16]


# ---------------- automated feeds ----------------
SYSTEM_WORDS = ['ISSM', 'ISD', 'SEVIS', 'HarvardKey', 'Harvard Key', 'Oracle', 'HART', 'SharePoint', 'Outlook', 'Email', 'Teams', 'OneDrive', 'VPN', 'Duo', 'Zoom', 'PeopleSoft', 'my.harvard']


def huit_status(prev):
    xml = fetch('https://status.huit.harvard.edu/history.rss')
    root = ET.fromstring(xml)
    items = []
    for it in root.iter('item'):
        g = lambda k: (it.findtext(k) or '').strip()
        try:
            when = parsedate_to_datetime(g('pubDate')).astimezone(dt.timezone.utc)
        except Exception:
            continue
        desc = visible_text(html.unescape(g('description')))[:400]
        title = g('title')
        end = g('maintenanceEndDate')
        resolved = bool(re.search(r'\b(resolved|completed)\b', desc, re.I))
        items.append({'title': title, 'link': g('link'), 'guid': g('guid') or g('link'), 'published': iso(when), 'maintenanceEnd': end,
                      'summary': desc, 'resolved': resolved,
                      'systems': sorted({w for w in SYSTEM_WORDS if re.search(r'\b' + re.escape(w) + r'\b', title + ' ' + desc, re.I)})})
    if not items:
        raise ValueError('RSS parsed but held no items')
    items.sort(key=lambda x: x['published'], reverse=True)   # the feed is not in date order
    recent = [i for i in items if not i['resolved'] and (NOW - dt.datetime.fromisoformat(i['published'].replace('Z', '+00:00'))).days <= 3]
    return {'items': items[:25], 'open': recent, 'affectsHIO': [i for i in recent if set(i['systems']) & {'ISSM', 'ISD', 'SEVIS', 'HarvardKey', 'Harvard Key', 'Oracle', 'HART'}]}


FR_AGENCIES = ['homeland-security-department', 'u-s-immigration-and-customs-enforcement']   # slugs verified Dec 2026
FR_TERMS = ['"duration of status"', 'SEVIS', '"practical training"', '"exchange visitor"', '"H-1B"', '"F-1"']
# The search is broad; keep only items about students, scholars and their employment (checked on title and abstract)
FR_RELEVANT = re.compile(r'\b(students?|scholars?|exchange visitors?|SEVIS|SEVP|F-1|J-1|M-1|F and J|H-1B|practical training|OPT|duration of status|nonimmigrant workers?|employment authorization|premium processing|specialty occupation|academic|universit(y|ies)|schools?)\b', re.I)


def federal_register(prev):
    since = (NOW - dt.timedelta(days=180)).date().isoformat()
    found = {}
    for term in FR_TERMS:
        q = [('per_page', '50'), ('order', 'newest'), ('conditions[term]', term), ('conditions[publication_date][gte]', since)]
        q += [('conditions[agencies][]', a) for a in FR_AGENCIES]
        for f in ['document_number', 'title', 'type', 'publication_date', 'agencies', 'html_url', 'abstract', 'effective_on', 'comments_close_on']:
            q.append(('fields[]', f))
        data = json.loads(fetch('https://www.federalregister.gov/api/v1/documents.json?' + urllib.parse.urlencode(q)))
        if 'results' not in data and 'count' not in data:
            raise ValueError('unexpected Federal Register reply')
        for d in data.get('results', []) or []:
            n = d.get('document_number')
            if not FR_RELEVANT.search((d.get('title') or '') + ' ' + (d.get('abstract') or '')):
                continue
            if n and n not in found:
                found[n] = {'id': n, 'title': d.get('title', ''), 'type': d.get('type', ''), 'published': d.get('publication_date', ''),
                            'agencies': [a.get('name', '') for a in d.get('agencies', []) if isinstance(a, dict)], 'url': d.get('html_url', ''),
                            'abstract': (d.get('abstract') or '')[:500], 'effective': d.get('effective_on'), 'commentsClose': d.get('comments_close_on'), 'term': term}
    return {'items': sorted(found.values(), key=lambda x: x['published'], reverse=True)}


# ---------------- change monitoring ----------------
def hio_news(prev):
    page = fetch('https://www.hio.harvard.edu/news')
    items, seen = [], set()
    for m in re.finditer(r'<a[^>]+href="(/news/(\d{4})/(\d{2})/[^"#?]+)"[^>]*>(.*?)</a>', page, flags=re.S):
        url, title = 'https://www.hio.harvard.edu' + m.group(1), visible_text(m.group(4))
        if url in seen or len(title) < 6:
            continue
        seen.add(url)
        near = page[m.end():m.end() + 400]
        dm = re.search(r'(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}),? (\d{4})', near)
        date = dt.datetime.strptime(f'{dm.group(1)} {dm.group(2)} {dm.group(3)}', '%B %d %Y').date().isoformat() if dm else f'{m.group(2)}-{m.group(3)}'
        items.append({'title': html.unescape(title), 'url': url, 'date': date,
                      'serviceHours': bool(re.search(r'closure|closed|hours|holiday|winter break', title, re.I))})
    if len(items) < 3:
        raise ValueError('fewer than 3 news items found: page layout may have changed')
    return {'items': items[:20], 'fingerprint': fingerprint(' '.join(i['url'] for i in items[:20]))}


STAT_PATTERNS = {
    'sponsored': r'([\d,]{4,})\s+(?:visa[- ]sponsored|international students and scholars)',
    'students': r'([\d,]{3,})\s+international students(?! and scholars)',
    'scholars': r'([\d,]{3,})\s+international scholars',
    'countries': r'(\d{2,3})\s+countries'}


def hio_stats(prev):
    text = main_text(fetch('https://www.hio.harvard.edu/statistics'))
    found = {k: int(m.group(1).replace(',', '')) for k, p in STAT_PATTERNS.items() for m in [re.search(p, text, re.I)] if m}
    if len(found) < 2:
        raise ValueError('statistics page no longer shows the expected figures')
    return {'detected': found, 'fingerprint': fingerprint(text)}


def oira(prev):
    page = fetch('https://oira.harvard.edu/factbook/fact-book-enrollment/')
    pdfs = sorted(set(re.findall(r'https?://oira\.harvard\.edu/files/[^"\']+?enrollment_intl[^"\']*?\.pdf', page)))
    upd = sorted(set(re.findall(r'[Uu]pdated:?\s*(\d{1,2}/\d{1,2}/\d{2,4})', page)))
    if not pdfs:
        raise ValueError('no international enrollment PDF link found')
    return {'pdfs': pdfs, 'updated': upd, 'fingerprint': fingerprint(' '.join(pdfs + upd))}


# ---------------- reviewed reference pages: watch only ----------------
WATCH = {
    'hrcal': ['https://hr.harvard.edu/holiday-calendar'],
    'hiohours': ['https://www.hio.harvard.edu/news/2026/12/hio-office-closures-winter-travel-info'],
    'acad': ['https://registrar.fas.harvard.edu/calendars', 'https://gsas.harvard.edu/policy/academic-calendar'],
    'privsec': ['https://privsec.harvard.edu/classify-risk'],
    'regs': ['https://studyinthestates.dhs.gov/schools/maintaining-accurate-sevis-records']}


def watch(urls):
    def run(prev):
        texts = [main_text(fetch(u)) for u in urls]
        if any(len(t) < 200 for t in texts):
            raise ValueError('page came back nearly empty')
        return {'fingerprint': fingerprint('\n'.join(texts)), 'pages': urls}
    return run


# Harvard pages that refused GitHub's servers with HTTP 403 on Dec 16, 2026. They are checked by a person
# each month instead; the dashboard shows the date of that check. Use --manual to try them from a computer
# where they load (never by disguising the request).
MANUAL = {'hionews', 'hiostats', 'hrcal', 'hiohours', 'acad', 'privsec'}

SOURCES = {
    'huit': ('Automated feed', 'daily', huit_status, 'system-status.json'),
    'fedreg': ('Automated feed', 'daily', federal_register, 'policy-updates.json'),
    'hionews': ('Change monitoring', 'daily', hio_news, 'hio-news.json'),
    'hiostats': ('Change monitoring', 'weekly', hio_stats, None),
    'oira': ('Change monitoring', 'weekly', oira, None),
    **{k: ('Reviewed reference', 'quarterly' if k in ('privsec', 'regs') else 'monthly', watch(v), None) for k, v in WATCH.items()}}


def load(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def due(entry, cadence, force):
    if force or not entry.get('lastAttempt'):
        return True
    last = dt.datetime.fromisoformat(entry['lastAttempt'].replace('Z', '+00:00'))
    return (NOW - last).total_seconds() / 3600 >= CADENCE_H[cadence]


def main():
    global FIXTURES
    ap = argparse.ArgumentParser()
    ap.add_argument('--previous', default='snapshot/data', help='last successful data folder (from the snapshot branch)')
    ap.add_argument('--out', default='data')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--fixtures')
    ap.add_argument('--only', help='comma-separated source ids')
    ap.add_argument('--manual', action='store_true', help='also try the sources normally checked by hand')
    a = ap.parse_args()
    FIXTURES = a.fixtures
    os.makedirs(a.out, exist_ok=True)
    # start from the previous snapshot, then the committed seed files: nothing is ever replaced by an empty result
    reg = load(os.path.join(a.previous, 'source-register.json'), None) or load(os.path.join(a.out, 'source-register.json'), {'sources': {}, 'runs': []})
    reviews = load(os.path.join(a.out, 'reviews.json'), {})      # human decisions, committed by a person
    files = {}
    for fn in ['system-status.json', 'policy-updates.json', 'hio-news.json', 'public-statistics.json']:
        files[fn] = load(os.path.join(a.previous, fn), None) or load(os.path.join(a.out, fn), {})
    only = set(a.only.split(',')) if a.only else None
    run = {'at': iso(), 'ok': [], 'failed': [], 'skipped': [], 'changed': []}
    for sid, (method, cadence, fn, outfile) in SOURCES.items():
        if only and sid not in only:
            continue
        e = reg['sources'].setdefault(sid, {})
        e.update({'method': method, 'cadence': cadence})
        if sid in MANUAL and not a.manual:
            e.update({'method': 'Reviewed reference', 'byHand': True, 'note': 'Harvard’s site refuses automated requests from cloud servers, so a person checks it each month.'})
            e.pop('lastError', None); e.pop('lastErrorAt', None)
            run['skipped'].append(sid); continue
        if not due(e, cadence, a.force):
            run['skipped'].append(sid); continue
        e['lastAttempt'] = iso()
        try:
            res = fn(files)
        except Exception as ex:                       # keep the last good data; the page shows it aging
            e.update({'lastError': f'{type(ex).__name__}: {ex}'[:300], 'lastErrorAt': iso()})
            run['failed'].append(sid); continue
        e.pop('lastError', None)
        e['lastSuccess'] = iso()
        old_fp = e.get('fingerprint')
        new_fp = res.get('fingerprint')
        if new_fp:
            e['fingerprint'] = new_fp
        changed = bool(old_fp and new_fp and old_fp != new_fp)
        if sid == 'huit':
            files['system-status.json'] = dict(res, source='https://status.huit.harvard.edu/history.rss', refreshed=iso())
            e['validation'] = 'Verified'          # published status messages, shown as published
        elif sid == 'fedreg':
            old = {i['id']: i for i in files['policy-updates.json'].get('items', [])}
            for i in res['items']:
                r = reviews.get(i['id']) or old.get(i['id'], {}).get('review')
                i['review'] = r or {'status': 'Pending review'}
                if i['id'] not in old:
                    run['changed'].append('fedreg:' + i['id'])
            keep = [o for k, o in old.items() if k not in {i['id'] for i in res['items']} and ((o.get('review') or {}).get('status') != 'Pending review' or FR_RELEVANT.search(o.get('title', '') + ' ' + o.get('abstract', '')))]   # never drop a reviewed item
            files['policy-updates.json'] = {'items': res['items'] + keep, 'refreshed': iso(), 'source': 'Federal Register API', 'note': 'Detected items are not guidance. Each waits for review by designated officials and the Office of the General Counsel.'}
            e['validation'] = 'Pending review' if any(i['review']['status'] == 'Pending review' for i in res['items']) else 'Verified'
        elif sid == 'hionews':
            old = {i['url'] for i in files['hio-news.json'].get('items', [])}
            for i in res['items']:
                i['new'] = i['url'] not in old and bool(old)
            files['hio-news.json'] = {'items': res['items'], 'refreshed': iso(), 'source': 'https://www.hio.harvard.edu/news'}
            if any(i['new'] for i in res['items']):
                run['changed'].append('hionews')
                e['validation'] = 'Pending review'
            elif 'validation' not in e:
                e['validation'] = 'Verified'
        elif sid in ('hiostats', 'oira'):
            ps = files['public-statistics.json']
            blk = ps.setdefault('hio' if sid == 'hiostats' else 'oira', {})
            blk['detected'] = res.get('detected') or {'pdfs': res.get('pdfs'), 'updated': res.get('updated')}
            blk['checked'] = iso()
            if changed or (sid == 'hiostats' and blk.get('approved') and any(blk['approved'].get(k) != v for k, v in res.get('detected', {}).items())):
                blk['review'] = {'status': 'Pending review', 'since': iso(), 'why': 'The published page changed. The approved figures stay on the dashboard until a person confirms the new ones.'}
                e['validation'] = 'Pending review'; run['changed'].append(sid)
            elif reviews.get(sid):
                e['validation'] = reviews[sid].get('status', 'Verified'); blk['review'] = reviews[sid]
            files['public-statistics.json'] = ps
        else:
            if changed:
                e['validation'] = 'Pending review'; e['changedAt'] = iso(); run['changed'].append(sid)
            elif reviews.get(sid):
                e['validation'] = reviews[sid].get('status', 'Verified'); e['reviewedAt'] = reviews[sid].get('date')
            e.setdefault('validation', 'Verified')
        run['ok'].append(sid)
    reg['runs'] = ([run] + reg.get('runs', []))[:60]
    reg['generated'] = iso()
    for fn, obj in files.items():
        with open(os.path.join(a.out, fn), 'w', encoding='utf-8') as f:
            json.dump(obj, f, indent=1, ensure_ascii=False)
    with open(os.path.join(a.out, 'source-register.json'), 'w', encoding='utf-8') as f:
        json.dump(reg, f, indent=1, ensure_ascii=False)
    print(json.dumps({k: run[k] for k in ('ok', 'failed', 'skipped', 'changed')}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
