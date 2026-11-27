# Data for the Verbs practice tab.
#
# Regular verbs are conjugated by rule; spelling-change and irregular verbs are
# written out in full. Each verb is exported with complete tables for the
# présent, futur proche and impératif, so the front end only has to quiz.
# A form may list accepted alternatives separated by "|" (first one is shown).

SUBJ = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"]
REFL = ["me", "te", "se", "nous", "vous", "se"]
ALLER = ["vais", "vas", "va", "allons", "allez", "vont"]
VOWEL = tuple("aeéèêëiîïoôuûùhœ")

ER = [
    ("parler", "to speak"),
    ("aimer", "to like / love"),
    ("habiter", "to live"),
    ("travailler", "to work"),
    ("regarder", "to watch"),
    ("écouter", "to listen"),
    ("tourner", "to turn"),
    ("continuer", "to continue"),
    ("traverser", "to cross"),
    ("porter", "to wear / carry"),
    ("chanter", "to sing"),
    ("dessiner", "to draw"),
    ("jouer", "to play"),
    ("visiter", "to visit (a place)"),
    ("ajouter", "to add"),
    ("casser", "to break"),
    ("quitter", "to leave (a place)"),
    ("arriver", "to arrive"),
    ("rester", "to stay"),
    ("danser", "to dance"),
    ("cuisiner", "to cook"),
    ("tousser", "to cough"),
    ("éternuer", "to sneeze"),
    ("trouver", "to find"),
    ("chercher", "to look for"),
    ("donner", "to give"),
    ("fermer", "to close"),
    ("demander", "to ask"),
    ("penser", "to think"),
    ("étudier", "to study"),
    ("oublier", "to forget"),
    ("adorer", "to love / adore"),
    ("détester", "to hate"),
    ("réserver", "to book"),
    ("allumer", "to switch on"),
    ("rentrer", "to go home"),
    ("commander", "to order"),
    ("inviter", "to invite"),
    ("marcher", "to walk"),
    ("téléphoner", "to phone"),
    ("analyser", "to analyse"),
    ("développer", "to develop"),
    ("mesurer", "to measure"),
    ("innover", "to innovate"),
    ("programmer", "to program"),
    ("observer", "to observe"),
    ("expérimenter", "to experiment"),
    ("collaborer", "to collaborate"),
    ("communiquer", "to communicate"),
    ("soigner", "to treat / care for"),
    ("réparer", "to repair"),
    ("couper", "to cut"),
    ("tester", "to test"),
    ("vérifier", "to check"),
    ("distribuer", "to deliver / hand out"),
    ("conseiller", "to advise"),
    ("entrer", "to go in / to enter"),
    ("monter", "to go up / to get on"),
    ("tomber", "to fall"),
    ("retourner", "to go back / to return"),
]
ER_PRON = [
    ("se laver", "to wash (oneself)"),
    ("se coucher", "to go to bed"),
    ("se réveiller", "to wake up"),
    ("se reposer", "to rest"),
    ("s'occuper", "to take care of / deal with (+ de)"),
    ("se dépêcher", "to hurry"),
    ("se coiffer", "to do one's hair"),
    ("s'habiller", "to get dressed"),
    ("se raser", "to shave"),
    ("se maquiller", "to put on make-up"),
    ("s'arrêter", "to stop"),
    ("se doucher", "to shower"),
    ("se préparer", "to get ready"),
]
IR = [
    ("finir", "to finish"),
    ("choisir", "to choose"),
    ("guérir", "to recover / heal"),
    ("réussir", "to succeed / pass"),
    ("grandir", "to grow (up)"),
    ("grossir", "to put on weight"),
    ("maigrir", "to lose weight"),
    ("remplir", "to fill (in)"),
    ("réfléchir", "to think / reflect"),
    ("obéir", "to obey"),
    ("rougir", "to blush"),
    ("ralentir", "to slow down"),
]
RE = [
    ("attendre", "to wait (for)"),
    ("vendre", "to sell"),
    ("répondre", "to answer"),
    ("entendre", "to hear"),
    ("perdre", "to lose"),
    ("descendre", "to go down"),
    ("rendre", "to give back"),
    ("défendre", "to defend"),
]

