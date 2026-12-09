// « Mes cours » : les photos des leçons de l'école, rangées sur l'appareil (IndexedDB), jamais envoyées seules.
// Chaque cours garde sa photo (réduite et compressée), son titre, sa matière, et ce que le personnage en a compris.
export type MatiereCours = "maths" | "francais" | "anglais" | "sciences" | "histoire" | "geographie" | "autre";
export const MATIERES_COURS: { id: MatiereCours; nom: string }[] = [
  { id: "maths", nom: "Maths" },
  { id: "francais", nom: "Français" },
  { id: "anglais", nom: "Anglais" },
  { id: "sciences", nom: "Sciences et technologie" },
  { id: "histoire", nom: "Histoire" },
  { id: "geographie", nom: "Géographie" },
  { id: "autre", nom: "Autre" },
];

export type QuizCours = { question: string; choix: string[]; bonne: number; pourquoi: string };
export type Analyse = {
  titre?: string;
  matiere?: MatiereCours;
  texte?: string;
  resume?: string;
  explication?: string[];
  mots?: { mot: string; sens: string }[];
  quiz?: QuizCours[];
  pouvoir?: string;
};
export type Cours = {
  id: string;
  titre: string;
  matiere: MatiereCours;
  date: number;
  image: Blob;
  texte?: string; // le texte lu sur la photo (sur l'appareil)
  analyse?: Analyse; // l'explication du personnage (avec Internet, si un parent l'a permis)
  quizFaits?: number;
  meilleur?: number;
  discussion?: { qui: "eleve" | "perso"; texte: string }[]; // les questions posées au personnage
};

const BASE = "footdex-cours";
function ouvrir(): Promise<IDBDatabase> {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("cours", { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}
async function magasin<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await ouvrir();
  return new Promise((ok, ko) => {
    const t = db.transaction("cours", mode);
    const r = f(t.objectStore("cours"));
    t.oncomplete = () => ok(r.result);
    t.onerror = () => ko(t.error);
  });
}

const abonnes = new Set<() => void>();
export function abonnerCours(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}
const publier = () => abonnes.forEach((f) => f());

export const tousLesCours = () => magasin<Cours[]>("readonly", (s) => s.getAll());
export const unCours = (id: string) => magasin<Cours | undefined>("readonly", (s) => s.get(id));
export async function enregistrerCours(c: Cours) {
  await magasin("readwrite", (s) => s.put(c));
  publier();
}
export async function modifierCours(id: string, champs: Partial<Cours>) {
  const c = await unCours(id);
  if (!c) return;
  await enregistrerCours({ ...c, ...champs });
}
export async function supprimerCours(id: string) {
  await magasin("readwrite", (s) => s.delete(id));
  publier();
}

/** La photo, réduite (1600 px au plus) et compressée en JPEG : lisible, mais légère. */
export async function preparerPhoto(f: File): Promise<Blob> {
  const img = await createImageBitmap(f);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  img.close?.();
  return new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error("photo"))), "image/jpeg", 0.75));
}

export async function nouveauCours(f: File, matiere: MatiereCours): Promise<Cours> {
  const image = await preparerPhoto(f);
  const d = new Date();
  const nom = matiere === "autre" ? "Cours" : MATIERES_COURS.find((m) => m.id === matiere)?.nom ?? "Cours";
  const c: Cours = { id: `c${d.getTime()}`, titre: `${nom} du ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`, matiere, date: d.getTime(), image };
  await enregistrerCours(c);
  return c;
}

export function enBase64(b: Blob): Promise<string> {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] ?? "");
    r.onerror = () => ko(r.error);
    r.readAsDataURL(b);
  });
}

// ---------------------------------------------------------------- un petit quiz sans Internet (texte à trous)
const PETITS = new Set("avec dans pour sont mais elle elles leur leurs nous vous quand comme cette entre aussi alors parce depuis après avant toujours encore souvent beaucoup chaque autre autres plusieurs quelque quelques pendant".split(" "));
/** Des phrases du cours avec un mot caché : retrouver le mot parmi 4. Fabriqué sur l'appareil. */
export function quizHorsLigne(texte: string, n = 4): QuizCours[] {
  const phrases = texte
    .split(/\n+/)
    .flatMap((l) => l.replace(/\s+/g, " ").replace(/([.!?])\s+/g, "$1\n").split("\n"))
    .map((p) => p.trim())
    .filter((p) => p.split(" ").length >= 5 && p.length < 220);
  const mots = (p: string) => p.match(/[A-Za-zÀ-ÖØ-öø-ÿœŒ'-]{5,}/g)?.filter((m) => !PETITS.has(m.toLowerCase()) && !/^[A-Z]/.test(m)) ?? [];
  const tous = [...new Set(phrases.flatMap(mots))];
  const melange = <T,>(l: T[]) => [...l].sort(() => Math.random() - 0.5);
  const sortie: QuizCours[] = [];
  for (const p of melange(phrases)) {
    if (sortie.length >= n) break;
    const candidats = mots(p).sort((a, b) => b.length - a.length);
    const cache = candidats[0];
    if (!cache) continue;
    const autres = melange(tous.filter((m) => m.toLowerCase() !== cache.toLowerCase())).slice(0, 3);
    if (autres.length < 2) continue;
    const choix = melange([cache, ...autres]);
    sortie.push({ question: p.replace(cache, "……"), choix, bonne: choix.indexOf(cache), pourquoi: p });
  }
  return sortie;
}
