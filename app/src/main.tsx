// La garde du démarrage passe AVANT tout le reste : elle vérifie les sauvegardes avant qu'on les lise.
import "./maj/secours";
import { useEffect } from "react";
import { Mission } from "./pages/mission";
import { Machine } from "./pages/machine";
import { Ecole } from "./pages/ecole";
import { NouveauPouvoir, PorteEcole } from "./ecole/ui";
import { rendreAnciennesCartes } from "./rendu";
import { Lecteur } from "./ui/lecteur";
import { SoinsHote } from "./mascot/Soins";
import { createRoot } from "react-dom/client";
import { type Album, loadAlbum } from "./data";
import { Binder } from "./pages/binder";
import { Coffre } from "./pages/coffre";
import { Collection } from "./pages/collection";
import { Jeux } from "./pages/jeux";
import { RegEcole } from "./pages/reg-ecole";
import { Reglages, RegAtelier, RegBruitages, RegCopains, RegDev, RegEcran, RegGrands, RegJeu, RegMaj, RegPersonnage, RegReparer, RegSauvegarde, RegSons, RegApparence, RegVoix } from "./pages/reglages";
import { Decouvrir } from "./pages/rubriques";
import { demarrerHorsLigne } from "./maj/hors-ligne";
import { demarrerMajApk } from "./maj/maj-apk";
import { garderEcranAllume } from "./maj/ecran-allume";
import { garderLegere } from "./perf";
import { demarrerOrientation } from "./orientation";
import { appliquerApparence } from "./apparence";
import { demarrerTempsEcran } from "./maj/temps-ecran";
import { garderLesLiensExternes } from "./maj/parents";
import { fermerCode } from "./maj/code";
import { quandAlbumOuvert } from "./maj/Reparer";
import { Carte } from "./pages/carte";
import { Defi, GrandDefi } from "./pages/defi";
import { Fiche } from "./pages/fiche";
import { Home } from "./pages/home";
import { Jeu } from "./pages/jeu";
import { MatchPage, Matchs } from "./pages/matchs";
import { ClubPage, Clubs, CoupePage, Coupes, Histoires, Lexique,  Saison, Sources, Videos } from "./pages/misc";
import { Packs } from "./pages/packs";
import { Players } from "./pages/players";
import { Scores } from "./pages/scores";
import { type Route, token, useRoute } from "./router";
import { collectPacks, connectRemote } from "./store";
import { Failure, useLoad } from "./ui/bits";
import { Shell } from "./ui/shell";
import { Quitter } from "./ui/quitter";
import { demarrerRetour } from "./retour";

function Page({ route, album }: { route: Route; album: Album }) {
  switch (route.page) {
    case "accueil": return <Home album={album} />;
    case "joueurs": return <Players album={album} />;
    case "fiche": return <Fiche album={album} id={route.id} />;
    case "jeu": return <Jeu album={album} id={route.id} />;
    case "paquets": return <Packs album={album} />;
    case "classeur": return <Binder album={album} />;
    case "matchs": return <Matchs album={album} />;
    case "match": return <MatchPage album={album} id={route.id} />;
    case "scores": return <Scores album={album} />;
    case "coupes": return <Coupes album={album} />;
    case "coupe": return <CoupePage album={album} id={route.id} />;
    case "clubs": return <Clubs album={album} />;
    case "club": return <ClubPage album={album} id={route.id} />;
    case "saison": return <Saison album={album} />;
    case "lexique": return <Lexique album={album} />;
    case "defi": return <Defi album={album} />;
    case "grand-defi": return <GrandDefi album={album} />;
    case "histoires": return <Histoires album={album} />;
    case "videos": return <Videos album={album} />;
    case "sources": return <Sources album={album} />;
    case "carte": return <Carte album={album} />;
    case "coffre": return <Coffre />;
    case "collection": return <Collection />;
    case "jeux": return <Jeux />;
    case "parents": return <RegGrands />;
    case "reglages": return <Reglages />;
    case "moi": return <Reglages />;
    case "personnage": return <RegPersonnage />;
    case "reg-personnage": return <RegPersonnage />;
    case "reg-voix": return <RegVoix />;
    case "reg-copains": return <RegCopains />;
    case "reg-bruitages": return <RegBruitages />;
    case "reg-sons": return <RegSons />;
    case "reg-apparence": return <RegApparence />;
    case "reg-maj": return <RegMaj />;
    case "reg-sauvegarde": return <RegSauvegarde />;
    case "reg-grands": return <RegGrands />;
    case "reg-ecran": return <RegEcran />;
    case "reg-jeu": return <RegJeu />;
    case "reg-atelier": return <RegAtelier />;
    case "reg-dev": return <RegDev />;
    case "reg-reparer": return <RegReparer />;
    case "reg-ecole": return <RegEcole />;
    case "mission": return <Mission />;
    case "machine": return <Machine album={album} />;
    case "plus": return <Decouvrir album={album} />;
    case "decouvrir": return <Decouvrir album={album} />;
    case "ecole": return <Ecole vue={route.vue} />;
  }
}

