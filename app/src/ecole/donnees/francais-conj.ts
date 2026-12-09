// Les tables de conjugaison du français de 6e : toutes les formes irrégulières sont écrites en dur.
// Les verbes réguliers (1er groupe en -er, 2e groupe en -ir, verbes en -dre) sont construits par de petites fonctions sûres.

export type TempsId = "present" | "imparfait" | "ps" | "futur" | "cond" | "imper" | "pc" | "pqp";
export const NOM_TEMPS: Record<TempsId, string> = {
  present: "présent",
  imparfait: "imparfait",
  ps: "passé simple",
  futur: "futur simple",
  cond: "conditionnel présent",
  imper: "impératif présent",
  pc: "passé composé",
  pqp: "plus-que-parfait",
};
/** « au présent », « à l'imparfait »… */
export const AU_TEMPS: Record<TempsId, string> = {
  present: "au présent",
  imparfait: "à l'imparfait",
  ps: "au passé simple",
  futur: "au futur simple",
  cond: "au conditionnel présent",
  imper: "à l'impératif présent",
  pc: "au passé composé",
  pqp: "au plus-que-parfait",
};

export type Verbe = {
  inf: string;
  aux: "avoir" | "être";
  part: string; // participe passé (masculin singulier)
  present: string[];
  imparfait: string[];
  ps: string[];
  futur: string[];
  cond: string[];
  imper?: string[]; // tu, nous, vous
};

const FUT = ["ai", "as", "a", "ons", "ez", "ont"];
const COND = ["ais", "ais", "ait", "ions", "iez", "aient"];
const racineFutur = (inf: string) => (inf.endsWith("e") ? inf.slice(0, -1) : inf);
const futur = (inf: string) => FUT.map((e) => racineFutur(inf) + e);
const cond = (inf: string) => COND.map((e) => racineFutur(inf) + e);

/** Verbes du 1er groupe (-er) réguliers. */
function er(inf: string, aux: "avoir" | "être" = "avoir"): Verbe {
  const s = inf.slice(0, -2);
  return {
    inf,
    aux,
    part: s + "é",
    present: [s + "e", s + "es", s + "e", s + "ons", s + "ez", s + "ent"],
    imparfait: [s + "ais", s + "ais", s + "ait", s + "ions", s + "iez", s + "aient"],
    ps: [s + "ai", s + "as", s + "a", s + "âmes", s + "âtes", s + "èrent"],
    futur: futur(inf),
    cond: cond(inf),
    imper: [s + "e", s + "ons", s + "ez"],
  };
}
/** Verbes du 2e groupe (-ir, -issons). */
function ir(inf: string): Verbe {
  const s = inf.slice(0, -2);
  return {
    inf,
    aux: "avoir",
    part: s + "i",
    present: [s + "is", s + "is", s + "it", s + "issons", s + "issez", s + "issent"],
    imparfait: [s + "issais", s + "issais", s + "issait", s + "issions", s + "issiez", s + "issaient"],
    ps: [s + "is", s + "is", s + "it", s + "îmes", s + "îtes", s + "irent"],
    futur: futur(inf),
    cond: cond(inf),
    imper: [s + "is", s + "issons", s + "issez"],
  };
}
/** Verbes du 3e groupe en -dre (attendre, perdre, vendre, répondre). */
function dre(inf: string): Verbe {
  const s = inf.slice(0, -2);
  return {
    inf,
    aux: "avoir",
    part: s + "u",
    present: [s + "s", s + "s", s, s + "ons", s + "ez", s + "ent"],
    imparfait: [s + "ais", s + "ais", s + "ait", s + "ions", s + "iez", s + "aient"],
    ps: [s + "is", s + "is", s + "it", s + "îmes", s + "îtes", s + "irent"],
    futur: futur(inf),
    cond: cond(inf),
    imper: [s + "s", s + "ons", s + "ez"],
  };
}
/** Un verbe écrit en dur : les formes sont séparées par des espaces. */
function dur(inf: string, aux: "avoir" | "être", part: string, present: string, imparfait: string, ps: string, fut: string, cnd: string, imper?: string): Verbe {
  const t = (s: string) => s.split(" ");
  return { inf, aux, part, present: t(present), imparfait: t(imparfait), ps: t(ps), futur: t(fut), cond: t(cnd), imper: imper ? t(imper) : undefined };
}

