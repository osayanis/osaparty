"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { CodeSlots, Home, Island, Shell, pill, useNotices } from "@/components/osa/Kit";
import HomeScene from "@/components/HomeScene";

export default function Page() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState<null | "create" | "join">(null);
  const [shake, setShake] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const { notice, notify } = useNotices();

  // Le pseudo est mémorisé d'une visite à l'autre.
  useEffect(() => {
    try { const n = localStorage.getItem("osaparty:name"); if (n) { setUsername(n); } } catch {}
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

  return (
    <Shell app="osaparty" island={<Island title="OsaParty" notice={notice} />}>
      <Home title="Écoutez ensemble." lead="La même chanson à la même seconde, avec les paroles, le chat et un blind test." scene={<HomeScene />} hint="Touche quelqu'un pour envoyer une réaction.">
        <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }} className="max-w-[420px]">
          <label htmlFor="pseudo" className="block font-semibold mb-2.5">Ton pseudo</label>
          <input
            id="pseudo" ref={nameRef} value={username} maxLength={24} autoComplete="nickname"
            onChange={(e) => setUsername(e.target.value.slice(0, 24))}
            onKeyDown={(e) => { if (e.key === "Enter") createRoom(); }}
            className="w-full h-[52px] px-4 rounded-[14px] bg-white/[0.06] border border-white/[0.14] text-lg font-semibold outline-none focus:border-white transition-colors"
          />
        </motion.div>
        <button onClick={createRoom} disabled={!!loading} className={`${pill(true, true)} mt-4`}>
          {loading === "create" && <Loader2 className="w-4 h-4 animate-spin" />}{loading === "create" ? "Création…" : "Créer un salon"}
        </button>
        <div className="mt-8 pt-7 border-t border-white/10 max-w-[420px]">
          <p className="font-semibold mb-3.5">On t'a donné un code ?</p>
          <CodeSlots numeric value={roomId} onChange={(v) => { setRoomId(v); if (v.length === 6 && username.trim()) joinRoom(v); }} />
          <button onClick={() => joinRoom()} disabled={roomId.length !== 6 || !!loading} className={`${pill()} mt-4`}>
            {loading === "join" && <Loader2 className="w-4 h-4 animate-spin" />}Rejoindre
          </button>
        </div>
        <p className="mt-7 text-sm font-medium text-white/55 max-w-[44ch]">La musique vient d'Apple Music, sur un Mac avec <a href="https://notch.osalabs.fr" className="text-white underline underline-offset-4 decoration-white/40">OsaNotch</a>. Les autres n'ont rien à installer.</p>
      </Home>
    </Shell>
  );
}