# -er verbs with spelling changes: (infinitive, English, présent ×6, impératif ×3, note)
ER_SPELL = [
    (
        "manger",
        "to eat",
        "mange manges mange mangeons mangez mangent",
        "mange mangeons mangez",
        "-ger verbs keep a soft g by adding **e** before -ons: nous mang**e**ons.",
    ),
    (
        "voyager",
        "to travel",
        "voyage voyages voyage voyageons voyagez voyagent",
        "voyage voyageons voyagez",
        "-ger verbs keep a soft g by adding **e** before -ons: nous voyag**e**ons.",
    ),
    (
        "commencer",
        "to start",
        "commence commences commence commençons commencez commencent",
        "commence commençons commencez",
        "-cer verbs keep a soft c with **ç** before -ons: nous commen**ç**ons.",
    ),
    (
        "acheter",
        "to buy",
        "achète achètes achète achetons achetez achètent",
        "achète achetons achetez",
        "e → **è** when the ending is silent (je, tu, il, ils). nous and vous keep e.",
    ),
    (
        "protéger",
        "to protect",
        "protège protèges protège protégeons protégez protègent",
        "protège protégeons protégez",
        "Two changes: é → **è** when the ending is silent (je prot**è**ge), and -ger adds **e** before -ons (nous protég**e**ons).",
    ),
    (
        "préférer",
        "to prefer",
        "préfère préfères préfère préférons préférez préfèrent",
        "préfère préférons préférez",
        "é → **è** when the ending is silent (je, tu, il, ils). nous and vous keep é.",
    ),
    (
        "répéter",
        "to repeat",
        "répète répètes répète répétons répétez répètent",
        "répète répétons répétez",
        "é → **è** when the ending is silent (je, tu, il, ils). nous and vous keep é.",
    ),
    (
        "appeler",
        "to call",
        "appelle appelles appelle appelons appelez appellent",
        "appelle appelons appelez",
        "Double **ll** when the ending is silent (je, tu, il, ils). nous and vous keep one l.",
    ),
    (
        "payer",
        "to pay",
        "paie|paye paies|payes paie|paye payons payez paient|payent",
        "paie|paye payons payez",
        "-yer verbs usually change y → **i** when the ending is silent (je paie). For -ayer verbs, keeping y is also correct.",
    ),
    (
        "essayer",
        "to try (on)",
        "essaie|essaye essaies|essayes essaie|essaye essayons essayez essaient|essayent",
        "essaie|essaye essayons essayez",
        "-yer verbs usually change y → **i** when the ending is silent (j'essaie). For -ayer verbs, keeping y is also correct.",
    ),
    (
        "se lever",
        "to get up",
        "lève lèves lève levons levez lèvent",
        "lève levons levez",
        "e → **è** when the ending is silent: je me l**è**ve, but nous nous levons.",
    ),
    (
        "se promener",
        "to go for a walk",
        "promène promènes promène promenons promenez promènent",
        "promène promenons promenez",
        "e → **è** when the ending is silent: je me prom**è**ne, but nous nous promenons.",
    ),
]

