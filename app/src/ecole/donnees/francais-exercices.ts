// Les exercices à choix du français de 6e : grammaire, accords, homophones, lexique.
// Chaque exercice : une question, la bonne réponse, des erreurs plausibles et l'aide de Plume.
export type Item = { q: string; ok: string; ko: string[]; aide: string; sous?: string };

const it = (q: string, ok: string, ko: string[], aide: string, sous?: string): Item => ({ q, ok, ko, aide, sous });

// ---------------------------------------------------------------- les classes de mots
export const NATURES_BASE = ["nom commun", "nom propre", "verbe", "adjectif", "déterminant"];
export const NATURES_AUTRES = ["pronom", "adverbe", "préposition", "conjonction de coordination"];
const DEF_NATURE: Record<string, string> = {
  "nom commun": "un nom commun. Il désigne une personne, un animal, une chose ou une idée, et on peut mettre un déterminant devant : le but, un ballon.",
  "nom propre": "un nom propre. Il désigne un être ou un lieu unique et prend une majuscule : Léo, Lyon.",
  verbe: "un verbe. Il dit une action ou un état et change selon le temps et la personne : je joue, nous jouions.",
  adjectif: "un adjectif. Il donne une précision sur un nom et s'accorde avec lui : un ballon rond, des ballons ronds.",
  déterminant: "un déterminant. Il se place devant un nom : le, la, les, un, ce, ses, mon.",
  pronom: "un pronom. Il remplace un nom ou une personne : il, elle, nous, lui, la.",
  adverbe: "un adverbe. Il précise un verbe, un adjectif ou un autre adverbe et ne change jamais : vite, souvent, très.",
  préposition: "une préposition. Elle relie des mots et ne change jamais : à, de, dans, sur, vers, avec.",
  "conjonction de coordination": "une conjonction de coordination. Elle relie des mots ou des groupes de mots : mais, ou, et, donc, or, ni, car.",
};
/** [phrase avec le mot en **gras**, nature] */
const NATURES: [string, string][] = [
  ["Le **gardien** arrête le tir.", "nom commun"],
  ["Léo tire **dans** le but.", "préposition"],
  ["Les supporters chantent **très** fort.", "adverbe"],
  ["Sami joue bien, **mais** Tom joue mieux.", "conjonction de coordination"],
  ["**Nous** courons sur le terrain.", "pronom"],
  ["Le ballon **rond** roule sur la pelouse.", "adjectif"],
  ["**Cette** équipe gagne souvent.", "déterminant"],
  ["Noa **marque** un but magnifique.", "verbe"],
  ["L'arbitre siffle **souvent**.", "adverbe"],
  ["Jade court **vers** le but.", "préposition"],
  ["Inès **et** Lina jouent ensemble.", "conjonction de coordination"],
  ["**Il** passe le ballon à Malo.", "pronom"],
  ["Ce joueur est très **rapide**.", "adjectif"],
  ["**Lyon** accueille un grand match.", "nom propre"],
  ["Hugo range **ses** crampons.", "déterminant"],
  ["Tu veux jouer **ou** regarder le match ?", "conjonction de coordination"],
  ["Les joueurs **courageux** entrent sur le terrain.", "adjectif"],
  ["Les enfants jouent **derrière** la maison.", "préposition"],
  ["Elle **lui** donne le ballon.", "pronom"],
  ["Le gardien plonge **rapidement**.", "adverbe"],
  ["Le **but** est refusé.", "nom commun"],
  ["Mon frère **joue** au foot.", "verbe"],
  ["Zoé gagne **toujours**.", "adverbe"],
  ["Le public chante **car** son équipe gagne.", "conjonction de coordination"],
  ["Je cours **avec** mes amis.", "préposition"],
  ["La **capitaine** parle à l'équipe.", "nom commun"],
  ["**Marseille** est une grande ville.", "nom propre"],
  ["**Mes** amis arrivent au stade.", "déterminant"],
  ["Ils sont **fatigués** mais heureux.", "adjectif"],
  ["Léo regarde **la** coupe.", "déterminant"],
  ["Je **la** regarde jouer.", "pronom"],
  ["Inès et Lina jouent **ensemble**.", "adverbe"],
  ["Nora **dribble** trois défenseurs.", "verbe"],
  ["**Yanis** garde les buts.", "nom propre"],
  ["Tom a perdu son maillot **dans** le vestiaire.", "préposition"],
  ["Un **petit** ballon roule sous le banc.", "adjectif"],
  ["Les joueurs **ont** gagné.", "verbe"],
  ["Je sais qu'**il** est capitaine.", "pronom"],
  ["Le gardien est **bien** placé.", "adverbe"],
  ["Nous voulons gagner, **donc** nous nous entraînons.", "conjonction de coordination"],
];
export function items_natures(niveau: 1 | 2): Item[] {
  const pool = niveau === 1 ? NATURES_BASE : [...NATURES_BASE, ...NATURES_AUTRES];
  return NATURES.filter(([, n]) => (niveau === 1 ? NATURES_BASE.includes(n) : NATURES_AUTRES.includes(n))).map(([phrase, nature]) => {
    const mot = /\*\*(.+?)\*\*/.exec(phrase)![1];
    return it(`Dans « ${phrase} », quelle est la nature du mot en gras ?`, nature, pool.filter((x) => x !== nature), `Ici, « ${mot} » est ${DEF_NATURE[nature]}`);
  });
}

// ---------------------------------------------------------------- les fonctions
/** [phrase, verbe, sujet, autres groupes] */
const SUJETS: [string, string, string, string[]][] = [
  ["Dans le stade, les supporters de Lyon chantent.", "chantent", "les supporters de Lyon", ["Dans le stade", "le stade", "Lyon"]],
  ["Après le match, les joueurs fatigués rentrent chez eux.", "rentrent", "les joueurs fatigués", ["Après le match", "le match", "chez eux"]],
  ["Sur la pelouse arrivent les deux équipes.", "arrivent", "les deux équipes", ["Sur la pelouse", "la pelouse"]],
  ["Le but que Léo a marqué restera célèbre.", "restera", "Le but que Léo a marqué", ["Léo", "célèbre"]],
  ["Parmi les spectateurs se trouvait mon oncle.", "se trouvait", "mon oncle", ["Parmi les spectateurs", "les spectateurs"]],
  ["Le capitaine et son remplaçant discutent.", "discutent", "Le capitaine et son remplaçant", ["son remplaçant", "Le capitaine"]],
  ["Chaque samedi, Noa et Tom s'entraînent.", "s'entraînent", "Noa et Tom", ["Chaque samedi", "Tom"]],
  ["Hier soir, nous avons regardé le match.", "avons regardé", "nous", ["Hier soir", "le match"]],
  ["Les cris des supporters couvrent la voix du speaker.", "couvrent", "Les cris des supporters", ["des supporters", "la voix du speaker"]],
  ["Dans la cage, le gardien de mon équipe saute.", "saute", "le gardien de mon équipe", ["Dans la cage", "mon équipe"]],
  ["Au fond du terrain courent les ramasseurs de balles.", "courent", "les ramasseurs de balles", ["Au fond du terrain", "les balles"]],
  ["Le jour du match, l'entraîneur de Sami apporte les maillots.", "apporte", "l'entraîneur de Sami", ["Sami", "Le jour du match", "les maillots"]],
];
export function items_sujet(): Item[] {
  return SUJETS.map(([phrase, verbe, sujet, autres]) =>
    it(`Dans « ${phrase} », quel est le sujet du verbe « ${verbe} » ?`, sujet, autres, `Le sujet répond à « qui est-ce qui ? » posé avant le verbe, ou on l'encadre par « c'est… qui ». Ici : c'est « ${sujet} » qui ${verbe}.`),
  );
}

