// Les maths de l'école de Footdex, d'après le programme du cycle 3 (6e) : rappels du CM2 (n = 1), 6e (n = 2), 5e pour aller plus loin (n = 3).
// Les questions sont fabriquées à chaque fois (toujours nouvelles) : chaque bonne réponse est CALCULÉE, jamais écrite à la main.
// Les décimaux sont toujours calculés en nombres entiers (dixièmes, centièmes, millièmes) pour éviter les erreurs d'arrondi.
// Seules les tables de multiplication se mémorisent une par une.
import { avecChoix, entier, melanger, unDe, type Competence, type Hasard, type Question } from "../moteur";

type C = { id: string; n: 1 | 2 | 3 };

// ---------------------------------------------------------------- les nombres en lettres (orthographe de 1990 : des traits d'union partout)
const UNITES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const DIZAINES = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
function moinsDeCent(n: number): string {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d === 7 || d === 9) {
    const reste = n - (d === 7 ? 60 : 80);
    const lien = d === 7 && reste === 11 ? "-et-" : "-";
    return `${DIZAINES[d]}${lien}${UNITES[reste]}`;
  }
  if (u === 0) return d === 8 ? "quatre-vingts" : DIZAINES[d];
  if (u === 1 && d !== 8) return `${DIZAINES[d]}-et-un`;
  return `${DIZAINES[d]}-${UNITES[u]}`;
}
function moinsDeMille(n: number, finale: boolean): string {
  const c = Math.floor(n / 100);
  const r = n % 100;
  const parties: string[] = [];
  if (c > 0) parties.push(c === 1 ? "cent" : `${UNITES[c]}-cent${r === 0 && finale ? "s" : ""}`);
  if (r > 0 || c === 0) parties.push(moinsDeCent(r));
  let texte = parties.join("-");
  // « quatre-vingts » perd son s s'il est suivi de « mille ».
  if (!finale && texte.endsWith("quatre-vingts")) texte = texte.slice(0, -1);
  return texte;
}
export function enLettres(n: number): string {
  if (n === 0) return "zéro";
  const milliers = Math.floor(n / 1000);
  const reste = n % 1000;
  const parties: string[] = [];
  if (milliers > 0) parties.push(milliers === 1 ? "mille" : `${moinsDeMille(milliers, false)}-mille`);
  if (reste > 0) parties.push(moinsDeMille(reste, true));
  return parties.join("-");
}
/** 12 345 : les espaces entre les classes, comme à l'école. */
export function ecrire(n: number) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// ---------------------------------------------------------------- les décimaux, toujours en nombres entiers
/** Écrit un décimal : v est le nombre multiplié par 10^d (ex. 345 avec d = 2 donne « 3,45 »). fixe = garder les zéros de la fin. */
function fd(v: number, d: number, fixe = false): string {
  const p = 10 ** d;
  const ent = Math.floor(v / p);
  let dec = d > 0 ? String(v - ent * p).padStart(d, "0") : "";
  if (!fixe) dec = dec.replace(/0+$/, "");
  return ecrire(ent) + (dec ? "," + dec : "");
}
/** Toutes les façons d'écrire la même réponse : 3,5 / 3.5 / 3,50 / 3.50, avec ou sans espace des milliers. */
function reps(v: number, d: number): string[] {
  const set = new Set<string>();
  const nt = fd(v, d).includes(",") ? fd(v, d).split(",")[1].length : 0;
  const haut = Math.max(d > 0 ? Math.max(d, 2) : 0, nt);
  for (let k = nt; k <= haut; k++) {
    const w = k >= d ? v * 10 ** (k - d) : v / 10 ** (d - k);
    const s = fd(w, k, true);
    for (const x of [s, s.replace(/ /g, "")]) {
      set.add(x);
      set.add(x.replace(",", "."));
    }
  }
  return [...set];
}
/** Un décimal au hasard avec d chiffres après la virgule (le dernier chiffre n'est pas 0). */
function dec(r: Hasard, min: number, max: number, d: number) {
  let v = entier(r, min * 10 ** d, max * 10 ** d);
  if (d > 0 && v % 10 === 0) v += entier(r, 1, 9);
  return v;
}
const oui = (r: Hasard, p = 0.5) => r() < p;
const plur = (n: number, s: string) => (n > 1 ? s + "s" : s);
const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);
const egales = (a: number, b: number, c: number, d: number) => a * d === b * c; // a/b = c/d ?
const logDix = (k: number) => Math.round(Math.log10(k));

// ---------------------------------------------------------------- de quoi raconter des problèmes
const PRENOMS = ["Léo", "Inès", "Noé", "Jade", "Tom", "Lina", "Sami", "Zoé", "Hugo", "Maya", "Yanis", "Lucie"];
const EQUIPES = ["les Lions", "les Aigles", "les Requins", "les Faucons", "les Tigres", "les Loups"];
const heure = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  return mm ? `${h} h ${String(mm).padStart(2, "0")}` : `${h} h`;
};
const duree = (m: number) => {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h ? (mm ? `${h} h ${mm} min` : `${h} h`) : `${mm} min`;
};

// ---------------------------------------------------------------- fabriquer une question
function q(c: C, cle: string, champs: Omit<Question, "cle" | "comp" | "matiere">): Question {
  return { cle, comp: c.id, matiere: "maths", ...champs };
}
/** Une réponse écrite : un nombre v avec d chiffres après la virgule. */
function sNum(c: C, enonce: string, v: number, d: number, aide: string, sous?: string, o: { fixe?: boolean; unite?: string } = {}): Question {
  return q(c, c.id, { type: "saisie", enonce, sous, reponses: reps(v, d), clavier: "chiffres", aide, solution: fd(v, d, o.fixe) + (o.unite ? (o.unite === "°" ? "" : " ") + o.unite : "") });
}
function choix(c: C, enonce: string, bonne: string, autres: string[], aide: string, r: Hasard, sous?: string): Question {
  const { choix: liste, bon } = avecChoix(r, bonne, autres);
  return q(c, c.id, { type: "choix", enonce, sous, choix: liste, bon, aide, solution: bonne });
}
/** Des mauvaises réponses numériques autour de la bonne (v et d comme pour fd). */
const proches = (v: number, d: number, ecarts: number[], fixe = false) => ecarts.map((e) => v + e).filter((x) => x >= 0 && x !== v).map((x) => fd(x, d, fixe));
const SIGNES = ["<", ">", "="];

// ---------------------------------------------------------------- les tables de multiplication (une carte par calcul)
function tables(id: string, n: 1 | 2 | 3, nom: string, tablesListe: number[]): Competence {
  const items = tablesListe.flatMap((a) => [2, 3, 4, 5, 6, 7, 8, 9, 10].map((b) => `${a}x${b}`));
  const c: Competence = {
    id,
    matiere: "maths",
    nom,
    n,
    items,
    gen: (r, item) => {
      const [a, b] = item.split("x").map(Number);
      const cle = `${id}|${item}`;
      const [x, y] = r() < 0.5 ? [a, b] : [b, a];
      const produit = a * b;
      // Dans les deux sens : 7 × 8 = ?, ou 7 × ? = 56, ou 56 = 7 × ?.
      const sens = entier(r, 0, 3);
      const astuce = a === 9 || b === 9 ? " Astuce pour la table de 9 : × 10, puis on enlève une fois le nombre." : a === 5 || b === 5 ? " Dans la table de 5, les résultats finissent par 0 ou 5." : "";
      if (sens === 1) return q(c, cle, { type: "saisie", enonce: `${x} × … = ${produit}`, sous: "Quel nombre manque ?", reponses: [String(y)], clavier: "chiffres", aide: `${x} × ${y} = ${produit}.${astuce}`, solution: String(y) });
      if (sens === 2) return q(c, cle, { type: "saisie", enonce: `${produit} = ${x} × …`, sous: "Quel nombre manque ?", reponses: [String(y)], clavier: "chiffres", aide: `${produit} = ${x} × ${y}.${astuce}`, solution: String(y) });
      return q(c, cle, { type: "saisie", enonce: `${x} × ${y} = …`, reponses: [String(produit)], clavier: "chiffres", aide: `${x} × ${y} = ${produit}.${astuce}`, solution: String(produit) });
    },
  };
  return c;
}

/** Les calculs du défi des tables (toutes les tables de 2 à 9). */
export function calculTable(r: Hasard, _niveau: number) {
  const a = entier(r, 2, 9);
  const b = entier(r, 2, 9);
  return r() < 0.5 ? { a, b, p: a * b } : { a: b, b: a, p: a * b };
}

function comp(id: string, n: 1 | 2 | 3, nom: string, fab: (c: C, r: Hasard) => Question): Competence {
  const base = { id, n };
  return { id, matiere: "maths", nom, n, gen: (r) => fab(base, r) };
}

// ---------------------------------------------------------------- conversions d'unités (puissances de 10)
type Unite = { nom: string; e: number };
function conversions(id: string, n: 1 | 2 | 3, nom: string, unites: Unite[]): Competence {
  return comp(id, n, nom, (c, r) => {
    let a = unDe(r, unites);
    let b = unDe(r, unites);
    while (a === b || Math.abs(a.e - b.e) > 3) {
      a = unDe(r, unites);
      b = unDe(r, unites);
    }
    const diff = a.e - b.e;
    const k = Math.abs(diff);
    const grand = diff > 0 ? a : b;
    const petit = diff > 0 ? b : a;
    const f = 10 ** k;
    const rel = `1 ${grand.nom} = ${ecrire(f)} ${petit.nom}.`;
    if (diff > 0) {
      // on passe à une plus petite unité : on multiplie
      const d = unDe(r, [0, 0, 1, 2]);
      const v = d === 0 ? entier(r, 2, 99) : dec(r, 1, 99, d);
      return sNum(c, `${fd(v, d, true)} ${a.nom} = … ${b.nom}`, v * f, d, `${rel} On va vers une plus petite unité : on multiplie par ${ecrire(f)}. ${fd(v, d, true)} × ${ecrire(f)} = ${fd(v * f, d)}.`, undefined, { unite: b.nom });
    }
    const v = entier(r, 12, 999);
    return sNum(c, `${ecrire(v)} ${a.nom} = … ${b.nom}`, v, k, `${rel} On va vers une plus grande unité : on divise par ${ecrire(f)}. ${ecrire(v)} ÷ ${ecrire(f)} = ${fd(v, k)}.`, undefined, { unite: b.nom });
  });
}

// ---------------------------------------------------------------- Géométrie : de quoi fabriquer des questions justes
const POLYGONES: [number, string][] = [[3, "triangle"], [4, "quadrilatère"], [5, "pentagone"], [6, "hexagone"], [7, "heptagone"], [8, "octogone"], [10, "décagone"]];
const AXES: [string, number][] = [
  ["un carré", 4],
  ["un rectangle qui n'est pas un carré", 2],
  ["un losange qui n'est pas un carré", 2],
  ["un triangle équilatéral", 3],
  ["un triangle isocèle qui n'est pas équilatéral", 1],
  ["un parallélogramme qui n'est ni un rectangle ni un losange", 0],
  ["un hexagone régulier", 6],
  ["un pentagone régulier", 5],
];
const LETTRES_AXE = "ABCDEHIKMOTUVWXY".split("");
const LETTRES_SANS = "FGJLNPQRSZ".split("");
// Propriétés des quadrilatères (toujours vraies) : carré, rectangle, losange, parallélogramme, trapèze quelconque
const QUADRI = ["le carré", "le rectangle", "le losange", "le parallélogramme", "le trapèze"];
const PROPRIETES: { texte: string; a: boolean[] }[] = [
  { texte: "4 angles droits", a: [true, true, false, false, false] },
  { texte: "4 côtés de même longueur", a: [true, false, true, false, false] },
  { texte: "des diagonales perpendiculaires", a: [true, false, true, false, false] },
  { texte: "des diagonales de même longueur", a: [true, true, false, false, false] },
  { texte: "ses côtés opposés parallèles deux à deux", a: [true, true, true, true, false] },
];

