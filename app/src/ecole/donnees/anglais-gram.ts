// La grammaire d'anglais de 6e : être, avoir, pronoms, présent, can, there is, questions, prépositions, impératif.
import { type Competence } from "../moteur";
import { maj, parPatrons, pick, prendre, qChoix, qSaisie } from "./anglais-outils";

// ---------------------------------------------------------------- be : am, is, are
type SujetBe = { s: string; v: "am" | "is" | "are"; chose?: boolean };
const SUJETS_BE: SujetBe[] = [
  { s: "I", v: "am" }, { s: "You", v: "are" }, { s: "He", v: "is" }, { s: "She", v: "is" }, { s: "It", v: "is", chose: true },
  { s: "We", v: "are" }, { s: "They", v: "are" }, { s: "Tom", v: "is" }, { s: "Lina", v: "is" }, { s: "The coach", v: "is" },
  { s: "The ball", v: "is", chose: true }, { s: "The players", v: "are" }, { s: "The fans", v: "are" }, { s: "Tom and Max", v: "are" }, { s: "My friends and I", v: "are" },
];
const ATTR_PERS = ["happy", "ready", "tired", "late", "in the stadium", "at school", "at home"];
const ATTR_CHOSE = ["in the goal", "new", "red", "on the table"];
const ADJ_NEG = ["tired", "happy", "ready", "late", "angry"];

const COURT: [string, string | string[]][] = [
  ["I am", "I'm"], ["you are", "you're"], ["he is", "he's"], ["she is", "she's"], ["it is", "it's"], ["we are", "we're"], ["they are", "they're"],
  ["I am not", "I'm not"], ["he is not", ["he isn't", "he's not"]], ["she is not", ["she isn't", "she's not"]], ["it is not", ["it isn't", "it's not"]],
  ["we are not", ["we aren't", "we're not"]], ["you are not", ["you aren't", "you're not"]], ["they are not", ["they aren't", "they're not"]],
];

const BE = parPatrons("a-etre", "Le verbe être : am, is, are", 2, [
  (r) => {
    const x = pick(r, SUJETS_BE);
    const attr = pick(r, x.chose ? ATTR_CHOSE : ATTR_PERS);
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${attr}.`, bonne: x.v, autres: ["am", "is", "are", "be"], aide: `Le verbe « be » : I am, you are, he/she/it is, we are, they are. Ici : ${x.s} ${x.v}.` });
  },
  (r) => {
    const [long, courte] = pick(r, COURT);
    const bonnes = Array.isArray(courte) ? courte : [courte];
    return qSaisie({ enonce: `Écris la forme courte de **${long}**.`, sous: "Exemple : I am devient I'm.", bonnes, aide: `On remplace la lettre qui manque par une apostrophe : ${long} devient ${bonnes[0]}.`, solution: bonnes[0] });
  },
  (r) => {
    const x = pick(r, SUJETS_BE.filter((y) => !y.chose && y.s.split(" ").length === 1));
    const adj = pick(r, ADJ_NEG);
    const neg = x.s === "I" ? "I'm not" : `${x.s} ${x.v === "is" ? "isn't" : "aren't"}`;
    const bonne = `${neg} ${adj}.`;
    const faux = x.v === "is" ? "doesn't" : "don't";
    return qChoix(r, { enonce: "Quelle phrase est correcte ?", bonne, autres: [`${x.s} not ${x.v} ${adj}.`, `${x.s} ${faux} ${adj}.`, `${x.s} ${x.v} no ${adj}.`], aide: `Pour dire non avec « be », on met « not » après le verbe : ${bonne.replace(".", "")}. Pas de « do » ni de « don't » avec « be ».` });
  },
  (r) => {
    const Q: [string, string][] = [["I", "Am"], ["you", "Are"], ["he", "Is"], ["she", "Is"], ["it", "Is"], ["we", "Are"], ["they", "Are"], ["the referee", "Is"], ["the players", "Are"], ["your friends", "Are"], ["the coach", "Is"]];
    const [s, v] = pick(r, Q);
    const attr = pick(r, ["happy", "ready", "late", "at the stadium"]);
    return qChoix(r, { enonce: `Complète la question : ___ ${s} ${attr}?`, bonne: v, autres: ["Am", "Is", "Are", "Do"], aide: `Pour poser la question avec « be », on met le verbe avant le sujet : ${v} ${s} ${attr}? On n'utilise pas « do ».` });
  },
]);

// ---------------------------------------------------------------- have got
type SujetHave = { s: string; m: string; v: "have" | "has"; fr: string; neg: string };
const SUJETS_HAVE: SujetHave[] = [
  { s: "I", m: "I", v: "have", fr: "J'ai", neg: "haven't" }, { s: "You", m: "you", v: "have", fr: "Tu as", neg: "haven't" },
  { s: "He", m: "he", v: "has", fr: "Il a", neg: "hasn't" }, { s: "She", m: "she", v: "has", fr: "Elle a", neg: "hasn't" },
  { s: "We", m: "we", v: "have", fr: "Nous avons", neg: "haven't" }, { s: "They", m: "they", v: "have", fr: "Ils ont", neg: "haven't" },
  { s: "Tom", m: "Tom", v: "has", fr: "Tom a", neg: "hasn't" }, { s: "The team", m: "the team", v: "has", fr: "L'équipe a", neg: "hasn't" },
  { s: "My brother", m: "my brother", v: "has", fr: "Mon frère a", neg: "hasn't" }, { s: "Lina and Mia", m: "Lina and Mia", v: "have", fr: "Lina et Mia ont", neg: "haven't" },
];
const OBJETS_HAVE: [string, string][] = [
  ["a new ball", "un nouveau ballon"], ["two brothers", "deux frères"], ["a red bike", "un vélo rouge"], ["a dog", "un chien"],
  ["a ticket for the match", "un billet pour le match"], ["three cats", "trois chats"], ["a big family", "une grande famille"],
];

