import { depthZ } from "./depth";
import { recaler, recalerX, recalerY, surEcranTourne } from "./recaler";
import { hasCast, sideArmCast, sideHead, sideShinCast, wounds } from "./wounds";
// The footballer and HIS ball: one being, two bodies, drawn and moved together every frame.
// - The ground is the line under his feet. The ball lives on that ground: it rolls, flies and bounces on it.
// - His legs have hips, knees and feet: running, dribbling, juggling, shooting and trapping are joint angles,
//   computed each frame, not stickers. When the ball goes up while juggling, it is because his foot hit it.
// - The ball stays at his feet. Anybody can take it from him (drag it, throw it): he runs to get it back.
// Only the Jongleur plays with a ball. The other characters never use this module.
import { BODIES, OUTFITS, SKINS, type Look } from "./look";
import { sideHeadSvg } from "./runner";
import { ballKick, ballBounce, ballTrap } from "../sound";

// ------------------------------------------------------------------ world
const G = 1700; // gravity for the ball, px/s²
const BALL_R = 10; // ball radius at scale 1 (a football is about knee high)
const FIG_W = 66;
const FIG_H = 86;
const U = FIG_H / 132; // svg units → px

type Ball = { x: number; y: number; z: number; vx: number; vy: number; vz: number; rot: number; held: boolean };
type Act =
  | { k: "idle" }
  | { k: "run"; to: () => { x: number; y: number }; dribble: () => boolean; limp: boolean; speed: number; stop: number; done: (ok: boolean) => void; until: number }
  | { k: "kick"; t: number; dir: number; power: number; hit: boolean; done: () => void }
  | { k: "juggle"; left: number; t: number; age: number; leg: 0 | 1; swinging: boolean; done: () => void }
  | { k: "tired"; t: number; until: number; done: () => void }
  | { k: "push"; t: number; until: number; done: () => void }
  | { k: "lace"; t: number; until: number; done: () => void }
  | { k: "cheer"; t: number; until: number; done: () => void }
  | { k: "fly"; z: number; vz: number; vx: number; vy: number; spin: number; ang: number; ground: number; t: number; done: () => void; hit?: (x: number, y: number, vx: number) => boolean; impact?: (x: number, y: number, vx: number, z: number, kind: "wall" | "object") => boolean };

type Pl = {
  look: Look;
  x: number; // feet, screen px
  y: number; // ground line, screen px
  dir: 1 | -1;
  vx: number;
  vy: number;
  phase: number;
  act: Act;
  el: HTMLElement | null;
  parts: Record<string, SVGGElement>;
  onTap: () => void;
  onMove: (x: number, y: number) => void;
};

let ball: Ball | null = null;
let ballEl: HTMLElement | null = null;
let spinEl: HTMLElement | null = null;
let pl: Pl | null = null;
let raf = 0;
let last = 0;
let park: { x: number; y: number } | null = null; // where the ball waits when he is in his corner
let onStolen: (() => void) | null = null;
// the screen turned: the Jongleur, his ball and its resting place move to the same place of the new screen
surEcranTourne((d) => {
  if (pl) {
    recaler(pl, d);
    if (pl.act.k === "fly") pl.act.ground = recalerY(pl.act.ground, d);
  }
  if (ball) { ball.x = recalerX(ball.x, d, 12); ball.y = recalerY(ball.y, d); }
  if (park) park = recaler({ ...park }, d);
  wake();
});

const scaleAt = (y: number) => Math.max(0.78, Math.min(1.2, 0.76 + 0.46 * (y / window.innerHeight)));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const top = () => 140;
const bottom = () => window.innerHeight - 80;

// ------------------------------------------------------------------ the ball (always exists for the Jongleur)
export const BALL_SVG =
  '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#10131c" stroke-width="5"/><path d="M50 31 l17 12 -6.5 20 h-21 l-6.5 -20Z" fill="#10131c"/><path d="M50 31 V5 M67 43 L91 35 M60.5 63 L76 86 M39.5 63 L24 86 M33 43 L9 35" stroke="#10131c" stroke-width="5"/><circle cx="36" cy="30" r="12" fill="#fff" opacity=".35"/></svg>';

export function ensureBall(x: number, y: number) {
  if (ballEl || typeof document === "undefined") return;
  ballEl = document.createElement("div");
  ballEl.className = "fball";
  ballEl.setAttribute("role", "button");
  ballEl.setAttribute("aria-label", "Le ballon du jongleur : tu peux le lui prendre et le lancer");
  spinEl = document.createElement("div");
  spinEl.className = "fball__spin";
  spinEl.innerHTML = BALL_SVG;
  const shadow = document.createElement("div");
  shadow.className = "fball__shadow";
  ballEl.appendChild(shadow);
  ballEl.appendChild(spinEl);
  document.body.appendChild(ballEl);
  ball = { x, y, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, held: false };
  park = { x, y };
  grabbable(ballEl);
  wake();
}

export function removeBall() {
  ballEl?.remove();
  ballEl = null;
  spinEl = null;
  ball = null;
  park = null;
}

/** He is in his corner: the ball rests at his feet (it follows him when you move him). */
export function parkBall(x: number, y: number) {
  park = { x, y };
  if (ball && !pl && !ball.held && Math.hypot(ball.vx, ball.vy, ball.vz) < 1) {
    ball.x = x;
    ball.y = y;
    ball.z = 0;
    drawBall();
  }
}

/** Called when somebody takes the ball while he is in his corner: he comes out to get it back. */
export function whenStolen(fn: (() => void) | null) {
  onStolen = fn;
}

