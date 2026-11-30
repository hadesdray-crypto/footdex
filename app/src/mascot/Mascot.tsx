import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuBandage, LuSwatchBook, LuRefreshCw, LuMic, LuArrowLeft, LuBookMarked, LuBookOpen, LuCalendarDays, LuFilm, LuGlobe, LuGraduationCap, LuHouse, LuLibrary, LuMessageSquareQuote, LuPackageOpen, LuShieldCheck, LuTrophy, LuUserRound, LuUsers, LuZap, LuMessageCircle, LuSettings, LuShirt, LuVolume2, LuX } from "react-icons/lu";
import type { Album } from "../data";
import { useOverlay } from "../ui/cards";
import { cx, dayKey } from "../util";
import { Fig } from "./Fig";
import { PERSOS, pick } from "./lines";
import { CaracList } from "./Carac";
import { VoicePicker } from "./VoicePicker";
import { Bruitages } from "./Bruitages";
import { ballOpen } from "../sound";
import { piperDownload, piperRemove } from "../piper";
import { sayFx, zopt, inter, interOf, loreToldToday, oupsLines, tellLore, choosePerso, wornLook, hasMore, askToTell, continueSpeech, explain, getMascot, greet, hideBubble, onShake, onThrown, play, readPage, sample, say, sayLabel, stopTalking, tellStory, testEngine, update, useMascot, warmVoice, ENGINES, androidVoices, installAndroidVoices, isApp, type Engine } from "./state";
import { Wardrobe, type Tab } from "./Wardrobe";
import { go, type Route } from "../router";
import { createActor } from "./actor";
import { ensureBall, parkBall, removeBall, spawnFootballer, whenStolen } from "./player";
import { footballOuting, type Outing } from "./footScenes";
import { doctorVisit, faute, refereeSendOff, refereeSurprise, startReferee, substitution } from "./terrain";
import { Buddies, BuddyPicker } from "./Buddies";
import { depthZ } from "./depth";
import { playFx } from "./bruits";
import { addBandage, addCast, addNose, heal, isOut, onWounds, wounds } from "./wounds";
import { aSoigner, ouvrirSoins } from "./Soins";
import { fallApart } from "./zombie";
import { runScript } from "./scripts";

const W = 74;
const H = 84;

