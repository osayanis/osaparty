"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Music } from "lucide-react";
import { type Mood } from "@/components/osa/Mascot";
import { CodeSlots, Half, Island, Pill, Shell, useNotices } from "@/components/osa/Kit";
import HomeScene from "@/components/HomeScene";

const ACCENT = "#f9a8d4";
const ACCENT2 = "#c4b5fd";

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState<null | "create" | "join">(null);
  const [hoverWhich, setHoverWhich] = useState<"create" | "join" | null>(null);
  const [focus, setFocus] = useState<"name" | "code" | null>(null);
  const [shake, setShake] = useState(0);
  const [greeted, setGreeted] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const { notice, notify } = useNotices();

  // Le pseudo est mémorisé d'une visite à l'autre.
  useEffect(() => {
    try { const n = localStorage.getItem("osaparty:name"); if (n) { setUsername(n); setGreeted(true); } } catch {}
  }, []);
  useEffect(() => { try { if (username.trim()) localStorage.setItem("osaparty:name", username.trim()); } catch {} }, [username]);

  const needName = () => {
    if (username.trim()) return false;
    setShake((n) => n + 1);
    notify("Choisis d'abord un pseudo", "✏️", "bad");
    nameRef.current?.focus();
    return true;
  };

  const go = (code: string, mode: "create" | "join") => {
    setLoading(mode);
    router.push(`/room/${code}?username=${encodeURIComponent(username.trim())}`);
  };
  const createRoom = () => {
    if (needName()) return;
    go(Math.floor(100000 + Math.random() * 900000).toString(), "create");
  };
  const joinRoom = (code = roomId) => {
    if (needName()) return;
    if (code.length !== 6) { notify("Le code fait 6 chiffres", "🔢", "bad"); return; }
    go(code, "join");
  };

  // ── La mascotte anime l'accueil ──
  const name = username.trim();
  let mood: Mood = "idle";
  let say: string | null = greeted && name ? `Re-salut ${name} !` : "Prêt pour la soirée ?";
  let holding: "note" | null = null;
  if (loading) { mood = "dance"; holding = "note"; say = "C'est parti !"; }
  else if (focus === "name") { mood = name ? "happy" : "think"; say = name ? `Enchanté ${name} !` : "Comment tu t'appelles ?"; }
  else if (focus === "code") { mood = "think"; say = "Je t'écoute…"; }
  else if (hoverWhich === "create") { mood = "excited"; holding = "note"; say = "On lance la musique ?"; }
  else if (hoverWhich === "join") { mood = "happy"; say = "Tape le code du salon"; }

  return (
    <Shell
      app="osaparty" accent={ACCENT} accent2={ACCENT2}
      island={<Island title="OsaParty" status="prêt" accent={ACCENT} live notice={notice} />}
      right={<Pill href="https://notch.osalabs.fr"><span className="hidden sm:inline">Diffuser avec</span> OsaNotch</Pill>}
    >
      <HomeScene mood={mood} say={say} holding={holding}>
        <Half onHover={(on) => setHoverWhich(on ? "create" : null)}>
          <motion.input
            key={shake} animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.4 }}
            ref={nameRef} value={username} maxLength={24} placeholder="Ton pseudo" aria-label="Ton pseudo" autoComplete="nickname" id="pseudo"
            onChange={(e) => { setUsername(e.target.value.slice(0, 24)); setGreeted(false); }}
            onFocus={() => setFocus("name")} onBlur={() => setFocus(null)}
            onKeyDown={(e) => { if (e.key === "Enter") { if (roomId.length === 6) joinRoom(); else createRoom(); } }}
            className="w-full max-w-[280px] h-[52px] rounded-full bg-white/[0.06] text-center text-[17px] font-semibold placeholder:text-white/55 outline-none transition-shadow"
            style={{ boxShadow: focus === "name" ? "0 0 0 1px var(--ac), 0 0 0 5px color-mix(in oklab, var(--ac) 22%, transparent)" : "inset 0 0 0 1px rgba(255,255,255,.12)" }}
          />
          <button onClick={createRoom} disabled={!!loading} className="osa-btn main">{loading === "create" ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : <Music className="w-[18px] h-[18px]" />} Lancer la soirée</button>
        </Half>
        <Half onHover={(on) => setHoverWhich(on ? "join" : null)}>
          <p className="font-semibold text-white/90">On t'a donné un code ?</p>
          <CodeSlots numeric value={roomId} onChange={(v) => { setRoomId(v); if (v.length === 6) joinRoom(v); }} onFocusChange={(f) => setFocus(f ? "code" : null)} />
          <button onClick={() => joinRoom()} disabled={roomId.length !== 6 || !!loading} className="osa-btn">{loading === "join" && <Loader2 className="w-4 h-4 animate-spin" />} Rejoindre</button>
        </Half>
      </HomeScene>
    </Shell>
  );
}
