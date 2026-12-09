// Les mots de la dictée et les petits textes de lecture du français de 6e.
// Les textes sont tous originaux (écrits pour l'école de Footdex).

export type Mot = { mot: string; phrase: string; sorte: "invariable" | "difficile" };

/** Mots invariables faciles (CM2). */
export const MOTS_N1: Mot[] = [
  { mot: "souvent", phrase: "Léo joue souvent au football avec ses amis.", sorte: "invariable" },
  { mot: "toujours", phrase: "Le gardien arrive toujours le premier à l'entraînement.", sorte: "invariable" },
  { mot: "beaucoup", phrase: "Il y a beaucoup de monde dans les tribunes.", sorte: "invariable" },
  { mot: "parfois", phrase: "Parfois, le match se termine sur un score nul.", sorte: "invariable" },
  { mot: "bientôt", phrase: "Le match va bientôt commencer.", sorte: "invariable" },
  { mot: "jamais", phrase: "Ce défenseur ne lâche jamais son adversaire.", sorte: "invariable" },
  { mot: "déjà", phrase: "Nous avons déjà marqué deux buts.", sorte: "invariable" },
  { mot: "ensemble", phrase: "Toute l'équipe chante ensemble après la victoire.", sorte: "invariable" },
  { mot: "maintenant", phrase: "C'est à toi de tirer maintenant.", sorte: "invariable" },
  { mot: "aussi", phrase: "Sami joue aussi dans l'équipe de l'école.", sorte: "invariable" },
];

/** Mots invariables de 6e. */
export const MOTS_INVARIABLES: Mot[] = [
  { mot: "pourtant", phrase: "Il a beaucoup couru, pourtant il n'est pas fatigué.", sorte: "invariable" },
  { mot: "cependant", phrase: "L'équipe est petite, cependant elle se bat bien.", sorte: "invariable" },
  { mot: "soudain", phrase: "Soudain, le ballon file vers le but.", sorte: "invariable" },
  { mot: "depuis", phrase: "Léo joue au foot depuis l'âge de six ans.", sorte: "invariable" },
  { mot: "pendant", phrase: "Les joueurs se reposent pendant la mi-temps.", sorte: "invariable" },
  { mot: "parmi", phrase: "Parmi les spectateurs, il y a mon grand-père.", sorte: "invariable" },
  { mot: "malgré", phrase: "Malgré la pluie, le match a lieu.", sorte: "invariable" },
  { mot: "autour", phrase: "Les enfants courent autour du terrain.", sorte: "invariable" },
  { mot: "derrière", phrase: "Le gardien se tient derrière la ligne.", sorte: "invariable" },
  { mot: "désormais", phrase: "Désormais, Noa est le capitaine de l'équipe.", sorte: "invariable" },
  { mot: "alors", phrase: "Le coup de sifflet retentit, alors le match commence.", sorte: "invariable" },
  { mot: "ainsi", phrase: "Il tire fort, ainsi le gardien ne peut rien faire.", sorte: "invariable" },
  { mot: "enfin", phrase: "Enfin, le ballon entre dans le filet !", sorte: "invariable" },
  { mot: "aussitôt", phrase: "L'arbitre siffle et aussitôt le jeu s'arrête.", sorte: "invariable" },
  { mot: "longtemps", phrase: "Nous avons attendu longtemps ce match.", sorte: "invariable" },
  { mot: "dehors", phrase: "Les joueurs s'échauffent dehors, sur la pelouse.", sorte: "invariable" },
  { mot: "ailleurs", phrase: "Le ballon est parti ailleurs, loin du but.", sorte: "invariable" },
  { mot: "partout", phrase: "Il y a des drapeaux partout dans le stade.", sorte: "invariable" },
  { mot: "surtout", phrase: "Il faut surtout rester calme au moment de tirer.", sorte: "invariable" },
  { mot: "davantage", phrase: "Pour gagner, il faut s'entraîner davantage.", sorte: "invariable" },
  { mot: "envers", phrase: "Le capitaine est gentil envers les nouveaux.", sorte: "invariable" },
  { mot: "durant", phrase: "Durant tout le match, le public a chanté.", sorte: "invariable" },
  { mot: "afin", phrase: "Il s'entraîne chaque jour afin de progresser.", sorte: "invariable" },
  { mot: "plutôt", phrase: "Je préfère jouer en attaque plutôt qu'en défense.", sorte: "invariable" },
];

