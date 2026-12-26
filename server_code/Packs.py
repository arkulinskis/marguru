"""Ready playbooks for one kind of business (2026-12-26): restaurants, salons, trades.

The core playbook (theme/assets/mg.js) stays free. These extra prompts are written for one trade; their text lives here,
on the server, because they are what the one-time price unlocks: a text that ships in the page's JavaScript can't be
locked. `free: True` prompts are always sent whole, so everyone can judge the quality first.

{brief} {name} {what} {where} {voice} {customer} {edge} {price} {ask} are filled in the browser (MG.fillPack), with the
same words the core playbook uses. `fr` = the task for the French half of a pair, written in French first.
RULES for a new prompt: no promised results, no facts without a primary source (guide_data.py SOURCES), no reward for a
review and no picking of happy customers, [brackets] for anything the owner must supply.
"""
from typing import Any

import anvil.server
import anvil.users

from . import common as C
from . import Lifetime

REVIEW_LINE = ("Follow Google's review rules: ask every guest the same way, offer nothing in return, don't ask for five stars, a dish or a name "
               "to be mentioned, and don't ask people to write while they're still here.")


def _p(id, group, title, time, why, get, nxt, text, fr, free=False):
    return {"id": id, "group": group, "title": title, "time": time, "why": why, "get": get, "next": nxt, "text": text, "fr": fr, "free": free}


