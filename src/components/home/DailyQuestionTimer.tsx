'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {NATIONAL_COPY,type NationalLanguage} from '@/lib/national-copy';
export default function DailyQuestionTimer({endsAt,language}:{endsAt:string;language:NationalLanguage}){
 const router=useRouter(),t=NATIONAL_COPY[language];const [remaining,setRemaining]=useState<number|null>(null);
 useEffect(()=>{let refreshed=false;const tick=()=>{const s=Math.max(0,Math.ceil((Date.parse(endsAt)-Date.now())/1000));setRemaining(s);if(s===0&&!refreshed){refreshed=true;router.refresh();}};tick();const id=window.setInterval(tick,1000);return()=>window.clearInterval(id);},[endsAt,router]);
 if(remaining===null)return <p className="text-sm text-slate-600">{t.closes}: …</p>;
 if(remaining===0)return <p className="font-semibold text-slate-600">{t.ended}</p>;
 const parts=[[Math.floor(remaining/86400),t.days],[Math.floor(remaining%86400/3600),t.hours],[Math.floor(remaining%3600/60),t.minutes],[remaining%60,t.seconds]] as const;
 return <div><p className="mb-2 text-xs font-medium text-emerald-800">{t.closes}</p><div className="grid grid-cols-4 gap-2" role="timer" aria-label={t.closes}>{parts.map(([n,label])=><div className="rounded-lg border border-emerald-100 bg-white px-1 py-2 text-center" key={label}><span className="block text-xl font-bold tabular-nums text-emerald-950">{String(n).padStart(2,'0')}</span><span className="text-xs text-slate-600">{label}</span></div>)}</div></div>;
}