/** Mots difficiles de 6e. */
export const MOTS_DIFFICILES: Mot[] = [
  { mot: "championnat", phrase: "Notre équipe joue le championnat de la région.", sorte: "difficile" },
  { mot: "entraînement", phrase: "L'entraînement commence à dix-sept heures.", sorte: "difficile" },
  { mot: "entraîneur", phrase: "L'entraîneur donne ses consignes avant le match.", sorte: "difficile" },
  { mot: "adversaire", phrase: "Chaque adversaire est difficile à battre.", sorte: "difficile" },
  { mot: "vestiaire", phrase: "Les joueurs se changent dans le vestiaire.", sorte: "difficile" },
  { mot: "récompense", phrase: "La coupe est la récompense de toute l'équipe.", sorte: "difficile" },
  { mot: "spectateur", phrase: "Chaque spectateur retient son souffle.", sorte: "difficile" },
  { mot: "athlète", phrase: "Une athlète court cent mètres en douze secondes.", sorte: "difficile" },
  { mot: "rythme", phrase: "Le tambour donne le rythme aux supporters.", sorte: "difficile" },
  { mot: "exploit", phrase: "Marquer trois buts en dix minutes est un exploit.", sorte: "difficile" },
  { mot: "enthousiasme", phrase: "Les joueurs entrent sur le terrain avec enthousiasme.", sorte: "difficile" },
  { mot: "compétition", phrase: "La compétition réunit seize équipes.", sorte: "difficile" },
  { mot: "discipline", phrase: "Le football demande beaucoup de discipline.", sorte: "difficile" },
  { mot: "difficulté", phrase: "Le gardien arrête le tir sans difficulté.", sorte: "difficile" },
  { mot: "aujourd'hui", phrase: "Aujourd'hui, nous jouons la finale.", sorte: "difficile" },
  { mot: "bibliothèque", phrase: "Tom emprunte un livre sur le football à la bibliothèque.", sorte: "difficile" },
  { mot: "hôpital", phrase: "Le blessé est conduit à l'hôpital.", sorte: "difficile" },
  { mot: "orthographe", phrase: "Léo révise son orthographe avant la dictée.", sorte: "difficile" },
  { mot: "exercice", phrase: "Chaque exercice aide à progresser.", sorte: "difficile" },
  { mot: "appartement", phrase: "Sami vit dans un appartement près du stade.", sorte: "difficile" },
  { mot: "accueillir", phrase: "Le club va accueillir de nouveaux joueurs.", sorte: "difficile" },
  { mot: "occasion", phrase: "Léo manque une belle occasion de marquer.", sorte: "difficile" },
  { mot: "courageux", phrase: "Ce gardien est très courageux.", sorte: "difficile" },
  { mot: "efficace", phrase: "Cette passe est vraiment efficace.", sorte: "difficile" },
];