# Irregular verbs: (infinitive, English, présent ×6, impératif ×3 or None, note)
IRREG = [
    (
        "être",
        "to be",
        "suis es est sommes êtes sont",
        "sois soyons soyez",
        "Completely irregular. Imperative: sois, soyons, soyez.",
    ),
    (
        "avoir",
        "to have",
        "ai as a avons avez ont",
        "aie ayons ayez",
        "Completely irregular. Imperative: aie, ayons, ayez.",
    ),
    (
        "aller",
        "to go",
        "vais vas va allons allez vont",
        "va allons allez",
        "Imperative tu form has no s: **va** (but vas-y).",
    ),
    (
        "faire",
        "to do / make",
        "fais fais fait faisons faites font",
        "fais faisons faites",
        "Watch **vous faites** and **ils font**.",
    ),
    (
        "dire",
        "to say",
        "dis dis dit disons dites disent",
        "dis disons dites",
        "Like faire: **vous dites** (not disez).",
    ),
    (
        "venir",
        "to come",
        "viens viens vient venons venez viennent",
        "viens venons venez",
        "Stem vien- in the singular; **ils viennent** (double n).",
    ),
    (
        "prendre",
        "to take",
        "prends prends prend prenons prenez prennent",
        "prends prenons prenez",
        "il prend (no t); **ils prennent** (double n). Same pattern: comprendre, apprendre.",
    ),
    (
        "comprendre",
        "to understand",
        "comprends comprends comprend comprenons comprenez comprennent",
        "comprends comprenons comprenez",
        "Conjugated like prendre.",
    ),
    (
        "partir",
        "to leave",
        "pars pars part partons partez partent",
        "pars partons partez",
        "Singular drops the t of the stem: je pars, il part.",
    ),
    (
        "sortir",
        "to go out",
        "sors sors sort sortons sortez sortent",
        "sors sortons sortez",
        "Like partir: je sors, nous sortons.",
    ),
    (
        "dormir",
        "to sleep",
        "dors dors dort dormons dormez dorment",
        "dors dormons dormez",
        "Like partir: the singular drops the m (je dors).",
    ),
    (
        "pouvoir",
        "to be able to",
        "peux peux peut pouvons pouvez peuvent",
        None,
        "je peu**x**, ils p**eu**vent. No imperative in everyday use.",
    ),
    (
        "vouloir",
        "to want",
        "veux veux veut voulons voulez veulent",
        None,
        "je veu**x**, ils v**eu**lent. Polite: je voudrais.",
    ),
    (
        "devoir",
        "to have to",
        "dois dois doit devons devez doivent",
        None,
        "Stem changes: je dois, nous devons, ils doivent.",
    ),
    (
        "savoir",
        "to know (facts)",
        "sais sais sait savons savez savent",
        "sache sachons sachez",
        "Imperative is irregular: sache, sachons, sachez.",
    ),
    (
        "connaître",
        "to know (people / places)",
        "connais connais connaît|connait connaissons connaissez connaissent",
        "connais connaissons connaissez",
        "Circumflex in **il connaît**; -ss- in the plural.",
    ),
    (
        "mettre",
        "to put (on)",
        "mets mets met mettons mettez mettent",
        "mets mettons mettez",
        "Singular has one t (je mets, il met); plural has two.",
    ),
    ("lire", "to read", "lis lis lit lisons lisez lisent", "lis lisons lisez", "Plural adds -s-: nous lisons."),
    (
        "écrire",
        "to write",
        "écris écris écrit écrivons écrivez écrivent",
        "écris écrivons écrivez",
        "Plural adds -v-: nous écrivons.",
    ),
    (
        "boire",
        "to drink",
        "bois bois boit buvons buvez boivent",
        "bois buvons buvez",
        "Three stems: boi-, buv-, boiv-.",
    ),
    ("voir", "to see", "vois vois voit voyons voyez voient", "vois voyons voyez", "y in nous / vous: nous voyons."),
    (
        "suivre",
        "to follow",
        "suis suis suit suivons suivez suivent",
        "suis suivons suivez",
        "je suis = I follow (and I am!).",
    ),
    (
        "ouvrir",
        "to open",
        "ouvre ouvres ouvre ouvrons ouvrez ouvrent",
        "ouvre ouvrons ouvrez",
        "-ir verb with -er endings: j'ouvre, tu ouvres. Imperative: ouvre!",
    ),
    (
        "recevoir",
        "to receive",
        "reçois reçois reçoit recevons recevez reçoivent",
        "reçois recevons recevez",
        "**ç** before o: je reçois, ils reçoivent.",
    ),
    (
        "courir",
        "to run",
        "cours cours court courons courez courent",
        "cours courons courez",
        "Stem cour- + -s, -s, -t, -ons, -ez, -ent.",
    ),
    (
        "peindre",
        "to paint",
        "peins peins peint peignons peignez peignent",
        "peins peignons peignez",
        "Plural stem peign-: nous peignons.",
    ),
    (
        "éteindre",
        "to put out / switch off",
        "éteins éteins éteint éteignons éteignez éteignent",
        "éteins éteignons éteignez",
        "Like peindre: plural stem éteign- (nous éteignons).",
    ),
    (
        "construire",
        "to build",
        "construis construis construit construisons construisez construisent",
        "construis construisons construisez",
        "Plural adds -s-: nous construisons. Same pattern: conduire, produire.",
    ),
    (
        "résoudre",
        "to solve",
        "résous résous résout résolvons résolvez résolvent",
        "résous résolvons résolvez",
        "Singular résou- + s, s, t; plural stem **résolv-**: nous résolvons.",
    ),
    (
        "devenir",
        "to become",
        "deviens deviens devient devenons devenez deviennent",
        "deviens devenons devenez",
        "Conjugated like venir. Passé composé with **être**: je suis devenu(e).",
    ),
    (
        "naître",
        "to be born",
        "nais nais naît|nait naissons naissez naissent",
        None,
        "Mostly used in the passé composé: **je suis né(e)**, il est né en 1990.",
    ),
    (
        "mourir",
        "to die",
        "meurs meurs meurt mourons mourez meurent",
        None,
        "o → eu when the ending is silent (je meurs, nous mourons). Passé composé: **il est mort**.",
    ),
]


