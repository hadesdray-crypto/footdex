// L'atelier des tables : les tables de multiplication par cœur, une table à la fois (repris de l'Encyclopédie de la vie).
// Méthode : astuce par table + dessin en points ; se tester plutôt que relire ; calculs nouveaux glissés entre
// des calculs sus (répétition incrémentale) ; une erreur = on montre, on dit, il retape, ça revient 3 questions plus tard.
// En 6e, « par cœur » = juste en moins de 3 secondes, deux jours différents. Pas de chronomètre affiché.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LuDelete } from "react-icons/lu";
import { say } from "../mascot/state";
import { useCompteurEcole, signalerActivite } from "../ecole/verrou";
import { RAPIDE_MS, abonnerTables, cleFait, etatTable, faitsDus, niveauFait, nombreParCoeur, nombreSus, noterFait, parCoeurIlYA, premierJour, tableAFeter, type Niveau } from "../ecole/tables-coeur";
import { APRES_ERREUR, RAPIDE, REUSSI_APRES_ERREUR, SERIE, encourager, phraseProgres } from "../ecole/encouragements";
import { pouvoirTable } from "../ecole/pouvoirs";
import { jourActuel } from "../ecole/moteur";
import { sonFaux, sonJuste, sonVictoire, taire } from "../ecole/voix";
import { EnTeteEcole, allerEcole, retourEcole, useEnExercice } from "./ecole";

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const NOMS_NIVEAU: Record<Niveau, string> = { nouveau: "À découvrir", "en-cours": "En apprentissage", su: "Su", coeur: "Par cœur" };
const retour = () => retourEcole();

// ---------------------------------------------------------------- les astuces (avec les vrais nombres)
const ORDRE_FACILE = [1, 10, 2, 5, 9, 4, 3, 6, 8, 7];
export function astuce(a: number, b: number): string {
  const t = ORDRE_FACILE.find((n) => n === a || n === b) ?? a;
  const x = t === a ? b : a;
  const p = a * b;
  switch (t) {
    case 1: return `${x} × 1 = ${x} : fois 1, le nombre ne change pas.`;
    case 10: return `${x} × 10 = ${p} : fois 10, on ajoute un zéro.`;
    case 2: return `2 × ${x}, c'est le double de ${x} : ${x} + ${x} = ${p}.`;
    case 5: return `5 × ${x}, c'est la moitié de 10 × ${x} : la moitié de ${10 * x}, c'est ${p}.`;
    case 9: return `9 × ${x}, c'est 10 × ${x} moins ${x} : ${10 * x} − ${x} = ${p}.`;
    case 4: return `4 × ${x}, c'est le double du double : ${x} + ${x} = ${2 * x}, puis ${2 * x} + ${2 * x} = ${p}.`;
    case 3: return `3 × ${x}, c'est le double plus une fois : ${2 * x} + ${x} = ${p}.`;
    case 6: return `6 × ${x}, c'est 5 × ${x} plus une fois : ${5 * x} + ${x} = ${p}.`;
    case 8: return `8 × ${x}, c'est le double de 4 × ${x} : ${4 * x} + ${4 * x} = ${p}.`;
    default: return a === 7 && b === 7 ? "7 × 7 = 49. Retiens la chanson : « 7 fois 7, 49 »." : `${a} × ${b} = ${p}.`;
  }
}
const STRATEGIE: Record<number, string> = {
  1: "Fois 1, le nombre ne change pas.",
  2: "Fois 2, c'est le double : 2 × 7 = 7 + 7 = 14.",
  3: "Fois 3, c'est le double plus une fois : 3 × 6 = 12 + 6 = 18.",
  4: "Fois 4, c'est le double du double : 4 × 7 → 14 → 28.",
  5: "Fois 5, c'est la moitié de fois 10 : 5 × 8 → la moitié de 80 = 40. Les résultats finissent par 0 ou 5.",
  6: "Fois 6, c'est fois 5 plus une fois : 6 × 7 = 35 + 7 = 42.",
  7: "La table de 7 a l'air difficile, mais quand tu connais les autres tables, tu connais déjà presque toute la table de 7 (7 × 2 = 2 × 7, 7 × 5 = 5 × 7…). Le seul vraiment nouveau : 7 × 7 = 49. Et 7 × 8 = 56 : « 5, 6, 7, 8 ».",
  8: "Fois 8, c'est le double de fois 4 : 8 × 6 → 4 × 6 = 24, et le double, 48.",
  9: "Fois 9, c'est fois 10 moins une fois : 9 × 7 = 70 − 7 = 63. Et les chiffres du résultat font 9 ensemble (6 + 3).",
  10: "Fois 10, on ajoute un zéro : 10 × 6 = 60.",
};


