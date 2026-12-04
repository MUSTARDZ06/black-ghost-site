"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

// noindex/follow:false lives in app/ghost/layout.tsx (server component); no public links.

const OWNER_READY = "ghost_owner_ready";
const OWNER_NAME = "ghost_owner_name";
const OWNER_PASS = "ghost_owner_passcode";
const MIN = 4;

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onend: (() => void) | null;
}

interface SpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

type SpeechRecognitionCtor = new () => Recognition;

function rawGet(k: string): string {
  try { return localStorage.getItem(k) || ""; } catch { return ""; }
}
function rawSet(k: string, v: string): void {
  try { localStorage.setItem(k, v); } catch { /* ignore */ }
}
function sanitize(s: string): string {
  return s.replace(/<[^>]*>/g, "").replace(/[\u0000-\u001F\u007F-\u009F]/g, " ").trim().slice(0, 1000);
}
function getSR(): SpeechRecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default function GhostPage() {
  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState("");
  const [setupName, setSetupName] = useState("");
  const [setupPass, setSetupPass] = useState("");
  const [setupPass2, setSetupPass2] = useState("");
  const [setupErr, setSetupErr] = useState("");
  const [lockPass, setLockPass] = useState("");
  const [lockErr, setLockErr] = useState("");
  const [ownerPass, setOwnerPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [input, setInput] = useState("");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [thinking, setThinking] = useState(false);
  const [status, setStatus] = useState("");
  const [sentinel, setSentinel] = useState("");

  const isSetup = useMemo(() => rawGet(OWNER_READY) === "true" && rawGet(OWNER_NAME).length > 0 && rawGet(OWNER_PASS).length >= MIN, [mounted, unlocked]);

  useEffect(() => {
    setMounted(true);
    setName(sanitize(rawGet(OWNER_NAME)));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key || "").toLowerCase() === "l") { e.preventDefault(); setUnlocked(false); setOwnerPass(""); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.92; u.pitch = 0.94; u.volume = 1;
      const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
      voices.sort((a, b) => {
        const score = (v: SpeechSynthesisVoice) => (v.name.toLowerCase().includes("natural") ? 4 : 0) + (/andrew|brian|guy|male/.test(v.name.toLowerCase()) ? 3 : 0) + (v.lang.toLowerCase() === "en-us" ? 1 : 0);
        return score(b) - score(a);
      });
      if (voices[0]) u.voice = voices[0];
      window.speechSynthesis.speak(u);
    } catch { /* ignore */ }
  }, []);

  const callGhost = useCallback(async (message: string) => {
    const pass = ownerPass || rawGet(OWNER_PASS);
    setThinking(true);
    try {
      const res = await fetch("/api/ghost-call", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-ghost-call-secret": pass },
        body: JSON.stringify({ message, source: "ghost-owner", ownerOnly: true }),
      });
      const data: unknown = await res.json().catch(() => null);
      const spoken = typeof data === "object" && data !== null && "spokenResponse" in data && typeof (data as { spokenResponse?: unknown }).spokenResponse === "string"
        ? (data as { spokenResponse: string }).spokenResponse
        : `Status ${res.status}. No remote action claimed.`;
      setReply(spoken);
      speak(spoken);
      return res.ok;
    } catch {
      const msg = "Couldn't reach GHOST. No rush, Boss—try again whenever you're ready.";
      setReply(msg); speak(msg); return false;
    } finally { setThinking(false); }
  }, [ownerPass, speak]);

  const checkStatus = useCallback(async () => {
    const pass = ownerPass || rawGet(OWNER_PASS);
    try {
      const res = await fetch("/api/ghost-call", { headers: { "x-ghost-call-secret": pass }, cache: "no-store" });
      setStatus(`GET /api/ghost-call → ${res.status}`);
    } catch { setStatus("GET /api/ghost-call → unreachable"); }
  }, [ownerPass]);

  const checkSentinel = useCallback(async () => {
    try {
      const res = await fetch("/api/sentinel", { cache: "no-store" });
      const data: unknown = await res.json().catch(() => null);
      const ok = typeof data === "object" && data !== null && "ok" in data ? Boolean((data as { ok?: unknown }).ok) : false;
      setSentinel(`/api/sentinel → ${res.status} ok=${ok}`);
    } catch { setSentinel("/api/sentinel → unreachable"); }
  }, []);

  const listen = useCallback(async () => {
    const SR = getSR();
    if (!SR) { setTranscript("SpeechRecognition unsupported. Tap-to-type still works."); return; }
    try {
      const rec = new SR();
      rec.lang = "en-US"; rec.continuous = false; rec.interimResults = true;
      rec.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript || "";
        setTranscript(text.trim());
      };
      rec.onend = () => {};
      rec.start();
    } catch { setTranscript("Mic permission / speech unavailable. No harm done."); }
  }, []);

  const setup = () => {
    if (!sanitize(setupName)) { setSetupErr("Please enter your name."); return; }
    if (setupPass.length < MIN) { setSetupErr("Password must be at least 4 characters."); return; }
    if (setupPass !== setupPass2) { setSetupErr("Passwords do not match."); return; }
    rawSet(OWNER_NAME, sanitize(setupName)); rawSet(OWNER_PASS, setupPass); rawSet(OWNER_READY, "true");
    setName(sanitize(setupName)); setOwnerPass(setupPass); setUnlocked(true); setSetupErr("");
    speak(`Hey ${sanitize(setupName)}, take your time, man. No rush today.`);
  };

  const unlock = () => {
    if (lockPass !== rawGet(OWNER_PASS)) { setLockErr("Incorrect owner password."); return; }
    setOwnerPass(lockPass); setUnlocked(true); setLockErr("");
  };

  if (!mounted) return <main className="g"><p>Loading…</p></main>;

  return (
    <main className={`g ${thinking ? "thinking" : ""}`}>
      <style>{`
        .g{min-height:100vh;background:#000;color:#fff;padding:16px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
        .wrap{max-width:980px;margin:0 auto;display:grid;gap:14px}
        .island{position:sticky;top:8px;z-index:10;border:1px solid rgba(255,255,255,.2);background:#000;border-radius:9999px;padding:10px 14px;display:flex;gap:10px;align-items:center;justify-content:center;min-height:56px}
        .island.thinking{outline:2px solid transparent;box-shadow:0 0 0 1px #4285F4,0 0 18px 2px rgba(155,114,203,.35)}
        .wave{display:flex;gap:3px;align-items:center}.wave i{display:block;width:3px;height:6px;background:#fff;border-radius:9999px;animation:bar 1s ease-in-out infinite}.wave i:nth-child(2n){animation-delay:.1s}.wave i:nth-child(3n){animation-delay:.2s}
        @keyframes bar{50%{height:18px}}
        .card{border:1px solid rgba(255,255,255,.2);background:#0A0A0A;border-radius:20px;padding:18px;display:grid;gap:10px}
        input,textarea{background:#000;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:12px;width:100%;font:inherit}
        button{background:#fff;color:#000;border:0;border-radius:9999px;padding:12px 16px;font-weight:700;cursor:pointer}
        .ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.2)}
        .muted{color:rgba(255,255,255,.65);font-size:13px}.err{color:#fff;font-size:13px}
        .orb{width:62px;height:62px;border-radius:9999px;border:1px solid rgba(255,255,255,.22);background:#000;color:#fff;padding:0}
        @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
      `}</style>

      <div className="wrap">
        <div className={`island ${thinking ? "thinking" : ""}`}>
          <span style={{ width: 8, height: 8, borderRadius: 9999, background: "#fff" }} />
          <strong style={{ letterSpacing: ".18em" }}>GHOST</strong>
          {thinking && <span className="wave"><i /><i /><i /><i /><i /><i /></span>}
          <span className="muted" style={{ maxWidth: "55%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{transcript || reply || "owner only"}</span>
        </div>

        {!unlocked && !isSetup && (
          <section className="card">
            <h1>GHOST</h1>
            <p className="muted">Private owner-only. Create your own password (min 4). No public links. No default hardcoded owner code.</p>
            <input value={setupName} onChange={(e) => setSetupName(e.target.value)} placeholder="Your name" autoComplete="name" />
            <input type={showPass ? "text" : "password"} value={setupPass} onChange={(e) => setSetupPass(e.target.value)} placeholder="Create password" autoComplete="new-password" />
            <input type={showPass ? "text" : "password"} value={setupPass2} onChange={(e) => setSetupPass2(e.target.value)} placeholder="Confirm password" autoComplete="new-password" />
            <button className="ghost" type="button" onClick={() => setShowPass(!showPass)}>{showPass ? "Hide" : "Show"}</button>
            <p className="err">{setupErr}</p>
            <button type="button" onClick={setup}>Save &amp; Enter</button>
          </section>
        )}

        {!unlocked && isSetup && (
          <section className="card">
            <h1>Locked</h1>
            <p className="muted">Owner only. `Ctrl+L` locks. Server also requires GHOST_OWNER_PASSCODE or GHOST_CALL_SECRET.</p>
            <input type={showPass ? "text" : "password"} value={lockPass} onChange={(e) => setLockPass(e.target.value)} placeholder="Owner password" autoComplete="current-password" />
            <button className="ghost" type="button" onClick={() => setShowPass(!showPass)}>{showPass ? "Hide" : "Show"}</button>
            <p className="err">{lockErr}</p>
            <button type="button" onClick={unlock}>Unlock</button>
          </section>
        )}

        {unlocked && (
          <>
            <section className="card">
              <h2>{name ? `Hey ${name}, take your time, man.` : "Hey, take your time, man."}</h2>
              <p className="muted">Calm English. No rush today. Owner-only. No remote action claimed.</p>
              <button className="orb" type="button" onClick={listen} aria-label="Tap to speak">Tap</button>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or speak..." />
              <div className="muted">{transcript}</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" onClick={() => { if (input.trim()) { void callGhost(sanitize(input)); setInput(""); } }}>Send</button>
                <button className="ghost" type="button" onClick={listen}>Listen once</button>
                <button className="ghost" type="button" onClick={() => speak("All taken care of, Boss. Done and dusted. Grab a sip of your coffee.")}>Speak test</button>
                <button className="ghost" type="button" onClick={checkStatus}>GET status</button>
                <button className="ghost" type="button" onClick={checkSentinel}>Check sentinel</button>
              </div>
              <p className="muted">{status}</p><p className="muted">{sentinel}</p>
              <div className="card"><strong>GHOST</strong><p>{reply}</p></div>
              <button className="ghost" type="button" onClick={() => { setUnlocked(false); setOwnerPass(""); }}>Lock</button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