const HAVE = parPatrons("a-avoir", "Le verbe avoir : have got, has got", 2, [
  (r) => {
    const x = pick(r, SUJETS_HAVE);
    const [o] = pick(r, OBJETS_HAVE);
    return qChoix(r, { enonce: `Complète : ${x.s} ___ got ${o}.`, bonne: x.v, autres: ["have", "has", "is", "are"], aide: `« have got » veut dire « avoir ». On dit « has got » avec he, she, it et un seul sujet, et « have got » avec I, you, we, they.` });
  },
  (r) => {
    const x = pick(r, SUJETS_HAVE);
    const [o] = pick(r, OBJETS_HAVE);
    return qChoix(r, { enonce: `Complète : ${x.s} ___ got ${o}.`, sous: "Phrase négative", bonne: x.neg, autres: ["haven't", "hasn't", "doesn't", "don't"], aide: `Pour dire « ne pas avoir », on écrit « haven't got » ou « hasn't got » (jamais « don't got »).` });
  },
  (r) => {
    const x = pick(r, SUJETS_HAVE);
    const [o] = pick(r, OBJETS_HAVE);
    const v = maj(x.v);
    return qChoix(r, { enonce: `Complète la question : ___ ${x.m} got ${o}?`, bonne: v, autres: ["Have", "Has", "Do", "Does"], aide: `Pour poser la question, on met « have » ou « has » avant le sujet : ${v} ${x.m} got ${o}?` });
  },
  (r) => {
    const x = pick(r, SUJETS_HAVE);
    const [o, fo] = pick(r, OBJETS_HAVE);
    const autreV = x.v === "has" ? "have" : "has";
    const etre = x.s === "I" ? "am" : x.v === "has" ? "is" : "are";
    const bonne = `${x.s} ${x.v} got ${o}.`;
    return qChoix(r, { enonce: `Comment dit-on « ${x.fr} ${fo}. » en anglais ?`, bonne, autres: [`${x.s} ${autreV} got ${o}.`, `${x.s} ${etre} got ${o}.`, `${x.s} ${x.v} ${o} got.`], aide: `On traduit « avoir » par « have got » ou « has got » : ${bonne}` });
  },
]);

// ---------------------------------------------------------------- pronoms et possessifs
const PRONOMS: [string, string, string][] = [
  ["Tom is a striker. ___ is fast.", "He", "un garçon, un seul"], ["Lina is my sister. ___ is eleven.", "She", "une fille, une seule"],
  ["The ball is new. ___ is red.", "It", "une chose, un seul"], ["Tom and Max are friends. ___ are in my class.", "They", "plusieurs personnes"],
  ["Lina and I play tennis. ___ play on Saturdays.", "We", "toi et moi, nous"], ["Mia and Zoe are sisters. ___ live in Nice.", "They", "plusieurs personnes"],
  ["My dog is big. ___ is brown.", "It", "un animal ou une chose, un seul"], ["Max is my cousin. ___ is a defender.", "He", "un garçon, un seul"],
  ["My mum is a coach. ___ is very kind.", "She", "une femme, une seule"], ["The stadium is old. ___ is in the town centre.", "It", "une chose, un seul"],
];
const CAS_POSS: [string, string][] = [["I have a", "My"], ["You have a", "Your"], ["We have a", "Our"], ["They have a", "Their"], ["Tom has a", "His"], ["Lina has a", "Her"]];
const OBJ_POSS = ["ball", "bag", "dog", "bike", "cat", "house"];
const COULEURS = ["red", "blue", "white", "new", "big", "small"];
const SENS_POSS: [string, string][] = [
  ["my", "mon, ma, mes"], ["your", "ton, ta, tes ou votre, vos"], ["our", "notre, nos"], ["their", "leur, leurs"],
  ["his", "son, sa, ses (à lui)"], ["her", "son, sa, ses (à elle)"],
];

const PRON = parPatrons("a-pronoms", "Les pronoms et les mots comme my, your, his, her", 2, [
  (r) => {
    const [phrase, bonne, indice] = pick(r, PRONOMS);
    return qChoix(r, { enonce: `Complète : ${phrase}`, bonne, autres: ["He", "She", "It", "They", "We", "You"], aide: `On remplace le sujet par un pronom. Ici, c'est ${indice} : « ${bonne} ».` });
  },
  (r) => {
    const [debut, bonne] = pick(r, CAS_POSS);
    const o = pick(r, OBJ_POSS);
    const c = pick(r, COULEURS);
    const phrase = `${debut} ${o}. ___ ${o} is ${c}.`;
    return qChoix(r, { enonce: `Complète : ${phrase}`, bonne, autres: ["My", "Your", "His", "Her", "Our", "Their"], aide: `Le mot qui va avant le nom dépend de celui qui possède : I → my, you → your, he → his, she → her, we → our, they → their. Ici : « ${bonne} ».` });
  },
  (r) => {
    const [mot, fr] = pick(r, SENS_POSS);
    return qChoix(r, { enonce: `Que veut dire **${mot}** dans « ${mot} ball » ?`, bonne: fr, autres: SENS_POSS.map((x) => x[1]), aide: `« ${mot} » veut dire « ${fr} ». Il se place devant le nom.` });
  },
  (r) => {
    const [mot, fr] = pick(r, [["I", "je"], ["you", "tu ou vous"], ["he", "il (un garçon)"], ["she", "elle (une fille)"], ["we", "nous"], ["they", "ils ou elles"]] as [string, string][]);
    return qChoix(r, { enonce: `Que veut dire **${mot}** ?`, dire: mot, bonne: fr, autres: ["je", "tu ou vous", "il (un garçon)", "elle (une fille)", "nous", "ils ou elles"], aide: `« ${mot} » veut dire « ${fr} ».` });
  },
]);

// ---------------------------------------------------------------- le génitif 's
const PERSONNES = ["Tom", "Lina", "Max", "Mia", "Sam", "Zoe"];
const POSSEDES: [string, string][] = [["ball", "le ballon"], ["boots", "les chaussures"], ["bag", "le sac"], ["bike", "le vélo"], ["shirt", "le maillot"], ["dog", "le chien"]];
const GEN = parPatrons("a-genitif", "Le 's pour dire « de » (Tom's ball)", 2, [
  (r) => {
    const n = pick(r, PERSONNES);
    const [o, fo] = pick(r, POSSEDES);
    const bonne = `${n}'s ${o}`;
    return qChoix(r, { enonce: `Comment dit-on « ${fo} de ${n} » en anglais ?`, bonne, autres: [`${n}s ${o}`, `${o} ${n}'s`, `${n} ${o}`], aide: `Pour dire qu'une chose appartient à quelqu'un, on écrit le nom de la personne, puis 's, puis la chose : ${bonne}.` });
  },
  (r) => {
    const n = pick(r, PERSONNES);
    const [o] = pick(r, POSSEDES);
    return qChoix(r, { enonce: `Complète : This is ___ ${o}.`, bonne: `${n}'s`, autres: [`${n}s`, n, `${n} is`], aide: `On ajoute 's au nom de la personne : « ${n}'s ${o} » veut dire « ${POSSEDES.find((p) => p[0] === o)![1]} de ${n} ».` });
  },
  (r) => {
    const n = pick(r, PERSONNES);
    const E = "est (le verbe être)";
    const A = "a (le verbe avoir)";
    const P = "appartenance (de quelqu'un)";
    const cas: [string, string][] = [[`${n}'s happy.`, E], [`${n}'s ball is red.`, P], [`${n}'s got a bike.`, A], [`${n}'s tired.`, E], [`${n}'s bag is new.`, P], [`${n}'s got a dog.`, A]];
    const [phrase, bonne] = pick(r, cas);
    const autres = [E, A, P, "marque du pluriel"];
    return qChoix(r, { enonce: `Que veut dire 's dans « ${phrase} » ?`, bonne, autres, aide: `'s peut vouloir dire « is » (est), « has » (a) ou marquer l'appartenance (de quelqu'un). Ici : ${bonne}.` });
  },
]);