/** Mots difficiles de 5e (pour aller plus loin). */
export const MOTS_N3: Mot[] = [
  { mot: "néanmoins", phrase: "Le terrain est mouillé, néanmoins le match a lieu.", sorte: "invariable" },
  { mot: "auparavant", phrase: "Auparavant, Léo jouait dans un autre club.", sorte: "invariable" },
  { mot: "quelquefois", phrase: "Quelquefois, le gardien sort très loin de sa cage.", sorte: "invariable" },
  { mot: "nécessaire", phrase: "Il est nécessaire de s'échauffer avant le match.", sorte: "difficile" },
  { mot: "exceptionnel", phrase: "Ce but est vraiment exceptionnel.", sorte: "difficile" },
  { mot: "indépendant", phrase: "Le club est indépendant de la mairie.", sorte: "difficile" },
  { mot: "éphémère", phrase: "La gloire d'un joueur peut être éphémère.", sorte: "difficile" },
  { mot: "atmosphère", phrase: "L'atmosphère du stade est incroyable ce soir.", sorte: "difficile" },
  { mot: "persévérance", phrase: "Avec de la persévérance, tu vas progresser.", sorte: "difficile" },
  { mot: "adolescent", phrase: "Un adolescent peut devenir un grand joueur.", sorte: "difficile" },
];

// ---------------------------------------------------------------- lecture
export type Texte = {
  n: 1 | 2 | 3;
  titre: string;
  texte: string;
  q: string;
  ok: string;
  ko: string[];
  aide: string;
};

