/* The tools next to the playbook (theme/assets/mg-plus.js), run by tools/check.py: node tools/testing/test_plus.js
   Every audit answer leads to a real task, every prompt has its three steps, the rules only show where they apply,
   the draft checker finds the bad and leaves the good alone, and the sums are the sums. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const w = { console, document: {}, navigator: {}, Date, Math, JSON };
w.window = w;
const ctx = vm.createContext(w), dir = path.join(__dirname, '..', '..', 'theme', 'assets');
['mg.js', 'mg-steps.js', 'mg-plus.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx));
const M = w.MG, E = M.EXAMPLE, bad = [];
let n = 0;
const ok = (c, m) => { n++; if (!c) bad.push(m); };
const ids = (p) => M.build(p).prompts.map((x) => x.id);

// 1. the audit: every combination of answers
let combos = [{}];
M.AUDIT.forEach((q) => { combos = [].concat(...combos.map((c) => q.opts.map((o) => Object.assign({}, c, { [q.id]: o[0] })))); });
combos = combos.filter((c) => (c.reach === 'online') === (c.profile === 'skip'));
const seen = {};
combos.forEach((c) => {
  const r = M.audit(c), k = JSON.stringify(c), hit = r.find || r.fine;
  ok(hit && hit.title && hit.why && hit.rule, 'audit without an answer: ' + k);
  if (r.find) {
    seen[r.find.id || r.find.title] = 1;
    ok(r.find.steps && r.find.steps.length === 3, 'audit without steps: ' + k);
    M.TYPES.forEach((t) => {
      const p = Object.assign(M.blank(), M.auditProfile(c), { type: t[0] || t.id, name: 'X' }), have = ids(p);
      ok(have.includes(r.find.prompt), 'the audit points to "' + r.find.prompt + '", which a ' + p.type + ' plan does not have: ' + k);
    });
  } else seen.fine = 1;
});
ok(seen.fine, 'the audit can never say "you are fine"');

// 2. this week's one thing: steps for every prompt, and it moves on
M.PROMPTS.forEach((p) => {
  const s = M.ONE[p.id];
  ok(s && [].concat(s.do || s.steps || s[0] || []).length >= 1, 'no 30-minute version for ' + p.id);
});
const start = new Date().toISOString();
let done = {}, last = '';
for (let i = 0; i < 40; i++) {
  const o = M.oneThing(E, { done }, start, {});
  if (!o || !o.id) break;
  ok(o.id !== last && !done[o.id], 'the one thing repeats: ' + o.id);
  last = o.id; done = Object.assign({}, done, { [o.id]: '2020-01-01T00:00:00Z' });
}
ok(Object.keys(done).length === ids(E).length, 'the one thing stops after ' + Object.keys(done).length + ' of ' + ids(E).length + ' prompts');

// 3. rules only where they apply
const rules = (place, more) => M.rulesFor(Object.assign({}, E, { place }, more || {})).rules;
const all = rules('qc').map((r) => r.id);
rules('us').forEach((r) => ok(!/French|Québec|Canada/.test(JSON.stringify([r.where, r.title])), 'a Canadian rule for a US business: ' + r.id));
rules('ca').forEach((r) => ok(!/^Québec$/.test(r.where || ''), 'a Québec rule elsewhere in Canada: ' + r.id));
ok(all.length > rules('other').length, 'Québec has no rules of its own');
ok(M.RULES.every((r) => { const s = JSON.stringify(r); return /https:\/\//.test(s) || r.src; }), 'a rule without a source');

// 4. the draft checker
const find = (t, k, p) => M.checkDraft(t, k || 'post', p || E).findings.map((f) => f.id);
const good = 'Le pain au levain sort à 7 h. La miche coûte 9 $. Passez samedi avant midi, la miche aux graines part vite.';
ok(!find(good).some((x) => ['bribe', 'french', 'excl', 'filler', 'never'].includes(x)), 'a good French post is flagged: ' + find(good));
ok(find('Leave us a review and get 10% off.').includes('bribe'), 'a reward for a review is missed');
ok(!find('Thank you for the kind review. The cake was 48 dollars and it is ready on Friday.', 'reply').includes('bribe'), 'a thank-you is called a reward');
ok(find('The sourdough comes out of the oven at seven and a loaf is $9.').includes('french'), 'English only in Québec is missed');
ok(!find('The sourdough comes out of the oven at seven and a loaf is $9.', 'post', Object.assign({}, E, { place: 'us' })).includes('french'), 'French asked of a US business');
ok(M.checkDraft('   ', 'post', E).empty, 'blank text is checked');
ok(M.checkDraft('<img src=x onerror=alert(1)> [name]', 'post', E).findings.length > 0, 'markup breaks the checker');

// 5. the check-in: plain division, and no verdict too early
const month = (sp, ld) => ({ numbers: { calls: 10, enquiries: 10, customers: 10, gads_spend: sp, gads_leads: ld } });
const verdict = (s) => M.checkin(s, Object.assign({}, E, { price: '100', repeat: 'once' }), { margin: 50 }).rows.map((r) => r.verdict)[0];
ok(verdict({ '2026-09': month(100, 0) }) === 'wait', 'one month is judged');
ok(verdict({ '2026-09': month(100, 0), '2026-10': month(100, 0) }) === 'stop', 'two months with no enquiry is not a stop');
ok(verdict({ '2026-09': month(10, 5), '2026-10': month(10, 5) }) === 'keep', 'a cheap enquiry is not a keep');
ok(verdict({ '2026-09': month(100, 1), '2026-10': month(100, 1) }) === 'stop', 'an enquiry dearer than it is worth is not a stop');
const paid = Object.assign({}, E, { budget: '1000' }), rowOf = (s) => M.checkin(s, paid, { margin: 50 }).rows[0];
ok((rowOf({ '2026-09': month(100, 0), '2026-10': month(100, 0) }).next || {}).id === 'searchterms', 'a stop on Google Ads has no next step');
ok(rowOf({ '2026-09': month(100, 0) }).next === null, 'too early, and still a next step');
ok(M.checkin({}, E, {}).rows.length === 0, 'no months, but there are rows');

// 6. small things
M.TYPES.forEach((t) => ok(M.shots(Object.assign({}, E, { type: t[0] || t.id })).shots.length === 10, 'not ten photos for ' + (t[0] || t.id)));
ok(M.listing(E, { val: { name: 'Crumb & Co. Best Bakery' } }).fields[0].notes.length > 0, 'keywords in the name are missed');
ok(M.fillPack([{ id: 'x', text: '{name}|{nope}|{what}' }], Object.assign({}, E, { name: '{what}' }))[0].text.startsWith('{what}|{nope}|'), 'a placeholder typed by the owner is filled');
ok(!/[–—]/.test(JSON.stringify([M.RULES, M.SHOTS, M.ONE, M.PAIR, M.LISTING, M.AUDIT])), 'a long dash in the texts');

console.log(bad.length ? bad.slice(0, 20).join('\n') + '\n' + bad.length + ' PROBLEM(S)' : 'ALL OK (' + n + ' checks, ' + combos.length + ' audit answers)');
process.exit(bad.length ? 1 : 0);