// ---------------------------------------------------------------- les pluriels
const IRREG: { s: string; p: string; fr: string; faux: string[]; phrase: string }[] = [
  { s: "child", p: "children", fr: "l'enfant", faux: ["childs", "childrens", "childes"], phrase: "There are five ___ in my class." },
  { s: "man", p: "men", fr: "l'homme", faux: ["mans", "mens", "manes"], phrase: "Two ___ are in the stadium." },
  { s: "woman", p: "women", fr: "la femme", faux: ["womans", "womens", "womanes"], phrase: "Three ___ are on the pitch." },
  { s: "foot", p: "feet", fr: "le pied", faux: ["foots", "feets", "footes"], phrase: "I have two ___." },
  { s: "tooth", p: "teeth", fr: "la dent", faux: ["tooths", "teeths", "toothes"], phrase: "Look at my white ___!" },
  { s: "mouse", p: "mice", fr: "la souris", faux: ["mouses", "mices", "meese"], phrase: "Two ___ are under the table." },
  { s: "sheep", p: "sheep", fr: "le mouton", faux: ["sheeps", "sheepes", "sheepen"], phrase: "Look at the five ___ in the field!" },
];
const REGUL: { s: string; p: string; faux: string[] }[] = [
  { s: "box", p: "boxes", faux: ["boxs", "boxies", "boxses"] }, { s: "match", p: "matches", faux: ["matchs", "matchies", "matchses"] },
  { s: "watch", p: "watches", faux: ["watchs", "watchies", "watchses"] }, { s: "baby", p: "babies", faux: ["babys", "babyes", "babyies"] },
  { s: "city", p: "cities", faux: ["citys", "cityes", "cityies"] }, { s: "party", p: "parties", faux: ["partys", "partyes", "partyies"] },
  { s: "story", p: "stories", faux: ["storys", "storyes", "storyies"] }, { s: "day", p: "days", faux: ["dayes", "daies", "dayies"] },
  { s: "boy", p: "boys", faux: ["boies", "boyes", "boyies"] }, { s: "wish", p: "wishes", faux: ["wishs", "wishies", "wishses"] },
  { s: "church", p: "churches", faux: ["churchs", "churchies", "churchses"] }, { s: "sandwich", p: "sandwiches", faux: ["sandwichs", "sandwichies", "sandwichses"] },
];
const PLUR = parPatrons("a-pluriels", "Les pluriels (children, men, feet, boxes…)", 2, [
  (r) => {
    const x = pick(r, IRREG);
    return qChoix(r, { enonce: `Quel est le pluriel de **${x.s}** ?`, sous: `(${x.fr})`, bonne: x.p, autres: x.faux, aide: `Le pluriel de « ${x.s} » est « ${x.p} ». C'est un pluriel irrégulier : on ne met pas simplement un s.` });
  },
  (r) => {
    const x = pick(r, IRREG);
    return qSaisie({ enonce: `Écris le pluriel de **${x.s}**.`, sous: `(${x.fr})`, bonnes: [x.p], aide: `Le pluriel de « ${x.s} » est « ${x.p} ». C'est un pluriel irrégulier.`, solution: x.p });
  },
  (r) => {
    const x = pick(r, REGUL);
    const regle = x.p.endsWith("ies") ? "Après une consonne + y, le y devient ies." : x.p.endsWith("es") ? "Après s, ch, sh, x, on ajoute es." : "Après une voyelle + y, on ajoute simplement s.";
    return qChoix(r, { enonce: `Quel est le pluriel de **${x.s}** ?`, bonne: x.p, autres: x.faux, aide: `${regle} Donc : ${x.s} → ${x.p}.` });
  },
  (r) => {
    const x = pick(r, IRREG);
    return qChoix(r, { enonce: `Complète : ${x.phrase}`, sous: `(${x.s} : ${x.fr})`, bonne: x.p, autres: x.faux, aide: `Il y en a plusieurs, donc on met le pluriel : « ${x.p} ».` });
  },
]);

// ---------------------------------------------------------------- a ou an
const AVEC_A = ["ball", "goal", "team", "player", "match", "pen", "dog", "school", "red card", "new ball", "big stadium", "good player", "yellow card", "house", "great goal", "young coach", "useful tip"];
const AVEC_AN = ["apple", "egg", "orange", "elephant", "umbrella", "old stadium", "easy goal", "away match", "important match", "excellent save", "orange ball", "ice cream", "old ball", "interesting book", "empty bag"];
const ARTICLES = parPatrons("a-un-une", "A ou an : un, une", 2, [
  (r) => {
    const an = r() < 0.5;
    const nom = pick(r, an ? AVEC_AN : AVEC_A);
    const bonne = an ? "an" : "a";
    return qChoix(r, { enonce: `Complète : This is ___ ${nom}.`, bonne, autres: ["a", "an"], nb: 2, aide: `On met « an » devant un son voyelle (a, e, i, o, u) et « a » devant un son consonne. « ${nom} » commence par un son ${an ? "voyelle" : "consonne"} : ${bonne} ${nom}.` });
  },
  (r) => {
    const an = r() < 0.5;
    const nom = pick(r, an ? AVEC_AN : AVEC_A);
    const bonne = `${an ? "an" : "a"} ${nom}`;
    const faux = `${an ? "a" : "an"} ${nom}`;
    return qChoix(r, { enonce: "Quelle écriture est correcte ?", bonne, autres: [faux], nb: 2, aide: `« an » devant un son voyelle, « a » devant un son consonne : ${bonne}.` });
  },
]);