const TITLES: Record<string, string> = {
  mission: "Mission de Papa", machine: "La machine à secrets", ecole: "L'école",
  accueil: "Footdex", joueurs: "Joueurs", paquets: "Paquets", classeur: "Classeur", matchs: "Matchs", scores: "Scores", coupes: "Coupes",
  clubs: "Clubs", saison: "Saison 2026-2027", lexique: "Lexique", defi: "Défi du jour", "grand-defi": "Grand défi", histoires: "Histoires",
  videos: "Vidéos", sources: "Sources", carte: "La carte", coffre: "Le coffre", collection: "Ma collection", jeux: "Les jeux", parents: "Pour les grands", reglages: "Paramètres", plus: "Découvrir", decouvrir: "Découvrir", moi: "Paramètres", personnage: "Mon personnage", "reg-personnage": "Mon personnage", "reg-voix": "Sa voix", "reg-copains": "Ses copains", "reg-bruitages": "Ses bruitages", "reg-sons": "Les sons", "reg-maj": "Mises à jour", "reg-sauvegarde": "Sauvegarde", "reg-grands": "Pour les grands", "reg-ecran": "Temps d'écran", "reg-jeu": "Réglages du jeu", "reg-atelier": "Atelier", "reg-dev": "Essais", "reg-reparer": "Réparer l'appli", "reg-ecole": "L'école (réglages)",
};

/** Les écrans des grands : le code reste ouvert seulement tant qu'on y est. */
const PAGES_GRANDS = new Set(["parents", "reg-grands", "reg-ecran", "reg-jeu", "reg-atelier", "reg-dev", "reg-ecole"]);

function App() {
  const route = useRoute();
  const { data: album, error, retry } = useLoad(() => loadAlbum(), []);

  // L'album est ouvert : l'appli a bien démarré (sinon, la prochaine fois, on proposera de la réparer).
  useEffect(() => {
    if (album) {
      quandAlbumOuvert();
      void rendreAnciennesCartes(album);
    }
  }, [album]);

  // Le code des grands se referme dès qu'on quitte leurs écrans (le bouton retour ne les rouvre pas sans code).
  useEffect(() => {
    if (!PAGES_GRANDS.has(route.page)) fermerCode();
  }, [route.page]);

  useEffect(() => {
    const name = route.page === "fiche" ? album?.byId.get(route.id)?.display : TITLES[route.page];
    document.title = name && name !== "Footdex" ? `${name} · Footdex` : "Footdex";
  }, [route, album]);

  if (error) {
    return (
      <div className="boot">
        <p className="boot__word">FOOTDEX</p>
        <Failure text="L'album n'a pas pu s'ouvrir. Vérifie la connexion, puis réessaie." retry={retry} />
      </div>
    );
  }
  if (!album) {
    return (
      <div className="boot" role="status">
        <p className="boot__word">FOOTDEX</p>
        <p className="boot__sub">Ouverture de l'album…</p>
      </div>
    );
  }
  return (
    <Shell page={route.page} pageKey={token(route)} album={album}>
      <Page route={route} album={album} />
      <Lecteur />
      <SoinsHote />
      <PorteEcole page={route.page} />
      <NouveauPouvoir />
      <Quitter />
    </Shell>
  );
}

const root = document.getElementById("root");
// Dans l'application Android : on garde une marge sous les boutons, au-dessus de la barre de navigation.
if ((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()) document.documentElement.classList.add("native");

garderEcranAllume();
appliquerApparence();
garderLegere();
demarrerOrientation();
collectPacks();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") collectPacks(); });
if (root) createRoot(root).render(<App />);

// Saved progress also lives in claude.ai when the page is opened there, signed in.
setTimeout(() => void connectRemote(), 0);

// Offline copy and guided updates (site: service worker; Android app: in-app update), screen time, parents' corner.
void demarrerHorsLigne();
demarrerMajApk();
demarrerTempsEcran();
demarrerRetour();
garderLesLiensExternes();