// ---------------------------------------------------------------- toutes les compétences de maths
export const COMP_MATHS: Competence[] = [
  // ================================================================ n = 1 : rappels du CM2
  tables("m-tables-a", 1, "Tables de 2, 3, 4 et 5", [2, 3, 4, 5]),
  tables("m-tables-b", 1, "Tables de 6, 7, 8 et 9", [6, 7, 8, 9]),

  comp("m-grands-lire", 1, "Grands nombres : lire, écrire, chiffre des…", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const m = entier(r, 1, 999);
      const reste = unDe(r, [0, entier(r, 1, 99), entier(r, 100, 999)]);
      const n = m * 1000 + reste;
      return sNum(c, `Écris en chiffres : **${enLettres(n)}**`, n, 0, `${enLettres(n)} s'écrit ${ecrire(n)}. On écrit les milliers, puis le reste, sans oublier les zéros.`);
    }
    if (t === 1) {
      const n = entier(r, 100000, 999999);
      const [nom, pos] = unDe(r, [["unités", 0], ["dizaines", 1], ["centaines", 2], ["milliers", 3], ["dizaines de milliers", 4], ["centaines de milliers", 5]] as const);
      const ch = String(n).split("").reverse();
      const bon = ch[pos];
      const autres = [...new Set(ch)].filter((x) => x !== bon);
      for (const x of melanger(r, "0123456789".split(""))) if (autres.length < 4 && x !== bon && !autres.includes(x)) autres.push(x);
      return choix(c, `Dans ${ecrire(n)}, quel est le chiffre des ${nom} ?`, bon, autres, `On compte les rangs depuis la droite : unités, dizaines, centaines, milliers, dizaines de milliers, centaines de milliers. Dans ${ecrire(n)}, le chiffre des ${nom} est ${bon}.`, r);
    }
    const [nom, p] = unDe(r, [["dizaines", 10], ["centaines", 100], ["milliers", 1000]] as const);
    const n = entier(r, 12000, 987654);
    const rep = Math.floor(n / p);
    return sNum(c, `Dans ${ecrire(n)}, combien y a-t-il de ${nom} en tout ?`, rep, 0, `Le nombre de ${nom} en tout, c'est le nombre sans ses ${logDix(p)} derniers chiffres : ${ecrire(n)} contient ${ecrire(rep)} ${nom}.`, "On compte tout ce qui est écrit à gauche du rang, pas seulement un chiffre.");
  }),

  comp("m-dec-valeur", 1, "Les décimaux : dixièmes, centièmes", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const d = entier(r, 2, 3);
      const v = dec(r, 1, 99, d);
      const s = fd(v, d, true);
      const [nom, pos] = d === 3 ? unDe(r, [["dixièmes", 1], ["centièmes", 2], ["millièmes", 3]] as const) : unDe(r, [["dixièmes", 1], ["centièmes", 2]] as const);
      const apres = s.split(",")[1];
      const bon = apres[pos - 1];
      const autres = [...new Set(s.replace(/[ ,]/g, "").split(""))].filter((x) => x !== bon);
      for (const x of melanger(r, "0123456789".split(""))) if (autres.length < 4 && x !== bon && !autres.includes(x)) autres.push(x);
      return choix(c, `Dans ${s}, quel est le chiffre des ${nom} ?`, bon, autres, `Après la virgule : le 1er chiffre est celui des dixièmes, le 2e celui des centièmes, le 3e celui des millièmes. Dans ${s}, le chiffre des ${nom} est ${bon}.`, r);
    }
    if (t === 1) {
      const u = entier(r, 1, 19);
      const cc = entier(r, 1, 99);
      const v = u * 100 + cc;
      return choix(c, `Quel nombre s'écrit « ${u} ${plur(u, "unité")} et ${cc} ${plur(cc, "centième")} » ?`, fd(v, 2), [fd(u * 1000 + cc, 3), ecrire(Number(`${u}${cc}`)), `${u},${cc}`, fd(cc, 2)], `${cc} ${plur(cc, "centième")}, c'est ${fd(cc, 2)}. On ajoute les ${u} ${plur(u, "unité")} : ${u} + ${fd(cc, 2)} = ${fd(v, 2)}.`, r);
    }
    const u = entier(r, 1, 19);
    const cc = unDe(r, [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, entier(r, 11, 99)]);
    const v = u * 100 + cc;
    return sNum(c, `Complète : ${fd(v, 2)} = ${u} ${plur(u, "unité")} et … centièmes`, cc, 0, `1 dixième = 10 centièmes. ${fd(v, 2)} = ${u} ${plur(u, "unité")} et ${cc} ${plur(cc, "centième")}.`, "Quel nombre manque ?");
  }),

  comp("m-complements", 1, "Compléments : à 100, à 1 000", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 3) {
      const e = entier(r, 5, 85);
      return sNum(c, `Un match dure 90 minutes. Le chrono marque ${e} minutes. Combien de minutes restent-elles ?`, 90 - e, 0, `90 − ${e} = ${90 - e}, car ${e} + ${90 - e} = 90.`);
    }
    const N = t === 0 ? 100 : 1000;
    const a = t === 0 ? entier(r, 3, 97) : entier(r, 11, 989);
    if (oui(r)) return sNum(c, `${ecrire(N)} − ${a} = …`, N - a, 0, `${a} + ${N - a} = ${ecrire(N)}, donc ${ecrire(N)} − ${a} = ${N - a}. On complète jusqu'à ${ecrire(N)}.`);
    return sNum(c, `${a} + … = ${ecrire(N)}`, N - a, 0, `${a} + ${N - a} = ${ecrire(N)}. On cherche ce qu'il manque pour arriver à ${ecrire(N)}.`, "Quel nombre manque ?");
  }),

  comp("m-mental-dizaines", 1, "Calcul mental : dizaines et centaines", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const a = entier(r, 2, 9);
      const b = entier(r, 2, 9) * 10;
      return sNum(c, `${a} × ${b} = …`, a * b, 0, `${a} × ${b / 10} = ${(a * b) / 10}, donc ${a} × ${b} = ${a * b} (on ajoute un zéro).`);
    }
    if (t === 1) {
      const a = entier(r, 2, 9) * 10;
      const b = entier(r, 2, 9) * 10;
      return sNum(c, `${a} × ${b} = …`, a * b, 0, `${a / 10} × ${b / 10} = ${(a * b) / 100}, puis on ajoute deux zéros : ${ecrire(a * b)}.`);
    }
    const b = unDe(r, [20, 30, 40, 50, 60, 70, 80, 90]);
    const k = entier(r, 2, 9);
    return sNum(c, `${ecrire(b * k)} ÷ ${b} = …`, k, 0, `On enlève un zéro aux deux nombres : ${(b * k) / 10} ÷ ${b / 10} = ${k}. Vérification : ${b} × ${k} = ${b * k}.`);
  }),

  comp("m-mult-entiers", 1, "Multiplications posées", (c, r) => {
    const expl = (a: number, b: number) => `${ecrire(a)} × ${b} = ${ecrire(a)} × ${b - (b % 10)} + ${ecrire(a)} × ${b % 10} = ${ecrire(a * (b - (b % 10)))} + ${ecrire(a * (b % 10))} = ${ecrire(a * b)}.`;
    if (oui(r, 0.4)) {
      let rangs = entier(r, 12, 60);
      if (rangs % 10 === 0) rangs++;
      let sieges = entier(r, 35, 240);
      if (sieges % 10 === 0) sieges++;
      return sNum(c, `Une tribune a ${rangs} rangées de ${sieges} sièges. Combien de sièges y a-t-il en tout ?`, rangs * sieges, 0, expl(sieges, rangs), "Tu peux poser le calcul sur une feuille.");
    }
    const a = entier(r, 120, 999);
    let b = entier(r, 12, 98);
    if (b % 10 === 0) b++;
    return sNum(c, `${ecrire(a)} × ${b} = …`, a * b, 0, expl(a, b), "Tu peux poser le calcul sur une feuille.");
  }),

  comp("m-div-eucl", 1, "Division euclidienne", (c, r) => {
    const b = entier(r, 3, 19);
    const qq = entier(r, 6, 60);
    const rr = entier(r, 1, b - 1);
    const a = b * qq + rr;
    const t = entier(r, 0, 4);
    if (t === 0) return sNum(c, `Division euclidienne de ${a} par ${b}. Quel est le quotient ?`, qq, 0, `${b} × ${qq} = ${b * qq}, et ${b} × ${qq + 1} = ${b * (qq + 1)} dépasse ${a}. Le quotient est ${qq}, le reste est ${a} − ${b * qq} = ${rr}.`);
    if (t === 1) return sNum(c, `Division euclidienne de ${a} par ${b}. Quel est le reste ?`, rr, 0, `${b} × ${qq} = ${b * qq}. Le reste est ${a} − ${b * qq} = ${rr}, et il est plus petit que ${b}.`);
    if (t === 2)
      return choix(c, `Quelle écriture est celle de la division euclidienne de ${a} par ${b} ?`, `${a} = ${b} × ${qq} + ${rr}`, [`${a} = ${b} × ${qq - 1} + ${rr + b}`, `${a} = ${b} × ${qq} + ${rr + 1}`, `${a} = ${b} × ${qq + 1} + ${rr}`], `Dans la division euclidienne, le reste doit être plus petit que le diviseur : ${a} = ${b} × ${qq} + ${rr} avec ${rr} < ${b}.`, r, "Le reste doit être plus petit que le diviseur.");
    if (t === 3) return sNum(c, `Un club range ses ${a} ballons dans des sacs de ${b}. Combien de sacs pleins peut-il faire ?`, qq, 0, `${a} = ${b} × ${qq} + ${rr} : il y a ${qq} sacs pleins, et il reste ${rr} ballons.`);
    return sNum(c, `${a} supporters veulent voyager en minibus de ${b} places. Combien de minibus faut-il pour les emmener tous ?`, qq + 1, 0, `${a} = ${b} × ${qq} + ${rr} : ${qq} minibus pleins, mais il reste ${rr} supporter${rr > 1 ? "s" : ""}. Il faut un minibus de plus : ${qq + 1}.`);
  }),

  comp("m-frac-partage", 1, "Fractions : partager, parts", (c, r) => {
    const NOMS_P: Record<number, [string, string]> = { 2: ["demi", "demis"], 3: ["tiers", "tiers"], 4: ["quart", "quarts"], 5: ["cinquième", "cinquièmes"], 6: ["sixième", "sixièmes"], 8: ["huitième", "huitièmes"], 10: ["dixième", "dixièmes"] };
    const t = entier(r, 0, 2);
    if (t === 0) {
      const P = entier(r, 3, 8);
      const n = entier(r, 2, P - 1);
      return choix(c, `Tu partages ${n} pizzas en parts égales entre ${P} amis, sans rien laisser. Quelle fraction de pizza reçoit chaque ami ?`, `${n}/${P}`, [`${P}/${n}`, `1/${P}`, `${n}/${P - n}`, `${n}/${n + P}`], `${n} pizzas partagées entre ${P} amis : chacun reçoit ${n} ÷ ${P} = ${n}/${P} de pizza.`, r);
    }
    if (t === 1) {
      const P = entier(r, 4, 12);
      const n = entier(r, 2, P - 1);
      return choix(c, `Un terrain est partagé en ${P} bandes égales. Le jardinier a tondu ${n} bandes. Quelle fraction du terrain est tondue ?`, `${n}/${P}`, [`${P}/${n}`, `${P - n}/${P}`, `${n}/${P - n}`, `1/${P}`], `${n} bandes sur ${P} : la fraction est ${n}/${P}. Le nombre du bas dit en combien de parts égales on a coupé.`, r);
    }
    const d = unDe(r, [2, 3, 4, 5, 6, 8, 10]);
    const k = entier(r, 2, 4);
    const [, pl] = NOMS_P[d];
    return sNum(c, `Combien de ${pl} faut-il pour faire ${k} entiers ?`, k * d, 0, `Il faut ${d} ${pl} pour faire 1 entier (${d}/${d} = 1). Pour ${k} entiers : ${k} × ${d} = ${k * d}.`);
  }),

  comp("m-frac-quantite-1", 1, "Fraction simple d'une quantité", (c, r) => {
    const [nom, d] = unDe(r, [["la moitié", 2], ["le tiers", 3], ["le quart", 4], ["le cinquième", 5], ["le dixième", 10]] as const);
    const k = entier(r, 2, 15);
    const T = d * k;
    if (oui(r, 0.5)) return sNum(c, `Combien vaut ${nom} de ${T} ?`, k, 0, `Prendre ${nom} de ${T}, c'est diviser par ${d} : ${T} ÷ ${d} = ${k}.`);
    return sNum(c, `Dans un stade, il y a ${ecrire(T * 100)} places. 1/${d} des places est réservé aux visiteurs. Combien de places pour les visiteurs ?`, k * 100, 0, `1/${d} de ${ecrire(T * 100)}, c'est ${ecrire(T * 100)} ÷ ${d} = ${ecrire(k * 100)}.`);
  }),

  comp("m-pb-1", 1, "Petits problèmes de foot", (c, r) => {
    const t = entier(r, 0, 5);
    if (t === 0) {
      const a = entier(r, 3000, 38999);
      const b = entier(r, 2000, 30000);
      return sNum(c, `Un stade a vendu ${ecrire(a)} billets le samedi et ${ecrire(b)} billets le dimanche. Combien de billets en tout ?`, a + b, 0, `On ajoute : ${ecrire(a)} + ${ecrire(b)} = ${ecrire(a + b)}.`);
    }
    if (t === 1) {
      const S = entier(r, 30000, 80000);
      const v = entier(r, 10000, S - 2000);
      return sNum(c, `Un stade contient ${ecrire(S)} places. ${ecrire(v)} places sont occupées. Combien de places sont vides ?`, S - v, 0, `On enlève : ${ecrire(S)} − ${ecrire(v)} = ${ecrire(S - v)}. Vérification : ${ecrire(S - v)} + ${ecrire(v)} = ${ecrire(S)}.`);
    }
    if (t === 2) {
      const n = entier(r, 12, 48);
      const p = entier(r, 14, 35);
      return sNum(c, `Un club achète ${n} ballons à ${p} € chacun. Combien paie-t-il en tout ?`, n * p, 0, `${n} ballons à ${p} € : ${n} × ${p} = ${n * p} €.`, undefined, { unite: "€" });
    }
    if (t === 3) {
      const e = entier(r, 4, 12);
      const k = entier(r, 6, 18);
      return sNum(c, `Un entraîneur répartit ${e * k} joueurs en ${e} équipes égales. Combien de joueurs par équipe ?`, k, 0, `${e * k} ÷ ${e} = ${k}, car ${e} × ${k} = ${e * k}.`);
    }
    if (t === 4) {
      const b = entier(r, 5, 30);
      const n = entier(r, 5, 15);
      return sNum(c, `Un attaquant marque ${b} buts par saison pendant ${n} saisons. Combien de buts marque-t-il en tout ?`, b * n, 0, `${n} saisons de ${b} buts : ${n} × ${b} = ${b * n}.`);
    }
    const p = entier(r, 40, 60);
    const n = entier(r, 5, 12);
    const rest = entier(r, 1, p - 1);
    return sNum(c, `Un car a ${p} places. Il part avec ${n} cars pleins et ${rest} supporters de plus dans un petit bus. Combien de supporters partent en tout ?`, n * p + rest, 0, `${n} cars pleins : ${n} × ${p} = ${n * p}. On ajoute le petit bus : ${n * p} + ${rest} = ${n * p + rest}.`);
  }),

  // ================================================================ n = 2 : la 6e
  // ----- grands nombres
  comp("m-grands-nombres", 2, "Grands nombres : millions, comparer, arrondir", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const a = entier(r, 1, 999);
      const b = unDe(r, [0, entier(r, 1, 999)]);
      const e = unDe(r, [0, entier(r, 1, 999)]);
      const n = a * 1000000 + b * 1000 + e;
      const texte = `${a} ${plur(a, "million")}${b ? ` ${b} mille` : ""}${e ? ` ${e}` : ""}`;
      return sNum(c, `Écris en chiffres : **${texte}**`, n, 0, `${texte} s'écrit ${ecrire(n)}. Les millions, puis les milliers, puis les unités, en gardant les zéros qui manquent.`);
    }
    if (t === 1) {
      const a = entier(r, 1000000, 899999999);
      const s = String(a).split("");
      const i = entier(r, 1, s.length - 1);
      let j = entier(r, 1, s.length - 1);
      if (i === j) j = i === 1 ? 2 : i - 1;
      [s[i], s[j]] = [s[j], s[i]];
      let b = Number(s.join(""));
      if (b === a) b = a + 1000;
      const signe = a < b ? "<" : ">";
      return choix(c, `${ecrire(a)} … ${ecrire(b)}`, signe, SIGNES, `On compare les chiffres depuis la gauche : le premier chiffre qui change décide. ${ecrire(a)} ${signe} ${ecrire(b)}.`, r, "Quel signe faut-il mettre ?");
    }
    if (t === 2) {
      const n = entier(r, 10000, 999999);
      const [p, nom] = unDe(r, [[10, "à la dizaine près"], [100, "à la centaine près"], [1000, "au millier près"], [10000, "à la dizaine de milliers près"]] as const);
      const res = Math.floor((n + p / 2) / p) * p;
      const chiffre = Math.floor(n / (p / 10)) % 10;
      return sNum(c, `Un match a attiré ${ecrire(n)} spectateurs. Arrondis ce nombre ${nom}.`, res, 0, `On regarde le chiffre juste après : c'est ${chiffre}. ${chiffre >= 5 ? "5 ou plus : on arrondit au nombre du dessus" : "Moins de 5 : on garde le nombre du dessous"}. ${ecrire(n)} ≈ ${ecrire(res)}.`);
    }
    const base = entier(r, 100000, 800000);
    const vals = new Set<number>();
    while (vals.size < 4) vals.add(base + entier(r, 1, 9) * unDe(r, [10, 100, 1000, 10000]));
    const liste = [...vals];
    const grand = oui(r);
    const tri = [...liste].sort((x, y) => x - y);
    const bon = grand ? tri[3] : tri[0];
    return choix(c, `Quel est le plus ${grand ? "grand" : "petit"} nombre : ${liste.map(ecrire).join(" ; ")} ?`, ecrire(bon), liste.map(ecrire), `On compare les chiffres depuis la gauche, rang par rang. Le plus ${grand ? "grand" : "petit"} est ${ecrire(bon)}.`, r);
  }),

  // ----- décimaux
  comp("m-dec-comparer", 2, "Comparer et ranger des décimaux", (c, r) => {
    const t = entier(r, 0, 2);
    const e = entier(r, 0, 20);
    if (t === 0) {
      const a = e * 100 + entier(r, 1, 9) * 10;
      let b = e * 100 + entier(r, 1, 99);
      if (oui(r, 0.15)) b = a;
      const egal = a === b;
      const sa = fd(a, 2);
      const sb = egal ? fd(b, 2, true) : fd(b, 2);
      let gauche = sa;
      let droite = sb;
      let va = a;
      let vb = b;
      if (oui(r)) {
        gauche = sb;
        droite = sa;
        va = b;
        vb = a;
      }
      const signe = va < vb ? "<" : va > vb ? ">" : "=";
      return choix(c, `${gauche} … ${droite}`, signe, SIGNES, `On écrit les deux nombres avec autant de chiffres après la virgule : ${fd(va, 2, true)} et ${fd(vb, 2, true)}. Donc ${gauche} ${signe} ${droite}.`, r, "Quel signe faut-il mettre ?");
    }
    if (t === 1) {
      const vals = new Set<number>();
      while (vals.size < 4) vals.add(e * 100 + (oui(r) ? entier(r, 1, 9) * 10 : entier(r, 1, 99)));
      const liste = [...vals];
      const tri = [...liste].sort((x, y) => x - y);
      const apres = (v: number) => v % 100;
      const naif = [...liste].sort((x, y) => apres(x) - apres(y));
      const chaine = (l: number[]) => l.map((x) => fd(x, 2)).join(" < ");
      const perms = [melanger(r, liste), melanger(r, liste), melanger(r, liste)];
      return choix(c, `Range du plus petit au plus grand : ${melanger(r, liste).map((x) => fd(x, 2)).join(" ; ")}`, chaine(tri), [chaine([...tri].reverse()), chaine(naif), ...perms.map(chaine)], `On écrit les nombres avec 2 chiffres après la virgule : ${tri.map((x) => fd(x, 2, true)).join(" < ")}.`, r);
    }
    const vals = new Set<number>();
    while (vals.size < 4) vals.add(e * 100 + (oui(r) ? entier(r, 1, 9) * 10 : entier(r, 1, 99)));
    const liste = [...vals];
    const grand = oui(r);
    const tri = [...liste].sort((x, y) => x - y);
    const bon = grand ? tri[3] : tri[0];
    return choix(c, `Quel est le plus ${grand ? "grand" : "petit"} nombre : ${liste.map((x) => fd(x, 2)).join(" ; ")} ?`, fd(bon, 2), liste.map((x) => fd(x, 2)), `On écrit les nombres avec 2 chiffres après la virgule : ${liste.map((x) => fd(x, 2, true)).join(" ; ")}. Le plus ${grand ? "grand" : "petit"} est ${fd(bon, 2)}.`, r);
  }),

  comp("m-dec-encadrer", 2, "Encadrer un décimal", (c, r) => {
    if (oui(r)) {
      let v = entier(r, 120, 4999);
      if (v % 100 === 0) v++;
      const bas = Math.floor(v / 100) * 100;
      const f = (a: number, b: number) => `${fd(a, 2)} < ${fd(v, 2)} < ${fd(b, 2)}`;
      return choix(c, `Encadre ${fd(v, 2)} entre deux nombres entiers qui se suivent.`, f(bas, bas + 100), [f(bas + 100, bas + 200), f(bas - 100, bas), f(bas, bas + 200), f(bas + 200, bas + 300)], `${fd(v, 2)} est plus grand que ${fd(bas, 2)} et plus petit que ${fd(bas + 100, 2)}.`, r);
    }
    let v = entier(r, 120, 4999);
    if (v % 10 === 0) v++;
    const bas = Math.floor(v / 10) * 10;
    const f = (a: number, b: number) => `${fd(a, 2, true)} < ${fd(v, 2)} < ${fd(b, 2, true)}`;
    return choix(c, `Encadre ${fd(v, 2)} entre deux dixièmes qui se suivent.`, f(bas, bas + 10), [f(bas + 10, bas + 20), f(bas - 10, bas), f(bas, bas + 20), f(bas + 20, bas + 30)], `Les dixièmes autour de ${fd(v, 2)} : on garde un seul chiffre après la virgule, ${fd(bas, 2, true)} puis ${fd(bas + 10, 2, true)}.`, r);
  }),

  comp("m-dec-arrondir", 2, "Arrondir un décimal", (c, r) => {
    let v = entier(r, 1200, 99999);
    if (v % 10 === 0) v += entier(r, 1, 9);
    const k = entier(r, 0, 2);
    const p = 10 ** (3 - k);
    const R = Math.floor((v + p / 2) / p);
    const chiffre = Math.floor(v / (p / 10)) % 10;
    const nom = ["à l'unité près", "au dixième près", "au centième près"][k];
    return sNum(c, `Arrondis ${fd(v, 3, true)} ${nom}.`, R, k, `On regarde le chiffre juste après : c'est ${chiffre}. ${chiffre >= 5 ? "5 ou plus : on arrondit au supérieur" : "Moins de 5 : on garde le chiffre"}. ${fd(v, 3, true)} ≈ ${fd(R, k, true)}.`, undefined, { fixe: true });
  }),

  comp("m-dec-droite", 2, "Décimaux sur une droite graduée", (c, r) => {
    if (oui(r, 0.6)) {
      const N = unDe(r, [2, 4, 5, 10] as const);
      const pas = 100 / N;
      const e = entier(r, 0, 9);
      const k = entier(r, 1, N - 1);
      const v = e * 100 + k * pas;
      const nomPas = fd(pas, 2);
      return sNum(c, `Sur une droite graduée, l'unité est partagée en ${N} parts égales : on avance de ${nomPas} à chaque trait. Le point A est au ${k}${k === 1 ? "er" : "e"} trait après ${e}. Quelle est son abscisse ?`, v, 2, `Chaque trait vaut ${nomPas}. ${e} + ${k} × ${nomPas} = ${fd(v, 2)}.`);
    }
    const a = entier(r, 10, 90);
    const b = a + 2 * entier(r, 1, 8);
    const mid = (a + b) / 2;
    return sNum(c, `Quel nombre est exactement au milieu de ${fd(a, 1, true)} et ${fd(b, 1, true)} ?`, mid, 1, `Le milieu : on additionne puis on divise par 2. (${fd(a, 1, true)} + ${fd(b, 1, true)}) ÷ 2 = ${fd(a + b, 1, true)} ÷ 2 = ${fd(mid, 1, true)}.`);
  }),

  // ----- fractions
  comp("m-frac-quantite", 2, "Fraction d'une quantité", (c, r) => {
    const d = unDe(r, [3, 4, 5, 6, 8, 10]);
    const n = entier(r, 2, d - 1);
    const k = entier(r, 2, 15);
    const T = d * k;
    const aide = `On cherche d'abord 1/${d} : ${T} ÷ ${d} = ${k}. Puis ${n}/${d} = ${n} × ${k} = ${n * k}.`;
    const t = entier(r, 0, 3);
    if (t === 0) return sNum(c, `Calcule ${n}/${d} de ${T}.`, n * k, 0, aide);
    if (t === 1) return sNum(c, `Un joueur tente ${T} tirs à l'entraînement. Il en réussit les ${n}/${d}. Combien de tirs réussis ?`, n * k, 0, aide);
    if (t === 2) return sNum(c, `Un stade a ${ecrire(T * 100)} places. Les ${n}/${d} des places sont occupées. Combien de places occupées ?`, n * k * 100, 0, `On cherche d'abord 1/${d} : ${ecrire(T * 100)} ÷ ${d} = ${ecrire(k * 100)}. Puis ${n}/${d} = ${n} × ${ecrire(k * 100)} = ${ecrire(n * k * 100)}.`);
    return sNum(c, `Une équipe de ${T} supporters. Les ${n}/${d} portent une écharpe. Combien d'écharpes ?`, n * k, 0, aide);
  }),

  comp("m-frac-decimale", 2, "Fractions décimales et décimaux", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const den = unDe(r, [10, 100, 1000]);
      const d = logDix(den);
      const a = entier(r, 1, den * 4);
      return sNum(c, `${a}/${den} = …`, a, d, `${a}/${den}, c'est ${a} ${d === 1 ? "dixièmes" : d === 2 ? "centièmes" : "millièmes"}. On l'écrit ${fd(a, d, true)}.`, "Écris le nombre décimal.");
    }
    if (t === 1) {
      const d = entier(r, 1, 3);
      const v = dec(r, 1, 99, d);
      const bon = `${v}/${10 ** d}`;
      return choix(c, `Quelle fraction décimale est égale à ${fd(v, d, true)} ?`, bon, [`${v}/${10 ** (d + 1)}`, `${v}/${10 ** (d + 2)}`, `${v}/${10 ** Math.max(d - 1, 1)}`, `1/${v}`], `${fd(v, d, true)} a ${d} chiffre${d > 1 ? "s" : ""} après la virgule : on écrit ${v} divisé par 1 suivi de ${d} zéro${d > 1 ? "s" : ""}, donc ${bon}.`, r);
    }
    if (t === 2) {
      const u = entier(r, 1, 9);
      const di = entier(r, 1, 9);
      const ce = entier(r, 1, 9);
      return sNum(c, `${u} + ${di}/10 + ${ce}/100 = …`, u * 100 + di * 10 + ce, 2, `${di}/10, c'est ${di} dixièmes ; ${ce}/100, c'est ${ce} centièmes. Le nombre est ${fd(u * 100 + di * 10 + ce, 2)}.`);
    }
    const [n, d] = unDe(r, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [1, 20], [3, 20], [1, 25]] as const);
    const v = (n * 1000) / d;
    return sNum(c, `${n}/${d} = …`, v, 3, `On écrit une fraction décimale égale : ${n}/${d} = ${v}/1 000, soit ${fd(v, 3)}. (On a multiplié le haut et le bas par ${1000 / d}.)`, "Écris le nombre décimal.");
  }),

  comp("m-frac-droite", 2, "Fractions sur une demi-droite graduée", (c, r) => {
    const d = unDe(r, [2, 3, 4, 5, 6, 8, 10]);
    if (oui(r, 0.55)) {
      let k = entier(r, 1, 3 * d - 1);
      if (k % d === 0) k++;
      return choix(c, `Sur une demi-droite graduée, l'unité (de 0 à 1) est partagée en ${d} parts égales. Le point A est au ${k}${k === 1 ? "er" : "e"} trait après 0. Quelle est son abscisse ?`, `${k}/${d}`, [`${d}/${k}`, `${k}/${d + 1}`, `${k + 1}/${d}`, `${k - 1}/${d}`], `Chaque trait vaut 1/${d}. Au ${k}${k === 1 ? "er" : "e"} trait, on a ${k} fois 1/${d}, donc ${k}/${d}.`, r);
    }
    const k = entier(r, d + 1, 4 * d - 1);
    const f = Math.floor(k / d);
    const g = (x: number) => `entre ${x} et ${x + 1}`;
    return choix(c, `Entre quels entiers se trouve ${k}/${d} ?`, g(f), [g(f - 1), g(f + 1), g(f + 2), `entre ${k} et ${d}`], `${f} × ${d} = ${f * d} et ${(f + 1) * d} dépasse ${k}. Donc ${f} < ${k}/${d} < ${f + 1}.`, r);
  }),

  comp("m-frac-egales", 2, "Fractions égales", (c, r) => {
    const d = unDe(r, [2, 3, 4, 5, 6]);
    const n = entier(r, 1, d - 1);
    const k = entier(r, 2, 6);
    const t = entier(r, 0, 2);
    if (t === 0) return sNum(c, `${n}/${d} = …/${d * k}`, n * k, 0, `Pour passer de ${d} à ${d * k}, on multiplie par ${k}. On fait pareil en haut : ${n} × ${k} = ${n * k}.`, "Quel nombre manque ?");
    if (t === 1) return sNum(c, `${n}/${d} = ${n * k}/…`, d * k, 0, `Pour passer de ${n} à ${n * k}, on multiplie par ${k}. On fait pareil en bas : ${d} × ${k} = ${d * k}.`, "Quel nombre manque ?");
    return choix(c, `Quelle fraction est égale à ${n}/${d} ?`, `${n * k}/${d * k}`, [`${n + k}/${d + k}`, `${n * k}/${d}`, `${n}/${d * k}`, `${n + 1}/${d + 1}`], `On multiplie le haut et le bas par le même nombre : ${n}/${d} = ${n * k}/${d * k}. Ajouter le même nombre ne marche pas.`, r);
  }),

  comp("m-frac-comparer1", 2, "Comparer des fractions", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const b = entier(r, 3, 12);
      const a = oui(r, 0.15) ? b : entier(r, 1, 2 * b);
      const signe = a < b ? "<" : a > b ? ">" : "=";
      return choix(c, `${a}/${b} … 1`, signe, SIGNES, `1 = ${b}/${b}. Ici on a ${a} parts sur ${b}, donc ${a}/${b} ${signe} 1.`, r, "Quel signe faut-il mettre ?");
    }
    if (t === 1) {
      const d = entier(r, 5, 12);
      const haut = d + entier(r, 1, 6);
      const petits = melanger(r, Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3);
      return choix(c, "Quelle fraction est plus grande que 1 ?", `${haut}/${d}`, petits.map((x) => `${x}/${d}`), `Une fraction est plus grande que 1 quand le haut est plus grand que le bas : ${haut} > ${d}.`, r);
    }
    if (t === 2) {
      const n = entier(r, 1, 9);
      const d1 = entier(r, 2, 10);
      let d2 = entier(r, 2, 10);
      if (d1 === d2) d2 = d1 === 10 ? 9 : d1 + 1;
      const signe = d1 < d2 ? ">" : "<";
      return choix(c, `${n}/${d1} … ${n}/${d2}`, signe, SIGNES, `On prend le même nombre de parts, mais plus on coupe en beaucoup de parts, plus elles sont petites. Avec ${d1 < d2 ? d1 + " parts" : d2 + " parts"}, elles sont plus grandes, donc ${n}/${d1} ${signe} ${n}/${d2}.`, r, "Quel signe faut-il mettre ?");
    }
    const d = entier(r, 3, 12);
    const n = entier(r, 1, d - 1);
    if (2 * n === d) {
      return choix(c, `${n}/${d} … 1/2`, "=", SIGNES, `1/2 = ${n}/${d} car ${n} × 2 = ${d}.`, r, "Quel signe faut-il mettre ?");
    }
    const signe = 2 * n < d ? "<" : ">";
    return choix(c, `${n}/${d} … 1/2`, signe, SIGNES, `La moitié de ${d} est ${fd(d * 5, 1)}. Avec ${n} part${n > 1 ? "s" : ""} sur ${d}, on a ${2 * n < d ? "moins" : "plus"} de la moitié, donc ${n}/${d} ${signe} 1/2.`, r, "Quel signe faut-il mettre ?");
  }),

  comp("m-frac-decomp", 2, "Fractions plus grandes que 1", (c, r) => {
    const d = entier(r, 2, 8);
    const rr = entier(r, 1, d - 1);
    const qq = entier(r, 1, 4);
    const a = qq * d + rr;
    if (oui(r)) return sNum(c, `${a}/${d} = … + ${rr}/${d}`, qq, 0, `${qq} entier${qq > 1 ? "s" : ""}, c'est ${qq * d}/${d}. Donc ${a}/${d} = ${qq} + ${rr}/${d}.`, "Quel nombre manque ?");
    return sNum(c, `${qq} + ${rr}/${d} = …/${d}`, a, 0, `${qq} entier${qq > 1 ? "s" : ""}, c'est ${qq} × ${d}/${d} = ${qq * d}/${d}. On ajoute ${rr}/${d} : ${qq * d} + ${rr} = ${a}, donc ${a}/${d}.`, "Quel nombre manque ?");
  }),

  // ----- calcul mental
  comp("m-fois-10", 2, "Multiplier par 10, 100, 1 000", (c, r) => {
    const k = unDe(r, [10, 100, 1000]);
    const m = logDix(k);
    const d = unDe(r, [0, 1, 1, 2]);
    const v = d === 0 ? entier(r, 2, 999) : dec(r, 1, 99, d);
    if (oui(r, 0.7)) return sNum(c, `${fd(v, d, true)} × ${ecrire(k)} = …`, v * k, d, `Multiplier par ${ecrire(k)}, c'est décaler la virgule de ${m} rang${m > 1 ? "s" : ""} vers la droite (on ajoute des zéros si besoin) : ${fd(v, d, true)} × ${ecrire(k)} = ${fd(v * k, d)}.`);
    return sNum(c, `${fd(v, d, true)} × … = ${fd(v * k, d)}`, k, 0, `Les chiffres ont été décalés de ${m} rang${m > 1 ? "s" : ""} vers la gauche : on a multiplié par ${ecrire(k)}.`, "Quel nombre manque ?");
  }),

  comp("m-div-10", 2, "Diviser par 10, 100, 1 000", (c, r) => {
    const k = unDe(r, [10, 100, 1000]);
    const m = logDix(k);
    const d = unDe(r, [0, 0, 1, 2]);
    const v = d === 0 ? entier(r, 2, 9999) : dec(r, 1, 99, d);
    return sNum(c, `${fd(v, d, true)} ÷ ${ecrire(k)} = …`, v, d + m, `Diviser par ${ecrire(k)}, c'est décaler la virgule de ${m} rang${m > 1 ? "s" : ""} vers la gauche : ${fd(v, d, true)} ÷ ${ecrire(k)} = ${fd(v, d + m)}.`);
  }),

  comp("m-mult-malin", 2, "Calcul malin : × 5, × 25, × 50…", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const a = 2 * entier(r, 6, 60);
      return sNum(c, `${a} × 5 = …`, a * 5, 0, `Multiplier par 5, c'est multiplier par 10 puis diviser par 2 : ${a} × 10 = ${a * 10}, et ${a * 10} ÷ 2 = ${a * 5}.`);
    }
    if (t === 1) {
      const a = 2 * entier(r, 3, 40);
      return sNum(c, `${a} × 50 = …`, a * 50, 0, `Multiplier par 50, c'est multiplier par 100 puis diviser par 2 : ${a} × 100 = ${ecrire(a * 100)}, et ${ecrire(a * 100)} ÷ 2 = ${ecrire(a * 50)}.`);
    }
    if (t === 2) {
      const a = 4 * entier(r, 3, 30);
      return sNum(c, `${a} × 25 = …`, a * 25, 0, `Multiplier par 25, c'est diviser par 4 puis multiplier par 100 : ${a} ÷ 4 = ${a / 4}, et ${a / 4} × 100 = ${ecrire(a * 25)}.`);
    }
    if (t === 3) {
      const a = entier(r, 12, 99);
      return sNum(c, `${a} × 4 = …`, a * 4, 0, `Multiplier par 4, c'est doubler deux fois : le double de ${a} est ${2 * a}, le double de ${2 * a} est ${4 * a}.`);
    }
    const a = entier(r, 12, 99);
    return sNum(c, `${a} × 9 = …`, a * 9, 0, `Multiplier par 9, c'est multiplier par 10 puis enlever le nombre : ${a} × 10 = ${a * 10}, et ${a * 10} − ${a} = ${a * 9}.`);
  }),

  comp("m-complements-dec", 2, "Compléments avec des décimaux", (c, r) => {
    const N = unDe(r, [1, 2, 5, 10, 100]);
    const d = unDe(r, [1, 2]);
    const v = dec(r, 0, Math.min(N - 1, 99), d);
    const tot = N * 10 ** d;
    if (v >= tot) return sNum(c, `1 − 0,5 = …`, 5, 1, `0,5 + 0,5 = 1, donc 1 − 0,5 = 0,5.`);
    if (oui(r)) return sNum(c, `${N} − ${fd(v, d, true)} = …`, tot - v, d, `${fd(v, d, true)} + ${fd(tot - v, d)} = ${N}, donc ${N} − ${fd(v, d, true)} = ${fd(tot - v, d)}. On complète jusqu'à ${N}.`);
    return sNum(c, `${fd(v, d, true)} + … = ${N}`, tot - v, d, `${N} − ${fd(v, d, true)} = ${fd(tot - v, d)}. On cherche ce qu'il manque pour arriver à ${N}.`, "Quel nombre manque ?");
  }),

  comp("m-fois-pas", 2, "Opérations avec des décimaux dans la tête", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const a = dec(r, 1, 9, 1);
      const b = dec(r, 1, 9, 1);
      return sNum(c, `${fd(a, 1, true)} + ${fd(b, 1, true)} = …`, a + b, 1, `On ajoute les dixièmes : ${a} dixièmes + ${b} dixièmes = ${a + b} dixièmes, soit ${fd(a + b, 1)}.`);
    }
    if (t === 1) {
      const b = dec(r, 1, 9, 1);
      const a = b + entier(r, 5, 80);
      return sNum(c, `${fd(a, 1, true)} − ${fd(b, 1, true)} = …`, a - b, 1, `On compte en dixièmes : ${a} dixièmes − ${b} dixièmes = ${a - b} dixièmes, soit ${fd(a - b, 1)}.`);
    }
    const a = entier(r, 2, 9);
    const b = entier(r, 2, 9);
    return sNum(c, `${a} × ${fd(b, 1, true)} = …`, a * b, 1, `${a} × ${b} = ${a * b}, et on compte en dixièmes : ${a} × ${fd(b, 1)} = ${fd(a * b, 1)}.`);
  }),

  // ----- opérations posées avec des décimaux
  comp("m-add-dec", 2, "Additionner des décimaux", (c, r) => {
    const d1 = entier(r, 1, 2);
    const d2 = entier(r, 1, 2);
    const v1 = dec(r, 2, 60, d1);
    const v2 = dec(r, 1, 40, d2);
    const D = Math.max(d1, d2);
    const s1 = v1 * 10 ** (D - d1);
    const s2 = v2 * 10 ** (D - d2);
    const t = entier(r, 0, 2);
    const a1 = fd(v1, d1, true);
    const a2 = fd(v2, d2, true);
    const aide = `On aligne les virgules : ${fd(s1, D, true)} + ${fd(s2, D, true)} = ${fd(s1 + s2, D)}.`;
    if (t === 0) return sNum(c, `Un joueur a couru ${a1} km en première mi-temps et ${a2} km en seconde. Combien de kilomètres en tout ?`, s1 + s2, D, aide, "Écris le résultat avec une virgule.", { unite: "km" });
    if (t === 1) return sNum(c, `Tu achètes un ballon à ${a1} € et un sifflet à ${a2} €. Combien paies-tu en tout ?`, s1 + s2, D, aide, "Écris le résultat avec une virgule.", { unite: "€" });
    return sNum(c, `${a1} + ${a2} = …`, s1 + s2, D, aide, "Pose le calcul en alignant les virgules.");
  }),

  comp("m-sous-dec", 2, "Soustraire des décimaux", (c, r) => {
    const d1 = entier(r, 0, 2);
    const d2 = entier(r, 1, 2);
    const D = Math.max(d1, d2);
    const v2 = dec(r, 1, 40, d2);
    const s2 = v2 * 10 ** (D - d2);
    const v1 = d1 === 0 ? entier(r, 41, 90) : dec(r, 41, 90, d1);
    const s1 = v1 * 10 ** (D - d1);
    const res = s1 - s2;
    const a1 = fd(v1, d1, true);
    const a2 = fd(v2, d2, true);
    const aide = `On aligne les virgules : ${fd(s1, D, true)} − ${fd(s2, D, true)} = ${fd(res, D)}. Vérification : ${fd(res, D)} + ${fd(s2, D)} = ${fd(s1, D)}.`;
    if (oui(r, 0.4)) return sNum(c, `Un billet de match coûte ${a2} €. Tu paies avec ${a1} €. Combien te rend-on ?`, res, D, aide, "Écris le résultat avec une virgule.", { unite: "€" });
    return sNum(c, `${a1} − ${a2} = …`, res, D, aide, "Pose le calcul en alignant les virgules.");
  }),

  comp("m-mult-dec", 2, "Multiplier un décimal par un entier", (c, r) => {
    const d = entier(r, 1, 2);
    const v = dec(r, 1, 30, d);
    const b = entier(r, 3, 12);
    const aide = `On multiplie sans la virgule : ${v} × ${b} = ${ecrire(v * b)}. Puis on remet ${d} chiffre${d > 1 ? "s" : ""} après la virgule : ${fd(v * b, d)}.`;
    if (oui(r, 0.45)) {
      const nom = unDe(r, ["maillots", "écharpes", "ballons", "gourdes"]);
      return sNum(c, `Tu achètes ${b} ${nom} à ${fd(v, d, true)} € pièce. Combien paies-tu ?`, v * b, d, aide, "Écris le résultat avec une virgule.", { unite: "€" });
    }
    return sNum(c, `${fd(v, d, true)} × ${b} = …`, v * b, d, aide, "Pose le calcul sur une feuille.");
  }),

  comp("m-div-dec", 2, "Division décimale", (c, r) => {
    const b = unDe(r, [2, 4, 5, 8, 20, 25]);
    let a = entier(r, 3, 99);
    if (a % b === 0) a++;
    const v = (a * 1000) / b;
    const qq = Math.floor(a / b);
    const rr = a - qq * b;
    const aide = `${a} = ${b} × ${qq} + ${rr}. On met une virgule au quotient et on continue la division avec des zéros : ${a} ÷ ${b} = ${fd(v, 3)}. Vérification : ${fd(v, 3)} × ${b} = ${a}.`;
    if (oui(r, 0.4)) return sNum(c, `${a} m de ruban sont coupés en ${b} morceaux égaux. Quelle est la longueur d'un morceau ?`, v, 3, aide, undefined, { unite: "m" });
    return sNum(c, `${a} ÷ ${b} = …`, v, 3, aide, "Le résultat est un nombre décimal.");
  }),

  // ----- multiples, diviseurs, critères
  comp("m-multiples", 2, "Les multiples", (c, r) => {
    const k = entier(r, 3, 12);
    const t = entier(r, 0, 2);
    if (t === 0) {
      const m = entier(r, 3, 15);
      const bon = k * m;
      const autres = [bon + 1, bon - 1, bon + 2, bon - 2].filter((x) => x % k !== 0).map(String);
      return choix(c, `Lequel de ces nombres est un multiple de ${k} ?`, String(bon), autres, `Un multiple de ${k} est dans la table de ${k} : ${k} × ${m} = ${bon}.`, r);
    }
    if (t === 1) {
      const N = entier(r, 20, 200);
      const res = (Math.floor(N / k) + 1) * k;
      return sNum(c, `Quel est le plus petit multiple de ${k} plus grand que ${N} ?`, res, 0, `${N} ÷ ${k} donne ${Math.floor(N / k)} (${k} × ${Math.floor(N / k)} = ${k * Math.floor(N / k)}, ce n'est pas plus grand que ${N}). Le multiple suivant est ${k} × ${Math.floor(N / k) + 1} = ${res}.`);
    }
    const N = entier(r, 30, 100);
    const kk = entier(r, 3, 9);
    return sNum(c, `Combien y a-t-il de multiples de ${kk} entre 1 et ${N} (${N} compris) ?`, Math.floor(N / kk), 0, `${kk} × ${Math.floor(N / kk)} = ${kk * Math.floor(N / kk)} ne dépasse pas ${N}, mais ${kk} × ${Math.floor(N / kk) + 1} = ${kk * (Math.floor(N / kk) + 1)} le dépasse. Il y en a ${Math.floor(N / kk)}.`);
  }),

  comp("m-diviseurs", 2, "Les diviseurs", (c, r) => {
    const N = unDe(r, [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 80, 84, 90, 96, 100]);
    const divs: number[] = [];
    for (let i = 1; i <= N; i++) if (N % i === 0) divs.push(i);
    const t = entier(r, 0, 2);
    if (t === 0) {
      const bon = unDe(r, divs.filter((x) => x > 1 && x < N));
      const autres = Array.from({ length: N - 2 }, (_, i) => i + 2).filter((x) => N % x !== 0).sort((x, y) => Math.abs(x - bon) - Math.abs(y - bon)).slice(0, 5).map(String);
      return choix(c, `Lequel de ces nombres est un diviseur de ${N} ?`, String(bon), autres, `${N} ÷ ${bon} = ${N / bon}, sans reste : ${bon} est un diviseur de ${N}.`, r);
    }
    if (t === 1) return sNum(c, `Combien le nombre ${N} a-t-il de diviseurs ?`, divs.length, 0, `Les diviseurs de ${N} sont : ${divs.join(", ")}. Il y en a ${divs.length}.`, "Compte aussi 1 et le nombre lui-même.");
    const liste = (l: number[]) => l.join(", ");
    const milieu = divs.filter((x) => x > 1 && x < N);
    const faux = [Math.floor(N / 2) + 1, N - 1, 7, 11, 13].find((x) => x >= 2 && x < N && N % x !== 0) as number;
    const autres = [liste(divs.filter((x) => x !== milieu[0])), liste([...divs, faux].sort((x, y) => x - y)), liste(divs.filter((x) => x !== N)), liste(divs.filter((x) => x !== 1))];
    return choix(c, `Quels sont tous les diviseurs de ${N} ?`, liste(divs), autres, `On teste les nombres un par un : ${divs.map((x) => `${N} ÷ ${x} = ${N / x}`).join(" ; ")}. Les diviseurs sont ${liste(divs)}.`, r);
  }),

  comp("m-criteres", 2, "Divisible par 2, 3, 5, 9, 10", (c, r) => {
    const k = unDe(r, [2, 3, 5, 9, 10]);
    const regle: Record<number, string> = {
      2: "Un nombre est divisible par 2 s'il finit par 0, 2, 4, 6 ou 8.",
      3: "Un nombre est divisible par 3 si la somme de ses chiffres est dans la table de 3.",
      5: "Un nombre est divisible par 5 s'il finit par 0 ou 5.",
      9: "Un nombre est divisible par 9 si la somme de ses chiffres est dans la table de 9.",
      10: "Un nombre est divisible par 10 s'il finit par 0.",
    };
    const t = entier(r, 0, 2);
    const detail = (n: number) => {
      const ch = String(n).split("").map(Number);
      const s = ch.reduce((a, b) => a + b, 0);
      if (k === 3 || k === 9) return `${ch.join(" + ")} = ${s}, et ${s} ${s % k === 0 ? "est" : "n'est pas"} dans la table de ${k}.`;
      return `${ecrire(n)} finit par ${n % 10}.`;
    };
    if (t === 0) {
      const base = k * entier(r, Math.ceil(100 / k), Math.floor(9999 / k));
      const autres = [base + 1, base + 2, base - 1, base - 2, base + 3, base - 3, base + 4].filter((x) => x % k !== 0).map(ecrire);
      return choix(c, `Lequel de ces nombres est divisible par ${k} ?`, ecrire(base), autres, `${regle[k]} ${detail(base)}`, r);
    }
    if (t === 1) {
      const m = k * entier(r, Math.ceil(100 / k), Math.floor(9999 / k));
      const n = oui(r) ? m : m + entier(r, 1, k - 1);
      const ok = n % k === 0;
      return choix(c, `${ecrire(n)} est-il divisible par ${k} ?`, ok ? "Oui" : "Non", ["Oui", "Non"], `${regle[k]} ${detail(n)}`, r);
    }
    for (let essai = 0; essai < 100; essai++) {
      const ch = [entier(r, 1, 9), entier(r, 0, 9), entier(r, 0, 9), entier(r, 0, 9)];
      const pos = entier(r, 1, 3);
      const s = ch.reduce((a, b, i) => (i === pos ? a : a + b), 0);
      const x = (9 - (s % 9)) % 9;
      if (x === 0) continue;
      const affiche = ch.map((d, i) => (i === pos ? "?" : String(d))).join("");
      return sNum(c, `Quel chiffre faut-il mettre à la place de ? pour que ${affiche} soit divisible par 9 ?`, x, 0, `La somme des chiffres doit être dans la table de 9. Les chiffres connus font ${s}, et ${s} + ${x} = ${s + x} = ${(s + x) / 9} × 9.`);
    }
    return sNum(c, `Quel chiffre faut-il mettre à la place de ? pour que 4?5 soit divisible par 9 ?`, 0, 0, `4 + 5 = 9 : il faut ajouter 0 (ou 9).`);
  }),

  // ----- proportionnalité
  comp("m-prop-tableau", 2, "Proportionnalité : tableau, prix", (c, r) => {
    const [, pl] = unDe(r, [["billet", "billets"], ["maillot", "maillots"], ["ballon", "ballons"], ["écharpe", "écharpes"], ["gourde", "gourdes"], ["sifflet", "sifflets"]] as const);
    const u = entier(r, 4, 45);
    const n1 = entier(r, 2, 9);
    let n2 = entier(r, 2, 20);
    if (n2 === n1) n2 = n1 + 1;
    const t = entier(r, 0, 2);
    if (t === 0) return sNum(c, `${n1} ${pl} coûtent ${n1 * u} €. Combien coûtent ${n2} ${pl} au même prix ?`, n2 * u, 0, `Une seule pièce coûte ${n1 * u} ÷ ${n1} = ${u} €. Donc ${n2} ${pl} coûtent ${n2} × ${u} = ${n2 * u} €.`, undefined, { unite: "€" });
    if (t === 1) {
      let n3 = entier(r, 2, 20);
      if (n3 === n1 || n3 === n2) n3 = 21;
      return sNum(c, `Voici un tableau de proportionnalité. Nombre de ${pl} : ${n1} | ${n2} | ${n3}. Prix en euros : ${n1 * u} | ${n2 * u} | … Quel nombre manque ?`, n3 * u, 0, `Le coefficient est ${n1 * u} ÷ ${n1} = ${u}. On multiplie le nombre de ${pl} par ${u} : ${n3} × ${u} = ${n3 * u}.`);
    }
    const k = entier(r, 2, 6);
    return sNum(c, `${n1} ${pl} coûtent ${n1 * u} €. Combien coûtent ${k * n1} ${pl} ?`, k * n1 * u, 0, `${k * n1} = ${n1} × ${k} : il y a ${k} fois plus de ${pl}, donc le prix est ${k} fois plus grand : ${n1 * u} × ${k} = ${k * n1 * u} €.`, undefined, { unite: "€" });
  }),

  comp("m-prop-reconnaitre", 2, "Reconnaître la proportionnalité", (c, r) => {
    const u = entier(r, 2, 9);
    const x2 = unDe(r, [2, 3, 4]);
    let x3 = unDe(r, [5, 6, 8]);
    if (x3 === x2) x3 = 7;
    const prop = oui(r);
    const sup = entier(r, 2, 8);
    const y = (x: number) => (prop ? u * x : u * x + sup);
    const intro = prop ? `Un billet de match coûte ${u} €. Nombre de billets : 1 | ${x2} | ${x3}.` : `Le club demande ${sup} € pour la carte d'adhérent, puis ${u} € par séance. Nombre de séances : 1 | ${x2} | ${x3}.`;
    return choix(c, `${intro} Prix payé en euros : ${y(1)} | ${y(x2)} | ${y(x3)}. Est-ce un tableau de proportionnalité ?`, prop ? "Oui" : "Non", ["Oui", "Non"], prop ? `Pour 1 : ${y(1)} €. Pour ${x2} : ${x2} × ${y(1)} = ${y(x2)}. Pour ${x3} : ${x3} × ${y(1)} = ${y(x3)}. On multiplie toujours par ${y(1)} : c'est proportionnel.` : `Si c'était proportionnel, pour ${x2} séances on paierait ${x2} × ${y(1)} = ${x2 * y(1)} €. Mais on paie ${y(x2)} €. Ce n'est pas proportionnel.`, r);
  }),

  comp("m-echelle", 2, "Plans et échelles : 1 cm pour … m", (c, r) => {
    const D = unDe(r, [2, 4, 5, 10, 20, 25, 50]);
    if (oui(r, 0.6)) {
      const v = entier(r, 12, 300);
      return sNum(c, `Sur un plan, 1 cm représente ${D} m. Un chemin mesure ${fd(v, 1, true)} cm sur le plan. Quelle est sa longueur réelle ?`, v * D, 1, `Chaque centimètre du plan vaut ${D} m : ${fd(v, 1, true)} × ${D} = ${fd(v * D, 1)} m.`, undefined, { unite: "m" });
    }
    const k = entier(r, 3, 40);
    return sNum(c, `Sur un plan, 1 cm représente ${D} m. Un sentier mesure ${ecrire(k * D)} m en vrai. Combien mesure-t-il sur le plan ?`, k, 0, `${ecrire(k * D)} ÷ ${D} = ${k}, car ${D} m en vrai font 1 cm sur le plan.`, undefined, { unite: "cm" });
  }),

  comp("m-pourcentage", 2, "Pourcentages : 10 %, 25 %, 50 %", (c, r) => {
    const p = unDe(r, [10, 25, 50] as const);
    const u = p === 10 ? 10 : p === 25 ? 4 : 2;
    const x = (max: number) => u * entier(r, Math.ceil(30 / u), Math.floor(max / u));
    const regle = p === 10 ? "10 % = 1/10 : on divise par 10" : p === 25 ? "25 % = 1/4 : on divise par 4" : "50 % = la moitié : on divise par 2";
    const t = entier(r, 0, 2);
    if (t === 0) {
      const v = x(500);
      return sNum(c, `Calcule ${p} % de ${v}.`, (v * p) / 100, 0, `${regle}. ${v} ÷ ${100 / p} = ${(v * p) / 100}.`);
    }
    if (t === 1) {
      const v = x(400) * 100;
      return sNum(c, `Un stade de ${ecrire(v)} places est rempli à ${p} %. Combien de supporters sont présents ?`, (v * p) / 100, 0, `${regle}. ${ecrire(v)} ÷ ${100 / p} = ${ecrire((v * p) / 100)}.`);
    }
    const v = x(120);
    return sNum(c, `Un maillot coûte ${v} €. Il est réduit de ${p} %. Combien le paies-tu ?`, v - (v * p) / 100, 0, `${regle} : la réduction est de ${(v * p) / 100} €. On paie ${v} − ${(v * p) / 100} = ${v - (v * p) / 100} €.`, undefined, { unite: "€" });
  }),

  comp("m-prop-pb", 2, "Proportionnalité : prix unitaire", (c, r) => {
    const u = entier(r, 85, 450);
    const n1 = entier(r, 2, 8);
    let n2 = entier(r, 9, 20);
    if (n2 === n1) n2++;
    const [sing, pl] = unDe(r, [["bouteille d'eau", "bouteilles d'eau"], ["gourde", "gourdes"], ["ballon", "ballons"], ["barre de céréales", "barres de céréales"]] as const);
    if (oui(r, 0.7)) return sNum(c, `${n1} ${pl} coûtent ${fd(n1 * u, 2, true)} €. Combien coûtent ${n2} ${pl} ?`, n2 * u, 2, `Prix d'une ${sing} : ${fd(n1 * u, 2, true)} ÷ ${n1} = ${fd(u, 2, true)} €. Pour ${n2} : ${n2} × ${fd(u, 2, true)} = ${fd(n2 * u, 2, true)} €.`, "Écris le résultat avec une virgule.", { fixe: true, unite: "€" });
    return sNum(c, `${n1} ${pl} coûtent ${fd(n1 * u, 2, true)} €. Quel est le prix d'une pièce ?`, u, 2, `${fd(n1 * u, 2, true)} ÷ ${n1} = ${fd(u, 2, true)} €. Vérification : ${n1} × ${fd(u, 2, true)} = ${fd(n1 * u, 2, true)} €.`, "Écris le résultat avec une virgule.", { fixe: true, unite: "€" });
  }),

  // ----- grandeurs et mesures
  conversions("m-conv-longueurs", 2, "Convertir des longueurs", [{ nom: "km", e: 6 }, { nom: "m", e: 3 }, { nom: "dm", e: 2 }, { nom: "cm", e: 1 }, { nom: "mm", e: 0 }]),
  conversions("m-conv-masses", 2, "Convertir des masses", [{ nom: "t", e: 9 }, { nom: "kg", e: 6 }, { nom: "g", e: 3 }, { nom: "mg", e: 0 }]),
  conversions("m-conv-contenances", 2, "Convertir des contenances", [{ nom: "L", e: 3 }, { nom: "dL", e: 2 }, { nom: "cL", e: 1 }, { nom: "mL", e: 0 }]),

  comp("m-perimetre", 2, "Le périmètre", (c, r) => {
    const t = entier(r, 0, 3);
    const dd = oui(r, 0.3) ? 1 : 0;
    const a = dd ? dec(r, 3, 40, 1) : entier(r, 3, 60);
    const b = dd ? dec(r, 2, 30, 1) : entier(r, 2, 40);
    const f = (v: number) => fd(v, dd, true);
    if (t === 0) return sNum(c, `Un terrain de futsal mesure ${f(a)} m de long et ${f(b)} m de large. Quel est son périmètre ?`, 2 * (a + b), dd, `Le périmètre, c'est le tour : 2 × (${f(a)} + ${f(b)}) = 2 × ${fd(a + b, dd)} = ${fd(2 * (a + b), dd)} m.`, undefined, { unite: "m" });
    if (t === 1) return sNum(c, `Un carré a des côtés de ${f(a)} cm. Quel est son périmètre ?`, 4 * a, dd, `Le carré a 4 côtés égaux : 4 × ${f(a)} = ${fd(4 * a, dd)} cm.`, undefined, { unite: "cm" });
    if (t === 2) {
      const e = dd ? dec(r, 3, 30, 1) : entier(r, 3, 40);
      return sNum(c, `Un triangle a des côtés de ${f(a)} cm, ${f(b)} cm et ${f(e)} cm. Quel est son périmètre ?`, a + b + e, dd, `On additionne les trois côtés : ${f(a)} + ${f(b)} + ${f(e)} = ${fd(a + b + e, dd)} cm.`, undefined, { unite: "cm" });
    }
    return sNum(c, `Un losange a un côté de ${f(a)} cm. Quel est son périmètre ?`, 4 * a, dd, `Un losange a 4 côtés égaux : 4 × ${f(a)} = ${fd(4 * a, dd)} cm.`, undefined, { unite: "cm" });
  }),

  comp("m-aire-rect", 2, "Aire du rectangle et du carré", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const L = entier(r, 90, 120);
      const l = entier(r, 45, 90);
      return sNum(c, `Un terrain de football mesure ${L} m de long et ${l} m de large. Quelle est son aire ?`, L * l, 0, `Aire du rectangle = longueur × largeur = ${L} × ${l} = ${ecrire(L * l)} m².`, undefined, { unite: "m²" });
    }
    if (t === 1) {
      const a = entier(r, 3, 25);
      return sNum(c, `Un carré a des côtés de ${a} cm. Quelle est son aire ?`, a * a, 0, `Aire du carré = côté × côté = ${a} × ${a} = ${a * a} cm².`, undefined, { unite: "cm²" });
    }
    if (t === 2) {
      const v = dec(r, 2, 12, 1);
      const b = entier(r, 2, 9);
      return sNum(c, `Un rectangle mesure ${fd(v, 1, true)} m sur ${b} m. Quelle est son aire ?`, v * b, 1, `Aire = ${fd(v, 1, true)} × ${b} = ${fd(v * b, 1)} m².`, undefined, { unite: "m²" });
    }
    if (t === 3) {
      const L = entier(r, 5, 30);
      const l = entier(r, 3, 20);
      return sNum(c, `Un rectangle a une aire de ${L * l} cm² et une longueur de ${L} cm. Quelle est sa largeur ?`, l, 0, `Aire = longueur × largeur, donc largeur = aire ÷ longueur = ${L * l} ÷ ${L} = ${l} cm.`, undefined, { unite: "cm" });
    }
    const L = entier(r, 12, 40);
    const l = entier(r, 6, 25);
    return choix(c, `Un rectangle mesure ${L} cm sur ${l} cm. Lequel de ces calculs donne son aire ?`, `${L} × ${l}`, [`${L} + ${l}`, `2 × (${L} + ${l})`, `${L} × ${L}`, `${L} × ${l} ÷ 2`], `L'aire est la surface à l'intérieur : longueur × largeur = ${L} × ${l}. Le calcul 2 × (${L} + ${l}) donne le périmètre.`, r);
  }),

  comp("m-aire-tri", 2, "Aire du triangle rectangle", (c, r) => {
    const a = entier(r, 3, 20);
    const b = entier(r, 3, 20);
    if (oui(r, 0.35)) {
      const A = entier(r, 2, 8) * 10;
      const B = entier(r, 2, 8) * 10;
      return sNum(c, `Un fanion en forme de triangle rectangle a deux côtés de l'angle droit qui mesurent ${A} cm et ${B} cm. Quelle est son aire ?`, (A * B) / 2, 0, `Un triangle rectangle est la moitié d'un rectangle : ${A} × ${B} ÷ 2 = ${ecrire(A * B)} ÷ 2 = ${ecrire((A * B) / 2)} cm².`, undefined, { unite: "cm²" });
    }
    return sNum(c, `Un triangle rectangle a deux côtés de l'angle droit qui mesurent ${a} cm et ${b} cm. Quelle est son aire ?`, a * b * 5, 1, `Un triangle rectangle est la moitié d'un rectangle de ${a} cm sur ${b} cm : ${a} × ${b} ÷ 2 = ${a * b} ÷ 2 = ${fd(a * b * 5, 1)} cm².`, undefined, { unite: "cm²" });
  }),

  comp("m-cercle", 2, "Le cercle : rayon, diamètre, périmètre", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const rayon = entier(r, 2, 30);
      return sNum(c, `Un cercle a un rayon de ${rayon} cm. Quel est son diamètre ?`, 2 * rayon, 0, `Le diamètre est le double du rayon : ${rayon} × 2 = ${2 * rayon} cm.`, undefined, { unite: "cm" });
    }
    if (t === 1) {
      const dia = 2 * entier(r, 2, 25);
      return sNum(c, `Un cercle a un diamètre de ${dia} cm. Quel est son rayon ?`, dia / 2, 0, `Le rayon est la moitié du diamètre : ${dia} ÷ 2 = ${dia / 2} cm.`, undefined, { unite: "cm" });
    }
    if (t === 2) {
      const dia = entier(r, 2, 20);
      return sNum(c, `Un cercle a un diamètre de ${dia} cm. Quel est son périmètre ? (prends π ≈ 3,14)`, 314 * dia, 2, `Périmètre du cercle = 3,14 × diamètre = 3,14 × ${dia} = ${fd(314 * dia, 2)} cm.`, undefined, { unite: "cm" });
    }
    if (t === 3) {
      const rayon = entier(r, 2, 15);
      return sNum(c, `Un cercle a un rayon de ${rayon} cm. Quel est son périmètre ? (prends π ≈ 3,14)`, 628 * rayon, 2, `Le diamètre vaut ${rayon} × 2 = ${2 * rayon} cm. Périmètre = 3,14 × ${2 * rayon} = ${fd(628 * rayon, 2)} cm.`, undefined, { unite: "cm" });
    }
    const P = 314 * 183;
    const R = Math.floor((P + 50) / 100);
    return sNum(c, `Le rond central d'un terrain de football est un cercle de rayon 9,15 m. Quel est son périmètre, arrondi au dixième ? (prends π ≈ 3,14)`, R, 1, `Le diamètre est 2 × 9,15 = 18,3 m. Périmètre = 3,14 × 18,3 = ${fd(P, 3)} m. Arrondi au dixième : ${fd(R, 1, true)} m.`, undefined, { fixe: true, unite: "m" });
  }),

  comp("m-durees", 2, "Heures, minutes, secondes", (c, r) => {
    const t = entier(r, 0, 5);
    if (t === 0) {
      const h = entier(r, 1, 5);
      const m = entier(r, 5, 55);
      return sNum(c, `${h} h ${m} min = … min`, 60 * h + m, 0, `1 h = 60 min. ${h} h = ${60 * h} min, et on ajoute ${m} min : ${60 * h + m} min.`, undefined, { unite: "min" });
    }
    if (t === 1) {
      let N = entier(r, 70, 359);
      if (N % 60 === 0) N++;
      const h = Math.floor(N / 60);
      const m = N % 60;
      const f = (x: number, y: number) => `${x} h ${y} min`;
      const bon = f(h, m);
      return choix(c, `${N} min = …`, bon, [f(Math.floor(N / 100), N % 100), f(h + 1, m), f(h, Math.min(59, Math.abs(60 - m))), f(m, h)], `${N} ÷ 60 : ${h} × 60 = ${60 * h}, il reste ${N} − ${60 * h} = ${m}. Donc ${bon}.`, r);
    }
    if (t === 2) {
      const m = entier(r, 1, 9);
      const s = entier(r, 5, 55);
      return sNum(c, `${m} min ${s} s = … s`, 60 * m + s, 0, `1 min = 60 s. ${m} min = ${60 * m} s, et on ajoute ${s} s : ${60 * m + s} s.`, undefined, { unite: "s" });
    }
    if (t === 3) {
      let N = entier(r, 70, 599);
      if (N % 60 === 0) N++;
      const m = Math.floor(N / 60);
      const s = N % 60;
      const f = (x: number, y: number) => `${x} min ${y} s`;
      const bon = f(m, s);
      return choix(c, `${N} s = …`, bon, [f(Math.floor(N / 100), N % 100), f(m + 1, s), f(m, Math.min(59, Math.abs(60 - s))), f(s, m)], `${m} × 60 = ${60 * m}, il reste ${N} − ${60 * m} = ${s}. Donc ${bon}.`, r);
    }
    if (t === 4) {
      const v = unDe(r, [25, 50, 75, 100, 125, 150, 175, 225, 250]);
      return sNum(c, `${fd(v, 2)} h = … min`, (v * 60) / 100, 0, `0,25 h est un quart d'heure, soit 15 min. ${fd(v, 2)} h = ${v / 25} × 15 min = ${(v * 60) / 100} min.`, undefined, { unite: "min" });
    }
    const d = unDe(r, [2, 3, 4, 5, 6, 10, 12]);
    const n = entier(r, 1, d - 1);
    return sNum(c, `Combien de minutes font ${n}/${d} d'heure ?`, (60 / d) * n, 0, `1/${d} d'heure = 60 ÷ ${d} = ${60 / d} min. Donc ${n}/${d} d'heure = ${n} × ${60 / d} = ${(60 / d) * n} min.`, undefined, { unite: "min" });
  }),

  comp("m-durees-match", 2, "Calculer des heures et des durées", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const s = (17 + entier(r, 0, 4)) * 60 + 15 * entier(r, 0, 3);
      const arret = entier(r, 3, 8);
      const total = 2 * 45 + 15 + arret;
      const fin = s + total;
      return choix(c, `Un match commence à ${heure(s)}. Il y a 2 mi-temps de 45 min, ${arret} min d'arrêts de jeu et 15 min de pause. À quelle heure finit-il ?`, heure(fin), [heure(fin + 15), heure(fin - 15), heure(fin + 60), heure(fin - 10)], `45 + 45 + ${arret} + 15 = ${total} min, soit ${duree(total)}. ${heure(s)} + ${duree(total)} = ${heure(fin)}.`, r);
    }
    if (t === 1) {
      const s = entier(r, 8, 16) * 60 + 5 * entier(r, 0, 11);
      const dur = entier(r, 50, 170);
      return sNum(c, `Un tournoi commence à ${heure(s)} et finit à ${heure(s + dur)}. Combien de minutes dure-t-il ?`, dur, 0, `De ${heure(s)} à ${heure(s + dur)}, il y a ${duree(dur)}, soit ${dur} min.`, undefined, { unite: "min" });
    }
    if (t === 2) {
      const s = entier(r, 15, 19) * 60 + 15 * entier(r, 0, 3);
      const dur = unDe(r, [75, 90, 105, 120, 135]);
      const fin = s + dur;
      return choix(c, `Un entraînement dure ${duree(dur)} et commence à ${heure(s)}. À quelle heure finit-il ?`, heure(fin), [heure(fin + 15), heure(fin - 15), heure(fin + 30), heure(fin + 60)], `${heure(s)} + ${duree(dur)} = ${heure(fin)}.`, r);
    }
    const n = entier(r, 2, 5);
    const dur = unDe(r, [75, 80, 90, 105, 110, 120]);
    return sNum(c, `Tu t'entraînes ${n} fois par semaine, ${duree(dur)} à chaque fois. Combien de minutes cela fait-il par semaine ?`, n * dur, 0, `${duree(dur)} = ${dur} min. ${n} × ${dur} = ${n * dur} min.`, undefined, { unite: "min" });
  }),

  // ----- géométrie
  comp("m-geo-vocab", 2, "Vocabulaire de géométrie", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const banque: [string, string, string[], string][] = [
        ["Deux droites qui se coupent en formant un angle droit sont…", "perpendiculaires", ["parallèles", "confondues", "symétriques"], "Des droites perpendiculaires se coupent en formant 4 angles droits."],
        ["Deux droites qui ne se coupent jamais sont…", "parallèles", ["perpendiculaires", "sécantes", "symétriques"], "Des droites parallèles gardent toujours le même écartement : elles ne se coupent jamais."],
        ["Comment note-t-on le segment d'extrémités A et B ?", "[AB]", ["(AB)", "[AB)", "AB ="], "[AB] est le segment, (AB) la droite, [AB) la demi-droite. AB sans crochets est la longueur."],
        ["Comment note-t-on la droite qui passe par A et B ?", "(AB)", ["[AB]", "[AB)", "AB"], "(AB) est la droite, [AB] le segment, [AB) la demi-droite."],
        ["Le milieu d'un segment est le point qui…", "le partage en deux segments de même longueur", ["est une de ses extrémités", "est à 1 cm de chaque bout", "est en dehors du segment"], "Le milieu est à la même distance des deux extrémités."],
        ["Quel instrument sert à vérifier qu'un angle est droit ?", "l'équerre", ["le compas", "la gomme", "le rapporteur"], "On vérifie un angle droit avec l'équerre. Le rapporteur sert à mesurer un angle en degrés."],
        ["Avec quel instrument trace-t-on un cercle ?", "le compas", ["l'équerre", "la règle", "le rapporteur"], "On trace un cercle avec un compas : la pointe est sur le centre."],
        ["Le diamètre d'un cercle est un segment qui…", "passe par le centre et relie deux points du cercle", ["relie le centre au cercle", "ne touche pas le cercle", "est à l'extérieur du cercle"], "Le diamètre passe par le centre. Le rayon, lui, relie le centre à un point du cercle."],
        ["O est le centre d'un cercle et A est un point du cercle. Le segment [OA] est…", "un rayon", ["un diamètre", "une corde", "un arc"], "Un segment qui relie le centre à un point du cercle est un rayon."],
        ["Un angle droit mesure…", "90°", ["45°", "180°", "100°"], "Un angle droit mesure 90°."],
        ["Un angle plat mesure…", "180°", ["90°", "360°", "120°"], "Un angle plat mesure 180° : c'est un demi-tour."],
      ];
      const [enonce, bonne, autres, aide] = unDe(r, banque);
      return choix(c, enonce, bonne, autres, aide, r);
    }
    if (t === 1) {
      const AB = 2 * entier(r, 3, 40);
      return choix(c, `Le point I est le milieu du segment [AB]. AB = ${AB} cm. Combien mesure AI ?`, `${AB / 2} cm`, [`${AB} cm`, `${AB * 2} cm`, `${AB / 2 + 1} cm`, `${AB / 2 - 1} cm`], `Le milieu partage le segment en deux parties égales : ${AB} ÷ 2 = ${AB / 2} cm.`, r);
    }
    if (t === 2) {
      const [n, nom] = unDe(r, POLYGONES);
      if (oui(r)) return choix(c, `Combien de côtés a un ${nom} ?`, String(n), proches(n, 0, [1, 2, -1, -2, 3]), `Un ${nom} a ${n} côtés (et ${n} sommets).`, r);
      return choix(c, `Comment s'appelle un polygone qui a ${n} côtés ?`, `un ${nom}`, POLYGONES.filter(([k]) => k !== n).map(([, x]) => `un ${x}`), `Un polygone à ${n} côtés s'appelle un ${nom}.`, r);
    }
    const dia = 2 * entier(r, 3, 30);
    return choix(c, `Un cercle a un diamètre de ${dia} cm. Combien mesure son rayon ?`, `${dia / 2} cm`, [`${dia} cm`, `${dia * 2} cm`, `${dia / 2 + 1} cm`, `${dia / 2 - 1} cm`], `Le rayon est la moitié du diamètre : ${dia} ÷ 2 = ${dia / 2} cm.`, r);
  }),

  comp("m-angles", 2, "Les angles", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const x = unDe(r, [entier(r, 10, 85), entier(r, 10, 85), 90, entier(r, 95, 175), 180]);
      const nom = x < 90 ? "aigu" : x === 90 ? "droit" : x < 180 ? "obtus" : "plat";
      return choix(c, `Un angle mesure ${x}°. Il est…`, nom, ["aigu", "droit", "obtus", "plat"], `Aigu : moins de 90°. Droit : 90°. Obtus : entre 90° et 180°. Plat : 180°. Avec ${x}°, l'angle est ${nom}.`, r);
    }
    if (t === 1) {
      const x = entier(r, 10, 85);
      return sNum(c, `Un angle mesure ${x}°. Combien de degrés lui manque-t-il pour faire un angle droit ?`, 90 - x, 0, `Un angle droit mesure 90°. 90 − ${x} = ${90 - x}°.`, undefined, { unite: "°" });
    }
    if (t === 2) {
      const x = entier(r, 20, 160);
      return sNum(c, `Deux angles côte à côte forment un angle plat (180°). L'un mesure ${x}°. Combien mesure l'autre ?`, 180 - x, 0, `Un angle plat mesure 180°. 180 − ${x} = ${180 - x}°.`, undefined, { unite: "°" });
    }
    const h = entier(r, 1, 11);
    const ang = Math.min(30 * h, 360 - 30 * h);
    return sNum(c, `Il est ${h} h pile. Quel angle forment les deux aiguilles de l'horloge ?`, ang, 0, `Entre deux heures, l'aiguille tourne de 360 ÷ 12 = 30°. ${30 * h <= 180 ? `${h} × 30 = ${30 * h}°` : `${h} × 30 = ${30 * h}°, et on prend l'angle de l'autre côté : 360 − ${30 * h} = ${ang}°`}.`, undefined, { unite: "°" });
  }),

  comp("m-triangles", 2, "Triangles particuliers", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const type = unDe(r, ["equi", "iso", "quel"] as const);
      const a = entier(r, 4, 12);
      let b = a;
      let cc = a;
      if (type === "iso") {
        b = a;
        cc = entier(r, Math.max(2, 1), a + a - 1);
        if (cc === a) cc = a + 1;
      }
      if (type === "quel") {
        b = a + entier(r, 1, 3);
        cc = b + entier(r, 1, 3);
      }
      const [x, y, z] = melanger(r, [a, b, cc]);
      const bon = type === "equi" ? "Il est équilatéral" : type === "iso" ? "Il est isocèle, mais pas équilatéral" : "Il est quelconque";
      return choix(c, `Un triangle a des côtés de ${x} cm, ${y} cm et ${z} cm. Que peut-on dire ?`, bon, ["Il est équilatéral", "Il est isocèle, mais pas équilatéral", "Il est quelconque"], `Équilatéral : 3 côtés égaux. Isocèle : 2 côtés égaux (au moins). Quelconque : aucun côté égal. Ici les côtés sont ${x}, ${y} et ${z}.`, r);
    }
    const L = melanger(r, "ABCDEFGHKLMNPRST".split(""));
    const [P, Q, R] = L;
    if (t === 1) return choix(c, `Le triangle ${P}${Q}${R} est isocèle en ${P}. Quels côtés ont la même longueur ?`, `[${P}${Q}] et [${P}${R}]`, [`[${Q}${P}] et [${Q}${R}]`, `[${R}${P}] et [${R}${Q}]`, `les trois côtés`].filter((x) => x !== `[${P}${Q}] et [${P}${R}]`), `Isocèle en ${P} : les deux côtés qui partent de ${P} sont égaux, c'est-à-dire [${P}${Q}] et [${P}${R}].`, r);
    return choix(c, `Le triangle ${P}${Q}${R} est rectangle en ${Q}. Quel angle mesure 90° ?`, `l'angle en ${Q}`, [`l'angle en ${P}`, `l'angle en ${R}`, "aucun angle"], `Rectangle en ${Q} : l'angle droit est au sommet ${Q}.`, r);
  }),

  comp("m-quadrilateres", 2, "Quadrilatères", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const p = unDe(r, PROPRIETES.slice(0, 4));
      const avec = QUADRI.filter((_, i) => p.a[i]);
      const sans = QUADRI.filter((_, i) => !p.a[i]);
      const bon = unDe(r, avec);
      return choix(c, `Quel quadrilatère a toujours ${p.texte} ?`, bon, sans, `${bon.charAt(0).toUpperCase() + bon.slice(1)} a toujours ${p.texte}. Les autres propositions n'ont pas toujours cette propriété.`, r);
    }
    if (t === 1) {
      const a = entier(r, 3, 25);
      return sNum(c, `Un losange a un côté de ${a} cm. Quel est son périmètre ?`, 4 * a, 0, `Les 4 côtés d'un losange sont égaux : 4 × ${a} = ${4 * a} cm.`, undefined, { unite: "cm" });
    }
    const L = entier(r, 5, 30);
    const l = entier(r, 3, L - 1);
    return sNum(c, `Un parallélogramme a deux côtés qui se suivent de ${L} cm et ${l} cm. Quel est son périmètre ?`, 2 * (L + l), 0, `Les côtés opposés d'un parallélogramme sont égaux : 2 × (${L} + ${l}) = 2 × ${L + l} = ${2 * (L + l)} cm.`, undefined, { unite: "cm" });
  }),

  comp("m-symetrie", 2, "Symétrie axiale", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const [nom, n] = unDe(r, AXES);
      return choix(c, `Combien d'axes de symétrie a ${nom} ?`, String(n), proches(n, 0, [1, 2, -1, 3, 4]), `${nom.charAt(0).toUpperCase() + nom.slice(1)} a ${n} axe${n > 1 ? "s" : ""} de symétrie${n === 0 ? " (aucun)" : ""}.`, r);
    }
    if (t === 1) {
      const ax = entier(r, 4, 12);
      const gauche = oui(r);
      const a = gauche ? entier(r, 1, ax - 1) : entier(r, ax + 1, 2 * ax - 1);
      const sym = 2 * ax - a;
      return sNum(c, `Sur un quadrillage, l'axe de symétrie est la colonne ${ax}. Le point A est sur la colonne ${a}. Sur quelle colonne est son symétrique A' ?`, sym, 0, `A est à ${Math.abs(ax - a)} colonne${Math.abs(ax - a) > 1 ? "s" : ""} de l'axe. A' est à la même distance, de l'autre côté : ${ax} ${gauche ? "+" : "−"} ${Math.abs(ax - a)} = ${sym}.`);
    }
    if (t === 2) {
      const L = entier(r, 3, 15);
      return choix(c, `Un segment de ${L} cm est transformé par une symétrie axiale. Combien mesure son symétrique ?`, `${L} cm`, [`${2 * L} cm`, `${L + 1} cm`, `${L - 1} cm`, `${L * 3} cm`], `Une symétrie axiale conserve les longueurs : le symétrique mesure aussi ${L} cm.`, r);
    }
    const avec = oui(r);
    const bon = unDe(r, avec ? LETTRES_AXE : LETTRES_SANS);
    const autres = (avec ? LETTRES_SANS : LETTRES_AXE).slice();
    return choix(c, `Quelle lettre majuscule (d'imprimerie) ${avec ? "a au moins un axe de symétrie" : "n'a aucun axe de symétrie"} ?`, bon, melanger(r, autres).slice(0, 3), avec ? `La lettre ${bon} peut se plier en deux parties qui se superposent.` : `La lettre ${bon} ne se plie en deux parties égales par aucune droite.`, r);
  }),

  comp("m-pb-2", 2, "Problèmes en deux étapes", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const n = entier(r, 4, 8);
      return sNum(c, `Dans une poule, ${n} équipes jouent chacune une fois contre toutes les autres. Combien de matchs sont joués ?`, (n * (n - 1)) / 2, 0, `Chaque équipe joue ${n - 1} matchs : ${n} × ${n - 1} = ${n * (n - 1)}. Mais chaque match est compté 2 fois, donc ${n * (n - 1)} ÷ 2 = ${(n * (n - 1)) / 2} matchs.`);
    }
    if (t === 1) {
      const v = entier(r, 1, 9);
      const nu = entier(r, 0, 5);
      const eq = unDe(r, EQUIPES);
      return sNum(c, `Une victoire rapporte 3 points, un match nul 1 point, une défaite 0. ${eq.charAt(0).toUpperCase() + eq.slice(1)} ont ${v} victoire${v > 1 ? "s" : ""} et ${nu} match${nu > 1 ? "s" : ""} nul${nu > 1 ? "s" : ""}. Combien de points ont-ils ?`, 3 * v + nu, 0, `Les victoires : ${v} × 3 = ${3 * v} points. Les nuls : ${nu} × 1 = ${nu}. Total : ${3 * v} + ${nu} = ${3 * v + nu} points.`);
    }
    if (t === 2) {
      const a = entier(r, 20, 90);
      const e = entier(r, 10, 60);
      const pa = entier(r, 12, 30);
      const pe = entier(r, 5, 11);
      return sNum(c, `Pour un match, on vend ${a} billets adultes à ${pa} € et ${e} billets enfants à ${pe} €. Quelle est la recette ?`, a * pa + e * pe, 0, `Adultes : ${a} × ${pa} = ${a * pa} €. Enfants : ${e} × ${pe} = ${e * pe} €. Total : ${a * pa} + ${e * pe} = ${a * pa + e * pe} €.`, undefined, { unite: "€" });
    }
    if (t === 3) {
      const n = entier(r, 12, 30);
      const p = entier(r, 15, 40);
      const aideVille = entier(r, 20, Math.min(200, n * p - 20));
      return sNum(c, `Un club commande ${n} maillots à ${p} € l'un. La mairie lui donne ${aideVille} €. Combien le club doit-il payer lui-même ?`, n * p - aideVille, 0, `Le prix des maillots : ${n} × ${p} = ${n * p} €. On enlève l'aide : ${n * p} − ${aideVille} = ${n * p - aideVille} €.`, undefined, { unite: "€" });
    }
    const p = unDe(r, PRENOMS);
    const a = entier(r, 4, 12);
    const b = entier(r, 3, 10);
    return sNum(c, `${p} court ${a} km le lundi, ${b} km le mercredi, et le samedi deux fois plus que le lundi. Combien de kilomètres en tout ?`, a + b + 2 * a, 0, `Le samedi : 2 × ${a} = ${2 * a} km. Total : ${a} + ${b} + ${2 * a} = ${a + b + 2 * a} km.`, undefined, { unite: "km" });
  }),

  comp("m-pb-prix", 2, "Problèmes d'argent avec des décimaux", (c, r) => {
    const ARTICLES: [string, string, number][] = [["ballon", "ballons", 1290], ["écharpe", "écharpes", 850], ["maillot", "maillots", 3990], ["casquette", "casquettes", 1150], ["gourde", "gourdes", 690], ["sifflet", "sifflets", 450], ["paire de chaussettes", "paires de chaussettes", 790], ["sandwich", "sandwichs", 420], ["boisson", "boissons", 250], ["porte-clés", "porte-clés", 390]];
    if (oui(r, 0.75)) {
      const [a1, a2] = melanger(r, ARTICLES);
      const q1 = entier(r, 1, 3);
      const q2 = entier(r, 1, 4);
      const t1 = q1 * a1[2];
      const t2 = q2 * a2[2];
      const tot = t1 + t2;
      const pay = unDe(r, [20, 50, 100, 200, 500].filter((x) => x * 100 > tot));
      const nom = (a: [string, string, number], k: number) => `${k} ${k > 1 ? a[1] : a[0]}`;
      return sNum(c, `Tu achètes ${nom(a1, q1)} à ${fd(a1[2], 2, true)} € pièce et ${nom(a2, q2)} à ${fd(a2[2], 2, true)} € pièce. Tu paies avec ${pay} €. Combien te rend-on ?`, pay * 100 - tot, 2, `${q1} × ${fd(a1[2], 2, true)} = ${fd(t1, 2, true)} € et ${q2} × ${fd(a2[2], 2, true)} = ${fd(t2, 2, true)} €. Total : ${fd(tot, 2, true)} €. Rendu : ${pay} − ${fd(tot, 2, true)} = ${fd(pay * 100 - tot, 2, true)} €.`, "Écris le résultat avec une virgule.", { fixe: true, unite: "€" });
    }
    const n = entier(r, 3, 8);
    const u = entier(r, 450, 2490);
    return sNum(c, `${n} billets de match coûtent ${fd(n * u, 2, true)} € en tout. Quel est le prix d'un billet ?`, u, 2, `${fd(n * u, 2, true)} ÷ ${n} = ${fd(u, 2, true)} €. Vérification : ${n} × ${fd(u, 2, true)} = ${fd(n * u, 2, true)} €.`, "Écris le résultat avec une virgule.", { fixe: true, unite: "€" });
  }),

  // ================================================================ n = 3 : la 5e, pour aller plus loin
  comp("m-fois-05", 3, "Multiplier par 0,1 ; 0,5 ; 0,25…", (c, r) => {
    const [f, num, d, regle] = unDe(r, [
      ["0,1", 1, 1, "Multiplier par 0,1, c'est prendre un dixième : on divise par 10"],
      ["0,01", 1, 2, "Multiplier par 0,01, c'est prendre un centième : on divise par 100"],
      ["0,5", 5, 1, "Multiplier par 0,5, c'est prendre la moitié"],
      ["0,25", 25, 2, "Multiplier par 0,25, c'est prendre le quart"],
      ["0,2", 2, 1, "Multiplier par 0,2, c'est prendre le cinquième : on divise par 5"],
    ] as const);
    const a = entier(r, 4, 200);
    return sNum(c, `${a} × ${f} = …`, a * num, d, `${regle}. ${a} × ${f} = ${fd(a * num, d)}.`);
  }),

  comp("m-mult-dec2", 3, "Multiplier deux décimaux", (c, r) => {
    const d1 = entier(r, 1, 2);
    const d2 = entier(r, 1, 2);
    const v1 = dec(r, 1, 9, d1);
    const v2 = dec(r, 1, 9, d2);
    return sNum(c, `${fd(v1, d1, true)} × ${fd(v2, d2, true)} = …`, v1 * v2, d1 + d2, `On multiplie sans les virgules : ${v1} × ${v2} = ${ecrire(v1 * v2)}. Il y a ${d1} + ${d2} = ${d1 + d2} chiffres après la virgule en tout : ${fd(v1 * v2, d1 + d2)}.`, "Pose le calcul sur une feuille.");
  }),

  comp("m-div-dec2", 3, "Diviser un décimal par un entier", (c, r) => {
    const b = entier(r, 2, 9);
    const res = entier(r, 101, 999);
    const a = res * b;
    return sNum(c, `${fd(a, 2)} ÷ ${b} = …`, res, 2, `On divise ${Math.floor(a / 100)} par ${b}, puis on continue après la virgule. ${fd(a, 2)} ÷ ${b} = ${fd(res, 2)}. Vérification : ${fd(res, 2)} × ${b} = ${fd(a, 2)}.`, "Pose le calcul sur une feuille.");
  }),

  comp("m-priorites", 3, "Priorités opératoires", (c, r) => {
    const t = entier(r, 0, 6);
    const a = entier(r, 2, 12);
    const b = entier(r, 2, 9);
    const k = entier(r, 2, 9);
    const sous = "Parenthèses d'abord, puis × et ÷, puis + et −.";
    switch (t) {
      case 0:
        return sNum(c, `${a} + ${b} × ${k} = …`, a + b * k, 0, `La multiplication d'abord : ${b} × ${k} = ${b * k}. Puis ${a} + ${b * k} = ${a + b * k}.`, sous);
      case 1:
        return sNum(c, `(${a} + ${b}) × ${k} = …`, (a + b) * k, 0, `La parenthèse d'abord : ${a} + ${b} = ${a + b}. Puis ${a + b} × ${k} = ${(a + b) * k}.`, sous);
      case 2: {
        const A = b * k + entier(r, 1, 20);
        return sNum(c, `${A} − ${b} × ${k} = …`, A - b * k, 0, `La multiplication d'abord : ${b} × ${k} = ${b * k}. Puis ${A} − ${b * k} = ${A - b * k}.`, sous);
      }
      case 3: {
        const m = entier(r, 1, Math.min(9, a * b - 1));
        return sNum(c, `${a} × ${b} − ${m} = …`, a * b - m, 0, `La multiplication d'abord : ${a} × ${b} = ${a * b}. Puis ${a * b} − ${m} = ${a * b - m}.`, sous);
      }
      case 4:
        return sNum(c, `${a} + ${b * k} ÷ ${k} = …`, a + b, 0, `La division d'abord : ${b * k} ÷ ${k} = ${b}. Puis ${a} + ${b} = ${a + b}.`, sous);
      case 5: {
        const A = b + k + entier(r, 1, 20);
        return sNum(c, `${A} − (${b} + ${k}) = …`, A - b - k, 0, `La parenthèse d'abord : ${b} + ${k} = ${b + k}. Puis ${A} − ${b + k} = ${A - b - k}.`, sous);
      }
      default: {
        const B = k + entier(r, 1, 6);
        return sNum(c, `${a} × (${B} − ${k}) = …`, a * (B - k), 0, `La parenthèse d'abord : ${B} − ${k} = ${B - k}. Puis ${a} × ${B - k} = ${a * (B - k)}.`, sous);
      }
    }
  }),

  comp("m-frac-add", 3, "Additionner et soustraire des fractions", (c, r) => {
    const d1 = unDe(r, [2, 3, 4, 5]);
    const k = unDe(r, [2, 3, 4]);
    const D = d1 * k;
    const a = entier(r, 1, d1 - 1);
    const sous = oui(r, 0.35);
    let b = entier(r, 1, D - 1);
    if (sous) b = entier(r, 1, Math.max(1, a * k - 1));
    const num = sous ? a * k - b : a * k + b;
    if (sous && num <= 0) return sNum(c, `1/2 + 1/2 = …/2`, 2, 0, `1/2 + 1/2 = 2/2 = 1.`, "Quel nombre manque ?");
    const bonne = `${num}/${D}`;
    const op = sous ? "−" : "+";
    const autres = [`${sous ? a - b : a + b}/${d1 + D}`, `${sous ? a * k + b : a + b}/${D}`, `${num}/${D + d1}`, `${num}/${d1}`, `${sous ? Math.abs(a - b) : a + b}/${d1}`].filter((s) => {
      const [p, qd] = s.split("/").map(Number);
      return qd > 0 && !egales(p, qd, num, D) && p >= 0;
    });
    return choix(c, `${a}/${d1} ${op} ${b}/${D} = …`, bonne, autres, `On met les deux fractions sur le même dénominateur ${D} : ${a}/${d1} = ${a * k}/${D}. Puis ${a * k}/${D} ${op} ${b}/${D} = ${num}/${D}.`, r);
  }),

  comp("m-frac-simplifier", 3, "Simplifier une fraction", (c, r) => {
    let p = entier(r, 1, 9);
    let qd = entier(r, 2, 10);
    while (pgcd(p, qd) !== 1 || p >= qd) {
      p = entier(r, 1, 9);
      qd = entier(r, 2, 10);
    }
    const g = entier(r, 2, 9);
    if (oui(r)) return sNum(c, `${p * g}/${qd * g} = …/${qd}`, p, 0, `On divise le haut et le bas par ${g} : ${p * g} ÷ ${g} = ${p} et ${qd * g} ÷ ${g} = ${qd}. Donc ${p * g}/${qd * g} = ${p}/${qd}.`, "Quel nombre manque ?");
    return sNum(c, `${p * g}/${qd * g} = ${p}/…`, qd, 0, `On divise le haut et le bas par ${g} : ${p * g} ÷ ${g} = ${p} et ${qd * g} ÷ ${g} = ${qd}.`, "Quel nombre manque ?");
  }),

  comp("m-frac-tout", 3, "Retrouver le total à partir d'une fraction", (c, r) => {
    const d = unDe(r, [3, 4, 5, 10]);
    const n = entier(r, 2, d - 1);
    const k = entier(r, 2, 30) * 100;
    return sNum(c, `Les ${n}/${d} des places d'un stade sont occupées : cela fait ${ecrire(n * k)} spectateurs. Combien de places a le stade en tout ?`, d * k, 0, `${n}/${d} correspond à ${ecrire(n * k)}, donc 1/${d} correspond à ${ecrire(n * k)} ÷ ${n} = ${ecrire(k)}. Le tout fait ${d} × ${ecrire(k)} = ${ecrire(d * k)} places.`);
  }),

  comp("m-echelle-2", 3, "Échelle écrite 1/1 000", (c, r) => {
    const D = unDe(r, [100, 200, 500, 1000, 2000, 5000]);
    const metres = D / 100;
    if (oui(r, 0.65)) {
      const v = entier(r, 12, 150);
      return sNum(c, `Sur un plan à l'échelle 1/${ecrire(D)}, une longueur mesure ${fd(v, 1, true)} cm. Quelle est sa longueur réelle ?`, v * metres, 1, `À l'échelle 1/${ecrire(D)}, 1 cm sur le plan fait ${ecrire(D)} cm en vrai, soit ${ecrire(metres)} m. ${fd(v, 1, true)} × ${ecrire(metres)} = ${fd(v * metres, 1)} m.`, undefined, { unite: "m" });
    }
    const k = entier(r, 3, 30);
    return sNum(c, `Sur un plan à l'échelle 1/${ecrire(D)}, 1 cm représente ${ecrire(metres)} m. Une longueur réelle de ${ecrire(k * metres)} m mesure combien de centimètres sur le plan ?`, k, 0, `${ecrire(k * metres)} ÷ ${ecrire(metres)} = ${k} : il faut ${k} cm sur le plan.`, undefined, { unite: "cm" });
  }),

  comp("m-pourcentage-2", 3, "Pourcentages : 5 %, 20 %, 30 %, 75 %…", (c, r) => {
    const [p, regle] = unDe(r, [
      [20, "20 % = 2 × 10 % : on prend 2 dixièmes"],
      [30, "30 % = 3 × 10 % : on prend 3 dixièmes"],
      [75, "75 % = 3/4 : on divise par 4, puis on multiplie par 3"],
      [5, "5 % est la moitié de 10 % : on divise par 20"],
      [60, "60 % = 6 × 10 % : on prend 6 dixièmes"],
    ] as const);
    const x = 20 * entier(r, 3, 30);
    const part = (x * p) / 100;
    const t = entier(r, 0, 1);
    if (t === 0) return sNum(c, `Calcule ${p} % de ${x}.`, part, 0, `${regle}. ${p} % de ${x} = ${part}.`);
    return sNum(c, `Un maillot coûte ${x} €. La remise est de ${p} %. Combien paies-tu ?`, x - part, 0, `${regle} : la remise est de ${part} €. On paie ${x} − ${part} = ${x - part} €.`, undefined, { unite: "€" });
  }),

  conversionsAires(),

  comp("m-perimetre-inverse", 3, "Retrouver un côté avec le périmètre", (c, r) => {
    const t = entier(r, 0, 1);
    if (t === 0) {
      const L = entier(r, 10, 60);
      const l = entier(r, 5, L - 1);
      return sNum(c, `Le périmètre d'un rectangle est de ${2 * (L + l)} m. Sa longueur est de ${L} m. Quelle est sa largeur ?`, l, 0, `Le demi-périmètre est ${2 * (L + l)} ÷ 2 = ${L + l} m. La largeur est ${L + l} − ${L} = ${l} m.`, undefined, { unite: "m" });
    }
    const a = entier(r, 4, 40);
    return sNum(c, `Un carré a un périmètre de ${4 * a} cm. Combien mesure son côté ?`, a, 0, `Le carré a 4 côtés égaux : ${4 * a} ÷ 4 = ${a} cm.`, undefined, { unite: "cm" });
  }),

  comp("m-aire-tri2", 3, "Aires : triangle, parallélogramme, disque", (c, r) => {
    const t = entier(r, 0, 2);
    if (t === 0) {
      const base = 2 * entier(r, 3, 20);
      const h = entier(r, 3, 20);
      return sNum(c, `Un triangle a une base de ${base} cm et une hauteur de ${h} cm. Quelle est son aire ?`, (base * h) / 2, 0, `Aire du triangle = base × hauteur ÷ 2 = ${base} × ${h} ÷ 2 = ${base * h} ÷ 2 = ${(base * h) / 2} cm².`, undefined, { unite: "cm²" });
    }
    if (t === 1) {
      const base = entier(r, 4, 25);
      const h = entier(r, 3, 15);
      return sNum(c, `Un parallélogramme a une base de ${base} cm et une hauteur de ${h} cm. Quelle est son aire ?`, base * h, 0, `Aire du parallélogramme = base × hauteur = ${base} × ${h} = ${base * h} cm².`, undefined, { unite: "cm²" });
    }
    const R = entier(r, 2, 10);
    return sNum(c, `Un disque a un rayon de ${R} cm. Quelle est son aire ? (prends π ≈ 3,14)`, 314 * R * R, 2, `Aire du disque = 3,14 × rayon × rayon = 3,14 × ${R} × ${R} = 3,14 × ${R * R} = ${fd(314 * R * R, 2)} cm².`, undefined, { unite: "cm²" });
  }),

  comp("m-angles-triangle", 3, "Angles dans un triangle", (c, r) => {
    const t = entier(r, 0, 3);
    if (t === 0) {
      const a = entier(r, 30, 80);
      const b = entier(r, 30, 90);
      return sNum(c, `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième ?`, 180 - a - b, 0, `La somme des angles d'un triangle est 180°. ${a} + ${b} = ${a + b}, et 180 − ${a + b} = ${180 - a - b}°.`, undefined, { unite: "°" });
    }
    if (t === 1) {
      const s = 2 * entier(r, 10, 70);
      return sNum(c, `Un triangle isocèle a un angle au sommet de ${s}°. Combien mesure chacun des deux angles à la base ?`, (180 - s) / 2, 0, `Les trois angles font 180°. Les deux angles de la base sont égaux : (180 − ${s}) ÷ 2 = ${180 - s} ÷ 2 = ${(180 - s) / 2}°.`, undefined, { unite: "°" });
    }
    if (t === 2) {
      const a = entier(r, 15, 75);
      return sNum(c, `Un triangle rectangle a un angle de ${a}°. Combien mesure son troisième angle ?`, 90 - a, 0, `Il a un angle droit (90°). Les deux autres font 180 − 90 = 90°. Donc 90 − ${a} = ${90 - a}°.`, undefined, { unite: "°" });
    }
    const b = entier(r, 30, 80);
    return sNum(c, `Un triangle isocèle a des angles à la base de ${b}°. Combien mesure l'angle au sommet ?`, 180 - 2 * b, 0, `Les deux angles de la base font ${b} + ${b} = ${2 * b}°. L'angle au sommet est 180 − ${2 * b} = ${180 - 2 * b}°.`, undefined, { unite: "°" });
  }),

  comp("m-triangle-inegalite", 3, "Peut-on construire ce triangle ?", (c, r) => {
    const a = entier(r, 3, 9);
    const b = entier(r, 3, 9);
    const possible = oui(r);
    let cc = possible ? entier(r, Math.abs(a - b) + 1, a + b - 1) : a + b + entier(r, 1, 5);
    if (cc <= 0) cc = 1;
    const [x, y, z] = melanger(r, [a, b, cc]);
    const grand = Math.max(x, y, z);
    const reste = x + y + z - grand;
    const ok = grand < reste;
    return choix(c, `Peut-on construire un triangle dont les côtés mesurent ${x} cm, ${y} cm et ${z} cm ?`, ok ? "Oui" : "Non", ["Oui", "Non"], `Le plus grand côté (${grand}) doit être plus petit que la somme des deux autres (${reste}). Ici ${grand} ${ok ? "<" : ">"} ${reste} : ${ok ? "c'est possible" : "c'est impossible"}.`, r);
  }),

  comp("m-volume", 3, "Volume du pavé droit", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const L = entier(r, 2, 12) * 5;
      const l = entier(r, 2, 8) * 5;
      const h = entier(r, 2, 8) * 5;
      return sNum(c, `Une caisse à ballons est un pavé droit de ${L} cm sur ${l} cm sur ${h} cm. Quel est son volume ?`, L * l * h, 0, `Volume = longueur × largeur × hauteur = ${L} × ${l} × ${h} = ${ecrire(L * l)} × ${h} = ${ecrire(L * l * h)} cm³.`, undefined, { unite: "cm³" });
    }
    if (t === 1) {
      const a = entier(r, 2, 12);
      return sNum(c, `Un cube a des arêtes de ${a} cm. Quel est son volume ?`, a * a * a, 0, `Volume du cube = arête × arête × arête = ${a} × ${a} × ${a} = ${a * a} × ${a} = ${a * a * a} cm³.`, undefined, { unite: "cm³" });
    }
    if (t === 2) {
      const L = entier(r, 3, 10);
      const l = entier(r, 2, 8);
      const h = entier(r, 2, 6);
      return sNum(c, `Un aquarium est un pavé droit de ${L} dm sur ${l} dm sur ${h} dm. Combien de litres d'eau peut-il contenir ?`, L * l * h, 0, `Volume = ${L} × ${l} × ${h} = ${L * l * h} dm³. Et 1 dm³ = 1 L, donc ${L * l * h} L.`, undefined, { unite: "L" });
    }
    if (t === 3) {
      const v = entier(r, 2, 9);
      if (oui(r)) return sNum(c, `${v} L = … cm³`, v * 1000, 0, `1 L = 1 dm³ = 1 000 cm³. Donc ${v} L = ${ecrire(v * 1000)} cm³.`, undefined, { unite: "cm³" });
      return sNum(c, `${v} m³ = … L`, v * 1000, 0, `1 m³ = 1 000 dm³ = 1 000 L. Donc ${v} m³ = ${ecrire(v * 1000)} L.`, undefined, { unite: "L" });
    }
    const L = entier(r, 3, 12);
    const l = entier(r, 2, 8);
    const h = entier(r, 2, 6);
    return sNum(c, `Un pavé droit de ${L} cm sur ${l} cm de base a un volume de ${L * l * h} cm³. Quelle est sa hauteur ?`, h, 0, `L'aire de la base est ${L} × ${l} = ${L * l} cm². La hauteur est ${L * l * h} ÷ ${L * l} = ${h} cm.`, undefined, { unite: "cm" });
  }),

  comp("m-pb-3", 3, "Problèmes en plusieurs étapes", (c, r) => {
    const t = entier(r, 0, 4);
    if (t === 0) {
      const d = unDe(r, [4, 5, 10]);
      const n = entier(r, 1, d - 1);
      const k = entier(r, 20, 150) * 100 / d;
      const p = entier(r, 18, 45);
      const S = d * k;
      return sNum(c, `Un stade a ${ecrire(S)} places. Les ${n}/${d} sont occupées. Un billet coûte ${p} €. Quelle est la recette ?`, n * k * p, 0, `Places occupées : ${ecrire(S)} ÷ ${d} × ${n} = ${ecrire(k)} × ${n} = ${ecrire(n * k)}. Recette : ${ecrire(n * k)} × ${p} = ${ecrire(n * k * p)} €.`, undefined, { unite: "€" });
    }
    if (t === 1) {
      const p = unDe(r, [10, 20, 25, 30, 50] as const);
      const x = 20 * entier(r, 3, 15);
      const remise = (x * p) / 100;
      const n = entier(r, 2, 6);
      return sNum(c, `Un maillot coûte ${x} €. Il est soldé de ${p} %. Un club en achète ${n}. Combien paie-t-il ?`, (x - remise) * n, 0, `Remise : ${p} % de ${x} = ${remise} €. Prix soldé : ${x} − ${remise} = ${x - remise} €. Pour ${n} maillots : ${n} × ${x - remise} = ${(x - remise) * n} €.`, undefined, { unite: "€" });
    }
    if (t === 2) {
      const km = entier(r, 2, 6);
      const u = entier(r, 4, 8);
      const km2 = entier(r, 7, 15);
      return sNum(c, `Un joueur court ${km} km en ${km * u} min. Il garde la même allure. Quelle distance parcourt-il en ${km2 * u} min ?`, km2, 0, `Il met ${km * u} ÷ ${km} = ${u} min par kilomètre. En ${km2 * u} min : ${km2 * u} ÷ ${u} = ${km2} km.`, undefined, { unite: "km" });
    }
    if (t === 3) {
      const L = entier(r, 60, 105);
      const l = entier(r, 40, 68);
      const A = L * l;
      const cap = unDe(r, [100, 150, 200, 250]);
      const qq = Math.floor(A / cap);
      const rr = A - qq * cap;
      const sacs = rr ? qq + 1 : qq;
      return sNum(c, `Un terrain mesure ${L} m sur ${l} m. Un sac d'engrais couvre ${cap} m². Combien de sacs faut-il pour couvrir tout le terrain ?`, sacs, 0, `Aire : ${L} × ${l} = ${ecrire(A)} m². ${ecrire(A)} ÷ ${cap} : ${qq} sacs couvrent ${ecrire(qq * cap)} m²${rr ? `, il reste ${rr} m². Il faut un sac de plus : ${sacs} sacs` : `. Il faut ${sacs} sacs`}.`);
    }
    const L = entier(r, 20, 60);
    const l = entier(r, 15, 40);
    const p = entier(r, 12, 30);
    return sNum(c, `Un terrain de ${L} m sur ${l} m doit être couvert de gazon synthétique à ${p} € le m². Quel est le prix du gazon ?`, L * l * p, 0, `Aire : ${L} × ${l} = ${ecrire(L * l)} m². Prix : ${ecrire(L * l)} × ${p} = ${ecrire(L * l * p)} €.`, undefined, { unite: "€" });
  }),
];

