import { useState } from "react";
import { LuCalendarDays, LuFlag, LuStar, LuTrophy, LuZap } from "react-icons/lu";
import { type CdfMatch, type CoupeFrance, loadCoupeFrance } from "../data";
import { Chips, Loading, Section, useLoad } from "../ui/bits";
import { cx, shortDate } from "../util";

// ------------------------------------------------------------------ emblèmes dessinés (aucune image à télécharger)

/** Un dessin pour chaque rayon de coupe : la coupe, le ballon, l'étoile du Golden Boy… */
export function CoupeEmbleme({ id, className }: { id: string; className?: string }) {
  if (id === "goldenboy") {
    return (
      <svg viewBox="0 0 120 120" className={cx("embleme", className)} aria-hidden="true">
        <defs>
          <radialGradient id="gb-or" cx="40%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff6d3" />
            <stop offset="0.5" stopColor="#f6c453" />
            <stop offset="1" stopColor="#a8761c" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="rgba(246,196,83,0.12)" stroke="rgba(246,196,83,0.5)" strokeWidth="2" />
        <path d="M60 14 L71 44 L103 45 L78 64 L87 95 L60 77 L33 95 L42 64 L17 45 L49 44 Z" fill="url(#gb-or)" stroke="#1d1405" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="60" cy="58" r="11" fill="#fff" stroke="#1d1405" strokeWidth="2" />
        <path d="M60 50 l5 4 -2 6 h-6 l-2 -6 z" fill="#1d1405" />
        <text x="60" y="113" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffe49a" fontFamily="system-ui, sans-serif">
          - 21 ANS
        </text>
      </svg>
    );
  }
  if (id === "afrique") {
    return (
      <svg viewBox="0 0 120 120" className={cx("embleme", className)} aria-hidden="true">
        <defs>
          <radialGradient id="af-or" cx="38%" cy="30%" r="80%">
            <stop offset="0" stopColor="#fff6d3" />
            <stop offset="0.55" stopColor="#f6c453" />
            <stop offset="1" stopColor="#8a5c12" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="56" r="52" fill="none" stroke="#16a34a" strokeWidth="5" opacity="0.7" strokeDasharray="54 109" />
        <circle cx="60" cy="56" r="52" fill="none" stroke="#facc15" strokeWidth="5" opacity="0.7" strokeDasharray="54 109" strokeDashoffset="-109" />
        <circle cx="60" cy="56" r="52" fill="none" stroke="#dc2626" strokeWidth="5" opacity="0.7" strokeDasharray="54 109" strokeDashoffset="-54" />
        <circle cx="60" cy="52" r="34" fill="url(#af-or)" stroke="#1d1405" strokeWidth="2" />
        <path d="M52 30 C60 27 70 30 74 36 C78 40 82 42 80 48 C77 54 72 56 72 63 C72 70 66 76 62 78 C59 72 60 66 56 62 C52 58 46 58 44 52 C42 46 45 38 52 30 Z" fill="#1d1405" opacity="0.6" />
        <rect x="40" y="94" width="40" height="14" rx="4" fill="#3b2a0b" stroke="#f6c453" strokeWidth="2" />
        <text x="60" y="105" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffe49a" fontFamily="system-ui, sans-serif">
          CAF
        </text>
      </svg>
    );
  }
  if (id === "intercontinentale") {
    return (
      <svg viewBox="0 0 120 120" className={cx("embleme", className)} aria-hidden="true">
        <defs>
          <radialGradient id="ic-terre" cx="38%" cy="32%" r="80%">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="0.6" stopColor="#1d4ed8" />
            <stop offset="1" stopColor="#0b1f4d" />
          </radialGradient>
          <linearGradient id="ic-or" x1="0" x2="1">
            <stop offset="0" stopColor="#8a5c12" />
            <stop offset="0.45" stopColor="#ffe49a" />
            <stop offset="1" stopColor="#a8761c" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="50" r="40" fill="url(#ic-terre)" stroke="#0b1f4d" strokeWidth="2" />
        <ellipse cx="60" cy="50" rx="17" ry="40" fill="none" stroke="#bae6fd" strokeWidth="1.5" opacity="0.6" />
        <path d="M20 50 H100 M27 30 H93 M27 70 H93" stroke="#bae6fd" strokeWidth="1.5" opacity="0.6" />
        <path d="M44 28 C50 24 58 26 60 32 C62 38 54 40 50 44 C46 48 40 44 40 38 C40 34 41 31 44 28 Z M66 52 C72 50 80 54 80 60 C80 66 74 72 70 70 C66 68 64 60 66 52 Z" fill="#16a34a" opacity="0.75" />
        <path d="M46 70 H74 V80 C74 90 68 96 60 96 C52 96 46 90 46 80 Z" fill="url(#ic-or)" stroke="#1d1405" strokeWidth="2" />
        <path d="M46 74 H40 C40 82 44 86 48 87 M74 74 H80 C80 82 76 86 72 87" fill="none" stroke="#f6c453" strokeWidth="3" strokeLinecap="round" />
        <rect x="56" y="96" width="8" height="6" fill="#a8761c" stroke="#1d1405" strokeWidth="1.5" />
        <rect x="46" y="102" width="28" height="10" rx="3" fill="#3b2a0b" stroke="#f6c453" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "ballon") {
    return (
      <svg viewBox="0 0 120 120" className={cx("embleme", className)} aria-hidden="true">
        <defs>
          <radialGradient id="bo-or" cx="38%" cy="30%" r="80%">
            <stop offset="0" stopColor="#fff6d3" />
            <stop offset="0.55" stopColor="#f6c453" />
            <stop offset="1" stopColor="#8a5c12" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="54" r="40" fill="url(#bo-or)" stroke="#1d1405" strokeWidth="2" />
        <path d="M60 38 l15 11 -6 18 h-18 l-6 -18 z" fill="#1d1405" opacity="0.75" />
        <path d="M60 38 V20 M75 49 L94 43 M69 67 L80 84 M51 67 L40 84 M45 49 L26 43" stroke="#1d1405" strokeWidth="2" opacity="0.6" />
        <rect x="38" y="96" width="44" height="14" rx="4" fill="#3b2a0b" stroke="#f6c453" strokeWidth="2" />
      </svg>
    );
  }
  const france = id === "france";
  return (
    <svg viewBox="0 0 120 120" className={cx("embleme", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`cup-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8a5c12" />
          <stop offset="0.45" stopColor="#ffe49a" />
          <stop offset="1" stopColor="#a8761c" />
        </linearGradient>
      </defs>
      {france ? (
        <g opacity="0.9">
          <rect x="12" y="12" width="32" height="96" rx="10" fill="#1d4ed8" opacity="0.35" />
          <rect x="76" y="12" width="32" height="96" rx="10" fill="#dc2626" opacity="0.35" />
        </g>
      ) : null}
      <path d="M34 18 H86 V40 C86 62 74 74 60 74 C46 74 34 62 34 40 Z" fill={`url(#cup-${id})`} stroke="#1d1405" strokeWidth="2" />
      <path d="M34 26 H22 C22 44 30 52 38 54 M86 26 H98 C98 44 90 52 82 54" fill="none" stroke="#f6c453" strokeWidth="5" strokeLinecap="round" />
      <rect x="54" y="74" width="12" height="14" fill="#a8761c" stroke="#1d1405" strokeWidth="2" />
      <rect x="40" y="88" width="40" height="16" rx="3" fill="#3b2a0b" stroke="#f6c453" strokeWidth="2" />
      {france ? <path d="M52 34 h16 M52 42 h16" stroke="#1d1405" strokeWidth="3" opacity="0.35" /> : null}
    </svg>
  );
}

// ------------------------------------------------------------------ dossier Coupe de France

const RANG: Record<string, number> = { L1: 1, L2: 2, L3: 3, N1: 4, N2: 5, R1: 6, R2: 7, R3: 8, D1: 9, D2: 10 };

/** Un petit club qui sort un club plus haut placé. */
function exploit(m: CdfMatch): boolean {
  if (!m.qualifie) return false;
  const w = m.qualifie === "home" ? m.hn : m.an;
  const l = m.qualifie === "home" ? m.an : m.hn;
  if (!w || !l || !RANG[w] || !RANG[l]) return false;
  return RANG[w] - RANG[l] >= 2;
}
const avecPro = (m: CdfMatch) => m.hn === "L2" || m.an === "L2";

function Niveau({ n }: { n?: string }) {
  if (!n) return null;
  const famille = n.startsWith("L") ? "pro" : n.startsWith("N") ? "nat" : "reg";
  return <span className={cx("niv", `niv--${famille}`)}>{n}</span>;
}

function Equipe({ nom, niv, buts, gagne }: { nom: string; niv?: string; buts?: number; gagne: boolean }) {
  return (
    <div className={cx("cdf-match__eq", gagne && "cdf-match__eq--gagne")}>
      <Niveau n={niv} />
      <span className="cdf-match__nom">{nom}</span>
      <span className="cdf-match__buts">{buts ?? "–"}</span>
    </div>
  );
}

function Match({ m }: { m: CdfMatch }) {
  const boum = exploit(m);
  const tab = m.tab === true ? "Aux tirs au but" : m.tab ? `Tirs au but : ${m.tab}` : null;
  return (
    <li className={cx("cdf-match", boum && "cdf-match--exploit")}>
      <p className="cdf-match__date">
        {shortDate(m.date)}
        {boum ? (
          <span className="cdf-match__badge">
            <LuZap aria-hidden="true" /> Exploit
          </span>
        ) : null}
      </p>
      <Equipe nom={m.home} niv={m.hn} buts={m.hg} gagne={m.qualifie === "home"} />
      <Equipe nom={m.away} niv={m.an} buts={m.ag} gagne={m.qualifie === "away"} />
      {tab ? <p className="cdf-match__tab">{tab}</p> : null}
      {m.note ? <p className="cdf-match__note">{m.note}</p> : null}
    </li>
  );
}

type Filtre = "tous" | "l2" | "exploits";

export function CoupeFranceDossier() {
  const { data, error } = useLoad(loadCoupeFrance, []);
  const [tourId, setTourId] = useState<string>("");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  if (error) return null;
  if (data === null) return <Loading text="Ouverture du dossier Coupe de France…" />;
  return <Dossier cdf={data} tourId={tourId} setTourId={setTourId} filtre={filtre} setFiltre={setFiltre} />;
}

function Dossier({ cdf, tourId, setTourId, filtre, setFiltre }: { cdf: CoupeFrance; tourId: string; setTourId: (v: string) => void; filtre: Filtre; setFiltre: (v: Filtre) => void }) {
  const tour = cdf.tours.find((t) => t.id === tourId) ?? cdf.tours[0];
  const matchs = tour.matchs.filter((m) => (filtre === "l2" ? avecPro(m) : filtre === "exploits" ? exploit(m) : true));
  const nbExploits = tour.matchs.filter(exploit).length;
  return (
    <div className="cdf">
      <section className="cdf-hero">
        <div>
          <p className="eyebrow">
            {cdf.numero}e édition · tenant du titre : {cdf.tenant}
          </p>
          <h2 className="cdf-hero__titre">Coupe de France {cdf.edition}</h2>
          <p>{cdf.intro}</p>
        </div>
      </section>

      <ol className="cdf-chemin" aria-label="Le chemin jusqu'à la finale">
        {cdf.chemin.map((c) => (
          <li key={c.id} className={cx("cdf-chemin__etape", `cdf-chemin__etape--${c.etat}`)}>
            <span className="cdf-chemin__point" aria-hidden="true">
              {c.etat === "joue" ? <LuFlag /> : c.id === "f" ? <LuTrophy /> : c.etat === "prochain" ? <LuStar /> : null}
            </span>
            <span className="cdf-chemin__nom">{c.nom}</span>
            <span className="sr-only">{c.etat === "joue" ? " : joué" : c.etat === "prochain" ? " : c'est le prochain" : " : à venir"}</span>
          </li>
        ))}
      </ol>

      {cdf.prochain ? (
        <aside className="cdf-prochain">
          <LuCalendarDays aria-hidden="true" />
          <div>
            <p className="cdf-prochain__titre">{cdf.prochain.titre}</p>
            <p>{cdf.prochain.texte}</p>
            <p className="muted">Sources : {cdf.prochain.sources}</p>
          </div>
        </aside>
      ) : null}

      <Section title={`${tour.nom}, ${tour.dates}`} kicker={tour.tirage ? "Le tirage au sort" : "Les résultats"}>
        <Chips label="Choisir le tour" value={tour.id} options={cdf.tours.map((t) => [t.id, t.nom] as [string, string])} onChange={setTourId} />
        <ul className="cdf-faits">
          {tour.faits.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <Chips
          label="Trier les matchs"
          value={filtre}
          onChange={setFiltre}
          options={[
            ["tous", `Tous (${tour.matchs.length})`],
            ["l2", `Clubs de Ligue 2 (${tour.matchs.filter(avecPro).length})`],
            ["exploits", `Exploits (${nbExploits})`],
          ]}
        />
        {matchs.length === 0 ? <p className="empty">Aucun match ici.</p> : null}
        <ul className="cdf-matchs">
          {matchs.map((m) => (
            <Match key={`${m.date}-${m.home}-${m.away}`} m={m} />
          ))}
        </ul>
        <p className="muted">
          {tour.tirage
            ? "Les matchs ne sont pas encore joués : les scores arriveront après. Le premier club nommé joue chez lui."
            : "Le club écrit en gras est qualifié. « Exploit » : le gagnant joue au moins deux divisions plus bas que le perdant."}
        </p>
        <p className="muted">Sources : {tour.sources}</p>
        {tour.attente ? <p className="muted">En attente : {tour.attente}</p> : null}
      </Section>

      <Section title="Les niveaux des clubs" kicker="Pour lire les pastilles">
        <ul className="cdf-niveaux">
          {cdf.niveaux.map(([n, nom]) => (
            <li key={n}>
              <Niveau n={n} /> {nom}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
