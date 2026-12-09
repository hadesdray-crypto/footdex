// Le code des grands : 6 chiffres, le même dans toutes les applis. C'est le SEUL moyen d'ouvrir les parties
// réservées aux adultes : pas de « code oublié », pas de question de secours, pas de calcul à résoudre.
// Le code n'est écrit nulle part en clair : on garde seulement son empreinte (PBKDF2-SHA256, 120 000 tours),
// longue à calculer pour décourager les essais au hasard.
const EMPREINTE = "fd5c9718650c26acb6d27da3c3c01f25e033955067a383660bb810cd233a76a0";
const SEL = "hadesdray-code-des-grands-v1";
const TOURS = 120000;
export const LONGUEUR_CODE = 6;

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const octets = (s: string) => new TextEncoder().encode(s);

// ---- secours sans WebCrypto (page ouverte en fichier) : SHA-256, HMAC et PBKDF2 écrits à la main
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function sha256(m: Uint8Array): Uint8Array {
  const l = m.length;
  const n = (((l + 9 + 63) >> 6) << 6);
  const p = new Uint8Array(n);
  p.set(m);
  p[l] = 0x80;
  const dv = new DataView(p.buffer);
  dv.setUint32(n - 4, l * 8);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const r = (x: number, k: number) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  h.forEach((x, i) => ov.setUint32(i * 4, x));
  return out;
}
function hmac(cle: Uint8Array, msg: Uint8Array) {
  const k = new Uint8Array(64);
  k.set(cle.length > 64 ? sha256(cle) : cle);
  const ip = new Uint8Array(64 + msg.length);
  const op = new Uint8Array(96);
  for (let i = 0; i < 64; i++) {
    ip[i] = k[i] ^ 0x36;
    op[i] = k[i] ^ 0x5c;
  }
  ip.set(msg, 64);
  op.set(sha256(ip), 64);
  return sha256(op);
}
function pbkdf2Main(code: string): string {
  const cle = octets(code);
  const s = octets(SEL);
  const s1 = new Uint8Array(s.length + 4);
  s1.set(s);
  s1[s.length + 3] = 1;
  let u = hmac(cle, s1);
  const t = u.slice();
  for (let i = 1; i < TOURS; i++) {
    u = hmac(cle, u);
    for (let j = 0; j < 32; j++) t[j] ^= u[j];
  }
  return hex(t);
}

async function empreinte(code: string): Promise<string> {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (subtle) {
      const base = await subtle.importKey("raw", octets(code), "PBKDF2", false, ["deriveBits"]);
      const bits = await subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: octets(SEL), iterations: TOURS }, base, 256);
      return hex(new Uint8Array(bits));
    }
  } catch {
    /* on passe au calcul à la main */
  }
  return pbkdf2Main(code);
}

/** Vrai seulement si c'est le bon code des grands (6 chiffres). */
export async function bonCodeGrands(saisi: string): Promise<boolean> {
  const c = saisi.replace(/\D/g, "");
  if (c.length !== LONGUEUR_CODE) return false;
  return (await empreinte(c)) === EMPREINTE;
}