// ---------------------------------------------------------------- conversions d'aires (rangées à part : plus lisible)
function conversionsAires(): Competence {
  return comp("m-aires-conv", 3, "Convertir des aires", (c, r) => {
    const [grand, petit, f, rel] = unDe(r, [
      ["m²", "cm²", 10000, "1 m² = 10 000 cm² (un carré de 1 m de côté contient 100 × 100 carrés de 1 cm de côté)"],
      ["m²", "dm²", 100, "1 m² = 100 dm² (10 × 10)"],
      ["dm²", "cm²", 100, "1 dm² = 100 cm² (10 × 10)"],
      ["ha", "m²", 10000, "1 ha = 10 000 m² (un carré de 100 m de côté)"],
      ["km²", "ha", 100, "1 km² = 100 ha"],
    ] as const);
    if (oui(r, 0.5)) {
      const d = unDe(r, [0, 1]);
      const v = d === 0 ? entier(r, 2, 99) : dec(r, 1, 30, 1);
      return sNum(c, `${fd(v, d, true)} ${grand} = … ${petit}`, v * f, d, `${rel}. On passe à une plus petite unité : on multiplie par ${ecrire(f)}. ${fd(v, d, true)} × ${ecrire(f)} = ${fd(v * f, d)}.`, undefined, { unite: petit });
    }
    const d = unDe(r, [1, 2]);
    const v = dec(r, 1, 30, d);
    const x = (v * f) / 10 ** d;
    if (!Number.isInteger(x)) return sNum(c, `500 cm² = … dm²`, 5, 0, `1 dm² = 100 cm². 500 ÷ 100 = 5 dm².`, undefined, { unite: "dm²" });
    return sNum(c, `${ecrire(x)} ${petit} = … ${grand}`, v, d, `${rel}. On passe à une plus grande unité : on divise par ${ecrire(f)}. ${ecrire(x)} ÷ ${ecrire(f)} = ${fd(v, d)}.`, undefined, { unite: grand });
  });
}