function drawBall() {
  if (!ball || !ballEl || !spinEl) return;
  const s = scaleAt(ball.y);
  const r = BALL_R * s;
  ballEl.style.transform = `translate(${ball.x - r}px,${ball.y - ball.z - 2 * r}px)`;
  ballEl.style.width = ballEl.style.height = `${2 * r}px`;
  // in front of him when it is at his feet or in the air in front of him (he plays it with his near foot)
  const close = pl && Math.abs(ball.x - pl.x) < 60 * s && Math.abs(ball.y - pl.y) < 30 * s;
  // resting at his feet in his corner: above his button (z 55), so a finger can take it
  ballEl.style.zIndex = String(depthZ(pl && close ? Math.max(ball.y, pl.y) : ball.y) + (close || !pl ? 1 : 0));
  ballEl.style.setProperty("--sh", `${ball.z}px`);
  ballEl.style.setProperty("--shs", String(Math.max(0.35, 1 - ball.z / 160)));
  spinEl.style.transform = `rotate(${ball.rot}deg)`;
}

function stepBall(dt: number) {
  if (!ball || ball.held) return;
  const b = ball;
  // in the air
  if (b.z > 0 || b.vz > 0) {
    b.vz -= G * dt;
    b.z += b.vz * dt;
    b.vx *= Math.exp(-0.15 * dt);
    b.vy *= Math.exp(-0.15 * dt);
    if (b.z <= 0) {
      b.z = 0;
      if (b.vz < -110) {
        ballBounce(Math.min(1, -b.vz / 700));
        b.vz = -b.vz * 0.56;
        b.vx *= 0.86;
        b.vy *= 0.86;
      } else b.vz = 0;
    }
  } else {
    // rolling on the grass
    const f = Math.exp(-1.25 * dt);
    b.vx *= f;
    b.vy *= f;
    if (Math.hypot(b.vx, b.vy) < 4) {
      b.vx = 0;
      b.vy = 0;
    }
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const r = BALL_R * scaleAt(b.y);
  if (b.x < r) {
    b.x = r;
    b.vx = Math.abs(b.vx) * 0.6;
    ballBounce(0.3);
  } else if (b.x > window.innerWidth - r) {
    b.x = window.innerWidth - r;
    b.vx = -Math.abs(b.vx) * 0.6;
    ballBounce(0.3);
  }
  if (b.y < top()) {
    b.y = top();
    b.vy = Math.abs(b.vy) * 0.5;
  } else if (b.y > bottom()) {
    b.y = bottom();
    b.vy = -Math.abs(b.vy) * 0.5;
  }
  b.rot += ((b.vx * dt) / r) * 57.3;
  if (Math.hypot(b.vx, b.vy, b.vz) > 90) bump(b, r);
}

/** Somebody standing right there (a friend, a visitor), on the same line. */
function touching(x: number, y: number): HTMLElement | null {
  const t = performance.now();
  if (t - bodiesAt > 150) {
    bodiesAt = t;
    bodies = [...document.querySelectorAll<HTMLElement>(".buddy, .vis")].map((el) => ({ el, r: el.getBoundingClientRect() }));
  }
  for (const { el, r } of bodies) {
    if (isMate(el)) continue;
    if (x < r.left + 6 || x > r.right - 6 || Math.abs(y - r.bottom) > 26) continue;
    if (t - (lastHit.get(el) ?? 0) < 600) continue;
    lastHit.set(el, t);
    return el;
  }
  return null;
}

// The ball does not go through the others: it hits the friends on the screen and the visitors, and bounces off them.
let bodies: { el: HTMLElement; r: DOMRect }[] = [];
let bodiesAt = 0;
const lastHit = new WeakMap<HTMLElement, number>();
// friends who are playing with the ball: it does not hit them, they pass it to each other
let playmates: HTMLElement[] = [];
export function ballPlaymates(list: HTMLElement[]) {
  playmates = list;
}
const isMate = (el: HTMLElement) => playmates.some((f) => f === el || el.contains(f) || f.contains(el));
function bump(b: Ball, r: number) {
  const now = performance.now();
  if (now - bodiesAt > 150) {
    bodiesAt = now;
    bodies = [...document.querySelectorAll<HTMLElement>(".buddy, .vis")].map((el) => ({ el, r: el.getBoundingClientRect() }));
  }
  for (const { el, r: box } of bodies) {
    if (isMate(el)) continue;
    if (b.x < box.left + 8 - r || b.x > box.right - 8 + r) continue;
    if (Math.abs(b.y - box.bottom) > 30) continue; // not on the same line (he is in front of or behind the ball)
    if (b.z > box.height * 0.95) continue; // over his head
    if (now - (lastHit.get(el) ?? 0) < 450) continue;
    lastHit.set(el, now);
    const speed = Math.hypot(b.vx, b.vy, b.vz);
    const fromLeft = b.x < box.left + box.width / 2;
    // it bounces back, a little up
    b.vx = (fromLeft ? -1 : 1) * Math.max(80, Math.abs(b.vx) * 0.55);
    b.vy *= 0.5;
    b.vz = Math.max(b.vz * 0.4, 140);
    b.x = fromLeft ? Math.min(b.x, box.left + 6 - r) : Math.max(b.x, box.right - 6 + r);
    ballBounce(Math.min(1, speed / 700));
    window.dispatchEvent(new CustomEvent("footdex:ballhit", { detail: { el, h: b.z / Math.max(1, box.height), vx: b.vx, speed } }));
    break;
  }
}

function grabbable(el: HTMLElement) {
  let samples: { t: number; x: number; y: number }[] = [];
  let ground = 0;
  el.addEventListener("pointerdown", (e) => {
    if (!ball) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* fine without */
    }
    ball.held = true;
    ball.vx = ball.vy = ball.vz = 0;
    ground = pl ? pl.y : ball.y;
    samples = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
    el.classList.add("is-held");
    wake();
  });
  el.addEventListener("pointermove", (e) => {
    if (!ball || !ball.held) return;
    const r = BALL_R * scaleAt(ground);
    const fy = e.clientY + r;
    ball.x = clamp(e.clientX, r, window.innerWidth - r);
    // above the ground line: the ball is in the air above it; below: it is moved along the ground
    if (fy < ground) {
      ball.y = ground;
      ball.z = ground - fy;
    } else {
      ground = clamp(fy, top(), bottom());
      ball.y = ground;
      ball.z = 0;
    }
    const now = performance.now();
    samples.push({ t: now, x: e.clientX, y: e.clientY });
    samples = samples.filter((p) => now - p.t < 120);
    drawBall();
  });
  const release = () => {
    if (!ball || !ball.held) return;
    ball.held = false;
    el.classList.remove("is-held");
    const a = samples[0];
    const b = samples[samples.length - 1];
    const now = performance.now();
    if (a && b && now - b.t < 90 && b.t > a.t) {
      const span = (b.t - a.t) / 1000;
      ball.vx = clamp((b.x - a.x) / span, -2200, 2200);
      const up = -(b.y - a.y) / span;
      ball.vz = ball.z > 0 ? clamp(up, -1600, 1800) : Math.max(0, up * 0.3);
      ball.vy = ball.z > 0 ? 0 : clamp((b.y - a.y) / span, -900, 900);
    } else if (ball.z > 0) ball.vz = 0;
    else {
      // a tap on the ball resting on the ground: it pops up a little
      ball.vz = 420;
      ball.vx = (Math.random() - 0.5) * 120;
    }
    // never higher than the top of the screen
    const maxUp = Math.sqrt(2 * G * Math.max(40, ball.y - ball.z - 90));
    ball.vz = Math.min(ball.vz, maxUp);
    if (ball.vz > 0 || Math.abs(ball.vx) > 200) ballKick(0.4);
    wake();
    if (!pl) onStolen?.();
  };
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);
}