/** The character: always there, in a corner. Tap for his menu, hold to move him, flick him away (he will not like it). */
export function Mascot({ album, page }: { album: Album; page: string }) {
  const m = useMascot();
  const [wd, setWd] = useState(wounds);
  const treating = useRef(false);
  // back after a card: he comes in by a side, with an attitude (head first, strolling, running…)
  const [coming, setComing] = useState<{ side: -1 | 1; off: number; ms: number } | null>(null);
  const lastEvac = useRef(m.evac);
  useEffect(() => {
    const was = lastEvac.current;
    lastEvac.current = m.evac;
    if (was === 2 && m.evac === 0) {
      const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
      const kind = ["peek", "stroll", "run"][Math.floor(Math.random() * 3)];
      setComing({ side, off: kind === "peek" ? 1 : 2, ms: kind === "run" ? 700 : kind === "stroll" ? 2400 : 1500 });
      const t1 = window.setTimeout(() => setComing((c) => (c ? { ...c, off: 0 } : c)), 120);
      const t2 = window.setTimeout(() => setComing(null), 3200);
      return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
    }
  }, [m.evac]);
  useEffect(() => onWounds(() => setWd(wounds())), []);
  // « Afficher ce qu'il dit » off: no speech bubbles at all (his, the Doctor's, the Referee's)
  useEffect(() => {
    document.documentElement.classList.toggle("no-bubbles", !m.s.bubbles);
  }, [m.s.bubbles]);
  const perso = PERSOS[m.s.perso];
  const [menu, setMenu] = useState<null | "main" | "go" | "voix" | "bruits" | "copains" | "perso">(null);
  const [wardrobe, setWardrobe] = useState<false | Tab>(false);
  const menuRef = useRef<unknown>(null);
  const wardrobeRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const act = useRef<{ busy: boolean; cancel: (() => void) | null }>({ busy: false, cancel: null });
  const [roam, setRoam] = useState<{ x: number; y: number } | null>(null);
  const g = useRef({ down: false, mode: "wait" as "wait" | "drag" | "swipe", sx: 0, sy: 0, ox: 0, oy: 0, t0: 0, moved: 0, timer: 0, lastTap: 0, tapTimer: 0, trail: [] as { t: number; x: number; y: number }[] });

  const area = { l: 6, r: size.w - W - 6, t: 66, b: size.h - H - 76 };
  const pos = drag ?? roam ?? { x: area.l + m.s.fx * Math.max(0, area.r - area.l), y: area.t + m.s.fy * Math.max(0, area.b - area.t) };

  posRef.current = pos;
  menuRef.current = menu;
  wardrobeRef.current = !!wardrobe;
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    warmVoice();
    // the Square Referee walks by every few minutes (and shows a card if you misbehave while he is there)
    startReferee();
  }, []);

  // Welcome, once a day.
  useEffect(() => {
    const today = dayKey();
    if (m.s.day === today) return;
    update({ day: today });
    const t = window.setTimeout(greet, 1800);
    return () => window.clearTimeout(t);
  }, []);

  // Shaking the phone.
  useEffect(() => {
    let last = 0;
    let hits = 0;
    let hitAt = 0;
    let lx = 0;
    let ly = 0;
    let lz = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const d = Math.abs((a.x ?? 0) - lx) + Math.abs((a.y ?? 0) - ly) + Math.abs((a.z ?? 0) - lz);
      lx = a.x ?? 0;
      ly = a.y ?? 0;
      lz = a.z ?? 0;
      const now = Date.now();
      if (d > 30) {
        if (now - hitAt > 900) hits = 0;
        hits += 1;
        hitAt = now;
        if (hits >= 3 && now - last > 4500) {
          last = now;
          hits = 0;
          onShake();
        }
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, []);

  function askMotion() {
    const dm = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
    if (dm && typeof dm.requestPermission === "function") dm.requestPermission().catch(() => undefined);
  }

  // A friend thrown into him: he totters (« Aïe ! »). The Jongleur passes the ball to a friend.
  useEffect(() => {
    const onKnock = () => {
      if (getMascot().busy) return;
      play("shake", 900);
      if (!playFx(perso.mode, "aie")) say(pick(["Aïe ! Qui m'a lancé ça ?", "Ouille ! Fais attention !", "Hé ! Tu m'as foncé dedans !"]));
    };
    const onPass = (e: Event) => {
      const to = (e as CustomEvent<{ x: number; y: number }>).detail;
      if (perso.mode !== "joueur" || act.current.busy || m.s.rest) return;
      act.current.cancel?.();
      footballer("pass", undefined, undefined, "leger", to);
    };
    window.addEventListener("footdex:mainknock", onKnock);
    window.addEventListener("footdex:pass", onPass);
    return () => {
      window.removeEventListener("footdex:mainknock", onKnock);
      window.removeEventListener("footdex:pass", onPass);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perso.mode, m.s.rest]);

  // The juggler's ball: ONE ball, his own, resting at his feet. Take it from him and he runs to get it back.
  const feet = (p: { x: number; y: number }) => ({ x: p.x + W / 2, y: p.y + H - 3 });
  useEffect(() => {
    if (perso.mode !== "joueur" || m.s.rest) return;
    const f = feet(posRef.current);
    ensureBall(f.x + 20, f.y);
    whenStolen(() => {
      faute("ballon");
      wander(true);
    });
    return () => {
      whenStolen(null);
      removeBall();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perso.mode, m.s.rest]);
  useEffect(() => {
    // while you drag him, his ball stays where it was: he will go and get it when you let go
    if (perso.mode !== "joueur" || roam || drag) return;
    const f = feet(pos);
    parkBall(f.x + 20, f.y);
  }, [perso.mode, pos.x, pos.y, roam, drag]);

  // Each character has his own habits.
  useEffect(() => {
    const timers: number[] = [];
    // the parents may make him quieter or livelier, or keep him in his corner
    const it = interOf(perso.mode);
    const k = [0, 2, 1, 0.6][it.talk];
    const every = (min: number, max: number, fn: () => void) => {
      if (!k) return;
      min *= k;
      max *= k;
      const loop = () => {
        timers.push(
          window.setTimeout(() => {
            if (!document.hidden) fn();
            loop();
          }, min + Math.random() * (max - min)),
        );
      };
      loop();
    };
    if (perso.mode === "statue") every(16000, 30000, () => play("tip", 1500));
    // now and then, the Papi has a little accident… and has to leave the screen for a moment, with his cane
    if (perso.mode === "statue") every(1500000, 3000000, () => { if (Math.random() < 0.6) oups(); });
    // once a day, the Papi tells the story of the world (why everything here exists: for Raphaël)
    if (perso.mode === "statue" && !loreToldToday()) {
      timers.push(
        window.setTimeout(() => {
          const s = getMascot();
          if (!loreToldToday() && !s.bubble && !s.busy && !s.talking && !document.hidden && !menuRef.current) tellLore();
        }, 180000 + Math.random() * 420000),
      );
    }
    if (perso.mode === "excite") {
      every(70000, 120000, () => {
        const s = getMascot();
        if (!s.bubble && !s.busy && !s.talking) askToTell(album.matches);
      });
    }
    if (!it.wander) {
      /* he stays in his corner */
    } else if (perso.mode === "joueur") every(7000, 15000, () => wander());
    else if (perso.mode === "excite") every(22000, 42000, () => wander());
    else if (perso.mode === "zombie") every(12000, 22000, () => wander());
    else if (perso.mode === "philippe") every(16000, 30000, () => wander());
    // the zombie lifts his arms like in the films, now and then (just a little, for fun)
    if (perso.mode === "zombie") every(25000, 50000, () => { const st = getMascot(); if (!st.busy && !st.talking && !st.bubble) { play("zarms", 2600); say(pick(["Braaaains… euh… ballons !", "Grrraaaaah…", "Mmmmh… du fooot…"])); } });
    else every(40000, 75000, () => wander());
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perso.mode, JSON.stringify(interOf(perso.mode))]);

  // He walks about on his own: the actor takes his place on the screen, plays his scene, and goes back home.
  function wander(stolen = false) {
    const st = getMascot();
    const a = act.current;
    const fab = fabRef.current;
    if (stolen && fab && !a.busy && PERSOS[st.s.perso].mode === "joueur") return footballer("stolen");
    if (a.busy || !fab || st.busy || st.talking || st.anim || menuRef.current || wardrobeRef.current || document.querySelector(".mm, .wd, .reveal")) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const here = posRef.current;
    const mode = PERSOS[getMascot().s.perso].mode;
    const finish = () => {
      a.busy = false;
      a.cancel = null;
      rootRef.current?.classList.remove("is-behind");
      if (fabRef.current) fabRef.current.style.visibility = "";
      setRoam(null);
    };
    // The juggler always goes out with his ball (player.ts): never without it.
    if (mode === "joueur") return footballer("play");
    // Everything else: he really walks on the screen.
    a.busy = true;
    const actor = createActor(wornLook(), here.x + W / 2, here.y + H - 4, {
      onTap: () => {
        a.cancel?.();
        const cx = Math.min(1, Math.max(0, (actor.x - W / 2 - area.l) / Math.max(1, area.r - area.l)));
        const cy = Math.min(1, Math.max(0, (actor.y - H - area.t) / Math.max(1, area.b - area.t)));
        update({ fx: cx, fy: cy });
        window.setTimeout(() => setMenu("main"), 30);
      },
      onMove: (x, y) => setRoam({ x: Math.max(0, x - W / 2), y: Math.max(0, y - H) }),
      onGrab: (e) => grabFrom(e, actor.x, actor.y),
    });
    fab.style.visibility = "hidden";
    a.cancel = () => {
      actor.destroy();
      finish();
    };
    actor.pose("idle");
    const home = { x: here.x + W / 2, y: here.y + H - 4 };
    runScript(mode, actor, { home, target: pickTarget })
      .catch(() => undefined)
      .then(() => {
        if (actor.dead) return;
        actor.destroy();
        finish();
      });
  }

  /** The zombie friend comes close: he really runs away to the far side of the screen, then comes back home. */
  function flee(zx: number, zy: number) {
    const st = getMascot();
    const a = act.current;
    const fab = fabRef.current;
    if (a.busy || !fab || st.busy || menuRef.current || wardrobeRef.current || document.querySelector(".mm, .wd, .reveal")) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const here = posRef.current;
    const finish = () => {
      a.busy = false;
      a.cancel = null;
      if (fabRef.current) fabRef.current.style.visibility = "";
      setRoam(null);
    };
    a.busy = true;
    const actor = createActor(wornLook(), here.x + W / 2, here.y + H - 4, {
      onTap: () => {
        a.cancel?.();
        window.setTimeout(() => setMenu("main"), 30);
      },
      onMove: (x, y) => setRoam({ x: Math.max(0, x - W / 2), y: Math.max(0, y - H) }),
      onGrab: (e) => grabFrom(e, actor.x, actor.y),
    });
    fab.style.visibility = "hidden";
    a.cancel = () => {
      actor.destroy();
      finish();
    };
    const home = { x: here.x + W / 2, y: here.y + H - 4 };
    const w = window.innerWidth;
    const h = window.innerHeight;
    const toRight = zx < w / 2;
    const dest = { x: toRight ? w - 60 : 60, y: Math.min(h - 120, Math.max(160, zy < h / 2 ? h * 0.7 : h * 0.3)) };
    actor.face(dest.x - actor.x, 0);
    (async () => {
      await actor.walkTo(dest, "run", 10, 6000);
      if (actor.dead) return;
      actor.pose("idle");
      await actor.wait(5000);
      if (actor.dead) return;
      await actor.walkTo(home, "walk", 10, 8000);
      if (actor.dead) return;
      actor.destroy();
      finish();
    })().catch(() => { if (!actor.dead) { actor.destroy(); finish(); } });
  }

  useEffect(() => {
    const onFlee = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number }>).detail;
      flee(d.x, d.y);
    };
    window.addEventListener("footdex:flee", onFlee);
    return () => window.removeEventListener("footdex:flee", onFlee);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** How bad the fall is, from the speed of the throw: a bump, a cast (the Doctor comes), or a broken leg (he leaves the pitch). */
  type Hurt = "leger" | "moyen" | "casse" | "nez";
  const severity = (sp: number): Hurt => (!inter().injuries || sp < 1800 ? "leger" : sp < 3000 || Math.random() < 0.5 ? "moyen" : "casse");

  /** Thrown across the room (any character): real flight with gravity, a fall, an injury that depends on the force,
   *  the Doctor for a bad fall, and for a broken leg he hobbles off the pitch and the Referee asks for a substitute. */
  function throwHim(vx: number, vy: number, from?: { x: number; y: number }) {
    setMenu(null);
    hideBubble();
    faute("lancer");
    const fling = { vx: Math.max(-1500, Math.min(1500, vx * 0.9)), vz: Math.max(320, Math.min(1300, -vy * 0.9)), vy: vy > 0 ? Math.min(500, vy * 0.25) : 0 };
    const hurt = severity(Math.hypot(vx, vy));
    if (perso.mode === "joueur") return footballer("thrown", from, fling, hurt);
    const a = act.current;
    const fab = fabRef.current;
    if (!fab) return;
    act.current.cancel?.();
    a.busy = true;
    const origin = from ?? posRef.current;
    const home = feet(origin);
    fab.style.visibility = "hidden";
    const body = spawnFootballer(wornLook(), home.x, home.y, { onTap: () => undefined, onMove: () => undefined });
    const land = () => {
      const x = body.x;
      const y = body.y;
      body.destroy();
      // he stays where he fell
      update({ fx: Math.min(1, Math.max(0, (x - W / 2 - area.l) / Math.max(1, area.r - area.l))), fy: Math.min(1, Math.max(0, (y - H + 3 - area.t) / Math.max(1, area.b - area.t))) });
      a.busy = treating.current; // the Doctor may already be on his way
      a.cancel = null;
      if (fabRef.current) fabRef.current.style.visibility = "";
    };
    a.cancel = () => {
      if (!body.dead) land();
    };
    // the Zombie does not break: at the very moment he hits the ground, he falls to pieces (head, arms) that you put back on
    sayFx(pick(["Waaaah !", "Hiiiii !", "Au secouuurs !", "Pose-moi !"]), "lance");
    // the very moment he hits the ground: « Aïe ! », and the Doctor sets off at once
    const where = () => (body.dead ? feet(posRef.current) : { x: body.x, y: body.y });
    const ouch = () => {
      onThrown(hurt !== "leger");
      void afterFall(hurt, where);
      return false;
    };
    // the Zombie thrown hard ALWAYS loses his limbs (whatever the injury settings), unless it is turned off
    const sp = Math.hypot(vx, vy);
    const limbs = perso.mode === "zombie" && zopt().limbs && sp >= 1500;
    const burst = (x: number, y: number, vx: number, z = 0) => {
      body.destroy();
      a.cancel = null;
      fallApart(
        getMascot().s.look,
        { x, y, z },
        sp >= 2800 ? 3 : sp >= 2000 ? 2 : Math.random() < 0.5 ? 2 : 1,
        (p) => {
          update({ fx: Math.min(1, Math.max(0, (p.x - W / 2 - area.l) / Math.max(1, area.r - area.l))), fy: Math.min(1, Math.max(0, (p.y - H + 3 - area.t) / Math.max(1, area.b - area.t))) });
          a.busy = false;
          if (fabRef.current) fabRef.current.style.visibility = "";
        },
        { vx },
      );
      return true;
    };
    const zombieHit = !limbs ? ouch : (x: number, y: number, vx: number) => burst(x, y, vx);
    // against a wall or a friend, he falls to pieces at the very moment of the shock
    const zombieImpact = limbs ? (x: number, y: number, vx: number, z: number) => burst(x, y, vx, z) : undefined;
    void body.fling(fling.vx, fling.vz, fling.vy, zombieHit, zombieImpact).then(async () => {
      if (body.dead) return;
      land();
    });
  }

  /** After a bad fall: the Doctor comes to where the character IS (he follows him if he moves), and puts on a bandage
   *  or a cast that stays. One leg in a cast: the Referee comes, astonished. Both legs, or too many bandages: he is sent off. */
  async function afterFall(hurt: Hurt, where: () => { x: number; y: number } = () => feet(posRef.current), own = true): Promise<"out" | void> {
    if (hurt === "leger") return;
    const a = act.current;
    const cast = hurt === "casse";
    treating.current = true;
    if (own) a.busy = true;
    // the Doctor sets off right away (he arrives while the character is still on the ground)
    await new Promise((r) => window.setTimeout(r, 300));
    let part = "";
    await doctorVisit(where, { cast, nose: hurt === "nez", apply: () => (cast ? (part = addCast()) : hurt === "nez" ? addNose() : addBandage()) });
    treating.current = false;
    if (isOut()) {
      const w = wounds();
      await refereeSendOff(where, w.legA && w.legB ? "platres" : "bandages");
      if (own) sendOff();
      return "out";
    }
    if (own) a.busy = false;
    if (part === "legA" || part === "legB") void refereeSurprise(where);
  }

  // For checking the scenes in a browser (« ?essai-terrain » in the address): window.__fall("moyen" | "casse").
  if (typeof location !== "undefined" && location.search.includes("essai-terrain")) { (window as unknown as { __fall?: unknown }).__fall = afterFall; (window as unknown as { __sortie?: unknown }).__sortie = () => footballer("play"); }

  /** The Papi's little accident: « J'ai un petit problème… » He walks off slowly with his cane, and comes back clean. */
  function oups() {
    const a = act.current;
    const fab = fabRef.current;
    const st = getMascot();
    if (!fab || a.busy || st.busy || st.talking || menuRef.current || document.querySelector(".mm, .wd, .reveal, .chm")) return;
    a.busy = true;
    const lines = oupsLines();
    say(lines.go);
    fab.classList.add("is-oups");
    play("oups", 2600);
    window.setTimeout(() => {
      fab.classList.remove("is-oups");
      const origin = posRef.current;
      const home = feet(origin);
      fab.style.visibility = "hidden";
      const body = spawnFootballer(wornLook(), home.x, home.y, { onTap: () => undefined, onMove: () => undefined });
      document.querySelector(".fbp")?.classList.add("is-oups");
      const out = home.x < window.innerWidth / 2 ? -90 : window.innerWidth + 90;
      void body
        .run({ x: out, y: home.y }, { speed: 42, timeout: 40000 })
        .then(() => body.wait(12000))
        .then(() => {
          document.querySelector(".fbp")?.classList.remove("is-oups");
          return body.run(home, { speed: 42, timeout: 40000 });
        })
        .then(() => {
          body.destroy();
          if (fabRef.current) fabRef.current.style.visibility = "";
          a.busy = false;
          say(lines.back);
        });
    }, 2800);
  }
  if (typeof location !== "undefined" && location.search.includes("essai-terrain")) (window as unknown as { __oups?: unknown }).__oups = oups;

  /** Sent off: he hobbles off the pitch, and the Referee asks for a substitute. */
  function sendOff() {
    const a = act.current;
    const fab = fabRef.current;
    if (!fab) return;
    a.busy = true;
    const origin = posRef.current;
    const home = feet(origin);
    fab.style.visibility = "hidden";
    const body = spawnFootballer(wornLook(), home.x, home.y, { onTap: () => undefined, onMove: () => undefined });
    say(pick(["Aïe aïe aïe… je sors.", "Ouille ouille… au vestiaire !", "Bon… je crois que c'est fini pour aujourd'hui."]));
    void body.run({ x: home.x < window.innerWidth / 2 ? -80 : window.innerWidth + 80, y: home.y }, { speed: 70, limp: true, timeout: 20000 }).then(() => {
      body.destroy();
      bench(origin);
    });
  }

  /** Nobody on the pitch: the Referee asks for a substitute; the chosen character runs in to his place. */
  function bench(origin: { x: number; y: number }) {
    const a = act.current;
    a.busy = true;
    const home = feet(origin);
    const was = getMascot().s.perso;
    substitution(home, (i) => {
      heal(); // a fresh player (or the same one, all healed)
      if (i !== was) choosePerso(i);
      const fromLeft = home.x > window.innerWidth / 2;
      const p = spawnFootballer(wornLook(), fromLeft ? -60 : window.innerWidth + 60, home.y, { onTap: () => undefined, onMove: () => undefined });
      void p.run(home, { speed: 300, timeout: 15000 }).then(() => {
        p.destroy();
        update({ fx: Math.min(1, Math.max(0, (origin.x - area.l) / Math.max(1, area.r - area.l))), fy: Math.min(1, Math.max(0, (origin.y - area.t) / Math.max(1, area.b - area.t))) });
        a.busy = false;
        a.cancel = null;
        if (fabRef.current) fabRef.current.style.visibility = "";
        greet();
        // the juggler goes back for his ball, wherever it rolled
        if (PERSOS[i].mode === "joueur") window.setTimeout(() => footballer("moved"), 1500);
      });
    });
  }

  /** The juggler goes out with his ball, plays, and comes back to his corner. */
  function footballer(why: Outing, at?: { x: number; y: number }, fling?: { vx: number; vz: number; vy: number }, hurt: Hurt = "leger", to?: { x: number; y: number }) {
    const a = act.current;
    const fab = fabRef.current;
    if (!fab) return;
    a.busy = true;
    const here = at ?? posRef.current;
    const home = feet(here);
    fab.style.visibility = "hidden";
    const player = spawnFootballer(wornLook(), home.x, home.y, {
      onTap: () => {
        a.cancel?.();
        window.setTimeout(() => setMenu("main"), 30);
      },
      onMove: () => undefined,
      onGrab: why === "play" || why === "stolen" ? (e) => grabFrom(e, player.x, player.y) : undefined,
    });
    const finish = () => {
      a.busy = false;
      a.cancel = null;
      if (fabRef.current) fabRef.current.style.visibility = "";
      setRoam(null);
    };
    a.cancel = () => {
      player.destroy();
      finish();
    };
    const ouch =
      why === "thrown"
        ? () => {
            onThrown(hurt !== "leger");
            return afterFall(hurt, () => (player.dead ? feet(posRef.current) : { x: player.x, y: player.y }), false);
          }
        : why === "play"
          ? () => afterFall("nez", () => (player.dead ? feet(posRef.current) : { x: player.x, y: player.y }), false)
          : undefined;
    footballOuting(player, home, why, fling, false, ouch, to)
      .catch(() => undefined)
      .then((r) => {
        if (player.dead) return;
        player.destroy();
        if (r === "banc") return bench(here);
        finish();
      });
  }

  // Assistance mode:

  // Assistance mode: whatever the finger touches is read aloud, and every new page is announced.
  useEffect(() => {
    if (!m.s.narrate) return;
    const h = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("button, a, [role=button], [role=tab], input, select") as HTMLElement | null;
      if (!el || el.closest(".mascot__fab, .mascot__bubble")) return;
      const label = (el.getAttribute("aria-label") || el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90);
      if (label) sayLabel(label);
    };
    document.addEventListener("pointerdown", h, true);
    return () => document.removeEventListener("pointerdown", h, true);
  }, [m.s.narrate]);
  const firstPage = useRef(true);
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    if (!m.s.narrate) return;
    const t = window.setTimeout(() => explain(page), 600);
    return () => window.clearTimeout(t);
  }, [page]);

  // ---- gestures
  function down(e: PointerEvent) {
    if (m.anim === "thrown") return;
    act.current.cancel?.();
    startGesture(e.currentTarget as HTMLElement, e.pointerId, e.clientX, e.clientY, pos);
  }
  /** He was walking or playing on the screen: the finger takes him back exactly as in his corner (hold to move him, flick to throw him, tap for his menu). */
  function grabFrom(e: PointerEvent, x: number, y: number) {
    const fab = fabRef.current;
    if (!fab || getMascot().anim === "thrown") return;
    const at = { x: Math.min(area.r, Math.max(area.l, x - W / 2)), y: Math.min(area.b, Math.max(area.t, y - H + 3)) };
    act.current.cancel?.();
    update({ fx: (at.x - area.l) / Math.max(1, area.r - area.l), fy: (at.y - area.t) / Math.max(1, area.b - area.t) });
    fab.style.visibility = "";
    startGesture(fab, e.pointerId, e.clientX, e.clientY, at);
  }
  function startGesture(t: HTMLElement, pointerId: number, x: number, y: number, from: { x: number; y: number }) {
    try {
      t.setPointerCapture(pointerId);
    } catch {
      /* the gesture still works without capture */
    }
    const s = g.current;
    s.down = true;
    s.mode = "wait";
    s.sx = x;
    s.sy = y;
    s.ox = from.x;
    s.oy = from.y;
    s.t0 = performance.now();
    s.moved = 0;
    s.trail = [{ t: s.t0, x, y }];
    window.clearTimeout(s.timer);
    s.timer = window.setTimeout(() => {
      if (s.down && s.mode === "wait" && s.moved < 10) {
        s.mode = "drag";
        setDragging(true);
        setMenu(null);
        if (navigator.vibrate) navigator.vibrate(15);
      }
    }, 380);
  }
  function move(e: PointerEvent) {
    const s = g.current;
    if (!s.down) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    s.moved = Math.max(s.moved, Math.hypot(dx, dy));
    const now = performance.now();
    s.trail.push({ t: now, x: e.clientX, y: e.clientY });
    s.trail = s.trail.filter((p) => now - p.t < 110);
    if (s.mode === "wait" && s.moved >= 12) {
      s.mode = "swipe";
      window.clearTimeout(s.timer);
    }
    if (s.mode === "drag") {
      setDrag({ x: Math.min(area.r, Math.max(area.l, s.ox + dx)), y: Math.min(area.b, Math.max(area.t, s.oy + dy)) });
    }
  }
  function up(e: PointerEvent) {
    const s = g.current;
    if (!s.down) return;
    s.down = false;
    window.clearTimeout(s.timer);
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    const dt = Math.max(1, performance.now() - s.t0);
    // how fast the finger was going when it let go (px per second)
    const tr = s.trail;
    const first = tr[0];
    const lastP = tr[tr.length - 1];
    const span = first && lastP ? Math.max(16, lastP.t - first.t) : 1000;
    const rvx = first && lastP && performance.now() - lastP.t < 90 ? ((lastP.x - first.x) / span) * 1000 : 0;
    const rvy = first && lastP && performance.now() - lastP.t < 90 ? ((lastP.y - first.y) / span) * 1000 : 0;
    if (s.mode === "drag" && Math.hypot(rvx, rvy) > 700 && interOf(perso.mode).throwable) {
      // held, then flung across the room: he flies for real
      const x = drag?.x ?? pos.x;
      const y = drag?.y ?? pos.y;
      setDrag(null);
      setDragging(false);
      throwHim(rvx, rvy, { x, y });
    } else if (s.mode === "drag") {
      const x = drag?.x ?? pos.x;
      const y = drag?.y ?? pos.y;
      // the juggler was moved without his ball: he goes back for it (spawned first, so the ball does not jump to him)
      if (perso.mode === "joueur" && Math.hypot(x - s.ox, y - s.oy) > 30) footballer("moved", { x, y });
      update({ fx: (x - area.l) / Math.max(1, area.r - area.l), fy: (y - area.t) / Math.max(1, area.b - area.t) });
      setDrag(null);
      setDragging(false);
    } else if (s.mode === "swipe") {
      const len = Math.hypot(dx, dy);
      if (len > 45 && len / dt > 0.5 && interOf(perso.mode).throwable) {
        // every character is thrown for real: he flies with gravity, falls, gets a bump and grumbles
        const k = 1000 / dt;
        throwHim(Math.abs(rvx) + Math.abs(rvy) > 300 ? rvx : dx * k, Math.abs(rvx) + Math.abs(rvy) > 300 ? rvy : dy * k);
      } else if (false) {
        setMenu(null);
        hideBubble();
        play("thrown", 2700, dx / len, dy / len);
        window.setTimeout(() => update({ fy: 1 }), 1500);
        window.setTimeout(() => onThrown(len / dt > 1.6), 2500);
      }
    } else {
      askMotion();
      if (getMascot().anim === "sleep") {
        play("wake", 50);
        sayFx("Hein ? Quoi ? Pelé ? … Ah, c'est toi, petit.", "reveil");
        s.mode = "wait";
        return;
      }
      const now = performance.now();
      window.clearTimeout(s.tapTimer);
      if (now - s.lastTap < 340) {
        s.lastTap = 0;
        setMenu(null);
        // double tap: opens his menu (like in the other apps); if he was telling a story, he goes on
        if (hasMore()) continueSpeech();
        else {
          stopTalking();
          setMenu("main");
        }
      } else {
        s.lastTap = now;
        s.tapTimer = window.setTimeout(() => {
          stopTalking();
          setMenu((v: null | "main" | "go" | "voix" | "bruits" | "copains" | "perso") => (v ? null : "main"));
        }, 340);
      }
    }
    s.mode = "wait";
  }
  function cancel() {
    const s = g.current;
    s.down = false;
    window.clearTimeout(s.timer);
    setDrag(null);
    setDragging(false);
  }

  // ---- bubble position next to the character
  const right = pos.x + W / 2 > size.w / 2;
  const below = pos.y < 190;
  const bw = Math.min(260, size.w - 24);
  const bx = right ? Math.max(8, pos.x + W - bw) : Math.min(size.w - bw - 8, pos.x);
  const bubble = m.bubble;
  const showAside = bubble && !bubble.top && !m.busy && !bubble.silent;

  // Red card: nobody on the screen
  if (m.evac === 2) return null;

  // He is resting (like Plume): only a small sleeping badge stays; a tap wakes him up.
  if (m.s.rest) {
    return (
      <button type="button" className="mascot__sleep" aria-label={`${perso.name} se repose : touche pour le réveiller`} onClick={() => { update({ rest: false }); window.setTimeout(greet, 400); }}>
        <span aria-hidden="true" className="mascot__zzz">Zzz</span>
      </button>
    );
  }

  const thrown = m.anim === "thrown";
  const leaving = m.evac === 1;
  const fabStyle = {
    left: `${leaving ? (pos.x + W / 2 > size.w / 2 ? size.w + 120 : -W - 120) : coming && coming.off ? (coming.side < 0 ? (coming.off === 1 ? -W * 0.45 : -W - 20) : coming.off === 1 ? size.w - W * 0.55 : size.w + 20) : pos.x}px`,
    ...(coming ? { transition: coming.off ? "none" : `left ${coming.ms}ms ease-out` } : {}),
    top: `${pos.y}px`,
    "--tx": `${m.vx * 1300}px`,
    "--ty": `${m.vy * 1300}px`,
    "--rot": `${(m.vx >= 0 ? 1 : -1) * 600}deg`,
  };

  return (
    <>
      <div ref={rootRef} className={cx("mascot", m.busy && "is-hidden")} aria-live="polite" style={{ zIndex: dragging || showAside ? 74 : depthZ(pos.y + H) }}>
        <button
          ref={fabRef}
          data-who="main"
          type="button"
          className={cx("mascot__fab", dragging && "is-drag", thrown && "is-thrown", leaving && "is-exit", m.anim === "shake" && "is-shake", m.anim === "jump" && "is-jump", m.talking && "is-talk")}
          style={fabStyle}
          aria-label={`${perso.name} : ouvrir son menu`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={cancel}
          onKeyDown={(e: { key: string; preventDefault: () => void }) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setMenu((v: null | "main" | "go" | "voix" | "bruits" | "copains" | "perso") => (v ? null : "main"));
            }
          }}
        >
          <Fig wounds={wd} look={wornLook()} size={W} crop="full" mouth={perso.mouth} talk={m.talking} cheer={m.anim === "cheer"} hurt={m.hurt} mode={perso.mode} tip={m.anim === "tip"} act={m.anim ?? ""} />
        </button>
        {showAside ? (
          <div className={cx("mascot__bubble", right && "is-right", below && "is-below")} style={{ left: `${bx}px`, ...(below ? { top: `${pos.y + H + 8}px` } : { bottom: `${size.h - pos.y + 6}px` }), width: `${bw}px` }}>
            <p>{bubble.text}</p>
            <button type="button" className="mascot__x" onClick={hideBubble} aria-label="Fermer la bulle">
              <LuX aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
      {bubble && bubble.top
        ? createPortal(
            <div className="mascot__top" role="status">
              <Fig wounds={wd} look={wornLook()} size={64} crop="bust" mouth={perso.mouth} talk={m.talking} cheer={m.anim === "cheer"} act={m.anim ?? ""} mode={perso.mode} />
              <p>{bubble.text}</p>
            </div>,
            document.body,
          )
        : null}
      <Buddies />
      {menu ? <Menu view={menu} setView={setMenu} album={album} page={page} openWardrobe={(tab: Tab) => { setMenu(null); setWardrobe(tab); }} /> : null}
      {wardrobe ? <Wardrobe start={wardrobe} onClose={() => setWardrobe(false)} /> : null}
    </>
  );
}

