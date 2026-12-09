// Ce que le personnage dit pendant les exercices. Choix faits d'après les études sur l'apprentissage :
// - on félicite le travail, la méthode et les progrès, jamais « tu es intelligent » (Mueller et Dweck 1998) ;
// - pas de superlatifs exagérés (Brummelman et al. 2014) ;
// - une erreur est présentée comme le moment où le cerveau apprend (Blackwell et al. 2007) ;
// - on compare Raphaël à lui-même, jamais aux autres ; des petits buts proches (Bandura et Schunk 1981).
import { say } from "../mascot/state";

const unDe = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];

export const APRES_ERREUR = [
  "Pas grave. C'est en ratant qu'on règle la frappe. Regarde bien la bonne réponse, elle va revenir.",
  "Une erreur, c'est un entraînement. Les grands joueurs ratent aussi, puis ils corrigent.",
  "Pas encore. Tu ne le sais pas encore, mais tu vas le savoir.",
  "On corrige et on repart. C'est comme ça qu'on progresse.",
];
export const REUSSI_APRES_ERREUR = [
  "Tu t'étais trompé tout à l'heure, et maintenant tu le sais. Ton cerveau vient d'apprendre quelque chose.",
  "Tout à l'heure c'était difficile, maintenant c'est réglé. C'est ça, l'entraînement.",
];
export const SERIE = [
  "Cinq de suite. Ton entraînement paie.",
  "Bonne concentration, tu enchaînes.",
  "Tu as trouvé la bonne méthode. Continue comme ça.",
  "Tu travailles bien, ça se voit dans tes réponses.",
];
export const RAPIDE = ["Celui-là, sans hésiter : il est rangé dans ta mémoire.", "Du premier coup. Il est par cœur."];

/** Le personnage dit une phrase (bulle et voix). */
export function encourager(liste: readonly string[]) {
  const t = unDe(liste);
  say(t);
  return t;
}

/** Le progrès par rapport à soi-même (« il y a 7 jours… »). */
export function phraseProgres(avant: number, maintenant: number, jours: number) {
  if (maintenant <= 0) return "Chaque calcul appris compte. On commence.";
  if (maintenant > avant) return `Il y a ${jours} jours, tu savais ${avant} calcul${avant > 1 ? "s" : ""} par cœur. Aujourd'hui, ${maintenant}. C'est ton travail qui a fait ça.`;
  return `Tu sais ${maintenant} calcul${maintenant > 1 ? "s" : ""} par cœur. Encore un peu d'entraînement et ce nombre va grandir.`;
}