// ------------------------------------------------------------------ the footballer, joint by joint
// Units are those of the 100×132 drawing: hip at (50, 90), thigh 17, shin 17, foot on the ground at y 129.
const HIP = { x: 50, y: 90 };
const THIGH = 17;
const SHIN = 17;
const SHOULDER = { x: 50, y: 62 };

function buildSvg(look: Look): string {
  const w = wounds();
  const sk = SKINS[look.skin];
  const o = OUTFITS[look.outfit];
  const td = 10 + ((14 + (BODIES[look.body].sw - 84) * 0.17) - 14) * 0.5;
  const leg = (id: string, far: boolean) => `<g id="${id}H" class="${far ? "far" : ""}" transform="translate(${HIP.x} ${HIP.y})">
      <rect x="-6" y="-2" width="12" height="${THIGH + 3}" rx="5" fill="${sk}"/>
      <rect x="-7" y="-4" width="14" height="10" rx="5" fill="${o.shorts}" stroke="#00000025" stroke-width="1"/>
      <g id="${id}K" transform="translate(0 ${THIGH})">
        <rect x="-5.6" y="-1" width="11.2" height="${SHIN + 1}" rx="4.5" fill="${o.sock}"/>
        <rect x="-5.8" y="3" width="11.6" height="3.6" fill="${o.sock2}"/>
        ${(id === "lA" ? w.legA : w.legB) ? sideShinCast() : ""}<g id="${id}F" transform="translate(0 ${SHIN})"><path d="M-6 -3 H6 Q15 -3 16 2.6 Q16 6 12 6 H-5 Q-8 6 -8 2Z" fill="#10131c"/><path d="M-7 5.4 H15" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/></g>
      </g></g>`;
  const arm = (id: string, far: boolean) => `<g id="${id}S" class="${far ? "far" : ""}" transform="translate(${SHOULDER.x} ${SHOULDER.y})">
      <rect x="-4" y="0" width="8" height="14" rx="4" fill="${sk}"/>
      <rect x="-6.5" y="-5" width="13" height="12" rx="6" fill="${o.shirt}"/><rect x="-6.5" y="4" width="13" height="3" fill="${o.s2}"/>
      <g id="${id}E" transform="translate(0 13)"><rect x="-3.6" y="-1" width="7.2" height="13" rx="3.6" fill="${sk}"/><circle cx="0" cy="13" r="4.6" fill="${sk}"/>${id === "aA" && w.arm ? sideArmCast() : ""}${id === "aA" && look.acc.includes("cane") ? `<path d="M-4 11 Q-4 6 1 6 Q5 6 5 11 L7 42" fill="none" stroke="#5a3a1e" stroke-width="3.4" stroke-linecap="round"/>` : ""}</g></g>`;
  const torso = `<rect x="${50 - td}" y="56" width="${2 * td}" height="37" rx="11" fill="${o.shirt}"/>
    <rect x="${50 - td}" y="86" width="${2 * td}" height="6" fill="#00000024"/>
    ${o.num ? `<text x="${50 - td + 6}" y="80" font-family="Impact,sans-serif" font-size="12" fill="${o.s2}" opacity=".9">${o.num}</text>` : ""}
    ${look.acc.includes("armband") ? "" : ""}`;
  return `<svg viewBox="0 0 100 132" aria-hidden="true" overflow="visible">
    ${leg("lB", true)}${arm("aB", true)}
    <g id="up">${torso}<g id="hd">${sideHeadSvg(look)}${sideHead(w)}</g></g>
    ${leg("lA", false)}${arm("aA", false)}
  </svg>`;
}

