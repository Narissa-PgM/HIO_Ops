/* HIO records and access: who sees what, people shared between Schools, closing a term into the archive with retention dates,
   and the Associate Director's admin mode (change any record, bulk changes, mass loading), every change logged and undoable.
   Work sample: synthetic data, changes saved in this browser only. */
(() => {
  if (window.HIO_REC) return;
  const TODAY = (window.HIO_DATA && HIO_DATA.asOf) || '2026-12-10', KEY = 'hio-rec-v1', ADM = 'hio-admin-on';   // one scenario date for every page, set in hio-data.js
  const SHARED = [{"pid":"H7727","pname":"Fatima Li","v":"J-1","kind":"Scholar","a":{"s":"HMS","u":"HMS Systems Biology","fte":60},"b":{"s":"GSAS","u":"FAS Chemistry and Chemical Biology","fte":40},"note":"HMS pays and sponsors. The FAS lab work is part of the same research program, so it is listed on the DS-2019."},{"pid":"H7156","pname":"Rafael Tan","v":"H-1B","kind":"Scholar","a":{"s":"HSPH","u":"Harvard Chan Epidemiology","fte":75},"b":{"s":"GSAS","u":"FAS Molecular and Cellular Biology","fte":25},"note":"The FAS share is unpaid today. If FAS starts paying, HIO checks whether the petition needs an amendment first."},{"pid":"H4251","pname":"Rohan Joshi","v":"J-1","kind":"Scholar","a":{"s":"SEAS","u":"SEAS Bioengineering","fte":50},"b":{"s":"HMS","u":"HMS Genetics","fte":50},"note":"An even split: SEAS is the designated primary unit and the sponsor on the DS-2019."},{"pid":"H9499","pname":"Yasmin Tan","v":"H-1B","kind":"Scholar","a":{"s":"HOSP","u":"Affiliated hospital A","fte":80},"b":{"s":"HMS","u":"HMS Medicine","fte":20},"note":"A joint HMS and hospital appointment that HIO sponsors. The petition names the hospital worksite."},{"pid":"H7748","pname":"Sara Lopez","v":"O-1","kind":"Scholar","a":{"s":"HMS","u":"HMS Neurobiology","fte":100},"b":{"s":"GSAS","u":"FAS Psychology","fte":0},"note":"A zero-FTE affiliate appointment in FAS: no pay from FAS, so nothing changes for the visa."},{"pid":"H6136","pname":"Ravi Nguyen","v":"J-1","kind":"Scholar","a":{"s":"HKS","u":"HKS Belfer Center","fte":70},"b":{"s":"HBS","u":"HBS Strategy Unit","fte":30},"note":"HBS plans to pay 30% from Jan 1. HIO has to authorize pay outside the sponsoring department before it starts."},{"pid":"H3123","pname":"Olga Singh","v":"H-1B","kind":"Scholar","a":{"s":"GSAS","u":"FAS Physics","fte":60},"b":{"s":"SEAS","u":"SEAS Applied Physics","fte":40},"note":"FTE moves to 50/50 on Feb 1: an amendment check for percentage of time and pay source."},{"pid":"H3121","pname":"Yara Kato","v":"J-1","kind":"Scholar","a":{"s":"GSAS","u":"FAS Chemistry and Chemical Biology","fte":60},"b":{"s":"HMS","u":"HMS Biological Chemistry","fte":40},"note":"The FAS appointment ends Jun 30, 2027. If HMS keeps the scholar, HMS files a new sponsorship request: the second appointment does not carry the visa."},{"pid":"H7158","pname":"Luis Ghosh","v":"J-1","kind":"Scholar","a":{"s":"HSPH","u":"Harvard Chan Global Health","fte":50},"b":{"s":"HKS","u":"HKS Health Policy","fte":50},"note":"An even split: Harvard Chan is the sponsoring unit on the DS-2019."},{"pid":"H7726","pname":"Beatriz Banerjee","v":"H-1B","kind":"Scholar","a":{"s":"HMS","u":"HMS Health Care Policy","fte":70},"b":{"s":"HBS","u":"HBS Health Care Initiative","fte":30},"note":"Works one day a week at HBS: HIO checks that the worksite is on the petition."},{"pid":"H5526","pname":"Zhen Nakamura","v":"F-1","kind":"Joint degree student","a":{"s":"HKS","u":"HKS MPP","fte":50},"b":{"s":"HBS","u":"HBS MBA","fte":50},"note":"HKS asked for the I-20, so HKS owns the case. HIO is reviewing how the 2026 D/S rule affects joint degrees."},{"pid":"H6246","pname":"Chen Nguyen","v":"F-1","kind":"Joint degree student","a":{"s":"HLS","u":"HLS JD","fte":50},"b":{"s":"HKS","u":"HKS MPP","fte":50},"note":"HLS asked for the I-20, so HLS owns the case. HIO is reviewing how the 2026 D/S rule affects joint degrees."}];
  const HOLDS0 = {"H9500": {"reason": "Billing dispute D-301: the Office of the General Counsel asked HIO to keep these records", "at": "2026-11-24"}};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const P = d => new Date(d + 'T12:00:00');
  const ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P(d); x.setDate(x.getDate() + n); return ISO(x); };
  const addY = (d, n) => { const x = P(d); x.setFullYear(x.getFullYear() + n); return ISO(x); };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { if (!d) return ''; const x = P(d); return `${MO[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`; };
  const STAGES = ['Received', 'Documents complete', 'Data validated', 'Advisor review', 'DSO/ARO action', 'Closed'];
  const FIELD = {ow: 'Owner (operations)', ad: 'Advisor', s: 'School', sg: 'Stage', du: 'Internal target', cl: 'Closed on'};
  /* a case's date here is HIO's internal completion target; the federal or regulatory deadline behind it is protected and never changed by these tools */
  const FEDRULE = {
    'SEVIS registration': 'F-1: registered no later than 30 days after the School’s session start',
    'SEVIS validation': 'J-1: validated within 30 days after the Program Begin Date (22 CFR 62.13)',
    'OPT recommendation': 'USCIS must receive the student’s application within 30 days of the DSO recommendation',
    'STEM OPT extension': 'Filed before the current OPT end date',
    'Program extension': 'Extended before the program end date on the I-20',
    'J-1 extension': 'Extended before the program end date on the DS-2019',
    'End of program': 'Grace period after the program end date: 60 days (F-1), 30 days (J-1)',
    'H-1B petition': 'Filed before the current authorized stay ends',
    'Transfer out': 'Release date set with the new school, within the student’s permitted time'};
  const fedRule = t => FEDRULE[t] || 'No fixed federal date: internal target only';

  /* ---------- state ---------- */
  const load = () => { try { return Object.assign({changes: [], batches: [], closed: [], holds: {}, restored: {}, sharedChanges: [], log: [], pers: {}, recN: 0}, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return {changes: [], batches: [], closed: [], holds: {}, restored: {}, sharedChanges: [], log: [], pers: {}, recN: 0}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const fire = () => { try { dispatchEvent(new CustomEvent('hio-rec')); } catch (e) {} };
  const adminOn = () => { try { return sessionStorage.getItem(ADM) === '1'; } catch (e) { return false; } };
  const setAdmin = on => { try { on ? sessionStorage.setItem(ADM, '1') : sessionStorage.removeItem(ADM); } catch (e) {} logEv(on ? 'Admin mode turned on' : 'Admin mode turned off', ''); fire(); };
  function logEv(what, reason, extra) { const s = load(); s.log.unshift(Object.assign({at: new Date().toISOString(), by: 'Associate Director', what, reason}, extra || {})); s.log = s.log.slice(0, 400); save(s); }

  /* ---------- overrides: originals kept, every change replayable and undoable ---------- */
  let LIST = null, ORIG = null;
  function apply(list) {
    if (list !== LIST) { LIST = list; ORIG = {}; list.forEach(c => { ORIG[c.id] = {ow: c.ow, ad: c.ad, s: c.s, sg: c.sg, du: c.du, cl: c.cl}; }); }
    const idx = Object.fromEntries(list.map(c => [c.id, c]));
    Object.keys(ORIG).forEach(id => Object.assign(idx[id], ORIG[id]));
    const s = load(), live = new Set(s.batches.filter(b => !b.undone).map(b => b.id));
    s.changes.filter(ch => live.has(ch.b)).forEach(ch => { const c = idx[ch.id]; if (c) c[ch.f] = ch.to; });
    return list;
  }
  function commit(kind, reason, rows, by) {
    const s = load(), id = 'B-' + (s.batches.length + 1);
    s.batches.push({id, kind, at: new Date().toISOString(), reason, n: rows.length, undone: false, by: by || 'Associate Director'});
    rows.forEach(r => s.changes.push({b: id, id: r.id, f: r.f, to: r.to, from: r.from}));
    s.log.unshift({at: new Date().toISOString(), by: by || 'Associate Director', what: `${kind}: ${rows.length} change${rows.length === 1 ? '' : 's'} (${id})`, reason, batch: id});
    save(s); if (LIST) apply(LIST); fire(); return id;
  }
  function undo(bid) { const s = load(), b = s.batches.find(x => x.id === bid); if (!b || b.undone) return; b.undone = true; s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `Undid ${bid} (${b.n} change${b.n === 1 ? '' : 's'})`, reason: 'Undo', batch: bid}); save(s); if (LIST) apply(LIST); fire(); }

  /* ---------- the person's record: what a processed request or a data health fix changes, with its history ---------- */
  const PF = {addr: 'U.S. address', travel: 'Travel signature', doc: 'Document on file', passport: 'Passport expiry', sevisName: 'Family name checked against SEVIS', i94: 'I-94 on file', merged: 'Duplicate record merged'};
  const person = pid => load().pers[pid] || {};
  function personUpdate(pid, f, v, meta = {}) {
    const s = load(), r = s.pers[pid] || (s.pers[pid] = {}); s.recN = (s.recN || 0) + 1;
    const id = 'R-' + s.recN, prev = r[f] && !Array.isArray(r[f]) ? r[f].v : '';
    const e = {id, v, on: TODAY, src: meta.src || '', by: meta.by || 'Operations team', case: meta.case || ''};
    if (f === 'travel' || f === 'doc') (r[f] = Array.isArray(r[f]) ? r[f] : []).unshift(e); else r[f] = e;
    (r.hist = r.hist || []).unshift({id, f, from: prev, to: v, on: TODAY, src: e.src, by: e.by});
    s.log.unshift({at: new Date().toISOString(), by: e.by, what: `${id}: ${PF[f] || f} updated for ${pid}${e.src ? ' from ' + e.src : ''}`, reason: String(v).slice(0, 160)}); s.log = s.log.slice(0, 400);
    save(s); fire(); return id;
  }
  const allPersonChanges = () => { const s = load(); return Object.entries(s.pers).flatMap(([pid, r]) => (r.hist || []).map(h => Object.assign({pid}, h))).sort((a, b) => +b.id.slice(2) - +a.id.slice(2)); };
  function event(what, reason, by) { logEv(what, reason, {by: by || 'Associate Director'}); fire(); }

  /* ---------- checks for any change ---------- */
  let CTX = {staff: [], advisors: [], schools: [], federal: () => false};
  const closedDay = d => window.HIO_CAL ? (HIO_CAL.staffHours(d) === 0 || HIO_CAL.hioService(d) === 'none') : [0, 6].includes(P(d).getDay());
  const dayBefore = d => { let x = addD(d, -1); while (closedDay(x)) x = addD(x, -1); return x; };
  function check(c, f, v) {
    if (!c) return {err: 'Unknown case ID'};
    if (f === 'ow' && !CTX.staff.includes(v)) return {err: `Not an operations owner: ${v}`};
    if (f === 'ad' && !CTX.advisors.includes(v)) return {err: `Not an advisor: ${v}`};
    if (f === 's' && !CTX.schools.includes(v)) return {err: `Not a School code: ${v}`};
    if (f === 'sg') { const n = /^\d$/.test(v) ? +v : STAGES.findIndex(x => x.toLowerCase() === String(v).toLowerCase()); if (n < 0 || n > 5) return {err: `Not a stage: ${v}`}; return {v: n, warn: n === 5 && c.sg < 5 ? 'Closes the case' : ''}; }
    if (f === 'du' || f === 'cl') { if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(P(v))) return {err: `Not a date (use YYYY-MM-DD): ${v}`}; return {v, warn: closedDay(v) ? `${nice(v)} is a closed day; the working day before is ${nice(dayBefore(v))}` : ''}; }
    return {v};
  }

  /* ---------- terms, archive and retention ---------- */
  const TERMS = [{id: 'F26', t: 'Fall 2026', a: '2026-08-01', b: '2026-12-31'}, {id: 'S27', t: 'Spring 2027', a: '2027-01-01', b: '2027-05-31'}, {id: 'U27', t: 'Summer 2027', a: '2027-06-01', b: '2027-07-31'}];
  const FY = {id: 'FY27', t: 'Fiscal year 2027', a: '2026-07-01', b: '2027-06-30'};
  const termOf = d => TERMS.find(t => d >= t.a && d <= t.b) || null;
  const RULE = {
    'F-1': ['3 years after the student stops a full course of study or ends post-completion OPT', '8 CFR 214.3(g)', 3],
    'J-1': ['3 years after the exchange program ends', '22 CFR 62.10', 3],
    'H-1B': ['1 year after the last H-1B work under the LCA (public access file); payroll 3 years', '20 CFR 655.760', 1],
    'O-1': ['No single federal period; kept 3 years until Harvard’s schedule is confirmed', 'Harvard GRS', 3],
    'TN': ['No single federal period; kept 3 years until Harvard’s schedule is confirmed', 'Harvard GRS', 3]};
  const retention = p => { const r = RULE[p.v] || RULE['O-1']; const base = p.en && p.en > TODAY ? p.en : TODAY; return {date: addY(base, r[2]), rule: r[0], cite: r[1]}; };
  const isArchived = c => { if (c.sg !== 5 || !c.cl) return false; const s = load(), t = termOf(c.cl); return !!t && s.closed.some(x => x.id === t.id) && !s.restored[c.id]; };
  const holds = () => Object.assign({}, HOLDS0, load().holds);
  function closeTerm(tid, list, reason) {
    const t = TERMS.find(x => x.id === tid), s = load(); if (!t || s.closed.some(x => x.id === tid)) return 0;
    const n = list.filter(c => c.sg === 5 && c.cl && c.cl >= t.a && c.cl <= t.b).length;
    s.closed.push({id: tid, t: t.t, at: new Date().toISOString(), n, reason}); s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `Closed ${t.t}: ${n} closed cases archived, read-only`, reason}); save(s); fire(); return n;
  }
  function reopenTerm(tid) { const s = load(), i = s.closed.findIndex(x => x.id === tid); if (i < 0) return; const t = s.closed.splice(i, 1)[0]; s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `Reopened ${t.t}`, reason: 'Undo'}); save(s); fire(); }
  function restore(cid, reason) { const s = load(); s.restored[cid] = {at: TODAY, reason}; s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `Restored ${cid} from the archive`, reason}); save(s); fire(); }
  function setHold(key, reason, on) { const s = load(); if (on) s.holds[key] = {reason, at: TODAY}; else { delete s.holds[key]; } s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `${on ? 'Placed' : 'Released'} legal hold on ${key}`, reason}); save(s); fire(); }

  /* ---------- shared appointments ---------- */
  const sharedFor = pid => SHARED.find(x => x.pid === pid) || null;
  const sharedWith = (pid, sch) => { const x = sharedFor(pid); return !!x && (x.a.s === sch || x.b.s === sch); };
  function recordShared(pid, what, when, reason) {
    const x = sharedFor(pid); if (!x) return null;
    const h1b = /H-1B|O-1|TN/.test(x.v), j1 = x.v === 'J-1', stu = x.kind === 'Student';
    const flag = stu ? 'HIO advisor reviews whether the change affects the I-20 under the 2026 D/S rule before it takes effect' : h1b ? `Amendment check before ${nice(when)}: a change in ${what.toLowerCase()} may need an amended ${x.v} petition` : j1 ? `HIO authorization before ${nice(when)}: work or pay outside the sponsoring department needs HIO review` : 'HIO review before it takes effect';
    const s = load(); s.sharedChanges.unshift({pid, what, when, reason, flag, at: TODAY}); s.log.unshift({at: new Date().toISOString(), by: 'Associate Director', what: `Shared appointment change recorded for ${x.pname}: ${what}`, reason}); save(s); fire();
    if (window.HIO_MSG) HIO_MSG.add({from: 'ad', to: 'v', kind: 'review', pid, pname: x.pname, subj: `Shared appointment: ${what}`, body: `${x.a.u} and ${x.b.u} plan this change from ${nice(when)}: ${what}. ${flag}.`, due: addD(when, -10) > TODAY ? addD(when, -10) : addD(TODAY, 3), need: x.v === 'H-1B' ? 5 : 2});
    return flag;
  }

  /* ---------- who sees what ---------- */
  const ROLES = ['Director and Associate Director', 'Operations', 'Advisor (DSO/ARO)', 'School staff', 'Student or scholar'];
  const MATRIX = [
    ['Executive reporting', '<b>✓</b> All of HIO', 'Limited: their queue', 'Limited: their caseload', 'Own School', '—'],
    ['Case management', '<b>✓</b> Every case', 'Assigned cases', 'Assigned cases', 'Limited: status and dates', 'Own requests'],
    ['Immigration decisions', 'Authorized officials only', '—', 'Authorized officials only', '—', '—'],
    ['Internal messages', 'Authorized: every message, for oversight', 'On assigned cases', 'On assigned cases', 'Messages to their School', '<b>Never</b>'],
    ['Client correspondence', '<b>✓</b>', 'Assigned cases', 'Assigned cases', 'Limited', 'Own messages'],
    ['Document verification', 'Oversight', 'Assigned cases', 'Assigned cases', 'Limited: enrollment proof', 'Submit only'],
    ['Record changes', 'Authorized: the Associate Director in admin mode, logged', 'Restricted: through the case lifecycle', 'Restricted: through the case lifecycle', 'Restricted: confirm enrollment and dates', 'Request a change'],
    ['Audit logs and archive', '<b>✓</b> Close terms, holds; the Director approves destruction', 'Restricted', 'Restricted', '—', '—']];

  /* ---------- CSV ---------- */
  const csvParse = t => { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(f); f = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = ''; } else f += ch; } if (f || r.length) { r.push(f); rows.push(r); } return rows.filter(x => x.some(y => y.trim())); };
  const csvCell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const dl = (name, text) => { const b = new Blob([text], {type: 'text/csv'}), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600); };
  const COLS = {case_id: null, owner: 'ow', advisor: 'ad', school: 's', stage: 'sg', target: 'du', due: 'du'};

  /* ---------- look ---------- */
  const CSS = `
.ra h2{scroll-margin-top:150px}.ra .ra-note{font-size:13.5px;color:#5d6970}
.ra-card{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:12px 14px;margin:10px 0}
.ra-tbl{width:100%;border-collapse:collapse;font-size:14px}.ra-tbl th,.ra-tbl td{text-align:left;padding:7px 8px;border-bottom:1px solid #e6e9e7;vertical-align:top}.ra-tbl th{font-size:12.5px;color:#5d6970;background:#f7f9fb}
.ra-tw{overflow-x:auto}
.ra-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0}.ra-k>div{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px}.ra-k b{display:block;font-size:22px;color:#13243b}.ra-k span{font-size:13px;color:#5d6970}
.ra-f{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:8px 0}.ra-f label{display:grid;gap:3px;font-size:13px;color:#5d6970}.ra-f input,.ra-f select{font:inherit;font-size:14.5px;padding:6px 8px;border:1px solid #c9ceca;border-radius:6px;background:#fff;color:#1f2a30;min-width:120px}
.ra-btn{font:inherit;font-size:14px;border:1px solid #13243b;background:#13243b;color:#fff;border-radius:7px;padding:6px 13px;cursor:pointer}.ra-btn.ghost{background:#fff;color:#13243b}.ra-btn.red{background:#a51c30;border-color:#a51c30}.ra-btn[disabled]{opacity:.45;cursor:not-allowed}
.ra-pill{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;background:#eef3f7;color:#3d5a6c;white-space:nowrap}.ra-pill.warn{background:#fbf3e4;color:#7a5513}.ra-pill.bad{background:#fbeef0;color:#a51c30}.ra-pill.ok{background:#e6f1ee;color:#1f6b55}
.ra-adm{border:2px solid #a51c30;border-radius:12px;padding:12px 14px;background:#fffafa}.ra-adm.off{border-color:#dfe3e1;background:#fff}
.ra-adm .bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.ra-sw{display:inline-flex;align-items:center;gap:8px;font-weight:700}.ra-sw i{width:40px;height:22px;border-radius:11px;background:#c9ceca;position:relative;display:inline-block}.ra-sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}.ra-sw.on i{background:#a51c30}.ra-sw.on i::after{left:21px}
.ra-msg{font-size:14px;margin:6px 0;min-height:1em}.ra-msg.ok{color:#1f6b55}.ra-msg.bad{color:#a51c30}
.ra-box{background:#f7f9fb;border:1px solid #d5dde7;border-left:5px solid #13243b;border-radius:10px;padding:10px 12px;margin:10px 0;font-size:14.5px}
.ra-box.hot{border-left-color:#a51c30}
@media(max-width:700px){.ra-k{grid-template-columns:1fr 1fr}}`;
  const st = document.createElement('style'); st.id = 'ra-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  const pill = (t, k) => `<span class="ra-pill ${k || ''}">${E(t)}</span>`;

  /* ---------- UI pieces ---------- */
  function sharedTable(rows, opts = {}) {
    const s = load();
    return `<div class="ra-tw"><table class="ra-tbl"><thead><tr><th>Person</th><th>Visa</th><th>Sponsoring unit (owns the case)</th><th>Second unit (sees it, read-only)</th><th>What to watch</th>${opts.act ? '<th></th>' : ''}</tr></thead><tbody>${rows.map(x => { const ch = s.sharedChanges.filter(c => c.pid === x.pid); return `<tr><td><b>${E(x.pname)}</b><br><span class="ra-note">${E(x.kind)}</span></td><td>${E(x.v)}</td><td>${E(x.a.u)}<br>${pill(x.a.fte + '% FTE', 'ok')}</td><td>${E(x.b.u)}<br>${pill(x.b.fte + '% FTE')}</td><td>${E(x.note)}${ch.map(c => `<br>${pill('Change recorded', 'warn')} ${E(c.what)} from ${nice(c.when)}: <b>${E(c.flag)}</b>`).join('')}</td>${opts.act ? `<td><button type="button" class="ra-btn ghost" data-rashared="${E(x.pid)}">Record a change</button></td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
  }
  function profileBox(pid, p, cases) {
    const x = sharedFor(pid), h = holds()[pid], arch = (cases || []).filter(isArchived), r = p ? retention(p) : null, pr = person(pid);
    const pl = ['addr', 'passport', 'sevisName', 'i94', 'merged'].filter(f => pr[f]).map(f => `${E(PF[f])}: <b>${E(pr[f].v)}</b> <span class="ra-note">(${E(pr[f].id)}${pr[f].src ? ' from ' + E(pr[f].src) : ''}, ${nice(pr[f].on)}, ${E(pr[f].by)})</span>`)
      .concat(['travel', 'doc'].flatMap(f => (pr[f] || []).map(e => `${E(PF[f])}: <b>${E(e.v)}</b> <span class="ra-note">(${E(e.id)}${e.src ? ' from ' + E(e.src) : ''}, ${nice(e.on)}, ${E(e.by)})</span>`)));
    if (!x && !arch.length && !h && !pl.length) return '';
    return `<div class="ra-box${h ? ' hot' : ''}">${x ? `<b>Shared appointment.</b> ${E(x.a.u)} (${x.a.fte}% FTE) sponsors the ${E(x.v)} and owns the case; ${E(x.b.u)} (${x.b.fte}% FTE) sees it read-only. ${E(x.note)}<br>` : ''}
      ${arch.length ? `<b>${arch.length} closed case${arch.length > 1 ? 's' : ''} archived</b> (read-only). ${r ? `Keep until at least <b>${nice(r.date)}</b>: ${E(r.rule)} (${E(r.cite)}), then check Harvard’s General Records Schedule.` : ''}<br>` : ''}
      ${h ? `<b style="color:#a51c30">Legal hold</b> since ${nice(h.at)}: ${E(h.reason)}. Nothing for this person can be destroyed.<br>` : ''}
      ${pl.length ? `<b>Record updates</b> (synthetic record, each one logged):<ul style="margin:4px 0 0 18px;padding:0">${pl.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
  }
  function schoolShared(sch, names) {
    const rows = SHARED.filter(x => x.a.s === sch || x.b.s === sch);
    if (!rows.length) return '';
    return `<h3 style="margin-top:22px">Shared with another School</h3><p class="sub">People whose appointment or degree sits in two Schools. <b>The sponsoring unit owns the case</b>; the other School sees it read-only and is told about anything that affects it.</p>
      <div class="ra-card ra">${sharedTable(rows)}</div>`;
  }

  function adminPage(ctx) {
    CTX = Object.assign(CTX, ctx);
    const s = load(), on = adminOn(), C = ctx.C, PI = ctx.PI, H = holds();
    const closedT = TERMS.map(t => { const L = C.filter(c => c.sg === 5 && c.cl && c.cl >= t.a && c.cl <= t.b); const done = s.closed.find(x => x.id === t.id); return {t, n: L.length, open: C.filter(c => c.sg < 5 && c.o <= t.b && c.o >= t.a).length, done, L}; });
    const arch = C.filter(isArchived), elig = arch.filter(c => { const p = PI[c.p]; return p && retention(p).date <= TODAY && !H[c.p]; });
    const nextRev = arch.length ? arch.map(c => retention(PI[c.p]).date).sort()[0] : '';
    const people = ctx.people || [];
    const batches = s.batches.slice().reverse();
    return `<div class="ra">
    <p class="kick">This role · records and access</p><h1>Records and access</h1>
    <p class="lede">Everything works in the open: <b>the Director and the Associate Director see every record and every message</b>; everyone else sees <b>only their assignments</b>, and access moves with the case when it is reassigned. Closed work is <b>archived by term</b>, kept for its retention period, and destroyed only with approval and never under a legal hold. The Associate Director can <b>change any record, in bulk or by file</b>, with a reason, a log and undo.</p>

    <h2 id="ra-who">Who sees what</h2>
    <div class="ra-card ra-tw"><table class="ra-tbl"><thead><tr><th>Function</th>${ROLES.map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${MATRIX.map(r => `<tr><td><b>${r[0]}</b></td>${r.slice(1).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <p class="ra-note"><b>Role permissions and case permissions are separate.</b> The role sets <b>what kind of work</b> someone may do; the case assignment sets <b>which records</b>. Being an advisor does not open every case: an advisor sees the cases assigned to them, plus those they cover while a colleague is out. <b>Immigration decisions</b> (travel signatures, OPT and CPT recommendations, SEVIS actions) need a person designated in SEVIS as a DSO or ARO, whatever their title. A second School on a shared appointment sees that one person read-only. Hospital billing and other outside offices have no access; email is their route and the reply is filed on the case.</p>
    <p class="ra-note"><b>Simulated permissions in this work sample:</b> you choose a role on screen; nothing is enforced by sign-in. In production, HarvardKey roles would enforce each row. Reassigning a case moves access with it: the new owner sees it at once and the earlier owner no longer does, while the change log keeps who held it and when. Least privilege, as Harvard’s data security policy asks for student and immigration records (Level 3 and above).</p></div>
    <div class="ra-f"><label>Preview what one person sees<select id="raPrev"><option value="">Choose a person</option>${people.map(([k, l]) => `<option value="${E(k)}">${E(l)}</option>`).join('')}</select></label></div><div id="raPrevOut"></div>

    <h2 id="ra-shared">Shared appointments and joint degrees</h2>
    <p class="ra-note">Harvard ties a scholar’s visa to the <b>sponsoring department</b> on the visa documents; work or pay from another unit, or a change in percentage of time, goes to HIO first. FTE sets each unit’s share of the appointment, and the primary unit handles administration. Joint-degree students stay with the School that asked for the I-20 while HIO reviews the 2026 D/S rule.</p>
    <div class="ra-card">${sharedTable(SHARED, {act: true})}</div>

    <h2 id="ra-archive">Close a term and archive</h2>
    <div class="ra-k"><div><b>${arch.length.toLocaleString()}</b><span>archived cases (read-only)</span></div><div><b>${s.closed.length}</b><span>terms closed</span></div><div><b>${elig.length}</b><span>past retention, waiting for review</span></div><div><b>${Object.keys(H).length}</b><span>legal holds</span></div></div>
    <div class="ra-card ra-tw"><table class="ra-tbl"><thead><tr><th>Term</th><th>Closed cases</th><th>Still open</th><th>Status</th><th></th></tr></thead><tbody>${closedT.map(x => `<tr><td><b>${x.t.t}</b><br><span class="ra-note">${nice(x.t.a)} to ${nice(x.t.b)}</span></td><td>${x.n.toLocaleString()}</td><td>${x.open.toLocaleString()}</td><td>${x.done ? pill('Closed ' + nice(x.done.at.slice(0, 10)), 'ok') : x.t.b < TODAY ? pill('Ready to close', 'warn') : pill('In progress')}</td><td>${x.done ? `<button type="button" class="ra-btn ghost" data-raopen="${x.t.id}"${on ? '' : ' disabled'}>Reopen</button>` : x.n ? `<button type="button" class="ra-btn" data-raclose="${x.t.id}"${on ? '' : ' disabled'} title="${x.t.b > TODAY ? 'The term ends ' + nice(x.t.b) + '; closing now archives only the cases already closed' : ''}">${x.t.b > TODAY ? 'Close early' : 'Close and archive'}</button>` : ''}</td></tr>`).join('')}
      <tr><td><b>${FY.t}</b><br><span class="ra-note">${nice(FY.a)} to ${nice(FY.b)}</span></td><td colspan="4" class="ra-note">Closes after Summer 2027, with the year-end summary for the Director and the accrual check with Campus Services Finance.</td></tr></tbody></table>
    <p class="ra-note"><b>Closing a term:</b> 1. every case closed in the term becomes read-only and leaves the daily lists; 2. counts are reconciled and a term summary goes to the Director’s Messages; 3. each case gets a retention date; 4. open cases roll into the next term untouched. Archived records stay searchable for the Director and the Associate Director.</p></div>
    <div class="ra-card"><b>Retention, by visa</b><div class="ra-tw"><table class="ra-tbl"><thead><tr><th>Visa</th><th>Keep at least</th><th>Source</th></tr></thead><tbody>${Object.entries(RULE).map(([k, r]) => `<tr><td>${k}</td><td>${E(r[0])}</td><td>${E(r[1])}</td></tr>`).join('')}</tbody></table></div>
      <p class="ra-note">These are the federal minimums. <b>Harvard’s General Records Schedule</b> (grs.harvard.edu, HarvardKey) sets the University’s period and may be longer; the platform never destroys anything by itself. When a record passes both, it is listed for review; the Associate Director confirms, the Director approves, and the destruction is documented on Harvard’s in-office destruction form. ${nextRev ? `Next archived record reaches its federal minimum on <b>${nice(nextRev)}</b>.` : ''}</p></div>
    <div class="ra-card"><b>Legal holds</b> <span class="ra-note">A hold from the Office of the General Counsel stops any destruction for that person until it is released.</span>
      <div class="ra-tw"><table class="ra-tbl"><thead><tr><th>Person</th><th>Reason</th><th>Since</th><th></th></tr></thead><tbody>${Object.entries(H).map(([k, h]) => `<tr><td>${E(PI[k] ? ctx.name(PI[k]) : k)}</td><td>${E(h.reason)}</td><td>${nice(h.at)}</td><td>${HOLDS0[k] && !load().holds[k] ? '' : `<button type="button" class="ra-btn ghost" data-rahold="${E(k)}"${on ? '' : ' disabled'}>Release</button>`}</td></tr>`).join('') || '<tr><td colspan="4">None</td></tr>'}</tbody></table></div>
      <div class="ra-f"><label>Person ID<input id="raHoldP" placeholder="e.g. ${E(C[0] ? C[0].p : 'H1001')}"></label><label>Reason<input id="raHoldR" placeholder="e.g. OGC request, audit"></label><button type="button" class="ra-btn" data-raholdadd${on ? '' : ' disabled'}>Place hold</button></div></div>

    <h2 id="ra-admin">Admin mode</h2>
    <div class="ra-adm ${on ? '' : 'off'}"><p class="ra-note" style="margin:0 0 8px"><b>Synthetic demonstration only.</b> Do not upload actual student, scholar, immigration or confidential institutional information. Changes are saved in this browser only. Admin mode demonstrates governance (reasons, a log, undo); it is not production security.</p><div class="bar"><button type="button" class="ra-sw ${on ? 'on' : ''}" data-raadm style="background:none;border:0;font:inherit;cursor:pointer"><i></i>${on ? 'Admin mode is on' : 'Admin mode is off'}</button><span class="ra-note">${on ? 'Every change asks for a reason, goes into the log and can be undone. It turns itself off when this browser closes.' : 'For the Associate Director. Turn it on to change any record, in bulk or by file.'}</span></div>
    ${on ? `
      <h3>Change one case</h3>
      <div class="ra-f"><label>Case ID<input id="raOne" placeholder="e.g. ${E(C.find(c => c.sg < 5).id)}"></label><button type="button" class="ra-btn ghost" data-raload>Open</button></div><div id="raOneOut"></div>
      <h3>Change many at once</h3>
      <div class="ra-f"><label>School<select id="raBS"><option value="">Any</option>${CTX.schools.map(x => `<option>${E(x)}</option>`).join('')}</select></label>
        <label>Owner<select id="raBO"><option value="">Any</option>${CTX.staff.map(x => `<option>${E(x)}</option>`).join('')}</select></label>
        <label>Advisor<select id="raBA"><option value="">Any</option>${CTX.advisors.map(x => `<option>${E(x)}</option>`).join('')}</select></label>
        <label>Request type<select id="raBT"><option value="">Any</option>${[...new Set(C.map(c => c.t))].sort().map(x => `<option>${E(x)}</option>`).join('')}</select></label>
        <label>Stage<select id="raBG"><option value="">Any open</option>${STAGES.slice(0, 5).map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></label>
        <label>Internal target on or before<input id="raBD" type="date"></label></div>
      <div class="ra-f"><label>Then<select id="raBX"><option value="ow">Reassign owner to</option><option value="ad">Reassign advisor to</option><option value="du">Set internal target to</option><option value="sg">Set stage to</option></select></label>
        <label>Value<input id="raBV" placeholder="e.g. Marco (Operations)" list="raVals"></label><datalist id="raVals">${CTX.staff.concat(CTX.advisors, STAGES).map(x => `<option value="${E(x)}">`).join('')}</datalist>
        <label>Reason<input id="raBR" placeholder="e.g. Lena on leave Dec 21 to Jan 8"></label><button type="button" class="ra-btn ghost" data-rabprev>Preview</button></div><div id="raBOut"></div>
      <h3>Load changes from a file</h3>
      <p class="ra-note">A CSV with <b>case_id</b> and any of <b>owner, advisor, school, stage, target</b> (the internal target date; federal deadlines cannot be loaded or changed). Blank cells change nothing. Every row is checked first; nothing is saved until you confirm.</p>
      <div class="ra-f"><button type="button" class="ra-btn ghost" data-ratpl>Download the template</button><label class="ra-btn ghost" style="cursor:pointer">Choose CSV<input type="file" id="raFile" accept=".csv,text/csv" style="display:none"></label><label>Reason<input id="raFR" placeholder="e.g. Spring advisor assignments"></label></div><div id="raFOut"></div>` : ''}</div>

    <h2 id="ra-log">Change log</h2>
    ${(() => { const L = allPersonChanges(); return L.length ? `<div class="ra-card ra-tw"><b>Record updates from requests and data health fixes</b><table class="ra-tbl"><thead><tr><th>Change</th><th>Person</th><th>What changed</th><th>From</th><th>By</th><th>On</th></tr></thead><tbody>${L.slice(0, 60).map(h => `<tr><td><b>${E(h.id)}</b></td><td>${E(h.pid)}</td><td>${E(PF[h.f] || h.f)}: ${E(h.to)}${h.from ? `<br><span class="ra-note">was ${E(h.from)}</span>` : ''}</td><td>${E(h.src || '—')}</td><td>${E(h.by)}</td><td>${nice(h.on)}</td></tr>`).join('')}</tbody></table></div>` : ''; })()}
    <div class="ra-card ra-tw">${batches.length ? `<table class="ra-tbl"><thead><tr><th>Batch</th><th>What</th><th>Reason</th><th>When</th><th></th></tr></thead><tbody>${batches.map(b => `<tr><td><b>${b.id}</b></td><td>${E(b.kind)}: ${b.n} change${b.n === 1 ? '' : 's'}${b.undone ? ' ' + pill('Undone') : ''}</td><td>${E(b.reason)}</td><td>${E(b.at.slice(0, 16).replace('T', ' '))}</td><td>${b.undone ? '' : `<button type="button" class="ra-btn ghost" data-raundo="${b.id}"${on ? '' : ' disabled'}>Undo</button>`}</td></tr>`).join('')}</tbody></table>` : '<p class="ra-note">No record changes yet.</p>'}
      <details style="margin-top:8px"><summary>Every event (${s.log.length})</summary><table class="ra-tbl"><tbody>${s.log.slice(0, 80).map(l => `<tr><td>${E(l.at.slice(0, 16).replace('T', ' '))}</td><td>${E(l.what)}</td><td>${E(l.reason || '')}</td></tr>`).join('')}</tbody></table></details></div>
    <p class="ra-note" id="raMsg" role="status"></p></div>`;
  }

  /* ---------- handlers ---------- */
  const $ = q => document.querySelector(q), val = q => ($(q) || {}).value || '';
  const msg = (t, ok) => { const m = $('#raMsg'); if (m) { m.className = 'ra-note ra-msg ' + (ok ? 'ok' : 'bad'); m.innerHTML = t; } };
  let PEND = null;
  const rowsTable = (rows, C) => `<div class="ra-tw"><table class="ra-tbl"><thead><tr><th>Case</th><th>Field</th><th>Now</th><th>New</th><th>Check</th></tr></thead><tbody>${rows.slice(0, 40).map(r => `<tr><td>${E(r.id)}</td><td>${E(FIELD[r.f] || r.f || '')}</td><td>${E(r.f === 'sg' ? STAGES[r.from] : r.from)}</td><td>${E(r.f === 'sg' ? STAGES[r.to] : r.to)}</td><td>${r.err ? pill(r.err, 'bad') : r.warn ? pill(r.warn, 'warn') : pill('OK', 'ok')}</td></tr>`).join('')}</tbody></table></div>${rows.length > 40 ? `<p class="ra-note">…and ${rows.length - 40} more.</p>` : ''}`;
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest || !t.closest('.ra, [data-rashared]')) return;
    const C = CTX.C, idx = C ? Object.fromEntries(C.map(c => [c.id, c])) : {};
    if (t.closest('[data-raadm]')) { setAdmin(!adminOn()); return CTX.rerender && CTX.rerender(); }
    if (t.closest('[data-raclose]')) { const id = t.closest('[data-raclose]').dataset.raclose, n = closeTerm(id, C, 'Term closed by the Associate Director'); if (window.HIO_MSG && n) HIO_MSG.add({from: 'ad', to: 'dr', kind: 'update', subj: `${TERMS.find(x => x.id === id).t} closed: ${n.toLocaleString()} cases archived`, body: `${n.toLocaleString()} closed cases are now read-only in the archive, each with a retention date. Open cases roll into the next term. Summary attached to the term record.`, due: '', need: 0}); return CTX.rerender && CTX.rerender(`Closed and archived <b>${n.toLocaleString()}</b> cases. A summary is in the Director’s Messages.`); }
    if (t.closest('[data-raopen]')) { reopenTerm(t.closest('[data-raopen]').dataset.raopen); return CTX.rerender && CTX.rerender('Term reopened.'); }
    if (t.closest('[data-rahold]')) { setHold(t.closest('[data-rahold]').dataset.rahold, 'Released', false); return CTX.rerender && CTX.rerender('Hold released.'); }
    if (t.closest('[data-raholdadd]')) { const p = val('#raHoldP').trim().toUpperCase(), r = val('#raHoldR').trim(); if (!CTX.PI[p] || !r) return msg('Enter a known person ID and a reason.'); setHold(p, r, true); return CTX.rerender && CTX.rerender(`Hold placed on ${E(p)}.`); }
    if (t.closest('[data-raundo]')) { undo(t.closest('[data-raundo]').dataset.raundo); return CTX.rerender && CTX.rerender('Undone. The records are back as they were.'); }
    if (t.closest('[data-raload]')) {
      const c = idx[val('#raOne').trim().toUpperCase()], out = $('#raOneOut'); if (!c) { out.innerHTML = '<p class="ra-msg bad">No case with that ID.</p>'; return; }
      out.innerHTML = `<div class="ra-card"><b>${E(c.id)}</b> · ${E(c.t)} · ${E(CTX.name(CTX.PI[c.p]))}${isArchived(c) ? ' ' + pill('Archived', 'warn') : ''}
        <div class="ra-f"><label>Owner<select id="raO_ow">${CTX.staff.map(x => `<option${x === c.ow ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
        <label>Advisor<select id="raO_ad">${CTX.advisors.map(x => `<option${x === c.ad ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
        <label>School<select id="raO_s">${CTX.schools.map(x => `<option${x === c.s ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
        <label>Stage<select id="raO_sg">${STAGES.map((x, i) => `<option value="${i}"${i === c.sg ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>Internal target (adjustable)<input id="raO_du" type="date" value="${E(c.du)}"></label></div>
        <p class="ra-note" style="margin:4px 0">🔒 <b>Federal or regulatory deadline (protected):</b> ${E(fedRule(c.t))}. It is never changed here; a wrong federal date is corrected at its source in the deadline register.</p>
        <div class="ra-f"><label style="flex:1">Reason (required)<input id="raO_r" placeholder="e.g. Advisor changed after the School’s request"></label><button type="button" class="ra-btn red" data-raone="${E(c.id)}">Save the change</button></div>${isArchived(c) ? `<button type="button" class="ra-btn ghost" data-rarest="${E(c.id)}">Restore from the archive</button>` : ''}</div>`;
      return;
    }
    if (t.closest('[data-rarest]')) { const r = val('#raO_r').trim(); if (!r) return msg('Add a reason first.'); restore(t.closest('[data-rarest]').dataset.rarest, r); return CTX.rerender && CTX.rerender('Restored from the archive.'); }
    if (t.closest('[data-raone]')) {
      const c = idx[t.closest('[data-raone]').dataset.raone], r = val('#raO_r').trim(); if (!r) return msg('Add a reason: every change is logged with one.');
      const rows = []; for (const f of ['ow', 'ad', 's', 'sg', 'du']) { let v = val('#raO_' + f); if (f === 'sg') v = +v; if (String(v) !== String(c[f])) { const k = check(c, f, String(v)); if (k.err) return msg(E(k.err)); rows.push({id: c.id, f, to: f === 'sg' ? k.v : v, from: c[f]}); } }
      f_closeAdd(rows, c);
      if (!rows.length) return msg('Nothing changed.');
      const b = commit('Change one case', r, rows); return CTX.rerender && CTX.rerender(`Saved as <b>${b}</b>: ${rows.length} field${rows.length > 1 ? 's' : ''} on ${E(c.id)}.`);
    }
    if (t.closest('[data-rabprev]')) {
      const f = val('#raBX'), raw = val('#raBV').trim(), out = $('#raBOut');
      const L = C.filter(c => c.sg < 5 && (!val('#raBS') || c.s === val('#raBS')) && (!val('#raBO') || c.ow === val('#raBO')) && (!val('#raBA') || c.ad === val('#raBA')) && (!val('#raBT') || c.t === val('#raBT')) && (val('#raBG') === '' || c.sg === +val('#raBG')) && (!val('#raBD') || c.du <= val('#raBD')));
      if (!L.length) { out.innerHTML = '<p class="ra-msg bad">No open cases match.</p>'; PEND = null; return; }
      const rows = L.map(c => { const k = check(c, f, raw); return {id: c.id, f, to: k.v != null ? k.v : raw, from: c[f], err: k.err, warn: k.warn}; }).filter(r => String(r.to) !== String(r.from));
      const bad = rows.filter(r => r.err).length; PEND = {kind: 'Bulk change', rows: rows.filter(r => !r.err)};
      out.innerHTML = `<div class="ra-card"><b>${L.length.toLocaleString()} open cases match; ${rows.length - bad} will change${bad ? `, ${bad} cannot` : ''}.</b>${rowsTable(rows, C)}<div class="ra-f"><button type="button" class="ra-btn red" data-rabgo${PEND.rows.length ? '' : ' disabled'}>Apply ${PEND.rows.length} change${PEND.rows.length === 1 ? '' : 's'}</button></div></div>`;
      return;
    }
    if (t.closest('[data-rabgo]')) { const r = val('#raBR').trim(); if (!r) return msg('Add a reason for the bulk change.'); if (!PEND) return; const b = commit(PEND.kind, r, PEND.rows.map(({id, f, to, from}) => ({id, f, to, from}))); const n = PEND.rows.length; PEND = null; return CTX.rerender && CTX.rerender(`Applied <b>${n}</b> changes as <b>${b}</b>. Undo is in the change log.`); }
    if (t.closest('[data-ratpl]')) { const ex = C.filter(c => c.sg < 5).slice(0, 3); return dl('HIO-mass-update-template.csv', ['case_id,owner,advisor,school,stage,target'].concat(ex.map((c, i) => [c.id, i === 0 ? CTX.staff[1] : '', i === 1 ? CTX.advisors[1] : '', '', i === 2 ? 'Advisor review' : '', i === 0 ? addD(c.du, 7) : ''].map(csvCell).join(','))).join('\n')); }
    if (t.closest('[data-rafgo]')) { const r = val('#raFR').trim(); if (!r) return msg('Add a reason for the file load.'); if (!PEND) return; const b = commit(PEND.kind, r, PEND.rows.map(({id, f, to, from}) => ({id, f, to, from}))); const n = PEND.rows.length; PEND = null; return CTX.rerender && CTX.rerender(`Loaded <b>${n}</b> changes as <b>${b}</b>. Undo is in the change log.`); }
    if (t.closest('[data-raerr]')) { if (PEND && PEND.errs) dl('HIO-load-errors.csv', ['row,case_id,problem'].concat(PEND.errs.map(x => [x.row, x.id, x.err].map(csvCell).join(','))).join('\n')); return; }
    const sh = t.closest('[data-rashared]'); if (sh) { const x = sharedFor(sh.dataset.rashared), box = sh.closest('td'); box.innerHTML = `<div class="ra-f" style="flex-direction:column;align-items:stretch"><label>What changes<select id="raSW"><option>Percentage of time (FTE)</option><option>Pay source</option><option>Title or duties</option><option>Work location</option><option>Primary appointment ends</option></select></label><label>From<input id="raSD" type="date" value="${addD(TODAY, 45)}"></label><label>Reason<input id="raSR" placeholder="e.g. Grant moves to FAS"></label><button type="button" class="ra-btn" data-rashgo="${E(x.pid)}">Record and flag</button></div>`; return; }
    const sg = t.closest('[data-rashgo]'); if (sg) { const r = val('#raSR').trim() || 'Recorded by the Associate Director'; const f = recordShared(sg.dataset.rashgo, val('#raSW'), val('#raSD'), r); return CTX.rerender && CTX.rerender(`Recorded. <b>${E(f)}</b>. The advisor has it in Messages; no email.`); }
  });
  function f_closeAdd(rows, c) { const sg = rows.find(r => r.f === 'sg'); if (sg && sg.to === 5 && c.sg < 5) rows.push({id: c.id, f: 'cl', to: TODAY, from: c.cl || ''}); return true; }
  document.addEventListener('change', e => {
    if (e.target.id === 'raPrev') { const v = e.target.value, out = $('#raPrevOut'); if (!v) { out.innerHTML = ''; return; } const r = CTX.preview ? CTX.preview(v) : null; out.innerHTML = r ? `<div class="ra-box"><b>${E(r.who)}</b> sees <b>${r.cases.toLocaleString()} open case${r.cases === 1 ? '' : 's'}</b> and <b>${r.msgs} message${r.msgs === 1 ? '' : 's'}</b>${r.shared ? `, plus <b>${r.shared}</b> shared ${r.shared === 1 ? 'person' : 'people'} read-only` : ''}. ${E(r.note || '')}</div>` : ''; }
    if (e.target.id === 'raFile') {
      const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => {
        const rows = csvParse(String(rd.result)), head = (rows.shift() || []).map(h => h.trim().toLowerCase()), C = CTX.C, idx = Object.fromEntries(C.map(c => [c.id, c])), out = $('#raFOut');
        const gd = window.HIO_GUARD && HIO_GUARD.rows(rows); if (gd) { out.innerHTML = `<p class="ra-msg bad">${E(gd.note)}</p>`; e.target.value = ''; return; }
        if (!head.includes('case_id')) { out.innerHTML = '<p class="ra-msg bad">The file needs a case_id column. Download the template to start.</p>'; return; }
        const ok = [], errs = [];
        rows.forEach((r, i) => { const id = (r[head.indexOf('case_id')] || '').trim().toUpperCase(), c = idx[id]; if (!c) { errs.push({row: i + 2, id, err: 'Unknown case ID'}); return; }
          head.forEach((h, j) => { const fld = COLS[h]; const v = (r[j] || '').trim(); if (!fld || !v) return; const k = check(c, fld, v); if (k.err) errs.push({row: i + 2, id, err: k.err}); else if (String(k.v) !== String(c[fld])) ok.push({id, f: fld, to: k.v, from: c[fld], warn: k.warn}); }); });
        PEND = {kind: 'File load', rows: ok, errs};
        out.innerHTML = `<div class="ra-card"><b>${rows.length} row${rows.length === 1 ? '' : 's'} read: ${ok.length} change${ok.length === 1 ? '' : 's'} ready${errs.length ? `, ${errs.length} problem${errs.length === 1 ? '' : 's'} held back` : ''}.</b>${rowsTable(ok.concat(errs.map(x => ({id: x.id, f: '', from: '', to: '', err: `Row ${x.row}: ${x.err}`}))), C)}
          <div class="ra-f"><button type="button" class="ra-btn red" data-rafgo${ok.length ? '' : ' disabled'}>Apply ${ok.length} change${ok.length === 1 ? '' : 's'}</button>${errs.length ? '<button type="button" class="ra-btn ghost" data-raerr>Download the problems</button>' : ''}</div></div>`;
        e.target.value = '';
      };
      rd.readAsText(f);
    }
  });

  window.HIO_REC = {TODAY, STAGES, SHARED, apply, commit, undo, person, personUpdate, allPersonChanges, event, PF, adminOn, setAdmin, isArchived, retention, holds, termOf, TERMS, closeTerm, sharedFor, sharedWith, recordShared, log: () => load().log,
    setCtx: c => { CTX = Object.assign(CTX, c); }, ui: {adminPage, profileBox, schoolShared, sharedTable}};
})();