// ---------------------------------------------------------------- présent simple
type Verbe = { b: string; s: string; g: string; w: string; reste: string; fr: string; frs: string };
const VERBES: Verbe[] = [
  { b: "play", s: "plays", g: "playing", w: "playes", reste: "football", fr: "joue au football", frs: "joue" },
  { b: "watch", s: "watches", g: "watching", w: "watchs", reste: "TV", fr: "regarde la télé", frs: "regarde" },
  { b: "go", s: "goes", g: "going", w: "gos", reste: "to school", fr: "va à l'école", frs: "va" },
  { b: "study", s: "studies", g: "studying", w: "studys", reste: "English", fr: "étudie l'anglais", frs: "étudie" },
  { b: "eat", s: "eats", g: "eating", w: "eates", reste: "an apple", fr: "mange une pomme", frs: "mange" },
  { b: "run", s: "runs", g: "running", w: "runes", reste: "in the park", fr: "court dans le parc", frs: "court" },
  { b: "kick", s: "kicks", g: "kicking", w: "kickes", reste: "the ball", fr: "tape dans le ballon", frs: "tape" },
  { b: "finish", s: "finishes", g: "finishing", w: "finishs", reste: "at four", fr: "finit à quatre heures", frs: "finit" },
  { b: "catch", s: "catches", g: "catching", w: "catchs", reste: "the ball", fr: "attrape le ballon", frs: "attrape" },
  { b: "wash", s: "washes", g: "washing", w: "washs", reste: "the car", fr: "lave la voiture", frs: "lave" },
];
const TEMPS: [string, string][] = [["every day", "tous les jours"], ["every Saturday", "tous les samedis"], ["on Sundays", "le dimanche"], ["every evening", "tous les soirs"], ["at the weekend", "le week-end"]];
const tempsDe = (r: () => number, v: Verbe) => (v.b === "go" || v.b === "finish" ? TEMPS[0] : pick(r, TEMPS));
const TROISIEME: string[] = ["He", "She", "Tom", "Lina", "My brother", "The coach", "Our team"];
const AUTRES_SUJ: string[] = ["I", "You", "We", "They", "My friends", "The players"];
const regleS = (v: Verbe) => (v.s.endsWith("ies") ? "Consonne + y devient ies." : v.s.endsWith("es") ? "Après s, ch, sh, x, o, on ajoute es." : "On ajoute s.");

const PRESENT = parPatrons("a-present-simple", "Le présent simple : he plays, I play", 2, [
  (r) => {
    const v = pick(r, VERBES);
    const [t] = tempsDe(r, v);
    const tr = r() < 0.65;
    const sujet = pick(r, tr ? TROISIEME : AUTRES_SUJ);
    const bonne = tr ? v.s : v.b;
    const autres = tr ? [v.b, v.g, v.w] : [v.s, v.g, v.w];
    return qChoix(r, { enonce: `Complète : ${sujet} ___ ${v.reste} ${t}.`, bonne, autres, aide: tr ? `Au présent simple, avec he, she, it ou un seul sujet, le verbe prend un -s : ${v.b} → ${v.s}. ${regleS(v)}` : `Avec I, you, we, they ou plusieurs sujets, le verbe reste comme il est : « ${v.b} », sans -s.` });
  },
  (r) => {
    const v = pick(r, VERBES);
    return qSaisie({ enonce: `Écris le verbe **${v.b}** avec « he » : he ___ ${v.reste}.`, sous: "Au présent simple, avec he, she, it.", bonnes: [v.s], aide: `${v.b} → ${v.s}. ${regleS(v)}`, solution: v.s });
  },
  (r) => {
    const v = pick(r, VERBES);
    const [t, ft] = tempsDe(r, v);
    const f = r() < 0.5;
    const S = f ? "He" : "She";
    const fS = f ? "Il" : "Elle";
    const bonne = `${S} ${v.s} ${v.reste} ${t}.`;
    return qChoix(r, { enonce: `Comment dit-on « ${fS} ${v.fr} ${ft}. » en anglais ?`, bonne, autres: [`${S} ${v.b} ${v.reste} ${t}.`, `${S} is ${v.b} ${v.reste} ${t}.`, `${S} ${v.g} ${v.reste} ${t}.`], aide: `Pour une habitude, on utilise le présent simple, et avec ${S.toLowerCase()} le verbe prend un -s : ${bonne}` });
  },
]);

// ---------------------------------------------------------------- présent simple : négation et questions
const VP: [string, string][] = [["like football", "likes football"], ["play tennis", "plays tennis"], ["speak English", "speaks English"], ["live in Lyon", "lives in Lyon"], ["watch TV", "watches TV"], ["eat fish", "eats fish"], ["wash the car", "washes the car"]];
const SUJ_MIN3 = ["he", "she", "Tom", "Lina", "my brother", "the coach"];
const SUJ_MIN_AUTRES = ["I", "you", "we", "they", "my friends", "the players"];
const SUJ_MAJ3 = ["He", "She", "Tom", "Lina", "My brother", "The coach"];
const SUJ_MAJ_AUTRES = ["I", "You", "We", "They", "My friends", "The players"];