RESTAURANT = [
    _p("r-photo-plan", "Food photos", "Plan one hour of food photos", "15 min",
       "A phone, a window and a list beat a random picture taken during service. The list is what gets skipped.",
       "A one-hour plan: which dishes, in what order, at which table, and where each photo will be used.",
       "Do it on a quiet afternoon. The photo shot list in Marguru shows how to hold the phone for each kind of picture.",
       "Act as a food photographer who shoots small restaurants with a phone.\n\n{brief}\n\nPlan one hour of photos in our own dining room, by daylight, with no equipment.\n"
       "Dishes I can prepare for it: [list 5 to 8 dishes]\nQuiet hours with daylight: [for example Tuesday, 2 to 4 pm]\n\nWHAT I NEED\n"
       "1. Which 5 dishes to shoot and in what order, starting with the ones that fade fastest (foam, ice, fried food). One reason each.\n"
       "2. For each dish: angle (from above, at 45 degrees, or straight on), what else is on the table, and what to leave out.\n"
       "3. Two pictures without food: one of hands at work, one of the room.\n"
       "4. Where each photo goes: Google profile, website, menu, social post. Don't use one photo everywhere.\n"
       "5. A checklist for the person holding the phone, short enough to read once.\nThe plates must look like what a guest really gets: no props that aren't served, no portions that aren't real.\n{ask}",
       "Donne le plan de l'heure de photos en français pour l'équipe en cuisine, avec des consignes courtes : quoi préparer, quand, sur quelle table.", True),
    _p("r-captions", "Food photos", "Write captions that make people hungry, without the clichés", "15 min",
       "Most food captions could belong to any restaurant. A caption works when it says something only your kitchen knows.",
       "Three captions per photo: one plain, one with a story, one that asks for a visit.",
       "Paste your favourite into Check a draft before you post it.",
       "Act as a copywriter who has worked in a kitchen.\n\n{brief}\n\nMy photos:\n1. [dish, what's in it, one thing people don't know about it]\n2. [dish ...]\n3. [dish ...]\n\n"
       "For each photo write three captions:\nA. Plain: what it is, what's in it, the price. Two sentences.\nB. A small true story: who makes it, when, why it's on the menu. Use only what I wrote above.\n"
       "C. A reason to come this week, with the day and the hours.\n\nRULES\n- No \"mouth-watering\", \"delicious\", \"culinary\", \"indulge\" or \"treat yourself\". Describe the food so the reader can tell how it tastes.\n"
       "- No invented origins, awards or health claims.\n- One emoji at most, and up to three hashtags people nearby really use.\nVoice: {voice}.\n{ask}",
       "Pour chaque photo, écris trois légendes comme les écrirait quelqu'un du quartier. Nomme le plat comme sur la carte. Évite « à s'en lécher les doigts », « saveurs authentiques » et « éveillez vos papilles »."),
    _p("r-photo-alt", "Food photos", "Pick the ten photos for your Google profile", "20 min",
       "Google suggests at least three photos each of the outside, the inside, the food and the team. Sort yours and the missing group shows at once.",
       "A gap list and an order for your next ten photos.",
       "Delete your own blurry or outdated photos, then add two new ones a week.",
       "Act as an editor choosing pictures for a restaurant's Google Business Profile.\n\n{brief}\n\nPhotos on my profile now (what each one shows, and how old it is):\n[list them, one per line]\n\n"
       "WHAT I NEED\n1. Sort them: outside, inside, food and drink, people at work, team. Count each group. Google suggests at least three per group.\n"
       "2. Which to remove from my own uploads because they show something that has changed (old menu, old prices, old room), and why.\n"
       "3. The next ten photos to take, in order, starting with the emptiest group.\n4. What a first-time guest still can't tell from these pictures: how to get in, where to sit with a stroller, how busy it is, how big the plates are.\n"
       "Judge only what I listed. Don't guess what the pictures look like.\n{ask}",
       "Rédige en français la liste des dix prochaines photos, une ligne chacune, prête à envoyer à la personne qui les prendra."),
    _p("r-menu-words", "Menu posts", "Rewrite your menu descriptions", "30 min",
       "A menu gives each dish only a few words. Good ones say what's on the plate and save the server ten explanations a night.",
       "Every dish in 6 to 14 plain words, with allergens flagged for you to confirm.",
       "Update the printed menu, your website and the menu on your Google profile on the same day, so the prices match.",
       "Act as a menu editor for a small restaurant.\n\n{brief}\n\nMy menu (name, what's in it, price):\n[paste one section at a time]\n\nWHAT I NEED\n"
       "1. For every dish, a description of 6 to 14 words: main ingredient first, then how it's cooked, then the one thing that makes it ours. Keep the name.\n"
       "2. A list of dishes whose name alone doesn't tell a guest what they'll get.\n3. A separate list of likely allergens per dish, headed \"CONFIRM WITH THE KITCHEN\". Never present it as checked.\n"
       "4. Questions a server would be asked about each dish that the text still doesn't answer.\n\nNo \"fresh\", \"homemade\", \"local\", \"organic\" or a place of origin unless I wrote it: those are claims people can check.\nVoice: {voice}.\n{ask}",
       "Écris chaque description en français comme on la lirait sur une carte d'ici : ingrédient principal d'abord, cuisson ensuite, jamais de traduction mot à mot. Garde le même prix dans les deux langues."),
    _p("r-week-menu", "Menu posts", "Turn this week's menu into five posts", "20 min",
       "The menu is a week of content that is already written. It only needs to be cut up and dated.",
       "Five short posts with days, one for each reason people come in.",
       "Post them on your Google profile and one social account. Skip a day rather than post something out of date.",
       "Act as the person who writes for a neighbourhood restaurant.\n\n{brief}\n\nThis week:\n- Specials: [dish, price, days]\n- Changes: [new, back, or last week of ...]\n- Hours that differ: [ ... ]\n- Something from the kitchen this week: [ ... ]\n\n"
       "Write five posts, one per day, each under 60 words:\n1. The special, with price and days.\n2. One dish that's leaving or coming back.\n3. Someone or something from the kitchen.\n4. A useful one: when it's quiet, how to book, where to park, what kids eat.\n5. The weekend, with real hours.\n\n"
       "For each: the text, which photo to use, and the date after which it's wrong and should come down. Leave the phone number out of the text; Google may reject posts that contain one.\nVoice: {voice}.\n{ask}",
       "Écris les cinq publications directement en français, avec les jours et les heures à la façon d'ici (« du jeudi au samedi, dès 17 h »). Pas de majuscule aux jours ni aux mois.", True),
    _p("r-lunch", "Menu posts", "Make a lunch offer people understand in one glance", "25 min",
       "Someone on a lunch break needs three answers: what, how much, how long it takes.",
       "One lunch offer, the sign for the door, a post and the line staff say.",
       "Run it for four weeks, count the lunches each day, then decide.",
       "Act as an adviser to a small restaurant that wants a fuller lunch.\n\n{brief}\n\nFacts:\n- Lunch hours: [ ... ]\n- Dishes the kitchen can serve in under [10] minutes: [ ... ]\n- What each costs us in ingredients: [ ... ]\n- Who is around at noon: [offices, a school, a worksite ...]\n\n"
       "WHAT I NEED\n1. Two possible lunch offers built only from those dishes. For each: price, what's left after ingredients, and what could go wrong in the kitchen.\n2. Your pick, with the reason.\n"
       "3. The door sign: at most 12 words, with price and hours.\n4. A post of 40 words.\n5. One sentence staff can say to someone who looks at the menu outside.\n6. What to count each day for four weeks, and the number at which we should stop.\nShow the sums. Don't assume how many people will come.\n{ask}",
       "Rédige l'affiche et la publication en français d'abord. Sur une affiche au Québec, le français doit occuper au moins deux fois plus de place que l'autre langue : propose une mise en page qui le respecte."),
    _p("r-ask", "Reviews", "Ask every table for a review, politely", "15 min",
       "It's tempting to ask only the tables that smiled. Google's rules want everyone asked the same way, so make it a routine.",
       "Words for the bill, for a message after a booking, and a small card.",
       "Pick one place to ask and do it for a month. Leave Yelp out: Yelp asks businesses not to request reviews.",
       "Act as a restaurant manager who hates pushy requests.\n\n{brief}\n\nOur review link: [paste it]\n\n" + REVIEW_LINE + "\n\nWrite:\n"
       "1. A card that goes with the bill, at most 20 words, with room for a QR code. It invites people to write later, at home.\n2. A message for guests who booked online and agreed to hear from us, sent the next day, at most 40 words.\n"
       "3. What a server can say in one breath, and what they should never say.\n4. How we make sure everyone is asked, including the table whose main course was late.\n5. A note for staff explaining why there's no contest and no target number.\nVoice: {voice}.\n{ask}",
       "Écris la carte et le message en français avec un « vous » chaleureux. Dis « laisser un avis », pas « donner un review »."),
    _p("r-reply", "Reviews", "Answer the review about slow service", "15 min",
       "The reply isn't for the person who complained. It's for the next hundred who read it before booking.",
       "A calm answer, a private follow-up and one thing to change.",
       "Wait an hour, read it out loud, then post it. Check the facts with whoever worked that evening.",
       "Act as the owner of a restaurant: calm, fair, brief.\n\n{brief}\n\nThe review:\n[paste it, without the person's name]\n\nWhat really happened, as far as we know:\n[ ... ]\n\n"
       "WHAT I NEED\n1. A public reply of at most 60 words: thank them, name the exact problem, say what we did or will do (only what I wrote above), and invite them to contact us at [email or phone].\n"
       "2. The same reply for the case where the review is unfair. Correct one fact politely and don't argue.\n3. A private message if they write to us.\n4. One question for our next team meeting.\n\n"
       "Don't offer a discount or a free meal in the public reply, don't mention anything personal about the guest, and don't promise something I haven't written.\nVoice: {voice}.\n{ask}",
       "Réponds en français à un avis écrit en français : court, concret, sans formule toute faite comme « nous sommes désolés que votre expérience n'ait pas été à la hauteur de vos attentes ».", True),
    _p("r-themes", "Reviews", "Find out what your reviews keep saying", "25 min",
       "One review is an opinion. The same remark in six of them is a decision waiting for you.",
       "The three things guests repeat, in their own words, and what to do about each.",
       "Use the words guests praise in your description and posts. Fix one complaint before you ask for more reviews.",
       "Act as an analyst who reads restaurant reviews.\n\n{brief}\n\nOur last 20 to 30 reviews, with month and stars, names removed:\n[paste them]\n\n"
       "WHAT I NEED\n1. A table: theme, how many reviews mention it, one short quote, good or bad. Count, don't estimate. Leave out themes with one mention.\n"
       "2. The three things people praise, in the exact words they use.\n3. The complaint that comes back most and the smallest change that would fix it.\n4. Is anything different in the last three months?\n"
       "5. Two sentences for our Google description, built from what people really say, with no quotes and no star numbers.\nIf there are too few reviews to conclude something, say so.\n{ask}",
       "Si des avis sont en français, cite-les tels quels, sans les traduire. Rédige les deux phrases de description directement en français."),
    _p("r-quiet", "Quiet nights", "Fill one quiet night without a discount", "30 min",
       "A discount costs you on every table, also the ones that would have come anyway. A reason to come doesn't.",
       "Three ideas for one night, the sums for the best one, and four weeks of wording.",
       "Choose one night and one idea. Give it four weeks before you judge it.",
       "Act as an adviser who knows small restaurants and distrusts discounts.\n\n{brief}\n\nFacts:\n- The quiet night: [Tuesday]\n- Guests that night now, on average: [ ... ]\n- Seats: [ ... ]   - Staff on that night: [ ... ]\n- What the kitchen likes cooking and can prepare ahead: [ ... ]\n- What happens in the neighbourhood that night: [ ... ]\n\n"
       "WHAT I NEED\n1. Three ideas that give people a reason to come that night, without lowering prices: a dish that exists only then, one long table, something shared with a neighbour's business.\n"
       "2. For each: extra cost, extra work and the number of extra guests needed to cover it. Show the sum.\n3. Your pick for our size.\n4. Wording for four weeks: one line for the menu, one Google post and one social post a week.\n"
       "5. The date we decide, and the number that means \"stop\".\nIf it involves a draw or a prize, say so clearly and tell me to check the contest rules where we are.\nVoice: {voice}.\n{ask}",
       "Trouve à la soirée un nom français court qui sonne bien dit à voix haute, puis écris les quatre semaines de publications en français d'abord.", True),
    _p("r-regulars", "Quiet nights", "Write to regulars you haven't seen in a while", "20 min",
       "Someone who liked your place may simply have forgotten it. A short, personal note is a fair way to find out.",
       "Two short messages and a list of who should get them.",
       "Send only to people who agreed to hear from you, and check that the unsubscribe link works.",
       "Act as the owner of a restaurant writing to people they know.\n\n{brief}\n\nWho gets it: guests who agreed to receive messages from us and haven't booked for [3] months.\nWhat's new since then: [a dish, a person, the terrace, new hours]\n\n"
       "WHAT I NEED\n1. An email of at most 80 words with a subject line under 40 characters. No discount. One piece of news, one reason to come this month, one way to book.\n2. The same as a text message under 160 characters, with our name in it.\n"
       "3. A version for someone who used to come with family.\n4. A checklist before sending: did they agree, is there an unsubscribe link, are our name and address in it, are the hours right.\n5. Who to leave out.\n"
       "Don't pretend to remember details I haven't given you.\nVoice: {voice}.\n{ask}",
       "Écris le courriel en français comme un mot laissé sur une table : deux ou trois phrases courtes, un « vous », aucune formule d'infolettre. L'objet fait moins de 40 caractères."),
    _p("r-group", "Quiet nights", "Get group bookings from people nearby", "30 min",
       "One table of twelve on a quiet night equals six couples. The offices, clubs and schools around you are a short list.",
       "Ten kinds of groups to approach, one simple group menu and the first message.",
       "Contact three this week, by name and in person if you can.",
       "Act as the person in charge of bookings at a small restaurant.\n\n{brief}\n\nFacts:\n- Largest table we can set: [ ... ]\n- Nights we want filled: [ ... ]\n- Dishes that work for 8 or more at once: [ ... ]\n- Around us within ten minutes' walk: [offices, clubs, schools, theatres ...]\n\n"
       "WHAT I NEED\n1. Ten kinds of groups that could come on those nights, with the reason they meet. Only from what I listed or what is usual in a neighbourhood like ours; don't invent names.\n"
       "2. One group menu: three courses with a choice of two, price per person, what's included, how long ahead to confirm. Show what's left after ingredients if I give you the costs.\n"
       "3. A first message of at most 90 words, written to one person, not to \"whom it may concern\".\n4. What to say when they ask for a discount.\n5. A one-page sheet with the details they always ask: allergies, separate bills, deposit, cancelling.\nVoice: {voice}.\n{ask}",
       "Écris le premier message en français pour une personne précise. Prévois la question des factures séparées et du pourboire, telle qu'on la pose ici."),
]

