// Outils communs aux exercices d'anglais (fabrique de questions à choix et de saisies).
import { avecChoix, type Competence, type Hasard, type Question } from "../moteur";

export type Partie = Omit<Question, "cle" | "comp" | "matiere">;
export type Patron = (r: Hasard) => Partie;

type OptsChoix = {
  enonce: string;
  sous?: string;
  texte?: string;
  dire?: string;
  couleur?: string;
  bonne: string;
  autres: string[];
  aide: string;
  nb?: number;
};
/** Une question à choix : la bonne réponse et des fausses (sans doublon). */
export function qChoix(r: Hasard, o: OptsChoix): Partie {
  const { choix, bon } = avecChoix(r, o.bonne, o.autres, o.nb ?? 4);
  return {
    type: "choix",
    enonce: o.enonce,
    ...(o.sous ? { sous: o.sous } : {}),
    ...(o.texte ? { texte: o.texte } : {}),
    ...(o.dire ? { dire: { texte: o.dire, langue: "en" as const } } : {}),
    ...(o.couleur ? { couleur: o.couleur } : {}),
    choix,
    bon,
    aide: o.aide,
    solution: o.bonne,
  };
}

type OptsSaisie = {
  enonce: string;
  sous?: string;
  dire?: string;
  bonnes: string[];
  aide: string;
  solution?: string;
  clavier?: "chiffres" | "texte";
  type?: "saisie" | "dictee";
};
/** Une question à écrire : toutes les réponses acceptées sont dans `bonnes`. */
export function qSaisie(o: OptsSaisie): Partie {
  return {
    type: o.type ?? "saisie",
    enonce: o.enonce,
    ...(o.sous ? { sous: o.sous } : {}),
    ...(o.dire ? { dire: { texte: o.dire, langue: "en" as const } } : {}),
    reponses: o.bonnes,
    clavier: o.clavier ?? "texte",
    aide: o.aide,
    solution: o.solution ?? o.bonnes[0],
  };
}

/** Une compétence faite de plusieurs « modèles » de questions (chacun est une carte). */
export function parPatrons(id: string, nom: string, n: 1 | 2 | 3, patrons: Patron[]): Competence {
  return {
    id,
    matiere: "anglais",
    nom,
    n,
    items: patrons.map((_, i) => String(i)),
    gen: (r, item) => {
      const p = patrons[Number(item)] ?? patrons[0];
      return { cle: `${id}|${item}`, comp: id, matiere: "anglais", ...p(r) };
    },
  };
}

/** Une compétence faite d'une liste d'éléments (chaque élément est une carte). */
export function parListe<T>(id: string, nom: string, n: 1 | 2 | 3, liste: readonly T[], f: (r: Hasard, t: T) => Partie): Competence {
  return {
    id,
    matiere: "anglais",
    nom,
    n,
    items: liste.map((_, i) => String(i)),
    gen: (r, item) => {
      const i = Number(item);
      const t = liste[i] ?? liste[0];
      return { cle: `${id}|${item}`, comp: id, matiere: "anglais", ...f(r, t) };
    },
  };
}

export const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const pick = <T,>(r: Hasard, l: readonly T[]) => l[Math.floor(r() * l.length)];
/** Prend `k` éléments différents au hasard. */
export function prendre<T>(r: Hasard, l: readonly T[], k: number): T[] {
  const t = [...l];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t.slice(0, k);
}