const NEGQ = parPatrons("a-present-negation", "Le présent simple : do, does, don't, doesn't", 2, [
  (r) => {
    const tr = r() < 0.5;
    const s = pick(r, tr ? SUJ_MAJ3 : SUJ_MAJ_AUTRES);
    const [b] = pick(r, VP);
    const bonne = tr ? "doesn't" : "don't";
    return qChoix(r, { enonce: `Complète : ${s} ___ ${b}.`, bonne, autres: ["don't", "doesn't", "isn't", "aren't"], aide: `Pour dire non au présent simple, on met « don't » (I, you, we, they) ou « doesn't » (he, she, it) devant le verbe. Ici : ${s} ${bonne} ${b}.` });
  },
  (r) => {
    const tr = r() < 0.5;
    const s = pick(r, tr ? SUJ_MIN3 : SUJ_MIN_AUTRES);
    const [b] = pick(r, VP);
    const bonne = tr ? "Does" : "Do";
    return qChoix(r, { enonce: `Complète la question : ___ ${s} ${b}?`, bonne, autres: ["Do", "Does", "Is", "Are"], aide: `Pour poser une question au présent simple, on commence par « do » (I, you, we, they) ou « does » (he, she, it). Ici : ${bonne} ${s} ${b}?` });
  },
  (r) => {
    const tr = r() < 0.6;
    const s = pick(r, tr ? SUJ_MIN3 : SUJ_MIN_AUTRES);
    const [b, t3] = pick(r, VP);
    const bonne = `${tr ? "Does" : "Do"} ${s} ${b}?`;
    const faux = tr ? [`Does ${s} ${t3}?`, `Do ${s} ${b}?`, `Is ${s} ${b}?`] : [`Does ${s} ${b}?`, `Do ${s} ${t3}?`, `Are ${s} ${b}?`];
    return qChoix(r, { enonce: "Quelle question est correcte ?", bonne, autres: faux, aide: `Après « do » ou « does », le verbe reste à l'infinitif, sans -s : ${bonne}` });
  },
  (r) => {
    const tr = r() < 0.6;
    const s = pick(r, tr ? SUJ_MAJ3 : SUJ_MAJ_AUTRES);
    const [b, t3] = pick(r, VP);
    const neg = tr ? "doesn't" : "don't";
    const bonne = `${s} ${neg} ${b}.`;
    const faux = tr ? [`${s} don't ${b}.`, `${s} doesn't ${t3}.`, `${s} not ${b}.`] : [`${s} doesn't ${b}.`, `${s} don't ${t3}.`, `${s} not ${b}.`];
    return qChoix(r, { enonce: "Quelle phrase est correcte ?", bonne, autres: faux, aide: `Après « ${neg} », le verbe reste à l'infinitif, sans -s : ${bonne}` });
  },
  (r) => {
    const cas: [string, string, string][] = [
      ["Does Tom play tennis? Yes, he ___.", "does", "oui"], ["Do you like pizza? Yes, I ___.", "do", "oui"], ["Does she speak English? No, she ___.", "doesn't", "non"],
      ["Do they play football? No, they ___.", "don't", "non"], ["Does your brother like fish? Yes, he ___.", "does", "oui"], ["Do you live in Lyon? No, I ___.", "don't", "non"],
    ];
    const [phrase, bonne] = pick(r, cas);
    return qChoix(r, { enonce: `Complète la réponse : ${phrase}`, bonne, autres: ["do", "does", "don't", "doesn't", "is", "isn't"], aide: `Dans la réponse courte, on reprend « do », « does », « don't » ou « doesn't » de la question. Ici : « ${bonne} ».` });
  },
]);

// ---------------------------------------------------------------- présent en be + -ing
type Cont = { b: string; s: string; g: string; reste: string; fr: string };
const CONT: Cont[] = [
  { b: "kick", s: "kicks", g: "kicking", reste: "the ball", fr: "donner un coup de pied dans le ballon" }, { b: "run", s: "runs", g: "running", reste: "in the park", fr: "courir dans le parc" },
  { b: "eat", s: "eats", g: "eating", reste: "a sandwich", fr: "manger un sandwich" }, { b: "watch", s: "watches", g: "watching", reste: "the match", fr: "regarder le match" },
  { b: "play", s: "plays", g: "playing", reste: "tennis", fr: "jouer au tennis" }, { b: "read", s: "reads", g: "reading", reste: "a book", fr: "lire un livre" },
  { b: "swim", s: "swims", g: "swimming", reste: "in the pool", fr: "nager dans la piscine" },
];
type SujC = { s: string; be: "am" | "is" | "are"; sg: boolean };
const SUJ_C: SujC[] = [
  { s: "I", be: "am", sg: false }, { s: "You", be: "are", sg: false }, { s: "He", be: "is", sg: true }, { s: "She", be: "is", sg: true }, { s: "We", be: "are", sg: false },
  { s: "They", be: "are", sg: false }, { s: "Tom", be: "is", sg: true }, { s: "The players", be: "are", sg: false }, { s: "My friends", be: "are", sg: false }, { s: "The coach", be: "is", sg: true },
];
const SUJ_FR: Record<string, string> = { I: "Je suis", You: "Tu es", He: "Il est", She: "Elle est", We: "Nous sommes", They: "Ils sont", Tom: "Tom est", "The players": "Les joueurs sont", "My friends": "Mes amis sont", "The coach": "L'entraîneur est" };
const GER: [string, string, string][] = [
  ["run", "running", "On double le n et on ajoute -ing."], ["swim", "swimming", "On double le m et on ajoute -ing."], ["make", "making", "On enlève le e et on ajoute -ing."],
  ["write", "writing", "On enlève le e et on ajoute -ing."], ["play", "playing", "On ajoute simplement -ing."], ["sit", "sitting", "On double le t et on ajoute -ing."],
  ["dance", "dancing", "On enlève le e et on ajoute -ing."], ["kick", "kicking", "On ajoute simplement -ing."], ["shoot", "shooting", "On ajoute simplement -ing."],
  ["win", "winning", "On double le n et on ajoute -ing."], ["stop", "stopping", "On double le p et on ajoute -ing."], ["come", "coming", "On enlève le e et on ajoute -ing."],
  ["have", "having", "On enlève le e et on ajoute -ing."], ["get", "getting", "On double le t et on ajoute -ing."], ["eat", "eating", "On ajoute simplement -ing."],
];

const CONTINU = parPatrons("a-present-continu", "Le présent en train de : be + -ing", 2, [
  (r) => {
    const x = pick(r, SUJ_C);
    const v = pick(r, CONT);
    const bonne = `${x.be} ${v.g} ${v.reste}`;
    const autreBe = x.be === "is" ? "are" : "is";
    const autres = [`${v.g} ${v.reste}`, `${x.be} ${v.b} ${v.reste}`, `${autreBe} ${v.g} ${v.reste}`, `${x.be} ${v.s} ${v.reste}`];
    return qChoix(r, { enonce: `Complète : Look! ${x.s} ___.`, bonne, autres, aide: `Pour dire ce qui se passe en ce moment, on utilise « be » + le verbe en -ing : ${x.s} ${bonne}.` });
  },
  (r) => {
    const [b, g, regle] = pick(r, GER);
    return qSaisie({ enonce: `Écris le verbe **${b}** avec -ing.`, sous: `Exemple : play devient playing.`, bonnes: [g], aide: `${b} → ${g}. ${regle}`, solution: g });
  },
  (r) => {
    const x = pick(r, SUJ_C);
    const v = pick(r, CONT);
    const bonne = `${x.s} ${x.be} ${v.g} ${v.reste}.`;
    const autres = [`${x.s} ${x.sg ? v.s : v.b} ${v.reste}.`, `${x.s} ${v.g} ${v.reste}.`, `${x.s} ${x.be} ${v.b} ${v.reste}.`];
    return qChoix(r, { enonce: `Comment dit-on « ${SUJ_FR[x.s]} en train de ${v.fr}. » en anglais ?`, bonne, autres, aide: `« En train de » se traduit par « be » + verbe en -ing : ${bonne}` });
  },
  (r) => {
    const x = pick(r, SUJ_C.filter((y) => y.be !== "am"));
    const v = pick(r, CONT);
    const be = x.be === "is" ? "Is" : "Are";
    const minuscule = x.s === "Tom" ? "Tom" : x.s.toLowerCase();
    return qChoix(r, { enonce: `Complète la question : ___ ${minuscule} ${v.g} ${v.reste}?`, bonne: be, autres: ["Am", "Is", "Are", "Do", "Does"], aide: `Pour poser la question, on met « be » avant le sujet : ${be} ${minuscule} ${v.g} ${v.reste}?` });
  },
  (r) => {
    const x = pick(r, SUJ_C);
    const v = pick(r, CONT);
    const bonne = x.be === "am" ? "am not" : x.be === "is" ? "isn't" : "aren't";
    return qChoix(r, { enonce: `Complète : ${x.s} ___ ${v.g} ${v.reste} now.`, bonne, autres: ["am not", "isn't", "aren't", "don't", "doesn't"], aide: `Pour dire non, on met « not » après « be » : am not, isn't, aren't. Ici : ${x.s} ${bonne} ${v.g}.` });
  },
]);