export const TEXTES: Texte[] = [
  {
    n: 2,
    titre: "Le dernier penalty",
    texte:
      "Il reste dix secondes. Léo pose le ballon sur le point de penalty. Ses jambes tremblent, mais il respire profondément. Le gardien lève les bras et fait de grands signes. Léo ferme les yeux une seconde, puis il tire en visant le coin droit. Le ballon s'envole sous la barre : c'est le but de la victoire !",
    q: "Comment Léo calme-t-il sa peur avant de tirer ?",
    ok: "Il respire profondément.",
    ko: ["Il parle au gardien.", "Il change de ballon.", "Il demande conseil à l'arbitre."],
    aide: "Le texte dit : « ses jambes tremblent, mais il respire profondément ». C'est sa façon de se calmer.",
  },
  {
    n: 2,
    titre: "Le nouveau gardien",
    texte:
      "Yanis est nouveau dans l'équipe. Au début, personne ne lui passe le ballon et il reste seul dans sa cage. Pendant le match, un attaquant adverse s'échappe. Yanis sort de ses buts et plonge à ses pieds. Le tir est arrêté ! Ses coéquipiers courent vers lui et le soulèvent. Désormais, on l'appelle « le mur ».",
    q: "Pourquoi appelle-t-on Yanis « le mur » ?",
    ok: "Parce qu'il arrête les tirs comme un mur.",
    ko: ["Parce qu'il est très grand.", "Parce qu'il reste immobile toute la journée.", "Parce qu'il construit un mur."],
    aide: "Yanis arrête un tir important : on le surnomme « le mur » parce qu'il bloque tout, comme un mur. Le texte ne dit pas qu'il est grand.",
  },
  {
    n: 2,
    titre: "Le match sous la pluie",
    texte:
      "Samedi, il pleut à verse sur le stade. La pelouse est glissante et le ballon file dans les flaques. Les joueurs glissent, tombent, se relèvent, couverts de boue. Malgré le mauvais temps, les supporters ne partent pas : ils chantent sous leurs parapluies. À la fin, les deux équipes sont si sales qu'on ne reconnaît plus leurs maillots.",
    q: "Que veut dire « il pleut à verse » ?",
    ok: "Il pleut très fort.",
    ko: ["Il pleut un tout petit peu.", "Il verse de l'eau dans un verre.", "La pluie s'arrête."],
    aide: "« Il pleut à verse » est une expression qui veut dire : il pleut abondamment. La suite du texte le montre : flaques, boue, parapluies.",
  },
  {
    n: 2,
    titre: "Le carton jaune",
    texte:
      "Nora vient de tacler une adversaire par derrière. L'arbitre siffle et sort un carton jaune. Nora proteste en criant : elle pense que ce n'est pas une faute. L'arbitre lui explique calmement qu'elle a touché les jambes avant le ballon. Nora baisse la tête, s'excuse et reprend sa place. Elle sait qu'un deuxième carton la ferait sortir du terrain.",
    q: "Pourquoi l'arbitre donne-t-il un carton jaune à Nora ?",
    ok: "Elle a touché les jambes de son adversaire avant le ballon.",
    ko: ["Elle a insulté l'arbitre.", "Elle a pris le ballon avec les mains.", "Elle est arrivée en retard."],
    aide: "L'arbitre l'explique à Nora : « elle a touché les jambes avant le ballon ». C'est une faute.",
  },
  {
    n: 2,
    titre: "Le tournoi de l'école",
    texte:
      "Le tournoi commence à dix heures. Quatre équipes de 6e jouent sur le grand terrain. Mon équipe affronte d'abord les « Tigres », puis les « Aigles ». Nous perdons le premier match 2 à 1, mais nous gagnons le deuxième 3 à 0. Le soir, nous finissons deuxièmes, juste derrière les Tigres.",
    q: "Combien de matchs l'équipe de celui qui raconte a-t-elle gagnés ?",
    ok: "Un seul.",
    ko: ["Aucun.", "Deux.", "Trois."],
    aide: "Le premier match est perdu (2 à 1), le deuxième est gagné (3 à 0) : un seul match gagné.",
  },
  {
    n: 2,
    titre: "Le vieux ballon",
    texte:
      "Au fond du garage, Sami trouve un vieux ballon en cuir. Il est dur, un peu dégonflé, et ses coutures sont abîmées. Son grand-père lui raconte qu'il jouait avec lui dans la rue quand il avait onze ans. À l'époque, on n'avait pas de stade : les pulls servaient de poteaux. Sami gonfle le ballon et propose une partie à son grand-père.",
    q: "À quoi servaient les pulls autrefois ?",
    ok: "De poteaux de but.",
    ko: ["De maillots.", "De ballons.", "De filets."],
    aide: "Le texte dit : « les pulls servaient de poteaux ». On les posait par terre pour faire les buts.",
  },
  {
    n: 2,
    titre: "Le rituel de la capitaine",
    texte:
      "Avant le match, la capitaine, Jade, réunit l'équipe en cercle. Elle ne fait pas de grand discours. Elle demande seulement à chacune de regarder sa voisine et de lui dire « merci d'être là ». Les joueuses sourient et la tension baisse. Quand le coup de sifflet retentit, l'équipe entre sur le terrain, soudée.",
    q: "Que cherche à faire Jade avec son petit rituel ?",
    ok: "Rendre l'équipe plus unie et plus calme.",
    ko: ["Faire peur aux adversaires.", "Choisir la meilleure joueuse.", "Lire la composition de l'équipe."],
    aide: "Après le rituel, « les joueuses sourient, la tension baisse » et l'équipe est « soudée » : Jade veut les rendre unies et calmes.",
  },
  {
    n: 2,
    titre: "Thésée et le Minotaure",
    texte:
      "Dans l'île de Crète, le roi Minos garde un monstre, le Minotaure, au centre d'un labyrinthe. Chaque année, des jeunes Athéniens sont envoyés dans ce piège. Un jour, le héros Thésée décide de les sauver. Ariane, la fille du roi, lui donne une pelote de fil. Thésée l'attache à l'entrée, vainc le monstre, puis suit le fil pour retrouver la sortie.",
    q: "Comment Thésée retrouve-t-il la sortie du labyrinthe ?",
    ok: "En suivant le fil donné par Ariane.",
    ko: ["En demandant son chemin au Minotaure.", "En volant dans les airs.", "En cassant les murs."],
    aide: "Le texte dit qu'il attache le fil à l'entrée puis « suit le fil pour retrouver la sortie ».",
  },
  {
    n: 2,
    titre: "Dédale et Icare",
    texte:
      "Dédale, un inventeur très habile, est enfermé avec son fils Icare dans une haute tour. Pour s'échapper, il fabrique des ailes avec des plumes et de la cire. Il prévient son fils : « Ne vole ni trop près de la mer, ni trop près du soleil. » Mais Icare, grisé par le vol, monte toujours plus haut. La chaleur fait fondre la cire et les plumes se détachent.",
    q: "Pourquoi les ailes d'Icare se défont-elles ?",
    ok: "Parce que la cire fond près du soleil.",
    ko: ["Parce qu'il vole trop près de la mer.", "Parce qu'un oiseau les attaque.", "Parce que son père les coupe."],
    aide: "Icare monte trop haut, près du soleil : « la chaleur fait fondre la cire » qui tenait les plumes.",
  },
  {
    n: 2,
    titre: "Persée et Méduse",
    texte:
      "Méduse est un monstre dont les cheveux sont des serpents. Quiconque la regarde dans les yeux se change en pierre. Le héros Persée doit lui couper la tête. Pour ne pas croiser son regard, il avance en observant le reflet de Méduse dans son bouclier poli. Il la surprend dans son sommeil et réussit.",
    q: "Comment Persée évite-t-il le regard de Méduse ?",
    ok: "Il la regarde dans le reflet de son bouclier.",
    ko: ["Il ferme les yeux toute la journée.", "Il porte un masque de bois.", "Il attend la nuit noire."],
    aide: "Le texte dit : « il avance en observant le reflet de Méduse dans son bouclier poli ». Il ne la regarde donc pas en face.",
  },
  {
    n: 2,
    titre: "La jarre de Pandore",
    texte:
      "Les dieux offrent à Pandore une jarre fermée et lui interdisent de l'ouvrir. Mais Pandore est très curieuse. Un soir, elle soulève le couvercle. Aussitôt, tous les malheurs du monde s'échappent : maladies, tristesse, disputes. Elle referme vite la jarre. Il ne reste au fond qu'un tout petit trésor : l'espoir.",
    q: "Qu'est-ce qui reste au fond de la jarre ?",
    ok: "L'espoir.",
    ko: ["La maladie.", "La curiosité.", "Un trésor d'or."],
    aide: "La dernière phrase le dit : il ne reste au fond que « l'espoir ». Les malheurs, eux, se sont échappés.",
  },
  {
    n: 2,
    titre: "Le roi Midas",
    texte:
      "Le roi Midas reçoit d'un dieu un cadeau extraordinaire : tout ce qu'il touche se change en or. D'abord ravi, il transforme une branche, une pierre, une chaise. Mais bientôt, son pain devient or avant qu'il le mange, et l'eau aussi. Midas a faim et soif. Il supplie le dieu de reprendre son cadeau.",
    q: "Pourquoi Midas demande-t-il au dieu de reprendre son cadeau ?",
    ok: "Il ne peut plus ni manger ni boire.",
    ko: ["Il a peur des pierres.", "Il veut devenir pauvre.", "Il préfère l'argent à l'or."],
    aide: "Le pain et l'eau se changent en or : Midas « a faim et soif ». Il ne peut plus se nourrir.",
  },
  {
    n: 2,
    titre: "Orphée aux Enfers",
    texte:
      "Orphée joue de la lyre si bien que les animaux et les arbres l'écoutent. Quand sa femme Eurydice meurt, il descend aux Enfers pour la ramener. Sa musique touche le maître des lieux, qui accepte à une condition : Orphée ne devra pas se retourner avant d'être sorti. Mais, tout près de la sortie, il doute et se retourne. Eurydice disparaît pour toujours.",
    q: "Pourquoi Eurydice disparaît-elle pour toujours ?",
    ok: "Orphée se retourne avant d'être sorti.",
    ko: ["Orphée arrête de jouer de la lyre.", "Le maître des Enfers change d'avis.", "Eurydice refuse de le suivre."],
    aide: "La condition était de ne pas se retourner. Orphée doute, se retourne, et perd Eurydice.",
  },
  {
    n: 2,
    titre: "Le réveil en panne",
    texte:
      "Ce matin, le réveil n'a pas sonné. Malo se lève en sursaut : il est déjà huit heures ! Il enfile son pantalon à l'envers, avale un morceau de pain et dévale l'escalier. Dehors, le bus passe sous son nez. Heureusement, sa voisine, qui part au travail, accepte de le déposer devant le collège.",
    q: "Pourquoi Malo est-il en retard ?",
    ok: "Son réveil n'a pas sonné.",
    ko: ["Il a raté le bus la veille.", "Il a perdu son pantalon.", "Sa voisine est arrivée trop tôt."],
    aide: "Le texte commence par la cause : « le réveil n'a pas sonné ». Le reste (pantalon, bus) en est la suite.",
  },
  {
    n: 2,
    titre: "Chez grand-mère",
    texte:
      "Chaque été, Lina passe une semaine chez sa grand-mère. Dans le jardin, il y a un vieux noyer et un banc couvert de mousse. Le matin, elles ramassent des framboises pour la confiture. L'après-midi, la grand-mère raconte des histoires de son enfance à la campagne. Quand Lina repart, elle emporte toujours un pot de confiture et plein de souvenirs.",
    q: "Que font Lina et sa grand-mère le matin ?",
    ok: "Elles ramassent des framboises.",
    ko: ["Elles racontent des histoires.", "Elles préparent le voyage.", "Elles réparent le banc."],
    aide: "Le texte dit : « le matin, elles ramassent des framboises ». Les histoires, c'est l'après-midi.",
  },
  {
    n: 1,
    titre: "Le match dans la cour",
    texte: "Tom joue au foot avec ses amis. Il court vite et passe le ballon à Inès. Elle tire et marque un but. Tout le monde saute de joie.",
    q: "Qui marque le but ?",
    ok: "Inès.",
    ko: ["Tom.", "Le gardien.", "L'arbitre."],
    aide: "Tom passe le ballon à Inès, puis « elle tire et marque un but ». C'est donc Inès.",
  },
  {
    n: 1,
    titre: "Le chien du parc",
    texte: "Un chien court dans le parc. Il rapporte un bâton à son maître. Le maître le caresse et lui donne un biscuit.",
    q: "Que reçoit le chien pour finir ?",
    ok: "Un biscuit.",
    ko: ["Un bâton.", "Un os.", "Un ballon."],
    aide: "La dernière phrase dit que le maître « lui donne un biscuit ».",
  },
  {
    n: 3,
    titre: "Le silence de la tribune",
    texte:
      "Quand le stade entier se tait, on entend le bruit des crampons sur la pelouse. Ce soir-là, personne n'osait applaudir : le jeune attaquant, à terre, ne se relevait pas. Le médecin accourut, puis lui tendit la main. Il se leva en boitant, et un tonnerre d'applaudissements éclata, plus fort encore que pour un but.",
    q: "Pourquoi le public applaudit-il à la fin ?",
    ok: "Parce que le joueur se relève, ce qui rassure tout le monde.",
    ko: ["Parce que l'équipe vient de marquer un but.", "Parce que le match est terminé.", "Parce que le médecin quitte le terrain."],
    aide: "Le public se taisait par inquiétude. Quand le joueur se relève, le soulagement explose en applaudissements.",
  },
  {
    n: 3,
    titre: "Ulysse et les sirènes",
    texte:
      "Ulysse sait que le chant des sirènes attire les marins vers les rochers. Il ordonne à ses compagnons de se boucher les oreilles avec de la cire. Lui, curieux, se fait attacher au mât du navire pour entendre sans danger. Le navire passe, Ulysse supplie qu'on le libère, mais les marins, qui n'entendent rien, rament plus fort.",
    q: "Pourquoi les marins ont-ils de la cire dans les oreilles ?",
    ok: "Pour ne pas entendre le chant des sirènes.",
    ko: ["Pour se protéger du vent.", "Pour mieux entendre Ulysse.", "Pour ne pas entendre les vagues."],
    aide: "Le chant des sirènes attire les marins vers les rochers : la cire les empêche de l'entendre.",
  },
];