/** [phrase, COD, autres, question posée] */
const COD: [string, string, string[], string][] = [
  ["Léo tire le ballon dans le but.", "le ballon", ["Léo", "dans le but"], "Léo tire quoi ?"],
  ["Le gardien arrête le penalty.", "le penalty", ["Le gardien", "arrête"], "Le gardien arrête quoi ?"],
  ["Nous regardons le match à la télévision.", "le match", ["à la télévision", "Nous"], "Nous regardons quoi ?"],
  ["Inès a marqué deux buts hier.", "deux buts", ["Inès", "hier"], "Inès a marqué quoi ?"],
  ["L'entraîneur félicite ses joueurs après la victoire.", "ses joueurs", ["après la victoire", "L'entraîneur"], "L'entraîneur félicite qui ?"],
  ["Sami aime le football.", "le football", ["Sami", "aime"], "Sami aime quoi ?"],
  ["Les supporters chantent leur hymne dans les tribunes.", "leur hymne", ["dans les tribunes", "Les supporters"], "Les supporters chantent quoi ?"],
  ["Tom a perdu son maillot dans le vestiaire.", "son maillot", ["dans le vestiaire", "Tom"], "Tom a perdu quoi ?"],
  ["Le public acclame l'équipe victorieuse.", "l'équipe victorieuse", ["Le public", "victorieuse"], "Le public acclame qui ?"],
  ["L'arbitre cherche son sifflet partout.", "son sifflet", ["partout", "L'arbitre"], "L'arbitre cherche quoi ?"],
  ["Nora ramasse le ballon près de la ligne.", "le ballon", ["Nora", "près de la ligne"], "Nora ramasse quoi ?"],
  ["Le défenseur suit l'attaquant jusqu'au but.", "l'attaquant", ["Le défenseur", "jusqu'au but"], "Le défenseur suit qui ?"],
];
export function items_cod(): Item[] {
  return COD.map(([phrase, cod, autres, qq]) =>
    it(`Dans « ${phrase} », quel est le COD (complément d'objet direct) ?`, cod, autres, `Le COD complète le verbe sans préposition. On le trouve en posant « qui ? » ou « quoi ? » après le verbe : ${qq} → ${cod}.`),
  );
}

const COI: [string, string, string[], string][] = [
  ["Léo parle à son entraîneur.", "à son entraîneur", ["Léo", "son entraîneur"], "Léo parle à qui ?"],
  ["Inès joue au football.", "au football", ["Inès", "joue"], "Inès joue à quoi ?"],
  ["Nous pensons à la finale.", "à la finale", ["Nous", "la finale"], "Nous pensons à quoi ?"],
  ["Tom parle de son dernier match.", "de son dernier match", ["Tom", "son dernier match"], "Tom parle de quoi ?"],
  ["Je téléphone à mon cousin.", "à mon cousin", ["Je", "mon cousin"], "Je téléphone à qui ?"],
  ["Sami obéit à l'arbitre.", "à l'arbitre", ["Sami", "l'arbitre"], "Sami obéit à qui ?"],
  ["Les joueurs rêvent de la coupe.", "de la coupe", ["Les joueurs", "la coupe"], "Les joueurs rêvent de quoi ?"],
  ["Nora ressemble à sa sœur.", "à sa sœur", ["Nora", "sa sœur"], "Nora ressemble à qui ?"],
  ["Le gardien se méfie de ce tireur.", "de ce tireur", ["Le gardien", "ce tireur"], "Le gardien se méfie de qui ?"],
  ["Hugo répond à l'arbitre.", "à l'arbitre", ["Hugo", "répond"], "Hugo répond à qui ?"],
];
export function items_coi(): Item[] {
  return COI.map(([phrase, coi, autres, qq]) =>
    it(`Dans « ${phrase} », quel est le COI (complément d'objet indirect) ?`, coi, autres, `Le COI complète le verbe avec une préposition (à, de). On pose « à qui ? », « à quoi ? », « de qui ? » ou « de quoi ? » : ${qq} → ${coi}.`),
  );
}

const ATTRIBUTS: [string, string, string[]][] = [
  ["Le gardien est très concentré dans sa cage.", "très concentré", ["Le gardien", "dans sa cage"]],
  ["Mon frère devient capitaine de l'équipe.", "capitaine de l'équipe", ["Mon frère", "l'équipe"]],
  ["Le terrain semble glissant ce matin.", "glissant", ["Le terrain", "ce matin"]],
  ["Inès reste calme pendant le penalty.", "calme", ["Inès", "pendant le penalty"]],
  ["Ce maillot est trop grand pour moi.", "trop grand", ["Ce maillot", "pour moi"]],
  ["Les supporters paraissent heureux après la victoire.", "heureux", ["Les supporters", "après la victoire"]],
  ["Tom est mon meilleur ami.", "mon meilleur ami", ["Tom", "est"]],
  ["Le ballon semble dégonflé depuis hier.", "dégonflé", ["Le ballon", "depuis hier"]],
  ["Léo reste le meilleur buteur du club.", "le meilleur buteur du club", ["Léo", "du club"]],
  ["Les joueurs deviennent nerveux avant la finale.", "nerveux", ["Les joueurs", "avant la finale"]],
];
export function items_attribut(): Item[] {
  return ATTRIBUTS.map(([phrase, att, autres]) =>
    it(`Dans « ${phrase} », quel est l'attribut du sujet ?`, att, autres, `L'attribut du sujet suit un verbe d'état (être, devenir, sembler, paraître, rester) et dit comment est le sujet. Ici : « ${att} » décrit le sujet.`),
  );
}

const CC: [string, string, string, string][] = [
  ["Les enfants jouent dans la cour.", "dans la cour", "lieu", "Où jouent-ils ?"],
  ["Nous nous retrouvons devant le stade.", "devant le stade", "lieu", "Où se retrouvent-ils ?"],
  ["Léo court sur la piste.", "sur la piste", "lieu", "Où court-il ?"],
  ["Le match commence à quinze heures.", "à quinze heures", "temps", "Quand commence le match ?"],
  ["Hier, Sami a marqué un but.", "Hier", "temps", "Quand Sami a-t-il marqué ?"],
  ["Pendant la mi-temps, les joueurs boivent.", "Pendant la mi-temps", "temps", "Quand boivent-ils ?"],
  ["Chaque samedi, nous allons au stade.", "Chaque samedi", "temps", "Quand allons-nous au stade ?"],
  ["Le gardien plonge rapidement.", "rapidement", "manière", "Comment plonge-t-il ?"],
  ["Léo tire avec force.", "avec force", "manière", "Comment tire-t-il ?"],
  ["Les supporters chantent à pleine voix.", "à pleine voix", "manière", "Comment chantent-ils ?"],
  ["Nora dribble avec adresse.", "avec adresse", "manière", "Comment dribble-t-elle ?"],
  ["Après le coup de sifflet, le public applaudit.", "Après le coup de sifflet", "temps", "Quand le public applaudit-il ?"],
];
export function items_cc(): Item[] {
  const types = ["lieu", "temps", "manière", "cause"];
  return CC.map(([phrase, groupe, type, qq]) =>
    it(`Dans « ${phrase} », quel type de complément circonstanciel est « ${groupe} » ?`, `de ${type}`, types.filter((t) => t !== type).map((t) => `de ${t}`), `Le complément circonstanciel de lieu répond à « où ? », celui de temps à « quand ? », celui de manière à « comment ? ». Ici : ${qq} → ${groupe}. C'est un complément de ${type}.`),
  );
}

const COMPLEMENTS_NOM: [string, string, string, string[]][] = [
  ["Le maillot de mon frère est rouge.", "maillot", "de mon frère", ["rouge", "Le maillot"]],
  ["Nous achetons un ballon de football.", "ballon", "de football", ["un ballon", "Nous"]],
  ["Le stade de la ville est immense.", "stade", "de la ville", ["est immense", "Le stade"]],
  ["Le cri des supporters résonne.", "cri", "des supporters", ["résonne", "Le cri"]],
  ["Léo porte des chaussures à crampons.", "chaussures", "à crampons", ["Léo", "des chaussures"]],
  ["La coupe en or brille.", "coupe", "en or", ["brille", "La coupe"]],
  ["J'aime le football de rue.", "football", "de rue", ["J'aime", "le football"]],
  ["Le capitaine de l'équipe parle.", "capitaine", "de l'équipe", ["parle", "Le capitaine"]],
  ["Le sac de sport de Nora est lourd.", "sac", "de sport", ["est lourd", "Nora"]],
];
export function items_compl_nom(): Item[] {
  return COMPLEMENTS_NOM.map(([phrase, nom, compl, autres]) =>
    it(`Dans « ${phrase} », quel groupe est le complément du nom « ${nom} » ?`, compl, autres, `Le complément du nom précise un nom. Il est le plus souvent introduit par une préposition (de, à, en) et on peut le supprimer. Ici, « ${compl} » précise « ${nom} ».`),
  );
}