// ---------------------------------------------------------------- can / can't
type Hab = { b: string; s: string; g: string; reste: string; fr: string };
const HAB: Hab[] = [
  { b: "swim", s: "swims", g: "swimming", reste: "", fr: "nager" }, { b: "jump", s: "jumps", g: "jumping", reste: "high", fr: "sauter haut" },
  { b: "run", s: "runs", g: "running", reste: "fast", fr: "courir vite" }, { b: "kick", s: "kicks", g: "kicking", reste: "the ball", fr: "taper dans le ballon" },
  { b: "speak", s: "speaks", g: "speaking", reste: "English", fr: "parler anglais" }, { b: "ride", s: "rides", g: "riding", reste: "a bike", fr: "faire du vélo" },
  { b: "dance", s: "dances", g: "dancing", reste: "", fr: "danser" }, { b: "sing", s: "sings", g: "singing", reste: "", fr: "chanter" },
];
const phr = (b: string, reste: string) => (reste ? `${b} ${reste}` : b);
const SUJ_CAN = ["I", "You", "He", "She", "We", "They", "Tom", "Lina", "My brother", "The goalkeeper"];

const CAN = parPatrons("a-can", "Can et can't : savoir, pouvoir", 2, [
  (r) => {
    const s = pick(r, SUJ_CAN);
    const h = pick(r, HAB);
    return qChoix(r, { enonce: `Complète : ${s} can ___ ${h.reste}.`.replace(/ \.$/, "."), bonne: h.b, autres: [h.s, h.g, `to ${h.b}`], aide: `Après « can », le verbe reste à l'infinitif, sans -s, sans -ing et sans « to » : ${s} can ${phr(h.b, h.reste)}.` });
  },
  (r) => {
    const s = pick(r, SUJ_CAN);
    const h = pick(r, HAB);
    const bonne = `${s} can't ${phr(h.b, h.reste)}.`;
    return qChoix(r, { enonce: "Quelle phrase est correcte ?", bonne, autres: [`${s} doesn't can ${phr(h.b, h.reste)}.`, `${s} can't ${phr(h.s, h.reste)}.`, `${s} not can ${phr(h.b, h.reste)}.`], aide: `Pour dire « ne pas savoir / ne pas pouvoir », on écrit « can't » + le verbe : ${bonne}` });
  },
  (r) => {
    const h = pick(r, HAB);
    const bonne = `Can you ${phr(h.b, h.reste)}?`;
    return qChoix(r, { enonce: `Comment dit-on « Sais-tu ${h.fr} ? » en anglais ?`, bonne, autres: [`Do you can ${phr(h.b, h.reste)}?`, `Are you can ${phr(h.b, h.reste)}?`, `Can you ${phr(h.s, h.reste)}?`], aide: `Pour poser la question, on met « can » avant le sujet : ${bonne}` });
  },
  (r) => {
    const h = pick(r, HAB);
    const neg = r() < 0.5;
    const s = pick(r, ["He", "She", "Tom", "Lina"]);
    const phrase = `${s} ${neg ? "can't" : "can"} ${phr(h.b, h.reste)}.`;
    const fs = s === "He" ? "Il" : s === "She" ? "Elle" : s;
    const bonne = `${fs} ${neg ? "ne sait pas" : "sait"} ${h.fr}.`;
    const autres = neg
      ? [`${fs} ne veut pas ${h.fr}.`, `${fs} n'aime pas ${h.fr}.`, `${fs} ne doit pas ${h.fr}.`]
      : [`${fs} doit ${h.fr}.`, `${fs} veut ${h.fr}.`, `${fs} aime ${h.fr}.`];
    return qChoix(r, { enonce: `Que veut dire « ${phrase} » ?`, dire: phrase, bonne, autres, aide: `« can » veut dire « savoir » ou « pouvoir », et « can't » veut dire « ne pas savoir / ne pas pouvoir ».` });
  },
]);

// ---------------------------------------------------------------- there is / there are
const SING: [string, string][] = [["a ball in the goal", "un ballon dans le but"], ["a referee on the pitch", "un arbitre sur le terrain"], ["a coach in the stadium", "un entraîneur dans le stade"], ["an apple on the table", "une pomme sur la table"], ["a dog in the garden", "un chien dans le jardin"]];
const PLUR_T: [string, string][] = [["three players on the pitch", "trois joueurs sur le terrain"], ["two goals in the match", "deux buts dans le match"], ["five fans in the stadium", "cinq supporters dans le stade"], ["four chairs in the classroom", "quatre chaises dans la salle de classe"], ["ten books on the shelf", "dix livres sur l'étagère"]];
const Y_AVOIR_S = ["a shop near here", "a stadium in your town", "a park in the village"];
const Y_AVOIR_P = ["any shops near here", "any tickets left", "any fans in the stadium"];

