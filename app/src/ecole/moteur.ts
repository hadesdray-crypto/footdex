// L'école de Footdex (repris de l'école de Plume de l'Encyclopédie de la vie) : des exercices courts de 6e
// (maths, français, anglais) qui s'adaptent à Raphaël.
//
// Comment ça marche :
// - Chaque chose à apprendre est une « carte » (un calcul des tables, un mot, un verbe…), rangée dans une boîte.
//   Juste : la carte monte d'une boîte et revient plus tard (1, 2, 4, 8, 16, 32 jours). Faux : elle redescend
//   dans la boîte 0 et revient dans la séance, après une petite explication du personnage (méthode des boîtes de Leitner).
// - Chaque matière a un niveau (1 = CM2, 2 = 6e, 3 = 5e). Il monte quand presque tout est juste,
//   et descend quand c'est trop dur : on vise environ 85 % de bonnes réponses.
// - Une séance mélange les matières et dure 5, 10 ou 15 minutes (choix du parent), puis le personnage dit « à demain ».
// Tout reste sur l'appareil (localStorage) : pas de compte, rien n'est envoyé.
import { storageGet, storageSet } from "../util";
const maintenant = () => new Date();

export type Matiere = "maths" | "francais" | "anglais";
export const MATIERES: { id: Matiere; nom: string }[] = [
  { id: "maths", nom: "Maths" },
  { id: "francais", nom: "Français" },
  { id: "anglais", nom: "Anglais" },
];

export type Question = {
  cle: string; // la carte (boîtes de Leitner)
  comp: string; // la compétence
  matiere: Matiere;
  type: "choix" | "saisie" | "dictee";
  enonce: string; // peut contenir **mot en gras**
  sous?: string;
  texte?: string; // un petit texte à lire (lecture)
  dire?: { texte: string; langue: "fr" | "en" }; // ce que le personnage lit (bouton « Réécouter »)
  choix?: string[];
  bon?: number;
  reponses?: string[]; // réponses acceptées (saisie, dictée)
  clavier?: "chiffres" | "texte";
  couleur?: string; // un carré de couleur (anglais)
  aide: string; // l'explication du personnage après la réponse
  solution?: string; // la bonne réponse écrite en clair
};

export type Hasard = () => number;
export type Competence = {
  id: string;
  matiere: Matiere;
  nom: string;
  n: 1 | 2 | 3;
  items?: string[]; // les cartes à mémoriser ; sinon une seule carte (la compétence), avec des questions toujours nouvelles
  gen: (r: Hasard, cle: string) => Question;
};

// ---------------------------------------------------------------- outils
export const hasard: Hasard = () => Math.random();
export const entier = (r: Hasard, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export const unDe = <T,>(r: Hasard, liste: readonly T[]) => liste[Math.floor(r() * liste.length)];
export function melanger<T>(r: Hasard, liste: readonly T[]): T[] {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}
/** Une question à choix : la bonne réponse et les autres, mélangées (sans doublon). */
export function avecChoix(r: Hasard, bonne: string, autres: string[], combien = 4): { choix: string[]; bon: number } {
  const fausses = melanger(r, [...new Set(autres.filter((a) => a !== bonne))]).slice(0, combien - 1);
  const choix = melanger(r, [bonne, ...fausses]);
  return { choix, bon: choix.indexOf(bonne) };
}
/** Pour comparer une réponse écrite : on ignore les majuscules, les espaces en trop et la forme de l'apostrophe, pas les accents. */
export function normaliser(s: string) {
  return s
    .trim()
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\s*'\s*/g, "'")
    .replace(/[.!]+$/, "")
    .toLowerCase();
}
export function reponseJuste(q: Question, saisie: string) {
  const s = normaliser(saisie).replace(/(\d)\s+(?=\d)/g, "$1");
  return (q.reponses ?? []).some((r) => normaliser(r).replace(/(\d)\s+(?=\d)/g, "$1") === s);
}

// ---------------------------------------------------------------- les jours
const JOUR_MS = 86400000;
export function jourActuel() {
  const d = maintenant();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / JOUR_MS);
}
const INTERVALLES = [0, 1, 2, 4, 8, 16, 32];

// ---------------------------------------------------------------- l'état enregistré
export type Reglages = {
  actif: boolean;
  accueil: boolean; // montrer l'école sur l'accueil
  classe: 1 | 2 | 3;
  duree: 5 | 10 | 15;
  matieres: Record<Matiere, boolean>;
};
type Carte = { b: number; d: number; ok: number; ko: number };
type Journee = { j: number; ok: number; ko: number; s: number; seance: boolean }; // s = secondes
export type Erreur = { j: number; enonce: string; donne: string; solution: string; matiere: Matiere };
type Etat = {
  v: 1;
  reglages: Reglages;
  cartes: Record<string, Carte>;
  niveau: Record<Matiere, number>;
  test: Record<Matiere, boolean>;
  recents: Record<Matiere, number[]>; // 1 = juste, 0 = faux (les 20 dernières)
  jours: Journee[];
  erreurs: Erreur[];
  record: number; // défi des tables
  signalements?: { j: number; cle: string; enonce: string; solution: string }[];
};

