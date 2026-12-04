import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NATIONAL_COPY, nationalHref, type NationalLanguage } from '@/lib/national-copy';
export default function NationalHero({language}:{language:NationalLanguage}) {
 const t=NATIONAL_COPY[language];
 return <section lang={language} className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5 sm:p-8" aria-labelledby="national-hero-title">
 <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,240px)_1fr]">
 <figure className="mx-auto w-full max-w-[210px] sm:max-w-[240px]">
 {/* Public-domain Survey of India map, hosted by Wikimedia Commons. */}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src="https://upload.wikimedia.org/wikipedia/commons/f/f8/States_of_India_(Survey_of_India).svg" alt={language==='hi'?'भारत का मानचित्र':'Map of India'} width={240} height={240} referrerPolicy="no-referrer" className="mx-auto h-auto max-h-60 w-full object-contain" />
 <figcaption className="mt-1 text-center text-[10px] text-slate-500"><a href="https://commons.wikimedia.org/wiki/File:States_of_India_(Survey_of_India).svg" rel="noreferrer">Survey of India / Wikimedia Commons</a></figcaption></figure>
 <div><div className="mb-3 flex gap-3 text-sm font-semibold text-emerald-800"><Link href="/" lang="hi" aria-current={language==='hi'?'page':undefined}>हिंदी</Link><Link href="/en" lang="en" aria-current={language==='en'?'page':undefined}>English</Link></div><h1 id="national-hero-title" className="text-3xl font-extrabold leading-tight text-emerald-950 sm:text-5xl">{t.heading}</h1><p className="mt-4 text-base leading-8 text-slate-600">{t.subheading}</p><div className="mt-5 flex flex-wrap gap-3"><Link href={nationalHref('/national-polls',language)} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white">{t.browse}<ArrowRight size={19}/></Link><Link href={nationalHref('/create/national',language)} className="inline-flex min-h-12 items-center rounded-xl border border-emerald-700 bg-white px-5 py-3 font-semibold text-emerald-900">{t.create}</Link></div></div></div></section>;
}
