import Link from 'next/link';
import { db } from '@/lib/db';
import { NATIONAL_COPY, nationalLanguage, nationalHref } from '@/lib/national-copy';
export const dynamic='force-dynamic';
export const metadata={title:'National Polls | JanPoll India',description:'Explore national public opinion polls across India.'};
export default async function NationalPolls({searchParams}:{searchParams:Promise<{lang?:string;page?:string}>}){
 const q=await searchParams;const language=nationalLanguage(q.lang);const t=NATIONAL_COPY[language];const n=Number(q.page);const page=Number.isSafeInteger(n)&&n>0?Math.min(n,10000):1;
 const where={scope:'NATIONAL' as const,stateCode:null,districtId:null,districtName:null,active:true,OR:[{dailyStartsAt:null},{dailyStartsAt:{lte:new Date()}}]};
 const polls=await db.poll.findMany({where,orderBy:[{createdAt:'desc'},{id:'asc'}],skip:(page-1)*20,take:21,select:{id:true,question:true,options:{select:{voteCount:true}}}});
 const link=(n:number)=>'/national-polls?'+new URLSearchParams({lang:language,page:String(n)}).toString();
 return <main lang={language} className="mx-auto max-w-4xl px-4 py-9"><div className="flex flex-wrap items-center justify-between gap-3"><Link href={language==='en'?'/en':'/'}>{t.back}</Link><Link href={nationalHref('/create/national',language)} className="rounded-xl bg-emerald-800 px-5 py-3 text-white">{t.create}</Link></div><h1 className="my-5 text-3xl font-bold text-emerald-950">{t.national}</h1><div className="mb-4 flex gap-4"><Link href="/national-polls">हिंदी</Link><Link href="/national-polls?lang=en">English</Link></div><p className="mb-6 text-sm text-slate-600">{t.disclaimer}</p><div className="grid gap-3 sm:grid-cols-2">{polls.slice(0,20).map(p=><article key={p.id} className="rounded-2xl border border-emerald-100 bg-white p-5"><h2 className="text-lg font-semibold">{p.question}</h2><p className="mt-2 text-sm text-slate-600">{p.options.reduce((sum,o)=>sum+o.voteCount,0).toLocaleString('en-IN')} {language==='hi'?'दर्ज वोट':'recorded votes'}</p><Link href={'/poll/'+p.id} className="mt-3 inline-block text-emerald-800 underline">{t.view} →</Link></article>)}</div>{!polls.length&&<p>{t.noPolls}</p>}<nav className="mt-6 flex gap-5">{page>1&&<Link href={link(page-1)}>{t.previous}</Link>}{polls.length>20&&<Link href={link(page+1)}>{t.next}</Link>}</nav></main>;
}
