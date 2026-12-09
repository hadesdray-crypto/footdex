// Le code des grands : 6 chiffres, le même dans toutes les applis (voir code-grands.ts). C'est le SEUL moyen
// d'ouvrir les réglages avancés, le temps d'écran et les options Internet : pas de « code oublié », pas de calcul.
// L'enfant peut toujours changer son personnage, son costume et sa voix sans code.
import { type ReactNode, useEffect, useState } from "react";
import { LONGUEUR_CODE, bonCodeGrands } from "./code-grands";

let ouvertJusqua = 0; // once typed, the code stays open for 10 minutes
export const dejaOuvert = () => Date.now() < ouvertJusqua;
const abonnes = new Set<() => void>();
/** On quitte les écrans des grands : il faudra retaper le code pour y revenir. */
export function fermerCode() {
  if (!ouvertJusqua) return;
  ouvertJusqua = 0;
  abonnes.forEach((f) => f());
}
const ouvrir = () => {
  ouvertJusqua = Date.now() + 10 * 60 * 1000;
  abonnes.forEach((f) => f());
};
/** Vérifie le code des grands (et garde les écrans des grands ouverts 10 minutes si c'est le bon). */
export async function bonCode(c: string) {
  const ok = await bonCodeGrands(c);
  if (ok) ouvrir();
  return ok;
}

/** Shows `children` only after the parents' code. */
export function CodeParent({ children, titre = "Pour les grands" }: { children: ReactNode; titre?: string }) {
  const [ok, setOk] = useState(dejaOuvert());
  useEffect(() => {
    const f = () => setOk(dejaOuvert());
    abonnes.add(f);
    return () => void abonnes.delete(f);
  }, []);
  if (ok) return <>{children}</>;
  return <SaisieCode titre={titre} onOk={() => setOk(true)} />;
}

export function SaisieCode({ titre, onOk }: { titre: string; onOk: () => void }) {
  const [a, setA] = useState("");
  const [msg, setMsg] = useState("");
  const [attente, setAttente] = useState(false);
  async function valider() {
    if (a.length !== LONGUEUR_CODE || attente) return;
    setAttente(true);
    setMsg("");
    const ok = await bonCode(a);
    setAttente(false);
    setA("");
    if (ok) onOk();
    else setMsg("Ce n'est pas le bon code.");
  }
  return (
    <div className="pcode">
      <p className="pcode__title">{titre}</p>
      <p className="note">Code des grands (6 chiffres) :</p>
      <input className="pcode__in" inputMode="numeric" type="password" autoComplete="off" maxLength={LONGUEUR_CODE} value={a} placeholder="••••••" aria-label="Code des grands, 6 chiffres"
        onChange={(e: { target: { value: string } }) => { setA(e.target.value.replace(/\D/g, "").slice(0, LONGUEUR_CODE)); setMsg(""); }}
        onKeyDown={(e: { key: string }) => { if (e.key === "Enter") void valider(); }} />
      <button type="button" className="btn btn--gold" disabled={a.length !== LONGUEUR_CODE || attente} onClick={() => void valider()}>{attente ? "Vérification…" : "Ouvrir"}</button>
      {msg ? <p className="pcode__msg" role="alert">{msg}</p> : null}
    </div>
  );
}