const EPITHETES: [string, string, string][] = [
  ["Le gardien courageux arrête le tir.", "courageux", "épithète"],
  ["Le gardien est courageux.", "courageux", "attribut du sujet"],
  ["Une équipe motivée entre sur le terrain.", "motivée", "épithète"],
  ["Les supporters semblent déçus.", "déçus", "attribut du sujet"],
  ["Il porte un maillot bleu.", "bleu", "épithète"],
  ["Ce match paraît long.", "long", "attribut du sujet"],
  ["La pelouse verte est humide.", "verte", "épithète"],
  ["Mon cousin reste calme.", "calme", "attribut du sujet"],
  ["Nous avons un nouvel entraîneur.", "nouvel", "épithète"],
  ["Après la finale, les joueurs étaient épuisés.", "épuisés", "attribut du sujet"],
];
export function items_epithete(): Item[] {
  const f = ["épithète", "attribut du sujet", "complément du nom", "COD"];
  return EPITHETES.map(([phrase, mot, fonction]) =>
    it(`Dans « ${phrase} », quelle est la fonction de l'adjectif « ${mot} » ?`, fonction, f.filter((x) => x !== fonction), fonction === "épithète"
      ? `L'adjectif épithète est collé au nom, sans verbe entre les deux : un maillot bleu. Ici, « ${mot} » est collé à son nom.`
      : `L'adjectif attribut est relié au sujet par un verbe d'état (être, sembler, paraître, rester). Ici, un verbe d'état précède « ${mot} ».`),
  );
}

/** [phrase, verbes conjugués] */
const PHRASES: [string, string[]][] = [
  ["Le gardien arrête le tir.", ["arrête"]],
  ["Les supporters chantent dans le stade.", ["chantent"]],
  ["Tom marque un but magnifique après le corner.", ["marque"]],
  ["Léo, le capitaine, lève la coupe.", ["lève"]],
  ["Hier, nous avons gagné le match.", ["avons gagné"]],
  ["Le gardien plonge et il arrête le tir.", ["plonge", "arrête"]],
  ["Quand l'arbitre siffle, les joueurs s'arrêtent.", ["siffle", "s'arrêtent"]],
  ["Je pense que nous allons gagner.", ["pense", "allons gagner"]],
  ["Sami court pendant que Noa défend.", ["court", "défend"]],
  ["Les supporters chantent, car leur équipe mène.", ["chantent", "mène"]],
  ["Léo tire, le ballon touche le poteau, le public retient son souffle.", ["tire", "touche", "retient"]],
  ["Nora sait que son équipe peut gagner si elle reste calme.", ["sait", "peut", "reste"]],
];
export function items_phrases(): { phrase: string; verbes: string[] }[] {
  return PHRASES.map(([phrase, verbes]) => ({ phrase, verbes }));
}

const TYPES_PHRASES: [string, string][] = [
  ["L'arbitre siffle la fin du match.", "déclarative"],
  ["Le gardien a arrêté le penalty.", "déclarative"],
  ["Qui a marqué le premier but ?", "interrogative"],
  ["Veux-tu jouer avec nous ?", "interrogative"],
  ["Est-ce que le match commence à dix heures ?", "interrogative"],
  ["Quel but magnifique !", "exclamative"],
  ["Comme ce joueur court vite !", "exclamative"],
  ["Quelle belle victoire !", "exclamative"],
  ["Passe-moi le ballon !", "impérative"],
  ["Ne quittez pas le terrain.", "impérative"],
  ["Marquons ce but ensemble !", "impérative"],
  ["Écoute bien l'entraîneur.", "impérative"],
  ["Nous gagnerons le tournoi.", "déclarative"],
  ["Où est mon maillot ?", "interrogative"],
];
const DEF_TYPE: Record<string, string> = {
  déclarative: "La phrase déclarative donne une information et se termine par un point.",
  interrogative: "La phrase interrogative pose une question et se termine par un point d'interrogation.",
  exclamative: "La phrase exclamative exprime une émotion (surprise, joie) et se termine par un point d'exclamation.",
  impérative: "La phrase impérative donne un ordre, un conseil ou une interdiction. Son verbe est à l'impératif, sans sujet.",
};
export function items_types(): Item[] {
  const t = ["déclarative", "interrogative", "exclamative", "impérative"];
  return TYPES_PHRASES.map(([phrase, type]) => it(`Quel est le type de la phrase « ${phrase} » ?`, type, t.filter((x) => x !== type), DEF_TYPE[type]));
}

const FORMES: [string, string, string][] = [
  ["Le gardien n'arrête pas le tir.", "négative", "Il y a une négation : ne… pas."],
  ["Tu ne joues jamais au foot ?", "négative", "Il y a une négation : ne… jamais."],
  ["Nous gagnerons le match.", "affirmative", "Il n'y a aucune négation."],
  ["Personne ne marque avant la mi-temps.", "négative", "Il y a une négation : personne… ne."],
  ["Sami ne voit rien sans ses lunettes.", "négative", "Il y a une négation : ne… rien."],
  ["Il y a un but !", "affirmative", "Il n'y a aucune négation."],
  ["L'équipe n'a plus de ballon.", "négative", "Il y a une négation : ne… plus."],
  ["Les joueurs courent vite.", "affirmative", "Il n'y a aucune négation."],
  ["Jamais ce gardien ne quitte sa cage.", "négative", "Il y a une négation : jamais… ne."],
  ["Ne touche pas au ballon !", "négative", "Il y a une négation : ne… pas."],
  ["Tom a déjà marqué deux buts.", "affirmative", "« déjà » n'est pas une négation."],
  ["Nora n'a aucun doute avant le match.", "négative", "Il y a une négation : ne… aucun."],
];
export function items_formes(): Item[] {
  return FORMES.map(([phrase, forme, pourquoi]) =>
    it(`Quelle est la forme de la phrase « ${phrase} » ?`, forme, [forme === "négative" ? "affirmative" : "négative"], `${pourquoi} La forme négative contient une négation (ne… pas, ne… jamais, ne… rien, personne ne…) ; sinon la phrase est à la forme affirmative.`),
  );
}

// ---------------------------------------------------------------- les accords
/** [phrase avec ___, bonne forme, erreurs, aide] */
const ACCORD_SV: [string, string, string[], string][] = [
  ["Les supporters de l'équipe ___ fort. (chanter)", "chantent", ["chante", "chantes"], "Le sujet est « Les supporters » (pluriel), pas « l'équipe » : ils chantent."],
  ["Le public du stade ___ le but. (acclamer)", "acclame", ["acclament", "acclames"], "Le sujet est « Le public » (singulier) : il acclame."],
  ["Sur le terrain ___ les joueurs. (arriver)", "arrivent", ["arrive", "arrives"], "Le sujet est inversé : « les joueurs » (pluriel). Les joueurs arrivent."],
  ["Le ballon que tirent les attaquants ___ dans le filet. (entrer)", "entre", ["entrent", "entres"], "Le sujet est « Le ballon » (singulier), pas « les attaquants » : il entre."],
  ["Les cris que poussent les supporters ___ le gardien. (gêner)", "gênent", ["gêne", "gênes"], "Le sujet est « Les cris » (pluriel) : ils gênent."],
  ["Léo et Sami ___ chaque jour au stade. (jouer)", "jouent", ["joue", "joues"], "Deux sujets (Léo et Sami) : on utilise le pluriel, ils jouent."],
  ["Mon frère, qui adore les buts, ___ le match. (regarder)", "regarde", ["regardent", "regardes"], "Le sujet est « Mon frère » (singulier) : il regarde."],
  ["Derrière le but ___ les ramasseurs de balles. (attendre)", "attendent", ["attend", "attends"], "Le sujet est inversé : « les ramasseurs de balles » (pluriel). Ils attendent."],
  ["Toi et moi, nous ___ gagner. (aller)", "allons", ["allez", "vont"], "Le sujet est « nous » : nous allons."],
  ["Tu ___ le ballon à ton coéquipier. (passer)", "passes", ["passe", "passent"], "Le sujet est « tu » : tu passes, avec un s."],
  ["L'équipe de nos voisins ___ souvent. (gagner)", "gagne", ["gagnent", "gagnes"], "Le sujet est « L'équipe » (singulier) : elle gagne."],
  ["Ce sont les joueurs qui ___ le match. (gagner)", "gagnent", ["gagne", "gagnes"], "« qui » remplace « les joueurs » (pluriel) : ils gagnent."],
  ["Le gardien et le défenseur ___ prêts. (être)", "sont", ["est", "es"], "Deux sujets : « Le gardien et le défenseur » : ils sont."],
  ["Chaque joueur de l'équipe ___ un maillot. (recevoir)", "reçoit", ["reçoivent", "reçois"], "Le sujet est « Chaque joueur » (singulier) : il reçoit."],
];
export function items_accord_sv(): Item[] {
  return ACCORD_SV.map(([q, ok, ko, aide]) => it(`Complète avec la bonne forme du verbe : ${q}`, ok, ko, aide));
}

