"use client";

// L'accueil d'OsaParty : le disque tourne à gauche, le téléphone suit au même instant.
import { useEffect, useRef, useState, type PointerEvent as Ptr, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, SkipForward } from "lucide-react";
import Mascot, { type Mood } from "./osa/Mascot";
import { Hero, Tel, fly } from "./osa/Kit";

const LEN = 24;
const SONGS = [
  { name: "Minuit rose", lit: ["#ff3f93", "#8a3cff"], bg: "linear-gradient(160deg, #ffb3d1, #ff4f9a 45%, #7a2bff)", art: <><circle cx="60" cy="46" r="22" fill="#fff1c9" /><path d="M0 78q30-20 60 0t60 0v42H0z" fill="#5a16c9" fillOpacity=".75" /><path d="M0 94q30-16 60 0t60 0v26H0z" fill="#2c0a78" fillOpacity=".8" /></>, words: ["On monte le son", "toute la ville dort", "nous on danse encore", "jusqu'au matin", "tous ensemble", "au même instant"] },
  { name: "Plein été", lit: ["#ff8a1f", "#ff3d6e"], bg: "linear-gradient(160deg, #ffe08a, #ff9d3c 50%, #ff4b5c)", art: <>{[52, 40, 28, 16].map((r, i) => <circle key={r} cx="60" cy="66" r={r} fill={["#ffd25e", "#ffb03a", "#ff7d3a", "#fff3cf"][i]} />)}</>, words: ["Les fenêtres ouvertes", "le bitume qui chauffe", "une chanson qui passe", "et tout le monde chante", "encore une fois", "plus fort"] },
  { name: "Grand bleu", lit: ["#1f8bff", "#00c2b8"], bg: "linear-gradient(160deg, #b8f1ff, #3aa8ff 48%, #1238c9)", art: <>{[34, 54, 74, 94].map((y, i) => <path key={y} d={`M-10 ${y}q17-16 35 0t35 0 35 0 35 0v80H-10z`} fill={["#8fe3ff", "#4fb9ff", "#2a7df0", "#1746c4"][i]} fillOpacity=".85" />)}</>, words: ["Respire avec moi", "la vague revient", "on se laisse porter", "loin du bruit", "loin de tout", "mais pas tout seuls"] },
];