BEAUTY = [
    _p("b-before", "Photos", "Show before and after, fairly", "20 min", "A pair of pictures shows what an adjective can only claim, if the light and the angle are the same.",
       "A routine for taking pairs, a permission text and captions.", "Take three pairs this week. Post only the ones where the person said yes in writing.",
       "Act as a salon owner who documents work honestly.\n\n{brief}\n\nServices I want to show: [ ... ]\nWhere the light is best: [ ... ]\n\nWHAT I NEED\n1. A two-minute routine for a before and after pair: same spot, same height, same light, no filter.\n"
       "2. A short permission text a client can accept by message, naming where the photo will appear and how to have it removed.\n3. Three captions per pair: what we did, how long it took, what it costs from. No promises that it will look the same on someone else.\n4. What not to write about skin, hair or health.\nVoice: {voice}.\n{ask}",
       "Rédige le texte d'autorisation en français simple : où la photo sera publiée, pendant combien de temps, comment la faire retirer.", True),
    _p("b-gap", "Bookings", "Fill tomorrow's empty chair", "15 min", "A cancelled hour is gone tonight. A waiting list turns it into a message.",
       "A waiting list that clients join themselves, and three short messages.", "Ask every client this week if they'd like to be on the list. Write down that they said yes.",
       "Act as the front desk of a small salon.\n\n{brief}\n\nHow we book today: [phone, app, paper]\nHours that stay empty most: [ ... ]\n\nWHAT I NEED\n1. How to run a waiting list for short-notice places with what we already use.\n2. The sentence we use to invite people onto it, including what they'll receive and how to stop.\n"
       "3. Three messages for a free place tomorrow, under 160 characters each, with service, time and price.\n4. A fair rule for who gets the place.\n5. What to write down for a month to see if it works.\nVoice: {voice}.\n{ask}",
       "Écris les trois textos en français, avec l'heure au format « 14 h 30 » et le prix au format « 65 $ »."),
    _p("b-prices", "Bookings", "Explain your prices before people ask", "25 min", "\"It depends\" leaves people guessing. A range with reasons lets them decide.",
       "A price list with ranges and one line on what changes the price.", "Put it on your website and your booking page on the same day.",
       "Act as a plain-spoken salon owner.\n\n{brief}\n\nMy services with lowest and highest price and time:\n[ ... ]\n\nWHAT I NEED\n1. A price list: service, from, to, how long, and one line on what makes it cost more.\n2. The three questions people ask before booking, answered in two sentences each.\n"
       "3. How to say that prices are going up, in 40 words, without apologising twice.\n4. What a new client should send us before the first visit.\nUse only my numbers.\nVoice: {voice}.\n{ask}",
       "Rédige la grille de prix en français avec « à partir de » et une ligne claire sur ce qui fait varier le prix."),
    _p("b-rebook", "Clients", "Help clients come back on time", "20 min", "It's easy to lose track of the weeks. A date in the calendar solves it for both of you.",
       "The right interval per service, the words at the till and one reminder.", "Offer the next date before the client pays, every time, for a month.",
       "Act as a salon manager.\n\n{brief}\n\nServices and how long the result lasts in our experience: [ ... ]\n\nWHAT I NEED\n1. A table: service, sensible interval, what the client notices when it's time.\n2. A sentence for the till that offers a date without pressure.\n"
       "3. A reminder for people who agreed to messages, under 40 words, and when to send it.\n4. What to do after the second reminder without an answer (nothing is a valid answer).\nVoice: {voice}.\n{ask}",
       "Écris le rappel en français, chaleureux et bref, avec un « vous » et sans fausse urgence."),
    _p("b-team", "Clients", "Introduce the people who do the work", "25 min", "A client spends an hour with a person, not with a logo. A first name alone doesn't help them choose.",
       "A short profile for each person, written from their own answers.", "Let each person approve their text and photo before it goes online.",
       "Act as an editor writing short portraits.\n\n{brief}\n\nAnswers from the team (what they like doing most, what they're good at, days they work, one thing outside work they want to share):\n[ ... ]\n\nWHAT I NEED\n1. A profile of 40 to 60 words per person, in the third person, from their answers only.\n"
       "2. One line for the booking page: \"Book with [name] if you want ...\".\n3. A first post for each, with a photo idea.\n4. A list of claims in their answers that need proof, such as certificates or years.\nVoice: {voice}.\n{ask}",
       "Rédige chaque portrait en français à partir des réponses, sans les traduire mot à mot. Demande à la personne quel accord elle préfère."),
    _p("b-quiet", "Bookings", "Give Tuesday morning its own reason", "25 min", "Lower prices on slow days may only move your regulars. A different service has a chance with different people.",
       "Three ideas for slow hours with the sums.", "Try one for four weeks and count new clients, not only full chairs.",
       "Act as an adviser to a small salon.\n\n{brief}\n\nSlow hours: [ ... ]\nWho lives or works nearby at that time: [ ... ]\nServices that need one person only: [ ... ]\n\nWHAT I NEED\n1. Three ideas for those hours that aren't a discount.\n2. For each: cost, time, and the number of bookings that pays for it. Show the sum.\n"
       "3. A post and a door sign for the best one.\n4. How to tell after four weeks whether it brought new people or moved old ones.\nVoice: {voice}.\n{ask}",
       "Écris l'affiche en français : au plus douze mots, avec le jour, l'heure et le prix."),
]

