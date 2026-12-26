/* mg-plus.js: the working tools around the playbook (New Dawn, 2026-12-26). Loaded after mg.js and mg-steps.js.
   Pure functions, no AI service, nothing sent anywhere; Python reaches them through MG.json.plus (client_code/mg.py `tool`).
     MG.oneThing   this week's one 30-minute task, from the 12-week plan
     MG.audit      six questions, one finding, by the rules written next to each case
     MG.checkDraft patterns in a pasted text (vague claims, missing price, your never-words, rules). Patterns, not truth.
     MG.shots      ten phone photos by type of business
     MG.rulesFor   which rules apply, by place and by business (RULES: every one has a primary source opened on CHECKED)
     MG.listing    the Google Business Profile, field by field
     MG.gap        the neighbour worksheet: one gap out of what the owner filled in
     MG.checkin    the monthly numbers: what to stop, by stated arithmetic
     MG.strength   how much of the brief is still a [bracket]
   Facts: only what a primary source says. Change one = open the source again, change CHECKED and guide_data.py SOURCES. */
(function () {
  'use strict';
  var MG = window.MG;
  MG.CHECKED = '26 December 2026';

  function has(re, s) { return re.test(String(s || '')); }
  function words(s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length; }
  function money(n) { var r = Math.round(n * 100) / 100; return '$' + r.toLocaleString('en-US', { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }

  /* ---------------------------------------------------------------- where the business is, for the rules */
  MG.placeOf = function (p) {
    p = p || {};
    if (p.place) return { id: p.place, guessed: false };
    var w = String(p.where || '').toLowerCase();
    if (has(/qu[eé]bec|montr[eé]al|\blaval\b|gatineau|longueuil|sherbrooke|trois-rivi|\bl[eé]vis\b|saguenay|brossard|\bverdun\b|terrebonne/, w)) return { id: 'qc', guessed: true };
    if (has(/canada|ontario|toronto|ottawa|vancouver|calgary|edmonton|winnipeg|halifax|british columbia|alberta|manitoba|saskatchewan|nova scotia|new brunswick/, w)) return { id: 'ca', guessed: true };
    if (has(/\busa\b|\bu\.s\b|united states|new york|california|texas|florida|chicago|boston|seattle/, w)) return { id: 'us', guessed: true };
    return { id: '', guessed: true };
  };

  /* ---------------------------------------------------------------- 1. This week's one thing */
  function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
  function day(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* week = {first: prompt id (from the audit), skip: {id: Monday it was set aside}} */
  MG.oneThing = function (profile, progress, start, week, nowIso) {
    var now = nowIso ? new Date(nowIso) : new Date(), mon = monday(now), monIso = day(mon);
    var b = MG.build(profile), done = (progress && progress.done) || {}, skip = (week && week.skip) || {}, first = week && week.first;
    var wk = MG.weeks(profile, progress, start, nowIso), here = wk.weeks[wk.current].items;
    var by = {}; b.prompts.forEach(function (p) { by[p.id] = p; });
    var open = function (id) { return by[id] && !done[id] && skip[id] !== monIso; };
    var doneNow = b.prompts.filter(function (p) { var t = Date.parse(done[p.id] || ''); return done[p.id] && !isNaN(t) && t >= mon.getTime(); });
    var id = '', why = '';
    if (first && open(first)) { id = first; why = 'You put this one first.'; }
    if (!id) here.some(function (t) { if (!t.done && open(t.id)) { id = t.id; return true; } return false; });
    if (id && !why) why = 'It comes first among this week\'s tasks: an agency would do it before the others.';
    if (!id) b.first.some(function (p) { if (open(p.id)) { id = p.id; return true; } return false; });
    if (id && !why) why = 'This week\'s list is finished or set aside, so this is the next one in order.';
    var next = null;
    b.first.some(function (p) { if (p.id !== id && open(p.id)) { next = { id: p.id, title: p.title }; return true; } return false; });
    var p = by[id], one = MG.ONE[id] || { do: [], done: '' };
    return {
      state: doneNow.length ? 'done' : id ? 'todo' : b.prompts.every(function (q) { return done[q.id]; }) ? 'all' : 'skipped',
      did: doneNow.length ? doneNow[doneNow.length - 1].title : '', monday: monIso,
      id: id, title: p ? p.title : '', stage: p ? p.stage : '', n: p ? p.n : 0, time: p ? p.time : '', text: p ? p.text : '', why: why,
      steps: one.do, finish: one.done, next: next,
      stages: b.stages.map(function (s) {
        var d = s.prompts.filter(function (q) { return done[q.id]; }).length;
        return { id: s.id, n: s.n, title: s.title, done: d, total: s.prompts.length };
      })
    };
  };

  /* ---------------------------------------------------------------- 9. The five-minute audit */
  MG.AUDIT = [
    { id: 'reach', q: 'How do customers get what you sell?', opts: [['visit', 'They come to us'], ['goto', 'We go to them'], ['online', 'Online only']] },
    { id: 'profile', q: 'Search your business name on Google. What do you see?', opts: [['full', 'Our profile, with the right hours and new photos'], ['thin', 'A profile, but it\'s old or half empty'], ['none', 'Nothing we control'], ['skip', 'Not for us, we only sell online']] },
    { id: 'reviews', q: 'How old is your newest customer review?', opts: [['new', 'Less than a month'], ['old', 'More than a month'], ['none', 'We have none'], ['unsure', 'I don\'t know']] },
    { id: 'page', q: 'Can a stranger find a price and a way to buy or book on your page in five seconds?', opts: [['yes', 'Yes, both'], ['no', 'No, or only one of them'], ['nosite', 'We have no page']] },
    { id: 'ads', q: 'Do you pay for ads right now?', opts: [['no', 'No'], ['known', 'Yes, and I know what a customer costs us'], ['unknown', 'Yes, but I don\'t know what comes back']] },
    { id: 'past', q: 'When did past customers last hear from you?', opts: [['month', 'In the last month'], ['longer', 'Longer ago'], ['never', 'We never write to them']] }
  ];
  /* The order is the rule: first money that leaks, then being found, then being understood, then trust, then coming back. */
  var FIND = [
    { id: 'ads', prompt: 'tracking', stage: 'measure', when: function (a) { return a.ads === 'unknown'; }, title: 'You\'re paying for ads without seeing what comes back',
      why: 'Every other fix can wait a week. This one costs money each day. Before you change the ads, find out which customers they bring.', rule: 'You said you pay for ads and don\'t know the result.' },
    { id: 'gbp', prompt: 'gbp', stage: 'maps', when: function (a) { return a.reach !== 'online' && a.profile === 'none'; }, title: 'People who look for you nearby can\'t see a profile you control',
      why: 'A Google Business Profile is free, and it is what people see on Google Maps with your hours and phone number. Claim it before you spend on anything else.', rule: 'You serve people locally and have no profile you control.' },
    { id: 'page', prompt: 'homepage', stage: 'site', when: function (a) { return a.page === 'nosite' && a.reach === 'online'; }, title: 'You sell online but have no page to send people to',
      why: 'One simple page with what you sell, a price and a button is enough to start. Everything else you do needs somewhere to point.', rule: 'You sell online and said you have no page.' },
    { id: 'thin', prompt: 'gbp', stage: 'maps', when: function (a) { return a.reach !== 'online' && a.profile === 'thin'; }, title: 'Your Google profile is out of date',
      why: 'Google says businesses with complete and accurate information are more likely to show up in local results. Wrong hours also send people to a closed door.', rule: 'You serve people locally and called your profile old or half empty.' },
    { id: 'price', prompt: 'homepage', stage: 'site', when: function (a) { return a.page === 'no'; }, title: 'Your page makes people work to buy',
      why: 'If a stranger can\'t find a price and the next step, some leave and you never hear about it. This is a change of a few words, not a new website.', rule: 'You said a price or a way to buy is hard to find.' },
    { id: 'nopage', prompt: 'homepage', stage: 'site', when: function (a) { return a.page === 'nosite'; }, title: 'You have no page of your own',
      why: 'Your profile can carry you for a while, but it can\'t explain what you do or show your prices the way you want. One page will do.', rule: 'You said you have no page.' },
    { id: 'reviews', prompt: 'reviews', stage: 'maps', when: function (a) { return a.reviews === 'old' || a.reviews === 'none' || a.reviews === 'unsure'; }, title: 'Your reviews need a weekly habit',
      why: 'Google counts reviews as part of how well known a business is, and an old one says little about today. The fix is a habit: ask every customer, not only the happy ones.',
      online: 'A buyer who can\'t visit you has only your page and what others say, and an old review says little about today. The fix is a habit: ask every customer, not only the happy ones.', rule: 'Your newest review is over a month old, missing, or you don\'t know.' },
    { id: 'past', prompt: 'winback', stage: 'content', when: function (a) { return a.past === 'never' || a.past === 'longer'; }, title: 'Past customers have stopped hearing from you',
      why: 'They already know you. One short message to the people who agreed to hear from you is this week\'s cheapest job.', rule: 'Past customers last heard from you more than a month ago, or never.' }
  ];
  MG.audit = function (a) {
    a = a || {};
    var answered = MG.AUDIT.filter(function (q) { return a[q.id]; }).length, full = answered === MG.AUDIT.length;
    var hits = FIND.filter(function (f) { return f.when(a); }), f = hits[0] || null;
    var ok = [];
    if (a.reach !== 'online' && a.profile === 'full') ok.push('Your Google profile is up to date. Leave it alone this month.');
    if (a.reviews === 'new') ok.push('Reviews are coming in. Keep asking everyone.');
    if (a.page === 'yes') ok.push('People can see a price and a next step. You don\'t need a new website.');
    if (a.ads === 'known') ok.push('You know what a customer costs. Most of the ad advice you\'ll be sold starts there.');
    if (a.ads === 'no') ok.push('No ads is fine. There is free work to do before you pay for clicks.');
    if (a.past === 'month') ok.push('Past customers hear from you. Good.');
    var out = { answered: answered, full: full, ok: ok, others: Math.max(0, hits.length - 1) };
    if (f) {
      var pid = f.prompt === 'homepage' && a.page === 'nosite' ? 'onepage' : f.prompt, p = MG.prompt(pid), one = MG.ONE[pid];
      out.find = { id: f.id, title: f.title, why: (a.reach === 'online' && f.online) || f.why, rule: f.rule, prompt: pid, promptTitle: p.title, stage: f.stage, steps: one.do, finish: one.done };
    } else if (full) {
      out.fine = { title: 'You\'re fine here', why: 'None of the six answers shows a problem worth fixing first. Don\'t let anyone sell you an urgent rescue. Keep doing what you do, and look at your numbers once a month.', rule: 'No rule matched your six answers.', stage: 'measure', prompt: 'report' };
    }
    return out;
  };
  /* What the audit already knows, as the start of a business profile (#build) */
  MG.auditProfile = function (a) {
    a = a || {};
    var h = {};
    if (a.page && a.page !== 'nosite') h.site = true;
    if (a.profile === 'full' || a.profile === 'thin') h.gbp = true;
    var p = { reach: a.reach || 'visit', has: h };
    if (a.ads) p.budget = a.ads === 'no' ? '0' : '300';
    return p;
  };

  /* ---------------------------------------------------------------- 6. Rules reminder. Every source was opened on MG.CHECKED. */
  var S = {
    fake: ['Google Maps contribution policy: Fake engagement', 'https://support.google.com/contributionpolicy/answer/7400114'],
    guide: ['Google: Guidelines for representing your business', 'https://support.google.com/business/answer/3038177'],
    yelp: ['Yelp Support Center: Don\'t ask for reviews', 'https://www.yelp-support.com/article/Don-t-Ask-for-Reviews?l=en_US'],
    digest: ['Competition Bureau: Deceptive Marketing Practices Digest, volume 1', 'https://competition-bureau.canada.ca/en/deceptive-marketing-practices-digest-volume-1'],
    contest: ['Competition Bureau: Promotional contests, enforcement guidelines', 'https://competition-bureau.canada.ca/en/promotional-contests-enforcement-guidelines'],
    infl: ['Competition Bureau: Influencer marketing and the Competition Act', 'https://competition-bureau.canada.ca/en/deceptive-marketing-practices/types-deceptive-marketing-practices/influencer-marketing-and-competition-act'],
    casl: ['Government of Canada: Getting consent to send email', 'https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en/getting-consent-send-email'],
    qc17: ['Québec, Statutes of 2023, chapter 24 (Bill 17), sections 78 to 94 and 205, in French', 'https://www.publicationsduquebec.gouv.qc.ca/fileadmin/Fichiers_client/lois_et_reglements/LoisAnnuelles/fr/2023/2023C24F.PDF'],
    oqlf: ['Office québécois de la langue française: doing business in French, in French', 'https://www.oqlf.gouv.qc.ca/francisation/entreprises/Aide_memoire_FaireDesAffaires.pdf'],
    social: ['Office québécois de la langue française: social media guide 2025, in French', 'https://www.oqlf.gouv.qc.ca/francisation/entreprises/Guide_Medias-sociaux_2025.pdf'],
    signs: ['Office québécois de la langue française: signs, trademarks and business names, in French', 'https://www.oqlf.gouv.qc.ca/francisation/entreprises/affichage-marques-noms.html'],
    cai: ['Commission d\'accès à l\'information: main changes of Law 25, in French', 'https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25'],
    ftc: ['FTC: Consumer Reviews and Testimonials Rule, questions and answers', 'https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers'],
    endorse: ['FTC\'s Endorsement Guides: What people are asking', 'https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking'],
    spam: ['FTC: CAN-SPAM Act, a compliance guide for business', 'https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business']
  };
  var CA = ['qc', 'ca'], ANY = ['qc', 'ca', 'us', 'other'];
  var PLACE_NAME = { qc: 'Québec', ca: 'Canada', us: 'United States', all: 'Everywhere' };
  MG.RULES = [
    { id: 'g-reward', topic: 'Reviews', tag: 'all', place: ANY, src: S.fake, prompts: ['reviews', 'winback'], title: 'No reward for a Google review',
      say: 'Google doesn\'t allow payment, discounts or free goods and services in exchange for posting, changing or removing a review.', act: 'Ask for the review and offer nothing. Keep the loyalty card separate.' },
    { id: 'g-gate', topic: 'Reviews', tag: 'all', place: ANY, src: S.fake, prompts: ['reviews', 'replies'], title: 'Ask everyone, not only happy customers',
      say: 'Google bans "selectively soliciting" positive reviews. It also says not to set staff a number of reviews to collect, not to ask for specific content, and not to pressure people to review while they\'re on the premises.', act: 'Send the same message to every customer, after they\'ve left.' },
    { id: 'yelp', topic: 'Reviews', tag: 'all', place: ANY, src: S.yelp, prompts: ['reviews'], when: function (v) { return v.local; }, title: 'Yelp is different: don\'t ask at all',
      say: 'Yelp tells businesses not to ask anyone for a review, customers, friends and mailing lists included.', act: 'If you\'re on Yelp, leave it out of your review message.' },
    { id: 'ca-reviews', topic: 'Reviews', tag: 'ca', place: CA, src: S.digest, prompts: ['reviews'], title: 'Reviews by staff or paid people mislead customers',
      say: 'Canada\'s Competition Bureau warns about reviews from people with an undisclosed connection to the business, such as employees, and about rewards for positive reviews.', act: 'Nobody on the payroll reviews you, family included.' },
    { id: 'us-reviews', topic: 'Reviews', tag: 'us', place: ['us'], src: S.ftc, prompts: ['reviews'], title: 'Fake reviews are illegal in the US',
      say: 'The FTC rule bans fake reviews, paying for a positive or negative opinion, insider reviews that hide the connection, and suppressing bad ones. Courts can order civil penalties for knowing violations.', act: 'Never write, buy or steer a review.' },
    { id: 'qc-contest', topic: 'Contests', tag: 'qc', place: ['qc'], src: S.qc17, prompts: ['calendar', 'angles', 'seasons'], title: 'Québec dropped its own contest rules in 2023',
      say: 'Since 27 October 2023 Québec has no special contest rules any more: no duties to pay to the Régie des alcools, des courses et des jeux and none of its contest rules to follow. A template that still mentions the Régie is out of date.', act: 'Canada\'s contest rules below still apply, and so does French.' },
    { id: 'ca-contest', topic: 'Contests', tag: 'ca', place: CA, src: S.contest, prompts: ['calendar', 'angles', 'seasons'], title: 'Say what the prizes are before people enter',
      say: 'The Competition Act asks you to state the number and approximate value of the prizes, the regions they\'re for, and anything you know that changes the chances of winning. Prizes can\'t be unduly delayed. The Bureau is reviewing its guidelines.', act: 'Put prizes, value, closing date and chances in the post itself, with a link to the full rules.' },
    { id: 'ca-buy', topic: 'Contests', tag: 'ca', place: CA, src: S.contest, prompts: ['calendar', 'angles'], title: 'Don\'t make buying the only way in',
      say: 'The Bureau points to the Criminal Code, which doesn\'t allow a purchase as the only condition for taking part. Its list of short rules also includes the skill-testing question.', act: 'Offer a free way to enter. For a big prize, have a lawyer read the rules.' },
    { id: 'ca-infl', topic: 'Partners', tag: 'ca', place: CA, src: S.infl, prompts: ['ugc', 'angles', 'links'], title: 'A free meal or product has to be mentioned',
      say: 'Payment, free products, discounts and family ties count as connections. The Bureau says tagging the brand or posting a discount code is unlikely to be enough, and that businesses share the responsibility.', act: 'Ask partners to say it at the start, in plain words, on every platform.' },
    { id: 'us-infl', topic: 'Partners', tag: 'us', place: ['us'], src: S.endorse, prompts: ['ugc', 'angles', 'links'], title: 'Say it\'s an ad, at the start',
      say: 'The FTC accepts simple words such as "ad" or "BRAND paid me", at the beginning of the post. "Gifted" alone is unclear, and a disclosure in the comments isn\'t enough.', act: 'Put "Ad:" or "Gifted by us" first.' },
    { id: 'ca-consent', topic: 'Emails and texts', tag: 'ca', place: CA, src: S.casl, prompts: ['welcome', 'winback'], title: 'You need consent before you send',
      say: 'Canada\'s anti-spam law asks for consent before a commercial message, texts included. If someone agreed, it lasts until they withdraw it. After a purchase it\'s usually implied for up to two years, after an enquiry for six months. You should be able to prove it.', act: 'Keep the date and the way each person said yes. Leave out anyone you can\'t explain.' },
    { id: 'ca-stop', topic: 'Emails and texts', tag: 'ca', place: CA, src: S.casl, prompts: ['welcome', 'winback'], title: 'Unsubscribing is free and takes at most 10 business days',
      say: 'Every unsubscribe request has to be carried out within 10 business days, at no cost to the person.', act: 'Test your own unsubscribe link once.' },
    { id: 'us-spam', topic: 'Emails and texts', tag: 'us', place: ['us'], src: S.spam, prompts: ['welcome', 'winback'], title: 'Address, honest subject, working opt-out',
      say: 'CAN-SPAM asks for a true subject line, a clear note that it\'s an ad, your postal address and an opt-out you act on within 10 business days. The FTC gives up to $53,088 per email as the possible penalty.', act: 'Check the footer of your email template.' },
    { id: 'qc-french', topic: 'French', tag: 'qc', place: ['qc'], src: S.oqlf, prompts: ['homepage', 'onepage', 'landing', 'product', 'faq', 'titles', 'welcome', 'winback', 'gbp', 'posts'], title: 'Your website, posts and flyers need French',
      say: 'Commercial texts, websites and social pages for Québec customers have to be at least in French. Another language can be added only if the French version is equivalent and just as easy to reach.', act: 'Turn on French and English pairs for this playbook, and put the French online first or at the same time.' },
    { id: 'qc-social', topic: 'French', tag: 'qc', place: ['qc'], src: S.social, prompts: ['calendar', 'repurpose', 'ugc', 'posts', 'replies'], title: 'Stories, videos and words inside images count too',
      say: 'The language office says posts for the Québec market have to be in French, including videos, text inside a picture and stories that disappear. You may answer a comment in the language it was written in, and must answer in French if the person wrote in French.', act: 'If you run two accounts, publish on both at the same time.' },
    { id: 'qc-signs', topic: 'French', tag: 'qc', place: ['qc'], src: S.signs, prompts: ['seasons'], when: function (v) { return v.local; }, title: 'On signs, French takes twice the space',
      say: 'Next to another language, the French text has to take up at least twice the space. Since 1 June 2025 a business name with words in another language, visible from outside, needs French words with it, such as what you are or a slogan.', act: 'Measure before you print the window sign or the sandwich board.' },
    { id: 'qc-privacy', topic: 'Privacy', tag: 'qc', place: ['qc'], src: S.cai, prompts: ['tracking', 'welcome', 'utm'], when: function (v) { return v.has.site || v.has.email; }, title: 'Tell visitors what you collect',
      say: 'A business that collects personal information online has to publish a privacy policy in plain words and the contact details of the person in charge. Technology that identifies, locates or profiles people has to be off until they switch it on.', act: 'Before you install a tracking pixel, look at how your site asks for permission.' },
    { id: 'g-name', topic: 'Google profile', tag: 'all', place: ANY, src: S.guide, prompts: ['gbp', 'citations'], when: function (v) { return v.local; }, title: 'Your real name, nothing else',
      say: 'On your Google profile, use the name on your sign. Slogans, phone numbers, web addresses, places and descriptions of what you sell aren\'t allowed in it.', act: 'Take the keywords out of the name and put them in the description.' },
    { id: 'g-desc', topic: 'Google profile', tag: 'all', place: ANY, src: S.guide, prompts: ['gbp', 'posts'], when: function (v) { return v.local; }, title: 'No links, prices or offers in the description',
      say: 'Google wants the business description to explain what you do. It doesn\'t allow links or a focus on prices and promotions there.', act: 'Put offers in a post instead.' }
  ];
  function ruleOut(r) {
    var tags = r.tag === 'all' ? ['Everywhere'] : r.place.indexOf('qc') >= 0 && r.place.length > 1 ? ['Canada, Québec included'] : [PLACE_NAME[r.tag]];
    return { id: r.id, topic: r.topic, where: tags[0], title: r.title, say: r.say, act: r.act, src: r.src[0], url: r.src[1] };
  }
  /* pid: only the rules for one prompt. Rules that don't fit the business (place, online only, no website) are left out. */
  MG.rulesFor = function (profile, pid) {
    var v = MG.values(profile), place = MG.placeOf(profile), list = MG.RULES.filter(function (r) {
      return (!place.id ? r.tag === 'all' : r.place.indexOf(place.id) >= 0) && (!r.when || r.when(v)) && (!pid || r.prompts.indexOf(pid) >= 0);
    });
    return { place: place.id, guessed: place.guessed, name: { qc: 'Québec', ca: 'Canada outside Québec', us: 'the United States', other: 'a place we have no rules for' }[place.id] || '',
      rules: list.map(ruleOut), left: MG.RULES.length - list.length, checked: MG.CHECKED };
  };

  /* ---------------------------------------------------------------- 5. Photo shot list. [kind, what] by type of business.
     Kinds carry the phone tip, the sketch and where the photo goes. Google's own page asks for at least three each of outside, inside,
     products or food, people at work and the team (support.google.com/business/answer/6123536). */
  MG.SHOT_KINDS = {
    front: { label: 'Outside', how: 'Stand across the street, phone level with the door. Take it in daylight, then again when the lights are on.', use: 'Google profile, cover' },
    room: { label: 'Inside', how: 'Shoot from a corner at chest height so the room looks as big as it is.', use: 'Google profile, website' },
    hero: { label: 'The thing you sell', how: 'Put it near a window, light from the side, flash off. Fill two thirds of the frame.', use: 'Posts, ads, website' },
    top: { label: 'From above', how: 'Hold the phone flat over the table. Clear away anything that isn\'t part of the story.', use: 'Posts, menu, shop page' },
    hands: { label: 'Hands at work', how: 'Come close. Show the hands and the tool, not the whole person. Take ten, keep one.', use: 'Posts, stories' },
    face: { label: 'A person', how: 'Ask first. Turn them toward a window, step back and let them do something real.', use: 'About page, Google profile' },
    detail: { label: 'Detail', how: 'Get closer than feels normal, tap the screen to focus, and hold your breath.', use: 'Stories, backgrounds' },
    pair: { label: 'Before and after', how: 'Mark where you stood. Same spot, same height, same light for both.', use: 'Posts, website' },
    sign: { label: 'Useful information', how: 'Straight on, all four corners in the frame, and check that every word can be read.', use: 'Google profile, stories' }
  };
  MG.SHOTS = {
    food: [['front', 'The door as a guest sees it, open sign lit'], ['room', 'The best table, set and empty'], ['room', 'The room when it\'s full (from behind, no faces)'], ['hero', 'Your best seller, as it really arrives'], ['hero', 'The dish you wish more people ordered'], ['top', 'A table for two, from above'], ['hands', 'The last step in the kitchen: sauce, flour, flame'], ['face', 'The person who opens in the morning'], ['detail', 'Steam, crust or bubbles, very close'], ['sign', 'Today\'s board or menu page, readable']],
    retail: [['front', 'The window this week'], ['room', 'The view from the door'], ['room', 'The shelf people stop at'], ['hero', 'Your best seller on its own'], ['hero', 'Something new that came in this week'], ['top', 'Three things that go together'], ['hands', 'Wrapping a parcel'], ['face', 'You behind the counter'], ['detail', 'A label, a stitch or a texture'], ['sign', 'Opening hours, straight on']],
    ecom: [['hero', 'Best seller on a plain background'], ['hero', 'The same thing in use, at home'], ['detail', 'The material, very close'], ['top', 'Everything that is in the box'], ['hands', 'Someone holding it, to show the size'], ['hands', 'Packing an order'], ['face', 'You, where you make or pack it'], ['room', 'Your workspace on a normal day'], ['pair', 'New, and after months of use'], ['sign', 'A size or care guide, readable']],
    trades: [['pair', 'The worst "before" of the week'], ['pair', 'The same corner, finished'], ['front', 'The van outside a job, plate hidden'], ['hands', 'The fiddly part being done'], ['detail', 'A clean joint, seam or edge'], ['face', 'You at the door, as a customer meets you'], ['face', 'The team on a normal morning'], ['top', 'The tools laid out'], ['room', 'The finished room, swept'], ['sign', 'The part you replaced, next to the new one']],
    health: [['front', 'The entrance, with the bell or ramp'], ['room', 'The waiting room, empty'], ['room', 'A treatment room, ready'], ['face', 'Each practitioner, looking up'], ['face', 'The person who answers the phone'], ['hands', 'Setting up the equipment (no patient)'], ['detail', 'Something that shows how clean it is'], ['hero', 'The equipment people ask about'], ['sign', 'Directions from the street to the door'], ['room', 'Where to park or lock a bike']],
    beauty: [['front', 'The salon front at opening time'], ['room', 'One chair, tidy, good light'], ['pair', 'Before (with permission)'], ['pair', 'After, same spot and same light'], ['hands', 'Hands at work: foil, brush or file'], ['hero', 'The result people book most'], ['top', 'Colours or products from above'], ['face', 'Each stylist, relaxed'], ['detail', 'Texture: a braid, a lash or a shine'], ['sign', 'The price list, readable']],
    fitness: [['front', 'The entrance, so newcomers find it'], ['room', 'The room before class'], ['room', 'A class from the back of the room'], ['face', 'Each coach, mid-sentence'], ['hands', 'A coach correcting a grip or a pose'], ['hero', 'The exercise you\'re known for'], ['detail', 'Chalk, laces or a mat'], ['face', 'A member who agreed to be shown'], ['top', 'What to bring, laid out'], ['sign', 'This week\'s timetable']],
    pro: [['face', 'You, looking up from real work'], ['face', 'The person clients talk to first'], ['room', 'The table where you meet clients'], ['front', 'The building and the right doorbell'], ['hands', 'Notes or a drawing during a call'], ['top', 'What a client brings to the first meeting'], ['hero', 'A finished report or model, nothing private'], ['detail', 'The books or tools you use every day'], ['sign', 'The steps of working with you, on paper'], ['room', 'The view on a normal workday']],
    realestate: [['front', 'The street in the morning'], ['front', 'The front door, straight on'], ['room', 'The brightest room, from the corner'], ['room', 'The kitchen with clear counters'], ['detail', 'One original detail: a handle, a tile'], ['pair', 'A room before staging'], ['pair', 'The same room after'], ['face', 'You with the keys'], ['sign', 'The walk to the park or the metro'], ['top', 'The floor plan on the table']],
    creative: [['hero', 'Your best piece of the last three months'], ['hands', 'The moment just before the result'], ['room', 'Your setup before an event starts'], ['face', 'You at work, not posing'], ['pair', 'The empty room'], ['pair', 'The same room, ready'], ['detail', 'The part only you would notice'], ['top', 'Your bag, unpacked'], ['face', 'A client reacting (ask first)'], ['sign', 'One package with its price']],
    software: [['hero', 'The screen that explains it best'], ['hero', 'The same screen on a phone, in a hand'], ['hands', 'Someone using it for the first time'], ['pair', 'The old way: paper, sheet, inbox'], ['pair', 'The new way, same job'], ['face', 'The people who answer support'], ['room', 'Where you work'], ['detail', 'One small feature, very close'], ['top', 'Sketches from the first version'], ['sign', 'A price table, readable']],
    other: [['front', 'Where customers find you'], ['room', 'The place where the work happens'], ['hero', 'The thing most people buy'], ['hero', 'The thing you\'re proudest of'], ['hands', 'You doing the hard part'], ['face', 'You, looking up from work'], ['face', 'Someone who helps you'], ['detail', 'A close-up only you would take'], ['pair', 'Before and after, same spot'], ['sign', 'Your hours or prices, readable']]
  };
  MG.shots = function (profile) {
    var t = MG.SHOTS[(profile || {}).type] ? profile.type : 'other';
    if ((profile || {}).reach === 'online' && t === 'other') t = 'ecom';
    return { type: t, label: MG.label(MG.TYPES, t), shots: MG.SHOTS[t].map(function (s, i) {
      var k = MG.SHOT_KINDS[s[0]];
      return { id: t + '-' + i, n: i + 1, kind: s[0], label: k.label, what: s[1], how: k.how, use: k.use };
    }) };
  };
  /* The viewfinder sketch for a kind of photo (drawing only) */
  MG.shotSketch = function (kind) {
    var A = {
      front: '<path d="M18 74V30h64v44M18 30l6-12h52l6 12M42 74V48h16v26M24 40h12v14H24zM64 40h12v14H64z"/>',
      room: '<path d="M8 12l22 16v32L8 78M92 12 70 28v32l22 18M30 28h40M30 60h40M40 60V46h20v14"/>',
      hero: '<circle cx="50" cy="46" r="20"/><path d="M22 70h56M72 14l10-6M76 22h12"/>',
      top: '<circle cx="38" cy="46" r="17"/><circle cx="38" cy="46" r="9"/><circle cx="70" cy="34" r="8"/><path d="M62 56h18M62 64h14"/>',
      hands: '<path d="M10 60c14-2 18-14 30-14l12 6-10 6M90 58c-12 0-16-16-28-16l-14 8M44 30h14v14"/>',
      face: '<circle cx="50" cy="34" r="13"/><path d="M26 76c0-16 10-24 24-24s24 8 24 24M88 14v44"/>',
      detail: '<circle cx="44" cy="40" r="22"/><path d="m60 56 20 20M34 40c4-8 16-8 20 0"/>',
      pair: '<path d="M50 10v68M14 26l14 10-10 12 16 14M62 30h24v28H62z"/>',
      sign: '<rect x="24" y="12" width="52" height="60" rx="3"/><path d="M34 26h32M34 38h32M34 50h20"/>'
    };
    return '<svg viewBox="0 0 100 88" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + (A[kind] || A.hero) + '</svg>';
  };

  /* ---------------------------------------------------------------- 7. Google Business Profile, field by field.
     Source for the fields and limits: support.google.com/business/answer/3039617 (edit your profile), 3038177 (guidelines), 6103862 (photos),
     9455840 (menu), 16816815 (review link), and Google's Business Information API page for the service text limits and 20 areas. */
  var U = { edit: 'https://support.google.com/business/answer/3039617', guide: S.guide[1], photo: 'https://support.google.com/business/answer/6103862', shots: 'https://support.google.com/business/answer/6123536',
    menu: 'https://support.google.com/business/answer/9455840', link: 'https://support.google.com/business/answer/16816815', posts: 'https://support.google.com/business/answer/7342169',
    api: 'https://developers.google.com/my-business/reference/businessinformation/rest/v1/accounts.locations', services: 'https://support.google.com/business/answer/9455399' };
  MG.TRY = { food: 'restaurant, café, bakery, pizzeria', retail: 'gift shop, florist, bookshop', ecom: 'the kind of shop you are', trades: 'plumber, electrician, house cleaning', health: 'dentist, physiotherapist, clinic',
    beauty: 'hair salon, barber, nail salon, spa', fitness: 'gym, yoga studio, dance school', pro: 'accountant, lawyer, consultant', realestate: 'real estate agent, property manager', creative: 'photographer, event planner', software: 'software company', other: 'the word a customer would use' };
  function items(v) { return String(v.p.what || '').split(/,| and | et /).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 2; }).slice(0, 8); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function sent(s) { s = cap(String(s || '').trim()); return s && !/[.!?\]]$/.test(s) ? s + '.' : s; }
  MG.LISTING = [
    { id: 'name', title: 'Business name', fr: 'Nom', src: U.guide, rule: 'Exactly the name on your sign. No slogan, phone number, web address, place or list of services. Changing it may mean verifying again.', input: 'The name on your profile now',
      paste: function (v) { return String(v.p.name || '').trim(); } },
    { id: 'main', title: 'Main category', fr: 'Catégorie principale', src: U.guide, rule: 'The most specific one that describes the whole business. Type a word and pick from Google\'s list. You can\'t write your own.', input: 'Your main category now', paste: function (v) { return ''; },
      hint: function (v) { return 'Words to try: ' + (MG.TRY[v.type] || MG.TRY.other) + '.'; } },
    { id: 'more', title: 'More categories', fr: 'Autres catégories', src: U.edit, rule: 'Up to 9 more. Google says to use as few as possible, and not to use them as keywords.', input: 'Your other categories, separated by commas', paste: function () { return ''; },
      hint: function () { return 'Leave out anything you\'d have to explain to a customer.'; } },
    { id: 'desc', title: 'Description', fr: 'Description de l\'entreprise', src: U.edit, limit: 750, rule: 'Up to 750 characters about what you do. No links, no prices and no offers.', input: 'Your description now', area: true,
      paste: function (v) {
        var a = (v.p.name || '[business name]') + (v.local && v.whereRaw ? ' in ' + v.whereRaw : '') + ': ' + (v.p.what || '[what you sell]') + '.';
        return a + '\n\n' + (v.p.edge ? 'What we\'re known for: ' + String(v.p.edge).trim().replace(/[.]$/, '') + '.' : '[What people come back for, in one sentence.]') + '\n\n[How to order, book or visit, in one sentence.]';
      },
      pasteFr: function (v) {
        return (v.p.name || '[nom]') + (v.local && v.whereRaw ? ', ' + v.whereRaw : '') + ' : [ce que vous offrez, avec les mots de vos clients].\n\n[Ce pour quoi les gens reviennent, en une phrase.]\n\n[Comment commander, réserver ou passer nous voir, en une phrase.]';
      }, prompt: 'gbp' },
    { id: 'hours', title: 'Opening hours', fr: 'Heures d\'ouverture', src: U.guide, rule: 'The hours customers can really come or call. If you only work by appointment, Google says to leave the hours out.', tick: 'Today\'s hours on the profile are the real ones',
      paste: function () { return ''; } },
    { id: 'special', title: 'Holiday hours', fr: 'Horaire spécial', src: U.edit, rule: 'Special hours are set date by date, on top of the normal ones.', tick: 'The next two holidays are filled in', paste: function () { return ''; } },
    { id: 'phone', title: 'Phone', fr: 'Téléphone', src: U.edit, rule: 'One main number and up to 2 more. A local number you control, not a premium-rate one.', tick: 'I called it, and we picked up', paste: function () { return ''; } },
    { id: 'web', title: 'Website link', fr: 'Site Web', src: U.guide, rule: 'A page about this business. Google doesn\'t want links that forward people somewhere else, and a menu link can\'t go straight to a delivery service.', input: 'The link on your profile now',
      paste: function (v) { var s = String(v.p.site_url || '').trim(); if (!s) return ''; if (!/^https?:/i.test(s)) s = 'https://' + s; return s + (s.indexOf('?') < 0 ? '?' : '&') + 'utm_source=google&utm_medium=organic&utm_campaign=business_profile'; },
      hint: function (v) { return v.p.site_url ? 'The labels at the end let your statistics show who came from the profile.' : 'No website yet? Leave it empty rather than link to someone else\'s page.'; } },
    { id: 'area', title: 'Address or service area', fr: 'Adresse ou zone desservie', src: U.api, when: function (v) { return v.local; }, rule: 'The exact address, no post office box. If you travel to customers and nobody visits you, hide the address and list the towns, up to 20.', tick: 'The pin on the map is on our door, or our towns are listed', paste: function () { return ''; } },
    { id: 'offer', title: 'Services', fr: 'Services', src: U.services, src2: U.api, when: function (v) { return v.type !== 'food'; }, rule: 'One line per service, without a phone number or price in the name. Google\'s developer page recommends at most 140 characters for the name and 250 for the description.', tick: 'Every service people ask for is listed', area: true,
      paste: function (v) { return (items(v).length ? items(v) : ['[service]']).map(function (s) { return cap(s) + '\n[What\'s included, for whom, how long it takes.]'; }).join('\n\n'); } },
    { id: 'menu', title: 'Menu', fr: 'Menu', src: U.menu, when: function (v) { return v.type === 'food'; }, rule: 'Sections, then dishes with a description and a price. You can also upload a photo or PDF of a one-page menu and let Google read it, then correct it. Changes can take 24 to 48 hours to show.', tick: 'The menu on Google has today\'s prices', area: true,
      paste: function (v) { return (items(v).length ? items(v) : ['[dish]']).map(function (s) { return cap(s) + '\n[What\'s in it, in six to twelve words.] [price]'; }).join('\n\n'); } },
    { id: 'attr', title: 'Attributes', fr: 'Attributs', src: U.edit, rule: 'Yes or no facts, such as outdoor seating or a wheelchair-accessible entrance. Some come from what customers say, and you can\'t set those.', tick: 'I went through the whole list once', paste: function () { return ''; } },
    { id: 'photos', title: 'Photos', fr: 'Photos', src: U.photo, src2: U.shots, rule: 'JPG or PNG, 10 KB to 5 MB, 720 by 720 pixels recommended. Google suggests at least three each of the outside, the inside, what you sell and your team at work.', tick: 'At least three of each are there, all ours', paste: function () { return ''; }, tool: 'shots' },
    { id: 'social', title: 'Social links', fr: 'Réseaux sociaux', src: U.edit, rule: 'One link per network: Facebook, Instagram, LinkedIn, Pinterest, TikTok, X or YouTube.', tick: 'The links open the right accounts', paste: function () { return ''; } },
    { id: 'reviews', title: 'Review link', fr: 'Lien pour les avis', src: U.link, rule: 'In your profile: Read reviews, then Get more reviews. The QR code can only be made in a computer browser.', tick: 'The link is in my phone, ready to send', paste: function () { return ''; }, prompt: 'reviews' }
  ];
  /* What's wrong with the text that is on the profile now. [] = no pattern found. */
  MG.listingCheck = function (id, text, profile) {
    var v = MG.values(profile), t = String(text || '').trim(), out = [];
    if (!t) return out;
    if (id === 'name') {
      var real = String(v.p.name || '').trim();
      if (has(/https?:|www\.|\.(com|ca|net|org)\b/i, t)) out.push('There\'s a web address in it. Take it out.');
      if (has(/\d[\d\s().-]{6,}\d/, t)) out.push('There\'s a phone number in it. Take it out.');
      if (t.length > 4 && t === t.toUpperCase() && /[A-Z]/.test(t)) out.push('It\'s all capitals. Write it like a normal name.');
      if (has(/[®™★✓|]/, t)) out.push('Take out the special signs.');
      if (has(/\b(llc|ltd|inc|lt[eé]e|s\.?e\.?n\.?c)\b\.?/i, t)) out.push('Leave out the legal form, unless it\'s on your sign.');
      if (real && t.toLowerCase() !== real.toLowerCase() && t.toLowerCase().indexOf(real.toLowerCase()) >= 0) out.push('It has more in it than "' + real + '". Google wants only the real name.');
      else if (real && t.toLowerCase() !== real.toLowerCase()) out.push('It isn\'t the name in your playbook, "' + real + '". Which one is on your sign?');
    } else if (id === 'desc') {
      if (t.length > 750) out.push('It\'s ' + (t.length - 750) + ' characters too long. The limit is 750.');
      if (has(/https?:|www\.|\.(com|ca|net|org)\b/i, t)) out.push('It has a link. Google doesn\'t allow links here.');
      if (has(/\$\s?\d|\d\s?\$|\d\s?%/, t)) out.push('It mentions a price or a discount. Put that in a post.');
      if (has(/\b(sale|promo|discount|special offer|rabais|solde)/i, t)) out.push('It reads like an offer. Google wants to know what you do.');
      if (has(/\[[^\]]+\]/, t)) out.push('There are still [brackets] to fill in.');
    } else if (id === 'more') {
      var n = t.split(',').filter(function (s) { return s.trim(); }).length;
      if (n > 9) out.push(n + ' categories. The most you can add is 9.');
      else if (n > 5) out.push(n + ' is allowed, but Google asks for as few as possible.');
    } else if (id === 'web') {
      if (has(/ubereats|doordash|skipthedishes|grubhub/i, t)) out.push('That\'s a delivery service. Link to your own page.');
      if (has(/bit\.ly|tinyurl|linktr\.ee/i, t)) out.push('That\'s a link that sends people on. Use the page itself.');
      if (!has(/^https?:\/\//i, t)) out.push('Start it with https://');
    }
    return out;
  };
  MG.listing = function (profile, saved) {
    var v = MG.values(profile), val = (saved && saved.val) || {}, done = (saved && saved.done) || {};
    var place = MG.placeOf(profile).id;
    var list = MG.LISTING.filter(function (f) { return !f.when || f.when(v); }).map(function (f, i) {
      var fr = v.pair || place === 'qc';
      return { id: f.id, n: i + 1, title: f.title, fr: fr ? f.fr : '', rule: f.rule, src: f.src, limit: f.limit || 0, input: f.input || '', area: !!f.area, tick: f.tick || 'Checked on my profile', paste: f.paste(v), pasteFr: fr && f.pasteFr ? f.pasteFr(v) : '',
        hint: f.hint ? f.hint(v) : '', prompt: f.prompt || '', tool: f.tool || '', value: val[f.id] || '', done: !!done[f.id], notes: MG.listingCheck(f.id, val[f.id], profile) };
    });
    return { fields: list, done: list.filter(function (f) { return f.done; }).length, total: list.length, online: !v.local, checked: MG.CHECKED };
  };

  /* ---------------------------------------------------------------- 8. Neighbour comparison. The owner fills it in from what is public. */
  MG.NB_ROWS = [
    { id: 'price', q: 'Can you see a price without asking?', look: 'Website, menu or posts', gap: 'None of them shows a price where you can see it.', act: 'Put one real price at the top of your page and in your next post.', prompt: 'homepage' },
    { id: 'book', q: 'Can you order or book without calling?', look: 'The buttons on their Google profile', gap: 'You have to call every one of them.', act: 'Add one button that books or orders, and say so in your posts.', prompt: 'homepage' },
    { id: 'reply', q: 'Do they answer their reviews?', look: 'Their ten newest reviews', gap: 'Their customers write and nobody answers.', act: 'Answer your five newest reviews this week. Everyone who compares you will see it.', prompt: 'replies' },
    { id: 'late', q: 'Are they open when people are free (evenings, Sundays)?', look: 'Hours on Google', gap: 'Nobody is open when people have time.', act: 'If you can open one evening or a Sunday morning, say it everywhere.', prompt: 'posts' },
    { id: 'fresh', q: 'Is there a photo from the last month?', look: 'Photos on Google, sorted by newest', gap: 'Their pictures are old.', act: 'Take three photos from your shot list and publish them this week.', prompt: 'posts' },
    { id: 'recent', q: 'Is there a review from the last month?', look: 'Reviews, sorted by newest', gap: 'Nobody has a recent review.', act: 'Ask every customer this week, happy or not.', prompt: 'reviews' }
  ];
  /* data = {names: [3], us: {row: 'y'|'n'}, them: [{row: 'y'|'n', promise: ''} x3]} */
  MG.gap = function (data) {
    data = data || {};
    var us = data.us || {}, them = data.them || [], filled = 0, found = null, say = null, behind = null;
    them.forEach(function (t) { MG.NB_ROWS.forEach(function (r) { if (t && t[r.id]) filled += 1; }); });
    MG.NB_ROWS.forEach(function (r) {
      var no = 0, yes = 0;
      them.forEach(function (t) { if (t && t[r.id] === 'n') no += 1; if (t && t[r.id] === 'y') yes += 1; });
      if (no + yes < 2) return;                                  // two neighbours at least, or it isn't a comparison
      if (yes === 0 && us[r.id] === 'y' && !say) say = r;        // you do it, they don't: say it
      if (yes === 0 && us[r.id] === 'n' && !found) found = r;    // nobody does it: be first
      if (no === 0 && us[r.id] === 'n' && !behind) behind = r;   // they all do it, you don't
    });
    var pick = say ? ['say', say] : found ? ['first', found] : behind ? ['behind', behind] : null;
    if (!pick) return { state: filled >= 4 ? 'level' : 'empty', filled: filled };
    var r = pick[1], p = MG.prompt(r.prompt);
    return { state: pick[0], filled: filled, row: r.id, prompt: r.prompt, promptTitle: p.title,
      title: { say: 'You already do it, they don\'t', first: 'Be the first one here', behind: 'Catch up on this first' }[pick[0]],
      text: pick[0] === 'behind' ? 'All of them say yes to "' + r.q + '" and you said no.' : r.gap,
      act: pick[0] === 'say' ? 'You do. Say it in the first line of your page and your profile, where people compare.' : pick[0] === 'first' ? r.act : 'Do the simplest version this week. It won\'t set you apart, but its absence does.' };
  };
  MG.gapNotes = function (profile, data) {
    data = data || {};
    var names = data.names || [], L = ['MY NOTES (from their public pages)'], yn = { y: 'yes', n: 'no' };
    [0, 1, 2].forEach(function (i) {
      var t = (data.them || [])[i] || {}, bits = MG.NB_ROWS.filter(function (r) { return t[r.id]; }).map(function (r) { return r.q + ' ' + yn[t[r.id]]; });
      if (!names[i] && !bits.length) return;
      if (t.rating || t.count) bits.unshift('Google rating ' + (t.rating || '[?]') + ' from ' + (t.count || '[?]') + ' reviews');
      if (t.promise) bits.push('Their main promise: ' + t.promise);
      L.push('- ' + (names[i] || 'Neighbour ' + (i + 1)) + ': ' + (bits.join('; ') || 'nothing noted yet'));
    });
    var us = data.us || {}, ub = MG.NB_ROWS.filter(function (r) { return us[r.id]; }).map(function (r) { return r.q + ' ' + yn[us[r.id]]; });
    if (ub.length) L.push('- Us: ' + ub.join('; '));
    var p = MG.build(profile).prompts.filter(function (q) { return q.id === 'competitors'; })[0];
    return (p ? p.text : '') + '\n\n' + L.join('\n') + '\n\nSkip STEP 1. Use these notes and do STEP 2 now.';
  };

  /* ---------------------------------------------------------------- 3. Check a draft: patterns in a text, not truth. */
  MG.DRAFT_KINDS = [['post', 'Social or Google post'], ['offer', 'Offer or promotion'], ['web', 'Website text'], ['email', 'Email or text message'], ['desc', 'Google profile description'], ['heads', 'Ad headlines, one per line'], ['descs', 'Ad descriptions, one per line'], ['reply', 'Reply to a review']];
  var KIND_OF = { offer: 'offer', gbp: 'desc', reviews: 'email', replies: 'reply', posts: 'post', homepage: 'web', onepage: 'web', landing: 'web', faq: 'web', product: 'web', titles: 'web', article: 'web', areas: 'web', links: 'email', rsa: 'heads', angles: 'post', ugc: 'post', calendar: 'post', repurpose: 'post', welcome: 'email', winback: 'email' };
  MG.kindOf = function (pid) { return KIND_OF[pid] || (/photo|menu/.test(pid) ? 'post' : /review/.test(pid) ? 'reply' : /night/.test(pid) ? 'offer' : 'post'); };
  var VAGUE = ['best in town', 'the best', 'best', '#1', 'number one', 'leading', 'top-rated', 'top rated', 'world-class', 'world class', 'high quality', 'high-quality', 'top quality', 'quality service', 'great service', 'excellent service', 'exceptional', 'outstanding', 'affordable', 'competitive prices', 'reasonable prices', 'best prices', 'great prices', 'experienced team', 'team of experts', 'years of experience', 'one-stop shop', 'wide range', 'wide selection', 'state-of-the-art', 'second to none', 'unbeatable', 'unmatched', 'trusted', 'reliable', 'premier', 'finest', 'fast and friendly', 'customer satisfaction', 'we care',
    'le meilleur', 'la meilleure', 'les meilleurs', 'les meilleures', 'meilleur prix', 'de qualité', 'haute qualité', 'service exceptionnel', 'service hors pair', 'prix compétitifs', 'prix imbattables', 'équipe d\'experts', 'équipe passionnée', 'vaste gamme', 'grand choix', 'expérience unique', 'numéro un', 'chef de file', 'haut de gamme'];
  var HYPE = ['elevate', 'unlock', 'unleash', 'game-changer', 'game changer', 'seamless', 'seamlessly', 'indulge', 'supercharge', 'revolutionize', 'revolutionary', 'nestled', 'look no further', 'in today\'s fast-paced', 'in today\'s world', 'delve', 'testament to', 'embark on', 'embark', 'tapestry', 'curated', 'mouth-watering', 'mouthwatering', 'delectable', 'culinary journey', 'taste sensation', 'treat yourself', 'transform your', 'take your', 'to the next level', 'we\'re thrilled', 'we are thrilled', 'excited to announce', 'more than just', 'whether you\'re', 'passionate about',
    'plongez dans', 'laissez-vous tenter', 'laissez-vous transporter', 'ne cherchez plus', 'que vous soyez', 'au cœur de', 'sublimer', 'sublimez', 'incontournable', 'véritable', 'éveillez vos papilles', 'voyage culinaire', 'nous sommes excités', 'nous sommes ravis', 'faire du sens', 'à couper le souffle', 'bien plus qu\'un'];
  var PROMISE = ['guaranteed', 'guarantee', 'risk-free', 'risk free', '100%', 'never fails', 'always works', 'instant results', 'cure', 'cures', 'garanti', 'garantie', 'garantis', 'sans risque', 'résultats immédiats', 'guérit'];
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var LETTER = 'A-Za-zÀ-ÖØ-öø-ÿ0-9';
  function find(text, list) {
    var hits = [], low = text.replace(/[’‘]/g, '\'');
    list.forEach(function (w) {
      if (!w) return;
      var re = new RegExp('(^|[^' + LETTER + '])(' + esc(w) + ')(?![' + LETTER + '])', 'gi'), m;
      while ((m = re.exec(low))) {
        var a = m.index + m[1].length, b = a + m[2].length;
        if (!hits.some(function (h) { return a < h[1] && b > h[0]; })) hits.push([a, b]);
        if (re.lastIndex === m.index) re.lastIndex += 1;
      }
    });
    return hits.sort(function (x, y) { return x[0] - y[0]; });
  }
  function each(text, re) { var out = [], m; while ((m = re.exec(text))) { out.push([m.index, m.index + m[0].length]); if (!m[0].length) re.lastIndex += 1; } return out; }
  function quote(text, hits) { var seen = [], out = []; hits.forEach(function (h) { var s = text.slice(h[0], h[1]), k = s.toLowerCase(); if (seen.indexOf(k) < 0) { seen.push(k); out.push('"' + s + '"'); } }); return out.slice(0, 5).join(', ') + (out.length > 5 ? ' and ' + (out.length - 5) + ' more' : ''); }
  function isFrench(t) { return (t.toLowerCase().match(/(^|[\s'’])(le|la|les|des|une|et|vous|nous|pour|avec|dans|est|du|sur|votre|notre)(?=[\s'’.,!?]|$)/g) || []).length; }
  function isEnglish(t) { return (t.toLowerCase().match(/(^|\s)(the|and|you|your|we|our|for|with|is|are|of|to|on|at)(?=[\s.,!?']|$)/g) || []).length; }
  var PRICE = /(\$\s?\d|\d[\d\s,.]*\s?\$|\b\d+([.,]\d+)?\s?(dollars|cad|usd|€|eur)\b|\bfree\b|\bgratuit)/i;
  MG.checkDraft = function (text, kind, profile) {
    text = String(text || ''); profile = profile || {};
    var F = [], ok = [], t = text.trim(), n = text.length, place = MG.placeOf(profile).id;
    function add(id, level, title, why, how, hits) { F.push({ id: id, level: level, title: title, why: why, how: how, hits: hits || [], words: hits && hits.length ? quote(text, hits) : '' }); }
    if (!t) return { empty: true, findings: [], ok: [], chars: 0, words: 0 };
    var lines = text.split('\n').map(function (l) { return l.replace(/^\s*(\d+[.)]|[-*•])\s+/, '').replace(/\s*\(\d+( characters| caractères)?\)\s*$/, '').trim(); }).filter(Boolean);

    // must fix
    var br = each(text, /\[[^\]\n]{1,80}\]/g);
    if (br.length) add('brackets', 'fix', plural(br.length, 'blank') + ' still to fill in', 'The AI left brackets where it didn\'t know the answer.', 'Fill them in with real facts, or cut the sentence.', br);
    var never = String(profile.voice_never || '').split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 1; }), nv = find(text, never);
    if (nv.length) add('never', 'fix', 'Words you said you never use', 'They\'re on the list in your business details.', 'Say it the way you\'d say it at the counter.', nv);
    if (kind === 'desc') {
      if (n > 750) add('long', 'fix', (n - 750) + ' characters too long', 'Google\'s limit for the description is 750. This is ' + n + '.', 'Cut the sentence a competitor could also use.');
      else ok.push('It fits: ' + n + ' of 750 characters.');
      var ln = each(text, /(https?:\/\/|www\.)\S+/gi); if (ln.length) add('link', 'fix', 'A link in the description', 'Google doesn\'t allow links there.', 'Put it in the website field.', ln);
      var pr = each(text, /\$\s?\d[\d.,]*|\d[\d.,]*\s?\$|\d+\s?%/g); if (pr.length) add('descprice', 'fix', 'A price or discount in the description', 'Google asks you not to focus on prices and offers there.', 'Move it to a post.', pr);
    }
    if (kind === 'heads' || kind === 'descs') {
      var max = kind === 'heads' ? 30 : 90, over = lines.filter(function (l) { return l.length > max; });
      if (over.length) add('long', 'fix', plural(over.length, 'line') + ' over ' + max + ' characters', 'Google Ads cuts them off or refuses them: ' + over.slice(0, 3).map(function (l) { return '"' + l + '" (' + l.length + ')'; }).join(', ') + '.', 'Shorten the idea, not the words.', over.map(function (l) { var i = text.indexOf(l); return [i, i + l.length]; }));
      else ok.push('All ' + lines.length + ' lines fit in ' + max + ' characters.');
      if (kind === 'heads') { var ex = each(text, /!/g); if (ex.length) add('excl', 'fix', 'Exclamation marks in headlines', 'Google\'s editorial rules reject them in headlines.', 'Take them out.', ex); }
    }
    // rules
    var sentences = text.split(/(?<=[.!?\n])/), pos = 0, bribe = [];
    sentences.forEach(function (s) {
      if (has(/\breviews?\b|\bavis\b/i, s) && has(/discount|% off|\bfree\b|\bgift|\bwin\b|\bdraw\b|\breward|\bcoupon|rabais|gratuit|cadeau|tirage|gagne/i, s)) bribe.push([pos + s.length - s.replace(/^\s+/, '').length, pos + s.replace(/\s+$/, '').length]);
      pos += s.length;
    });
    if (bribe.length) add('bribe', 'fix', 'A reward next to a review', 'Google doesn\'t allow rewards for reviews, and Yelp doesn\'t want you to ask at all.', 'Ask for the review in one message and make the offer in another.', bribe);
    var contest = find(text, ['contest', 'giveaway', 'raffle', 'sweepstakes', 'enter to win', 'win a', 'tirage', 'concours', 'à gagner', 'courez la chance']);
    if (contest.length) add('contest', 'look', 'This looks like a contest', place === 'qc' || place === 'ca' ? 'In Canada people have to see the number and value of the prizes and what affects their chances before they enter. Buying can\'t be the only way in.' : 'Contests have rules almost everywhere, and they differ by place.', 'Open the rules reminder before you publish.', contest);
    var spon = find(text, ['gifted', 'in partnership with', 'collab', 'ambassador', 'influencer', 'partenariat', 'collaboration', 'ambassadrice', 'ambassadeur']);
    if (spon.length) add('sponsor', 'look', 'A partner is mentioned', 'If they got money, a meal or a product, that has to be said clearly at the start. A tag isn\'t enough.', 'Add it in plain words, for example "We gave her dinner".', spon);
    // claims
    var vg = find(text, VAGUE);
    if (vg.length) add('vague', 'look', plural(vg.length, 'claim') + ' anyone could make', 'A competitor could publish the same words tomorrow, so they tell a reader nothing.', 'Swap each one for a fact: a time, a number, an ingredient, a name.', vg);
    else if (words(t) > 12) ok.push('No empty claims from our list.');
    var pm = find(text, PROMISE);
    if (pm.length) add('promise', 'look', 'A promise you have to keep', 'Guarantees and "100%" are fine only if you\'d honour them for every customer.', 'Say exactly what you\'ll do if it goes wrong, or take it out.', pm);
    var num = each(text, /\b\d[\d,.]*\+?\s?(%|percent|years|customers|clients|reviews|stars|ans|avis|étoiles)/gi);
    if (num.length) add('numbers', 'look', 'Numbers to confirm', 'We can\'t know if they\'re true. An AI sometimes invents them.', 'Keep the ones you can prove today.', num);
    var hy = find(text, HYPE);
    if (hy.length) add('hype', 'look', 'It sounds like an AI wrote it', 'These words turn up in a lot of AI text, in every trade.', 'Read it out loud. Change whatever you wouldn\'t say to a customer.', hy);
    else if (words(t) > 12) ok.push('No typical AI phrases from our list.');
    // missing things
    if (['offer', 'web', 'email', 'post'].indexOf(kind) >= 0 && words(t) >= 8) {
      if (!PRICE.test(text)) add('price', kind === 'offer' ? 'fix' : 'look', 'No price anywhere', kind === 'offer' ? 'An offer without a price makes people ask, and some won\'t.' : 'People look for a price. "From $18" is enough.', kind === 'web' ? 'Add one real price near the top.' : 'Add the price, or say why there isn\'t one.');
      else ok.push('There\'s a price in it.');
      if (kind === 'offer' && !has(/\b(until|till|ends|before|by|from|only on|jusqu|avant|du \d|le \d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|january|february|march|april|may|june|july|august|september|october|november|december|janvier|f[eé]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[eé]cembre)\b/i, text)) add('when', 'fix', 'No date', 'People can\'t tell when the offer starts or ends.', 'Give the days or the last date, and keep to it.');
      if (kind !== 'post' && !has(/\b(call|book|order|reserve|visit|come|reply|buy|shop|click|message|write|appelez|r[eé]servez|commandez|passez|venez|[eé]crivez|r[eé]pondez|achetez|cliquez)/i, text)) add('next', 'look', 'No next step', 'It doesn\'t say what the reader should do.', 'End with one action: call, book, order or come by.');
    }
    if (kind === 'email') {
      if (!has(/unsubscribe|opt out|stop\b|d[eé]sabonn/i, text)) add('unsub', 'look', 'No way to unsubscribe in the text', 'Marketing emails and texts need one. Your email tool may add it for you.', 'Send yourself a test and look for the link.');
      else ok.push('There\'s a way to unsubscribe.');
    }
    if (kind === 'reply') {
      if (words(t) > 90) add('long', 'look', 'Long for a reply', 'Google\'s advice is to keep replies short and simple.', 'Two or three sentences are enough.');
      if (has(/% off|discount|coupon|promo|rabais/i, text)) add('replyad', 'fix', 'An offer in a reply', 'Google\'s advice is not to use replies to offer deals.', 'Thank them, answer, and stop there.', each(text, /\d*\s?% off|discount\w*|coupon\w*|promo\w*|rabais/gi));
    }
    var caps = each(text, /\b[A-ZÀ-Þ]{4,}(\s+[A-ZÀ-Þ]{2,})*\b/g).filter(function (h) { return !/^(HTTP|HTML|TPS|TVQ|FAQ|UTM)/.test(text.slice(h[0], h[1])); });
    if (caps.length) add('caps', 'look', 'Words in capitals', 'It reads like shouting, and Google Ads refuses it.', 'Write them normally.', caps);
    if (kind !== 'heads' && (text.match(/!/g) || []).length > 1) add('excl', 'look', (text.match(/!/g) || []).length + ' exclamation marks', 'One is friendly. More sounds like an ad.', 'Keep one at most.', each(text, /!/g));
    if (place === 'qc' && kind !== 'reply' && isEnglish(text) >= 4 && isFrench(text) < 3) add('french', 'fix', 'This is only in English', 'For customers in Québec it has to exist in French too, just as easy to find.', profile.lang === 'pair' ? 'Your playbook already asks for both. Put the French version online with this one.' : 'Turn on French and English pairs in your playbook and copy the prompt again.');
    else if (place === 'qc' && isFrench(text) >= 3) ok.push('There is French in it.');
    F.sort(function (a, b) { return (a.level === 'fix' ? 0 : 1) - (b.level === 'fix' ? 0 : 1); });
    return { empty: false, findings: F, ok: ok, chars: n, words: words(t), fix: F.filter(function (f) { return f.level === 'fix'; }).length, look: F.filter(function (f) { return f.level !== 'fix'; }).length };
  };
  /* A follow-up for the same chat, made from the findings */
  MG.fixRequest = function (r) {
    if (!r || !r.findings || !r.findings.length) return '';
    return 'Rewrite your last answer. Keep every true fact, and don\'t add new ones. Fix these points:\n' + r.findings.map(function (f, i) { return (i + 1) + '. ' + f.title + (f.words ? ' (' + f.words + ')' : '') + '. ' + f.how; }).join('\n') + '\nWhere you need a price, a date or a number from me, leave it in [brackets] and list them at the end. If the text is in two languages, fix both.';
  };
  /* Shows the text with the found places marked. Everything goes in as text, never as HTML. */
  MG.paintDraft = function (node, text, findings) {
    node.textContent = '';
    var hits = [];
    findings.forEach(function (f) { f.hits.forEach(function (h) { hits.push([h[0], h[1], f.level, f.title]); }); });
    hits.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var at = 0;
    hits.forEach(function (h) {
      if (h[0] < at) return;
      node.appendChild(document.createTextNode(text.slice(at, h[0])));
      var m = document.createElement('mark'); m.className = 'mgp-hit ' + h[2]; m.title = h[3]; m.textContent = text.slice(h[0], h[1]);
      node.appendChild(m); at = h[1];
    });
    node.appendChild(document.createTextNode(text.slice(at)));
  };

  /* ---------------------------------------------------------------- 4. Real numbers check-in: what to stop, by stated arithmetic.
     A month's numbers may hold <channel>_spend and <channel>_leads. money = {margin (%), times (purchases a year)} */
  MG.CHANNEL_ROWS = [['gads', 'Google Ads', 'searchterms'], ['social', 'Facebook, Instagram or TikTok ads', 'metatest'], ['print', 'Flyers, signs, local papers', 'utm'], ['other', 'Anything else you pay for', 'tracking']];
  MG.TIMES = { once: 1, sometimes: 3, often: 12 };
  MG.checkin = function (scores, profile, m) {
    scores = scores || {}; profile = profile || {}; m = m || {};
    var months = Object.keys(scores).sort().slice(-3), num = function (k, f) { var x = ((scores[k] || {}).numbers || {})[f]; return typeof x === 'number' ? x : null; };
    var leads = 0, cust = 0;
    months.forEach(function (k) { leads += (num(k, 'calls') || 0) + (num(k, 'enquiries') || 0); cust += num(k, 'customers') || 0; });
    var margin = Number(m.margin) > 0 && Number(m.margin) <= 100 ? Number(m.margin) / 100 : 0, times = Number(m.times) > 0 ? Number(m.times) : MG.TIMES[profile.repeat] || 1, price = Number(profile.price) || 0;
    var worth = price && margin ? price * margin * times : 0, share = leads ? Math.min(1, cust / leads) : 0, most = worth && share ? worth * share : 0;
    var plan = {}; MG.build(profile).prompts.forEach(function (p) { plan[p.id] = p.title; });
    var rows = MG.CHANNEL_ROWS.map(function (c) {
      var sp = 0, ld = 0, n = 0, known = false;
      months.forEach(function (k) { var s = num(k, c[0] + '_spend'), l = num(k, c[0] + '_leads'); if (s) { sp += s; n += 1; } if (l !== null) { ld += l; if (s) known = true; } });
      if (!sp) return null;
      var each = ld ? sp / ld : 0, v, why;
      if (!known) { v = 'ask'; why = 'You wrote down the money but not the enquiries. Ask every new customer how they heard about you, for one month.'; }
      else if (n < 2) { v = 'wait'; why = money(sp) + ' and ' + plural(ld, 'enquiry', 'enquiries') + ' in one month. Too early. Decide after the second month.'; }
      else if (!ld) { v = 'stop'; why = money(sp) + ' over ' + n + ' months and not one enquiry that named it. Stop it for a month and see if anyone misses it.'; }
      else if (!most) { v = 'compare'; why = money(each) + ' per enquiry. Fill in your margin and your new customers to see if that\'s worth it.'; }
      else if (each > most) { v = 'stop'; why = money(each) + ' per enquiry. With your numbers an enquiry is worth up to ' + money(most) + ', so this costs more than it brings.'; }
      else if (each <= most / 2) { v = 'keep'; why = money(each) + ' per enquiry, and an enquiry is worth up to ' + money(most) + '. Keep it. This is the one to give more to, slowly.'; }
      else { v = 'watch'; why = money(each) + ' per enquiry against ' + money(most) + ' at most. It pays, with little to spare. Look again next month.'; }
      var nx = v === 'ask' ? 'tracking' : v === 'stop' || v === 'watch' ? c[2] : '';   // the prompt that answers the verdict, if this plan has it
      return { id: c[0], label: c[1], next: plan[nx] ? { id: nx, title: plan[nx] } : null, spend: money(sp), raw: sp, leads: ld, verdict: v, why: why };
    }).filter(Boolean);
    var stop = rows.filter(function (r) { return r.verdict === 'stop'; }).sort(function (a, b) { return b.raw - a.raw; }), keep = rows.filter(function (r) { return r.verdict === 'keep'; });
    var head, text;
    if (stop.length) { head = 'Stop: ' + stop[0].label; text = stop[0].why; }
    else if (!rows.length) { head = 'Nothing to stop yet'; text = months.length ? 'You haven\'t written down what you pay for. Fill in "Where the money went" for a month and this turns into an answer.' : 'Save a first month and this turns into an answer.'; }
    else if (keep.length) { head = 'Nothing to stop. Keep ' + keep[0].label; text = keep[0].why; }
    else { head = 'Nothing to stop this month'; text = rows[0].label + ': ' + rows[0].why; }
    return { head: head, text: text, tone: stop.length ? 'stop' : keep.length ? 'keep' : 'wait', rows: rows, months: months, times: times,
      sums: worth ? 'A new customer is worth about ' + money(worth) + ' in the first year: ' + money(price) + ' average sale × ' + Math.round(margin * 100) + '% margin × ' + times + (times === 1 ? ' purchase' : ' purchases') + '.' +
        (share === 1 ? ' You had as many new customers as calls and enquiries, or more, so one counts as a full customer: up to ' + money(most) + '.' : share ? ' About ' + Math.round(share * 100) + ' in 100 calls and enquiries become customers, so one is worth up to ' + money(most) + '.' : ' Add your new customers to see what one enquiry is worth.') : price ? 'Fill in your margin to see what a customer is worth.' : 'Your playbook has no average sale yet. Add it under Edit details.' };
  };

  /* ---------------------------------------------------------------- brief strength, on #build */
  MG.strength = function (profile) {
    var p = profile || {}, T = [
      ['what', 'What you sell', words(p.what) >= 3, 'Name the things people order most.'], ['where', 'Where', words(p.where) >= 1, 'A neighbourhood works better than a country.'],
      ['customer', 'Your best customer', words(p.customer) >= 5, 'Who are they, and what\'s going on when they need you?'], ['price', 'Average sale', Number(p.price) > 0, 'A rough number is fine.'],
      ['edge', 'Why people choose you', words(p.edge) >= 5, 'One fact a competitor can\'t copy.'], ['competitors', 'Competitors', words(p.competitors) >= 2, 'Who do customers go to if you\'re closed?'],
      ['voice_sample', 'Something you wrote', words(p.voice_sample) >= 12, 'Paste a post or a reply that sounds like you.']];
    var got = T.filter(function (t) { return t[2]; }).length, miss = T.filter(function (t) { return !t[2]; })[0], blanks = 0;
    MG.build(p).prompts.forEach(function (q) { if (/\[(business name|what you sell|who your best customers are|average sale in \$|why people choose you over others|two or three competitors|neighbourhood, city)/.test(q.text)) blanks += 1; });
    return { got: got, total: T.length, level: got <= 2 ? 'Thin' : got <= 5 ? 'Good' : 'Strong', blanks: blanks, next: miss ? { id: miss[0], label: miss[1], tip: miss[3] } : null };
  };

  /* Ready playbooks (server_code/Packs.py): {placeholders} filled from the profile, French pair added when it's on */
  MG.fillPack = function (list, profile) {
    var v = MG.values(profile), map = { brief: v.brief, name: v.name, what: v.what, where: v.where, voice: v.voiceText, customer: v.customer, edge: v.edge, price: v.priceText, ask: MG.ASK };
    return list.map(function (p, i) {
      var o = {}; for (var k in p) o[k] = p[k];
      o.n = i + 1;
      if (p.text) { o.text = p.text.replace(/\{(\w+)\}/g, function (m, k) { return map[k] === undefined ? m : map[k]; }); if (v.pair) o.text += MG.pairText(p.id, p.fr); }
      return o;
    });
  };

  var J = JSON.parse, FN = {
    one: function (a) { return MG.oneThing(a.profile, a.progress, a.start, a.week); },
    steps: function (a) { return MG.ONE[a.pid] || null; },
    audit: function (a) { return MG.audit(a.answers); }, auditProfile: function (a) { return MG.auditProfile(a.answers); }, auditQ: function () { return MG.AUDIT; },
    rules: function (a) { return MG.rulesFor(a.profile, a.pid); }, shots: function (a) { return MG.shots(a.profile); },
    listing: function (a) { return MG.listing(a.profile, a.saved); }, listingCheck: function (a) { return MG.listingCheck(a.id, a.text, a.profile); },
    nbRows: function () { return MG.NB_ROWS; }, gap: function (a) { return MG.gap(a.data); }, gapNotes: function (a) { return MG.gapNotes(a.profile, a.data); },
    kinds: function () { return MG.DRAFT_KINDS; }, kindOf: function (a) { return MG.kindOf(a.pid); }, check: function (a) { return MG.checkDraft(a.text, a.kind, a.profile); }, fixRequest: function (a) { return MG.fixRequest(a.result); },
    channels: function () { return MG.CHANNEL_ROWS; }, checkin: function (a) { return MG.checkin(a.scores, a.profile, a.money); }, times: function (a) { return MG.TIMES[a.repeat] || 1; },
    strength: function (a) { return MG.strength(a.profile); }, place: function (a) { return MG.placeOf(a.profile); }, pack: function (a) { return MG.fillPack(a.list, a.profile); }, checked: function () { return MG.CHECKED; }
  };
  /* One door for Python: mg.tool("audit", answers={...}) */
  MG.json.plus = function (name, args) { return JSON.stringify(FN[name](J(args))); };
})();
