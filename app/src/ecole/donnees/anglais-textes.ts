// Comprendre l'anglais : écouter des phrases, les écrire sous la dictée, lire de petits textes, traduire.
import { type Competence } from "../moteur";
import { parListe, prendre, qChoix, qSaisie } from "./anglais-outils";

// ---------------------------------------------------------------- les phrases à écouter
type Phrase = { n: 1 | 2 | 3; en: string; fr: string };
const PHRASES: Phrase[] = [
  { n: 1, en: "Hello!", fr: "Salut !" },
  { n: 1, en: "Good morning!", fr: "Bonjour !" },
  { n: 1, en: "Goodbye!", fr: "Au revoir !" },
  { n: 1, en: "Thank you.", fr: "Merci." },
  { n: 1, en: "Please.", fr: "S'il te plaît." },
  { n: 1, en: "Sorry.", fr: "Désolé." },
  { n: 1, en: "What's your name?", fr: "Comment t'appelles-tu ?" },
  { n: 1, en: "My name is Max.", fr: "Je m'appelle Max." },
  { n: 1, en: "How old are you?", fr: "Quel âge as-tu ?" },
  { n: 1, en: "I'm eleven.", fr: "J'ai onze ans." },
  { n: 1, en: "I'm from France.", fr: "Je viens de France." },
  { n: 1, en: "How are you?", fr: "Comment vas-tu ?" },
  { n: 1, en: "I'm fine, thanks.", fr: "Je vais bien, merci." },
  { n: 1, en: "I like football.", fr: "J'aime le football." },
  { n: 1, en: "I don't like fish.", fr: "Je n'aime pas le poisson." },
  { n: 1, en: "I love chocolate.", fr: "J'adore le chocolat." },
  { n: 1, en: "It's a ball.", fr: "C'est un ballon." },
  { n: 1, en: "It's red.", fr: "C'est rouge." },
  { n: 1, en: "This is my brother.", fr: "Voici mon frère." },
  { n: 1, en: "This is my mum.", fr: "Voici ma mère." },
  { n: 1, en: "I have a dog.", fr: "J'ai un chien." },
  { n: 1, en: "I can swim.", fr: "Je sais nager." },
  { n: 1, en: "I can't run fast.", fr: "Je ne sais pas courir vite." },
  { n: 1, en: "Sit down, please.", fr: "Assieds-toi, s'il te plaît." },
  { n: 1, en: "Stand up.", fr: "Lève-toi." },
  { n: 1, en: "Open your book.", fr: "Ouvre ton livre." },
  { n: 1, en: "Listen to me.", fr: "Écoute-moi." },
  { n: 1, en: "Look at the board.", fr: "Regarde le tableau." },
  { n: 1, en: "Be quiet.", fr: "Fais silence." },
  { n: 1, en: "See you tomorrow!", fr: "À demain !" },
  { n: 1, en: "Good night!", fr: "Bonne nuit !" },
  { n: 1, en: "Happy birthday!", fr: "Joyeux anniversaire !" },
  { n: 1, en: "I'm hungry.", fr: "J'ai faim." },
  { n: 1, en: "I'm tired.", fr: "Je suis fatigué." },
  { n: 1, en: "It's sunny.", fr: "Il y a du soleil." },
  { n: 1, en: "It's raining.", fr: "Il pleut." },
  { n: 1, en: "Where is the ball?", fr: "Où est le ballon ?" },
  { n: 1, en: "How many players?", fr: "Combien de joueurs ?" },
  { n: 1, en: "Pass the ball!", fr: "Passe le ballon !" },
  { n: 1, en: "Goal!", fr: "But !" },
  { n: 1, en: "Well done!", fr: "Bien joué !" },

  { n: 2, en: "Where do you live?", fr: "Où habites-tu ?" },
  { n: 2, en: "I live in a small town.", fr: "J'habite dans une petite ville." },
  { n: 2, en: "My brother plays football every Saturday.", fr: "Mon frère joue au football tous les samedis." },
  { n: 2, en: "She's got two sisters.", fr: "Elle a deux sœurs." },
  { n: 2, en: "He's got a new bike.", fr: "Il a un nouveau vélo." },
  { n: 2, en: "We're in the stadium.", fr: "Nous sommes dans le stade." },
  { n: 2, en: "They're my friends.", fr: "Ce sont mes amis." },
  { n: 2, en: "There are twenty fans in the stadium.", fr: "Il y a vingt supporters dans le stade." },
  { n: 2, en: "There is a cat under the table.", fr: "Il y a un chat sous la table." },
  { n: 2, en: "What time is it?", fr: "Quelle heure est-il ?" },
  { n: 2, en: "It's half past seven.", fr: "Il est sept heures et demie." },
  { n: 2, en: "The match starts at three o'clock.", fr: "Le match commence à trois heures." },
  { n: 2, en: "My birthday is in July.", fr: "Mon anniversaire est en juillet." },
  { n: 2, en: "Today is Wednesday.", fr: "Aujourd'hui, c'est mercredi." },
  { n: 2, en: "I go to school by bus.", fr: "Je vais à l'école en bus." },
  { n: 2, en: "I get up at seven.", fr: "Je me lève à sept heures." },
  { n: 2, en: "Do you like pizza?", fr: "Est-ce que tu aimes la pizza ?" },
  { n: 2, en: "Can you play tennis?", fr: "Sais-tu jouer au tennis ?" },
  { n: 2, en: "The goalkeeper is very tall.", fr: "Le gardien de but est très grand." },
  { n: 2, en: "The referee blows the whistle.", fr: "L'arbitre siffle." },
  { n: 2, en: "Our team wins the match.", fr: "Notre équipe gagne le match." },
  { n: 2, en: "The score is two to one.", fr: "Le score est de deux à un." },
  { n: 2, en: "I'm watching a match on TV.", fr: "Je regarde un match à la télé." },
  { n: 2, en: "The children are playing in the park.", fr: "Les enfants jouent dans le parc." },
  { n: 2, en: "He isn't at home.", fr: "Il n'est pas à la maison." },
  { n: 2, en: "She doesn't like spiders.", fr: "Elle n'aime pas les araignées." },
  { n: 2, en: "My favourite colour is blue.", fr: "Ma couleur préférée est le bleu." },
  { n: 2, en: "It's cold in winter.", fr: "Il fait froid en hiver." },
  { n: 2, en: "We have lunch at school.", fr: "Nous déjeunons à l'école." },
  { n: 2, en: "Don't touch the ball with your hands!", fr: "Ne touche pas le ballon avec les mains !" },
  { n: 2, en: "Can I have a glass of water, please?", fr: "Puis-je avoir un verre d'eau, s'il te plaît ?" },
  { n: 2, en: "How much is it?", fr: "Combien ça coûte ?" },
  { n: 2, en: "I'm wearing a red T-shirt.", fr: "Je porte un tee-shirt rouge." },
  { n: 2, en: "The coach is angry.", fr: "L'entraîneur est en colère." },
  { n: 2, en: "Tom is a good striker.", fr: "Tom est un bon attaquant." },
  { n: 2, en: "Lina's bag is blue.", fr: "Le sac de Lina est bleu." },
  { n: 2, en: "Welcome to our school!", fr: "Bienvenue dans notre école !" },
  { n: 2, en: "What's the weather like today?", fr: "Quel temps fait-il aujourd'hui ?" },
  { n: 2, en: "I'm sorry, I'm late.", fr: "Désolé, je suis en retard." },
  { n: 2, en: "What is your favourite sport?", fr: "Quel est ton sport préféré ?" },

  { n: 3, en: "Yesterday we played football in the park.", fr: "Hier, nous avons joué au football dans le parc." },
  { n: 3, en: "Last Saturday our team won the match.", fr: "Samedi dernier, notre équipe a gagné le match." },
  { n: 3, en: "I was very tired last night.", fr: "J'étais très fatigué hier soir." },
  { n: 3, en: "They weren't at school on Monday.", fr: "Ils n'étaient pas à l'école lundi." },
  { n: 3, en: "Did you watch the match yesterday?", fr: "As-tu regardé le match hier ?" },
  { n: 3, en: "He scored two goals in the first half.", fr: "Il a marqué deux buts en première mi-temps." },
  { n: 3, en: "We lost the game, but we had fun.", fr: "Nous avons perdu le match, mais nous nous sommes bien amusés." },
  { n: 3, en: "My sister is taller than me.", fr: "Ma sœur est plus grande que moi." },
  { n: 3, en: "This stadium is bigger than that one.", fr: "Ce stade est plus grand que celui-là." },
  { n: 3, en: "I went to the cinema with my cousins.", fr: "Je suis allé au cinéma avec mes cousins." },
  { n: 3, en: "She bought a new pair of football boots.", fr: "Elle a acheté une nouvelle paire de chaussures de foot." },
  { n: 3, en: "It was cold, so I wore my coat.", fr: "Il faisait froid, alors j'ai mis mon manteau." },
  { n: 3, en: "The referee gave a yellow card.", fr: "L'arbitre a donné un carton jaune." },
  { n: 3, en: "What did you do at the weekend?", fr: "Qu'as-tu fait le week-end ?" },
  { n: 3, en: "We don't have school on Sundays.", fr: "Nous n'avons pas école le dimanche." },
  { n: 3, en: "Football is more popular than tennis here.", fr: "Le football est plus populaire que le tennis ici." },
  { n: 3, en: "The players were very happy after the match.", fr: "Les joueurs étaient très contents après le match." },
  { n: 3, en: "He didn't play yesterday because he was ill.", fr: "Il n'a pas joué hier parce qu'il était malade." },
  { n: 3, en: "She can't come to the match tonight.", fr: "Elle ne peut pas venir au match ce soir." },
  { n: 3, en: "Is it far from here?", fr: "Est-ce que c'est loin d'ici ?" },
  { n: 3, en: "We often play in the garden after school.", fr: "Nous jouons souvent dans le jardin après l'école." },
];

