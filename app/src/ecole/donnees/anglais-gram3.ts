// La grammaire d'anglais de 5e : le prétérit (passé) et le comparatif.
import { type Competence } from "../moteur";
import { maj, parPatrons, pick, qChoix, qSaisie } from "./anglais-outils";

// ---------------------------------------------------------------- was / were
type SujetB = { s: string; m: string; be: "was" | "were"; fr: string; frp: boolean };
const SUJ_B: SujetB[] = [
  { s: "I", m: "I", be: "was", fr: "J'étais", frp: false }, { s: "You", m: "you", be: "were", fr: "Tu étais", frp: false }, { s: "He", m: "he", be: "was", fr: "Il était", frp: false },
  { s: "She", m: "she", be: "was", fr: "Elle était", frp: false }, { s: "We", m: "we", be: "were", fr: "Nous étions", frp: true }, { s: "They", m: "they", be: "were", fr: "Ils étaient", frp: true },
  { s: "Tom", m: "Tom", be: "was", fr: "Tom était", frp: false }, { s: "The players", m: "the players", be: "were", fr: "Les joueurs étaient", frp: true }, { s: "My friends", m: "my friends", be: "were", fr: "Mes amis étaient", frp: true },
];
const ATTR_B: [string, string, string][] = [["tired", "fatigué", "fatigués"], ["late", "en retard", "en retard"], ["happy", "content", "contents"], ["at the stadium", "au stade", "au stade"], ["at home", "à la maison", "à la maison"]];
const TEMPS_B: [string, string][] = [["yesterday", "hier"], ["last night", "hier soir"], ["last Saturday", "samedi dernier"], ["two days ago", "il y a deux jours"]];

const PRET_BE = parPatrons("a-preterit-etre", "Le passé du verbe être : was et were", 3, [
  (r) => {
    const x = pick(r, SUJ_B);
    const [a] = pick(r, ATTR_B);
    const [t] = pick(r, TEMPS_B);
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${a} ${t}.`, bonne: x.be, autres: ["was", "were", "is", "are"], aide: `Au passé, « am » et « is » deviennent « was », et « are » devient « were ». Ici : ${x.s} ${x.be}.` });
  },
  (r) => {
    const x = pick(r, SUJ_B);
    const [a] = pick(r, ATTR_B);
    const [t] = pick(r, TEMPS_B);
    const bonne = x.be === "was" ? "wasn't" : "weren't";
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${a} ${t}.`, sous: "Phrase négative", bonne, autres: ["wasn't", "weren't", "isn't", "aren't"], aide: `Pour dire non au passé, on écrit « wasn't » (was not) ou « weren't » (were not). Ici : ${x.s} ${bonne}.` });
  },
  (r) => {
    const x = pick(r, SUJ_B);
    const [a] = pick(r, ATTR_B);
    const [t] = pick(r, TEMPS_B);
    const bonne = maj(x.be);
    return qChoix(r, { enonce: `Complète la question : ___ ${x.m} ${a} ${t}?`, bonne, autres: ["Was", "Were", "Is", "Did"], aide: `Pour poser la question au passé avec « be », on met « was » ou « were » avant le sujet : ${bonne} ${x.m} ${a} ${t}?` });
  },
  (r) => {
    const x = pick(r, SUJ_B.filter((y) => ["I", "He", "We", "Tom"].includes(y.s)));
    const [a, fa, fap] = pick(r, ATTR_B);
    const [t, ft] = pick(r, TEMPS_B);
    const autre = x.be === "was" ? "were" : "was";
    const present = x.s === "I" ? "am" : x.be === "was" ? "is" : "are";
    const bonne = `${x.s} ${x.be} ${a} ${t}.`;
    return qChoix(r, { enonce: `Comment dit-on « ${x.fr} ${x.frp ? fap : fa} ${ft}. » en anglais ?`, bonne, autres: [`${x.s} ${autre} ${a} ${t}.`, `${x.s} ${present} ${a} ${t}.`, `${x.s} did ${a} ${t}.`], aide: `Pour parler du passé avec « être », on dit « was » (I, he, she, it) ou « were » (you, we, they) : ${bonne}` });
  },
]);

