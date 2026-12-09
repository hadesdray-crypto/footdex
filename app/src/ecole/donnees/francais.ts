// Le français de l'école de Footdex (programme de 6e, cycle 3) :
// conjugaison, grammaire, homophones, lexique, orthographe (dictée) et compréhension de petits textes.
import { avecChoix, unDe, melanger, type Competence, type Hasard, type Question } from "../moteur";
import { AU_TEMPS, NOM_TEMPS, PRONOMS, TOUS_VERBES, VERBES, VERBES_BASE, VERBES_IRREGULIERS, aImperatif, avecPronom, commenceParVoyelle, forme, formesAcceptees, tableTemps, type TempsId } from "./francais-conj";
import {
  FEMININS,
  FEMININS_ADJ,
  HOMO_A,
  HOMO_B,
  HOMO_C,
  HOMO_D,
  HOMO_E,
  ITEMS_CHAMPS,
  ITEMS_EXPRESSIONS,
  ITEMS_NIVEAUX_LANGUE,
  ITEMS_PREFIXES,
  ITEMS_SUFFIXES,
  PLURIELS,
  items_accord_gn,
  items_accord_sv,
  items_antonymes,
  items_attribut,
  items_cc,
  items_cod,
  items_coi,
  items_compl_nom,
  items_epithete,
  items_familles,
  items_formes,
  items_natures,
  items_phrases,
  items_pp_avoir,
  items_pp_etre,
  items_sens,
  items_sujet,
  items_synonymes,
  items_types,
  type Item,
} from "./francais-exercices";
import { MOTS_DIFFICILES, MOTS_INVARIABLES, MOTS_N1, MOTS_N3, TEXTES, type Mot } from "./francais-mots";

const MATIERE = "francais" as const;
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- la conjugaison
const groupe = (inf: string): "er" | "ir" | "autre" => (inf.endsWith("er") ? "er" : ["finir", "choisir", "grandir", "réussir", "remplir"].includes(inf) ? "ir" : "autre");
function conseil(t: TempsId, inf: string): string {
  const g = groupe(inf);
  switch (t) {
    case "present":
      return g === "er" ? "Au présent, les verbes en -er font -e, -es, -e, -ons, -ez, -ent." : g === "ir" ? "Au présent, les verbes comme finir font -is, -is, -it, -issons, -issez, -issent." : "Ce verbe est irrégulier ou du 3e groupe : il faut bien apprendre ses formes.";
    case "imparfait":
      return "À l'imparfait, les terminaisons sont toujours -ais, -ais, -ait, -ions, -iez, -aient.";
    case "ps":
      return g === "er" ? "Au passé simple, les verbes en -er font -a à la 3e personne du singulier et -èrent à la 3e du pluriel." : "Au passé simple, ce verbe fait souvent -it, -ut ou -irent, -urent à la 3e personne.";
    case "futur":
      return "Au futur, on part de l'infinitif ou d'un radical spécial, puis on ajoute -ai, -as, -a, -ons, -ez, -ont.";
    case "cond":
      return "Au conditionnel présent, on garde le radical du futur et on ajoute -ais, -ais, -ait, -ions, -iez, -aient.";
    case "imper":
      return g === "er" || inf === "aller" ? "À l'impératif, on n'écrit pas le sujet ; les verbes en -er et aller n'ont pas de s à « tu »." : "À l'impératif, on n'écrit pas le sujet.";
    case "pc":
      return "Le passé composé se forme avec l'auxiliaire avoir ou être au présent, puis le participe passé.";
    case "pqp":
      return "Le plus-que-parfait se forme avec l'auxiliaire avoir ou être à l'imparfait, puis le participe passé.";
  }
}
// [sujet affiché, masculin ?]
const SUJETS_3: [string, boolean][] = [["il", true], ["Le gardien", true], ["Mon frère", true], ["Léo", true], ["elle", false], ["La capitaine", false], ["Inès", false]];
const SUJETS_6: [string, boolean][] = [["ils", true], ["Les joueurs", true], ["Mes amis", true], ["Les supporters", true], ["elles", false], ["Les joueuses", false]];
const PERSONNES_IMPER = ["2e personne du singulier (tu)", "1re personne du pluriel (nous)", "2e personne du pluriel (vous)"];
const PERSONNES_NOMS = ["1re personne du singulier (je)", "2e personne du singulier (tu)", "3e personne du singulier (il, elle)", "1re personne du pluriel (nous)", "2e personne du pluriel (vous)", "3e personne du pluriel (ils, elles)"];

