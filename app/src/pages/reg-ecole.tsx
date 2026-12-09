// Réglages de l'école, pour les grands (code parent) : entraînement obligatoire, classe, durée, matières,
// niveau, explications avec Internet, carnet de progrès et questions signalées.
import "../ecole/donnees";
import { useEffect, useState } from "react";
import { Section } from "../ui/bits";
import { Ecran, GRANDS } from "./reglages";
import {
  MATIERES,
  NOMS_CLASSE,
  abonnerEcole,
  ajusterNiveau,
  bilanCompetences,
  changerReglages,
  effacerSignalementsEcole,
  erreursEcole,
  jourActuel,
  joursEcole,
  niveauMatiere,
  nomNiveau,
  progresMatiere,
  questionsSignalees,
  reglagesEcole,
  remettreAZero,
} from "../ecole/moteur";
import { MINUTES_POSSIBLES, changerVerrou, reglageVerrou } from "../ecole/verrou";
import { CLE_INTEGREE, changerIA, reglageIA } from "../ecole/ia";

function Choix<T extends string | number>({ valeurs, valeur, nom, onChoix, libelle }: { valeurs: readonly T[]; valeur: T; nom: string; onChoix: (v: T) => void; libelle: (v: T) => string }) {
  return (
    <div className="chips" role="radiogroup" aria-label={nom}>
      {valeurs.map((v) => (
        <button key={String(v)} type="button" role="radio" aria-checked={valeur === v} onClick={() => onChoix(v)} className={`btn btn--small ${valeur === v ? "btn--gold" : "btn--soft"}`}>{libelle(v)}</button>
      ))}
    </div>
  );
}
function Interrupteur({ oui, onChange, children }: { oui: boolean; onChange: (v: boolean) => void; children: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={oui} onChange={(e: { target: HTMLInputElement }) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export function RegEcole() {
  return (
    <Ecran titre="L'école" kicker="Code parent" retour={GRANDS} nomRetour="Réglages des grands" grands>
      <ReglagesEcole />
    </Ecran>
  );
}

function ReglagesEcole() {
  const [, forcer] = useState(0);
  useEffect(() => abonnerEcole(() => forcer((n) => n + 1)), []);
  const r = reglagesEcole();
  const [carnet, setCarnet] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  return (
    <>
      <Section title="L'école de Footdex" kicker="6e">
        <p className="note">Des exercices courts d'après les programmes officiels (maths, français, anglais). Ils s'adaptent au niveau de l'enfant et font revoir ce qu'il oublie. Tout reste sur la tablette.</p>
        <Interrupteur oui={r.actif} onChange={(v) => changerReglages({ actif: v })}>École allumée</Interrupteur>
      </Section>
      {r.actif ? (
        <>
          <ReglagesVerrou />
          <Section title="Classe et séance">
            <p className="note">Classe</p>
            <Choix valeurs={[1, 2, 3] as const} valeur={r.classe} nom="Classe" onChoix={(v) => changerReglages({ classe: v })} libelle={(v) => NOMS_CLASSE[v]} />
            <p className="note">Durée d'une séance</p>
            <Choix valeurs={[5, 10, 15] as const} valeur={r.duree} nom="Durée d'une séance" onChoix={(v) => changerReglages({ duree: v })} libelle={(v) => `${v} min`} />
            <p className="note">Matières</p>
            {MATIERES.map((m) => (
              <Interrupteur key={m.id} oui={r.matieres[m.id]} onChange={(v) => changerReglages({ matieres: { ...r.matieres, [m.id]: v } })}>{m.nom}</Interrupteur>
            ))}
          </Section>
          <Section title="Niveau actuel">
            <p className="note">Il change tout seul selon les réponses (environ 85 % de bonnes réponses visées). Vous pouvez l'ajuster.</p>
            {MATIERES.filter((m) => r.matieres[m.id]).map((m) => (
              <div key={m.id} className="chips">
                <span className="ec-or">{m.nom} : {nomNiveau(niveauMatiere(m.id))}</span>
                <button type="button" className="btn btn--soft btn--small" onClick={() => ajusterNiveau(m.id, -0.5)}>Trop dur</button>
                <button type="button" className="btn btn--soft btn--small" onClick={() => ajusterNiveau(m.id, 0.5)}>Trop facile</button>
              </div>
            ))}
          </Section>
          <ReglagesIA />
          <Section title="Carnet de progrès">
            <button type="button" className="btn btn--soft" onClick={() => setCarnet((c) => !c)}>{carnet ? "Fermer le carnet" : "Voir le carnet de progrès"}</button>
            {carnet ? <Carnet /> : null}
            {confirmer ? (
              <div className="chips">
                <span>Effacer tous les progrès de l'école ? Les réglages restent.</span>
                <button type="button" className="btn btn--soft btn--small" onClick={() => { remettreAZero(); setConfirmer(false); }}>Oui, effacer</button>
                <button type="button" className="btn btn--gold btn--small" onClick={() => setConfirmer(false)}>Non</button>
              </div>
            ) : (
              <button type="button" className="btn btn--ghost btn--small" onClick={() => setConfirmer(true)}>Remettre les progrès à zéro</button>
            )}
          </Section>
        </>
      ) : null}
    </>
  );
}

function ReglagesVerrou() {
  const [v, setV] = useState(reglageVerrou);
  const changer = (x: Partial<typeof v>) => {
    changerVerrou(x);
    setV(reglageVerrou());
  };
  return (
    <Section title="Entraînement avant de jouer">
      <p className="note">Chaque jour, Footdex s'ouvre après quelques minutes d'exercices (temps actif : seulement quand l'enfant répond). Il choisit par quoi commencer : séance du jour, tables, cours. Vous pouvez ouvrir sans exercice pour la journée avec votre code, depuis l'écran d'entraînement.</p>
      <Interrupteur oui={v.actif} onChange={(x) => changer({ actif: x })}>Exercices obligatoires chaque jour</Interrupteur>
      {v.actif ? <Choix valeurs={MINUTES_POSSIBLES} valeur={v.minutes as (typeof MINUTES_POSSIBLES)[number]} nom="Minutes d'exercice par jour" onChoix={(m) => changer({ minutes: m })} libelle={(m) => `${m} min`} /> : null}
    </Section>
  );
}

function ReglagesIA() {
  const [r, setR] = useState(reglageIA);
  const [cle, setCle] = useState(r.cle === CLE_INTEGREE ? "" : r.cle);
  const changer = (x: Partial<typeof r>) => {
    changerIA(x);
    setR(reglageIA());
  };
  return (
    <Section title="Explications avec Internet (cours en photo)">
      <p className="note">Sans Internet, le texte d'une photo de cours est lu sur la tablette et un petit quiz est fabriqué. Avec cette option, la photo du cours est envoyée à Google Gemini (intelligence artificielle, offre gratuite) pour une explication étape par étape, un quiz et des réponses aux questions de l'enfant. Rien d'autre n'est envoyé. Évitez les photos où figure le nom de l'enfant. Sur l'offre gratuite, Google peut utiliser les envois pour améliorer ses produits.</p>
      <Interrupteur oui={r.actif} onChange={(x) => changer({ actif: x })}>Permettre les explications avec Internet</Interrupteur>
      {r.actif && CLE_INTEGREE ? <p className="note">La clé est déjà dans l'application : rien d'autre à faire. Si un jour la clé n'est plus bonne, collez-en une nouvelle ci-dessous.</p> : null}
      {r.actif ? (
        <>
          <p className="note">{CLE_INTEGREE ? "Remplacer la clé (seulement si besoin)" : "Clé gratuite Google (créée sur aistudio.google.com/apikey avec un compte Google, sans carte bancaire)"}</p>
          <div className="ec-saisie">
            <input value={cle} onChange={(e: { target: HTMLInputElement }) => setCle(e.target.value)} placeholder="Coller la clé ici" aria-label="Clé Google Gemini" autoComplete="off" spellCheck={false} />
            <button type="button" className="btn btn--gold" onClick={() => changer({ cle: cle.trim() })}>Enregistrer</button>
          </div>
        </>
      ) : null}
    </Section>
  );
}

function Carnet() {
  const j = jourActuel();
  const jours = joursEcole().filter((x) => x.j > j - 7);
  const minutes = Math.round(jours.reduce((a, x) => a + x.s, 0) / 60);
  const ok = jours.reduce((a, x) => a + x.ok, 0);
  const ko = jours.reduce((a, x) => a + x.ko, 0);
  const seances = jours.filter((x) => x.seance).length;
  const bilan = bilanCompetences().map((b) => ({ ...b, taux: b.ok / (b.ok + b.ko) }));
  const forts = bilan.filter((b) => b.ok + b.ko >= 4 && b.taux >= 0.85).sort((a, b) => b.taux - a.taux).slice(0, 6);
  const aRevoir = bilan.filter((b) => b.ok + b.ko >= 3 && b.taux < 0.7).sort((a, b) => a.taux - b.taux).slice(0, 6);
  const erreurs = erreursEcole().slice(0, 12);
  const signales = questionsSignalees();
  return (
    <div className="ec-liste">
      <div className="ec-carte">
        <p className="ec-carte__titre">Les 7 derniers jours</p>
        <p>{seances} séance{seances > 1 ? "s" : ""} complète{seances > 1 ? "s" : ""} · {minutes} min · {ok} bonne{ok > 1 ? "s" : ""} réponse{ok > 1 ? "s" : ""} sur {ok + ko}{ok + ko ? ` (${Math.round((ok / (ok + ko)) * 100)} %)` : ""}</p>
        {MATIERES.map((m) => {
          const p = progresMatiere(m.id);
          return <p key={m.id} className="ec-petit">{m.nom} : {p.sues} bien su{p.sues > 1 ? "s" : ""} sur {p.total} (déjà vus : {p.vues})</p>;
        })}
      </div>
      {forts.length ? <div className="ec-carte"><p className="ec-carte__titre">Points forts</p>{forts.map((b) => <p key={b.c.id}>{b.c.nom} ({NOMS_CLASSE[b.c.n]}) : {Math.round(b.taux * 100)} %</p>)}</div> : null}
      {aRevoir.length ? <div className="ec-carte"><p className="ec-carte__titre">À revoir ensemble</p>{aRevoir.map((b) => <p key={b.c.id}>{b.c.nom} ({NOMS_CLASSE[b.c.n]}) : {Math.round(b.taux * 100)} %</p>)}</div> : null}
      {erreurs.length ? <div className="ec-carte"><p className="ec-carte__titre">Dernières erreurs</p>{erreurs.map((e, i) => <p key={i} className="ec-petit">{e.enonce} — réponse donnée : « {e.donne} », bonne réponse : « {e.solution} »</p>)}</div> : null}
      {signales.length ? (
        <div className="ec-carte">
          <p className="ec-carte__titre">Questions signalées par l'enfant</p>
          <p className="ec-petit">Avec le petit « ? ». À transmettre au concepteur pour correction (adresse d'envoi à compléter).</p>
          {signales.map((x) => <p key={x.cle} className="ec-petit">{x.enonce} — réponse attendue : « {x.solution} »</p>)}
          <button type="button" className="btn btn--ghost btn--small" onClick={effacerSignalementsEcole}>Effacer la liste</button>
        </div>
      ) : null}
      {!jours.length && !erreurs.length ? <p className="note">Rien encore : le carnet se remplit après la première séance.</p> : null}
    </div>
  );
}
