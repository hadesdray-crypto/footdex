// L'école de Footdex : maths, français et anglais de 6e, 10 minutes par jour, qui s'adaptent à Raphaël.
// Repris de l'école de Plume (Encyclopédie de la vie) : boîtes de Leitner, niveau qui s'ajuste (~85 % de réussite),
// petit test de départ, temps actif compté pour « l'entraînement du jour ».
import "../ecole/donnees";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LuBookOpen, LuCalculator, LuChevronLeft, LuLanguages, LuTimer, LuVolume2 } from "react-icons/lu";
import { PageTitle } from "../ui/bits";
import { back, go } from "../router";
import { say, installAndroidVoices } from "../mascot/state";
import {
  MATIERES,
  abonnerEcole,
  ecoleActive,
  finirTest,
  hasard,
  niveauMatiere,
  nomNiveau,
  noterEcole,
  noterRecord,
  noterTemps,
  progresMatiere,
  prochaineQuestion,
  questionDeTest,
  ecouteSeule,
  recordTables,
  reglagesEcole,
  reponseJuste,
  seanceDuJourFaite,
  signalerQuestion,
  testFait,
  type Matiere,
  type Question,
} from "../ecole/moteur";
import { calculTable } from "../ecole/donnees/maths";
import { dire, direAnglais, voixAnglaiseDispo, sonFaux, sonJuste, sonVictoire, taire, voixPossible } from "../ecole/voix";
import { reglageVerrou, signalerActivite, useCompteurEcole, useVerrou } from "../ecole/verrou";
import { noterFait, nombreParCoeur } from "../ecole/tables-coeur";
import { mesPouvoirs, verifierCompetence } from "../ecole/pouvoirs";
import { REUSSI_APRES_ERREUR, SERIE, encourager } from "../ecole/encouragements";
import { AtelierTables } from "./ecole-tables";
import { MesCours } from "./ecole-cours";
import { LivrePouvoirs } from "../ecole/ui";

export const allerEcole = (vue = "") => go({ page: "ecole", vue });
export function retourEcole() {
  taire();
  back({ page: "ecole", vue: "" });
}

const ICONES: Record<Matiere, typeof LuCalculator> = { maths: LuCalculator, francais: LuBookOpen, anglais: LuLanguages };
const FONDS: Record<Matiere, string> = {
  maths: "linear-gradient(160deg,#4fb6ff,#2a5fa8)",
  francais: "linear-gradient(160deg,#ff8a6a,#c2402a)",
  anglais: "linear-gradient(160deg,#6fd36a,#1f7a3a)",
};

function useEcole() {
  const [, forcer] = useState(0);
  useEffect(() => abonnerEcole(() => forcer((n) => n + 1)), []);
}
/** Pendant un exercice : le temps d'écran ne coupe pas au milieu d'une question. */
export function useEnExercice(actif = true) {
  useEffect(() => {
    if (!actif) return;
    document.body.setAttribute("data-jeu", "ecole");
    return () => document.body.removeAttribute("data-jeu");
  }, [actif]);
}

function Gras({ texte }: { texte: string }) {
  const morceaux = texte.split(/\*\*(.+?)\*\*/g);
  return <>{morceaux.map((m, i) => (i % 2 ? <b key={i} className="ec-or">{m}</b> : <span key={i}>{m}</span>))}</>;
}

export function EnTeteEcole({ titre, onQuitter, fin }: { titre: string; onQuitter: () => void; fin?: ReactNode }) {
  return (
    <header className="ec-entete">
      <p className="ec-entete__titre">{titre}</p>
      {fin}
      <button type="button" className="btn btn--soft btn--small" onClick={onQuitter}>
        <LuChevronLeft aria-hidden="true" /> Retour
      </button>
    </header>
  );
}