/** Des formes fausses mais plausibles (autres temps, autres personnes, erreurs fréquentes). */
function fausses(inf: string, t: TempsId, p: number): string[] {
  const v = VERBES[inf];
  const out: string[] = [];
  if (t === "imper") {
    const idx = [1, 3, 4][p];
    out.push(forme(inf, "present", idx), ...(v.imper as string[]).filter((_, i) => i !== p), forme(inf, "imparfait", idx), forme(inf, "futur", idx));
    if (p === 0) out.push((v.imper as string[])[0] + "s");
    return out;
  }
  if (t === "pc" || t === "pqp") {
    const autre: TempsId = t === "pc" ? "pqp" : "pc";
    out.push(forme(inf, autre, p), `${forme(inf, t, p).split(" ")[0]} ${inf}`);
    for (let q = 0; q < 6; q++) if (q !== p) out.push(forme(inf, t, q));
    return out;
  }
  for (const u of ["present", "imparfait", "ps", "futur", "cond"] as TempsId[]) if (u !== t) out.push(forme(inf, u, p));
  for (let q = 0; q < 6; q++) if (q !== p) out.push(forme(inf, t, q));
  const base = inf.endsWith("e") ? inf.slice(0, -1) : inf;
  if (t === "futur") out.push(base + ["ai", "as", "a", "ons", "ez", "ont"][p]);
  if (t === "cond") out.push(base + ["ais", "ais", "ait", "ions", "iez", "aient"][p]);
  return out;
}

function conj(id: string, nom: string, n: 1 | 2 | 3, t: TempsId, verbes: string[], personnes: number[]): Competence {
  const c: Competence = {
    id,
    matiere: MATIERE,
    nom,
    n,
    items: verbes,
    gen: (r, inf) => {
      const v = VERBES[inf];
      const p = unDe(r, personnes);
      const f = forme(inf, t, p);
      const composeEtre = (t === "pc" || t === "pqp") && v.aux === "être";
      const cle = `${id}|${inf}`;
      const aide = `${majuscule(NOM_TEMPS[t])} de « ${inf} » : ${tableTemps(inf, t)}. ${conseil(t, inf)}`;
      if (t === "imper") {
        const acceptees = [f];
        const sans = r() < 0.4;
        if (sans) {
          const { choix, bon } = avecChoix(r, f, fausses(inf, t, p), 4);
          return { cle, comp: id, matiere: MATIERE, type: "choix", enonce: `___ ! (${inf}, impératif présent)`, sous: `Choisis la bonne forme, à la ${PERSONNES_IMPER[p]}.`, choix, bon, aide, solution: f };
        }
        return { cle, comp: id, matiere: MATIERE, type: "saisie", enonce: `___ ! (${inf})`, sous: `Écris « ${inf} » à l'impératif présent, à la ${PERSONNES_IMPER[p]}.`, reponses: acceptees, clavier: "texte", aide, solution: f };
      }
      // le sujet affiché
      let sujet: string;
      let masc = false; // je, tu, nous, vous : on ne connaît pas le genre, on accepte les deux accords
      if (p === 0) sujet = "je";
      else if (p === 1) sujet = "tu";
      else if (p === 3) sujet = "nous";
      else if (p === 4) sujet = "vous";
      else {
        const liste = (p === 2 ? SUJETS_3 : SUJETS_6).filter(([, m]) => m || !composeEtre);
        [sujet, masc] = unDe(r, liste);
      }
      const debut = sujet === "je" ? (commenceParVoyelle(f) ? "j'" : "je ") : `${sujet} `;
      const acceptees = formesAcceptees(inf, t, p, masc);
      const complet = sujet === "je" ? avecPronom("je", acceptees[0]) : `${sujet} ${acceptees[0]}`;
      // Avec « être » le participe s'accorde : on reste en saisie (pas de choix ambigu).
      if (!composeEtre && r() < 0.4) {
        const { choix, bon } = avecChoix(r, f, fausses(inf, t, p), 4);
        return { cle, comp: id, matiere: MATIERE, type: "choix", enonce: `${debut}___ (${inf}, ${NOM_TEMPS[t]})`, sous: "Choisis la bonne forme du verbe.", choix, bon, aide, solution: complet };
      }
      const reponses = [...acceptees, ...acceptees.map((a) => debut + a)];
      const accord = composeEtre ? " Pense à accorder le participe passé." : "";
      return { cle, comp: id, matiere: MATIERE, type: "saisie", enonce: `${debut}___`, sous: `Écris « ${inf} » ${AU_TEMPS[t]}, à la ${PERSONNES_NOMS[p]}.${accord}`, reponses, clavier: "texte", aide, solution: complet };
    },
  };
  return c;
}