const THERE = parPatrons("a-il-y-a", "There is et there are : il y a", 2, [
  (r) => {
    const sg = r() < 0.5;
    const [x] = pick(r, sg ? SING : PLUR_T);
    const bonne = sg ? "is" : "are";
    return qChoix(r, { enonce: `Complète : There ___ ${x}.`, bonne, autres: ["is", "are", "has", "have"], aide: `« There is » + un seul objet, « there are » + plusieurs objets. Ici : There ${bonne} ${x}.` });
  },
  (r) => {
    const sg = r() < 0.5;
    const x = pick(r, sg ? Y_AVOIR_S : Y_AVOIR_P);
    const bonne = sg ? "Is" : "Are";
    return qChoix(r, { enonce: `Complète la question : ___ there ${x}?`, bonne, autres: ["Is", "Are", "Do", "Does"], aide: `Pour poser la question, on met « is » ou « are » avant « there » : ${bonne} there ${x}?` });
  },
  (r) => {
    const sg = r() < 0.5;
    const x = sg ? pick(r, ["a ticket", "a bus", "a goalkeeper"]) : pick(r, ["any tickets", "any buses", "any players"]);
    const bonne = sg ? "isn't" : "aren't";
    return qChoix(r, { enonce: `Complète : There ___ ${x}.`, bonne, autres: ["isn't", "aren't", "hasn't", "haven't"], aide: `Pour dire « il n'y a pas », on dit « there isn't » (un seul) ou « there aren't » (plusieurs). On met « any » devant un pluriel.` });
  },
  (r) => {
    const sg = r() < 0.5;
    const [x, fx] = pick(r, sg ? SING : PLUR_T);
    const be = sg ? "is" : "are";
    const autre = sg ? "are" : "is";
    const bonne = `There ${be} ${x}.`;
    return qChoix(r, { enonce: `Comment dit-on « Il y a ${fx}. » en anglais ?`, bonne, autres: [`There ${autre} ${x}.`, `It has ${x}.`, `They ${be} ${x}.`], aide: `« Il y a » se traduit par « there is » (un seul) ou « there are » (plusieurs) : ${bonne}` });
  },
]);

// ---------------------------------------------------------------- les questions en WH-
type Stem = { debut: string; fin: string; bonne: string; exclure: string[]; fr: string };
const QUESTIONS: Stem[] = [
  { debut: "", fin: "is your name? — My name is Tom.", bonne: "What", exclure: [], fr: "" },
  { debut: "", fin: "do you live? — In Nice.", bonne: "Where", exclure: ["When", "How"], fr: "" },
  { debut: "", fin: "is your birthday? — In May.", bonne: "When", exclure: ["What"], fr: "" },
  { debut: "", fin: "is that man? — He's the coach.", bonne: "Who", exclure: ["What"], fr: "" },
  { debut: "", fin: "old is your brother? — He's nine.", bonne: "How", exclure: [], fr: "" },
  { debut: "", fin: "goals are there? — Four.", bonne: "How many", exclure: ["What"], fr: "" },
  { debut: "", fin: "is your favourite sport? — Football.", bonne: "What", exclure: [], fr: "" },
  { debut: "", fin: "is the stadium? — It's in the town centre.", bonne: "Where", exclure: ["What"], fr: "" },
  { debut: "", fin: "are you sad? — Because we lost.", bonne: "Why", exclure: [], fr: "" },
  { debut: "", fin: "is the referee? — It's Mr Brown.", bonne: "Who", exclure: ["What"], fr: "" },
  { debut: "", fin: "does the match start? — At three o'clock.", bonne: "When", exclure: [], fr: "" },
  { debut: "", fin: "players are in a team? — Eleven.", bonne: "How many", exclure: ["What"], fr: "" },
];
const TRAD_WH: [string, string, string[]][] = [
  ["Où est le stade ?", "Where is the stadium?", ["Who is the stadium?", "When is the stadium?", "How is the stadium?"]],
  ["Qui est l'arbitre ?", "Who is the referee?", ["Where is the referee?", "When is the referee?", "How many is the referee?"]],
  ["Quand est le match ?", "When is the match?", ["Where is the match?", "Who is the match?", "Why is the match?"]],
  ["Combien de joueurs y a-t-il ?", "How many players are there?", ["How much players are there?", "How many players is there?", "How old players are there?"]],
  ["Quel âge as-tu ?", "How old are you?", ["How age are you?", "How many old are you?", "Where old are you?"]],
  ["Quelle heure est-il ?", "What time is it?", ["Who time is it?", "Where time is it?", "How time is it?"]],
  ["Pourquoi es-tu triste ?", "Why are you sad?", ["Who are you sad?", "Where are you sad?", "How many are you sad?"]],
  ["Quel est ton sport préféré ?", "What is your favourite sport?", ["Who is your favourite sport?", "Where is your favourite sport?", "When is your favourite sport?"]],
  ["Comment t'appelles-tu ?", "What's your name?", ["Who's your name?", "Where's your name?", "When's your name?"]],
  ["Où habites-tu ?", "Where do you live?", ["When do you live?", "Who do you live?", "Where you live?"]],
];
const MOTS_WH: [string, string][] = [["what", "quoi, quel, quelle"], ["where", "où"], ["when", "quand"], ["who", "qui"], ["why", "pourquoi"], ["how", "comment"], ["how many", "combien (de choses qu'on compte)"], ["how old", "quel âge"]];

const WH = parPatrons("a-questions-wh", "Poser des questions : what, where, when, who, how…", 2, [
  (r) => {
    const q = pick(r, QUESTIONS);
    const tous = ["What", "Where", "When", "Who", "How", "How many", "Why"].filter((m) => m !== q.bonne && !q.exclure.includes(m));
    return qChoix(r, { enonce: `Complète la question : ___ ${q.fin}`, bonne: q.bonne, autres: tous, aide: `Le mot de la question dépend de la réponse : what (quoi), where (où), when (quand), who (qui), why (pourquoi), how (comment), how many (combien). Ici : « ${q.bonne} ».` });
  },
  (r) => {
    const [fr, bonne, faux] = pick(r, TRAD_WH);
    return qChoix(r, { enonce: `Comment dit-on « ${fr} » en anglais ?`, bonne, autres: faux, aide: `${fr} se dit « ${bonne} ».` });
  },
  (r) => {
    const [mot, fr] = pick(r, MOTS_WH);
    return qChoix(r, { enonce: `Que veut dire **${mot}** ?`, dire: mot, bonne: fr, autres: MOTS_WH.map((x) => x[1]), aide: `« ${mot} » veut dire « ${fr} ».` });
  },
]);

