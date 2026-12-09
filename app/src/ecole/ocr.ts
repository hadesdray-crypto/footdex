// Lire le texte d'une photo de cours, SUR l'appareil, sans Internet (Tesseract, licence Apache 2.0).
// Les fichiers sont dans public/ocr (environ 8 Mo) et ne se chargent que quand on en a besoin.
// Marche bien sur un cours imprimé ou une photocopie ; l'écriture à la main est souvent mal lue.
type Worker = { recognize: (img: Blob) => Promise<{ data: { text: string; confidence: number } }>; terminate: () => Promise<void> };
declare global {
  interface Window {
    Tesseract?: { createWorker: (lang: string, oem: number, options: Record<string, unknown>) => Promise<Worker> };
  }
}

const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
function simd() {
  try {
    return WebAssembly.validate(SIMD);
  } catch {
    return false;
  }
}
function script(src: string) {
  return new Promise<void>((ok, ko) => {
    if (window.Tesseract) return ok();
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => ko(new Error("ocr"));
    document.head.appendChild(s);
  });
}

export async function lireTextePhoto(image: Blob, progres?: (p: number) => void): Promise<{ texte: string; confiance: number }> {
  const base = new URL("ocr/", location.href).href;
  await script(base + "tesseract.min.js");
  const worker = await window.Tesseract!.createWorker("fra", 1, {
    workerPath: base + "worker.min.js",
    corePath: base + (simd() ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"),
    langPath: base.replace(/\/$/, ""),
    gzip: true,
    cacheMethod: "none",
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") progres?.(m.progress);
    },
  });
  try {
    const { data } = await worker.recognize(image);
    // Recoller les lignes coupées en phrases, garder les paragraphes.
    const texte = data.text
      .replace(/-\n(?=\p{Ll})/gu, "")
      .replace(/([^\n.!?:])\n(?!\n)/g, "$1 ")
      .replace(/[ \t]+/g, " ")
      .trim();
    return { texte, confiance: data.confidence };
  } finally {
    await worker.terminate();
  }
}