const DESTINATIONS: { to: Route; label: string; icon: typeof LuHouse }[] = [
  { to: { page: "accueil" }, label: "Accueil", icon: LuHouse },
  { to: { page: "joueurs" }, label: "Les joueurs", icon: LuUsers },
  { to: { page: "paquets" }, label: "Les paquets", icon: LuPackageOpen },
  { to: { page: "classeur" }, label: "Le classeur", icon: LuLibrary },
  { to: { page: "jeux" }, label: "Les jeux", icon: LuZap },
  { to: { page: "coffre" }, label: "Le coffre", icon: LuPackageOpen },
  { to: { page: "carte" }, label: "La carte du monde", icon: LuGlobe },
  { to: { page: "matchs" }, label: "Les matchs", icon: LuTrophy },
  { to: { page: "scores" }, label: "Les scores", icon: LuCalendarDays },
  { to: { page: "coupes" }, label: "Les coupes", icon: LuTrophy },
  { to: { page: "clubs" }, label: "Les clubs", icon: LuShieldCheck },
  { to: { page: "saison" }, label: "La saison", icon: LuCalendarDays },
  { to: { page: "defi" }, label: "Le défi du jour", icon: LuGraduationCap },
  { to: { page: "grand-defi" }, label: "Le grand défi", icon: LuZap },
  { to: { page: "histoires" }, label: "Les histoires", icon: LuMessageSquareQuote },
  { to: { page: "videos" }, label: "Les vidéos", icon: LuFilm },
  { to: { page: "lexique" }, label: "Le lexique", icon: LuBookMarked },
  { to: { page: "sources" }, label: "Les sources", icon: LuShieldCheck },
];