def _elide(word, nxt):
    """je → j', me → m' etc. before a vowel or mute h."""
    return word[0] + "'" if word in ("je", "me", "te", "se") and nxt.startswith(VOWEL) else word + " "


def _base(inf):
    return inf[3:] if inf.startswith("se ") else inf[2:] if inf.startswith("s'") else inf


def _alts(form, fn):
    return "|".join(fn(f) for f in form.split("|"))


# ───────── passé composé ─────────
AVOIR = ["ai", "as", "a", "avons", "avez", "ont"]
ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"]

# Verbs of movement / change of state that take être (and every reflexive verb).
ETRE_VERBS = {
    "aller", "venir", "devenir", "arriver", "partir", "entrer", "sortir", "monter", "descendre",
    "tomber", "rester", "retourner", "rentrer", "naître", "mourir",
}  # fmt: skip

# Participles that don't follow -er → é, -ir → i, -re → u.
PARTICIPLES = {
    "être": "été", "avoir": "eu", "aller": "allé", "faire": "fait", "dire": "dit", "venir": "venu",
    "devenir": "devenu", "prendre": "pris", "comprendre": "compris", "partir": "parti", "sortir": "sorti",
    "dormir": "dormi", "pouvoir": "pu", "vouloir": "voulu", "devoir": "dû", "savoir": "su",
    "connaître": "connu", "mettre": "mis", "lire": "lu", "écrire": "écrit", "boire": "bu", "voir": "vu",
    "suivre": "suivi", "ouvrir": "ouvert", "recevoir": "reçu", "courir": "couru", "peindre": "peint",
    "éteindre": "éteint", "construire": "construit", "résoudre": "résolu", "naître": "né", "mourir": "mort",
}  # fmt: skip


def _participle(base, group):
    if base in PARTICIPLES:
        return PARTICIPLES[base]
    ending = {"er": "é", "ir": "i", "re": "u"}[group if group in ("er", "ir", "re") else base[-2:]]
    return base[:-2] + ending


def _agree(auxiliary, participle):
    """Être forms with every agreement accepted: suis allé|suis allée, sommes allés|sommes allées…"""
    singular = [participle, participle + "e"]
    plural = [participle + "s", participle + "es"]
    agreements = [singular, singular, singular, plural, singular + plural, plural]
    return ["|".join(f"{aux} {p}" for p in options) for aux, options in zip(auxiliary, agreements, strict=True)]


