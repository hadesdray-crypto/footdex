// « Mes cours en photo » : Raphaël prend ses leçons en photo, et le personnage l'aide à les comprendre
// (repris de l'Encyclopédie de la vie).
// - Sur l'appareil, sans Internet : le texte de la photo est lu à voix haute, et un petit quiz à trous est fabriqué.
// - Avec Internet, si un adulte l'a permis : explication étape par étape, mots difficiles, quiz,
//   et réponses à ses questions (sans faire les exercices à sa place).
// Les cours sont rangés sur la tablette : on peut en garder beaucoup, les renommer, les trier et les supprimer.
import { useEffect, useMemo, useRef, useState } from "react";
import { LuCamera, LuImage, LuTrash2, LuVolume2 } from "react-icons/lu";
import {
  MATIERES_COURS,
  abonnerCours,
  enBase64,
  modifierCours,
  nouveauCours,
  quizHorsLigne,
  supprimerCours,
  tousLesCours,
  unCours,
  type Cours,
  type MatiereCours,
  type QuizCours,
} from "../ecole/cours";
import { expliquerCours, iaPossible, questionCours, reglageIA, type Message } from "../ecole/ia";
import { lireTextePhoto } from "../ecole/ocr";
import { APRES_ERREUR, encourager } from "../ecole/encouragements";
import { signalerActivite, useCompteurEcole } from "../ecole/verrou";
import { dire, sonFaux, sonJuste, sonVictoire, taire, voixPossible } from "../ecole/voix";
import { say } from "../mascot/state";
import { go } from "../router";
import { EnTeteEcole, retourEcole } from "./ecole";

const retour = () => retourEcole();
function EnTete({ titre }: { titre: string }) {
  return <EnTeteEcole titre={titre} onQuitter={retour} />;
}
const nomMatiere = (m: MatiereCours) => MATIERES_COURS.find((x) => x.id === m)?.nom ?? "Autre";
function useImage(b?: Blob) {
  const url = useMemo(() => (b ? URL.createObjectURL(b) : ""), [b]);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return url;
}

export function MesCours({ id }: { id?: string | null }) {
  return id ? <FicheCours id={id} /> : <ListeCours />;
}