const LISTE: Verbe[] = [
  // 1er groupe
  er("parler"),
  er("jouer"),
  er("marcher"),
  er("regarder"),
  er("tirer"),
  er("marquer"),
  er("crier"),
  er("gagner"),
  er("passer"),
  er("chanter"),
  er("sauter"),
  er("arriver", "être"),
  er("tomber", "être"),
  er("rester", "être"),
  er("entrer", "être"),
  dur(
    "manger",
    "avoir",
    "mangé",
    "mange manges mange mangeons mangez mangent",
    "mangeais mangeais mangeait mangions mangiez mangeaient",
    "mangeai mangeas mangea mangeâmes mangeâtes mangèrent",
    "mangerai mangeras mangera mangerons mangerez mangeront",
    "mangerais mangerais mangerait mangerions mangeriez mangeraient",
    "mange mangeons mangez",
  ),
  dur(
    "lancer",
    "avoir",
    "lancé",
    "lance lances lance lançons lancez lancent",
    "lançais lançais lançait lancions lanciez lançaient",
    "lançai lanças lança lançâmes lançâtes lancèrent",
    "lancerai lanceras lancera lancerons lancerez lanceront",
    "lancerais lancerais lancerait lancerions lanceriez lanceraient",
    "lance lançons lancez",
  ),
  // 2e groupe
  ir("finir"),
  ir("choisir"),
  ir("grandir"),
  ir("réussir"),
  ir("remplir"),
  // 3e groupe en -dre
  dre("attendre"),
  dre("perdre"),
  dre("vendre"),
  dre("répondre"),
  // irréguliers
  dur(
    "être",
    "avoir",
    "été",
    "suis es est sommes êtes sont",
    "étais étais était étions étiez étaient",
    "fus fus fut fûmes fûtes furent",
    "serai seras sera serons serez seront",
    "serais serais serait serions seriez seraient",
    "sois soyons soyez",
  ),
  dur(
    "avoir",
    "avoir",
    "eu",
    "ai as a avons avez ont",
    "avais avais avait avions aviez avaient",
    "eus eus eut eûmes eûtes eurent",
    "aurai auras aura aurons aurez auront",
    "aurais aurais aurait aurions auriez auraient",
    "aie ayons ayez",
  ),
  dur(
    "aller",
    "être",
    "allé",
    "vais vas va allons allez vont",
    "allais allais allait allions alliez allaient",
    "allai allas alla allâmes allâtes allèrent",
    "irai iras ira irons irez iront",
    "irais irais irait irions iriez iraient",
    "va allons allez",
  ),
  dur(
    "faire",
    "avoir",
    "fait",
    "fais fais fait faisons faites font",
    "faisais faisais faisait faisions faisiez faisaient",
    "fis fis fit fîmes fîtes firent",
    "ferai feras fera ferons ferez feront",
    "ferais ferais ferait ferions feriez feraient",
    "fais faisons faites",
  ),
  dur(
    "dire",
    "avoir",
    "dit",
    "dis dis dit disons dites disent",
    "disais disais disait disions disiez disaient",
    "dis dis dit dîmes dîtes dirent",
    "dirai diras dira dirons direz diront",
    "dirais dirais dirait dirions diriez diraient",
    "dis disons dites",
  ),
  dur(
    "venir",
    "être",
    "venu",
    "viens viens vient venons venez viennent",
    "venais venais venait venions veniez venaient",
    "vins vins vint vînmes vîntes vinrent",
    "viendrai viendras viendra viendrons viendrez viendront",
    "viendrais viendrais viendrait viendrions viendriez viendraient",
    "viens venons venez",
  ),
  dur(
    "pouvoir",
    "avoir",
    "pu",
    "peux peux peut pouvons pouvez peuvent",
    "pouvais pouvais pouvait pouvions pouviez pouvaient",
    "pus pus put pûmes pûtes purent",
    "pourrai pourras pourra pourrons pourrez pourront",
    "pourrais pourrais pourrait pourrions pourriez pourraient",
  ),
  dur(
    "vouloir",
    "avoir",
    "voulu",
    "veux veux veut voulons voulez veulent",
    "voulais voulais voulait voulions vouliez voulaient",
    "voulus voulus voulut voulûmes voulûtes voulurent",
    "voudrai voudras voudra voudrons voudrez voudront",
    "voudrais voudrais voudrait voudrions voudriez voudraient",
  ),
  dur(
    "voir",
    "avoir",
    "vu",
    "vois vois voit voyons voyez voient",
    "voyais voyais voyait voyions voyiez voyaient",
    "vis vis vit vîmes vîtes virent",
    "verrai verras verra verrons verrez verront",
    "verrais verrais verrait verrions verriez verraient",
    "vois voyons voyez",
  ),
  dur(
    "prendre",
    "avoir",
    "pris",
    "prends prends prend prenons prenez prennent",
    "prenais prenais prenait prenions preniez prenaient",
    "pris pris prit prîmes prîtes prirent",
    "prendrai prendras prendra prendrons prendrez prendront",
    "prendrais prendrais prendrait prendrions prendriez prendraient",
    "prends prenons prenez",
  ),
  dur(
    "mettre",
    "avoir",
    "mis",
    "mets mets met mettons mettez mettent",
    "mettais mettais mettait mettions mettiez mettaient",
    "mis mis mit mîmes mîtes mirent",
    "mettrai mettras mettra mettrons mettrez mettront",
    "mettrais mettrais mettrait mettrions mettriez mettraient",
    "mets mettons mettez",
  ),
  dur(
    "savoir",
    "avoir",
    "su",
    "sais sais sait savons savez savent",
    "savais savais savait savions saviez savaient",
    "sus sus sut sûmes sûtes surent",
    "saurai sauras saura saurons saurez sauront",
    "saurais saurais saurait saurions sauriez sauraient",
    "sache sachons sachez",
  ),
  dur(
    "devoir",
    "avoir",
    "dû",
    "dois dois doit devons devez doivent",
    "devais devais devait devions deviez devaient",
    "dus dus dut dûmes dûtes durent",
    "devrai devras devra devrons devrez devront",
    "devrais devrais devrait devrions devriez devraient",
  ),
  dur(
    "courir",
    "avoir",
    "couru",
    "cours cours court courons courez courent",
    "courais courais courait courions couriez couraient",
    "courus courus courut courûmes courûtes coururent",
    "courrai courras courra courrons courrez courront",
    "courrais courrais courrait courrions courriez courraient",
    "cours courons courez",
  ),
  dur(
    "partir",
    "être",
    "parti",
    "pars pars part partons partez partent",
    "partais partais partait partions partiez partaient",
    "partis partis partit partîmes partîtes partirent",
    "partirai partiras partira partirons partirez partiront",
    "partirais partirais partirait partirions partiriez partiraient",
    "pars partons partez",
  ),
  dur(
    "lire",
    "avoir",
    "lu",
    "lis lis lit lisons lisez lisent",
    "lisais lisais lisait lisions lisiez lisaient",
    "lus lus lut lûmes lûtes lurent",
    "lirai liras lira lirons lirez liront",
    "lirais lirais lirait lirions liriez liraient",
    "lis lisons lisez",
  ),
];