type Pose = { lean: number; bob: number; hA: number; kA: number; fA: number; hB: number; kB: number; fB: number; sA: number; eA: number; sB: number; eB: number; rot: number; lift: number };
const STAND: Pose = { lean: 0, bob: 0, hA: -3, kA: 4, fA: 0, hB: 3, kB: 4, fB: 0, sA: 6, eA: -12, sB: -6, eB: -12, rot: 0, lift: 0 };

/** Running / walking: legs and arms swing in opposition, knees fold during the swing, the body bounces. */
function gait(p: number, run: number): Pose {
  // run: 0 = walk, 1 = full sprint
  const amp = lerp(24, 40, run);
  const leg = (ph: number) => {
    const hip = -amp * Math.sin(ph); // negative = forward
    const swing = Math.max(0, Math.cos(ph)); // moving forward
    const knee = lerp(10, 22, run) * Math.max(0, -Math.cos(ph)) * 0.6 + lerp(45, 100, run) * swing * swing + 4;
    const foot = -12 * swing + 6 * Math.max(0, Math.sin(ph));
    return [hip, knee, foot];
  };
  const [hA, kA, fA] = leg(p);
  const [hB, kB, fB] = leg(p + Math.PI);
  const arm = lerp(26, 52, run);
  return {
    lean: lerp(3, 12, run),
    bob: -lerp(1.2, 4.5, run) * Math.abs(Math.cos(p)),
    hA, kA, fA, hB, kB, fB,
    sA: arm * Math.sin(p), eA: -lerp(20, 85, run),
    sB: -arm * Math.sin(p), eB: -lerp(20, 85, run),
    rot: 0,
    lift: run > 0.5 ? lerp(0, 3, run) * Math.max(0, Math.cos(2 * p)) : 0,
  };
}

function mix(a: Pose, b: Pose, t: number): Pose {
  const o = { ...a };
  for (const k of Object.keys(a) as (keyof Pose)[]) o[k] = lerp(a[k], b[k], t);
  return o;
}

/** Where the tip of the near foot is, in screen px, for a pose (to meet the ball exactly). */
function footTip(p: Pose, leg: "A" | "B"): { dx: number; dz: number } {
  const h = ((leg === "A" ? p.hA : p.hB) * Math.PI) / 180;
  const k = ((leg === "A" ? p.kA : p.kB) * Math.PI) / 180;
  const kx = -THIGH * Math.sin(h);
  const ky = THIGH * Math.cos(h);
  const ax = kx - SHIN * Math.sin(h + k);
  const ay = ky + SHIN * Math.cos(h + k);
  // the tip of the boot: the shoe points forward from the ankle (14 units long), turned with shin and foot
  const f = h + k + ((leg === "A" ? p.fA : p.fB) * Math.PI) / 180;
  const tx = ax + 13 * Math.cos(f) - 1 * Math.sin(f);
  const ty = ay + 13 * Math.sin(f) + 1 * Math.cos(f);
  return { dx: tx * U, dz: (129 - (HIP.y + p.bob + ty)) * U };
}

function applyPose(p: Pose) {
  if (!pl?.el) return;
  const P = pl.parts;
  const set = (id: string, tr: string) => P[id]?.setAttribute("transform", tr);
  set("lAH", `translate(${HIP.x} ${HIP.y + p.bob}) rotate(${p.hA})`);
  set("lAK", `translate(0 ${THIGH}) rotate(${p.kA})`);
  set("lAF", `translate(0 ${SHIN}) rotate(${p.fA})`);
  set("lBH", `translate(${HIP.x} ${HIP.y + p.bob}) rotate(${p.hB})`);
  set("lBK", `translate(0 ${THIGH}) rotate(${p.kB})`);
  set("lBF", `translate(0 ${SHIN}) rotate(${p.fB})`);
  const up = `rotate(${p.lean} ${HIP.x} ${HIP.y + p.bob}) translate(0 ${p.bob})`;
  set("up", up);
  set("aAS", `${up} translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${p.sA})`);
  set("aAE", `translate(0 13) rotate(${p.eA})`);
  set("aBS", `${up} translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${p.sB})`);
  set("aBE", `translate(0 13) rotate(${p.eB})`);
}

function place(p: Pose) {
  if (!pl?.el) return;
  const s = scaleAt(pl.y);
  const rot = p.rot ? ` rotate(${p.rot * pl.dir}deg)` : "";
  pl.el.style.transform = `translate(${pl.x - FIG_W / 2}px,${pl.y - FIG_H - p.lift}px) scale(${s})${rot}`;
  pl.el.style.zIndex = String(depthZ(pl.y));
  // in the air he tumbles around his middle; on the ground he turns around his feet
  const flying = pl.act.k === "fly" && pl.act.ground === 0;
  pl.el.style.transformOrigin = flying ? "33px 48px" : "33px 86px";
  pl.el.firstElementChild?.setAttribute("style", `transform:scaleX(${pl.dir})`);
}

// ------------------------------------------------------------------ the loop

function wake() {
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

function frame(now: number) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (pl) stepPlayer(dt);
  stepBall(dt);
  drawBall();
  const moving = ball && (ball.held || ball.z > 0 || Math.hypot(ball.vx, ball.vy) > 0);
  if (pl || moving) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    // back in his corner and the ball stopped somewhere else: it rolls back to his feet by itself
    if (ball && park && Math.hypot(ball.x - park.x, ball.y - park.y) > 2) {
      ball.x = park.x;
      ball.y = park.y;
      drawBall();
    }
  }
}

