// Les tables de multiplication « par cœur » : chaque calcul (de 1 × 1 à 10 × 10) est suivi un par un.
//
// - 7 × 8 et 8 × 7, c'est le même calcul (a × b = b × a) : il n'y en a que 55 différents à retenir, pas 100.
// - Un calcul est « su » quand il est juste plusieurs fois, « par cœur » quand il est juste ET rapide
//   (moins de 3 secondes en 6e, réponse tapée comprise) sur au moins 2 jours différents.
// - Boîtes de Leitner : juste = le calcul revient plus tard (1, 2, 4, 8, 16 jours) ; faux = il revient tout de suite.
// Tout reste sur l'appareil.
import { jourActuel } from "./moteur";
import { storageGet, storageSet } from "../util";

export const RAPIDE_MS = 3000;
const INTERVALLES = [0, 1, 2, 4, 8, 16, 32];
const CLE = "footdex.tables-coeur";

export type Fait = { b: number; d: number; ok: number; ko: number; rapides: number[]; dernierOk: boolean };
type Etat = { faits: Record<string, Fait>; historique: { j: number; coeur: number }[]; tablesFetees: number[] };

export const cleFait = (a: number, b: number) => (a <= b ? `${a}x${b}` : `${b}x${a}`);

let cache: Etat | null = null;
function lire(): Etat {
  if (cache) return cache;
  let e: Etat = { faits: {}, historique: [], tablesFetees: [] };
  try {
    e = { ...e, ...JSON.parse(storageGet(CLE) || "{}") };
  } catch {
    /* rien */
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
export function abonnerTables(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

export type Niveau = "nouveau" | "en-cours" | "su" | "coeur";
export function niveauFait(a: number, b: number): Niveau {
  const f = lire().faits[cleFait(a, b)];
  if (!f) return "nouveau";
  if (f.dernierOk && new Set(f.rapides).size >= 2) return "coeur";
  if (f.dernierOk && f.b >= 2) return "su";
  return "en-cours";
}
export const faitDe = (a: number, b: number) => lire().faits[cleFait(a, b)];

/** Noter une réponse. ms = temps de réponse (absent : on ne sait pas, donc pas « rapide »). */
export function noterFait(a: number, b: number, juste: boolean, ms?: number) {
  const e = lire();
  const j = jourActuel();
  const k = cleFait(a, b);
  const avant = e.faits[k] ?? { b: 0, d: j, ok: 0, ko: 0, rapides: [], dernierOk: false };
  const boite = juste ? Math.min(avant.b + 1, INTERVALLES.length - 1) : 0;
  const rapide = juste && ms !== undefined && ms <= RAPIDE_MS;
  const rapides = rapide ? [...new Set([...avant.rapides, j])].slice(-5) : juste ? avant.rapides : [];
  const f: Fait = { b: boite, d: j + (juste ? INTERVALLES[boite] : 0), ok: avant.ok + (juste ? 1 : 0), ko: avant.ko + (juste ? 0 : 1), rapides, dernierOk: juste };
  const faits = { ...e.faits, [k]: f };
  // Le nombre de calculs par cœur ce jour-là (pour se comparer à soi-même, jamais aux autres).
  const coeur = compterCoeur(faits);
  const historique = [...e.historique.filter((x) => x.j !== j), { j, coeur }].slice(-60);
  ecrire({ ...e, faits, historique });
}

function compterCoeur(faits: Record<string, Fait>) {
  let n = 0;
  for (let a = 1; a <= 10; a++)
    for (let b = 1; b <= 10; b++) {
      const f = faits[cleFait(a, b)];
      if (f && f.dernierOk && new Set(f.rapides).size >= 2) n++;
    }
  return n; // sur 100 cases du grand tableau
}
export const nombreParCoeur = () => compterCoeur(lire().faits);
export function nombreSus() {
  let n = 0;
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) if (["su", "coeur"].includes(niveauFait(a, b))) n++;
  return n;
}
/** Combien de calculs par cœur il y a quelques jours (le plus proche avant « il y a n jours »). */
export function parCoeurIlYA(n: number) {
  const j = jourActuel() - n;
  const avant = lire().historique.filter((x) => x.j <= j).pop();
  return avant ? avant.coeur : 0;
}
export const premierJour = () => lire().historique[0]?.j ?? null;

/** Une table est apprise quand ses 10 calculs sont « su » ; par cœur quand ils sont tous « par cœur ». */
export function etatTable(t: number) {
  let su = 0;
  let coeur = 0;
  for (let b = 1; b <= 10; b++) {
    const n = niveauFait(t, b);
    if (n === "coeur") coeur++;
    if (n === "su" || n === "coeur") su++;
  }
  return { su, coeur };
}
/** Les tables déjà fêtées (pour ne féliciter qu'une fois). */
export function tableAFeter(t: number) {
  const e = lire();
  if (e.tablesFetees.includes(t) || etatTable(t).coeur < 10) return false;
  ecrire({ ...e, tablesFetees: [...e.tablesFetees, t] });
  return true;
}

/** Les calculs à revoir aujourd'hui (les plus fragiles d'abord). */
export function faitsDus(): [number, number][] {
  const e = lire();
  const j = jourActuel();
  return Object.entries(e.faits)
    .filter(([, f]) => f.d <= j)
    .sort((x, y) => x[1].b - y[1].b)
    .map(([k]) => k.split("x").map(Number) as [number, number]);
}
