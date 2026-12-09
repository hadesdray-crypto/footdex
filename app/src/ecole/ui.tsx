// La porte de l'école (l'entraînement du jour avant tout Footdex), la fenêtre « Nouveau pouvoir » et la liste des pouvoirs.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Fig } from "../mascot/Fig";
import { useMascot, say } from "../mascot/state";
import { SaisieCode } from "../maj/code";
import { go } from "../router";
import { taire, sonVictoire, voixPossible } from "./voix";
import { ouvrirSansExercice, quandOuvert, useVerrou } from "./verrou";
import { USAGES, abonnerPouvoirs, mesPouvoirs, montre, noterUsage, prochainAMontrer, type Pouvoir } from "./pouvoirs";

// Les pages qui restent ouvertes : l'école, les réglages des grands (code), les mises à jour et la réparation.
const LIBRES = new Set(["ecole", "parents", "reg-grands", "reg-ecran", "reg-jeu", "reg-atelier", "reg-dev", "reg-maj", "reg-reparer", "reg-ecole"]);

function phrase(minutes: number, faites: number) {
  if (faites <= 0) return `Avant le foot, on entraîne le cerveau : ${minutes} minutes. Un cerveau, c'est comme un muscle, plus on l'entraîne, plus il devient fort. Ensuite, tout Footdex est à toi.`;
  const reste = Math.max(1, Math.ceil(minutes - faites / 60));
  return `Tu as déjà travaillé ${Math.floor(faites / 60)} minute${faites >= 120 ? "s" : ""} aujourd'hui. Encore ${reste} minute${reste > 1 ? "s" : ""} et tout s'ouvre.`;
}

export function PorteEcole({ page }: { page: string }) {
  const v = useVerrou();
  const montrer = v.ferme && !LIBRES.has(page);
  const minutes = v.requises / 60;
  useEffect(
    () =>
      quandOuvert(() => {
        sonVictoire();
        say(`Tes ${minutes} minutes d'entraînement sont faites. Tu as travaillé, ton cerveau a progressé : tout Footdex est ouvert. Tu peux continuer si tu veux.`);
      }),
    [minutes],
  );
  useEffect(() => {
    if (!montrer || !voixPossible()) return;
    const t = window.setTimeout(() => say(phrase(minutes, v.faites)), 700);
    return () => {
      window.clearTimeout(t);
      taire();
    };
  }, [montrer]);
  if (!montrer) return null;
  return createPortal(<Porte minutes={minutes} faites={v.faites} />, document.body);
}

function Porte({ minutes, faites }: { minutes: number; faites: number }) {
  const m = useMascot();
  const [adulte, setAdulte] = useState(false);
  const [ok, setOk] = useState(false);
  const pc = Math.round((faites / (minutes * 60)) * 100);
  const texte = phrase(minutes, faites);
  return (
    <div className="majfull ec-porte" role="dialog" aria-modal="true" aria-label="L'entraînement du jour">
      <div className="majfull__box">
        <Fig look={m.s.look} size={110} crop="full" mouth="smile" cheer />
        <p className="majfull__title">L'entraînement du jour</p>
        <p>{texte}</p>
        <button type="button" className="btn btn--soft btn--small" onClick={() => say(texte)}>Écouter</button>
        <span className="ec-barre ec-barre--or" aria-label={`${pc} % de l'entraînement du jour`}><span style={{ width: `${pc}%` }} /></span>
        <p className="ec-petit">{Math.floor(faites / 60)} min sur {minutes}</p>
        <p className="ec-carte__titre">Par quoi tu commences ?</p>
        <div className="ec-porte__choix">
          <button type="button" className="btn btn--gold btn--big" onClick={() => go({ page: "ecole", vue: "seance" })}>La séance du jour</button>
          <button type="button" className="btn btn--pitch btn--big" onClick={() => go({ page: "ecole", vue: "tables" })}>Mes tables de multiplication</button>
          <button type="button" className="btn btn--soft btn--big" onClick={() => go({ page: "ecole", vue: "cours" })}>Mes cours en photo</button>
        </div>
        <p className="ec-petit">Le temps compte quand tu réponds aux questions.</p>
        {!adulte ? (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setAdulte(true)}>Pour un adulte</button>
        ) : !ok ? (
          <SaisieCode titre="Pour un adulte" onOk={() => setOk(true)} />
        ) : (
          <div className="ec-porte__choix">
            <button type="button" className="btn btn--gold" onClick={ouvrirSansExercice}>Ouvrir sans exercice aujourd'hui</button>
            <button type="button" className="btn btn--soft" onClick={() => go({ page: "reg-ecole" })}>Régler l'entraînement</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** « Nouveau pouvoir » : ce qu'il vient d'apprendre et ce qu'il peut en faire, puis à quoi ça va lui servir. */
export function NouveauPouvoir() {
  const [p, setP] = useState<Pouvoir | null>(prochainAMontrer);
  useEffect(() => abonnerPouvoirs(() => setP(prochainAMontrer())), []);
  useEffect(() => {
    if (!p) return;
    sonVictoire();
    const t = window.setTimeout(() => say(`Nouveau pouvoir. ${p.texte} Et toi, à quoi ça va te servir ?`), 500);
    return () => window.clearTimeout(t);
  }, [p?.id]);
  if (!p) return null;
  const choisir = (u: string) => {
    taire();
    noterUsage(p.id, u);
    montre();
  };
  return createPortal(
    <div className="majfull ec-porte" role="dialog" aria-modal="true" aria-label="Nouveau pouvoir">
      <div className="majfull__box ec-pouvoir">
        <p className="majfull__title">Nouveau pouvoir</p>
        <p className="ec-carte__titre">{p.titre}</p>
        <p>{p.texte}</p>
        <p className="ec-carte__titre">Et toi, à quoi ça va te servir ?</p>
        <div className="ec-porte__choix">
          {[...USAGES, "Je ne sais pas encore"].map((u) => (
            <button key={u} type="button" className="btn btn--soft" onClick={() => choisir(u)}>{u}</button>
          ))}
        </div>
        <p className="ec-petit">Il est rangé dans « Mes pouvoirs », à l'école.</p>
      </div>
    </div>,
    document.body,
  );
}

export function LivrePouvoirs() {
  const [liste, setListe] = useState(mesPouvoirs);
  useEffect(() => abonnerPouvoirs(() => setListe(mesPouvoirs())), []);
  if (!liste.length) return <p className="ec-carte">Encore vide. Chaque chose bien apprise (une table par cœur, une notion bien sue) ajoute un pouvoir, avec ce qu'il te permet de faire dans la vraie vie.</p>;
  return (
    <ul className="ec-liste">
      {liste.map((p) => (
        <li key={p.id} className="ec-carte">
          <p className="ec-carte__titre">{p.titre}</p>
          <p>{p.texte}</p>
          {p.usage && p.usage !== "Je ne sais pas encore" ? <p className="ec-petit">Ça va me servir : {p.usage.toLowerCase()}.</p> : null}
          <button type="button" className="btn btn--ghost btn--small" onClick={() => say(`${p.titre}. ${p.texte}`)}>Écouter</button>
        </li>
      ))}
    </ul>
  );
}
