// Le vocabulaire d'anglais (cartes à mémoriser) : un groupe de mots = une compétence.
// Format de chaque mot : "anglais=français" (ou "anglais=français=couleur").
import { type Competence } from "../moteur";
import { qChoix, qSaisie } from "./anglais-outils";

type Groupe = { id: string; nom: string; n: 1 | 2 | 3; theme: string; mots: string[] };

const GROUPES: Groupe[] = [
  { id: "nombres-1", nom: "Les nombres de 1 à 12", n: 1, theme: "nombres", mots: ["one=un", "two=deux", "three=trois", "four=quatre", "five=cinq", "six=six", "seven=sept", "eight=huit", "nine=neuf", "ten=dix", "eleven=onze", "twelve=douze"] },
  { id: "nombres-2", nom: "Les nombres jusqu'à 100", n: 2, theme: "nombres", mots: ["thirteen=treize", "fourteen=quatorze", "fifteen=quinze", "sixteen=seize", "seventeen=dix-sept", "eighteen=dix-huit", "nineteen=dix-neuf", "twenty=vingt", "thirty=trente", "forty=quarante", "fifty=cinquante", "sixty=soixante", "seventy=soixante-dix", "eighty=quatre-vingts", "ninety=quatre-vingt-dix", "one hundred=cent"] },
  { id: "ordinaux", nom: "Les nombres ordinaux (first, second…)", n: 2, theme: "ordinaux", mots: ["first=premier (1er)", "second=deuxième (2e)", "third=troisième (3e)", "fourth=quatrième (4e)", "fifth=cinquième (5e)", "sixth=sixième (6e)", "seventh=septième (7e)", "eighth=huitième (8e)", "ninth=neuvième (9e)", "tenth=dixième (10e)", "eleventh=onzième (11e)", "twelfth=douzième (12e)", "twentieth=vingtième (20e)"] },
  { id: "jours", nom: "Les jours de la semaine", n: 1, theme: "jours", mots: ["Monday=lundi", "Tuesday=mardi", "Wednesday=mercredi", "Thursday=jeudi", "Friday=vendredi", "Saturday=samedi", "Sunday=dimanche"] },
  { id: "mois", nom: "Les mois de l'année", n: 2, theme: "mois", mots: ["January=janvier", "February=février", "March=mars", "April=avril", "May=mai", "June=juin", "July=juillet", "August=août", "September=septembre", "October=octobre", "November=novembre", "December=décembre"] },
  { id: "meteo-1", nom: "Les saisons et le temps (1)", n: 1, theme: "meteo", mots: ["spring=le printemps", "summer=l'été", "autumn=l'automne", "winter=l'hiver", "sunny=ensoleillé", "rainy=pluvieux", "windy=venteux", "cloudy=nuageux", "snowy=neigeux"] },
  { id: "meteo-2", nom: "Les saisons et le temps (2)", n: 2, theme: "meteo", mots: ["rain=la pluie", "snow=la neige", "sun=le soleil", "wind=le vent", "cloud=le nuage", "storm=l'orage", "fog=le brouillard", "foggy=brumeux", "stormy=orageux"] },
  { id: "couleurs", nom: "Les couleurs", n: 1, theme: "couleurs", mots: ["red=rouge=#e02424", "blue=bleu=#1e5bff", "green=vert=#22a83a", "yellow=jaune=#ffe01a", "orange=orange=#ff8c1a", "pink=rose=#ff8fc8", "purple=violet=#8a2be2", "brown=marron=#8b5a2b", "black=noir=#111111", "white=blanc=#ffffff", "grey=gris=#9a9a9a"] },
  { id: "corps-1", nom: "Le corps (1)", n: 1, theme: "corps", mots: ["head=la tête", "hand=la main", "foot=le pied", "eye=l'œil", "ear=l'oreille", "nose=le nez", "mouth=la bouche", "arm=le bras", "leg=la jambe", "hair=les cheveux", "face=le visage"] },
  { id: "corps-2", nom: "Le corps (2)", n: 2, theme: "corps", mots: ["knee=le genou", "finger=le doigt", "shoulder=l'épaule", "neck=le cou", "back=le dos", "tooth=la dent", "toe=l'orteil", "elbow=le coude", "ankle=la cheville", "thumb=le pouce"] },
  { id: "animaux-1", nom: "Les animaux (1)", n: 1, theme: "animaux", mots: ["cat=le chat", "dog=le chien", "bird=l'oiseau", "fish=le poisson", "horse=le cheval", "cow=la vache", "pig=le cochon", "rabbit=le lapin", "mouse=la souris", "sheep=le mouton", "lion=le lion", "monkey=le singe"] },
  { id: "animaux-2", nom: "Les animaux (2)", n: 2, theme: "animaux", mots: ["elephant=l'éléphant", "giraffe=la girafe", "tiger=le tigre", "bear=l'ours", "wolf=le loup", "fox=le renard", "snake=le serpent", "frog=la grenouille", "duck=le canard", "owl=la chouette", "shark=le requin", "whale=la baleine", "dolphin=le dauphin", "penguin=le manchot", "spider=l'araignée", "bee=l'abeille", "butterfly=le papillon", "hen=la poule", "turtle=la tortue", "squirrel=l'écureuil"] },
  { id: "famille", nom: "La famille", n: 1, theme: "famille", mots: ["mum=maman", "dad=papa", "brother=le frère", "sister=la sœur", "grandmother=la grand-mère", "grandfather=le grand-père", "parents=les parents", "baby=le bébé", "uncle=l'oncle", "aunt=la tante", "cousin=le cousin", "son=le fils", "family=la famille", "friend=l'ami"] },
  { id: "vetements", nom: "Les vêtements", n: 2, theme: "vetements", mots: ["T-shirt=le tee-shirt", "shirt=la chemise", "jumper=le pull", "jacket=la veste", "coat=le manteau", "trousers=le pantalon", "jeans=le jean", "shorts=le short", "skirt=la jupe", "dress=la robe", "shoes=les chaussures", "socks=les chaussettes", "hat=le chapeau", "cap=la casquette", "scarf=l'écharpe", "gloves=les gants", "trainers=les baskets", "pyjamas=le pyjama"] },
  { id: "maison", nom: "La maison", n: 2, theme: "maison", mots: ["house=la maison", "flat=l'appartement", "kitchen=la cuisine", "bedroom=la chambre", "bathroom=la salle de bains", "living room=le salon", "garden=le jardin", "garage=le garage", "door=la porte", "window=la fenêtre", "stairs=l'escalier", "roof=le toit", "wall=le mur", "bed=le lit", "sofa=le canapé", "fridge=le réfrigérateur", "lamp=la lampe", "cupboard=le placard", "toilet=les toilettes"] },
  { id: "ecole", nom: "L'école", n: 2, theme: "ecole", mots: ["school=l'école", "classroom=la salle de classe", "teacher=le professeur", "pupil=l'élève", "board=le tableau", "book=le livre", "notebook=le cahier", "pen=le stylo", "pencil=le crayon", "rubber=la gomme", "ruler=la règle", "schoolbag=le cartable", "library=la bibliothèque", "playground=la cour de récréation", "lesson=la leçon", "homework=les devoirs", "break=la récréation", "canteen=la cantine", "scissors=les ciseaux", "glue=la colle", "pencil case=la trousse"] },
  { id: "matieres", nom: "Les matières", n: 2, theme: "matieres", mots: ["English=l'anglais", "French=le français", "maths=les maths", "science=les sciences", "history=l'histoire", "geography=la géographie", "art=les arts plastiques", "music=la musique", "PE=l'EPS", "technology=la technologie", "Spanish=l'espagnol", "German=l'allemand"] },
  { id: "sports", nom: "Les sports", n: 2, theme: "sports", mots: ["football=le football", "basketball=le basket-ball", "tennis=le tennis", "rugby=le rugby", "handball=le handball", "volleyball=le volley-ball", "swimming=la natation", "running=la course à pied", "cycling=le cyclisme", "judo=le judo", "skiing=le ski", "gymnastics=la gymnastique", "horse riding=l'équitation", "table tennis=le tennis de table", "athletics=l'athlétisme", "boxing=la boxe"] },
  { id: "foot-1", nom: "Le football (1)", n: 2, theme: "foot", mots: ["ball=le ballon", "pitch=le terrain", "goal=le but", "referee=l'arbitre", "team=l'équipe", "match=le match", "player=le joueur", "kick=donner un coup de pied", "shoot=tirer", "pass=faire une passe", "score=marquer un but", "the score=le score", "goalkeeper=le gardien de but", "striker=l'attaquant", "defender=le défenseur", "coach=l'entraîneur", "fans=les supporters", "stadium=le stade", "win=gagner", "lose=perdre", "a draw=le match nul"] },
  { id: "foot-2", nom: "Le football (2)", n: 3, theme: "foot", mots: ["midfielder=le milieu de terrain", "captain=le capitaine", "penalty=le penalty", "corner=le corner", "yellow card=le carton jaune", "red card=le carton rouge", "half-time=la mi-temps", "whistle=le sifflet", "net=le filet", "throw-in=la touche", "offside=le hors-jeu", "foul=la faute", "trophy=le trophée", "cup=la coupe", "football boots=les chaussures de foot", "winger=l'ailier", "free kick=le coup franc", "extra time=la prolongation", "league=le championnat", "season=la saison"] },
  { id: "lieux", nom: "Les lieux de la ville", n: 2, theme: "lieux", mots: ["town=la ville", "village=le village", "street=la rue", "shop=le magasin", "supermarket=le supermarché", "bakery=la boulangerie", "park=le parc", "cinema=le cinéma", "station=la gare", "bank=la banque", "hospital=l'hôpital", "swimming pool=la piscine", "museum=le musée", "church=l'église", "market=le marché", "post office=la poste", "square=la place", "bridge=le pont"] },
  { id: "pays", nom: "Les pays", n: 2, theme: "pays", mots: ["France=la France", "England=l'Angleterre", "Scotland=l'Écosse", "Wales=le pays de Galles", "Spain=l'Espagne", "Italy=l'Italie", "Germany=l'Allemagne", "Portugal=le Portugal", "Belgium=la Belgique", "Switzerland=la Suisse", "Brazil=le Brésil", "Argentina=l'Argentine", "Morocco=le Maroc", "Japan=le Japon", "Canada=le Canada", "the United States=les États-Unis", "Ireland=l'Irlande"] },
  { id: "nationalites", nom: "Les nationalités", n: 2, theme: "nationalites", mots: ["French=français", "English=anglais", "Scottish=écossais", "Welsh=gallois", "Spanish=espagnol", "Italian=italien", "German=allemand", "Portuguese=portugais", "Belgian=belge", "Swiss=suisse", "Brazilian=brésilien", "Argentinian=argentin", "Moroccan=marocain", "Japanese=japonais", "Canadian=canadien", "American=américain", "Irish=irlandais"] },
  { id: "verbes-1", nom: "Les verbes d'action (1)", n: 2, theme: "verbes1", mots: ["run=courir", "walk=marcher", "jump=sauter", "swim=nager", "eat=manger", "drink=boire", "play=jouer", "read=lire", "write=écrire", "sing=chanter", "dance=danser", "sleep=dormir", "listen=écouter", "speak=parler", "open=ouvrir", "close=fermer", "buy=acheter", "help=aider", "wash=laver", "cook=cuisiner"] },
  { id: "verbes-2", nom: "Les verbes d'action (2)", n: 2, theme: "verbes2", mots: ["come=venir", "go=aller", "give=donner", "take=prendre", "see=voir", "want=vouloir", "like=aimer bien", "love=adorer", "live=habiter", "work=travailler", "learn=apprendre", "laugh=rire", "shout=crier", "throw=lancer", "catch=attraper", "push=pousser", "climb=grimper", "wait=attendre", "stop=s'arrêter", "start=commencer", "finish=finir", "paint=peindre", "visit=visiter", "travel=voyager", "think=penser", "say=dire", "find=trouver", "show=montrer", "watch=regarder"] },
  { id: "adjectifs", nom: "Les adjectifs pour décrire", n: 2, theme: "adjectifs", mots: ["big=grand", "small=petit", "long=long", "short=court", "new=nouveau", "old=vieux", "young=jeune", "fast=rapide", "slow=lent", "strong=fort", "easy=facile", "difficult=difficile", "good=bon", "bad=mauvais", "hot=chaud", "cold=froid", "cheap=bon marché", "expensive=cher", "beautiful=beau", "ugly=laid", "funny=drôle", "kind=gentil", "clean=propre", "dirty=sale", "full=plein", "empty=vide", "heavy=lourd", "quiet=calme", "loud=bruyant"] },
  { id: "sentiments", nom: "Les sentiments", n: 2, theme: "sentiments", mots: ["happy=content", "sad=triste", "angry=en colère", "tired=fatigué", "hungry=qui a faim", "thirsty=qui a soif", "scared=qui a peur", "excited=enthousiaste", "bored=qui s'ennuie", "proud=fier", "nervous=nerveux", "surprised=surpris", "worried=inquiet", "sick=malade", "sleepy=qui a sommeil"] },
  { id: "nourriture-1", nom: "La nourriture (1)", n: 1, theme: "nourriture", mots: ["apple=la pomme", "banana=la banane", "bread=le pain", "cheese=le fromage", "milk=le lait", "water=l'eau", "egg=l'œuf", "cake=le gâteau", "chocolate=le chocolat", "pizza=la pizza", "ice cream=la glace", "chicken=le poulet", "rice=le riz", "pasta=les pâtes", "chips=les frites", "salad=la salade", "soup=la soupe"] },
  { id: "nourriture-2", nom: "La nourriture (2)", n: 2, theme: "nourriture", mots: ["butter=le beurre", "sugar=le sucre", "carrot=la carotte", "potato=la pomme de terre", "tomato=la tomate", "sandwich=le sandwich", "meat=la viande", "juice=le jus", "vegetables=les légumes", "strawberry=la fraise", "cherry=la cerise", "grapes=le raisin", "lemon=le citron", "breakfast=le petit-déjeuner", "lunch=le déjeuner", "dinner=le dîner", "tea=le thé", "yoghurt=le yaourt"] },
];