let breath = 0;
function stepPlayer(dt: number) {
  const p0 = pl;
  if (!p0) return;
  const a = p0.act;
  breath += dt;
  let pose: Pose = { ...STAND, bob: Math.sin(breath * 2.2) * 0.6, sA: 6 + Math.sin(breath * 2.2) * 2 };

  if (a.k === "run") {
    const t = a.to();
    const dx = t.x - p0.x;
    const dy = t.y - p0.y;
    const d = Math.hypot(dx, dy);
    const s = scaleAt(p0.y);
    if (d <= a.stop || performance.now() > a.until) {
      p0.act = { k: "idle" };
      a.done(d <= a.stop);
    } else {
      const sp = a.speed * s;
      const step = Math.min(d, sp * dt);
      p0.vx = (dx / d) * sp;
      p0.vy = (dy / d) * sp;
      // going off the screen (sent off, a little accident…): no wall at the edges
      p0.x = a.limp || t.x < 0 || t.x > window.innerWidth ? p0.x + (dx / d) * step : clamp(p0.x + (dx / d) * step, 20, window.innerWidth - 20);
      p0.y = clamp(p0.y + (dy / d) * step, top(), bottom());
      if (Math.abs(dx) > 4) p0.dir = dx > 0 ? 1 : -1;
      const run = clamp((a.speed - 90) / 230, 0, 1);
      p0.phase += (step / (lerp(11, 20, run) * s)) * Math.PI * 0.5;
      pose = gait(p0.phase, run);
      // the old Papi with his cane: bent forward, small steps, the cane arm in front
      if (p0.look.acc.includes("cane")) pose = { ...pose, lean: pose.lean + 12, bob: pose.bob * 0.4, hA: pose.hA * 0.6, hB: pose.hB * 0.6, sA: -28 + 8 * Math.sin(p0.phase), eA: -20 };
      if (a.limp) {
        // a broken leg: that leg stays stiff (in its cast), he leans on the good one and hobbles
        const w = Math.sin(p0.phase);
        pose = { ...pose, hB: pose.hB * 0.4, kB: 2, fB: 0, lean: 8 + 6 * Math.max(0, w), bob: pose.bob + 3 * Math.max(0, -w), sB: -20, eB: -70 };
      }
      if (a.dribble() && ball && !ball.held) dribbleTouch(pose, sp, dx / d, dy / d);
      p0.onMove(p0.x, p0.y);
    }
  } else if (a.k === "kick") {
    a.t += dt;
    const t = a.t;
    // run-up stop, plant, wind up, strike, follow through
    const plant: Pose = { ...STAND, lean: 4, hB: -10, kB: 18, sA: -40, eA: -30, sB: 45, eB: -20 };
    const wind: Pose = { ...plant, hA: 38, kA: 95, fA: 20, lean: 6 };
    const strike: Pose = { ...plant, hA: -62, kA: 6, fA: -8, lean: -8, sA: 55, sB: -50 };
    const follow: Pose = { ...strike, hA: -78, kA: 18, lean: -10 };
    if (t < 0.18) pose = mix(STAND, plant, ease(t / 0.18));
    else if (t < 0.36) pose = mix(plant, wind, ease((t - 0.18) / 0.18));
    else if (t < 0.45) pose = mix(wind, strike, (t - 0.36) / 0.09);
    else if (t < 0.7) pose = mix(strike, follow, ease((t - 0.45) / 0.25));
    else pose = mix(follow, STAND, ease((t - 0.7) / 0.35));
    if (!a.hit && t >= 0.43) {
      a.hit = true;
      if (ball && !ball.held && Math.abs(ball.x - (p0.x + a.dir * 14 * scaleAt(p0.y))) < 26 && Math.abs(ball.y - p0.y) < 22 && ball.z < 14) {
        ball.vx = a.dir * (560 + 380 * a.power);
        ball.vy = (Math.random() - 0.5) * 140;
        ball.vz = 260 + 420 * a.power * Math.random();
        ballKick(0.6 + 0.4 * a.power);
      }
    }
    if (t >= 1.05) {
      p0.act = { k: "idle" };
      a.done();
    }
  } else if (a.k === "juggle") {
    pose = juggleStep(a, dt, pose);
  } else if (a.k === "tired") {
    a.t += dt;
    const br = Math.sin(a.t * 6) * 1.2;
    pose = { ...STAND, lean: 28, bob: 2 + br, hA: -14, kA: 26, hB: -4, kB: 22, sA: -30, eA: -10, sB: -34, eB: -6 };
    if (a.t > a.until) {
      p0.act = { k: "idle" };
      a.done();
    }
  } else if (a.k === "lace") {
    // crouched, a hand on his shoe, he ties his lace (the hand moves back and forth)
    a.t += dt;
    const tug = Math.sin(a.t * 9) * 8;
    pose = { ...STAND, lean: 38, bob: 12, hA: 70, kA: -105, hB: 20, kB: -60, sA: 40 + tug, eA: 30, sB: 10, eB: 20 };
    if (a.t > a.until) {
      p0.act = { k: "idle" };
      a.done();
    }
  } else if (a.k === "push") {
    a.t += dt;
    const c = (Math.sin(a.t * 4.2) + 1) / 2; // 0 down, 1 up
    pose = { ...STAND, lean: 0, hA: 0, kA: 0, hB: 0, kB: 0, fA: 60, fB: 60, sA: -90 + 10 * c, eA: -lerp(90, 5, c), sB: -90 + 10 * c, eB: -lerp(90, 5, c), rot: 82 - 12 * c, lift: lerp(2, 9, c) };
    if (a.t > a.until) {
      p0.act = { k: "idle" };
      a.done();
    }
  } else if (a.k === "fly") {
    // Thrown! He flies, tumbles, falls on the ground line, lies there a moment, then gets up.
    a.t += dt;
    const s = scaleAt(p0.y);
    if (a.ground === 0) {
      a.vz -= G * 0.9 * dt;
      a.z += a.vz * dt;
      p0.x = clamp(p0.x + a.vx * dt, 20, window.innerWidth - 20);
      p0.y = clamp(p0.y + a.vy * dt, top(), bottom());
      if (p0.x <= 20 || p0.x >= window.innerWidth - 20) {
        // the wall: at the very moment of the shock (the Zombie falls to pieces right there, not later)
        if (a.impact && Math.abs(a.vx) > 380 && a.impact(p0.x, p0.y, a.vx, a.z, "wall")) {
          p0.act = { k: "idle" };
          a.done();
          return;
        }
        a.vx = -a.vx * 0.5;
      }
      a.ang += a.spin * dt;
      // he flies into a friend (or a visitor): that one is knocked over, and he bounces back
      if (Math.abs(a.vx) > 150 && a.z < 60) {
        const hitEl = touching(p0.x, p0.y);
        if (hitEl) {
          window.dispatchEvent(new CustomEvent("footdex:knock", { detail: { el: hitEl, vx: a.vx } }));
          if (a.impact && Math.abs(a.vx) > 380 && a.impact(p0.x, p0.y, a.vx, a.z, "object")) {
            p0.act = { k: "idle" };
            a.done();
            return;
          }
          a.vx = -a.vx * 0.35;
          a.spin = -a.spin * 0.5;
          ballBounce(0.8);
        }
      }
      if (a.z <= 0) {
        a.z = 0;
        ballBounce(0.9);
        // the very moment of the shock (the Zombie falls to pieces right then)
        const hit = a.hit;
        a.hit = undefined;
        if (hit && hit(p0.x, p0.y, a.vx)) {
          p0.act = { k: "idle" };
          a.done();
          return;
        }
        if (a.vz < -420) {
          a.vz = -a.vz * 0.28;
          a.vx *= 0.5;
          a.vy *= 0.5;
          a.spin *= 0.4;
        } else {
          a.ground = a.t;
          a.ang = 90 * Math.sign(a.vx || 1);
        }
      }
      const flail = Math.sin(a.t * 22);
      pose = { ...STAND, rot: a.ang, lift: a.z, hA: -30 + 25 * flail, kA: 40, hB: 20 - 25 * flail, kB: 30, sA: -150 + 30 * flail, eA: -20, sB: -120 - 30 * flail, eB: -30 };
    } else {
      const lie = a.t - a.ground;
      const lying: Pose = { ...STAND, rot: a.ang, lift: -2 * s, hA: -10, kA: 20, hB: 10, kB: 10, sA: -170, eA: 0, sB: -10, eB: -20 };
      if (lie < 1.3) pose = { ...lying, sA: -170 + 10 * Math.sin(lie * 9) };
      else if (lie < 2.1) pose = mix(lying, { ...STAND, lean: 22, hA: -40, kA: 70, sA: -40, eA: -60 }, ease((lie - 1.3) / 0.8));
      else if (lie < 2.6) pose = mix({ ...STAND, lean: 22, hA: -40, kA: 70, sA: -40, eA: -60 }, STAND, ease((lie - 2.1) / 0.5));
      else {
        p0.act = { k: "idle" };
        a.done();
      }
    }
  } else if (a.k === "cheer") {
    a.t += dt;
    const j = Math.abs(Math.sin(a.t * 7));
    pose = { ...STAND, lift: j * 9, sA: -165, eA: -10, sB: -160, eB: -10, hA: -8, kA: 20 * j, hB: 6, kB: 24 * j };
    if (a.t > a.until) {
      p0.act = { k: "idle" };
      a.done();
    }
  } else if (ball && !ball.held && ball.z === 0 && Math.hypot(ball.vx, ball.vy) < 5) {
    // idle with the ball: the sole rests on it from time to time
    const near = Math.abs(ball.x - (p0.x + p0.dir * 16 * scaleAt(p0.y))) < 10 && Math.abs(ball.y - p0.y) < 8;
    if (near) {
      const w = (Math.sin(breath * 1.3) + 1) / 2;
      pose = mix(pose, { ...pose, hA: -26, kA: 30, fA: -6 }, w * 0.8);
      ball.rot += Math.cos(breath * 1.3) * 0.6;
    }
  }
  applyPose(pose);
  place(pose);
}