export const VERBES: Record<string, Verbe> = Object.fromEntries(LISTE.map((v) => [v.inf, v]));
export const TOUS_VERBES = LISTE.map((v) => v.inf);

/** Les verbes réguliers et très courants (CM2). */
export const VERBES_BASE = ["parler", "jouer", "marcher", "regarder", "tirer", "marquer", "crier", "gagner", "passer", "chanter", "sauter", "finir", "choisir", "grandir", "réussir", "remplir", "être", "avoir", "aller"];
/** Les verbes plus difficiles (6e) pour le présent. */
export const VERBES_IRREGULIERS = ["faire", "dire", "venir", "pouvoir", "vouloir", "voir", "prendre", "mettre", "savoir", "devoir", "courir", "partir", "lire", "attendre", "perdre", "vendre", "répondre", "manger", "lancer"];

export const PRONOMS = ["je", "tu", "il", "nous", "vous", "ils"];
export const PRONOMS_AIDE = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"];
const AUX: Record<"avoir" | "être", { present: string[]; imparfait: string[] }> = {
  avoir: { present: VERBES["avoir"].present, imparfait: VERBES["avoir"].imparfait },
  être: { present: VERBES["être"].present, imparfait: VERBES["être"].imparfait },
};

/** La forme conjuguée (sans pronom) d'un verbe à un temps et une personne (0 = je … 5 = ils ; l'impératif : 0 = tu, 1 = nous, 2 = vous). */
export function forme(inf: string, t: TempsId, p: number): string {
  const v = VERBES[inf];
  if (t === "pc") return `${AUX[v.aux].present[p]} ${v.part}`;
  if (t === "pqp") return `${AUX[v.aux].imparfait[p]} ${v.part}`;
  if (t === "imper") return (v.imper as string[])[p];
  return v[t][p];
}
export const aImperatif = (inf: string) => !!VERBES[inf].imper;

