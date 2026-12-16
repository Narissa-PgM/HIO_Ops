#!/usr/bin/env python3
"""Offline test of the refresh pipeline with fixture pages: success, change detection,
a failed source keeping its last good data, persistence between runs, and the privacy scan."""
import json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
def key(url): return re.sub(r'[^A-Za-z0-9]+', '_', url)[:150]
def fx(d, url, body):
    with open(os.path.join(d, key(url)), 'w', encoding='utf-8') as f: f.write(body)
RSS = '''<?xml version="1.0"?><rss version="2.0"><channel><title>HUIT Status - Incident History</title>
<item><title>HarvardKey login delays</title><description>&lt;p&gt;Investigating - Some users see delays signing in with HarvardKey.&lt;/p&gt;</description><pubDate>{d1}</pubDate><link>https://status.huit.harvard.edu/incidents/a1</link><guid>a1</guid></item>
<item><title>Phone maintenance</title><description>&lt;p&gt;Completed - maintenance completed.&lt;/p&gt;</description><pubDate>Mon, 07 Dec 2026 10:00:00 -0500</pubDate><link>https://status.huit.harvard.edu/incidents/a0</link><guid>a0</guid></item>
</channel></rss>'''
FR = {'count': 2, 'results': [{'document_number': '2026-20660', 'title': 'Optional Practical Training Fees', 'type': 'Proposed Rule', 'publication_date': '2026-10-08', 'agencies': [{'name': 'Homeland Security Department'}], 'html_url': 'https://www.federalregister.gov/d/2026-20660'},
                              {'document_number': '2026-99999', 'title': 'Test notice about SEVIS fees', 'type': 'Notice', 'publication_date': '2026-12-15', 'agencies': [{'name': 'Homeland Security Department'}], 'html_url': 'https://www.federalregister.gov/d/2026-99999'}]}
def news(extra=''):
    items = extra + ''.join(f'<div><a href="/news/2026/{m:02d}/item-{m}">News item number {m}</a><span>November {m}, 2026</span></div>' for m in range(1, 6))
    return f'<html><body><main>{items}</main></body></html>'
STATS = '<html><body><nav>menu</nav><main><p>{n} international students and scholars</p><p>5,627 international students</p><p>4,531 international scholars</p><p>150 countries</p>' + 'x ' * 150 + '</main></body></html>'
OIRA = '<html><body><a href="https://oira.harvard.edu/files/2026/11/enrollment_intl_summary_2026-27.pdf">PDF</a> Updated: 11/24/26</body></html>'
PAGE = '<html><body><main>' + 'Reference page text. ' * 40 + '{v}</main></body></html>'
WATCH = ['https://hr.harvard.edu/holiday-calendar', 'https://www.hio.harvard.edu/news/2026/12/hio-office-closures-winter-travel-info', 'https://registrar.fas.harvard.edu/calendars', 'https://gsas.harvard.edu/policy/academic-calendar', 'https://privsec.harvard.edu/classify-risk', 'https://studyinthestates.dhs.gov/schools/maintaining-accurate-sevis-records']
def fr_urls():
    sys.path.insert(0, os.path.join(ROOT, 'scripts')); import refresh_public_data as R, datetime as dt, urllib.parse
    since = (R.NOW - dt.timedelta(days=180)).date().isoformat(); out = []
    for term in R.FR_TERMS:
        q = [('per_page', '50'), ('order', 'newest'), ('conditions[term]', term), ('conditions[publication_date][gte]', since)] + [('conditions[agencies][]', a) for a in R.FR_AGENCIES]
        q += [('fields[]', f) for f in ['document_number', 'title', 'type', 'publication_date', 'agencies', 'html_url', 'abstract', 'effective_on', 'comments_close_on']]
        out.append('https://www.federalregister.gov/api/v1/documents.json?' + urllib.parse.urlencode(q))
    return out
