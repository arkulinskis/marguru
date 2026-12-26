/* mg-steps.js: words that go with the playbook in mg.js (New Dawn, 2026-12-26). Loaded after mg.js.
   MG.ONE   the 30-minute version of every prompt ("This week's one thing"): {do: [3 steps], done: how you know it's done}
   MG.PAIR  "French and English pairs": what to write in both languages, per prompt. Written in French for Québec readers,
            not translated from the English prompt. MG.pairText(id) = the shared rules + that line.
   No facts here that need a source, except where a source id from mg-plus.js RULES or guide_data.py SOURCES is named. */
(function () {
  'use strict';
  var MG = window.MG;

  MG.ONE = {
    brief: { do: ['Copy the prompt and paste it into a new chat (or a Project) in your AI.', 'Answer its 7 questions in plain words. "I don\'t know" is an answer.', 'Save the improved brief it writes somewhere you can find it.'], done: 'You have one page about your business that you can paste into any chat.' },
    customer: { do: ['Think of your last three good customers and write one line about each.', 'Paste the prompt, then those three lines under it.', 'Pick one profile and copy it into a note called "Who we write for".'], done: 'One customer profile is saved, in words a real customer would use.' },
    offer: { do: ['Paste the prompt and read the ten one-liners out loud.', 'Cross out every line a competitor could also say.', 'Put the survivor at the top of your website or your social profile.'], done: 'One sentence that only you could say is online.' },
    competitors: { do: ['Pick one competitor, not three.', 'Read their ten newest reviews and note what people praise and what they complain about.', 'Paste your notes under the prompt and ask for one gap.'], done: 'You can finish this sentence: "They don\'t, we do."' },
    plan90: { do: ['Paste the prompt with your real hours per week.', 'Delete everything that doesn\'t fit those hours.', 'Put only the first two weeks in your calendar.'], done: 'Two weeks of tasks are in your calendar, and nothing else.' },
    gbp: { do: ['Search your own business name on Google and open your profile.', 'Fix the hours and the main category first.', 'Paste the prompt, take the description, and put it in your profile.'], done: 'Hours, main category and description are right today. Photos can wait for another week.' },
    reviews: { do: ['Copy your review link: open your Business Profile, Read reviews, Get more reviews.', 'Paste the prompt and choose one short message.', 'Send it to the last five customers who agreed to hear from you, whoever they are. Don\'t pick only the happy ones.'], done: 'Five people have your link.' },
    replies: { do: ['Open your reviews and copy the five newest without an answer.', 'Paste them under the prompt.', 'Change one thing in every reply so it sounds like you, then post them.'], done: 'Your five newest reviews have an answer.' },
    posts: { do: ['Pick one real thing that happens this week.', 'Paste the prompt and ask only for that one post.', 'Add a photo you took yourself, and publish it.'], done: 'One post with your own photo is on your profile.' },
    citations: { do: ['Write your name, address, phone and hours once, exactly as they should appear.', 'Search your phone number and open the first five listings.', 'Correct the ones that differ, or note where the correction is made.'], done: 'Five listings match, character for character.' },
    homepage: { do: ['Open your homepage on your phone and look for five seconds.', 'Paste the text into the prompt and take only the new top section.', 'Replace the headline and the main button.'], done: 'A stranger can tell what you do, where, and what to press.' },
    onepage: { do: ['Paste the prompt and ask for the first three sections only.', 'Fill in the [brackets] with your real prices and hours.', 'Put the text in a free page builder, even without photos.'], done: 'The words for the first screen of your page exist.' },
    landing: { do: ['Copy the words of the ad you run, or plan to run.', 'Paste them into the prompt.', 'Check that the headline promises the same thing as the ad.'], done: 'A page draft says exactly what the ad says.' },
    faq: { do: ['Write down the five questions people asked you most this month.', 'Paste them under the prompt and ask for those five only.', 'Correct the answers and put them on your site or in a pinned post.'], done: 'Five real questions have public answers.' },
    product: { do: ['Pick the one product that sells most.', 'Paste its page into the prompt.', 'Replace the title and the first two lines. Leave the rest for later.'], done: 'Your best product has a clearer title and opening.' },
    keywords: { do: ['Type what you sell into Google and write down the suggestions it offers.', 'Paste them under the prompt.', 'Choose the three searches of people who are ready to buy.'], done: 'You have three searches, and you know which page should answer each.' },
    titles: { do: ['Open your home page and your two main service pages.', 'Paste their titles into the prompt.', 'Change those three titles in your website builder.'], done: 'Three pages have a title that says what they are about.' },
    article: { do: ['Pick one question you have answered in person this month.', 'Record yourself answering it for three minutes, or type it as you would say it.', 'Paste that into the prompt and ask for an outline only.'], done: 'You have an outline built on your own words.' },
    areas: { do: ['List the towns where you worked in the last three months.', 'Cross out the ones where you have no photo and no story.', 'Paste the list and ask for a draft for the best one.'], done: 'One area has a page draft with a real job in it.' },
    links: { do: ['List three suppliers or neighbours who have a website.', 'Check whether they have a partners or stockists page.', 'Send one of the short emails.'], done: 'One friendly email is sent.' },
    gplan: { do: ['Choose one service to advertise. Only one.', 'Paste the prompt and ask for one ad group.', 'Write down the daily budget. Don\'t launch today.'], done: 'You have one service, one area and one daily budget on paper.' },
    rsa: { do: ['Name the one service this ad is for.', 'Paste the prompt and take the headlines.', 'Run them through Check a draft: 30 characters is the limit, and claims need proof.'], done: 'Eight headlines fit and you could prove every one.' },
    negatives: { do: ['Paste the prompt.', 'Cross out any word a good customer might type.', 'Add the rest to your campaign as negative keywords.'], done: 'Your ad no longer shows for "jobs" and "free", unless you want it to.' },
    searchterms: { do: ['Open the Search terms report for the last 7 days.', 'Paste the 20 terms that cost the most into the prompt.', 'Block the ones that have nothing to do with you.'], done: 'The money going to wrong searches is a known number.' },
    feed: { do: ['Export your five best sellers.', 'Paste them into the prompt.', 'Change those five titles only.'], done: 'Five products have titles people would search for.' },
    lsa: { do: ['Open Google\'s Local Services Ads page and check your category and area.', 'If you qualify, paste the prompt for the list of documents.', 'Put the documents you already have in one folder.'], done: 'You know if it is open to you. Yes or no is both fine.' },
    angles: { do: ['Paste the prompt.', 'Choose three angles that are clearly different.', 'Take the photo or film the first three seconds of one of them.'], done: 'One angle has a real picture from your business.' },
    ugc: { do: ['Paste the prompt and choose the shortest script.', 'Film it three times on your phone, near a window.', 'Keep the second take. It usually sounds most like you.'], done: 'One 20-second video is on your phone.' },
    metatest: { do: ['Paste the prompt and read only the budget sums.', 'Decide which result can happen often enough for your money.', 'Write down the date when you will judge it.'], done: 'You have one goal and one judging date.' },
    calendar: { do: ['Paste the prompt and ask for one week, not thirty days.', 'Cross out anything you can\'t photograph this week.', 'Schedule two posts.'], done: 'Two posts are scheduled.' },
    repurpose: { do: ['Describe one job, order or customer from this week in five lines.', 'Paste it into the prompt.', 'Publish one of the five results.'], done: 'Something that really happened is online.' },
    welcome: { do: ['Paste the prompt and ask for the first email only.', 'Cut it to 100 words.', 'Set it to send when someone signs up.'], done: 'New subscribers get one honest hello.' },
    winback: { do: ['List ten customers you haven\'t seen for a while and who agreed to hear from you.', 'Paste the prompt and take the short message.', 'Send it to those ten, one by one, with their first name.'], done: 'Ten people heard from you.' },
    seasons: { do: ['Look at last year\'s sales and circle the two best months.', 'Paste the prompt and add those two months.', 'Put one preparation date in your calendar.'], done: 'The next busy season has a start date.' },
    tracking: { do: ['Put a sheet next to the phone: "How did you hear about us?"', 'Ask the next ten customers and tick the answer.', 'Paste the prompt when you want the rest of the setup.'], done: 'Ten customers told you where they came from.' },
    utm: { do: ['Paste the prompt with your website address.', 'Use the tagged link for your Google profile button.', 'Use another one in your Instagram bio.'], done: 'Two links tell you where people came from.' },
    economics: { do: ['Write down your average sale and what it costs you to deliver it.', 'Paste the prompt with those two numbers.', 'Write the most you can pay per customer on a sticky note.'], done: 'You know the number above which an ad loses money.' },
    report: { do: ['Fill in last month under Numbers.', 'Press "Copy for your monthly report" and paste it into your AI.', 'Choose one of its three actions, not three.'], done: 'One decision for next month is written down.' },
    agency: { do: ['Paste the prompt and choose five questions.', 'Ask them in your next call and write down the answers.', 'Ask whose name the accounts will be in.'], done: 'You know who would own your accounts.' }
  };

  /* French first, for Québec. The shared rules, then one line for the task. */
  var FR_RULES = [
    'DEUX VERSIONS, FRANÇAIS D\'ABORD',
    'Nos clients sont au Québec et lisent le français ou l\'anglais. Pour tout ce qu\'un client va lire :',
    '1. Rédige d\'abord la version française, directement en français, comme quelqu\'un d\'ici. Ce n\'est pas une traduction : change l\'angle, l\'exemple ou le jeu de mots si ça sonne plus juste.',
    '2. Rédige ensuite la version anglaise à partir de mes informations, sans suivre le français mot à mot.',
    '3. Français du Québec, simple et correct : courriel, infolettre, fin de semaine, rabais, magasiner. Vouvoie les clients, sauf si je te demande de les tutoyer. Évite les anglicismes et les tournures traduites (« nous sommes excités de », « faire du sens »).',
    '4. Écris les prix comme 18 $ ou 4,50 $, les heures comme 14 h 30, et les citations entre guillemets « ».',
    '5. Les limites de caractères valent pour chaque version séparément. Le français est souvent plus long : raccourcis l\'idée, pas les mots.',
    '6. S\'il manque une information, laisse des [crochets] dans les deux versions. N\'invente rien.'
  ];
  MG.PAIR = {
    brief: 'Garde mon dossier en deux langues : le résumé et le dossier amélioré, en français puis en anglais, avec les mots que nos clients emploient dans chaque langue.',
    customer: 'Pour chaque profil, donne les mots exacts qu\'une personne francophone taperait ou dirait, puis ceux d\'une personne anglophone. Ce ne sont pas toujours les mêmes besoins ni les mêmes endroits.',
    offer: 'Écris les phrases d\'accroche et les offres dans les deux langues. Les dix phrases françaises doivent être de vraies formules d\'ici, pas les dix anglaises traduites.',
    competitors: 'Note dans quelle langue chaque concurrent répond aux avis et affiche ses prix. Une lacune peut n\'exister que dans une langue.',
    plan90: 'Prévois dans le plan le temps de rédiger et de relire les deux versions, et indique quels textes sortent en français d\'abord.',
    gbp: 'Rédige la description et la liste des services dans les deux langues, 750 caractères au maximum par description. Le nom de l\'entreprise reste identique partout.',
    reviews: 'Rédige le texto, le courriel, la carte et la phrase du personnel dans les deux langues. En français, demande un « avis », pas une « review » ni un « commentaire cinq étoiles ».',
    replies: 'Réponds à chaque avis dans la langue où il a été écrit. Ne traduis que si je te le demande.',
    posts: 'Pour chaque publication, donne le texte français puis le texte anglais. Le bouton et la photo sont les mêmes.',
    citations: 'Donne le bloc nom, adresse, téléphone une seule fois : il ne se traduit pas. Écris les heures et la courte description dans les deux langues.',
    homepage: 'Rédige le titre, le sous-titre et le bouton du haut de la page dans les deux langues. Le bouton français commence par un verbe : Réserver, Commander, Appeler.',
    onepage: 'Rédige chaque section dans les deux langues et propose où placer le choix FR / EN pour que la version française soit aussi facile à trouver.',
    landing: 'Rédige la page complète dans les deux langues. La promesse française doit répéter la promesse de l\'annonce française, pas celle de l\'annonce anglaise.',
    faq: 'Donne les questions comme elles se posent vraiment dans chaque langue, puis les réponses. Une question peut n\'exister que dans une langue.',
    product: 'Rédige le titre, les avantages, la description et le bloc de livraison dans les deux langues, avec les unités et les tailles d\'ici.',
    keywords: 'Fais deux listes séparées : les recherches en français d\'ici et les recherches en anglais. Ne traduis pas une liste pour obtenir l\'autre.',
    titles: 'Donne un titre et une description par page et par langue, avec le nombre de caractères de chaque version.',
    article: 'Rédige le plan et l\'article en français d\'abord. Pour l\'anglais, garde mes exemples mais réécris l\'introduction pour des lecteurs anglophones.',
    areas: 'Rédige la page du secteur dans les deux langues, avec le nom des lieux comme les gens d\'ici les disent.',
    links: 'Rédige le courriel dans la langue du destinataire. Donne les deux versions si tu ne la connais pas.',
    gplan: 'Prévois un groupe d\'annonces par langue, avec ses propres mots-clés. Les mots-clés français ne sont pas la traduction des mots-clés anglais.',
    rsa: 'Rédige 15 titres et 4 descriptions en français (30 et 90 caractères au maximum), puis 15 titres et 4 descriptions en anglais. Cherche des formules courtes qui se disent ici.',
    negatives: 'Donne une liste de mots à exclure par langue : emploi, salaire, gratuit et formation en français, puis leurs équivalents utiles en anglais.',
    searchterms: 'Trie les recherches françaises et anglaises séparément, et dis-moi si une langue coûte plus cher par demande que l\'autre.',
    feed: 'Rédige les titres et les descriptions de produits dans les deux langues, pour deux flux séparés.',
    lsa: 'Explique-moi tout en anglais. Rédige dans les deux langues seulement la courte présentation que les clients verront.',
    angles: 'Pour chaque angle, écris l\'accroche, le texte et le titre en français puis en anglais. Remplace une référence culturelle qui ne se transporte pas.',
    ugc: 'Écris les répliques en français parlé d\'ici, puis en anglais. Le texte à l\'écran doit exister dans les deux langues.',
    metatest: 'Dis-moi s\'il vaut mieux séparer les langues avec mon budget. Rédige les textes d\'annonces dans les deux langues.',
    calendar: 'Pour chaque publication, donne la légende française puis la légende anglaise. Les deux paraissent en même temps.',
    repurpose: 'Donne chaque format dans les deux langues. Raconte la même histoire, avec les mots de chaque langue.',
    welcome: 'Rédige chaque courriel dans les deux langues, objet compris, avec le lien de désabonnement dans la langue du message.',
    winback: 'Rédige le rappel, le message de retour et la carte de recommandation dans les deux langues.',
    seasons: 'Tiens compte des moments d\'ici : relâche, Saint-Jean-Baptiste, vacances de la construction, rentrée, Action de grâces, temps des Fêtes. Donne chaque idée de campagne avec un titre français et un titre anglais.',
    tracking: 'Explique-moi tout en anglais. Rédige dans les deux langues la question « Comment avez-vous entendu parler de nous ? ».',
    utm: 'Ajoute la langue au nom de campagne (fr ou en) pour savoir quelle version amène des clients.',
    economics: 'Ces calculs sont pour moi : réponds en anglais. Si nous vendons dans les deux langues, demande-moi les chiffres de chacune.',
    report: 'Le rapport est pour moi : réponds en anglais. Compare les résultats en français et en anglais si je les donne.',
    agency: 'Ajoute deux questions : qui rédige en français, et qui relit le français avant la publication ?'
  };
  MG.pairText = function (id, line) {
    var t = line || MG.PAIR[id] || 'Donne en français puis en anglais tout ce qu\'un client va lire.';
    return '\n\n' + FR_RULES.join('\n') + '\n\nPOUR CETTE TÂCHE : ' + t + '\n\nExplain things to me in English. Everything a customer reads comes in both versions, French first.';
  };
})();
