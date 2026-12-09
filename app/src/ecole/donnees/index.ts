// Toutes les compétences de l'école de Footdex (6e), enregistrées une fois.
import { enregistrerCompetences } from "../moteur";
import { COMP_MATHS } from "./maths";
import { COMP_FRANCAIS } from "./francais";
import { COMP_ANGLAIS } from "./anglais";

enregistrerCompetences([...COMP_MATHS, ...COMP_FRANCAIS, ...COMP_ANGLAIS]);
export {};