// ---------------------------------------------------------------- la liste
type Tri = "recents" | "anciens" | "matiere" | "titre";
function ListeCours() {
  const [liste, setListe] = useState<Cours[] | null>(null);
  const [tri, setTri] = useState<Tri>("recents");
  const [filtre, setFiltre] = useState<MatiereCours | "tout">("tout");
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    const charger = () => tousLesCours().then(setListe).catch(() => setListe([]));
    charger();
    return abonnerCours(charger);
  }, []);
  async function ajouter(f?: File | null) {
    if (!f) return;
    setOccupe(true);
    setErreur("");
    try {
      const c = await nouveauCours(f, filtre === "tout" ? "autre" : filtre);
      sonJuste();
      go({ page: "ecole", vue: `cours-${c.id}` });
    } catch {
      setErreur("La photo n'a pas pu être enregistrée. On réessaie ?");
    } finally {
      setOccupe(false);
    }
  }
  const affiches = useMemo(() => {
    const l = (liste ?? []).filter((c) => filtre === "tout" || c.matiere === filtre);
    const par: Record<Tri, (a: Cours, b: Cours) => number> = {
      recents: (a, b) => b.date - a.date,
      anciens: (a, b) => a.date - b.date,
      matiere: (a, b) => nomMatiere(a.matiere).localeCompare(nomMatiere(b.matiere), "fr") || b.date - a.date,
      titre: (a, b) => a.titre.localeCompare(b.titre, "fr"),
    };
    return [...l].sort(par[tri]);
  }, [liste, tri, filtre]);
  return (
    <div className="ec">
      <EnTete titre="Mes cours en photo" />
      <div className="ec-photos">
        <label className={`btn btn--gold btn--big ec-photo ${occupe ? "ec-off" : ""}`}>
          <LuCamera aria-hidden="true" /> Prendre en photo
          <input type="file" accept="image/*" capture="environment" className="ec-cache" onChange={(e: { target: HTMLInputElement }) => { void ajouter(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <label className={`btn btn--soft btn--big ec-photo ${occupe ? "ec-off" : ""}`}>
          <LuImage aria-hidden="true" /> Choisir une photo
          <input type="file" accept="image/*" className="ec-cache" onChange={(e: { target: HTMLInputElement }) => { void ajouter(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      {occupe ? <p className="ec-petit ec-centre">Je range ta photo…</p> : null}
      {erreur ? <p className="ec-erreur">{erreur}</p> : null}
      <p className="ec-petit ec-centre">Conseil : la feuille bien à plat, avec de la lumière, sans ombre.</p>
      <div className="chips" role="radiogroup" aria-label="Matière">
        {[{ id: "tout" as const, nom: "Tout" }, ...MATIERES_COURS].map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={filtre === m.id} onClick={() => setFiltre(m.id)} className={`btn btn--small ${filtre === m.id ? "btn--gold" : "btn--soft"}`}>{m.nom}</button>
        ))}
      </div>
      <label className="ec-tri">
        Ranger par :
        <select value={tri} onChange={(e: { target: HTMLSelectElement }) => setTri(e.target.value as Tri)}>
          <option value="recents">les plus récents</option>
          <option value="anciens">les plus anciens</option>
          <option value="matiere">matière</option>
          <option value="titre">titre (A à Z)</option>
        </select>
      </label>
      {liste === null ? <p className="note">Un instant…</p> : !affiches.length ? (
        <p className="ec-carte ec-centre">{liste.length ? "Aucun cours dans cette matière." : "Pas encore de cours. Prends ta première leçon en photo."}</p>
      ) : (
        <ul className="ec-cours">
          {affiches.map((c) => <CarteCours key={c.id} c={c} />)}
        </ul>
      )}
    </div>
  );
}

function CarteCours({ c }: { c: Cours }) {
  const url = useImage(c.image);
  return (
    <li>
      <button type="button" className="ec-cours__carte" onClick={() => go({ page: "ecole", vue: `cours-${c.id}` })}>
        <img src={url} alt="" />
        <span className="ec-cours__titre">{c.titre}</span>
        <span className="ec-petit">{nomMatiere(c.matiere)} · {new Date(c.date).toLocaleDateString("fr-FR")}{c.analyse || c.texte ? " · déjà lu" : ""}</span>
      </button>
    </li>
  );
}

// ---------------------------------------------------------------- un cours
const lisible = (e: unknown, defaut: string) => (e instanceof Error && /[àéèêç]|clé|Internet|Limite/.test(e.message) ? e.message : defaut);

function FicheCours({ id }: { id: string }) {
  useCompteurEcole(true);
  const [c, setC] = useState<Cours | null | undefined>(undefined);
  const [grand, setGrand] = useState(false);
  const [travail, setTravail] = useState<"" | "lecture" | "explication">("");
  const [progres, setProgres] = useState(0);
  const [erreur, setErreur] = useState("");
  const [quiz, setQuiz] = useState<QuizCours[] | null>(null);
  const [supprimer, setSupprimer] = useState(false);
  const url = useImage(c?.image);
  useEffect(() => {
    const charger = () => unCours(id).then((x) => setC(x ?? null));
    charger();
    return abonnerCours(charger);
  }, [id]);
  if (c === undefined) return <p className="note">Un instant…</p>;
  if (c === null)
    return (
      <div className="ec">
        <EnTete titre="Mes cours" />
        <p className="note">Ce cours n'existe plus.</p>
      </div>
    );
  const cours = c;
  const texteCours = cours.analyse?.texte || cours.texte || "";

  async function lire() {
    signalerActivite();
    setTravail("lecture");
    setErreur("");
    setProgres(0);
    try {
      const { texte } = await lireTextePhoto(cours.image, setProgres);
      if (texte.replace(/\W/g, "").length < 15) setErreur("Je n'arrive pas bien à lire cette photo. Essaie une photo plus nette, bien à plat, avec de la lumière. L'écriture à la main est difficile à lire sans Internet.");
      else {
        await modifierCours(cours.id, { texte });
        if (voixPossible()) dire(texte);
      }
    } catch {
      setErreur("La lecture n'a pas marché sur cette tablette. Réessaie, ou demande à un adulte.");
    } finally {
      setTravail("");
    }
  }
  async function expliquer() {
    signalerActivite();
    setTravail("explication");
    setErreur("");
    try {
      const analyse = await expliquerCours(await enBase64(cours.image));
      const parDefaut = /du \d{1,2} /.test(cours.titre);
      await modifierCours(cours.id, {
        analyse,
        titre: parDefaut && analyse.titre ? analyse.titre : cours.titre,
        matiere: cours.matiere === "autre" && analyse.matiere ? analyse.matiere : cours.matiere,
      });
      sonVictoire();
      if (analyse.resume) dire(analyse.resume);
    } catch (e) {
      setErreur(lisible(e, "Je n'ai pas pu expliquer ce cours. Réessaie dans un moment."));
    } finally {
      setTravail("");
    }
  }
  function lancerQuiz() {
    signalerActivite();
    const q = cours.analyse?.quiz?.length ? cours.analyse.quiz : quizHorsLigne(texteCours);
    if (!q.length) return setErreur("Il faut d'abord lire ton cours pour fabriquer un quiz.");
    setQuiz(q);
  }
  if (quiz) return <QuizVue cours={cours} questions={quiz} onFini={() => setQuiz(null)} />;
  const a = cours.analyse;
  const iaOk = iaPossible();
  return (
    <div className="ec">
      <EnTete titre={cours.titre} />
      <button type="button" className="ec-grandephoto" onClick={() => setGrand(true)} aria-label="Voir la photo en grand">
        <img src={url} alt={`Photo du cours : ${cours.titre}`} />
      </button>
      {grand ? (
        <div className="majfull ec-porte ec-photoplein" role="dialog" aria-modal="true" aria-label="Photo du cours" onClick={() => setGrand(false)}>
          <img src={url} alt="" />
          <p className="btn btn--soft">Toucher pour fermer</p>
        </div>
      ) : null}
      <div className="ec-titrecours">
        <input key={cours.titre} defaultValue={cours.titre} aria-label="Titre du cours" onBlur={(e: { target: HTMLInputElement }) => e.target.value.trim() && e.target.value !== cours.titre && void modifierCours(cours.id, { titre: e.target.value.trim() })} />
        <select value={cours.matiere} aria-label="Matière" onChange={(e: { target: HTMLSelectElement }) => void modifierCours(cours.id, { matiere: e.target.value as MatiereCours })}>
          {MATIERES_COURS.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
        </select>
      </div>
      <section className="ec-carte">
        <p className="ec-carte__titre">Il t'aide</p>
        <div className="ec-porte__choix">
          {iaOk ? <button type="button" className="btn btn--gold btn--big" disabled={!!travail} onClick={expliquer}>{travail === "explication" ? "Je réfléchis…" : a ? "Réexpliquer ce cours" : "Explique-moi ce cours"}</button> : null}
          <button type="button" className={`btn btn--big ${iaOk ? "btn--soft" : "btn--gold"}`} disabled={!!travail} onClick={lire}>{travail === "lecture" ? `Lecture… ${Math.round(progres * 100)} %` : cours.texte ? "Relire la photo" : "Lis-moi mon cours"}</button>
          <button type="button" className="btn btn--pitch btn--big" disabled={!!travail || !texteCours} onClick={lancerQuiz}>Petit quiz du cours</button>
        </div>
        {travail === "lecture" ? <p className="ec-petit">La première fois, ça peut prendre une minute.</p> : null}
        {!iaOk ? <p className="ec-petit">{reglageIA().actif ? "Pour les explications détaillées, il faut Internet." : "Pour des explications détaillées, un adulte peut allumer « Explications avec Internet » dans Réglages, « Pour les grands »."}</p> : null}
        {erreur ? <p className="ec-erreur">{erreur}</p> : null}
      </section>
      {a ? <Explication a={a} /> : null}
      {texteCours ? (
        <section className="ec-carte ec-papier">
          <div className="ec-ligne-titre">
            <p className="ec-carte__titre">Le texte du cours</p>
            {voixPossible() ? <button type="button" className="btn btn--soft btn--small" onClick={() => { signalerActivite(); dire(texteCours); }}><LuVolume2 aria-hidden="true" /> Écouter</button> : null}
          </div>
          <p className="ec-defile">{texteCours}</p>
          {!a ? <p className="ec-petit">Lu sur la tablette : il peut y avoir des petites erreurs de lecture.</p> : null}
        </section>
      ) : null}
      {iaOk && texteCours ? <Discussion cours={cours} texte={texteCours} /> : null}
      <div className="ec-centre">
        {!supprimer ? (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setSupprimer(true)}><LuTrash2 aria-hidden="true" /> Supprimer ce cours</button>
        ) : (
          <div className="ec-carte">
            <p>Supprimer ce cours et sa photo ? On ne pourra pas le récupérer.</p>
            <div className="chips ec-milieu">
              <button type="button" className="btn btn--soft" onClick={async () => { await supprimerCours(cours.id); retour(); }}>Oui, supprimer</button>
              <button type="button" className="btn btn--gold" onClick={() => setSupprimer(false)}>Non</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Explication({ a }: { a: NonNullable<Cours["analyse"]> }) {
  const tout = [a.resume, ...(a.explication ?? []), a.pouvoir].filter(Boolean).join(" ");
  return (
    <section className="ec-carte">
      <div className="ec-ligne-titre">
        <p className="ec-carte__titre">Ce que j'ai compris</p>
        <button type="button" className="btn btn--soft btn--small" onClick={() => { signalerActivite(); dire(tout); }}><LuVolume2 aria-hidden="true" /> Écouter</button>
      </div>
      {a.resume ? <p><b>{a.resume}</b></p> : null}
      {a.explication?.length ? <ol className="ec-etapes">{a.explication.map((e, i) => <li key={i}>{e}</li>)}</ol> : null}
      {a.mots?.length ? (
        <>
          <p className="ec-carte__titre">Les mots à connaître</p>
          <ul className="ec-etapes">{a.mots.map((m) => <li key={m.mot}><b>{m.mot}</b> : {m.sens}</li>)}</ul>
        </>
      ) : null}
      {a.pouvoir ? <p className="ec-pouvoir-ligne">{a.pouvoir}</p> : null}
      <p className="ec-petit">Expliqué par une intelligence artificielle : si quelque chose te semble bizarre, demande à ton professeur ou à un adulte.</p>
    </section>
  );
}

function Discussion({ cours, texte }: { cours: Cours; texte: string }) {
  const [messages, setMessages] = useState<Message[]>(cours.discussion ?? []);
  const [q, setQ] = useState("");
  const [attend, setAttend] = useState(false);
  const [erreur, setErreur] = useState("");
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fin.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);
  async function envoyer() {
    const question = q.trim();
    if (!question || attend) return;
    signalerActivite();
    setQ("");
    setErreur("");
    const avec = [...messages, { qui: "eleve" as const, texte: question }];
    setMessages(avec);
    setAttend(true);
    try {
      const r = await questionCours(texte, messages, question);
      const tout = [...avec, { qui: "perso" as const, texte: r }];
      setMessages(tout);
      await modifierCours(cours.id, { discussion: tout });
      dire(r);
    } catch (e) {
      setErreur(lisible(e, "Pas de réponse pour l'instant. Réessaie dans un moment."));
    } finally {
      setAttend(false);
    }
  }
  return (
    <section className="ec-carte">
      <p className="ec-carte__titre">Pose une question sur ton cours</p>
      <div className="ec-discussion">
        {messages.map((m, i) => <p key={i} className={m.qui === "eleve" ? "ec-msg ec-msg--moi" : "ec-msg"}>{m.texte}</p>)}
        {attend ? <p className="ec-msg">Je réfléchis…</p> : null}
        <div ref={fin} />
      </div>
      {erreur ? <p className="ec-erreur">{erreur}</p> : null}
      <form className="ec-saisie" onSubmit={(e: { preventDefault(): void }) => { e.preventDefault(); void envoyer(); }}>
        <input value={q} onChange={(e: { target: HTMLInputElement }) => setQ(e.target.value)} placeholder="Je n'ai pas compris…" aria-label="Ta question" />
        <button type="submit" className="btn btn--gold" disabled={!q.trim() || attend}>Envoyer</button>
      </form>
    </section>
  );
}

function QuizVue({ cours, questions, onFini }: { cours: Cours; questions: QuizCours[]; onFini: () => void }) {
  const [i, setI] = useState(0);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [ok, setOk] = useState(0);
  const fini = i >= questions.length;
  const q = questions[i];
  useEffect(() => {
    if (q) dire(q.question.replace("……", "quelque chose"));
  }, [i]);
  useEffect(() => {
    if (!fini) return;
    sonVictoire();
    void modifierCours(cours.id, { quizFaits: (cours.quizFaits ?? 0) + 1, meilleur: Math.max(cours.meilleur ?? 0, ok) });
  }, [fini]);
  if (fini)
    return (
      <div className="ec">
        <EnTete titre={cours.titre} />
        <section className="ec-carte ec-centre">
          <p className="ec-carte__titre">{ok} sur {questions.length}</p>
          <p>{ok === questions.length ? "Tout juste : ta leçon est bien travaillée." : "Ce que tu as raté, tu le sais maintenant : refais le quiz demain pour que ça reste en mémoire."}</p>
        </section>
        <button type="button" className="btn btn--gold btn--big ec-plein" onClick={onFini}>Revenir au cours</button>
      </div>
    );
  return (
    <div className="ec">
      <EnTete titre={`Quiz : ${cours.titre}`} />
      <p className="ec-petit ec-centre">Question {i + 1} sur {questions.length}</p>
      <p className="ec-enonce">{q.question}</p>
      <ul className="ec-choix ec-choix--1">
        {q.choix.map((c, k) => {
          const etat = choisi === null ? "" : k === q.bonne ? "ec-bon" : k === choisi ? "ec-faux" : "ec-autre";
          return (
            <li key={k}>
              <button type="button" disabled={choisi !== null} className={`ec-choix__b ${etat}`} onClick={() => {
                signalerActivite();
                setChoisi(k);
                if (k === q.bonne) {
                  setOk((n) => n + 1);
                  sonJuste();
                } else {
                  sonFaux();
                  encourager(APRES_ERREUR);
                }
              }}>{c}</button>
            </li>
          );
        })}
      </ul>
      {choisi !== null ? (
        <div className={`ec-resultat ${choisi === q.bonne ? "ec-resultat--ok" : "ec-resultat--ko"}`}>
          <p>{q.pourquoi}</p>
          <button type="button" className="btn btn--gold btn--big ec-plein" onClick={() => { taire(); setChoisi(null); setI(i + 1); if (choisi === q.bonne && (i + 1) % 2 === 0) say("Tu as bien travaillé ta leçon."); }}>Suivante</button>
        </div>
      ) : null}
    </div>
  );
}