/** While running with the ball: it stays glued to his feet, rolling a little ahead at each touch and coming back. */
let lastTouch = 0;
function dribbleTouch(pose: Pose, speed: number, ux: number, uy: number) {
  if (!ball || !pl || ball.held) return;
  const s = scaleAt(pl.y);
  const d = Math.hypot(ball.x - pl.x, ball.y - pl.y);
  if (d > 30 * s || ball.z > 6) return; // not at his feet: he has to get it first
  // the touch: once per stride, the front foot pushes the ball forward; then he catches up with it
  const stride = (Math.sin(pl.phase) + 1) / 2;
  const reach = (13 + 9 * stride) * s;
  const tx = pl.x + ux * reach;
  const ty = pl.y + uy * reach * 0.5;
  ball.vx = (tx - ball.x) * 14 + ux * speed * 0.2;
  ball.vy = (ty - ball.y) * 14 + uy * speed * 0.2;
  ball.z = 0;
  ball.vz = 0;
  const now = performance.now();
  if (stride > 0.97 && now - lastTouch > 260) {
    lastTouch = now;
    ballTrap(0.18);
  }
  void pose;
}

/** Juggling: the ball only goes up when his foot meets it. The body stays where it is, the legs work. */
function juggleStep(a: Extract<Act, { k: "juggle" }>, dt: number, idle: Pose): Pose {
  const p0 = pl!;
  const s = scaleAt(p0.y);
  const ready: Pose = { ...STAND, lean: 6, hA: -6, kA: 14, hB: 4, kB: 12, sA: -28, eA: -40, sB: 30, eB: -40 };
  const up: Pose = { ...ready, hA: -74, kA: 58, fA: -10 };
  const upB: Pose = { ...ready, hB: -74, kB: 58, fB: -10 };
  const target = a.leg === 0 ? up : upB;
  let pose = mix(idle, ready, 0.9);
  a.age += dt;
  if (!ball || ball.held) {
    a.left = 0;
  } else {
    const contact = footTip(target, a.leg === 0 ? "A" : "B");
    const footX = p0.x + p0.dir * contact.dx * s;
    // the ball sits right on the tip of the boot when it is hit (its bottom touches the toe)
    const contactZ = contact.dz * s;
    if (!a.swinging && ball.vz < 0) {
      // time until the ball comes down to the foot
      const tFall = (ball.z - contactZ) / Math.max(1, -ball.vz);
      if (tFall < 0.16) {
        a.swinging = true;
        a.t = 0;
      }
    }
    if (a.swinging) {
      a.t += dt;
      const t = a.t;
      pose = t < 0.14 ? mix(ready, target, ease(t / 0.14)) : mix(target, ready, ease((t - 0.14) / 0.22));
      if (t >= 0.08 && t < 0.26 && ball.vz < 0 && ball.z <= contactZ + 10 && ball.z > 0 && Math.abs(ball.x - footX) < 20 * s) {
        a.left -= 1;
        const h = a.left > 0 ? (26 + Math.random() * 22) * s : 12 * s;
        // the ball is on the tip of the boot at the moment of the touch, then goes straight up (a little drift)
        ball.z = contactZ;
        ball.x = lerp(ball.x, footX, 0.75);
        ball.vz = Math.sqrt(2 * G * h);
        ball.vx = (footX - ball.x) / Math.max(0.2, (2 * ball.vz) / G) + (Math.random() - 0.5) * 14 * s;
        ball.vy = (p0.y - ball.y) * 2;
        ballKick(0.32);
        a.leg = a.left % 3 === 0 ? a.leg : ((1 - a.leg) as 0 | 1);
      }
      if (t > 0.36) a.swinging = false;
    }
  }
  // the ball fell on the grass (a miss, or the last soft touch): juggling is over
  if (ball && ball.z === 0 && ball.vz === 0 && !a.swinging && a.age > 0.4) a.left = 0;
  if (a.left <= 0 && ball && ball.z === 0 && !a.swinging) {
    p0.act = { k: "idle" };
    a.done();
  }
  return pose;
}

