// Les nombres écrits et l'heure en anglais.
import { type Competence } from "../moteur";
import { parPatrons, pick, qChoix, qSaisie } from "./anglais-outils";

const UNITES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const DIZAINES = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 0 à 100 en anglais : 47 donne « forty-seven ». */
export function enLettres(n: number): string {
  if (n === 100) return "one hundred";
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${DIZAINES[d]}-${UNITES[u]}` : DIZAINES[d];
}
const ecritures = (n: number) => {
  const w = enLettres(n);
  const l = [w, w.replace(/-/g, " ")];
  if (n === 100) l.push("a hundred");
  return l;
};
const aleaNombre = (r: () => number) => 13 + Math.floor(r() * 88); // 13 à 100

/** Des nombres qu'on confond facilement avec n (14 et 40, 47 et 74…). */
function voisins(n: number, min = 11): number[] {
  const l = new Set<number>();
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (n >= 20 && n < 100 && u) l.add(u * 10 + d);
  if (n > 12 && n < 20) l.add((n - 10) * 10);
  if (n >= 30 && n < 100 && !u) l.add(d + 10);
  l.add(n + 10);
  l.add(n - 10);
  l.add(n + 1);
  l.add(n - 1);
  return [...l].filter((x) => x >= min && x <= 100 && x !== n);
}

const nombres = parPatrons("a-nombres-ecrire", "Écrire et comprendre les nombres jusqu'à 100", 2, [
  (r) => {
    const n = aleaNombre(r);
    return qChoix(r, { enonce: "Écoute. Quel nombre entends-tu ?", dire: enLettres(n), bonne: String(n), autres: voisins(n).map(String), aide: `« ${enLettres(n)} » s'écrit ${n}. Attention : les nombres en -teen (fourteen) finissent par un son long, ceux en -ty (forty) par un son court.` });
  },
  (r) => {
    const n = aleaNombre(r);
    return qSaisie({ enonce: `Écris ce nombre en anglais : **${n}**`, sous: "Pour les nombres composés, on met un tiret : twenty-one.", bonnes: ecritures(n), aide: `${n} s'écrit « ${enLettres(n)} ».`, solution: enLettres(n) });
  },
  (r) => {
    const n = aleaNombre(r);
    return qSaisie({ enonce: `Écris ce nombre en chiffres : **${enLettres(n)}**`, dire: enLettres(n), bonnes: [String(n)], clavier: "chiffres", aide: `« ${enLettres(n)} » s'écrit ${n}.`, solution: String(n) });
  },
  (r) => {
    const plus = r() < 0.5;
    let a: number;
    let b: number;
    if (plus) {
      a = 10 + Math.floor(r() * 9) * 5; // 10 à 50
      b = 5 + Math.floor(r() * 9) * 5; // 5 à 45
    } else {
      a = 20 + Math.floor(r() * 17) * 5; // 20 à 100
      b = 5 + Math.floor(r() * (a / 5 - 1)) * 5; // 5 à a - 5
    }
    const res = plus ? a + b : a - b;
    const mots = plus ? "plus" : "minus";
    return qChoix(r, { enonce: `Combien font **${enLettres(a)} ${mots} ${enLettres(b)}** ?`, sous: `${enLettres(a)} ${plus ? "+" : "−"} ${enLettres(b)}`, bonne: enLettres(res), autres: voisins(res, 1).map(enLettres), aide: `${a} ${plus ? "+" : "−"} ${b} = ${res}, et ${res} s'écrit « ${enLettres(res)} ». « plus » veut dire « plus », « minus » veut dire « moins ».` });
  },
]);

// ---------------------------------------------------------------- l'heure
const MINUTES: Record<number, string> = { 5: "five", 10: "ten", 20: "twenty", 25: "twenty-five" };
const prochaine = (h: number) => (h === 12 ? 1 : h + 1);
/** « It's half past four. » pour 4 h 30. */
function phraseHeure(h: number, m: number): string {
  if (m === 0) return `It's ${enLettres(h)} o'clock.`;
  if (m === 30) return `It's half past ${enLettres(h)}.`;
  if (m === 15) return `It's quarter past ${enLettres(h)}.`;
  if (m === 45) return `It's quarter to ${enLettres(prochaine(h))}.`;
  if (m < 30) return `It's ${MINUTES[m]} past ${enLettres(h)}.`;
  return `It's ${MINUTES[60 - m]} to ${enLettres(prochaine(h))}.`;
}
const affiche = (h: number, m: number) => `${h} h ${m < 10 ? "0" + m : m}`;

function heureComp(id: string, nom: string, n: 2 | 3, minutes: number[]): Competence {
  const tirer = (r: () => number) => ({ h: 1 + Math.floor(r() * 12), m: pick(r, minutes) });
  const autresHeures = (r: () => number, h: number, m: number) => {
    const l = new Set<string>();
    for (let i = 0; i < 40 && l.size < 8; i++) {
      const x = i % 3 === 0 ? { h, m: pick(r, minutes) } : i % 3 === 1 ? { h: 1 + Math.floor(r() * 12), m } : tirer(r);
      if (x.h !== h || x.m !== m) l.add(`${x.h}|${x.m}`);
    }
    return [...l].map((s) => s.split("|").map(Number));
  };
  return parPatrons(id, nom, n, [
    (r) => {
      const { h, m } = tirer(r);
      const phrase = phraseHeure(h, m);
      const fausses = autresHeures(r, h, m).map(([a, b]) => affiche(a, b));
      return qChoix(r, { enonce: "Écoute. Quelle heure est-il ?", dire: phrase, bonne: affiche(h, m), autres: fausses, aide: `« ${phrase} » veut dire qu'il est ${affiche(h, m)}. « past » veut dire « après », « to » veut dire « moins ».` });
    },
    (r) => {
      const { h, m } = tirer(r);
      const phrase = phraseHeure(h, m);
      const fausses = autresHeures(r, h, m).map(([a, b]) => phraseHeure(a, b));
      return qChoix(r, { enonce: `Comment dit-on **${affiche(h, m)}** en anglais ?`, bonne: phrase, autres: fausses, aide: `${affiche(h, m)} se dit « ${phrase} ». Jusqu'à 30 minutes on dit « past » ; après, on dit « to » avec l'heure suivante.` });
    },
    (r) => {
      const { h, m } = tirer(r);
      const phrase = phraseHeure(h, m);
      return qSaisie({ enonce: `Écris l'heure en anglais : **${affiche(h, m)}**`, sous: "Commence par It's. Exemple : It's half past two.", bonnes: [...new Set([phrase, phrase.replace("It's", "It is"), phrase.replace("quarter", "a quarter"), phrase.replace("It's", "It is").replace("quarter", "a quarter")])], aide: `On écrit « ${phrase} ».`, solution: phrase });
    },
  ]);
}
const HEURE_1 = heureComp("a-heure-1", "Dire l'heure : pile, et demie, et quart", 2, [0, 15, 30, 45]);
const HEURE_2 = heureComp("a-heure-2", "Dire l'heure : toutes les cinq minutes", 3, [5, 10, 20, 25, 35, 40, 50, 55]);

export const COMP_NOMBRES: Competence[] = [nombres, HEURE_1, HEURE_2];
