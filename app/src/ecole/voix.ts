// La voix de l'école : le personnage parle (sa voix, sa bulle), et une voix anglaise pour les exercices d'anglais.
import { say, stopTalking, voiceAvailable } from "../mascot/state";
import { appeler, moduleDisponible } from "../natif";

export const voixPossible = () => {
  try {
    return voiceAvailable();
  } catch {
    return true;
  }
};
export function dire(texte: string) {
  say(texte);
}
export function taire() {
  stopTalking();
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* rien */
  }
}
/** Lire en anglais : la voix anglaise de la tablette (sans Internet), sinon celle du navigateur. */
export async function direAnglais(texte: string) {
  if (moduleDisponible("TextToSpeech")) {
    try {
      await appeler("TextToSpeech", "stop");
      await appeler("TextToSpeech", "speak", { text: texte, lang: "en-GB", rate: 0.85, pitch: 1, volume: 1, category: "playback" });
    } catch {
      /* pas de voix anglaise installée */
    }
    return;
  }
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voix = window.speechSynthesis.getVoices();
  const anglaise = voix.find((v) => v.lang.toLowerCase().startsWith("en-gb")) ?? voix.find((v) => v.lang.toLowerCase().startsWith("en"));
  const p = new SpeechSynthesisUtterance(texte);
  p.lang = "en-GB";
  p.rate = 0.85;
  if (anglaise) p.voice = anglaise;
  window.speechSynthesis.resume();
  window.speechSynthesis.speak(p);
}

// Les sons de l'école, pris dans les bruitages de Footdex.
import { click, coins, crowd, fanfare } from "../sound";
export const sonJuste = () => coins(1);
export const sonFaux = () => click("back");
export const sonVictoire = () => {
  fanfare("eclat");
  crowd(0.8);
};

let vocaleAnglaise: Promise<boolean> | null = null;
/** Y a-t-il une voix anglaise sur l'appareil ? Sans elle, les exercices d'écoute montrent la phrase écrite. */
export function voixAnglaiseDispo(): Promise<boolean> {
  if (vocaleAnglaise) return vocaleAnglaise;
  vocaleAnglaise = (async () => {
    try {
      if (moduleDisponible("TextToSpeech")) {
        const r = await appeler<{ voices: { lang?: string; name?: string }[] }>("TextToSpeech", "getSupportedVoices");
        return (r?.voices ?? []).some((v) => /^en/i.test(v.lang ?? "") || /^en[-_]/i.test(v.name ?? ""));
      }
      if (!("speechSynthesis" in window)) return false;
      const lire = () => window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("en"));
      if (lire()) return true;
      await new Promise((ok) => window.setTimeout(ok, 800));
      return lire();
    } catch {
      return false;
    }
  })();
  return vocaleAnglaise;
}
