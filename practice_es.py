"""Spanish verbs for the Verbs tab of the Spanish subject.

Regular verbs are conjugated by rule. A verb's entry only lists what is irregular about it:

  change   stem change in the present (and subjunctive): "ie" (pensar → pienso), "ue" (dormir →
           duermo), "i" (pedir → pido), or "u-ue" (jugar → juego). -ir verbs with a change also
           have the weak change (e → i, o → u) in the indefinido's 3rd persons and the subjunctive's
           nosotros / vosotros forms (sintió, durmamos).
  yo       an irregular yo form of the present (tengo); the subjunctive is built on it (tenga).
  pret     a strong indefinido stem (tuv- → tuve, tuviste, tuvo…).
  fut      an irregular future / conditional stem (tendr-).
  part     an irregular past participle (hecho).
  imp_tu   an irregular tú imperative (ten).
  forms    whole tenses written out: {tense: "six forms"} (or five for the imperative).

Spelling at the joins is handled automatically: -car → qu, -gar → gu, -zar → c before e
(busqué, llegue, empecé); -guir → g before a / o (sigo, siga).

Every verb is exported with full tables for each tense, so the front end only has to quiz.
A form may list accepted alternatives separated by "|" (the first one is shown).
"""

SUBJECTS = ["yo", "tú", "él / ella / usted", "nosotros", "vosotros", "ellos / ellas / ustedes"]
IMPERATIVE_SUBJECTS = ["(tú)", "(usted)", "(nosotros)", "(vosotros)", "(ustedes)"]
REFLEXIVE = ["me", "te", "se", "nos", "os", "se"]
HABER = ["he", "has", "ha", "hemos", "habéis", "han"]

TENSES = [
    ("pres", "Presente"),
    ("perf", "Pretérito perfecto"),
    ("pret", "Indefinido"),
    ("impf", "Imperfecto"),
    ("fut", "Futuro"),
    ("cond", "Condicional"),
    ("subjunctive", "Presente de subjuntivo"),
    ("imp", "Imperativo"),
]

ENDINGS = {
    "pres": {
        "ar": ["o", "as", "a", "amos", "áis", "an"],
        "er": ["o", "es", "e", "emos", "éis", "en"],
        "ir": ["o", "es", "e", "imos", "ís", "en"],
    },
    "pret": {
        "ar": ["é", "aste", "ó", "amos", "asteis", "aron"],
        "er": ["í", "iste", "ió", "imos", "isteis", "ieron"],
        "ir": ["í", "iste", "ió", "imos", "isteis", "ieron"],
    },
    "impf": {
        "ar": ["aba", "abas", "aba", "ábamos", "abais", "aban"],
        "er": ["ía", "ías", "ía", "íamos", "íais", "ían"],
        "ir": ["ía", "ías", "ía", "íamos", "íais", "ían"],
    },
    "subj": {
        "ar": ["e", "es", "e", "emos", "éis", "en"],
        "er": ["a", "as", "a", "amos", "áis", "an"],
        "ir": ["a", "as", "a", "amos", "áis", "an"],
    },
}
FUTURE = ["é", "ás", "á", "emos", "éis", "án"]
CONDITIONAL = ["ía", "ías", "ía", "íamos", "íais", "ían"]
STRONG_PRETERITE = ["e", "iste", "o", "imos", "isteis", "ieron"]
STRONG_PERSONS = (0, 1, 2, 5)  # yo, tú, él, ellos: the persons that take a stem change


def _join(stem, ending, infinitive):
    """Attach an ending, keeping the consonant sound: busc + é → busqué, sigu + o → sigo."""
    first = ending[:1]
    if first in "eé":
        if infinitive.endswith("car") and stem.endswith("c"):
            stem = stem[:-1] + "qu"
        elif infinitive.endswith("gar") and stem.endswith("g"):
            stem = stem[:-1] + "gu"
        elif infinitive.endswith("zar") and stem.endswith("z"):
            stem = stem[:-1] + "c"
    elif first in "aoáó" and infinitive.endswith("guir") and stem.endswith("gu"):
        stem = stem[:-1]
    return stem + ending