const ACCORD_GN: [string, string[], string][] = [
  ["des maillots bleus", ["des maillots bleu", "des maillot bleus"], "Le nom et l'adjectif s'accordent : des maillots (pluriel) bleus (pluriel)."],
  ["une grande équipe", ["une grand équipe", "un grande équipe"], "Le déterminant et l'adjectif s'accordent avec « équipe » (féminin) : une grande équipe."],
  ["les nouveaux joueurs", ["les nouveau joueurs", "les nouveaux joueur"], "« joueurs » est au pluriel : les nouveaux joueurs."],
  ["la belle victoire", ["le belle victoire", "la beau victoire"], "« victoire » est féminin : la belle victoire."],
  ["ces gardiens courageux", ["ces gardiens courageuse", "ces gardien courageux"], "« gardiens » est masculin pluriel : courageux, avec un x."],
  ["des chaussures neuves", ["des chaussures neufs", "des chaussure neuves"], "« chaussures » est féminin pluriel : neuves."],
  ["deux buts magnifiques", ["deux but magnifiques", "deux buts magnifique"], "Après « deux », le nom est au pluriel, et l'adjectif aussi : deux buts magnifiques."],
  ["mes vieilles baskets", ["mes vieux baskets", "ma vieilles baskets"], "« baskets » est féminin pluriel : mes vieilles baskets."],
  ["des jeux amusants", ["des jeus amusants", "des jeux amusant"], "« jeu » fait « jeux » au pluriel, et l'adjectif s'accorde : amusants."],
  ["des chevaux rapides", ["des chevals rapides", "des chevaux rapide"], "« cheval » fait « chevaux » au pluriel, et l'adjectif s'accorde : rapides."],
  ["une équipe victorieuse", ["une équipe victorieux", "un équipe victorieuse"], "« équipe » est féminin : une équipe victorieuse."],
  ["ces longues passes", ["ces long passes", "ces longues passe"], "« passes » est féminin pluriel : longues."],
];
export function items_accord_gn(): Item[] {
  return ACCORD_GN.map(([ok, ko, aide]) => it("Quel groupe de mots est bien écrit ?", ok, ko, aide));
}

const PP_ETRE: [string, string, string[], string][] = [
  ["Les joueurs sont ___ au stade. (arriver)", "arrivés", ["arrivé", "arrivées", "arriver"], "Avec être, le participe s'accorde avec le sujet : « Les joueurs » est masculin pluriel, donc arrivés."],
  ["Inès est ___ au match. (aller)", "allée", ["allé", "allés", "aller"], "Avec être, le participe s'accorde avec le sujet : « Inès » est féminin singulier, donc allée."],
  ["Mes cousines sont ___ hier. (venir)", "venues", ["venu", "venus", "venue"], "Le sujet « Mes cousines » est féminin pluriel : venues."],
  ["Léo et Tom sont ___ du terrain. (sortir)", "sortis", ["sorti", "sortie", "sortir"], "Le sujet « Léo et Tom » est masculin pluriel : sortis."],
  ["La balle est ___ dans le filet. (tomber)", "tombée", ["tombé", "tombés", "tomber"], "Le sujet « La balle » est féminin singulier : tombée."],
  ["Les filles sont ___ en vacances. (partir)", "parties", ["partis", "partie", "partir"], "Le sujet « Les filles » est féminin pluriel : parties."],
  ["Le gardien est ___ sur le banc. (rester)", "resté", ["restés", "restée", "rester"], "Le sujet « Le gardien » est masculin singulier : resté."],
  ["Elles sont ___ à la fin du match. (arriver)", "arrivées", ["arrivés", "arrivée", "arriver"], "Le sujet « Elles » est féminin pluriel : arrivées."],
  ["Mon frère est ___ au stade avec moi. (venir)", "venu", ["venus", "venue", "venir"], "Le sujet « Mon frère » est masculin singulier : venu."],
  ["Les joueuses sont ___ sur le terrain. (entrer)", "entrées", ["entrés", "entrée", "entrer"], "Le sujet « Les joueuses » est féminin pluriel : entrées."],
];
export function items_pp_etre(): Item[] {
  return PP_ETRE.map(([q, ok, ko, aide]) => it(`Complète avec le bon participe passé : ${q}`, ok, ko, aide));
}

const PP_AVOIR: [string, string, string[], string][] = [
  ["Les buts que Léo a ___ sont superbes. (marquer)", "marqués", ["marqué", "marquée", "marquer"], "Avec avoir, on accorde si le COD est placé avant le verbe. Ici, le COD « que » remplace « les buts » (masculin pluriel) : marqués."],
  ["Léo a ___ deux buts. (marquer)", "marqué", ["marqués", "marquée", "marquer"], "Ici, le COD « deux buts » est placé après le verbe : le participe ne s'accorde pas, marqué."],
  ["La coupe que l'équipe a ___ brille. (gagner)", "gagnée", ["gagné", "gagnés", "gagner"], "Le COD « que » remplace « la coupe » (féminin singulier) et il est avant le verbe : gagnée."],
  ["Nous avons ___ les joueuses. (voir)", "vu", ["vus", "vue", "voir"], "Le COD « les joueuses » est après le verbe : on n'accorde pas, vu."],
  ["Les maillots qu'elle a ___ sont secs. (laver)", "lavés", ["lavé", "lavée", "laver"], "Le COD « qu' » remplace « les maillots » (masculin pluriel), placé avant : lavés."],
  ["Elles ont ___ le match. (gagner)", "gagné", ["gagnées", "gagnés", "gagner"], "Avec avoir, on n'accorde pas avec le sujet : le COD « le match » est après, donc gagné."],
  ["Où sont les chaussures que tu as ___ ? (mettre)", "mises", ["mis", "mise", "mettre"], "Le COD « que » remplace « les chaussures » (féminin pluriel) et il est avant le verbe : mises."],
  ["Ces matchs, je les ai ___ à la télé. (regarder)", "regardés", ["regardé", "regardée", "regarder"], "Le COD « les » remplace « ces matchs » (masculin pluriel), placé avant : regardés."],
  ["La balle, Tom l'a ___ très loin. (lancer)", "lancée", ["lancé", "lancés", "lancer"], "Le COD « l' » remplace « la balle » (féminin singulier), placé avant : lancée."],
  ["Les supporters ont ___ toute la nuit. (chanter)", "chanté", ["chantés", "chantées", "chanter"], "Il n'y a pas de COD placé avant le verbe : chanté ne s'accorde pas."],
];
export function items_pp_avoir(): Item[] {
  return PP_AVOIR.map(([q, ok, ko, aide]) => it(`Complète avec le bon participe passé : ${q}`, ok, ko, aide));
}

