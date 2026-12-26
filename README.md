# Marguru

Marguru is a pocket marketing agency for small business owners. You describe your business in about three minutes and
get a playbook of 25 to 35 copy-ready AI prompts. The prompts are filled in with your details and ordered the way an agency would
do the work, in 8 stages: Strategy, Google Maps, Website, SEO, Google Ads, Social ads, Content & email, Measure. Around
it: a field guide that explains in plain words what ad agencies actually do, what they charge and how to spot a bad one;
an Ad math calculator; and a Wins board where owners share what worked. Built on [Anvil](https://anvil.works).

- **App repo:** github.com/arkulinskis/marguru (branch `master`). Anvil pulls `master`.
- **Live:** https://marguru.yourupskill.com

## What it does

**For everyone (no account needed):**
- **Landing page** (`#landing`): the promise, the six-question audit beside a 3D workbench, the 8 jobs agencies do, how it works, the tools as
  links, "what Marguru won't help you do", FAQ.
- **Free five-minute audit** (`#audit`, also the first screen): six questions, one finding, the rule behind it and what's already fine.
  **Make this my first thing** starts a playbook with that task first. No email; answers stay in the browser.
- **This week's one thing** (playbook and Desk): one 30-minute version of one prompt, with three steps and a stopping point. Done, Not this
  week, or Do one more. The 3D workbench shows the eight stages filling up; every object is also a plain button.
- **Toolbox** (`#tools`), each page for a saved plan, a guest's plan or the example:
  - **Check a draft** (`#check`): patterns in pasted text: your never-words, empty claims, AI filler, hype, brackets, a missing price, a reward
    next to a review, limits for ads and descriptions, English only in Québec. Rules in the browser: it finds patterns, not truth, and the
    text stays on the device unless the owner presses Keep.
  - **Photo shot list** (`#shots`): ten phone photos per kind of business, with a sketch, how to hold the phone, ticks and a print view.
  - **Rules reminder** (`#rules`): reviews, contests, partners, emails and texts, French, privacy. Only what applies to the place and the
    business, each with its official source. General information, not legal advice.
  - **Google profile walkthrough** (`#listing`): 14 fields with their limit, text to paste and a check of what's there now. Not connected to Google.
  - **Neighbour comparison** (`#neighbours`): six public facts about you and three neighbours, filled in by the owner, and the one gap to use.
  - **Ready playbooks** (`#pack/restaurant`, `/beauty`, `/trades`): 12 + 6 + 6 more prompts. 4, 1 and 1 are free samples.
- **French and English pairs**: a switch on the playbook. Prompts then ask for French first, with instructions written in French for Québec,
  then English. The site itself is in English.
- **Build a playbook** (`#build`): a 4-part form (basics, customers, goal, budget and time for marketing each week, what you have and your
  brand voice) with a live count of how many prompts your answers unlock, and **Fill with an example**. Part 4's optional **Sound like you**
  box takes words you like, words you never use and a sample of your writing; they're added to the brief only when filled, so older plans'
  prompts don't change. Guests' plans are kept in the browser (`#plan/local`).
- **The playbook** (`#plan/<id>`, `#plan/local`, `#plan/example`): progress bar, this week's one thing,
  binder tabs for the 8 stages, each with "What an agency does here" and the agency role. Each prompt card has "Why agencies do this",
  the full prompt (the shared business brief folds into a chip until you expand it), "You get" / "Then", **Copy prompt**, **ChatGPT** / **Claude**
  (opens the chat with the prompt and also copies it), star, notes and **Done** (rubber-stamp animation; confetti when a stage is complete).
  **Download** saves the whole playbook as Markdown.
  **Set up your AI once** (a sticky note): **Copy AI instructions** for ChatGPT's Custom instructions or a ChatGPT/Claude Project, with a
  character count (1,500 on free ChatGPT). Every card has **Answer not right?** with four follow-ups to paste into the same chat: Sound more
  like me (with your never-words), Shorter and plainer, 3 different versions, Mark anything you made up.
  **By stage | By week**: a 12-week schedule that fits your weekly hours ("This week" highlighted, ticked prompts drop out, weekly prompts
  repeat every week and monthly ones every 4th week; a task opens its card) and **Add a weekly reminder to my calendar** (an .ics file:
  Mondays 9:00 for 12 weeks, linking back to the plan; no email). Prompts adapt to the business: Maps prompts only for local businesses, paid-ads
  prompts only with a budget, product/feed prompts for stores, Local Services Ads for trades and professionals, Meta Special Ad Category
  and health-claim warnings when the business looks like housing, finance, hiring or health.
- **Field guide** (`#guide`, `#guide/<section>`): the short answer, the 8 jobs with what they're called on an invoice, why everyone opens
  an agency (white-label, SMMA courses), what it costs (Ahrefs survey), red flags in Google's own words with a 10-question **agency checker**,
  DIY vs hire, a searchable **jargon buster** (34 terms), and **sources** with a trust label for each.
- **Ad math** (`#math`): budget → clicks → leads → customers → profit, cost per lead and per customer, break-even cost per click, most you
  can pay per lead, agency fee share, and a verdict with the lever to fix. Defaults: LocaliQ/WordStream 2025 US search averages.
- **Did it work?** (`#numbers/<plan>`, `#numbers/local`, `#numbers/example`; from the plan header, the Measure stage and the Desk): pick a
  month and fill in calls & bookings, enquiries, new customers, sales, new Google reviews (local businesses) and ad spend (with a budget),
  plus what you did. The last 6 saved months show arrows against the month before, and cost per lead / per customer (plain division, no
  benchmarks). **Copy for your monthly report** copies the `report` prompt with this month's and last month's numbers. **What to stop:** with the money and
  enquiries per channel filled in, the page says Keep, Look again or Stop by a stated sum (never after one month). Guests' numbers stay
  in the browser and move into the account with the plan; the example has 3 labelled months.
- **Wins board** (`#wins`): read and filter by channel. Demo wins are labelled "Example".
- Sign-up with email and password or Google, feedback through Prepsto ("Submit feedback" in the footer and menu opens its panel), and the Privacy & Terms page.

**For members:**
- **Desk** (`#home`): your plans with a progress ring, this week's tasks and **Your week** / **Numbers** buttons, a new-plan card, a Guru tip of the day (checked facts with
  their source), the latest wins and quick links. A plan made before signing up moves into the account automatically.