// ---------------------------------------------------------------- prétérit : verbes réguliers
type Reg = { b: string; p: string; s: string; g: string; reste: string; regle: string };
const REG: Reg[] = [
  { b: "play", p: "played", s: "plays", g: "playing", reste: "football", regle: "On ajoute -ed." },
  { b: "watch", p: "watched", s: "watches", g: "watching", reste: "the match", regle: "On ajoute -ed." },
  { b: "stop", p: "stopped", s: "stops", g: "stopping", reste: "the game", regle: "On double le p et on ajoute -ed." },
  { b: "study", p: "studied", s: "studies", g: "studying", reste: "English", regle: "Consonne + y : le y devient ied." },
  { b: "live", p: "lived", s: "lives", g: "living", reste: "in Lyon", regle: "Le verbe finit par e : on ajoute seulement -d." },
  { b: "want", p: "wanted", s: "wants", g: "wanting", reste: "a new ball", regle: "On ajoute -ed." },
  { b: "kick", p: "kicked", s: "kicks", g: "kicking", reste: "the ball", regle: "On ajoute -ed." },
  { b: "score", p: "scored", s: "scores", g: "scoring", reste: "two goals", regle: "Le verbe finit par e : on ajoute seulement -d." },
  { b: "walk", p: "walked", s: "walks", g: "walking", reste: "to school", regle: "On ajoute -ed." },
  { b: "help", p: "helped", s: "helps", g: "helping", reste: "the coach", regle: "On ajoute -ed." },
  { b: "visit", p: "visited", s: "visits", g: "visiting", reste: "the stadium", regle: "On ajoute -ed." },
  { b: "try", p: "tried", s: "tries", g: "trying", reste: "a new game", regle: "Consonne + y : le y devient ied." },
  { b: "dance", p: "danced", s: "dances", g: "dancing", reste: "at the party", regle: "Le verbe finit par e : on ajoute seulement -d." },
  { b: "cook", p: "cooked", s: "cooks", g: "cooking", reste: "dinner", regle: "On ajoute -ed." },
  { b: "open", p: "opened", s: "opens", g: "opening", reste: "the door", regle: "On ajoute -ed." },
  { b: "jump", p: "jumped", s: "jumps", g: "jumping", reste: "very high", regle: "On ajoute -ed." },
  { b: "plan", p: "planned", s: "plans", g: "planning", reste: "the trip", regle: "On double le n et on ajoute -ed." },
  { b: "carry", p: "carried", s: "carries", g: "carrying", reste: "the bag", regle: "Consonne + y : le y devient ied." },
];
const TEMPS_P: string[] = ["yesterday", "last Saturday", "two days ago", "last week"];
const SUJ_P: { s: string; m: string }[] = [{ s: "I", m: "I" }, { s: "You", m: "you" }, { s: "He", m: "he" }, { s: "She", m: "she" }, { s: "We", m: "we" }, { s: "They", m: "they" }, { s: "Tom", m: "Tom" }, { s: "Lina", m: "Lina" }];

const PRET_REG = parPatrons("a-preterit-reguliers", "Le passé des verbes réguliers (played, watched…)", 3, [
  (r) => {
    const v = pick(r, REG);
    return qSaisie({ enonce: `Écris **${v.b}** au passé (prétérit).`, sous: "Exemple : play devient played.", bonnes: [v.p], aide: `${v.b} → ${v.p}. ${v.regle}`, solution: v.p });
  },
  (r) => {
    const v = pick(r, REG);
    const x = pick(r, SUJ_P);
    const t = pick(r, TEMPS_P);
    const autres = [v.b, v.g, v.s];
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${v.reste} ${t}.`, bonne: v.p, autres, aide: `Avec « ${t} », on parle du passé. Les verbes réguliers prennent -ed : ${v.b} → ${v.p}. ${v.regle}` });
  },
  (r) => {
    const v = pick(r, REG);
    const x = pick(r, SUJ_P);
    const t = pick(r, TEMPS_P);
    const bonne = `${x.s} didn't ${v.b} ${v.reste} ${t}.`;
    return qChoix(r, { enonce: "Quelle phrase est correcte ?", bonne, autres: [`${x.s} didn't ${v.p} ${v.reste} ${t}.`, `${x.s} not ${v.p} ${v.reste} ${t}.`, `${x.s} don't ${v.b} ${v.reste} ${t}.`], aide: `Pour dire non au passé, on met « didn't » et le verbe reste à l'infinitif (sans -ed) : ${bonne}` });
  },
  (r) => {
    const v = pick(r, REG);
    const x = pick(r, SUJ_P.filter((y) => y.s !== "I"));
    const t = pick(r, TEMPS_P);
    return qChoix(r, { enonce: `Complète la question : ___ ${x.m} ${v.b} ${v.reste} ${t}?`, bonne: "Did", autres: ["Did", "Do", "Does", "Was"], aide: `Pour poser la question au passé, on commence par « did » et le verbe reste à l'infinitif : Did ${x.m} ${v.b} ${v.reste} ${t}?` });
  },
]);