export function Ecole({ vue }: { vue: string }) {
  useEcole();
  if (!ecoleActive()) {
    return (
      <div>
        <PageTitle kicker="École" title="L'école de Footdex" />
        <p className="note">L'école est éteinte. Un adulte peut l'allumer dans Réglages, « Pour les grands ».</p>
      </div>
    );
  }
  if (vue === "defi") return <DefiTables />;
  if (vue === "pouvoirs") return <PagePouvoirs />;
  if (vue === "tables" || vue === "revision" || vue.startsWith("table-")) return <AtelierTables key={vue} vue={vue} />;
  if (vue === "cours" || vue.startsWith("cours-")) return <MesCours key={vue} id={vue.startsWith("cours-") ? vue.slice(6) : null} />;
  if (vue === "seance" || MATIERES.some((m) => m.id === vue)) {
    const r = reglagesEcole();
    const liste = vue === "seance" ? MATIERES.map((m) => m.id).filter((m) => r.matieres[m]) : [vue as Matiere].filter((m) => r.matieres[m]);
    return <Seance key={vue} matieres={liste} duJour={vue === "seance"} />;
  }
  return <AccueilEcole />;
}

function AccueilEcole() {
  const r = reglagesEcole();
  const faite = seanceDuJourFaite();
  const actives = MATIERES.filter((m) => r.matieres[m.id]);
  const pouvoirs = mesPouvoirs().length;
  return (
    <div className="ec">
      <PageTitle kicker="École · 6e" title="L'école de Footdex">{`${r.duree} minutes par jour, à ton rythme.`}</PageTitle>
      <button type="button" className={`ec-grand ec-grand--or ${actives.length ? "" : "ec-off"}`} onClick={() => allerEcole("seance")}>
        <span className="ec-grand__titre">La séance du jour</span>
        <span className="ec-grand__sous">{faite ? "Faite. Tu peux en refaire une si tu veux." : "Un peu de tout, mélangé : c'est comme ça qu'on retient le mieux."}</span>
        <span className="ec-grand__bouton">{faite ? "Refaire" : "Commencer"}</span>
      </button>
      <EntrainementDuJour />
      <div className="ec-tuiles3">
        <button type="button" className="ec-tuile" style={{ background: "linear-gradient(160deg,#4fb6ff,#2a5fa8)" }} onClick={() => allerEcole("tables")}>
          <span className="ec-tuile__titre">Mes tables par cœur</span>
          <span className="ec-tuile__sous">{nombreParCoeur()} sur 100</span>
        </button>
        <button type="button" className="ec-tuile" style={{ background: "linear-gradient(160deg,#c9a4ff,#6a3fc0)" }} onClick={() => allerEcole("cours")}>
          <span className="ec-tuile__titre">Mes cours en photo</span>
          <span className="ec-tuile__sous">Il m'aide à comprendre</span>
        </button>
        <button type="button" className="ec-tuile ec-tuile--or" onClick={() => allerEcole("pouvoirs")}>
          <span className="ec-tuile__titre">Mes pouvoirs</span>
          <span className="ec-tuile__sous">{pouvoirs} débloqué{pouvoirs > 1 ? "s" : ""}</span>
        </button>
      </div>
      <div className="ec-matieres">
        {actives.map(({ id, nom }) => {
          const p = progresMatiere(id);
          const Icone = ICONES[id];
          const pc = p.total ? Math.round((p.sues / p.total) * 100) : 0;
          return (
            <button key={id} type="button" className="ec-matiere" style={{ background: FONDS[id] }} onClick={() => allerEcole(id)}>
              <span className="ec-matiere__nom">{nom}</span>
              <span className="ec-matiere__niv">Niveau : {nomNiveau(niveauMatiere(id))}</span>
              <span className="ec-barre" aria-label={`${pc} % bien su`}><span style={{ width: `${pc}%` }} /></span>
              <span className="ec-matiere__niv">{p.sues ? `${p.sues} notion${p.sues > 1 ? "s" : ""} bien sue${p.sues > 1 ? "s" : ""}` : p.vues ? "C'est parti" : "À découvrir"}</span>
              <Icone className="ec-matiere__ico" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {r.matieres.maths ? (
        <button type="button" className="ec-ligne" onClick={() => allerEcole("defi")}>
          <LuTimer aria-hidden="true" />
          <span>
            <b>Le défi des tables</b>
            <span className="ec-petit">Le plus de calculs justes en 1 minute.{recordTables() ? ` Ton record : ${recordTables()}.` : ""}</span>
          </span>
        </button>
      ) : null}
      {!actives.length ? <p className="note">Aucune matière n'est choisie. Un adulte peut en choisir dans Réglages, « Pour les grands ».</p> : null}
      <p className="ec-petit ec-centre">D'après les programmes officiels du collège (cycle 3). Tout reste sur la tablette.</p>
    </div>
  );
}

function EntrainementDuJour() {
  const v = useVerrou();
  if (!reglageVerrou().actif) return null;
  const min = v.requises / 60;
  const fait = v.secondes >= v.requises;
  return (
    <div className="ec-jour">
      <p>{fait ? `Entraînement du jour fait : ${Math.floor(v.secondes / 60)} min. Bon travail.` : `Entraînement du jour : ${Math.floor(v.faites / 60)} min sur ${min}`}</p>
      <span className="ec-barre ec-barre--or"><span style={{ width: `${Math.min(100, (v.secondes / v.requises) * 100)}%` }} /></span>
    </div>
  );
}

function SuiteVerrou() {
  const v = useVerrou();
  if (!v.ferme) return null;
  const reste = Math.max(1, Math.ceil((v.requises - v.secondes) / 60));
  return (
    <div className="ec-jour ec-centre">
      <p>Encore {reste} minute{reste > 1 ? "s" : ""} d'entraînement et tout Footdex s'ouvre.</p>
      <button type="button" className="btn btn--soft" onClick={() => allerEcole("tables")}>Continuer avec mes tables</button>
    </div>
  );
}

function PagePouvoirs() {
  return (
    <div className="ec">
      <EnTeteEcole titre="Mes pouvoirs" onQuitter={retourEcole} />
      <p className="note">Chaque chose bien apprise te donne un pouvoir : voici ce que tu peux faire maintenant, grâce à ton travail.</p>
      <LivrePouvoirs />
    </div>
  );
}

// ---------------------------------------------------------------- la séance
type Etape = { q: Question; test?: { m: Matiere; n: 1 | 2 | 3 } };
let voixEnPrete: boolean | null = null;
void voixAnglaiseDispo().then((v) => (voixEnPrete = v));
function planDuTest(matieres: Matiere[]): Etape[] {
  const plan: Etape[] = [];
  for (const m of matieres) {
    if (testFait(m)) continue;
    for (const n of [1, 1, 2, 2, 3] as const) {
      const q = questionDeTest(m, n, undefined, voixEnPrete !== true);
      if (q) plan.push({ q, test: { m, n } });
    }
  }
  return plan;
}

function Seance({ matieres, duJour }: { matieres: Matiere[]; duJour: boolean }) {
  useEnExercice();
  const duree = reglagesEcole().duree * 60;
  const [plan] = useState(() => planDuTest(matieres));
  const resultatsTest = useRef<Record<string, Record<1 | 2 | 3, { ok: number; n: number }>>>({});
  const posees = useRef(new Set<string>());
  const aRefaire = useRef<{ q: Question; dans: number }[]>([]);
  const ratees = useRef(new Set<string>());
  const [indexTest, setIndexTest] = useState(0);
  const [etape, setEtape] = useState<Etape | null>(() => plan[0] ?? suivante());
  const [reponse, setReponse] = useState<{ juste: boolean; donne: string } | null>(null);
  const [secondes, setSecondes] = useState(0);
  const [fini, setFini] = useState(false);
  const [bilan, setBilan] = useState({ ok: 0, ko: 0 });
  const [numero, setNumero] = useState(0);
  const titre = matieres.length === 1 ? MATIERES.find((m) => m.id === matieres[0])?.nom ?? "" : "La séance du jour";
  useCompteurEcole(!fini);

  function suivante(): Etape | null {
    const pret = aRefaire.current.find((x) => x.dans <= 0);
    if (pret) {
      aRefaire.current = aRefaire.current.filter((x) => x !== pret);
      return { q: pret.q };
    }
    const q = prochaineQuestion(matieres, posees.current);
    return q ? { q } : null;
  }

  useEffect(() => {
    if (fini) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setSecondes((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [fini]);

  const quitter = useCallback(() => retourEcole(), []);

  useEffect(() => {
    if (!etape?.q.dire || reponse || etape.q.texte) return;
    const d = etape.q.dire;
    const t = window.setTimeout(() => (d.langue === "en" ? void direAnglais(d.texte) : dire(d.texte)), 350);
    return () => window.clearTimeout(t);
  }, [etape, reponse]);

  if (!matieres.length) {
    return (
      <div className="ec">
        <EnTeteEcole titre={titre} onQuitter={quitter} />
        <p className="note">Cette matière n'est pas choisie. Un adulte peut l'allumer dans Réglages, « Pour les grands ».</p>
      </div>
    );
  }

  function repondre(juste: boolean, donne: string) {
    if (!etape || reponse) return;
    signalerActivite();
    const q = etape.q;
    setReponse({ juste, donne });
    setBilan((b) => ({ ok: b.ok + (juste ? 1 : 0), ko: b.ko + (juste ? 0 : 1) }));
    posees.current.add(q.cle);
    aRefaire.current.forEach((x) => x.dans--);
    if (juste) sonJuste();
    else sonFaux();
    if (etape.test) {
      const { m, n } = etape.test;
      const r = (resultatsTest.current[m] ??= { 1: { ok: 0, n: 0 }, 2: { ok: 0, n: 0 }, 3: { ok: 0, n: 0 } });
      r[n].n++;
      if (juste) r[n].ok++;
      return;
    }
    const { monte } = noterEcole(q, juste, donne);
    if (q.comp.startsWith("m-tables")) {
      const [a, b] = (q.cle.split("|")[1] ?? "").split("x").map(Number);
      if (a && b) noterFait(a, b, juste);
    }
    verifierCompetence(q.comp);
    if (!juste) {
      aRefaire.current.push({ q, dans: 3 });
      ratees.current.add(q.cle);
      say(q.aide);
    } else if (ratees.current.has(q.cle)) {
      ratees.current.delete(q.cle);
      encourager(REUSSI_APRES_ERREUR);
    } else if (monte) say("Tu progresses. Je te donne des questions un peu plus difficiles.");
    else if ((bilan.ok + 1) % 5 === 0) encourager(SERIE);
  }

  function continuer() {
    taire();
    setReponse(null);
    setNumero((n) => n + 1);
    if (etape?.test) {
      const i = indexTest + 1;
      const m = etape.test.m;
      if (!plan[i] || plan[i].test?.m !== m) {
        finirTest(m, resultatsTest.current[m] ?? { 1: { ok: 0, n: 0 }, 2: { ok: 0, n: 0 }, 3: { ok: 0, n: 0 } });
        say("Merci. Je sais maintenant par où commencer.");
      }
      setIndexTest(i);
      if (plan[i]) {
        setEtape(plan[i]);
        return;
      }
    }
    if (secondes >= duree) return terminer();
    const e = suivante();
    if (!e) return terminer();
    setEtape(e);
  }

  function terminer() {
    setFini(true);
    noterTemps(0, true);
    sonVictoire();
    if (duJour) say("Séance terminée. Bon travail. À demain.");
  }

  if (fini) {
    const total = bilan.ok + bilan.ko;
    return (
      <div className="ec">
        <EnTeteEcole titre={titre} onQuitter={retourEcole} />
        <section className="ec-carte ec-centre">
          <p className="ec-carte__titre">Séance finie</p>
          <p><b>{bilan.ok} bonne{bilan.ok > 1 ? "s" : ""} réponse{bilan.ok > 1 ? "s" : ""} sur {total}.</b></p>
          <p>Ce que tu as raté reviendra un autre jour, pour que ça reste bien dans ta tête.</p>
          {matieres.map((m) => {
            const p = progresMatiere(m);
            return <p key={m} className="ec-petit">{MATIERES.find((x) => x.id === m)?.nom} : niveau {nomNiveau(niveauMatiere(m))}{p.sues ? `, ${p.sues} notion${p.sues > 1 ? "s" : ""} bien sue${p.sues > 1 ? "s" : ""}` : ""}</p>;
          })}
        </section>
        <SuiteVerrou />
        <button type="button" className="btn btn--gold btn--big ec-plein" onClick={retourEcole}>Retour à l'école</button>
      </div>
    );
  }

  const enTest = !!etape?.test;
  const reste = Math.max(0, duree - secondes);
  return (
    <div className="ec">
      <EnTeteEcole titre={enTest ? "Je regarde ce que tu sais déjà" : titre} onQuitter={quitter} fin={!enTest ? <span className="ec-pastille">{Math.ceil(reste / 60)} min</span> : null} />
      {enTest ? (
        <p className="ec-petit ec-centre">Petit test pour trouver ton niveau ({indexTest + 1} sur {plan.length}). Fais de ton mieux, ce n'est pas grave si tu ne sais pas.</p>
      ) : (
        <span className="ec-barre ec-barre--or"><span style={{ width: `${Math.min(100, (secondes / duree) * 100)}%` }} /></span>
      )}
      {etape ? <QuestionVue key={numero} q={etape.q} repondu={reponse} onRepondre={repondre} /> : <p className="note">Plus de question pour l'instant.</p>}
      {etape ? <PetitSignal q={etape.q} /> : null}
      {reponse && etape ? (
        <div className={`ec-resultat ${reponse.juste ? "ec-resultat--ok" : "ec-resultat--ko"}`}>
          <p className="ec-resultat__titre">{reponse.juste ? "Juste" : "Pas encore"}</p>
          {!reponse.juste && etape.q.solution ? <p><b>La réponse : {etape.q.solution}</b></p> : null}
          {enTest ? null : <p>{etape.q.aide}</p>}
          <button type="button" className="btn btn--gold btn--big ec-plein" onClick={continuer}>{secondes >= duree && !enTest ? "Terminer" : "Suivante"}</button>
        </div>
      ) : null}
    </div>
  );
}

function PetitSignal({ q }: { q: Question }) {
  const [etat, setEtat] = useState<"rien" | "demande" | "fait">("rien");
  useEffect(() => {
    setEtat("rien");
  }, [q]);
  if (etat === "fait") return <p className="ec-petit ec-centre">Merci. Un adulte verra ce message dans « Pour les grands ».</p>;
  if (etat === "demande")
    return (
      <div className="ec-signal">
        <span>Il y a une erreur dans cette question ?</span>
        <button type="button" className="btn btn--soft btn--small" onClick={() => { signalerQuestion(q); setEtat("fait"); }}>Oui</button>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => setEtat("rien")}>Non</button>
      </div>
    );
  return (
    <div className="ec-signal ec-signal--droite">
      <button type="button" className="ec-q" onClick={() => setEtat("demande")} aria-label="Signaler une erreur dans cette question">?</button>
    </div>
  );
}

function BoutonEcouter({ q }: { q: Question }) {
  if (!q.dire || !voixPossible()) return null;
  const d = q.dire;
  return (
    <button type="button" className="btn btn--soft ec-milieu" onClick={() => (d.langue === "en" ? void direAnglais(d.texte) : dire(d.texte))}>
      <LuVolume2 aria-hidden="true" /> {q.texte ? "Écouter le texte" : "Réécouter"}
    </button>
  );
}

function QuestionVue({ q, repondu, onRepondre }: { q: Question; repondu: { juste: boolean; donne: string } | null; onRepondre: (juste: boolean, donne: string) => void }) {
  const [saisie, setSaisie] = useState("");
  const [choisi, setChoisi] = useState<number | null>(null);
  const champ = useRef<HTMLInputElement>(null);
  const [vocale, setVocale] = useState<boolean | null>(null);
  useEffect(() => {
    let vivant = true;
    void voixAnglaiseDispo().then((v) => vivant && setVocale(v));
    return () => { vivant = false; };
  }, []);
  // Question d'écoute dont la phrase n'est écrite nulle part : sans voix anglaise, on l'affiche (sinon impossible à faire).
  const cachee = ecouteSeule(q) && vocale === false;
  useEffect(() => {
    if ((q.type === "saisie" || q.type === "dictee") && !repondu) champ.current?.focus({ preventScroll: true });
  }, [q, repondu]);
  const valider = () => {
    if (!saisie.trim() || repondu) return;
    onRepondre(reponseJuste(q, saisie), saisie.trim());
  };
  return (
    <section className="ec-question">
      {q.texte ? (
        <div className="ec-texte">
          {q.sous ? <p className="ec-texte__titre">{q.sous}</p> : null}
          <p>{q.texte}</p>
        </div>
      ) : null}
      {q.couleur ? <span className="ec-couleur" style={{ background: q.couleur }} aria-hidden="true" /> : null}
      <p className="ec-enonce"><Gras texte={q.enonce} /></p>
      {q.sous && !q.texte ? <p className={q.dire?.langue === "en" && q.sous === q.dire.texte ? "ec-anglais" : "ec-petit ec-centre"}>{q.sous}</p> : null}
      {q.type === "dictee" && !voixPossible() ? <p className="ec-petit ec-centre">Pas de voix sur cet appareil : un adulte peut lire le mot à voix haute.</p> : null}
      {cachee && q.dire ? (
        <p className="ec-anglais">{q.dire.texte}<span className="ec-petit ec-centre"> Pas de voix anglaise sur cet appareil : la phrase est écrite ici.</span></p>
      ) : null}
      {q.dire?.langue === "en" && vocale === false ? (
        <button type="button" className="btn btn--gold ec-milieu" onClick={() => installAndroidVoices()}>Installer la voix anglaise</button>
      ) : null}
      <BoutonEcouter q={q} />
      {q.dire?.langue === "en" && !cachee ? <p className="ec-petit ec-centre">Tu n'entends rien en anglais ? Un adulte peut installer la voix anglaise dans les réglages de la tablette (synthèse vocale).</p> : null}
      {q.type === "choix" && q.choix ? (
        <ul className={`ec-choix ${q.choix.some((c) => c.length > 18) ? "ec-choix--1" : ""}`}>
          {q.choix.map((c, i) => {
            const etat = !repondu ? "" : i === q.bon ? "ec-bon" : i === choisi ? "ec-faux" : "ec-autre";
            return (
              <li key={i}>
                <button type="button" disabled={!!repondu} className={`ec-choix__b ${etat}`} onClick={() => { setChoisi(i); onRepondre(i === q.bon, c); }}>{c}</button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {q.type === "saisie" || q.type === "dictee" ? (
        <form className="ec-saisie" onSubmit={(e: { preventDefault(): void }) => { e.preventDefault(); valider(); }}>
          <input
            ref={champ}
            value={saisie}
            onChange={(e: { target: HTMLInputElement }) => setSaisie(e.target.value)}
            disabled={!!repondu}
            inputMode={q.clavier === "chiffres" ? "decimal" : "text"}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Ta réponse"
            placeholder="Ta réponse"
            className={repondu ? (repondu.juste ? "ec-bon" : "ec-faux") : ""}
          />
          {!repondu ? <button type="submit" className="btn btn--gold" disabled={!saisie.trim()}>Valider</button> : null}
        </form>
      ) : null}
    </section>
  );
}

// ---------------------------------------------------------------- le défi des tables
function DefiTables() {
  const [phase, setPhase] = useState<"avant" | "jeu" | "fin">("avant");
  useEnExercice(phase === "jeu");
  useCompteurEcole(phase === "jeu");
  const niveau = niveauMatiere("maths");
  const [calc, setCalc] = useState(() => calculTable(hasard, niveau));
  const [saisie, setSaisie] = useState("");
  const [score, setScore] = useState(0);
  const [erreurs, setErreurs] = useState(0);
  const [reste, setReste] = useState(60);
  const champ = useRef<HTMLInputElement>(null);
  const ancienRecord = useMemo(() => recordTables(), []);
  const debut = useRef(Date.now());
  const OBJECTIF = 20;
  useEffect(() => {
    debut.current = Date.now();
  }, [calc]);
  useEffect(() => {
    if (phase !== "jeu") return;
    const t = window.setInterval(() => setReste((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "jeu" && reste <= 0) {
      setPhase("fin");
      noterRecord(score);
      if (score >= OBJECTIF) sonVictoire();
    }
  }, [reste, phase, score]);
  useEffect(() => {
    if (phase === "jeu") champ.current?.focus({ preventScroll: true });
  }, [phase, calc]);
  function valider() {
    if (!saisie.trim()) return;
    signalerActivite();
    const juste = Number(saisie) === calc.p;
    noterFait(calc.a, calc.b, juste, Date.now() - debut.current);
    if (juste) setScore((s) => s + 1);
    else setErreurs((e) => e + 1);
    if (juste) sonJuste();
    else sonFaux();
    setSaisie("");
    setCalc(calculTable(hasard, niveau));
  }
  return (
    <div className="ec">
      <EnTeteEcole titre="Le défi des tables" onQuitter={retourEcole} />
      {phase === "avant" ? (
        <section className="ec-centre">
          <p className="ec-carte__titre">Le plus de calculs justes en 1 minute</p>
          <p className="note">Seulement si tu en as envie. Un bon objectif en 6e : {OBJECTIF} calculs justes en 1 minute.{ancienRecord ? ` Ton record : ${ancienRecord}.` : ""}</p>
          <button type="button" className="btn btn--gold btn--big ec-plein" onClick={() => setPhase("jeu")}>C'est parti</button>
        </section>
      ) : phase === "jeu" ? (
        <section className="ec-centre">
          <p className="ec-or">{reste} s · {score} juste{score > 1 ? "s" : ""}</p>
          <p className="ec-calcul">{calc.a} × {calc.b}</p>
          <form className="ec-saisie" onSubmit={(e: { preventDefault(): void }) => { e.preventDefault(); valider(); }}>
            <input ref={champ} value={saisie} onChange={(e: { target: HTMLInputElement }) => setSaisie(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Ta réponse" />
            <button type="submit" className="btn btn--gold">OK</button>
          </form>
        </section>
      ) : (
        <section className="ec-carte ec-centre">
          <p className="ec-carte__titre">{score} calcul{score > 1 ? "s" : ""} juste{score > 1 ? "s" : ""}</p>
          <p>{score >= OBJECTIF ? "Objectif atteint. Ton entraînement paie." : `Encore ${OBJECTIF - score} pour l'objectif. Avec l'atelier des tables, ça va venir.`}</p>
          {score > ancienRecord ? <p><b>Nouveau record.</b></p> : null}
          {erreurs ? <p className="ec-petit">{erreurs} erreur{erreurs > 1 ? "s" : ""} : ces calculs reviennent dans ton atelier des tables.</p> : null}
          <div className="chips ec-milieu">
            <button type="button" className="btn btn--gold" onClick={() => { setScore(0); setErreurs(0); setReste(60); setPhase("jeu"); }}>Rejouer</button>
            <button type="button" className="btn btn--soft" onClick={retourEcole}>L'école</button>
          </div>
        </section>
      )}
    </div>
  );
}