// Autres façons correctes d'écrire un mot (dictée).
const AUTRES: Record<string, string[]> = {
  grey: ["gray"],
  autumn: ["fall"],
  "the United States": ["United States", "the USA", "USA"],
  "T-shirt": ["tshirt", "t shirt"],
  "ice cream": ["icecream"],
  yoghurt: ["yogurt"],
  PE: ["P.E.", "pe"],
  "post office": ["postoffice"],
  "pencil case": ["pencilcase"],
};
const PAS_DE_DICTEE = new Set(["PE"]);

type Mot = { en: string; fr: string; couleur?: string };
const parse = (s: string): Mot => {
  const [en, fr, couleur] = s.split("=");
  return { en, fr, ...(couleur ? { couleur } : {}) };
};

function ecritures(en: string): string[] {
  const l = new Set<string>([en, ...(AUTRES[en] ?? [])]);
  for (const e of [...l]) {
    if (/^(a|the) /.test(e)) l.add(e.replace(/^(a|the) /, ""));
    if (e.includes("-")) {
      l.add(e.replace(/-/g, " "));
      l.add(e.replace(/-/g, ""));
    }
  }
  return [...l];
}

function groupe(g: Groupe): Competence {
  const mots = g.mots.map(parse);
  const parEn = new Map(mots.map((m) => [m.en, m]));
  // Les fausses réponses viennent de tous les groupes du même thème.
  const theme = GROUPES.filter((x) => x.theme === g.theme).flatMap((x) => x.mots.map(parse));
  return {
    id: `a-${g.id}`,
    matiere: "anglais",
    nom: g.nom,
    n: g.n,
    items: mots.map((m) => m.en),
    gen: (r, item) => {
      const m = parEn.get(item) ?? mots[0];
      const cle = `a-${g.id}|${m.en}`;
      const autres = theme.filter((x) => x.en !== m.en && x.fr !== m.fr);
      const aide = `« ${m.en} » veut dire « ${m.fr} ».`;
      const t = r();
      const u = r();
      const ecouter = () => qChoix(r, { enonce: `Que veut dire **${m.en}** ?`, dire: m.en, bonne: m.fr, autres: autres.map((x) => x.fr), aide });
      const traduire = () => qChoix(r, { enonce: `Comment dit-on « ${m.fr} » en anglais ?`, bonne: m.en, autres: autres.map((x) => x.en), aide });
      let partie;
      if (m.couleur && t < 0.4) {
        partie = qChoix(r, { enonce: "Quelle est cette couleur en anglais ?", dire: "What colour is it?", couleur: m.couleur, bonne: m.en, autres: autres.map((x) => x.en), aide });
      } else if (u < 0.35) {
        partie = ecouter();
      } else if (u < 0.7 || PAS_DE_DICTEE.has(m.en)) {
        partie = traduire();
      } else {
        partie = qSaisie({ type: "dictee", enonce: "Écoute et écris le mot en anglais.", dire: m.en, bonnes: ecritures(m.en), aide, solution: m.en });
      }
      return { cle, comp: `a-${g.id}`, matiere: "anglais", ...partie };
    },
  };
}

export const COMP_VOCAB: Competence[] = GROUPES.map(groupe);