def _replace_last(stem, old, new):
    position = stem.rfind(old)
    return stem if position < 0 else stem[:position] + new + stem[position + len(old) :]


def _strong_change(stem, change):
    """The present-tense stem change: pens → piens, dorm → duerm, ped → pid, jug → jueg."""
    if change == "ie":
        return _replace_last(stem, "e", "ie")
    if change == "ue":
        return _replace_last(stem, "o", "ue")
    if change == "u-ue":
        return _replace_last(stem, "u", "ue")
    if change == "i":
        return _replace_last(stem, "e", "i")
    return stem


def _weak_change(stem, change):
    """The -ir verbs' smaller change: sent → sint, dorm → durm (sintió, durmamos)."""
    if change in ("ie", "i"):
        return _replace_last(stem, "e", "i")
    if change == "ue":
        return _replace_last(stem, "o", "u")
    return stem


def _split(forms):
    return forms.split() if isinstance(forms, str) else list(forms)


def conjugate(infinitive, *, change=None, yo=None, pret=None, fut=None, part=None, imp_tu=None, forms=None):
    """Full tables for a (non-reflexive) infinitive, as {tense: [forms]}."""
    forms = {tense: _split(value) for tense, value in (forms or {}).items()}
    group = infinitive[-2:].replace("í", "i")  # oír is an -ir verb
    base = infinitive[:-2]
    weak = group == "ir" and change in ("ie", "ue", "i")
    tables = {}

    # Presente
    present = []
    for person, ending in enumerate(ENDINGS["pres"][group]):
        stem = _strong_change(base, change) if person in STRONG_PERSONS else base
        present.append(_join(stem, ending, infinitive))
    if yo:
        present[0] = yo
    tables["pres"] = forms.get("pres", present)

    # Presente de subjuntivo: built on the yo form of the present
    yo_stem = tables["pres"][0][:-1]
    subjunctive = []
    for person, ending in enumerate(ENDINGS["subj"][group]):
        stem = yo_stem
        if not yo and person not in STRONG_PERSONS:  # nosotros / vosotros keep the infinitive's stem
            stem = _weak_change(base, change) if weak else base
        subjunctive.append(_join(stem, ending, infinitive))
    tables["subj"] = forms.get("subj", subjunctive)

    # Indefinido
    if pret:
        preterite = [pret + ending for ending in STRONG_PRETERITE]
        if pret.endswith("j"):
            preterite[5] = pret + "eron"  # dijeron, trajeron
    else:
        preterite = []
        for person, ending in enumerate(ENDINGS["pret"][group]):
            stem = _weak_change(base, change) if weak and person in (2, 5) else base
            preterite.append(_join(stem, ending, infinitive))
    tables["pret"] = forms.get("pret", preterite)

    tables["impf"] = forms.get("impf", [base + ending for ending in ENDINGS["impf"][group]])
    future_stem = fut or infinitive
    tables["fut"] = forms.get("fut", [future_stem + ending for ending in FUTURE])
    tables["cond"] = forms.get("cond", [future_stem + ending for ending in CONDITIONAL])

    participle = part or base + ("ado" if group == "ar" else "ido")
    tables["perf"] = [f"{aux} {participle}" for aux in HABER]

    # Imperativo afirmativo: tú, usted, nosotros, vosotros, ustedes
    subj = tables["subj"]
    imperative = [imp_tu or tables["pres"][2], subj[2], subj[3], infinitive[:-1] + "d", subj[5]]
    tables["imp"] = forms.get("imp", imperative)
    return tables


def _reflexive(tables):
    """Add the pronouns: me levanto, me he levantado… (imperatives are left out: see the note)."""
    out = {}
    for tense, forms in tables.items():
        if tense != "imp":
            out[tense] = [f"{pronoun} {form}" for pronoun, form in zip(REFLEXIVE, forms, strict=True)]
    return out


