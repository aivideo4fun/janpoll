import Link from 'next/link';
import {getDailyQuestion} from '@/lib/daily-question';
import {NATIONAL_COPY,type NationalLanguage} from '@/lib/national-copy';
import DailyQuestionTimer from './DailyQuestionTimer';
export default async function DailyQuestion({language}:{language:NationalLanguage}){
 const t=NATIONAL_COPY[language],poll=await getDailyQuestion();
 return <section lang={language} className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-7" aria-labelledby="daily-question-title"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 id="daily-question-title" className="text-2xl font-bold text-emerald-950">{t.today}</h2><span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-800">{t.opinion}</span></div>{poll&&poll.dailyEndsAt?<><h3 className="mb-4 break-words text-xl font-semibold text-slate-900">{poll.question}</h3><div className="grid gap-5 sm:grid-cols-2"><ul className="space-y-2">{poll.options.map(o=><li key={o.id} className="rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-slate-700">{o.text}</li>)}</ul><div className="space-y-4"><DailyQuestionTimer key={poll.id} endsAt={poll.dailyEndsAt.toISOString()} language={language}/><Link className="flex min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white" href={'/poll/'+poll.id}>{t.vote} →</Link><p className="text-xs text-slate-600">{t.disclaimer}</p></div></div></>:<p className="text-sm text-slate-600">{t.empty}</p>}</section>;
}
