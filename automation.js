/* HIO automation: what runs by itself every night, and what a person still decides.
   1. Data health check: records that look wrong, each with an owner and a fix.
   2. Reminders that run themselves: shown where people already work, working-day adjusted, email only at the risk point.
   3. Backup coverage: while someone is out, their cases go to their named backup and come back when they return.
   Work sample: synthetic data; passport, I-94 and SEVIS-name values are synthetic; changes are saved in this browser only. */
(() => {
  if (window.HIO_AUTO) return;
  const TODAY = (window.HIO_DATA && HIO_DATA.asOf) || '2026-12-10', KEY = 'hio-auto-v1';   // the scenario date, set once in hio-data.js
  const DIG = {"v":{"Scholar advisor 1":{"items":["<b>96</b> program ends within 60 days with nothing filed, <b style=\"color:#a51c30\">33 within 30 days</b>: <b>Soo Kobayashi</b> (Thu, Jan 28), <b>Fatima Suzuki</b> (Thu, Jan 14), <b>Kamal Khan</b> (Fri, Jan 22)","<b>13</b> passports to renew before the program ends or within 6 months"]},"Scholar advisor 2":{"items":["<b>117</b> program ends within 60 days with nothing filed, <b style=\"color:#a51c30\">54 within 30 days</b>: <b>Zara Wu</b> (Tue, Jan 12), <b>Seo Banerjee</b> (Sun, Jan 10), <b>Mei Fujita</b> (Wed, Dec 30)","<b>17</b> passports to renew before the program ends or within 6 months"]},"Scholar advisor 3":{"items":["<b>93</b> program ends within 60 days with nothing filed, <b style=\"color:#a51c30\">38 within 30 days</b>: <b>Javier Das</b> (Mon, Dec 21), <b>Yasmin Pham</b> (Sat, Dec 26), <b>Jia Fischer</b> (Thu, Dec 24)","<b>9</b> passports to renew before the program ends or within 6 months"]},"Student advisor 1":{"items":["<b>11</b> passports to renew before the program ends or within 6 months"]},"Student advisor 2":{"items":["<b>14</b> passports to renew before the program ends or within 6 months"]},"Student advisor 3":{"items":["<b>9</b> passports to renew before the program ends or within 6 months"]},"Student advisor 4":{"items":["<b>9</b> passports to renew before the program ends or within 6 months"]}},"o":{"Lena (Operations)":{"items":["<b>43</b> internal targets on a day HIO is closed: move each to the working day before (federal deadlines do not move)","<b>15</b> cases more than 30 days past due","<b>59</b> requests still waiting for documents after 7 days"]},"Marco (Operations)":{"items":["<b>49</b> internal targets on a day HIO is closed: move each to the working day before (federal deadlines do not move)","<b>12</b> cases more than 30 days past due","<b>54</b> requests still waiting for documents after 7 days"]},"Priya (Operations)":{"items":["<b>52</b> internal targets on a day HIO is closed: move each to the working day before (federal deadlines do not move)","<b>22</b> cases more than 30 days past due","<b>55</b> requests still waiting for documents after 7 days"]},"Sam (Operations)":{"items":["<b>59</b> internal targets on a day HIO is closed: move each to the working day before (federal deadlines do not move)","<b>8</b> cases more than 30 days past due","<b>45</b> requests still waiting for documents after 7 days"]}},"s":{"GSAS":{"items":["<b>41</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"SEAS":{"items":["<b>29</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HBS":{"items":["<b>6</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HKS":{"items":["<b>4</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HLS":{"items":["<b>3</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HSPH":{"items":["<b>27</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HMS":{"items":["<b>69</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HSDM":{"items":["<b>4</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"GSD":{"items":["<b>1</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HGSE":{"items":["<b>1</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HDS":{"items":["<b>2</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]},"HOSP":{"items":["<b>119</b> of your School’s people finish within 60 days with nothing filed yet; their advisors have it too"]}}};
  const BACKUP0 = {"Scholar advisor 1": "Scholar advisor 2", "Scholar advisor 2": "Scholar advisor 3", "Scholar advisor 3": "Student advisor 1", "Student advisor 1": "Student advisor 2", "Student advisor 2": "Student advisor 3", "Student advisor 3": "Student advisor 4", "Student advisor 4": "Scholar advisor 1", "Lena (Operations)": "Marco (Operations)", "Marco (Operations)": "Priya (Operations)", "Priya (Operations)": "Sam (Operations)", "Sam (Operations)": "Lena (Operations)"};
  const OOO0 = [{"who": "Scholar advisor 2", "from": "2026-12-08", "to": "2026-12-11", "why": "Conference"}, {"who": "Lena (Operations)", "from": "2026-12-21", "to": "2027-01-08", "why": "Leave"}];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const P_ = d => new Date(d + 'T12:00:00');
  const ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P_(d); x.setDate(x.getDate() + n); return ISO(x); };
  const addY = (d, n) => { const x = P_(d); x.setFullYear(x.getFullYear() + n); return ISO(x); };
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const nice = d => { if (!d) return ''; const x = P_(d); return `${WD[x.getDay()]}, ${MO[x.getMonth()]} ${x.getDate()}`; };
  const closedDay = d => window.HIO_CAL ? (HIO_CAL.staffHours(d) === 0 || HIO_CAL.hioService(d) === 'none') : [0, 6].includes(P_(d).getDay());
  const workBefore = d => { let x = d; while (closedDay(x)) x = addD(x, -1); return x; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- state ---------- */
  const load = () => { try { return Object.assign({res: {}, ooo: null, backup: null, sent: {}}, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return {res: {}, ooo: null, backup: null, sent: {}}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const fire = () => { try { dispatchEvent(new CustomEvent('hio-auto')); } catch (e) {} };
  const backup = () => Object.assign({}, BACKUP0, load().backup || {});
  const ooo = () => load().ooo || OOO0.slice();
  const outOn = (who, d) => ooo().find(o => o.who === who && d >= o.from && d <= o.to) || null;
  const logRec = (what, reason) => { try { const k = 'hio-rec-v1', s = JSON.parse(localStorage.getItem(k)) || {}; s.log = s.log || []; s.log.unshift({at: new Date().toISOString(), by: 'Automation', what, reason}); localStorage.setItem(k, JSON.stringify(s)); } catch (e) {} };

  /* ---------- 3. backup coverage: applied on top of the records, every time they load or change ---------- */
  function cover(list, day = TODAY) {
    const B = backup(); let n = 0;
    list.forEach(c => {
      delete c.covOw; delete c.covAd;
      const o = outOn(c.ow, day); if (o && c.sg < 5) { const b = o.to2 || B[c.ow]; if (b && !outOn(b, day)) { c.covOw = c.ow; c.ow = b; n++; } }
      const a = outOn(c.ad, day); if (a && c.sg < 5) { const b = a.to2 || B[c.ad]; if (b && !outOn(b, day)) { c.covAd = c.ad; c.ad = b; n++; } }
    });
    return n;
  }
  let LIST = null;
  function attach(list) { LIST = list; cover(list); addEventListener('hio-rec', () => cover(list)); }
  function setOOO(rows, reason) { const s = load(); s.ooo = rows; save(s); logRec('Backup coverage updated: ' + rows.map(o => `${o.who} out ${nice(o.from)} to ${nice(o.to)}`).join('; '), reason || 'Out of office'); if (LIST) { if (window.HIO_REC) HIO_REC.apply(LIST); cover(LIST); } fire(); }
  function setBackup(who, b) { const s = load(); s.backup = Object.assign({}, s.backup || {}, {[who]: b}); save(s); logRec(`Backup for ${who} is now ${b}`, 'Backup coverage'); if (LIST) { if (window.HIO_REC) HIO_REC.apply(LIST); cover(LIST); } fire(); }

  /* ---------- synthetic document values (the work sample has no real passports) ---------- */
  const isFJ = p => ['F-1', 'J-1'].includes(p.v);
  const PR = pid => window.HIO_REC && HIO_REC.person ? HIO_REC.person(pid) : {};   // corrections recorded on the person's record
  const passport = p => { const c = PR(p.id).passport; if (c) return c.v; const h = hash(p.id + 'px'); return h % 100 < 1 ? addD(p.en, -(30 + h % 260)) : addY(p.en, 1 + h % 5); };
  const sevisMismatch = p => !PR(p.id).sevisName && hash(p.id + 'sv') % 260 === 7;
  const i94Missing = p => !PR(p.id).i94 && (isFJ(p) || p.k === 'K') && p.st && p.st <= addD(TODAY, -14) && hash(p.id + 'i94') % 220 === 3;
  const RX_FILED = /extension|end of program|OPT|transfer|change of status|H-1B/i;

  /* ---------- 1. data health ---------- */
  const SEV = {fix: ['Fix before a filing', 'bad'], week: ['Fix this week', 'warn'], check: ['Check', '']};
  function health(ctx) {
    const {C, P, PI, name} = ctx, out = [], byP = {};
    C.forEach(c => { if (c.sg < 5) (byP[c.p] = byP[c.p] || []).push(c); });
    const ownerOf = p => { const o = byP[p.id]; return o && o.length ? o[0].ow : ctx.staff[hash(p.id) % ctx.staff.length]; };
    const key = {}; P.forEach(p => { const k = [p.fn, p.ln, p.c, p.s, p.l, p.v].join('|'); (key[k] = key[k] || []).push(p); });
    Object.values(key).filter(a => a.length > 1 && !a.some(p => PR(p.id).merged)).forEach(a => out.push({k: 'dup:' + a.map(p => p.id).join('+'), t: 'Possible duplicate record', sev: 'check', pid: a[0].id, who: name(a[0]), ow: ownerOf(a[0]), what: `${a.map(p => p.id).join(' and ')}: same name, country, School, level and visa`, fix: 'Compare both. If they are one person, keep the older record and merge the newer one into it.'}));
    P.forEach(p => {
      if (sevisMismatch(p)) out.push({k: 'sevis:' + p.id, t: 'Name differs from SEVIS', sev: 'fix', pid: p.id, who: name(p), ow: ownerOf(p), what: 'SEVIS shows a different spelling of the family name', fix: 'Check the passport page, then correct SEVIS or the record before the next filing.'});
      if (i94Missing(p)) out.push({k: 'i94:' + p.id, t: 'No I-94 on file after arrival', sev: 'week', pid: p.id, who: name(p), ow: ownerOf(p), what: `Arrived ${nice(p.st)}; no I-94 record yet`, fix: 'Ask the person on their HIO page to send the I-94 from the CBP site.'});
      const px = passport(p); if (px < p.en && p.en >= TODAY) out.push({k: 'pp:' + p.id, t: 'Passport expires before the program ends', sev: 'fix', pid: p.id, who: name(p), ow: ownerOf(p), what: `Passport ${nice(px)}, program ends ${nice(p.en)}`, fix: 'Remind the person to renew. An extension or travel signature needs a valid passport.'});
    });
    C.filter(c => c.sg < 5 && c.du < addD(TODAY, -30)).forEach(c => out.push({k: 'od:' + c.id, t: 'More than 30 days past due', sev: 'week', pid: c.p, cid: c.id, who: name(PI[c.p]), ow: c.ow, what: `${c.id} ${c.t}, due ${nice(c.du)}`, fix: 'Find what it is waiting for; close it, or reset the date with a reason.'}));
    C.filter(c => c.sg < 5 && closedDay(c.du)).forEach(c => out.push({k: 'cd:' + c.id, t: 'Internal target on a closed day', sev: 'check', pid: c.p, cid: c.id, who: name(PI[c.p]), ow: c.ow, what: `${c.id}: internal target ${nice(c.du)}, a day HIO is closed`, fix: `Move the internal target to ${nice(workBefore(c.du))}, the working day before. Any federal deadline behind it does not move.`, to: workBefore(c.du)}));
    /* the issue lifecycle: open, sent to the owner, corrected, validated by a re-check, closed with evidence */
    const st = load(), res = st.res, fail = new Set(out.map(x => x.k));
    Object.entries(res).forEach(([k, r]) => { if (!fail.has(k) && r.snap) out.push(Object.assign({}, r.snap, {k})); });
    out.forEach(x => { const r = res[x.k]; x.pass = !fail.has(x.k); x.state = r && r.stage === 'closed' ? 'closed' : r && x.pass ? 'validated' : r ? 'corrected' : st.sent[x.k] ? 'review' : 'open'; x.res = r || null; x.done = x.state === 'closed'; });
    return out;
  }

  /* ---------- 2. reminders ---------- */
  function remindersFor(p, ctx) {
    const {C, docsMine} = ctx, R = [], open = C.filter(c => c.p === p.id && c.sg < 5);
    if (p.en >= TODAY && p.en <= addD(TODAY, 60) && !open.some(c => RX_FILED.test(c.t))) { const d = Math.round((P_(p.en) - P_(TODAY)) / 864e5); R.push({r: 'end', t: `Your program ends ${nice(p.en)}`, b: `In ${d} days. If you plan to stay, ask about an extension, OPT or a transfer now; nothing is filed yet.`, risk: d <= 30}); }
    const px = passport(p); if (px < p.en || px <= addD(TODAY, 180)) R.push({r: 'pp', t: `Your passport expires ${nice(px)}`, b: px < p.en ? 'That is before your program ends. Please renew it and send the new passport page here.' : 'Within six months. Please renew it before you travel.', risk: px <= addD(TODAY, 60)});
    open.filter(c => c.sg === 0 && c.o <= addD(TODAY, -7) && docsMine(c).length).forEach(c => R.push({r: 'docs', t: `We are still waiting for ${docsMine(c).length} document${docsMine(c).length > 1 ? 's' : ''}`, b: `For your ${c.t.toLowerCase()} request, asked on ${nice(c.o)}.`, risk: c.du < TODAY}));
    return R;
  }
  function reminderStats(ctx) {
    const {C, P} = ctx;
    const end60 = P.filter(p => p.en >= TODAY && p.en <= addD(TODAY, 60)), endNo = end60.filter(p => !C.some(c => c.p === p.id && c.sg < 5 && RX_FILED.test(c.t)));
    const end30 = endNo.filter(p => p.en <= addD(TODAY, 30));
    const pp = P.filter(p => { const x = passport(p); return (x < p.en && p.en >= TODAY) || x <= addD(TODAY, 180); });
    const docs = C.filter(c => c.sg === 0 && c.o <= addD(TODAY, -7) && ctx.docsMine(c).length);
    const cd = C.filter(c => c.sg < 5 && closedDay(c.du));
    return {endNo, end30, pp, docs, cd};
  }
  const RULES = [
    ['end', 'Program ends in 60 days and nothing is filed', '60 and 30 days before the end date', 'The person (their HIO page) and their advisor', 'Under 30 days with nothing filed'],
    ['pp', 'Passport expires before the program ends, or within 6 months', 'Once, then every 30 days until a new passport arrives', 'The person and operations', 'Under 60 days'],
    ['docs', 'Documents still missing 7 days after we asked', '7 days after the request, then weekly', 'The person; the operations owner sees the count', 'Once the case passes its due date'],
    ['cd', 'A case’s internal target falls on a day HIO is closed', 'Every night', 'The operations owner', 'Never: it is an internal date to move, not a person to chase']];

  /* ---------- look ---------- */
  const CSS = `
.au h2{scroll-margin-top:150px}.au .au-note{font-size:13.5px;color:#5d6970}
.au-card{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:12px 14px;margin:10px 0}
.au-life{display:flex;flex-wrap:wrap;gap:4px;list-style:none;padding:0;margin:8px 0 4px;counter-reset:au}.au-life li{font-size:13px;background:#f7f9fb;border:1px solid #d5dde7;border-radius:12px;padding:2px 10px}.au-life li+li::before{content:"→ ";color:#8e263e}
.au-res{background:#f7f9fb;border:1px solid #d5dde7;border-left:5px solid #8e263e;border-radius:10px;padding:10px 12px;margin:4px 0}
.au-tbl{width:100%;border-collapse:collapse;font-size:14px}.au-tbl th,.au-tbl td{text-align:left;padding:7px 8px;border-bottom:1px solid #e6e9e7;vertical-align:top}.au-tbl th{font-size:12.5px;color:#5d6970;background:#f7f9fb}
.au-tw{overflow-x:auto}.au-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0}.au-k>div{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px}.au-k b{display:block;font-size:22px;color:#13243b}.au-k span{font-size:13px;color:#5d6970}.au-k .hot b{color:#a51c30}
.au-pill{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;background:#eef3f7;color:#3d5a6c;white-space:nowrap}.au-pill.warn{background:#fbf3e4;color:#7a5513}.au-pill.bad{background:#fbeef0;color:#a51c30}.au-pill.ok{background:#e6f1ee;color:#1f6b55}
.au-btn{font:inherit;font-size:13.5px;border:1px solid #13243b;background:#13243b;color:#fff;border-radius:7px;padding:4px 11px;cursor:pointer;white-space:nowrap}.au-btn.ghost{background:#fff;color:#13243b}.au-btn[disabled]{opacity:.45;cursor:not-allowed}
.au-f{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:8px 0}.au-f label{display:grid;gap:3px;font-size:13px;color:#5d6970}.au-f input,.au-f select{font:inherit;font-size:14px;padding:5px 8px;border:1px solid #c9ceca;border-radius:6px;background:#fff;color:#1f2a30}
.au-flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}.au-flow>div{background:#fff;border:1px solid #dfe3e1;border-top:4px solid #13243b;border-radius:10px;padding:10px 12px}.au-flow b{display:block;font-size:16px;margin-bottom:4px}.au-flow p{margin:4px 0;font-size:14px}.au-flow .who{font-size:13px;color:#5d6970}
.au-ban{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;background:#fff;border:1px solid #d5dde7;border-left:5px solid #2f7d6d;border-radius:10px;padding:9px 12px;margin:0 0 14px;font-size:14.5px}
.au-ban.cov{border-left-color:#c9962b}.au-ban ul{margin:4px 0 0 18px;padding:0}.au-ban li{margin:2px 0}
.au-stu{background:#fffaf0;border:1px solid #ead8b5;border-left:5px solid #c9962b;border-radius:10px;padding:10px 12px;margin:0 0 14px}.au-stu b{display:block}.au-stu .it{margin:6px 0}.au-stu .it.risk b{color:#a51c30}
#auMsg{min-height:1em}
@media(max-width:700px){.au-k{grid-template-columns:1fr 1fr}.au-flow{grid-template-columns:1fr}}`;
  const st = document.createElement('style'); st.id = 'au-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  const pill = (t, k) => `<span class="au-pill ${k || ''}">${E(t)}</span>`;

  /* ---------- tracker page ---------- */
  let CTX = null, HF = '';
  function page(ctx) {
    CTX = ctx;
    const H = health(ctx), open = H.filter(x => !x.done), R = reminderStats(ctx), B = backup(), O = ooo();
    const people = ctx.advisors.concat(ctx.staff);
    const routedNow = ctx.C.filter(c => c.sg < 5 && (c.covOw || c.covAd));
    const types = [...new Set(H.map(x => x.t))];
    const validated = open.filter(x => x.state === 'validated');
    const rank = x => (x.state === 'validated' || x.state === 'corrected' ? -1 : 0) * 10 + (x.sev === 'fix' ? 0 : x.sev === 'week' ? 1 : 2);   // issues waiting on a close or a second look come first
    const list = open.filter(x => !HF || x.t === HF).sort((a, b) => rank(a) - rank(b));
    const cdOpen = open.filter(x => x.k.startsWith('cd:'));
    const adm = window.HIO_REC && HIO_REC.adminOn();
    return `<div class="au">
    <p class="kick">This role · automated workflows</p><h1>Automated operational workflows</h1>
    <p class="lede"><b>Public-source updates run on a schedule</b> (GitHub Actions, daily). The operational workflows below <b>demonstrate</b> how automated monitoring, reminders and coverage coordination could work inside an authorized Harvard environment. Here they run in your browser on the synthetic records, as of the scenario date. Each puts its results where people already work, and <b>a person still decides</b> every fix, reply and date change.</p>
    <h2 id="au-live">What is live and what is simulated here</h2>
    <div class="au-card au-tw"><table class="au-tbl"><thead><tr><th>Capability</th><th>How it runs in this work sample</th><th>In production at Harvard</th></tr></thead><tbody>
      <tr><td><b>Public data refresh</b> (HIO news, statistics, calendars)</td><td>${pill('Live', 'ok')} Scheduled GitHub Actions workflow</td><td>Same pattern, or Harvard’s scheduler</td></tr>
      <tr><td><b>Regulatory monitoring</b> (Federal Register, OIRA, HUIT status)</td><td>${pill('Live', 'ok')} Public-source monitoring, with human review before anything counts</td><td>Same, reviewed by the policy owner</td></tr>
      <tr><td><b>Operational reminders</b></td><td>${pill('Simulated')} Interactive simulation on synthetic records</td><td>Nightly job in the student system</td></tr>
      <tr><td><b>Data quality monitoring</b></td><td>${pill('Simulated')} Interactive simulation; passport, I-94 and SEVIS-name values are synthetic</td><td>Nightly checks against the student system and SEVIS batch files</td></tr>
      <tr><td><b>Backup coverage</b></td><td>${pill('Simulated')} Interactive simulation</td><td>Workflow rule on staff out-of-office</td></tr>
      <tr><td><b>Role-based access</b></td><td>${pill('Simulated')} Roles chosen on screen</td><td>Enforced by HarvardKey roles</td></tr>
      <tr><td><b>Case updates, messages, archive</b></td><td>${pill('Simulated')} Saved in this browser only; <b>Reset demo data</b> in the banner clears them</td><td>Stored in an approved Harvard system (Level 3 to 4)</td></tr></tbody></table></div>
    <div class="au-flow" id="au-what"><div><b>1. Data health check</b><p>Finds records that look wrong before they cause a late filing: duplicates, a name that differs from SEVIS, a missing I-94, a passport that ends too soon, overdue cases.</p><p class="who"><b style="display:inline;font-size:13px">Would run</b> nightly (simulated here) · <b style="display:inline;font-size:13px">Decides</b> the operations owner</p></div>
      <div><b>2. Reminders</b><p>Watches the dates that matter and reminds the right person inside the platform: the student on their page, the advisor and operations in Team views. Closed days are skipped.</p><p class="who"><b style="display:inline;font-size:13px">Would run</b> nightly (simulated here) · <b style="display:inline;font-size:13px">Email</b> only at the risk point</p></div>
      <div><b>3. Backup coverage</b><p>When someone is out, their open cases go to their named backup for those days and come back when they return. Nothing to reassign by hand.</p><p class="who"><b style="display:inline;font-size:13px">Would run</b> each morning (simulated here) · <b style="display:inline;font-size:13px">Logged</b> in the change log</p></div></div>

    <h2 id="au-health">Data health check</h2>
    <div class="au-k"><div class="${open.filter(x => x.sev === 'fix').length ? 'hot' : ''}"><b>${open.filter(x => x.sev === 'fix').length}</b><span>fix before a filing</span></div><div><b>${open.filter(x => x.sev === 'week').length}</b><span>fix this week</span></div><div><b>${open.filter(x => x.sev === 'check').length}</b><span>to check</span></div><div><b>${H.length - open.length}</b><span>closed with evidence</span></div></div>
    <ol class="au-life">${['Open', 'Sent to owner', 'Corrected', 'Validated by a re-check', 'Closed with evidence'].map(t => `<li>${t}</li>`).join('')}</ol>
    <p class="au-note">An issue closes only when <b>the record is corrected</b>, <b>the same check runs again and passes</b>, and <b>the evidence is recorded</b>. Marking something fixed without changing the record is not possible.</p>
    <p class="au-note">Last run: <b>${nice(TODAY)}, 2:00 a.m.</b> (simulated). Passport, I-94 and SEVIS-name values are synthetic in this work sample; at HIO they would come from the student system and SEVIS batch files.</p>
    <div class="au-f"><label>Show<select id="auHF"><option value="">Every kind (${open.length})</option>${types.map(t => `<option${t === HF ? ' selected' : ''}>${E(t)}</option>`).join('')}</select></label>
      ${cdOpen.length ? `<button type="button" class="au-btn" data-aucd${adm ? '' : ' disabled'} title="${adm ? '' : 'Turn on Admin mode on Records and access first'}">Move all ${cdOpen.length} internal targets to the working day before</button><span class="au-note">${adm ? 'One logged batch you can undo.' : 'Needs Admin mode (Records and access).'} Federal and regulatory deadlines are protected and never moved here.</span>` : ''}</div>
    <div class="au-card au-tw"><table class="au-tbl"><thead><tr><th>Priority</th><th>What looks wrong</th><th>Person</th><th>Owner</th><th>How to fix</th><th></th></tr></thead><tbody>${list.slice(0, 60).map(x => `<tr><td>${pill(SEV[x.sev][0], SEV[x.sev][1])}</td><td><b>${E(x.t)}</b><br><span class="au-note">${E(x.what)}</span></td><td>${E(x.who)}<br><span class="au-note">${E(x.pid)}</span></td><td>${E(x.ow)}</td><td>${E(x.fix)}<br>${pill(ISTATE[x.state][0], ISTATE[x.state][1])}${x.state === 'corrected' ? `<br><span class="au-note" style="color:#a51c30">Re-check still fails: ${E(x.what)}</span>` : ''}</td><td>${x.state === 'open' ? `<button type="button" class="au-btn ghost" data-ausend="${E(x.k)}">Send to owner</button> ` : ''}${x.state === 'validated' ? `<button type="button" class="au-btn" data-auclose="${E(x.k)}">Close with evidence</button>` : `<button type="button" class="au-btn ghost" data-aures="${E(x.k)}">${RES === x.k ? 'Hide' : 'Resolve'}</button>`}</td></tr>${RES === x.k ? `<tr><td colspan="6">${resForm(x, ctx)}</td></tr>` : ''}`).join('')}</tbody></table>${list.length > 60 ? `<p class="au-note">Showing 60 of ${list.length}. Choose a kind above to narrow the list.</p>` : ''}
      ${H.filter(x => x.done).length ? `<details style="margin-top:8px"><summary>Closed with evidence (${H.filter(x => x.done).length})</summary><table class="au-tbl"><tbody>${H.filter(x => x.done).map(x => `<tr><td><b>${E(x.t)}</b><br><span class="au-note">${E(x.pid)}${x.cid ? ' · ' + E(x.cid) : ''}</span></td><td>${E(x.res.corr || '')}</td><td>${E(x.res.ev || '')}</td><td>${E(x.res.by || '')}<br><span class="au-note">${nice(x.res.closedOn || x.res.on)}${x.res.chg ? ' · ' + E(x.res.chg) : ''}</span></td></tr>`).join('')}</tbody></table></details>` : ''}</div>

    <h2 id="au-rem">Reminders</h2>
    <div class="au-k"><div><b>${R.endNo.length}</b><span>programs end in 60 days, nothing filed</span></div><div class="${R.end30.length ? 'hot' : ''}"><b>${R.end30.length}</b><span>of them within 30 days: email unlocked</span></div><div><b>${R.pp.length}</b><span>passport reminders</span></div><div><b>${R.cd.length}</b><span>dates to move off closed days</span></div></div>
    <div class="au-card au-tw"><table class="au-tbl"><thead><tr><th>Reminder</th><th>When it goes out</th><th>Who sees it</th><th>Email unlocks</th></tr></thead><tbody>${RULES.map(r => `<tr><td><b>${r[1]}</b></td><td>${r[2]}. If that day is closed, the working day before.</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table>
    <p class="au-note">Reminders appear <b>inside the platform</b>: on the person’s HIO page and in each advisor’s, operations owner’s and School contact’s <b>To do this week</b>. Email follows the same rule as Messages: only when the timeline says a date will slip. ${R.endNo[0] ? `Example: <b>${E(ctx.name(R.endNo[0]))}</b>, program ends ${nice(R.endNo[0].en)}, nothing filed yet.` : ''}</p></div>

    <h2 id="au-cov">Backup coverage</h2>
    <p class="au-note">Each advisor and operations staff member has a named backup. Add someone’s days out and their open cases go to the backup for those days only; their messages follow the cases. ${routedNow.length ? `<b>Right now ${routedNow.length} open case${routedNow.length > 1 ? 's are' : ' is'} with a backup.</b>` : ''}</p>
    <div class="au-card au-tw"><table class="au-tbl"><thead><tr><th>Person</th><th>Backup</th><th>Out</th><th>Open cases</th><th>Status today</th></tr></thead><tbody>${people.map(w => { const o = O.find(x => x.who === w), n = ctx.C.filter(c => c.sg < 5 && (c.ow === w || c.ad === w || c.covOw === w || c.covAd === w)).length, now = outOn(w, TODAY); return `<tr><td><b>${E(w)}</b></td><td><select aria-label="Backup for ${E(w)}" data-aubk="${E(w)}">${people.filter(x => x !== w && (ctx.staff.includes(w) === ctx.staff.includes(x))).map(x => `<option${x === B[w] ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></td><td>${o ? `${nice(o.from)} to ${nice(o.to)}${o.why ? `<br><span class="au-note">${E(o.why)}</span>` : ''} <button type="button" class="au-btn ghost" data-auoff="${E(w)}">Remove</button>` : `<span class="au-note">Not out</span>`}</td><td>${n}</td><td>${now ? pill(`Out: cases with ${B[w]}`, 'warn') : o && o.from > TODAY ? pill(`From ${nice(o.from)}`, '') : pill('In', 'ok')}</td></tr>`; }).join('')}</tbody></table>
    <div class="au-f"><label>Who is out<select id="auW">${people.map(w => `<option>${E(w)}</option>`).join('')}</select></label><label>From<input id="auF" type="date" value="${addD(TODAY, 11)}"></label><label>To<input id="auT" type="date" value="${addD(TODAY, 29)}"></label><label>Why (optional)<input id="auY" placeholder="e.g. Leave, conference"></label><button type="button" class="au-btn" data-auadd>Add days out</button></div></div>
    <p class="au-note" id="auMsg" role="status"></p></div>`;
  }

  /* ---------- resolving one issue: a real correction, a re-check, then evidence ---------- */
  const ISTATE = {open: ['Open', 'bad'], review: ['Sent to owner', 'warn'], corrected: ['Corrected: re-check failed', 'bad'], validated: ['Validated: re-check passed', 'ok'], closed: ['Closed with evidence', 'ok']};
  let RES = '';
  function resForm(x, ctx) {
    const ty = x.k.split(':')[0], p = ctx.PI[x.pid] || {}, c = x.cid ? ctx.C.find(y => y.id === x.cid) : null;
    const fld = {
      pp: `<label>Renewed passport expiry (synthetic)<input type="date" id="auRv" min="${E(p.en || TODAY)}"></label><span class="au-note">Must be after the program end, ${nice(p.en)}.</span>`,
      sevis: `<label>Family name, as printed on the passport<input id="auRv" autocomplete="off" placeholder="as on the passport bio page"></label><label>Corrected in<select id="auRw"><option>the HIO record</option><option>SEVIS</option><option>both</option></select></label>`,
      i94: `<label>I-94 admission date, from the CBP record<input type="date" id="auRv" max="${TODAY}"></label>`,
      dup: `<label>Keep this record<select id="auRv">${x.k.slice(4).split('+').map(id => `<option>${E(id)}</option>`).join('')}</select></label><span class="au-note">The other record is merged into it.</span>`,
      od: `<label>New internal target<input type="date" id="auRv" min="${TODAY}"></label><span class="au-note">${c ? `Now ${nice(c.du)}. ` : ''}Federal deadlines are not changed here.</span>`,
      cd: `<label>New internal target<input type="date" id="auRv" value="${E(x.to || '')}"></label><span class="au-note">A day HIO is open. Federal deadlines are not changed here.</span>`}[ty] || '';
    return `<div class="au-res"><b>Resolve: ${E(x.t)}</b> <span class="au-note">${E(x.who)} (${E(x.pid)})</span>
      <div class="au-f">${fld}</div>
      <div class="au-f"><label style="flex:1 1 100%">Evidence: the source checked and where the proof is kept (required)<input id="auEv" autocomplete="off" placeholder="e.g. Passport bio page in the case file, checked ${nice(TODAY)}"></label></div>
      <div class="au-f"><button type="button" class="au-btn" data-auapply="${E(x.k)}">Correct the record and re-check</button><span class="au-note">The correction is written to the synthetic record and logged; the same check then runs again. The issue closes only after the re-check passes.</span></div><p class="au-note" id="auResMsg" role="status"></p></div>`;
  }
  function applyFix(x, ctx) {
    const ty = x.k.split(':')[0], v = ((document.getElementById('auRv') || {}).value || '').trim(), ev = ((document.getElementById('auEv') || {}).value || '').trim();
    const who = x.ow || 'Operations owner', p = ctx.PI[x.pid] || {};
    if (!v) return 'Enter the correction first.';
    if (!ev) return 'Add the evidence: which source you checked and where the proof is kept.';
    if (!window.HIO_REC) return 'The record store is not available on this page.';
    let chg = '', corr = '';
    if (ty === 'pp') { if (v <= p.en) return `The new expiry must be after the program end (${nice(p.en)}).`; chg = HIO_REC.personUpdate(x.pid, 'passport', v, {src: 'Data health', by: who}); corr = `Passport expiry corrected to ${nice(v)}`; }
    else if (ty === 'sevis') { const w = document.getElementById('auRw').value; chg = HIO_REC.personUpdate(x.pid, 'sevisName', `${v} (corrected in ${w})`, {src: 'Data health', by: who}); corr = `Family name set to ${v} in ${w}`; }
    else if (ty === 'i94') { chg = HIO_REC.personUpdate(x.pid, 'i94', `Admitted ${nice(v)}`, {src: 'Data health', by: who}); corr = `I-94 admission ${nice(v)} added`; }
    else if (ty === 'dup') { const ids = x.k.slice(4).split('+'), other = ids.filter(i => i !== v); chg = HIO_REC.personUpdate(v, 'merged', `${other.join(', ')} merged into ${v}`, {src: 'Data health', by: who}); other.forEach(o => HIO_REC.personUpdate(o, 'merged', `Merged into ${v}`, {src: 'Data health', by: who})); corr = `Kept ${v}; merged ${other.join(', ')}`; }
    else if (ty === 'od' || ty === 'cd') { const c = ctx.C.find(y => y.id === x.cid); if (!c) return 'Case not found.'; if (ty === 'od' && v < TODAY) return 'Choose a date from today on.'; if (closedDay(v)) return `${nice(v)} is a day HIO is closed. Choose an open day.`;
      chg = HIO_REC.commit('Data health: internal target', ev, [{id: c.id, f: 'du', to: v, from: c.du}], who); corr = `Internal target ${nice(c.du)} → ${nice(v)}`; }
    const s = load(); s.res[x.k] = {stage: 'corrected', corr, ev, by: who, on: TODAY, chg, snap: {t: x.t, sev: x.sev, pid: x.pid, cid: x.cid, who: x.who, ow: x.ow, what: x.what, fix: x.fix}}; save(s);
    logRec(`Data health: ${x.t} corrected for ${x.pid}${chg ? ' (' + chg + ')' : ''}`, ev);
    const again = health(ctx).find(y => y.k === x.k);
    return again && again.pass ? `ok:Corrected and <b>re-checked: the check now passes</b>. Close it with the evidence.` : `bad:Corrected, but <b>the re-check still fails</b>. Look at the record again.`;
  }

  /* ---------- Team views banner ---------- */
  function tvBanner(team, who, cs) {
    const d = (DIG[team] || {})[who], cov = cs ? (team === 'v' ? cs.filter(c => c.covAd && c.ad === who) : team === 'o' ? cs.filter(c => c.covOw && c.ow === who) : []) : [];
    const away = cs ? (team === 'v' ? cs.filter(c => c.covAd === who) : team === 'o' ? cs.filter(c => c.covOw === who) : []) : [];
    let h = '';
    if (cov.length) { const fr = [...new Set(cov.map(c => team === 'v' ? c.covAd : c.covOw))]; const back = fr.map(w => { const o = ooo().find(x => x.who === w && TODAY >= x.from && TODAY <= x.to); return o ? `${w} is back after ${nice(o.to)}` : ''; }).filter(Boolean).join('; ');
      h += `<div class="au-ban cov"><span>🔁 <b>You are covering for ${E(fr.join(' and '))}</b>: ${cov.length} of their open case${cov.length > 1 ? 's are' : ' is'} in your lists until they return${back ? ` (${E(back)})` : ''}. Their messages on these cases come to you too.</span></div>`; }
    if (away.length) h += `<div class="au-ban cov"><span>🔁 <b>You are out today.</b> ${away.length} of your open case${away.length > 1 ? 's are' : ' is'} with your backup and come${away.length > 1 ? '' : 's'} back when you return.</span></div>`;
    if (d && d.items && d.items.length) h += `<div class="au-ban"><span>⏰ <b>Reminders the platform found for ${E(who)} today</b> (simulated nightly check):<ul>${d.items.map(x => `<li>${x}</li>`).join('')}</ul></span></div>`;
    return h;
  }
  /* ---------- student page ---------- */
  function studentBox(items) {
    if (!items.length) return '';
    return `<div class="au-stu"><b>Reminders for you</b>${items.map(x => `<div class="it${x.risk ? ' risk' : ''}"><b>${E(x.t)}</b>${E(x.b)}</div>`).join('')}<button type="button" class="stu-btn" data-stu-go="send" style="margin-top:6px">Send to HIO</button></div>`;
  }

  /* ---------- handlers ---------- */
  const msg = t => { const m = document.getElementById('auMsg'); if (m) { m.innerHTML = t; m.className = 'au-note'; } };
  const rer = t => { if (CTX && CTX.rerender) CTX.rerender(t); };
  document.addEventListener('change', e => {
    if (e.target.id === 'auHF') { HF = e.target.value; rer(); }
    const b = e.target.closest && e.target.closest('[data-aubk]'); if (b) { setBackup(b.dataset.aubk, b.value); rer(`Backup for <b>${E(b.dataset.aubk)}</b> is now <b>${E(b.value)}</b>.`); }
  });
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest || !t.closest('.au')) return;
    const rs = t.closest('[data-aures]'); if (rs) { RES = RES === rs.dataset.aures ? '' : rs.dataset.aures; return rer(); }
    const ap = t.closest('[data-auapply]'); if (ap && CTX) { const x = health(CTX).find(y => y.k === ap.dataset.auapply); if (!x) return; const r = applyFix(x, CTX); if (!/^(ok|bad):/.test(r)) { const m = document.getElementById('auResMsg') || document.getElementById('auMsg'); if (m) m.innerHTML = `<b style="color:#a51c30">${E(r)}</b>`; return; } RES = ''; fire(); return rer(r.slice(r.indexOf(':') + 1)); }
    const cl = t.closest('[data-auclose]'); if (cl && CTX) { const x = health(CTX).find(y => y.k === cl.dataset.auclose); if (!x || x.state !== 'validated') return msg('Only an issue whose re-check passed can be closed.'); const s = load(); Object.assign(s.res[x.k], {stage: 'closed', closedOn: TODAY}); save(s); logRec(`Data health: closed ${x.t} for ${x.pid} with evidence`, s.res[x.k].ev); fire(); return rer('Closed with evidence. It is listed under <b>Closed with evidence</b>.'); }
    const sd = t.closest('[data-ausend]'); if (sd && CTX) { const x = health(CTX).find(y => y.k === sd.dataset.ausend); if (!x) return; if (window.HIO_MSG) HIO_MSG.add({from: 'sys', to: 'o', kind: 'note', pid: x.pid, pname: x.who, case: x.cid || '', subj: `Data health: ${x.t}`, body: `${x.what}. ${x.fix} (Owner: ${x.ow})`, due: x.sev === 'fix' ? addD(TODAY, 5) : addD(TODAY, 10), need: 1}); const s = load(); s.sent[x.k] = TODAY; save(s); return msg(`Sent to <b>${E(x.ow)}</b> in Messages, with the fix. No email.`); }
    if (t.closest('[data-aucd]') && CTX && window.HIO_REC) { const L = health(CTX).filter(x => x.k.startsWith('cd:') && !x.done); const b = HIO_REC.commit('Data health: closed-day internal targets', 'Internal targets moved to the working day before; federal deadlines unchanged', L.map(x => ({id: x.cid, f: 'du', to: x.to, from: CTX.C.find(c => c.id === x.cid).du}))); { const s = load(); L.forEach(x => { s.res[x.k] = {stage: 'validated', corr: `Internal target moved to ${nice(x.to)}`, ev: `Batch ${b}; re-check: ${nice(x.to)} is an open day`, by: 'Associate Director', on: TODAY, chg: b, snap: {t: x.t, sev: x.sev, pid: x.pid, cid: x.cid, who: x.who, ow: x.ow, what: x.what, fix: x.fix}}; }); save(s); } return rer(`Moved <b>${L.length}</b> internal targets as <b>${b}</b>. Federal deadlines are unchanged. Each one re-checked and is ready to close with its evidence. Undo is in Records and access → Change log.`); }
    const off = t.closest('[data-auoff]'); if (off) { setOOO(ooo().filter(o => o.who !== off.dataset.auoff), 'Back in office'); return rer('Removed. Their cases are back with them.'); }
    if (t.closest('[data-auadd]')) { const w = document.getElementById('auW').value, f = document.getElementById('auF').value, to = document.getElementById('auT').value, y = document.getElementById('auY').value.trim(); if (!f || !to || to < f) return msg('Choose a start and an end date.'); setOOO(ooo().filter(o => o.who !== w).concat([{who: w, from: f, to, why: y}]), y || 'Out of office'); return rer(`Added. From <b>${nice(f)}</b>, ${E(w)}’s open cases go to <b>${E(backup()[w])}</b> until ${nice(to)}.`); }
  });

  window.HIO_AUTO = {TODAY, attach, cover, health, remindersFor, reminderStats, backup, ooo, outOn, passport, setOOO, setBackup, ui: {page, tvBanner, studentBox}};
})();