export default function HomeScene({ mood, say, holding, children }: { mood: Mood; say: string | null; holding: "note" | null; children: ReactNode }) {
  const [n, setN] = useState(0), [on, setOn] = useState(true), [line, setLine] = useState(1);
  const disc = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement | null>(null), who = useRef<HTMLDivElement>(null), tel = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement | null>(null);
  const S = useRef({ t: 6, rot: 0, grab: null as null | number, on: true });
  S.current.on = on;
  const song = SONGS[n];

  useEffect(() => {
    let raf = 0, last = 0, shown = -1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0, s = S.current; last = now;
      if (s.on && s.grab === null && !still) { s.t += dt; s.rot += dt * 200; if (s.t >= LEN) { s.t = 0; setN((x) => (x + 1) % SONGS.length); } }
      if (disc.current) disc.current.style.transform = `rotate(${s.rot}deg)`;
      if (bar.current) bar.current.style.transform = `scaleX(${s.t / LEN})`;
      const l = Math.floor((s.t / LEN) * 6) % 6; if (l !== shown) { shown = l; setLine(l); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // La lumière de la page suit la pochette.
  useEffect(() => { const o = root.current?.closest<HTMLElement>(".osa"); o?.style.setProperty("--lit", song.lit[0]); o?.style.setProperty("--lit2", song.lit[1]); }, [song]);

  // Des cœurs partent du téléphone vers la mascotte.
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (document.hidden || window.scrollY > 300 || !layer.current || !tel.current || !who.current) return;
      const h = document.createElement("span"); h.style.width = "28px";
      h.innerHTML = '<svg viewBox="0 0 24 22" style="display:block;width:100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))"><path d="M12 21C4 14.500 1 11 1 6.800A5.800 5.800 0 0 1 12 4a5.800 5.800 0 0 1 11 2.800C23 11 20 14.500 12 21z" fill="#ff5c9e"/></svg>';
      fly(layer.current, h, tel.current, who.current, { ms: 1300, up: 60, spin: -30, s0: 1.2, s1: 0.3, ease: "ease-in-out" });
    }, 2600);
    return () => clearInterval(t);
  }, [on]);

  const angle = (e: Ptr<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  const next = () => { S.current.t = 0; setN((n + 1) % SONGS.length); setOn(true); };
  return (
    <Hero
      title="Écoutez ensemble." tone="En même temps." lead="La même musique, à la même seconde, chez chacun. Avec les paroles, le chat et le blind test."
      over={<div ref={(el) => { layer.current = el; root.current = el; }} className="osa-fly" aria-hidden="true" />}
      mascot={<div className="relative"><div ref={who} className="absolute left-1/2 -translate-x-1/2 top-10 w-6 h-6" /><Mascot size={122} mood={mood === "idle" && on ? "dance" : mood} say={say} holding={holding} bubble="top" /></div>}
      left={
        <div className="osa-deck">
          <div className="osa-disc" role="img" aria-label="Le disque : fais-le tourner pour avancer dans le morceau, le téléphone suit."
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); S.current.grab = angle(e); }}
            onPointerMove={(e) => { const s = S.current; if (s.grab === null) return; const a = angle(e); let d = a - s.grab; if (d > 180) d -= 360; if (d < -180) d += 360; s.grab = a; s.rot += d; s.t = Math.max(0, Math.min(LEN - 0.05, s.t + d / 60)); }}
            onPointerUp={() => { S.current.grab = null; }} onPointerCancel={() => { S.current.grab = null; }}>
            <i />
            <div ref={disc} className="absolute inset-0">
              <span className="absolute inset-[29%] rounded-full overflow-hidden" style={{ background: song.bg, boxShadow: "0 0 0 .8cqw #08080b" }}><svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">{song.art}</svg></span>
            </div>
            <b />
            <span className="absolute inset-[48%] rounded-full bg-[#e9e9ee]" />
          </div>
          <svg className="osa-arm" viewBox="0 0 40 160" style={{ transform: on ? "rotate(17deg)" : "rotate(-4deg)" }} aria-hidden="true"><circle cx="25" cy="19" r="14" fill="#2b2b34" stroke="#6d6d7b" strokeWidth="2" /><path d="M25 19v92l-9 24" fill="none" stroke="#d9d9e2" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><rect x="8" y="130" width="13" height="20" rx="3" fill="#f3f3f7" transform="rotate(20 14 140)" /><circle cx="25" cy="19" r="5" fill="#d9d9e2" /></svg>
        </div>
      }
      right={
        <div ref={tel} className="mx-auto w-[54%] min-w-[66px]"><Tel>
          <AnimatePresence initial={false}><motion.div key={n} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} style={{ background: `linear-gradient(rgba(8,6,20,.42), rgba(8,6,20,.7)), ${song.bg}` }} /></AnimatePresence>
          <div className="absolute inset-0 flex flex-col items-center text-center" style={{ padding: "11cqh 9cqw 6cqh" }}>
            <span className="block w-[66%] aspect-square overflow-hidden shrink-0" style={{ background: song.bg, borderRadius: "9cqw", boxShadow: "0 6cqw 12cqw -4cqw #000" }}><svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">{song.art}</svg></span>
            <b className="font-bold leading-tight" style={{ fontSize: "10cqw", marginTop: "4.5cqw" }}>{song.name}</b>
            <div className="w-full rounded-full bg-white/25 overflow-hidden" style={{ height: "1.8cqw", marginTop: "4.5cqw" }}><div ref={bar} className="h-full bg-white origin-left" /></div>
            <div className="flex-1 w-full flex flex-col justify-center overflow-hidden" style={{ gap: "2.4cqw" }}>
              {[0, 1, 2].map((d) => { const w = song.words[(line + d) % 6]; return <motion.span key={`${n}-${(line + d) % 6}`} layout transition={{ type: "spring", stiffness: 300, damping: 30 }} className="block font-bold leading-[1.12]" style={{ fontSize: "9.2cqw", color: d ? "rgba(255,255,255,.45)" : "#fff" }}>{w}</motion.span>; })}
            </div>
            <div className="flex items-center" style={{ gap: "7cqw" }}>
              <button type="button" onPointerDown={() => setOn(!on)} onClick={(e) => { if (e.detail === 0) setOn(!on); }} aria-label={on ? "Mettre la démonstration en pause" : "Relancer la démonstration"} className="rounded-full bg-white text-black grid place-items-center active:scale-90 transition" style={{ width: "25cqw", height: "25cqw" }}>{on ? <Pause className="w-1/2 h-1/2" fill="currentColor" strokeWidth={0} /> : <Play className="w-1/2 h-1/2 translate-x-[8%]" fill="currentColor" strokeWidth={0} />}</button>
              <button type="button" onPointerDown={next} onClick={(e) => { if (e.detail === 0) next(); }} aria-label="Morceau suivant, démonstration" className="grid place-items-center active:scale-90 transition" style={{ width: "20cqw", height: "20cqw" }}><SkipForward className="w-3/4 h-3/4" fill="currentColor" /></button>
            </div>
          </div>
        </Tel></div>
      }
    >
      {children}
    </Hero>
  );
}
