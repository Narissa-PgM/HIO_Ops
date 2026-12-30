/* Demo data guard: the public work sample takes synthetic data only. Real-looking identifiers and real email addresses
   are flagged as they are typed and cannot be sent, saved or imported. Runs on every page, the student portal included. */
(() => {
  if (window.HIO_GUARD) return;
  const RULES = [
    [/\bN\d{10}\b/i, 'a SEVIS ID'], [/\b\d{3}-\d{2}-\d{4}\b/, 'a Social Security number'], [/\bA-?\d{8,9}\b/i, 'an A-number'],
    [/\b[A-Z]{1,2}\d{7,8}\b/, 'a passport number'], [/\b\d{11}\b/, 'an I-94 number'], [/\b(?:\d[ -]?){13,16}\b/, 'a card or account number'],
    [/[A-Z0-9._%+-]+@(?!example\.(?:edu|org|com)\b)(?!example-[a-z]+\.(?:edu|org|com)\b)[A-Z0-9.-]+\.[A-Z]{2,}/i, 'a real email address (use example.edu)']];
  const scan = t => { const s = String(t || ''); return RULES.filter(([rx]) => rx.test(s)).map(r => r[1]); };
  const NOTE = h => `This demo takes synthetic data only. Remove ${h.join(' and ')}.`;
  const TEXT = 'input:not([type]),input[type=text],input[type=search],input[type=email],textarea';
  const mark = el => { if (el.closest('.fm-q')) return [];   /* a guided form checks its own answers, and they stay in this browser */ const h = scan(el.value); let n = el.nextElementSibling && el.nextElementSibling.classList.contains('hg-warn') ? el.nextElementSibling : null;
    if (h.length) { el.setAttribute('data-guard-bad', '1'); el.setAttribute('aria-invalid', 'true'); if (!n) { n = document.createElement('span'); n.className = 'hg-warn'; n.setAttribute('role', 'alert'); el.after(n); } n.textContent = NOTE(h); }
    else { el.removeAttribute('data-guard-bad'); el.removeAttribute('aria-invalid'); if (n) n.remove(); } return h; };
  document.addEventListener('input', e => { if (e.target.matches && e.target.matches(TEXT)) mark(e.target); }, true);
  document.addEventListener('change', e => { const f = e.target; if (f.type === 'file' && f.files && f.files[0]) { const h = scan(f.files[0].name); if (h.length) { alertBox(f, `File name looks like real data: ${NOTE(h)} Rename it or use a blank sample file.`); f.value = ''; } } }, true);
  const alertBox = (near, t) => { let n = document.getElementById('hgAlert'); if (!n) { n = document.createElement('div'); n.id = 'hgAlert'; n.setAttribute('role', 'alert'); document.body.appendChild(n); } n.textContent = t; n.className = 'on'; clearTimeout(n._t); n._t = setTimeout(() => n.className = '', 6000); };
  /* any button near a flagged field does nothing until the field is fixed */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button,[type=submit],label.mx-btn'); if (!b) return;
    const scope = b.closest('dialog,form,.mx-f,.mx-wrap,.ra-f,.ra-adm,.au-res,.au-f,#ax,.stu-body,.xl-f,section,main') || document.body;
    const bad = [...scope.querySelectorAll(TEXT)].filter(x => mark(x).length);
    if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus(); alertBox(bad[0], NOTE(scan(bad[0].value))); }
  }, true);
  document.addEventListener('submit', e => { const bad = [...e.target.querySelectorAll(TEXT)].filter(x => mark(x).length); if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus(); alertBox(bad[0], NOTE(scan(bad[0].value))); } }, true);
  const st = document.createElement('style'); st.textContent = `.hg-warn{display:block;color:#a51c30;font-size:13px;font-weight:700;margin-top:3px}[data-guard-bad]{outline:2px solid #a51c30!important}
#hgAlert{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);z-index:2147483000;max-width:min(560px,calc(100% - 24px));background:#a51c30;color:#fff;font:700 14.5px/1.4 Cambria,Georgia,serif;border-radius:10px;padding:10px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}#hgAlert.on{opacity:1;transform:translate(-50%,0)}`;
  (document.head || document.documentElement).appendChild(st);
  /* rows from a file: the import code calls this before showing a preview */
  window.HIO_GUARD = {scan, rows: rows => { for (let i = 0; i < rows.length; i++) { const h = scan([].concat(rows[i]).join(' ')); if (h.length) return {row: i + 1, hits: h, note: `Row ${i + 1}: ${NOTE(h)} Nothing was loaded.`}; } return null; }};
})();
/* HIO work sample suite: one frame for every page.
   Same banner, navy masthead, page nav with a sub-index under each item, suite row, and one Full index with search across all pages.
   The work sample (index.html) already has this frame; on it this file only adds the other pages to its Full index and sets the suite row. */
