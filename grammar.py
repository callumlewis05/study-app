"""Grammar notes for the built-in French subject, Cours 1-18 (shown in the Grammar tab).

Each topic has:
  c     course number
  t     title
  sum   one-line summary (shown when the topic is collapsed)
  body  list of blocks, rendered in order (build them with the helpers below):
          heading("Sub-heading")                         {"h": ...}
          para("Paragraph")                              {"p": ...}
          bullets("item", ...)                           {"list": [...]}
          table([header...], [row...], ...)              {"table": [...]}, first row = header
          examples(["français", "English"], ...)         {"ex": [...]}, example sentences
          tip("...")                                     helpful hint
          warn("...")                                    common mistake
  quiz  [["question", "answer"], ...]  self-test, answers hidden until revealed

Inline markup: **bold**, *italic*. ✗ marks a wrong form, ✓ the right one.
"""


def heading(text):
    return {"h": text}


def para(text):
    return {"p": text}


def bullets(*items):
    return {"list": list(items)}


def table(*rows):
    return {"table": [list(row) for row in rows]}


def examples(*pairs):
    return {"ex": [list(pair) for pair in pairs]}


def tip(text):
    return {"tip": text}


def warn(text):
    return {"warn": text}


GRAMMAR = [
    # ───────────────────────────── Cours 1 ─────────────────────────────
    {
        "c": 1,
        "t": "Être & avoir (present)",
        "sum": "The two core verbs: être (to be) for identity and states, avoir (to have) for possession and age.",
        "body": [
            para(
                "**Être** (to be) and **avoir** (to have) are irregular, so learn them by heart. Later they are also the "
                "helper verbs for the passé composé, so you will use them constantly."
            ),
            table(
                ["", "être (to be)", "avoir (to have)"],
                ["je / j'", "je **suis**", "j'**ai**"],
                ["tu", "tu **es**", "tu **as**"],
                ["il / elle / on", "il **est**", "il **a**"],
                ["nous", "nous **sommes**", "nous **avons**"],
                ["vous", "vous **êtes**", "vous **avez**"],
                ["ils / elles", "ils **sont**", "ils **ont**"],
            ),
            heading("When to use être"),
            bullets(
                "**Name / identity**: Je **suis** Paul. C'**est** Marie.",
                "**Nationality**: Je **suis** française. Il **est** suisse.",
                "**Profession** (no article): Elle **est** architecte.",
                "**Marital status**: Il **est** marié. Je **suis** célibataire.",
                "**Description & feelings**: Nous **sommes** fatigués. Vous **êtes** en retard.",
            ),
            heading("When to use avoir"),
            bullets(
                "**Age**: J'**ai** 30 ans.",
                "**Possession & family**: Elle **a** deux enfants. Tu **as** une voiture ?",
                "**Fixed expressions**: avoir faim (be hungry), avoir soif (be thirsty), avoir chaud / froid (feel hot / cold), "
                "avoir peur (be afraid), avoir raison (be right).",
            ),
            warn(
                "English says *I am 30*, *I am hungry*, *I am cold*. French uses **avoir** for all three: "
                "J'**ai** 30 ans, j'**ai** faim, j'**ai** froid. *Je suis 30 ans* ✗"
            ),
            heading("Negation"),
            para(
                "Put **ne … pas** around the verb. **ne** becomes **n'** before a vowel: "
                "Je **ne** suis **pas** marié. Je **n'**ai **pas** d'enfant."
            ),
            tip(
                "After a negative, **un / une / des** usually become **de / d'**: J'ai **un** frère → Je n'ai pas **de** frère. "
                "This does not happen with être: Ce n'est pas **un** problème."
            ),
            examples(
                ["Je suis anglais et j'habite à Genève.", "I'm English and I live in Geneva."],
                ["Elle a vingt-cinq ans.", "She is 25."],
                ["Nous ne sommes pas en retard.", "We aren't late."],
                ["Vous avez des enfants ?", "Do you have children?"],
            ),
        ],
        "quiz": [
            ["Complete: Nous ___ (être) suisses.", "sommes"],
            ["Translate: I am 40 years old.", "J'ai quarante ans."],
            ["Make negative: J'ai une voiture.", "Je n'ai pas de voiture."],
        ],
    },
    {
        "c": 1,
        "t": "Tu or vous? + aller",
        "sum": "Choosing between informal tu and formal or plural vous, and conjugating aller.",
        "body": [
            para(
                "French has two words for *you*. A wrong choice won't cause a disaster, but it can sound rude "
                "or oddly distant."
            ),
            table(
                ["", "TU", "VOUS"],
                ["Who", "**one** person you know well", "a stranger, someone you respect, or **any group**"],
                [
                    "Examples",
                    "family, friends, partner, children, classmates",
                    "shopkeepers, a teacher, a doctor, an older person, new colleagues",
                ],
                ["Verb", "tu **vas**", "vous **allez**"],
            ),
            para(
                "**Vous** is always used for more than one person, even close friends: Vous allez bien, les enfants ?"
            ),
            tip(
                "If unsure, use **vous** and let the other person propose *On peut se tutoyer ?* (Shall we use tu?). "
                "The verbs are **tutoyer** (to use tu) and **vouvoyer** (to use vous)."
            ),
            heading("Aller (to go): irregular"),
            table(
                ["Singular", "Plural"],
                ["je **vais**", "nous **allons**"],
                ["tu **vas**", "vous **allez**"],
                ["il / elle / on **va**", "ils / elles **vont**"],
            ),
            para("**aller** is also used for health and wellbeing: *Ça va ?* literally means *Is it going?*"),
            heading("Asking how someone is"),
            examples(
                ["Ça va ? · Ça va bien, merci !", "How are things? · Fine, thanks! (informal, very common)"],
                ["Comment vas-tu ?", "How are you? (tu)"],
                ["Comment allez-vous ?", "How are you? (vous)"],
                ["Et toi ? / Et vous ?", "And you?"],
            ),
            para(
                "Possible answers: Très bien · Bien · Pas mal (not bad) · Comme ci, comme ça (so-so) · Pas très bien."
            ),
        ],
        "quiz": [
            ["Tu or vous? Talking to the baker.", "vous"],
            ["Tu or vous? Talking to your two best friends.", "vous (more than one person)"],
            ["Complete: Ils ___ (aller) au cinéma.", "vont"],
        ],
    },
    # ───────────────────────────── Cours 2 ─────────────────────────────
    {
        "c": 2,
        "t": "à / de + place (direction & origin)",
        "sum": "How à (to/at) and de (from/of) merge with le and les.",
        "body": [
            para(
                "**à** means *to* or *at*. **de** means *from* or *of*. When they meet the articles **le** or **les**, "
                "they merge into one word. **la** and **l'** never merge."
            ),
            table(
                ["", "+ le", "+ la", "+ l'", "+ les"],
                ["à", "**au**", "à la", "à l'", "**aux**"],
                ["de", "**du**", "de la", "de l'", "**des**"],
            ),
            heading("Going to / being at: à"),
            examples(
                ["Je vais au cinéma.", "I'm going to the cinema. (le cinéma)"],
                ["Elle est à la gare.", "She's at the station. (la gare)"],
                ["Nous allons à l'école.", "We're going to school. (l'école)"],
                ["Ils vont aux toilettes.", "They're going to the toilet. (les toilettes)"],
            ),
            heading("Coming from: de"),
            examples(
                ["Je viens du bureau.", "I'm coming from the office. (le bureau)"],
                ["Tu viens de la poste ?", "Are you coming from the post office?"],
                ["Elle arrive de l'aéroport.", "She's arriving from the airport."],
            ),
            heading("Cities and countries"),
            bullets(
                "**City** (no article): **à** Paris, **à** Genève / **de** Paris, **de** Genève.",
                "**Feminine countries** (most end in -e): **en** France, **en** Suisse / **de** France.",
                "**Masculine countries**: **au** Canada, **au** Japon / **du** Canada.",
                "**Plural countries**: **aux** États-Unis / **des** États-Unis.",
            ),
            warn("*à le* and *de le* never appear. They must become **au** and **du**: *à le parc* ✗ → **au parc** ✓."),
        ],
        "quiz": [
            ["Complete: Je vais ___ parc.", "au"],
            ["Complete: Il vient ___ États-Unis.", "des"],
            ["Complete: Nous sommes ___ piscine.", "à la"],
        ],
    },
    {
        "c": 2,
        "t": "aller · venir · arriver · partir · prendre",
        "sum": "Verbs of movement: aller, venir, partir and prendre are irregular; arriver is a regular -er verb.",
        "body": [
            table(
                ["", "aller (go)", "venir (come)", "arriver (arrive)", "partir (leave)", "prendre (take)"],
                ["je", "vais", "viens", "arrive", "pars", "prends"],
                ["tu", "vas", "viens", "arrives", "pars", "prends"],
                ["il / elle", "va", "vient", "arrive", "part", "prend"],
                ["nous", "allons", "venons", "arrivons", "partons", "prenons"],
                ["vous", "allez", "venez", "arrivez", "partez", "prenez"],
                ["ils / elles", "vont", "**viennent**", "arrivent", "partent", "**prennent**"],
            ),
            heading("Patterns to notice"),
            bullets(
                "**partir**: the singular loses the **t** of the stem (je pars, tu pars) but il **part** keeps it; the plural keeps it everywhere.",
                "**venir**: the stem changes to **vien-** in the singular, and **ils viennent** has a double **n**.",
                "**prendre**: nous **pren**ons, vous **pren**ez have one n; ils **prenn**ent has two.",
            ),
            heading("Which preposition?"),
            bullets(
                "aller **à** / arriver **à** + destination: Je vais **à** Lyon. J'arrive **à la** gare.",
                "venir **de** / partir **de** + starting point: Je viens **de** Londres. Le train part **de** Genève.",
                "partir **pour** / **à** + destination: Je pars **pour** Paris demain.",
            ),
            tip(
                "**prendre** is the verb for transport (prendre le train, le bus, un taxi) and also for ordering food or drink "
                "(Je **prends** un café)."
            ),
            examples(
                ["Je pars à 8 h et j'arrive au bureau à 9 h.", "I leave at 8 and arrive at the office at 9."],
                ["D'où venez-vous ? · Je viens d'Italie.", "Where are you from? · I'm from Italy."],
                ["Nous prenons le bus pour aller au centre.", "We take the bus to get to the centre."],
            ),
        ],
        "quiz": [
            ["Complete: Elles ___ (venir) de Lyon.", "viennent"],
            ["Complete: Tu ___ (partir) quand ?", "pars"],
            ["Complete: Nous ___ (prendre) le métro.", "prenons"],
        ],
    },
    {
        "c": 2,
        "t": "Pourquoi / comment / pour + infinitif",
        "sum": "Asking why and how, answering with pour + infinitive, and choosing en or à for transport.",
        "body": [
            heading("Three ways to ask a question"),
            table(
                ["Style", "Example"],
                ["Intonation (spoken, casual)", "Tu vas à la gare **pourquoi** ?"],
                ["est-ce que (neutral, safe)", "**Pourquoi est-ce que** tu vas à la gare ?"],
                ["Inversion (formal, written)", "**Pourquoi vas-tu** à la gare ?"],
            ),
            heading("Pourquoi ? → pour + infinitive (purpose)"),
            para(
                "Answer *why* with **pour** + infinitive (*in order to*) or with **parce que** + a full sentence (*because*)."
            ),
            examples(
                [
                    "Pourquoi est-ce que tu vas à la gare ? · Pour prendre le train.",
                    "Why are you going to the station? · To catch the train.",
                ],
                [
                    "Pourquoi tu restes à la maison ? · Parce que je suis malade.",
                    "Why are you staying home? · Because I'm ill.",
                ],
            ),
            warn(
                "English *to* for a purpose is **pour**, not à: *Je vais à la poste à acheter des timbres* ✗ → "
                "Je vais à la poste **pour** acheter des timbres ✓."
            ),
            heading("Comment ? → means of transport"),
            table(
                ["EN: you're inside it", "À: you sit on it, or use your body"],
                ["en voiture, en train, en avion", "à vélo, à moto"],
                ["en bus, en métro, en taxi, en bateau", "à pied, à cheval"],
            ),
            tip(
                "Memory hook: if you get **into** it, use **en**. If you get **on** it, or it's your own feet, use **à**."
            ),
        ],
        "quiz": [
            ["Complete: Je vais au travail ___ vélo.", "à"],
            ["Complete: Elle va à Paris ___ train.", "en"],
            ["Answer with a purpose: Pourquoi vas-tu à la boulangerie ?", "Pour acheter du pain."],
        ],
    },
    {
        "c": 2,
        "t": "Prepositions of place",
        "sum": "Saying where things are: sur, sous, dans, devant, derrière, à côté de, en face de…",
        "body": [
            table(
                ["Preposition", "Meaning", "Example"],
                ["sur", "on", "Le sac est **sur** la table."],
                ["sous", "under", "Le chat est **sous** le lit."],
                ["dans", "in", "Les clés sont **dans** mon sac."],
                ["devant", "in front of", "Il attend **devant** le cinéma."],
                ["derrière", "behind", "Le parking est **derrière** l'hôpital."],
                ["entre", "between", "La poste est **entre** la banque et le café."],
                ["à côté de", "next to", "La banque est **à côté du** supermarché."],
                ["en face de", "opposite", "La pharmacie est **en face de la** gare."],
                ["près de / loin de", "near / far from", "J'habite **près de l'**aéroport."],
            ),
            heading("Prepositions ending in de"),
            para(
                "**à côté de, en face de, près de, loin de** end in **de**, so the de + article merging rule applies:"
            ),
            table(
                ["", "Example"],
                ["de + le → **du**", "à côté **du** restaurant"],
                ["de + la → de la", "en face **de la** piscine"],
                ["de + l' → de l'", "à côté **de l'**école"],
                ["de + les → **des**", "près **des** toilettes"],
            ),
            tip("Ask with **Où est… ?** or **Où se trouve… ?** and answer with **Il / Elle est…** or **C'est…**."),
            examples(
                [
                    "Où est la pharmacie ? · Elle est en face de la gare.",
                    "Where's the pharmacy? · It's opposite the station.",
                ],
                ["Le café est entre le musée et la banque.", "The café is between the museum and the bank."],
            ),
        ],
        "quiz": [
            ["Complete: Le café est en face ___ musée.", "du"],
            ["Translate: The cat is under the table.", "Le chat est sous la table."],
            ["Complete: J'habite près ___ aéroport.", "de l'"],
        ],
    },
    # ───────────────────────────── Cours 3 ─────────────────────────────
    {
        "c": 3,
        "t": "Giving directions",
        "sum": "Directions use vous + the present tense (or the imperative), mostly of regular -er verbs.",
        "body": [
            para(
                "To give directions, French usually uses the **present tense with vous**. It sounds polite and natural. "
                "The imperative (*Tournez !*) is also fine."
            ),
            heading("Regular -er verbs"),
            para(
                "Remove **-er** from the infinitive and add the ending. Most direction verbs work this way: "
                "tourner, continuer, traverser, monter, passer."
            ),
            table(
                ["Subject", "Ending", "tourner"],
                ["je", "-e", "tourn**e**"],
                ["tu", "-es", "tourn**es**"],
                ["il / elle", "-e", "tourn**e**"],
                ["nous", "-ons", "tourn**ons**"],
                ["vous", "-ez", "tourn**ez**"],
                ["ils / elles", "-ent", "tourn**ent**"],
            ),
            tip("**-e, -es, -e, -ent** are all pronounced the same, so in speech only nous and vous sound different."),
            heading("Useful phrases"),
            examples(
                ["Vous prenez la deuxième rue à gauche.", "You take the second street on the left."],
                ["Vous continuez tout droit jusqu'au feu.", "You carry on straight ahead to the traffic lights."],
                ["Vous traversez la place.", "You cross the square."],
                ["Vous tournez à droite au coin.", "You turn right at the corner."],
                ["C'est à dix minutes à pied.", "It's a ten-minute walk."],
                ["Excusez-moi, il y a une pharmacie par ici ?", "Excuse me, is there a pharmacy around here?"],
            ),
            heading("Irregular verbs to watch"),
            bullets(
                "**suivre** (follow): je suis, tu suis, il suit, nous suivons, vous **suivez**, ils suivent. *Suivez la rue principale.*",
                "**descendre** (go down, an -re verb): je descends, il descend, vous **descendez**. *Vous descendez l'escalier.*",
                "**sortir** (go out): je sors, il sort, vous **sortez**. *Vous sortez du métro.*",
            ),
            warn("**je suis** means both *I am* (être) and *I follow* (suivre). The context tells you which."),
        ],
        "quiz": [
            ["Complete: Vous ___ (tourner) à gauche.", "tournez"],
            ["Translate: Carry on straight ahead.", "Vous continuez tout droit. / Continuez tout droit."],
            ["Complete: Vous ___ (suivre) la rue.", "suivez"],
        ],
    },
    {
        "c": 3,
        "t": "Telling the time & dates",
        "sum": "Il est… for the time, à for 'at', le + number + month for dates.",
        "body": [
            para(
                "Ask **Quelle heure est-il ?** and answer **Il est…** + number + **heure(s)**. One o'clock is singular: "
                "*Il est une heure*."
            ),
            table(
                ["Time", "Everyday style", "Official (24 h)"],
                ["8:00", "huit heures", "huit heures"],
                ["8:15", "huit heures **et quart**", "huit heures quinze"],
                ["8:30", "huit heures **et demie**", "huit heures trente"],
                ["8:45", "neuf heures **moins le quart**", "huit heures quarante-cinq"],
                ["8:50", "neuf heures **moins dix**", "huit heures cinquante"],
                ["12:00", "**midi**", "douze heures"],
                ["0:00", "**minuit**", "zéro heure"],
                ["13:00", "une heure **de l'après-midi**", "treize heures"],
                ["20:00", "huit heures **du soir**", "vingt heures"],
            ),
            tip(
                "The 24-hour clock is standard for timetables, appointments and opening hours. It's written **13 h**, **20 h 30**."
            ),
            heading("At, from… to, around"),
            bullets(
                "**à** + time: Le cours commence **à** 18 h.",
                "**de … à …**: Je travaille **de** 8 h **à** 17 h.",
                "**vers** + time (around): J'arrive **vers** 9 h.",
                "**pile** (exactly): à 8 heures **pile**.",
            ),
            warn(
                "After heure(s) write **et demie** with an **-e**, but after midi and minuit write **et demi**: "
                "midi et demi, minuit et demi."
            ),
            heading("Dates"),
            bullets(
                "**le** + number + month: **le** 20 décembre, **le** 3 mai.",
                "The 1st is **le premier**: le premier janvier. Every other day uses the normal number (le deux, le trois…).",
                "Months and days take **no capital letter**: lundi 4 mars.",
                "**en** + month or year: **en** septembre, **en** 1956.",
                "Seasons: **en** été, **en** automne, **en** hiver, but **au** printemps.",
            ),
            examples(
                [
                    "Quelle est la date aujourd'hui ? · C'est le lundi 12 mai.",
                    "What's the date today? · It's Monday 12 May.",
                ],
                ["Mon anniversaire, c'est le premier avril.", "My birthday is on 1 April."],
                [
                    "Le magasin ouvre à neuf heures et ferme à dix-neuf heures.",
                    "The shop opens at 9 am and closes at 7 pm.",
                ],
            ),
        ],
        "quiz": [
            ["Say 7:45 in everyday style.", "Il est huit heures moins le quart."],
            ["Say the date: 1 January.", "le premier janvier"],
            ["Complete: Les fleurs arrivent ___ printemps.", "au"],
        ],
    },
    # ───────────────────────────── Cours 4 ─────────────────────────────
    {
        "c": 4,
        "t": "Partitive articles",
        "sum": "du, de la, de l', des = 'some': used for amounts you don't count.",
        "body": [
            para(
                "French needs an article where English often has none. *I eat bread* is Je mange **du** pain. "
                "The partitive means an unspecified amount of something."
            ),
            table(
                ["Noun", "Article", "Examples"],
                ["masculine", "**du**", "du pain, du café, du sucre"],
                ["feminine", "**de la**", "de la viande, de la confiture, de la farine"],
                ["vowel / mute h", "**de l'**", "de l'eau, de l'huile, de l'ail"],
                ["plural", "**des**", "des œufs, des pommes de terre"],
            ),
            heading("Two cases where it shrinks to de / d'"),
            bullets(
                "**After a negative**: Je ne mange pas **de** viande. Il ne boit pas **d'**eau. Je n'ai pas **de** pommes de terre.",
                "**After a quantity**: un peu **de** sucre, beaucoup **de** lait, trop **de** sel, une bouteille **d'**huile, "
                "un kilo **de** tomates, un paquet **de** farine.",
            ),
            warn(
                "After a quantity, the noun takes no other article: *un kilo des pommes* ✗ → un kilo **de** pommes ✓."
            ),
            tip(
                "Exception: with **être**, the article stays in the negative: Ce n'est pas **du** sucre, c'est **du** sel."
            ),
            examples(
                [
                    "Pour la recette, il faut de la farine, du lait et des œufs.",
                    "For the recipe you need flour, milk and eggs.",
                ],
                [
                    "Tu veux du café ? · Non merci, je ne bois pas de café.",
                    "Would you like some coffee? · No thanks, I don't drink coffee.",
                ],
                ["J'achète un pot de confiture et beaucoup de fruits.", "I'm buying a jar of jam and lots of fruit."],
            ),
        ],
        "quiz": [
            ["Complete: Je bois ___ eau.", "de l'"],
            ["Make negative: Il mange de la viande.", "Il ne mange pas de viande."],
            ["Complete: un paquet ___ farine", "de"],
        ],
    },
    {
        "c": 4,
        "t": "à + shop / chez + person",
        "sum": "Go to a place with à; go to a person, or the person's shop, with chez.",
        "body": [
            para(
                "Use **à** (+ article) with a **place or shop**, and **chez** with a **person**, including the person who "
                "runs the shop."
            ),
            table(
                ["Place → à", "Person → chez"],
                ["à la boulangerie", "chez le boulanger"],
                ["à la boucherie", "chez le boucher"],
                ["à la pharmacie", "chez le pharmacien"],
                ["au marché", "chez le primeur"],
                ["à l'hôpital", "chez le médecin"],
                ["(no shop word)", "chez le coiffeur, chez le caviste, chez le fleuriste"],
            ),
            para(
                "**chez** also means *at someone's home*: chez moi (at my place), chez toi, chez Marie, chez mes parents."
            ),
            warn(
                "*à le* is always **au**: au supermarché. *chez la boulangerie* ✗ is wrong, because a shop isn't a person."
            ),
            examples(
                ["Je vais chez le coiffeur samedi.", "I'm going to the hairdresser's on Saturday."],
                ["On se retrouve chez moi ?", "Shall we meet at my place?"],
                ["Elle achète des médicaments à la pharmacie.", "She buys medicine at the pharmacy."],
            ),
        ],
        "quiz": [
            ["à or chez? Je vais ___ boulangerie.", "à la"],
            ["à or chez? Je vais ___ dentiste.", "chez le"],
            ["Translate: I'm going home.", "Je rentre chez moi."],
        ],
    },
    {
        "c": 4,
        "t": "The imperative (orders, advice, instructions)",
        "sum": "Giving instructions: the tu / nous / vous forms of the present, with no subject pronoun.",
        "body": [
            para(
                "The imperative is used for orders, advice, instructions and invitations. Take the present tense of "
                "**tu**, **nous** or **vous** and drop the pronoun."
            ),
            table(
                ["", "parler", "finir", "prendre", "aller"],
                ["(tu)", "**parle**", "finis", "prends", "**va**"],
                ["(nous)", "parlons", "finissons", "prenons", "allons"],
                ["(vous)", "parlez", "finissez", "prenez", "allez"],
            ),
            para("The **nous** form means *let's…*: **Partons !** (Let's go!) **Mangeons !** (Let's eat!)"),
            warn(
                "**-er verbs and aller drop the -s in the tu form**: tu parles → **Parle !** · tu vas → **Va !** "
                "Other verbs keep it: **Finis ! Prends ! Fais !**"
            ),
            heading("Recipes and written instructions"),
            para(
                "Recipes and notices often use the **infinitive** instead: *Verser la farine. Casser les œufs. Mélanger. "
                "Laisser reposer une heure.*"
            ),
            examples(
                ["Prenez vos livres, page 12.", "Take your books, page 12."],
                ["Tournez à droite après le pont.", "Turn right after the bridge."],
                ["Viens ici !", "Come here!"],
                ["Faites cuire dix minutes.", "Cook for ten minutes."],
            ),
        ],
        "quiz": [
            ["Imperative (tu) of regarder:", "Regarde !"],
            ["Imperative (vous) of faire:", "Faites !"],
            ["'Let's leave!' in French:", "Partons !"],
        ],
    },
    # ───────────────────────────── Cours 5 ─────────────────────────────
    {
        "c": 5,
        "t": "Definite / indefinite / partitive articles",
        "sum": "le/la/les for specific things or things in general, un/une for one item, du/de la for 'some'.",
        "body": [
            table(
                ["Type", "Forms", "Use for", "Example"],
                [
                    "Definite",
                    "le, la, l', les",
                    "a specific thing, or a thing in general (likes and dislikes)",
                    "J'aime **le** fromage.",
                ],
                ["Indefinite", "un, une, des", "one countable item, or several", "Je vais prendre **une** pizza."],
                ["Partitive", "du, de la, de l', des", "an uncounted amount", "Je bois **de l'**eau."],
            ),
            heading("The golden rule with verbs"),
            table(
                ["Verbs of taste → definite", "Verbs of eating & buying → partitive / indefinite"],
                ["aimer, adorer, détester, préférer", "manger, boire, prendre, acheter, vouloir"],
                ["J'adore **le** chocolat.", "Je mange **du** chocolat."],
                ["Je déteste **les** épinards.", "Je prends **des** légumes."],
            ),
            tip(
                "*I love chocolate* is about chocolate in general, so use **le**. *I'm eating chocolate* means some of it, "
                "so use **du**."
            ),
            warn(
                "After a negative, indefinite and partitive articles become **de**: Il ne mange **jamais de** biscuits. "
                "Definite articles stay: Je n'aime pas **le** poisson."
            ),
            examples(
                ["Je n'aime pas le café, alors je prends du thé.", "I don't like coffee, so I'll have tea."],
                ["Comme dessert, je voudrais une tarte aux pommes.", "For dessert, I'd like an apple tart."],
            ),
        ],
        "quiz": [
            ["Complete: J'adore ___ pâtes.", "les"],
            ["Complete: Le soir, je mange ___ soupe.", "de la"],
            ["Complete: Je n'aime pas ___ poisson.", "le"],
        ],
    },
    {
        "c": 5,
        "t": "Ordering & paying",
        "sum": "Polite phrases for the restaurant: je voudrais, je vais prendre, l'addition.",
        "body": [
            para("Restaurant French uses a lot of fixed phrases, so learn them as whole chunks."),
            heading("What the waiter says"),
            examples(
                ["Vous désirez ?", "What would you like?"],
                ["Vous avez choisi ?", "Have you decided?"],
                ["Et pour monsieur / madame ?", "And for the gentleman / lady?"],
                ["Et comme boisson ?", "And to drink?"],
                ["La cuisson ?", "How would you like it cooked?"],
                ["Sur place ou à emporter ?", "Eat in or take away?"],
            ),
            heading("What you say"),
            examples(
                ["Je vais prendre le plat du jour.", "I'll have the dish of the day."],
                [
                    "Comme entrée, la salade, et comme plat, le poulet.",
                    "The salad as a starter and the chicken as a main.",
                ],
                ["Je voudrais une carafe d'eau, s'il vous plaît.", "I'd like a jug of water, please."],
                ["À point, s'il vous plaît.", "Medium, please."],
                ["L'addition, s'il vous plaît.", "The bill, please."],
                ["Je vous dois combien ? · 15 francs, s'il vous plaît.", "How much do I owe you? · 15 francs, please."],
                ["Je peux payer par carte ?", "Can I pay by card?"],
            ),
            heading("Politeness: the conditional"),
            para(
                "**Je veux** (I want) sounds blunt. Use the conditional instead: **je voudrais** (from vouloir) or "
                "**j'aimerais** (from aimer), both meaning *I would like*. **Pourriez-vous… ?** means *Could you…?*"
            ),
            tip("To get the waiter's attention, say **S'il vous plaît !** or **Excusez-moi !**. Never say *Garçon !*."),
        ],
        "quiz": [
            ["Make it polite: Je veux un café.", "Je voudrais un café, s'il vous plaît."],
            ["Ask for the bill.", "L'addition, s'il vous plaît."],
            ["Ask for your steak medium.", "À point, s'il vous plaît."],
        ],
    },
    # ───────────────────────────── Cours 6 ─────────────────────────────
    {
        "c": 6,
        "t": "Adjective agreement",
        "sum": "Adjectives match the noun's gender and number; colours go after the noun.",
        "body": [
            para(
                "A French adjective takes the **gender** (masculine or feminine) and **number** (singular or plural) of "
                "the noun it describes."
            ),
            table(
                ["Rule", "Masculine", "Feminine"],
                [
                    "add **-e**",
                    "gris, vert, noir, bleu, court",
                    "gris**e**, vert**e**, noir**e**, bleu**e**, court**e**",
                ],
                ["ends in -e: no change", "rouge, jaune, rose, large", "rouge, jaune, rose, large"],
                ["-er → -ère", "cher, léger", "ch**ère**, lég**ère**"],
                ["-eux → -euse", "paresseux", "paress**euse**"],
                ["-on / -en → double n", "bon, ancien", "bo**nne**, ancie**nne**"],
                ["irregular", "blanc, long, gros, beau", "**blanche**, **longue**, **grosse**, **belle**"],
            ),
            heading("Plural"),
            para(
                "Add **-s**, which is not pronounced: un pull vert → des pulls vert**s** · une jupe verte → des jupes vert**es**."
            ),
            heading("Word order"),
            para(
                "Most adjectives go **after** the noun, including **all colours, shapes and nationalities**: un pull **rouge**, "
                "une jupe **courte**, un pantalon **large**, une chemise **à rayures**."
            ),
            tip(
                "A few short, common adjectives go **before** the noun: grand, petit, bon, mauvais, beau, joli, jeune, vieux, "
                "nouveau. *une **belle** robe, un **petit** sac*."
            ),
            warn(
                "**orange**, **marron** and **bon marché** never change: des chaussures **marron**, des robes **orange**, "
                "une veste **bon marché**."
            ),
            examples(
                ["Je cherche une veste noire en cuir.", "I'm looking for a black leather jacket."],
                ["Ce pantalon est trop large.", "These trousers are too wide."],
                [
                    "Elle porte une robe longue et des chaussures blanches.",
                    "She's wearing a long dress and white shoes.",
                ],
            ),
        ],
        "quiz": [
            ["Feminine of blanc:", "blanche"],
            ["Complete: une chemise ___ (vert)", "verte"],
            ["Correct the order: une rouge robe", "une robe rouge"],
        ],
    },
    {
        "c": 6,
        "t": "porter & aimer · describing clothes",
        "sum": "Two regular -er verbs for clothes and tastes, plus en + material, à + pattern, and ce / cette / ces.",
        "body": [
            table(
                ["", "porter (wear)", "aimer (like / love)"],
                ["je / j'", "porte", "aime"],
                ["tu", "portes", "aimes"],
                ["il / elle", "porte", "aime"],
                ["nous", "portons", "aimons"],
                ["vous", "portez", "aimez"],
                ["ils / elles", "portent", "aiment"],
            ),
            para(
                "Both are regular **-er** verbs. Note **j'aime**: je becomes j' before a vowel. **aimer bien** means *to like*; "
                "**aimer** alone with a person means *to love*."
            ),
            heading("Material and pattern"),
            table(
                ["Structure", "Tells you", "Examples"],
                ["**en** + material", "what it's made of", "en laine, en coton, en soie, en cuir, en velours, en jean"],
                ["**à** + pattern", "the design", "à rayures, à carreaux, à pois"],
            ),
            heading("This / that: demonstratives"),
            table(
                ["Masculine", "Masc. + vowel", "Feminine", "Plural"],
                ["**ce** pull", "**cet** imperméable", "**cette** veste", "**ces** chaussures"],
            ),
            para("Price: Ce pull est **bon marché** (cheap). Cette robe est **chère** (expensive; *cher* agrees)."),
            heading("In the shop"),
            examples(
                ["Je peux essayer cette veste ?", "Can I try on this jacket?"],
                ["Quelle taille faites-vous ? · Je fais du 38.", "What size are you? · I'm a 38."],
                ["Où sont les cabines d'essayage ?", "Where are the fitting rooms?"],
                ["Aujourd'hui, je porte un pull en laine.", "Today I'm wearing a wool jumper."],
                ["J'aime bien cette chemise à carreaux.", "I really like this checked shirt."],
            ),
        ],
        "quiz": [
            ["Complete: Nous ___ (porter) des jeans.", "portons"],
            ["Translate: a silk scarf", "un foulard en soie"],
            ["ce, cet or cette? ___ imperméable", "cet"],
        ],
    },
    # ───────────────────────────── Cours 7 ─────────────────────────────
    {
        "c": 7,
        "t": "Possessive adjectives",
        "sum": "my, your, his/her…: the form agrees with the thing owned, not with the owner.",
        "body": [
            table(
                ["Owner", "Masc. sing.", "Fem. sing.", "Plural"],
                ["je (my)", "mon", "ma", "mes"],
                ["tu (your)", "ton", "ta", "tes"],
                ["il / elle (his / her)", "son", "sa", "ses"],
                ["nous (our)", "notre", "notre", "nos"],
                ["vous (your)", "votre", "votre", "vos"],
                ["ils / elles (their)", "leur", "leur", "leurs"],
            ),
            para("The possessive agrees with the **noun that follows**, meaning the thing owned, not the owner."),
            examples(
                ["son père", "his father OR her father (père is masculine)"],
                ["sa mère", "his mother OR her mother (mère is feminine)"],
                ["Paul aime sa sœur.", "Paul loves his sister. (sa because sœur is feminine)"],
                ["Marie et son mari", "Marie and her husband"],
            ),
            warn(
                "In English, *his* or *her* depends on the owner. In French, **son / sa** depends on the thing owned."
            ),
            heading("The vowel rule"),
            para(
                "Before a feminine word starting with a **vowel or mute h**, use **mon, ton, son** so that two vowels don't "
                "clash: **mon** amie, **ton** école, **son** histoire. *ma amie* ✗"
            ),
            tip(
                "notre, votre and leur have a single form for masculine and feminine. Only the plural changes: nos, vos, leurs."
            ),
            examples(
                ["Voici mes parents et ma sœur.", "Here are my parents and my sister."],
                ["Ils habitent avec leurs enfants.", "They live with their children."],
            ),
        ],
        "quiz": [
            ["Complete: ___ (my) amie s'appelle Léa.", "Mon"],
            ["Translate: her brother", "son frère"],
            ["Complete: Nous aimons ___ (our) maison.", "notre"],
        ],
    },
    {
        "c": 7,
        "t": "connaître vs savoir",
        "sum": "Both mean 'to know': connaître for people and places, savoir for facts and skills.",
        "body": [
            table(
                ["", "connaître", "savoir"],
                ["je", "connais", "sais"],
                ["tu", "connais", "sais"],
                ["il / elle", "conna**î**t", "sait"],
                ["nous", "connaissons", "savons"],
                ["vous", "connaissez", "savez"],
                ["ils / elles", "connaissent", "savent"],
            ),
            heading("Which one?"),
            table(
                ["connaître: be familiar with", "savoir: know a fact, know how to"],
                ["+ a person: Je **connais** Paul.", "+ infinitive (a skill): Je **sais** nager."],
                ["+ a place: Tu **connais** Genève ?", "+ que…: Je **sais** qu'il est malade."],
                [
                    "+ a thing you've experienced: Je **connais** ce restaurant.",
                    "+ question word: Je **sais** où il habite.",
                ],
            ),
            tip(
                "Quick test: if a **noun** comes straight after, it's usually **connaître**. If a **verb, que, où, comment, si…** "
                "comes after, use **savoir**."
            ),
            warn("*Je connais nager* ✗ → **Je sais nager** ✓ · *Je sais Marie* ✗ → **Je connais Marie** ✓"),
            examples(
                ["Je ne sais pas.", "I don't know."],
                ["Vous connaissez un bon dentiste ?", "Do you know a good dentist?"],
                ["Elle sait parler trois langues.", "She can speak three languages."],
            ),
        ],
        "quiz": [
            ["connaître or savoir? Je ___ jouer du piano.", "sais (savoir)"],
            ["connaître or savoir? Tu ___ mon frère ?", "connais (connaître)"],
            ["connaître or savoir? Nous ___ où est la gare.", "savons (savoir)"],
        ],
    },
    {
        "c": 7,
        "t": "Professions: masculine → feminine",
        "sum": "Spelling patterns for feminine job titles, and why there's no article after être.",
        "body": [
            table(
                ["Pattern", "Masculine", "Feminine"],
                ["+ **e**", "employé, avocat", "employé**e**, avocat**e**"],
                ["-eur → **-euse**", "vendeur, coiffeur", "vend**euse**, coiff**euse**"],
                ["-teur → **-trice**", "acteur, conducteur", "ac**trice**, conduc**trice**"],
                ["-er → **-ère**", "infirmier, boulanger", "infirmi**ère**, boulang**ère**"],
                ["-ien → **-ienne**", "mécanicien, informaticien", "mécanic**ienne**, informatic**ienne**"],
                ["ends in -e: no change", "secrétaire, comptable, dentiste", "secrétaire, comptable, dentiste"],
            ),
            para(
                "Modern French increasingly uses forms like **une ingénieure**, **une professeure**, **une auteure / autrice**. "
                "*Une médecin* is also common now."
            ),
            heading("Saying what someone does"),
            table(
                ["Structure", "Article?", "Example"],
                ["Il / Elle **est** + job", "**No** article", "Elle est médecin."],
                ["**C'est** + un / une + job", "Article needed", "C'est une infirmière."],
                ["Job + adjective", "Article needed", "C'est un bon médecin."],
            ),
            warn("*Je suis un ingénieur* ✗ → **Je suis ingénieur** ✓"),
            examples(
                [
                    "Qu'est-ce que vous faites dans la vie ? · Je suis physicienne.",
                    "What do you do for a living? · I'm a physicist.",
                ],
                [
                    "Mon frère est boulanger et ma sœur est coiffeuse.",
                    "My brother is a baker and my sister is a hairdresser.",
                ],
            ),
        ],
        "quiz": [
            ["Feminine of directeur:", "directrice"],
            ["Feminine of pharmacien:", "pharmacienne"],
            ["Correct: Il est un médecin.", "Il est médecin. / C'est un médecin."],
        ],
    },
    # ───────────────────────────── Cours 8 ─────────────────────────────
    {
        "c": 8,
        "t": "Pronominal (reflexive) verbs",
        "sum": "Verbs with a reflexive pronoun (me, te, se…), mostly daily-routine actions you do to yourself.",
        "body": [
            para(
                "A pronominal verb has an extra pronoun that refers back to the subject: **se laver** = to wash (oneself). "
                "In the infinitive the pronoun is **se**."
            ),
            table(
                ["Subject", "Pronoun", "se lever", "s'habiller"],
                ["je", "me / m'", "je **me** lève", "je **m'**habille"],
                ["tu", "te / t'", "tu **te** lèves", "tu **t'**habilles"],
                ["il / elle", "se / s'", "il **se** lève", "il **s'**habille"],
                ["nous", "nous", "nous **nous** levons", "nous **nous** habillons"],
                ["vous", "vous", "vous **vous** levez", "vous **vous** habillez"],
                ["ils / elles", "se / s'", "ils **se** lèvent", "ils **s'**habillent"],
            ),
            para("**me, te, se** become **m', t', s'** before a vowel or mute h."),
            warn(
                "**se lever** takes **è** when the ending is silent (je me l**è**ve, ils se l**è**vent) but not with nous "
                "and vous (nous nous **levons**, vous vous **levez**)."
            ),
            heading("Negation"),
            para(
                "**ne** goes before the pronoun and **pas** after the verb: Je **ne** me lève **pas** à 7 h. Il **ne** se rase **pas**."
            ),
            heading("With or without se?"),
            para(
                "Many verbs exist both ways. With **se**, you do the action to yourself. Without it, you do it to someone or "
                "something else."
            ),
            examples(
                ["Je me lave. / Je lave la voiture.", "I wash (myself). / I wash the car."],
                [
                    "Elle se réveille à 6 h. / Elle réveille les enfants.",
                    "She wakes up at 6. / She wakes the children.",
                ],
                ["Je me couche tard. / Je couche le bébé.", "I go to bed late. / I put the baby to bed."],
            ),
            tip(
                "With an infinitive, the pronoun matches the subject: Je vais **me** coucher. Tu dois **te** dépêcher."
            ),
            examples(
                [
                    "Je me réveille à 6 h 30, je me lève, je me douche et je m'habille.",
                    "I wake up at 6:30, get up, shower and get dressed.",
                ]
            ),
        ],
        "quiz": [
            ["Complete: Nous ___ (se lever) tôt.", "nous levons"],
            ["Make negative: Je me rase.", "Je ne me rase pas."],
            ["Complete: Elle ___ (s'habiller).", "s'habille"],
        ],
    },
    {
        "c": 8,
        "t": "Frequency adverbs",
        "sum": "Saying how often, from toujours to ne… jamais; the adverb goes after the verb.",
        "body": [
            table(
                ["How often", "French"],
                ["always", "toujours, tout le temps"],
                ["very often", "très souvent"],
                ["often", "souvent"],
                ["sometimes", "parfois, quelquefois, de temps en temps"],
                ["rarely", "rarement"],
                ["never", "ne… jamais"],
            ),
            heading("Position"),
            para(
                "One-word adverbs go **straight after the conjugated verb**: Il va **souvent** au cinéma. Je prends **toujours** le bus."
            ),
            para(
                "Longer expressions such as *de temps en temps* or *tout le temps* can also go at the start or the end: "
                "**De temps en temps**, je fais du sport."
            ),
            warn(
                "**jamais** needs **ne** before the verb, and it replaces pas: Il **ne** va **jamais** au cinéma. "
                "*Il ne va pas jamais* ✗. After jamais, un / du become **de**: Je ne bois jamais **de** café."
            ),
            tip("**Jamais !** on its own is a complete answer: *Tu fumes ? · Jamais !*"),
            examples(
                ["Le matin, je me lève toujours à 7 h.", "In the morning I always get up at 7."],
                ["Nous allons rarement au restaurant.", "We rarely go to restaurants."],
                ["Elle ne se maquille jamais.", "She never wears make-up."],
            ),
        ],
        "quiz": [
            ["Translate: I often go to the gym.", "Je vais souvent à la salle de sport."],
            ["Translate: He never drinks coffee.", "Il ne boit jamais de café."],
            ["Place the adverb: Je regarde la télé (rarement).", "Je regarde rarement la télé."],
        ],
    },
    # ───────────────────────────── Cours 9 ─────────────────────────────
    {
        "c": 9,
        "t": "jouer à / jouer de / faire de",
        "sum": "jouer à for sports and games, jouer de for instruments, faire de for activities.",
        "body": [
            table(
                ["Structure", "Used for", "Examples"],
                [
                    "**jouer à** (au, à la, à l', aux)",
                    "ball sports, games",
                    "jouer au football, au tennis, aux cartes, aux échecs, à la pétanque",
                ],
                [
                    "**jouer de** (du, de la, de l', des)",
                    "musical instruments",
                    "jouer du piano, de la guitare, du violon",
                ],
                [
                    "**faire de** (du, de la, de l', des)",
                    "sports & activities in general",
                    "faire du ski, du vélo, de la natation, de l'équitation, de la randonnée",
                ],
            ),
            tip(
                "Memory hook: you play **à** a game, against someone. You play **de** an instrument, because the music comes "
                "*from* it."
            ),
            table(
                ["", "faire", "jouer"],
                ["je", "fais", "joue"],
                ["tu", "fais", "joues"],
                ["il / elle", "fait", "joue"],
                ["nous", "faisons", "jouons"],
                ["vous", "**faites**", "jouez"],
                ["ils / elles", "**font**", "jouent"],
            ),
            para("**faire** is irregular: **vous faites** (not *faisez*) and **ils font**."),
            warn(
                "In the negative, faire **du** becomes faire **de**: Je **ne** fais **pas de** ski. "
                "jouer **au** stays the same: Je ne joue pas **au** tennis."
            ),
            heading("Talking about hobbies"),
            para(
                "**aimer** + definite article or + infinitive: J'aime **la** lecture. J'adore **le** jardinage. J'aime **lire**."
            ),
            examples(
                ["Le week-end, je fais de la randonnée.", "At weekends I go hiking."],
                [
                    "Ma fille joue du piano et mon fils joue au foot.",
                    "My daughter plays the piano and my son plays football.",
                ],
                ["Qu'est-ce que tu fais pendant ton temps libre ?", "What do you do in your free time?"],
            ),
        ],
        "quiz": [
            ["Complete: Il joue ___ guitare.", "de la"],
            ["Complete: Nous jouons ___ échecs.", "aux"],
            ["Make negative: Je fais du vélo.", "Je ne fais pas de vélo."],
        ],
    },
    # ───────────────────────────── Cours 10 ─────────────────────────────
    {
        "c": 10,
        "t": "Le futur proche",
        "sum": "aller + infinitive = 'going to', the everyday way to talk about the future.",
        "body": [
            para(
                "Conjugate **aller** in the present and add the **infinitive** of the main verb. It's the equivalent of "
                "English *going to*."
            ),
            table(
                ["Subject", "aller", "+ infinitive"],
                ["je", "vais", "manger"],
                ["tu", "vas", "sortir"],
                ["il / elle", "va", "partir"],
                ["nous", "allons", "voyager"],
                ["vous", "allez", "venir"],
                ["ils / elles", "vont", "rester"],
            ),
            heading("Negation"),
            para(
                "**ne … pas** goes around **aller** (the conjugated verb), not around the infinitive: Je **ne** vais **pas** partir. "
                "Vous **n'**allez **pas** venir ?"
            ),
            heading("Pronominal verbs"),
            para(
                "The reflexive pronoun stays **just before the infinitive** and matches the subject: Je vais **me** coucher. "
                "Nous allons **nous** promener. Elles ne vont pas **se** changer."
            ),
            tip(
                "Time words that go with it: ce soir, demain, ce week-end, la semaine prochaine, l'année prochaine, dans deux jours."
            ),
            para(
                "Register: the futur proche is used all the time in speech and informal writing. Formal writing often "
                "prefers the futur simple (*je mangerai*)."
            ),
            examples(
                ["Ce soir, je vais regarder un film.", "Tonight I'm going to watch a film."],
                ["Il va pleuvoir demain.", "It's going to rain tomorrow."],
                ["On va se retrouver devant le cinéma ?", "Shall we meet in front of the cinema?"],
            ),
        ],
        "quiz": [
            ["Futur proche: Nous (voyager) en Italie.", "Nous allons voyager en Italie."],
            ["Make negative: Je vais sortir.", "Je ne vais pas sortir."],
            ["Futur proche: Tu (se coucher) tard.", "Tu vas te coucher tard."],
        ],
    },
    {
        "c": 10,
        "t": "Inviting, accepting & refusing",
        "sum": "Responding to invitations politely, from an enthusiastic yes to an apologetic no.",
        "body": [
            heading("Inviting"),
            examples(
                ["Tu es libre samedi soir ?", "Are you free on Saturday evening?"],
                ["Ça te dit d'aller au cinéma ?", "Do you fancy going to the cinema?"],
                ["Je t'invite à dîner vendredi.", "I'd like to invite you to dinner on Friday."],
                ["On pourrait aller boire un verre ?", "Shall we go for a drink?"],
            ),
            table(
                ["Accepting", "Tone"],
                ["Oui, avec plaisir !", "warm and polite"],
                ["Oui, volontiers.", "gladly (polite)"],
                ["Oui, je veux bien.", "I'd like that"],
                ["Oui, ça me va. / C'est parfait.", "that works for me"],
                ["D'accord !", "OK (informal)"],
            ),
            table(
                ["Refusing", "Tone"],
                ["Désolé(e), je ne suis pas libre.", "I'm not free"],
                ["Je suis pris(e) ce soir-là.", "I'm already busy"],
                ["Je ne peux pas, j'ai une réunion.", "I can't, plus a reason"],
                ["J'ai un empêchement.", "something has come up (polite and vague)"],
                ["C'est dommage !", "what a shame"],
            ),
            tip(
                "A polite refusal usually has three parts: **apology + reason + alternative**. *Désolée, je ne peux pas samedi, "
                "j'ai un rendez-vous. Dimanche, ça te va ?*"
            ),
            warn(
                "**pris(e)** and **désolé(e)** agree with the speaker, so a woman writes *Je suis **prise** / **désolée***."
            ),
            heading("Written invitations"),
            para(
                "**Réponse souhaitée** (or RSVP) = please reply. Invitations often begin *Nous avons le plaisir de vous inviter à…*"
            ),
        ],
        "quiz": [
            ["Accept politely.", "Oui, avec plaisir ! / Oui, volontiers."],
            ["A woman says she's busy:", "Je suis prise."],
            ["Refuse and give a reason (a meeting).", "Désolé(e), je ne peux pas, j'ai une réunion."],
        ],
    },
    # ───────────────────────────── Cours 11 ─────────────────────────────
    {
        "c": 11,
        "t": "Hypotheses with si",
        "sum": "si + present → present, futur proche or imperative, for real conditions and invitations.",
        "body": [
            para(
                "**si** means *if*. For a real, likely condition, the si-clause is in the **present** and the main clause is in "
                "the **present**, the **futur proche** or the **imperative**."
            ),
            table(
                ["si-clause", "Main clause", "Use", "Example"],
                [
                    "si + present",
                    "present",
                    "habits, general truths",
                    "Si je suis libre le week-end, je retrouve mes amis.",
                ],
                ["si + present", "imperative", "advice, invitations", "Si tu es libre samedi, viens avec nous !"],
                [
                    "si + present",
                    "futur proche",
                    "a planned result",
                    "S'il pleut demain, nous allons rester à la maison.",
                ],
            ),
            para(
                "Either clause can come first: Je retrouve mes amis **si** je suis libre. There's no comma when si is in the middle."
            ),
            warn(
                "**si + il / ils → s'il / s'ils**. **si elle** and **si on** never shorten: S'il fait beau… / Si elle vient…"
            ),
            tip("Never put a future tense straight after si here: *Si je vais être libre* ✗ → **Si je suis libre** ✓."),
            examples(
                ["Si tu as faim, prends un sandwich.", "If you're hungry, have a sandwich."],
                ["S'il fait beau, on va à la plage.", "If it's nice, we go to the beach."],
                ["Si vous avez des questions, appelez-moi.", "If you have any questions, call me."],
            ),
        ],
        "quiz": [
            ["Complete: Si tu ___ (être) fatigué, repose-toi.", "es"],
            ["Complete: ___ il neige, nous faisons du ski.", "S'"],
            ["Translate: If you're free, come!", "Si tu es libre, viens !"],
        ],
    },
    {
        "c": 11,
        "t": "Imperative: irregulars, negatives & reflexives",
        "sum": "être / avoir / savoir in the imperative, negative orders, and reflexive verbs like Lève-toi !",
        "body": [
            table(
                ["Group", "tu", "nous", "vous"],
                ["-er (parler)", "parle", "parlons", "parlez"],
                ["-ir (finir)", "finis", "finissons", "finissez"],
                ["-re (attendre)", "attends", "attendons", "attendez"],
                ["faire", "fais", "faisons", "faites"],
            ),
            heading("The irregulars"),
            table(
                ["", "tu", "nous", "vous"],
                ["être", "**sois**", "**soyons**", "**soyez**"],
                ["avoir", "**aie**", "**ayons**", "**ayez**"],
                ["savoir", "**sache**", "**sachons**", "**sachez**"],
            ),
            para(
                "**Veuillez** + infinitive (from vouloir) is a very formal *please*: *Veuillez patienter.* (Please wait.)"
            ),
            heading("Negative orders"),
            para(
                "Put **ne … pas** around the verb: **Ne** parle **pas** ! **Ne** dormons **pas** ! **N'**ayez **pas** peur !"
            ),
            heading("Reflexive verbs"),
            table(
                ["Affirmative", "Negative"],
                ["Lève-**toi** !", "Ne **te** lève pas !"],
                ["Dépêchons-**nous** !", "Ne **nous** dépêchons pas !"],
                ["Asseyez-**vous** !", "Ne **vous** asseyez pas !"],
            ),
            para(
                "In the affirmative, the pronoun goes **after** the verb with a hyphen, and **te becomes toi**. In the negative, "
                "it moves back in front of the verb."
            ),
            warn(
                "The '-er drops the s' rule has one exception: before **y** or **en** the s comes back so the words "
                "link smoothly. **Vas-y !** **Penses-y !** **Achètes-en !**"
            ),
        ],
        "quiz": [
            ["Imperative (vous) of être:", "Soyez !"],
            ["Make negative: Lève-toi !", "Ne te lève pas !"],
            ["'Go on!' using aller + y (tu):", "Vas-y !"],
        ],
    },
    # ───────────────────────────── Cours 12 ─────────────────────────────
    {
        "c": 12,
        "t": "Comparatives (1): quantity",
        "sum": "plus de / moins de / autant de + noun + que, for comparing amounts.",
        "body": [
            table(
                ["Structure", "Meaning", "Example"],
                ["**plus de** + noun + **que**", "more … than", "Marie a plus de gâteau que Jules."],
                [
                    "**moins de** + noun + **que**",
                    "less / fewer … than",
                    "L'appartement a moins de pièces que la maison.",
                ],
                ["**autant de** + noun + **que**", "as much / as many … as", "Sophie a autant de fromage que Raphaël."],
            ),
            para(
                "The **de** never changes (no du / des) and becomes **d'** before a vowel: plus **d'**espace, moins **d'**argent."
            ),
            para("**que** becomes **qu'** before a vowel: plus de pièces **qu'**avant."),
            tip(
                "If the comparison is obvious, leave out the *que* part: Je veux **plus de** place. Il y a **moins de** bruit ici."
            ),
            examples(
                [
                    "Il y a plus de chambres dans la villa que dans l'appartement.",
                    "There are more bedrooms in the villa than in the flat.",
                ],
                [
                    "En ville, il y a moins d'espace qu'à la campagne.",
                    "In town there's less space than in the countryside.",
                ],
            ),
        ],
        "quiz": [
            ["Translate: more rooms than", "plus de pièces que"],
            ["Complete: J'ai ___ (as many) livres que toi.", "autant de"],
            ["Complete: Il a moins ___ argent que moi.", "d'"],
        ],
    },
    # ───────────────────────────── Cours 13 ─────────────────────────────
    {
        "c": 13,
        "t": "Comparatives (2): all forms, meilleur & mieux",
        "sum": "Comparing adjectives, adverbs, verbs and nouns, and the irregulars meilleur and mieux.",
        "body": [
            table(
                ["Comparing…", "Structure", "Example"],
                ["an adjective", "plus / moins / **aussi** + adj + que", "Jean est plus grand que Paul."],
                ["an adverb", "plus / moins / **aussi** + adv + que", "Il mange plus lentement que Paul."],
                ["a verb", "verb + plus / moins / **autant** + que", "Jean mange plus que Paul."],
                ["a noun", "plus de / moins de / **autant de** + noun + que", "Jean a plus de livres que Paul."],
            ),
            para(
                "Use **aussi** with adjectives and adverbs, and **autant** with verbs and nouns. The adjective still agrees: "
                "Marie est plus grand**e** que Paul."
            ),
            heading("Irregulars: bon → meilleur, bien → mieux"),
            table(
                ["Word", "Comparative", "Describes", "Example"],
                [
                    "bon(ne): good (adjective)",
                    "**meilleur(e)(s)**",
                    "a noun",
                    "Ce restaurant est meilleur. C'est une meilleure idée.",
                ],
                ["bien: well (adverb)", "**mieux**", "a verb", "Il cuisine mieux que moi. Je me sens mieux."],
                ["mauvais: bad (adjective)", "plus mauvais / **pire**", "a noun", "Ce film est pire que l'autre."],
                ["mal: badly (adverb)", "plus mal", "a verb", "Il chante plus mal que moi."],
            ),
            warn(
                "*plus bon* ✗ → **meilleur** ✓ · *plus bien* ✗ → **mieux** ✓. **moins bon** and **moins bien** are fine."
            ),
            tip(
                "Does the word describe a **thing** (*a good cake*)? It's an adjective, so use **meilleur**. Does it describe "
                "**how** someone does something (*she sings well*)? It's an adverb, so use **mieux**."
            ),
            para(
                "mauvais vs mal: Michel travaille **mal** (adverb: how he works). Il a de **mauvais** résultats "
                "(adjective: describes résultats)."
            ),
        ],
        "quiz": [
            ["Complete: Ce gâteau est ___ (better) que l'autre.", "meilleur"],
            ["Complete: Elle parle français ___ (better) que moi.", "mieux"],
            ["Translate: Paul is as tall as Marc.", "Paul est aussi grand que Marc."],
        ],
    },
    {
        "c": 13,
        "t": "vouloir · pouvoir · devoir",
        "sum": "Modal verbs (want, can, must), always followed by an infinitive.",
        "body": [
            table(
                ["", "vouloir (want)", "pouvoir (can)", "devoir (must)"],
                ["je", "veux", "peux", "dois"],
                ["tu", "veux", "peux", "dois"],
                ["il / elle", "veut", "peut", "doit"],
                ["nous", "voulons", "pouvons", "devons"],
                ["vous", "voulez", "pouvez", "devez"],
                ["ils / elles", "**veulent**", "**peuvent**", "**doivent**"],
            ),
            para("All three are followed by an **infinitive**:"),
            examples(
                [
                    "Il veut aller à Tahiti, mais il ne peut pas : il doit travailler.",
                    "He wants to go to Tahiti, but he can't: he has to work.",
                ],
                ["Tu peux fermer la porte ?", "Can you close the door?"],
                ["Nous devons partir à 8 h.", "We have to leave at 8."],
            ),
            warn(
                "The stem changes: je **veux** / nous **voulons** / ils **veulent**; je **peux** / ils **peuvent**; "
                "je **dois** / ils **doivent**. *je peux* and *je veux* end in **x**."
            ),
            heading("Negation"),
            para(
                "**ne … pas** goes around the modal: Je **ne** peux **pas** venir. Tu **ne** dois **pas** fumer ici (you mustn't)."
            ),
            heading("Politeness: the conditional"),
            table(
                ["Direct", "Polite (conditional)"],
                ["Je veux…", "Je **voudrais**… (I would like)"],
                ["Tu peux… ?", "Tu **pourrais**… ? (Could you…?)"],
                ["Vous pouvez… ?", "**Pourriez**-vous… ?"],
                ["Je dois…", "Je **devrais**… (I should)"],
            ),
            examples(
                ["Je voudrais prendre rendez-vous, s'il vous plaît.", "I'd like to make an appointment, please."],
                ["Est-ce que je pourrais déplacer mon rendez-vous ?", "Could I reschedule my appointment?"],
            ),
        ],
        "quiz": [
            ["Complete: Ils ___ (pouvoir) venir.", "peuvent"],
            ["Make polite: Je veux un rendez-vous.", "Je voudrais un rendez-vous."],
            ["Translate: We must leave.", "Nous devons partir."],
        ],
    },
    # ───────────────────────────── Cours 14 ─────────────────────────────
    {
        "c": 14,
        "t": "Describing people & plurals",
        "sum": "être for build and general look, avoir for hair and eyes, and how nouns and adjectives form plurals.",
        "body": [
            table(
                ["Verb", "For", "Examples"],
                [
                    "**être** + adjective",
                    "height, build, hair colour, personality",
                    "Il est grand et mince. Elle est blonde. Il est chauve.",
                ],
                [
                    "**avoir les** + noun + adjective",
                    "hair, eyes",
                    "Il a les cheveux courts et bouclés. Elle a les yeux bleus.",
                ],
                ["**avoir un / une** + noun", "features", "Il a une barbe. Elle a des taches de rousseur."],
                ["**porter**", "glasses, accessories", "Elle porte des lunettes / des lentilles."],
            ),
            para("**cheveux** is always plural: Ses cheveux **sont** longs."),
            tip(
                "Hair is **châtain** (chestnut brown) or **brun** (dark); eyes are **marron** (brown). marron never agrees: "
                "Elle a les yeux **marron**."
            ),
            heading("Plurals of nouns & adjectives"),
            table(
                ["Ending", "Plural", "Examples"],
                ["most words", "+ **s**", "grand → grands · une robe → des robes"],
                [
                    "-al",
                    "→ **-aux**",
                    "animal → animaux · normal → normaux (but: bals, carnavals, festivals, récitals)",
                ],
                ["-eau / -au / -eu", "+ **x**", "chapeau → chapeaux · beau → beaux · jeu → jeux"],
                ["-s / -x / -z", "no change", "une souris → des souris · un nez → des nez · gros → gros"],
            ),
            para(
                "**des → de** before a plural adjective that comes before the noun: **de** beaux chapeaux, **de** grands yeux. "
                "(In speech you'll often hear *des*.)"
            ),
            examples(
                [
                    "Mon frère est grand et musclé ; il a les cheveux bruns et les yeux verts.",
                    "My brother is tall and muscular; he has dark hair and green eyes.",
                ],
                [
                    "Elle est de taille moyenne et elle porte des lunettes.",
                    "She's of average height and wears glasses.",
                ],
            ),
        ],
        "quiz": [
            ["Translate: She has long hair.", "Elle a les cheveux longs."],
            ["Plural: un journal", "des journaux"],
            ["Plural: un beau gâteau", "de beaux gâteaux"],
        ],
    },
    # ───────────────────────────── Cours 15 ─────────────────────────────
    {
        "c": 15,
        "t": "Health verbs & expressions",
        "sum": "tousser, éternuer, guérir, se soigner, plus how to say what's wrong.",
        "body": [
            table(
                ["", "tousser (cough)", "éternuer (sneeze)", "guérir (recover)", "se soigner (look after oneself)"],
                ["je", "tousse", "éternue", "guéris", "me soigne"],
                ["tu", "tousses", "éternues", "guéris", "te soignes"],
                ["il / elle", "tousse", "éternue", "guérit", "se soigne"],
                ["nous", "toussons", "éternuons", "guér**iss**ons", "nous soignons"],
                ["vous", "toussez", "éternuez", "guér**iss**ez", "vous soignez"],
                ["ils / elles", "toussent", "éternuent", "guér**iss**ent", "se soignent"],
            ),
            para(
                "tousser, éternuer and se soigner are regular **-er** verbs. **guérir** follows **finir**, adding **-iss-** in the plural."
            ),
            heading("Saying what's wrong"),
            table(
                ["Structure", "Examples"],
                ["avoir + partitive", "J'ai **de la** fièvre. J'ai **de la** toux."],
                ["avoir + article + illness", "Il a **la** grippe. Elle a **un** rhume."],
                ["être + adjective", "Je suis malade. Il est enrhumé. Elle est en forme."],
                ["se sentir + adverb / adj", "Je me sens mal / mieux / fatigué(e)."],
            ),
            tip(
                "**guérir** is the result (to get better); **se soigner** is the process (to look after yourself, get "
                "treatment). *Soigne-toi bien, tu vas vite guérir !*"
            ),
            examples(
                [
                    "Il tousse et il éternue : il a sûrement la grippe.",
                    "He's coughing and sneezing: he's probably got flu.",
                ],
                ["Je ne suis pas malade, je suis en pleine forme !", "I'm not ill, I'm in great shape!"],
                ["Prends du paracétamol et repose-toi.", "Take some paracetamol and rest."],
            ),
        ],
        "quiz": [
            ["Complete: Nous ___ (guérir) vite.", "guérissons"],
            ["Translate: I have a temperature.", "J'ai de la fièvre."],
            ["Complete: Tu dois ___ (se soigner).", "te soigner"],
        ],
    },
    # ───────────────────────────── Cours 16 ─────────────────────────────
    {
        "c": 16,
        "t": "Avoir mal à + body part",
        "sum": "J'ai mal à + body part, with à merging into au / aux.",
        "body": [
            table(
                ["Body part", "Form", "Examples"],
                ["masculine (le dos)", "**au**", "J'ai mal au dos. · au ventre · au genou"],
                ["feminine (la tête)", "**à la**", "J'ai mal à la tête. · à la gorge · à la jambe"],
                ["vowel (l'épaule)", "**à l'**", "J'ai mal à l'épaule. · à l'oreille · à l'estomac"],
                ["plural (les dents)", "**aux**", "J'ai mal aux dents. · aux pieds · aux yeux"],
            ),
            warn(
                "French uses the **definite article** with body parts, not a possessive: J'ai mal **à la** tête. "
                "*J'ai mal à ma tête* ✗. Likewise: Je me lave **les** mains."
            ),
            heading("How much it hurts"),
            table(
                ["French", "Meaning"],
                ["J'ai un peu mal.", "It hurts a bit."],
                ["J'ai mal.", "It hurts."],
                ["J'ai très mal.", "It really hurts."],
                ["C'est douloureux.", "It's painful."],
                ["Ça me fait mal quand je marche.", "It hurts when I walk."],
            ),
            para(
                "The doctor asks: **Où avez-vous mal ?** (Where does it hurt?) · **Qu'est-ce qui ne va pas ?** · "
                "**Qu'est-ce qu'il vous arrive ?**"
            ),
            tip("**avoir mal au cœur** means *to feel sick* (nauseous), not heart pain!"),
            examples(
                ["J'ai mal à la gorge depuis trois jours.", "I've had a sore throat for three days."],
                ["Le petit a mal aux oreilles.", "The little one has earache."],
            ),
        ],
        "quiz": [
            ["Complete: J'ai mal ___ ventre.", "au"],
            ["Complete: Elle a mal ___ yeux.", "aux"],
            ["Translate: My shoulder hurts.", "J'ai mal à l'épaule."],
        ],
    },
    {
        "c": 16,
        "t": "Emergencies & making appointments",
        "sum": "Emergency numbers, what to do at an accident, and booking or changing an appointment.",
        "body": [
            table(
                ["Number (France)", "Service", "For"],
                ["**15**", "SAMU", "medical emergencies"],
                ["**17**", "police", "crime, danger to people"],
                ["**18**", "pompiers", "fire, accidents, rescue"],
                ["**112**", "European emergency number", "any emergency, from any phone, anywhere in the EU"],
            ),
            tip(
                "In Switzerland the numbers differ: **144** ambulance, **117** police, **118** fire. **112** works in both countries."
            ),
            heading("At an accident"),
            para("These instructions are imperatives in the vous form:"),
            examples(
                ["Ne paniquez pas.", "Don't panic."],
                ["Protégez les victimes.", "Protect the victims."],
                ["Appelez les secours.", "Call the emergency services."],
                ["Donnez votre nom et le lieu exact.", "Give your name and the exact location."],
                ["Ne bougez pas les victimes.", "Don't move the victims."],
                ["Restez joignable.", "Stay reachable."],
            ),
            heading("On the phone"),
            examples(
                [
                    "Allô, le SAMU ? Il y a eu un accident.",
                    "Hello, is that the ambulance service? There's been an accident.",
                ],
                ["Une personne est inconsciente.", "Someone is unconscious."],
                [
                    "Je suis au 12 rue de la Gare, devant la boulangerie.",
                    "I'm at 12 rue de la Gare, outside the bakery.",
                ],
            ),
            heading("Making an appointment"),
            table(
                ["Step", "Patient", "Receptionist"],
                ["Ask", "Je voudrais prendre rendez-vous avec le docteur Martin.", "C'est pour quand ?"],
                ["Offer", "", "Je peux vous proposer lundi à 17 h."],
                ["Accept", "Oui, ça me convient. / Ça me va.", "C'est noté."],
                ["Refuse", "Désolé(e), je ne peux pas. Plus tôt, c'est possible ?", "Mardi à 9 h, alors ?"],
                ["Details", "Martin : M-A-R-T-I-N.", "Vous pouvez épeler votre nom ?"],
            ),
            para("**déplacer** un rendez-vous = to reschedule · **annuler** un rendez-vous = to cancel."),
        ],
        "quiz": [
            ["Which number calls the fire brigade in France?", "18"],
            ["Ask to make an appointment with Dr Martin.", "Je voudrais prendre rendez-vous avec le docteur Martin."],
            ["Ask whether an earlier time is possible.", "Plus tôt, c'est possible ?"],
        ],
    },
    {
        "c": 17,
        "t": "Professions: masculine & feminine",
        "sum": "Most jobs have a feminine form: -eur → -euse, -teur → -trice, -er → -ère, -ien → -ienne.",
        "body": [
            table(
                ["Masculine", "Feminine", "Example"],
                ["(add -e)", "+ **e**", "employé → employé**e**, avocat → avocat**e**"],
                ["-eur", "-**euse**", "vendeur → vend**euse**, serveur → serv**euse**"],
                ["-teur", "-**trice**", "acteur → ac**trice**, directeur → direc**trice**"],
                ["-er / -ier", "-**ère** / -**ière**", "boulanger → boulang**ère**, infirmier → infirm**ière**"],
                ["-ien", "-**ienne**", "mécanicien → mécanic**ienne**, physicien → physic**ienne**"],
            ),
            heading("Same form for both"),
            para(
                "Jobs ending in **-e** don't change; only the article does: **le / la** dentiste, journaliste, scientifique, fleuriste, vétérinaire, peintre."
            ),
            para(
                "Some take a plain **-e** instead of the usual ending: professeur → professeur**e**, ingénieur → ingénieur**e**. "
                "**médecin** stays the same: *Elle est médecin.*"
            ),
            heading("Saying what someone does"),
            para("After **être**, a job has **no article**. With **c'est**, it needs **un / une**:"),
            examples(
                ["Il est physicien.", "He's a physicist."],
                ["C'est un médecin. Il soigne les malades.", "He's a doctor. He treats sick people."],
                ["Elle est infirmière à l'hôpital.", "She's a nurse at the hospital."],
            ),
            warn("✗ *Je suis un ingénieur.* ✓ **Je suis ingénieur.** English uses *a*, French doesn't."),
        ],
        "quiz": [
            ["Feminine of serveur?", "serveuse"],
            ["Feminine of agriculteur?", "agricultrice"],
            ["Feminine of informaticien?", "informaticienne"],
            ["Translate: She is a lawyer.", "Elle est avocate."],
            ["Who repairs cars?", "le mécanicien / la mécanicienne"],
        ],
    },
    {
        "c": 17,
        "t": "Describing a job with savoir · vouloir · pouvoir · devoir",
        "sum": "Skills, wishes, possibilities and obligations at work: modal verb + infinitive.",
        "body": [
            table(
                ["", "savoir", "vouloir", "pouvoir", "devoir"],
                ["je", "sais", "veux", "peux", "dois"],
                ["tu", "sais", "veux", "peux", "dois"],
                ["il / elle / on", "sait", "veut", "peut", "doit"],
                ["nous", "savons", "voulons", "pouvons", "devons"],
                ["vous", "savez", "voulez", "pouvez", "devez"],
                ["ils / elles", "**savent**", "**veulent**", "**peuvent**", "**doivent**"],
            ),
            bullets(
                "**savoir** + infinitive: a skill you have (*know how to*)",
                "**vouloir** + infinitive: what someone wants",
                "**pouvoir** + infinitive: what is possible (*can*)",
                "**devoir** + infinitive: what is required (*must, have to*)",
            ),
            examples(
                ["Ils savent préparer de bons plats.", "They know how to make good dishes."],
                ["Les clients ne veulent pas attendre.", "Customers don't want to wait."],
                ["Il peut travailler à l'intérieur ou à l'extérieur.", "He can work inside or outside."],
                [
                    "Elle doit parfois travailler avec des produits chimiques.",
                    "She sometimes has to work with chemicals.",
                ],
            ),
            heading("Talking about your own work"),
            examples(
                ["Je travaille au CERN. Je suis physicien.", "I work at CERN. I'm a physicist."],
                ["J'analyse des données et je programme des ordinateurs.", "I analyse data and program computers."],
                [
                    "Je dois résoudre des problèmes et collaborer avec mon équipe.",
                    "I have to solve problems and work with my team.",
                ],
            ),
            tip(
                "Work verbs from the course: chercher, analyser, développer, construire, mesurer, innover, étudier, "
                "programmer, observer, expérimenter, résoudre, collaborer, communiquer. Most are regular -er verbs; "
                "**construire** (nous construisons) and **résoudre** (nous résolvons) are irregular."
            ),
        ],
        "quiz": [
            ["Louise et Tom sont cuisiniers. Ils ___ préparer des bons plats.", "savent"],
            ["Ils ___ travailler vite quand il y a beaucoup de clients.", "doivent"],
            ["Les clients ne ___ pas attendre leur plat longtemps.", "veulent"],
            ["Amélie ___ parfois travailler avec des produits chimiques.", "doit"],
            ["Elle ___ s'occuper des problèmes comme la poussière ou les taches.", "sait (or peut)"],
            ["Marcel ___ travailler à l'intérieur ou à l'extérieur.", "peut"],
            ["Il ___ faire attention aux murs et protéger les sols.", "doit"],
            ["Il ___ conseiller les clients pour proposer les meilleures couleurs.", "peut (or sait)"],
        ],
    },
    {
        "c": 18,
        "t": "Le passé composé : avoir ou être",
        "sum": "Passé composé = avoir or être in the present + past participle. With être, the participle agrees.",
        "body": [
            para("The **passé composé** describes finished actions in the past: *Hier, j'ai mangé à 19 h.*"),
            table(
                ["", "avoir + participle", "être + participle"],
                ["je / j'", "**ai** parlé", "**suis** allé(e)"],
                ["tu", "**as** parlé", "**es** allé(e)"],
                ["il / elle / on", "**a** parlé", "**est** allé(e)"],
                ["nous", "**avons** parlé", "**sommes** allé(e)s"],
                ["vous", "**avez** parlé", "**êtes** allé(e)(s)"],
                ["ils / elles", "**ont** parlé", "**sont** allé(e)s"],
            ),
            heading("Today → yesterday"),
            table(
                ["Aujourd'hui (présent)", "Hier (passé composé)"],
                ["il **va** à Londres", "il **est allé** à Paris"],
                ["il **prend** l'avion", "il **a pris** l'avion"],
                ["il **arrive** à 12 h", "il **est arrivé** à 6 h"],
                ["il **mange** à 20 h", "il **a mangé** à 19 h"],
                ["il **se couche** à 23 h", "il **s'est couché** à 22 h"],
            ),
            heading("Agreement"),
            para(
                "With **être**, the participle agrees with the subject like an adjective. With **avoir**, there is no agreement."
            ),
            examples(
                ["Marc est allé… Julie est allée…", "Marc went… Julie went…"],
                ["Marc et Julie sont allés… Anne et Julie sont allées…", "Marc and Julie went… Anne and Julie went…"],
                ["Ils ont parlé. Elles ont parlé.", "They spoke. (no agreement with avoir)"],
            ),
            heading("Negation"),
            para("**ne … pas** goes around the auxiliary, not the participle:"),
            examples(
                ["Je ne suis pas allé(e) à la gare.", "I didn't go to the station."],
                ["Je n'ai pas vu Marie.", "I didn't see Marie."],
            ),
            warn(
                "✗ *Je suis mangé.* ✓ **J'ai mangé.** Most verbs take **avoir**; only about 15 verbs of movement (and reflexive verbs) take **être**."
            ),
            examples(
                [
                    "L'année dernière, nous sommes allés à Rome. Nous avons pris l'avion un vendredi et nous sommes arrivés après une heure de vol.",
                    "Last year we went to Rome. We took the plane on a Friday and arrived after an hour's flight.",
                ],
                [
                    "Nous avons visité les monuments et avons dormi dans un joli hôtel. Nous sommes rentrés le lundi suivant.",
                    "We visited the monuments and slept in a nice hotel. We came back the following Monday.",
                ],
            ),
        ],
        "quiz": [
            ["Nous ___ pris.", "avons"],
            ["Il ___ arrivé.", "est"],
            ["J'___ mangé.", "ai"],
            ["Tu ___ entré.", "es"],
            ["Vous ___ monté(e).", "êtes"],
            ["Elles ___ mis.", "ont"],
            ["Je ___ venu.", "suis"],
            ["Nous ___ tombés.", "sommes"],
            ["Elle ___ lu.", "a"],
            ["Vous ___ regardé.", "avez"],
            ["Ils ___ partis.", "sont"],
            ["Tu ___ né.", "es"],
            ["Make negative: J'ai vu Marie.", "Je n'ai pas vu Marie."],
        ],
    },
    {
        "c": 18,
        "t": "Les participes passés",
        "sum": "Regular: -er → -é, -ir → -i, -re → -u. The most common verbs have irregular participles.",
        "body": [
            table(
                ["Infinitive", "Participle", "Example"],
                ["-er", "**-é**", "manger → j'ai mang**é**, regarder → il a regard**é**"],
                ["-ir (like finir)", "**-i**", "finir → j'ai fin**i**, choisir → choisi"],
                ["-re (like attendre)", "**-u**", "attendre → j'ai attend**u**, vendre → vendu"],
            ),
            heading("Irregular participles"),
            table(
                ["in -u", "", "in -i, -is, -it", "", "others", ""],
                ["avoir", "**eu**", "dormir", "**dormi**", "ouvrir", "**ouvert**"],
                ["lire", "**lu**", "mettre", "**mis**", "faire", "**fait**"],
                ["voir", "**vu**", "prendre", "**pris**", "éteindre", "**éteint**"],
                ["boire", "**bu**", "dire", "**dit**", "être", "**été**"],
                ["répondre", "**répondu**", "écrire", "**écrit**", "naître", "**né**"],
                ["vouloir", "**voulu**", "", "", "mourir", "**mort**"],
                ["recevoir", "**reçu**", "", "", "", ""],
                ["pouvoir", "**pu**", "", "", "", ""],
                ["devoir", "**dû**", "", "", "", ""],
                ["savoir", "**su**", "", "", "", ""],
                ["venir", "**venu** (je suis venu(e))", "", "", "", ""],
                ["pleuvoir", "**plu** (il a plu)", "", "", "", ""],
            ),
            tip(
                "Learn participles in small groups that sound alike: **lu, vu, bu, eu, su, pu, dû**; **mis, pris, dit, écrit**."
            ),
        ],
        "quiz": [
            ["Participle of prendre?", "pris"],
            ["Participle of lire?", "lu"],
            ["Participle of ouvrir?", "ouvert"],
            ["Participle of éteindre?", "éteint"],
            ["Participle of devoir?", "dû"],
            ["Participle of faire?", "fait"],
            ["Translate: I have read the post.", "J'ai lu le courrier."],
        ],
    },
    {
        "c": 18,
        "t": "Les verbes avec être",
        "sum": "Verbs of movement and change of state (aller, venir, arriver, partir…) and all reflexive verbs take être.",
        "body": [
            para("Picture a journey: each step uses **être**. Luc's day in the mountains:"),
            examples(
                ["Luc est venu de Paris. Il est arrivé à 7 h.", "Luc came from Paris. He arrived at 7."],
                [
                    "Il est monté. Il est entré dans le restaurant à 9 h.",
                    "He went up. He went into the restaurant at 9.",
                ],
                ["Il est resté 20 minutes. Il est sorti à 9 h 20.", "He stayed 20 minutes. He went out at 9.20."],
                ["Il est descendu. Il est tombé !", "He went down. He fell!"],
                ["Il est parti à 10 h 30. Il est allé à Lyon.", "He left at 10.30. He went to Lyon."],
                [
                    "La cabine est passée à 8 h. Elle est retournée à 8 h 30.",
                    "The cable car passed at 8. It went back at 8.30.",
                ],
                [
                    "Il est né à Marseille en 1916. Il est mort à Lyon en 2002.",
                    "He was born in Marseille in 1916. He died in Lyon in 2002.",
                ],
            ),
            table(
                ["Pairs of opposites", ""],
                ["aller → allé", "venir → venu"],
                ["arriver → arrivé", "partir → parti"],
                ["entrer → entré", "sortir → sorti"],
                ["monter → monté", "descendre → descendu"],
                ["naître → né", "mourir → mort"],
                ["rester → resté", "tomber → tombé"],
                ["passer → passé", "retourner, rentrer, revenir, devenir"],
            ),
            para("**All reflexive verbs** take être too: *Il s'est levé. Elle s'est couchée à 22 h.*"),
            tip(
                "Remember the house: you **arrive**, **go in**, **go up** the stairs, **stay**, **come down**, **go out**, **leave**… all with être."
            ),
        ],
        "quiz": [
            ["Hier, Monsieur Dubois (prendre) ___ sa voiture.", "a pris"],
            ["Il (arriver) ___ au bureau à 8 h.", "est arrivé"],
            ["Il (entrer) ___ par la grande porte.", "est entré"],
            ["Il (monter) ___ en ascenseur.", "est monté"],
            ["Il (ouvrir) ___ la porte de son bureau.", "a ouvert"],
            ["Il (lire) ___ le courrier.", "a lu"],
            ["Il (allumer) ___ son ordinateur.", "a allumé"],
            ["Il (écrire) ___ un message électronique.", "a écrit"],
            ["Après, il (éteindre) ___.", "a éteint"],
            ["Il (mettre) ___ une lettre dans une enveloppe.", "a mis"],
            ["Il (se lever) ___.", "s'est levé"],
            ["Il (téléphoner) ___ pour avoir un taxi.", "a téléphoné"],
        ],
    },
    {
        "c": 18,
        "t": "Parler de son bureau et de sa journée",
        "sum": "Describe your desk with il y a, and talk about your workday with time, duration and plans.",
        "body": [
            heading("Présentez votre bureau"),
            examples(
                [
                    "Dans mon bureau, il y a une grande fenêtre et des plantes.",
                    "In my office there's a big window and some plants.",
                ],
                [
                    "Sur mon bureau, il y a un écran, un clavier et une tasse de café.",
                    "On my desk there's a screen, a keyboard and a cup of coffee.",
                ],
                ["À côté de l'ordinateur, il y a une lampe.", "Next to the computer there's a lamp."],
            ),
            para(
                "Where things are: **sur** (on), **sous** (under), **devant** (in front of), **derrière** (behind), **à côté de** (next to), **dans** (in), **entre** (between)."
            ),
            heading("Au bureau : questions and answers"),
            examples(
                [
                    "Tu travailles tous les jours ? Oui, du lundi au vendredi.",
                    "Do you work every day? Yes, Monday to Friday.",
                ],
                ["Tu commences à quelle heure ? Je commence à 8 h.", "What time do you start? I start at 8."],
                [
                    "Tu apprends le français depuis combien de temps ? Depuis six mois.",
                    "How long have you been learning French? For six months.",
                ],
                ["Ce soir, je vais étudier le français à la maison.", "Tonight I'm going to study French at home."],
                [
                    "J'aimerais parler plus facilement avec mes voisins.",
                    "I'd like to talk more easily with my neighbours.",
                ],
            ),
            warn(
                "**depuis** + present for something still going on: *J'apprends le français **depuis** six mois* (✗ *j'ai appris… depuis*)."
            ),
        ],
        "quiz": [
            ["Describe your desk in one sentence.", "Sur mon bureau, il y a un ordinateur, un carnet et une tasse."],
            ["How long have you worked here? (two years)", "Je travaille ici depuis deux ans."],
            ["Say you can't come to the meeting tonight.", "Je ne peux pas venir à la réunion ce soir."],
            [
                "Tell your last trip in two sentences (passé composé).",
                "Je suis allé(e) à Rome. J'ai visité les monuments.",
            ],
        ],
    },
]
