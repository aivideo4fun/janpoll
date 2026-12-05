import Link from 'next/link';
export const metadata={title:'Sign-in help | JanPoll',robots:{index:false,follow:false}};
const errors:Record<string,string>={
 Configuration:'Google sign-in configuration is unavailable. Please contact JanPoll support.',
 AccessDenied:'Google account verification or access was denied. Please try a verified Google account.',
 OAuthSignin:'Google sign-in could not start. Please try again.',
 OAuthCallback:'Google did not complete sign-in. Retry in a fresh browser tab with cookies enabled.',
 OAuthCreateAccount:'Your account could not be saved. Please try again later.',
 Callback:'The login callback could not complete. Please try again later.',
 SessionRequired:'Please sign in to continue.',
};
export default async function AuthError({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {error}=await searchParams;
 const code=typeof error==='string'&&Object.prototype.hasOwnProperty.call(errors,error)?error:'Unknown';
 return <main className="mx-auto max-w-xl px-5 py-16"><section className="rounded-3xl border bg-white p-6"><h1 className="text-2xl font-semibold text-emerald-950">Google login में समस्या</h1><p className="mt-4 text-sm leading-7">{errors[code]||'Sign-in could not be completed. Please try again.'}</p><p className="mt-3 text-xs text-slate-500">Error reference: {code}</p><div className="mt-6 flex flex-wrap gap-4"><Link href="/profile" className="rounded-xl bg-emerald-800 px-4 py-3 text-white">Try login again</Link><Link href="/contact" className="rounded-xl border px-4 py-3">Contact support</Link></div></section></main>;
}