// ---------------------------------------------------------------- les homophones
const A_A: Item[] = [
  it("Choisis le bon mot : Léo ___ un ballon neuf.", "a", ["à"], "« a » est le verbe avoir : on peut dire « avait ». Léo avait un ballon neuf."),
  it("Choisis le bon mot : Nous allons ___ l'entraînement.", "à", ["a"], "« à » est une préposition : on ne peut pas dire « avait »."),
  it("Choisis le bon mot : Le gardien ___ arrêté le penalty.", "a", ["à"], "« a arrêté » : on peut dire « avait arrêté ». C'est le verbe avoir."),
  it("Choisis le bon mot : Je donne le ballon ___ Tom.", "à", ["a"], "On ne peut pas dire « avait Tom » : c'est la préposition à."),
  it("Choisis le bon mot : Mon frère ___ gagné le tournoi.", "a", ["à"], "« avait gagné » est possible : c'est le verbe avoir."),
  it("Choisis le bon mot : Il y ___ un match samedi.", "a", ["à"], "« Il y avait » est possible : c'est le verbe avoir (il y a)."),
  it("Choisis le bon mot : Le ballon ___ rond.", "est", ["et"], "« est » est le verbe être : on peut dire « était »."),
  it("Choisis le bon mot : Léo ___ Noa jouent au foot.", "et", ["est"], "« et » relie deux mots : on peut dire « et aussi ». On ne peut pas dire « était »."),
  it("Choisis le bon mot : Elle ___ capitaine de l'équipe.", "est", ["et"], "« Elle était capitaine » est possible : c'est le verbe être."),
  it("Choisis le bon mot : Il court vite ___ il tire fort.", "et", ["est"], "« et » relie deux groupes de mots ; « était » ne convient pas."),
  it("Choisis le bon mot : Où ___ mon maillot ?", "est", ["et"], "« Où était mon maillot ? » est possible : c'est le verbe être."),
  it("Choisis le bon mot : Sami joue ___ gauche.", "à", ["a"], "On ne peut pas dire « avait gauche » : c'est la préposition à."),
];
const A_B: Item[] = [
  it("Choisis le bon mot : Léo range ___ sac de sport.", "son", ["sont"], "« son » est un déterminant : on peut dire « mon sac ». « sont » est le verbe être (« étaient »)."),
  it("Choisis le bon mot : Les joueurs ___ fatigués.", "sont", ["son"], "On peut dire « Les joueurs étaient fatigués » : c'est le verbe être."),
  it("Choisis le bon mot : ___ veux-tu jouer ?", "Où", ["Ou"], "« où » indique un lieu. « ou » veut dire « ou bien »."),
  it("Choisis le bon mot : Veux-tu jouer au foot ___ au basket ?", "ou", ["où"], "On peut dire « ou bien » : c'est « ou » sans accent."),
  it("Choisis le bon mot : Le stade ___ nous jouons est neuf.", "où", ["ou"], "« où » désigne le lieu (le stade). On ne peut pas dire « ou bien »."),
  it("Choisis le bon mot : ___ joue au foot dans la cour.", "On", ["Ont"], "On peut dire « Il joue » : « on » est un pronom. « ont » est le verbe avoir."),
  it("Choisis le bon mot : Les enfants ___ gagné le match.", "ont", ["on"], "On peut dire « avaient gagné » : c'est le verbe avoir."),
  it("Choisis le bon mot : Sami met ___ maillot rouge.", "son", ["sont"], "On peut dire « mon maillot » : « son » est un déterminant."),
  it("Choisis le bon mot : Tu préfères le rouge ___ le bleu ?", "ou", ["où"], "On peut dire « ou bien » : c'est « ou » sans accent."),
  it("Choisis le bon mot : Ils ___ un beau ballon.", "ont", ["on"], "On peut dire « avaient » : « ont » est le verbe avoir."),
  it("Choisis le bon mot : La ville ___ se joue la finale est grande.", "où", ["ou"], "« où » reprend un lieu (la ville)."),
  it("Choisis le bon mot : En ce moment, ___ s'entraîne beaucoup.", "on", ["ont"], "On peut dire « il s'entraîne » : « on » est un pronom."),
  it("Choisis le bon mot : Les gardiens ___ prêts.", "sont", ["son"], "On peut dire « étaient » : « sont » est le verbe être."),
];
const A_C: Item[] = [
  it("Choisis le bon mot : Léo range ___ crampons dans son sac.", "ses", ["ces", "c'est", "s'est"], "« ses » veut dire « les siens » : on peut dire « mes crampons »."),
  it("Choisis le bon mot : ___ maillots sont à vendre.", "Ces", ["Ses", "C'est", "S'est"], "« ces » montre : on peut dire « ces maillots-là »."),
  it("Choisis le bon mot : ___ un très beau but.", "C'est", ["Ces", "Ses", "S'est"], "« c'est » veut dire « cela est » : on peut dire « cela est un très beau but »."),
  it("Choisis le bon mot : Le gardien ___ blessé pendant le match.", "s'est", ["c'est", "ces", "ses"], "« s'est blessé » : on peut dire « il s'était blessé ». « s'est » est un verbe pronominal."),
  it("Choisis le bon mot : Tom ___ lève tôt.", "se", ["ce"], "« se » accompagne un verbe : on peut dire « me lève » (je me lève). « ce » se met devant un nom."),
  it("Choisis le bon mot : ___ match est le plus important.", "Ce", ["Se"], "« ce » est un déterminant : on peut dire « ce match-là »."),
  it("Choisis le bon mot : Inès adore ___ ballon.", "ce", ["se"], "« ce » est un déterminant placé devant le nom « ballon »."),
  it("Choisis le bon mot : Mon cousin ___ cassé le bras.", "s'est", ["c'est", "ses", "ces"], "On peut dire « il s'était cassé le bras » : c'est « s'est »."),
  it("Choisis le bon mot : ___ difficile de gagner.", "C'est", ["Ces", "Ses", "S'est"], "On peut dire « cela est difficile » : c'est « c'est »."),
  it("Choisis le bon mot : Elle prend ___ chaussures et part.", "ses", ["ces", "c'est", "s'est"], "« ses chaussures » : les chaussures à elle, on peut dire « leurs chaussures »."),
  it("Choisis le bon mot : Regarde ___ joueurs, là-bas !", "ces", ["ses", "c'est", "s'est"], "« ces » sert à montrer : « ces joueurs-là »."),
  it("Choisis le bon mot : Les joueurs ___ rangent près du banc.", "se", ["ce"], "« se » accompagne le verbe : ils se rangent."),
  it("Choisis le bon mot : Léo ___ trompé de chemin.", "s'est", ["c'est", "ces", "ses"], "On peut dire « il s'était trompé » : c'est « s'est »."),
];
const A_D: Item[] = [
  it("Choisis le bon mot : Léo prend ___ balle.", "la", ["là", "l'a"], "« la » est un déterminant : on peut dire « une balle »."),
  it("Choisis le bon mot : Pose le ballon ___ , sur la ligne.", "là", ["la", "l'a"], "« là » indique un lieu : on peut dire « ici »."),
  it("Choisis le bon mot : Mon maillot ? Léo ___ pris.", "l'a", ["la", "là"], "On peut dire « l'avait pris » : « l'a » est « le » + « a »."),
  it("Choisis le bon mot : Il ___ pleuvoir pendant le match.", "peut", ["peu"], "On peut dire « il pouvait » : c'est le verbe pouvoir."),
  it("Choisis le bon mot : Il reste très ___ de temps.", "peu", ["peut"], "« peu » est le contraire de « beaucoup »."),
  it("Choisis le bon mot : Ce joueur ___ courir vite.", "peut", ["peu"], "On peut dire « il pouvait » : c'est le verbe pouvoir."),
  it("Choisis le bon mot : Il y a ___ de spectateurs ce soir.", "peu", ["peut"], "« peu de spectateurs » est le contraire de « beaucoup de spectateurs »."),
  it("Choisis le bon mot : Le ballon ? Sami ___ vu sous le banc.", "l'a", ["la", "là"], "On peut dire « l'avait vu » : « l'a » est « le » + « a »."),
  it("Choisis le bon mot : Où est le ballon ? Il est ___.", "là", ["la", "l'a"], "On peut dire « Il est ici » : c'est « là » (lieu)."),
  it("Choisis le bon mot : ___ victoire est proche.", "La", ["Là", "L'a"], "On peut dire « Une victoire est proche » : c'est le déterminant « la »."),
  it("Choisis le bon mot : Cette médaille, le capitaine ___ reçue hier.", "l'a", ["la", "là"], "On peut dire « l'avait reçue » : « l'a » est « la » + « a »."),
  it("Choisis le bon mot : Ce gardien ne ___ pas arrêter ce tir.", "peut", ["peu"], "On peut dire « il ne pouvait pas » : c'est le verbe pouvoir."),
];
const A_E: Item[] = [
  it("Choisis le bon mot : ___ beau but !", "Quel", ["Qu'elle", "Quelle"], "« Quel » accompagne un nom masculin singulier (but). « qu'elle » serait « que + elle » : on pourrait le remplacer par « qu'il », ce qui n'a pas de sens ici."),
  it("Choisis le bon mot : Je crois ___ est capitaine.", "qu'elle", ["quelle", "quel"], "On peut dire « qu'il » : c'est « que + elle »."),
  it("Choisis le bon mot : ___ sont tes joueurs préférés ?", "Quels", ["Qu'elles", "Quel"], "« Quels » accompagne un nom masculin pluriel (joueurs)."),
  it("Choisis le bon mot : Léa pense ___ arrivera en retard.", "qu'elle", ["quelle", "quel"], "On peut dire « qu'il arrivera » : c'est « que + elle »."),
  it("Choisis le bon mot : Les joueurs rangent ___ sacs.", "leurs", ["leur"], "« leurs » est un déterminant : il accompagne un nom pluriel (sacs)."),
  it("Choisis le bon mot : Je ___ passe le ballon.", "leur", ["leurs"], "Ici, « leur » est un pronom (à eux) : il ne prend jamais de s."),
  it("Choisis le bon mot : Les filles ont gagné ___ match.", "leur", ["leurs"], "« leur » est un déterminant devant un nom singulier (match)."),
  it("Choisis le bon mot : Les garçons mettent ___ maillots.", "leurs", ["leur"], "« maillots » est au pluriel : leurs."),
  it("Choisis le bon mot : Je vais ___ au stade. (jouer)", "jouer", ["joué", "jouez"], "On peut dire « je vais vendre » : l'infinitif en -er."),
  it("Choisis le bon mot : Tom a ___ un but. (marquer)", "marqué", ["marquer", "marquez"], "On peut dire « Tom a vendu » : c'est le participe passé en -é."),
  it("Choisis le bon mot : Nous allons ___ ce match. (gagner)", "gagner", ["gagné", "gagnez"], "On peut dire « nous allons vendre » : c'est l'infinitif en -er."),
  it("Choisis le bon mot : Elle a ___ très fort. (tirer)", "tiré", ["tirer", "tirez"], "On peut dire « elle a vendu » : c'est le participe passé en -é."),
  it("Choisis le bon mot : Pour ___ , il faut tirer. (marquer)", "marquer", ["marqué", "marquez"], "On peut dire « pour vendre » : c'est l'infinitif en -er."),
  it("Choisis le bon mot : ___ belle victoire !", "Quelle", ["Qu'elle", "Quel"], "« Quelle » accompagne un nom féminin singulier (victoire) : elle ne se décompose pas en « que + elle »."),
];
export const HOMO_A = A_A;
export const HOMO_B = A_B;
export const HOMO_C = A_C;
export const HOMO_D = A_D;
export const HOMO_E = A_E;

