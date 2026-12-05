import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';
export const dynamic='force-dynamic';
export const metadata={title:'Comment moderation | JanPoll',robots:{index:false,follow:false}};
async function moderate(form:FormData){
 'use server';
 if(!(await isAdmin()))throw Error('Unauthorized');
 const id=String(form.get('id')||''),action=String(form.get('action')||'');
 if(!id||!['approve','hide','delete'].includes(action))throw Error('Invalid action');
 if(action==='delete'){if(form.get('confirm')!=='on')throw Error('Confirm deletion');await db.articleComment.deleteMany({where:{id}});}
 else await db.articleComment.updateMany({where:{id},data:{approved:action==='approve'}});
 revalidatePath('/admin/content/comments');revalidatePath('/articles','layout');
}
export default async function CommentsAdmin(){
 if(!(await isAdmin()))redirect('/admin');
 const comments=await db.articleComment.findMany({orderBy:[{approved:'asc'},{createdAt:'desc'}],take:200,include:{article:{select:{title:true,slug:true}},user:{select:{name:true}}}});
 return <main className="mx-auto max-w-4xl p-6"><Link href="/admin/content">← Articles & updates</Link><h1 className="my-5 text-2xl font-semibold">Comment moderation</h1><p className="text-sm text-slate-600">Pending comments are private until approved. Latest 200, pending first.</p><div className="mt-6 space-y-4">{comments.map(c=><article key={c.id} className="rounded-xl border bg-white p-4"><p className="text-xs text-slate-500">{c.approved?'Published':'Pending'} · {c.createdAt.toISOString()}</p><Link href={'/articles/'+c.article.slug} className="font-semibold text-emerald-800">{c.article.title}</Link><p className="text-sm">{c.user.name||'JanPoll member'}</p><p className="my-3 whitespace-pre-wrap break-words">{c.body}</p><form action={moderate} className="flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={c.id}/><button name="action" value={c.approved?'hide':'approve'} className="rounded-lg bg-emerald-800 px-4 py-2 text-white">{c.approved?'Hide':'Approve'}</button><label className="text-xs"><input type="checkbox" name="confirm"/> Confirm delete</label><button name="action" value="delete" className="text-red-700">Delete</button></form></article>)}{!comments.length&&<p>No comments yet.</p>}</div></main>;
}