// Reconnaître le temps d'une forme : on ne garde que les formes sans ambiguïté.
const TEMPS_RECO: TempsId[] = ["present", "imparfait", "ps", "futur", "cond", "pc", "pqp"];
const HORS_LISTE = new Set(["être|present|0", "voir|ps|2", "voir|ps|0", "voir|ps|1"]); // « je suis » (suivre), « il vit » (vivre)
function sansAmbiguite(inf: string, t: TempsId, p: number) {
  if (t === "ps" && p !== 2 && p !== 5) return false;
  if (HORS_LISTE.has(`${inf}|${t}|${p}`)) return false;
  const f = forme(inf, t, p);
  return TEMPS_RECO.every((u) => u === t || forme(inf, u, p) !== f);
}
const RECO: Record<string, { inf: string; p: number }[]> = {};
for (const t of TEMPS_RECO) {
  RECO[t] = TOUS_VERBES.flatMap((inf) => [0, 1, 2, 3, 4, 5].filter((p) => sansAmbiguite(inf, t, p)).map((p) => ({ inf, p })));
}
const PRON_RECO: [string, boolean][][] = [[["je", true]], [["tu", true]], [["il", true], ["elle", false]], [["nous", true]], [["vous", true]], [["ils", true], ["elles", false]]];
function affiche(r: Hasard, inf: string, t: TempsId, p: number) {
  const f = forme(inf, t, p);
  const compEtre = (t === "pc" || t === "pqp") && VERBES[inf].aux === "être";
  const choix = PRON_RECO[p].filter(([, m]) => m || !compEtre);
  const [pr] = unDe(r, choix);
  return avecPronom(pr, f);
}

const reconnaitreTemps: Competence = {
  id: "f-reco-temps",
  matiere: MATIERE,
  nom: "Reconnaître le temps d'un verbe",
  n: 2,
  items: TEMPS_RECO,
  gen: (r, item) => {
    const t = item as TempsId;
    const { inf, p } = unDe(r, RECO[t]);
    const txt = affiche(r, inf, t, p);
    const { choix, bon } = avecChoix(r, NOM_TEMPS[t], TEMPS_RECO.filter((u) => u !== t).map((u) => NOM_TEMPS[u]), 4);
    const indice: Record<string, string> = {
      present: "Le présent dit ce qui se passe maintenant.",
      imparfait: "L'imparfait se reconnaît à ses terminaisons -ais, -ait, -ions, -iez, -aient.",
      ps: "Le passé simple raconte des actions passées et terminées : -a, -èrent, -it, -irent, -ut, -urent.",
      futur: "Le futur se reconnaît aux terminaisons -rai, -ras, -ra, -rons, -rez, -ront.",
      cond: "Le conditionnel présent a le radical du futur et les terminaisons de l'imparfait : -rais, -rait, -rions, -riez, -raient.",
      pc: "Le passé composé a deux mots : avoir ou être au présent + un participe passé.",
      pqp: "Le plus-que-parfait a deux mots : avoir ou être à l'imparfait + un participe passé.",
    };
    return { cle: `f-reco-temps|${item}`, comp: "f-reco-temps", matiere: MATIERE, type: "choix", enonce: `À quel temps est conjugué le verbe dans « ${txt} » ?`, sous: "Choisis le temps.", choix, bon, aide: `« ${txt} » est au ${NOM_TEMPS[t]} (verbe « ${inf} »). ${indice[t]}`, solution: NOM_TEMPS[t] };
  },
};