const TITRES: Record<string, [string, string]> = {
  go: ["Aller quelque part", "Touche où tu veux aller"],
  voix: ["Ma voix", "Fais rouler une molette pour écouter"],
  bruits: ["Mes bruitages", "Enregistre les bruits des personnages"],
  copains: ["Ses copains", "Qui est à l'écran avec lui"],
  perso: ["Qui est-ce ?", "Son caractère et ses bulles"],
};
function Menu({ view, setView, album, page, openWardrobe }: { view: "main" | "go" | "voix" | "bruits" | "copains" | "perso"; setView: (v: null | "main" | "go" | "voix" | "bruits" | "copains" | "perso") => void; album: Album; page: string; openWardrobe: (tab: Tab) => void }) {
  const m = useMascot();
  const perso = PERSOS[m.s.perso];
  const close = () => setView(null);
  useOverlay(close);
  const [ball, setBall] = useState(view === "main");
  useEffect(() => {
    if (view !== "main") return;
    ballOpen();
    const t = window.setTimeout(() => setBall(false), 1050);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const run = (fn: () => void) => () => {
    close();
    fn();
  };
  return createPortal(
    <div className="mm" role="dialog" aria-modal="true" aria-label="Menu du personnage">
      <button type="button" className="mm__backdrop" aria-label="Fermer" onClick={close} />
      {ball ? (
        <div className="mm__ball" aria-hidden="true">
          <span className="mm__half mm__half--l"><Ball /></span>
          <span className="mm__half mm__half--r"><Ball /></span>
        </div>
      ) : null}
      <div className="mm__sheet">
        <span className="signal__grip" aria-hidden="true" />
        <div className="mm__head">
          {view !== "main" ? (
            <button type="button" className="iconbtn" onClick={() => setView("main")} aria-label="Retour">
              <LuArrowLeft aria-hidden="true" />
            </button>
          ) : (
            <Fig look={m.s.look} size={52} crop="bust" mouth={perso.mouth} />
          )}
          <div className="mm__who">
            <strong>{TITRES[view]?.[0] ?? perso.name}</strong>
            <span>{TITRES[view]?.[1] ?? perso.tag}</span>
          </div>
          <button type="button" className="iconbtn" onClick={close} aria-label="Fermer le menu">
            <LuX aria-hidden="true" />
          </button>
        </div>
        {view === "main" ? (
          <>
            <section className="mm__box">
              <p className="mm__label">Il me raconte</p>
              <div className="mm__tiles">
                <button type="button" className="mm__tile" onClick={run(() => explain(page))}>
                  <LuMessageCircle aria-hidden="true" /> <span>Explique-moi</span>
                </button>
                <button type="button" className="mm__tile" onClick={run(readPage)}>
                  <LuVolume2 aria-hidden="true" /> <span>Lis-moi la page</span>
                </button>
                <button type="button" className="mm__tile" onClick={run(() => tellStory(album.matches))}>
                  <LuBookOpen aria-hidden="true" /> <span>Une histoire</span>
                </button>
                {perso.mode === "statue" ? (
                  <button type="button" className="mm__tile" onClick={run(tellLore)}>
                    <LuBookOpen aria-hidden="true" /> <span>L'histoire du monde</span>
                  </button>
                ) : null}
                <button type="button" className="mm__tile" onClick={() => setView("go")}>
                  <LuGlobe aria-hidden="true" /> <span>Aller quelque part</span>
                </button>
                <button type="button" className="mm__tile" onClick={() => { if (aSoigner()) { close(); ouvrirSoins(); } else say("Je n'ai aucun bobo, je suis en pleine forme !"); }}>
                  <LuBandage aria-hidden="true" /> <span>Le soigner complètement</span>
                </button>
              </div>
            </section>
            <section className="mm__box">
              <p className="mm__label">Mon personnage</p>
              <button type="button" className="mm__big" onClick={() => openWardrobe("tenue")}>
                <LuShirt aria-hidden="true" /> <span>Vestiaire<small>Ses habits et son look</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => setView("perso")}>
                <LuUserRound aria-hidden="true" /> <span>Qui est-ce ?<small>Son caractère, les bulles, le repos</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => setView("voix")}>
                <LuVolume2 aria-hidden="true" /> <span>Ma voix<small>Des molettes pour choisir et écouter</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => setView("bruits")}>
                <LuMic aria-hidden="true" /> <span>Mes bruitages<small>Enregistre tes propres bruits</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => setView("copains")}>
                <LuUsers aria-hidden="true" /> <span>Ses copains<small>Qui est à l'écran avec lui</small></span>
              </button>
            </section>
            <section className="mm__box">
              <p className="mm__label">L'appli</p>
              <button type="button" className="mm__big" onClick={() => { close(); go({ page: "reg-apparence" }); }}>
                <LuSwatchBook aria-hidden="true" /> <span>Apparence<small>Couleur du fond, police lisible, contraste</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => { close(); go({ page: "reg-sons" }); }}>
                <LuVolume2 aria-hidden="true" /> <span>Les sons<small>Allumer ou couper les sons de l'appli</small></span>
              </button>
              <button type="button" className="mm__big" onClick={() => { close(); go({ page: "reg-maj" }); }}>
                <LuRefreshCw aria-hidden="true" /> <span>Mises à jour<small>Ce qui a changé, chercher une mise à jour</small></span>
              </button>
            </section>
            <button type="button" className="btn btn--soft" onClick={() => { close(); go({ page: "reg-personnage" }); }}>
              <LuSettings aria-hidden="true" /> Tous les réglages du personnage
            </button>
          </>
        ) : view === "voix" ? (
          <VoicePicker compact />
        ) : view === "bruits" ? (
          <Bruitages />
        ) : view === "copains" ? (
          <section className="mm__box">
            <p className="mm__label">Des copains à l'écran (deux au maximum)</p>
            <p className="mm__note">Ils parlent avec leur voix et réagissent à ce que tu fais. Touche-les pour qu'ils parlent.</p>
            <BuddyPicker />
          </section>
        ) : view === "go" ? (
          <div className="mm__tiles mm__tiles--go">
            {DESTINATIONS.map((d) => (
              <button key={d.label} type="button" className="mm__tile mm__tile--sm" onClick={() => { close(); go(d.to); window.setTimeout(() => sayLabel(`Direction : ${d.label}.`), 250); }}>
                <d.icon aria-hidden="true" /> <span>{d.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mm__settings">
            <section className="mm__box">
              <p className="mm__label">Son caractère</p>
              <p className="mm__note">Chaque caractère a sa tenue, sa voix et sa façon de parler. Les points disent combien il parle.</p>
              <CaracList current={m.s.perso} onPick={(i) => { choosePerso(i); window.setTimeout(sample, 30); }} />
            </section>
            <section className="mm__box">
              <p className="mm__label">Afficher ce qu'il dit (les bulles)</p>
              <div className="chips">
                <button type="button" className={cx("chip", m.s.bubbles && "chip--on")} aria-pressed={m.s.bubbles} onClick={() => update({ bubbles: true })}>Oui</button>
                <button type="button" className={cx("chip", !m.s.bubbles && "chip--on")} aria-pressed={!m.s.bubbles} onClick={() => update({ bubbles: false })}>Non</button>
              </div>
              <p className="mm__label">Dis-moi tout ce qui se passe</p>
              <div className="chips">
                <button type="button" className={cx("chip", m.s.narrate && "chip--on")} aria-pressed={m.s.narrate} onClick={() => update({ narrate: true })}>Oui</button>
                <button type="button" className={cx("chip", !m.s.narrate && "chip--on")} aria-pressed={!m.s.narrate} onClick={() => update({ narrate: false })}>Non</button>
              </div>
              <p className="mm__note">Avec « Oui », il lit à voix haute chaque bouton que tu touches et explique chaque nouvelle page.</p>
            </section>
            <button type="button" className="btn btn--soft" onClick={() => { stopTalking(); hideBubble(); update({ rest: true }); }}>
              {perso.name} se repose (il se cache)
            </button>
            <button type="button" className="btn btn--soft" onClick={() => { stopTalking(); sample(); }}>
              <LuVolume2 aria-hidden="true" /> Entendre un exemple
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Ball({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" width={className ? 22 : 150} height={className ? 22 : 150}>
      <circle cx="50" cy="50" r="46" fill="#fff" stroke="#10131c" stroke-width="4" />
      <path d="M50 30 l17 12 -6 20 h-22 l-6 -20Z" fill="#10131c" />
      <path d="M50 30 V6 M67 42 L90 34 M61 62 L76 84 M39 62 L24 84 M33 42 L10 34" stroke="#10131c" stroke-width="4" />
    </svg>
  );
}


function pickTarget(): HTMLElement | null {
  const list = Array.from(document.querySelectorAll<HTMLElement>("main button, main a, .topbar button, .tabbar a, .tabbar button")).filter((e: HTMLElement) => {
    const r = e.getBoundingClientRect();
    return r.width >= 18 && r.height >= 18 && r.top >= 4 && r.bottom <= window.innerHeight - 4 && r.left >= 0 && r.right <= window.innerWidth && !e.closest(".mascot");
  });
  return list.length ? list[Math.floor(Math.random() * list.length)] : null;
}

/** The voice menu: choose how he speaks, test each way, and let him find the one you really hear. */
export function VoicePanel() {
  const m = useMascot();
  const [asked, setAsked] = useState<Engine | null>(null);
  const [wizard, setWizard] = useState<Engine[] | null>(null);
  const [msg, setMsg] = useState("");
  const [dl, setDl] = useState<number | null>(null);
  async function getPiper() {
    setDl(0);
    setMsg("Téléchargement de la belle voix… (une seule fois, garde l'appli ouverte)");
    const ok = await piperDownload((f) => setDl(f));
    setDl(null);
    if (ok) {
      update({ piper: true, engine: "auto", auto: true });
      setMsg("Belle voix installée ! Elle marchera même sans connexion.");
      test("piper");
    } else setMsg("Impossible de télécharger la belle voix ici (pas de connexion, ou téléchargement bloqué dans cet aperçu). Réessaie depuis l'appli installée, avec internet.");
  }
  async function dropPiper() {
    stopTalking();
    await piperRemove();
    update({ piper: false });
    setMsg("Belle voix supprimée du téléphone.");
  }
  const label = (e: Engine) => (m.eng[e] === "ok" ? "Démarre" : m.eng[e] === "ko" ? "Ne marche pas ici" : "Pas encore testée");

  function test(e: Engine, queue: Engine[] | null = null) {
    setAsked(null);
    setWizard(queue);
    setMsg(`Test : ${ENGINES.find((x) => x.id === e)?.name}…`);
    testEngine(e, (ok: boolean) => {
      if (!ok) {
        setMsg("Cette voix ne démarre pas ici.");
        if (queue && queue.length > 1) window.setTimeout(() => test(queue[1], queue.slice(1)), 600);
        else {
          setWizard(null);
          setMsg(queue ? "Aucune voix n'a démarré. Vérifie le volume et le mode silencieux du téléphone." : "Cette voix ne démarre pas ici.");
        }
        return;
      }
      window.setTimeout(() => setAsked(e), 2600);
    });
  }
  function answer(e: Engine, heard: boolean) {
    update({ heard: { ...m.s.heard, [e]: heard } });
    setAsked(null);
    stopTalking();
    if (heard) {
      setMsg(`Super ! Je parlerai avec : ${ENGINES.find((x) => x.id === e)?.name}.`);
      setWizard(null);
      return;
    }
    if (wizard && wizard.length > 1) window.setTimeout(() => test(wizard[1], wizard.slice(1)), 400);
    else {
      setWizard(null);
      setMsg("D'accord. Essaie une autre voix, ou monte le volume du téléphone.");
    }
  }

  return (
    <div className="voicepanel">
      <p className="mm__label">Comment il parle</p>
      <button type="button" className="btn btn--gold" onClick={() => { const q: Engine[] = ENGINES.map((x) => x.id).filter((id) => id !== "piper" || m.s.piper); test(q[0], q); }}>
        Trouver ma voix, pas à pas
      </button>
      <p className="mm__note">Il essaie chaque voix l'une après l'autre. Tu dis « oui » à celle que tu entends : il la garde.</p>
      {msg ? <p className="mm__note voicepanel__msg" role="status">{msg}</p> : null}
      {asked ? (
        <div className="voicepanel__ask" role="group" aria-label="Tu l'entends ?">
          <strong>Tu m'entends ?</strong>
          <button type="button" className="btn btn--pitch" onClick={() => answer(asked, true)}>Oui, je t'entends</button>
          <button type="button" className="btn btn--soft" onClick={() => answer(asked, false)}>Non, rien</button>
        </div>
      ) : null}
      <div className="voicelist" role="radiogroup" aria-label="Voix">
        <div className={cx("voicerow", m.s.engine === "auto" && "voicerow--on")}>
          <button type="button" role="radio" aria-checked={m.s.engine === "auto"} className="voicerow__pick" onClick={() => update({ engine: "auto", auto: true })}>
            <strong>Automatique (conseillé)</strong>
            <em>Il choisit tout seul la meilleure voix qui marche : la voix du téléphone, la belle voix si elle est téléchargée, puis la voix robot.</em>
          </button>
        </div>
        {ENGINES.map((x) => (
          <div key={x.id} className={cx("voicerow", m.s.engine === x.id && "voicerow--on")}>
            <button type="button" role="radio" aria-checked={m.s.engine === x.id} className="voicerow__pick" onClick={() => update({ engine: x.id, auto: true })}>
              <strong>{x.name}</strong>
              <em>{x.text}</em>
              <span className={cx("voicerow__state", m.eng[x.id] === "ok" && "is-ok", m.eng[x.id] === "ko" && "is-ko")}>
                {m.s.heard[x.id] === true ? "Tu l'entends" : m.s.heard[x.id] === false ? "Tu ne l'entends pas" : label(x.id)}
              </span>
            </button>
            {x.id === "piper" && !m.s.piper ? (
              <button type="button" className="btn btn--gold voicerow__test" disabled={dl !== null} onClick={() => void getPiper()}>
                {dl === null ? "Télécharger" : `${Math.round(dl * 100)} %`}
              </button>
            ) : (
              <button type="button" className="btn btn--soft voicerow__test" onClick={() => test(x.id)}>Tester</button>
            )}
          </div>
        ))}
        <div className={cx("voicerow", !m.s.auto && "voicerow--on")}>
          <button type="button" role="radio" aria-checked={!m.s.auto} className="voicerow__pick" onClick={() => { stopTalking(); update({ auto: false }); }}>
            <strong>Voix coupée</strong>
            <em>Il écrit seulement dans la bulle.</em>
          </button>
        </div>
      </div>
      {isApp() ? <AndroidVoices /> : null}
      {dl !== null ? (
        <div className="voicepanel__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(dl * 100)}>
          <span style={{ width: `${Math.round(dl * 100)}%` }} />
        </div>
      ) : null}
      <button type="button" className="btn btn--soft" onClick={() => update({ heard: {} })}>Effacer mes réponses « je t'entends »</button>
      {m.s.piper ? <button type="button" className="btn btn--soft" onClick={() => void dropPiper()}>Supprimer la belle voix (libère 60 Mo)</button> : null}
    </div>
  );
}


/** In the Android app: the French voices of the phone, to pick the nicest. */
function AndroidVoices() {
  const m = useMascot();
  const [list, setList] = useState<{ index: number; name: string; local: boolean }[] | null>(null);
  useEffect(() => {
    void androidVoices().then(setList);
  }, []);
  const pickV = (i: number) => {
    update({ nativeVoice: i, engine: "native", auto: true });
    window.setTimeout(sample, 60);
  };
  return (
    <div className="voicepanel__android">
      <p className="mm__label">Les voix françaises du téléphone</p>
      <p className="mm__note">Touche une voix pour l'écouter : il gardera celle que tu choisis.</p>
      <div className="chips">
        <button type="button" className={cx("chip", m.s.nativeVoice < 0 && "chip--on")} onClick={() => pickV(-1)}>Celle du téléphone</button>
        {(list ?? []).map((v, k) => (
          <button key={v.index} type="button" className={cx("chip", m.s.nativeVoice === v.index && "chip--on")} onClick={() => pickV(v.index)}>
            Voix {k + 1}{v.local ? "" : " (Internet)"}
          </button>
        ))}
      </div>
      {list && !list.length ? <p className="mm__note">Une seule voix française sur ce téléphone.</p> : null}
      <button type="button" className="btn btn--soft" onClick={installAndroidVoices}>Installer de plus belles voix</button>
      <p className="mm__note">Conseil : dans les réglages d'Android, « Synthèse vocale », choisis le moteur Google et télécharge la voix française haute qualité.</p>
    </div>
  );
}