- Plans are saved with progress (done, stars, notes) on the server; edit or delete them. Up to 20 plans each.
- Post a win, clap ("This helped") for others, delete your own.

**Lifetime access, $19 once** (`server_code/lifetime_config.py`): opens every prompt in the ready playbooks. The playbook, the audit and all
tools stay free, and accounts made before the sale starts keep everything. Off until the App Secret `stripe_secret_key` is set; admins see
**Lifetime sales** in `#admin`. The server never sends a locked prompt's text.

**For admins** (`#admin`; your admin email (App Secret `admin_emails`) becomes an admin on first sign-in):
- **Overview:** people, admins, new feedback, plans saved, wins shared / hidden, prompts copied.
- **Feedback inbox:** New / Read / Done, private notes.
- **Users:** search, make admin, disable an account.
- **Wins:** hide / show again / delete any win.
- **Prompts:** which prompts are copied most (anonymous counts).
- **Demo data:** the example wins and their made-up authors; remove or reload.

## Where the facts come from

Everything in the prompts, tips and guide was checked in Oct 2026 against: Google Business Profile Help (local ranking), the Google Maps
contribution policy (fake engagement), Google Search Central ("Do you need an SEO?", helpful content), the Google Ads third-party policy,
the FTC's 2024 fake-review rule, the Ahrefs SEO pricing survey, LocaliQ/WordStream 2025 benchmarks and Meta's learning phase. Practitioner
posts on Medium are listed for tactics only. Reddit couldn't be read by the research tools, so no Reddit stories are quoted. The full list
with links is in `client_code/guide_data.py` (`SOURCES`).

