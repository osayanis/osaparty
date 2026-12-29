"use client";

import { FONT, Scene, box, clamp, clip, ease, mascot, phone, shadow, type C, type SceneApi } from "./osa/scene";

// Trois téléphones, trois personnes, la même seconde. Toucher quelqu'un envoie sa réaction aux autres.
const W = 760, H = 560, X = [146, 380, 614], BEAT = 60 / 104;
const LINES = [["Tu", "lances", "un", "son"], ["on", "l'entend", "tous"], ["à", "la", "même", "seconde"], ["même", "à", "l'autre", "bout"]];
type R = { from: number; to: number; kind: number; t0: number };

function shape(c: C, x: number, y: number, s: number, kind: number) {
  c.save(); c.translate(x, y); c.scale(s / 20, s / 20); c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.beginPath();
  if (kind === 0) { c.moveTo(0, 8); c.bezierCurveTo(-14, -2, -8, -11, 0, -4.5); c.bezierCurveTo(8, -11, 14, -2, 0, 8); c.fill(); }
  else if (kind === 1) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.2 : 10, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  else { c.ellipse(-3, 6, 4, 3.2, -0.3, 0, 7); c.fill(); c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0.4, 5.4); c.lineTo(0.4, -9); c.quadraticCurveTo(6, -7, 7, -2); c.stroke(); }
  c.restore();
}

function make(): SceneApi {
  const list: R[] = []; const joy = [-9, -9, -9]; let now = 0, next = 2.6, n = 0, gaze = 0;
  const react = (from: number) => { const kind = n++ % 3; joy[from] = now; for (let to = 0; to < 3; to++) if (to !== from) list.push({ from, to, kind, t0: now }); };
  const who = (x: number) => X.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(X[b] - x) ? i : b), 0);
  return {
    hit: (x, y) => Math.abs(x - X[who(x)]) < 80 && y > 20,
    down: (x) => { react(who(x)); next = now + 4; },
    move: (x) => { gaze = clamp((x - 380) / 380, -1, 1); },
    frame(c, t) {
      now = t; if (t > next) { react([1, 0, 2][n % 3]); next = t + 3.4; }
      const beat = t / BEAT, line = Math.floor(beat / 6) % LINES.length, inLine = beat % 6, song = (t % 60) / 60;
      const kick = Math.pow(1 - (beat % 1), 3);
      X.forEach((x, i) => {
        const s = phone(c, x - 77, 24, 154, 316);
        clip(c, s, 20, () => {
          const cx = s.x + s.w / 2, cy = s.y + 88;
          box(c, s.x + 14, s.y + 28, s.w - 28, s.w - 28, 14, "#1c1c22");
          c.save(); c.translate(cx, cy + 6); c.rotate(t * 0.6);
          for (let r = 5; r > 0; r--) { c.fillStyle = r % 2 ? "#f4f4f4" : "#1c1c22"; c.beginPath(); c.arc((r - 5) * 1.6, 0, r * 8.6 + kick * 1.6, 0, 7); c.fill(); }
          c.restore();
          // La parole en cours s'allume mot par mot.
          const L = LINES[line], a = ease(inLine / 0.6) * (1 - clamp((inLine - 5.5) / 0.5, 0, 1));
          c.font = `700 16px ${FONT}`; c.textBaseline = "alphabetic"; c.textAlign = "left";
          const rows: string[][] = [[]]; for (const w of L) { const r = rows[rows.length - 1]; if (r.length && c.measureText([...r, w].join(" ")).width > s.w - 30) rows.push([w]); else r.push(w); }
          let k = 0; rows.forEach((r, j) => { let px = s.x + 15; r.forEach((w) => { const on = clamp((inLine - 0.4 - k * 1.05) * 3, 0, 1); c.fillStyle = `rgba(255,255,255,${(0.32 + on * 0.68) * a})`; c.fillText(w, px, s.y + 190 + j * 21); px += c.measureText(w + " ").width; k++; }); });
          box(c, s.x + 15, s.y + 240, s.w - 30, 4, 2, "rgba(255,255,255,.18)"); box(c, s.x + 15, s.y + 240, (s.w - 30) * song, 4, 2, "#fff");
          c.fillStyle = "#fff"; box(c, cx - 7, s.y + 262, 5, 18, 2, "#fff"); box(c, cx + 2, s.y + 262, 5, 18, 2, "#fff");
          for (const d of [-1, 1]) { c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.moveTo(cx + d * 30, s.y + 264); c.lineTo(cx + d * 42, s.y + 271); c.lineTo(cx + d * 30, s.y + 278); c.fill(); }
        });
        const sw = Math.sin(beat * Math.PI), hop = Math.abs(Math.sin(beat * Math.PI)) * 9, up = t - joy[i] < 0.9;
        shadow(c, x, 507, 46 - hop); mascot(c, x, 503 - hop, 98, { t: t + i, tilt: sw * 0.09, phones: true, look: gaze || sw * 0.4, squash: hop < 1.6 ? 0.05 : 0, joy: up || i === 1, up: up ? 1 : 0.12 + kick * 0.16 });
      });
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i], k = (t - r.t0) / 0.95; if (k > 1.5) { list.splice(i, 1); continue; }
        const q = clamp(k, 0, 1), e = q * q * (3 - 2 * q), x = X[r.from] + (X[r.to] - X[r.from]) * e, y = 396 - 4 * 62 * q * (1 - q) * (Math.abs(r.to - r.from) > 1 ? 1.6 : 1);
        c.globalAlpha = clamp((1.5 - k) * 2, 0, 1) * clamp(q * 8, 0, 1); shape(c, x, k > 1 ? y - (k - 1) * 44 : y, 27 + Math.sin(q * Math.PI) * 9, r.kind); c.globalAlpha = 1;
        if (k >= 1 && t - joy[r.to] > 1.2) joy[r.to] = t;
      }
    },
  };
}

export default function HomeScene() {
  return <Scene w={W} h={H} make={make} label="Trois personnes écoutent la même chanson, calées sur la même seconde." />;
}
