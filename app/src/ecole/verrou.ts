// La porte de l'école : chaque jour, Raphaël fait d'abord quelques minutes d'exercices (10 par défaut),
// puis toute l'encyclopédie s'ouvre. « D'abord on s'entraîne, ensuite on explore. »
//
// On compte seulement le temps « actif » : l'écran est allumé ET il a répondu il y a moins d'une minute.
// Laisser la tablette posée sur une question ne fait donc pas avancer le compteur.
// Un adulte (code du Coin des parents) peut ouvrir l'application sans exercice pour la journée.
import { useEffect, useState } from "react";
import { abonnerEcole, ecoleActive, joursEcole, jourActuel, noterTemps } from "./moteur";
import { storageGet, storageSet } from "../util";

const CLE = "footdex.verrou-ecole";
const CLE_OUVERT = "footdex.verrou-ouvert-jour";
export const MINUTES_POSSIBLES = [5, 10, 15, 20] as const;
type Reglage = { actif: boolean; minutes: number };
// Éteint d'office pour Footdex : un adulte peut l'allumer dans Réglages, « Pour les grands », « L'école ».
const DEFAUT: Reglage = { actif: false, minutes: 10 };

function lire(): Reglage {
  try {
    return { ...DEFAUT, ...JSON.parse(storageGet(CLE) || "{}") };
  } catch {
    return DEFAUT;
  }
}
export const reglageVerrou = lire;
export function changerVerrou(r: Partial<Reglage>) {
  storageSet(CLE, JSON.stringify({ ...lire(), ...r }));
  publier();
}

/** Un adulte ouvre l'application pour aujourd'hui, sans exercice. */
export function ouvrirSansExercice() {
  storageSet(CLE_OUVERT, String(jourActuel()));
  publier();
}
const ouvertParAdulte = () => {
  return Number(storageGet(CLE_OUVERT)) === jourActuel();
};

// ---------------------------------------------------------------- le temps actif
let enAttente = 0; // secondes pas encore enregistrées
let derniereAction = 0;
/** Appelé à chaque réponse ou chiffre tapé : il travaille. */
export function signalerActivite() {
  derniereAction = Date.now();
}
let minuteur = 0;
let compteurs = 0;
function tic() {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - derniereAction > 60000) return;
  enAttente++;
  if (enAttente >= 10) vider();
  publier();
}
function vider() {
  if (enAttente > 0) noterTemps(enAttente, false);
  enAttente = 0;
}
/** À mettre dans chaque écran d'exercice : le compteur tourne tant que l'écran est ouvert. */
export function useCompteurEcole(actif = true) {
  useEffect(() => {
    if (!actif) return;
    signalerActivite();
    compteurs++;
    if (compteurs === 1) minuteur = window.setInterval(tic, 1000);
    return () => {
      compteurs--;
      vider();
      publier();
      if (compteurs === 0) window.clearInterval(minuteur);
    };
  }, [actif]);
}

// ---------------------------------------------------------------- l'état de la porte
export type EtatVerrou = { ferme: boolean; faites: number; requises: number; secondes: number };
export function calculerVerrou(): EtatVerrou {
  const r = lire();
  const jour = joursEcole().find((x) => x.j === jourActuel());
  const secondes = (jour?.s ?? 0) + enAttente;
  const requises = r.minutes * 60;
  const actif = r.actif && ecoleActive() && !ouvertParAdulte();
  return { ferme: actif && secondes < requises, faites: Math.min(requises, secondes), requises, secondes };
}
const abonnes = new Set<(e: EtatVerrou) => void>();
let etaitFerme: boolean | null = null;
const finis = new Set<() => void>();
function publier() {
  const e = calculerVerrou();
  abonnes.forEach((f) => f(e));
  if (etaitFerme === true && !e.ferme) finis.forEach((f) => f());
  etaitFerme = e.ferme;
}
/** Quand les minutes du jour viennent d'être faites (pour que le personnage félicite). */
export function quandOuvert(f: () => void) {
  finis.add(f);
  return () => {
    finis.delete(f);
  };
}
export function useVerrou() {
  const [e, setE] = useState(calculerVerrou);
  useEffect(() => {
    abonnes.add(setE);
    setE(calculerVerrou());
    const t = window.setInterval(() => setE(calculerVerrou()), 30000); // un nouveau jour
    const d = abonnerEcole(() => setE(calculerVerrou()));
    return () => {
      d();
      abonnes.delete(setE);
      window.clearInterval(t);
    };
  }, []);
  return e;
}