The toolbox's rules, limits and field names were read on the official pages on 26 December 2026 (Google, Yelp, the FTC, the Competition Bureau,
the Government of Canada, the OQLF, Québec's statutes, the CAI). Each rule carries its link (`MG.RULES`, `MG.LISTING` in `theme/assets/mg-plus.js`)
and `MG.CHECKED` holds the date: change both together.

## Setting it up in Anvil (once)

1. In the Anvil editor: **Create app → Clone from GitHub**, and paste `https://github.com/arkulinskis/marguru`.
2. **Users** service: email + password and "Continue with Google", sign-up allowed (already set in `anvil.yaml`; check it).
3. Open the app in the editor. If it shows a **Schema Mismatch** alert, choose **"The schema of the source code is correct"** so Anvil creates the tables.
4. **Run** it and sign up with **your admin email** (App Secret `admin_emails`) straight away (that account becomes the admin).
5. **Publish** (Publish → public URL, or your own domain).

<!-- libraries:start -->
## Libraries and outside services

What this project uses besides its own code. Generated by `APP_MAKER/tools/libraries.py`; to change it, edit `APP_MAKER/libraries/catalog.py` and re-run the script.

| Name | How it gets in | Used here for |
|---|---|---|
| [YouTube embeds](https://developers.google.com/youtube/player_parameters) | Outside web service | Plays a YouTube video inside the page (the privacy-friendlier youtube-nocookie address). |
| [Google Fonts](https://fonts.google.com) | Loaded from a CDN | Instrument Sans, Instrument Serif |

**Built into the browser:** localStorage, Clipboard, File downloads (Blob), Web Animations.

**Anvil platform:** Anvil, Anvil Data Tables, Anvil Email, Anvil JS bridge (anvil.js), Anvil Secrets, Anvil Users, Anvil Google service, Anvil HTTP, Anvil timezones (anvil.tz).

**Build and test tools (not shipped):** axe-core, Node.js, Headless Chrome (DevTools Protocol), PyYAML.

<!-- libraries:end -->

## Working on it

Native Anvil Forms since Nov 2026 (branch `forms`): this folder *is* the Anvil app; pushing is the deploy. Code map: `APP_MAP.md`.

```
python tools/check.py                            # Anvil's validator, JS syntax, asset hashes, server tests -> ALL CHECKS PASSED
python -I tools/ui_test.py                       # smoke test in the local Anvil App Server (Docker): every page, desktop + phone
python tools/assets.py                           # after changing a file in theme/assets (cache-busting hashes in anvil.yaml)
```

## Project layout

```
client_code/    startup.py, router.py (addresses), state.py, auth.py, mg.py (Python side of the playbook engine), guide_data.py,
                Layouts/Shell, Pages/ (Landing, Build, Plan, Home, Guide, Math, Wins, Auth, Profile, Admin), Items/, Dialogs/PostWin
                book.py (one plan plus its worksheets, wherever they're kept), Components/ (AuditBox, OneThing)
server_code/    Plans, Scores, Worksheets (table worksheets), Packs (the ready playbooks), Lifetime + lifetime_config, Wins, Admin
theme/assets/   mg-steps.js (30-minute versions, French pairs), mg-plus.js (all toolbox logic, pure functions), mg-nd.js (the 3D workbench)
                mg.js (the playbook engine, window.MG: profile choices, the 8 stages, every prompt, tips; unchanged from the
                JS version), app.css (tokens + pages + role layer), app-kit.js, icons.css, theme.css, legal-kit.js, icons
server_code/    common.py, Accounts.py, Feedback.py, Admin.py, DemoData.py, legal_server.py, Plans.py, Wins.py, Stats.py, seo_routes.py
tools/          check.py, assets.py, build_icons.py, make_icons.py, ui_test.py + ui/smoke.js, live/drive.mjs, testing/
```