// ------------------------------------------------------------------ what scripts can ask him

export type Footballer = {
  readonly x: number;
  readonly y: number;
  dead: boolean;
  run: (to: { x: number; y: number } | (() => { x: number; y: number }), opts?: { speed?: number; dribble?: boolean | (() => boolean); stop?: number; timeout?: number; limp?: boolean }) => Promise<boolean>;
  kick: (dir: 1 | -1, power?: number) => Promise<void>;
  juggle: (touches: number) => Promise<void>;
  tired: (ms: number) => Promise<void>;
  lace: (ms: number) => Promise<void>;
  pushups: (ms: number) => Promise<void>;
  cheer: (ms: number) => Promise<void>;
  /** Thrown by a finger: he flies (vx, vz in px/s), lands, lies down a moment, gets up. */
  fling: (vx: number, vz: number, vy?: number, onHit?: (x: number, y: number, vx: number) => boolean, onImpact?: (x: number, y: number, vx: number, z: number, kind: "wall" | "object") => boolean) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  destroy: () => void;
};

export function ballInfo() {
  return ball ? { x: ball.x, y: ball.y, z: ball.z, moving: ball.held || ball.z > 0 || Math.hypot(ball.vx, ball.vy) > 8, held: ball.held } : null;
}

export function spawnFootballer(look: Look, x: number, y: number, hooks: { onTap: () => void; onMove: (x: number, y: number) => void; onGrab?: (e: PointerEvent) => void }): Footballer {
  pl?.el?.remove();
  const el = document.createElement("div");
  el.className = "fbp";
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", "Ton personnage : touche-le pour ouvrir son menu");
  el.innerHTML = `<div class="fbp__fx">${buildSvg(look)}</div>`;
  document.body.appendChild(el);
  const parts: Record<string, SVGGElement> = {};
  el.querySelectorAll("g[id]").forEach((g) => (parts[g.id] = g as SVGGElement));
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    hooks.onTap();
  });
  // while he plays, the finger can still grab him (to move him, or to throw him)
  if (hooks.onGrab) {
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      hooks.onGrab?.(e);
    });
  }
  pl = { look, x, y, dir: 1, vx: 0, vy: 0, phase: 0, act: { k: "idle" }, el, parts, onTap: hooks.onTap, onMove: hooks.onMove };
  wake();

  const cancelAct = () => {
    const a = pl?.act;
    if (!a || a.k === "idle") return;
    if (pl) pl.act = { k: "idle" };
    if (a.k === "run") a.done(false);
    else a.done();
  };

  const me: Footballer = {
    get x() {
      return pl?.x ?? x;
    },
    get y() {
      return pl?.y ?? y;
    },
    dead: false,
    run: (to, o = {}) =>
      new Promise<boolean>((done) => {
        if (me.dead || !pl) return done(false);
        cancelAct();
        pl.act = { k: "run", to: typeof to === "function" ? to : () => to, dribble: typeof o.dribble === "function" ? o.dribble : () => !!o.dribble, limp: !!o.limp || hasCast(), speed: hasCast() ? Math.min(110, o.speed ?? 300) : o.speed ?? 300, stop: o.stop ?? 6, done, until: performance.now() + (o.timeout ?? 9000) };
      }),
    kick: (dir, power = 1) =>
      new Promise<void>((done) => {
        if (me.dead || !pl) return done();
        cancelAct();
        pl.dir = dir;
        pl.act = { k: "kick", t: 0, dir, power, hit: false, done };
      }),
    juggle: (touches) =>
      new Promise<void>((done) => {
        if (me.dead || !pl || !ball) return done();
        cancelAct();
        // the first touch: he flicks the ball up from the ground with his toes
        ball.vz = Math.sqrt(2 * G * 34 * scaleAt(pl.y));
        ball.vx = (pl.x + pl.dir * 10 - ball.x) * 2;
        ballKick(0.3);
        pl.act = { k: "juggle", left: touches, t: 0, age: 0, leg: 0, swinging: false, done };
      }),
    lace: (ms) => new Promise<void>((done) => (pl ? (cancelAct(), (pl.act = { k: "lace", t: 0, until: ms / 1000, done })) : done())),
    tired: (ms) => new Promise<void>((done) => (pl ? (cancelAct(), (pl.act = { k: "tired", t: 0, until: ms / 1000, done })) : done())),
    pushups: (ms) =>
      new Promise<void>((done) => {
        if (!pl) return done();
        cancelAct();
        // he puts the ball down beside him, out of the way of his feet
        if (ball && !ball.held) {
          const s = scaleAt(pl.y);
          ball.x = clamp(pl.x - pl.dir * 22 * s, 20, window.innerWidth - 20);
          ball.y = pl.y + 6 * s;
          ball.vx = ball.vy = ball.vz = 0;
          ball.z = 0;
        }
        pl.act = { k: "push", t: 0, until: ms / 1000, done };
      }),
    fling: (vx, vz, vy = 0, onHit, onImpact) =>
      new Promise<void>((done) => {
        if (!pl) return done();
        cancelAct();
        if (Math.abs(vx) > 20) pl.dir = vx > 0 ? 1 : -1;
        pl.act = { k: "fly", z: 0, vz: Math.max(250, vz), vx, vy, spin: (vx >= 0 ? 1 : -1) * (300 + Math.abs(vx) * 0.5), ang: 0, ground: 0, t: 0, done, hit: onHit, impact: onImpact };
      }),
    cheer: (ms) => new Promise<void>((done) => (pl ? (cancelAct(), (pl.act = { k: "cheer", t: 0, until: ms / 1000, done })) : done())),
    wait: (ms) => new Promise<void>((r) => window.setTimeout(r, ms)),
    destroy: () => {
      me.dead = true;
      cancelAct();
      el.remove();
      if (pl?.el === el) pl = null;
    },
  };
  return me;
}