// Trouver l'infinitif : on ne garde que les formes qui n'appartiennent qu'à un seul verbe de la liste.
const FORMES_VERBES = new Map<string, Set<string>>();
for (const inf of TOUS_VERBES) {
  for (const t of TEMPS_RECO) {
    for (const p of [0, 1, 2, 3, 4, 5]) {
      const k = avecPronom(PRONOMS[p], forme(inf, t, p));
      if (!FORMES_VERBES.has(k)) FORMES_VERBES.set(k, new Set());
      FORMES_VERBES.get(k)!.add(inf);
    }
  }
}
const TEMPS_INF: TempsId[] = ["present", "imparfait", "futur", "cond", "pc", "ps"];
const INFINITIF: Record<string, { t: TempsId; p: number }[]> = {};
for (const inf of TOUS_VERBES) {
  INFINITIF[inf] = TEMPS_INF.flatMap((t) =>
    [0, 1, 2, 3, 4, 5]
      .filter((p) => (t !== "ps" || p === 2 || p === 5) && !HORS_LISTE.has(`${inf}|${t}|${p}`) && FORMES_VERBES.get(avecPronom(PRONOMS[p], forme(inf, t, p)))!.size === 1)
      .map((p) => ({ t, p })),
  );
}
const infinitif: Competence = {
  id: "f-infinitif",
  matiere: MATIERE,
  nom: "Trouver l'infinitif d'un verbe",
  n: 2,
  items: TOUS_VERBES.filter((v) => INFINITIF[v].length > 0),
  gen: (r, inf) => {
    const { t, p } = unDe(r, INFINITIF[inf]);
    const txt = affiche(r, inf, t, p);
    const autres = melanger(r, TOUS_VERBES.filter((v) => v !== inf));
    const { choix, bon } = avecChoix(r, inf, autres, 4);
    return { cle: `f-infinitif|${inf}`, comp: "f-infinitif", matiere: MATIERE, type: "choix", enonce: `Quel est l'infinitif du verbe dans « ${txt} » ?`, sous: "L'infinitif est le nom du verbe, celui du dictionnaire.", choix, bon, aide: `« ${txt} » est une forme du verbe « ${inf} » (${NOM_TEMPS[t]}). Pour trouver l'infinitif, mets la phrase à l'infinitif : il faut ${inf}.`, solution: inf };
  },
};

// ---------------------------------------------------------------- les exercices à choix
function choixComp(id: string, nom: string, n: 1 | 2 | 3, liste: Item[]): Competence {
  const c: Competence = {
    id,
    matiere: MATIERE,
    nom,
    n,
    items: liste.map((_, i) => String(i)),
    gen: (r, item) => {
      const x = liste[Number(item)];
      const { choix, bon } = avecChoix(r, x.ok, x.ko, 4);
      return { cle: `${id}|${item}`, comp: id, matiere: MATIERE, type: "choix", enonce: x.q, sous: x.sous, choix, bon, aide: x.aide, solution: x.ok };
    },
  };
  return c;
}

/** Phrase simple ou complexe : on compte les verbes conjugués. */
function phrases(): Competence {
  const liste = items_phrases();
  const id = "f-phrase-complexe";
  return {
    id,
    matiere: MATIERE,
    nom: "Phrase simple ou phrase complexe",
    n: 2,
    items: liste.map((_, i) => String(i)),
    gen: (r, item) => {
      const x = liste[Number(item)];
      const nb = x.verbes.length;
      const aide = `Compte les verbes conjugués : ${x.verbes.join(", ")}. Une phrase simple a un seul verbe conjugué ; une phrase complexe en a plusieurs.`;
      if (r() < 0.5) {
        const sorte = nb === 1 ? "simple" : "complexe";
        const { choix, bon } = avecChoix(r, sorte, [sorte === "simple" ? "complexe" : "simple"], 2);
        return { cle: `${id}|${item}`, comp: id, matiere: MATIERE, type: "choix", enonce: `Cette phrase est-elle simple ou complexe ? « ${x.phrase} »`, choix, bon, aide, solution: sorte };
      }
      const { choix, bon } = avecChoix(r, String(nb), ["1", "2", "3", "4"], 4);
      return { cle: `${id}|${item}`, comp: id, matiere: MATIERE, type: "choix", enonce: `Combien de verbes conjugués y a-t-il dans « ${x.phrase} » ?`, choix, bon, aide, solution: String(nb) };
    },
  };
}