# (infinitive, English, group, options). Groups: ar, er, ir (regular), stem (stem-changing), irr.
VERB_LIST = [
    # Regular -ar
    ("hablar", "to speak", "ar", {}),
    ("trabajar", "to work", "ar", {}),
    ("estudiar", "to study", "ar", {}),
    ("escuchar", "to listen", "ar", {}),
    ("mirar", "to look at / to watch", "ar", {}),
    ("llamar", "to call", "ar", {}),
    ("llegar", "to arrive", "ar", {}),
    ("buscar", "to look for", "ar", {}),
    ("tomar", "to take / to have (food, drink)", "ar", {}),
    ("viajar", "to travel", "ar", {}),
    ("comprar", "to buy", "ar", {}),
    ("cocinar", "to cook", "ar", {}),
    ("bailar", "to dance", "ar", {}),
    ("ayudar", "to help", "ar", {}),
    ("necesitar", "to need", "ar", {}),
    ("esperar", "to wait / to hope", "ar", {}),
    ("pagar", "to pay", "ar", {}),
    ("terminar", "to finish", "ar", {}),
    ("practicar", "to practise", "ar", {}),
    ("preguntar", "to ask", "ar", {}),
    ("olvidar", "to forget", "ar", {}),
    ("cambiar", "to change", "ar", {}),
    ("ganar", "to win / to earn", "ar", {}),
    ("dejar", "to leave / to let", "ar", {}),
    ("enseñar", "to teach / to show", "ar", {}),
    ("explicar", "to explain", "ar", {}),
    # Regular -er
    ("comer", "to eat", "er", {}),
    ("beber", "to drink", "er", {}),
    ("aprender", "to learn", "er", {}),
    ("comprender", "to understand", "er", {}),
    ("vender", "to sell", "er", {}),
    ("correr", "to run", "er", {}),
    ("deber", "to have to / to owe", "er", {}),
    ("responder", "to answer", "er", {}),
    ("romper", "to break", "er", {"part": "roto"}),
    ("leer", "to read", "er", {"part": "leído", "forms": {"pret": "leí leíste leyó leímos leísteis leyeron"}}),
    (
        "creer",
        "to believe",
        "er",
        {"part": "creído", "forms": {"pret": "creí creíste creyó creímos creísteis creyeron"}},
    ),
    # Regular -ir
    ("vivir", "to live", "ir", {}),
    ("escribir", "to write", "ir", {"part": "escrito"}),
    ("abrir", "to open", "ir", {"part": "abierto"}),
    ("recibir", "to receive", "ir", {}),
    ("decidir", "to decide", "ir", {}),
    ("subir", "to go up", "ir", {}),
    ("compartir", "to share", "ir", {}),
    ("descubrir", "to discover", "ir", {"part": "descubierto"}),
    # Stem-changing
    ("pensar", "to think", "stem", {"change": "ie"}),
    ("empezar", "to start", "stem", {"change": "ie"}),
    ("cerrar", "to close", "stem", {"change": "ie"}),
    ("entender", "to understand", "stem", {"change": "ie"}),
    ("preferir", "to prefer", "stem", {"change": "ie"}),
    ("sentir", "to feel / to be sorry", "stem", {"change": "ie"}),
    ("volver", "to come back", "stem", {"change": "ue", "part": "vuelto"}),
    ("dormir", "to sleep", "stem", {"change": "ue"}),
    ("encontrar", "to find", "stem", {"change": "ue"}),
    ("contar", "to tell / to count", "stem", {"change": "ue"}),
    ("recordar", "to remember", "stem", {"change": "ue"}),
    ("jugar", "to play", "stem", {"change": "u-ue"}),
    ("pedir", "to ask for / to order", "stem", {"change": "i"}),
    ("repetir", "to repeat", "stem", {"change": "i"}),
    ("servir", "to serve", "stem", {"change": "i"}),
    ("seguir", "to follow / to carry on", "stem", {"change": "i"}),
    # Irregular
    (
        "ser",
        "to be (permanent)",
        "irr",
        {
            "part": "sido",
            "imp_tu": "sé",
            "forms": {
                "pres": "soy eres es somos sois son",
                "pret": "fui fuiste fue fuimos fuisteis fueron",
                "impf": "era eras era éramos erais eran",
                "subj": "sea seas sea seamos seáis sean",
            },
        },
    ),
    (
        "estar",
        "to be (state, place)",
        "irr",
        {
            "pret": "estuv",
            "forms": {
                "pres": "estoy estás está estamos estáis están",
                "subj": "esté estés esté estemos estéis estén",
            },
        },
    ),
    (
        "ir",
        "to go",
        "irr",
        {
            "forms": {
                "pres": "voy vas va vamos vais van",
                "pret": "fui fuiste fue fuimos fuisteis fueron",
                "impf": "iba ibas iba íbamos ibais iban",
                "subj": "vaya vayas vaya vayamos vayáis vayan",
                "imp": "ve vaya vamos id vayan",
            },
        },
    ),
    ("tener", "to have", "irr", {"change": "ie", "yo": "tengo", "pret": "tuv", "fut": "tendr", "imp_tu": "ten"}),
    ("venir", "to come", "irr", {"change": "ie", "yo": "vengo", "pret": "vin", "fut": "vendr", "imp_tu": "ven"}),
    (
        "hacer",
        "to do / to make",
        "irr",
        {
            "yo": "hago",
            "pret": "hic",
            "fut": "har",
            "part": "hecho",
            "imp_tu": "haz",
            "forms": {"pret": "hice hiciste hizo hicimos hicisteis hicieron"},
        },
    ),
    (
        "decir",
        "to say / to tell",
        "irr",
        {"change": "i", "yo": "digo", "pret": "dij", "fut": "dir", "part": "dicho", "imp_tu": "di"},
    ),
    ("poder", "to be able to", "irr", {"change": "ue", "pret": "pud", "fut": "podr", "forms": {"imp": []}}),
    ("querer", "to want / to love", "irr", {"change": "ie", "pret": "quis", "fut": "querr", "forms": {"imp": []}}),
    (
        "saber",
        "to know (facts, how to)",
        "irr",
        {
            "yo": "sé",
            "pret": "sup",
            "fut": "sabr",
            "forms": {"subj": "sepa sepas sepa sepamos sepáis sepan", "imp": []},
        },
    ),
    ("poner", "to put", "irr", {"yo": "pongo", "pret": "pus", "fut": "pondr", "part": "puesto", "imp_tu": "pon"}),
    ("salir", "to go out / to leave", "irr", {"yo": "salgo", "fut": "saldr", "imp_tu": "sal"}),
    ("traer", "to bring", "irr", {"yo": "traigo", "pret": "traj", "part": "traído"}),
    (
        "dar",
        "to give",
        "irr",
        {
            "forms": {
                "pres": "doy das da damos dais dan",
                "pret": "di diste dio dimos disteis dieron",
                "subj": "dé des dé demos deis den",
            }
        },
    ),
    (
        "ver",
        "to see",
        "irr",
        {
            "part": "visto",
            "forms": {
                "pres": "veo ves ve vemos veis ven",
                "pret": "vi viste vio vimos visteis vieron",
                "impf": "veía veías veía veíamos veíais veían",
                "subj": "vea veas vea veamos veáis vean",
            },
        },
    ),
    (
        "oír",
        "to hear",
        "irr",
        {
            "yo": "oigo",
            "fut": "oir",
            "part": "oído",
            "imp_tu": "oye",
            "forms": {
                "pres": "oigo oyes oye oímos oís oyen",
                "pret": "oí oíste oyó oímos oísteis oyeron",
                "impf": "oía oías oía oíamos oíais oían",
            },
        },
    ),
    ("conocer", "to know (people, places)", "irr", {"yo": "conozco"}),
    ("conducir", "to drive", "irr", {"yo": "conduzco", "pret": "conduj"}),
    (
        "construir",
        "to build",
        "irr",
        {
            "yo": "construyo",
            "forms": {
                "pres": "construyo construyes construye construimos construís construyen",
                "pret": "construí construiste construyó construimos construisteis construyeron",
            },
        },
    ),
]

