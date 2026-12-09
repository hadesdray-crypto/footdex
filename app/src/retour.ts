// La flèche « retour » du téléphone (Android).
// Pas à pas : on referme d'abord la fenêtre ouverte, puis on revient à la page d'avant,
// puis, à l'accueil, une fenêtre propose de quitter l'application.
import { useSyncExternalStore } from "react";
import { ecouter, appeler, moduleDisponible } from "./natif";
import { back, parse, type Route } from "./router";
import { fermerCoucheHaute } from "./ui/cards";

let ouverte = false;
const abonnes = new Set<() => void>();

function changer(oui: boolean) {
  if (ouverte === oui) return;
  ouverte = oui;
  for (const f of abonnes) f();
}

export function useQuitterOuvert(): boolean {
  return useSyncExternalStore(
    (cb: () => void) => {
      abonnes.add(cb);
      return () => abonnes.delete(cb);
    },
    () => ouverte,
  );
}

export function resterDansAppli() {
  changer(false);
}

export function quitterAppli() {
  changer(false);
  appeler("App", "exitApp").catch(() => {});
}

const ACCUEIL: Route = { page: "accueil" };

/** Ce que fait un appui sur la flèche retour. */
export function surRetour() {
  if (ouverte) {
    changer(false);
    return;
  }
  if (fermerCoucheHaute()) return;
  if (parse(window.location.hash).page !== "accueil") {
    back(ACCUEIL);
    return;
  }
  changer(true);
}

export function demarrerRetour() {
  if (!moduleDisponible("App")) return;
  void ecouter("App", "backButton", () => surRetour());
}
