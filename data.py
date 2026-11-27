"""Vocabulary for the built-in French subject, Cours 1-18.

This is only the starting list: it is copied into the database the first time the app runs,
and after that cards are edited in the app (Flashcards → Edit cards).

Each course is (title, "français=English;français=English;..."). An earlier handout also
numbered 17 (Loisirs, 20/10) is filed as course 9 (Les loisirs).
"""

_RAW_COURSES = {
    1: (
        "Saluer et se présenter",
        "Bonjour=hello / good morning;Bonsoir=good evening;Salut=hi / bye (informal);Au revoir=goodbye;À bientôt=see you soon;"
        "À demain=see you tomorrow;À tout à l'heure=see you later;Bonne journée=have a good day;Bonne nuit=good night;"
        "Comment ça va ?=how are you?;Ça va très bien !=I'm doing very well!;Merci=thank you;Pardon=sorry / excuse me;"
        "Désolé(e)=sorry;Je m'appelle…=my name is…;J'habite à…=I live in…;Je parle français=I speak French;célibataire=single;"
        "marié(e)=married;l'âge (m)=age;la nationalité=nationality;la ville=city;les goûts (m)=likes / tastes;tutoyer=to use 'tu';vouvoyer=to use 'vous'",
    ),
    2: (
        "Questions simples & en ville",
        "Quel est votre nom ?=what is your name?;Quel âge avez-vous ?=how old are you?;Quelle est votre profession ?=what is your job?;"
        "Quel est votre état civil ?=what is your marital status?;Quelle est votre adresse ?=what is your address?;"
        "Quel est votre numéro de téléphone ?=what is your phone number?;Qu'est-ce que vous faites dans la vie ?=what do you do for a living?;"
        "la gare=train station;le parc=park;la librairie=bookshop;la boulangerie=bakery;le commissariat=police station;le garage=garage;"
        "la piscine=swimming pool;la poste=post office;l'école (f)=school;la boutique=shop;le cinéma=cinema;l'aéroport (m)=airport;"
        "la salle de sport=gym;la pharmacie=pharmacy;le musée=museum;l'hôpital (m)=hospital;la banque=bank;le café=café;"
        "le supermarché=supermarket;le restaurant=restaurant;le parking=car park;"
        "en voiture / en train / en avion=by car / train / plane;en bus / en métro / en taxi=by bus / metro / taxi;"
        "à vélo / à moto / à pied / à cheval=by bike / motorbike / on foot / on horseback;"
        "sur=on;sous=under;dans=in;devant=in front of;derrière=behind;en face de=opposite;à côté de=next to;"
        "pourquoi=why;comment=how;pour + infinitif=in order to",
    ),
    3: (
        "Itinéraires, heure & date",
        "Je suis perdu(e)=I'm lost;Je cherche…=I'm looking for…;Où se trouve… ?=where is… ?;tout droit=straight ahead;"
        "tourner à droite / à gauche=to turn right / left;traverser=to cross;continuer=to continue;suivre=to follow;"
        "C'est loin ?=is it far?;C'est tout près=it's very close;au bout de=at the end of;au coin=on the corner;"
        "le croisement=crossroads;à l'angle de=at the corner of;juste en face=right opposite;le couloir=corridor;"
        "au fond du couloir=at the end of the corridor;le rez-de-chaussée=ground floor;monter / descendre l'escalier=go up / down the stairs;"
        "sortir=to go out;dedans / à l'intérieur=inside;dehors / à l'extérieur=outside;en haut / en bas=upstairs / downstairs;"
        "au-dessus / en dessous=above / below;là-bas=over there;"
        "Quelle heure est-il ?=what time is it?;midi / minuit=midday / midnight;et quart=quarter past;et demie=half past;"
        "moins le quart=quarter to;moins dix=ten to;pile=exactly (on the hour);vers=around (approx. time);"
        "du matin / de l'après-midi / du soir=in the morning / afternoon / evening;"
        "janvier / février / mars=January / February / March;avril / mai / juin=April / May / June;"
        "juillet / août / septembre=July / August / September;octobre / novembre / décembre=October / November / December;"
        "le printemps / l'été=spring / summer;l'automne / l'hiver=autumn / winter;le premier janvier=1 January (say 'premier');"
        "vingt-deux=22;quarante-cinq=45;soixante-quatorze=74;quatre-vingt-dix-neuf=99;"
        "J'arrive au bureau=I arrive at the office;J'allume mon ordinateur=I turn on my computer;Je quitte le bureau=I leave the office;Je rentre chez moi=I go home",
    ),
    4: (
        "Les commerces",
        "la boucherie=butcher's;l'épicerie (f)=grocery shop;le fleuriste=florist;le primeur=greengrocer;le caviste=wine merchant;"
        "le pain=bread;le croissant=croissant;la pâtisserie=pastry;les médicaments (m)=medicines;les fleurs (f)=flowers;"
        "la viande=meat;les fruits / les légumes=fruit / vegetables;le jambon=ham;le lait=milk;le sucre=sugar;la confiture=jam;"
        "l'huile (f)=oil;l'ail (m)=garlic;les oignons (m)=onions;les pommes de terre=potatoes;la farine=flour;les œufs (m)=eggs;le sel=salt;"
        "un pot de=a jar of;une bouteille de=a bottle of;un paquet de=a packet of;un kilo de=a kilo of;un peu de=a little;"
        "beaucoup de=a lot of;trop de=too much;le petit-déjeuner=breakfast;le déjeuner=lunch;le goûter=afternoon snack;le dîner=dinner;"
        "verser=to pour;casser=to break / crack;mélanger=to mix;ajouter=to add;laisser reposer=to let rest;"
        "faire chauffer=to heat;faire cuire=to cook;la poêle=frying pan;la pâte=batter / dough;le pot-au-feu=beef & vegetable stew",
    ),
    5: (
        "Au restaurant",
        "la carte=menu (à la carte);le menu=set menu;l'addition (f)=the bill;Vous désirez ?=what would you like?;"
        "Je vais prendre…=I'll have…;Je voudrais / J'aimerais…=I would like…;une formule=set deal;à emporter=takeaway;"
        "comme boisson=as a drink;comme dessert=for dessert;l'entrée (f)=starter;le plat principal=main course;le plat du jour=dish of the day;"
        "Je vous dois combien ?=how much do I owe you?;C'est combien ?=how much is it?;par carte=by card;en liquide=in cash;"
        "Bon appétit=enjoy your meal;Tu peux me passer le sel ?=can you pass me the salt?;"
        "bien cuit / à point=well done / medium;saignant / bleu=rare / very rare;trop cuit=overcooked;"
        "pas assez chaud=not hot enough;C'est délicieux=it's delicious;le riz=rice;les pâtes (f)=pasta;le poisson=fish;le fromage=cheese;"
        "la grillade=grilled meat;le canard=duck;le poulet=chicken;le bœuf=beef;une carafe d'eau=a jug of water;un demi=a half-pint of beer;"
        "J'adore / J'aime=I love / I like;Je déteste=I hate;Je suis allergique=I'm allergic",
    ),
    6: (
        "Les vêtements",
        "le costume=suit (men);l'ensemble (m)=outfit (women);l'imperméable (m)=raincoat;le jean=jeans;le manteau=coat;le pantalon=trousers;"
        "le pull=jumper;le short=shorts;le tee-shirt=T-shirt;la blouse=blouse;la chaussette=sock;la chemise=shirt;la cravate=tie;"
        "la jupe=skirt;la robe=dress;la veste=jacket;le chapeau=hat;le foulard=scarf (light);l'écharpe (f)=scarf (winter);le gant=glove;"
        "le parapluie=umbrella;le sac à main=handbag;la basket=trainer;la chaussure=shoe;les lunettes (f)=glasses;la pantoufle=slipper;"
        "la ceinture=belt;la montre=watch;le portefeuille=wallet;le porte-monnaie=purse;le nœud papillon=bow tie;les bretelles (f)=braces;"
        "rouge / jaune / rose / orange=red / yellow / pink / orange;bleu / noir / gris / vert=blue / black / grey / green;brun / blanc=brown / white;"
        "à rayures=striped;à carreaux=checked;à pois=polka-dot;long / court=long / short;étroit / large=narrow / wide;"
        "en soie / en laine / en coton=silk / wool / cotton;en cuir / en velours / en jean=leather / velvet / denim;"
        "bon marché=cheap;cher / chère=expensive;Quelle taille faites-vous ?=what size are you?;Je fais du 40=I'm a size 40;"
        "la cabine d'essayage=fitting room;essayer=to try on;Je cherche…=I'm looking for…",
    ),
    7: (
        "Famille & professions",
        "le père / la mère=father / mother;le fils / la fille=son / daughter;le frère / la sœur=brother / sister;le mari / l'épouse=husband / wife;"
        "le grand-père / la grand-mère=grandfather / grandmother;l'oncle / la tante=uncle / aunt;le cousin / la cousine=cousin;"
        "le beau-père / la belle-mère=father- / mother-in-law;le beau-frère / la belle-sœur=brother- / sister-in-law;"
        "divorcé(e)=divorced;l'ex-mari=ex-husband;l'enseignant(e)=teacher;l'infirmier / l'infirmière=nurse;le policier / la policière=police officer;"
        "le médecin=doctor;le professeur=teacher / professor;le comptable=accountant;le vendeur / la vendeuse=shop assistant;"
        "le conducteur / la conductrice=driver;l'électricien(ne)=electrician;le coiffeur / la coiffeuse=hairdresser;"
        "le restaurateur / la restauratrice=restaurateur;le secrétaire=secretary;le jardinier / la jardinière=gardener;"
        "le boulanger / la boulangère=baker;l'agent de service=cleaner;le physicien / la physicienne=physicist;"
        "l'ingénieur(e)=engineer;le technicien de laboratoire=lab technician;l'informaticien(ne)=IT specialist;"
        "le responsable de projet=project manager;l'acteur / l'actrice=actor / actress;le dentiste=dentist;le mécanicien=mechanic;"
        "l'ouvrier=worker;le plombier=plumber;le pompier=firefighter;le journaliste=journalist",
    ),
    8: (
        "Activités quotidiennes",
        "se réveiller=to wake up;se lever=to get up;se laver=to wash;s'essuyer=to dry oneself;se préparer=to get ready;se coiffer=to do one's hair;"
        "s'habiller=to get dressed;se dépêcher=to hurry;se raser=to shave;se maquiller=to put on make-up;se reposer=to rest;"
        "s'endormir=to fall asleep;se coucher=to go to bed;s'arrêter=to stop;toujours / tout le temps=always;très souvent=very often;"
        "souvent=often;parfois / quelquefois=sometimes;de temps en temps=from time to time;rarement=rarely;ne… jamais=never",
    ),
    9: (
        "Les loisirs",
        "le ballon=ball;les échecs (m)=chess;le bricolage=DIY;le jardinage=gardening;la lecture=reading;la danse=dancing;la cuisine=cooking;"
        "la peinture=painting;la randonnée=hiking;la sculpture=sculpture;la pétanque=boules;la natation=swimming;l'équitation (f)=horse riding;"
        "la course à pied=running;le vélo=cycling;le ski=skiing;les cartes à jouer=playing cards;la discothèque=nightclub;la fête=party;"
        "aller au cinéma / au musée / au théâtre=to go to the cinema / museum / theatre;regarder la télé=to watch TV;"
        "écouter de la musique=to listen to music;lire un livre=to read a book;dessiner=to draw;peindre=to paint;chanter=to sing;"
        "jouer de la guitare / du piano=to play guitar / piano;aller à un concert=to go to a concert;se promener=to go for a walk;"
        "aller à la plage / à la campagne=to go to the beach / countryside;faire du camping=to go camping;faire une excursion=to go on a trip;voyager=to travel",
    ),
    10: (
        "Météo, nature & invitations",
        "l'arbre (m)=tree;le brouillard=fog;le ciel=sky;l'éclair (m)=lightning;le fleuve=river;le lac=lake;le nuage=cloud;l'orage (m)=thunderstorm;"
        "le soleil=sun;le temps=weather / time;le tonnerre=thunder;le vent=wind;la fleur=flower;la forêt=forest;l'herbe (f)=grass;la lune=moon;"
        "la mer=sea;la montagne=mountain;la neige=snow;la pluie=rain;la plante=plant;la route=road;la terre=earth;"
        "Il fait beau=the weather is nice;Il fait chaud / froid=it's hot / cold;Il fait frais / doux=it's cool / mild;Il pleut=it's raining;"
        "Il neige=it's snowing;Il y a du soleil / du vent=it's sunny / windy;lundi / mardi / mercredi=Mon / Tue / Wed;jeudi / vendredi=Thu / Fri;samedi / dimanche=Sat / Sun;"
        "Oui, volontiers=yes, gladly;Oui, avec plaisir=yes, with pleasure;Oui, je veux bien=yes, I'd like to;Oui, ça me va=yes, that suits me;"
        "Je suis libre=I'm free;Je suis pris(e)=I'm busy;Je ne peux pas=I can't;J'ai un empêchement=something has come up;Réponse souhaitée=RSVP",
    ),
    11: (
        "Vacances & futur",
        "la réservation=booking;la croisière=cruise;l'itinéraire (m)=route;le tour organisé=package tour;le parcours=route / trail;"
        "la plage=beach;le dépliant=leaflet;la brochure=brochure;l'appareil photo (m)=camera;le caméscope=camcorder;la carte postale=postcard;"
        "la crème solaire=sun cream;le coup de soleil=sunburn;le parasol=parasol;la planche à voile=windsurf board;la vague=wave;"
        "le maillot de bain=swimsuit;l'anorak (m)=anorak;la serviette de bain=bath towel;la valise=suitcase;"
        "le week-end prochain=next weekend;la semaine prochaine=next week;demain=tomorrow;l'année prochaine=next year;plus tard=later;"
        "Si tu es libre, viens !=if you're free, come!",
    ),
    12: (
        "Le logement",
        "l'appartement (m)=flat;l'ascenseur (m)=lift;le balcon=balcony;le concierge=caretaker;l'escalier (m)=stairs;l'étage (m)=floor;"
        "le grenier=attic;l'immeuble (m)=building;le jardin=garden;le loyer=rent;le plafond=ceiling;le plancher=floor (boards);"
        "le quartier=neighbourhood;le toit=roof;le voisin / la voisine=neighbour;la boîte aux lettres=letterbox;la cave=cellar;"
        "la chambre à coucher=bedroom;la cheminée=chimney / fireplace;la cuisine=kitchen;l'entrée (f)=hall;la maison=house;la pièce=room;"
        "le salon=living room;la salle à manger=dining room;la salle de bains=bathroom;la terrasse=terrace;la villa=villa;"
        "la buanderie=utility room;le bureau=study / office;les toilettes (f)=toilet;la hauteur=height;la largeur=width;la longueur=length",
    ),
    13: (
        "Rendez-vous, meubles & modaux",
        "Allô !=hello (phone);Qui est à l'appareil ?=who's calling?;à propos de=about / regarding;l'annonce (f)=advert;la surface=surface area;"
        "le mètre carré=square metre;neuf / neuve=brand new;les travaux (m)=building work;visiter=to visit (a place);renseigner=to inform;"
        "les charges (f)=service charges;meublé(e)=furnished;le chauffage=heating;prendre rendez-vous=to make an appointment;"
        "déplacer un rendez-vous=to reschedule an appointment;annuler un rendez-vous=to cancel an appointment;l'armoire (f)=wardrobe;la penderie=clothes closet;"
        "la douche / la baignoire=shower / bath;l'étagère (f)=shelf;la bibliothèque=bookcase;le canapé / le fauteuil=sofa / armchair;"
        "le placard=cupboard;la lampe=lamp;le frigo=fridge;le four=oven;la machine à laver=washing machine;le lave-vaisselle=dishwasher;"
        "la table de chevet=bedside table;la table basse=coffee table;Ça me va parfaitement=that suits me perfectly",
    ),
    14: (
        "Corps & description physique",
        "la tête=head;les cheveux (m)=hair;les yeux (m)=eyes;le nez=nose;la bouche=mouth;les dents (f)=teeth;le visage=face;"
        "la taille=height / size;le poids=weight;la peau=skin;petit / grand=short / tall;gros / mince=fat / slim;blond / brun / roux=blond / dark / red-haired;"
        "châtain=chestnut brown;chauve=bald;court / long=short / long (hair);lisse / raide=straight;bouclé / frisé=curly;"
        "marron / vert / bleu=brown / green / blue (eyes);musclé=muscular;enrobé=plump;paresseux=lazy;élégant=elegant;"
        "les lentilles (f)=contact lenses;de taille moyenne=of average height",
    ),
    15: (
        "Le corps & la santé",
        "le front=forehead;la tempe=temple;le sourcil=eyebrow;le cil=eyelash;la joue=cheek;la narine=nostril;la lèvre=lip;la ride=wrinkle;"
        "la barbe=beard;le cou=neck;le menton=chin;le bras=arm;l'épaule (f)=shoulder;le coude=elbow;le poignet=wrist;l'ongle (m)=nail;"
        "le muscle=muscle;la jambe=leg;la cuisse=thigh;le genou=knee;le mollet=calf;la cheville=ankle;l'orteil (m)=toe;"
        "le cerveau=brain;le cœur=heart;le foie=liver;les poumons (m)=lungs;l'estomac (m)=stomach;les reins (m)=kidneys;les nerfs (m)=nerves;"
        "la fièvre=fever;la grippe=flu;le rhume=cold;tousser=to cough;éternuer=to sneeze;se moucher=to blow one's nose;guérir=to recover;"
        "se soigner=to look after oneself;le médicament=medicine;le médecin / le docteur=doctor;malade=ill;en forme=fit / well;"
        "en bonne santé=in good health;cassé(e)=broken;avoir mal à la gorge=to have a sore throat;avoir mal à la tête=to have a headache;"
        "avoir mal au ventre=to have a stomach ache;l'ordonnance (f)=prescription;les courbatures (f)=aches",
    ),
    16: (
        "Urgences & rendez-vous médical",
        "Qu'est-ce qu'il vous arrive ?=what's the matter with you?;Je ne me sens pas bien=I don't feel well;le paracétamol=paracetamol;"
        "l'appétit (m)=appetite;contagieux=contagious;éviter=to avoid;Restez au lit=stay in bed;Lavez-vous les mains=wash your hands;"
        "le SAMU (15)=medical emergency (15);les pompiers (18)=fire brigade (18);la police (17)=police (17);le 112=European emergency number;"
        "les secours (m)=emergency services;l'accident (m)=accident;la victime=victim;l'incendie (m)=fire;inconscient=unconscious;"
        "perdre connaissance=to faint;voler=to steal;la plainte=complaint;le cabinet médical=doctor's surgery;le secrétariat=reception;"
        "épeler=to spell;ausculter=to examine (listen to chest);Allongez-vous=lie down;Inspirez / Expirez=breathe in / out;"
        "Ouvrez la bouche=open your mouth;J'ai mal=it hurts;C'est douloureux=it's painful;Plus tôt / plus tard ?=earlier / later?;"
        "Ça me convient=that suits me;Je voudrais prendre rendez-vous=I'd like to make an appointment;Je peux vous proposer…=I can offer you…;"
        "Pour quand ?=for when?;C'est noté=noted;Ne paniquez pas=don't panic;ne bougez pas les victimes=don't move the victims",
    ),
    17: (
        "Parler de son travail",
        "l'acteur / l'actrice=actor / actress;l'agriculteur / l'agricultrice=farmer;le formateur / la formatrice=trainer;"
        "l'avocat / l'avocate=lawyer;l'employé / l'employée=employee;le serveur / la serveuse=waiter / waitress;"
        "le vendeur / la vendeuse=shop assistant;l'étudiant / l'étudiante=student;l'infirmier / l'infirmière=nurse;"
        "le boulanger / la boulangère=baker;le cuisinier / la cuisinière=cook;le chanteur / la chanteuse=singer;"
        "le directeur / la directrice=director / manager;le professeur / la professeure=teacher;le policier / la policière=police officer;"
        "le mathématicien / la mathématicienne=mathematician;le / la scientifique=scientist;le physicien / la physicienne=physicist;"
        "l'ingénieur / l'ingénieure=engineer;le médecin=doctor (m & f);le mécanicien / la mécanicienne=mechanic;"
        "le coiffeur / la coiffeuse=hairdresser;le / la dentiste=dentist;l'ouvrier / l'ouvrière=worker (factory / building site);"
        "le plombier / la plombière=plumber;le pompier / la pompière=firefighter;le / la journaliste=journalist;le maçon=bricklayer;"
        "le cordonnier / la cordonnière=shoe repairer;le / la vétérinaire=vet;le facteur / la factrice=postman / postwoman;"
        "le / la fleuriste=florist;la femme de ménage=cleaner;le / la peintre=painter;le technicien / la technicienne=technician;"
        "l'informaticien / l'informaticienne=IT specialist;"
        "soigner=to treat / care for;réparer=to repair;couper les cheveux=to cut hair;éteindre un incendie=to put out a fire;"
        "distribuer le courrier=to deliver the post;la fuite d'eau=water leak;le lavabo=washbasin;la cantine=canteen;"
        "les produits chimiques (m)=chemicals;s'occuper de=to take care of / deal with;la poussière=dust;la tache=stain;"
        "rapide et efficace=quick and efficient;faire attention à=to be careful with;protéger=to protect;le sol=floor;le mur=wall;"
        "précis(e)=precise;créatif / créative=creative;conseiller=to advise;les responsabilités (f)=responsibilities;"
        "chercher=to search / do research;analyser=to analyse;développer=to develop;construire=to build;mesurer=to measure;"
        "innover=to innovate;étudier=to study;programmer=to program;observer=to observe;expérimenter=to experiment;"
        "résoudre=to solve;collaborer=to collaborate;communiquer=to communicate;travailler ensemble=to work together;"
        "la particule=particle;faire des recherches=to do research;tester=to test;vérifier=to check;l'équipement (m)=equipment;"
        "la machine=machine;l'ordinateur (m)=computer;l'Univers (m)=the Universe",
    ),
    18: (
        "Décrire une action au passé",
        "le bureau=desk / office;Dans mon bureau, il y a…=in my office there is / there are…;Sur mon bureau, il y a…=on my desk there is / there are…;"
        "l'écran (m)=screen;le clavier=keyboard;la souris=mouse;la lampe de bureau=desk lamp;les enceintes (f)=speakers;l'horloge (f)=clock;"
        "le stylo=pen;le crayon=pencil;le pot à crayons=pencil pot;le carnet=notebook;l'agrafeuse (f)=stapler;les ciseaux (m)=scissors;"
        "la tasse=mug / cup;le téléphone portable=mobile phone;la plante verte=house plant;le cadre=picture frame;le tableau en liège=corkboard;"
        "les post-it (m)=sticky notes;la gourde=water bottle;les lunettes (f)=glasses;le tiroir=drawer;la chaise de bureau=office chair;"
        "du lundi au vendredi=from Monday to Friday;Tu commences à quelle heure ?=what time do you start?;malheureusement=unfortunately;"
        "Depuis combien de temps… ?=for how long…? / since when…?;depuis six mois=for six months;Bon courage !=good luck! / hang in there!;"
        "prendre un café=to have a coffee;avec plaisir=with pleasure;la pause déjeuner=lunch break;Tu es libre après le travail ?=are you free after work?;"
        "Dommage !=what a shame!;faire ses devoirs=to do one's homework;l'entourage (m)=the people around you;progresser=to make progress;"
        "le voisin / la voisine=neighbour;travailler à la maison=to work from home;"
        "hier=yesterday;l'année dernière=last year;la semaine dernière=last week;le lundi suivant=the following Monday;prendre l'avion=to fly / to take the plane;"
        "une heure de vol=an hour's flight;le courrier=the post / the mail;l'ascenseur (m)=lift;l'enveloppe (f)=envelope;le message électronique=email;"
        "allumer l'ordinateur=to switch on the computer;éteindre=to switch off / to put out;Il est né à Marseille=he was born in Marseille;"
        "Il est mort à Lyon=he died in Lyon;tomber=to fall;monter=to go up / to get on;descendre=to go down / to get off;retourner=to go back;"
        "rentrer=to go home / to come back;rester=to stay;entrer=to go in;sortir=to go out;Je ne suis pas allé(e)=I didn't go;Je n'ai pas vu…=I didn't see…;"
        "Racontez votre dernier voyage=tell us about your last trip",
    ),
}


def _parse(raw):
    pairs = (pair.split("=", 1) for pair in raw.split(";"))
    return [(front.strip(), back.strip()) for front, back in pairs]


# {course number: (title, [(French, English), ...])}
FRENCH_VOCAB = {number: (title, _parse(raw)) for number, (title, raw) in _RAW_COURSES.items()}