# Reflexive verbs: (infinitive with -se, English, group, options for the plain verb)
REFLEXIVE_VERBS = [
    ("levantarse", "to get up", "ar", {}),
    ("ducharse", "to have a shower", "ar", {}),
    ("llamarse", "to be called", "ar", {}),
    ("quedarse", "to stay", "ar", {}),
    ("preocuparse", "to worry", "ar", {}),
    ("acostarse", "to go to bed", "stem", {"change": "ue"}),
    ("despertarse", "to wake up", "stem", {"change": "ie"}),
    ("sentarse", "to sit down", "stem", {"change": "ie"}),
    ("vestirse", "to get dressed", "stem", {"change": "i"}),
    ("divertirse", "to have fun", "stem", {"change": "ie"}),
]

NOTES = {
    "ser": "Completely irregular. The indefinido is the same as **ir**: fui, fuiste, fue…",
    "estar": "Accents on estás, está, están. Indefinido stem **estuv-**: estuve, estuviste, estuvo…",
    "ir": "Indefinido shared with **ser**. Imperative: **ve**, vaya, **vamos**, id, vayan.",
    "tener": "**tengo**, then e → ie (tienes). Indefinido **tuv-**, future **tendr-**, imperative **ten**.",
    "venir": "**vengo**, then e → ie (vienes). Indefinido **vin-**, future **vendr-**, imperative **ven**.",
    "hacer": "**hago**. Indefinido hice… but **hizo** (z keeps the sound). Future **har-**, participle **hecho**.",
    "decir": "**digo**, e → i (dices). Indefinido **dij-** (dijeron, no i). Future **dir-**, participle **dicho**.",
    "poder": "o → ue (puedo). Indefinido **pud-**, future **podr-**. No imperative in everyday use.",
    "querer": "e → ie (quiero). Indefinido **quis-**, future **querr-**. No imperative in everyday use.",
    "saber": "**sé** (with an accent), subjunctive **sepa**. Indefinido **sup-**, future **sabr-**.",
    "poner": "**pongo**. Indefinido **pus-**, future **pondr-**, participle **puesto**, imperative **pon**.",
    "salir": "**salgo**. Future **saldr-**, imperative **sal**. The indefinido is regular: salí.",
    "traer": "**traigo**. Indefinido **traj-** (trajeron, no i).",
    "dar": "**doy**. The indefinido takes -er endings without accents: di, dio. Subjunctive **dé**.",
    "ver": "**veo**, imperfecto **veía** (keeps the e). Indefinido without accents: vi, vio. Participle **visto**.",
    "oír": "**oigo**, oyes, oye… (y between vowels). Indefinido oyó, oyeron.",
    "conocer": "Only the yo form is irregular: **conozco** (and the subjunctive: conozca).",
    "conducir": "**conduzco**; indefinido **conduj-** (condujeron).",
    "construir": "Verbs in -uir add **y**: construyo, construyes… construyó, construyeron.",
    "leer": "Indefinido: leyó, leyeron (y between vowels), and leíste, leímos with accents.",
    "creer": "Like leer: creyó, creyeron.",
    "jugar": "u → ue (juego), the only verb with this change. -gar: jugué, juegue.",
    "empezar": "e → ie (empiezo), and -zar → c before e: empecé, empiece.",
    "seguir": "e → i (sigo, sigues), and gu → g before a / o: sigo, siga.",
    "llegar": "-gar → gu before e: llegué, llegue.",
    "pagar": "-gar → gu before e: pagué, pague.",
    "buscar": "-car → qu before e: busqué, busque.",
    "practicar": "-car → qu before e: practiqué, practique.",
    "explicar": "-car → qu before e: expliqué, explique.",
}