// ---------------------------------------------------------------- le lexique
/** [mot, synonyme, erreurs] */
const SYNONYMES: [string, string, string[]][] = [
  ["courageux", "brave", ["peureux", "fatigué", "paresseux"]],
  ["énorme", "gigantesque", ["minuscule", "fragile", "étroit"]],
  ["fatigué", "épuisé", ["reposé", "pressé", "énervé"]],
  ["un adversaire", "un rival", ["un ami", "un coéquipier", "un arbitre"]],
  ["terminer", "achever", ["commencer", "tenter", "perdre"]],
  ["joyeux", "content", ["triste", "calme", "furieux"]],
  ["un exploit", "une prouesse", ["une erreur", "une faute", "un échec"]],
  ["choisir", "sélectionner", ["refuser", "oublier", "jeter"]],
  ["silencieux", "calme", ["bruyant", "vif", "fâché"]],
  ["avancer", "progresser", ["reculer", "stopper", "tomber"]],
  ["habile", "adroit", ["maladroit", "lent", "grand"]],
  ["pénible", "difficile", ["facile", "agréable", "rapide"]],
  ["crier", "hurler", ["chuchoter", "murmurer", "se taire"]],
  ["commencer", "débuter", ["finir", "cesser", "arrêter"]],
  ["beau", "magnifique", ["laid", "pâle", "petit"]],
];
export function items_synonymes(): Item[] {
  return SYNONYMES.map(([mot, syn, ko]) => it(`Quel mot a un sens proche de « ${mot} » ?`, syn, ko, `Un synonyme est un mot de sens proche et de même nature. « ${mot} » et « ${syn} » veulent dire presque la même chose.`));
}
/** [mot, contraire, erreurs] */
const ANTONYMES: [string, string, string[]][] = [
  ["la victoire", "la défaite", ["le succès", "le match", "la coupe"]],
  ["attaquer", "défendre", ["tirer", "courir", "viser"]],
  ["lent", "rapide", ["long", "calme", "faible"]],
  ["avant", "après", ["pendant", "hier", "souvent"]],
  ["plein", "vide", ["lourd", "entier", "gros"]],
  ["allumer", "éteindre", ["brûler", "chauffer", "fermer"]],
  ["gagner", "perdre", ["jouer", "marquer", "courir"]],
  ["monter", "descendre", ["sauter", "grimper", "avancer"]],
  ["le début", "la fin", ["la mi-temps", "le milieu", "le coup d'envoi"]],
  ["fort", "faible", ["grand", "lourd", "dur"]],
  ["ouvrir", "fermer", ["pousser", "tirer", "casser"]],
  ["la joie", "la tristesse", ["la fête", "le rire", "la chance"]],
  ["autoriser", "interdire", ["permettre", "accepter", "laisser"]],
  ["content", "mécontent", ["joyeux", "heureux", "fier"]],
  ["accélérer", "ralentir", ["avancer", "courir", "partir"]],
];
export function items_antonymes(): Item[] {
  return ANTONYMES.map(([mot, contraire, ko]) => it(`Quel est le contraire de « ${mot} » ?`, contraire, ko, `Un antonyme est un mot de sens opposé. Le contraire de « ${mot} » est « ${contraire} ».`));
}

const PREFIXES: Item[] = [
  it("Avec quel préfixe forme-t-on le contraire de « possible » ?", "im-", ["in-", "dé-", "mal-"], "Devant p, b ou m, on écrit im- : impossible, impatient."),
  it("Avec quel préfixe forme-t-on le contraire de « patient » ?", "im-", ["in-", "dé-", "il-"], "Devant p, b ou m, on écrit im- : impatient."),
  it("Avec quel préfixe forme-t-on le contraire de « connu » ?", "in-", ["im-", "dé-", "re-"], "Le préfixe in- donne le contraire : inconnu."),
  it("Avec quel préfixe forme-t-on le contraire de « faire » ?", "dé-", ["in-", "im-", "pré-"], "Le préfixe dé- donne le contraire : défaire."),
  it("Avec quel préfixe forme-t-on le contraire de « honnête » ?", "mal-", ["in-", "dé-", "re-"], "Le préfixe mal- donne le contraire : malhonnête."),
  it("Avec quel préfixe forme-t-on le contraire de « lisible » ?", "il-", ["in-", "im-", "dé-"], "Devant l, on écrit il- : illisible."),
  it("Avec quel préfixe forme-t-on le contraire de « régulier » ?", "ir-", ["il-", "im-", "in-"], "Devant r, on écrit ir- : irrégulier."),
  it("Avec quel préfixe forme-t-on le contraire de « content » ?", "mé-", ["in-", "dé-", "il-"], "Le préfixe mé- donne le contraire : mécontent."),
  it("Que veut dire le préfixe re- dans « refaire » ?", "de nouveau", ["contre", "avant", "sans"], "Le préfixe re- veut dire « de nouveau » : refaire, c'est faire de nouveau."),
  it("Que veut dire le préfixe pré- dans « préchauffer » ?", "avant", ["après", "contre", "sous"], "Le préfixe pré- veut dire « avant » : préchauffer, c'est chauffer avant."),
  it("Que veut dire le préfixe anti- dans « antivol » ?", "contre", ["avec", "avant", "entre"], "Le préfixe anti- veut dire « contre » : un antivol protège contre le vol."),
  it("Que veut dire le préfixe inter- dans « international » ?", "entre", ["contre", "sous", "sans"], "Le préfixe inter- veut dire « entre » : international, c'est entre les nations."),
  it("Que veut dire le préfixe sous- dans « sous-sol » ?", "en dessous", ["au-dessus", "avant", "contre"], "Le préfixe sous- veut dire « en dessous » : le sous-sol est sous le sol."),
  it("Que veut dire le préfixe co- dans « coéquipier » ?", "avec", ["contre", "sans", "avant"], "Le préfixe co- veut dire « avec » : un coéquipier est dans la même équipe que toi."),
  it("Que veut dire le préfixe télé- dans « télévision » ?", "à distance", ["sous", "avec", "contre"], "Le préfixe télé- veut dire « loin, à distance » : la télévision permet de voir de loin."),
];
export const ITEMS_PREFIXES = PREFIXES;

const SUFFIXES: Item[] = [
  it("Quel suffixe permet de former « joueur » à partir de « jouer » ?", "-eur", ["-eux", "-ette", "-ment"], "Le suffixe -eur forme un nom qui désigne celui qui fait l'action : jouer, joueur."),
  it("Quel suffixe permet de former « gentillesse » à partir de « gentil » ?", "-esse", ["-eur", "-ment", "-ette"], "Le suffixe -esse forme un nom de qualité : gentil, gentillesse."),
  it("Quel suffixe permet de former « rapidement » à partir de « rapide » ?", "-ment", ["-eur", "-esse", "-tion"], "Le suffixe -ment forme un adverbe à partir d'un adjectif : rapide, rapidement."),
  it("Quel suffixe permet de former « maisonnette » à partir de « maison » ?", "-ette", ["-eur", "-ment", "-esse"], "Le suffixe -ette indique une petite chose : maison, maisonnette."),
  it("Quel suffixe permet de former « organisation » à partir de « organiser » ?", "-ation", ["-ement", "-eur", "-able"], "Le suffixe -ation forme un nom d'action à partir d'un verbe en -er : organiser, organisation."),
  it("Quel suffixe permet de former « mangeable » à partir de « manger » ?", "-able", ["-ible", "-eur", "-ment"], "Le suffixe -able veut dire « qui peut être… » : mangeable, qui peut être mangé."),
  it("Quel suffixe permet de former « dangereux » à partir de « danger » ?", "-eux", ["-eur", "-ier", "-ment"], "Le suffixe -eux forme un adjectif qui veut dire « plein de » : danger, dangereux."),
  it("Quel suffixe permet de former « courageux » à partir de « courage » ?", "-eux", ["-eur", "-esse", "-ette"], "Le suffixe -eux forme un adjectif : courage, courageux."),
  it("Quel suffixe permet de former « lenteur » à partir de « lent » ?", "-eur", ["-ment", "-esse", "-ette"], "Le suffixe -eur forme ici un nom de qualité : lent, lenteur."),
  it("Quel suffixe permet de former « tireur » à partir de « tirer » ?", "-eur", ["-eux", "-ette", "-esse"], "Le suffixe -eur désigne celui qui fait l'action : tirer, tireur."),
  it("Quel suffixe permet de former « footballeur » à partir de « football » ?", "-eur", ["-ier", "-esse", "-ment"], "Le suffixe -eur désigne la personne qui pratique : football, footballeur."),
  it("Quel suffixe permet de former « lisible » à partir de « lire » ?", "-ible", ["-able", "-eur", "-ette"], "Le suffixe -ible veut dire « qui peut être… » : lisible, qui peut être lu."),
];
export const ITEMS_SUFFIXES = SUFFIXES;