TRADES = [
    _p("t-quote", "Quotes", "Send a quote people can say yes to", "25 min", "Parts and a total don't answer what the customer will ask: what happens, when, and what could change the price.",
       "A one-page quote template and the message that goes with it.", "Use it for your next three quotes and compare how fast people answer.",
       "Act as a tradesperson who wins work with clear quotes.\n\n{brief}\n\nA real job I quoted: [what, where, price, how long]\n\nWHAT I NEED\n1. A one-page quote template: what we'll do, what we won't, when, price with taxes shown, what could change it, how to accept.\n"
       "2. The message that goes with it, under 60 words.\n3. A follow-up after five days without an answer, friendly, once.\n4. What to say when someone has a cheaper quote.\nMark anything that depends on local rules, such as deposits, licence numbers or cancellation rights, with CHECK LOCALLY.\nVoice: {voice}.\n{ask}",
       "Rédige le modèle de soumission en français d'ici : « soumission », « main-d'œuvre », « taxes en sus » ou « taxes incluses ».", True),
    _p("t-done", "Proof", "Turn a finished job into a page and a post", "20 min", "A photo without words tells Google and the reader little. \"Leaking shower fixed in Verdun\" says it all.",
       "A short job story for your website, a Google post and photo captions.", "Do it for one job a week. Leave out the address and anything that identifies the customer.",
       "Act as a web writer for a trades business.\n\n{brief}\n\nThe job: [problem, what we found, what we did, how long, rough price range]\nPhotos: [what each shows]\n\nWHAT I NEED\n1. A page of 150 to 250 words: the problem in the customer's words, what caused it, what we did, how to avoid it. The title names the job and the area, not the street.\n"
       "2. A Google post of 60 words.\n3. A caption per photo.\n4. A list of details to remove for privacy.\nUse only what I gave you. No \"best\", no invented numbers.\nVoice: {voice}.\n{ask}",
       "Rédige la page en français avec les mots qu'un client taperait dans Google, pas ceux du métier."),
    _p("t-missed", "Calls", "Stop losing the calls you can't answer", "20 min", "You're under a sink when the phone rings. The caller can try the next number, or hear when you'll call back.",
       "A voicemail text, an automatic reply and the five questions to ask first.", "Call your own number from another phone and listen to what customers hear.",
       "Act as the office of a one-person trades business.\n\n{brief}\n\nWhen I can call back: [ ... ]\nWhat counts as an emergency for us: [ ... ]\n\nWHAT I NEED\n1. A voicemail greeting under 20 seconds that says when I call back and what to leave.\n2. An automatic text under 160 characters.\n"
       "3. Five questions that tell me if a job fits, in the order to ask them.\n4. A polite no for jobs we don't do.\n5. What to say to a real emergency, including when they should call emergency services or their utility instead of me.\nOnly promise the times I gave you.\nVoice: {voice}.\n{ask}",
       "Écris le message d'accueil en français d'abord, puis en anglais, pour qu'il tienne en moins de trente secondes en tout."),
    _p("t-neighbours", "Local", "Tell the street you're working there", "15 min", "While your van is parked outside, the neighbours can see you at work. They only need your name.",
       "A door card, a sign for the site and what to say to people who stop.", "Ask the customer first. Respect every \"no flyers\" sign.",
       "Act as a small trades business that's considerate of the street.\n\n{brief}\n\nThe job and how long we're there: [ ... ]\n\nWHAT I NEED\n1. A card for the ten nearest doors, at most 45 words: who we are, what we're doing, how long, whom to call if we're in the way.\n2. A sign for the site with name, trade and phone.\n"
       "3. What to answer when a neighbour asks for a price on the pavement.\n4. A note asking the customer's permission.\nNo discounts \"for neighbours only today\".\nVoice: {voice}.\n{ask}",
       "Écris la carte en français d'abord. Si l'affiche a deux langues au Québec, le français prend au moins deux fois plus de place."),
    _p("t-season", "Local", "Write the reminder for the right month", "20 min", "Your customers don't know when to service things. You do.",
       "A 12-month calendar of reminders and the first two messages.", "Put the dates in your calendar and send only to people who agreed to hear from you.",
       "Act as a tradesperson planning a year of useful reminders.\n\n{brief}\n\nJobs that depend on the season where we work: [ ... ]\n\nWHAT I NEED\n1. A calendar: month, what to check, what goes wrong if people wait, what we charge. Only from the jobs I listed.\n2. The next two messages, under 80 words each: one thing people can check themselves, then how to book.\n"
       "3. The same two as Google posts.\n4. Which months to send nothing.\nNo scare stories. Mark anything about safety with CHECK, so I confirm it before sending.\nVoice: {voice}.\n{ask}",
       "Écris les rappels en français pour le climat et le calendrier d'ici, sans dramatiser."),
    _p("t-review", "Proof", "Ask for a review after every job", "15 min", "The day after is a good moment: the repair still holds and the van is gone.",
       "One message, one follow-up and a routine you'll keep.", "Put it at the end of your invoicing routine so nobody is skipped.",
       "Act as a tradesperson who finds asking awkward.\n\n{brief}\n\nOur review link: [paste it]\n\n" + REVIEW_LINE.replace("guest", "customer").replace("a dish or a name", "a service or a name").replace("while they're still here", "while you're still at their door") + "\n\nWrite:\n1. A text for the day after, under 40 words.\n2. One reminder a week later, and then nothing.\n"
       "3. A line for the invoice.\n4. How to make sure every customer gets it, including the difficult job.\nVoice: {voice}.\n{ask}",
       "Écris le texto en français avec « vous ». Dis « laisser un avis »."),
]