def build_verbs():
    verbs = []
    for infinitive, english, group, options in VERB_LIST:
        verbs.append(_build(infinitive, english, group, options))
    for infinitive, english, group, options in REFLEXIVE_VERBS:
        verbs.append(_build(infinitive, english, group, options, reflexive=True))
    return verbs


def _build(infinitive, english, group, options, *, reflexive=False):
    plain = infinitive[:-2] if reflexive else infinitive
    tables = conjugate(plain, **options)
    if reflexive:
        tables = _reflexive(tables)
    note = NOTES.get(plain)
    if reflexive:
        note = "Reflexive: the pronoun goes before the verb (me levanto, me he levantado)."
    return {
        "inf": infinitive,
        "en": english,
        "g": group,
        "pron": reflexive,
        "note": note,
        "subj": SUBJECTS,  # subject pronouns, as in the French verb data
        "pres": tables["pres"],
        "perf": tables["perf"],
        "pret": tables["pret"],
        "impf": tables["impf"],
        "fut": tables["fut"],
        "cond": tables["cond"],
        "subjunctive": tables["subj"],
        "imp": tables.get("imp") or None,
    }


VERBS = build_verbs()


# Explanations shown in the Verbs tab (same block format as grammar.py).
TENSE_NOTES = {
    "pres": "Presente: what happens regularly, or now. Also near-future plans: *Mañana trabajo.*",
    "perf": "Pretérito perfecto = **haber** (he, has, ha…) + participle. Recent past or with *hoy, esta semana, ya, nunca*.",
    "pret": "Indefinido: finished events at a specific time (*ayer, el año pasado*). Watch the accents on yo and él.",
    "impf": "Imperfecto: habits, descriptions and background in the past. -ar → -aba, -er / -ir → -ía.",
    "fut": "Futuro: infinitive + é, ás, á, emos, éis, án. Irregular verbs change the stem, not the endings.",
    "cond": "Condicional: future stem + ía, ías, ía… Same irregular stems as the future (tendría, haría).",
    "subjunctive": "Subjuntivo: take the yo form, drop the -o and swap the vowel: -ar → -e, -er / -ir → -a.",
    "imp": "Imperativo: tú = él form of the present (habla); usted, nosotros and ustedes use the subjunctive; vosotros = infinitive − r + d.",
}

