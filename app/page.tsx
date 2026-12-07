 "use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [mode,setMode] = useState<"link"|"pin">("link");
  const [token,setToken] = useState("");
  const [name,setName] = useState("");
  const [pin,setPin] = useState("");
  const [result,setResult] = useState<{recipient:string}|null>(null);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const incomingToken = params.get("token");
    if (incomingToken) {
      setToken(incomingToken);
      setMode("link");
    }
  }, []);

  async function reveal(e:React.FormEvent) {
    e.preventDefault(); setError(""); setResult(null); setLoading(true);
    try {
      const res = await fetch("/api/reveal", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(mode==="link"?{token}:{name,pin})});
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || "We couldn't verify your details.");
      setResult({recipient:data.recipient});
    } catch(err) { setError(err instanceof Error?err.message:"Something went wrong."); }
    finally { setLoading(false); }
  }

  return <main className="shell">
    <div className="topline"><div className="brand">✳ Family traditions</div><div className="season">THE 2026 EDITION · LAGOS</div></div>
    <section className="hero"><div className="eyebrow">A little Christmas magic</div><h1>Family Secret<br/>Santa 2026</h1><div className="ornament">✦ ❄ ✦</div><p>The joy is in the giving, the fun is in the surprise. Find out who you’ll be making smile this Christmas.</p></section>
    <div className="grid">
      <section className="panel"><h2>Your Secret Santa reveal</h2><p className="sub">Use your personal reveal link or your name and PIN to discover who you’re gifting. Keep it a secret!</p>
        <div className="row" style={{marginBottom:16}}><button className={mode==="link"?"":"secondary"} onClick={()=>{setMode("link");setError("");setResult(null)}}>Personal link</button><button className={mode==="pin"?"":"secondary"} onClick={()=>{setMode("pin");setError("");setResult(null)}}>Name + PIN</button></div>
        <form onSubmit={reveal}>
          {mode==="link"?<div className="field"><label>Personal reveal token</label><input value={token} onChange={e=>setToken(e.target.value)} placeholder="Paste the private link token" required/></div>:<>
            <div className="field"><label>Your full name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your registered name" required/></div>
            <div className="field"><label>Your private PIN</label><input value={pin} onChange={e=>setPin(e.target.value)} placeholder="Enter your PIN" inputMode="numeric" type="password" required/></div>
          </>}
          <button className="full" disabled={loading}>{loading?"Checking…":"Reveal my recipient ✨"}</button>
        </form>
        {error&&<div className="message error">{error}</div>}
        {result&&<div className="recipient"><div className="eyebrow">Your Secret Santa recipient is</div><div className="name">{result.recipient}</div><p className="small">Keep this name under wraps. The magic is in the surprise!</p></div>}
      </section>
      <aside className="panel"><h2>How it works</h2><p className="sub">A few simple steps to keep the family tradition merry and fair.</p>
        <div className="participant"><div><strong>01 · Get your access details</strong><div className="small">Receive your personal link or PIN from the organiser.</div></div><span className="tag">Private</span></div>
        <div className="participant"><div><strong>02 · Reveal your person</strong><div className="small">Only your own recipient is shown when you verify.</div></div><span className="tag">One reveal</span></div>
        <div className="participant"><div><strong>03 · Keep the secret</strong><div className="small">Choose something thoughtful and enjoy the surprise.</div></div><span className="tag">🎁</span></div>
        <div className="divider"></div><p className="small">The organiser checks that every participant has one recipient and that family surname restrictions are respected before the draw is released.</p>
      </aside>
    </div>
    <div className="footer">MADE WITH LOVE · FAMILY SECRET SANTA 2026<div style={{marginTop:12}}><a className="button secondary" href="/admin">Admin</a></div></div>
  </main>;
}