def _passe_compose(base, group, pron):
    """(forms, subjects, auxiliary, participle) for the passé composé."""
    participle = _participle(base, group)
    if pron:
        pronouns = ["me ", "t'", "s'", "nous ", "vous ", "se "]  # t' and s' before es / est
        forms = [
            "|".join(pronoun + option for option in form.split("|"))
            for pronoun, form in zip(pronouns, _agree(ETRE, participle), strict=True)
        ]
        return forms, SUBJ_PLAIN, "être", participle
    if base in ETRE_VERBS:
        return _agree(ETRE, participle), SUBJ_PLAIN, "être", participle
    return [f"{aux} {participle}" for aux in AVOIR], ["j'"] + SUBJ[1:], "avoir", participle


SUBJ_PLAIN = ["je"] + SUBJ[1:]


def _verb(inf, en, group, pres, imp, note=None, spell=False):
    pron = inf.startswith(("se ", "s'"))
    base = _base(inf)
    if pron:
        p = [_alts(f, lambda x, i=i: _elide(REFL[i], x) + x) for i, f in enumerate(pres)]
        subj = list(SUBJ)
    else:
        p = list(pres)
        subj = ["j'" if pres[0].split("|")[0].startswith(VOWEL) else "je"] + SUBJ[1:]
    fp = []
    for i in range(6):
        if pron:
            r = _elide(REFL[i], base)
            fp.append(ALLER[i] + " " + r + base)
        else:
            fp.append(ALLER[i] + " " + base)
    pc, pc_subj, aux, participle = _passe_compose(base, group, pron)
    im = None
    if imp and pron:
        im = [_alts(f, lambda x, t=t: x + "-" + t) for f, t in zip(imp, ("toi", "nous", "vous"), strict=True)]
    elif imp:
        im = list(imp)
    return {
        "inf": inf,
        "en": en,
        "g": group,
        "pron": pron,
        "spell": spell,
        "note": note,
        "subj": subj,
        "pres": p,
        "fp": fp,
        "pc": pc,
        "pc_subj": pc_subj,  # j'ai, but je suis
        "aux": aux,
        "participle": participle,
        "imp": im,
    }


def _regular(inf, en, group):
    base = _base(inf)
    stem = base[:-2]
    if group == "er":
        pres = [stem + e for e in ("e", "es", "e", "ons", "ez", "ent")]
        imp = [stem + "e", stem + "ons", stem + "ez"]
    elif group == "ir":
        pres = [stem + e for e in ("is", "is", "it", "issons", "issez", "issent")]
        imp = [stem + "is", stem + "issons", stem + "issez"]
    else:
        pres = [stem + e for e in ("s", "s", "", "ons", "ez", "ent")]
        imp = [stem + "s", stem + "ons", stem + "ez"]
    return _verb(inf, en, group, pres, imp)


def build_verbs():
    out = [_regular(i, e, "er") for i, e in ER + ER_PRON]
    out += [_verb(i, e, "er", p.split(), m.split(), n, spell=True) for i, e, p, m, n in ER_SPELL]
    out += [_regular(i, e, "ir") for i, e in IR]
    out += [_regular(i, e, "re") for i, e in RE]
    out += [_verb(i, e, "irr", p.split(), m.split() if m else None, n) for i, e, p, m, n in IRREG]
    return out


VERBS = build_verbs()