VERB_GROUPS = [
    {
        "g": "ar",
        "t": "-ar verbs (hablar)",
        "rule": "Present: -o, -as, -a, -amos, -áis, -an.",
        "body": [
            {"p": "Most Spanish verbs end in **-ar**, and almost all of them are regular."},
            {
                "table": [
                    ["", "Presente", "Indefinido", "Imperfecto"],
                    ["yo", "habl**o**", "habl**é**", "habl**aba**"],
                    ["tú", "habl**as**", "habl**aste**", "habl**abas**"],
                    ["él / ella / usted", "habl**a**", "habl**ó**", "habl**aba**"],
                    ["nosotros", "habl**amos**", "habl**amos**", "habl**ábamos**"],
                    ["vosotros", "habl**áis**", "habl**asteis**", "habl**abais**"],
                    ["ellos / ustedes", "habl**an**", "habl**aron**", "habl**aban**"],
                ]
            },
            {"warn": "The accent matters: **hablo** (I speak) vs **habló** (he spoke)."},
            {
                "tip": "Spelling changes keep the sound before e: -car → **qu** (busqué), -gar → **gu** (llegué), -zar → **c** (empecé)."
            },
        ],
    },
    {
        "g": "er",
        "t": "-er verbs (comer)",
        "rule": "Present: -o, -es, -e, -emos, -éis, -en.",
        "body": [
            {
                "table": [
                    ["", "Presente", "Indefinido", "Imperfecto"],
                    ["yo", "com**o**", "com**í**", "com**ía**"],
                    ["tú", "com**es**", "com**iste**", "com**ías**"],
                    ["él / ella / usted", "com**e**", "com**ió**", "com**ía**"],
                    ["nosotros", "com**emos**", "com**imos**", "com**íamos**"],
                    ["vosotros", "com**éis**", "com**isteis**", "com**íais**"],
                    ["ellos / ustedes", "com**en**", "com**ieron**", "com**ían**"],
                ]
            },
            {"p": "-er and -ir verbs share the indefinido and imperfecto endings."},
        ],
    },
    {
        "g": "ir",
        "t": "-ir verbs (vivir)",
        "rule": "Present: -o, -es, -e, -imos, -ís, -en.",
        "body": [
            {"p": "Like -er verbs, except **nosotros** and **vosotros** in the present: viv**imos**, viv**ís**."},
            {
                "table": [
                    ["", "Presente", "Futuro", "Subjuntivo"],
                    ["yo", "viv**o**", "vivir**é**", "viv**a**"],
                    ["tú", "viv**es**", "vivir**ás**", "viv**as**"],
                    ["él / ella / usted", "viv**e**", "vivir**á**", "viv**a**"],
                    ["nosotros", "viv**imos**", "vivir**emos**", "viv**amos**"],
                    ["vosotros", "viv**ís**", "vivir**éis**", "viv**áis**"],
                    ["ellos / ustedes", "viv**en**", "vivir**án**", "viv**an**"],
                ]
            },
        ],
    },
    {
        "g": "stem",
        "t": "Stem-changing verbs",
        "rule": "e → ie, o → ue or e → i in the stressed stem (not nosotros / vosotros).",
        "body": [
            {
                "p": "These verbs change the vowel of the stem when it is stressed: in the present for yo, tú, él "
                'and ellos (the "boot"), and in the same persons of the subjunctive.'
            },
            {
                "table": [
                    ["Change", "Example", "Also"],
                    ["e → ie", "p**ie**nso, pensamos", "empezar, cerrar, entender, preferir, sentir"],
                    ["o → ue", "d**ue**rmo, dormimos", "volver, encontrar, contar, recordar, poder"],
                    ["e → i", "p**i**do, pedimos", "repetir, servir, seguir, vestirse"],
                    ["u → ue", "j**ue**go, jugamos", "only jugar"],
                ]
            },
            {
                "warn": "-ir stem-changers also change in the indefinido's 3rd persons (s**i**ntió, d**u**rmieron) "
                "and in nosotros / vosotros of the subjunctive (s**i**ntamos, d**u**rmamos)."
            },
        ],
    },
    {
        "g": "irr",
        "t": "Irregular verbs",
        "rule": "",
        "body": [
            {"p": "The most common verbs are irregular. Most of their patterns fall into a few groups:"},
            {
                "list": [
                    "**-go in the yo form**: tengo, vengo, hago, digo, pongo, salgo, traigo, oigo. The subjunctive keeps it: tenga, haga.",
                    "**Strong indefinido** (no accents): tuve, estuve, pude, puse, supe, quise, vine, hice, dije, traje.",
                    "**Irregular future / conditional stems**: tendr-, vendr-, pondr-, saldr-, podr-, sabr-, querr-, har-, dir-.",
                    "**Short tú imperatives**: ten, ven, pon, sal, haz, di, sé, ve.",
                    "**Irregular participles**: hecho, dicho, visto, escrito, puesto, vuelto, roto, abierto, descubierto.",
                ]
            },
            {"tip": "**ser** and **ir** share the indefinido: *fui* means both *I was* and *I went*."},
        ],
    },
]