/** [mot, trois mots de la famille, intrus] */
const FAMILLES: [string, string[], string][] = [
  ["mer", ["marin", "maritime", "amerrir"], "merci"],
  ["porter", ["porteur", "transporter", "portable"], "portail"],
  ["chant", ["chanter", "chanteur", "enchanter"], "champ"],
  ["lait", ["laitier", "laiterie", "allaiter"], "laid"],
  ["arbre", ["arbuste", "arboriculteur", "arbrisseau"], "arbitre"],
  ["fleur", ["fleuriste", "fleurir", "fleuri"], "fleuve"],
  ["vent", ["venteux", "éventer", "éventail"], "vente"],
  ["jouer", ["joueur", "jouet", "rejouer"], "jour"],
  ["fort", ["fortifier", "forteresse", "fortement"], "forêt"],
  ["pied", ["piétiner", "piéton", "pédestre"], "pièce"],
];
export function items_familles(): Item[] {
  return FAMILLES.map(([mot, famille, intrus]) =>
    it(`Quel mot n'appartient pas à la famille du mot « ${mot} » ?`, intrus, famille, `Les mots d'une même famille ont le même radical et un sens lié. « ${intrus} » n'a pas le même radical que « ${mot} » : il n'est pas de la famille.`),
  );
}

/** [phrase, sens, explication] */
const SENS: [string, "propre" | "figuré", string][] = [
  ["Le gardien a des mains de beurre.", "figuré", "Ses mains ne sont pas en beurre : cela veut dire qu'il laisse tomber le ballon."],
  ["Attention, la plaque de cuisson est brûlante.", "propre", "La plaque est vraiment très chaude : le mot a son sens de départ."],
  ["Cette équipe a un cœur énorme.", "figuré", "Cela veut dire qu'elle est très courageuse, pas que son cœur est gros."],
  ["Le gardien ouvre la porte du vestiaire.", "propre", "La porte est une vraie porte : le mot a son sens de départ."],
  ["La défense est un mur infranchissable.", "figuré", "La défense n'est pas en briques : c'est une image pour dire qu'elle est très solide."],
  ["Le mur du jardin est en pierre.", "propre", "C'est un vrai mur de pierre : le mot a son sens de départ."],
  ["Noa dévore un livre en une soirée.", "figuré", "Il ne mange pas le livre : il le lit très vite."],
  ["Le lion dévore sa proie.", "propre", "Le lion mange vraiment sa proie : le mot a son sens de départ."],
  ["Sami est une vraie tortue pour s'habiller.", "figuré", "Sami n'est pas un animal : il est très lent."],
  ["La tortue avance lentement dans l'herbe.", "propre", "C'est vraiment l'animal : le mot a son sens de départ."],
  ["L'équipe a perdu le fil du match.", "figuré", "Il n'y a pas de vrai fil : l'équipe ne comprend plus ce qui se passe."],
  ["Il pleut des cordes.", "figuré", "Il ne tombe pas de vraies cordes : il pleut très fort."],
];
export function items_sens(): Item[] {
  return SENS.map(([phrase, sens, expl]) =>
    it(`Dans « ${phrase} », le mot ou l'expression est employé au sens...`, sens, [sens === "propre" ? "figuré" : "propre"], `Au sens propre, le mot a son sens de départ ; au sens figuré, il sert d'image. ${expl}`),
  );
}
const EXPRESSIONS: Item[] = [
  it("Que veut dire l'expression « avoir un cœur de lion » ?", "être très courageux", ["avoir très peur", "être très fatigué", "être très rapide"], "C'est une image : le lion est un symbole de courage."),
  it("Que veut dire l'expression « avoir les jambes en coton » ?", "être très fatigué, sans force", ["courir très vite", "avoir très froid", "faire de la gymnastique"], "C'est une image : le coton est mou, les jambes ne tiennent plus."),
  it("Que veut dire l'expression « se jeter à l'eau » ?", "se lancer malgré la peur", ["se baigner", "tomber par terre", "partir en vacances"], "C'est une image : on saute dans l'inconnu sans hésiter."),
  it("Que veut dire l'expression « prendre ses jambes à son cou » ?", "s'enfuir en courant", ["se faire mal", "porter quelqu'un", "faire du sport"], "C'est une image : on court si vite qu'on en prend ses jambes à son cou."),
  it("Que veut dire l'expression « poser un lapin » ?", "ne pas venir à un rendez-vous", ["offrir un animal", "partir à la chasse", "jouer aux cartes"], "C'est une expression figurée : on laisse quelqu'un attendre en vain."),
  it("Que veut dire l'expression « avoir un chat dans la gorge » ?", "avoir la voix enrouée", ["avoir un animal", "avoir peur", "avoir faim"], "C'est une image : la voix est rauque, comme gênée."),
  it("Que veut dire l'expression « coûter les yeux de la tête » ?", "coûter très cher", ["faire mal aux yeux", "être très beau", "être gratuit"], "C'est une image : cela coûte si cher qu'on payerait avec ses yeux."),
];
export const ITEMS_EXPRESSIONS = EXPRESSIONS;

const CHAMPS: Item[] = [
  it("Quel mot n'appartient pas au champ lexical du football ?", "raquette", ["penalty", "corner", "attaquant"], "Un champ lexical est un ensemble de mots du même thème. « raquette » appartient plutôt au tennis."),
  it("Quel mot n'appartient pas au champ lexical de la mer ?", "désert", ["vague", "plage", "voilier"], "Un champ lexical est un ensemble de mots du même thème. « désert » n'a pas de lien avec la mer."),
  it("Quel mot n'appartient pas au champ lexical de l'école ?", "voilier", ["cahier", "leçon", "classe"], "Un champ lexical est un ensemble de mots du même thème. « voilier » n'a pas de lien avec l'école."),
  it("Quel mot n'appartient pas au champ lexical de la cuisine ?", "tribune", ["casserole", "four", "recette"], "Un champ lexical est un ensemble de mots du même thème. « tribune » appartient plutôt au stade."),
  it("Quel mot n'appartient pas au champ lexical de la nuit ?", "midi", ["étoile", "lune", "sommeil"], "Un champ lexical est un ensemble de mots du même thème. « midi » appartient au jour."),
  it("Quel est le thème commun de « vague, plage, marée, voilier » ?", "la mer", ["la montagne", "la forêt", "la ville"], "Tous ces mots font penser à la mer : c'est leur champ lexical."),
  it("Quel est le thème commun de « gardien, but, corner, arbitre » ?", "le football", ["le tennis", "le cinéma", "la cuisine"], "Tous ces mots font penser au football : c'est leur champ lexical."),
  it("Quel est le thème commun de « mur, toit, fenêtre, porte » ?", "la maison", ["la mer", "le sport", "l'espace"], "Tous ces mots font penser à la maison : c'est leur champ lexical."),
  it("Quel est le thème commun de « étoile, planète, fusée, galaxie » ?", "l'espace", ["la forêt", "le sport", "la mer"], "Tous ces mots font penser à l'espace : c'est leur champ lexical."),
  it("Quel mot complète le champ lexical de la peur : « frayeur, terreur, épouvante, … » ?", "angoisse", ["bonheur", "courage", "calme"], "Tous ces mots parlent de la peur. « angoisse » en fait partie."),
  it("Quel mot complète le champ lexical de la joie : « rire, bonheur, plaisir, … » ?", "enthousiasme", ["colère", "tristesse", "ennui"], "Tous ces mots parlent de la joie. « enthousiasme » en fait partie."),
];
export const ITEMS_CHAMPS = CHAMPS;

