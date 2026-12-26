/* For screenshots of member pages: a guest plan with ticks, numbers and worksheets in this browser, then a fresh account
   (a new address every run, so two runs can go at once). The Desk moves all of it into the account. Resolves to
   window.SEED: the addresses of that plan's pages. */
(async function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function until(fn, what, ms) {
    const end = Date.now() + (ms || 30000);
    while (Date.now() < end) { try { const v = fn(); if (v) return v; } catch (e) {} await sleep(150); }
    throw new Error('timed out waiting for: ' + what);
  }
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  function type(input, value) {
    input.focus(); input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  try {
    await until(() => window.MG && window.MG.EXAMPLE, 'the engine');
    const put = (k, v) => localStorage.setItem('marguru.' + k, JSON.stringify(v)), p = Object.assign(MG.blank(), MG.EXAMPLE, { place: 'qc' });
    const ago = (d) => new Date(Date.now() - d * 864e5).toISOString(), mon = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
    put('guestPlan', { profile: p, progress: { done: { brief: ago(20), customer: ago(19), offer: ago(12), gbp: ago(11) }, star: ['reviews'], notes: { offer: 'Kept: bread that is still warm at 7.' } }, created: ago(21), updated: ago(1) });
    put('sheets.local', { shots: { done: ['food-0', 'food-3', 'food-6'] }, listing: { val: { name: 'Crumb & Co. Best Bakery Verdun' }, done: { hours: true, phone: true, special: true } }, money: { margin: 60 },
      neighbours: { names: ['Café Un', 'Boulangerie Deux', 'Market Three'], us: { price: 'y', reply: 'n', recent: 'y' }, them: [{ price: 'n', reply: 'n' }, { price: 'n', reply: 'n', recent: 'y' }, { reply: 'y' }] } });
    const sc = {}; [[3, 21, 64, 240, 9, 0], [2, 26, 77, 280, 14, 0], [1, 31, 85, 300, 13, 0]].forEach((r) => { sc[mon(r[0])] = { numbers: { calls: r[1], enquiries: 10, customers: r[2], sales: r[2] * 150, spend: r[3], social_spend: r[3], social_leads: r[4], print_spend: 60, print_leads: r[5] }, note: 'Replied to every review' }; });
    put('scores.local', sc);
    if (location.hash !== '#auth/signup') window.UI_READY = false;
    location.hash = '#auth/signup';
    await until(() => window.UI_READY && $$('.au-card input').length >= 3, 'sign-up');
    const inputs = $$('.au-card input[type=text], .au-card input[type=email], .au-card input[type=password]');
    type(inputs[0], 'Sam Rivera'); type(inputs[1], 'shots' + Date.now() + '@example.com'); type(inputs[2], 'Hb-' + Math.random().toString(36).slice(2) + '-Kq7');
    const tick = $('.au-card input[type=checkbox]'); if (tick && !tick.checked) tick.click();
    $$('.anvil-role-btn-block button').find((b) => /Create account/.test(b.textContent)).click();
    await until(() => location.hash.length > 1 && !/^#auth/.test(location.hash) && window.UI_READY, 'the first page after sign-up', 60000);
    const card = await until(() => $('.dk-plan') && $('.dk-plan').getAttribute('href'), 'the guest plan in the account', 40000), id = card.split('/')[1];
    window.SEED = { home: '#home', plan: card, build: '#build/' + id, numbers: '#numbers/' + id };
    ['tools', 'check', 'shots', 'rules', 'listing', 'neighbours'].forEach((k) => { window.SEED[k] = '#' + k + '/' + id; });
    window.SEED.pack = '#pack/restaurant/' + id;
    return window.SEED;
  } catch (e) {
    return { error: String(e && e.message || e) };
  }
})();