// ---------------------------------------------------------------- prépositions
type Lieu = { nom: string; fr: string; art: "le" | "la" };
const PREPS: [string, string][] = [["on", "sur"], ["under", "sous"], ["in", "dans"], ["behind", "derrière"], ["in front of", "devant"], ["next to", "à côté de"]];
const CHOSES: [string, string, "Le" | "La"][] = [["ball", "ballon", "Le"], ["cat", "chat", "Le"], ["bag", "sac", "Le"], ["cap", "casquette", "La"], ["book", "livre", "Le"]];
const LIEUX_P: Lieu[] = [{ nom: "table", fr: "table", art: "la" }, { nom: "chair", fr: "chaise", art: "la" }, { nom: "box", fr: "boîte", art: "la" }, { nom: "bed", fr: "lit", art: "le" }, { nom: "sofa", fr: "canapé", art: "le" }];
const frPrep = (fr: string, l: Lieu) => {
  const art = l.art === "le" ? "le" : "la";
  if (fr === "à côté de") return `à côté ${l.art === "le" ? "du" : "de la"} ${l.fr}`;
  return `${fr} ${art} ${l.fr}`;
};
const OBJ_SCENE = ["ball", "cap", "book", "bag", "shoe"];
const LIEU_SCENE = ["table", "chair", "bed", "sofa", "box"];
const PREP_SCENE = ["on", "under", "behind", "next to", "in front of"];
const TEMPS_PREP: [string, string, string][] = [
  ["My birthday is ___ May.", "in", "mois"], ["The match is ___ Saturday.", "on", "jour"], ["The match starts ___ three o'clock.", "at", "heure"], ["We play football ___ summer.", "in", "saison"],
  ["I get up ___ seven.", "at", "heure"], ["School finishes ___ Friday.", "on", "jour"], ["He plays tennis ___ Sundays.", "on", "jour"], ["We train ___ the morning.", "in", "matin"],
  ["I have lunch ___ twelve o'clock.", "at", "heure"], ["Her birthday is ___ October.", "in", "mois"],
];

const PREP = parPatrons("a-prepositions", "Les petits mots de lieu et de temps (on, under, at, in…)", 2, [
  (r) => {
    const [o, fo, art] = pick(r, CHOSES);
    const l = pick(r, LIEUX_P);
    const [p, fp] = pick(r, PREPS);
    return qChoix(r, { enonce: `Complète : ${art} ${fo} est ${frPrep(fp, l)}.`, sous: `The ${o} is ___ the ${l.nom}.`, bonne: p, autres: PREPS.map((x) => x[0]), aide: `« ${p} » veut dire « ${fp} » : The ${o} is ${p} the ${l.nom}.` });
  },
  (r) => {
    const [o1, o2, o3] = prendre(r, OBJ_SCENE, 3);
    const [l1, l2, l3] = prendre(r, LIEU_SCENE, 3);
    const [p1, p2, p3] = prendre(r, PREP_SCENE, 3);
    const texte = `The ${o1} is ${p1} the ${l1}. The ${o2} is ${p2} the ${l2}. The ${o3} is ${p3} the ${l3}.`;
    const quel = pick(r, [[o1, p1, l1], [o2, p2, l2], [o3, p3, l3]]);
    const bonne = `${quel[1]} the ${quel[2]}`;
    const autres = PREP_SCENE.filter((p) => p !== quel[1]).map((p) => `${p} the ${quel[2]}`);
    return qChoix(r, { enonce: `Lis le texte. Où est le **${quel[0]}** ?`, texte, bonne, autres, aide: `Le texte dit : « The ${quel[0]} is ${bonne}. »` });
  },
  (r) => {
    const [phrase, bonne] = pick(r, TEMPS_PREP);
    return qChoix(r, { enonce: `Complète : ${phrase}`, bonne, autres: ["in", "on", "at", "to"], aide: `On dit « at » avec une heure, « on » avec un jour, « in » avec un mois, une saison ou le matin. Ici : « ${bonne} ».` });
  },
]);

// ---------------------------------------------------------------- l'impératif
const NEG_IMP: string[] = ["run in the corridor", "talk in class", "touch the ball with your hands", "be late", "shout at the referee", "open the window"];
const IMP_TRAD: [string, string, string[]][] = [
  ["Ferme la porte.", "Close the door.", ["Closes the door.", "Closing the door.", "To close the door."]],
  ["Ouvre ton livre.", "Open your book.", ["Opens your book.", "Opening your book.", "To open your book."]],
  ["Passe le ballon !", "Pass the ball!", ["Passes the ball!", "Passing the ball!", "To pass the ball!"]],
  ["Regarde le tableau.", "Look at the board.", ["Looks at the board.", "Looking at the board.", "To look at the board."]],
  ["Écoute l'entraîneur !", "Listen to the coach!", ["Listens to the coach!", "Listening to the coach!", "To listen to the coach!"]],
  ["Ne cours pas !", "Don't run!", ["Not run!", "Doesn't run!", "Don't running!"]],
  ["Sois à l'heure !", "Be on time!", ["Is on time!", "Being on time!", "To be on time!"]],
  ["Assieds-toi.", "Sit down.", ["Sits down.", "Sitting down.", "To sit down."]],
];
const ORDRES: [string, string][] = [["Sit down!", "Assieds-toi !"], ["Stand up!", "Lève-toi !"], ["Open your book!", "Ouvre ton livre !"], ["Listen!", "Écoute !"], ["Look at the board!", "Regarde le tableau !"], ["Be quiet!", "Fais silence !"], ["Come here!", "Viens ici !"], ["Don't talk!", "Ne parle pas !"], ["Don't run!", "Ne cours pas !"], ["Pass the ball!", "Passe le ballon !"], ["Shoot!", "Tire !"], ["Close the door!", "Ferme la porte !"]];

const IMPER = parPatrons("a-imperatif", "L'impératif : donner un ordre", 2, [
  (r) => {
    const v = pick(r, NEG_IMP);
    return qChoix(r, { enonce: `Complète : ___ ${v}!`, bonne: "Don't", autres: ["Don't", "Doesn't", "Not", "No"], aide: `Pour interdire quelque chose, on met « Don't » devant le verbe : Don't ${v}!` });
  },
  (r) => {
    const [fr, bonne, faux] = pick(r, IMP_TRAD);
    return qChoix(r, { enonce: `Comment dit-on « ${fr} » en anglais ?`, bonne, autres: faux, aide: `Pour donner un ordre, on utilise le verbe seul, sans sujet et sans -s : ${bonne}` });
  },
  (r) => {
    const [en, fr] = pick(r, ORDRES);
    return qChoix(r, { enonce: `Écoute l'ordre. Que veut dire **${en}** ?`, dire: en, bonne: fr, autres: ORDRES.map((x) => x[1]), aide: `« ${en} » veut dire « ${fr} ».` });
  },
]);

export const COMP_GRAMMAIRE: Competence[] = [BE, HAVE, PRON, GEN, PLUR, ARTICLES, PRESENT, NEGQ, CONTINU, CAN, THERE, WH, PREP, IMPER];