def write_fixtures(d, sponsored='10,158', news_extra='', page_v='v1', drop=()):
    import email.utils, datetime as dt
    fx(d, 'https://status.huit.harvard.edu/history.rss', RSS.replace('{d1}', email.utils.format_datetime(dt.datetime.now(dt.timezone.utc))))
    for u in fr_urls(): fx(d, u, json.dumps(FR))
    fx(d, 'https://www.hio.harvard.edu/news', news(news_extra))
    fx(d, 'https://www.hio.harvard.edu/statistics', STATS.replace('{n}', sponsored))
    fx(d, 'https://oira.harvard.edu/factbook/fact-book-enrollment/', OIRA)
    for u in WATCH: fx(d, u, PAGE.replace('{v}', page_v))
    for u in drop:
        p = os.path.join(d, key(u))
        if os.path.exists(p): os.remove(p)
def run(args):
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'refresh_public_data.py')] + args, capture_output=True, text=True)
    assert r.returncode == 0, r.stderr; return json.loads(r.stdout.strip().splitlines()[-1])
def main():
    t = tempfile.mkdtemp(); fx1, fx2 = os.path.join(t, 'fx1'), os.path.join(t, 'fx2'); os.makedirs(fx1); os.makedirs(fx2)
    out1, snap = os.path.join(t, 'out1'), os.path.join(t, 'snap')
    shutil.copytree(os.path.join(ROOT, 'data'), out1); os.makedirs(snap)
    write_fixtures(fx1)
    r1 = run(['--previous', snap, '--out', out1, '--force', '--fixtures', fx1])
    assert not r1['failed'], r1
    st = json.load(open(os.path.join(out1, 'system-status.json')))
    assert st['items'][0]['title'] == 'HarvardKey login delays' and st['affectsHIO'], 'open HarvardKey incident should be flagged'
    pu = json.load(open(os.path.join(out1, 'policy-updates.json')))
    ids = {i['id']: i['review']['status'] for i in pu['items']}
    assert ids['2026-99999'] == 'Pending review' and ids['2026-20660'] == 'Verified' and '2026-14439' in ids, ids
    print('run 1 ok:', r1)
    # run 2: snapshot = run 1 output; news has a new closure item, statistics changed, one page down, one reference page changed
    shutil.copytree(out1, snap, dirs_exist_ok=True)
    out2 = os.path.join(t, 'out2'); shutil.copytree(os.path.join(ROOT, 'data'), out2)
    write_fixtures(fx2, sponsored='10,402', news_extra='<div><a href="/news/2027/01/new-office-hours">New office hours for January</a><span>January 2, 2027</span></div>', page_v='v2', drop=['https://oira.harvard.edu/factbook/fact-book-enrollment/'])
    r2 = run(['--previous', snap, '--out', out2, '--force', '--fixtures', fx2])
    reg = json.load(open(os.path.join(out2, 'source-register.json')))['sources']
    assert 'oira' in r2['failed'] and reg['oira'].get('lastError') and reg['oira'].get('lastSuccess'), 'failed source keeps its last success'
    ps = json.load(open(os.path.join(out2, 'public-statistics.json')))
    assert ps['hio']['approved']['sponsored'] == 10158 and ps['hio']['detected']['sponsored'] == 10402 and ps['hio']['review']['status'] == 'Pending review', ps['hio']
    nw = json.load(open(os.path.join(out2, 'hio-news.json')))
    assert nw['items'][0]['new'] and nw['items'][0]['serviceHours'], nw['items'][0]
    assert reg['hrcal']['validation'] == 'Pending review', 'changed reference page needs review'
    print('run 2 ok:', r2)
    # run 3: no --force, so cadence gating skips sources checked minutes ago
    shutil.copytree(out2, snap, dirs_exist_ok=True)
    r3 = run(['--previous', snap, '--out', out2, '--fixtures', fx2])
    assert set(r3['skipped']) >= {'hiostats', 'hrcal', 'privsec'} and 'oira' in r3['skipped'] or 'oira' in r3['failed'], r3
    print('run 3 ok (cadence):', r3)
    # bundle and privacy scan
    subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'build_public_js.py'), out2, os.path.join(t, 'public-data.js')], check=True, capture_output=True)
    site = os.path.join(t, 'site'); os.makedirs(site); open(os.path.join(site, 'x.json'), 'w').write('{"id": "N0034417721"}')
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'privacy_scan.py'), site], capture_output=True, text=True)
    assert r.returncode == 1 and 'SEVIS ID' in r.stdout, r.stdout
    print('privacy scan blocks a real-looking SEVIS ID: ok')
    shutil.rmtree(t); print('ALL TESTS PASSED')
main()
