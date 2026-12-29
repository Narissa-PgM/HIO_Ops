/* HIO case room · work sample by Narissara Khomkhai · synthetic data only
   One conversation per case: the whole team talks on the record itself, every post time-stamped, so nobody retells the story
   and nothing lives in an email chain. The draft helper (built-in rules in this sample, no AI service is called) gives a short summary,
   drafts a reply when someone is waiting on you, and shows options with pros and cons when it is not sure.
   Every post needs the sender's tick: "I reviewed this message and I am responsible for what it says."
   Eligibility and immigration decisions stay with advisors; the rules never make them. Staff pages only. */
(() => {
  if (window.HIO_ROOM) return;
  try { if (window.self !== window.top) return; } catch (x) { return; }
  try { if (new URLSearchParams(location.search).get('me') || document.body.classList.contains('stu-mode')) return; } catch (x) {}
  const A = () => window.AXA, M = () => window.HIO_MSG;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const B = s => E(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const LS = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (x) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }};
  const TODAY = () => (A() && A().today) || (M() && M().TODAY) || '2026-12-10';
  const P = d => new Date(d + 'T12:00:00'), ISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  const addD = (d, n) => { const x = P(d); x.setDate(x.getDate() + n); return ISO(x); };
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { if (!d) return ''; const x = P(String(d).slice(0, 10)); return `${WD[x.getDay()]}, ${MO[x.getMonth()]} ${x.getDate()}${x.getFullYear() !== 2026 ? ', ' + x.getFullYear() : ''}`; };
  const short = d => nice(d).replace(/^\w+, /, '').replace(/, \d{4}$/, '');
  const days = d => Math.round((P(d) - P(TODAY())) / 864e5);
  const left = d => { const n = days(d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? (-n) + ' days late' : 'in ' + n + ' days'; };
  const closed = d => { const w = P(d).getDay(); if (w === 0 || w === 6) return true; try { if (window.HIO_CAL && HIO_CAL.staffHours) return HIO_CAL.staffHours(d) < 1; } catch (x) {} return d >= '2026-12-24' && d <= '2027-01-01'; };
  const wdAfter = (d, n) => { let x = d; while (n > 0) { x = addD(x, 1); if (!closed(x)) n--; } return x; };
  const nextWork = d => { let x = d; while (closed(x)) x = addD(x, 1); return x; };
  /* the sample clock: 5:00 PM on the scenario date, one minute per post, so every time stamp is in order */
  const CK = 'hio-clock-v1', tm = () => { const n = LS.get(CK, 0); const h = 17 + Math.floor(n / 60), m = n % 60; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }, tick = () => { LS.set(CK, LS.get(CK, 0) + 1); return tm(); };
  const h12 = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
  const stampOf = t => t.tm ? `${nice(t.at)}, ${h12(t.tm)}` : nice(t.at);
  const sortKey = t => `${t.at}T${t.tm || '12:00'}`;

  /* ---------- who is who ---------- */
  const INT = ['dr', 'ad', 'v', 'o', 's'];
  const RL = {dr: 'HIO Director', ad: 'Associate Director', v: 'Advisor (DSO/ARO)', o: 'Operations team', s: 'School contact', stu: 'Student or scholar', hosp: 'Affiliated hospital', sys: 'HIO platform', case: 'Everyone on this case'};
  const ROLEC = {dr: ['DR', '#8e263e'], ad: ['AD', '#2c4a63'], v: ['AV', '#1f6b4f'], o: ['OP', '#8a5a00'], s: ['SC', '#5b3f8c'], stu: ['ST', '#56626a']};
  let AS = null;   /* demo: view as; follows the page's team unless changed here */
  const viewer = () => AS || (A() && A().viewer ? A().viewer() : 'ad');
  const av = (k, sm) => { const r = ROLEC[k] || ['··', '#9aa5ab']; return `<span class="hr-av${sm ? ' sm' : ''}" style="background:${r[1]}" title="${E(RL[k] || k)}" aria-hidden="true">${r[0]}</span>`; };

  /* ---------- the record and its messages ---------- */
  const caseOf = id => (A() ? A().cases() : []).find(c => c.id === id) || (KEEPC && KEEPC.id === id ? KEEPC : undefined);   /* the open case stays reachable if the page changes its scope */
  const personOf = pid => (A() ? A().people() : []).find(p => p.id === pid) || {fn: 'the student', ln: '', id: pid};
  const ST = () => (A() && A().stageNames) || ['Received', 'Documents complete', 'Data validated', 'Advisor review', 'DSO/ARO action', 'Closed'];
  const FED = {'SEVIS registration': 1, 'SEVIS validation': 1, 'OPT recommendation': 1, 'Program extension': 1, 'J-1 extension': 1};
  const RISKT = {'SEVIS registration': 'the student can fall out of status if not registered by the federal date', 'SEVIS validation': 'the SEVIS record can be terminated if arrival is not confirmed in time', 'Travel signature': 'the person may travel without a valid signature', 'OPT recommendation': 'the student may miss the 30-day USCIS filing window', 'STEM OPT extension': 'the student may have to stop working when OPT ends', 'CPT authorization': 'the student cannot start the required internship', 'I-20 issuance': 'the student may not get a visa appointment in time', 'DS-2019 issuance': 'the scholar may start late', 'J-1 extension': 'the scholar’s status ends with the current DS-2019', 'Program extension': 'the program end date passes without an extension', 'H-1B petition': 'the scholar may not be able to start on time', 'End of program': 'the record and billing stay open after the person has left', 'Transfer out': 'the new school cannot issue its form on time', 'Reduced course load': 'the student may drop below full time without authorization'};
  const DONE = ['answered', 'applied', 'held', 'closed', 'processed', 'confirmed'];
  const openM = m => !DONE.includes(m.st);
  const msgsOf = id => M() ? M().all().filter(m => m.case === id) : [];
  const isNote = m => m.kind === 'note' && m.to === 'case';
  const asksOf = id => msgsOf(id).filter(m => !isNote(m));
  const inbox = m => m.to === viewer();
  const other = m => inbox(m) ? m.from : m.to;
  const lc = v => /^[A-Z][a-z]/.test(v) ? v[0].toLowerCase() + v.slice(1) : v;
  const shortS = m => String(m.subj).replace(/^(Ready for advisor review|Approved|Past target): /, (z, a) => a + ': ');
  const RK = {late: 4, delay: 4, tight: 2, ext: 1, ok: 1, done: 0};
  const risk = m => !openM(m) ? {k: 'done', t: 'Settled'} : M() ? M().risk(m) : {k: 'ok', t: 'On track'};
  const chip = r => `<span class="hr-chip hr-${r.k === 'delay' ? 'late' : r.k}">${E(r.t)}</span>`;
  const worst = L => L.filter(openM).map(risk).sort((a, c) => (RK[c.k] || 0) - (RK[a.k] || 0))[0] || {k: 'done', t: 'Nothing open'};
  const caseChip = c => c.sg >= 5 ? {k: 'done', t: 'Closed'} : c.du < TODAY() ? {k: 'late', t: left(c.du)} : days(c.du) <= 3 ? {k: 'tight', t: 'Due ' + left(c.du)} : {k: 'ok', t: 'On track'};
  const whoT = (t, m) => t.by === 'sys' ? 'HIO platform' : t.by === 'stu' ? (m.pname || 'Student or scholar') : (RL[t.by] || t.by) + (t.as ? ', covering for ' + (RL[t.as] || t.as) : '');
  const ownerRole = c => c.sg >= 3 ? 'v' : 'o';
  const ownerName = c => { try { const n = A().nextStep ? A().nextStep(c) : null; return n && n.who ? n.who : (c.sg >= 3 ? c.ad : c.ow); } catch (x) { return c.sg >= 3 ? c.ad : c.ow; } };

  /* ---------- the draft helper (rules in this sample) ---------- */
  const O = (t, to, pros, cons, draft) => ({t, to, pros, cons, draft});
  function options(c, m) {
    const p = personOf(c.p), fn = p.fn, me = RL[viewer()], T = TODAY(), late = c.du < T, dl = -days(c.du), fed = FED[c.t], nd = nice(wdAfter(T, 2));
    const fedCon = fed ? ['Federal date: it does not move, whatever we choose'] : [];
    if (m && inbox(m) && m.kind === 'review') return {sit: 'An advisor review', rec: 0, conf: 'low', decide: true, opts: [
      O('Approve after your review, and hand it to operations', 'o', ['Keeps the case on its date', 'Operations has what it needs in one message'], ['Only once you have checked eligibility yourself'], `Reviewed ${c.id} for ${fn} ${p.ln}. Approved: please prepare the SEVIS entry and issue by ${nd}.`),
      O(`Ask ${fn} for a missing item first`, 'stu', ['The file is complete before you decide'], [`${fn} sees this on their HIO page; the case waits for the answer`], `Hello ${fn},\n\nThank you for your ${HIO_BY.lc(c.t)} request. Before we can finish it, we need [the exact item]. Please upload it to your request on your HIO page by ${nd}.\n\nThank you,\nHIO advising`),
      O('Hold it and ask the Associate Director', 'ad', ['A second view on a hard case'], ['Adds a day or two', ...fedCon], `${c.id} (${c.t}, ${fn} ${p.ln}) needs a second view before I decide: [what is unclear]. Could you look by ${nd}?`)]};
    if (m && inbox(m) && m.kind === 'escalate') return {sit: 'An escalation', rec: dl > 14 ? 1 : 0, conf: 'low', opts: [
      O('Agree a firm date with the advisor today', 'v', ['The advisor keeps the case they know', 'One clear date everyone can see'], ['Still late until it is done', ...fedCon], `${c.id} is ${left(c.du)}. Can you finish the review by ${nd}? If not, tell me here today and I will move it.`),
      O('Reassign it to a backup advisor', 'v', ['Moves it today'], ['The new advisor has to read in; the history is all here, so that is quick'], `I am moving ${c.id} to a backup advisor so it can finish by ${nd}. Everything so far is on this case.`),
      O(`Tell ${fn} the new expected date`, 'stu', [`${fn} hears from us before they ask`], ['Only once the new date is firm'], `Hello ${fn},\n\nYour ${HIO_BY.lc(c.t)} request is taking longer than we planned. We expect to finish it by ${nd}. Nothing is needed from you now, and we will write here when it is done.\n\nThank you,\nHIO`)]};
    if (m && inbox(m) && m.from === 'stu' && m.kind === 'ask') return {sit: `A question from ${fn}`, rec: 0, conf: 'low', opts: [
      O('Answer from the procedure, in plain words', 'stu', ['One clear answer, kept on the request'], [`${fn} sees this reply`, 'Check it against the policy register first'], `Hello ${fn},\n\nThank you for your question. [The answer, in plain words, from the procedure.] Your request is at the “${ST()[c.sg]}” step, and we expect to finish by ${nice(c.du < T ? wdAfter(T, 2) : c.du)}.\n\nThank you,\nHIO`),
      O('Ask an advisor before answering', 'v', ['Right for anything about eligibility'], ['Adds a day'], `${fn} asked about ${HIO_BY.lc(c.t)} on ${c.id}: “${String((m.thread[0] || {}).t || '').slice(0, 120)}”. Could you advise by ${nd}? I will answer ${fn} here.`),
      O('Offer a short call', 'stu', ['Good when the question is personal or complex'], ['Takes a booking'], `Hello ${fn},\n\nThank you for your question. It is easiest to answer in a short call. Could you book a time on your HIO page this week?\n\nThank you,\nHIO`)]};
    if (late) return {sit: `${c.t} ${left(c.du)}`, rec: dl > 14 ? 1 : 0, conf: dl > 14 ? 'low' : 'high', opts: [
      O(`Agree a firm date with ${ownerName(c)}`, ownerRole(c), ['Gives the case one date everyone can see', 'Keeps it off the escalation list'], ['Still late until it is done', ...fedCon], `${c.id} (${c.t}, ${fn} ${p.ln}) is ${left(c.du)} at “${ST()[c.sg]}”. Can you finish this step by ${nd}? Please reply here.`),
      O('Escalate to the Associate Director', 'ad', ['Follows the 14-day rule', 'Gets a decision on staffing'], ['One more step for the case'], `${c.id} is ${left(c.du)} at “${ST()[c.sg]}”, past the 14-day escalation point. ${RISKT[c.t] ? 'If it slips further, ' + RISKT[c.t] + '. ' : ''}Could you decide the owner and a date by ${nd}?`),
      O(`Tell ${fn} the new expected date`, 'stu', [`${fn} hears from us before they ask`], ['Only once the new date is firm'], `Hello ${fn},\n\nYour ${HIO_BY.lc(c.t)} request is taking longer than we planned. We expect to finish it by ${nd}. Nothing is needed from you now.\n\nThank you,\nHIO`)]};
    if (c.sg === 0) return {sit: 'Documents still needed', rec: 0, conf: 'high', opts: [
      O(`Ask ${fn} for the exact item`, 'stu', ['Fastest: one clear ask on their HIO page'], [`${fn} sees this`], `Hello ${fn},\n\nThank you for your ${HIO_BY.lc(c.t)} request (${c.id}). Everything else is in place. We still need [the exact item]. Please upload it to your request by ${nd}.\n\nThank you,\nHIO`),
      O('Ask the School contact to help', 's', ['The School can nudge and confirm enrollment'], ['One more handoff'], `${c.id} (${fn} ${p.ln}) is waiting on [the item]. Could you help us get it by ${nd}?`)]};
    if (c.sg === 3) return {sit: 'Waiting for advisor review', rec: 0, conf: 'high', opts: [
      O('Ask the advisor to review by a date', 'v', ['Reviews waiting on advisors are the most common delay'], ['Adds to a full queue'], `${c.id} (${fn} ${p.ln}) is complete and validated. Could you review it by ${nice(c.du)}? Nothing is outstanding.`),
      O(`Tell ${fn} where it stands`, 'stu', [`${fn} plans around the date`], [], `Hello ${fn},\n\nYour ${HIO_BY.lc(c.t)} request is with an advisor for review. We expect to finish by ${nice(c.du)}. Nothing is needed from you now.\n\nThank you,\nHIO`)]};
    return {sit: `${c.t} at “${ST()[c.sg]}”`, rec: 0, conf: 'high', opts: [
      O(`Confirm the next step with ${ownerName(c)}`, ownerRole(c), ['Everyone sees the same next step and date'], [], `${c.id}: next step is “${ST()[Math.min(5, c.sg + 1)]}”, by ${nice(c.du)}. Can you confirm here?`),
      O('Post a short status note for the team', 'case', ['Whoever covers sees it at once'], ['No one is asked to act'], `Status for ${c.id}: at “${ST()[c.sg]}”, due ${nice(c.du)}. ${me}.`)]};
  }
  function draftFor(c, m) {
    const p = personOf(c.p), fn = p.fn, T = TODAY(), nd = nice(wdAfter(T, 2)), R = (text, conf, why, opt) => ({text, conf, why, target: 'ask:' + m.id, opt: opt || null});
    if (!inbox(m)) return R(`Following up on my note of ${nice(m.sent)} about ${lc(shortS(m))}. We need it by ${nice(m.due)} to keep ${c.id} on schedule. Could you reply here, or tell me who now owns it?`, 'high', 'You asked and there is no answer yet. A short follow-up, on the same case.');
    if (m.from === 'stu' && M().lifeOf && M().lifeOf(m)) { const what = m.kind === 'doc' ? (m.doc || 'document').toLowerCase() : m.kind === 'addr' ? 'new U.S. address' : 'travel plans'; return R(`Hello ${fn},\n\nThank you. We received your ${what} on ${nice(m.sent)}. We check it within 2 working days and reply here. You do not need to send it again.\n\nThank you,\nHIO`, 'high', `${fn} sees this reply. Checking the item itself happens in its steps under More.`); }
    if (m.kind === 'handoff') return R(`Thank you. I will prepare the SEVIS entry for ${c.id} and issue by ${nice(m.due || wdAfter(T, 2))}. I will post here when it is done.`, 'high', 'The decision is made; this confirms the next step and the date.');
    if (m.kind === 'confirm' || m.kind === 'update') return R(`Thank you, noted. I will update ${c.id} today and post here if anything changes.`, 'high', 'An update to acknowledge.');
    const o = options(c, m); return {text: '', conf: 'low', why: o.decide ? 'This is an advisor’s decision, so here are the options. These drafts never decide eligibility.' : 'Not a clear rule for this one, so here are the options.', target: 'ask:' + m.id, opt: o};
  }
  function autoDraft(c) {
    const A_ = asksOf(c.id).filter(openM), v = viewer(), m = (CUR && A_.find(q => q.id === CUR)) || A_.find(q => q.to === v) || A_.find(q => q.from === v && ['late', 'delay', 'tight'].includes(risk(q).k));
    return m ? draftFor(c, m) : null;
  }
  const confChip = k => k === 'high' ? '<span class="hr-chip hr-ok">Confident</span>' : '<span class="hr-chip hr-tight">Not sure: compare the options</span>';
  function optsHTML(o) {
    const L = o.opts.map((op, i) => `<div class="hr-opt${i === o.rec ? ' rec' : ''}">${i === o.rec ? '<span class="hr-chip hr-ok">Recommended</span>' : `<span class="hr-chip hr-done">Option ${String.fromCharCode(65 + i)}</span>`}<h5>${E(op.t)}</h5><p class="hr-note">${INT.includes(op.to) || op.to === 'stu' ? av(op.to, 1) + ' ' : ''}To ${E(op.to === 'stu' ? 'the student or scholar (sees it on their HIO page)' : RL[op.to])}</p><ul>${op.pros.map(x => `<li class="p">${E(x)}</li>`).join('')}${op.cons.map(x => `<li class="c">${E(x)}</li>`).join('')}</ul><button type="button" class="hr-b${i === o.rec ? ' solid' : ''}" data-hr-use="${i}">Use this</button></div>`);
    return `<div class="hr-opts">${L.join('')}</div>`;
  }
  const tgtFor = (c, to) => { const q = asksOf(c.id).filter(openM).find(m => (m.to === to && m.from === viewer()) || (m.from === to && m.to === viewer())); return q ? 'ask:' + q.id : to === 'case' ? 'note' : to === 'stu' ? 'stu' : 'new:' + to; };
  function summaryRows(c) {
    const A_ = asksOf(c.id), open = A_.filter(openM), done = A_.filter(m => !openM(m)), ent = entries(c.id), p = personOf(c.p), rows = [];
    rows.push(['Where it stands', `**${c.t}** for ${p.fn} ${p.ln}: **${ST()[c.sg]}**, step ${c.sg + 1} of ${ST().length}. Due **${nice(c.du)}** (${left(c.du)}).${FED[c.t] ? ' Federal date: it does not move.' : ''}`]);
    rows.push(['Who owes what', open.length ? open.map(m => `**${RL[m.to] || m.to}**: ${lc(shortS(m))}, by **${nice(m.due)}** (${risk(m).t.toLowerCase()})`).join('\n') : 'Nothing open.']);
    if (done.length) rows.push(['Settled', done.map(m => { const l = m.thread[m.thread.length - 1] || {}; return `${shortS(m)}: “${String(l.t || '').slice(0, 90)}${String(l.t || '').length > 90 ? '…' : ''}”`; }).join('\n')]);
    if (RISKT[c.t] && c.sg < 5) rows.push(['If it slips', RISKT[c.t][0].toUpperCase() + RISKT[c.t].slice(1) + '.']);
    const last = ent.filter(e => !e.t.sys).slice(-1)[0]; if (last) rows.push(['Latest', `${whoT(last.t, last.m)}, ${stampOf(last.t)}: “${String(last.t.t).slice(0, 120)}${String(last.t.t).length > 120 ? '…' : ''}”`]);
    return {rows, n: ent.filter(e => !e.t.sys).length};
  }
  const md = s => B(s).replace(/\n/g, '<br>');

  /* ---------- the conversation ---------- */
  function entries(id) { const L = []; msgsOf(id).forEach(m => (m.thread || []).forEach((t, i) => L.push({m, t, i}))); return L.sort((a, c) => sortKey(a.t).localeCompare(sortKey(c.t))); }
  function chat(id) {
    let day = '';
    return entries(id).map(({m, t, i}) => {
      const dh = t.at !== day ? (day = t.at, `<li class="hr-day"><span>${E(nice(t.at))}</span></li>`) : '';
      if (t.by === 'sys' || t.sys) return dh + `<li class="hr-sys">${t.tm ? E(h12(t.tm)) + ' · ' : ''}${E(whoT(t, m))}: ${E(t.t)}</li>`;
      const me = t.by === viewer(), first = i === 0 && !isNote(m), cli = M().isClient(m);
      const tag = first ? `<span class="hr-tag ask">${m.from === 'stu' ? 'From the student or scholar' : 'Ask'} → ${E(RL[m.to] || m.to)}${m.due ? ' · by ' + E(nice(m.due)) : ''}</span>` : isNote(m) ? '' : `<span class="hr-tag re">re: ${E(shortS(m))}</span>`;
      return dh + `<li class="hr-post${me ? ' me' : ''}${t.int ? ' int' : ''}">${av(t.by)}<div class="hr-bub"><div class="hr-ph"><b>${E(whoT(t, m))}</b>${t.tm ? ' · <time>' + E(h12(t.tm)) + '</time>' : ''}${t.int || isNote(m) ? ' <span class="hr-tag int">staff only</span>' : cli ? ' <span class="hr-tag cli">the student sees this</span>' : ''}${openM(m) && !isNote(m) ? ` <button type="button" class="hr-lnk" data-hr-rto="${m.id}">Reply</button>` : ''} <button type="button" class="hr-lnk" data-hr-mk>Make a task</button></div>${tag}<p>${E(t.t).replace(/\n/g, '<br>')}</p>${t.dr ? HIO_BY.mark(t, whoT(t, m)) : ''}</div></li>`;
    }).join('');
  }
  const seenLine = id => { const S = {}; msgsOf(id).forEach(m => Object.entries(m.seen || {}).forEach(([k, at]) => { if (!S[k] || S[k] < at) S[k] = at; })); const L = Object.entries(S).sort((a, c) => String(c[1]).localeCompare(String(a[1]))); return `<p class="hr-note hr-seen">👁 Seen: ${L.length ? L.map(([k, at]) => `${E(RL[k] || k)} <time>${E(nice(at.slice(0, 10)) + (at.length > 10 ? ', ' + h12(at.slice(11)) : ''))}</time>`).join(' · ') : 'not yet'}</p>`; };

  /* ---------- the record, at a glance ---------- */
  function snap(c) {
    const p = personOf(c.p), S = ST(), cc = caseChip(c);
    return `<div class="hr-who">${av('stu')}<div><b>${E(p.fn + ' ' + p.ln)}</b> <span class="hr-note">${E(p.id)}</span><small>${p.k === 'S' ? 'Student' : p.k ? 'Scholar' : ''}${p.v ? ' · ' + E(p.v) : ''}${p.l ? ' · ' + E(p.l) : ''}${p.sn || p.s ? ' · ' + E(p.sn || p.s) : ''}</small></div></div>
      <ol class="hr-step" aria-label="Step ${c.sg + 1} of ${S.length}">${S.map((s, i) => `<li class="${i < c.sg ? 'd' : i === c.sg ? 'c' : ''}"><b>${i < c.sg ? '✓' : i + 1}</b><span>${E(s)}</span></li>`).join('')}</ol>
      <div class="hr-kpi"><div><small>Due</small><b class="${c.du < TODAY() && c.sg < 5 ? 'bad' : ''}">${E(short(c.du))}</b><span>${E(left(c.du))}</span></div><div><small>Progress</small><b>${Math.round(c.sg / (S.length - 1) * 100)}%</b><i class="hr-m"><em style="width:${Math.round(c.sg / (S.length - 1) * 100)}%"></em></i></div><div><small>With</small><b class="sm">${E(ownerName(c) || '—')}</b><span>${E(RL[ownerRole(c)])}</span></div></div>
      ${FED[c.t] ? '<p class="hr-fed">🔒 <b>Federal date:</b> it does not move.</p>' : ''}
      <details class="hr-more"><summary>More about this case</summary><p class="hr-note"><b>Operations:</b> ${E(c.ow || '—')} · <b>Advisor:</b> ${E(c.ad || '—')}${c.s ? ' · <b>School:</b> ' + E(c.s) : ''}</p>${RISKT[c.t] ? `<p class="hr-note"><b>If it slips:</b> ${E(RISKT[c.t])}.</p>` : ''}${(() => { const oc = (A() ? A().cases() : []).filter(x => x.p === c.p && x.id !== c.id && x.sg < 5); return oc.length ? `<p class="hr-note"><b>Other open cases for ${E(p.fn)}:</b> ${oc.map(x => `<button type="button" class="hr-lnk" data-axroom="${x.id}">${E(x.t)} ${E(x.id)}</button>`).join(' · ')}</p>` : ''; })()}${A() && A().open ? `<button type="button" class="hr-b sm" data-hr-full="${c.id}">Open the full case record</button>` : ''}</details>`;
  }
  /* ---------- tasks made from a message: they stay inside the case, so the same work is never counted twice ---------- */
  const TKK = 'hio-tasks-v1', tasksOf = id => (LS.get(TKK, {})[id] || []), tasksSet = (id, L) => { const a = LS.get(TKK, {}); a[id] = L; LS.set(TKK, a); };
  const taskWho = c => [...new Set([c.ow, c.ad, 'Associate Director'].filter(Boolean))];
  function tasksHTML(c) {
    const L = tasksOf(c.id);
    return `<h4>Tasks <span class="hr-note">${L.filter(t => !t.dn).length} open</span></h4>${L.map((t, i) => `<label class="hr-tk${t.dn ? ' dn' : ''}"><input type="checkbox" data-hr-tkd="${i}"${t.dn ? ' checked' : ''}><span>${E(t.t)}<small>${E(t.who)}, by ${E(nice(t.by))}</small></span></label>`).join('')}
      <div class="hr-tkf"><input id="hrTk" maxlength="90" aria-label="New task" placeholder="New task, or use “Make a task” on a message"><select id="hrTkW" aria-label="Who does it">${taskWho(c).map(w => `<option>${E(w)}</option>`).join('')}</select><button type="button" class="hr-b sm" data-hr-tka>Add</button></div>`;
  }
  /* ---------- who steps in next, by date. A closed case has no next person ---------- */
  function nextHTML(c) {
    if (c.sg >= 5) return '';
    const D = c.du, late = days(D) < 0 ? -days(D) : 0; let bk = ''; try { bk = (window.HIO_AUTO && HIO_AUTO.backup ? HIO_AUTO.backup() : {})[c.ow] || ''; } catch (x) {}
    const S = [['Owner', c.ow || 'Operations', D], ['Reminder', c.ow || 'Operations', wdAfter(D, 1)], ['Backup joins', bk || 'Named backup', wdAfter(D, 3)], ['Associate Director', 'Helps decide', nextWork(addD(D, 14))], ['HIO Director', 'Is told on Friday', nextWork(addD(D, 30))]];
    let k = 0; S.forEach((s, i) => { if (late && s[2] <= TODAY()) k = i; });
    return `<details class="hr-more"${late ? ' open' : ''}><summary>${late ? `${late} day${late === 1 ? '' : 's'} late. Now: ${E(['the owner', 'a reminder to the owner', 'the backup joins', 'the Associate Director helps', 'the HIO Director is told'][k])}` : 'Who steps in if this is late'}</summary><ol class="hr-nx">${S.map((s, i) => `<li class="${late && i < k ? 'd' : late && i === k ? 'c' : ''}"><b>${E(s[0])}</b><span>${E(s[1])}</span><small>${E(short(s[2]))}</small></li>`).join('')}</ol></details>`;
  }
  /* ---------- the same case in the tools Harvard already has. No name, visa or SEVIS detail leaves the case ---------- */
  const post = c => `${c.id} is at “${ST()[c.sg]}”. ${c.du < TODAY() ? 'It was due' : 'It is due'} ${short(c.du)}. ${String(c.ow || 'Operations').split(' ')[0]} has it. Open the case to read more.`;
  const toolsHTML = c => `<details class="hr-more"><summary>This case in Jira, Teams and SharePoint</summary><div class="hr-tl"><p><b>Jira ticket</b>${E(c.id)} · ${['To do', 'In progress', 'In progress', 'In review', 'In review', 'Done'][c.sg]} · ${E(String(c.ow || '').split(' ')[0])} · due ${E(short(c.du))}</p><p><b>Teams post</b><span id="hrPost">${E(post(c))}</span><button type="button" class="hr-lnk" data-hr-copy>Copy the post</button></p><p><b>SharePoint</b>HIO Operations › Working papers › ${E(c.id)}</p><p class="hr-note">Passports, visas and SEVIS details stay in HIO’s own case system.</p></div></details>`;
  let CUR = null, MORE = false, CASE = null, KEEPC = null;
  const askRow = m => { const r = risk(m), op = openM(m), sel = op && m.id === CUR && MORE, life = M().lifeOf && M().lifeOf(m); return `<div class="hr-ask hr-r-${r.k === 'delay' ? 'late' : r.k}${sel ? ' sel' : ''}">${av(m.to === 'stu' ? 'stu' : m.to)}<span><b>${E(m.to === 'stu' ? (m.pname || 'Student or scholar') : RL[m.to] || m.to)}</b><small>${E(shortS(m))}</small>${inbox(m) ? '<small class="hr-you">For you</small>' : ''}</span><span class="d">${chip(r)}<small>${m.due ? 'by <b>' + E(short(m.due)) + '</b>' : ''}</small></span>${op ? `<span class="hr-askb"><button type="button" class="hr-b sm" data-hr-rto="${m.id}">Reply</button>${life ? '' : `<button type="button" class="hr-b sm" data-hr-done="${m.id}">✓ Done</button>`}<button type="button" class="hr-lnk" data-hr-more="${m.id}" aria-expanded="${sel}">More ${sel ? '▴' : '▾'}</button></span>` : ''}</div>${sel ? `<div class="hr-res"><p class="hr-note">More for ${E(m.id)}${life ? ` · this ${E(m.kind === 'doc' ? 'document' : 'item')} goes through its own steps (received, checked, approved, done)` : ''}</p><div class="hr-acts"><button type="button" class="hr-b sm" data-hr-thread="${m.id}">${life ? 'Work through its steps' : 'Open in Messages'}</button>${A() && A().open ? `<button type="button" class="hr-b sm" data-hr-full="${CASE}">Full case record</button>` : ''}</div></div>` : ''}`; };

  /* ---------- the reply box ---------- */
  function toLabel(tg) {
    const p = String(tg).split(':'), c = caseOf(CASE) || {}, pn = personOf(c.p);
    if (p[0] === 'ask') { const m = M().get(p[1]); if (!m) return '<b>Everyone on this case</b> <span class="hr-note">· staff only</span>'; const o = other(m); return `${av(o, 1)} <b>${E(o === 'stu' ? (m.pname || 'Student or scholar') : RL[o] || o)}</b> <span class="hr-note">· re: ${E(shortS(m))}${M().isClient(m) ? ' · <b>the student sees this</b>' : ''}</span>`; }
    if (p[0] === 'new') return `${av(p[1], 1)} <b>${E(RL[p[1]])}</b> <span class="hr-note">· new ask</span>`;
    if (p[0] === 'stu') return `${av('stu', 1)} <b>${E(pn.fn + ' ' + pn.ln)}</b> <span class="hr-note">· on their HIO page: <b>they see this</b></span>`;
    return '<b>Everyone on this case</b> <span class="hr-note">· staff only</span>';
  }
  const curTarget = () => { const s = document.getElementById('hrTo'); if (!s) return 'note'; return s.value === 'new' ? 'new:' + document.getElementById('hrNewTo').value : s.value; };
  const syncTo = () => { const l = document.getElementById('hrToL'); if (l) l.innerHTML = toLabel(curTarget()); const i = document.getElementById('hrIntW'), t = curTarget(); if (i) { const m = /^ask:/.test(t) ? M().get(t.slice(4)) : null; i.hidden = !(m && M().isClient(m)); } };
  function comp(c, keep) {
    const A_ = asksOf(c.id).filter(openM), v = viewer(), def = keep && keep.tg && (!/^ask:/.test(keep.tg) || A_.some(m => 'ask:' + m.id === keep.tg)) ? keep.tg : CUR && A_.some(m => m.id === CUR) ? 'ask:' + CUR : (A_.find(m => m.to === v) ? 'ask:' + A_.find(m => m.to === v).id : 'note');
    const tg = def.split(':'), pn = personOf(c.p);
    return `<div class="hr-comp"><div class="hr-toline"><span class="hr-note">To</span> <span id="hrToL">${toLabel(def)}</span> <button type="button" class="hr-lnk" data-hr-who>Change who</button></div>
      <div class="hr-crow" id="hrWhoF" ${tg[0] === 'new' ? '' : 'hidden'}><select id="hrTo" aria-label="Send to">${A_.map(m => `<option value="ask:${m.id}" ${def === 'ask:' + m.id ? 'selected' : ''}>Reply: ${E(shortS(m).slice(0, 52))} (${E(other(m) === 'stu' ? pn.fn : RL[other(m)] || other(m))})</option>`).join('')}<option value="note" ${def === 'note' ? 'selected' : ''}>Everyone on this case (staff only)</option><option value="new" ${tg[0] === 'new' ? 'selected' : ''}>Ask a team member something new…</option><option value="stu" ${def === 'stu' ? 'selected' : ''}>${E(pn.fn)}, on their HIO page</option></select>
      <span id="hrNewF" ${tg[0] === 'new' ? '' : 'hidden'}><select id="hrNewTo" aria-label="Ask whom">${INT.filter(k => k !== v).map(k => `<option value="${k}" ${tg[1] === k ? 'selected' : ''}>${E(RL[k])}</option>`).join('')}</select><label>by <input type="date" id="hrNewDue" value="${wdAfter(TODAY(), 2)}" min="${TODAY()}"></label></span></div>
      <textarea id="hrReply" rows="4" placeholder="Write here. Everyone on the case sees it, with a time stamp." >${E(keep ? keep.v : '')}</textarea>
      <label class="hr-int" id="hrIntW" hidden><input type="checkbox" id="hrInt"> Staff only: keep this off the student’s page</label>
      <div class="hr-sendrow"><div class="hr-rev" id="hrBy"></div><input type="checkbox" id="hrRev" hidden><button type="button" class="hr-b solid hr-send" data-hr-send>Send</button></div><p class="hr-note" id="hrMsg" role="status"></p></div>`;
  }
  const AIV = {}, DR = {};
  let LASTO = null;
  function aiCard(c) {
    if (AIV[c.id] === 'hide') return `<div class="hr-ai min"><button type="button" class="hr-lnk" data-hr-ai="show">Show the quick summary</button></div>`;
    const S = summaryRows(c), open = asksOf(c.id).filter(openM), d = DR[c.id], o = options(c, null), unsure = d && d.conf === 'low' && d.opt, oo = unsure ? d.opt : o; LASTO = oo;
    const dm = d && /^ask:/.test(d.target || '') ? M().get(d.target.slice(4)) : null;
    const wait = open.length ? open.slice(0, 2).map(m => `${E(m.to === 'stu' ? (m.pname || 'Student') : RL[m.to] || m.to)}: ${E(lc(shortS(m)))} by <b>${E(short(m.due))}</b> ${chip(risk(m))}`).join('<br>') + (open.length > 2 ? ` <span class="hr-note">+${open.length - 2} more</span>` : '') : 'Nobody: nothing open';
    return `<div class="hr-ai${unsure ? ' tall' : ''}"><div class="hr-aih"><span class="hr-aitag">Quick summary</span><span class="hr-note">from ${S.n} post${S.n === 1 ? '' : 's'} and the case record · check it before you rely on it</span><button type="button" class="hr-lnk" data-hr-ai="hide">Hide</button></div>
      <ul class="hr-ai3"><li><span>Now</span><span>${E(ST()[c.sg])}, step ${c.sg + 1} of ${ST().length} · due <b>${E(nice(c.du))}</b> (${E(left(c.du))})${FED[c.t] ? ' · <b>federal date</b>' : ''}</span></li><li><span>Waiting on</span><span>${wait}</span></li><li><span>Suggested</span><span>${d && !unsure && dm ? `<b>Answer ${E(other(dm) === 'stu' ? (dm.pname || 'the student') : RL[other(dm)])}: a draft is ready below</b> ${confChip('high')}` : `<b>${E(oo.opts[oo.rec].t)}</b> ${confChip(oo.conf)}`}</span></li></ul>
      ${unsure ? `<p class="hr-note"><b>${E(d.why)}</b> Pick one: it puts a draft in the reply box.</p>${optsHTML(d.opt)}` : d ? `<p class="hr-note">✍ A suggested reply is in the box below. ${E(d.why)} Change anything, then tick and send.</p>` : `<button type="button" class="hr-b sm" data-hr-ai="draft">✦ Suggest a reply</button>`}
      ${!unsure && oo.opts.length > 1 ? `<details class="hr-more"><summary>Other ways to handle it (${oo.opts.length})</summary>${optsHTML(oo)}</details>` : ''}
      <details class="hr-more"><summary>Full summary</summary><div class="hr-sum">${S.rows.map(r => `<div class="hr-sr"><span class="hr-sk">${E(r[0])}</span><span>${md(r[1])}</span></div>`).join('')}</div></details></div>`;
  }
  function room(c, keep) {
    const v = viewer(), at = TODAY() + 'T' + tm();
    msgsOf(c.id).forEach(m => { if (!(m.seen || {})[v] || m.seen[v] < sortKey(m.thread[m.thread.length - 1] || {at: m.sent})) M().patch(m.id, {seen: Object.assign({}, m.seen || {}, {[v]: at})}); });
    const A_ = asksOf(c.id), open = A_.filter(openM), done = A_.filter(m => !openM(m)), roles = [...new Set(A_.flatMap(m => [m.to, m.from]).concat([ownerRole(c)]))].filter(k => INT.includes(k) || k === 'stu');
    return `<div class="hr-room"><aside class="hr-left" aria-label="Case record">
        <p class="hr-note">${E(c.id)} · case record · synthetic</p><h3 id="hrT">${E(c.t)}</h3>${snap(c)}
        <h4>Waiting on <span class="hr-note">${open.length} open</span></h4>${open.length ? open.map(askRow).join('') : '<p class="hr-note">Nothing open on this case.</p>'}
        ${done.length ? `<details class="hr-more"><summary>Settled (${done.length})</summary>${done.map(askRow).join('')}</details>` : ''}
        ${v === 's' ? '' : nextHTML(c) + tasksHTML(c) + toolsHTML(c)}
      </aside><section class="hr-right" aria-label="Case conversation">
        <div class="hr-rhead">${chip([worst(A_), caseChip(c)].sort((a, z) => (RK[z.k] || 0) - (RK[a.k] || 0))[0])}<b>Case conversation</b><span class="hr-note">${roles.map(k => av(k, 1)).join('')}</span><label class="hr-demo">Demo: view as <select id="hrAs">${INT.map(k => `<option value="${k}" ${k === v ? 'selected' : ''}>${E(RL[k])}</option>`).join('')}</select></label><button type="button" class="hr-b" data-hr-close>Close</button></div>
        ${aiCard(c)}
        <ol class="hr-chat" id="hrChat" aria-live="polite">${chat(c.id) || '<li class="hr-sys">No posts yet. Start the conversation below: everyone on the case will see it.</li>'}</ol>${seenLine(c.id)}
        ${comp(c, keep)}
      </section></div>`;
  }

  /* ---------- the dialog ---------- */
  const css = document.createElement('style');
  css.textContent = `.hr-tk{display:flex;gap:9px;background:#fff;border:1px solid #e3dfda;border-radius:9px;padding:7px 10px;margin:0 0 6px;font-size:.9em;cursor:pointer}.hr-tk input{width:19px;height:19px;flex:none;margin-top:2px}.hr-tk small{display:block;color:#56626a}.hr-tk.dn span{text-decoration:line-through;color:#56626a}.hr-tkf{display:grid;grid-template-columns:1fr auto auto;gap:6px}.hr-tkf input,.hr-tkf select{font:inherit;font-size:.86em;border:1px solid #c9ced1;border-radius:7px;padding:5px 8px;min-width:0}
.hr-nx{list-style:none;margin:6px 0;padding:0;display:grid;gap:4px}.hr-nx li{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;background:#fff;border:1px solid #e3dfda;border-left:4px solid #b9c2c6;border-radius:8px;padding:5px 10px;font-size:.86em}.hr-nx li.d{border-left-color:#2c4a63}.hr-nx li.c{border-left-color:#9b1c1c;background:#fdf3f3}.hr-nx span{color:#56626a}
.hr-tl p{background:#fff;border:1px solid #e3dfda;border-radius:8px;padding:7px 10px;margin:0 0 6px;font-size:.88em}.hr-tl p.hr-note{background:none;border:0;padding:0}.hr-tl b,.hr-tl .hr-lnk{display:block}
#hrDlg{border:0;border-radius:14px;padding:0;width:min(1280px,97vw);height:94vh;max-height:94vh;box-shadow:0 20px 60px rgba(0,0,0,.3);font:17px/1.5 Cambria,Georgia,serif;color:#1f2a30}#hrDlg::backdrop{background:rgba(31,42,48,.5)}#hrDlg [hidden]{display:none!important}#hrDlg :focus-visible{outline:3px solid #a5762a;outline-offset:2px}
.hr-room{display:grid;grid-template-columns:minmax(300px,37%) 1fr;height:100%}
.hr-left{background:#f7f6f3;border-right:1px solid #e3dfda;overflow:auto;padding:16px 18px 24px}.hr-left h3{margin:0 0 8px;font-size:1.35em;color:#8e263e}.hr-left h4{margin:16px 0 6px;font-size:1em}
.hr-right{display:flex;flex-direction:column;min-height:0;height:100%;background:#fff;overflow:hidden}
.hr-rhead{display:flex;align-items:center;gap:10px;padding:10px 18px;border-bottom:1px solid #e3dfda;flex:0 0 auto;flex-wrap:wrap}.hr-rhead .hr-note{display:flex;gap:3px}.hr-demo{margin-left:auto;font-size:.76em;color:#56626a}.hr-demo select{font:inherit;border:1px solid #c9ced1;border-radius:6px;padding:2px 4px}
.hr-b{font:600 14px Inter,system-ui,sans-serif;border:1.5px solid #8e263e;color:#8e263e;background:#fff;border-radius:999px;padding:5px 13px;cursor:pointer}.hr-b.solid{background:#8e263e;color:#fff}.hr-b.sm{font-size:13px;padding:3px 12px}
.hr-lnk{font:inherit;background:none;border:0;padding:0;color:#2c4a63;text-decoration:underline;cursor:pointer}
.hr-note{font-size:.84em;color:#56626a}.hr-chip{display:inline-block;font:600 .74em Inter,system-ui,sans-serif;border-radius:999px;padding:2px 9px;white-space:nowrap}.hr-ok{background:#e6f2ec;color:#1f6b4f}.hr-tight{background:#fbf1dc;color:#8a5a00}.hr-late{background:#fbeaea;color:#9b1c1c}.hr-ext{background:#e7eef4;color:#2c4a63}.hr-done{background:#f0f1ee;color:#56626a}
.hr-av{flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:inline-grid;place-items:center;color:#fff;font:700 12px Inter,system-ui,sans-serif}.hr-av.sm{width:24px;height:24px;font-size:10px}
.hr-who{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #e3dfda;border-radius:10px;padding:8px 10px}.hr-who small{display:block;color:#56626a;font-size:.82em}
.hr-step{list-style:none;display:grid;grid-template-columns:repeat(6,1fr);padding:0;margin:12px 0}.hr-step li{text-align:center;font-size:.64em;color:#56626a;position:relative;line-height:1.2;padding:0 2px}.hr-step li::before{content:"";position:absolute;top:12px;left:-50%;width:100%;height:3px;background:#d8dcd9}.hr-step li:first-child::before{display:none}.hr-step li.d::before,.hr-step li.c::before{background:#2c4a63}
.hr-step li b{position:relative;z-index:1;display:grid;place-items:center;width:26px;height:26px;margin:0 auto 4px;border-radius:50%;border:2px solid #b9c2c6;background:#fff;font:700 11px Inter,system-ui,sans-serif;color:#56626a}.hr-step li.d b{background:#2c4a63;border-color:#2c4a63;color:#fff}.hr-step li.c b{background:#8e263e;border-color:#8e263e;color:#fff;box-shadow:0 0 0 4px #f6e9ec}.hr-step li.c span{color:#8e263e;font-weight:700}
.hr-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.hr-kpi div{background:#fff;border:1px solid #e3dfda;border-radius:10px;padding:8px 10px}.hr-kpi small{display:block;font:600 .72em Inter,system-ui,sans-serif;color:#56626a}.hr-kpi b{display:block;font-size:1.35em;line-height:1.15}.hr-kpi b.sm{font-size:.95em;margin:3px 0}.hr-kpi b.bad{color:#9b1c1c}.hr-kpi span{font-size:.76em;color:#56626a}
.hr-m{display:block;height:8px;border-radius:4px;background:#e7eef4;position:relative;margin-top:6px}.hr-m em{position:absolute;inset:0 auto 0 0;border-radius:4px;background:#2c4a63}
.hr-fed{margin:8px 0 0;font-size:.86em;background:#e7eef4;border-radius:8px;padding:5px 10px}
.hr-more{margin:8px 0 0}.hr-more summary{cursor:pointer;font:600 .84em Inter,system-ui,sans-serif;color:#2c4a63;padding:4px 0}
.hr-ask{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;font-size:.88em;background:#fff;border:1px solid #e3dfda;border-left:4px solid #2c4a63;border-radius:9px;padding:7px 9px;margin:0 0 6px}.hr-ask.sel{outline:2px solid #2c4a63}.hr-ask small{display:block;color:#56626a}.hr-ask .d{text-align:right}.hr-ask.hr-r-late{border-left-color:#9b1c1c}.hr-ask.hr-r-tight{border-left-color:#8a5a00}.hr-ask.hr-r-done{border-left-color:#b9c2c6}.hr-you{color:#8e263e!important;font-weight:700}
.hr-askb{grid-column:1/-1;display:flex;gap:6px;align-items:center;border-top:1px dashed #e3dfda;padding-top:6px}.hr-askb .hr-lnk{margin-left:auto}
.hr-res{background:#fff;border:1px solid #e3dfda;border-radius:9px;padding:8px 10px;margin:-2px 0 8px}.hr-acts{display:flex;flex-wrap:wrap;gap:6px}
.hr-ai{border-bottom:1px solid #e3dfda;background:#f8fafd;padding:8px 18px;max-height:36vh;overflow:auto;flex:0 1 auto;min-height:0}.hr-ai.tall{max-height:58vh}.hr-ai.min{padding:4px 18px}
.hr-aih{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.hr-aih .hr-lnk{margin-left:auto;font-size:.85em}.hr-aitag{font:700 13px Inter,system-ui,sans-serif;color:#2c4a63;background:#e7eef4;border-radius:999px;padding:4px 10px}
.hr-ai3{list-style:none;margin:6px 0;padding:0;display:grid;gap:3px}.hr-ai3 li{display:grid;grid-template-columns:96px 1fr;gap:10px;font-size:.92em;line-height:1.4;background:#fff;border:1px solid #e3e8f0;border-radius:8px;padding:5px 10px}.hr-ai3 li>span:first-child{font:700 .8em Inter,system-ui,sans-serif;color:#2c4a63;padding-top:2px}
.hr-sum{display:grid;gap:4px;margin:6px 0}.hr-sr{display:grid;grid-template-columns:130px 1fr;gap:10px;background:#fff;border:1px solid #e3e8f0;border-radius:8px;padding:6px 10px;font-size:.9em}.hr-sk{font:700 .8em Inter,system-ui,sans-serif;color:#2c4a63}
.hr-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:8px 0}.hr-opt{border:1px solid #e3dfda;border-radius:10px;padding:8px 10px;background:#fff;font-size:.86em}.hr-opt.rec{border:2px solid #1f6b4f;background:#f4faf6}.hr-opt h5{margin:6px 0 2px;font-size:1em}.hr-opt ul{margin:4px 0 8px;padding:0;list-style:none}.hr-opt li.p::before{content:"✓  ";color:#1f6b4f;font-weight:700}.hr-opt li.c::before{content:"✗  ";color:#9b1c1c;font-weight:700}
.hr-chat{list-style:none;margin:0;padding:12px 18px;overflow:auto;flex:1 1 auto;min-height:140px}.hr-day{text-align:center;margin:10px 0 8px;font:600 12px Inter,system-ui,sans-serif;color:#56626a}.hr-day span{background:#f0f1ee;border-radius:999px;padding:3px 12px}.hr-sys{text-align:center;font-size:.8em;color:#2c4a63;margin:6px 8%}
.hr-post{display:flex;gap:10px;margin:0 0 12px;align-items:flex-start}.hr-post.me{flex-direction:row-reverse}.hr-bub{background:#fff;border:1px solid #e3dfda;border-radius:12px;padding:8px 12px;max-width:84%}.hr-post.me .hr-bub{background:#f3f6fb;border-color:#d6e0ef}.hr-post.int .hr-bub{background:#fbf7ee;border-color:#ead9b5}
.hr-ph{font-size:.8em;color:#56626a}.hr-ph b{color:#1f2a30}.hr-ph .hr-lnk{margin-left:6px}.hr-bub p{margin:4px 0 0;line-height:1.45}
.hr-tag{display:inline-block;font:600 12px Inter,system-ui,sans-serif;border-radius:6px;padding:1px 7px;margin:3px 0 0}.hr-tag.ask{background:#f6e9ec;color:#8e263e}.hr-tag.re{background:#f0f1ee;color:#56626a}.hr-tag.int{background:#fbf1dc;color:#8a5a00}.hr-tag.cli{background:#e7eef4;color:#2c4a63}
.hr-aimark{display:block;color:#2c4a63;font-size:.78em;margin-top:5px}
.hr-right>.hr-seen{margin:0;padding:2px 18px 6px;font-size:.76em}
.hr-comp{border-top:1px solid #e3dfda;padding:10px 18px 12px;flex:0 0 auto}.hr-comp textarea{width:100%;box-sizing:border-box;min-height:92px;font:inherit;font-size:.96em;border:1px solid #b9c2c6;border-radius:8px;padding:8px 10px;resize:vertical}
.hr-toline{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:0 0 6px}#hrToL{display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap}.hr-crow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px;font-size:.86em}.hr-crow select,.hr-crow input{font:inherit;border:1px solid #b9c2c6;border-radius:7px;padding:4px 6px;max-width:100%}.hr-crow span{display:inline-flex;gap:6px;align-items:center}
.hr-int{display:block;font-size:.84em;margin:4px 0}.hr-sendrow{display:flex;gap:10px;align-items:stretch;margin-top:6px}.hr-rev{flex:1;display:block;background:#e7eef4;border-radius:8px;padding:6px 10px;font-size:.88em}.hr-rev small{display:block;color:#2c4a63;margin-top:3px}.hr-send{font-size:16px!important;padding:8px 26px!important;align-self:center}
.hr-chk-ok{color:#1f6b4f}.hr-chk-bad{color:#9b1c1c;font-weight:700}
@media (max-width:820px){.hr-room{grid-template-columns:1fr;height:auto}#hrDlg{overflow:auto}.hr-right{height:auto}.hr-chat{overflow:visible}.hr-sr,.hr-ai3 li{grid-template-columns:1fr}.hr-step li span{visibility:hidden}.hr-step li.c span{visibility:visible;white-space:nowrap}}
/* Ask HIO: roomier answers */
#ax{width:min(620px,100vw)!important}#ax.hr-wide{width:min(1040px,96vw)!important}#ax .axr{font-size:var(--axfs,17px)}.ax-tools{display:inline-flex;gap:4px;margin:0 0 0 10px;vertical-align:middle}.ax-tools button{font:600 13px Inter,system-ui,sans-serif;border:1px solid #8e263e;color:#8e263e;background:#fff;border-radius:999px;padding:2px 10px;cursor:pointer}
.axroom{background:#8e263e!important;color:#fff!important}.hr-home{border:1px solid #e3dfda;border-left:4px solid #8e263e;border-radius:12px;padding:10px 12px;margin:0 0 12px;background:#fbf5f6}.hr-home h4{margin:0 0 6px}.hr-home button.hr-hrow{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;width:100%;text-align:left;font:inherit;font-size:.92em;background:#fff;border:1px solid #e3dfda;border-radius:9px;padding:6px 9px;margin:0 0 6px;cursor:pointer;color:inherit}.hr-hrow small{display:block;color:#56626a}`;
  document.head.appendChild(css);
  const dlg = document.createElement('dialog'); dlg.id = 'hrDlg'; dlg.setAttribute('aria-labelledby', 'hrT'); document.body.appendChild(dlg);
  let DTX = '', OKD = '';
  /* the line above Send: how the message will be labelled, and the facts it holds */
  function byLine() { const ta = document.getElementById('hrReply'), w = document.getElementById('hrBy'); if (!ta || !w) return; const v = ta.value.trim(), c = caseOf(CASE), r = HIO_BY.of(DTX, v), F = v ? HIO_BY.facts(v, {id: c.id, today: TODAY(), fn: curTarget() === 'stu' ? personOf(c.p).fn : ''}) : [], bad = F.some(f => !f.ok), need = v && (r.k !== 'own' || bad);
    if (OKD !== v) OKD = ''; w.innerHTML = !v ? '<span class="by-l">Your name goes on what you send.</span>' : `<span class="by-l">${HIO_BY.live(r)}</span>${HIO_BY.chips(F)}${need ? `<label><input type="checkbox" id="hrFx"${OKD ? ' checked' : ''}> ${F.length ? 'I checked these facts' : 'I read it, and it is right'}</label>` : ''}`; const h = document.getElementById('hrRev'); h.checked = !need || !!OKD; }
  const keepComp = () => { const ta = document.getElementById('hrReply'); if (!ta) return null; return {v: ta.value, d: DTX, tg: curTarget()}; };
  function open(id, keep) {
    const c = caseOf(id); if (!c || !M()) return false; KEEPC = c;
    if (id !== CASE) { MORE = false; if (!keep) CUR = null; }
    CASE = id;
    if (!keep) { const d = autoDraft(c); DR[id] = d; if (d && d.conf === 'high' && d.text) keep = {v: d.text, d: d.text, tg: d.target}; }
    DTX = keep && keep.d || ''; dlg.innerHTML = room(c, keep); if (!dlg.open) dlg.showModal();
    syncTo(); byLine(); const ch = document.getElementById('hrChat'); if (ch) ch.scrollTop = ch.scrollHeight;
    return true;
  }
  const refresh = keep => open(CASE, keep || keepComp());
  function fill(text, target) { const ta = document.getElementById('hrReply'); ta.value = text; DTX = text; OKD = ''; if (target) setTarget(target); byLine(); ta.focus(); }
  function setTarget(tg) { const s = document.getElementById('hrTo'), p = String(tg).split(':'); if (!s) return; if (p[0] === 'ask' && [...s.options].some(o => o.value === tg)) s.value = tg; else if (p[0] === 'new') { s.value = 'new'; document.getElementById('hrNewTo').value = p[1]; } else if (p[0] === 'stu') s.value = 'stu'; else s.value = 'note'; document.getElementById('hrNewF').hidden = s.value !== 'new'; if (s.value === 'new') document.getElementById('hrWhoF').hidden = false; syncTo(); }
  const SENS = /\bN\d{10}\b|\b\d{3}-\d{2}-\d{4}\b|\bA-?\d{8,9}\b|\b(?:\d[ -]?){13,16}\b/i;
  function send() {
    const c = caseOf(CASE), ta = document.getElementById('hrReply'), v = (ta.value || '').trim(), tg = curTarget(), who = viewer(), by = HIO_BY.of(DTX, v), say = (h, ok) => { const o = document.getElementById('hrMsg'); o.innerHTML = h; o.className = 'hr-note ' + (ok ? 'hr-chk-ok' : 'hr-chk-bad'); };
    if (!v) return say('Write something first.');
    if (SENS.test(v)) return say('⛔ Remove the SEVIS ID, A-number or other identifier. This demo takes synthetic data only.');
    if (/\[[^\]\n]{2,80}\]/.test(v)) return say('⚠ Fill in the [bracketed] parts first.');
    if (!document.getElementById('hrRev').checked) return say('⚠ Please check the facts above first.');
    const meta = Object.assign({tm: tick()}, {dr: by.k === 'mix' ? {k: by.k, own: by.own, o: DTX} : {k: by.k, own: by.own}}), p = personOf(c.p);
    if (tg.startsWith('ask:')) { const id = tg.slice(4), m = M().get(id), int = M().isClient(m) && document.getElementById('hrInt').checked; M().reply(id, who, v, null, int, meta); CUR = id; }
    else if (tg.startsWith('new:')) { const to = tg.slice(4); let due = document.getElementById('hrNewDue').value || wdAfter(TODAY(), 2); if (due < TODAY()) due = TODAY(); const m = M().add({case: c.id, ctype: c.t, pid: c.p, pname: p.fn + ' ' + p.ln, from: who, to, kind: 'ask', subj: `${c.t}: ${v.split(/[.?!\n]/)[0].slice(0, 60)}`, due: nextWork(due), need: 1, body: v, meta}); CUR = m.id; }
    else if (tg === 'stu') { const m = M().add({case: c.id, ctype: c.t, pid: c.p, pname: p.fn + ' ' + p.ln, from: who, to: 'stu', kind: 'update', subj: `About your ${HIO_BY.lc(c.t)} request`, due: '', need: 0, body: v, meta}); M().patch(m.id, {st: 'answered'}); CUR = null; }
    else { let n = M().all().find(m => m.case === c.id && isNote(m)); if (!n) n = M().add({case: c.id, ctype: c.t, pid: c.p, pname: p.fn + ' ' + p.ln, from: who, to: 'case', kind: 'note', subj: `Team notes: ${c.t} ${c.id}`, due: '', need: 0, body: v, meta: Object.assign({int: true}, meta)}), M().patch(n.id, {st: 'closed'}); else M().reply(n.id, who, v, null, true, meta); }
    DR[CASE] = null; open(CASE, {v: '', d: '', tg: /^ask:|^new:/.test(tg) && CUR ? 'ask:' + CUR : tg.startsWith('new:') ? 'note' : tg});
    say(`✓ Sent ${h12(meta.tm)}${tg === 'stu' || (/^ask:/.test(tg) && M().isClient(M().get(tg.slice(4))) && !(document.getElementById('hrInt') || {}).checked) ? ', on the student’s HIO page too' : ''}.`, true);
  }
  dlg.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return; let x;
    if (t.closest('[data-hr-close]')) return dlg.close();
    const stay = f => { const a = dlg.querySelector('.hr-left').scrollTop; f(); refresh(); dlg.querySelector('.hr-left').scrollTop = a; };
    if (t.closest('[data-hr-mk]')) { const b = t.closest('.hr-post').querySelector('.hr-bub>p'), i = document.getElementById('hrTk'); if (!i) return; i.value = b.textContent.replace(/\s+/g, ' ').slice(0, 90); i.scrollIntoView({block: 'center'}); i.focus(); return; }
    if (t.closest('[data-hr-tka]')) { const i = document.getElementById('hrTk'), v = i.value.trim(), w = document.getElementById('hrTkW').value; if (v.length < 3 || SENS.test(v)) { i.focus(); i.setAttribute('aria-invalid', 'true'); i.placeholder = 'Write a few words. No ID numbers'; if (SENS.test(v)) i.value = ''; return; } const L = tasksOf(CASE); if (L.some(x => x.t === v && !x.dn)) { i.value = ''; i.placeholder = 'This task is already here'; return; } stay(() => tasksSet(CASE, L.concat({t: v, who: w, by: wdAfter(TODAY(), 2)}))); return; }
    if (t.matches && t.matches('[data-hr-tkd]')) { const i = +t.dataset.hrTkd, L = tasksOf(CASE); L[i].dn = t.checked ? 1 : 0; stay(() => tasksSet(CASE, L)); return; }
    if (t.closest('[data-hr-copy]')) { const b = t.closest('[data-hr-copy]'), x = document.getElementById('hrPost').textContent; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(x).then(() => { b.textContent = 'Copied. It has no personal details'; }, () => { b.textContent = 'Select the words and copy them'; }); return; }
    if ((x = t.closest('[data-hr-more]'))) { const id = x.dataset.hrMore; if (CUR === id && MORE) MORE = false; else { CUR = id; MORE = true; } return refresh(); }
    if ((x = t.closest('[data-hr-rto]'))) { CUR = x.dataset.hrRto; setTarget('ask:' + CUR); document.getElementById('hrReply').focus(); return; }
    if ((x = t.closest('[data-hr-done]'))) { const id = x.dataset.hrDone, k = keepComp(); M().patch(id, {st: 'answered'}); M().reply(id, viewer(), 'Marked done.', null, true, {tm: tick(), sys: 1}); if (CUR === id) { CUR = null; MORE = false; } if (k && k.tg === 'ask:' + id) k.tg = 'note'; return refresh(k); }
    if (t.closest('[data-hr-who]')) { const w = document.getElementById('hrWhoF'); w.hidden = !w.hidden; return; }
    if ((x = t.closest('[data-hr-ai]'))) { const k = x.dataset.hrAi; if (k === 'hide' || k === 'show') { AIV[CASE] = k === 'hide' ? 'hide' : ''; return refresh(); }
      if (k === 'draft') { const c = caseOf(CASE), o = options(c, null), op = o.opts[o.rec]; if (o.conf === 'low') { DR[CASE] = {conf: 'low', opt: o, why: 'Not sure, so here are the options.', target: ''}; return refresh(); } fill(op.draft, tgtFor(c, op.to)); } return; }
    if ((x = t.closest('[data-hr-use]'))) { const c = caseOf(CASE), o = LASTO || options(c, null), op = o.opts[+x.dataset.hrUse]; return fill(op.draft, tgtFor(c, op.to)); }
    if ((x = t.closest('[data-hr-thread]'))) { const id = x.dataset.hrThread; dlg.close(); try { M().ui.openThread(id, viewer()); } catch (z) {} return; }
    if ((x = t.closest('[data-hr-full]'))) { const id = x.dataset.hrFull; dlg.close(); try { A().open('case', id); } catch (z) {} return; }
    if (t.closest('[data-hr-send]')) return send();
  });
  dlg.addEventListener('change', e => { const t = e.target; if (t.id === 'hrTo') { document.getElementById('hrNewF').hidden = t.value !== 'new'; return syncTo(); } if (t.id === 'hrNewTo') return syncTo(); if (t.id === 'hrAs') { AS = t.value; DR[CASE] = null; CUR = null; MORE = false; return open(CASE); } });
  dlg.addEventListener('input', e => { if (e.target.id === 'hrReply') byLine(); });
  dlg.addEventListener('change', e => { if (e.target.id === 'hrFx') { OKD = e.target.checked ? document.getElementById('hrReply').value.trim() : ''; document.getElementById('hrRev').checked = !!OKD; } else if (/^hr(To|NewTo)$/.test(e.target.id)) setTimeout(byLine, 0); });
  dlg.addEventListener('close', () => { if (dlg.open) return; CASE = null; CUR = null; MORE = false; });   /* a case reopened at once keeps its state */
  /* any button anywhere with data-axroom opens a case conversation */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-axroom]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const id = b.dataset.axroom; if (dlg.open) dlg.close(); open(id); }, true);

  /* ---------- Ask HIO: roomier, and every case gets a conversation ---------- */
  function needsYou() {
    if (!M() || !A()) return [];
    const v = viewer(), vis = new Set(A().cases().map(c => c.id)), seen = new Set();
    return M().all().filter(m => m.case && vis.has(m.case) && openM(m) && !isNote(m) && (m.to === v || (m.from === v && ['late', 'delay'].includes(risk(m).k)))).sort((a, c) => (RK[risk(c).k] || 0) - (RK[risk(a).k] || 0) || String(a.due).localeCompare(String(c.due))).filter(m => !seen.has(m.case) && seen.add(m.case));
  }
  function homeHTML() {
    const L = needsYou(); if (!L.length) return '';
    return `<div class="hr-home"><h4>💬 Case conversations that need you (${L.length})</h4>${L.slice(0, 6).map(m => { const c = caseOf(m.case); return `<button type="button" class="hr-hrow" data-axroom="${m.case}">${av(m.from === 'stu' ? 'stu' : m.from, 1)}<span><b>${E(m.pname || '')} · ${E(m.ctype || (c && c.t) || '')}</b><small>${E(m.to === viewer() ? 'For you: ' : 'Your ask, no answer yet: ')}${E(shortS(m))}</small></span>${chip(risk(m))}</button>`; }).join('')}<p class="hr-note">One conversation per case: the summary, a suggested reply and the whole team’s thread, time-stamped.</p></div>`;
  }
  function decorate(root) {
    (root || document).querySelectorAll('#ax [data-axo^="case:"]').forEach(b => { const id = b.dataset.axo.slice(5); if (b.parentNode.querySelector(`[data-axroom="${id}"]`)) return; b.insertAdjacentHTML('beforebegin', `<button class="axbtn axroom" type="button" data-axroom="${E(id)}">💬 Talk about this case</button>`); });
    const r = document.getElementById('axr'); if (r && /What I can do/.test(r.textContent) && !r.querySelector('.hr-home')) r.insertAdjacentHTML('afterbegin', homeHTML());
  }
  function boot() {
    const ax = document.getElementById('ax'); if (!ax) return;
    const h = ax.querySelector('.axh'), x = document.getElementById('axx');
    if (h && x && !h.querySelector('.ax-tools')) { const FS = [15, 17, 19, 21]; let fs = Math.min(3, Math.max(0, LS.get('hio-axfs', 1))); const wide = LS.get('hio-axw', false);
      (h.querySelector('b') || x).insertAdjacentHTML('afterend', '<span class="ax-tools"><button type="button" data-axfs="-1" aria-label="Smaller text">A−</button><button type="button" data-axfs="1" aria-label="Larger text">A+</button><button type="button" data-axwide>Wider</button></span>');
      const apply = () => { ax.style.setProperty('--axfs', FS[fs] + 'px'); const sd = !!LS.get('hio-axs', false); ax.classList.toggle('pop', !sd); ax.classList.remove('hr-wide'); h.querySelector('[data-axwide]').textContent = sd ? 'Open large' : 'Move to the side'; };
      apply();
      h.addEventListener('click', e => { const b = e.target.closest('[data-axfs],[data-axwide]'); if (!b) return; if (b.dataset.axfs) { fs = Math.min(3, Math.max(0, fs + +b.dataset.axfs)); LS.set('hio-axfs', fs); } else LS.set('hio-axs', !LS.get('hio-axs', false)); apply(); });
    }
    const r = document.getElementById('axr'); if (r) new MutationObserver(() => decorate()).observe(r, {childList: true, subtree: false});
    decorate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.HIO_ROOM = {open, options, autoDraft, summaryRows, needsYou, homeHTML, viewer, setViewer: k => { AS = k; }, CASE: () => CASE};
})();