const CLE = "footdex.ecole";
const DEFAUT_REGLAGES: Reglages = {
  actif: true,
  accueil: true,
  classe: 2,
  duree: 10,
  matieres: { maths: true, francais: true, anglais: true },
};
function etatNeuf(): Etat {
  return {
    v: 1,
    reglages: { ...DEFAUT_REGLAGES, matieres: { ...DEFAUT_REGLAGES.matieres } },
    cartes: {},
    niveau: { maths: 2, francais: 2, anglais: 2 },
    test: { maths: false, francais: false, anglais: false },
    recents: { maths: [], francais: [], anglais: [] },
    jours: [],
    erreurs: [],
    record: 0,
  };
}
let cache: Etat | null = null;
function lire(): Etat {
  if (cache) return cache;
  let e = etatNeuf();
  try {
    const brut = JSON.parse(storageGet(CLE) || "null");
    if (brut && brut.v === 1) {
      const neuf = etatNeuf();
      e = {
        ...neuf,
        ...brut,
        reglages: { ...neuf.reglages, ...brut.reglages, matieres: { ...neuf.reglages.matieres, ...(brut.reglages?.matieres ?? {}) } },
        niveau: { ...neuf.niveau, ...brut.niveau },
        test: { ...neuf.test, ...brut.test },
        recents: { ...neuf.recents, ...brut.recents },
      };
    }
  } catch {
    /* on repart de zéro */
  }
  cache = e;
  return e;
}
const abonnes = new Set<() => void>();
function ecrire(e: Etat) {
  cache = e;
  storageSet(CLE, JSON.stringify(e));
  abonnes.forEach((f) => f());
}
export function abonnerEcole(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

// ---------------------------------------------------------------- réglages (Coin des parents)
export const reglagesEcole = () => lire().reglages;
export function changerReglages(r: Partial<Reglages>) {
  const e = lire();
  const avant = e.reglages.classe;
  const reglages = { ...e.reglages, ...r, matieres: { ...e.reglages.matieres, ...(r.matieres ?? {}) } };
  let niveau = e.niveau;
  // Nouvelle classe : on repart du niveau de cette classe.
  if (r.classe && r.classe !== avant) niveau = { maths: r.classe, francais: r.classe, anglais: r.classe };
  ecrire({ ...e, reglages, niveau });
}
export const ecoleActive = () => lire().reglages.actif;
export const niveauMatiere = (m: Matiere) => lire().niveau[m];
export const testFait = (m: Matiere) => lire().test[m];
export function ajusterNiveau(m: Matiere, pas: number) {
  const e = lire();
  ecrire({ ...e, niveau: { ...e.niveau, [m]: borner(e.niveau[m] + pas) }, recents: { ...e.recents, [m]: [] } });
}
const borner = (n: number) => Math.min(3.75, Math.max(1, Math.round(n * 4) / 4));
export const NOMS_CLASSE = { 1: "CM2", 2: "6e", 3: "5e" } as const;
/** « 6e », « 6e, bientôt 5e »… */
export function nomNiveau(n: number) {
  const base = Math.floor(n) as 1 | 2 | 3;
  return n - base >= 0.5 && base < 3 ? `${NOMS_CLASSE[base]}, bientôt ${NOMS_CLASSE[(base + 1) as 2 | 3]}` : NOMS_CLASSE[base];
}

export function remettreAZero() {
  const r = lire().reglages;
  const e = etatNeuf();
  ecrire({ ...e, reglages: r, niveau: { maths: r.classe, francais: r.classe, anglais: r.classe } });
}

// ---------------------------------------------------------------- les compétences
let COMPETENCES: Competence[] = [];
export function enregistrerCompetences(c: Competence[]) {
  COMPETENCES = c;
}
export const competences = () => COMPETENCES;

/** Les compétences ouvertes pour une matière : celles du niveau atteint (et des niveaux en dessous). */
export function competencesOuvertes(m: Matiere) {
  const niv = Math.floor(niveauMatiere(m));
  return COMPETENCES.filter((c) => c.matiere === m && c.n <= niv);
}

function cartesDe(c: Competence) {
  return c.items ?? [c.id];
}

/** Ce qu'il faut revoir aujourd'hui. */
export function aRevoir(matieres: Matiere[]) {
  const e = lire();
  const j = jourActuel();
  const ouvertes = new Map(matieres.flatMap((m) => competencesOuvertes(m)).map((c) => [c.id, c]));
  const dues: { c: Competence; cle: string; b: number }[] = [];
  for (const [cle, carte] of Object.entries(e.cartes)) {
    if (carte.d > j) continue;
    const comp = ouvertes.get(cle.split("|")[0]);
    if (comp) dues.push({ c: comp, cle, b: carte.b });
  }
  return dues.sort((a, b) => a.b - b.b);
}

/** Choisir la prochaine question : d'abord ce qui est à revoir, sinon une nouvelle carte. */
export function prochaineQuestion(matieres: Matiere[], dejaPosees: Set<string>, r: Hasard = hasard): Question | null {
  if (!matieres.length) return null;
  const e = lire();
  const dues = aRevoir(matieres).filter((d) => !dejaPosees.has(d.cle));
  // Une fois sur deux, une révision (quand il y en a), pour garder de la nouveauté.
  if (dues.length && (r() < 0.55 || dues.length > 20)) {
    const d = dues[Math.floor(r() * Math.min(dues.length, 6))];
    return d.c.gen(r, d.cle.split("|")[1] ?? d.cle);
  }
  // Une nouvelle carte : une matière au hasard, une compétence (plutôt du niveau le plus haut atteint).
  for (let essai = 0; essai < 12; essai++) {
    const m = unDe(r, matieres);
    const ouvertes = competencesOuvertes(m);
    if (!ouvertes.length) continue;
    const niv = Math.floor(niveauMatiere(m));
    const poids = ouvertes.map((c) => (c.n === niv ? 3 : c.n === niv - 1 ? 1.2 : 0.5));
    let t = r() * poids.reduce((a, b) => a + b, 0);
    let comp = ouvertes[0];
    for (let i = 0; i < ouvertes.length; i++) {
      t -= poids[i];
      if (t <= 0) {
        comp = ouvertes[i];
        break;
      }
    }
    const toutes = cartesDe(comp);
    const nouvelles = toutes.filter((it) => !e.cartes[cleCarte(comp, it)] && !dejaPosees.has(cleCarte(comp, it)));
    const pool = nouvelles.length ? nouvelles : toutes.filter((it) => !dejaPosees.has(cleCarte(comp, it)));
    if (!pool.length && comp.items) continue;
    const item = pool.length ? unDe(r, pool) : comp.id;
    return comp.gen(r, item);
  }
  return null;
}

/** La clé d'une carte : « compétence|élément » (ou juste la compétence). */
export function cleCarte(c: Competence, item: string) {
  return c.items ? `${c.id}|${item}` : c.id;
}

/** Une question du test de départ, pour un niveau donné. */
export function questionDeTest(m: Matiere, n: 1 | 2 | 3, r: Hasard = hasard, sansEcoute = false): Question | null {
  const liste = COMPETENCES.filter((c) => c.matiere === m && c.n === n);
  if (!liste.length) return null;
  let q: Question | null = null;
  // Sans voix anglaise, on ne pose pas de question qu'il faut entendre pour la faire.
  for (let essai = 0; essai < 60; essai++) {
    const c = unDe(r, liste);
    q = c.gen(r, c.items ? unDe(r, c.items) : c.id);
    if (!sansEcoute || !ecouteSeule(q)) return q;
  }
  return q;
}

/** Une question dont la phrase anglaise n'est écrite nulle part (il faut l'entendre pour répondre). */
export function ecouteSeule(q: Question): boolean {
  if (q.dire?.langue !== "en") return false;
  const vu = [q.enonce, q.sous ?? "", q.texte ?? ""].join(" ");
  return !vu.includes(q.dire.texte) && !q.couleur;
}

/** La fin du test de départ : le niveau de départ selon les réponses (par niveau : justes / posées). */
export function finirTest(m: Matiere, resultats: Record<1 | 2 | 3, { ok: number; n: number }>) {
  const e = lire();
  const taux = (k: 1 | 2 | 3) => (resultats[k].n ? resultats[k].ok / resultats[k].n : 0);
  let niv = 1;
  if (taux(1) >= 0.6) niv = 1.75;
  if (taux(1) >= 0.6 && taux(2) >= 0.5) niv = 2;
  if (taux(1) >= 0.6 && taux(2) >= 0.75) niv = 2.5;
  if (taux(1) >= 0.6 && taux(2) >= 0.75 && taux(3) >= 0.6) niv = 3;
  // On ne descend pas sous la classe moins un cran, ni ne monte de plus d'un cran au-dessus.
  const classe = e.reglages.classe;
  niv = Math.max(classe - 1, Math.min(classe + 1, niv));
  ecrire({ ...e, niveau: { ...e.niveau, [m]: borner(niv) }, test: { ...e.test, [m]: true } });
}

/** Noter une réponse : la carte change de boîte, le niveau s'ajuste, la journée se remplit. */
export function noterEcole(q: Question, juste: boolean, donne = "") {
  const e = lire();
  const j = jourActuel();
  const avant = e.cartes[q.cle] ?? { b: 0, d: j, ok: 0, ko: 0 };
  const b = juste ? Math.min(avant.b + 1, INTERVALLES.length - 1) : 0;
  const carte: Carte = { b, d: j + (juste ? INTERVALLES[b] : 0), ok: avant.ok + (juste ? 1 : 0), ko: avant.ko + (juste ? 0 : 1) };
  const recents = [...(e.recents[q.matiere] ?? []), juste ? 1 : 0].slice(-20);
  let niveau = e.niveau;
  let nouveauxRecents = recents;
  if (recents.length >= 12) {
    const taux = recents.reduce((a, x) => a + x, 0) / recents.length;
    if (taux >= 0.92) {
      niveau = { ...niveau, [q.matiere]: borner(niveau[q.matiere] + 0.25) };
      nouveauxRecents = [];
    } else if (taux < 0.65) {
      niveau = { ...niveau, [q.matiere]: borner(niveau[q.matiere] - 0.25) };
      nouveauxRecents = [];
    }
  }
  const jours = [...e.jours];
  let jour = jours.find((x) => x.j === j);
  if (!jour) {
    jour = { j, ok: 0, ko: 0, s: 0, seance: false };
    jours.push(jour);
  }
  if (juste) jour.ok++;
  else jour.ko++;
  const erreurs = juste ? e.erreurs : [{ j, enonce: q.enonce.replace(/\*\*/g, ""), donne, solution: q.solution ?? "", matiere: q.matiere }, ...e.erreurs].slice(0, 40);
  ecrire({ ...e, cartes: { ...e.cartes, [q.cle]: carte }, niveau, recents: { ...e.recents, [q.matiere]: nouveauxRecents }, jours: jours.slice(-60), erreurs });
  return { monte: niveau[q.matiere] > e.niveau[q.matiere], descend: niveau[q.matiere] < e.niveau[q.matiere] };
}

export function noterTemps(secondes: number, seanceFinie: boolean) {
  const e = lire();
  const j = jourActuel();
  const jours = [...e.jours];
  let jour = jours.find((x) => x.j === j);
  if (!jour) {
    jour = { j, ok: 0, ko: 0, s: 0, seance: false };
    jours.push(jour);
  }
  jour.s += Math.round(secondes);
  if (seanceFinie) jour.seance = true;
  ecrire({ ...e, jours: jours.slice(-60) });
}

export const seanceDuJourFaite = () => !!lire().jours.find((x) => x.j === jourActuel())?.seance;
export const joursEcole = () => lire().jours;
export const erreursEcole = () => lire().erreurs;
export const recordTables = () => lire().record;
export function noterRecord(n: number) {
  const e = lire();
  if (n > e.record) ecrire({ ...e, record: n });
}

/** Les progrès d'une matière : combien de cartes sont bien sues (boîte 3 et plus) sur toutes les cartes ouvertes. */
export function progresMatiere(m: Matiere) {
  const e = lire();
  const ouvertes = competencesOuvertes(m);
  let total = 0;
  let sues = 0;
  let vues = 0;
  for (const c of ouvertes) {
    for (const it of cartesDe(c)) {
      total++;
      const k = e.cartes[cleCarte(c, it)];
      if (k) vues++;
      if (k && k.b >= 3) sues++;
    }
  }
  return { total, sues, vues };
}

/** Pour le carnet des parents : chaque compétence déjà travaillée, avec son taux de réussite. */
export function bilanCompetences() {
  const e = lire();
  return COMPETENCES.map((c) => {
    let ok = 0;
    let ko = 0;
    for (const it of cartesDe(c)) {
      const k = e.cartes[cleCarte(c, it)];
      if (k) {
        ok += k.ok;
        ko += k.ko;
      }
    }
    return { c, ok, ko };
  }).filter((x) => x.ok + x.ko > 0);
}

// ---------------------------------------------------------------- le petit « ? » : signaler une erreur dans une question
export function signalerQuestion(q: Question) {
  const e = lire();
  const liste = (e.signalements ?? []).filter((x) => x.cle !== q.cle);
  const enonce = [q.enonce.replace(/\*\*/g, ""), q.sous && q.sous !== q.enonce ? q.sous : ""].filter(Boolean).join(" — ");
  ecrire({ ...e, signalements: [{ j: jourActuel(), cle: q.cle, enonce, solution: q.solution ?? "" }, ...liste].slice(0, 50) });
}
export const questionsSignalees = () => lire().signalements ?? [];
export function effacerSignalementsEcole() {
  const e = lire();
  ecrire({ ...e, signalements: [] });
}