function ecoute(n: 1 | 2 | 3, nom: string): Competence {
  const liste = PHRASES.filter((p) => p.n === n);
  return parListe(`a-ecoute-${n}`, nom, n, liste, (r, p) => {
    const autres = PHRASES.filter((x) => x.n === n && x.fr !== p.fr).map((x) => x.fr);
    return qChoix(r, { enonce: "Écoute le personnage. Que veut dire cette phrase ?", sous: p.en, dire: p.en, bonne: p.fr, autres, aide: `« ${p.en} » veut dire « ${p.fr} ».` });
  });
}

// ---------------------------------------------------------------- la dictée
/** Les autres écritures acceptées : formes longues (I am), avec ou sans point d'interrogation. */
function variantes(p: string): string[] {
  const base = p.replace(/[.!]+$/, "");
  const sans = base.replace(/\?$/, "");
  const l = new Set<string>([p, base, sans]);
  let e = sans;
  const aGot = /\bgot\b/.test(e);
  e = e
    .replace(/\bI'm\b/g, "I am")
    .replace(/\b(we|they|you|We|They|You)'re\b/g, "$1 are")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\b(do|does|is|are|was|were|did|have|has)n't\b/gi, "$1 not")
    .replace(/\bdon't\b/g, "do not");
  if (!aGot) e = e.replace(/\b(it|he|she|that|there|what|where|how|who|It|He|She|That|There|What|Where|How|Who)'s\b/g, "$1 is");
  if (e !== sans) {
    l.add(e);
    if (base.endsWith("?")) l.add(e + "?");
  }
  if (base.endsWith("?")) l.add(sans + "?");
  return [...l];
}
const COURTES = PHRASES.filter((p) => p.n <= 2 && p.en.split(" ").length <= 6 && p.en.length > 8);
const DICTEE = parListe("a-dictee-phrases", "Écrire une phrase en anglais sous la dictée", 2, COURTES, (r, p) =>
  qSaisie({ type: "dictee", enonce: "Écoute et écris la phrase en anglais.", sous: "Écris les formes courtes si tu les entends (I'm, don't…).", dire: p.en, bonnes: variantes(p.en), aide: `La phrase est « ${p.en} » et elle veut dire « ${p.fr} ».`, solution: p.en }),
);

// ---------------------------------------------------------------- la lecture
type QL = { q: string; bonne: string; autres: string[] };
type Texte = { texte: string; qs: QL[] };
const TEXTES_1: Texte[] = [
  {
    texte: "My name is Max. I am eleven. I live in France. I have a dog. His name is Rex. I like football.",
    qs: [
      { q: "Quel âge a Max ?", bonne: "Il a onze ans.", autres: ["Il a dix ans.", "Il a douze ans.", "Il a neuf ans."] },
      { q: "Quel animal a Max ?", bonne: "Un chien", autres: ["Un chat", "Un lapin", "Un poisson"] },
      { q: "Quel sport aime Max ?", bonne: "Le football", autres: ["Le tennis", "La natation", "Le basket-ball"] },
    ],
  },
  {
    texte: "It is Saturday. It is sunny. Lina is at the park with her friends. They play with a red ball.",
    qs: [
      { q: "Quel jour est-ce ?", bonne: "Samedi", autres: ["Dimanche", "Lundi", "Vendredi"] },
      { q: "Quel temps fait-il ?", bonne: "Il y a du soleil.", autres: ["Il pleut.", "Il neige.", "Il y a du vent."] },
      { q: "De quelle couleur est le ballon ?", bonne: "Rouge", autres: ["Bleu", "Vert", "Jaune"] },
    ],
  },
  {
    texte: "This is my family. My mum is a doctor. My dad is a teacher. I have one sister. Her name is Mia. She is seven.",
    qs: [
      { q: "Que fait la maman ?", bonne: "Elle est médecin.", autres: ["Elle est professeur.", "Elle est coiffeuse.", "Elle est boulangère."] },
      { q: "Combien de sœurs a l'enfant qui parle ?", bonne: "Une", autres: ["Deux", "Trois", "Aucune"] },
      { q: "Quel âge a Mia ?", bonne: "Sept ans", autres: ["Six ans", "Huit ans", "Onze ans"] },
    ],
  },
  {
    texte: "My bedroom is small. There is a bed, a table and a chair. There is a poster of a football team on the wall.",
    qs: [
      { q: "Comment est la chambre ?", bonne: "Elle est petite.", autres: ["Elle est grande.", "Elle est vide.", "Elle est nouvelle."] },
      { q: "Où est le poster ?", bonne: "Sur le mur", autres: ["Sous le lit", "Sur la table", "Derrière la porte"] },
      { q: "Que montre le poster ?", bonne: "Une équipe de football", autres: ["Un chien", "Un avion", "Une voiture"] },
    ],
  },
  {
    texte: "Today is Monday. School starts at eight o'clock. I have English and maths in the morning. I have football in the afternoon.",
    qs: [
      { q: "À quelle heure l'école commence-t-elle ?", bonne: "À huit heures", autres: ["À neuf heures", "À sept heures", "À dix heures"] },
      { q: "Quelles matières a-t-il le matin ?", bonne: "L'anglais et les maths", autres: ["L'histoire et la musique", "Le football et l'anglais", "Les maths et l'art"] },
      { q: "Qu'a-t-il l'après-midi ?", bonne: "Du football", autres: ["De l'anglais", "Des maths", "De la musique"] },
    ],
  },
];
const TEXTES_2: Texte[] = [
  {
    texte: "My friend Sam is twelve. He lives in a big town near the sea. Every Saturday he plays football with his team. He is a goalkeeper. He can jump very high, but he can't run fast.",
    qs: [
      { q: "Quel est le poste de Sam ?", bonne: "Gardien de but", autres: ["Attaquant", "Défenseur", "Entraîneur"] },
      { q: "Que sait faire Sam ?", bonne: "Sauter très haut", autres: ["Courir très vite", "Nager très loin", "Chanter très bien"] },
      { q: "Quand Sam joue-t-il au football avec son équipe ?", bonne: "Le samedi", autres: ["Le dimanche", "Le mercredi", "Tous les jours"] },
      { q: "Où habite Sam ?", bonne: "Dans une grande ville près de la mer", autres: ["Dans un petit village à la montagne", "Dans une grande ville près d'un lac", "À la campagne, loin de la mer"] },
    ],
  },
  {
    texte: "Welcome to the Blue Stars Stadium! Today's match starts at three o'clock. There are two thousand fans in the stadium. The home team wears blue shirts and the away team wears white shirts. The referee is in black.",
    qs: [
      { q: "À quelle heure commence le match ?", bonne: "À trois heures", autres: ["À deux heures", "À quatre heures", "À cinq heures"] },
      { q: "De quelle couleur sont les maillots de l'équipe qui reçoit ?", bonne: "Bleus", autres: ["Blancs", "Noirs", "Rouges"] },
      { q: "Comment est habillé l'arbitre ?", bonne: "En noir", autres: ["En bleu", "En blanc", "En jaune"] },
      { q: "Combien de supporters y a-t-il dans le stade ?", bonne: "Deux mille", autres: ["Deux cents", "Vingt mille", "Douze"] },
    ],
  },
  {
    texte: "Lina has a big family. She has two brothers and one sister. Her brothers are called Tom and Ben. Her sister, Mia, is a baby. Lina's grandma lives with them. She cooks very good soup.",
    qs: [
      { q: "Combien de frères Lina a-t-elle ?", bonne: "Deux", autres: ["Un", "Trois", "Aucun"] },
      { q: "Qui est Mia ?", bonne: "La petite sœur bébé de Lina", autres: ["La grand-mère de Lina", "La mère de Lina", "Une amie de Lina"] },
      { q: "Qui habite avec la famille ?", bonne: "La grand-mère de Lina", autres: ["Le cousin de Lina", "La tante de Lina", "L'oncle de Lina"] },
      { q: "Que cuisine la grand-mère ?", bonne: "De la soupe", autres: ["Des gâteaux", "Des pâtes", "Du poisson"] },
    ],
  },
  {
    texte: "On Sunday it is rainy, so we don't play outside. My brother and I are in the living room. He is reading a comic and I am playing a video game. Mum is making a cake in the kitchen.",
    qs: [
      { q: "Quel temps fait-il dimanche ?", bonne: "Il pleut.", autres: ["Il y a du soleil.", "Il neige.", "Il y a du vent."] },
      { q: "Que fait le frère ?", bonne: "Il lit une bande dessinée.", autres: ["Il joue à un jeu vidéo.", "Il fait un gâteau.", "Il regarde la télé."] },
      { q: "Où est la maman ?", bonne: "Dans la cuisine", autres: ["Dans le salon", "Dans le jardin", "Dans sa chambre"] },
      { q: "Pourquoi ne jouent-ils pas dehors ?", bonne: "Parce qu'il pleut.", autres: ["Parce qu'il fait trop chaud.", "Parce qu'ils sont fatigués.", "Parce qu'il neige."] },
    ],
  },
  {
    texte: "Mia's pet is a small rabbit. It is white and it has long ears. It eats carrots and apples. It sleeps in a box in the garden. Mia loves her rabbit very much.",
    qs: [
      { q: "De quelle couleur est le lapin ?", bonne: "Blanc", autres: ["Marron", "Noir", "Gris"] },
      { q: "Que mange le lapin ?", bonne: "Des carottes et des pommes", autres: ["Du poisson et du pain", "Du fromage et du riz", "De la viande et des frites"] },
      { q: "Où dort le lapin ?", bonne: "Dans une boîte dans le jardin", autres: ["Dans le lit de Mia", "Dans la cuisine", "Sous la table du salon"] },
    ],
  },
  {
    texte: "I get up at seven o'clock. I have breakfast with my sister. Then I go to school by bus. School starts at half past eight. I have lunch at school at twelve. After school, I do my homework and then I play football.",
    qs: [
      { q: "Comment va-t-il à l'école ?", bonne: "En bus", autres: ["À pied", "À vélo", "En voiture"] },
      { q: "À quelle heure l'école commence-t-elle ?", bonne: "À huit heures et demie", autres: ["À huit heures", "À neuf heures", "À huit heures et quart"] },
      { q: "Que fait-il après l'école ?", bonne: "Ses devoirs, puis du football", autres: ["Du football, puis ses devoirs", "Seulement du football", "Il regarde la télé"] },
      { q: "Avec qui prend-il son petit-déjeuner ?", bonne: "Avec sa sœur", autres: ["Avec son frère", "Avec sa mère", "Tout seul"] },
    ],
  },
  {
    texte: "It is summer and it is very hot. The pupils are in the playground. Some children are playing football and others are drinking water. The teacher is under a big tree. She is reading a book.",
    qs: [
      { q: "Quelle saison est-ce ?", bonne: "L'été", autres: ["L'hiver", "Le printemps", "L'automne"] },
      { q: "Où est la maîtresse ?", bonne: "Sous un grand arbre", autres: ["Dans la classe", "Derrière le but", "Dans la cantine"] },
      { q: "Que font certains enfants ?", bonne: "Ils jouent au football.", autres: ["Ils lisent un livre.", "Ils dorment.", "Ils mangent un sandwich."] },
    ],
  },
  {
    texte: "Tom's team is red and yellow. Tom is a striker. He runs fast and he shoots well. The coach is happy with him. The fans shout his name. After every match, the team eats pizza together.",
    qs: [
      { q: "Quelles sont les couleurs de l'équipe de Tom ?", bonne: "Rouge et jaune", autres: ["Bleu et blanc", "Vert et noir", "Rouge et blanc"] },
      { q: "Que fait l'équipe après chaque match ?", bonne: "Elle mange une pizza ensemble.", autres: ["Elle rentre à la maison.", "Elle regarde la télé.", "Elle joue encore."] },
      { q: "Qui crie le nom de Tom ?", bonne: "Les supporters", autres: ["L'arbitre", "Les défenseurs", "Le gardien"] },
      { q: "Quel est le poste de Tom ?", bonne: "Attaquant", autres: ["Gardien", "Défenseur", "Entraîneur"] },
    ],
  },
];
const TEXTES_3: Texte[] = [
  {
    texte: "Last Saturday was a great day. In the morning, I played football with my friends. We won the match three to one! In the afternoon, we went to the cinema and we watched a funny film. I was very tired in the evening, so I went to bed early.",
    qs: [
      { q: "Quel a été le résultat du match ?", bonne: "Ils ont gagné trois à un.", autres: ["Ils ont perdu trois à un.", "Ils ont gagné un à trois.", "Ils ont fait match nul."] },
      { q: "Que font-ils l'après-midi ?", bonne: "Ils vont au cinéma.", autres: ["Ils jouent au football.", "Ils vont à la piscine.", "Ils font leurs devoirs."] },
      { q: "Pourquoi se couche-t-il tôt ?", bonne: "Parce qu'il est très fatigué.", autres: ["Parce qu'il est malade.", "Parce qu'il a peur.", "Parce qu'il n'a pas faim."] },
    ],
  },
  {
    texte: "Yesterday my little brother lost his shoes. We looked in the garden and in the kitchen, but we didn't find them. At last, Mum found them under the sofa! The dog had them.",
    qs: [
      { q: "Qu'a perdu le petit frère ?", bonne: "Ses chaussures", autres: ["Son sac", "Son ballon", "Sa casquette"] },
      { q: "Où étaient les chaussures ?", bonne: "Sous le canapé", autres: ["Dans le jardin", "Dans la cuisine", "Sur le lit"] },
      { q: "Qui avait les chaussures ?", bonne: "Le chien", autres: ["Le chat", "Maman", "Le petit frère"] },
    ],
  },
  {
    texte: "My cousin Zoe is a good swimmer. She is faster than her brother and stronger than me. Last summer she swam in the sea every day. This year she wants to swim in a big race. Her coach says it is more difficult than she thinks.",
    qs: [
      { q: "Qui est plus rapide que son frère ?", bonne: "Zoe", autres: ["Le narrateur", "L'entraîneur", "Le cousin de Zoe"] },
      { q: "Que faisait Zoe l'été dernier ?", bonne: "Elle nageait dans la mer tous les jours.", autres: ["Elle jouait au tennis tous les jours.", "Elle courait dans le parc.", "Elle restait à la maison."] },
      { q: "Que veut faire Zoe cette année ?", bonne: "Participer à une grande course", autres: ["Arrêter la natation", "Changer d'entraîneur", "Apprendre à nager"] },
    ],
  },
  {
    texte: "The match was exciting. At half-time the score was one to one. In the second half, the home team scored a penalty. Then the away goalkeeper made a great save. The referee blew the whistle and the home fans were very happy.",
    qs: [
      { q: "Quel était le score à la mi-temps ?", bonne: "Un partout", autres: ["Deux à zéro", "Zéro à un", "Trois à deux"] },
      { q: "Comment l'équipe qui reçoit a-t-elle marqué en deuxième mi-temps ?", bonne: "Sur penalty", autres: ["Sur corner", "Sur coup franc", "De la tête"] },
      { q: "Que s'est-il passé à la fin du match ?", bonne: "L'arbitre a sifflé et les supporters étaient très contents.", autres: ["Le match a continué.", "Les supporters étaient tristes.", "L'arbitre a donné un carton rouge."] },
    ],
  },
  {
    texte: "Last Sunday it rained all day, so we stayed at home. My sister baked a cake and I made a pizza. In the afternoon we played a board game. I won the first game, but she won the second one. We had a lot of fun.",
    qs: [
      { q: "Pourquoi sont-ils restés à la maison ?", bonne: "Parce qu'il a plu toute la journée.", autres: ["Parce qu'il faisait très chaud.", "Parce qu'ils étaient malades.", "Parce qu'ils avaient des devoirs."] },
      { q: "Que fait la sœur ?", bonne: "Un gâteau", autres: ["Une pizza", "Une soupe", "Une salade"] },
      { q: "Qui a gagné la première partie ?", bonne: "Celui qui raconte", autres: ["Sa sœur", "Sa mère", "Personne"] },
    ],
  },
  {
    texte: "Ben was nervous before the big match. He didn't eat much at lunch and he didn't talk in the car. But on the pitch he felt better. He ran, he passed the ball and he helped his team. At the end, he was very happy.",
    qs: [
      { q: "Comment est Ben avant le match ?", bonne: "Nerveux", autres: ["Content", "En colère", "Endormi"] },
      { q: "Qu'a-t-il fait pendant le match ?", bonne: "Il a couru, il a fait des passes et il a aidé son équipe.", autres: ["Il est resté sur le banc.", "Il a mangé un sandwich.", "Il a arrêté de jouer."] },
      { q: "Comment se sent-il à la fin ?", bonne: "Très content", autres: ["Très triste", "Très fatigué et en colère", "Toujours nerveux"] },
    ],
  },
];

function lecture(n: 1 | 2 | 3, nom: string, textes: Texte[]): Competence {
  return parListe(`a-lecture-${n}`, nom, n, textes, (r, t) => {
    const q = prendre(r, t.qs, 1)[0];
    return qChoix(r, { enonce: q.q, texte: t.texte, dire: t.texte, bonne: q.bonne, autres: q.autres, aide: `Relis le texte : la bonne réponse est « ${q.bonne} ».` });
  });
}

// ---------------------------------------------------------------- traduire
type Trad = { fr: string; en: string; pieges: string[] };
const TRAD_2: Trad[] = [
  { fr: "J'ai onze ans.", en: "I'm eleven.", pieges: ["I have eleven years.", "I'm eleven years.", "I have eleven."] },
  { fr: "Il a un chien.", en: "He has got a dog.", pieges: ["He is a dog.", "He have got a dog.", "It has a dog."] },
  { fr: "Elle habite à Paris.", en: "She lives in Paris.", pieges: ["She live in Paris.", "She is live in Paris.", "She lives at Paris."] },
  { fr: "Nous jouons au football.", en: "We play football.", pieges: ["We plays football.", "We are play football.", "We playing football."] },
  { fr: "Il ne mange pas de poisson.", en: "He doesn't eat fish.", pieges: ["He don't eat fish.", "He doesn't eats fish.", "He not eat fish."] },
  { fr: "Elle n'a pas de frère.", en: "She hasn't got a brother.", pieges: ["She haven't got a brother.", "She not has a brother.", "She doesn't got a brother."] },
  { fr: "Il est en train de courir.", en: "He is running.", pieges: ["He runs.", "He is run.", "He running."] },
  { fr: "Nous sommes en train de regarder le match.", en: "We are watching the match.", pieges: ["We watch the match.", "We watching the match.", "We are watch the match."] },
  { fr: "Peux-tu m'aider ?", en: "Can you help me?", pieges: ["Do you can help me?", "Are you can help me?", "Can you helps me?"] },
  { fr: "Il y a un stade dans ma ville.", en: "There is a stadium in my town.", pieges: ["It has a stadium in my town.", "There are a stadium in my town.", "Is a stadium in my town."] },
  { fr: "Où est mon ballon ?", en: "Where is my ball?", pieges: ["Who is my ball?", "Where are my ball?", "When is my ball?"] },
  { fr: "Quel âge a ton frère ?", en: "How old is your brother?", pieges: ["How age is your brother?", "How old are your brother?", "How many old is your brother?"] },
  { fr: "Combien de buts y a-t-il ?", en: "How many goals are there?", pieges: ["How much goals are there?", "How many goals is there?", "How many goals they are?"] },
  { fr: "C'est le sac de Lina.", en: "It's Lina's bag.", pieges: ["It's bag of Lina.", "It's Linas bag.", "It's Lina bag."] },
  { fr: "Ce sont mes amis.", en: "They are my friends.", pieges: ["It is my friends.", "They is my friends.", "They are my friend's."] },
  { fr: "Mon père est professeur.", en: "My father is a teacher.", pieges: ["My father is teacher.", "My father are a teacher.", "My father has a teacher."] },
  { fr: "Elle aime les pommes.", en: "She likes apples.", pieges: ["She like apples.", "She is like apples.", "She likes apple."] },
  { fr: "Il est huit heures et demie.", en: "It's half past eight.", pieges: ["It's eight and a half.", "It's half to eight.", "It's half past nine."] },
  { fr: "Je suis fatigué aujourd'hui.", en: "I'm tired today.", pieges: ["I have tired today.", "I'm tiring today.", "I tired today."] },
  { fr: "Le gardien est dans le but.", en: "The goalkeeper is in the goal.", pieges: ["The goalkeeper is on the goal.", "The goalkeeper are in the goal.", "The goalkeeper in is the goal."] },
  { fr: "Il fait froid en hiver.", en: "It's cold in winter.", pieges: ["It's cold at winter.", "It cold in winter.", "It has cold in winter."] },
  { fr: "Mon anniversaire est en mai.", en: "My birthday is in May.", pieges: ["My birthday is on May.", "My birthday are in May.", "My birthday is at May."] },
  { fr: "Nous avons cours le lundi.", en: "We have lessons on Mondays.", pieges: ["We have lessons in Mondays.", "We has lessons on Mondays.", "We are lessons on Mondays."] },
  { fr: "Il ne sait pas nager.", en: "He can't swim.", pieges: ["He doesn't can swim.", "He can't swims.", "He not can swim."] },
  { fr: "Ne cours pas !", en: "Don't run!", pieges: ["Not run!", "Doesn't run!", "Don't running!"] },
  { fr: "Quelle est ta couleur préférée ?", en: "What's your favourite colour?", pieges: ["Who is your favourite colour?", "Where is your favourite colour?", "What are your favourite colour?"] },
  { fr: "J'adore le chocolat.", en: "I love chocolate.", pieges: ["I loves chocolate.", "I am love chocolate.", "Me love chocolate."] },
  { fr: "Le ballon est sous la chaise.", en: "The ball is under the chair.", pieges: ["The ball is on the chair.", "The ball is behind the chair.", "The ball is in front of the chair."] },
  { fr: "Lina a trois chats.", en: "Lina has got three cats.", pieges: ["Lina have got three cats.", "Lina has got three cat.", "Lina is three cats."] },
  { fr: "Tom joue du piano tous les soirs.", en: "Tom plays the piano every evening.", pieges: ["Tom play the piano every evening.", "Tom is play the piano every evening.", "Tom plays the piano every evenings."] },
  { fr: "Mes parents travaillent à l'hôpital.", en: "My parents work at the hospital.", pieges: ["My parents works at the hospital.", "My parents are work at the hospital.", "My parents working at the hospital."] },
  { fr: "Le match commence à trois heures.", en: "The match starts at three o'clock.", pieges: ["The match start at three o'clock.", "The match is start at three o'clock.", "The match starts in three o'clock."] },
  { fr: "Nous ne sommes pas à la maison.", en: "We aren't at home.", pieges: ["We don't at home.", "We not are at home.", "We doesn't at home."] },
  { fr: "Il y a des supporters dans le stade.", en: "There are some fans in the stadium.", pieges: ["There is some fans in the stadium.", "It has some fans in the stadium.", "There have some fans in the stadium."] },
  { fr: "Combien coûte ce ballon ?", en: "How much is this ball?", pieges: ["How many is this ball?", "How much are this ball?", "What much is this ball?"] },
  { fr: "Qui est l'entraîneur ?", en: "Who is the coach?", pieges: ["Who are the coach?", "What is the coach?", "Where is the coach?"] },
  { fr: "Nous avons un match samedi.", en: "We have a match on Saturday.", pieges: ["We have a match in Saturday.", "We has a match on Saturday.", "We have a match at Saturday."] },
];
const TRAD_3: Trad[] = [
  { fr: "Hier, j'ai joué au football.", en: "Yesterday I played football.", pieges: ["Yesterday I play football.", "Yesterday I playing football.", "Yesterday I am play football."] },
  { fr: "Nous avons gagné le match.", en: "We won the match.", pieges: ["We winned the match.", "We win the match.", "We are won the match."] },
  { fr: "Il n'est pas venu hier.", en: "He didn't come yesterday.", pieges: ["He didn't came yesterday.", "He not come yesterday.", "He doesn't come yesterday."] },
  { fr: "Où étais-tu hier soir ?", en: "Where were you last night?", pieges: ["Where was you last night?", "Where are you last night?", "Where did you last night?"] },
  { fr: "Elle a mangé une pomme.", en: "She ate an apple.", pieges: ["She eated an apple.", "She eaten an apple.", "She eats an apple."] },
  { fr: "Mon frère est plus rapide que moi.", en: "My brother is faster than me.", pieges: ["My brother is more fast than me.", "My brother is fastest than me.", "My brother is faster that me."] },
  { fr: "Ce film est plus intéressant que ce livre.", en: "This film is more interesting than this book.", pieges: ["This film is interestinger than this book.", "This film is most interesting than this book.", "This film is more interesting that this book."] },
  { fr: "Les joueurs étaient contents.", en: "The players were happy.", pieges: ["The players was happy.", "The players been happy.", "The players did happy."] },
  { fr: "As-tu vu le match ?", en: "Did you see the match?", pieges: ["Did you saw the match?", "Do you saw the match?", "Have you see the match?"] },
  { fr: "Il a perdu son sac.", en: "He lost his bag.", pieges: ["He losed his bag.", "He lose his bag.", "He did lost his bag."] },
  { fr: "J'ai acheté de nouvelles chaussures.", en: "I bought new shoes.", pieges: ["I buyed new shoes.", "I buy new shoes.", "I boughted new shoes."] },
  { fr: "Elle n'a pas regardé la télé.", en: "She didn't watch TV.", pieges: ["She didn't watched TV.", "She not watched TV.", "She doesn't watched TV."] },
  { fr: "Nous sommes allés à la plage.", en: "We went to the beach.", pieges: ["We goed to the beach.", "We gone to the beach.", "We went at the beach."] },
  { fr: "Il faisait chaud hier.", en: "It was hot yesterday.", pieges: ["It were hot yesterday.", "It is hot yesterday.", "It has hot yesterday."] },
  { fr: "Tom est meilleur que Max au tennis.", en: "Tom is better than Max at tennis.", pieges: ["Tom is gooder than Max at tennis.", "Tom is more good than Max at tennis.", "Tom is best than Max at tennis."] },
  { fr: "J'ai écrit une lettre à mon ami.", en: "I wrote a letter to my friend.", pieges: ["I writed a letter to my friend.", "I written a letter to my friend.", "I did wrote a letter to my friend."] },
];

function traduire(n: 2 | 3, liste: Trad[]): Competence[] {
  const sens = n === 2 ? "6e" : "5e";
  return [
    parListe(`a-trad-fr-en-${n}`, `Traduire une phrase en anglais (${sens})`, n, liste, (r, t) => {
      return qChoix(r, { enonce: `Comment dit-on « ${t.fr} » en anglais ?`, bonne: t.en, autres: t.pieges, aide: `« ${t.fr} » se dit « ${t.en} ».` });
    }),
    parListe(`a-trad-en-fr-${n}`, `Traduire une phrase en français (${sens})`, n, liste, (r, t) => {
      const autres = liste.filter((x) => x.fr !== t.fr).map((x) => x.fr);
      return qChoix(r, { enonce: `Que veut dire « ${t.en} » ?`, dire: t.en, bonne: t.fr, autres, aide: `« ${t.en} » veut dire « ${t.fr} ».` });
    }),
  ];
}

export const COMP_TEXTES: Competence[] = [
  ecoute(1, "Écouter et comprendre des phrases (1)"),
  ecoute(2, "Écouter et comprendre des phrases (2)"),
  ecoute(3, "Écouter et comprendre des phrases (3)"),
  DICTEE,
  lecture(1, "Lire un petit texte (1)", TEXTES_1),
  lecture(2, "Lire un petit texte (2)", TEXTES_2),
  lecture(3, "Lire un petit texte au passé", TEXTES_3),
  ...traduire(2, TRAD_2),
  ...traduire(3, TRAD_3),
];