const NIVEAUX_LANGUE: Item[] = [
  it("Quel est le niveau de langue de « Ce match est trop nul ! » ?", "familier", ["courant", "soutenu"], "Le langage familier s'emploie entre copains. Le langage courant convient à tout le monde. Le langage soutenu est plus recherché."),
  it("Quel est le niveau de langue de « Je m'ennuie pendant ce match. » ?", "courant", ["familier", "soutenu"], "C'est une phrase simple qu'on peut dire à tout le monde : c'est le langage courant."),
  it("Quel est le niveau de langue de « Nous nous sommes procuré des billets pour cette rencontre. » ?", "soutenu", ["familier", "courant"], "Les mots sont choisis et la phrase est recherchée : c'est le langage soutenu."),
  it("Quel est le niveau de langue de « T'as vu le but de ouf ? » ?", "familier", ["courant", "soutenu"], "« T'as » et « de ouf » sont des mots de copains : c'est le langage familier."),
  it("Quel est le niveau de langue de « Tu as vu ce but ? » ?", "courant", ["familier", "soutenu"], "C'est une phrase simple, correcte, qu'on peut dire à tout le monde : le langage courant."),
  it("Quel est le niveau de langue de « Veuillez regagner vos places, je vous prie. » ?", "soutenu", ["familier", "courant"], "« Veuillez » et « je vous prie » sont des formules recherchées : le langage soutenu."),
  it("Quel est le niveau de langue de « Mon frère est fâché. » ?", "courant", ["familier", "soutenu"], "C'est une phrase simple et neutre : le langage courant."),
  it("Quel est le niveau de langue du mot « une bagnole » ?", "familier", ["courant", "soutenu"], "« une bagnole » se dit entre copains. Le mot courant est « une voiture »."),
  it("Quel est le niveau de langue du mot « un bouquin » ?", "familier", ["courant", "soutenu"], "« un bouquin » se dit entre copains. Le mot courant est « un livre »."),
  it("Quel mot est du langage courant pour désigner un grand bâtiment où l'on joue au football ?", "un stade", ["une baraque", "une enceinte sacrée"], "« un stade » est le mot courant. « baraque » est familier, « enceinte sacrée » est très recherché."),
];
export const ITEMS_NIVEAUX_LANGUE = NIVEAUX_LANGUE;

// ---------------------------------------------------------------- l'orthographe
/** [singulier, pluriel, règle] */
export const PLURIELS: [string, string, string][] = [
  ["un cheval", "des chevaux", "Les noms en -al font -aux au pluriel : un cheval, des chevaux."],
  ["un journal", "des journaux", "Les noms en -al font -aux au pluriel : un journal, des journaux."],
  ["un animal", "des animaux", "Les noms en -al font -aux au pluriel : un animal, des animaux."],
  ["un hôpital", "des hôpitaux", "Les noms en -al font -aux au pluriel : un hôpital, des hôpitaux."],
  ["un festival", "des festivals", "Exception : festival, bal, carnaval, récital, chacal, régal font -als au pluriel."],
  ["un bal", "des bals", "Exception : bal, carnaval, festival, récital, chacal, régal font -als au pluriel."],
  ["un carnaval", "des carnavals", "Exception : carnaval, bal, festival, récital, chacal, régal font -als au pluriel."],
  ["un détail", "des détails", "Les noms en -ail font en général -ails : un détail, des détails."],
  ["un portail", "des portails", "Les noms en -ail font en général -ails : un portail, des portails."],
  ["un travail", "des travaux", "Exception : travail, corail, vitrail, émail font -aux : des travaux."],
  ["un vitrail", "des vitraux", "Exception : vitrail, travail, corail, émail font -aux : des vitraux."],
  ["un trou", "des trous", "Les noms en -ou font en général -ous : un trou, des trous."],
  ["un clou", "des clous", "Les noms en -ou font en général -ous : un clou, des clous."],
  ["un bijou", "des bijoux", "Exception : bijou, caillou, chou, genou, hibou, joujou, pou font -oux."],
  ["un caillou", "des cailloux", "Exception : caillou, bijou, chou, genou, hibou, joujou, pou font -oux."],
  ["un genou", "des genoux", "Exception : genou, bijou, caillou, chou, hibou, joujou, pou font -oux."],
  ["un jeu", "des jeux", "Les noms en -eu font en général -eux : un jeu, des jeux."],
  ["un cheveu", "des cheveux", "Les noms en -eu font en général -eux : un cheveu, des cheveux."],
  ["un pneu", "des pneus", "Exception : pneu et bleu font -eus au pluriel."],
  ["un bleu", "des bleus", "Exception : bleu et pneu font -eus au pluriel."],
  ["un gâteau", "des gâteaux", "Les noms en -eau font -eaux au pluriel : un gâteau, des gâteaux."],
  ["un tableau", "des tableaux", "Les noms en -eau font -eaux au pluriel : un tableau, des tableaux."],
  ["un tuyau", "des tuyaux", "Les noms en -au font en général -aux : un tuyau, des tuyaux."],
  ["un nez", "des nez", "Les noms qui finissent par -s, -x ou -z ne changent pas au pluriel : un nez, des nez."],
  ["un prix", "des prix", "Les noms qui finissent par -s, -x ou -z ne changent pas au pluriel : un prix, des prix."],
  ["une souris", "des souris", "Les noms qui finissent par -s, -x ou -z ne changent pas au pluriel : une souris, des souris."],
  ["un œil", "des yeux", "Le pluriel de « œil » est irrégulier : des yeux."],
  ["un monsieur", "des messieurs", "Le pluriel de « monsieur » est irrégulier : des messieurs."],
];
/** [masculin, féminin, règle] */
export const FEMININS: [string, string, string][] = [
  ["un gardien", "une gardienne", "Les noms en -ien font -ienne au féminin : gardien, gardienne."],
  ["un lion", "une lionne", "Les noms en -on font en général -onne au féminin : lion, lionne."],
  ["un champion", "une championne", "Les noms en -on font en général -onne au féminin : champion, championne."],
  ["un joueur", "une joueuse", "Les noms en -eur font en général -euse au féminin : joueur, joueuse."],
  ["un chanteur", "une chanteuse", "Les noms en -eur font en général -euse au féminin : chanteur, chanteuse."],
  ["un buteur", "une buteuse", "Les noms en -eur font en général -euse au féminin : buteur, buteuse."],
  ["un acteur", "une actrice", "Les noms en -teur font souvent -trice au féminin : acteur, actrice."],
  ["un spectateur", "une spectatrice", "Les noms en -teur font souvent -trice au féminin : spectateur, spectatrice."],
  ["un supporter", "une supportrice", "« supporter » fait « supportrice » au féminin."],
  ["un directeur", "une directrice", "Les noms en -teur font souvent -trice au féminin : directeur, directrice."],
  ["un loup", "une louve", "Le féminin de « loup » est « louve »."],
  ["un roi", "une reine", "Le féminin de « roi » est « reine »."],
  ["un neveu", "une nièce", "Le féminin de « neveu » est « nièce »."],
  ["un copain", "une copine", "Les noms en -ain font en général -aine ou -ine au féminin : copain, copine."],
  ["un cousin", "une cousine", "Les noms en -in font -ine au féminin : cousin, cousine."],
  ["un héros", "une héroïne", "Le féminin de « héros » est « héroïne »."],
  ["un prince", "une princesse", "Le féminin de « prince » est « princesse »."],
  ["un attaquant", "une attaquante", "Pour beaucoup de noms, on ajoute un e : attaquant, attaquante."],
  ["un sportif", "une sportive", "Les mots en -if font -ive au féminin : sportif, sportive."],
  ["un voisin", "une voisine", "Les noms en -in font -ine au féminin : voisin, voisine."],
];
export const FEMININS_ADJ: [string, string, string][] = [
  ["beau", "belle", "Le féminin de « beau » est « belle »."],
  ["nouveau", "nouvelle", "Le féminin de « nouveau » est « nouvelle »."],
  ["vieux", "vieille", "Le féminin de « vieux » est « vieille »."],
  ["fou", "folle", "Le féminin de « fou » est « folle »."],
  ["blanc", "blanche", "Le féminin de « blanc » est « blanche »."],
  ["gentil", "gentille", "Les mots en -il font -ille au féminin : gentil, gentille."],
  ["heureux", "heureuse", "Les adjectifs en -eux font -euse au féminin : heureux, heureuse."],
  ["jaloux", "jalouse", "Les adjectifs en -oux font -ouse au féminin : jaloux, jalouse."],
  ["long", "longue", "Le féminin de « long » est « longue »."],
  ["doux", "douce", "Le féminin de « doux » est « douce »."],
  ["frais", "fraîche", "Le féminin de « frais » est « fraîche »."],
  ["faux", "fausse", "Le féminin de « faux » est « fausse »."],
  ["actif", "active", "Les adjectifs en -if font -ive au féminin : actif, active."],
  ["sec", "sèche", "Le féminin de « sec » est « sèche »."],
  ["public", "publique", "Le féminin de « public » est « publique »."],
];