(() => {
  const SUITE = {"index":[{"id":"overview","t":"Overview","n":"","p":[["sx-spring","Spring 2027 readiness"],["sx-5","Executive review"],["vx-map","The role at a glance"],["df-h","How the data flows"],["os-h","What goes out"],["geo-h","Country map"],["sx-first","First moves"],["sx-mv","Mission and values"]]},{"id":"r1","t":"Regulatory compliance and data integrity","n":"1","p":[["sx-pop","Populations"],["sx-trig","Early signals"],["sx-ci","Common issues"]]},{"id":"r2","t":"Business system ownership","n":"2","p":[["sx-sys","Systems HIO uses"],["sx-ven","Vendors"],["vendor-register","Vendor register"],["pm-cost","Cost and vendors"]]},{"id":"r3","t":"Data exchange with Schools","n":"3","p":[["xw","Record to form"],["sx-xw2","Crosswalk"],["sx-rec","Sample records"],["sx-trn","School training"]]},{"id":"r4","t":"Systems and processes modernization","n":"4","p":[["mod-crit","How I would evaluate options"],["a","Automation"],["sx-wf","Workflow management"],["pm","Program controls"],["pgm-benefits","Program benefits"],["pm-charter-h","Project controls"],["pm-wbs","Work breakdown"],["pm-raid-h","RAID log"],["pm-control","Change control"]]},{"id":"r5","t":"Data analytics and reporting","n":"5","p":[["m","Ten measures"],["sx-m-review","Review cadence"],["e","Seven reports"],["reporting-cadence","Reporting cadence"],["report-templates","Report templates"],["sx-out","Three-year outlook"],["ct-history","OIRA history"],["ct-country","Country PDF limits"]]},{"id":"r6","t":"Legal and compliance inquiries","n":"6","p":[["legal-flow","Request to release"]]},{"id":"r7","t":"Revenue and fee processes","n":"7","p":[["svc-cash","Service to cash"]]},{"id":"r8","t":"Dispute resolution","n":"8","p":[["dispute-case","Worked example"],["card-disputes","Card disputes"]]},{"id":"r9","t":"Process improvement","n":"9","p":[["improvement","Improvement backlog"],["service-catalog","Service catalog"],["nq","Newcomer queue"],["sx-ach","Keeping it achievable"],["sx-stress","Stress test"]]},{"id":"r10","t":"Team leadership","n":"10","p":[["sx-dev","Developing the team"],["training-matrix","Training"],["raci-h","RACI"],["term-staff","Term and student staff"]]},{"id":"r11","t":"Office operations","n":"11","p":[["sx-off","Office operations"],["sx-cont","Continuity"],["sx-rhy","Rhythm"],["sx-org","Partnership map"]]},{"id":"r12","t":"Data security","n":"12","p":[["sx-tier","Risk tiers"],["sx-risk","Risks"],["sx-ew","Early warning"]]},{"id":"plan","t":"First 90 days and outcomes","n":"","p":[["t","First 90 days"],["sx-cal","90-day calendar"],["gate-register","Gate register"],["wheel-h","Workload wheel"],["sx-swot","SWOT"],["r","Scope"],["role-rights","Decision rights"],["rd","Operating routine"],["sx-jc","Judgment calls"],["pb","Partners"],["sx-pol","Policy register"],["sx-dlr","Deadline register"],["sx-src","Data sources"],["sx-imp","When a source changes"],["sx-wcal","Winter calendars"],["sx-int","Inside Harvard"],["sx-dl","Downloads"]]}],"tracker":{"groups":[{"id":"today","t":"Today","d":"Today"},{"id":"r1","t":"1 · Regulatory compliance and data integrity","d":"Regulatory compliance and data integrity"},{"id":"r2","t":"2 · Business system ownership","d":"Business system ownership"},{"id":"r3","t":"3 · Data exchange with Schools","d":"Data exchange with Schools"},{"id":"r4","t":"4 · Systems and processes modernization","d":"Systems and processes modernization"},{"id":"r5","t":"5 · Data analytics and reporting","d":"Data analytics and reporting"},{"id":"r6","t":"6 · Legal and compliance inquiries","d":"Legal and compliance inquiries"},{"id":"r7","t":"7 · Revenue and fee processes","d":"Revenue and fee processes"},{"id":"r8","t":"8 · Dispute resolution","d":"Dispute resolution"},{"id":"r9","t":"9 · Process improvement","d":"Process improvement"},{"id":"r10","t":"10 · Team leadership","d":"Team leadership"},{"id":"r11","t":"11 · Office operations","d":"Office operations"},{"id":"r12","t":"12 · Data security","d":"Data security"},{"id":"plan","t":"My proposal","d":"My proposal"}],"pages":[{"id":"exec","g":"today","t":"Today","s":["Key numbers","Needs attention","Twelve responsibilities","Charts"]},{"id":"week","g":"today","t":"My week","s":["Escalated to this role","Follow-ups set","Weekly rhythm","Term calendar"]},{"id":"queue","g":"today","t":"Case queue","s":["Owners","Every open case","Export and upload"]},{"id":"inbox","g":"today","t":"Intake","s":["Sent through the HIO page","Email: how it sorts","Try it","Today’s queue","The rules","Safeguards","How HIO could run it"]},{"id":"roster","g":"today","t":"Find a person","s":["Search and filter"]},{"id":"person","g":"today","t":"One person","s":["Summary","Open cases","All cases"]},{"id":"mine","g":"today","t":"What the student sees","s":["What to do","Requests","Dates"]},{"id":"ask","g":"today","t":"What the student asks","s":["Ask a question","Who to contact","When stuck"]},{"id":"deadlines","g":"r1","t":"Federal deadlines","s":["Rules by date","Deadline register"]},{"id":"warn","g":"r1","t":"Early warning","s":["Warning signs","Cases to look at","Turnaround chart","Schools","96 scenarios","How it works"]},{"id":"deps","g":"r1","t":"Dependents","s":["Requirements","Dependent queue"]},{"id":"risks","g":"r1","t":"Risks and decisions","s":["Decisions waiting","Federal dates at risk","Schools falling behind","Policy register","Federal rules","Data sources"]},{"id":"rel","g":"r2","t":"Release gate","s":["Choose a release","Checklist"]},{"id":"sys","g":"r2","t":"Systems and vendors","s":["Every system"]},{"id":"arch","g":"r2","t":"What it runs on","s":["The map","Where each fact lives","How it is protected","What it costs","When to spend more","If something stops","What I would not buy"]},{"id":"flow","g":"r2","t":"How the data flows","s":["The diagram","What goes out"]},{"id":"reg","g":"r3","t":"Program list","s":["Start","The list","Ask for a new program","Five rules"]},{"id":"files","g":"r3","t":"School file check","s":["The file","Result"]},{"id":"match","g":"r3","t":"Nightly compare","s":["Start","Last night"]},{"id":"held","g":"r3","t":"Held forms","s":["Records on hold","One record"]},{"id":"schools","g":"r3","t":"Schools scorecard","s":["Every School","School table"]},{"id":"auto","g":"r4","t":"Automated workflows","s":["Live and simulated","Data health check","Reminders","Backup coverage"]},{"id":"tools","g":"r4","t":"Harvard tools","s":["Four tools","Follow one case","What each may hold"]},{"id":"dec","g":"r5","t":"Director decisions","s":["Six decision areas"]},{"id":"fcast","g":"r5","t":"Forecasts","s":["Registration outcomes","Control chart","Seasonal demand","Dispute aging"]},{"id":"reps","g":"r5","t":"Reports and map","s":["Open a report"]},{"id":"reqs","g":"r6","t":"Request log","s":["Counts","Requests","One request"]},{"id":"billing","g":"r7","t":"Billing and disputes","s":["Three channels","What an invoice carries","Hospital statements","Latest lines","By payer","Card fees","Disputes","Never on an invoice"]},{"id":"disp","g":"r8","t":"Disputes","s":["Counts","Hospital disputes","Work on one","Card disputes"]},{"id":"impr","g":"r9","t":"Improvement board","s":["The board","Add an idea"]},{"id":"play","g":"r9","t":"Case playbook","s":["By School"]},{"id":"sops","g":"r9","t":"Procedures","s":[]},{"id":"team","g":"r10","t":"Workload","s":["By person","Balance","Advisor handoffs","Overdue by type"]},{"id":"cap","g":"r10","t":"Capacity","s":["Scenarios","Assumptions","Winter closure"]},{"id":"raci","g":"r10","t":"RACI","s":["Every scenario","Where I am accountable"]},{"id":"onb","g":"r11","t":"People and office","s":["Who","Checklist","Office year"]},{"id":"acc","g":"r12","t":"Access review","s":["Counts","Accounts"]},{"id":"admin","g":"r12","t":"Records and access","s":["Who sees what","Shared appointments","Close a term and archive","Admin mode","Change log"]},{"id":"prop","g":"plan","t":"My proposal","s":["First 90 days","Decisions needed","Week one","Cost","The details"]}]},"tv":{"tabs":[{"k":"week","t":"To do this week"},{"k":"loop","t":"Team update"},{"k":"cal","t":"Calendar"},{"k":"sop","t":"Procedures"}],"teams":[{"k":"dr","t":"HIO Director","w":"Decisions, risks and federal dates","subs":{"week":["Needs the Director","Next 30 days","Dates that changed"],"loop":["Messages","What you hear and when","Weekly update","Email, when at risk","Plan on a page"],"cal":["Calendar","Update dates","Change log"],"sop":["All procedures"]}},{"k":"ad","t":"Associate Director","w":"The hub: weekly rhythm and every queue","subs":{"week":["Weekly routine","All queues","Next 30 days"],"loop":["Messages","Who hears what","Weekly update","Email, when at risk","Plan on a page"],"cal":["Calendar","Update dates","Change log"],"sop":["All procedures"]}},{"k":"v","t":"Advisors (DSO/ARO)","w":"Reviews, holds and follow-ups","subs":{"week":["My reviews","Follow-ups","Next 30 days"],"loop":["Messages","What you hear and when","Email, when at risk","Plan on a page"],"cal":["Calendar","Update dates","Change log"],"sop":["All procedures"]}},{"k":"o","t":"Operations team","w":"My queue, what is late, what is next","subs":{"week":["My queue","Before the recess","Next 30 days"],"loop":["Messages","What you hear and when","Email, when at risk","Plan on a page"],"cal":["Calendar","Update dates","Change log"],"sop":["All procedures"]}},{"k":"s","t":"School contacts","w":"Your School’s people and dates","subs":{"week":["Your School","Dates and deadlines","Next 30 days"],"loop":["Messages","What you hear and when","Monthly School report","Email, when at risk","Plan on a page"],"cal":["Calendar","Update dates","Change log"],"sop":["All procedures"]}}]}};
  if (!SUITE || window.__suiteFrame) return; window.__suiteFrame = true;
  const PAGE = typeof PAGES !== 'undefined' && typeof GROUPS !== 'undefined' ? 'tracker' : typeof TEAMS !== 'undefined' && typeof TABS !== 'undefined' ? 'tv' : document.querySelector('main > section[data-s]') ? 'index' : '';
  if (!PAGE) return;
  if (PAGE === 'tracker' && typeof STU_ID !== 'undefined' && STU_ID) return;      // a student's own page keeps its simple layout
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };

  /* ---------- the two dates a reader needs, and one reset for everything saved in this browser ---------- */
  const fmtD = d => { if (!d) return ''; const x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return x.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}); };
  const SIMD = (window.HIO_DATA && HIO_DATA.asOf) || '2026-12-10';
  const PUBD = window.HIO_PUBLIC && HIO_PUBLIC.register && HIO_PUBLIC.register.generated;
  /* a public source that failed its last refresh, or has aged past its cadence, is named with its last good date */
  const STALE = (() => { const P = window.HIO_PUBLIC, D = window.HIO_DATA; if (!P || !P.register || !D || !D.sources) return [];
    const RG = P.register.sources || {}, AGE = {daily: 72, weekly: 16 * 24, monthly: 70 * 24, quarterly: 130 * 24};
    return D.sources.filter(x => x.origin !== 'Synthetic' && x.access !== 'Restricted' && RG[x.id]).map(x => { const r = RG[x.id], ok = r.lastSuccess || r.lastVerified;
      const failed = !!r.lastErrorAt && (!r.lastSuccess || r.lastErrorAt > r.lastSuccess), old = !!ok && (Date.now() - Date.parse(ok)) / 36e5 > (AGE[x.cadence] || AGE.monthly);   // a source still waiting for its first run is not called stale
      return failed || old ? {n: x.name, ok, failed} : null; }).filter(Boolean); })();
  const staleLine = () => !STALE.length ? '' : ` · <span class="sf-stale" title="${E(STALE.map(x => `${x.n}: last good copy ${x.ok ? fmtD(x.ok) : 'none'}`).join('\n'))}">${STALE.length} source${STALE.length > 1 ? 's show' : ' shows'} an earlier copy</span>`;
  const dateLine = () => `<span class="sf-dl">Invented records, set on <b>${fmtD(SIMD)}</b> · <button type="button" class="sf-reset sf-about">About this data</button> <button type="button" class="sf-reset sf-clear" title="Clears the changes you made in this browser">Reset demo data</button></span>`;
  /* where the numbers come from, in one place */
  document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('.sf-about'))) return; let d = document.getElementById('sfAbout'); if (!d) { d = document.createElement('dialog'); d.id = 'sfAbout'; document.body.appendChild(d); d.addEventListener('click', x => { if (x.target === d || x.target.closest('[data-x]')) d.close(); }); }
    const S = ((window.HIO_DATA || {}).sources || []).filter(x => x.origin !== 'Synthetic' && x.access !== 'Restricted' && x.url), RG = ((window.HIO_PUBLIC || {}).register || {}).sources || {}, bad = new Set(STALE.map(x => x.n)); let ck = ''; try { ck = typeof snapCheck === 'function' ? (/differs/.test(snapCheck()) ? '<p class="ab-n">The totals do not match. Please use Reset demo data.</p>' : '<p class="ab-y"><b>✓ Totals checked.</b> The same totals appear on every page.</p>') : ''; } catch (x) {}
    d.innerHTML = `<div class="ab-h"><h2>About this data</h2><button type="button" data-x>Close</button></div>${ck}<div class="ab-2"><div><b>The records are invented</b><p>Every person, case and invoice is made up. All records are set on <b>${fmtD(SIMD)}</b>, so every page tells the same story.</p></div><div><b>The size is real</b><p>The sample is sized to the totals HIO publishes: <b>5,627 students</b> and <b>4,531 scholars</b>.</p></div></div><h3>Public sources${PUBD ? `, last refreshed ${fmtD(PUBD)}` : ''}</h3><ul>${S.map(x => { const r = RG[x.id] || {}, k = r.lastSuccess || r.lastVerified; return `<li><a href="${E(x.url)}" target="_blank" rel="noopener">${E(x.name)}</a><span>${k ? `${bad.has(x.name) ? 'Earlier copy, ' : ''}${fmtD(k)}` : 'Not copied yet'}</span></li>`; }).join('')}</ul><p>This is a work sample by Narissara Khomkhai for Requisition 004436SR. It is not an HIO or Harvard system.</p>`; d.showModal(); });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.sf-clear'); if (!b) return;
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Click again to clear your changes'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Reset demo data'; } }, 5000); return; }
    try { Object.keys(localStorage).filter(k => /^(hio-|tv-)/.test(k)).forEach(k => localStorage.removeItem(k)); ['hio-admin-on', 'stu-in'].forEach(k => sessionStorage.removeItem(k)); } catch (err) {}
    location.reload();
  });
  const DLCSS = `#sfAbout{width:min(780px,calc(100% - 28px));max-height:88vh;overflow:auto;padding:22px 28px 26px;font:17.5px/1.5 Cambria,Georgia,serif;color:#2b2a27;border:0;border-top:6px solid #a51c30}#sfAbout h2{margin:0;font-size:27px;color:#13243b}#sfAbout h3{font-size:20px;color:#13243b;margin:20px 0 4px}.ab-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.ab-h button{font:inherit;font-size:17px;padding:8px 18px;background:#fffcf4;border:1px solid #cdbf9d;border-radius:5px;cursor:pointer}.ab-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ab-2>div{background:#fdf3cf;padding:12px 18px}.ab-2 b{color:#13243b}#sfAbout p{margin:4px 0;max-width:none}.ab-y{background:#eef5ec;border-left:6px solid #1c6b50;padding:9px 14px;margin:0 0 14px!important}.ab-n{background:#fbe9e9;padding:9px 14px}#sfAbout ul{list-style:none;margin:0 0 14px;padding:0}#sfAbout li{display:flex;justify-content:space-between;gap:18px;border-bottom:1px solid #e3d8c0;padding:7px 0}#sfAbout li span{color:#5a5344;text-align:right;flex:none}#sfAbout a{color:#7c1626}@media(max-width:600px){.ab-2{grid-template-columns:1fr}#sfAbout li{display:block}#sfAbout li span{text-align:left}}.sf-dl{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 6px;justify-content:center}.sf-stale{color:inherit}.sf-reset{font:inherit;font-size:12px;border:1px solid #c9a96b;background:#fff;color:#6e4f19;border-radius:12px;padding:0 9px;cursor:pointer}.sf-reset[data-armed]{background:#a51c30;border-color:#a51c30;color:#fff}`;

  /* ---------- suite row: every page of the work sample, the current one highlighted ---------- */
  const LINKS = [['start', 'index.html#start', 'Start'], ['brief', 'index.html#brief', 'The brief'], ['stu', 'index.html?me=H1698&tab=forms', 'Student view'], ['tracker', 'index.html#exec', 'All the details'], ['tv', 'team-views.html', 'Team views'], ['pdf', 'HIO_Sample_Reports.pdf', 'Seven reports · PDF'], ['cp', 'career-profile.html', 'Career profile']];
  const suiteRow = (extra, skipSelf) => `<b>START HERE</b>${extra || ''}${LINKS.filter(([k]) => !(skipSelf && k === PAGE)).map(([k, h, t]) => k === PAGE ? `<a class="hot" href="${h}" aria-current="page">${t}</a>` : `<a href="${h}"${k === 'pdf' ? ' target="_blank" rel="noopener"' : ''}>${t}${/^(pdf|start|brief|tracker)$/.test(k) ? '' : ' ↗'}</a>`).join('')}`;

  /* ---------- Full index cards for each page ---------- */
  const txt = a => E(a.filter(Boolean).join(' ').toLowerCase());
  const cardsIndex = here => SUITE.index.map(s => {
    const h = id => here ? `#${id}` : `tracker.html?plan=1#${id}`;
    return `<div class="fx-card" data-txt="${txt(['full plan', s.t, s.n].concat(s.p.map(p => p[1])))}"><a class="fx-head" href="${h(s.id)}"><span>${s.n ? `<i>${E(s.n)}</i>` : '<i>Full plan</i>'}<b>${E(s.t)}</b></span></a><div class="fx-parts">${s.p.map(p => `<a href="${h(p[0])}">${E(p[1])}</a>`).join('')}</div></div>`;
  }).join('');
  const cardsTracker = here => SUITE.tracker.pages.map(p => {
    const g = SUITE.tracker.groups.find(x => x.id === p.g) || {t: ''};
    const head = here ? `<button type="button" class="fx-head" data-go="${p.id}">` : `<a class="fx-head" href="index.html#${p.id}">`;
    const part = (s, i) => here ? `<button type="button" data-go="${p.id}" data-sub="${i}">${E(s)}</button>` : `<a href="index.html#${p.id}/${i}">${E(s)}</a>`;
    return `<div class="fx-card" data-txt="${txt(['working tools', g.t, g.d, p.t].concat(p.s))}">${head}<span><i>${E(g.t)}</i><b>${E(p.t)}</b></span>${here ? '</button>' : '</a>'}<div class="fx-parts">${p.s.map(part).join('')}</div></div>`;
  }).join('');
  const cardsTV = here => SUITE.tv.teams.map(t => {
    const link = (tab, i, label) => here ? `<button type="button" data-sftv="${t.k}/${tab}/${i}">${E(label)}</button>` : `<a href="team-views.html#${t.k}/${tab}/${i}">${E(label)}</a>`;
    const parts = SUITE.tv.tabs.map(tb => (t.subs[tb.k] || []).map((s, i) => link(tb.k, i, (t.subs[tb.k].length > 1 ? tb.t + ': ' : '') + s)).join('')).join('');
    const head = here ? `<button type="button" class="fx-head" data-sftv="${t.k}/${SUITE.tv.tabs[0].k}/0">` : `<a class="fx-head" href="team-views.html#${t.k}/${SUITE.tv.tabs[0].k}/0">`;
    return `<div class="fx-card" data-txt="${txt(['team views', t.t].concat(SUITE.tv.tabs.map(tb => tb.t), Object.values(t.subs).flat()))}">${head}<span><i>Team views</i><b>${E(t.t)}</b></span>${here ? '</button>' : '</a>'}<div class="fx-parts">${parts}</div></div>`;
  }).join('');
  const GRP = {index: ['Full plan', 'tracker.html?plan=1', cardsIndex], tracker: ['Working tools', 'index.html', cardsTracker], tv: ['Team views', 'team-views.html', cardsTV]};
  const grpHead = (k, here) => `<h4 class="fx-grp" data-grp="${k}">${here ? 'On this page · ' : ''}${GRP[k][0]}${here ? '' : ` <a href="${GRP[k][1]}">Open ↗</a>`}</h4>`;
  const allCards = () => (PAGE === 'index' ? [] : [PAGE]).concat(['tracker', 'tv'].filter(k => k !== PAGE)).map(k => grpHead(k, k === PAGE) + `<div class="fx-set" data-grp="${k}">${GRP[k][2](k === PAGE)}</div>`).join('');
  const grpFilter = d => $$('.fx-set', d).forEach(set => { const any = $$('.fx-card', set).some(c => !c.hidden); set.hidden = !any; const h = $(`.fx-grp[data-grp="${set.dataset.grp}"]`, d); if (h) h.hidden = !any; });


  const ROWCSS = `
.top{overflow-x:clip}
.sf-row{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif}
.sf-row::before{content:"";position:absolute;top:0;bottom:0;left:calc(50% - 50vw);right:calc(50% - 50vw);background:#e8edf3;border-top:1px solid #cdd6e1;border-bottom:1px solid #cdd6e1;z-index:-1}
.sf-row>b{font-size:12px;letter-spacing:.08em;color:#13243b;margin-right:4px;white-space:nowrap}
.sf-row a{display:inline-flex;align-items:center;gap:6px;background:#fff;color:#13243b!important;border:1px solid #b9c6d6;border-radius:18px;padding:5px 14px!important;font-size:14px!important;text-decoration:none;white-space:nowrap;font-weight:400}
.sf-row a:hover{border-color:#13243b}
.sf-row a.hot,.sf-row .sf-ov a.on{background:#13243b!important;color:#fff!important;border-color:#13243b!important}
.sf-row .sf-ov{display:inline-flex;align-items:center;gap:0;margin:0!important}
.sf-row .sf-ov a{border-radius:18px 0 0 18px;border-right:0;padding-right:8px!important}
.sf-row .sf-ov .ni-c{display:inline-grid!important;place-items:center;align-self:stretch;background:#fff!important;border:1px solid #b9c6d6!important;border-left:0!important;border-radius:0 18px 18px 0;color:#13243b!important;padding:0 10px 0 4px!important;font-size:12px!important;cursor:pointer}
.sf-row .sf-ov a.on+.ni-c{background:#13243b!important;color:#fff!important;border-color:#13243b!important}
.sf-row .sf-ov a b{display:none}
@media(max-width:620px){.top,.sf-top{position:static!important}.sf-row{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.sf-row::-webkit-scrollbar{display:none}.sf-row a{font-size:13px!important;padding:4px 11px!important}}
@media print{.sf-row{display:none}}`;
  /* ================= work sample: extend its own Full index, keep its frame ================= */
  if (PAGE === 'index') {
    const css = el('style', '', `.fx-grp{grid-column:1/-1;margin:10px 0 0;font-size:15px;color:#13243b;border-bottom:2px solid #13243b;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline}.fx-grp a{font-size:13px;color:var(--accent,#8e263e);font-weight:400}.fx-grp[hidden],.fx-set[hidden]{display:none}.fx-set{display:contents}
      .sh-in .sf-x{border-color:#a51c30!important;color:#a51c30!important;margin-left:auto}`);
    css.id = 'suite-css'; document.body.appendChild(css);
    const ib = document.querySelector('.banner'); if (ib && !ib.querySelector('.sf-dl')) { ib.insertAdjacentHTML('beforeend', dateLine()); const dc = el('style', '', DLCSS + '.banner .sf-dl{display:flex;width:100%;font-size:12px}'); document.body.appendChild(dc); }
    const css2 = el('style', '', ROWCSS + `
html .top .idx>*{flex:none}
html .top .idx a{font-size:14.5px!important;color:#fff!important;padding:9px 3px 8px 6px!important;font-weight:600;border-bottom:3px solid transparent!important}
html .top .idx a:hover{background:rgba(255,255,255,.08)}
html .top .idx a b{min-width:21px;height:21px;font-size:12px!important;background:rgba(255,255,255,.2)!important;margin-right:5px}
html .top .idx a.on{border-bottom-color:#e9c46a!important}
html .top .idx .ni-c{color:#c9d3df!important;font-size:12px!important;padding:0 6px 0 1px!important}
html .top .idx.sf-1r{display:flex!important;flex-wrap:nowrap!important;justify-content:space-between!important;overflow:hidden!important}
html .top .idx.sf-2r{display:grid!important;justify-content:space-between;column-gap:6px;row-gap:0;overflow:visible!important}
@media(max-width:620px){html .top .idx a{font-size:13.5px!important}}`);
    css2.id = 'suite-row-css'; document.body.appendChild(css2);
    const tin = $('.top .top-in'), idx = tin && $('.idx', tin), old = $('.sh-row');
    if (tin && idx && !$('.sf-row', tin)) {
      const row = el('div', 'sf-row', suiteRow('', true));
      const ovA = $('a[href="#overview"]', idx), ov = ovA && (ovA.closest('.ni') || ovA);
      if (ov) { ov.classList.add('sf-ov'); row.insertBefore(ov, row.children[1] || null); }
      tin.insertBefore(row, idx);
      if (old) { old.innerHTML = ''; old.style.cssText = 'height:0;border:0;padding:0;margin:0;overflow:hidden'; }   // kept as an empty marker: the hero sits right under the masthead
      /* the Overview sub-index opens right under its pill */
      const dd = $('#dd');
      if (dd && ov) new MutationObserver(() => { if (dd.hidden || !ov.classList.contains('open')) return; const want = Math.round(ov.getBoundingClientRect().bottom + 2) + 'px'; if (dd.style.top !== want) dd.style.top = want; }).observe(dd, {attributes: true, attributeFilter: ['hidden', 'style']});
      /* every section tab in one row when they fit, otherwise two even rows */
      const fit = () => {
        idx.classList.remove('sf-2r'); idx.style.gridTemplateColumns = '';
        if (innerWidth <= 620) { idx.classList.remove('sf-1r'); return; }
        idx.classList.add('sf-1r');
        if (idx.scrollWidth > idx.clientWidth + 1) { idx.classList.remove('sf-1r'); idx.classList.add('sf-2r'); idx.style.gridTemplateColumns = `repeat(${Math.ceil(idx.children.length / 2)}, auto)`; }
      };
      fit(); addEventListener('resize', fit); addEventListener('load', fit); setTimeout(fit, 500);
    }
    const d = $('#fx'), grid = d && $('.fx-grid', d);
    if (grid && !$('.fx-grp', grid)) {
      const own = [...grid.children];
      grid.insertAdjacentHTML('afterbegin', grpHead('index', true) + '<div class="fx-set" data-grp="index"></div>');
      const set = $('.fx-set[data-grp="index"]', grid); own.forEach(c => set.appendChild(c));
      grid.insertAdjacentHTML('beforeend', ['tracker', 'tv'].map(k => grpHead(k, false) + `<div class="fx-set" data-grp="${k}">${GRP[k][2](false)}</div>`).join(''));
      const sub = $('.fx-sub', d); if (sub) sub.innerHTML = 'Every part of the full plan, then the <b>Working tools</b> and <b>Team views</b>. Type to search all of them; select any part to go straight to it.';
      const q = $('#fx-q', d); if (q) { q.placeholder = 'Search all pages, e.g. disputes, capacity, weekly update'; q.addEventListener('input', () => setTimeout(() => grpFilter(d), 0)); }
      const b = $('.fx-btn'); if (b) b.addEventListener('click', () => setTimeout(() => grpFilter(d), 40));
    }
    /* arriving from another page with a part named in the address: show it under the masthead */
    const land = () => { const id = location.hash.slice(1), t = id && document.getElementById(id); if (!t || t.matches('main > section')) return; const top = $('.top'); scrollTo({top: t.getBoundingClientRect().top + scrollY - (top ? top.offsetHeight : 0) - 12, behavior: 'instant'}); };
    addEventListener('load', () => setTimeout(land, 350));
    return;
  }

  /* ================= tracker and Team views: build the same frame ================= */
  const SECCSS = `
.sf-top:has(.sf-two){top:var(--sf-up,-106px)}
.sf-two{flex-direction:column}.sf-two>*{flex:none!important}
.sf-secs{display:grid!important;grid-template-columns:repeat(7,auto);justify-content:space-between;order:0;width:100%}
.sf-secs .vbtn{flex:none!important;border:0!important;border-bottom:3px solid transparent!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#fff!important;padding:7px 5px 6px!important;font:inherit;font-size:15px;display:flex;align-items:center;gap:7px;cursor:pointer;white-space:nowrap}
.sf-secs .vbtn b{font-size:15px!important;font-weight:600;color:#fff!important;display:inline!important}.sf-secs .vbtn b::after{content:" ▾";font-size:11px;color:#b9c6d6;font-weight:400}
.sf-secs .vbtn i{font-style:normal;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:12.5px;font-weight:700}
.sf-secs .vbtn:hover{background:rgba(255,255,255,.09)!important}.sf-secs .vbtn.on{border-bottom-color:#e9c46a!important}.sf-secs .vbtn.on i{background:#e9c46a;color:#13243b}
.sf-two nav.ptabs{position:relative!important;order:1;width:100%;background:none!important}.sf-two nav.ptabs::before{content:"";position:absolute;top:0;bottom:0;left:calc(50% - 50vw);right:calc(50% - 50vw);background:#fff;border-bottom:1px solid #d5dde7}
.sf-two #ptabs{position:relative}
.sf-two .pt button{color:#13243b!important;font-size:15px!important}.sf-two .pt button:hover{color:#a51c30!important}.sf-two .pt.on button{color:#a51c30!important;font-weight:700}.sf-two .pt.on{border-bottom-color:#a51c30!important}.sf-two .pt{margin-right:14px}.sf-two .pt .ptc{color:#56626a!important}
@media(max-width:900px){.sf-secs{display:flex!important;overflow-x:auto;justify-content:flex-start;scrollbar-width:none}.sf-secs::-webkit-scrollbar{display:none}}
.sf-nav.sf-two .pt:not(.on) button{color:#13243b!important}.sf-nav.sf-two .pt button:hover{color:#a51c30!important}
`;
  const CSS = `
:root{--sf-navy:#13243b;--sf-red:#a51c30;--sf-gold:#e9c46a}
.sf-ban{margin:0;display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px;background:#fbf3e4;border-bottom:1px solid #e8d9bd;color:#6e4f19;font-size:12px;line-height:1.45;padding:5px 14px;text-align:center}
.sf-ban b{color:#5a3f10}
.sf-top{position:sticky;top:0;z-index:30;background:var(--sf-navy);border-bottom:3px solid var(--sf-red);font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif}
.sf-in{max-width:1240px;margin:0 auto;padding:0 22px;box-sizing:border-box}
.sf-bar{display:flex;align-items:center;gap:14px;min-height:56px;padding:6px 0;flex-wrap:wrap}
.sf-me{display:flex;align-items:center;gap:11px;text-decoration:none;min-width:0;flex:1 1 auto}
.sf-mark{flex:none;width:36px;height:36px;border-radius:9px;background:var(--sf-red);color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px;letter-spacing:.05em}
.sf-txt{display:flex;flex-direction:column;min-width:0;line-height:1.25}.sf-txt b{font-size:17.5px;color:#fff}
.sf-txt small{font-size:12.5px;color:#b9c6d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sf-tools{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap}
.sf-tools .fx-btn{font:inherit;font-size:13px;font-weight:700;background:var(--sf-red);color:#fff;border:1px solid var(--sf-red);border-radius:16px;padding:4px 12px;cursor:pointer;white-space:nowrap}
.sf-tools .fx-btn:hover{background:#8e1828}
.sf-seg{display:inline-flex;border:1px solid rgba(255,255,255,.25);border-radius:16px;overflow:hidden;background:#1d3250;padding:0!important;gap:0!important;margin:0!important;max-width:none!important}
.sf-seg .vbtn{flex:none!important;border:0!important;border-radius:0!important;background:transparent!important;color:#d5dde7!important;padding:4px 12px!important;font:inherit;font-size:13px!important;cursor:pointer;white-space:nowrap}
.sf-seg .vbtn b{display:inline!important;font-size:13px!important;font-weight:400;color:inherit!important}.sf-seg .vbtn span{display:none!important}
.sf-seg .vbtn.on{background:#fff!important;color:var(--sf-navy)!important;box-shadow:none!important}.sf-seg .vbtn.on b{font-weight:700;color:var(--sf-navy)!important}
.sf-tools .cdn{display:inline-flex;align-items:center;gap:6px;background:var(--sf-red);color:#fff;border-radius:8px;padding:3px 10px;text-decoration:none;line-height:1.05}
.sf-tools .cdn b{font-size:20px}.sf-tools .cdn span{font-size:11.5px;text-align:left}
.sf-nav{border-top:1px solid rgba(255,255,255,.10);display:flex;align-items:stretch;min-height:36px}
.sf-nav>*{min-width:0;flex:1 1 auto;max-width:none!important;margin:0!important;padding:0!important;background:none!important;border:0!important;position:static!important;box-shadow:none!important}
/* tracker page tabs */
.sf-nav #ptabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;width:100%;max-width:none!important;margin:0!important;padding:0!important}
.sf-nav #ptabs::-webkit-scrollbar{display:none}
.sf-nav .pt{border-bottom:2px solid transparent!important}.sf-nav .pt.on{border-bottom-color:var(--sf-gold)!important}
.sf-nav .pt button{color:#d5dde7!important;font-size:13.5px!important;padding:8px 3px 7px 6px!important;background:none!important}
.sf-nav .pt button:hover{color:#fff!important}.sf-nav .pt.on button{color:#fff!important;font-weight:700}
.sf-nav .pt .ptc{color:#9fb0c4!important;padding:8px 6px 7px 1px!important;font-size:11px!important}
/* Team views tabs */
.sf-nav nav.tabs{display:flex;gap:4px;width:100%;flex-wrap:nowrap}
.sf-nav .tabw{position:relative}
.sf-nav .tab{color:#d5dde7!important;font-size:13.5px!important;padding:8px 8px 7px!important;border-bottom:2px solid transparent!important;background:none!important}
.sf-nav .tab:hover{color:#fff!important}.sf-nav .tab.on{color:#fff!important;font-weight:700;border-bottom-color:var(--sf-gold)!important}
.sf-nav .tab[aria-haspopup="true"]::after{content:" ▾";font-size:11px;color:#9fb0c4}
.sf-nav .dd{top:100%!important;left:0;min-width:260px;width:max-content;max-width:min(380px,calc(100vw - 16px));background:#fff;border:1px solid #dfe3e1!important;border-top:3px solid #8e263e!important;border-radius:0 0 10px 10px;box-shadow:0 10px 28px rgba(0,0,0,.14);padding:0 0 6px!important;counter-reset:sfn;z-index:45}
.sf-nav .dd::before{content:attr(data-h);display:block;padding:8px 14px 8px;background:#f6e9ec;border-bottom:1px solid #dfe3e1;margin-bottom:4px;font-size:15px;font-weight:700;color:#1f2a30;white-space:pre-line}
.sf-nav .dd button{display:flex!important;align-items:center;gap:10px;width:100%;text-align:left;padding:6px 14px!important;font-size:14.5px!important;color:#1f2a30!important;background:#fff!important;border:0!important;counter-increment:sfn}
.sf-nav .dd button::before{content:counter(sfn);flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#eef0ee;color:#5d6970;font-size:12px;font-weight:700}
.sf-nav .dd button:hover{background:#f6e9ec!important;color:#8e263e!important}.sf-nav .dd button.cur{color:#8e263e!important;font-weight:700}.sf-nav .dd button.cur::before{background:#8e263e;color:#fff}
/* sub-index under tracker tabs, same look */
.pdd{border-top-color:#8e263e!important}.pdd .pdh{background:#f6e9ec!important}
/* suite row */
.sh-row{background:#e8edf3;border-bottom:1px solid #d5dde7;font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif}
.sh-in{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 22px!important}
.sh-in>b{font-size:11.5px;letter-spacing:.08em;color:#13243b;margin-right:4px;white-space:nowrap}
.sh-in a{display:inline-flex;align-items:center;gap:6px;background:#fff;color:#13243b;border:1px solid #cdd6e1;border-radius:18px;padding:4px 13px;font-size:13.5px;text-decoration:none;white-space:nowrap}
.sh-in a:hover{border-color:#13243b}.sh-in a.hot{background:#13243b;color:#fff;border-color:#13243b}
/* Full index, same as the work sample */
#fx{width:min(1100px,calc(100% - 24px));max-height:90vh;border:1px solid #d8c4ca;border-top:6px solid #8e263e;border-radius:12px;padding:0;color:#1f2a30;font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif}
#fx::backdrop{background:rgba(20,20,20,.45)}
.fx-bar{position:sticky;top:0;background:#fff;display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:14px 18px 10px;border-bottom:1px solid #dfe3e1;z-index:2}
.fx-bar h3{margin:0;font-size:20px;white-space:nowrap;flex:1}
.fx-bar input{order:3;width:100%;font:inherit;font-size:15px;padding:7px 10px;border:1px solid #c9ceca;border-radius:6px;box-sizing:border-box}
.fx-x{background:none;border:1px solid #dfe3e1;border-radius:6px;font-size:20px;padding:0 10px;cursor:pointer}
.fx-sub{margin:10px 18px 0;color:#5d6970;font-size:14px}
.fx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;padding:12px 18px 18px}
.fx-set{display:contents}.fx-set[hidden],.fx-grp[hidden],.fx-card[hidden]{display:none}
.fx-grp{grid-column:1/-1;margin:10px 0 0;font-size:15px;color:#13243b;border-bottom:2px solid #13243b;padding-bottom:4px;display:flex;justify-content:space-between;align-items:baseline}
.fx-grp a{font-size:13px;color:#8e263e;font-weight:400}
.fx-card{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px}
.fx-head{display:flex;width:100%;gap:10px;align-items:flex-start;text-decoration:none;color:#1f2a30;border:0;border-bottom:1px solid #dfe3e1;background:none;padding:0 0 8px;margin:0 0 6px;font:inherit;text-align:left;cursor:pointer}
.fx-head i{display:block;font-style:normal;font-size:12px;font-weight:700;color:#5d6970}
.fx-head b{display:block;font-size:15px;line-height:1.25}.fx-head:hover b{color:#8e263e}
.fx-parts{display:flex;flex-wrap:wrap;gap:4px}
.fx-parts a,.fx-parts button{font:inherit;font-size:12.5px;color:#1f2a30;text-decoration:none;background:#f6f7f5;border:1px solid #dfe3e1;border-radius:12px;padding:2px 8px;cursor:pointer;text-align:left}
.fx-parts a:hover,.fx-parts button:hover,.fx-parts .fx-hit{background:#f6e9ec;border-color:#8e263e;color:#8e263e}
@media(max-width:760px){.sf-txt small{display:none}}
@media(max-width:620px){.sf-in,.sh-in{padding-left:14px!important;padding-right:14px!important}.sf-bar{gap:6px 10px}.sf-me{flex:1 1 100%}.sf-tools{flex:1 1 100%;min-width:0;max-width:100%;justify-content:flex-end;flex-wrap:nowrap;gap:8px}.sf-tools .cdn{display:none}.sf-tools .sf-seg{flex:1 1 0!important;min-width:0!important;overflow-x:auto!important;margin-right:auto!important}.sf-tools .fx-btn{flex:none;font-size:12px;padding:4px 10px}
 .sf-seg{overflow-x:auto;max-width:100%!important;scrollbar-width:none}.sf-seg .vbtn{padding:3px 9px!important;font-size:12px!important}.sf-seg .vbtn b{font-size:12px!important}
 .sf-nav nav.tabs{overflow-x:auto;scrollbar-width:none}.sh-in{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.sh-in::-webkit-scrollbar{display:none}}
@media print{.sf-top,.sh-row,.sf-ban{display:none}}` + DLCSS;
  const st = el('style', '', CSS + SECCSS + ROWCSS + `\n.sf-nav .pt button,.sf-nav .tab{font-size:14.5px!important;color:#fff!important;font-weight:600}.sf-nav .pt:not(.on) button,.sf-nav .tab:not(.on){font-weight:400}.sf-nav .pt.on,.sf-nav .tab.on{border-bottom-width:3px!important}`); st.id = 'suite-css'; document.body.appendChild(st);

  const ban = el('section', 'sf-ban', '<b>Work sample by Narissara Khomkhai · Requisition 004436SR</b> <span>' + (PAGE === 'tracker'
    ? 'Not an HIO or Harvard system.'
    : 'Not an HIO or Harvard system.') + '</span>' + dateLine());
  const sub0 = PAGE === 'tracker' ? 'Work sample · Associate Director of Operations &amp; Administration · Harvard International Office' : 'Team views · one page per team · Harvard International Office';
  const top = el('header', 'top sf-top', `<div class="sf-in"><div class="sf-bar"><a class="sf-me" href="index.html" title="Back to the work sample"><span class="sf-mark" aria-hidden="true">NK</span><span class="sf-txt"><b>Narissara Khomkhai</b><small id="sf-sub">${sub0}</small></span></a><div class="sf-tools"></div></div><div class="sf-rowslot"></div><div class="sf-nav"></div></div>`);
  const row = el('div', 'sf-row', suiteRow());
  const tools = $('.sf-tools', top), nav = $('.sf-nav', top);

  if (PAGE === 'tracker') {
    ban.setAttribute('aria-label', 'About this work sample'); const old = $('.ban'); if (old) old.replaceWith(ban); else document.body.prepend(ban);
    const brand = $('header.brand');
    ban.after(top); $('.sf-rowslot', top).replaceWith(row);
    const cdn = brand && $('.cdn', brand); if (cdn) tools.appendChild(cdn);
    const vt = $('#vtabs'); if (vt) { vt.classList.remove('wrap', 'views4'); vt.classList.add('sf-secs'); vt.setAttribute('role', 'group'); vt.setAttribute('aria-label', 'Responsibilities'); nav.appendChild(vt); nav.classList.add('sf-two'); }
    const pt = $('nav.ptabs'); if (pt) { pt.classList.remove('top', 'wrap'); nav.appendChild(pt); }
    if (brand) brand.hidden = true;
    const vb = $('.viewbar'); if (vb) vb.hidden = true;
    const sub = $('#sf-sub'), G = SUITE.tracker.groups;
    const syncSub = () => { const h = $('.sf-bar', top).offsetHeight + row.offsetHeight; top.style.setProperty('--sf-up', -h + 'px'); }; addEventListener('resize', syncSub); addEventListener('load', syncSub); setTimeout(syncSub, 300);
    if (vt) { new MutationObserver(syncSub).observe(vt, {subtree: true, attributes: true, attributeFilter: ['class']}); syncSub(); }
    /* a part named in the address, e.g. tracker.html#billing/3 */
    const m = /^#(\w+)\/(\d+)$/.exec(location.hash); if (m && PG[m[1]]) setTimeout(() => go(m[1], +m[2]), 0);
  } else {
    const hdr = $('body > header'); $('.sf-rowslot', top).replaceWith(row); document.body.prepend(top); document.body.prepend(ban);
    const sn = $('.sample-nav'); if (sn) sn.remove();
    const tabs = $('#tabs'); if (tabs) nav.appendChild(tabs);
    if (hdr) hdr.classList.add('sf-hero');
    const heroCss = el('style', '', `.sf-hero{background:#13243b}.sf-hero .hd{padding-top:22px;padding-bottom:22px}.sf-hero .eyebrow{color:#e9a3b2!important}.sf-hero h1{color:#e9c46a!important}.sf-hero .lead{color:#c9d3df!important}.sf-hero .lead b{color:#fff}.sf-hero .by{color:#b9c6d6!important}.sf-hero .by b{color:#fff}`);
    document.head.appendChild(heroCss);
    /* number each sub-index and title it with the team and section */
    const label = () => { const team = S.team, T = TEAMS; $$('#tabs .tabw').forEach(w => { const b = $('.tab', w), dd = $('.dd', w); if (!dd) return; const k = b.dataset.tab; dd.dataset.h = `${T[team] ? T[team].t : ''}\n${b.textContent}`; $$('button', dd).forEach(x => x.classList.toggle('cur', S.tab === k && +x.dataset.sub === S.sub[k])); }); };
    if (tabs) { new MutationObserver(label).observe(tabs, {childList: true}); label(); }
    addEventListener('hashchange', () => { const h = location.hash.slice(1).split('/'); if (TEAMS[h[0]] && TABS[h[1]]) go(h[1], +h[2] || 0, h[0]); });
  }

  /* Full index: this page first, then the rest */
  const btn = el('button', 'fx-btn', '☰ Full index'); btn.type = 'button'; btn.setAttribute('aria-haspopup', 'dialog'); tools.appendChild(btn);
  const d = el('dialog', '', `<div class="fx-bar"><h3 id="fx-t">Full index</h3><button type="button" class="fx-x" aria-label="Close">×</button><input type="search" id="fx-q" placeholder="Search all pages, e.g. disputes, capacity, weekly update" aria-label="Search all pages"></div><p class="fx-sub">Every page of this work sample in one place: <b>${PAGE === 'tracker' ? 'the working tools' : 'Team views'}</b> first, then the other pages. Type to search all of them; select any part to go straight to it.</p><div class="fx-grid">${allCards()}</div>`);
  d.id = 'fx'; d.setAttribute('aria-labelledby', 'fx-t'); document.body.appendChild(d);
  const q = $('#fx-q', d);
  const filter = v => { v = v.trim().toLowerCase(); $$('.fx-card', d).forEach(c => { c.hidden = !!v && !c.dataset.txt.includes(v); $$('.fx-parts a, .fx-parts button', c).forEach(a => a.classList.toggle('fx-hit', !!v && a.textContent.toLowerCase().includes(v))); }); grpFilter(d); };
  btn.onclick = () => { q.value = ''; filter(''); d.showModal(); setTimeout(() => q.focus(), 30); };
  $('.fx-x', d).onclick = () => d.close();
  q.addEventListener('input', () => filter(q.value));
  q.addEventListener('keydown', e => { if (e.key === 'Escape') d.close(); });
  d.addEventListener('click', e => {
    if (e.target === d) return d.close();
    const tv = e.target.closest('[data-sftv]'); if (tv) { d.close(); const [team, tab, sub] = tv.dataset.sftv.split('/'); return go(tab, +sub, team); }
    if (e.target.closest('[data-go]')) d.close();      // the tracker's own handler opens the page with its fade
  });
})();