# Explanations shown in the Verbs tab (same block format as grammar.py).
VERB_GROUPS = [
    {
        "g": "er",
        "t": "-er verbs (1st group)",
        "rule": "Remove -er, add -e, -es, -e, -ons, -ez, -ent.",
        "body": [
            {
                "p": "About 90% of French verbs end in **-er**, and almost all are regular. Take the stem (the infinitive minus **-er**) and add the ending."
            },
            {
                "table": [
                    ["Subject", "Ending", "parler", "aimer"],
                    ["je / j'", "-e", "parl**e**", "j'aim**e**"],
                    ["tu", "-es", "parl**es**", "aim**es**"],
                    ["il / elle", "-e", "parl**e**", "aim**e**"],
                    ["nous", "-ons", "parl**ons**", "aim**ons**"],
                    ["vous", "-ez", "parl**ez**", "aim**ez**"],
                    ["ils / elles", "-ent", "parl**ent**", "aim**ent**"],
                ]
            },
            {
                "tip": "-e, -es, -e and -ent are all silent, so je parle, tu parles, il parle and ils parlent sound the same."
            },
            {"h": "Spelling changes"},
            {
                "list": [
                    "**-ger**: nous mang**e**ons (keeps the soft g)",
                    "**-cer**: nous commen**ç**ons (keeps the soft c)",
                    "**e / é + consonant + er**: è when the ending is silent (j'ach**è**te, je préf**è**re)",
                    "**-eler**: double l (j'appe**ll**e) · **-yer**: y → i (je pa**i**e)",
                ]
            },
            {"h": "Futur proche & impératif"},
            {
                "p": "Futur proche: **aller** + infinitive (je vais parler). Impératif: the tu form **drops its -s**: Parle ! Parlons ! Parlez !"
            },
        ],
    },
    {
        "g": "ir",
        "t": "-ir verbs (2nd group, like finir)",
        "rule": "Remove -ir, add -is, -is, -it, -issons, -issez, -issent.",
        "body": [
            {"p": "Regular **-ir** verbs follow **finir**. The key feature is **-iss-** in the plural."},
            {
                "table": [
                    ["Subject", "Ending", "finir", "choisir"],
                    ["je", "-is", "fin**is**", "chois**is**"],
                    ["tu", "-is", "fin**is**", "chois**is**"],
                    ["il / elle", "-it", "fin**it**", "chois**it**"],
                    ["nous", "-issons", "fin**issons**", "chois**issons**"],
                    ["vous", "-issez", "fin**issez**", "chois**issez**"],
                    ["ils / elles", "-issent", "fin**issent**", "chois**issent**"],
                ]
            },
            {
                "warn": "Not every -ir verb is in this group. **partir, sortir, dormir, venir, ouvrir** are irregular and have no -iss-."
            },
            {"p": "Impératif: Finis ! Finissons ! Finissez ! (the tu form keeps its s)."},
        ],
    },
    {
        "g": "re",
        "t": "-re verbs (like attendre)",
        "rule": "Remove -re, add -s, -s, (nothing), -ons, -ez, -ent.",
        "body": [
            {
                "p": "Regular **-re** verbs follow **attendre**. Grammar books put them in the 3rd group with the irregulars, "
                "but they follow a fixed pattern."
            },
            {
                "table": [
                    ["Subject", "Ending", "attendre", "vendre"],
                    ["j'/je", "-s", "attend**s**", "vend**s**"],
                    ["tu", "-s", "attend**s**", "vend**s**"],
                    ["il / elle", "(nothing)", "attend", "vend"],
                    ["nous", "-ons", "attend**ons**", "vend**ons**"],
                    ["vous", "-ez", "attend**ez**", "vend**ez**"],
                    ["ils / elles", "-ent", "attend**ent**", "vend**ent**"],
                ]
            },
            {
                "tip": "In the il form, the d is silent: *il attend* sounds like *il atten*. In the plural you hear it: *ils attendent*."
            },
            {"warn": "**prendre** looks like an -re verb but is irregular: nous prenons, ils prennent."},
        ],
    },
    {
        "g": "irr",
        "t": "Irregular verbs (3rd group)",
        "rule": "No single pattern, so learn each one.",
        "body": [
            {
                "p": "The most common verbs are irregular: **être, avoir, aller, faire, venir, prendre, pouvoir, vouloir, devoir, savoir**. "
                "They're worth learning by heart because they appear in almost every sentence."
            },
            {"h": "Patterns that help"},
            {
                "list": [
                    "Most singular forms end in **-s, -s, -t**: je fais, tu fais, il fait · je dois, tu dois, il doit.",
                    "**pouvoir, vouloir** end in **-x, -x, -t**: je peux, je veux.",
                    "Many verbs have **two stems**, one for je / tu / il / ils and one for nous / vous: je **boi**s / nous **buv**ons.",
                    "Only three verbs have a **vous** form not ending in -ez: vous **êtes**, vous **faites**, vous **dites**.",
                    "Only four verbs have an **ils** form in **-ont**: ils **sont**, ils **ont**, ils **vont**, ils **font**.",
                ]
            },
        ],
    },
]
