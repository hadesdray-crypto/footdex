// Le personnage explique un cours photographié, avec une intelligence artificielle gratuite (Google Gemini, offre gratuite).
// Éteint au départ. Seul un parent peut l'allumer (Coin des parents) en collant sa propre clé gratuite.
// Ce qui part sur Internet : la photo du cours (et les questions de l'enfant), rien d'autre.
// Sans Internet ou sans clé, l'application fait ce qu'elle peut sur l'appareil (lecture du texte, quiz à trous).
import type { Analyse, MatiereCours } from "./cours";
import { storageGet, storageSet } from "../util";

const CLE = "footdex.ia-cours";
// La clé peut être déjà mise dans l'application Android à la fabrication (secret GitHub GEMINI_CLE) :
// le parent n'a plus qu'à allumer l'option. Jamais dans le code du dépôt, jamais dans la version vendue.
declare const __CLE_IA__: string;
export const CLE_INTEGREE = typeof __CLE_IA__ === "string" ? __CLE_IA__ : "";
type Reglage = { actif: boolean; cle: string };
export function reglageIA(): Reglage {
  try {
    const r = { actif: false, cle: "", ...JSON.parse(storageGet(CLE) || "{}") };
    return { ...r, cle: r.cle || CLE_INTEGREE };
  } catch {
    return { actif: false, cle: CLE_INTEGREE };
  }
}
export function changerIA(r: Partial<Reglage>) {
  storageSet(CLE, JSON.stringify({ ...reglageIA(), ...r }));
}
export const iaPossible = () => {
  const r = reglageIA();
  return r.actif && r.cle.trim().length > 20 && navigator.onLine;
};

// Les noms des modèles changent souvent : on essaie l'un après l'autre (le premier qui répond gagne, et on le retient).
const MODELES = ["gemini-flash-latest", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-2.5-flash", "gemini-flash-lite-latest"];
const CLE_MODELE = "footdex.ia-modele";

const CONSIGNE = `Tu es Philippe, un ancien footballeur calme et sérieux qui aide Raphaël, un garçon de 11 ans en classe de 6e (collège, France), à comprendre ses cours.
Règles :
- Français clair, phrases courtes, des exemples de la vie de tous les jours ou du football quand ça aide.
- Seulement des informations vraies et sûres. Si une partie de la photo est illisible, dis-le au lieu d'inventer.
- Ne fais jamais un exercice ou un devoir à sa place : explique la méthode avec un AUTRE exemple, puis encourage-la à essayer.
- Félicite le travail, la méthode et les efforts, jamais l'intelligence. Pas de superlatifs exagérés.
- Ne recopie aucun nom de personne, adresse ou information privée qui serait sur la photo.`;

async function appeler(corps: object): Promise<string> {
  const cle = reglageIA().cle.trim();
  let dernier = "";
  const retenu = (() => {
    try {
      return storageGet(CLE_MODELE);
    } catch {
      return null;
    }
  })();
  const ordre = retenu ? [retenu, ...MODELES.filter((m) => m !== retenu)] : MODELES;
  for (const m of ordre) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": cle },
      body: JSON.stringify(corps),
    }).catch(() => null);
    if (!r) throw new Error("Pas de connexion à Internet.");
    if (r.status === 404) {
      dernier = "modèle introuvable";
      continue; // ce modèle n'existe plus : le suivant
    }
    if (r.status === 429) throw new Error("Limite gratuite du jour atteinte. On réessaie plus tard ou demain.");
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      const t = await r.text();
      if (/API key|API_KEY|permission|PERMISSION/i.test(t)) throw new Error("La clé n'est pas bonne. Un parent peut la vérifier dans Options → Grandes personnes.");
      dernier = t.slice(0, 160);
      continue;
    }
    if (!r.ok) {
      dernier = `erreur ${r.status}`;
      continue;
    }
    const j = await r.json();
    const texte: string = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    if (!texte) {
      dernier = "réponse vide";
      continue;
    }
    try {
      storageSet(CLE_MODELE, m);
    } catch {
      /* rien */
    }
    return texte;
  }
  throw new Error(`Pas de réponse (${dernier}).`);
}

const MATIERES: MatiereCours[] = ["maths", "francais", "anglais", "sciences", "histoire", "geographie", "autre"];

/** Le personnage regarde la photo du cours et l'explique (texte, résumé, étapes, mots, quiz). */
export async function expliquerCours(imageBase64: string): Promise<Analyse> {
  const demande = `Voici la photo d'un cours de Raphaël (6e). Réponds UNIQUEMENT avec un objet JSON :
{"titre": "titre court du cours",
 "matiere": une valeur parmi ${MATIERES.map((m) => `"${m}"`).join(", ")},
 "texte": "ce qui est écrit sur le cours, recopié fidèlement (sans noms de personnes)",
 "resume": "l'idée principale en 2 ou 3 phrases simples",
 "explication": ["étape 1 expliquée simplement avec un exemple", "étape 2", "..."] (3 à 6 étapes),
 "mots": [{"mot": "mot difficile du cours", "sens": "ce qu'il veut dire, pour un élève de 6e"}] (0 à 6 mots),
 "quiz": [{"question": "...", "choix": ["a", "b", "c", "d"], "bonne": index de la bonne réponse (0 à 3), "pourquoi": "explication courte"}] (exactement 4 questions sur ce cours),
 "pouvoir": "une phrase qui commence par « Maintenant que tu sais ça, tu peux » et dit à quoi ce cours sert dans la vraie vie"}`;
  const brut = await appeler({
    systemInstruction: { parts: [{ text: CONSIGNE }] },
    contents: [{ role: "user", parts: [{ inline_data: { mime_type: "image/jpeg", data: imageBase64 } }, { text: demande }] }],
    generationConfig: { temperature: 0.3, responseMimeType: "application/json" },
  });
  let a: Analyse;
  try {
    a = JSON.parse(brut.slice(brut.indexOf("{"), brut.lastIndexOf("}") + 1)) as Analyse;
  } catch {
    throw new Error("Je n'ai pas réussi à bien lire ce cours. Réessaie, ou prends une photo plus nette.");
  }
  if (a.matiere && !MATIERES.includes(a.matiere)) a.matiere = "autre";
  a.quiz = (a.quiz ?? []).filter((q) => q && Array.isArray(q.choix) && q.choix.length >= 2 && Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < q.choix.length);
  return a;
}

export type Message = { qui: "eleve" | "perso"; texte: string };
/** Raphaël pose une question sur son cours  ; le personnage répond (court, sans faire l'exercice à sa place). */
export async function questionCours(cours: string, historique: Message[], question: string): Promise<string> {
  const contents = [
    { role: "user", parts: [{ text: `Voici le cours de Raphaël :\n${cours.slice(0, 6000)}\n\nIl va te poser des questions sur ce cours.` }] },
    { role: "model", parts: [{ text: "D'accord, je suis prêt à l'aider." }] },
    ...historique.slice(-8).map((m) => ({ role: m.qui === "eleve" ? "user" : "model", parts: [{ text: m.texte }] })),
    { role: "user", parts: [{ text: question }] },
  ];
  const t = await appeler({
    systemInstruction: { parts: [{ text: `${CONSIGNE}\n- Réponds en 6 phrases au maximum. Si la question n'a rien à voir avec l'école ou n'est pas pour un enfant, réponds gentiment en une phrase et propose de revenir au cours.` }] },
    contents,
    generationConfig: { temperature: 0.4 },
  });
  return t.trim();
}