// ---------------------------------------------------------------- prétérit : verbes irréguliers
type Irr = { b: string; p: string; faux: string[]; reste: string; fr: string };
const IRR: Irr[] = [
  { b: "go", p: "went", faux: ["goed", "gone", "go"], reste: "to the stadium", fr: "est allé au stade" },
  { b: "have", p: "had", faux: ["haved", "has", "have"], reste: "a cold", fr: "a eu un rhume" },
  { b: "see", p: "saw", faux: ["seed", "seen", "sees"], reste: "a good match", fr: "a vu un bon match" },
  { b: "eat", p: "ate", faux: ["eated", "eaten", "eats"], reste: "an apple", fr: "a mangé une pomme" },
  { b: "drink", p: "drank", faux: ["drinked", "drunk", "drinks"], reste: "some water", fr: "a bu de l'eau" },
  { b: "buy", p: "bought", faux: ["buyed", "buy", "buys"], reste: "a new ball", fr: "a acheté un nouveau ballon" },
  { b: "take", p: "took", faux: ["taked", "taken", "takes"], reste: "the ball", fr: "a pris le ballon" },
  { b: "give", p: "gave", faux: ["gived", "given", "gives"], reste: "a present", fr: "a donné un cadeau" },
  { b: "come", p: "came", faux: ["comed", "come", "comes"], reste: "to my house", fr: "est venu chez moi" },
  { b: "win", p: "won", faux: ["winned", "win", "wins"], reste: "the match", fr: "a gagné le match" },
  { b: "lose", p: "lost", faux: ["losed", "lose", "loses"], reste: "the match", fr: "a perdu le match" },
  { b: "run", p: "ran", faux: ["runned", "run", "runs"], reste: "to the bus", fr: "a couru vers le bus" },
  { b: "swim", p: "swam", faux: ["swimmed", "swum", "swims"], reste: "in the sea", fr: "a nagé dans la mer" },
  { b: "write", p: "wrote", faux: ["writed", "written", "writes"], reste: "a letter", fr: "a écrit une lettre" },
  { b: "get", p: "got", faux: ["getted", "get", "gets"], reste: "a yellow card", fr: "a reçu un carton jaune" },
  { b: "make", p: "made", faux: ["maked", "make", "makes"], reste: "a cake", fr: "a fait un gâteau" },
  { b: "say", p: "said", faux: ["sayed", "say", "says"], reste: "hello", fr: "a dit bonjour" },
  { b: "sit", p: "sat", faux: ["sitted", "sit", "sits"], reste: "on the sofa", fr: "s'est assis sur le canapé" },
];
const SUJ_I: { s: string; m: string }[] = [{ s: "I", m: "I" }, { s: "You", m: "you" }, { s: "He", m: "he" }, { s: "She", m: "she" }, { s: "We", m: "we" }, { s: "They", m: "they" }, { s: "Tom", m: "Tom" }, { s: "Lina", m: "Lina" }];

