/* ---------- who really wrote it: the label follows the words, not a tick box. Only runs of three or more words in a row count as kept from a draft ---------- */
window.HIO_BY = (() => {
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), W = s => String(s || '').match(/\S+/g) || [], n = w => w.toLowerCase().replace(/^[^\w]+|[^\w]+$/g, '') || w;
  function pairs(a, b) { const A = a.map(n), B = b.map(n), L = Array.from({length: A.length + 1}, () => new Uint16Array(B.length + 1)); for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const R = []; let i = 0, j = 0; while (i < A.length && j < B.length) { if (A[i] === B[j]) R.push([i++, j++]); else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const K = []; for (let s = 0; s < R.length;) { let e = s; while (e + 1 < R.length && R[e + 1][0] === R[e][0] + 1 && R[e + 1][1] === R[e][1] + 1) e++; if (e - s >= 2 || R.length === B.length) K.push(...R.slice(s, e + 1)); s = e + 1; } return K; }
  function of(draft, text) { const a = W(draft), b = W(text); if (!a.length || !b.length) return {k: 'own', own: 100}; const K = pairs(a, b), kept = K.length / b.length; if (kept > .985 && b.length >= a.length * .97 && a.map(n).join(' ') === b.map(n).join(' ')) return {k: 'same', own: 0}; const own = Math.max(1, Math.round((1 - kept) * 100)); return kept < .25 ? {k: 'own', own: 100} : {k: 'mix', own}; }
  const label = (r, who) => r.k === 'same' ? `Suggested draft, sent unchanged by ${who}` : r.k === 'mix' ? `Suggested draft, edited by ${who}. ${r.own}% of the words are new` : `Written by ${who}`;
  const live = r => r.k === 'same' ? 'Readers will see: <b>suggested draft, sent unchanged</b>' : r.k === 'mix' ? `Readers will see: <b>suggested draft, edited by you</b> (${r.own}% of the words are yours)` : 'Readers will see: <b>written by you</b>';
  function diff(draft, text) { const a = W(draft), b = W(text), K = pairs(a, b).concat([[a.length, b.length]]); let i = 0, j = 0, o = ''; K.forEach(([x, y]) => { if (i < x) o += `<del>${E(a.slice(i, x).join(' '))}</del> `; if (j < y) o += `<ins>${E(b.slice(j, y).join(' '))}</ins> `; if (y < b.length) o += E(b[y]) + ' '; i = x + 1; j = y + 1; }); return o; }
  const mark = (t, who) => { const d = t.dr; if (!d) return ''; const l = `<small class="by-m">${E(label(d, who))}</small>`; return d.k === 'mix' && d.o ? `<details class="by-d"><summary>${l} <u>See what changed</u></summary><p>${diff(d.o, t.t)}</p></details>` : l; };
  /* dates, case numbers and the greeting are read back, so a person checks facts and not a box */
  const MO = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  function facts(text, o) { const F = [], seen = new Set(), add = (t, ok, w) => { if (!seen.has(t)) { seen.add(t); F.push({t, ok, w}); } }, yr = o.today.slice(0, 4);
    (text.match(/\bC\d{5}\b/g) || []).forEach(x => add(x, x === o.id, x === o.id ? 'this case' : 'a different case'));
    const D = (y, m, d) => { const s = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, w = new Date(s + 'T12:00').getDay(), n = Math.round((new Date(s + 'T12:00') - new Date(o.today + 'T12:00')) / 864e5); return [s, n < 0 ? [false, 'in the past'] : !w || w === 6 ? [false, 'a weekend'] : (o.closed || []).includes(s) ? [false, 'Harvard is closed'] : [true, n === 0 ? 'today' : `in ${n} day${n === 1 ? '' : 's'}`]]; };
    let m, r = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:,? (\d{4}))?\b/gi; while ((m = r.exec(text))) { const mo = MO.indexOf(m[1].toLowerCase()) + 1; let y = m[3] || yr; if (!m[3] && mo < +o.today.slice(5, 7) - 6) y = +yr + 1; const z = D(y, mo, +m[2])[1]; add(m[0], z[0], z[1]); }
    r = /\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g; while ((m = r.exec(text))) { const z = D(m[3].length === 2 ? '20' + m[3] : m[3], +m[1], +m[2])[1]; add(m[0], z[0], z[1]); }
    const h = text.match(/^\s*(?:Hello|Dear|Hi) ([A-Z][\w’'-]+)/); if (h && o.fn) add('Hello ' + h[1], h[1] === o.fn, h[1] === o.fn ? 'the right person' : `this case is ${o.fn}’s`); return F; }
  const chips = F => F.length ? `<span class="by-f">${F.map(f => `<span class="${f.ok ? 'ok' : 'no'}">${f.ok ? '✓' : '!'} <b>${E(f.t)}</b> ${E(f.w)}</span>`).join('')}</span>` : '';
  const st = document.createElement('style'); st.textContent = '.by-m{color:#4a5560;font-size:.86em}.by-d{margin-top:5px;font-size:.92em}.by-d summary{cursor:pointer}.by-d summary u{color:#7c1626;font-size:.86em;margin-left:4px}.by-d p{background:#fffcf4;border:1px solid #e3d8c0;border-radius:4px;padding:9px 12px;margin:6px 0 0;line-height:1.6}.by-d del,.by-x del{color:#8c2535;background:#f9e4e6}.by-d ins,.by-x ins{color:#12503b;background:#dcefe5;text-decoration:none;font-weight:700}.by-l{display:block;font-size:.95em;margin:0 0 5px}.by-f{display:flex;flex-wrap:wrap;gap:5px 8px;margin:0 0 6px}.by-f>span{background:#e2f0e9;color:#12503b;border-radius:4px;padding:2px 9px;font-size:.93em}.by-f>.no{background:#a51c30;color:#fff}.by-f b{font-weight:700}'; document.head.appendChild(st);
  // a request name inside a sentence: SEVIS, OPT, STEM, I-20 and DS-2019 keep their capitals
  const lc = s => String(s || '').replace(/[A-Za-z0-9-]+/g, w => /[A-Z].*[A-Z]|[A-Z].*\d/.test(w) ? w : w.toLowerCase());
  return {lc, of, label, live, diff, mark, facts, chips};
})();
/* HIO messages: every message between teams, and from students and scholars, kept with the case inside the platform.
   Email is the further step. It unlocks only when the timeline says a message will make a date slip (Will be late, Too late),
   or for contacts outside the platform. Notice emails never carry personal details.
   Work sample: synthetic seed messages, changes saved in this browser only. */
(() => {
  if (window.HIO_MSG) return;
  const TODAY = (window.HIO_DATA && HIO_DATA.asOf) || '2026-12-10';   // the scenario date, set once in hio-data.js
  const DEMO = "H1698";   // the student page shown in the work sample
  const KEY = 'hio-msgs-v1';
  const SEED = [{"case":"C28663","ctype":"Travel signature","pid":"H4245","pname":"Yasmin Kim","from":"o","to":"v","kind":"review","subj":"Ready for advisor review: Travel signature","sent":"2026-12-08","due":"2026-12-11","need":2,"st":"open","thread":[{"by":"o","at":"2026-12-08","t":"Record checked and documents complete. The SEVIS step and issuance need two working days after your review."}],"id":"M-101"},{"case":"C28124","ctype":"End of program","pid":"H3627","pname":"Deniz Bae","from":"o","to":"v","kind":"review","subj":"Ready for advisor review: End of program","sent":"2026-12-09","due":"2026-12-15","need":2,"st":"open","thread":[{"by":"o","at":"2026-12-09","t":"Ready for you. Funding letter and program dates match the record."}],"id":"M-102"},{"case":"C32031","ctype":"H-1B petition","pid":"H8520","pname":"Chloe Joshi","from":"v","to":"o","kind":"handoff","subj":"Approved: please prepare the SEVIS entry","sent":"2026-12-09","due":"2026-12-23","need":1,"st":"open","read":true,"thread":[{"by":"v","at":"2026-12-09","t":"Reviewed and approved. Please prepare the SEVIS entry for the signing official."}],"id":"M-103"},{"case":"C30002","ctype":"I-20 issuance","pid":"H5852","pname":"Soo Kang","from":"o","to":"v","kind":"ask","subj":"Which program end date should we use?","sent":"2026-12-04","due":"2026-09-07","need":2,"st":"answered","read":true,"thread":[{"by":"o","at":"2026-12-04","t":"The School file and the I-20 show different end dates. Which one should the record use?"},{"by":"v","at":"2026-12-07","t":"Use the School file date. The department confirmed the extension in writing; it is attached to the case."}],"id":"M-104"},{"from":"ad","to":"dr","kind":"approve","subj":"Approve the recess on-call rota","sent":"2026-12-08","due":"2026-12-14","need":1,"st":"open","thread":[{"by":"ad","at":"2026-12-08","t":"One advisor on the emergency line for each closure week, Dec 24 to Jan 3. Federal dates do not pause. Please approve so I can publish it on Dec 15."}],"id":"M-105"},{"from":"ad","to":"dr","kind":"decide","subj":"Billing dispute D-301: decision needed ($6,200)","sent":"2026-12-06","due":"2026-12-18","need":1,"st":"open","thread":[{"by":"ad","at":"2026-12-06","t":"Affiliated hospital B disputes $6,200 of scholar services. My recommendation and the case history are in the dispute record. It is above my limit, so it needs your decision."}],"id":"M-106"},{"from":"dr","to":"ad","kind":"ask","subj":"Weekly update: OPT filing windows","sent":"2026-12-05","due":"2026-12-09","need":0,"st":"answered","read":true,"thread":[{"by":"dr","at":"2026-12-05","t":"OPT is at 32% started. Do we need more advisor hours before January?"},{"by":"ad","at":"2026-12-08","t":"Yes, two extra review blocks a week from Jan 4. The rota is drafted; the approval is in your messages."}],"id":"M-107"},{"from":"o","to":"s","kind":"confirm","subj":"Confirm spring enrollment for your remaining students","sent":"2026-12-09","due":"2027-01-08","need":10,"st":"open","thread":[{"by":"o","at":"2026-12-09","t":"Your School list shows the students whose spring enrollment is not confirmed yet. Please confirm or tell us who deferred. F-1 SEVIS registration is due Feb 24 for Schools starting Jan 25."}],"id":"M-108"},{"from":"s","to":"o","kind":"update","subj":"Two students deferred to fall","sent":"2026-12-03","due":"2026-12-11","need":1,"st":"answered","read":true,"thread":[{"by":"s","at":"2026-12-03","t":"Two of our students deferred to fall 2027. The names are on the School list in the platform."},{"by":"o","at":"2026-12-04","t":"Thank you. Both records updated; advisors told."}],"id":"M-109"},{"from":"o","to":"hosp","kind":"confirm","ext":true,"subj":"Confirm November charges, Affiliated hospital B","sent":"2026-12-09","due":"2026-12-18","need":2,"st":"open","thread":[{"by":"o","at":"2026-12-09","t":"Please confirm the November scholar service charges on the attached statement so we can bill before the closure."}],"id":"M-110"},{"case":"C26938","ctype":"Reduced course load","pid":"H2116","pname":"Lars Popescu","from":"v","to":"ad","kind":"escalate","subj":"Past target: Reduced course load","sent":"2026-12-07","due":"2026-11-24","need":1,"st":"open","thread":[{"by":"v","at":"2026-12-07","t":"Still waiting for the department letter. The case passed its target; please help me reach the department chair."}],"id":"M-111"},{"case":"C26567","ctype":"Travel signature","pid":"H1698","pname":"Hana Adeyemi","from":"stu","to":"v","kind":"ask","subj":"Question about my travel signature","sent":"2026-12-07","due":"2026-12-14","need":0,"st":"answered","stuRead":false,"thread":[{"by":"stu","at":"2026-12-07","t":"Can I travel home in January while this request is open?"},{"by":"v","at":"2026-12-08","t":"Yes. Please send the document still missing on your HIO page first. Travel signatures take 5 to 7 business days, and HIO stops signing at noon Dec 24."}],"id":"M-112"},{"case":"C31153","ctype":"Travel signature","pid":"H7232","pname":"Pablo Ortiz","from":"stu","to":"o","kind":"doc","doc":"Proof of enrollment, or EAD and job letter on OPT","file":"document.pdf","subj":"Proof of enrollment, or EAD and job letter on OPT for travel signature","sent":"2026-12-08","due":"2026-12-13","need":2,"st":"received","thread":[{"by":"stu","at":"2026-12-08","t":"Sending my proof of enrollment, or ead and job letter on opt."}],"id":"M-113"},{"case":"C31153","ctype":"Travel signature","pid":"H7232","pname":"Pablo Ortiz","from":"stu","to":"o","kind":"doc","doc":"Proof of enrollment, or EAD and job letter on OPT","file":"document (1).pdf","subj":"Proof of enrollment, or EAD and job letter on OPT for travel signature","sent":"2026-12-09","due":"2026-12-13","need":2,"st":"held","thread":[{"by":"stu","at":"2026-12-09","t":"Sending my proof of enrollment, or ead and job letter on opt again, in case."},{"by":"sys","at":"2026-12-09","t":"Held: this document already arrived on Tue, Dec 8 (M-113). No action needed."}],"id":"M-114"},{"case":"C31367","ctype":"J-1 extension","pid":"H7571","pname":"Diego Okafor","from":"stu","to":"o","kind":"doc","doc":"Health insurance through the new end date","file":"photo.jpg","subj":"Health insurance through the new end date for j-1 extension","sent":"2026-12-10","due":"2026-12-24","need":2,"st":"received","thread":[{"by":"stu","at":"2026-12-10","t":"Sending my health insurance through the new end date."}],"id":"M-115"},{"case":"C26255","ctype":"Travel signature","pid":"H1308","pname":"Ravi Han","from":"stu","to":"o","kind":"addr","addr":"14 Example Street, Apt 2, Cambridge, MA 02138","moved":"2026-12-06","subj":"New U.S. address","sent":"2026-12-09","due":"2026-12-27","need":1,"st":"received","thread":[{"by":"stu","at":"2026-12-09","t":"I moved on Sun, Dec 6. New address: 14 Example Street, Apt 2, Cambridge, MA 02138."}],"id":"M-116"},{"case":"C29930","ctype":"Program extension","pid":"H5763","pname":"Kamal Wu","from":"stu","to":"v","kind":"travel","leave":"2026-12-16","back":"2027-01-10","dest":"Canada","subj":"Travel and travel signature","sent":"2026-12-10","due":"2026-12-15","need":5,"st":"received","thread":[{"by":"stu","at":"2026-12-10","t":"I plan to travel to Canada, leaving Wed, Dec 16 and back Sun, Jan 10. Do I need a travel signature?"},{"by":"sys","at":"2026-12-10","t":"Received Thu, Dec 10. HIO checks it and replies here."},{"by":"o","at":"2026-12-10","int":true,"t":"Staff note: passport validity and spring registration checked in the student system. Ready for an advisor once reviewed."}],"id":"M-117"}];
  const WHO = {case: 'Everyone on this case', sys: 'HIO platform (automatic)', dr: 'HIO Director', ad: 'Associate Director', v: 'Advisors (DSO/ARO)', o: 'Operations team', s: 'School contacts', stu: 'Student or scholar', hosp: 'Affiliated hospital'};
  const ADDR = {dr: 'hio-director@example.edu', ad: 'hio-associate-director@example.edu', v: 'hio-advisors@example.edu', o: 'hio-operations@example.edu', s: 'school-contact@example.edu', hosp: 'ap@example-hospital.org'};
  const KIND = {review: 'Review', handoff: 'Handoff', ask: 'Question', approve: 'Approval', decide: 'Decision', update: 'Update', escalate: 'Escalation', confirm: 'Confirmation', doc: 'Document', addr: 'New address', travel: 'Travel', note: 'Message'};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const P = d => new Date(d + 'T12:00:00');
  const ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P(d); x.setDate(x.getDate() + n); return ISO(x); };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { if (!d) return ''; const x = P(d); return `${WD[x.getDay()]}, ${MO[x.getMonth()]} ${x.getDate()}`; };

  /* ---------- working days: Harvard staff hours and HIO service hours both count ---------- */
  const workVal = d => { const C = window.HIO_CAL; if (!C) { const w = P(d).getDay(); return w === 0 || w === 6 ? 0 : 1; } return C.hioService(d) === 'none' ? 0 : C.staffHours(d); };
  const workBetween = (a, b) => { let n = 0, d = a; while (d < b) { d = addD(d, 1); n += workVal(d); } return n; };   // after a, up to and including b

  /* ---------- the risk rule ---------- */
  const DONE = ['answered', 'applied', 'held', 'closed'];
  /* ---------- the case lifecycle: receiving information is not the same as completing the work ---------- */
  const LIFE = ['received', 'review', 'validated', 'approval', 'processed', 'confirmed', 'closed'];
  const LIFE_T = {received: 'Received', review: 'In review', validated: 'Validated', approval: 'Approval required', processed: 'Processed', confirmed: 'Confirmed', closed: 'Closed'};
  const LIFE_W = {received: 'Submission acknowledged', review: 'Completeness and document checks', validated: 'Verified against authorized sources', approval: 'Routed to the decision-maker', processed: 'Underlying record updated', confirmed: 'Client told the outcome', closed: 'Evidence retained, audit history complete'};
  const FLOW = {
    doc: {complete: 'A file is attached, and it is the document asked for', source: 'Readable; names, dates and numbers match the record and the issuing source (synthetic check)', approve: '', rec: 'Marked received on the case checklist', field: m => 'doc', value: m => `${m.doc} (${m.case}): ${m.file}`,
      tell: m => `We checked your ${String(m.doc).toLowerCase()} and added it to your request ${m.case}. Nothing more is needed for it.`},
    addr: {complete: 'Street, city, state and ZIP are all there, and it is a U.S. address', source: 'Address format checked; reported within 10 days of the move', approve: '', rec: 'U.S. address updated on the record; the SEVIS update follows within 21 days of the move', field: m => 'addr', value: m => m.addr,
      tell: m => `Your new U.S. address is on your record: ${m.addr}. Thank you for reporting it.`},
    travel: {complete: 'Leaving and return dates and the country are there', source: 'Passport valid 6 months past the return; status active; registered for the term (checked against the student system and SEVIS)', approve: 'An authorized official (DSO or ARO, designated in SEVIS) approves the travel signature', rec: 'Travel signature recorded on the record with its date', field: m => 'travel', value: m => `Travel signature for ${nice(m.leave)} to ${nice(m.back)}${m.dest ? ', ' + m.dest : ''}`,
      tell: m => `Your travel signature is approved. Collect your signed form at HIO before you leave on ${nice(m.leave)}. Carry your passport, visa and proof of enrollment.`}};
  const lifeOf = m => !FLOW[m.kind] ? null : m.st === 'applied' ? 'closed' : m.st === 'open' ? 'received' : LIFE.includes(m.st) ? m.st : null;
  const AUTH = ['v'];   // immigration decisions: authorized officials only
  /* who a message is for: client correspondence (the student or scholar is a party) or internal (staff only) */
  const isClient = m => m.from === 'stu' || m.to === 'stu';
  function risk(m, today = TODAY) {
    if (DONE.includes(m.st)) return {k: 'done', t: m.ret ? 'Sent back, waiting for a new copy' : m.rep ? 'Replaced by a newer copy' : m.st === 'held' ? 'Held as a repeat' : m.st === 'applied' || m.st === 'closed' ? 'Closed' : 'Answered', email: false, why: ''};
    if (m.st === 'processed' || m.st === 'confirmed') return {k: 'done', t: LIFE_T[m.st], email: false, why: ''};
    if (m.ext) return {k: 'ext', t: 'Outside the platform', email: true, why: `${WHO[m.to] || 'This contact'} has no access to the platform, so email is the route. Keep the reply in the case here.`};
    if (!m.due) return {k: 'ok', t: 'On track', email: false, why: 'No due date. Stays in the platform.'};
    if (m.due < today) { const n = workBetween(m.due, today); return {k: 'late', t: 'Too late', email: true, why: `Due <b>${nice(m.due)}</b>, ${n} working day${n === 1 ? '' : 's'} ago. <b>Email now</b> and tell the Associate Director.`}; }
    const left = workBetween(today, m.due), need = m.need || 0, slack = left - need;
    const base = `<b>${left} working day${left === 1 ? '' : 's'}</b> to ${nice(m.due)}; the steps after the answer need <b>${need}</b>.`;
    if (slack < 0) return {k: 'delay', t: 'Will be late', email: true, why: `${base} Even an answer today finishes <b>${-slack} working day${slack === -1 ? '' : 's'} late</b>. <b>Email unlocked.</b>`};
    if (slack === 0) return {k: 'delay', t: 'Answer today', email: true, why: `${base} No spare day: <b>without an answer today the date slips</b>. <b>Email unlocked.</b>`};
    if (slack <= 2) return {k: 'tight', t: 'Tight', email: false, why: `${base} ${slack} spare working day${slack === 1 ? '' : 's'}. A reminder shows in To do this week. Email stays off.`};
    return {k: 'ok', t: 'On track', email: false, why: `${base} ${slack} spare working days. Email stays off.`};
  }

  /* ---------- store: seed plus this browser's changes ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {add: [], upd: {}}; } catch (e) { return {add: [], upd: {}}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  let CACHE = null, DOCS = null;
  const fire = () => { CACHE = DOCS = null; try { dispatchEvent(new CustomEvent('hio-msg')); } catch (e) {} };
  addEventListener('storage', e => { if (e.key === KEY) fire(); });
  function all() {
    if (CACHE) return CACHE;
    const s = load();
    return (CACHE = SEED.concat(s.add).map(m => { const u = s.upd[m.id] || {}; return Object.assign({}, m, u, {thread: (m.thread || []).concat(u.more || [])}); }));
  }
  const get = id => all().find(m => m.id === id);
  function patch(id, p) { const s = load(); const u = s.upd[id] || (s.upd[id] = {}); Object.assign(u, p); save(s); fire(); }
  function reply(id, by, text, extra, int, meta) { const s = load(); const u = s.upd[id] || (s.upd[id] = {}); (u.more = u.more || []).push(Object.assign({by, at: TODAY, t: text}, int ? {int: true} : {}, meta || {}));   /* meta: time stamp and AI review mark from the case room */ Object.assign(u, extra || {}); save(s); fire(); }
  function add(m) {
    const s = load(), n = SEED.length + s.add.length + 1;
    const msg = Object.assign({id: 'M-' + (500 + n), sent: TODAY, st: m.from === 'stu' ? 'received' : 'open', thread: [Object.assign({by: m.from, at: TODAY, t: m.body || ''}, m.meta || {})]}, m); delete msg.meta;
    if (msg.from === 'stu') msg.thread.push({by: 'sys', at: TODAY, t: `Received ${nice(TODAY)}. HIO checks it and replies here.`});
    if (msg.kind === 'doc') {   // the same document for the same request, sent again, is held
      const dup = all().find(x => x.kind === 'doc' && x.pid === msg.pid && x.case === msg.case && x.doc === msg.doc && x.st !== 'held');
      if (dup && msg.up && (dup.file !== msg.file || dup.size !== msg.size)) {   // a corrected copy: it takes the place of one that is not on the record yet
        if (['received', 'review', 'validated'].includes(dup.st)) { const u = s.upd[dup.id] || (s.upd[dup.id] = {}); u.st = 'held'; u.rep = msg.id; (u.more = u.more || []).push({by: 'sys', at: TODAY, t: `Replaced by a newer copy (${msg.id}).`}); }
      } else if (dup) { msg.st = 'held'; msg.thread.push({by: 'sys', at: TODAY, t: `Held: this document already arrived on ${nice(dup.sent)} (${dup.id}). No action needed.`}); }
    }
    if (msg.kind === 'doc') all().filter(x => x.ret && x.pid === msg.pid && x.doc === msg.doc && (x.case || '') === (msg.case || '')).forEach(x => { const u = s.upd[x.id]; u.ret = ''; u.rep = msg.id; });
    s.add.push(msg); save(s); fire(); return msg;
  }
  const reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} fire(); };
  let SCOPE = null, NOTE = null;   // the host page limits each team to its own assignments
  const forTeam = k => all().filter(m => (m.to === k || m.from === k) && (!SCOPE || SCOPE(m, k)));
  const forPerson = pid => all().filter(m => m.pid === pid);   // staff only: every message about a person
  const forStudent = pid => all().filter(m => m.pid === pid && isClient(m)).map(m => Object.assign({}, m, {thread: m.thread.filter(t => !t.int)}));   // the student's own correspondence, never internal notes
  const docState = caseId => { if (!DOCS) { DOCS = {}; all().filter(m => m.kind === 'doc' && m.st !== 'held').forEach(m => { const L = lifeOf(m); (DOCS[m.case] = DOCS[m.case] || {})[m.doc] = {st: m.st, life: L, got: ['processed', 'confirmed', 'closed'].includes(L), on: m.procOn || m.sent, id: m.id}; }); } return DOCS[caseId] || {}; };

  /* ---------- emails: only the minimum, never personal details ---------- */
  function emailFor(m, viewer) {
    const r = risk(m), other = m.from === viewer ? m.to : m.from;
    if (other === 'stu') return {to: m.pid ? `student-${m.pid.toLowerCase()}@example.edu` : '', subj: `HIO: a message is waiting on your HIO page (${m.id})`,
      body: `Hello,\n\nThere is a message for you on your HIO page${m.due ? `, and we need your answer by ${nice(m.due)}` : ''}. Please sign in to your HIO page to read it and reply there.\n\nFor your privacy this email has no personal details.\n\nHarvard International Office`};
    if (m.ext) return {to: ADDR[other] || '', subj: `${m.subj}${m.case ? ' · ' + m.case : ''}`, body: `Hello,\n\n${(m.thread[0] || {}).t || ''}\n\n${m.due ? `We need this by ${nice(m.due)}.\n\n` : ''}Thank you,\n${WHO[viewer] || 'HIO'}, Harvard International Office`};
    return {to: ADDR[other] || '', subj: `Answer needed by ${nice(m.due)}: ${m.id}${m.case ? ' · ' + m.case : ''}`,
      body: `Hello,\n\nA message in the HIO platform needs your answer by ${nice(m.due)}.\nRisk: ${r.t}. ${r.why.replace(/<[^>]+>/g, '')}\n\nPlease open the platform and reply there, so the answer stays with the case. This email has no personal details by design.\n\n${WHO[viewer] || 'HIO'}`};
  }
  const mailto = e => `mailto:${encodeURIComponent(e.to)}?subject=${encodeURIComponent(e.subj)}&body=${encodeURIComponent(e.body)}`;

  /* ---------- shared look ---------- */
  const CSS = `
.mx-r{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;white-space:nowrap;border:1px solid transparent}
.mx-ok{background:#e6f1ee;color:#1f6b55;border-color:#c8e2db}.mx-tight{background:#fbf3e4;color:#7a5513;border-color:#ead8b5}
.mx-delay{background:#fbeef0;color:#a51c30;border-color:#e9b9c3}.mx-late{background:#a51c30;color:#fff}.mx-ext{background:#eef3f7;color:#3d5a6c;border-color:#cdd6e1}.mx-done{background:#f1f2f1;color:#5d6970;border-color:#dfe3e1}
.mx-wrap{font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif}
.mx-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0 14px}
.mx-tiles>div{background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px}.mx-tiles b{display:block;font-size:24px;color:#13243b}.mx-tiles span{font-size:13px;color:#5d6970}
.mx-tiles .hot b{color:#a51c30}
.mx-rule{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#f7f9fb;border:1px solid #d5dde7;border-left:5px solid #13243b;border-radius:10px;padding:9px 12px;margin:10px 0;font-size:14.5px}
.mx-rule button{font:inherit;font-size:13.5px;border:1px solid #8e263e;color:#8e263e;background:#fff;border-radius:6px;padding:3px 10px;cursor:pointer}
.mx-list{display:flex;flex-direction:column;gap:8px;margin:6px 0 16px}
.mx-row{display:grid;grid-template-columns:118px 1fr auto;gap:12px;align-items:center;text-align:left;width:100%;font:inherit;background:#fff;border:1px solid #dfe3e1;border-left:4px solid #dfe3e1;border-radius:10px;padding:10px 12px;cursor:pointer;color:#1f2a30}
.mx-row:hover{border-color:#8e263e}.mx-row.k-delay,.mx-row.k-late{border-left-color:#a51c30}.mx-row.k-tight{border-left-color:#c9962b}.mx-row.k-ok{border-left-color:#2f7d6d}.mx-row.k-ext{border-left-color:#4c6876}
.mx-row b{display:block}.mx-row small{display:block;color:#5d6970;font-size:13px}.mx-row .when{text-align:right;font-size:13px;color:#5d6970;white-space:nowrap}.mx-row .when b{color:#13243b;font-size:14px}
.mx-row.unread .sj::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#a51c30;margin-right:6px;vertical-align:middle}
.mx-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.mx-btn{font:inherit;font-size:14px;border:1px solid #13243b;background:#13243b;color:#fff;border-radius:7px;padding:6px 13px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.mx-btn.ghost{background:#fff;color:#13243b}.mx-btn.red{background:#a51c30;border-color:#a51c30}.mx-btn[disabled]{opacity:.45;cursor:not-allowed}
.mx-why{background:#f7f9fb;border:1px solid #d5dde7;border-radius:8px;padding:8px 11px;font-size:14px;margin:8px 0}
.mx-why.k-delay,.mx-why.k-late{background:#fbeef0;border-color:#e9b9c3}.mx-why.k-tight{background:#fbf3e4;border-color:#ead8b5}
.mx-th{display:flex;flex-direction:column;gap:8px;margin:10px 0}
.mx-m{border:1px solid #dfe3e1;border-radius:10px;padding:8px 11px;max-width:88%;background:#fff}.mx-m.me{align-self:flex-end;background:#eef3f7;border-color:#cdd6e1}.mx-m.sys{align-self:center;background:#f6f7f5;font-size:13.5px;color:#5d6970}
.mx-m small{display:block;font-size:12px;color:#5d6970;margin-bottom:2px}
.mx-f{display:grid;gap:8px}.mx-f label{display:grid;gap:3px;font-size:13.5px;color:#5d6970}.mx-f input,.mx-f select,.mx-f textarea{font:inherit;font-size:15px;padding:7px 9px;border:1px solid #c9ceca;border-radius:6px;background:#fff;color:#1f2a30}
.mx-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mx-note{font-size:13px;color:#5d6970}
#mxDlg{width:min(760px,calc(100% - 24px));max-height:90vh;border:1px solid #d8c4ca;border-top:6px solid #13243b;border-radius:12px;padding:0;font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif;color:#1f2a30}
#mxDlg::backdrop{background:rgba(20,20,20,.45)}
#mxDlg .mxh{position:sticky;top:0;background:#fff;display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:14px 18px 10px;border-bottom:1px solid #dfe3e1;z-index:2}
#mxDlg .mxh h3{margin:0;font-size:19px}#mxDlg .mxh small{display:block;color:#5d6970;font-size:13px;margin-top:2px}
#mxDlg .mxb{padding:12px 18px 18px}#mxDlg .mxx{font:inherit;background:none;border:1px solid #dfe3e1;border-radius:6px;padding:2px 10px;cursor:pointer}
.mx-ban{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border:1px solid #d5dde7;border-left:5px solid #13243b;border-radius:10px;padding:9px 12px;margin:0 0 14px;font-size:14.5px}
.mx-ban.hot{border-left-color:#a51c30}.mx-ban .sp{flex:1}
.mx-m.int{background:#fffaf0;border-color:#ead8b5;border-style:dashed}.mx-m.int small b{color:#7a5513}
.mx-life{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;padding:0;list-style:none}.mx-life li{font-size:12.5px;padding:3px 8px;border-radius:12px;background:#f1f2f1;color:#5d6970;border:1px solid #dfe3e1}.mx-life li.d{background:#e6f1ee;color:#1f6b55;border-color:#c8e2db}.mx-life li.c{background:#13243b;color:#fff;border-color:#13243b;font-weight:700}.mx-life li.s{text-decoration:line-through;opacity:.7}
.mx-step{background:#f7f9fb;border:1px solid #d5dde7;border-left:5px solid #13243b;border-radius:10px;padding:9px 12px;margin:8px 0;font-size:14.5px}.mx-step label{display:flex;gap:8px;align-items:flex-start;margin:4px 0;font-size:14px}.mx-step label input{margin-top:4px}
.mx-aud{display:inline-block;font-size:12px;font-weight:700;border-radius:10px;padding:1px 8px;margin-left:6px}.mx-aud.int{background:#fbf3e4;color:#7a5513}.mx-aud.cli{background:#eef3f7;color:#3d5a6c}
.mx-tbl{width:100%;border-collapse:collapse;font-size:14px}.mx-tbl th,.mx-tbl td{text-align:left;padding:7px 8px;border-bottom:1px solid #e6e9e7;vertical-align:top}.mx-tbl th{font-size:12.5px;color:#5d6970}
@media(max-width:700px){.mx-tiles{grid-template-columns:1fr 1fr}.mx-row{grid-template-columns:1fr;gap:4px}.mx-row .when{text-align:left}.mx-2{grid-template-columns:1fr}.mx-m{max-width:100%}}`;
  const st = document.createElement('style'); st.id = 'mx-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  const chip = r => `<span class="mx-r mx-${r.k}">${E(r.t)}</span>`;
  const RULES = `<table class="mx-tbl"><thead><tr><th>Level</th><th>What it means</th><th>Email?</th></tr></thead><tbody>
    <tr><td>${chip({k: 'ok', t: 'On track'})}</td><td>3 or more spare working days between the due date and the steps that follow the answer.</td><td>No. Stays in the platform.</td></tr>
    <tr><td>${chip({k: 'tight', t: 'Tight'})}</td><td>1 or 2 spare working days. A reminder shows in the person’s <b>To do this week</b>.</td><td>No. Reminder in the platform.</td></tr>
    <tr><td>${chip({k: 'delay', t: 'Answer today'})} ${chip({k: 'delay', t: 'Will be late'})}</td><td>No spare day left: without an answer today the date slips, or it will be late even with an answer today.</td><td><b>Yes, unlocked.</b> The email only points to the platform.</td></tr>
    <tr><td>${chip({k: 'late', t: 'Too late'})}</td><td>The due date has passed.</td><td><b>Yes</b>, and tell the Associate Director.</td></tr>
    <tr><td>${chip({k: 'ext', t: 'Outside the platform'})}</td><td>Hospital billing contacts and other outside offices have no access.</td><td>Email is their route; the reply is filed on the case here.</td></tr></tbody></table>
    <p class="mx-note">Working days count Harvard staff hours and HIO service hours: weekends, holidays, the Dec 24 half day and HIO’s winter closure (noon Dec 24 to Jan 3) do not count. Federal dates never move, so a late answer cannot borrow time from them.</p>`;

  /* ---------- one dialog for every page ---------- */
  let dlg = null;
  function open(title, sub, body) {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'mxDlg'; dlg.setAttribute('aria-labelledby', 'mxT'); document.body.appendChild(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
    dlg.innerHTML = `<div class="mxh"><div><h3 id="mxT">${title}</h3>${sub ? `<small>${sub}</small>` : ''}</div><button type="button" class="mxx" data-mxclose>Close</button></div><div class="mxb">${body}</div>`;
    if (!dlg.open) dlg.showModal(); return dlg;
  }
  const close = () => { if (dlg && dlg.open) dlg.close(); };

  /* names for people and cases come from the host page */
  let NAMES = {person: pid => pid, caseLine: id => id};
  const pn = m => m.pname || NAMES.person(m.pid);
  const meta = m => [m.case ? `<b>${E(m.case)}</b>${m.ctype ? ' · ' + E(m.ctype) : ''}` : '', m.pid ? E(pn(m)) : ''].filter(Boolean).join(' · ');

  /* the lifecycle bar and the one next step, for documents, address changes and travel */
  function lifeHTML(m, viewer) {
    const L = lifeOf(m), F = FLOW[m.kind]; if (!L || m.st === 'held') return '';
    const at = LIFE.indexOf(L), skip = k => k === 'approval' && !F.approve;
    const bar = `<ol class="mx-life" aria-label="Lifecycle: ${LIFE_T[L]}">${LIFE.map((k, i) => `<li class="${skip(k) ? 's' : i < at || L === 'closed' ? 'd' : i === at ? 'c' : ''}" title="${E(LIFE_W[k])}${skip(k) ? ': not required for this kind' : ''}">${E(LIFE_T[k])}</li>`).join('')}</ol>`;
    if (viewer === 'stu') return bar;
    const ck = (id, t, dis, note) => `<label><input type="checkbox" id="${id}"${dis ? ' disabled' : ''}><span>${E(t)}${note ? `<br><b style="color:#a51c30">${E(note)}</b>` : ''}</span></label>`;
    let step = '';
    if (L === 'received') step = `<b>Received</b> ${nice(m.sent)}: submission acknowledged on their page.<div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="review">Start review</button>${m.kind === 'doc' ? `<button type="button" class="mx-btn ghost" data-mxhold="${m.id}">Hold as a repeat</button>` : ''}</div>`;
    else if (L === 'review') { const nofile = m.kind === 'doc' && !m.file;
      step = `<b>In review:</b> completeness and document checks. Both are needed before the record can change.${ck('mxC1', F.complete, nofile, nofile ? 'No file is attached, so this cannot be checked. Ask for the file first.' : '')}${ck('mxC2', F.source, nofile)}
        <div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="validated"${nofile ? ' disabled' : ''}>Mark validated</button>${nofile ? '<button type="button" class="mx-btn ghost" data-mxlife="askfile">Ask them for the file</button>' : ''}</div>`; }
    else if (L === 'validated') step = F.approve ? `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}, ${nice(m.chk.on)}` : ''}. This needs a decision: ${E(F.approve)}.<div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="approval">Send for approval</button></div>`
      : `<b>Validated</b>${m.chk ? ` by ${E(m.chk.by)}, ${nice(m.chk.on)}` : ''}. Approval is not required for this kind.<div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="processed">Update the record</button></div><p class="mx-note">Updates the synthetic record: ${E(F.rec)}. Logged in the change history.</p>`;
    else if (L === 'approval') step = AUTH.includes(viewer) ? `<b>Approval required.</b>${ck('mxC3', F.approve)}<div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="processed">Approve and update the record</button></div><p class="mx-note">Updates the synthetic record: ${E(F.rec)}.</p>`
      : `<b>Waiting for an authorized official.</b> ${E(F.approve)}. ${E(WHO[viewer] || 'This role')} can follow it here but cannot approve an immigration decision.`;
    else if (L === 'processed') step = `<b>Processed</b> ${nice(m.procOn || TODAY)}: ${E(F.rec)}${m.recChg ? ` (change <b>${E(m.recChg)}</b>)` : ''}.${m.appr ? ` Approved by ${E(m.appr.by)}.` : ''}<div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="confirmed">Tell them the outcome</button></div><p class="mx-note">Posts a reply they see on their page: “${E(F.tell(m))}”</p>`;
    else if (L === 'confirmed') step = `<b>Confirmed:</b> they were told the outcome. Close it with the evidence kept.<div class="mx-f"><label>Evidence note (required)<textarea id="mxEv" rows="2">${E(evidence(m))}</textarea></label></div><div class="mx-acts"><button type="button" class="mx-btn" data-mxlife="closed">Close with evidence</button></div>`;
    else if (L === 'closed') step = `<b>Closed</b>${m.closedBy ? ` by ${E(m.closedBy)}` : ''}. Evidence kept: ${E(m.ev || evidence(m))}`;
    return bar + `<div class="mx-step">${step}</div>`;
  }
  const evidence = m => [m.kind === 'doc' && m.file ? `File ${m.file}` : '', m.chk ? `checked by ${m.chk.by} on ${nice(m.chk.on)}` : '', m.appr ? `approved by ${m.appr.by} on ${nice(m.appr.on)}` : '', m.recChg ? `record change ${m.recChg}` : '', m.procOn ? `processed ${nice(m.procOn)}` : ''].filter(Boolean).join('; ');

  function threadHTML(m, viewer) {
    if (viewer === 'stu') { if (!isClient(m)) return '<p class="mx-note">This message is not available on your page.</p>'; m = Object.assign({}, m, {thread: m.thread.filter(t => !t.int)}); }
    const r = risk(m), me = b => b === viewer, lab = b => b === 'sys' ? 'HIO platform' : b === 'stu' ? (m.pid ? pn(m) : 'Student') : WHO[b] || b;
    const cli = isClient(m), life = !!lifeOf(m), staff = viewer !== 'stu';
    const canAct = staff && !DONE.includes(m.st);
    const em = r.email && staff && (m.from === viewer || m.ext || m.from === 'stu') ? emailFor(m, viewer) : null;   // the person waiting may email; the person who owes the answer answers here
    const stuSt = () => { const L = lifeOf(m); return m.ret ? 'Please send a new copy' : m.rep ? 'Replaced by your newer copy' : m.st === 'held' ? 'Already received, nothing to do' : m.st === 'answered' ? 'Answered' : !L || L === 'received' ? 'Received' : ['review', 'validated', 'approval'].includes(L) ? 'Being checked' : L === 'processed' ? 'Updated on your record' : 'Done'; };
    return `<div class="mx-wrap">${staff ? `<p style="margin:0 0 6px">${chip(r)} <span class="mx-note">${E(KIND[m.kind] || 'Message')} · ${E(WHO[m.from] || m.from)} → ${E(WHO[m.to] || m.to)} · sent ${nice(m.sent)}${m.due ? ` · <b>due ${nice(m.due)}</b>` : ''}</span>${cli ? '<span class="mx-aud cli">Client correspondence</span>' : '<span class="mx-aud int">Internal: staff only</span>'}</p>`
        : `<p style="margin:0 0 6px"><span class="mx-r mx-ok">${E(stuSt())}</span> <span class="mx-note">${E(KIND[m.kind] || 'Message')} · sent ${nice(m.sent)}</span></p>`}
      ${staff && ['answered', 'processed', 'confirmed', 'closed', 'applied'].includes(m.st) ? `<p class="mx-done"><b>✓ Done</b>${m.doneBy ? ` by ${E(m.doneBy)}` : ''}. ${E(WHO[m.from] || (m.from === 'stu' ? pn(m) : m.from))} can see it.</p>` : ''}${meta(m) ? `<p style="margin:0 0 6px">${meta(m)}</p>` : ''}
      ${!staff ? '' : r.why && !life ? `<div class="mx-why k-${r.k}">${r.why}</div>` : r.why && life && !['processed', 'confirmed', 'closed'].includes(lifeOf(m)) ? `<div class="mx-why k-${r.k}">${r.why}</div>` : ''}
      ${m.kind === 'doc' ? `<p class="mx-note">Document: <b>${E(m.doc)}</b>${m.file ? ` · file <b>${E(m.file)}</b>` : ' · <b style="color:#a51c30">no file attached</b>'}. Sent through the HIO page, so it never sat in an inbox.${m.up && staff ? `<br><b>${m.case ? 'Filed on' : 'Waiting in Intake until Operations opens'} ${m.case ? `case ${E(m.case)}` : 'a case'}</b>, in HIO’s own case system. Sent at ${E(m.tm)}, ${Math.max(1, Math.round(m.size / 1024))} KB.` : ''}</p>${window.HIO_FILE ? HIO_FILE.card(m, viewer) : ''}${m.form ? `<p><button type="button" class="mx-btn" data-fm-open="${m.id}">Open the finished form</button></p>` : ''}` : ''}
      ${m.kind === 'addr' && m.addr ? `<p class="mx-note">New U.S. address from <b>${nice(m.moved)}</b>: ${E(m.addr)}. Reported within 10 days of the move: <b>${m.moved && workBetween(m.moved, m.sent) <= 10 ? 'yes' : 'check'}</b>.</p>` : ''}
      ${m.kind === 'travel' && m.leave ? `<p class="mx-note">Leaving <b>${nice(m.leave)}</b>, back <b>${nice(m.back)}</b>${m.dest ? `, to ${E(m.dest)}` : ''}. Travel signatures take 5 to 7 business days and stop at noon Dec 24.</p>` : ''}
      ${lifeHTML(m, viewer)}
      <div class="mx-th">${m.thread.map(t => `<div class="mx-m ${t.by === 'sys' && !t.int ? 'sys' : t.int ? 'int' : me(t.by) ? 'me' : ''}"><small>${t.int ? '<b>Staff only</b> · ' : ''}${E(lab(t.by))} · ${nice(t.at)}</small>${E(t.t)}</div>`).join('')}</div>
      ${DONE.includes(m.st) && !(staff && cli) ? '' : `<p class="mx-note"><b>Synthetic demonstration only.</b> Do not upload actual student, scholar, immigration or confidential institutional information.</p><div class="mx-f"><label>${staff && cli ? 'Write a reply or a staff note' : 'Reply in the platform'}<textarea id="mxReply" rows="3" placeholder="${staff && cli ? 'A reply goes to their page. A staff note stays internal.' : `Your reply stays with ${m.case ? 'case ' + E(m.case) : 'this message'}`}"></textarea></label></div>
      <div class="mx-acts">${staff && cli ? `<button type="button" class="mx-btn" data-mxsend="${m.id}">Reply to ${m.pid ? E(pn(m)) : 'them'}</button><button type="button" class="mx-btn ghost" data-mxnote="${m.id}">Add a staff-only note</button>` : `<button type="button" class="mx-btn" data-mxsend="${m.id}">Send in the platform</button>`}
      ${canAct && !life && m.to === viewer ? `<button type="button" class="mx-btn ghost" data-mxdone="${m.id}">Mark done</button>` : ''}
      ${canAct ? `<label class="mx-note">Hand off to <select data-mxto="${m.id}"><option value="">Choose</option>${['dr', 'ad', 'v', 'o', 's'].filter(k => k !== m.to).map(k => `<option value="${k}">${WHO[k]}</option>`).join('')}</select></label>` : ''}</div>
      ${!staff ? '' : r.email && !em ? `<p class="mx-note">⚠ <b>${E(r.t)}</b>: please answer here now. The sender may follow up by email.</p>` : em ? `<div class="mx-acts"><a class="mx-btn red" href="${mailto(em)}">✉ ${m.from === 'stu' ? 'Email them a notice' : 'Email now'} (${E(r.t)})</a><span class="mx-note">${m.ext ? 'The email goes to a contact outside the platform.' : m.from === 'stu' ? 'Reply here first. The notice only says a reply is waiting on their HIO page, with no personal details.' : 'The email only points to the platform, with no personal details.'} Keep the answer here.</span></div>` : r.k === 'done' ? '' : `<p class="mx-note">✉ Email is off: the timeline still has room. It unlocks by itself if this reaches <b>Answer today</b>.</p>`}`}
      <p class="mx-note" role="status" id="mxMsg"></p></div>`;
  }
  function openThread(id, viewer) {
    const m = get(id); if (!m) return;
    if (viewer === 'stu' && (!isClient(m) || (studentCtx && m.pid !== studentCtx.pid))) return;   // a student opens only their own correspondence
    if (m.to === viewer && !m.read) patch(id, {read: true});
    open(E(m.subj), `${E(m.id)}${m.case ? ' · case ' + E(m.case) : ''}`, threadHTML(get(id), viewer));
    dlg.dataset.viewer = viewer; dlg.dataset.id = id;
  }

  /* ---------- Team views: Messages ---------- */
  function rowHTML(m, viewer) {
    const r = risk(m), last = m.thread[m.thread.length - 1] || {};
    return `<button type="button" class="mx-row k-${r.k}${m.to === viewer && !m.read && !DONE.includes(m.st) ? ' unread' : ''}" data-mxopen="${m.id}" data-mxv="${viewer}">${chip(r)}<span><b class="sj">${E(m.subj)}</b><small>${E(WHO[m.from] || m.from)} → ${E(WHO[m.to] || m.to)}${meta(m) ? ' · ' + meta(m).replace(/<[^>]+>/g, '') : ''}</small><small>“${E((last.t || '').slice(0, 110))}${(last.t || '').length > 110 ? '…' : ''}”</small></span><span class="when">${m.due ? `due <b>${nice(m.due)}</b>` : `sent ${nice(m.sent)}`}<br>${E(m.id)}</span></button>`;
  }
  const order = (a, b) => { const R = {late: 0, delay: 1, ext: 2, tight: 3, ok: 4, done: 5}; return R[risk(a).k] - R[risk(b).k] || String(a.due || '9').localeCompare(String(b.due || '9')); };
  function teamView(k) {
    const L = forTeam(k).sort(order), mine = L.filter(m => m.to === k && !DONE.includes(m.st)), sent = L.filter(m => m.from === k && m.to !== k && !DONE.includes(m.st)), done = L.filter(m => DONE.includes(m.st));
    const atRisk = L.filter(m => !DONE.includes(m.st) && risk(m).email && !m.ext);
    return `<div class="mx-wrap"><h2>Messages</h2><p class="sub">Handoffs, questions, approvals and what students and scholars send all happen <b>here, kept with the case</b>. <b>Email is the further step</b>: it unlocks only when the timeline says a message will make a date slip, or for contacts outside the platform.</p>
      ${NOTE ? `<p class="mx-note">🔒 ${NOTE(k)}</p>` : ''}
      <div class="mx-tiles"><div><b>${mine.length}</b><span>for ${E(WHO[k])}</span></div><div><b>${mine.filter(m => !m.read).length}</b><span>not opened yet</span></div><div><b>${sent.length}</b><span>you sent, waiting</span></div><div class="${atRisk.length ? 'hot' : ''}"><b>${atRisk.length}</b><span>at risk: email unlocked</span></div></div>
      <div class="mx-rule"><span>✉ <b>When we email:</b> only at <b>Answer today</b>, <b>Will be late</b> or <b>Too late</b>, worked out from working days to the due date.</span><button type="button" data-mxrules>See the rule</button><button type="button" data-mxnew="${k}">＋ New message</button></div>
      <h3>For ${E(WHO[k])}</h3>${mine.length ? `<div class="mx-list">${mine.map(m => rowHTML(m, k)).join('')}</div>` : '<p class="sub">Nothing waiting for you.</p>'}
      <h3>You sent, waiting for an answer</h3>${sent.length ? `<div class="mx-list">${sent.map(m => rowHTML(m, k)).join('')}</div>` : '<p class="sub">Nothing waiting on others.</p>'}
      ${done.length ? `<details><summary>Answered and applied (${done.length})</summary><div class="mx-list">${done.map(m => rowHTML(m, k)).join('')}</div></details>` : ''}
      ${k === 'dr' || k === 'ad' ? (() => { const O = all().filter(m => m.to !== k && m.from !== k).sort(order); return `<details style="margin-top:10px"><summary><b>Every other message, all teams (${O.length})</b>: oversight for the Director and the Associate Director</summary><div class="mx-list">${O.map(m => rowHTML(m, k)).join('')}</div></details>`; })() : ''}</div>`;
  }
  function weekBanner(k) {
    const L = forTeam(k).filter(m => m.to === k && !DONE.includes(m.st)), hot = L.filter(m => risk(m).email && !m.ext), tight = L.filter(m => risk(m).k === 'tight');
    if (!L.length) return '';
    return `<div class="mx-ban${hot.length ? ' hot' : ''}"><span>✉ <b>${L.length} message${L.length > 1 ? 's' : ''}</b> waiting for ${E(WHO[k])}${tight.length ? ` · <b>${tight.length} tight</b>` : ''}${hot.length ? ` · <b style="color:#a51c30">${hot.length} at risk: answer today</b>` : ''}</span><span class="sp"></span><button type="button" class="mx-btn" data-mxgo="loop/0">Open Messages</button></div>`;
  }
  function newForm(from) {
    open('New message', 'Stays with the case in the platform. Email only if the risk indicator unlocks it.', `<div class="mx-f mx-wrap"><p class="mx-note"><b>Synthetic demonstration only.</b> Do not upload actual student, scholar, immigration or confidential institutional information.</p>
      <div class="mx-2"><label>To<select id="mxNTo">${['dr', 'ad', 'v', 'o', 's', 'hosp'].filter(k => k !== from).map(k => `<option value="${k}">${WHO[k]}${k === 'hosp' ? ' (outside the platform)' : ''}</option>`).join('')}</select></label>
      <label>Case number (optional)<input id="mxNCase" placeholder="e.g. C26055" autocomplete="off"></label></div>
      <label>Subject<input id="mxNSubj" autocomplete="off"></label>
      <label>Message<textarea id="mxNBody" rows="4"></textarea></label>
      <div class="mx-2"><label>Answer needed by<input id="mxNDue" type="date" value="${addD(TODAY, 7)}"></label><label>Working days the next steps need after the answer<input id="mxNNeed" type="number" min="0" max="20" value="2"></label></div>
      <div class="mx-why" id="mxNRisk"></div>
      <div class="mx-acts"><button type="button" class="mx-btn" data-mxpost="${from}">Send in the platform</button><span class="mx-note" id="mxMsg" role="status"></span></div></div>`);
    const upd = () => { const m = {due: dlg.querySelector('#mxNDue').value, need: +dlg.querySelector('#mxNNeed').value || 0, to: dlg.querySelector('#mxNTo').value, ext: dlg.querySelector('#mxNTo').value === 'hosp', st: 'open'}; const r = risk(m); dlg.querySelector('#mxNRisk').className = 'mx-why k-' + r.k; dlg.querySelector('#mxNRisk').innerHTML = `${chip(r)} ${r.why}`; };
    ['#mxNDue', '#mxNNeed', '#mxNTo'].forEach(q => dlg.querySelector(q).addEventListener('input', upd)); upd();
  }

  /* ---------- student and scholar page: Send to HIO ---------- */
  function studentView(ctx) {
    const mine = forStudent(ctx.pid).sort((a, b) => b.sent.localeCompare(a.sent) || b.id.localeCompare(a.id));
    const docs = ctx.cases.flatMap(c => c.need.map(d => ({c, d, s: docState(c.id)[d]}))).filter(x => !x.s || x.s.st === 'held');
    const unread = mine.filter(m => m.thread.some(t => t.by !== 'stu' && t.by !== 'sys') && !m.stuRead).length;
    const stTxt = m => { const L = lifeOf(m); if (m.ret) return 'Please send a new copy'; if (m.rep) return 'Replaced by your newer copy'; if (m.st === 'held') return 'Already received, nothing to do'; if (m.st === 'answered') return 'Answered';
      return !L ? 'Received' : L === 'received' ? 'Received' : ['review', 'validated', 'approval'].includes(L) ? 'Being checked' : L === 'processed' ? 'Updated on your record' : 'Done: on your record'; };
    const stK = m => { const L = lifeOf(m); return m.ret ? 'delay' : m.st === 'held' ? 'done' : m.st === 'answered' || ['processed', 'confirmed', 'closed'].includes(L) ? 'ok' : 'tight'; };
    return `<div class="mx-wrap">
      <p class="mx-note" style="background:#fbf3e4;border:1px solid #ead8b5;border-radius:8px;padding:6px 10px"><b>Synthetic demonstration only.</b> Do not upload actual student, scholar, immigration or confidential institutional information.</p>
      <div class="mx-rule"><span>🔒 <b>Send everything here, not by email.</b> It goes straight to your request. We reply here too; an email only tells you a reply is waiting if a date is at risk. You see your own messages with HIO, never staff notes.</span></div>
      <h3 id="mxs-docs">Documents we still need</h3>
      ${docs.length ? `<div class="mx-list">${docs.map((x, i) => `<div class="mx-row" style="cursor:default;grid-template-columns:1fr auto"><span><b>${E(x.d)}</b><small>For your ${E(HIO_BY.lc(x.c.t))} request (${E(x.c.id)})${x.c.by ? ` · please send by <b>${nice(x.c.by)}</b>` : ''}</small></span><span class="mx-acts" style="margin:0">${window.HIO_FILE && HIO_FILE.isId(x.d) ? `<span class="mx-note">A made-up sample page is sent</span>` : `<label class="mx-btn ghost" style="cursor:pointer">Choose file<input type="file" accept=".pdf,.jpg,.jpeg,.png" data-mxfile="${i}" style="display:none"></label><span class="mx-note" data-mxfn="${i}">No file chosen</span>`}<button type="button" class="mx-btn" data-mxdoc="${i}">Send</button></span></div>`).join('')}</div>
      <p class="mx-note" id="mxDocMsg" role="status">Choose a sample file first: <b>Send</b> records a document only with a file attached. Work sample: the file stays on your computer; only its name is recorded. Use a blank or sample file, never a real document.</p>` : '<p class="sub">Nothing missing. Thank you.</p>'}
      <h3 id="mxs-change">Tell us about a change</h3>
      <div class="mx-2"><div class="mx-f" style="background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px"><b>New U.S. address</b><span class="mx-note">Required within <b>10 days</b> of moving.</span>
        <label>Street and unit<input id="mxA1" autocomplete="off"></label><div class="mx-2"><label>City, state, ZIP<input id="mxA2" autocomplete="off"></label><label>Moved on<input id="mxAM" type="date" value="${TODAY}"></label></div>
        <button type="button" class="mx-btn" data-mxaddr>Send new address</button></div>
      <div class="mx-f" style="background:#fff;border:1px solid #dfe3e1;border-radius:10px;padding:10px 12px"><b>Travel outside the U.S.</b><span class="mx-note">A travel signature takes <b>5 to 7 business days</b>; HIO stops signing at <b>noon Dec 24</b>.</span>
        <div class="mx-2"><label>Leaving<input id="mxTL" type="date" value="${addD(TODAY, 9)}"></label><label>Back<input id="mxTB" type="date" value="${addD(TODAY, 30)}"></label></div><label>Country<input id="mxTD" autocomplete="off"></label>
        <button type="button" class="mx-btn" data-mxtravel>Tell HIO</button></div></div>
      <h3 id="mxs-ask">Message your advisor</h3>
      <div class="mx-f"><label>About<select id="mxQC"><option value="">General question</option>${ctx.cases.map(c => `<option value="${E(c.id)}">${E(c.t)} (${E(c.id)})</option>`).join('')}</select></label>
        <label>Your message to ${E(ctx.ad)}<textarea id="mxQB" rows="3"></textarea></label><div class="mx-acts"><button type="button" class="mx-btn" data-mxask>Send to my advisor</button><span class="mx-note" id="mxAskMsg" role="status"></span></div></div>
      <h3 id="mxs-sent">What you sent, and our replies${unread ? ` <span class="mx-r mx-delay">${unread} new</span>` : ''}</h3>
      ${mine.length ? `<div class="mx-list">${mine.map(m => { const rep = m.thread.filter(t => t.by !== 'stu' && t.by !== 'sys').pop(); return `<button type="button" class="mx-row k-${stK(m)}${rep && !m.stuRead ? ' unread' : ''}" data-mxopen="${m.id}" data-mxv="stu"><span class="mx-r mx-${stK(m)}">${E(stTxt(m))}</span><span><b class="sj">${E(m.subj)}</b><small>${rep ? `Reply from ${E(WHO[rep.by] || rep.by)}: “${E(rep.t.slice(0, 90))}${rep.t.length > 90 ? '…' : ''}”` : 'No reply needed yet'}</small></span><span class="when">sent ${nice(m.sent)}<br>${E(m.id)}</span></button>`; }).join('')}</div>` : '<p class="sub">Nothing sent yet.</p>'}</div>`;
  }

  /* ---------- tracker: Intake from the HIO page ---------- */
  function intakeView() {
    const L = all().filter(m => m.from === 'stu').sort(order), open_ = L.filter(m => !DONE.includes(m.st));
    const hot = open_.filter(m => risk(m).email);
    return `<div class="mx-wrap"><div class="mx-tiles"><div><b>${open_.length}</b><span>to check</span></div><div><b>${open_.filter(m => m.kind === 'doc').length}</b><span>documents</span></div><div><b>${L.filter(m => m.st === 'held').length}</b><span>repeats held</span></div><div class="${hot.length ? 'hot' : ''}"><b>${hot.length}</b><span>at risk: email unlocked</span></div></div>
      <div class="mx-rule"><span>Students and scholars send documents, address changes, travel plans and questions on <b>their HIO page</b>. Each lands here with its case and moves through <b>Received, In review, Validated, Approval (when needed), Processed, Confirmed and Closed</b>. Only <b>Processed</b> changes the record, and it is logged. No email needed.</span><button type="button" data-mxrules>See the email rule</button></div>
      <div class="mx-list">${L.map(m => rowHTML(m, m.to)).join('')}</div></div>`;
  }

  /* ---------- one set of handlers for every page ---------- */
  const msg = (t, id) => { const el = document.getElementById(id || 'mxMsg'); if (el) el.textContent = t; };
  let studentCtx = null;
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-mxclose]')) return close();
    const o = t.closest('[data-mxopen]'); if (o) { if (o.dataset.mxv === 'stu') patch(o.dataset.mxopen, {stuRead: true}); return openThread(o.dataset.mxopen, o.dataset.mxv); }
    if (t.closest('[data-mxrules]')) return open('When HIO uses email', 'Worked out from working days, the due date and the steps that follow the answer', `<div class="mx-wrap">${RULES}</div>`);
    const nw = t.closest('[data-mxnew]'); if (nw) return newForm(nw.dataset.mxnew);
    const gg = t.closest('[data-mxgo]'); if (gg && HIO_MSG.go) { const [tab, sub] = gg.dataset.mxgo.split('/'); return HIO_MSG.go(tab, +sub); }
    const viewer = dlg && dlg.dataset.viewer;
    const sd = t.closest('[data-mxsend]'); if (sd) { const v = (dlg.querySelector('#mxReply') || {}).value || ''; if (!v.trim()) return msg('Write a reply first.'); const m = get(sd.dataset.mxsend), life = !!lifeOf(m);
      reply(m.id, viewer, v.trim(), viewer === 'stu' ? (life ? {read: false} : {st: m.from === 'stu' ? 'received' : 'open', read: false}) : Object.assign(isClient(m) ? {stuRead: false} : {}, m.to === viewer && !life ? {st: 'answered'} : {})); return openThread(m.id, viewer); }
    const nt = t.closest('[data-mxnote]'); if (nt) { const v = (dlg.querySelector('#mxReply') || {}).value || ''; if (!v.trim()) return msg('Write the note first.'); reply(nt.dataset.mxnote, viewer, v.trim(), {}, true); return openThread(nt.dataset.mxnote, viewer); }
    const hd = t.closest('[data-mxhold]'); if (hd) { reply(hd.dataset.mxhold, 'sys', 'Already received. Nothing more is needed for this one.', {st: 'held'}); return openThread(hd.dataset.mxhold, viewer); }
    const lf = t.closest('[data-mxlife]'); if (lf && dlg) {
      const m = get(dlg.dataset.id), F = FLOW[m.kind], to = lf.dataset.mxlife, W = WHO[viewer] || viewer, ck = id => { const x = dlg.querySelector('#' + id); return !!(x && x.checked); };
      if (!F) return;
      if (to === 'review') reply(m.id, 'sys', `In review: ${W} is checking it.`, {st: 'review'}, true);
      else if (to === 'askfile') { reply(m.id, viewer, `Thank you. No file came through with your ${String(m.doc).toLowerCase()}. Please send it again on your HIO page with the file attached.`, {st: 'held', stuRead: false}); }
      else if (to === 'validated') { if (m.kind === 'doc' && !m.file) return msg('No file is attached, so it cannot be validated.'); if (!ck('mxC1') || !ck('mxC2')) return msg('Tick both checks first: complete, and verified against the source.');
        reply(m.id, 'sys', `Validated by ${W}: ${F.complete.toLowerCase()}; ${F.source.toLowerCase()}.`, {st: 'validated', chk: {by: W, on: TODAY}}, true); }
      else if (to === 'approval') reply(m.id, 'sys', 'Routed to Advisors (DSO/ARO) for approval.', {st: 'approval', to: 'v', read: false}, true);
      else if (to === 'processed') {
        if (F.approve) { if (!AUTH.includes(viewer)) return msg('Only an authorized official (DSO or ARO) can approve this.'); if (!ck('mxC3')) return msg('Tick the approval first.'); }
        const chg = window.HIO_REC && HIO_REC.personUpdate ? HIO_REC.personUpdate(m.pid, F.field(m), F.value(m), {src: m.id, by: W, case: m.case || ''}) : '';
        reply(m.id, 'sys', `Processed by ${W}: ${F.rec}${chg ? ` (change ${chg})` : ''}.`, Object.assign({st: 'processed', procOn: TODAY, recChg: chg}, F.approve ? {appr: {by: W, on: TODAY}} : {}), true); }
      else if (to === 'confirmed') reply(m.id, viewer, F.tell(m), {st: 'confirmed', stuRead: false});
      else if (to === 'closed') { const ev = ((dlg.querySelector('#mxEv') || {}).value || '').trim(); if (!ev) return msg('Add the evidence note first.');
        reply(m.id, 'sys', `Closed by ${W}. Evidence kept: ${ev}`, {st: 'closed', ev, closedBy: W}, true); if (window.HIO_REC && HIO_REC.event) HIO_REC.event(`Closed ${m.id} (${KIND[m.kind]}) with evidence`, ev, W); }
      return openThread(m.id, viewer);
    }
    const dn = t.closest('[data-mxdone]'); if (dn) { patch(dn.dataset.mxdone, {st: 'answered', doneBy: WHO[viewer] || viewer}); return openThread(dn.dataset.mxdone, viewer); }
    const ps = t.closest('[data-mxpost]'); if (ps) {
      const q = s => dlg.querySelector(s).value.trim(), to = q('#mxNTo');
      if (!q('#mxNSubj') || !q('#mxNBody')) return msg('Add a subject and a message.');
      const m = add({from: ps.dataset.mxpost, to, kind: 'note', subj: q('#mxNSubj'), body: q('#mxNBody'), case: q('#mxNCase').toUpperCase() || '', due: q('#mxNDue'), need: +q('#mxNNeed') || 0, ext: to === 'hosp', st: 'open'});
      return openThread(m.id, ps.dataset.mxpost);
    }
    if (!studentCtx) return;
    const jn = t.closest('[data-mxjoin]'); if (jn) { const b = document.getElementById('mxQB').value.trim(); reply(jn.dataset.mxjoin, 'stu', b, {st: 'received', read: false}); return; }
    if (t.closest('[data-mxnew]')) { ASKOK = document.getElementById('mxQB').value.trim(); document.querySelector('[data-mxask]').click(); return; }
    const c = studentCtx, base = {from: 'stu', pid: c.pid};
    const dc = t.closest('[data-mxdoc]'); if (dc) {
      const docs = c.cases.flatMap(x => x.need.map(d => ({x, d, s: docState(x.id)[d]}))).filter(y => !y.s || y.s.st === 'held'), y = docs[+dc.dataset.mxdoc]; if (!y) return;
      const f = document.querySelector(`[data-mxfile="${dc.dataset.mxdoc}"]`), smp = window.HIO_FILE && HIO_FILE.isId(y.d), file = smp ? HIO_FILE.sampleName(y.d) : f && f.files[0] ? f.files[0].name : '';
      if (!file) { msg('Choose a sample file first. A document is recorded only with a file attached.', 'mxDocMsg'); return; }
      add(Object.assign({}, base, {to: window.HIO_FILE ? HIO_FILE.to(y.d) : 'o', smp: smp ? 1 : 0, kind: 'doc', doc: y.d, file, case: y.x.id, ctype: y.x.t, subj: `${y.d} for ${HIO_BY.lc(y.x.t)}`, body: `Sending my ${y.d.toLowerCase()}.`, due: y.x.by || y.x.du, need: y.x.need2 || 2}));
      return;
    }
    if (t.closest('[data-mxaddr]')) { const a1 = document.getElementById('mxA1').value.trim(), a2 = document.getElementById('mxA2').value.trim(), mv = document.getElementById('mxAM').value; if (!a1 || !a2) { alertIn('mxs-change', 'Add the street and the city, state and ZIP.'); return; }
      add(Object.assign({}, base, {to: 'o', kind: 'addr', addr: a1 + ', ' + a2, moved: mv, subj: 'New U.S. address', body: `I moved on ${nice(mv)}. New address: ${a1}, ${a2}.`, due: addD(mv, 21), need: 1})); return; }
    if (t.closest('[data-mxtravel]')) { const l = document.getElementById('mxTL').value, b = document.getElementById('mxTB').value, d = document.getElementById('mxTD').value.trim();
      add(Object.assign({}, base, {to: 'v', kind: 'travel', leave: l, back: b, dest: d, subj: 'Travel and travel signature', body: `I plan to travel${d ? ' to ' + d : ''}, leaving ${nice(l)} and back ${nice(b)}. Do I need a travel signature?`, due: addD(l, -1), need: 5})); return; }
    if (t.closest('[data-mxask]')) { const b = document.getElementById('mxQB').value.trim(), cs = document.getElementById('mxQC').value; if (!b) { msg('Write your message first.', 'mxAskMsg'); return; }
      const cc = c.cases.find(x => x.id === cs), same = askedBefore(c.pid, cs, b);
      if (same && ASKOK !== b) { askNotice(same, b); return; } ASKOK = '';
      add(Object.assign({}, base, {to: 'v', kind: 'ask', case: cs, ctype: cc ? cc.t : '', subj: cc ? `Question about my ${HIO_BY.lc(cc.t)}` : 'Question for my advisor', body: b, due: addD(TODAY, 5), need: 0})); return; }
  });
  /* the same person, the same request, and an open question: offer to add to it before a second one is made */
  let ASKOK = '';
  const wordsOf = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => (w.length > 3 || /^(opt|cpt|i20|visa)$/.test(w)) && !/^(when|will|please|what|have|this|that|with|from|your|about|need|does|know|could|would|there|hello|thank|thanks)$/.test(w)));
  function askedBefore(pid, cs, b) { const W = wordsOf(b); return all().filter(m => m.pid === pid && m.from === 'stu' && m.kind === 'ask' && !DONE.includes(m.st)).find(m => (cs && m.case === cs) || (o => { const n = [...o].filter(w => W.has(w)).length; return n >= 2 && n * 2 >= Math.min(o.size, W.size); })(wordsOf(m.body || (m.thread[0] || {}).t))); }
  function askNotice(m, b) { const h = document.getElementById('mxAskMsg'); if (!h) return; h.innerHTML = `<span class="mx-same"><b>You already have an open question about this</b>, sent ${nice(m.sent)}. Your advisor sees both together if you add to it.<br><button type="button" class="mx-btn" data-mxjoin="${m.id}">Add this to my open question</button> <button type="button" class="mx-btn" data-mxnew>It is a different question</button></span>`; }
  const alertIn = (id, t) => { const h = document.getElementById(id); if (h) { let p = h.nextElementSibling; if (!p || !p.classList.contains('mx-note')) { p = document.createElement('p'); p.className = 'mx-note'; h.after(p); } p.textContent = t; } };
  document.addEventListener('change', e => {
    const fi = e.target.closest && e.target.closest('[data-mxfile]'); if (fi) { const n = document.querySelector(`[data-mxfn="${fi.dataset.mxfile}"]`); if (n) n.textContent = fi.files[0] ? fi.files[0].name : 'No file chosen'; }
    const s = e.target.closest && e.target.closest('[data-mxto]'); if (s && s.value) { const v = dlg.dataset.viewer; reply(s.dataset.mxto, v, `Handed off to ${WHO[s.value]}.`, {to: s.value, read: false}, true); openThread(s.dataset.mxto, v); } });

  window.HIO_MSG = {TODAY, DEMO, WHO, LIFE, LIFE_T, all, get, add, reply, patch, reset, risk, forTeam, forPerson, forStudent, isClient, lifeOf, docState, emailFor, workBetween, chip, RULES, nice,
    setNames: n => { NAMES = Object.assign(NAMES, n); }, setScope: f => { SCOPE = f; CACHE = DOCS = null; }, setNote: f => { NOTE = f; }, setStudent: c => { studentCtx = c; }, go: null,
    ui: {teamView, weekBanner, studentView, intakeView, openThread}};
})();
