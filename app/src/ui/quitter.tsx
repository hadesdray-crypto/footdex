// La fenêtre « Quitter l'application ? » : elle s'ouvre à l'accueil quand on appuie sur la flèche retour.
import { createPortal } from "react-dom";
import { quitterAppli, resterDansAppli, useQuitterOuvert } from "../retour";

export function Quitter() {
  const ouvert = useQuitterOuvert();
  if (!ouvert) return null;
  return createPortal(
    <div className="quitter" role="dialog" aria-modal="true" aria-labelledby="quitter-titre">
      <button type="button" className="quitter__fond" aria-label="Rester" onClick={resterDansAppli} />
      <div className="quitter__boite">
        <h2 id="quitter-titre" className="quitter__titre">Quitter l'application ?</h2>
        <p className="quitter__texte">Tu veux fermer Footdex ?</p>
        <div className="quitter__boutons">
          <button type="button" className="btn btn--soft" onClick={resterDansAppli}>Rester</button>
          <button type="button" className="btn btn--gold" onClick={quitterAppli}>Quitter</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