// ---------------------------------------------------------------- l'orthographe
function pluriels(): Competence {
  const id = "f-pluriels";
  return {
    id,
    matiere: MATIERE,
    nom: "Pluriels particuliers",
    n: 2,
    items: PLURIELS.map((_, i) => String(i)),
    gen: (_r, item) => {
      const [sing, plur, regle] = PLURIELS[Number(item)];
      return {
        cle: `${id}|${item}`,
        comp: id,
        matiere: MATIERE,
        type: "saisie",
        enonce: `Écris au pluriel : **${sing}**`,
        sous: "Écris tout le groupe, avec « des » devant.",
        reponses: [plur, plur.replace(/^des /, "")],
        clavier: "texte",
        aide: `${regle} Le pluriel est : ${plur}.`,
        solution: plur,
      };
    },
  };
}
function feminins(id: string, nom: string, liste: [string, string, string][], adjectif: boolean): Competence {
  return {
    id,
    matiere: MATIERE,
    nom,
    n: 2,
    items: liste.map((_, i) => String(i)),
    gen: (_r, item) => {
      const [masc, fem, regle] = liste[Number(item)];
      return {
        cle: `${id}|${item}`,
        comp: id,
        matiere: MATIERE,
        type: "saisie",
        enonce: adjectif ? `Écris l'adjectif au féminin : **${masc}**` : `Écris au féminin : **${masc}**`,
        sous: adjectif ? "Écris un seul mot." : "Écris tout le groupe, avec « une » devant.",
        reponses: adjectif ? [fem] : [fem, fem.replace(/^une /, "")],
        clavier: "texte",
        aide: `${regle} Le féminin est : ${fem}.`,
        solution: fem,
      };
    },
  };
}
function dictee(id: string, nom: string, n: 1 | 2 | 3, mots: Mot[]): Competence {
  return {
    id,
    matiere: MATIERE,
    nom,
    n,
    items: mots.map((_, i) => String(i)),
    gen: (_r, item) => {
      const m = mots[Number(item)];
      const astuce = m.sorte === "invariable" ? "C'est un mot invariable : il s'écrit toujours de la même façon, il faut l'apprendre par cœur." : "Regarde bien le mot, épelle-le dans ta tête, puis cache-le et écris-le.";
      const motEchappe = m.mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const sous = m.phrase.replace(new RegExp(`(^|[^\\p{L}])(${motEchappe})(?=[^\\p{L}]|$)`, "iu"), "$1……");
      return {
        cle: `${id}|${item}`,
        comp: id,
        matiere: MATIERE,
        type: "dictee",
        enonce: "Écoute Plume et écris le mot.",
        sous,
        dire: { texte: `Écris : ${m.mot}. ${m.phrase} Écris : ${m.mot}.`, langue: "fr" },
        reponses: [m.mot],
        clavier: "texte",
        aide: `Le mot s'écrit : ${m.mot}. ${astuce}`,
        solution: m.mot,
      };
    },
  };
}

// ---------------------------------------------------------------- la compréhension
function lecture(n: 1 | 2 | 3): Competence {
  const id = `f-lecture-${n}`;
  const idx = TEXTES.map((t, i) => [t, i] as const).filter(([t]) => t.n === n).map(([, i]) => String(i));
  return {
    id,
    matiere: MATIERE,
    nom: "Lire et comprendre",
    n,
    items: idx,
    gen: (r, item) => {
      const t = TEXTES[Number(item)];
      const { choix, bon } = avecChoix(r, t.ok, t.ko, 4);
      return { cle: `${id}|${item}`, comp: id, matiere: MATIERE, type: "choix", enonce: t.q, sous: t.titre, texte: t.texte, dire: { texte: `${t.titre}. ${t.texte}`, langue: "fr" }, choix, bon, aide: t.aide, solution: t.ok };
    },
  };
}