/** a rangées de b points : on voit ce que veut dire « a fois b ». */
function Points({ a, b }: { a: number; b: number }) {
  const r = 9;
  const w = b * r * 2.4;
  const h = a * r * 2.4;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="ec-points" role="img" aria-label={`${a} rangées de ${b} points`}>
      {Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) => <circle key={`${i}-${j}`} cx={j * r * 2.4 + r * 1.2} cy={i * r * 2.4 + r * 1.2} r={r} fill={i % 2 ? "#f6c453" : "#34d399"} />))}
    </svg>
  );
}

export function AtelierTables({ vue }: { vue: string }) {
  const [, forcer] = useState(0);
  useEffect(() => abonnerTables(() => forcer((n) => n + 1)), []);
  const [apprendre, setApprendre] = useState(false);
  const table = vue.startsWith("table-") ? Number(vue.slice(6)) : 0;
  if (vue === "revision") return <Entrainement key="rev" />;
  if (table >= 1 && table <= 10) return apprendre ? <Entrainement key={`t${table}`} table={table} /> : <DecouvrirTable table={table} onCommencer={() => setApprendre(true)} />;
  return <AccueilTables />;
}

function AccueilTables() {
  const coeur = nombreParCoeur();
  const sus = nombreSus();
  const debut = premierJour();
  const recul = debut === null ? 0 : Math.min(7, jourActuel() - debut);
  const dus = faitsDus().length;
  const [case_, setCase] = useState<[number, number] | null>(null);
  return (
    <div className="ec">
      <EnTeteEcole titre="L'atelier des tables" onQuitter={retour} />
      <section className="ec-carte">
        <p className="ec-carte__titre">{coeur} calcul{coeur > 1 ? "s" : ""} par cœur sur 100</p>
        <span className="ec-barre ec-barre--or"><span style={{ width: `${coeur}%` }} /></span>
        <p className="ec-petit">{sus} déjà sus (par cœur compris). 7 × 8 et 8 × 7, c'est le même calcul : il n'y en a que 55 différents à retenir.</p>
        {recul > 0 ? <p><b>{phraseProgres(parCoeurIlYA(recul), coeur, recul)}</b></p> : null}
      </section>
      <button type="button" className="ec-grand ec-grand--or" onClick={() => allerEcole("revision")}>
        <span className="ec-grand__titre">Révision du jour</span>
        <span className="ec-grand__sous">{dus ? `${dus} calcul${dus > 1 ? "s" : ""} à revoir aujourd'hui, pour qu'ils restent en mémoire.` : "Rien d'urgent : on entretient ce que tu sais déjà."}</span>
      </button>
      <p className="ec-sous-titre">Choisis une table</p>
      <ul className="ec-tables">
        {TABLES.map((t) => {
          const e = etatTable(t);
          return (
            <li key={t}>
              <button type="button" className={`ec-table ${e.coeur === 10 ? "ec-table--or" : ""}`} onClick={() => allerEcole(`table-${t}`)}>
                <span className="ec-table__nom">Table de {t}</span>
                <span className="ec-petit">{e.coeur === 10 ? "Par cœur" : e.su === 10 ? `Sue, ${e.coeur} sur 10 par cœur` : `${e.su} sur 10 sus`}</span>
                <span className="ec-barre ec-barre--or"><span style={{ width: `${(e.su + e.coeur) * 5}%` }} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="ec-sous-titre">Mon grand tableau</p>
      <p className="ec-petit ec-centre">Touche une case pour voir l'astuce.</p>
      <div className="ec-grille" role="grid" aria-label="Le grand tableau des multiplications">
        <span />
        {TABLES.map((b) => <span key={b} className="ec-grille__tete">{b}</span>)}
        {TABLES.map((a) => (
          <div key={a} className="ec-grille__ligne" role="row">
            <span className="ec-grille__tete">{a}</span>
            {TABLES.map((b) => {
              const n = niveauFait(a, b);
              return <button key={b} type="button" onClick={() => setCase([a, b])} aria-label={`${a} fois ${b} : ${NOMS_NIVEAU[n]}`} className={`ec-cellule ec-cellule--${n}`}>{n === "nouveau" ? "" : a * b}</button>;
            })}
          </div>
        ))}
      </div>
      <div className="chips ec-milieu">
        {(["en-cours", "su", "coeur"] as Niveau[]).map((n) => <span key={n} className={`ec-legende ec-cellule--${n}`}>{NOMS_NIVEAU[n]}</span>)}
      </div>
      {case_ ? <FicheCalcul a={case_[0]} b={case_[1]} onFermer={() => setCase(null)} /> : null}
      <button type="button" className="ec-ligne" onClick={() => allerEcole("defi")}>
        <span><b>Le défi des tables</b><span className="ec-petit">Le plus de calculs justes en 1 minute. Seulement si tu en as envie.</span></span>
      </button>
    </div>
  );
}

function FicheCalcul({ a, b, onFermer }: { a: number; b: number; onFermer: () => void }) {
  const t = astuce(a, b);
  useEffect(() => {
    say(`${a} fois ${b}, ${a * b}. ${t}`);
    return () => taire();
  }, [a, b]);
  return (
    <div className="majfull ec-porte" role="dialog" aria-modal="true" aria-label={`${a} fois ${b}`} onClick={onFermer}>
      <div className="majfull__box" onClick={(e: { stopPropagation(): void }) => e.stopPropagation()}>
        <p className="majfull__title">{a} × {b} = {a * b}</p>
        <p className="ec-petit">{NOMS_NIVEAU[niveauFait(a, b)]}</p>
        <Points a={a} b={b} />
        <p><b>{t}</b></p>
        <button type="button" className="btn btn--gold" onClick={onFermer}>Fermer</button>
      </div>
    </div>
  );
}

function DecouvrirTable({ table, onCommencer }: { table: number; onCommencer: () => void }) {
  const deja = TABLES.filter((b) => ["su", "coeur"].includes(niveauFait(table, b)));
  const reste = 10 - deja.length;
  const exemple = table === 1 ? 6 : table === 10 ? 4 : 3;
  useEffect(() => {
    say(`La table de ${table}. ${STRATEGIE[table]}`);
    return () => taire();
  }, [table]);
  return (
    <div className="ec">
      <EnTeteEcole titre={`La table de ${table}`} onQuitter={retour} />
      <section className="ec-carte ec-centre">
        <p className="ec-carte__titre">L'astuce</p>
        <p><b>{STRATEGIE[table]}</b></p>
        <Points a={table} b={exemple} />
        <p className="ec-petit">{table} rangée{table > 1 ? "s" : ""} de {exemple} points : {table} × {exemple} = {table * exemple}.</p>
      </section>
      <section className="ec-carte ec-centre">
        <p>{deja.length ? <>Tu connais déjà <b className="ec-or">{deja.length} calcul{deja.length > 1 ? "s" : ""} sur 10</b> de cette table. {reste ? `Il ne t'en reste que ${reste}.` : "Elle est sue : on la rend par cœur."}</> : "On y va calcul par calcul."}</p>
        <ul className="ec-mini">
          {TABLES.map((b) => <li key={b} className={`ec-cellule--${niveauFait(table, b)}`}>{table}×{b}</li>)}
        </ul>
      </section>
      <button type="button" className="btn btn--gold btn--big ec-plein" onClick={onCommencer}>S'entraîner</button>
    </div>
  );
}

type Calcul = { a: number; b: number; cible: boolean };
function melange<T>(l: T[]) {
  return [...l].sort(() => Math.random() - 0.5);
}

function Entrainement({ table }: { table?: number }) {
  useEnExercice();
  useCompteurEcole(true);
  // Les calculs à travailler (cibles) et ceux déjà sus, glissés entre deux (répétition incrémentale).
  const { cibles, connus } = useMemo(() => {
    const sus = TABLES.flatMap((a) => TABLES.filter((b) => b >= a).map((b) => [a, b] as [number, number])).filter(([a, b]) => ["su", "coeur"].includes(niveauFait(a, b)));
    if (table) {
      const nouveaux = TABLES.filter((b) => niveauFait(table, b) !== "coeur").map((b) => [table, b] as [number, number]);
      const liste = nouveaux.length ? nouveaux : TABLES.map((b) => [table, b] as [number, number]);
      return { cibles: melange(liste), connus: sus.filter(([a, b]) => a !== table && b !== table) };
    }
    const dus = faitsDus().slice(0, 15);
    return { cibles: dus.length ? dus : melange(sus).slice(0, 12), connus: sus };
  }, [table]);
  const restant = useRef(new Map(cibles.map(([a, b]) => [cleFait(a, b), 1]))); // réponses justes encore attendues
  const rates = useRef(new Set<string>());
  const retours = useRef<{ c: Calcul; dans: number }[]>([]);
  const alterne = useRef(false);
  const dernier = useRef("");
  const [calc, setCalc] = useState<Calcul | null>(() => tirer());
  const [saisie, setSaisie] = useState("");
  const [etat, setEtat] = useState<"question" | "juste" | "faux" | "recopie" | "fini">(calc ? "question" : "fini");
  const [bilan, setBilan] = useState({ ok: 0, ko: 0 });
  const serie = useRef(0);
  const debut = useRef(Date.now());
  const quitter = useCallback(() => retour(), []);

  function tirer(): Calcul | null {
    retours.current.forEach((r) => r.dans--);
    const pret = retours.current.find((r) => r.dans <= 0);
    if (pret) {
      retours.current = retours.current.filter((r) => r !== pret);
      return pret.c;
    }
    const aFaire = [...restant.current.entries()].filter(([, n]) => n > 0).map(([k]) => k);
    if (!aFaire.length && !retours.current.length) return null;
    alterne.current = !alterne.current;
    if (alterne.current && connus.length && aFaire.length) {
      const [a, b] = connus[Math.floor(Math.random() * connus.length)];
      return Math.random() < 0.5 ? { a, b, cible: false } : { a: b, b: a, cible: false };
    }
    if (!aFaire.length) return retours.current.length ? (retours.current.shift()!.c) : null;
    const choix = aFaire.length > 1 ? aFaire.filter((k) => k !== dernier.current) : aFaire;
    const [a, b] = choix[Math.floor(Math.random() * Math.min(3, choix.length))].split("x").map(Number);
    dernier.current = cleFait(a, b);
    return Math.random() < 0.5 ? { a, b, cible: true } : { a: b, b: a, cible: true };
  }

  useEffect(() => {
    debut.current = Date.now();
  }, [calc]);

  function suivant() {
    taire();
    setSaisie("");
    const c = tirer();
    if (!c) return finir();
    setCalc(c);
    setEtat("question");
  }

  function finir() {
    setEtat("fini");
    sonVictoire();
    const fetees = TABLES.filter((t) => tableAFeter(t));
    fetees.forEach((t) => pouvoirTable(t));
  }

  function valider() {
    if (!calc || !saisie) return;
    signalerActivite();
    const p = calc.a * calc.b;
    const ms = Date.now() - debut.current;
    if (etat === "recopie") {
      if (Number(saisie) === p) {
        sonJuste();
        suivant();
      } else setSaisie("");
      return;
    }
    const juste = Number(saisie) === p;
    noterFait(calc.a, calc.b, juste, ms);
    const k = cleFait(calc.a, calc.b);
    const cleCible = k;
    setBilan((x) => ({ ok: x.ok + (juste ? 1 : 0), ko: x.ko + (juste ? 0 : 1) }));
    if (juste) {
      sonJuste();
      serie.current++;
      if (restant.current.has(cleCible)) restant.current.set(cleCible, Math.max(0, (restant.current.get(cleCible) ?? 1) - 1));
      if (rates.current.has(k)) {
        rates.current.delete(k);
        encourager(REUSSI_APRES_ERREUR);
      } else if (serie.current % 5 === 0) encourager(SERIE);
      else if (ms <= RAPIDE_MS && Math.random() < 0.15) encourager(RAPIDE);
      setEtat("juste");
      window.setTimeout(suivant, 650);
    } else {
      sonFaux();
      serie.current = 0;
      rates.current.add(k);
      // Un calcul raté doit être réussi 2 fois avant la fin, et revient 3 questions plus tard.
      if (restant.current.has(cleCible)) restant.current.set(cleCible, 2);
      else restant.current.set(k, 1);
      retours.current.push({ c: { ...calc, cible: true }, dans: 3 });
      say(bilan.ko % 3 === 0 ? `${calc.a} fois ${calc.b}, ${p}. ${APRES_ERREUR[Math.floor(Math.random() * APRES_ERREUR.length)]}` : `${calc.a} fois ${calc.b}, ${p}.`);
      setEtat("faux");
    }
  }

  const tape = (c: string) => {
    signalerActivite();
    if (etat !== "question" && etat !== "recopie") return;
    setSaisie((s) => (c === "<" ? s.slice(0, -1) : (s + c).slice(0, 3)));
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) tape(e.key);
      else if (e.key === "Backspace") tape("<");
      else if (e.key === "Enter") valider();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });

  const titre = table ? `La table de ${table}` : "Révision du jour";
  if (etat === "fini" || !calc) {
    const coeur = nombreParCoeur();
    return (
      <div className="ec">
        <EnTeteEcole titre={titre} onQuitter={retour} />
        <section className="ec-carte ec-centre">
          <p className="ec-carte__titre">{bilan.ok + bilan.ko ? "Entraînement fini" : "Rien à revoir pour l'instant"}</p>
          {bilan.ok + bilan.ko ? <p><b>{bilan.ok} bonne{bilan.ok > 1 ? "s" : ""} réponse{bilan.ok > 1 ? "s" : ""} sur {bilan.ok + bilan.ko}.</b></p> : <p>Choisis une table : tes calculs sus viendront ici pour la révision.</p>}
          {table && etatTable(table).su === 10 && etatTable(table).coeur < 10 ? <p>Toute la table de {table} est apprise. Elle revient les prochains jours : quand tu la trouves vite deux jours différents, elle devient « par cœur ».</p> : null}
          <p className="ec-petit">Tu sais maintenant {coeur} calcul{coeur > 1 ? "s" : ""} par cœur. C'est ton entraînement qui les a rangés dans ta mémoire.</p>
        </section>
        <button type="button" className="btn btn--gold btn--big ec-plein" onClick={retour}>Retour à l'atelier</button>
      </div>
    );
  }

  const p = calc.a * calc.b;
  const restants = [...restant.current.values()].filter((n) => n > 0).length;
  return (
    <div className="ec ec--exercice">
      <EnTeteEcole titre={titre} onQuitter={quitter} />
      <p className="ec-petit ec-centre">{restants ? `Encore ${restants} calcul${restants > 1 ? "s" : ""} à travailler` : "Dernières vérifications"}</p>
      <p className={`ec-calcul ${etat === "juste" ? "ec-calcul--ok" : ""}`}>
        {calc.a} × {calc.b} = <span className={`ec-case ${etat === "faux" ? "ec-case--faux" : ""}`}>{etat === "juste" ? p : saisie || "?"}</span>
      </p>
      {etat === "faux" || etat === "recopie" ? (
        <section className="ec-carte ec-centre">
          <p className="ec-carte__titre">{calc.a} × {calc.b} = {p}</p>
          <Points a={Math.min(calc.a, calc.b)} b={Math.max(calc.a, calc.b)} />
          <p><b>{astuce(calc.a, calc.b)}</b></p>
          {etat === "faux" ? (
            <button type="button" className="btn btn--gold ec-plein" onClick={() => { setSaisie(""); setEtat("recopie"); }}>Je le retape pour le retenir</button>
          ) : (
            <p className="ec-or">Retape le résultat : {calc.a} × {calc.b} = …</p>
          )}
        </section>
      ) : null}
      {etat === "faux" ? null : <Pave onTouche={tape} onValider={valider} desactive={etat === "juste"} peutValider={!!saisie} />}
    </div>
  );
}

/** Le pavé de chiffres (plus rapide que le clavier de la tablette, et il ne cache rien). */
function Pave({ onTouche, onValider, desactive, peutValider }: { onTouche: (c: string) => void; onValider: () => void; desactive: boolean; peutValider: boolean }) {
  return (
    <div className="ec-pave">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((c) => (
        <button key={c} type="button" disabled={desactive} onClick={() => onTouche(c)}>{c}</button>
      ))}
      <button type="button" disabled={desactive} onClick={() => onTouche("<")} aria-label="Effacer" className="ec-pave__effacer"><LuDelete aria-hidden="true" /></button>
      <button type="button" disabled={desactive} onClick={() => onTouche("0")}>0</button>
      <button type="button" disabled={desactive || !peutValider} onClick={onValider} className="ec-pave__ok">OK</button>
    </div>
  );
}