const VOYELLE = /^[aeiouyéèêâîôûh]/i;
/** « je » devient « j' » devant une voyelle. */
export function avecPronom(pr: string, f: string) {
  return pr === "je" && VOYELLE.test(f) ? `j'${f}` : `${pr} ${f}`;
}
export const commenceParVoyelle = (f: string) => VOYELLE.test(f);

/** Les formes acceptées : au passé composé et au plus-que-parfait avec être, le participe s'accorde. */
export function formesAcceptees(inf: string, t: TempsId, p: number, sujetMasculin: boolean): string[] {
  const f = forme(inf, t, p);
  const v = VERBES[inf];
  if (!(t === "pc" || t === "pqp") || v.aux !== "être") return [f];
  const [aux, part] = f.split(" ");
  const base = [part];
  let accords: string[];
  if (p === 0 || p === 1) accords = sujetMasculin ? [part] : [part, part + "e"];
  else if (p === 2) accords = [part];
  else if (p === 3) accords = sujetMasculin ? [part + "s"] : [part + "s", part + "es"];
  else if (p === 4) accords = [part, part + "e", part + "s", part + "es"];
  else accords = [part + "s"];
  void base;
  return accords.map((a) => `${aux} ${a}`);
}

/** Toute la table d'un temps, pour l'aide. */
export function tableTemps(inf: string, t: TempsId): string {
  const v = VERBES[inf];
  if (t === "imper") return (v.imper as string[]).join(", ");
  if ((t === "pc" || t === "pqp") && v.aux === "être") {
    const f = (p: number) => forme(inf, t, p).split(" ")[0];
    const m = v.part;
    return [
      `je ${f(0)} ${m}(e)`,
      `tu ${f(1)} ${m}(e)`,
      `il ${f(2)} ${m} / elle ${f(2)} ${m}e`,
      `nous ${f(3)} ${m}(e)s`,
      `vous ${f(4)} ${m}(e)(s)`,
      `ils ${f(5)} ${m}s / elles ${f(5)} ${m}es`,
    ].join(", ");
  }
  return [0, 1, 2, 3, 4, 5].map((p) => avecPronom(PRONOMS_AIDE[p], forme(inf, t, p))).join(", ");
}
