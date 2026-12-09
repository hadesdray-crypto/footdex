// L'anglais de l'école de Footdex (6e) : vocabulaire, grammaire, écoute, lecture, traduction.
import { type Competence } from "../moteur";
import { COMP_VOCAB } from "./anglais-vocab";
import { COMP_NOMBRES } from "./anglais-nombres";
import { COMP_GRAMMAIRE } from "./anglais-gram";
import { COMP_GRAMMAIRE_3 } from "./anglais-gram3";
import { COMP_TEXTES } from "./anglais-textes";

export const COMP_ANGLAIS: Competence[] = [...COMP_VOCAB, ...COMP_NOMBRES, ...COMP_GRAMMAIRE, ...COMP_GRAMMAIRE_3, ...COMP_TEXTES];