/** A friend (not the Jongleur) kicks the loose ball toward a point: it flies a little and rolls. */
export function kickBallTo(tx: number, ty: number, power = 1): boolean {
  if (!ball || ball.held) return false;
  const dx = tx - ball.x;
  const dy = ty - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const sp = Math.min(760, 220 + d * 1.5) * power;
  ball.vx = (dx / d) * sp;
  ball.vy = (dy / d) * sp;
  ball.vz = 130 + Math.random() * 110;
  ballKick(0.45);
  wake();
  return true;
}
/** Puts the loose ball (the same one the Jongleur juggles with) at a place, at rest. */
export function putLooseBall(x: number, y: number) {
  if (!ball || ball.held || pl) return false;
  ball.vx = ball.vy = ball.vz = 0;
  ball.x = x;
  ball.y = y;
  ball.z = 0;
  drawBall();
  wake();
  return true;
}
export const hasBallEl = () => !!ball;
/** Back to its place, at the Jongleur's feet in his corner. */
export function returnBall() {
  if (!ball || !park || ball.held || pl) return;
  ball.vx = ball.vy = ball.vz = 0;
  ball.x = park.x;
  ball.y = park.y;
  ball.z = 0;
  drawBall();
}
/** The loose ball, if the Jongleur is in his corner and nobody holds it. */
export function looseBall() {
  return ball && !ball.held && !pl ? { x: ball.x, y: ball.y, moving: Math.hypot(ball.vx, ball.vy) > 8 || ball.z > 0 } : null;
}

/** Where to stand to have the ball just in front of the foot, on its side `dir`. */
export function behindBall(dir: 1 | -1) {
  const s = ball ? scaleAt(ball.y) : 1;
  return ball ? { x: ball.x - dir * 15 * s, y: ball.y } : null;
}
/** Stops the ball under the sole (when he reaches it). */
export function trapBall() {
  if (!ball || !pl || ball.held) return false;
  if (Math.hypot(ball.x - pl.x, ball.y - pl.y) > 34 * scaleAt(pl.y) || ball.z > 16) return false;
  ball.vx = ball.vy = ball.vz = 0;
  ball.z = 0;
  ball.x = pl.x + pl.dir * 16 * scaleAt(pl.y);
  ball.y = pl.y;
  ballTrap(0.5);
  return true;
}