const PRET_IRR = parPatrons("a-preterit-irreguliers", "Le passé des verbes irréguliers (went, saw, won…)", 3, [
  (r) => {
    const v = pick(r, IRR);
    return qSaisie({ enonce: `Écris **${v.b}** au passé (prétérit).`, sous: "C'est un verbe irrégulier : il faut le connaître.", bonnes: [v.p], aide: `Le passé de « ${v.b} » est « ${v.p} ».`, solution: v.p });
  },
  (r) => {
    const v = pick(r, IRR);
    const x = pick(r, SUJ_I);
    const t = pick(r, TEMPS_P);
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${v.reste} ${t}.`, bonne: v.p, autres: v.faux, aide: `Avec « ${t} », on parle du passé. Le passé de « ${v.b} » est « ${v.p} » (verbe irrégulier).` });
  },
  (r) => {
    const v = pick(r, IRR);
    const bonne = `Yesterday he ${v.p} ${v.reste}.`;
    return qChoix(r, { enonce: `Comment dit-on « Hier, il ${v.fr}. » en anglais ?`, bonne, autres: v.faux.map((f) => `Yesterday he ${f} ${v.reste}.`), aide: `Le passé de « ${v.b} » est « ${v.p} » : ${bonne}` });
  },
  (r) => {
    const v = pick(r, IRR);
    return qChoix(r, { enonce: `De quel verbe **${v.p}** est-il le passé ?`, dire: v.p, bonne: v.b, autres: IRR.filter((x) => x.b !== v.b).map((x) => x.b), aide: `« ${v.p} » est le passé de « ${v.b} ».` });
  },
]);

// ---------------------------------------------------------------- le comparatif
type Adj = { a: string; c: string; sup: string; kind: "er" | "more" | "irr"; fr: string; en: string; trad: string; enFrame: string };
const ADJ: Adj[] = [
  { a: "fast", c: "faster", sup: "fastest", kind: "er", fr: "rapide", en: "Tom is ___ than Max.", trad: "Tom est plus rapide que Max.", enFrame: "Tom is X than Max." },
  { a: "tall", c: "taller", sup: "tallest", kind: "er", fr: "grand", en: "Lina is ___ than Mia.", trad: "Lina est plus grande que Mia.", enFrame: "Lina is X than Mia." },
  { a: "strong", c: "stronger", sup: "strongest", kind: "er", fr: "fort", en: "The goalkeeper is ___ than the striker.", trad: "Le gardien est plus fort que l'attaquant.", enFrame: "The goalkeeper is X than the striker." },
  { a: "old", c: "older", sup: "oldest", kind: "er", fr: "âgé", en: "My brother is ___ than me.", trad: "Mon frère est plus âgé que moi.", enFrame: "My brother is X than me." },
  { a: "young", c: "younger", sup: "youngest", kind: "er", fr: "jeune", en: "My sister is ___ than me.", trad: "Ma sœur est plus jeune que moi.", enFrame: "My sister is X than me." },
  { a: "big", c: "bigger", sup: "biggest", kind: "er", fr: "grand", en: "This stadium is ___ than that stadium.", trad: "Ce stade est plus grand que ce stade-là.", enFrame: "This stadium is X than that stadium." },
  { a: "small", c: "smaller", sup: "smallest", kind: "er", fr: "petit", en: "My room is ___ than your room.", trad: "Ma chambre est plus petite que ta chambre.", enFrame: "My room is X than your room." },
  { a: "hot", c: "hotter", sup: "hottest", kind: "er", fr: "chaud", en: "Today is ___ than yesterday.", trad: "Aujourd'hui, il fait plus chaud qu'hier.", enFrame: "Today is X than yesterday." },
  { a: "cheap", c: "cheaper", sup: "cheapest", kind: "er", fr: "bon marché", en: "This ball is ___ than that ball.", trad: "Ce ballon est moins cher que ce ballon-là.", enFrame: "This ball is X than that ball." },
  { a: "long", c: "longer", sup: "longest", kind: "er", fr: "long", en: "This road is ___ than that road.", trad: "Cette route est plus longue que cette route-là.", enFrame: "This road is X than that road." },
  { a: "happy", c: "happier", sup: "happiest", kind: "er", fr: "content", en: "Tom is ___ than Max today.", trad: "Tom est plus content que Max aujourd'hui.", enFrame: "Tom is X than Max today." },
  { a: "easy", c: "easier", sup: "easiest", kind: "er", fr: "facile", en: "This exercise is ___ than that exercise.", trad: "Cet exercice est plus facile que cet exercice-là.", enFrame: "This exercise is X than that exercise." },
  { a: "heavy", c: "heavier", sup: "heaviest", kind: "er", fr: "lourd", en: "This bag is ___ than that bag.", trad: "Ce sac est plus lourd que ce sac-là.", enFrame: "This bag is X than that bag." },
  { a: "expensive", c: "more expensive", sup: "most expensive", kind: "more", fr: "cher", en: "This ball is ___ than that ball.", trad: "Ce ballon est plus cher que ce ballon-là.", enFrame: "This ball is X than that ball." },
  { a: "difficult", c: "more difficult", sup: "most difficult", kind: "more", fr: "difficile", en: "This exercise is ___ than that exercise.", trad: "Cet exercice est plus difficile que cet exercice-là.", enFrame: "This exercise is X than that exercise." },
  { a: "beautiful", c: "more beautiful", sup: "most beautiful", kind: "more", fr: "beau", en: "This stadium is ___ than that stadium.", trad: "Ce stade est plus beau que ce stade-là.", enFrame: "This stadium is X than that stadium." },
  { a: "dangerous", c: "more dangerous", sup: "most dangerous", kind: "more", fr: "dangereux", en: "This street is ___ than that street.", trad: "Cette rue est plus dangereuse que cette rue-là.", enFrame: "This street is X than that street." },
  { a: "interesting", c: "more interesting", sup: "most interesting", kind: "more", fr: "intéressant", en: "This book is ___ than that book.", trad: "Ce livre est plus intéressant que ce livre-là.", enFrame: "This book is X than that book." },
  { a: "exciting", c: "more exciting", sup: "most exciting", kind: "more", fr: "passionnant", en: "This match is ___ than that match.", trad: "Ce match est plus passionnant que ce match-là.", enFrame: "This match is X than that match." },
  { a: "good", c: "better", sup: "best", kind: "irr", fr: "bon", en: "Tom is ___ than Max at tennis.", trad: "Tom est meilleur que Max au tennis.", enFrame: "Tom is X than Max at tennis." },
  { a: "bad", c: "worse", sup: "worst", kind: "irr", fr: "mauvais", en: "This game is ___ than that game.", trad: "Ce jeu est plus mauvais que ce jeu-là.", enFrame: "This game is X than that game." },
];
function mauvaisComp(x: Adj): string[] {
  if (x.kind === "er") return x.a.endsWith("y") ? [`${x.a}er`, x.sup, x.a] : [`more ${x.a}`, x.sup, x.a];
  if (x.kind === "more") return [`${x.a}er`, x.sup, x.a];
  return x.a === "good" ? ["gooder", "more good", "best"] : ["badder", "more bad", "worst"];
}
const REGLE_COMP = (x: Adj) =>
  x.kind === "er" ? "Avec un adjectif court, on ajoute -er (et on double ou change la dernière lettre si besoin) puis « than »." : x.kind === "more" ? "Avec un adjectif long, on met « more » devant, puis « than »." : "Cet adjectif est irrégulier : good → better, bad → worse.";

const COMPAR = parPatrons("a-comparatif", "Le comparatif : faster than, more difficult than", 3, [
  (r) => {
    const x = pick(r, ADJ);
    return qChoix(r, { enonce: `Complète : ${x.en}`, sous: `(${x.a} : ${x.fr})`, bonne: x.c, autres: mauvaisComp(x), aide: `${REGLE_COMP(x)} Ici : ${x.a} → ${x.c}.` });
  },
  (r) => {
    const x = pick(r, ADJ);
    return qSaisie({ enonce: `Écris le comparatif de **${x.a}**.`, sous: "Exemple : fast devient faster.", bonnes: [x.c], aide: `${x.a} → ${x.c}. ${REGLE_COMP(x)}`, solution: x.c });
  },
  (r) => {
    const x = pick(r, ADJ);
    const bonne = x.enFrame.replace("X", x.c);
    return qChoix(r, { enonce: `Comment dit-on « ${x.trad} » en anglais ?`, bonne, autres: mauvaisComp(x).map((w) => x.enFrame.replace("X", w)), aide: `${REGLE_COMP(x)} Donc : ${bonne}` });
  },
]);

export const COMP_GRAMMAIRE_3: Competence[] = [PRET_BE, PRET_REG, PRET_IRR, COMPAR];
