// « Mon livre des pouvoirs » : chaque chose bien apprise débloque un « pouvoir », avec ce qu'elle permet
// de faire dans la vraie vie (« Maintenant que tu connais la table de 7, tu peux… »).
// Les études sur la motivation montrent qu'on apprend mieux quand on voit à quoi ça sert,
// surtout si l'élève dit lui-même à quoi ça lui servira : le personnage lui pose donc la question.
// Tout reste sur l'appareil.
import { bilanCompetences, competences, jourActuel, type Matiere } from "./moteur";
import { storageGet, storageSet } from "../util";

export type Pouvoir = { id: string; titre: string; texte: string; j: number; usage?: string };
const CLE = "footdex.pouvoirs";

const TABLES: Record<number, string> = {
  1: "N'importe quel nombre fois 1 reste le même : 1 × 1 000 000 = 1 000 000. Facile, même avec des nombres géants.",
  2: "Tu comptes les jambes d'une équipe sans compter une par une : 11 joueurs, 22 jambes.",
  3: "Une victoire vaut 3 points en championnat : 8 victoires, 24 points. Tu peux calculer un classement de tête.",
  4: "Un tournoi de 4 équipes par poule, 6 poules : 24 équipes. Tu organises un tournoi en un clin d'œil.",
  5: "5 minutes, 10, 15… sur l'horloge du stade, tu lis le temps de jeu plus vite.",
  6: "6 boîtes de 6 ballons : 36 ballons pour l'entraînement, sans compter.",
  7: "Une semaine a 7 jours : 5 semaines, 35 jours. Tu calcules combien de jours avant le prochain match.",
  8: "8 rangées de 9 sièges dans une tribune : 72 places. Tu peux remplir un stade de tête.",
  9: "Vérifie-toi tout seul : les chiffres d'un résultat de la table de 9 font toujours 9 ensemble (9 × 7 = 63, et 6 + 3 = 9).",
  10: "Fois 10, on ajoute un zéro : 7 billets de 10 euros font 70 euros. Tu comptes ton argent tout de suite.",
};
const COMPETENCES: Record<string, string> = {};
const PAR_MATIERE: Record<Matiere, string> = {
  maths: "Avec ça, tu résous des problèmes de la vraie vie : scores, budgets, distances, statistiques de joueurs.",
  francais: "Avec ça, tu écris et tu expliques clairement, et tout le monde te comprend.",
  anglais: "Avec ça, tu comprends les interviews des joueurs et tu peux parler avec des gens du monde entier.",
};
export const USAGES = ["Pour l'école", "Pour la vie de tous les jours", "Pour le foot"];

function lire(): Pouvoir[] {
  try {
    return JSON.parse(storageGet(CLE) || "[]");
  } catch {
    return [];
  }
}
function ecrire(l: Pouvoir[]) {
  storageSet(CLE, JSON.stringify(l));
  abonnes.forEach((f) => f());
}
const abonnes = new Set<() => void>();
export function abonnerPouvoirs(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}
export const mesPouvoirs = () => lire();

// Les pouvoirs qui viennent d'être gagnés et pas encore montrés.
const aMontrer: Pouvoir[] = [];
export const prochainAMontrer = () => aMontrer[0] ?? null;
export function montre() {
  aMontrer.shift();
  abonnes.forEach((f) => f());
}

function debloquer(p: Omit<Pouvoir, "j">) {
  const l = lire();
  if (l.some((x) => x.id === p.id)) return;
  const nouveau = { ...p, j: jourActuel() };
  ecrire([nouveau, ...l]);
  aMontrer.push(nouveau);
  abonnes.forEach((f) => f());
}
export function noterUsage(id: string, usage: string) {
  ecrire(lire().map((x) => (x.id === id ? { ...x, usage } : x)));
}

export function pouvoirTable(t: number) {
  debloquer({ id: `table-${t}`, titre: `La table de ${t}, par cœur`, texte: `Maintenant que tu connais la table de ${t} par cœur… ${TABLES[t]}` });
  const toutes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((n) => lire().some((x) => x.id === `table-${n}`));
  if (toutes)
    debloquer({
      id: "tables-toutes",
      titre: "Toutes les tables, par cœur !",
      texte: "Tu connais toutes les tables par cœur. Maintenant les divisions, les fractions et le calcul mental vont beaucoup plus vite, et tu peux te concentrer sur la méthode. C'est ton entraînement qui a fait ça.",
    });
}

/** Après une réponse : si cette compétence est maintenant bien sue (6 réponses ou plus, 85 % justes), un pouvoir. */
export function verifierCompetence(idComp: string) {
  if (idComp.startsWith("m-tables")) return; // les tables ont leurs propres pouvoirs, une table à la fois
  const b = bilanCompetences().find((x) => x.c.id === idComp);
  if (!b || b.ok + b.ko < 6 || b.ok / (b.ok + b.ko) < 0.85) return;
  const c = competences().find((x) => x.id === idComp);
  if (!c) return;
  const texte = COMPETENCES[c.id] ? `Maintenant que tu sais ça… ${COMPETENCES[c.id]}` : `Maintenant que tu sais ça… ${PAR_MATIERE[c.matiere]}`;
  debloquer({ id: `comp-${c.id}`, titre: c.nom, texte });
}
