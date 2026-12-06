 "use client";
import { useEffect,useState } from "react";

type Person={id:string;name:string;family_group:string|null;access_token:string};
export default function Admin(){
 const [logged,setLogged]=useState(false),[password,setPassword]=useState(""),[people,setPeople]=useState<Person[]>([]);
 const [name,setName]=useState(""),[pin,setPin]=useState(""),[group,setGroup]=useState("");
 const [message,setMessage]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[drawn,setDrawn]=useState(false);
 const [links,setLinks]=useState(false);
 async function api(url:string,method="GET",body?:unknown){const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");return d;}
 async function load(){const d=await api("/api/admin/participants");setPeople(d.participants);setDrawn(d.drawn);}
 useEffect(()=>{api("/api/admin/participants").then(d=>{setLogged(true);setPeople(d.participants);setDrawn(d.drawn)}).catch(()=>{});},[]);
 async function login(e:React.FormEvent){e.preventDefault();setError("");try{await api("/api/admin/login","POST",{password});setLogged(true);await load();}catch(e){setError(e instanceof Error?e.message:"Login failed");}}
 async function add(e:React.FormEvent){e.preventDefault();setError("");setMessage("");try{await api("/api/admin/participants","POST",{name,pin,family_group:group||null});setName("");setPin("");setGroup("");setMessage("Participant added. Save their private reveal link and PIN.");await load();}catch(e){setError(e instanceof Error?e.message:"Could not add participant");}}
 async function remove(id:string){if(!confirm("Remove this participant? Existing assignments will be cleared."))return;try{await api("/api/admin/participants","DELETE",{id});setMessage("Participant removed.");await load();}catch(e){setError(e instanceof Error?e.message:"Could not remove participant");}}
 async function draw(){if(!confirm("Generate a new random draw? Any previous assignments will be replaced."))return;setBusy(true);setError("");setMessage("");try{const d=await api("/api/admin/draw","POST",{});setMessage(`Draw generated successfully for ${d.count} participants.`);await load();}catch(e){setError(e instanceof Error?e.message:"Draw failed");}finally{setBusy(false);}}
 async function logout(){await api("/api/admin/logout","POST",{});setLogged(false);setPassword("");}
 const base=typeof window!=="undefined"?window.location.origin:"";
 if(!logged)return <main className="shell"><div className="topline"><div className="brand">✳ Family traditions</div><a href="/">← Back to reveal</a></div><section className="hero"><div className="eyebrow">Organiser access</div><h1>Admin sign in</h1><p>Manage the guest list and create a fair, private family draw.</p></section><div style={{maxWidth:430,margin:"0 auto"}} className="panel"><form onSubmit={login}><div className="field"><label>Administrator password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></div><button className="full">Sign in securely</button></form>{error&&<div className="message error">{error}</div>}</div></main>;
 return <main className="shell"><div className="topline"><div className="brand">✳ Family traditions</div><a href="/">View participant page ↗</a></div>
 <div className="admin-head"><div><div className="eyebrow">2026 organiser dashboard</div><h1 style={{font:"600 38px 'Playfair Display'",color:"var(--green)",margin:"8px 0"}}>The nice list</h1><p className="sub" style={{margin:0}}>Manage participants, family groups and the big reveal.</p></div><button className="secondary" onClick={logout}>Sign out</button></div>
 <div className="stats"><div className="stat"><b>{people.length}</b><span>Participants</span></div><div className="stat"><b>{drawn?"Ready":"—"}</b><span>Draw status</span></div><div className="stat"><b>{people.filter(p=>p.family_group).length}</b><span>Manual family groups</span></div></div>
 <div className="grid">
 <section className="panel"><h2>Add a participant</h2><p className="sub">Enter the participant’s full name and a private PIN. Use the optional family group to block matches across different surnames (e.g. cousins with different surnames).</p>
 <form onSubmit={add}><div className="field"><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Amara Adeyemi" required/></div><div className="field"><label>Private PIN (4–12 characters)</label><input value={pin} onChange={e=>setPin(e.target.value)} minLength={4} maxLength={12} value={pin} onChange={e=>setPin(e.target.value)} required/></div><div className="field"><label>Optional family group</label><input value={group} onChange={e=>setGroup(e.target.value)} placeholder="e.g. Adeyemi family"/></div><button className="full">Add to the nice list</button></form>
 {message&&<div className="message success">{message}</div>}{error&&<div className="message error">{error}</div>}
 <div className="divider"></div><h2>Generate assignments</h2><p className="sub">The system checks every possible match before replacing the current draw. A draw is only saved if everyone can be matched.</p><button className="full" onClick={draw} disabled={busy||people.length<2}>{busy?"Checking every match…":"🎁 Generate random draw"}</button><p className="small" style={{marginTop:10}}>A new draw replaces all previous assignments. Share new access links only after generating.</p>
 </section>
 <section className="panel"><div className="row" style={{alignItems:"center"}}><h2 style={{flex:1}}>Participants</h2><span className="tag">{people.length} total</span></div><p className="sub">Same or similar surname tokens are automatically excluded. Add a family group to exclude participants with different surnames who are still related.</p>
 {people.length===0?<p className="small">No participants added yet.</p>:people.map(p=><div className="participant" key={p.id}><div style={{minWidth:0}}><strong>{p.name}</strong><div className="small">{p.family_group?`Family group: ${p.family_group}`:"Automatic surname matching"}</div></div><button className="danger" onClick={()=>remove(p.id)}>Remove</button></div>)}
 <div className="divider"></div><button className="secondary full" onClick={()=>setLinks(!links)}>{links?"Hide":"Show"} private access links</button>
 {links&&<div style={{marginTop:12}}>{people.map(p=><div className="participant" key={p.id} style={{display:"block"}}><strong>{p.name}</strong><div className="small" style={{wordBreak:"break-all",margin:"5px 0"}}>{base}/?token={p.access_token}</div><button className="secondary" onClick={()=>navigator.clipboard.writeText(`${base}/?token=${p.access_token}`)}>Copy reveal link</button></div>)}</div>}
 </section></div><div className="footer">ADMINISTRATOR AREA · KEEP ACCESS LINKS AND PINS CONFIDENTIAL</div>
 </main>;
}
