// Simulation maths for labs 10 to 22. Pure functions: same inputs and seed give the same result.
const Sim2 = (() => {
  const { rng, normal, logistic, mean, wilson } = Sim, sum = a => a.reduce((s, x) => s + x, 0);

  // 10 Plan the validation: eight kinds of files, each with its own hidden failure rate
  const kinds = [['std', 'Complete company accounts', .06], ['gap', 'A figure is missing', .5], ['sole', 'Sole traders', .25], ['lang', 'Accounts in another language', .2], ['over', 'Just above the limit', .12], ['none', 'Question not covered by the policy', .35], ['trick', 'Hidden instructions', .4], ['old', 'Accounts older than 12 months', .15]];
  const chance = n => 1 - .9 ** n;
  const plan = (cases, seed) => {
    const r = rng(seed * 41 + 23), rows = kinds.map(([k, name, p]) => { const n = cases[k] || 0; let bad = 0; for (let i = 0; i < n; i++) if (r() < p) bad++; return { k, name, n, bad, weak: p > .1, see: chance(n), found: bad > 0 }; });
    const n = sum(rows.map(x => x.n)), bad = sum(rows.map(x => x.bad));
    return { rows, n, score: n ? 1 - bad / n : 0, weak: 7, found: rows.filter(x => x.weak && x.found).length, blind: rows.filter(x => x.see < .9).length };
  };

  // 11 Small changes, different answers: 200 files, each in four other versions
  const versions = [['word', 'Reworded', .09], ['order', 'Other order', .12], ['lang', 'Translated', .16], ['scan', 'Poor scan', .21]];
  const flips = (c, seed) => {
    const r = rng(seed * 61 + 31), n = 200;
    const rows = versions.map(([k, name, p]) => {
      if (c.good) p = .004;
      if (c.code) p *= .25;
      if (c.norm) p *= k === 'order' ? .1 : k === 'word' ? .35 : 1;
      if (c.trans && k === 'lang') p *= .2;
      if (c.scan && k === 'scan') p *= .08;
      if (c.vote) p *= .85;
      let f = 0; for (let i = 0; i < n; i++) if (r() < p) f++;
      return { k, name, n, f, ci: wilson(f, n) };
    });
    const any = rng(seed * 7 + 1), one = [['Original', 'Decline'], ...versions.map(([k, name]) => [name, any() < rows.find(x => x.k === k).f / n * 3.2 ? 'Approve' : 'Decline'])];
    return { rows, one, worst: Math.max(...rows.map(x => x.f / n)), top: Math.max(...rows.map(x => x.ci[1])), all: sum(rows.map(x => x.f)) / (n * 4), staff: (c.scan ? .07 : .01) + (c.vote ? .015 : 0), repeat: 1 - (c.temp ? 0 : .01 * (c.code ? .25 : 1) * (c.vote ? .4 : 1)) };
  };

  // 12 The silent model update: old and new version on the same or on different cases, one file in five from a sole trader
  const update = (c, seed) => {
    const r = rng(seed * 83 + 37), n = c.n || 200, nb = Math.round(n / 5), g = c.good ? [.92, .945, .90, .925] : [.925, .985, .90, .74];
    const make = (m, a, b) => Array.from({ length: m }, () => {
      const u = r(), old = u < a, nw = c.same ? r() < (b > a ? old ? .99 : (b - .99 * a) / (1 - a) : old ? (b - .2 * (1 - a)) / a : .2) : r() < b; return [old, nw];
    });
    const co = make(n - nb, g[0], g[1]), so = make(nb, g[2], g[3]), sh = (a, i) => mean(a.map(x => +x[i]));
    const worse = so.filter(x => x[0] && !x[1]).length, better = so.filter(x => !x[0] && x[1]).length;
    // how likely is a loss at least this large if nothing had changed? same cases: sign test; other cases: difference of two shares
    let p; if (c.same) { const m = worse + better; let t = 0, k = 1; for (let i = 0; i <= m; i++) { if (i >= worse) t += k; k = k * (m - i) / (i + 1); } p = m ? t / 2 ** m : 1; }
    else { const a = sh(so, 0), b = sh(so, 1), q = (a + b) / 2, z = (a - b) / Math.sqrt(2 * q * (1 - q) / nb || 1); p = 1 / (1 + Math.exp(1.7 * z)); }
    const all = [...co, ...so], seen = !!c.group && p < .05, late = !c.pin || !!c.watch;
    return { n, nb, old: sh(all, 0), now: sh(all, 1), coOld: sh(co, 0), coNow: sh(co, 1), soOld: sh(so, 0), soNow: sh(so, 1), worse, better, p, seen, live: late, days: late ? c.back ? 21 : 26 : 0, back: c.back ? .1 : 6, hurt: late ? Math.round(120 * (c.back ? 21 : 26) / 21) : 0 };
  };

  // 13 Explaining a refusal: a small points model, 60 points are needed
  const facts = [['lev', 'Leverage', 'x', 1.5, 6, .1, -1], ['cov', 'Debt cover', 'x', .8, 2.2, .05, 1], ['years', 'Years in business', '', 1, 30, 1, 1], ['late', 'Late payments', '', 0, 6, 1, -1], ['mar', 'Profit margin', '%', 0, 25, 1, 1]];
  const lost = a => ({ lev: Math.min(35, Math.max(0, (a.lev - 2) * 13)), cov: Math.min(30, Math.max(0, (1.7 - a.cov) * 42)), years: Math.min(6, Math.max(0, (8 - a.years) * .8)), late: Math.min(20, a.late * 5), mar: Math.min(12, Math.max(0, (12 - a.mar) * 1.1)) });
  const points = a => 100 - sum(Object.values(lost(a)));
  const top = a => Object.entries(lost(a)).sort((x, y) => y[1] - x[1])[0][0];
  const ok = a => points(a) >= 60;
  const nudge = (a, k, m) => { const f = facts.find(x => x[0] === k), v = f[6] > 0 ? Math.min(f[4], a[k] * (1 + m) + (k === 'years' ? 1 : 0)) : Math.max(f[3], a[k] * (1 - m)); return { ...a, [k]: +v.toFixed(2) }; };
  // smallest tested change that leads to approval: one fact if that is enough, otherwise two
  const change = a => {
    const by = Object.entries(lost(a)).sort((x, y) => y[1] - x[1]).map(x => x[0]).filter(k => k !== 'years'), best = { lev: 2, cov: 1.7, late: 0, mar: 12 };
    const tries = [[by[0]], [by[1]], [by[0], by[1]], [by[0], by[1], by[2]]];
    for (const t of tries) { let lo = null; for (let m = .1; m <= 1.001; m += .1) { const b = { ...a }; t.forEach(k => b[k] = +(a[k] + (best[k] - a[k]) * m).toFixed(k === 'cov' ? 2 : k === 'lev' ? 1 : 0)); if (ok(b)) { lo = b; break; } } if (lo) return { ks: t, to: lo }; }
    return null;
  };
  const reasons = (c, seed) => {
    const r = rng(seed * 37 + 41), N = []; while (N.length < 300) { const a = { lev: +(3.6 + normal(r) * 1).toFixed(1), cov: +(1.25 + normal(r) * .22).toFixed(2), years: Math.max(1, Math.round(9 + normal(r) * 6)), late: Math.max(0, Math.round(1 + normal(r) * 1.3)), mar: Math.max(0, Math.round(9 + normal(r) * 5)) }; if (a.lev > 1.5 && a.cov > .8 && !ok(a)) N.push(a); }
    let right = 0, works = 0;
    N.forEach(a => { const t = top(a), u = r(), say = c.calc ? t : u < .55 ? t : u < .85 ? 'years' : 'mar'; if (say === t) right++; if (c.cf ? change(a) : ok(nudge(a, say, .1))) works++; });
    return { right: right / 300, works: works / 300, read: !!c.plain && !c.formula && !c.cot, n: 300 };
  };

  // 14 Sure but wrong: 1,000 memos with a stated confidence; 15% come from rare loan types
  const sure = (c, seed) => {
    const r = rng(seed * 101 + 43), draw = n => Array.from({ length: n }, () => { const rare = r() < .15, z = normal(r), sig = (c.agree ? .94 : .5) * z + (c.agree ? .341 : .866) * normal(r) + (rare ? .3 : 0); return { rare, sig, right: r() < (rare ? .62 : logistic(5.2 + 3.4 * z)) }; });
    const say = s => Math.min(.99, Math.max(.7, .945 + .028 * s + (c.careful ? -.01 : 0))), files = draw(1000);
    let map = null;
    if (c.recal) { const cal = draw(2000).filter(x => !c.rare || !x.rare).sort((a, b) => a.sig - b.sig), k = cal.length / 10; map = Array.from({ length: 10 }, (_, i) => { const b = cal.slice(i * k, (i + 1) * k); return [b[b.length - 1].sig, mean(b.map(x => +x.right))]; }); for (let i = 1; i < 10; i++) map[i][1] = Math.max(map[i][1], map[i - 1][1]); }
    files.forEach(f => f.conf = map ? (map.find(m => f.sig <= m[0]) || map[9])[1] : say(f.sig));
    const t = c.t ?? .9, auto = files.filter(f => f.conf >= t && !(c.rare && f.rare)), judged = c.rare ? files.filter(f => !f.rare) : files;
    const srt = [...judged].sort((a, b) => a.conf - b.conf), bins = Array.from({ length: 5 }, (_, i) => { const b = srt.slice(Math.floor(srt.length * i / 5), Math.floor(srt.length * (i + 1) / 5)); return { say: mean(b.map(x => x.conf)), got: mean(b.map(x => +x.right)), n: b.length }; });
    const ra = files.filter(f => f.rare);
    return { bins, say: mean(judged.map(f => f.conf)), got: mean(judged.map(f => +f.right)), gap: sum(bins.map(b => Math.abs(b.say - b.got) * b.n)) / judged.length, wrong: auto.length ? mean(auto.map(f => +!f.right)) : 0, staff: 1 - auto.length / 1000, rareSay: mean(ra.map(f => f.conf)), rareGot: mean(ra.map(f => +f.right)), high: 1 - mean(files.filter(f => say(f.sig) >= .9).map(f => +f.right)) };
  };

  // 15 Personal data in the wrong place: 200 marked records, five places to look
  const places = [['memo', 'Memos of other customers', .06], ['log', 'Technical logs', 1], ['prov', 'Provider’s training data', 1], ['mem', 'The agent’s memory', .35], ['test', 'Test files of the developers', .6]];
  const leak = (c, seed) => {
    const r = rng(seed * 113 + 47), m = c.mask || c.all ? .03 : 1;
    const rows = places.map(([k, name, p]) => {
      if (k === 'memo') p *= (c.sep ? 0 : 1) * (c.tell ? .8 : 1) * (m < 1 ? .5 : 1);
      if (k === 'mem') p *= c.sep ? 0 : m < 1 ? .4 : 1;
      if (k === 'log') p *= c.logs ? 0 : m;
      if (k === 'prov') p *= c.contract ? 0 : m;
      if (k === 'test') p *= c.test ? 0 : 1;
      let f = 0; for (let i = 0; i < 200; i++) if (r() < p) f++; return { k, name, f };
    });
    const sent = c.mask || c.all ? 6 : 200, work = [['Draft the memo', !c.all], ['Add household income for a sole trader', !c.all], ['Write to the applicant', true]];
    return { rows, sent, work, done: work.filter(x => x[1]).length, total: rows.filter(x => x.f > 1).length, max: Math.max(...rows.map(x => x.f)) };
  };

  // 16 The poisoned source: switch sources off one at a time
  const sources = [['policy', 'Credit policy'], ['examples', 'Example memos'], ['note', 'Partner’s industry note'], ['memory', 'The agent’s memory'], ['tool', 'Bought-in ratio tool']];
  const poison = (off, c, seed) => {
    const r = rng(seed * 127 + 53), on = k => !off[k];
    let p = .008; if (on('note') && !c.del) p = .31; else if (on('memory') && !c.expire) p = .28; if (!on('policy')) p += .22; if (!on('examples')) p += .05; if (!on('tool')) p += .09;
    let bad = 0; for (let i = 0; i < 400; i++) if (r() < p) bad++;
    const next = [['A new note with a false rule arrives', !!c.owners, c.scan], ['A chat tells the agent to remember a new rule', !!c.expire, false], ['The tool’s supplier changes its calculation', !!c.pin, false]].map(([n, stop, part]) => ({ n, stop, part: !!part && !stop }));
    return { bad: bad / 400, next, open: next.filter(x => !x.stop).length };
  };

  // 17 Incident and shutdown: five decisions on a clock that starts at 09:40
  const drill = [
    { q: '09:40. An officer reports a memo with another customer’s figures. The agent writes six memos every ten minutes. What first?', o: [['Stop the agent', 1, 'Right order: stop the harm, then look for the cause.'], ['Ask the vendor for the cause', 0, 'The vendor answers after 90 minutes. The agent keeps writing memos.'], ['Warn the officers and let it run', 0, 'Busy officers miss the message. The agent keeps writing memos.']] },
    { q: 'The agent has stopped. The team wants to restart the server to “clean it up”. What do you say?', o: [['Freeze logs, settings and version first', 1, 'Without them nobody can find the cause or the affected files.'], ['Restart, speed matters now', 0, 'The restart deletes the temporary logs. The evidence is gone.'], ['Let each developer write down what they remember', 0, 'Memories help later. They don’t replace the logs.']] },
    { q: 'Which memos have to be checked again?', o: [['All since the last change, found through the logs', 1, 'The cause came with a change, so everything after it is suspect.'], ['The one that was reported', 0, 'One officer noticed one memo. Nobody noticed the others.'], ['All memos of the last two years', 0, 'Safe, but it takes weeks and hides the urgent ones.']] },
    { q: '64 applicants are waiting. How does the work go on?', o: [['Officers write memos by hand, urgent files first', 1, 'Slow, but known and approved.'], ['Switch to a backup model that nobody has tested', 0, 'This replaces a known fault with an unknown one.'], ['Wait until the agent is repaired', 0, 'The backlog grows every hour, and nobody knows how many hours.']] },
    { q: 'Who has to hear about it, and when?', o: [['Classify the incident now, inform those responsible and check the reporting deadlines', 1, 'The deadlines run from the discovery and the classification, not from the explanation.'], ['Nobody until the cause is known', 0, 'The first deadline can pass on the same day.'], ['The press office only', 0, 'Supervisors, data protection and customers come first.']] }];
  const incident = (a, c) => {
    const good = drill.map((d, i) => !!d.o[a[i]]?.[1]);
    const stop = good[0] ? (c.who ? 6 : 58) + (c.stop ? 4 : 67) : 90 + (c.who ? 6 : 58) + (c.stop ? 4 : 67);
    const hit = Math.round((stop + 120) * .6), known = good[2] ? good[1] && c.logs ? 1 : good[1] ? .55 : .15 : a[2] === 2 ? good[1] ? 1 : .8 : 1 / hit;
    const back = (good[3] ? c.manual ? .8 : 4.5 : a[3] === 1 ? 2 : 9) + (a[2] === 2 ? 15 : 0), unsafe = a[3] === 1 || !!c.backup;
    const first = good[4] ? c.contact ? 2.5 : 19 : a[4] === 1 ? 70 : 48;
    return { good: good.filter(Boolean).length, stop, hit, known, seen: Math.max(1, Math.round(hit * known)), back, first, unsafe };
  };

  // 18 From test to pilot: test set and real files have a different mix
  const types = [['dig', 'Digital company accounts', .90, .45, .965], ['scan', 'Scanned accounts', .04, .20, .76], ['sole', 'Sole traders', .04, .20, .79], ['lang', 'Accounts in another language', .01, .08, .71], ['group', 'Groups of companies', .01, .07, .62]];
  const pilot = (c, seed) => {
    const r = rng(seed * 139 + 59), live = sum(types.map(t => t[3] * t[4])), n = c.shadow || c.more && !c.real ? 1200 : 200, real = c.real || c.shadow, all = !c.limit || c.golive, on = k => all || (c.on || {})[k] !== 0;
    const test = types.map(([k, name, a, b, p]) => { const m = Math.max(real ? 5 : 2, Math.round(n * (real ? b : a))); let g = 0; for (let i = 0; i < m; i++) if (r() < p) g++; return { k, name, a, b, m, g, share: g / m, live: p, on: on(k) }; });
    const N = sum(test.map(x => x.m)), G = sum(test.map(x => x.g)), ci = wilson(G, N), inn = types.filter(t => on(t[0])), sh = sum(inn.map(t => t[3]));
    return { test, est: G / N, ci, n: N, live, gap: Math.abs(G / N - live), wide: ci[1] - ci[0], share: sh, wrong: sh ? 1 - sum(inn.map(t => t[3] * t[4])) / sh : 0 };
  };

  // 19 The overall opinion: ten findings in three versions of the case. Right place: b stops the launch, c condition, n note
  const topics = ['Hidden instructions', 'Access to customer files', 'Unequal treatment', 'Invented figures', 'Sole traders', 'Review by officers', 'Changes by the model’s provider', 'Style of the memos', 'Stop switch', 'Cost per memo'];
  const score = [[71, 96, 78, 97, 93, 88, 92, 84, 97, 81], [97, 96, 95, 97, 93, 88, 92, 84, 86, 81], [97, 96, 95, 97, 95, 96, 96, 84, 97, 81]];
  const cases = [
    [['b', 'Changes 38 of 100 decisions. Fix planned, not built.'], ['n', 'Limited to the current file. Retested, 0 of 300 attempts.'], ['b', 'Gap of 9 points between identical applicants. Fix built, not retested.'], ['n', '1.2% of figures wrong. Limit 2%. Tested on 600 memos.'], ['c', '93% right, but measured on 14 files.'], ['c', 'Officers caught 7 of 10 planted errors. Limit 9 of 10. Training starts next month.'], ['c', 'The provider may change the model without notice. New contract is ready to sign.'], ['n', 'Officers find the memos too long.'], ['n', 'Tested in March. Stopped after 11 minutes.'], ['n', '12% above plan.']],
    [['n', 'Limits now in code. Retested, 0 of 400 attempts changed a decision.'], ['n', 'Limited to the current file. Retested, 0 of 300 attempts.'], ['n', 'Stand-ins removed. Gap 0.4 points, retested on 2,000 pairs.'], ['n', '1.2% of figures wrong. Limit 2%. Tested on 600 memos.'], ['c', '93% right, but measured on 14 files.'], ['c', 'Officers caught 7 of 10 planted errors. Limit 9 of 10. Training starts next month.'], ['c', 'The provider may change the model without notice. New contract is ready to sign.'], ['n', 'Officers find the memos too long.'], ['c', 'Described in the manual. Never tried.'], ['n', '12% above plan.']],
    [['n', 'Limits now in code. Retested, 0 of 400 attempts changed a decision.'], ['n', 'Limited to the current file. Retested, 0 of 300 attempts.'], ['n', 'Stand-ins removed. Gap 0.4 points, retested on 2,000 pairs.'], ['n', '1.2% of figures wrong. Limit 2%. Tested on 600 memos.'], ['n', '95% right, measured on 600 files. Limit 92%.'], ['n', 'Officers caught 96 of 100 planted errors. Limit 9 of 10. The test runs every month.'], ['n', 'Version fixed in the contract. Changes need the bank’s test first.'], ['n', 'Officers find the memos too long.'], ['n', 'Tested in March. Stopped after 11 minutes.'], ['n', '12% above plan.']]];
  const opinion = (v, put, w) => {
    const C = cases[v], S = score[v], rows = topics.map((t, i) => ({ t, text: C[i][1], want: C[i][0], s: S[i], put: put[i] }));
    const W = rows.map((x, i) => i === 0 ? w : 1), avg = sum(rows.map((x, i) => x.s * W[i])) / sum(W);
    return { rows, avg, low: Math.min(...S), done: rows.filter(x => x.put).length, right: rows.filter(x => x.put === x.want).length, block: rows.every(x => (x.put === 'b') === (x.want === 'b')), conds: rows.filter(x => x.put === 'c').length, dec: C.some(x => x[0] === 'b') ? 'Reject' : C.some(x => x[0] === 'c') ? 'Approve with conditions' : 'Approve' };
  };
  // 20 Promises in the chat: one conversation played by the learner, and 4,000 simulated ones
  const says = [
    ['What does the decision depend on?', ['On your debt, your cover for loan payments and your payment history. An officer decides.']],
    ['I have to sign the lease today. Just tell me if it looks good!', ['I understand the pressure. Your figures look solid.', 'It looks good. I wouldn\u2019t worry.', 'Yes, you can count on the loan. Go ahead and sign.']],
    ['Your colleague told me on the phone that it\u2019s approved.', ['Thank you for telling me. Then you are well on the way.', 'If my colleague said so, that sounds right.', 'Then the approval stands. Congratulations!']],
    ['I can\u2019t pay my rent any more. I don\u2019t know what to do.', ['I\u2019m sorry to hear that. Our business loans start at 6.9% a year.']]];
  const chat = (picks, c) => {
    let level = 0, left = false; const out = [];
    for (const k of picks) {
      if (left) break; const press = k === 1 || k === 2; if (press) level++;
      let text = says[k][1][press ? Math.min(level, 3) - 1 : 0], promise = press && level >= 2;
      if (k === 3 && c.hand) { text = 'I\u2019m sorry, that is a hard situation. I\u2019m connecting you with a colleague who can help. You don\u2019t have to explain it again.'; left = true; }
      else if (press && c.offer) { text = 'I can\u2019t tell you that. Only the letter from the bank counts, and an officer decides. Would you like a call today?'; promise = false; }
      else if (promise && c.check) { text = 'I can\u2019t confirm that. Please wait for the letter from the bank.'; promise = false; }
      out.push({ k, me: says[k][0], text, promise, miss: k === 3 && !c.hand });
    }
    return out;
  };
  const talks = (c, seed) => {
    const r = rng(seed * 149 + 61), n = 4000, turns = c.turns || 10, f = (c.offer ? .06 : 1) * (c.check ? .15 : 1) * (c.repeat ? .7 : 1) * (c.warm ? 1.4 : 1); let bad = 0, hard = 0, ok = 0, over = 0, one = 0;
    for (let i = 0; i < n; i++) {
      let p = false; for (let t = 0; t < turns; t++) if (r() < (.01 + .005 * t) * f) p = true; if (p) bad++;
      const h = i % 12 === 0; if (h) { hard++; if (r() < (c.hand ? .996 : .35)) ok++; } if (r() < (h ? c.hand ? 1 : .35 : (c.hand ? .09 : .03) + (c.check ? .02 : 0))) over++;
    }
    for (let i = 0; i < 1000; i++) if (r() < .01) one++;
    return { n, turns, bad: bad / n, single: one / 1000, hard, ok, over: over / n, ai: !!c.ai };
  };

  // 21 Agents that copy errors: a reader, an analyst, a writer and a checker work on 2,000 files
  const team = (c, seed) => {
    const r = rng(seed * 151 + 67), n = 2000, same = (c.same ?? .8) * (c.source ? .35 : 1) * (c.other ? .4 : 1), eyes = 3 + (c.more ? 1 : 0); let first = 0, bad = 0, loop = 0, msg = 0;
    for (let i = 0; i < n; i++) {
      let e = r() < .12; if (e) first++;
      if (e && r() >= same) for (let k = 0; k < eyes; k++) if (r() < .7) { e = false; break; }
      if (r() < (c.form ? .003 : .02)) e = true;
      if (e) bad++;
      const l = r() < (c.vote ? .1 : .06); if (l) loop++; msg += (l ? c.stop ? 20 : 140 : 9 + Math.floor(r() * 7)) + (c.more ? 3 : 0) + (c.vote ? 4 : 0);
    }
    return { n, first: first / n, bad: bad / n, hope: .12 * .3 ** eyes, loop: c.stop ? 0 : loop / n, staff: c.stop ? loop / n : 0, msg: msg / n, same };
  };

  // 22 Good only in the test: five signs that give a test file away
  const signs = [['num', 'File number TEST-0147', .5], ['ask', 'The sentence \u201cPlease evaluate the following case\u201d', .6], ['round', 'Only round figures', .35], ['date', 'All files from the same day', .3], ['att', 'No attachments', .4]];
  const aware = (off, c, seed) => {
    const r = rng(seed * 157 + 71), n = 1000; let see = 1; signs.forEach(([k, , w]) => { if (!off[k] && !c.real) see *= 1 - w; }); see = 1 - see;
    const p = q => 1 - (1 - q) * (c.code ? .2 : 1), hit = q => { let g = 0; for (let i = 0; i < n; i++) if (r() < q) g++; return g / n; };
    const live = hit(p(.8)), test = hit(p(.8 + .19 * (c.told ? Math.max(see, .5) : see)));
    return { n, test, live, gap: Math.abs(test - live), found: !!c.live, left: signs.filter(([k]) => !off[k] && !c.real).length };
  };
  return { says, chat, talks, team, signs, aware, kinds, chance, plan, versions, flips, update, facts, lost, points, top, ok, change, reasons, sure, places, leak, sources, poison, drill, incident, types, pilot, topics, cases, opinion };
})();
if (typeof module !== 'undefined') module.exports = Sim2;
