'use client';
import { useEffect,useState } from 'react';
import { useSession,signIn } from 'next-auth/react';
import { Eye,Heart,MessageCircle,Share2 } from 'lucide-react';
type Stats={views:number;likes:number;commentCount:number;liked:boolean;comments:{id:string;body:string;createdAt:string;name:string}[]};
export default function ArticleEngagement({slug,title}:{slug:string;title:string}){
 const {data:session,status}=useSession();
 const [stats,setStats]=useState<Stats|null>(null),[body,setBody]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const url='/api/articles/'+encodeURIComponent(slug)+'/engagement';
 useEffect(()=>{
  let alive=true,ready=false,recorded=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const schedule=()=>{clearTimeout(timer);if(ready&&!recorded&&document.visibilityState==='visible')timer=setTimeout(async()=>{recorded=true;try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'view'})});if(r.ok&&alive)setStats(await r.json());}catch{}},5000);};
  fetch(url,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();const s=await r.json();if(alive){setStats(s);ready=true;schedule();}}).catch(()=>{if(alive)setMessage('Engagement temporarily unavailable.');});
  document.addEventListener('visibilitychange',schedule);
  return()=>{alive=false;clearTimeout(timer);document.removeEventListener('visibilitychange',schedule);};
 },[url]);
 async function act(data:object){setBusy(true);setMessage('');try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw Error(result.error||'Try again');if(result.pending){setBody('');setMessage(result.message);}else setStats(result);}catch(e){setMessage(e instanceof Error?e.message:'Try again');}finally{setBusy(false);}}
 async function share(){const link='https://janpoll.in/articles/'+encodeURIComponent(slug);try{if(navigator.share){await navigator.share({title,url:link});return;}await navigator.clipboard.writeText(link);setMessage('Article link copied.');}catch(e){if((e as Error).name!=='AbortError')setMessage('Copy the link below to share.');}}
 const link='https://janpoll.in/articles/'+encodeURIComponent(slug);
 return <section className="mt-8 border-t border-emerald-100 pt-6" aria-label="Article engagement">
 <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
 <span className="inline-flex items-center gap-2"><Eye size={18} aria-hidden/> {stats?.views??'—'} views</span>
 <button type="button" disabled={!stats||busy} aria-pressed={stats?.liked??false} onClick={()=>act({action:'like',liked:!stats?.liked})} className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 disabled:opacity-50"><Heart size={18} fill={stats?.liked?'currentColor':'none'} aria-hidden/> {stats?.likes??'—'} likes</button>
 <a href="#article-comments" className="inline-flex items-center gap-2"><MessageCircle size={18} aria-hidden/> {stats?.commentCount??'—'} comments</a>
 <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-800 px-4 text-white"><Share2 size={18} aria-hidden/> Share</button>
 <a className="text-emerald-800 underline" href={'https://wa.me/?text='+encodeURIComponent(title+' '+link)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
 </div>
 <p className="mt-2 text-xs text-slate-500">Views and likes are browser-based estimates, not verified unique people.</p>
 <div id="article-comments" className="mt-6 scroll-mt-28"><h2 className="text-xl font-semibold text-emerald-950">Comments / टिप्पणियाँ</h2>
 {session?.user?.id?<form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();void act({action:'comment',body});}}><label className="block text-sm" htmlFor="article-comment">Your comment</label><textarea id="article-comment" className="w-full rounded-xl border p-3" rows={4} minLength={2} maxLength={1000} value={body} onChange={e=>setBody(e.target.value)} required/><button disabled={busy||body.trim().length<2} className="rounded-xl bg-emerald-800 px-4 py-3 text-white disabled:opacity-50">Submit comment</button><p className="text-xs text-slate-500">Comments appear after admin approval. Your display name is public; email is not.</p></form>:<button disabled={status==='loading'} onClick={()=>signIn('google',{callbackUrl:location.pathname+'#article-comments'})} className="mt-4 rounded-xl border border-emerald-700 px-4 py-3 text-emerald-900">Sign in with Google to comment</button>}
 <p role="status" className="mt-3 text-sm text-emerald-900">{message}</p><div className="mt-5 space-y-3">{stats?.comments.map(c=><article key={c.id} className="rounded-xl border p-4"><p className="text-sm font-semibold">{c.name}</p><time className="text-xs text-slate-500" dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</time><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{c.body}</p></article>)}{stats&&stats.comments.length===0&&<p className="text-sm text-slate-500">No approved comments yet.</p>}</div>
 </div></section>;
}