PACKS: Any = [
    {"id": "restaurant", "name": "Restaurant playbook", "for": "food", "icon": "bell", "line": "Food photos, menu posts, reviews and quiet nights, for any restaurant, café or bar.", "prompts": RESTAURANT,
     "note": "Works with any booking system or none. From the same maker as Marguru: PlanPlate, an app for running a restaurant. You don't need it for this playbook."},
    {"id": "beauty", "name": "Salon playbook", "for": "beauty", "icon": "brush", "line": "Before and after photos, empty chairs, prices and clients who come back.", "prompts": BEAUTY, "note": ""},
    {"id": "trades", "name": "Trades playbook", "for": "trades", "icon": "sliders", "line": "Quotes, missed calls, finished jobs and the street you're working on.", "prompts": TRADES, "note": ""},
]
BY_ID = {p["id"]: p for p in PACKS}
LOCKED_FIELDS = ("text", "fr")


def _open(user):
    """was_free: everything was free until the sale starts, so accounts from before keep these too."""
    return Lifetime.unlocked(user, was_free=True)


@anvil.server.callable
def list_packs():
    """The ready playbooks for the Toolbox and the Desk (public: names and counts only)."""
    return {"packs": [{"id": p["id"], "name": p["name"], "for": p["for"], "icon": p["icon"], "line": p["line"], "count": len(p["prompts"]),
                       "free": len([x for x in p["prompts"] if x["free"]])} for p in PACKS]}


@anvil.server.callable
def get_pack(pack_id):
    """One ready playbook. Public, so guests can read the free prompts; the text of the others is only sent to people who
    may use it, and `locked` says so (a page can hide a button, only the server can keep a text back)."""
    pack = BY_ID.get(pack_id) if isinstance(pack_id, str) else None
    if pack is None:
        return C.fail("We don't have that playbook.")
    may = _open(anvil.users.get_user())
    out = []
    for x in pack["prompts"]:
        d = dict(x)
        d["locked"] = not (may or x["free"])
        if d["locked"]:
            for k in LOCKED_FIELDS:
                d.pop(k)
        out.append(d)
    return C.ok(pack={"id": pack["id"], "name": pack["name"], "for": pack["for"], "line": pack["line"], "note": pack["note"], "prompts": out}, open=may)