const TOUTES = [0, 1, 2, 3, 4, 5];
export const COMP_FRANCAIS: Competence[] = [
  // Conjugaison
  conj("f-conj-present-base", "Conjugaison : présent (verbes courants)", 1, "present", VERBES_BASE, TOUTES),
  conj("f-conj-imparfait-base", "Conjugaison : imparfait (verbes courants)", 1, "imparfait", VERBES_BASE, TOUTES),
  conj("f-conj-futur-base", "Conjugaison : futur (verbes courants)", 1, "futur", VERBES_BASE, TOUTES),
  conj("f-conj-present-irr", "Conjugaison : présent (verbes difficiles)", 2, "present", VERBES_IRREGULIERS, TOUTES),
  conj("f-conj-imparfait", "Conjugaison : imparfait", 2, "imparfait", TOUS_VERBES, TOUTES),
  conj("f-conj-ps3", "Conjugaison : passé simple (3e personne)", 2, "ps", TOUS_VERBES, [2, 5]),
  conj("f-conj-futur", "Conjugaison : futur simple", 2, "futur", TOUS_VERBES, TOUTES),
  conj("f-conj-cond", "Conjugaison : conditionnel présent", 2, "cond", TOUS_VERBES, TOUTES),
  conj("f-conj-imper", "Conjugaison : impératif présent", 2, "imper", TOUS_VERBES.filter(aImperatif), [0, 1, 2]),
  conj("f-conj-pc", "Conjugaison : passé composé", 2, "pc", TOUS_VERBES, TOUTES),
  conj("f-conj-pqp", "Conjugaison : plus-que-parfait", 2, "pqp", TOUS_VERBES, TOUTES),
  conj("f-conj-ps-toutes", "Conjugaison : passé simple (toutes les personnes)", 3, "ps", TOUS_VERBES, TOUTES),
  reconnaitreTemps,
  infinitif,
  // Grammaire
  choixComp("f-nature-1", "Classes de mots : nom, verbe, adjectif, déterminant", 1, items_natures(1)),
  choixComp("f-nature-2", "Classes de mots : pronom, adverbe, préposition, conjonction", 2, items_natures(2)),
  choixComp("f-sujet", "Fonction : le sujet", 2, items_sujet()),
  choixComp("f-cod", "Fonction : le COD", 2, items_cod()),
  choixComp("f-coi", "Fonction : le COI", 2, items_coi()),
  choixComp("f-attribut", "Fonction : l'attribut du sujet", 2, items_attribut()),
  choixComp("f-cc", "Compléments circonstanciels : lieu, temps, manière", 2, items_cc()),
  choixComp("f-compl-nom", "Fonction : le complément du nom", 2, items_compl_nom()),
  choixComp("f-epithete", "Épithète ou attribut ?", 2, items_epithete()),
  phrases(),
  choixComp("f-types", "Les types de phrases", 2, items_types()),
  choixComp("f-formes", "Phrase affirmative ou négative", 2, items_formes()),
  choixComp("f-accord-sv", "Accord du verbe avec son sujet", 2, items_accord_sv()),
  choixComp("f-accord-gn", "Accords dans le groupe nominal", 2, items_accord_gn()),
  choixComp("f-pp-etre", "Participe passé avec être", 2, items_pp_etre()),
  choixComp("f-pp-avoir", "Participe passé avec avoir", 3, items_pp_avoir()),
  // Homophones
  choixComp("f-homo-a", "Homophones : a / à, et / est", 1, HOMO_A),
  choixComp("f-homo-b", "Homophones : son / sont, ou / où, on / ont", 2, HOMO_B),
  choixComp("f-homo-c", "Homophones : ces / ses / c'est / s'est, ce / se", 2, HOMO_C),
  choixComp("f-homo-d", "Homophones : la / là / l'a, peu / peut", 2, HOMO_D),
  choixComp("f-homo-e", "Homophones : quel / qu'elle, leur / leurs, -é / -er", 2, HOMO_E),
  // Lexique
  choixComp("f-synonymes", "Les synonymes", 2, items_synonymes()),
  choixComp("f-antonymes", "Les contraires", 2, items_antonymes()),
  choixComp("f-prefixes", "Les préfixes", 2, ITEMS_PREFIXES),
  choixComp("f-suffixes", "Les suffixes", 2, ITEMS_SUFFIXES),
  choixComp("f-familles", "Les familles de mots", 2, items_familles()),
  choixComp("f-sens", "Sens propre et sens figuré", 2, [...items_sens(), ...ITEMS_EXPRESSIONS]),
  choixComp("f-champs", "Les champs lexicaux", 2, ITEMS_CHAMPS),
  choixComp("f-niveaux-langue", "Les niveaux de langue", 2, ITEMS_NIVEAUX_LANGUE),
  // Orthographe
  dictee("f-dictee-1", "Dictée : mots courants", 1, MOTS_N1),
  dictee("f-dictee-invariables", "Dictée : mots invariables", 2, MOTS_INVARIABLES),
  dictee("f-dictee-difficiles", "Dictée : mots difficiles", 2, MOTS_DIFFICILES),
  dictee("f-dictee-3", "Dictée : mots de 5e", 3, MOTS_N3),
  pluriels(),
  feminins("f-feminin-noms", "Le féminin des noms", FEMININS, false),
  feminins("f-feminin-adj", "Le féminin des adjectifs", FEMININS_ADJ, true),
  // Compréhension
  lecture(1),
  lecture(2),
  lecture(3),
];

/** Pour les tests. */
export const _questions = (r: Hasard) => COMP_FRANCAIS.map((c) => c.gen(r, c.items ? c.items[0] : c.id) as Question);
