// Hash routing with plain tokens (letters, digits, hyphens), as the claude.ai viewer allows.
import { useSyncExternalStore } from "react";

export type Route =
  | { page: "accueil" }
  | { page: "joueurs" }
  | { page: "fiche"; id: string }
  | { page: "jeu"; id: number }
  | { page: "paquets" }
  | { page: "classeur" }
  | { page: "collection" }
  | { page: "matchs" }
  | { page: "match"; id: string }
  | { page: "scores" }
  | { page: "coupes" }
  | { page: "coupe"; id: string }
  | { page: "clubs" }
  | { page: "club"; id: string }
  | { page: "saison" }
  | { page: "lexique" }
  | { page: "defi" }
  | { page: "grand-defi" }
  | { page: "histoires" }
  | { page: "videos" }
  | { page: "sources" }
  | { page: "carte" }
  | { page: "coffre" }
  | { page: "jeux" }
  | { page: "parents" }
  | { page: "reglages" }
  | { page: "plus" }
  | { page: "decouvrir" }
  | { page: "moi" }
  | { page: "personnage" }
  | { page: "mission" }
  | { page: "machine" }
  | { page: "reg-personnage" }
  | { page: "reg-voix" }
  | { page: "reg-copains" }
  | { page: "reg-bruitages" }
  | { page: "reg-sons" }
  | { page: "reg-apparence" }
  | { page: "reg-maj" }
  | { page: "reg-sauvegarde" }
  | { page: "reg-grands" }
  | { page: "reg-ecran" }
  | { page: "reg-jeu" }
  | { page: "reg-atelier" }
  | { page: "reg-dev" }
  | { page: "reg-reparer" }
  | { page: "reg-ecole" }
  | { page: "ecole"; vue: string };

const SIMPLE = new Set([
  "accueil", "joueurs", "paquets", "classeur", "collection", "matchs", "scores", "coupes", "clubs", "saison",
  "lexique", "defi", "grand-defi", "histoires", "videos", "sources", "carte", "coffre", "jeux", "parents", "reglages", "plus",
  "decouvrir", "moi", "personnage", "mission", "machine",
  "reg-personnage", "reg-voix", "reg-copains", "reg-bruitages", "reg-sons", "reg-apparence", "reg-maj", "reg-sauvegarde", "reg-grands", "reg-ecran", "reg-jeu", "reg-atelier", "reg-dev", "reg-reparer", "reg-ecole",
]);

export function parse(hash: string): Route {
  const token = decodeURIComponent(hash.replace(/^#/, "")).trim();
  if (SIMPLE.has(token)) return { page: token } as Route;
  // L'école : « ecole », « ecole-seance », « ecole-table-7 », « ecole-cours-c123 »…
  if (token === "ecole" || token.startsWith("ecole-")) return { page: "ecole", vue: token.slice(6) };
  const dash = token.indexOf("-");
  if (dash > 0) {
    const head = token.slice(0, dash);
    const rest = token.slice(dash + 1);
    if (head === "fiche" && rest) return { page: "fiche", id: rest };
    if (head === "jeu" && /^\d+$/.test(rest)) return { page: "jeu", id: Number(rest) };
    if (head === "match" && rest) return { page: "match", id: rest };
    if (head === "coupe" && rest) return { page: "coupe", id: rest };
    if (head === "club" && rest) return { page: "club", id: rest };
  }
  return { page: "accueil" };
}

export function token(route: Route): string {
  switch (route.page) {
    case "fiche": return `fiche-${route.id}`;
    case "jeu": return `jeu-${route.id}`;
    case "match": return `match-${route.id}`;
    case "coupe": return `coupe-${route.id}`;
    case "club": return `club-${route.id}`;
    case "ecole": return route.vue ? `ecole-${route.vue}` : "ecole";
    default: return route.page;
  }
}

export function href(route: Route): string {
  return `#${token(route)}`;
}

function read(): string {
  try {
    return window.location.hash;
  } catch {
    return "";
  }
}

let current = read();
let currentRoute = parse(current);
const listeners = new Set<() => void>();
const scrolls = new Map<string, number>();
let pushed = false;
let depth = 0;

window.addEventListener("hashchange", () => {
  const prevToken = token(currentRoute);
  scrolls.set(prevToken, window.scrollY);
  current = read();
  currentRoute = parse(current);
  const restore = !pushed ? scrolls.get(token(currentRoute)) : undefined;
  if (pushed) depth += 1;
  else if (depth > 0) depth -= 1;
  pushed = false;
  for (const fn of listeners) fn();
  requestAnimationFrame(() => window.scrollTo(0, restore ?? 0));
});

export function useRoute(): Route {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => currentRoute,
  );
}

export function go(route: Route) {
  const next = href(route);
  if (next === read()) {
    window.scrollTo(0, 0);
    return;
  }
  pushed = true;
  window.location.hash = next;
}

/** Goes back only through pages opened inside the app, never out of it. */
export function back(fallback: Route) {
  if (depth > 0) window.history.back();
  else go(fallback);
}
